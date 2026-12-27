// 后半篇三大核心组件的高精度三维模型与实时光学追迹：
// 1. 两级聚光镜（C1 + 喷射光阑 + C2 + 水冷套 + 真空束流管 + 物镜光阑）
// 2. 物镜光阑（钼微孔推拉条 + 金属波纹管 + 加热电极 + 双级直流对中线圈）
// 3. 三级/四级偏转选孔（环形多孔钼盘 + D1–D4 偏转器 + 有限束径厚板截断）
const Column3D=(()=>{
 const T=THREE,PI=Math.PI,tau=PI*2

 // =========================================================================
 // 1. 两级聚光镜系统（C1 + C2）
 // =========================================================================
 function createCondenserScene(){
  const {renderer,ensureSize,createAlloyLibrary,makeHelpers}=StageHub
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-20,20,15,-15,.1,240)
  const root=new T.Group();scene.add(root)
  const mats=createAlloyLibrary()
  const shell=[],cut=[]
  const {vec,basic,group,mesh,part,barrel,line,clear,syncNight}=makeHelpers(root,mats,shell,cut)

  // 轴向物理坐标映射到 3D Y 轴（1 单位 = 10 mm，z=0 在顶部枪交叉点，向下为正）
  const z2y=z=>13.2-z*.1
  const yC1=z2y(100),ySpray=z2y(152),yC2=z2y(210),yAp=z2y(262)

  // 分部件组，支持拆解与高亮
  const parts={}
  function makePiece(id,baseY=0,spreadY=0){
   const g=group();g.position.y=baseY;g.userData={id,baseY,spreadY};parts[id]=g;return g
  }

  // 外层磁屏蔽筒（含上下端法兰与安装螺钉）
  const shield=makePiece('shield',0,0)
  barrel(shield,10.35,11.15,-14.1,12.6,'shield','section',96)
  barrel(shield,9.7,11.5,12.2,12.85,'iron','section',96)
  barrel(shield,9.7,11.5,-14.35,-13.7,'iron','section',96)
  barrel(shield,11.12,11.2,12.65,12.88,'lip','lip',96)
  barrel(shield,11.12,11.2,-14.38,-14.15,'lip','lip',96)
  for(const yFlange of [12.86,-14.36]){
   for(let j=0;j<10;j++){
    const a=(j+.5)*tau/10,bg=group(shield)
    bg.position.set(10.65*Math.cos(a),yFlange,10.65*Math.sin(a))
    if(bg.position.z>0)shell.push(bg)
    mesh(bg,new T.CylinderGeometry(.28,.28,.16,18),'steel')
   }
  }

  // 中央真空束流管（316L 不锈钢薄壁细管 + 上下真空法兰）
  const liner=makePiece('tube',0,0)
  barrel(liner,1.68,2.05,-14.0,13.1,'steel','steel',84)
  barrel(liner,2.05,2.55,12.4,13.1,'lip','lip',84)
  barrel(liner,2.05,2.55,-14.0,-13.4,'lip','lip',84)

  // 构建单级聚光镜（纯铁磁轭 + 斜锥极靴 + 多层铜绕组 + 外围循环水冷套）
  function buildCondenserLens(id,yCenter,spreadY){
   const g=makePiece(id,yCenter,spreadY)
   for(const s of [1,-1]){
    const yoke=group(g);yoke.scale.y=s
    barrel(yoke,4.2,8.45,2.05,2.85,'iron','section',96)
    barrel(yoke,4.2,8.48,2.85,2.92,'lip','lip',96)
    barrel(yoke,7.42,8.45,.02,2.05,'iron','section',96)
    barrel(yoke,7.44,8.42,2.02,2.06,'shadow','shadow',96)
    // 斜坡极靴（窄缝 0.9 单位，内孔紧贴束流管外壁）
    part(yoke,[[2.16,.52],[2.23,.45],[2.75,.45],[4.2,1.35],[4.2,2.88],[3.85,2.91],[2.16,1.65]],'shoe','shoe',96)
    barrel(yoke,2.17,2.72,.43,.46,'lip','lip',96)
    // 顶部紧固螺钉
    for(let j=0;j<8;j++){
     const a=(j+.5)*tau/8,bg=group(yoke)
     bg.position.set(7.92*Math.cos(a),2.93,7.92*Math.sin(a))
     if(bg.position.z>0)shell.push(bg)
     mesh(bg,new T.CylinderGeometry(.22,.22,.11,14),'edge')
    }
   }
   // 铜绕组骨架 + 内外层绕线 + 剖面铜芯 InstancedMesh
   barrel(g,4.35,7.25,-1.92,1.92,'liner','liner',84)
   for(const s of [-1,1])barrel(g,4.32,7.28,1.92*s-.05,1.92*s+.05,'edge','edge',84)
   for(const r of [4.38,7.23])for(let j=0;j<10;j++){
    const yy=(j-4.5)*.37
    for(let k=0;k<2;k++){
     const w=mesh(g,new T.TorusGeometry(r,.18,8,72,PI),'wire')
     w.rotation.x=(k?1:-1)*PI/2;w.position.y=yy;if(k)shell.push(w)
    }
   }
   for(const [r,d,m] of [[.18,.015,'wire'],[.155,.03,'copper']]){
    const disk=new T.InstancedMesh(new T.CircleGeometry(r,14),mats[m],160)
    let idx=0
    for(const s of [-1,1])for(let a=0;a<8;a++)for(let j=0;j<10;j++){
     disk.setMatrixAt(idx++,new T.Matrix4().makeTranslation(s*(4.52+a*.36),(j-4.5)*.37,d))
    }
    g.add(disk);cut.push(disk)
   }
   // 外围水冷套（青铜水套壳体 + 3 条循环冷却水道截面 + 侧向水管接头）
   barrel(g,8.52,9.45,-2.5,2.5,'water','waterCut',84)
   for(const wy of [-1.45,0,1.45]){
    const ch=new T.InstancedMesh(new T.CircleGeometry(.34,18),mats.shadow,2)
    ch.setMatrixAt(0,new T.Matrix4().makeTranslation(8.98,wy,.025))
    ch.setMatrixAt(1,new T.Matrix4().makeTranslation(-8.98,wy,.025))
    g.add(ch);cut.push(ch)
   }
   const nozzle=mesh(g,new T.CylinderGeometry(.24,.24,1.0,16),'brass')
   nozzle.rotation.z=PI/2;nozzle.position.set(9.85,1.45,0)
   return g
  }
  buildCondenserLens('c1',yC1,2.6)
  buildCondenserLens('c2',yC2,-2.2)

  // 上游喷射光阑（位于 C1 与 C2 之间）
  const spray=makePiece('spray',ySpray,0)
  barrel(spray,.86,1.65,-.16,.16,'moly','molyFace',72)
  barrel(spray,.84,.92,-.18,.18,'lip','lip',72)

  // 下方物镜光阑（位于 C2 下方，带右侧支架片）
  const objAp=makePiece('objAp',yAp,-2.6)
  barrel(objAp,.34,1.66,-.18,.18,'moly','molyFace',72)
  barrel(objAp,.32,.40,-.20,.20,'lip','lip',72)
  const holder=mesh(objAp,new T.BoxGeometry(7.8,.28,.55),'steel')
  holder.position.set(5.55,0,0)

  // 光轴、束腰标记、锁定参考面、三维电子束与流动粒子
  const axisLine=line(root,[vec(0,14.8,0),vec(0,-16.2,0)],0x99a7ae,.65)
  const beamGroup=group(),hitGroup=group()
  const waistRings=[0,1,2].map(i=>{
   const r=mesh(root,new T.TorusGeometry(1,.055,10,48),basic(i===0?0xe06a1c:0x05847a,.95))
   r.rotation.x=PI/2;return r
  })
  // 变焦锁焦模式下显示的目标像面 d3 绿色水平参考环
  const lockPlane=group()
  const lockDisc=mesh(lockPlane,new T.CircleGeometry(2.1,64),basic(0x05847a,.15))
  lockDisc.rotation.x=-PI/2;lockDisc.material.side=T.DoubleSide
  const lockRim=mesh(lockPlane,new T.TorusGeometry(2.1,.045,8,64),basic(0x05847a,.92))
  lockRim.rotation.x=PI/2
  lockPlane.visible=false

  // 流动粒子与截流点
  let particles=null,rayTracks=[]

  // 严格按原文薄透镜成像参数计算：u1=100mm, L12=110mm, zSpray=152mm, zAp=262mm
  function computeOptics(s){
   const u1=100,L12=110,zC1=100,zSpray=152,zC2=210,zAp=262,zEnd=286
   const v1=s.v1
   const u2=L12-v1
   const f1=u1*v1/(u1+v1)
   const zLock=232 // 变焦模式默认锁定的 d3 目标高度（v2_lock = 22 mm）
   const v2Lock=zLock-zC2
   // 参考基准（v1=26, v2=22 => u2=84 => f2_fixed=17.434）
   const f2Fixed=(84*v2Lock)/(84+v2Lock)
   let v2,f2
   if(s.mode===1){
    if(s.zoomLock){
     v2=v2Lock;f2=u2*v2/(u2+v2)
    }else{
     f2=f2Fixed;v2=u2*f2/(u2-f2)
    }
   }else{
    v2=s.v2;f2=u2*v2/(u2+v2)
   }
   const zD2=zC1+v1,zD3=zC2+v2
   const m1=u1/v1,m2=u2/v2,mTotal=m1*m2
   const d1=20,d2=d1/m1,d3=d2/m2

   // 射线追迹：从电子枪交叉点以固定半角展开，经 C1、喷射光阑、C2、物镜光阑
   const R1=.16 // 3D 中交叉点源半径（视觉放大）
   const thetaMax=.0135 // 初始发射张角，使外围射线在 C1 处铺开至 r ~ 1.35
   const rSpray=.86,rAp=.34
   const tracks=[],hitsSpray=[],hitsAp=[]
   let totalRays=0,passedRays=0

   // 加入紧贴轴心的核心光束圈，保证强激励 100× 时仍有正中心一小撮探针电子钻过物镜光阑小孔
   const rings=[[.022,6],[.065,6],[.26,8],[.62,8],[1.0,10]]
   for(const [frac,count] of rings){
    for(let k=0;k<count;k++){
     totalRays++
     const ang=k*tau/count,cs=Math.cos(ang),sn=Math.sin(ang)
     const r0=frac<.08?0:R1*(k%2===0?.6:-.6)*frac
     const slope0=thetaMax*frac
     const segs=[[0,r0]]
     const rC1=r0+slope0*zC1
     segs.push([zC1,rC1])
     const slope1=slope0-rC1/f1
     const rAtSpray=rC1+slope1*(zSpray-zC1)
     if(Math.abs(rAtSpray)>rSpray){
      segs.push([zSpray,rAtSpray])
      hitsSpray.push([rAtSpray*cs,ySpray+.05,rAtSpray*sn])
      tracks.push({segs,cs,sn,passed:false,stoppedAt:'spray'})
      continue
     }
     const rC2=rC1+slope1*(zC2-zC1)
     segs.push([zC2,rC2])
     const slope2=slope1-rC2/f2
     const rAtAp=rC2+slope2*(zAp-zC2)
     if(Math.abs(rAtAp)>rAp){
      segs.push([zAp,rAtAp])
      hitsAp.push([rAtAp*cs,yAp+.05,rAtAp*sn])
      tracks.push({segs,cs,sn,passed:false,stoppedAt:'ap'})
      continue
     }
     passedRays++
     const rEnd=rC2+slope2*(zEnd-zC2)
     segs.push([zAp,rAtAp],[zEnd,rEnd])
     tracks.push({segs,cs,sn,passed:true,stoppedAt:''})
    }
   }

   // 解析几何通量比：以近轴半角换算到达物镜光阑的束斑半径，强激励(100×)约 1.4%，弱激励 EDS 升至 >60%
   const refTheta=.0015
   const edgeAtC1=refTheta*zC1
   const edgeSlope1=refTheta-edgeAtC1/f1
   const edgeAtC2=edgeAtC1+edgeSlope1*(zC2-zC1)
   const edgeSlope2=edgeSlope1-edgeAtC2/f2
   const edgeAtAp=Math.abs(edgeAtC2+edgeSlope2*(zAp-zC2))
   const transRatio=Math.min(1,Math.pow(rAp/Math.max(edgeAtAp,rAp),2))

   return {v1,v2,u2,f1,f2,zD2,zD3,zLock,m1,m2,mTotal,d1,d2,d3,tracks,hitsSpray,hitsAp,transRatio,passedRays,totalRays,drift:zD3-zLock}
  }

  let cached=null,lastKey=''
  function rebuildBeams(s){
   const key=[s.mode,s.v1.toFixed(2),s.v2.toFixed(2),s.zoomLock?1:0].join()
   if(key===lastKey&&cached)return cached
   lastKey=key
   cached=computeOptics(s)
   clear(beamGroup);clear(hitGroup)
   rayTracks=[]
   for(const tr of cached.tracks){
    const pts=tr.segs.map(([z,r])=>vec(r*tr.cs,z2y(z),r*tr.sn))
    const col=tr.passed?0xf28a2d:0xa65020
    const alpha=tr.passed?.86:.26
    line(beamGroup,pts,col,alpha)
    rayTracks.push({pts,passed:tr.passed})
   }
   // 截流撞击环点（被喷射光阑与物镜光阑挡掉的电子）
   const allHits=cached.hitsSpray.concat(cached.hitsAp)
   if(allHits.length){
    const hm=new T.InstancedMesh(new T.SphereGeometry(.075,8,6),basic(0xd05218,.88),allHits.length)
    const m4=new T.Matrix4()
    allHits.forEach(([x,y,z],i)=>hm.setMatrixAt(i,m4.makeTranslation(x,y,z)))
    hitGroup.add(hm)
   }
   // 粒子流
   particles=new T.InstancedMesh(new T.SphereGeometry(.085,8,6),basic(0xff993b),rayTracks.length*3)
   particles.frustumCulled=false
   beamGroup.add(particles)
   // 三个束腰环的位置与相对尺寸
   const r1=.22,r2=Math.max(.07,r1*(cached.d2/cached.d1)*1.4),r3=Math.max(.055,r1*(cached.d3/cached.d1)*4.2)
   waistRings[0].position.y=z2y(0);waistRings[0].scale.setScalar(r1)
   waistRings[1].position.y=z2y(cached.zD2);waistRings[1].scale.setScalar(r2)
   waistRings[2].position.y=z2y(cached.zD3);waistRings[2].scale.setScalar(r3)
   lockPlane.position.y=z2y(cached.zLock)
   return cached
  }

  function render(s,motion){
   const [w,h]=ensureSize()
   if(!w||!h)return {labels:[],w:0,h:0,metrics:null}
   syncNight()
   const info=rebuildBeams(s)
   const {pitch,yaw,spread,zoom,cy}=motion
   const range=motion.fov/zoom*Math.max(1,1.35*h/w)
   cam.top=range/2;cam.bottom=-cam.top;cam.right=cam.top*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()
   cam.position.set(96*Math.sin(yaw)*Math.cos(pitch),cy+96*Math.sin(pitch),96*Math.cos(pitch)*Math.cos(yaw))
   cam.lookAt(0,cy,0);cam.updateMatrixWorld()
   const project=pt=>{const v=pt.clone().project(cam);return [(1+v.x)*w/2,(1-v.y)*h/2]}

   const full=!s.cut
   shell.forEach(m=>m.visible=full);cut.forEach(m=>m.visible=!full)
   for(const g of Object.values(parts)){
    g.position.y=g.userData.baseY+spread*g.userData.spreadY
    if(g.userData.id==='shield')g.position.x=-spread*5.2
   }
   const isStruct=s.mode===2
   beamGroup.visible=hitGroup.visible=!isStruct
   waistRings.forEach(r=>r.visible=!isStruct)
   lockPlane.visible=s.mode===1
   axisLine.visible=true

   // 部件高亮
   const target=s.preview||s.part
   for(const [k,m] of Object.entries(mats)){
    let hi=0
    if(target==='shield'&&k==='shield')hi=1
    if(target==='water'&&(k==='water'||k==='waterCut'||k==='brass'))hi=1
    if(target==='lens'&&(k==='iron'||k==='section'||k==='shoe'||k==='wire'||k==='copper'))hi=1
    if(target==='tube'&&k==='steel')hi=1
    if(target==='ap'&&(k==='moly'||k==='molyFace'))hi=1
    m.uniforms.selectPart.value=hi
   }

   // 粒子沿束路推进
   if(!isStruct&&particles){
    particles.visible=!!s.play||!!s.particles
    if(particles.visible){
     const m4=new T.Matrix4()
     for(let i=0;i<rayTracks.length;i++){
      const {pts}=rayTracks[i]
      for(let k=0;k<3;k++){
       const u=(s.t+i*.37+k/3)%1
       const segF=u*(pts.length-1),idx=Math.min(pts.length-2,Math.floor(segF))
       const pos=pts[idx].clone().lerp(pts[idx+1],segF-idx)
       particles.setMatrixAt(3*i+k,m4.makeTranslation(pos.x,pos.y,pos.z))
      }
     }
     particles.instanceMatrix.needsUpdate=true
    }
   }

   const labels=[]
   if(s.labels){
    if(isStruct){
     labels.push(
      ['外层磁屏蔽筒',vec(-10.8-spread*5.2,9.2,.1),-1,'shield'],
      ['水冷套',vec(9.2,yC1+spread*2.6+1.4,.1),1,'water'],
      ['上聚光镜 C1',vec(-6.2,yC1+spread*2.6,.1),-1,'lens'],
      ['真空束流管',vec(1.9,8.4,.1),1,'tube'],
      ['喷射光阑',vec(-1.4,ySpray,.1),-1,'ap'],
      ['下聚光镜 C2',vec(6.2,yC2-spread*2.2,.1),1,'lens'],
      ['物镜光阑',vec(4.8,yAp-spread*2.6,.1),1,'ap']
     )
    }else{
     labels.push(
      ['C1',vec(-7.8,yC1,.1),-1,'lens'],
      ['喷射光阑',vec(1.6,ySpray,.1),1,'ap'],
      ['C2',vec(-7.8,yC2,.1),-1,'lens'],
      ['物镜光阑',vec(3.6,yAp,.1),1,'ap'],
      ['束腰 d₂',vec(.5,z2y(info.zD2),0),1,''],
      ['像面 d₃',vec(-.5,z2y(info.zD3),0),-1,'']
     )
    }
   }
   renderer.render(scene,cam)
   return {labels:labels.map(([text,pos,side,id])=>({text,xy:project(pos),side,id})),w,h,metrics:info,pixels:h/range}
  }
  return {render}
 }

 // =========================================================================
 // 2. 物镜光阑 + 推拉杆波纹管 + 双级直流对中线圈
 // =========================================================================
 function createApertureScene(){
  const {renderer,ensureSize,createAlloyLibrary,makeHelpers}=StageHub
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-20,20,15,-15,.1,220)
  const root=new T.Group();scene.add(root)
  const mats=createAlloyLibrary()
  const shell=[],cut=[]
  const {vec,basic,group,mesh,part,barrel,line,clear,makeArrow,setArrow,syncNight}=makeHelpers(root,mats,shell,cut)

  const yUp=5.9,yLow=2.1,yAp=-1.6,yObj=-6.6,ySample=-9.6

  // 镜筒腔体（半剖不锈钢管壁 + 真空侧法兰）
  const housing=group()
  barrel(housing,5.6,6.55,-5.4,9.4,'shield','section',84)
  barrel(housing,5.2,5.6,-5.4,9.4,'steel','steel',84)
  barrel(housing,5.15,6.85,9.0,9.5,'iron','section',84)
  barrel(housing,5.15,6.85,-5.5,-5.0,'iron','section',84)
  // 侧面真空波纹管接口法兰（位于 +X 侧，y=yAp）
  const sidePort=group(housing)
  sidePort.position.set(6.55,yAp,0);sidePort.rotation.z=-PI/2
  mesh(sidePort,new T.CylinderGeometry(1.45,1.45,.85,36),'steel').position.y=.4
  mesh(sidePort,new T.CylinderGeometry(1.95,1.95,.32,36),'iron').position.y=.95
  for(let j=0;j<6;j++){
   const a=j*tau/6
   const bolt=mesh(sidePort,new T.CylinderGeometry(.13,.13,.15,12),'lip')
   bolt.position.set(1.68*Math.cos(a),1.15,1.68*Math.sin(a))
  }

  // 下方物镜上极靴入口轮廓（半剖示意参照）
  const objGuide=group()
  objGuide.position.y=yObj
  part(objGuide,[[1.55,-.9],[1.65,-.98],[2.6,-.98],[4.8,-.1],[4.8,.75],[4.1,.75],[1.55,-.15]],'shoe','shoe',84)

  // 双级直流对中线圈（上下两层四极鞍形铜绕组 + 陶瓷绝缘定位环）
  const coilsGroup=group()
  const coilSets=[]
  for(const [idx,yy] of [[0,yUp],[1,yLow]]){
   const cg=group(coilsGroup);cg.position.y=yy
   // 内层陶瓷绝缘套环
   barrel(cg,2.35,2.75,-1.05,1.05,'ceramic','ceramic',64)
   // 四极铜线圈（前后左右四个弧段绕组）
   const quads=[]
   for(let q=0;q<4;q++){
    const a=q*PI/2
    const qg=group(cg);qg.rotation.y=a
    const body=mesh(qg,new T.BoxGeometry(.78,1.55,1.45),'wire')
    body.position.set(3.25,0,0)
    const core=mesh(qg,new T.BoxGeometry(.52,1.25,1.15),'copper')
    core.position.set(3.25,0,0)
    // 绕组横向细纹环
    for(let k=-2;k<=2;k++){
     const rib=mesh(qg,new T.BoxGeometry(.84,.08,1.50),'brass')
     rib.position.set(3.25,k*.28,0)
    }
    if(q===1)shell.push(qg) // 剖切时隐去最前端 (+Z) 绕组便于看清内部束路
    quads.push(qg)
   }
   coilSets.push({cg,quads,yy})
  }
  const bArrows=[0,1].map(()=>makeArrow(root,0x08857e,.05,.15,.4))

  // 钼微孔光阑条（带 5 个真实通孔）+ 加热夹持座 + 推拉杆 + 可伸缩波纹管
  const stripGroup=group()
  stripGroup.position.y=yAp
  const HOLES=[
   {um:10,x:-3.5,r:.14},
   {um:20,x:-1.75,r:.22},
   {um:30,x:0,r:.30},
   {um:60,x:1.75,r:.48},
   {um:120,x:3.5,r:.70}
  ]
  // ExtrudeGeometry 构造真实 5 孔钼条
  const stripShape=new T.Shape()
  const sw=5.1,sh=.95
  stripShape.moveTo(-sw,-sh);stripShape.lineTo(sw,-sh);stripShape.lineTo(sw,sh);stripShape.lineTo(-sw,sh);stripShape.closePath()
  for(const h of HOLES){
   const holePath=new T.Path()
   holePath.absarc(h.x,0,h.r,0,tau,true)
   stripShape.holes.push(holePath)
  }
  const stripGeo=new T.ExtrudeGeometry(stripShape,{depth:.24,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:2,curveSegments:32})
  stripGeo.rotateX(-PI/2)
  stripGeo.translate(0,-.12,0)
  const molyStrip=mesh(stripGroup,stripGeo,'moly')

  // 孔边高亮环（标记当前选中的目标孔）
  const activeHoleRing=mesh(stripGroup,new T.TorusGeometry(1,.045,8,40),basic(0x05847a,.95))
  activeHoleRing.rotation.x=PI/2;activeHoleRing.position.y=.17

  // 加热自清洁夹持座 + 陶瓷绝缘子 + 镀金加热电极丝 + 推拉杆 + 外部微分头
  const clampSeat=group(stripGroup)
  clampSeat.position.set(5.45,0,0)
  mesh(clampSeat,new T.BoxGeometry(1.1,.52,2.1),'steel')
  for(const zs of [-.68,.68]){
   mesh(clampSeat,new T.CylinderGeometry(.12,.12,.6,14),'lip').position.set(.15,0,zs)
   // 陶瓷绝缘套管与镀金加热丝
   const ins=mesh(clampSeat,new T.CylinderGeometry(.15,.15,1.2,14),'ceramic')
   ins.rotation.z=PI/2;ins.position.set(1.05,.04,zs*.65)
   const lead=mesh(clampSeat,new T.CylinderGeometry(.05,.05,3.2,10),'gold')
   lead.rotation.z=PI/2;lead.position.set(2.3,.04,zs*.65)
  }
  // 主推拉杆（向右伸出，紧凑收束确保旋钮完整落在画幅内）
  const rod=mesh(stripGroup,new T.CylinderGeometry(.26,.26,8.4,24),'steel')
  rod.rotation.z=PI/2;rod.position.set(9.8,0,0)
  // 微分头滚花旋钮（固定在推拉杆右端）
  const knob=group(stripGroup)
  knob.position.set(12.2,0,0);knob.rotation.z=-PI/2
  mesh(knob,new T.CylinderGeometry(.90,.90,1.4,32),'iron').position.y=.5
  mesh(knob,new T.CylinderGeometry(.96,.96,.32,32),'lip').position.y=1.25
  mesh(knob,new T.CylinderGeometry(.66,.66,1.1,32),'brass').position.y=1.95

  // 金属波纹管（位于法兰 x=7.65 与微分头端面之间，随推拉杆真实压缩/伸长！）
  const bellowsGroup=group()
  bellowsGroup.position.set(7.65,yAp,0);bellowsGroup.rotation.z=-PI/2
  const bPts=[]
  const corrugations=13
  for(let i=0;i<=corrugations*2;i++){
   const r=i%2===0?.72:1.18
   bPts.push(new T.Vector2(r,i/(corrugations*2)))
  }
  const bellowsMesh=mesh(bellowsGroup,new T.LatheGeometry(bPts,40),'steel')

  // 底部样品面、景深光带、光轴与电子束
  const samplePlate=group();samplePlate.position.y=ySample
  mesh(samplePlate,new T.CylinderGeometry(3.4,3.4,.28,48),'iron')
  mesh(samplePlate,new T.CylinderGeometry(3.1,3.1,.31,48),'edge')
  const dofBand=mesh(root,new T.CylinderGeometry(.9,.9,1,32,1,true),basic(0x05847a,.16))
  dofBand.material.side=T.DoubleSide
  line(root,[vec(0,11.2,0),vec(0,ySample+.18,0)],0x99a7ae,.65)

  const beamGroup=group(),hitRing=mesh(root,new T.TorusGeometry(.5,.055,8,48),basic(0xe05514,.72))
  hitRing.rotation.x=PI/2;hitRing.position.y=yAp+.16
  let particles=null,rayTracks=[]

  let lastKey='',cached=null
  function rebuild(s){
   const key=[s.mode,s.holeIdx,s.shift.toFixed(1),s.tilt.toFixed(1)].join()
   if(key===lastKey&&cached)return cached
   lastKey=key
   const hole=HOLES[s.holeIdx]
   const L_mm=10 // 基准物镜光阑到样品距离 10 mm
   const alpha_mrad=hole.um/(2*L_mm) // mrad
   const relCurrent=Math.pow(hole.um/30,2)
   const relCs=Math.pow(alpha_mrad/1.5,3)
   const relDiff=1.5/alpha_mrad

   // 电子对中偏转（mode===1 时，光阑锁在 30μm 中心孔，Shift/Tilt 改变束路）
   const shift3d=s.mode===1?(s.shift/35)*1.45:0
   const tiltSlope=s.mode===1?(s.tilt/15)*.14:0
   // 光阑条在 mode===1 时也可轻微偏离作为“未对中”基准（固定在 x=0 展示束偏离，或让电子束初始带偏心）
   const beamInX=s.mode===1?-0.95:0 // 模拟枪来电子束存在固定偏心，靠 Shift 拉回孔心！
   const xAtHole=beamInX+shift3d
   // 上下对中线圈折点计算：
   // 电子从 y=11.0 垂直入射在 x=beamInX -> 经上对中 y=yUp 折向 -> 下对中 y=yLow 折向过孔 (xAtHole, yAp) 并带出射斜率 tiltSlope
   // 下对中位置 xLow = xAtHole - tiltSlope*(yLow - yAp)
   const xLow=xAtHole-tiltSlope*(yLow-yAp)
   const xUp=beamInX
   // 经物镜区 yObj=-6.6 到样品面 ySample=-9.6
   const xObj=xAtHole+tiltSlope*(yAp-yObj)

   clear(beamGroup);rayTracks=[]
   const rHole=hole.r
   const rInBeam=1.35 // 入射到光阑处的宽束半径
   // 构建三维入射束锥与穿孔后的会聚束锥
   for(let ring=0;ring<3;ring++){
    const frac=[.28,.62,1.0][ring]
    const nAng=ring===0?6:10
    for(let k=0;k<nAng;k++){
     const ang=k*tau/nAng,cs=Math.cos(ang),sn=Math.sin(ang)
     const rx=rInBeam*frac*cs,rz=rInBeam*frac*sn
     // 入射到达光阑面的坐标
     const hx=xAtHole+rx,hz=rz
     const distToHole=Math.hypot(hx,hz)
     const passed=distToHole<=rHole*.98
     const pts=[
      vec(xUp+rx*.9,11.0,rz*.9),
      vec(xUp+rx*.92,yUp,rz*.92),
      vec(xLow+rx*.96,yLow,rz*.96),
      vec(hx,yAp+.14,hz)
     ]
     if(passed){
      // 穿过微孔后，向样品焦点汇聚（焦面半径收缩；若有 tilt 则偏离磁轴斜穿物镜）
      const xFocus=tiltSlope*4.2 // 斜穿物镜带来的焦面偏位示意
      pts.push(vec(xObj+hx*.75,yObj,hz*.75),vec(xFocus,ySample+.16,0))
     }
     const col=passed?(frac>.75?0xe87b22:0x079086):0x9d5b34
     const alpha=passed?.82:.22
     line(beamGroup,pts,col,alpha)
     rayTracks.push({pts,passed})
    }
   }
   // 主中心射线加粗高亮
   const centerPts=[vec(xUp,11.0,0),vec(xUp,yUp,0),vec(xLow,yLow,0),vec(xAtHole,yAp+.14,0)]
   const centerPassed=Math.abs(xAtHole)<=rHole*.98
   if(centerPassed)centerPts.push(vec(xObj,yObj,0),vec(tiltSlope*4.2,ySample+.16,0))
   line(beamGroup,centerPts,centerPassed?0xd85512:0xc93524,.98,true)

   particles=new T.InstancedMesh(new T.SphereGeometry(.072,8,6),basic(0xff993b),rayTracks.length*2)
   particles.frustumCulled=false;beamGroup.add(particles)

   // 孔周截流发光环半径贴合当前微孔外缘
   hitRing.scale.setScalar(rHole/.5+.25)
   hitRing.position.x=0

   // 景深光带高度随 1/alpha 反比变化
   const dofH=Math.min(2.8,Math.max(.35,1.35/alpha_mrad))
   dofBand.scale.set(rHole*1.5+.25,dofH,rHole*1.5+.25)
   dofBand.position.set(tiltSlope*4.2,ySample+.16+dofH/2,0)

   // 对中偏差读数（换算回 μm 与 mrad）
   const residualUm=Math.round((xAtHole/1.45)*35)
   const aligned=Math.abs(residualUm)<=2&&Math.abs(s.tilt)<=1

   cached={hole,alpha_mrad,relCurrent,relCs,relDiff,xAtHole,xUp,xLow,residualUm,aligned,centerPassed,dof_um:50/alpha_mrad}
   return cached
  }

  function render(s,motion){
   const [w,h]=ensureSize()
   if(!w||!h)return {labels:[],w:0,h:0,metrics:null}
   syncNight()
   const info=rebuild(s)
   const {pitch,yaw,spread,zoom,cy}=motion
   const range=motion.fov/zoom*Math.max(1,1.3*h/w)
   cam.top=range/2;cam.bottom=-cam.top;cam.right=cam.top*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()
   cam.position.set(84*Math.sin(yaw)*Math.cos(pitch),cy+84*Math.sin(pitch),84*Math.cos(pitch)*Math.cos(yaw))
   cam.lookAt(0,cy,0);cam.updateMatrixWorld()
   const project=pt=>{const v=pt.clone().project(cam);return [(1+v.x)*w/2,(1-v.y)*h/2]}

   const full=!s.cut
   shell.forEach(m=>m.visible=full);cut.forEach(m=>m.visible=!full)

   // 平滑移动钼光阑条，让当前选中的微孔对准光轴 x=0
   const targetX=s.mode===1?0:-info.hole.x
   if(motion.stripX===undefined)motion.stripX=targetX
   stripGroup.position.x=motion.stripX+spread*4.5
   activeHoleRing.position.x=info.hole.x
   activeHoleRing.scale.setScalar(info.hole.r+.08)

   // 波纹管实时贴合法兰到微分头的真实跨度！
   const knobBaseX=stripGroup.position.x+11.9
   const bSpan=Math.max(1.8,knobBaseX-7.65)
   bellowsGroup.scale.set(1,bSpan,1)

   // 拆解位移
   coilsGroup.position.y=spread*2.6
   objGuide.position.y=yObj-spread*2.4
   samplePlate.position.y=ySample-spread*3.0

   const isStruct=s.mode===2
   beamGroup.visible=hitRing.visible=dofBand.visible=!isStruct
   // 对中模式下显示双级线圈横向偏转磁场箭头
   const showAlignArrows=s.mode===1&&(Math.abs(info.xLow-info.xUp)>.04||Math.abs(s.tilt)>.4)
   bArrows[0].visible=bArrows[1].visible=showAlignArrows
   if(showAlignArrows){
    const d1=info.xLow-info.xUp
    const d2=(info.xAtHole-info.xLow)-(info.xLow-info.xUp)
    setArrow(bArrows[0],vec(info.xUp,yUp,0),vec(0,0,d1>=0?1:-1),Math.min(2.2,.6+Math.abs(d1)*1.4))
    setArrow(bArrows[1],vec(info.xLow,yLow,0),vec(0,0,d2>=0?1:-1),Math.min(2.2,.6+Math.abs(d2)*1.4))
   }

   // 高亮部件
   const target=s.preview||s.part
   for(const [k,m] of Object.entries(mats)){
    let hi=0
    if(target==='moly'&&(k==='moly'||k==='molyFace'))hi=1
    if(target==='bellows'&&k==='steel')hi=1
    if(target==='coils'&&(k==='wire'||k==='copper'))hi=1
    if(target==='heater'&&(k==='ceramic'||k==='gold'))hi=1
    m.uniforms.selectPart.value=hi
   }

   if(!isStruct&&particles){
    particles.visible=!!s.play||!!s.particles
    if(particles.visible){
     const m4=new T.Matrix4()
     for(let i=0;i<rayTracks.length;i++){
      const {pts}=rayTracks[i]
      for(let k=0;k<2;k++){
       const u=(s.t+i*.41+k*.5)%1
       const segF=u*(pts.length-1),idx=Math.min(pts.length-2,Math.floor(segF))
       const pos=pts[idx].clone().lerp(pts[idx+1],segF-idx)
       particles.setMatrixAt(2*i+k,m4.makeTranslation(pos.x,pos.y,pos.z))
      }
     }
     particles.instanceMatrix.needsUpdate=true
    }
   }

   const labels=[]
   if(s.labels){
    if(isStruct){
     labels.push(
      ['上对中线圈',vec(-3.5,yUp+spread*2.6,.1),-1,'coils'],
      ['下对中线圈',vec(-3.5,yLow+spread*2.6,.1),-1,'coils'],
      ['钼微孔薄片',vec(stripGroup.position.x-1.2,yAp,.1),-1,'moly'],
      ['加热电极座',vec(stripGroup.position.x+6.4,yAp+.4,.1),1,'heater'],
      ['真空波纹管',vec(9.6,yAp-1.1,.1),1,'bellows']
     )
    }else if(s.mode===1){
     labels.push(
      ['上对中 (Shift)',vec(-3.4,yUp,.1),-1,'coils'],
      ['下对中 (Tilt)',vec(-3.4,yLow,.1),-1,'coils'],
      ['物镜光阑 (30 μm)',vec(3.2,yAp,.1),1,'moly'],
      ['物镜入口',vec(-3.6,yObj,.1),-1,'']
     )
    }else{
     labels.push(
      ['双级对中线圈',vec(-3.5,(yUp+yLow)/2,.1),-1,'coils'],
      ['钼微孔条 ('+info.hole.um+' μm)',vec(stripGroup.position.x+2.4,yAp+.2,.1),1,'moly'],
      ['波纹管推拉杆',vec(9.5,yAp-1.2,.1),1,'bellows'],
      ['物镜入口',vec(-3.6,yObj,.1),-1,'']
     )
    }
   }
   renderer.render(scene,cam)
   return {labels:labels.map(([text,pos,side,id])=>({text,xy:project(pos),side,id})),w,h,metrics:info,pixels:h/range,targetX}
  }
  return {render,HOLES}
 }

 // =========================================================================
 // 3. 三级与四级偏转选孔 + 环形多孔钼光阑盘 + 有限束径厚板截断
 // =========================================================================
 function createSelectorScene(){
  const {renderer,ensureSize,createAlloyLibrary,makeHelpers}=StageHub
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-20,20,15,-15,.1,220)
  const root=new T.Group();scene.add(root)
  const mats=createAlloyLibrary()
  const shell=[],cut=[]
  const {vec,basic,group,mesh,part,barrel,line,clear,syncNight}=makeHelpers(root,mats,shell,cut)

  // 光阑盘固定在 yAp=+1.2；三级对称间距 b=c=8.8 (1:-2:1)；四级上下对称间距 4.2 (+1:-1:-1:+1)
  const yAp=1.2,R_RING=2.55
  const y3=[8.4,-.4,-9.2]
  const y4=[8.4,4.2,-2.8,-7.0]
  const yObj=-10.6

  // 环形多孔钼光阑盘配置（紧扣 fig03_09e：中心主力孔 + 外围等半径环形 5 孔）
  const DISK_HOLES=[
   {id:0,um:30,ring:false,ang:0,x:0,z:0,r:.34,label:'中心 30 μm'},
   {id:1,um:10,ring:true,ang:0,x:R_RING,z:0,r:.20,label:'10 μm'},
   {id:2,um:20,ring:true,ang:tau/5,x:R_RING*Math.cos(tau/5),z:R_RING*Math.sin(tau/5),r:.26,label:'20 μm'},
   {id:3,um:60,ring:true,ang:2*tau/5,x:R_RING*Math.cos(2*tau/5),z:R_RING*Math.sin(2*tau/5),r:.38,label:'60 μm'},
   {id:4,um:120,ring:true,ang:3*tau/5,x:R_RING*Math.cos(3*tau/5),z:R_RING*Math.sin(3*tau/5),r:.48,label:'120 μm'},
   {id:5,um:7.5,ring:true,ang:4*tau/5,x:R_RING*Math.cos(4*tau/5),z:R_RING*Math.sin(4*tau/5),r:.16,label:'7.5 μm'}
  ]

  // 半剖外护筒
  const outerShell=group()
  barrel(outerShell,6.0,6.6,-10.2,10.2,'shield','section',84)
  barrel(outerShell,5.8,6.85,9.7,10.25,'iron','section',84)
  barrel(outerShell,5.8,6.85,-10.25,-9.7,'iron','section',84)

  // 物镜入口磁轴参考极靴
  const objTop=group();objTop.position.y=yObj
  part(objTop,[[1.25,-.95],[1.38,-1.05],[2.4,-1.05],[4.6,-.15],[4.6,.6],[3.9,.6],[1.25,-.2]],'shoe','shoe',84)

  // 八极精密偏转器模块工厂（支持 3 级 / 4 级动态定位）
  function buildDeflector(tag){
   const g=group()
   barrel(g,4.35,4.9,-.78,.78,'ceramic','ceramic',64)
   barrel(g,4.9,5.35,-.82,.82,'iron','section',64)
   // 8 块镀金静电/电磁偏转极板（剖切时隐藏最前 2 块）
   for(let q=0;q<8;q++){
    const a=q*tau/8
    const pg=group(g);pg.rotation.y=a
    const plate=mesh(pg,new T.BoxGeometry(.36,1.35,.92),'gold')
    plate.position.set(3.98,0,0)
    const pin=mesh(pg,new T.CylinderGeometry(.08,.08,.7,10),'brass')
    pin.rotation.z=PI/2;pin.position.set(4.55,0,0)
    if(Math.sin(a)>.45)shell.push(pg)
   }
   g.userData={tag}
   return g
  }
  const defs=[0,1,2,3].map(i=>buildDeflector('D'+(i+1)))

  // 环形多孔钼光阑盘（真实 6 通孔，厚度沿 Y 轴动态缩放！）
  const diskWrap=group();diskWrap.position.y=yAp
  const diskShape=new T.Shape()
  diskShape.absarc(0,0,4.55,0,tau,false)
  for(const h of DISK_HOLES){
   const p=new T.Path()
   p.absarc(h.x,-h.z,h.r,0,tau,true) // rotateX(-PI/2) 把 2D (x,y) 映到 3D (x,-y)
   diskShape.holes.push(p)
  }
  const diskGeo=new T.ExtrudeGeometry(diskShape,{depth:1,bevelEnabled:false,curveSegments:28})
  diskGeo.rotateX(-PI/2)
  diskGeo.translate(0,-.5,0)
  const diskMesh=mesh(diskWrap,diskGeo,'moly')
  // 外圈不锈钢夹环与定位螺钉
  barrel(diskWrap,4.55,5.3,-.36,.36,'steel','steel',72)
  for(let j=0;j<6;j++){
   const a=j*tau/6
   const sc=mesh(diskWrap,new T.CylinderGeometry(.14,.14,.8,12),'lip')
   sc.position.set(4.92*Math.cos(a),0,4.92*Math.sin(a))
   if(sc.position.z>0)shell.push(sc)
  }
  // 等半径环形参考虚线圆
  const ringPts=Array.from({length:65},(_,i)=>vec(R_RING*Math.cos(i*tau/64),.02,R_RING*Math.sin(i*tau/64)))
  const ringGuide=line(diskWrap,ringPts,0x057e77,.65)
  const holeHalo=mesh(diskWrap,new T.TorusGeometry(1,.055,8,36),basic(0x05847a,.95))
  holeHalo.rotation.x=PI/2

  // 光轴、束路、有限束径半透明束管与粒子
  line(root,[vec(0,11.6,0),vec(0,-12.6,0)],0x99a7ae,.65)
  const beamGroup=group()
  let particles=null,centerPts=[]

  // 有限束径双圆交集精确计算（半径 r，错位 delta）
  function circularOverlap(d_um,t_um,tanTheta){
   const delta=t_um*Math.abs(tanTheta)
   const r=d_um/2
   if(delta<=1e-6)return {trans:1,delta:0,aspect:1}
   if(delta>=2*r)return {trans:0,delta,aspect:0}
   const area=2*r*r*Math.acos(delta/(2*r))-(delta/2)*Math.sqrt(4*r*r-delta*delta)
   return {trans:area/(PI*r*r),delta,aspect:(d_um-delta)/d_um}
  }

  let lastKey='',cached=null
  function computePath(s){
   const key=[s.stages,s.diskHole,s.thick,s.misalign.toFixed(2)].join()
   if(key===lastKey&&cached)return cached
   lastKey=key

   const hole=DISK_HOLES[s.diskHole]
   const stages=s.stages // 2, 3, 4
   const R=hole.ring?R_RING:0
   const ang=hole.ang,cs=Math.cos(ang),sn=Math.sin(ang)
   // 教学物理孔内倾角标度：三级斜穿角 tan(theta) = 0.10 (100 mrad ≈ 5.7°)，四级或中心孔为 0
   const tanHolePhys=(hole.ring&&stages!==4)?.10:0
   const overlap=circularOverlap(hole.um,s.thick,tanHolePhys)

   // 下游归轴失准量（mode===2 偏心检验时生效，0 表示精准归轴）
   const err=s.misalign // -1..1 对应物镜入口偏移 -40..+40 μm
   const err3d=err*1.1

   // 计算三维关键折点 (r_along_phi, y)
   let nodes=[],ys=[],ratios=[],exitR=0,exitAngleMrad=0
   if(stages===4){
    ys=y4
    const rExit=err3d
    nodes=[
     [0,11.2],
     [0,y4[0]],
     [R,y4[1]],
     [R,yAp],
     [R,y4[2]],
     [rExit,y4[3]],
     [rExit,yObj-1.6]
    ]
    ratios=hole.ring?['+1','−1','−1','+1']:['0','0','0','0']
    exitR=Math.round(err*40)
    exitAngleMrad=0
   }else if(stages===3){
    ys=y3
    const k1=R/(y3[0]-yAp)
    const rD2=k1*(y3[0]-y3[1])
    const rExit=err3d
    nodes=[
     [0,11.2],
     [0,y3[0]],
     [R,yAp],
     [rD2,y3[1]],
     [rExit,y3[2]],
     [rExit,yObj-1.6]
    ]
    ratios=hole.ring?['+1','−2','+1']:['0','0','0']
    exitR=Math.round(err*40)
    exitAngleMrad=0
   }else{
    // 两级偏转对比（无 D3：回到光轴但残留倾角！）
    ys=[y3[0],y3[1]]
    const k1=R/(y3[0]-yAp)
    const rD2=k1*(y3[0]-y3[1])
    const rAtObj=rD2-k1*(y3[1]-(yObj-1.6))
    nodes=[
     [0,11.2],
     [0,y3[0]],
     [R,yAp],
     [rD2,y3[1]],
     [0,y3[2]],
     [rAtObj,yObj-1.6]
    ]
    ratios=hole.ring?['+1','−2']:['0','0']
    exitR=0
    exitAngleMrad=hole.ring?-100:0
   }

   clear(beamGroup)
   centerPts=nodes.map(([r,y])=>vec(r*cs,y,r*sn))
   // 截断时只画到光阑孔处实线，后续画虚线提示“完全截断”
   const blocked=overlap.trans<=.001
   const cutIdx=nodes.findIndex(([,y])=>Math.abs(y-yAp)<.01)

   // 主中心射线
   if(!blocked){
    line(beamGroup,centerPts,0xd85512,.98,true)
    // 围绕主射线构建 8 条包络束线（体现真实有限束径）
    const rBeam=Math.min(.26,hole.r*.82)
    for(let k=0;k<8;k++){
     const pa=k*tau/8,ox=Math.cos(pa)*rBeam,oz=Math.sin(pa)*rBeam
     const pts=centerPts.map((pt,idx)=>{
      // 过孔后按有效通孔椭圆收窄示意
      const shrink=idx>cutIdx&&hole.ring&&stages!==4?Math.max(.18,overlap.aspect):1
      return vec(pt.x+ox*(idx>cutIdx?shrink:1),pt.y,pt.z+oz)
     })
     line(beamGroup,pts,stages===4||!hole.ring?0x06887e:0xf08c32,.48)
    }
   }else{
    line(beamGroup,centerPts.slice(0,cutIdx+1),0xd85512,.98,true)
    const dash=new T.Line(new T.BufferGeometry().setFromPoints(centerPts.slice(cutIdx)),new T.LineDashedMaterial({color:0xb54420,dashSize:.35,gapSize:.3,transparent:true,opacity:.65}))
    dash.computeLineDistances();beamGroup.add(dash)
   }

   particles=new T.InstancedMesh(new T.SphereGeometry(.08,8,6),basic(0xff9436),12)
   particles.frustumCulled=false;beamGroup.add(particles)

   cached={hole,stages,ys,ratios,tanHolePhys,overlap,exitR,exitAngleMrad,blocked,cutIdx}
   return cached
  }

  function render(s,motion){
   const [w,h]=ensureSize()
   if(!w||!h)return {labels:[],w:0,h:0,metrics:null}
   syncNight()
   const info=computePath(s)
   const {pitch,yaw,spread,zoom,cy}=motion
   const range=motion.fov/zoom*Math.max(1,1.32*h/w)
   cam.top=range/2;cam.bottom=-cam.top;cam.right=cam.top*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()
   cam.position.set(90*Math.sin(yaw)*Math.cos(pitch),cy+90*Math.sin(pitch),90*Math.cos(pitch)*Math.cos(yaw))
   cam.lookAt(0,cy,0);cam.updateMatrixWorld()
   const project=pt=>{const v=pt.clone().project(cam);return [(1+v.x)*w/2,(1-v.y)*h/2]}

   const full=!s.cut
   shell.forEach(m=>m.visible=full);cut.forEach(m=>m.visible=!full)

   // 偏转器按当前级数定位与显隐
   defs.forEach((d,i)=>{
    d.visible=i<info.ys.length
    if(d.visible)d.position.y=info.ys[i]
   })

   // 钼盘厚度随滑块（10–120 μm）真实伸缩，清晰体现厚孔隧道！
   const t3d=.22+(s.thick-10)/110*1.35
   diskMesh.scale.y=t3d
   ringGuide.position.y=t3d/2+.03
   holeHalo.position.set(info.hole.x,t3d/2+.05,info.hole.z)
   holeHalo.scale.setScalar(info.hole.r+.09)

   // 粒子流
   if(particles){
    const activePts=info.blocked?centerPts.slice(0,info.cutIdx+1):centerPts
    particles.visible=(!!s.play||!!s.particles)&&activePts.length>1
    if(particles.visible){
     const m4=new T.Matrix4()
     for(let k=0;k<12;k++){
      const u=(s.t+k/12)%1
      const segF=u*(activePts.length-1),idx=Math.min(activePts.length-2,Math.floor(segF))
      const pos=activePts[idx].clone().lerp(activePts[idx+1],segF-idx)
      particles.setMatrixAt(k,m4.makeTranslation(pos.x,pos.y,pos.z))
     }
     particles.instanceMatrix.needsUpdate=true
    }
   }

   const labels=[]
   if(s.labels){
    info.ys.forEach((yy,i)=>{
     labels.push(['D'+(i+1)+' ('+info.ratios[i]+')',vec(-5.2,yy,.1),-1,''])
    })
    labels.push(
     ['多孔钼盘 ('+info.hole.label+')',vec(4.8,yAp,.1),1,''],
     ['物镜入口',vec(3.8,yObj,.1),1,'']
    )
   }
   renderer.render(scene,cam)
   return {labels:labels.map(([text,pos,side,id])=>({text,xy:project(pos),side,id})),w,h,metrics:info,pixels:h/range}
  }
  return {render,DISK_HOLES}
 }

 return {createCondenserScene,createApertureScene,createSelectorScene}
})();
