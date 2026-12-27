function createOptics(canvas){
 const T=THREE,PI=Math.PI,tau=PI*2,vec=(...v)=>new T.Vector3(...v)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-20,20,15,-15,.1,210)
 const root=new T.Group();scene.add(root)
 const mats={}
 function alloy(kind,hex,metal=.7,grain=.035){
  const c=new T.Color(hex).convertLinearToSRGB()
  mats[kind]=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{base:{value:c},metal:{value:metal},grain:{value:grain},selectPart:{value:0}},
  vertexShader:`varying vec3 n,p;
  void main(){p=position;n=normalMatrix*normal;
  #ifdef USE_INSTANCING
   n=normalMatrix*mat3(instanceMatrix)*normal;
   gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
  #else
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  #endif
  }`,
  fragmentShader:`varying vec3 n,p;uniform vec3 base;uniform float metal,grain,selectPart;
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
    col+=metal*(.22*pow(max(dot(N,normalize(vec3(-.33,.53,.8))),0.),18.)+.2*pow(1.-abs(N.z),4.));
    col*=1.-.11*exp(-3.*abs(abs(p.y)-5.16))*smoothstep(10.,11.5,t);
    col+=(rnd(floor(gl_FragCoord.xy))-.5)*grain;
    col=mix(col,vec3(.77,.36,.13),selectPart*.4);
    gl_FragColor=vec4(col,1.);
  }`})
 }
 alloy('iron',0x959fa9);alloy('shoe',0xbfc6cb,.82);alloy('lip',0xdde3e6,.98)
 alloy('edge',0x59626a,.75);alloy('shadow',0x252d35,.3,.015);alloy('liner',0x532b19,.25)
 alloy('wire',0xd4783a,.78);alloy('copper',0xffb874,.4,.07);alloy('section',0xc3c9cc,.28,.072)
 const all=[],shell=[],cut=[]
 function group(parent=root){let g=new T.Group();parent.add(g);return g}
 function mesh(g,geo,mat){let m=new T.Mesh(geo,typeof mat==='string'?mats[mat]:mat);g.add(m);return m}
 // 由同一径向轮廓生成外表面和实心切面，极靴通孔保持贯通。
 function part(g,arr,m,face='section'){
  let vs=arr.map(([x,y])=>new T.Vector2(x,y)),shape=new T.Shape(vs)
  for(const [i,start] of [PI/2,-PI/2].entries()){
    const item=mesh(g,new T.LatheGeometry(vs.concat([vs[0]]),112,start,PI),m)
    if(i===1)shell.push(item)
  }
  if(face)for(let s of [-1,1]){
   const end=mesh(g,new T.ShapeGeometry(shape),face);end.scale.x=s;end.position.z=.001;cut.push(end)
  }
 }
 function barrel(g,lo,hi,b,t,m,face=m){
   let e=Math.min(.067,(hi-lo)*.22,(t-b)*.22)
   part(g,[[lo,b+e],[lo+e,b],[hi-e,b],[hi,b+e],[hi,t-e],[hi-e,t],[lo+e,t],[lo,t-e]],m,face)
 }
 function piece(role,s){
  let g=group();g.userData={role,s};all.push(g);return g
 }
 for(let s of [1,-1]){
   let plate=piece('yoke',s),pole=piece('pole',s)
   plate.scale.y=pole.scale.y=s
   barrel(plate,5.6,13.99,5.2,6.975,'iron','section')
   barrel(plate,5.6,14,6.975,7.035,'lip')
   barrel(plate,11.6,14,.018,5.17,'iron','section')
   barrel(plate,11.61,13.96,5.165,5.2,'shadow')
   barrel(plate,11.61,13.92,0,.022,'edge')
   barrel(plate,13.991,14.015,4.64,4.73,'edge')
   barrel(plate,13.994,14.01,4.78,4.825,'lip')
   barrel(plate,13.996,14.01,.22,.31,'edge')
   for(let r of [5.72,6.03,11.87,13.7])barrel(plate,r,r+.041,7.032,7.044,'edge')
   part(pole,[[2,1.29],[2.067,1.2],[3,1.2],[5.6,2.89],[5.6,6.99],[5.51,7.035],[5.16,7.035],[2.03,3.1],[2,3.01]],'shoe','shoe')
   barrel(pole,5.53,5.61,7,7.05,'edge')
   barrel(pole,2.015,2.95,1.18,1.206,'lip')
   for(let j=0;j<12;j++){
    let a=(j+.5)*tau/12,g=group(plate)
    g.position.set(12.82*Math.cos(a),7.034,12.82*Math.sin(a))
    if(g.position.z>0)shell.push(g)
    for(let [r,h,y,m,k] of [[.49,.026,.006,'edge',36],[.463,.03,.012,'shadow',36],[.39,.052,.04,'iron',36],[.194,.023,.073,'shadow',6]]){
      mesh(g,new T.CylinderGeometry(r,r,h,k),m).position.y=y
    }
    mesh(g,new T.TorusGeometry(.37,.021,6,32),'lip').rotation.x=PI/2
   }
 }
 const winding=piece('wire',0)
 barrel(winding,5.9,11.12,-4.91,4.91,'liner','liner')
 barrel(winding,5.84,5.91,-4.94,4.94,'edge')
 for(let side of [-1,1]){
  barrel(winding,5.83,11.19,4.91*side-.07,4.91*side+.07,'edge')
  barrel(winding,5.83,11.19,4.91*side-.02,4.91*side+.02,'lip')
 }
 for(let r of [5.89,11.105])for(let j=0;j<24;j++){
  const y=(j-11.5)*.4
  for(let k=0;k<2;k++){
   let wire=mesh(winding,new T.TorusGeometry(r,.197,10,84,PI),'wire')
   wire.rotation.x=(k?1:-1)*PI/2;wire.position.y=y;if(k)shell.push(wire)
  }
 }
 for(const [r,d,m] of [[.197,.015,'wire'],[.176,.03,'copper']]){
  let disk=new T.InstancedMesh(new T.CircleGeometry(r,20),mats[m],576),i=0
  for(let s of [-1,1])for(let a=0;a<12;a++)for(let j=0;j<24;j++)disk.setMatrixAt(i++,new T.Matrix4().makeTranslation(s*(6+(a+.5)*5/12),(j-11.5)*.4,d))
  winding.add(disk);cut.push(disk)
 }
 // 云母垫圈与叠合面
 for(let s of [1,-1])for(let j=0;j<12;j++)barrel(winding,6+j*5/12,6.38+j*5/12,s*4.99-.02,s*4.99+.02,'wire')
 let axes=group(),flux=group(),beam=group(),dots=group(),forces=group()
 const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity})
 function line(g,pts,col,alpha=1,order=false){
   let ob=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:col,transparent:true,opacity:alpha,depthTest:!order,depthWrite:false}));g.add(ob);if(order)ob.renderOrder=3;return ob
 }
 const axis=line(axes,[vec(0,19,0),vec(0,-21,0)],0x99a7ae,.7)
 const guides=[]
 LensPhysics.contours.forEach((p,i)=>{
   if(i===13)return
   const loop=p.concat(p.toReversed().map(([r,z])=>[r,-z]))
   for(let sign of [-1,1]){
    const pts=loop.map(([r,z])=>vec(sign*r,-z,.13))
    const path=line(flux,pts,0x057e77,.93,true)
    if([0,2,5,8,11].includes(i)){
     const arrow=mesh(flux,new T.ConeGeometry(.14,.46,12),basic(0x007971));arrow.material.depthTest=false;arrow.renderOrder=6
     const idx=pts.findIndex(p=>p.y<-5)
     arrow.position.copy(pts[idx]);guides.push([arrow,pts[idx+1].clone().sub(pts[idx-1]).normalize()])
    }
   }
 })
 let dataset,focus,now,dir=1
 function clear(g){
   for(let m of [...g.children]){m.geometry?.dispose();m.material?.dispose();m.dispose?.();g.remove(m)}
 }
 const ball=mesh(root,new T.SphereGeometry(.15,24,12),basic(0xe56114))
 const focusDot=mesh(root,new T.SphereGeometry(.13,20,12),basic(0xb74e13))
 const slice=group()
 const disc=mesh(slice,new T.CircleGeometry(4.1,96),basic(0x108377,.14))
 disc.material.side=T.DoubleSide;disc.rotation.x=-PI/2
 const rim=mesh(slice,new T.TorusGeometry(4.1,.025,6,80),basic(0x128476));rim.rotation.x=-PI/2
 const marks=new T.InstancedMesh(new T.SphereGeometry(.073,9,6),basic(0x126a63),40)
 marks.frustumCulled=false;slice.add(marks)
 const pin=mesh(root,new T.SphereGeometry(.12,20,12),basic(0x057f79))
 let rays=[],particles,track
 function calc(s){
  const I=s.I*s.sign;dir=s.sign
  clear(beam);clear(dots);rays=[]
  dataset=LensPhysics.ray(1.08,I,s.V)
  focus=LensPhysics.ray(.12,I,s.V).focus
  let outer=null
  for(let r of [.38,.76,1.1,1.4]){
   const ray=LensPhysics.ray(r,I,s.V),a=ray.out;if(r===1.4)outer=ray.focus
   for(let i=0;i<10;i++){
     let angle=i*tau/10,cs=Math.cos(angle),sn=Math.sin(angle)
     const path=a.map(o=>vec(o.x*cs-o.y*sn,-o.z,o.x*sn+o.y*cs))
     rays.push({path,ray:a})
     line(beam,path,r>1?0xd05b12:0xf28a2d,.53)
   }
  }
  particles=new T.InstancedMesh(new T.SphereGeometry(.064,7,5),basic(0xe9690e),rays.length*4)
  particles.frustumCulled=false;dots.add(particles)
  let pts=dataset.out.map(o=>vec(o.x,-o.z,o.y))
  track=line(dots,pts,0xc25115,.98);line(dots,pts,0xe06922,.32)
  focusDot.position.set(0,-(focus||0),0)
  for(const [a,v] of guides)a.quaternion.setFromUnitVectors(vec(0,1,0),v.clone().multiplyScalar(dir))
  return {focus,peak:LensPhysics.sample(0,0,I)[0],dataset,outer}
 }
 const arrows=[0x08857e,0xcb5c13,0x4268ab].map((color,i)=>{
   const a=new T.ArrowHelper(vec(1,0,0),vec(),2,color,.3,.18)
   a.traverse(m=>{if(m.material){m.material.depthTest=false;m.material.transparent=true;m.renderOrder=12}})
   forces.add(a);return a
 })
 let w=0,h=0
 function size(){
  const cw=canvas.clientWidth,ch=canvas.clientHeight
  if(cw===w&&ch===h||!cw||!ch)return
  w=cw;h=ch;renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2800000/(w*h))));renderer.setSize(w,h,false)
 }
 const project=pt=>{const v=pt.clone().project(cam);return [(1+v.x)*w/2,(1-v.y)*h/2]}
 function render(s,motion){
  size()
  const {pitch,yaw,spread,zoom,cy}=motion
  const one=s.mode===2,field=s.mode===1,bundle=s.mode===3,structure=s.mode===0
  let range=motion.fov/zoom*Math.max(1,1.44*h/w)
  if(one)range=motion.fov/zoom*Math.max(1,1.12*h/w)
  cam.top=range/2;cam.bottom=-cam.top;cam.right=cam.top*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()
  cam.position.set(88*Math.sin(yaw)*Math.cos(pitch),cy+88*Math.sin(pitch),88*Math.cos(pitch)*Math.cos(yaw));cam.lookAt(0,cy,0);cam.updateMatrixWorld()
  const full=structure&&!s.cut
  shell.forEach(m=>m.visible=full);cut.forEach(m=>m.visible=!full)
  for(let g of all){
    const {role,s:sign}=g.userData
    g.position.y=sign*spread*(role==='pole'?2.4:7.8)
    g.visible=(!one||role==='pole')&&(!s.bare||!structure||role==='wire')
  }
  for(let [k,m] of Object.entries(mats)){
    const target=s.preview||s.part
    m.uniforms.selectPart.value=target&&({shoe:'shoe',section:'iron',iron:'iron',copper:'copper',wire:'copper'})[k]===target?1:0
  }
  flux.visible=!!s.I&&(field||(bundle&&s.flux)||(one&&s.flux))
  axes.visible=!structure
  pin.visible=field;pin.position.y=-s.probe
  beam.visible=particles.visible=bundle;focusDot.visible=!!focus&&bundle
  dots.visible=bundle||one
  for(const o of dots.children)if(o!==particles)o.visible=one
  ball.visible=forces.visible=one
  let labels=[],hits=[]
  slice.visible=bundle&&s.slice
  if(slice.visible){
    slice.position.y=-s.z
    let mat=new T.Matrix4()
    for(let i=0;i<rays.length;i++){
      let {path}=rays[i],u=(17+s.z)/.04,j=Math.floor(u),pos=path[j+1]?path[j].clone().lerp(path[j+1],u-j):path[j]
      if(!pos)continue
      marks.setMatrixAt(hits.length,mat.makeTranslation(pos.x,0,pos.z))
      hits.push({x:pos.x,y:pos.z,outer:i>=30})
    }
    marks.count=hits.length;marks.instanceMatrix.needsUpdate=true
    labels.push(['观察面',vec(3.95,-s.z,0),1,''])
  }
  if(bundle&&s.particles){
    const mat=new T.Matrix4()
    for(let i=0;i<rays.length;i++){
      const {path,ray}=rays[i]
      for(let k=0;k<4;k++){
        const t=((s.t+i*.618+k*.25)%1)*dataset.out.at(-1).t
        const a=locate(ray,t),pos=t>ray.at(-1).t?vec(0,200,0):path[a]
        particles.setMatrixAt(4*i+k,mat.makeTranslation(pos.x,pos.y,pos.z))
      }
    }particles.instanceMatrix.needsUpdate=true
  }
  if(bundle&&!s.particles)particles.visible=false
  if(structure&&s.labels){
   if(!full&&!s.bare)labels.push(['磁轭',vec(-12.75,4+spread*7.8,.18),-1,'iron'],['极靴',vec(3.32,-2.4-spread*2.4,.15),1,'shoe'])
   if(!full)labels.push(['励磁线圈',vec(9,2.4,.18),1,'copper'])
  }
  if(bundle&&focus)labels.push(['近轴焦点',focusDot.position,-1,''])
  if(field)labels.push(['探针',pin.position,1,''])
  if(one){
    let idx=locate(dataset.out,s.t*dataset.out.at(-1).t)
    const o=now=dataset.out[idx]
    track.geometry.setDrawRange(0,idx+1)
    ball.position.set(o.x,-o.z,o.y)
    let vs=[vec(o.br*o.ux,-o.bz,o.br*o.uy),vec(o.a,-o.d,o.b),vec(o.fr*o.ux-o.ft*o.uy,-o.fz,o.fr*o.uy+o.ft*o.ux)]
    arrows.forEach((ar,i)=>{
      ar.visible=(s.vector<0||s.vector===i)&&vs[i].length()>1e-7
      if(ar.visible){
        ar.setDirection(vs[i].normalize());ar.position.copy(ball.position);ar.setLength([2.95,1.85,2.42][i],.3,.19)
      }
    })
  }
  renderer.render(scene,cam)
  return {hits,pixels:h/range,labels:labels.map(([text,pos,side,id])=>({text,xy:project(pos),side,id})),w,h,now,pt:project(ball.position)}
 }
 function locate(a,t){let lo=0,hi=a.length-1;while(lo<hi){let m=(lo+hi)>>1;if(a[m].t<t)lo=m+1;else hi=m}return lo}
 return {render,calc,size}
}
