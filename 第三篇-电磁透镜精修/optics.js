function createOptics(){
 const T=THREE,PI=Math.PI,tau=PI*2
 const {renderer,ensureSize,createAlloyLibrary,makeHelpers}=StageHub
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-20,20,15,-15,.1,210)
 const root=new T.Group();scene.add(root)
 const mats=createAlloyLibrary()
 const all=[],shell=[],cut=[]
 const {vec,basic,group,mesh,part,barrel,line,clear,makeArrow,setArrow,syncNight}=makeHelpers(root,mats,shell,cut)

 function piece(role,s){const g=group();g.userData={role,s};all.push(g);return g}
 for(const s of [1,-1]){
  const plate=piece('yoke',s),pole=piece('pole',s)
  plate.scale.y=pole.scale.y=s
  barrel(plate,5.6,13.99,5.2,6.975,'iron','section',112)
  barrel(plate,5.6,14,6.975,7.035,'lip','lip',112)
  barrel(plate,11.6,14,.018,5.17,'iron','section',112)
  barrel(plate,11.61,13.96,5.165,5.2,'shadow','shadow',112)
  barrel(plate,11.61,13.92,0,.022,'edge','edge',112)
  barrel(plate,13.991,14.015,4.64,4.73,'edge','edge',112)
  barrel(plate,13.994,14.01,4.78,4.825,'lip','lip',112)
  barrel(plate,13.996,14.01,.22,.31,'edge','edge',112)
  for(const r of [5.72,6.03,11.87,13.7])barrel(plate,r,r+.041,7.032,7.044,'edge','edge',112)
  part(pole,[[2,1.29],[2.067,1.2],[3,1.2],[5.6,2.89],[5.6,6.99],[5.51,7.035],[5.16,7.035],[2.03,3.1],[2,3.01]],'shoe','shoe',112)
  barrel(pole,5.53,5.61,7,7.05,'edge','edge',112)
  barrel(pole,2.015,2.95,1.18,1.206,'lip','lip',112)
  for(let j=0;j<12;j++){
   const a=(j+.5)*tau/12,g=group(plate)
   g.position.set(12.82*Math.cos(a),7.034,12.82*Math.sin(a))
   if(g.position.z>0)shell.push(g)
   for(const [r,hh,y,m,k] of [[.49,.026,.006,'edge',36],[.463,.03,.012,'shadow',36],[.39,.052,.04,'iron',36],[.194,.023,.073,'shadow',6]]){
    mesh(g,new T.CylinderGeometry(r,r,hh,k),m).position.y=y
   }
   mesh(g,new T.TorusGeometry(.37,.021,6,32),'lip').rotation.x=PI/2
  }
 }
 const winding=piece('wire',0)
 barrel(winding,5.9,11.12,-4.91,4.91,'liner','liner',112)
 barrel(winding,5.84,5.91,-4.94,4.94,'edge','edge',112)
 for(const side of [-1,1]){
  barrel(winding,5.83,11.19,4.91*side-.07,4.91*side+.07,'edge','edge',112)
  barrel(winding,5.83,11.19,4.91*side-.02,4.91*side+.02,'lip','lip',112)
 }
 for(const r of [5.89,11.105])for(let j=0;j<24;j++){
  const y=(j-11.5)*.4
  for(let k=0;k<2;k++){
   const wire=mesh(winding,new T.TorusGeometry(r,.197,10,84,PI),'wire')
   wire.rotation.x=(k?1:-1)*PI/2;wire.position.y=y;if(k)shell.push(wire)
  }
 }
 for(const [r,d,m] of [[.197,.015,'wire'],[.176,.03,'copper']]){
  const disk=new T.InstancedMesh(new T.CircleGeometry(r,20),mats[m],576)
  let i=0
  for(const s of [-1,1])for(let a=0;a<12;a++)for(let j=0;j<24;j++)disk.setMatrixAt(i++,new T.Matrix4().makeTranslation(s*(6+(a+.5)*5/12),(j-11.5)*.4,d))
  winding.add(disk);cut.push(disk)
 }
 for(const s of [1,-1])for(let j=0;j<12;j++)barrel(winding,6+j*5/12,6.38+j*5/12,s*4.99-.02,s*4.99+.02,'wire','wire',96)

 const axes=group(),flux=group(),beam=group(),dots=group(),forces=group()
 line(axes,[vec(0,19,0),vec(0,-21,0)],0x99a7ae,.7)

 // 闭合等磁通线，窄缝区与外侧磁轭回流区均放置清晰方向锥
 const fluxLines=[],guides=[]
 function addGuide(pt,tangent,scale=1){
  const arrow=mesh(flux,new T.ConeGeometry(.17*scale,.52*scale,14),basic(0x007971))
  arrow.material.depthTest=false;arrow.renderOrder=6
  arrow.position.copy(pt)
  guides.push([arrow,tangent.clone().normalize()])
 }
 LensPhysics.contours.forEach((p,i)=>{
  if(i===13)return
  const loop=p.concat(p.toReversed().map(([r,z])=>[r,-z]))
  for(const sign of [-1,1]){
   const pts=loop.map(([r,z])=>vec(sign*r,-z,.13))
   fluxLines.push(line(flux,pts,0x057e77,.92,true))
   // 窄缝中心区方向箭头（内圈代表线）
   if([0,2,4].includes(i)&&pts.length>6){
    const idx=2
    addGuide(pts[idx],pts[idx+2].clone().sub(pts[0]),.92)
   }
   // 极靴上下过渡区方向箭头
   if([2,5,8].includes(i)){
    const idx=pts.findIndex(pt=>pt.y<-4.8)
    if(idx>1&&idx<pts.length-2)addGuide(pts[idx],pts[idx+1].clone().sub(pts[idx-1]),.88)
   }
   // 外侧磁轭回流段向上箭头（直观展示闭环回路）
   if([3,7,11].includes(i)&&p.length>6){
    const half=p.length-1
    if(half>2&&half<pts.length-2)addGuide(pts[half],pts[half+2].clone().sub(pts[half-2]),.95)
   }
  }
 })

 let dataset,pairDataset,focus,now,pairNow,dir=1
 const ball=mesh(root,new T.SphereGeometry(.155,24,14),basic(0xe56114))
 const pairBall=mesh(root,new T.SphereGeometry(.13,20,12),basic(0x0b968a))
 const focusDot=mesh(root,new T.SphereGeometry(.135,20,12),basic(0xb74e13))
 const slice=group()
 const disc=mesh(slice,new T.CircleGeometry(4.1,96),basic(0x108377,.14))
 disc.material.side=T.DoubleSide;disc.rotation.x=-PI/2
 const rim=mesh(slice,new T.TorusGeometry(4.1,.026,6,80),basic(0x128476));rim.rotation.x=-PI/2
 // 观察面交点使用逐实例颜色：外圈橙色、内圈青绿，与右侧 2D 截面保持完全一致
 const marks=new T.InstancedMesh(new T.SphereGeometry(.078,10,7),basic(0xffffff),40)
 marks.frustumCulled=false;slice.add(marks)
 const colOuter=new T.Color(0xd05b12),colInner=new T.Color(0x067f77)
 const pin=mesh(root,new T.SphereGeometry(.135,20,12),basic(0x057f79))

 let rays=[],particles,track,pairTrack
 function calc(s){
  const I=s.I*s.sign;dir=s.sign
  clear(beam);clear(dots);rays=[]
  dataset=LensPhysics.ray(1.08,I,s.V)
  pairDataset=LensPhysics.ray(.54,I,s.V)
  focus=LensPhysics.ray(.12,I,s.V).focus
  let outer=null
  for(const r of [.38,.76,1.1,1.4]){
   const ray=LensPhysics.ray(r,I,s.V),a=ray.out;if(r===1.4)outer=ray.focus
   for(let i=0;i<10;i++){
    const angle=i*tau/10,cs=Math.cos(angle),sn=Math.sin(angle)
    const path=a.map(o=>vec(o.x*cs-o.y*sn,-o.z,o.x*sn+o.y*cs))
    rays.push({path,ray:a,outer:r>1.25})
    line(beam,path,r>1?0xd05b12:0xf28a2d,.53)
   }
  }
  particles=new T.InstancedMesh(new T.SphereGeometry(.064,7,5),basic(0xe9690e),rays.length*4)
  particles.frustumCulled=false;dots.add(particles)
  const pts=dataset.out.map(o=>vec(o.x,-o.z,o.y))
  track=line(dots,pts,0xc25115,.98)
  line(dots,pts,0xe06922,.32)
  const pairPts=pairDataset.out.map(o=>vec(o.x,-o.z,o.y))
  pairTrack=line(dots,pairPts,0x0b968a,.88)
  focusDot.position.set(0,-(focus||0),0)
  for(const [a,v] of guides)a.quaternion.setFromUnitVectors(vec(0,1,0),v.clone().multiplyScalar(dir))
  return {focus,peak:LensPhysics.sample(0,0,I)[0],dataset,pairDataset,outer}
 }

 // 管状立体 3D 矢量箭头（B 青绿、v 橙、F 蓝）+ 双电子对照的向心力箭头
 const arrows=[0x08857e,0xcb5c13,0x3c64b0].map(col=>makeArrow(forces,col,.042,.13,.36))
 const pairForceArrow=makeArrow(forces,0x3c64b0,.034,.105,.29)

 function render(s,motion){
  const [w,h]=ensureSize()
  if(!w||!h)return {hits:[],pixels:1,labels:[],w:0,h:0,now:null,pairNow:null,pt:[0,0]}
  syncNight()
  const {pitch,yaw,spread,zoom,cy}=motion
  const one=s.mode===2,field=s.mode===1,bundle=s.mode===3,structure=s.mode===0
  let range=motion.fov/zoom*Math.max(1,1.44*h/w)
  if(one)range=motion.fov/zoom*Math.max(1,1.12*h/w)
  cam.top=range/2;cam.bottom=-cam.top;cam.right=cam.top*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()
  cam.position.set(88*Math.sin(yaw)*Math.cos(pitch),cy+88*Math.sin(pitch),88*Math.cos(pitch)*Math.cos(yaw))
  cam.lookAt(0,cy,0);cam.updateMatrixWorld()
  const project=pt=>{const v=pt.clone().project(cam);return [(1+v.x)*w/2,(1-v.y)*h/2]}

  const full=structure&&!s.cut
  shell.forEach(m=>m.visible=full);cut.forEach(m=>m.visible=!full)
  for(const g of all){
   const {role,s:sign}=g.userData
   g.position.y=sign*spread*(role==='pole'?2.4:7.8)
   g.visible=(!one||role==='pole')&&(!s.bare||!structure||role==='wire')
  }
  for(const [k,m] of Object.entries(mats)){
   const target=s.preview||s.part
   m.uniforms.selectPart.value=target&&({shoe:'shoe',section:'iron',iron:'iron',copper:'copper',wire:'copper'})[k]===target?1:0
  }
  const showFlux=!!s.I&&(field||(bundle&&s.flux)||(one&&s.flux))
  flux.visible=showFlux
  if(showFlux){
   const alpha=one?.36:.92
   for(const l of fluxLines)l.material.opacity=alpha
   for(const [a] of guides)a.material.opacity=one?.45:1
  }
  axes.visible=!structure
  pin.visible=field;pin.position.y=-s.probe
  beam.visible=particles.visible=bundle;focusDot.visible=!!focus&&bundle
  dots.visible=bundle||one
  for(const o of dots.children){
   if(o===particles)continue
   o.visible=one&&(o!==pairTrack||!!s.pair)
  }
  ball.visible=forces.visible=one
  pairBall.visible=one&&!!s.pair
  pairForceArrow.visible=false

  const labels=[],hits=[]
  slice.visible=bundle&&s.slice
  if(slice.visible){
   slice.position.y=-s.z
   const mat=new T.Matrix4()
   for(let i=0;i<rays.length;i++){
    const {path,outer}=rays[i],u=(17+s.z)/.04,j=Math.floor(u)
    const pos=path[j+1]?path[j].clone().lerp(path[j+1],u-j):path[j]
    if(!pos)continue
    marks.setMatrixAt(hits.length,mat.makeTranslation(pos.x,0,pos.z))
    marks.setColorAt(hits.length,outer?colOuter:colInner)
    hits.push({x:pos.x,y:pos.z,outer})
   }
   marks.count=hits.length
   marks.instanceMatrix.needsUpdate=true
   if(marks.instanceColor)marks.instanceColor.needsUpdate=true
   labels.push(['观察面',vec(3.95,-s.z,0),1,''])
  }
  if(bundle&&s.particles){
   const mat=new T.Matrix4()
   for(let i=0;i<rays.length;i++){
    const {path,ray}=rays[i]
    for(let k=0;k<4;k++){
     const t=((s.t+i*.618+k*.25)%1)*dataset.out.at(-1).t
     const a=LensPhysics.locate(ray,t),pos=t>ray.at(-1).t?vec(0,200,0):path[a]
     particles.setMatrixAt(4*i+k,mat.makeTranslation(pos.x,pos.y,pos.z))
    }
   }
   particles.instanceMatrix.needsUpdate=true
  }
  if(bundle&&!s.particles)particles.visible=false
  if(structure&&s.labels){
   if(!full&&!s.bare)labels.push(['磁轭',vec(-12.75,4+spread*7.8,.18),-1,'iron'],['极靴',vec(3.32,-2.4-spread*2.4,.15),1,'shoe'])
   if(!full)labels.push(['励磁线圈',vec(9,2.4,.18),1,'copper'])
  }
  if(bundle&&focus)labels.push(['近轴焦点',focusDot.position,-1,''])
  if(field)labels.push(['探针',pin.position,1,''])

  const vecTags=[]
  pairNow=null
  if(one){
   const tTarget=s.t*dataset.out.at(-1).t
   const idx=LensPhysics.locate(dataset.out,tTarget)
   const o=now=dataset.out[idx]
   track.geometry.setDrawRange(0,idx+1)
   ball.position.set(o.x,-o.z,o.y)
   const vs=[vec(o.br*o.ux,-o.bz,o.br*o.uy),vec(o.a,-o.d,o.b),vec(o.fr*o.ux-o.ft*o.uy,-o.fz,o.fr*o.uy+o.ft*o.ux)]
   const peakB=Math.max(.02,Math.abs(LensPhysics.sample(0,0,s.I*s.sign)[0]))
   const scaleF=dataset.speed*1.602176634e-4
   const lens=[2.75,1.85,2.35],names=['B','v','F'],cls=['vb','vv','vf']
   arrows.forEach((ar,i)=>{
    const mag=vs[i].length()
    // 弱残余场/弱残余力（如离场区 z=6mm 处力仅 ~3 fN）按平滑比例衰减，避免归一化误导为强力
    let factor=1
    if(i===0)factor=Math.min(1,mag/(peakB*.12))
    if(i===2)factor=Math.min(1,(mag*scaleF)/45)
    ar.visible=(s.vector<0||s.vector===i)&&mag>1e-7&&factor>.16
    if(ar.visible){
     const curLen=lens[i]*(.42+.58*factor)
     setArrow(ar,ball.position,vs[i],curLen)
     const tip=ball.position.clone().add(vs[i].clone().normalize().multiplyScalar(curLen+.28))
     vecTags.push({text:names[i],cls:cls[i],xy:project(tip)})
    }
   })
   // 双电子对照（r0 = 0.54 mm vs 1.08 mm）：同 z 位置展示按真实比例缩放的磁力箭头
   if(s.pair&&pairDataset){
    const pidx=LensPhysics.locate(pairDataset.out,tTarget)
    const po=pairNow=pairDataset.out[pidx]
    pairTrack.geometry.setDrawRange(0,pidx+1)
    pairBall.position.set(po.x,-po.z,po.y)
    const pf=vec(po.fr*po.ux-po.ft*po.uy,-po.fz,po.fr*po.uy+po.ft*po.ux)
    const mainF=vs[2].length(),pairF=pf.length()
    if((s.vector<0||s.vector===2)&&pairF*scaleF>8&&mainF*scaleF>8){
     pairForceArrow.visible=true
     const scaled=Math.max(.55,Math.min(2.2,lens[2]*(pairF/mainF)))
     setArrow(pairForceArrow,pairBall.position,pf,scaled)
    }
   }
  }
  renderer.render(scene,cam)
  return {
   hits,pixels:h/range,
   labels:labels.map(([text,pos,side,id])=>({text,xy:project(pos),side,id})),
   vecTags,w,h,now,pairNow,pt:project(ball.position)
  }
 }
 return {render,calc}
}
