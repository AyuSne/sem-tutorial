import * as T from 'three';
import { createAlloyLibrary, type AlloyName } from './alloy-materials';

// The column and gun have cut metal, polished shoulders, insulators and dark
// shield sleeves in the same frame. Keep the original chapter 03 palette intact.
const surface = `
varying vec3 n,p;
uniform vec3 base;
uniform float metal, grain, selectPart, night, satin, cutFace, filament;
float panel(float x,float center,float width,float feather) {
  return 1.-smoothstep(width,width+feather,abs(x-center));
}
float noise(vec2 q) {
  vec3 v=fract(vec3(q.xyx)*.1031);
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
void main(){
  vec3 N=normalize(n)*(gl_FrontFacing ? 1. : -1.);
  vec3 R=reflect(vec3(0.,0.,-1.),N);
  float m=metal*(1.-cutFace*.75);
  float a=atan(R.x,R.z),b=R.y, f=.032+satin*.26;
  // Studio reflection cards. Vertical strips describe the turned cylindrical
  // walls; a broad overhead panel separates flat lands from their chamfers.
  float key=panel(a,-.86,.26,f+.18)*.58+panel(a,-1.16,.027,f)*.37;
  float rim=panel(a,1.82,.11,f+.04)*.84+panel(a,1.18,.022,f)*.32;
  float fill=panel(a,.38,.32,f+.3)*.24+panel(abs(a),2.84,.11,f+.25)*.43;
  float above=smoothstep(.35,.98,b);
  float edge=pow(max(0.,1.-abs(N.z)),3.);
  float diffuse=clamp(.62+.27*N.y-.13*N.x+.24*N.z,.22,1.);
  float env=.34+.16*N.y+.08*N.z+mix(key+rim+fill,.78,above);
  vec3 light=vec3(.94,.98,1.06)*env+vec3(.09,.05,.014)*key;
  vec3 albedo=mix(base,vec3(.97,.48,.155),clamp(selectPart*.6,0.,.8));
  vec3 col=albedo*mix(vec3(diffuse),light,m);
  col+=vec3(1.,.98,.92)*m*(.15*key+.085*rim+.13*above);
  col+=(.10+night*.16)*edge;
  // Object-space machining marks attenuate under minification.
  float t=length(p.xz);
  float grainAxis=mix(p.y,t,smoothstep(.63,.96,abs(N.y)));
  float turn=noise(vec2(floor(grainAxis*185.),1.))-.5;
  float brush=turn*(1.-smoothstep(.003,.032,fwidth(grainAxis)));
  col+=m*brush*.058+grain*(noise(floor(p.xy*235.))-.5)*.65;
  col*=1.-.14*smoothstep(.26,.96,-dot(N.xz,normalize(p.xz+vec2(.00001))));
  col=mix(col,albedo*(.91+.06*N.y+.03*N.z)+grain*turn,cutFace*.78);
  // Illustrative incandescence, not a temperature map.
  float heat=filament*(1.-smoothstep(.015,.61,p.y));
  col=mix(col,vec3(1.,.49,.12)+vec3(.24,.33,.29)*pow(max(N.z,0.),2.),.89*heat);
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;

export function instrumentAlloys() {
  const library = createAlloyLibrary();
  const colors: Partial<Record<AlloyName, number>> = {
    iron: 0x9aa8b1,
    shield: 0x455666,
    edge: 0x35414c,
    section: 0xd0d2d0,
    moly: 0x899ca8,
    steel: 0xc6cfd2,
    shoe: 0xb7c5cf,
    ceramic: 0xf7efda,
    wire: 0xd88042,
    copper: 0xffbd79,
    liner: 0x542411,
  };
  for (const key of Object.keys(library) as AlloyName[]) {
    const mat = library[key];
    mat.fragmentShader = surface;
    const u = mat.uniforms;
    u.filament = { value: key === 'filament' ? 1 : 0 };
    if (colors[key]) u.base.value.setHex(colors[key]).convertLinearToSRGB();
    u.satin = { value: ['lip', 'brass', 'gold'].includes(key) ? 0.12 : key === 'steel' ? 0.38 : 0.8 };
    u.cutFace = { value: ['section', 'molyFace'].includes(key) ? 1 : 0 };
  }
  return library;
}

// Orthographic contact shading from the visible depth buffer. No halo on
// the paper background or across a wide open cavity. Samples in display pixels.
export function contactPass() {
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples: 4,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
  });
  const shader = new T.ShaderMaterial({
    uniforms: {
      image: { value: target.texture },
      zMap: { value: target.depthTexture },
      inv: { value: new T.Vector2() },
      depthScale: { value: 1 },
      radius: { value: 1 },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 st;
      void main(){st=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `uniform sampler2D image,zMap;
      uniform vec2 inv;
      uniform float depthScale,radius;
      varying vec2 st;
      void main(){
        vec4 color=texture2D(image,st);
        float z=texture2D(zMap,st).r;
        if(z>=.999999){gl_FragColor=color;return;}
        float occ=0.;
        vec2 d=vec2(1.,0.);
        for(int i=0;i<12;i++){
          float r=(1.45+float(i)*.91)*radius;
          vec2 delta=inv*d*r;
          float h=(z-texture2D(zMap,st+delta).r)*depthScale;
          float k=(z-texture2D(zMap,st-delta).r)*depthScale;
          // Opposite taps cancel the slope of a single uninterrupted face.
          float bias=min(max(0.,-min(h,k)),r*1.3);
          float dz=max(h,k)-bias;
          occ+=smoothstep(.08,.98,dz/r)*(1.-smoothstep(2.*r,9.*r,dz));
          d=mat2(.36236,.93204,-.93204,.36236)*d;
        }
        gl_FragColor=vec4(color.rgb*(1.-occ*.041),color.a);
      }`,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), shader);
  quad.frustumCulled = false;
  const size = new T.Vector2(),
    clear = new T.Color();
  function render(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera) {
    if (!(camera instanceof T.OrthographicCamera) || !renderer.capabilities.maxSamples) {
      renderer.render(scene, camera);
      return;
    }
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x, size.y);
    shader.uniforms.inv.value.set(1 / size.x, 1 / size.y);
    shader.uniforms.depthScale.value =
      (size.y * (camera.far - camera.near)) / (camera.top - camera.bottom);
    shader.uniforms.radius.value = Math.max(1, renderer.getPixelRatio());
    const alpha = renderer.getClearAlpha();
    renderer.getClearColor(clear);
    renderer.setRenderTarget(target);
    renderer.setClearColor(clear.clone().convertLinearToSRGB(), alpha);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.setClearColor(clear, alpha);
    renderer.render(quad, camera);
  }
  return {
    render,
    dispose() {
      target.dispose();
      quad.geometry.dispose();
      shader.dispose();
    },
  };
}
