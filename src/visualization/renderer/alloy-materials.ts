// 工业车削 / 拉丝 / 钼 / 不锈钢 / 陶瓷 / 水冷套 / 镀金 Shader 材质库。
// 与第三篇独立精修基准色空间完全一致（ColorManagement.enabled = true 下经 convertLinearToSRGB 输出 sRGB）。
import * as THREE from 'three';

export type AlloyName =
  | 'iron'
  | 'shoe'
  | 'lip'
  | 'edge'
  | 'shadow'
  | 'liner'
  | 'filament'
  | 'wire'
  | 'copper'
  | 'section'
  | 'shield'
  | 'steel'
  | 'moly'
  | 'molyFace'
  | 'water'
  | 'waterCut'
  | 'ceramic'
  | 'gold'
  | 'brass';

export type AlloyLibrary = Record<AlloyName, THREE.ShaderMaterial>;

const VERTEX_SHADER = `varying vec3 n, p;
void main() {
  p = position;
  n = normalMatrix * normal;
  #ifdef USE_INSTANCING
    n = normalMatrix * mat3(instanceMatrix) * normal;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
  #else
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  #endif
}`;

const FRAGMENT_SHADER = `varying vec3 n, p;
uniform vec3 base;
uniform float metal, grain, selectPart, night;
float rnd(vec2 pt) {
  vec3 a = fract(vec3(pt.xyx) * .1031);
  a += dot(a, a.yzx + 33.33);
  return fract((a.x + a.y) * a.z);
}
void main() {
  vec3 N = normalize(n) * (gl_FrontFacing ? 1. : -1.);
  vec3 r = reflect(vec3(0., 0., -1.), N);
  float a = atan(r.x, r.z), h = r.y;
  float soft = .5 + .36 * N.y - .13 * N.x + .13 * N.z;
  float band = .18 * cos(5. * a + .45) + .06 * cos(12. * a) + .16 * h;
  float strip = exp(-30. * pow(abs(r.x + .47), 2.)) * .42 + exp(-180. * pow(abs(r.x - .73), 2.)) * .32;
  float t = length(p.xz), spin = atan(p.x, p.z);
  float brush = sin(spin * 6. - .6) * .085 + sin(spin * 10.) * .035;
  float machining = (rnd(vec2(floor(t * 92.), .5)) - .5) * .047;
  float up = smoothstep(.50, .9, abs(N.y));
  float diffuse = .37 + soft * .67 + metal * mix(band + strip, brush + machining, up);
  float ao = 1. - .16 * (1. - smoothstep(2., 6.5, t)) * (1. - up);
  vec3 col = base * diffuse * ao;
  float fresnel = pow(1. - abs(N.z), 4.);
  col += metal * (.22 * pow(max(dot(N, normalize(vec3(-.33, .53, .8))), 0.), 18.) + (.2 + night * .18) * fresnel);
  col *= 1. - .11 * exp(-3. * abs(abs(p.y) - 5.16)) * smoothstep(10., 11.5, t);
  col += (rnd(floor(gl_FragCoord.xy)) - .5) * grain;
  col = mix(col, vec3(.77, .36, .13), selectPart * .42);
  gl_FragColor = vec4(col, 1.);
}`;

export function createAlloyLibrary(): AlloyLibrary {
  const mats = {} as AlloyLibrary;
  function alloy(kind: AlloyName, hex: number, metal = 0.7, grain = 0.035): void {
    const color = new THREE.Color(hex).convertLinearToSRGB();
    mats[kind] = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: {
        base: { value: color },
        metal: { value: metal },
        grain: { value: grain },
        selectPart: { value: 0 },
        night: { value: 0 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
    });
  }

  alloy('iron', 0x959fa9);
  alloy('shoe', 0xbfc6cb, 0.82);
  alloy('lip', 0xdde3e6, 0.98);
  alloy('edge', 0x59626a, 0.75);
  alloy('shadow', 0x252d35, 0.3, 0.015);
  alloy('liner', 0x532b19, 0.25);
  alloy('filament', 0x9d7354, 0.59, 0.018);
  alloy('wire', 0xd4783a, 0.78);
  alloy('copper', 0xffb874, 0.4, 0.07);
  alloy('section', 0xc3c9cc, 0.28, 0.072);
  alloy('shield', 0x606b74, 0.62, 0.03);
  alloy('steel', 0xb7c2ca, 0.9, 0.028);
  alloy('moly', 0x99a7b4, 0.88, 0.025);
  alloy('molyFace', 0xb6c3cf, 0.42, 0.05);
  alloy('water', 0x2c837c, 0.68, 0.025);
  alloy('waterCut', 0x469d95, 0.32, 0.04);
  alloy('ceramic', 0xe2ddd2, 0.14, 0.025);
  alloy('gold', 0xd7a84f, 0.86, 0.025);
  alloy('brass', 0xc69447, 0.78, 0.03);

  return mats;
}
