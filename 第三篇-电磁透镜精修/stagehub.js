// 全页共享单一 WebGL2 渲染器与工业车削材质库，避免多场景上下文溢出与同帧画布抢占。
const StageHub=(()=>{
 const T=THREE,PI=Math.PI
 const canvas=document.createElement('canvas')
 canvas.className='lens'
 canvas.tabIndex=0
 canvas.setAttribute('aria-label','拖动旋转，方向键调整视角，加减号缩放，双击恢复视角')
 let renderer=null
 try{
  if(canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true})){
   renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
  }
 }catch(error){console.warn('当前设备使用静态实验图',error)}

 let curW=0,curH=0
 function ensureSize(){
  if(!renderer)return [0,0]
  const cw=canvas.clientWidth,ch=canvas.clientHeight
  if(!cw||!ch)return [curW,curH]
  if(cw!==curW||ch!==curH){
   curW=cw;curH=ch
   renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2800000/(curW*curH))))
   renderer.setSize(curW,curH,false)
  }
  return [curW,curH]
 }

 function createAlloyLibrary(){
  const mats={}
  function alloy(kind,hex,metal=.7,grain=.035){
   const c=new T.Color(hex).convertLinearToSRGB()
   mats[kind]=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{base:{value:c},metal:{value:metal},grain:{value:grain},selectPart:{value:0},night:{value:0}},
   vertexShader:`varying vec3 n,p;
   void main(){p=position;n=normalMatrix*normal;
   #ifdef USE_INSTANCING
    n=normalMatrix*mat3(instanceMatrix)*normal;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   #else
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   #endif
   }`,
   fragmentShader:`varying vec3 n,p;uniform vec3 base;uniform float metal,grain,selectPart,night;
   float rnd(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   void main(){
     vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
     vec3 r=reflect(vec3(0.,0.,-1.),N);
     float a=atan(r.x,r.z),h=r.y;
     float soft=.5+.36*N.y-.13*N.x+.13*N.z;
     float band=.18*cos(5.*a+.45)+.06*cos(12.*a)+.16*h;
     float strip=exp(-30.*pow(abs(r.x+.47),2.))*.42+exp(-180.*pow(abs(r.x-.73),2.))*.32;
     float t=length(p.xz),spin=atan(p.x,p.z);
     float brush=sin(spin*6.-.6)*.085+sin(spin*10.)*.035;
     float machining=(rnd(vec2(floor(t*92.),.5))-.5)*.047;
     float up=smoothstep(.50,.9,abs(N.y));
     float diffuse=.37+soft*.67+metal*mix(band+strip,brush+machining,up);
     float ao=1.-.16*(1.-smoothstep(2.,6.5,t))*(1.-up);
     vec3 col=base*diffuse*ao;
     float fresnel=pow(1.-abs(N.z),4.);
     col+=metal*(.22*pow(max(dot(N,normalize(vec3(-.33,.53,.8))),0.),18.)+(.2+night*.18)*fresnel);
     col*=1.-.11*exp(-3.*abs(abs(p.y)-5.16))*smoothstep(10.,11.5,t);
     col+=(rnd(floor(gl_FragCoord.xy))-.5)*grain;
     col=mix(col,vec3(.77,.36,.13),selectPart*.42);
     gl_FragColor=vec4(col,1.);
   }`})
  }
  alloy('iron',0x959fa9)
  alloy('shoe',0xbfc6cb,.82)
  alloy('lip',0xdde3e6,.98)
  alloy('edge',0x59626a,.75)
  alloy('shadow',0x252d35,.3,.015)
  alloy('liner',0x532b19,.25)
  alloy('wire',0xd4783a,.78)
  alloy('copper',0xffb874,.4,.07)
  alloy('section',0xc3c9cc,.28,.072)
  // 镜筒扩展工程材质
  alloy('shield',0x606b74,.62,.03)
  alloy('steel',0xb7c2ca,.9,.028)
  alloy('moly',0x99a7b4,.88,.025)
  alloy('molyFace',0xb6c3cf,.42,.05)
  alloy('water',0x2c837c,.68,.025)
  alloy('waterCut',0x469d95,.32,.04)
  alloy('ceramic',0xe2ddd2,.14,.025)
  alloy('gold',0xd7a84f,.86,.025)
  alloy('brass',0xc69447,.78,.03)
  return mats
 }

 // 共享辅助：剖切旋转体、圆柱段、管状 3D 矢量箭头
 function makeHelpers(root,mats,shell,cut){
  const vec=(...v)=>new T.Vector3(...v)
  const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity})
  function group(parent=root){const g=new T.Group();parent.add(g);return g}
  function mesh(g,geo,mat){const m=new T.Mesh(geo,typeof mat==='string'?mats[mat]:mat);g.add(m);return m}
  function part(g,arr,m,face='section',segs=96){
   const vs=arr.map(([x,y])=>new T.Vector2(x,y)),shape=new T.Shape(vs)
   for(const [i,start] of [PI/2,-PI/2].entries()){
    const item=mesh(g,new T.LatheGeometry(vs.concat([vs[0]]),segs,start,PI),m)
    if(i===1)shell.push(item)
   }
   if(face)for(const s of [-1,1]){
    const end=mesh(g,new T.ShapeGeometry(shape),face)
    end.scale.x=s;end.position.z=.001;cut.push(end)
   }
  }
  function barrel(g,lo,hi,b,t,m,face=m,segs=96){
   const e=Math.min(.067,(hi-lo)*.22,(t-b)*.22)
   part(g,[[lo,b+e],[lo+e,b],[hi-e,b],[hi,b+e],[hi,t-e],[hi-e,t],[lo+e,t],[lo,t-e]],m,face,segs)
  }
  function line(g,pts,col,alpha=1,order=false){
   const ob=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:col,transparent:true,opacity:alpha,depthTest:!order,depthWrite:false}))
   g.add(ob);if(order)ob.renderOrder=3;return ob
  }
  function clear(g){
   for(const m of [...g.children]){m.geometry?.dispose();m.material?.dispose();m.dispose?.();g.remove(m)}
  }
  function makeArrow(parent,color,shaftR=.044,headR=.135,headL=.36){
   const g=group(parent)
   const mat=new T.MeshBasicMaterial({color,depthTest:false,transparent:true})
   const shaft=new T.Mesh(new T.CylinderGeometry(shaftR,shaftR,1,12),mat)
   const head=new T.Mesh(new T.ConeGeometry(headR,headL,16),mat)
   shaft.renderOrder=head.renderOrder=12
   g.add(shaft,head)
   g.userData={shaft,head,headL,mat}
   return g
  }
  const UP=vec(0,1,0)
  function setArrow(arrow,origin,dir,len){
   const d=dir.clone().normalize()
   const {shaft,head,headL}=arrow.userData
   const body=Math.max(.04,len-headL)
   arrow.position.copy(origin)
   arrow.quaternion.setFromUnitVectors(UP,d)
   shaft.scale.set(1,body,1);shaft.position.y=body/2
   head.position.y=body+headL/2
  }
  function syncNight(){
   const isNight=document.body.classList.contains('night')?1:0
   for(const m of Object.values(mats))if(m.uniforms?.night)m.uniforms.night.value=isNight
  }
  return {vec,basic,group,mesh,part,barrel,line,clear,makeArrow,setArrow,syncNight}
 }

 return {canvas,renderer,ensureSize,createAlloyLibrary,makeHelpers}
})();
