// 全章 7 个三维交互站统一工作台：共享单一 WebGL2 上下文、防同帧画布抢占、展开/返回原位保护与原文短语联动。
const stages=[],slots=$$('.station')
const hasWebGL=!!StageHub.renderer
const canvas=StageHub.canvas
const engines=hasWebGL?{
 lens:createOptics(),
 condense:Column3D.createCondenserScene(),
 aperture:Column3D.createApertureScene(),
 selector:Column3D.createSelectorScene()
}:null

let live=null,expanded=null,activePriority=null,frame=0,then=0,returnTarget=null,restoreSnapshot=null

const INFO_TEXT={
 lens:'<b>轴对称教学物镜</b>　外径 28 mm，厚 14 mm，孔径 4 mm，极靴间隙 2.4 mm，线圈 288 匝。结构尺寸为教学设定。剖切与拆解只改变观察方式。<br>磁场按完整装配、恒定相对磁导率 1200 求解，网格 0.05 mm，外边界 36 mm。截面线取等磁通曲线，间距不表示场强。<br>电子从 z = −17 mm 平行入射，沿束流方向为正。用带相对论动量的洛伦兹方程积分。近轴焦点取入射半径 0.12 mm 的最近轴位置，超出计算域不外推。外圈射线半径 1.40 mm，单电子半径 1.08 mm（对比内电子 0.54 mm）。径向向外为正，沿束向俯视顺时针为正切向。忽略磁滞、饱和、空间电荷和能散。',
 condense:'<b>两级聚光镜（C1 + C2）教学装配</b>　按原文例值建模：电子枪交叉点 d₁ = 20 μm，物距 u₁ = 100 mm，C1 与 C2 间距 110 mm，喷射光阑位于两级之间，物镜光阑位于 C2 下方 52 mm。轴向按 1:1 等比缩尺，横向束径放大以便看清束腰与截流。<br>射线按近轴薄透镜矩阵光学追迹，撞击喷射光阑或物镜光阑外围的边缘电子真实终止。透过率为立体角几何估算，未计入空间电荷与透镜高阶像差。',
 aperture:'<b>物镜光阑与双级直流对中</b>　呈现钼（Mo）五孔推拉薄片（10 / 20 / 30 / 60 / 120 μm）、加热自清洁电极、可伸缩金属波纹管与上方两级直流对中线圈（Shift / Tilt）。<br>会聚半角按光阑至样品等效距离 L = 10 mm 估算（α ≈ d / 2L），相对束流按孔面积比（以 30 μm 为 1.0×），球差与衍射趋势分别按 α³ 与 1/α 相对标度示意。对中模式模拟上游偏心入射，展示如何用上下线圈解耦平移与倾角。',
 selector:'<b>三级与四级偏转选孔</b>　多孔钼盘采用“中心主力孔（30 μm）+ 外围等半径环形 5 孔（7.5 / 10 / 20 / 60 / 120 μm）”排布。三级对称间距 b = c 下偏转比严格为 +1 : −2 : +1；四级上下双偏转比为 +1 : −1 : −1 : +1。<br>右侧孔道剖面与出射束斑按有限束径解析计算上下孔口双圆交集（设三级教学斜穿倾角 tan θ = 0.10，四级与中心孔 θ = 0），定量展示厚钼片斜穿导致的椭圆截断与通孔率衰减。'
}

const TABS={
 lens:['结构','磁场','单电子','聚焦'],
 condense:['总览','变焦锁焦','结构'],
 aperture:['选孔光圈','电子对中','结构'],
 selector:['三级 vs 四级','环形多孔盘','归轴与偏心']
}

const clamp=(n,min,max)=>Math.min(max,Math.max(n,min))
const btn=(key,caption,on)=>'<button data-ui="'+key+'" '+(on===undefined?'':'aria-pressed="'+on+'"')+'>'+caption+'</button>'
const range=(k,name,min,max,step,value,unit)=>`<label>${name}<input type="range" aria-label="${name}" data-key="${k}" min="${min}" max="${max}" step="${step}" value="${value}"><output class="val-${k}"></output>${unit}</label>`
const timeBtn=s=>btn('play',s.play?'暂停':'播放')

function defaultState(kind,seed){
 if(kind==='lens'){
  return {kind,mode:seed,I:1.8,V:15,sign:1,probe:-1.2,t:.435,vector:-1,spread:0,labels:true,cut:true,bare:false,flux:seed===2,pair:false,part:'',play:false,particles:false,slice:false,sliceLock:false,z:8.6}
 }
 if(kind==='condense'){
  return {kind,mode:0,v1:10,v2:10,zoomLock:true,cut:true,labels:true,spread:0,part:'',preview:'',play:true,particles:true,t:0}
 }
 if(kind==='aperture'){
  return {kind,mode:0,holeIdx:2,shift:0,tilt:0,cut:true,labels:true,spread:0,part:'',preview:'',play:true,particles:true,t:0}
 }
 const initStages=p.get('deflect')==='4'?4:3
 return {kind,mode:0,stages:initStages,diskHole:1,thick:45,misalign:0,cut:true,labels:true,spread:0,part:'',preview:'',play:true,particles:true,t:0}
}

function defaultCamera(s,view='3d'){
 if(s.kind==='lens'){
  return {cy:0,fov:[25,32,12,37][s.mode],pitch:view==='top'?1.569:view==='front'?0:[.34,.05,.09,.13][s.mode],yaw:view==='3d'?[-.22,0,.63,-.08][s.mode]:0,zoom:1,spread:s.spread}
 }
 if(s.kind==='condense'){
  return {cy:-.4,fov:33,pitch:view==='top'?1.56:view==='front'?0:[.18,.14,.26][s.mode],yaw:view==='3d'?[-.28,-.18,-.36][s.mode]:0,zoom:1,spread:s.spread}
 }
 if(s.kind==='aperture'){
  return {cy:.2,fov:29,pitch:view==='top'?1.56:view==='front'?0:[.28,.16,.30][s.mode],yaw:view==='3d'?[-.32,-.14,-.40][s.mode]:0,zoom:1,spread:s.spread,stripX:s.mode===1?0:-engines.aperture.HOLES[s.holeIdx].x}
 }
 return {cy:-.2,fov:28,pitch:view==='top'?1.56:view==='front'?0:[.22,.82,.20][s.mode],yaw:view==='3d'?[-.32,-.36,-.24][s.mode]:0,zoom:1,spread:s.spread}
}

function request(){if(!frame)frame=requestAnimationFrame(tick)}

// 单画布无抢占调度：同一帧只允许一个主活跃站持续推进动画；静止脏站一次性刷新并冻结快照。
function choosePrimary(){
 if(expanded)return expanded
 const vis=stages.filter(a=>a.visible)
 if(!vis.length)return null
 if(activePriority&&activePriority.visible)return activePriority
 const mid=innerHeight*.5
 return vis.reduce((best,cur)=>{
  const db=Math.abs(best.slot.getBoundingClientRect().top+best.slot.offsetHeight*.5-mid)
  const dc=Math.abs(cur.slot.getBoundingClientRect().top+cur.slot.offsetHeight*.5-mid)
  return dc<db?cur:best
 })
}

function tick(time){
 frame=0
 const dt=Math.min(60,Math.max(0,time-then));then=time
 if(document.hidden||panel.open)return
 const primary=choosePrimary()
 if(!primary)return

 // 先把除主活跃站外需要刷新的可见静止站更新并冻结，避免反复抢画布
 for(const item of stages){
  if(item===primary||!item.visible||expanded)continue
  if(item.dirty){
   item.dirty=false
   item.render()
   if(live===item)item.freeze()
  }
 }

 // 推进主活跃站动画与相机缓动
 const {s,m,to}=primary
 if(s.play){
  if(s.kind==='lens'){
   if(s.mode===2){
    s.t+=dt/14500
    if(s.t>=1){s.t=1;s.play=false;const pb=primary.box.querySelector('[data-ui=play]');if(pb)pb.textContent='播放'}
   }else if(s.mode===3){s.t=(s.t+dt/4200)%1}
  }else{
   s.t=(s.t+dt/3600)%1
  }
  primary.dirty=true;request()
 }
 let moving=false
 for(const k in to){
  const diff=to[k]-m[k]
  if(Math.abs(diff)<.0005||reduced.matches)m[k]=to[k]
  else{m[k]+=diff*(1-Math.exp(-Math.max(9,dt)/82));moving=true}
 }
 if(moving){primary.dirty=true;request()}
 if(primary.dirty){primary.dirty=false;primary.render()}
}

function setup(slot){
 const kind=slot.dataset.kind||'lens',seed=+(slot.dataset.seed||0)
 const box=$('#instrument').content.firstElementChild.cloneNode(true)
 slot.append(box)
 const q=k=>box.querySelector(k),qa=k=>[...box.querySelectorAll(k)]
 const snapshot=q('canvas'),stage=q('.stage'),inspect=q('.inspection'),tools=q('.controls'),msg=q('.explain')
 const tabsEl=q('.tabs')
 const tabList=TABS[kind]
 tabsEl.innerHTML=tabList.map((label,i)=>'<button data-mode="'+i+'">'+label+'</button>').join('')+'<i></i>'
 box.dataset.kind=kind

 const s=defaultState(kind,seed),m=defaultCamera(s),to={...m}
 const me={kind,seed,s,m,to,render,visible:false,dirty:true,slot,box,controls,choose,command,open,userPinned:false}
 stages.push(me)
 const ask=(prioritize=false)=>{if(prioritize)activePriority=me;me.dirty=true;request()}
 let data=null,graph='',tracked=null

 function mount(){
  if(live===me)return
  if(live)live.freeze()
  snapshot.replaceWith(canvas);live=me
 }
 me.stop=()=>{
  if(s.play){
   s.play=false
   const pb=q('[data-ui=play]');if(pb)pb.textContent='播放'
  }
 }
 me.freeze=()=>{
  if(live!==me)return
  if(canvas.width&&canvas.height){
   snapshot.width=canvas.width;snapshot.height=canvas.height
   snapshot.getContext('2d').drawImage(canvas,0,0)
  }
  canvas.replaceWith(snapshot);live=null
 }

 function recalc(){
  if(!engines||kind!=='lens')return
  mount();data=engines.lens.calc(s);tracked=[s.sign,s.I,s.V].join();graph=''
 }

 function jump(z){
  if(kind!=='lens')return
  if(live!==me||!data||tracked!==[s.sign,s.I,s.V].join())recalc()
  const a=data.dataset.out
  const idx=clamp(Math.round((z+17)/.04),0,a.length-1)
  s.t=a[idx].t/a.at(-1).t
  s.play=false;to.cy=-z;m.cy=-z
 }

 function direction(val){
  Object.assign(to,defaultCamera(s,val))
  if(kind==='lens'&&s.mode===2&&me.o)to.cy=-me.o.z
  if(kind==='lens'&&s.mode===0)to.fov=(val==='top'?34:26)+s.spread*12
  qa('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===val))
 }

 function choose(mode,reset=false){
  if(reset)Object.assign(s,defaultState(kind,mode))
  s.mode=mode
  if(kind==='lens'){
   s.slice=false;s.play=s.particles=false;s.preview='';s.vector=-1;s.part='';s.bare=false;s.spread=0;s.cut=true
   if(mode===2)s.flux=true
   if(mode!==2)s.pair=false
   direction(mode===1?'front':'3d')
   if(mode===2&&engines)jump(-1.8)
  }else if(kind==='condense'){
   s.part=s.preview='';s.spread=0;s.cut=true;s.play=mode!==2;s.particles=mode!==2
   direction('3d')
  }else if(kind==='aperture'){
   s.part=s.preview='';s.spread=0;s.cut=true;s.play=mode!==2;s.particles=mode!==2
   if(mode===1){s.holeIdx=2;if(reset){s.shift=0;s.tilt=0}}
   direction(mode===1?'front':'3d')
  }else if(kind==='selector'){
   s.part=s.preview='';s.spread=0;s.cut=true;s.play=true;s.particles=true
   if(mode!==2)s.misalign=0
   if(mode===2&&s.diskHole===0)s.diskHole=1
   direction(mode===1?'3d':'3d')
  }
  controls();ask(true)
 }

 function controls(){
  box.dataset.mode=s.mode
  const tabBtns=qa('.tabs button')
  const indicator=q('.tabs i')
  const activeBtn=tabBtns[s.mode]
  if(activeBtn&&indicator){
   indicator.style.width=activeBtn.offsetWidth?activeBtn.offsetWidth+'px':(100/tabBtns.length)+'%'
   indicator.style.transform='translateX('+(activeBtn.offsetLeft||0)+'px)'
  }
  tabBtns.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===s.mode))
  inspect.innerHTML=''

  if(kind==='lens'){
   const slide=range('I','励磁电流',0,2.6,.05,s.I,'A'),volts=range('V','加速电压',8,30,1,s.V,'kV')
   if(s.mode===0){
    tools.innerHTML=btn('cut','剖切',s.cut)+btn('bare','仅线圈',s.bare)+btn('labels','标注',s.labels)+range('spread','拆解',0,1,.005,s.spread,'')
    q('[data-key=spread]').disabled=s.bare
   }else if(s.mode===1){
    tools.innerHTML=slide+btn('flip','反转电流')+range('probe','探针位置',-10,10,.05,s.probe,'mm')
    inspect.innerHTML='<b>轴上磁场</b><div class="primary"></div><svg class="graph" viewBox="0 0 260 152" role="img" aria-label="沿轴磁感应强度，可拖动探针"></svg><p>青绿带示极靴窄缝，拖动曲线可移探针。</p>'
   }else if(s.mode===2){
    tools.innerHTML='<div class="ctrl-row">'+timeBtn(s)+range('t','飞行时间',0,1,.0005,s.t,'ps')+'</div>'+
     '<div class="ctrl-row">'+btn('entrance','入口')+btn('middle','中心')+btn('exit','出口')+btn('far','离场')+btn('flux','磁感线',s.flux)+btn('pair','双电子',s.pair)+btn('flip','反转')+'</div>'
    inspect.innerHTML='<b>沿光轴俯视</b><svg class="polar" viewBox="-96 -90 192 180"></svg><div class="vectors">'+['磁场 B','速度 v','磁力 F'].map((t,i)=>btn('vec'+i,t,s.vector===i)).join('')+'</div><div class="primary"></div><div class="components"></div><p>⊗ 指向纸内（沿束向下），点矢量可单看。</p>'
   }else{
    tools.innerHTML=timeBtn(s)+slide+volts+btn('flip','反转电流')+btn('flux','磁感线',s.flux)+btn('slice','束斑截面',s.slice)
    if(s.slice){
     tools.innerHTML+='<div class="sliceDial">'+range('z','观察面',2,19,.01,s.z,'mm')+btn('edge','外圈焦点')+btn('axis','近轴焦点')+btn('sliceLock',s.sliceLock?'固定 ±1.7 mm':'自动放大',s.sliceLock)+'</div>'
    }
    inspect.innerHTML='<b>近轴焦点</b><div class="primary"></div><div class="outer"></div><svg class="polar" viewBox="-96 -90 192 180"></svg><p>俯视轨迹。实线为当前旋向，虚线为反向励磁。</p>'
    if(s.slice){
     q('.polar').setAttribute('aria-label','观察面上的束斑截面')
    }
   }
  }else if(kind==='condense'){
   if(s.mode===0){
    tools.innerHTML='<div class="ctrl-row">'+timeBtn(s)+range('v1','C1 像距 v₁',8,50,1,s.v1,'mm')+range('v2','C2 像距 v₂',8,38,1,s.v2,'mm')+'</div>'+
     '<div class="ctrl-row">'+btn('cut','剖切',s.cut)+btn('labels','标注',s.labels)+btn('presetHiRes','高分辨(强激励)')+btn('presetEDS','大束流 EDS(弱激励)')+'</div>'
   }else if(s.mode===1){
    tools.innerHTML='<div class="ctrl-row">'+timeBtn(s)+range('v1','C1 像距（调束流）',8,56,1,s.v1,'mm')+btn('zoomLock','联动锁住 d₃',s.zoomLock)+btn('cut','剖切',s.cut)+'</div>'
   }else{
    tools.innerHTML=btn('cut','剖切',s.cut)+btn('labels','标注',s.labels)+range('spread','拆解',0,1,.005,s.spread,'')
   }
   inspect.innerHTML='<b>总缩小倍数</b><div class="primary"></div><div class="outer"></div><svg class="mini" viewBox="0 0 220 176" role="img" aria-label="两级聚光镜轴向束腰位置与比例"></svg><div class="components"></div><p></p>'
  }else if(kind==='aperture'){
   if(s.mode===0){
    const hBtns=engines.aperture.HOLES.map((h,i)=>btn('hole'+i,h.um+' μm',s.holeIdx===i)).join('')
    tools.innerHTML='<div class="ctrl-row">'+hBtns+'</div><div class="ctrl-row">'+timeBtn(s)+btn('cut','剖切',s.cut)+btn('labels','标注',s.labels)+'</div>'
   }else if(s.mode===1){
    tools.innerHTML='<div class="ctrl-row">'+range('shift','纯平移 Shift',-35,35,1,s.shift,'μm')+range('tilt','纯倾角 Tilt',-15,15,.5,s.tilt,'mrad')+'</div>'+
     '<div class="ctrl-row">'+btn('alignZero','一键对中')+btn('alignMiss','模拟偏心')+btn('cut','剖切',s.cut)+'</div>'
   }else{
    tools.innerHTML=btn('cut','剖切',s.cut)+btn('labels','标注',s.labels)+range('spread','拆解',0,1,.005,s.spread,'')
   }
   inspect.innerHTML='<b>'+(s.mode===1?'对中状态':'物镜光阑')+'</b><div class="primary"></div><div class="outer"></div><svg class="mini" viewBox="0 0 220 148" role="img" aria-label="光阑权衡与对中示意"></svg><div class="components"></div><p></p>'
  }else if(kind==='selector'){
   if(s.mode===0){
    tools.innerHTML='<div class="ctrl-row">'+btn('st2','两级（对比）',s.stages===2)+btn('st3','三级偏转',s.stages===3)+btn('st4','四级偏转',s.stages===4)+'</div>'+
     '<div class="ctrl-row">'+range('thick','钼片厚度 t',10,120,2,s.thick,'μm')+btn('cut','剖切',s.cut)+btn('labels','标注',s.labels)+timeBtn(s)+'</div>'
   }else if(s.mode===1){
    const dBtns=engines.selector.DISK_HOLES.map(h=>btn('dhole'+h.id,h.ring?h.um+' μm':'中心 '+h.um+' μm',s.diskHole===h.id)).join('')
    tools.innerHTML='<div class="ctrl-row">'+dBtns+'</div><div class="ctrl-row">'+btn('st3','三级',s.stages===3)+btn('st4','四级',s.stages===4)+range('thick','厚度 t',10,120,2,s.thick,'μm')+'</div>'
   }else{
    tools.innerHTML='<div class="ctrl-row">'+range('misalign','下游归轴误差',-1,1,.05,s.misalign,'')+btn('misZero','精准归轴')+btn('misBad','模拟回正不足')+'</div>'+
     '<div class="ctrl-row">'+btn('st2','两级（留倾角）',s.stages===2)+btn('st3','三级',s.stages===3)+btn('st4','四级',s.stages===4)+'</div>'
   }
   inspect.innerHTML='<b>有效通孔率</b><div class="primary"></div><div class="outer"></div><svg class="mini" viewBox="0 0 220 170" role="img" aria-label="孔道纵剖放大与出射束斑截形"></svg><div class="components"></div><p></p>'
  }
  graph='';readouts()
  requestAnimationFrame(()=>{
   const aBtn=qa('.tabs button')[s.mode],ind=q('.tabs i')
   if(aBtn&&ind){ind.style.width=aBtn.offsetWidth+'px';ind.style.transform='translateX('+aBtn.offsetLeft+'px)'}
  })
 }

 function readouts(){
  const val=(k,t)=>{const node=q('.val-'+k);if(node&&node.textContent!==t)node.textContent=t}
  if(kind==='lens'){
   val('z',s.z.toFixed(2));val('spread',Math.round(100*s.spread)+'%');val('I',(s.I*s.sign).toFixed(2));val('V',s.V);val('probe',s.probe.toFixed(2))
  }else if(kind==='condense'){
   val('v1',s.v1+'');val('v2',s.v2+'');val('spread',Math.round(100*s.spread)+'%')
  }else if(kind==='aperture'){
   val('shift',(s.shift>0?'+':'')+s.shift);val('tilt',(s.tilt>0?'+':'')+s.tilt.toFixed(1));val('spread',Math.round(100*s.spread)+'%')
  }else if(kind==='selector'){
   val('thick',s.thick+'');val('misalign',(s.misalign>0?'+':'')+Math.round(s.misalign*40)+' μm')
  }
 }

 function drawLensInspect(){
  const label=q('.primary')
  if(!label)return
  if(s.mode===1){
   const I=s.I*s.sign,peak=.25
   const d=Array.from({length:201},(_,i)=>(i?'L':'M')+(14+i*1.16)+' '+(72-LensPhysics.sample(0,(i-100)/10,I)[0]/peak*58)).join('')
   const v=LensPhysics.sample(0,s.probe,I)[0]
   const xOf=mm=>130+mm*11.6
   q('.graph').innerHTML=
    `<rect x="${xOf(-1.2)}" y="14" width="${xOf(1.2)-xOf(-1.2)}" height="116" fill="var(--teal)" opacity=".11"/>`+
    `<text x="130" y="12" text-anchor="middle" font-size="10" fill="var(--teal)">极靴窄缝 ±1.2</text>`+
    `<text x="14" y="23" font-size="10.5" fill="var(--dim)">+250 mT</text>`+
    `<text x="14" y="75" font-size="10" fill="var(--dim)">0</text>`+
    `<text x="14" y="129" font-size="10.5" fill="var(--dim)">−250 mT</text>`+
    `<path d="M14 72H246 M130 14V132" stroke="var(--rule)" fill="none"/>`+
    `<path d="${d}" fill="none" stroke="var(--teal)" stroke-width="2.1"/>`+
    `<g transform="translate(${xOf(s.probe)},0)"><path d="M0 14V132" stroke="currentColor" stroke-dasharray="3 4"/><circle cy="${72-v/peak*58}" r="4.2" fill="var(--teal)"/></g>`+
    `<g fill="currentColor" font-size="10.5"><text x="14" y="147">−10</text><text x="130" text-anchor="middle" y="147">0</text><text x="246" text-anchor="end" y="147">10 mm</text></g>`
   label.textContent=(v*1000).toFixed(1)+' mT'
   return
  }
  if(s.mode===2||s.mode===3){
   const points=data.dataset.out
   if(s.mode===3&&s.slice){
    const allInsideHalf=me.hits.length>0&&me.hits.every(point=>Math.hypot(point.x,point.y)<=.5)
    const radius=(!s.sliceLock&&allInsideHalf)?.5:1.7
    const size=74/radius
    const halfLabel=(radius/2).toFixed(2).replace(/\.00$/,'')
    q('.polar').innerHTML=
     `<g stroke="var(--rule)" fill="none"><circle r="74"/><circle r="37"/><circle r="18.5"/><path d="M-84 0H84M0 -82V82"/></g>`+
     `<g font-size="10" fill="var(--dim)"><text x="4" y="-77">±${radius} mm</text><text x="4" y="-39">${halfLabel}</text></g>`+
     me.hits.map(point=>'<circle cx="'+(point.x*size).toFixed(2)+'" cy="'+(point.y*size).toFixed(2)+'" fill="'+(point.outer?'var(--accent)':'var(--teal)')+'" r="2.35"/>').join('')
    q('.inspection p').textContent='外环刻度 ±'+radius+' mm，橙色为外圈射线。'+(me.hits.length===40?'':'仅显示仍在域内的 '+me.hits.length+' 条射线。')
    for(const [key,value] of [['axis',data.focus],['edge',data.outer]]){
     const b=q('[data-ui='+key+']');if(b)b.disabled=!value||value<2||value>19
    }
   }else if(graph===''||graph!==[s.mode,s.pair,s.sign,s.I,s.V].join()){
    const path=points.map(({x,y},i)=>(i?'L':'M')+(x*58).toFixed(2)+' '+(y*58).toFixed(2)).join('')
    const pairPath=s.mode===2&&s.pair&&data.pairDataset?data.pairDataset.out.map(({x,y},i)=>(i?'L':'M')+(x*58).toFixed(2)+' '+(y*58).toFixed(2)).join(''):''
    q('.polar').innerHTML=
     `<g stroke="var(--rule)" fill="none"><circle r="78"/><circle r="39"/><path d="M-89 0H89M0 -88V88"/></g>`+
     `<g stroke-width="1.8" fill="none">${s.mode===3?'<path transform="scale(1,-1)" stroke="var(--muted)" stroke-dasharray="4 4" d="'+path+'"/>':''}${pairPath?'<path stroke="var(--teal)" stroke-dasharray="3 3" d="'+pairPath+'"/>':''}<path stroke="var(--accent)" d="${path}"/></g>`+
     `<circle r="2" fill="currentColor"/><circle cx="${(points[0].x*58).toFixed(1)}" r="3" fill="var(--accent)"/>`+
     `${pairPath?'<circle class="pairmark" r="3.6" fill="var(--teal)"/>':''}<g class="arrows2d"></g><circle class="mark" r="4" fill="var(--accent)"/>`
    graph=[s.mode,s.pair,s.sign,s.I,s.V].join()
   }
   if(s.mode===2){
    const o=me.o
    if(!o)return
    label.textContent='z = '+o.z.toFixed(2)+' mm'
    const scale=data.dataset.speed*1.602176634e-4
    const o2=q('.components'),fmt=x=>Math.abs(x)<.005?'0.00':x.toFixed(2)
    const vtPct=(o.vt*100),deg=o.theta*180/Math.PI
    o2.innerHTML=[
     'Bᵣ　'+fmt(1000*o.br)+' mT',
     'B<sub>z</sub>　'+fmt(1000*o.bz)+' mT',
     'Fᵣ　'+fmt(scale*o.fr)+' fN',
     'F<sub>θ</sub>　'+fmt(scale*o.ft)+' fN',
     'v<sub>θ</sub>/v　'+(Math.abs(vtPct)<.05?'0.0':vtPct.toFixed(1))+'%',
     '转角 Δθ　'+(Math.abs(deg)<.05?'0.0':deg.toFixed(1))+'°'
    ].map(a=>'<div>'+a+'</div>').join('')

    // 2D 俯视矢量：若水平投影极小但轴向分量显著（如中面 z=0 的 Bz），绘制 ⊗/⊙ 符号避免误判为零
    const vecSpecs=[
     {px:o.br*o.ux,py:o.br*o.uy,az:o.bz,col:'var(--teal)',sym:'B'},
     {px:o.a,py:o.b,az:o.d,col:'var(--accent)',sym:'v'},
     {px:o.fr*o.ux-o.ft*o.uy,py:o.fr*o.uy+o.ft*o.ux,az:o.fz,col:'#4a70c4',sym:'F'}
    ]
    const peakB=Math.max(.02,Math.abs(LensPhysics.sample(0,0,s.I*s.sign)[0]))
    const cx=(o.x*58).toFixed(2),cy=(o.y*58).toFixed(2)
    q('.arrows2d').innerHTML=vecSpecs.map((v,i)=>{
     if(s.vector!==-1&&s.vector!==i)return ''
     const plen=Math.hypot(v.px,v.py),tot=Math.hypot(plen,v.az)
     if(tot<1e-7)return ''
     let factor=1
     if(i===0)factor=Math.min(1,tot/(peakB*.12))
     if(i===2)factor=Math.min(1,(tot*scale)/45)
     if(factor<=.16)return ''
     let out=''
     if(plen>=tot*.08&&plen>=1e-7){
      const ang=Math.atan2(v.py,v.px)*180/Math.PI
      const alen=(12+16*factor).toFixed(1)
      out+=`<path fill="none" stroke="${v.col}" stroke-width="2" d="M0 0h${alen}m-6-4 6 4-6 4" transform="translate(${cx} ${cy})rotate(${ang.toFixed(1)})"/>`
     }else if(Math.abs(v.az)>1e-7){
      const rRing=8.5+i*2.5
      out+=`<g transform="translate(${cx} ${cy})" stroke="${v.col}" fill="none" stroke-width="1.6"><circle r="${rRing}"/>`+
       (v.az>0?`<path d="M${-rRing*.6} ${-rRing*.6}L${rRing*.6} ${rRing*.6}M${rRing*.6} ${-rRing*.6}L${-rRing*.6} ${rRing*.6}"/>`:`<circle r="2.2" fill="${v.col}"/>`)+`</g>`
     }
     return out
    }).join('')
    q('.mark')?.setAttribute('transform',`translate(${cx} ${cy})`)
    if(me.pairNow&&q('.pairmark')){
     q('.pairmark').setAttribute('transform',`translate(${(me.pairNow.x*58).toFixed(2)} ${(me.pairNow.y*58).toFixed(2)})`)
    }
    const vtOut=q('.val-t');if(vtOut)vtOut.textContent=o.t.toFixed(1)
    const tIn=q('[data-key=t]');if(tIn)tIn.value=s.t
   }else{
    const str=data.focus?'z = '+data.focus.toFixed(2)+' mm':s.I?'域内未会聚':'平行入射'
    if(label.textContent!==str)label.textContent=str
    const outside='外圈射线　'+(data.outer?'z = '+data.outer.toFixed(2)+' mm':s.I?'域内未会聚':'平行入射')
    if(q('.outer').textContent!==outside)q('.outer').textContent=outside
    q('.mark')?.setAttribute('r',0)
   }
  }
 }

 function drawColumnInspect(info){
  if(!info)return
  const primary=q('.primary'),outer=q('.outer'),mini=q('.mini'),comp=q('.components'),note=q('.inspection p')
  if(!primary)return

  if(kind==='condense'){
   primary.textContent=info.mTotal.toFixed(1)+'×'
   outer.textContent=s.mode===1
    ?(Math.abs(info.drift)<.05?'d₃ 锁死在 232 mm · 物镜不失焦':'d₃ 漂移 '+(info.drift>0?'+':'')+info.drift.toFixed(1)+' mm · 物镜失焦')
    :'估算光阑透过率 '+(info.transRatio*100).toFixed(1)+'%'
   comp.innerHTML=[
    'C1 缩小　'+info.m1.toFixed(1)+'×',
    'C2 缩小　'+info.m2.toFixed(1)+'×',
    'd₂ 束腰　'+info.d2.toFixed(2)+' μm',
    'd₃ 束腰　'+info.d3.toFixed(2)+' μm'
   ].map(t=>'<div>'+t+'</div>').join('')

   // 迷你轴向标尺示意：清楚画出 d1, C1, d2, C2, d3, 光阑 的实时竖直坐标
   const sy=z=>14+z*.55
   const w1=18,w2=Math.max(4,Math.min(26,w1*(info.d2/info.d1)*2.5))
   const y1=sy(0),yc1=sy(100),yd2=sy(info.zD2),yc2=sy(210),yd3=sy(info.zD3),yap=sy(262),ylock=sy(info.zLock)
   mini.innerHTML=
    `<path d="M110 8V170" stroke="var(--rule)" stroke-dasharray="3 3"/>`+
    `<path d="M62 ${yc1}H158 M62 ${yc2}H158" stroke="var(--stroke)" stroke-width="2.5"/>`+
    `<path d="M55 ${yap}H102 M118 ${yap}H165" stroke="var(--ink)" stroke-width="3"/>`+
    (s.mode===1?`<path d="M48 ${ylock}H172" stroke="var(--teal)" stroke-width="1.3" stroke-dasharray="4 3"/>`:'')+
    `<path d="M${110-w1} ${y1}L${110-34} ${yc1}L${110+w2} ${yd2}L${110+34} ${yc2}L110 ${yd3}L${110-16} ${yap}" fill="none" stroke="var(--accent)" stroke-width="1.6"/>`+
    `<path d="M${110+w1} ${y1}L${110+34} ${yc1}L${110-w2} ${yd2}L${110-34} ${yc2}L110 ${yd3}L${110+16} ${yap}" fill="none" stroke="var(--accent)" stroke-width="1.6"/>`+
    `<circle cx="110" cy="${yd2}" r="3.5" fill="var(--teal)"/><circle cx="110" cy="${yd3}" r="3.8" fill="var(--accent)"/>`+
    `<g font-size="10.5" fill="var(--dim)">`+
    `<text x="16" y="${y1+4}">d₁</text><text x="16" y="${yc1+4}">C1</text><text x="16" y="${yc2+4}">C2</text><text x="16" y="${yap+4}">光阑</text>`+
    `<text x="172" y="${yd2+4}" fill="var(--teal)">d₂</text><text x="172" y="${yd3+4}" fill="var(--accent)">d₃</text></g>`
   note.textContent=s.mode===1
    ?(s.zoomLock?'调 C1 改变束流时，C2 同步补偿让 d₃ 高度纹丝不动。':'关闭联动后，改 C1 会让下游 d₃ 上下漂移导致物镜失焦。')
    :'v₁ 越短束斑越细，但束锥过早张开导致大部分外围电子被光阑挡掉。'
  }else if(kind==='aperture'){
   if(s.mode===1){
    primary.textContent=info.aligned?'已精准对中 ✓':(!info.centerPassed?'束被钼片截断':'偏心 / 斜入射')
    outer.textContent='过孔偏移 '+(info.residualUm>0?'+':'')+info.residualUm+' μm · 倾角 '+(s.tilt>0?'+':'')+s.tilt.toFixed(1)+' mrad'
    comp.innerHTML=[
     'Shift　'+(s.shift>0?'+':'')+s.shift+' μm',
     'Tilt　'+(s.tilt>0?'+':'')+s.tilt.toFixed(1)+' mrad',
     '穿孔状态　'+(info.centerPassed?'通过':'截断'),
     '物镜磁轴　'+(info.aligned?'重合':'偏移')
    ].map(t=>'<div>'+t+'</div>').join('')
    // 靶心对中图示：孔圆 + 束斑落点 + 倾角箭头
    const bx=110+clamp(info.residualUm,-38,38)*1.35
    const tx=bx+s.tilt*2.6
    mini.innerHTML=
     `<g stroke="var(--rule)" fill="none"><circle cx="110" cy="74" r="54"/><circle cx="110" cy="74" r="24"/><path d="M44 74H176M110 14V134"/></g>`+
     `<circle cx="110" cy="74" r="24" fill="var(--teal)" opacity=".10" stroke="var(--teal)" stroke-width="1.6"/>`+
     `<circle cx="${bx.toFixed(1)}" cy="74" r="7" fill="${info.centerPassed?'var(--accent)':'#c93524'}" opacity=".85"/>`+
     (Math.abs(s.tilt)>.2?`<path d="M${bx.toFixed(1)} 74H${tx.toFixed(1)}" stroke="var(--accent)" stroke-width="2.4"/>`:'')+
     `<g font-size="10.5" fill="var(--dim)"><text x="110" y="144" text-anchor="middle">绿环：30 μm 光阑孔　橙点：束心位置</text></g>`
    note.textContent='先用纯平移（Shift）把电子束送入孔心，再用纯倾角（Tilt）贴合物镜磁轴。'
   }else{
    primary.textContent=info.hole.um+' μm 孔'
    outer.textContent='会聚半角 α ≈ '+info.alpha_mrad.toFixed(2)+' mrad'
    comp.innerHTML=[
     '相对束流　'+info.relCurrent.toFixed(2)+'×',
     '相对球差　'+info.relCs.toFixed(2)+'×',
     '相对衍射　'+info.relDiff.toFixed(2)+'×',
     '景深估算　'+info.dof_um.toFixed(1)+' μm'
    ].map(t=>'<div>'+t+'</div>').join('')
    // 简化 U 型权衡曲线（衍射 vs 球差），实时标出当前孔径位置
    const pts=Array.from({length:60},(_,i)=>{
     const a=.4+i*.11,dDiff=1.4/a,dCs=.18*Math.pow(a/1.8,3),tot=Math.hypot(dDiff,dCs)
     return (24+i*3.0).toFixed(1)+' '+(124-Math.min(102,tot*26)).toFixed(1)
    }).join(' L ')
    const curX=24+clamp((info.alpha_mrad-.4)/.11,0,59)*3.0
    const curY=124-Math.min(102,Math.hypot(1.4/info.alpha_mrad,.18*Math.pow(info.alpha_mrad/1.8,3))*26)
    mini.innerHTML=
     `<path d="M22 126H204 M22 16V126" stroke="var(--rule)" fill="none"/>`+
     `<path d="M ${pts}" fill="none" stroke="var(--teal)" stroke-width="2.1"/>`+
     `<circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="5" fill="var(--accent)"/>`+
     `<g font-size="10.5" fill="var(--dim)"><text x="26" y="24">衍射主导</text><text x="200" y="24" text-anchor="end">球差主导</text><text x="112" y="143" text-anchor="middle">会聚半角 α（随孔径增大）</text></g>`
    note.textContent=info.hole.um<=20?'小孔切净边缘电子、景深极大，但束流小且衍射上升。':info.hole.um>=60?'大孔束流充沛适合 EDS 分析，但球差骤增、景深变浅。':'30 μm 是日常高分辨与信噪比的均衡档位。'
   }
  }else if(kind==='selector'){
   const pct=info.overlap.trans*100
   primary.textContent=pct.toFixed(1)+'%'
   const angleText=info.exitAngleMrad?'出口斜角 '+info.exitAngleMrad+' mrad ⚠':'出口归轴 θ = 0 ✓'
   const posText=info.exitR?'入物镜偏心 '+(info.exitR>0?'+':'')+info.exitR+' μm ⚠':'磁轴重合 Δr = 0 ✓'
   outer.textContent=s.mode===2?posText+' · '+angleText:(info.stages===4||!info.hole.ring?'垂直穿孔 · 完整圆斑':(info.blocked?'斜穿被厚钼片完全截断 ⚠':'斜穿削成椭圆 · 刮壁散射'))
   comp.innerHTML=[
    '目标孔　'+info.hole.label,
    '板厚 t　'+s.thick+' μm',
    '孔内倾角　'+(info.tanHolePhys?Math.round(info.tanHolePhys*1000)+' mrad':'0 mrad'),
    '入口归轴　'+(info.exitR===0&&info.exitAngleMrad===0?'对正 ✓':'失准 ⚠')
   ].map(t=>'<div>'+t+'</div>').join('')

   // 双图联动 SVG：上方孔道纵剖（有限束径斜穿削边）+ 下方出射束斑截形（双圆交集）
   const halfW=26,thickPx=clamp(s.thick*.42,10,48)
   const yTop=44-thickPx/2,yBot=44+thickPx/2
   const shiftPx=info.tanHolePhys?clamp((info.overlap.delta/info.hole.um)*halfW*2,0,halfW*2.2):0
   // 顶部入射束宽 [-halfW, +halfW] 移位：为了使束心穿过孔心 (110, 44)，上口中心 110 - shiftPx/2，下口中心 110 + shiftPx/2
   const xTopC=110-shiftPx/2,xBotC=110+shiftPx/2
   const effL=Math.max(110-halfW,xBotC-halfW),effR=Math.min(110+halfW,xTopC+halfW)
   // 上方穿孔有效束带与撞壁红区
   const rC=26,off=Math.min(rC*2.1,(info.overlap.delta/info.hole.um)*rC*2)
   const cx1=110-off/2,cx2=110+off/2
   const clipId='sc-'+me.seed+'-'+s.diskHole
   mini.innerHTML=
    `<g font-size="10" fill="var(--dim)"><text x="8" y="13">孔道纵剖放大（t = ${s.thick} μm）</text><text x="8" y="102">出射束斑形状</text></g>`+
    // 钼片左右壁
    `<rect x="18" y="${yTop.toFixed(1)}" width="${110-halfW-18}" height="${thickPx.toFixed(1)}" fill="var(--iron)" stroke="var(--stroke)"/>`+
    `<rect x="${110+halfW}" y="${yTop.toFixed(1)}" width="${202-(110+halfW)}" height="${thickPx.toFixed(1)}" fill="var(--iron)" stroke="var(--stroke)"/>`+
    // 入射整束（浅色背景示撞壁部分）
    `<polygon points="${(xTopC-halfW).toFixed(1)},16 ${(xTopC+halfW).toFixed(1)},16 ${(xBotC+halfW).toFixed(1)},${yBot.toFixed(1)} ${(xBotC-halfW).toFixed(1)},${yBot.toFixed(1)}" fill="#d44528" opacity="${shiftPx>.5?.22:0}"/>`+
    // 真正无遮挡穿出孔道的有效束带
    (effR>effL?`<polygon points="${(effL-(shiftPx)).toFixed(1)},16 ${(effR).toFixed(1)},16 ${(effR+shiftPx).toFixed(1)},86 ${(effL).toFixed(1)},86" fill="var(--accent)" opacity=".28"/>`:'')+
    // 中心射线
    `<path d="M${(110-shiftPx*.9).toFixed(1)} 16L${(110+shiftPx*.9).toFixed(1)} 86" stroke="var(--accent)" stroke-width="2" ${info.blocked?'stroke-dasharray="4 4"':''}/>`+
    // 下方出射双圆交集束斑
    `<defs><clipPath id="${clipId}"><circle cx="${cx1.toFixed(1)}" cy="134" r="${rC}"/></clipPath></defs>`+
    `<circle cx="${cx1.toFixed(1)}" cy="134" r="${rC}" fill="none" stroke="var(--rule)" stroke-dasharray="3 2"/>`+
    `<circle cx="${cx2.toFixed(1)}" cy="134" r="${rC}" fill="none" stroke="var(--rule)" stroke-dasharray="3 2"/>`+
    `<circle cx="${cx2.toFixed(1)}" cy="134" r="${rC}" clip-path="url(#${clipId})" fill="${info.stages===4||!info.hole.ring?'var(--teal)':'var(--accent)'}" opacity=".72"/>`+
    `<text x="162" y="138" font-size="11" fill="var(--dim)">${info.blocked?'完全截断':(shiftPx<.5?'完整正圆':'削成椭圆')}</text>`
   note.textContent=s.mode===2
    ?'选非中心孔不叫偏心；只要下游归轴 Δr = 0、θ = 0，Wobble 就不会晃。'
    :(info.hole.ring?'三级斜穿随板厚增加急剧削扁束斑；四级垂直穿孔始终 100% 完整圆斑。':'主力孔居中零偏转，避开离轴像差与偏转色散。')
  }
 }

 function render(){
  if(!engines)return
  if(kind==='lens'){
   if(live!==me||tracked!==[s.sign,s.I,s.V].join())recalc()
   if(s.mode===2){
    const a=data.dataset.out
    const pt=a[LensPhysics.locate(a,s.t*a.at(-1).t)]
    to.cy=m.cy=-pt.z
   }
  }else{
   mount()
  }

  const out=engines[kind].render(s,m)
  me.hits=out.hits||[]
  me.o=out.now||null
  me.pairNow=out.pairNow||null
  if(kind==='aperture'&&out.targetX!==undefined){
   to.stripX=out.targetX
  }

  const {labels,w,h,pixels}=out
  let d='',links=''
  const scale=stage.querySelector('.ruler')||stage.appendChild(Object.assign(document.createElement('div'),{className:'ruler'}))
  if(kind==='lens'){
   const len=[10,5,2,1,.5,.2].find(v=>pixels*v<Math.min(92,w*.19))||.1
   scale.style.width=(len*pixels)+'px';scale.innerText=len+' mm'
   scale.hidden=s.mode!==0||!s.labels||s.spread>0||m.zoom>1.18
  }else{
   scale.hidden=true
  }

  if(Math.abs(m.yaw)<1.4&&m.pitch<1.15){
   // 左右两侧独立双向避让，保证任意视角与多标签永不重叠
   const placeSide=items=>{
    const minGap=26,topLim=34,botLim=h-52
    const arr=items.map(it=>({...it,k:clamp(it.xy[1]+(it.xy[1]<h*.49?-1:1)*Math.min(36,h*.09),topLim,botLim)})).sort((a,b)=>a.k-b.k)
    for(let i=1;i<arr.length;i++)if(arr[i].k<arr[i-1].k+minGap)arr[i].k=arr[i-1].k+minGap
    if(arr.length&&arr.at(-1).k>botLim){
     arr.at(-1).k=botLim
     for(let i=arr.length-2;i>=0;i--)if(arr[i].k>arr[i+1].k-minGap)arr[i].k=Math.max(topLim,arr[i+1].k-minGap)
    }
    return arr
   }
   const valid=labels.filter(({xy:[x,y]})=>x>=3&&x<=w-3&&y>=5&&y<=h-5)
   const placed=placeSide(valid.filter(l=>l.side<=0)).concat(placeSide(valid.filter(l=>l.side>0)))
   for(const {text,xy:[x,y],side,id,k} of placed){
    const u=side>0?w-16:16,right=side===1,ex=u-side*(w<440?46:66)
    d+=`<path d="M${x.toFixed(1)},${y.toFixed(1)} L${ex.toFixed(1)},${k.toFixed(1)}H${u}" fill="none" stroke="currentColor" opacity=".62"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="var(--accent)" stroke="var(--bg)"/>`
    links+=`<span data-part="${id}" style="top:${(k-20).toFixed(1)}px;${right?'right':'left'}:16px">${text}</span>`
   }
  }
  // 单电子 3D 矢量字母标签（B / v / F）
  if(out.vecTags){
   for(const vt of out.vecTags){
    const [vx,vy]=vt.xy
    if(vx>8&&vx<w-8&&vy>8&&vy<h-8){
     links+=`<i class="vtag ${vt.cls}" style="left:${vx.toFixed(1)}px;top:${vy.toFixed(1)}px">${vt.text}</i>`
    }
   }
  }
  if(q('.lines').innerHTML!==d)q('.lines').innerHTML=d
  if(q('.tags').dataset.last!==links){q('.tags').innerHTML=links;q('.tags').dataset.last=links}

  const part=s.preview||s.part
  let desc=''
  if(part&&s.labels){
   const notes={
    iron:'磁轭为磁通提供低磁阻的闭合回路。',
    shoe:'上下极靴相隔 2.4 mm，磁场高度集中在窄缝附近。',
    copper:'线圈的 12 层漆包铜线，每层 24 匝。',
    shield:'外层高磁导率磁屏蔽筒，隔绝实验室杂散交流磁场。',
    water:'环绕聚光镜的循环水冷套，防止线圈发热导致焦距热漂移。',
    lens:'上下两级串联聚光镜，用乘法接力实现高倍率缩小。',
    tube:'中央不锈钢真空束流管，电子束沿管心高真空通道飞行。',
    ap:'钼片微孔光阑，直接拦截外围高像差电子。',
    moly:'耐高温钼（Mo）薄片，并排钻有 10–120 μm 五档精密微孔。',
    bellows:'可伸缩金属波纹管，保证高真空密封下外部推拉换孔。',
    coils:'上下两级直流对中线圈，以纯平移和纯倾角把电子束送入磁轴。',
    heater:'陶瓷绝缘加热电极，持续加温防止碳氢化合物烤焦堵孔。'
   }
   desc=notes[part]||''
  }
  const note=stage.querySelector('.partnote')||stage.appendChild(Object.assign(document.createElement('div'),{className:'partnote'}))
  if(note.innerText!==desc)note.innerText=desc

  if(kind==='lens')drawLensInspect()
  else drawColumnInspect(out.metrics)
  readouts()
 }

 function command(a){
  if(a==='reset'){choose(s.mode,true);return}
  if(a==='expand'){big.open?big.close():open();return}
  if(a==='info'){msg.hidden=!msg.hidden;msg.innerHTML=INFO_TEXT[kind];return}
  if(['plus','minus'].includes(a)){to.zoom=clamp(to.zoom*(a==='plus'?1.22:1/1.22),.6,3.5);ask(true);return}
  if(a==='play'){
   if(kind==='lens'&&s.mode===2&&s.t>=.999)s.t=0
   s.play=!s.play;s.particles=true
   const pb=q('[data-ui=play]');if(pb)pb.textContent=s.play?'暂停':'播放'
   ask(true);return
  }
  if(a==='cut'){s.cut=!s.cut;s.part=s.preview=''}
  if(a==='labels'){s.labels=!s.labels;s.part=s.preview=''}

  if(kind==='lens'){
   if(a==='flip')s.sign*=-1
   if(a==='bare'){s.part=s.preview='';s.bare=!s.bare;s.spread=to.spread=0;to.fov=26}
   if(a==='flux')s.flux=!s.flux
   if(a==='pair')s.pair=!s.pair
   if(a==='slice'){s.slice=!s.slice;direction('3d');if(s.slice){to.pitch=.30;to.fov=43;to.cy=-1.5}}
   if(a==='sliceLock')s.sliceLock=!s.sliceLock
   if(a==='edge'||a==='axis'){const target=a==='edge'?data.outer:data.focus;if(target)s.z=+target.toFixed(2)}
   if(['entrance','middle','exit','far'].includes(a)){me.userPinned=false;jump(({entrance:-1.8,middle:0,exit:1.8,far:6.0})[a])}
   if(a.startsWith('vec'))s.vector=s.vector===+a.at(-1)?-1:+a.at(-1)
   if(['iron','shoe','copper'].includes(a))s.part=s.part===a?'':a
  }else if(kind==='condense'){
   if(a==='zoomLock')s.zoomLock=!s.zoomLock
   if(a==='presetHiRes'){s.mode=0;s.v1=8;s.v2=10}
   if(a==='presetEDS'){s.mode=0;s.v1=46;s.v2=32}
   if(['shield','water','lens','tube','ap'].includes(a))s.part=s.part===a?'':a
  }else if(kind==='aperture'){
   if(a.startsWith('hole')){s.holeIdx=+a.slice(4);to.stripX=-engines.aperture.HOLES[s.holeIdx].x}
   if(a==='alignZero'){s.shift=23;s.tilt=0}
   if(a==='alignMiss'){s.shift=-12;s.tilt=9.5}
   if(['moly','bellows','coils','heater'].includes(a))s.part=s.part===a?'':a
  }else if(kind==='selector'){
   if(['st2','st3','st4'].includes(a)){
    s.stages=+a.slice(2)
    if(s.stages===3||s.stages===4){p.set('deflect',s.stages);sync()}
    syncInlineDeflect()
   }
   if(a.startsWith('dhole'))s.diskHole=+a.slice(5)
   if(a==='misZero')s.misalign=0
   if(a==='misBad')s.misalign=-.75
  }

  const had=q(':focus')?.dataset.ui
  // 仅变更数值或高亮的轻量动作不重建右侧 DOM，彻底消除并读滚动与点按时的瞬间空白闪烁
  const lightCmds=['entrance','middle','exit','far','edge','axis','flip','iron','shoe','copper','shield','water','lens','tube','ap','moly','bellows','coils','heater']
  if(lightCmds.includes(a)){
   const pb=q('[data-ui=play]');if(pb)pb.textContent=s.play?'暂停':'播放'
   readouts()
   if(kind==='lens'&&s.mode===3&&s.slice){const zi=q('[data-key=z]');if(zi)zi.value=s.z}
   ask(true)
  }else{
   controls();ask(true)
   if(had)q('[data-ui="'+had+'"]')?.focus({preventScroll:true})
  }
 }

 function open(preserveOnClose=false){
  if(big.open)return
  returnTarget=document.activeElement
  restoreSnapshot=preserveOnClose?{...s}:null
  expanded=me
  big.querySelector('.context')?.remove()
  slot.style.height=slot.offsetHeight+'px'
  big.append(box)
  const exp=q('[data-ui=expand]')
  exp.innerHTML=icon('close');exp.title='返回正文';exp.setAttribute('aria-label','返回正文')
  big.showModal();ask(true)
 }

 q('[data-ui=info]').innerHTML=uiIcon('M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18M12 11v5m0-9v.4')
 for(const k of ['expand','reset'])q('[data-ui='+k+']').innerHTML=icon(k)
 qa('button[aria-label]').forEach(b=>b.title=b.getAttribute('aria-label'))

 box.onclick=e=>{
  const b=e.target.closest('button')
  if(!b){if(e.target.dataset.part)command(e.target.dataset.part);if(!msg.contains(e.target))msg.hidden=true;return}
  if(b.dataset.ui!=='info')msg.hidden=true
  if(b.dataset.mode!=null){if(expanded===me)big.querySelector('.context')?.remove();choose(+b.dataset.mode)}
  else if(expanded===me&&b.dataset.ui!=='expand'&&b.dataset.ui!=='info')clearStep()
  if(b.dataset.ui)command(b.dataset.ui)
  if(b.dataset.view){direction(b.dataset.view);ask(true)}
 }
 box.oninput=e=>{
  const k=e.target.dataset.key
  if(!k)return
  if(expanded===me)clearStep()
  s[k]=+e.target.value
  if(k==='spread'){to.spread=m.spread=s.spread;if(kind==='lens')to.fov=m.fov=25+s.spread*12}
  if(k==='t'&&kind==='lens'){
   me.userPinned=true;s.play=false
   const pb=q('[data-ui=play]');if(pb)pb.textContent='播放'
   const a=data.dataset.out
   to.cy=m.cy=-a[LensPhysics.locate(a,s.t*a.at(-1).t)].z
  }
  readouts();ask(true)
 }
 inspect.onpointerdown=e=>{
  if(kind!=='lens'||s.mode!==1)return
  const svg=e.target.closest('.graph');if(!svg)return
  const rect=svg.getBoundingClientRect();svg.setPointerCapture(e.pointerId)
  svg.onpointermove=ev=>{
   s.probe=clamp(((ev.clientX-rect.left)/rect.width*260-130)/11.6,-10,10)
   const inp=q('[data-key=probe]');if(inp)inp.value=s.probe
   ask(true)
  }
  svg.onlostpointercapture=()=>svg.onpointermove=null;svg.onpointermove(e)
 }
 function orbit(x,y){
  m.yaw=to.yaw+=x;m.pitch=to.pitch=clamp(to.pitch+y,-1.52,1.56)
  qa('[data-view]').forEach(b=>b.setAttribute('aria-pressed',false))
  ask(true)
 }
 stage.onpointerover=e=>{if(e.target.dataset.part&&e.pointerType==='mouse'){s.preview=e.target.dataset.part;ask(true)}}
 stage.onpointerout=e=>{if(s.preview){s.preview='';ask()}}
 stage.onpointerdown=e=>{
  if(!e.target.matches('canvas')||!engines)return
  if(!big.open&&e.pointerType==='touch'&&e.isPrimary===false)return
  activePriority=me;mount();stage.setPointerCapture(e.pointerId)
  let x=e.clientX,y=e.clientY
  stage.onpointermove=ev=>{orbit((x-ev.clientX)*.008,(ev.clientY-y)*.008);x=ev.clientX;y=ev.clientY}
  stage.onlostpointercapture=()=>stage.onpointermove=null
 }
 stage.onkeydown=e=>{
  if(!e.target.matches('canvas'))return
  if(e.key.startsWith('Arrow')){e.preventDefault();orbit((e.key==='ArrowRight')*.12-(e.key==='ArrowLeft')*.12,(e.key==='ArrowUp')*.12-(e.key==='ArrowDown')*.12)}
  if('+-='.includes(e.key))command(e.key==='-'?'minus':'plus')
 }
 stage.ondblclick=e=>{if(e.target.matches('canvas')){direction('3d');ask(true)}}
 stage.addEventListener('wheel',e=>{if(!big.open&&!e.ctrlKey)return;e.preventDefault();to.zoom=clamp(to.zoom*Math.exp(-e.deltaY*.002),.6,3.5);ask(true)},{passive:false})

 new ResizeObserver(()=>ask()).observe(stage)
 new IntersectionObserver(([e])=>{
  me.visible=e.isIntersecting
  if(!me.visible&&!big.open){
   if(kind==='lens')me.stop()
   if(live===me)me.freeze()
  }else{
   ask()
  }
 },{rootMargin:'80px 0px'}).observe(slot)

 direction(kind==='lens'&&seed===1?'front':'3d')
 Object.assign(m,to)
 controls()
}

if(engines){
 slots.forEach(setup)
 // 暗色模式切换时刷新所有可见站金属高光
 document.addEventListener('themechange',()=>{stages.forEach(st=>{if(st.visible)st.dirty=true});request()})
}else{
 const fallbacks=['still0.png','still1.png','still2.png','still3.png','still4.png','still5.png','still6.png']
 for(const [i,slot] of slots.entries()){
  slot.innerHTML='<img alt="三维教学实验静态视图" src="'+(fallbacks[i]||'still0.png')+'"><small>当前环境未开启 WebGL 2，展示对应实验的静态视图。</small>'
 }
 $('#lablink').onclick=()=>slots[0].scrollIntoView()
}

big.onclose=()=>{
 big.querySelector('.context')?.remove()
 const me=expanded;expanded=null
 if(restoreSnapshot){
  Object.assign(me.s,restoreSnapshot)
  restoreSnapshot=null
  me.controls()
 }
 me.slot.append(me.box)
 const exp=me.box.querySelector('[data-ui=expand]')
 exp.innerHTML=icon('expand');exp.title='展开实验';exp.setAttribute('aria-label','展开实验')
 me.slot.style.height='';me.dirty=true
 if(returnTarget?.isConnected)returnTarget.focus({preventScroll:true})
 returnTarget=null
 if(!me.visible&&me.kind==='lens')me.stop()
 request()
}

$('#lablink').onclick=()=>{const me=stages.find(a=>a.visible)||stages[0];me?.open(false)}
document.addEventListener('visibilitychange',request)
panel.addEventListener('close',request)

// =========================================================================
// 原文短语联动与引导（不污染正文原位状态）
// =========================================================================
const lensTours=[
 [['仅看线圈','一圈圈导线围绕中央通孔。旋转模型，可以看到绕组的内外侧。','wire'],['磁轭','磁轭包住线圈的外侧与上下两面，提供低磁阻磁通回路。','iron'],['极靴','看向光轴，找到上、下两个铁嘴之间 2.4 mm 的窄缝。','shoe']],
 [['入口','探针在间隙上方。沿轴向下，轴上磁场迅速增强。',-2],['中心','磁场在中面附近最强。青绿带标出极靴窄缝范围。',0],['出口','对照入口处的读数，观察对称距离上的场强。',2]],
 [['进门先转圈','离轴电子进入边缘场，Br 产生切向力 Fθ，电子开始旋转（vθ 增大）。','entrance'],['向内收拢','在中面附近 vθ 达到峰值，与最强 Bz 叉乘产生向内拉力 Fr。','middle'],['双电子对照','内圈 0.54 mm 与外圈 1.08 mm 电子同步飞行，离轴越远受力越大。','pair'],['出门刹停','下半段 Br 反向产生制动切向力；离场后 vθ 归零，但留下约 45° 拉莫尔转角。','far']],
 [['正向励磁','留意俯视图中的实线转角和最近轴位置。','forward'],['反向励磁','对比虚线，旋向相反但焦点位置保持一致。','backward'],['拉莫尔旋转','拖动励磁电流滑块，观察俯视旋转角度随电流增强而明显增大。','larmor']]
]

function byId(id){return stages.find(st=>st.slot.id===id)}

function readAt(mode,idx){
 const me=stages[mode];if(!me)return
 me.open(true)
 const ctx=document.createElement('div');ctx.className='context';big.prepend(ctx)
 ctx.innerHTML='<div>'+lensTours[mode].map(([t],i)=>'<button data-i="'+i+'">'+t+'</button>').join('')+'</div><p></p>'
 function point(i){
  me.choose(mode,true)
  const [,note,a]=lensTours[mode][i]
  if(mode===0){if(a==='wire'){me.command('bare');me.command('cut')}else me.command(a)}
  if(mode===1){me.s.probe=a;me.controls()}
  if(mode===2){
   if(a==='pair'){me.s.pair=true;me.command('middle')}
   else me.command(a)
  }
  if(a==='backward')me.command('flip')
  if(a==='larmor'){me.s.I=2.2;me.controls()}
  ctx.querySelector('p').textContent=note
  ctx.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i))
 }
 ctx.onclick=e=>{const b=e.target.closest('button');if(b)point(+b.dataset.i)}
 ctx.style.minHeight='72px'
 point(idx)
}

function bindPhrase(node,phrase,fn,help){
 if(!node)return
 const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
 let leaf
 while(leaf=walker.nextNode()){
  const i=leaf.data.indexOf(phrase)
  if(i<0||leaf.parentElement.closest('button,.katex'))continue
  const b=document.createElement('button');b.type='button';b.className='callout';b.textContent=phrase;b.title=help
  const mid=leaf.splitText(i);mid.splitText(phrase.length);mid.replaceWith(b);b.onclick=fn
  return b
 }
}
function firstText(str,sel='strong'){return $$('article '+sel).find(n=>n.textContent.includes(str))}

function focusStation(id,setupFn){
 const st=byId(id);if(!st)return
 setupFn(st)
 const rect=st.slot.getBoundingClientRect()
 if(rect.top<60||rect.bottom>innerHeight-30)st.slot.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'})
}

function syncInlineDeflect(){
 const sap=byId('sap');if(!sap)return
 $$('.inlineSwitch[data-n]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===sap.s.stages))
}

if(engines){
 // 1. 电磁透镜前半篇原文短语联动
 for(const [word,mode,step,sel] of [
  ['环形通电线圈',0,0],['磁轭（Yoke）',0,1],['极靴（Pole Piece）',0,2],
  ['走极靴窄缝',1,1],['轴向分量',1,1],['径向分量',2,0],
  ['进门先转圈',2,0],['转起来就被往中间拉',2,1],['出门刹住旋转，留下转角',2,3],
  ['线圈电流反向',3,1,'em'],['拉莫尔旋转',3,2]
 ]){
  bindPhrase(firstText(word,sel),word,()=>readAt(mode,step),'在三维透镜中观察'+word)
 }

 // 球差：展开束斑截面（关闭后不污染原文原位嵌图）
 bindPhrase(firstText('球差'),'球差',()=>{
  const me=stages[3]
  me.open(true);me.choose(3,true);me.command('slice')
 },'拖动观察面，比较外圈与近轴焦点')

 // 2. 单电子宽屏并读：4 条列表项精准对应（入口 → 中心 → 双电子对照 → 出口/离场），尊重手动拖动
 const passage=$('#lens2')?.previousElementSibling
 if(passage?.matches('ol')){
  const n=document.createElement('div');n.className='narrative';passage.before(n);n.append(passage,$('#lens2'))
  const items=[...passage.children],me=stages[2]
  const lg=matchMedia('(min-width:961px) and (min-height:666px)')
  let current=-1
  function applyStep(i){
   if(i===0){me.s.pair=false;me.command('entrance')}
   else if(i===1){me.s.pair=false;me.command('middle')}
   else if(i===2){me.s.pair=true;me.command('middle')}
   else{me.s.pair=false;me.command('exit')}
  }
  function select(i,force){
   if(big.open||panel.open||!lg.matches)return
   if(!force&&(me.s.mode!==2||me.s.play||current===i))return
   if(!force&&me.userPinned&&current===i)return
   if(me.s.mode!==2)me.choose(2)
   current=i;me.userPinned=false
   items.forEach((li,j)=>li.classList.toggle('inview',i===j))
   applyStep(i)
  }
  function updateStory(){
   if(!lg.matches||!me.visible||!passage.isConnected)return
   const center=innerHeight*.46
   const i=items.findLastIndex(x=>x.getBoundingClientRect().top<=center)
   if(i>=0&&passage.getBoundingClientRect().bottom>center)select(i,false)
  }
  items.forEach((li,i)=>{
   const word=li.querySelector('.callout')
   if(!word)return
   word.onclick=()=>lg.matches?select(i,true):readAt(2,[0,1,2,3][i])
  })
  addEventListener('scroll',updateStory,{passive:true})
  addEventListener('resize',updateStory)
  new IntersectionObserver(()=>requestAnimationFrame(updateStory)).observe(passage)
 }

 // 3. 后半篇两级聚光镜原文短语联动
 bindPhrase(firstText('聚光镜电流调大'),'聚光镜电流调大',()=>focusStation('condense',st=>{st.choose(0);st.command('presetHiRes')}),'在三维聚光镜中对比强激励高分辨状态')
 bindPhrase(firstText('聚光镜电流调小'),'聚光镜电流调小',()=>focusStation('condense',st=>{st.choose(0);st.command('presetEDS')}),'在三维聚光镜中对比弱激励大束流状态')
 bindPhrase(firstText('变焦聚光镜'),'变焦聚光镜',()=>focusStation('condense',st=>{st.choose(1);st.s.zoomLock=true;st.controls()}),'体验 C1+C2 联动锁住 d₃ 不失焦')
 bindPhrase(firstText('喷射光阑'),'喷射光阑',()=>focusStation('condense',st=>{st.choose(2);st.command('ap')}),'在三维装配中查看喷射光阑位置')

 // 4. 后半篇物镜光阑与对中原稿短语联动
 bindPhrase(firstText('换小孔'),'换小孔',()=>focusStation('aperture3d',st=>{st.choose(0);st.command('hole0')}),'切到 10 μm 小孔观察光圈与景深变化')
 bindPhrase(firstText('换大孔'),'换大孔',()=>focusStation('aperture3d',st=>{st.choose(0);st.command('hole4')}),'切到 120 μm 大孔观察大束流与球差变化')
 bindPhrase(firstText('纯平移（Beam Shift）'),'纯平移（Beam Shift）',()=>focusStation('aperture3d',st=>{st.choose(1);st.s.shift=23;st.s.tilt=0;st.controls()}),'在三维对中线圈中演示纯平移')
 bindPhrase(firstText('纯倾角（Beam Tilt）'),'纯倾角（Beam Tilt）',()=>focusStation('aperture3d',st=>{st.choose(1);st.s.shift=23;st.s.tilt=9;st.controls()}),'在三维对中线圈中演示纯倾角')
 bindPhrase(firstText('加热自清洁光阑'),'加热自清洁光阑',()=>focusStation('aperture3d',st=>{st.choose(2);st.command('heater')}),'查看钼片夹持座与陶瓷加热电极')

 // 5. 后半篇三级与四级偏转选孔原文短语联动（保留三级/四级行内开关与 URL ?deflect 同步）
 for(const n of [2,3,4]){
  const t=n===2?'两级偏转':n===3?'三级偏转':'四级偏转'
  const stEl=$$('article strong').find(el=>el.textContent.startsWith(t+'（'))
  if(stEl){
   bindPhrase(stEl,t,()=>focusStation('sap',st=>{st.choose(0);st.command('st'+n)}),'在三维偏转选孔中观察'+t)
   const btnEl=stEl.querySelector('button')
   if(btnEl&&n>2){btnEl.classList.add('inlineSwitch');btnEl.dataset.n=n}
  }
 }
 bindPhrase(firstText('中心孔 + 外围等半径环形排布'),'中心孔 + 外围等半径环形排布',()=>focusStation('sap',st=>{st.choose(1);st.command('dhole0')}),'在三维多孔钼盘上查看环形孔排布')
 bindPhrase(firstText('为什么光阑厚度怕斜入射'),'为什么光阑厚度怕斜入射',()=>focusStation('sap',st=>{st.choose(0);st.s.stages=3;st.s.thick=80;st.controls()}),'调厚钼片观察三级斜穿导致的束斑截断')
 bindPhrase(firstText('选用不在中心的光阑孔本身并不叫'),'选用不在中心的光阑孔本身并不叫「偏心」',()=>focusStation('sap',st=>{st.choose(2);st.s.stages=4;st.s.misalign=0;st.controls()}),'验证选非中心孔归轴后不偏心')
 syncInlineDeflect()
}

function clearStep(){
 const note=big.querySelector('.context')
 if(!note||!note.querySelector('[aria-pressed=true]'))return
 note.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',false))
 note.querySelector('p').textContent=['拖动模型查看通孔、绕组与极靴的装配关系。','移动探针，对照轴上场曲线与极靴窄缝的位置。','拖动时间轴或暂停播放，比较磁力、速度与拉莫尔转角。','正反向的轨迹同时留在俯视图中，可切束斑截面观察球差。'][expanded.s.mode]||''
}
