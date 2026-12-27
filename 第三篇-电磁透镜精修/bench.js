// 章节插图共用一个 WebGL 上下文。离开视野时留下一帧，重入时恢复本段参数。
const stages=[],slots=$$('.station'),canvas=document.createElement('canvas')
canvas.className='lens';canvas.tabIndex=0;canvas.setAttribute('aria-label','拖动旋转，方向键调整视角，加减号缩放，双击恢复视角')
let engine=null
try{
 if(canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true}))engine=createOptics(canvas)
}catch(error){console.warn('当前设备使用静态实验图',error)}
let live=null,expanded=null,frame=0,then=0,returnTarget=null
const infoText='<b>轴对称教学物镜</b>　外径 28 mm，厚 14 mm，孔径 4 mm，极靴间隙 2.4 mm，线圈 288 匝。结构尺寸为教学设定。剖切与拆解只改变观察方式。<br>磁场按完整装配、恒定相对磁导率 1200 求解，网格 0.05 mm，外边界 36 mm。截面线取等磁通曲线，间距不表示场强。<br>电子从 z = −17 mm 平行入射，沿束流方向为正。用带相对论动量的洛伦兹方程积分。近轴焦点取入射半径 0.12 mm 的最近轴位置，超出计算域不外推。外圈射线半径 1.40 mm，单电子半径 1.08 mm。径向向外为正，沿束向俯视顺时针为正切向。忽略磁滞、饱和、空间电荷和能散。'
const init=mode=>({mode,I:1.8,V:15,sign:1,probe:-1.2,t:.435,vector:-1,spread:0,labels:true,cut:true,bare:false,flux:false,part:'',play:false,slice:false,z:8.6})
const clamp=(n,min,max)=>Math.min(max,Math.max(n,min))
function camera(s,view='3d'){
 
 return {cy:0,fov:[25,32,12,37][s.mode],pitch:view==='top'?1.569:view==='front'?0:[.34,.05,.09,.13][s.mode],yaw:view==='3d'?[-.22,0,.63,-.08][s.mode]:0,zoom:1,spread:s.spread}
}
function request(){if(!frame)frame=requestAnimationFrame(tick)}
function tick(time){
 frame=0
 const dt=Math.min(60,time-then);then=time
 if(document.hidden||panel.open)return
 for(let item of stages){
  if(expanded?expanded!==item:!item.visible)continue
  const {s,m,to}=item
  if(s.play){
   if(s.mode===2){s.t+=dt/14500;if(s.t>=1){s.t=1;s.play=false;item.box.querySelector('[data-ui=play]').textContent='播放'}}
   if(s.mode===3)s.t=(s.t+dt/4200)%1
   item.dirty=true;request()
  }
  let moving=false
  for(let k in to){
   let diff=to[k]-m[k]
   if(Math.abs(diff)<.0005||reduced.matches)m[k]=to[k]
   else{m[k]+=diff*(1-Math.exp(-Math.max(9,dt)/82));moving=true}
  }
  if(moving){item.dirty=true;request()}
  if(item.dirty){item.dirty=false;item.render()}
 }
}
const btn=(key,caption,on)=>'<button data-ui="'+key+'" '+(on===undefined?'':'aria-pressed="'+on+'"')+'>'+caption+'</button>'
const range=(k,name,min,max,step,value,unit)=>`<label>${name}<input type="range" aria-label="${name}" data-key="${k}" min="${min}" max="${max}" step="${step}" value="${value}"><output class="val-${k}"></output>${unit}</label>`
const timeBtn=s=>btn('play',s.play?'暂停':'播放')
function setup(slot){
 const seed=+slot.dataset.seed,box=$('#instrument').content.firstElementChild.cloneNode(true)
 slot.append(box)
 const q=k=>box.querySelector(k),qa=k=>[...box.querySelectorAll(k)]
 const snapshot=q('canvas'),stage=q('.stage'),inspect=q('.inspection'),tools=q('.controls'),msg=q('.explain')
 const s=init(seed),m=camera(s),to={...m}
 const me={s,m,to,render,visible:false,dirty:true,slot,box,controls,choose,command,open}
 stages.push(me)
 const ask=()=>{me.dirty=true;request()}
 let data,graph='',tracked=null
 function mount(){
  if(live===me)return
  live?.stop()
  if(live)live.freeze()
  snapshot.replaceWith(canvas);live=me
 }
 me.stop=()=>{if(s.play){s.play=false;q('[data-ui=play]').textContent='播放'}}
 me.freeze=()=>{snapshot.width=canvas.width;snapshot.height=canvas.height;snapshot.getContext('2d').drawImage(canvas,0,0);canvas.replaceWith(snapshot);live=null}
 function recalc(){
   if(!engine)return
   mount();data=engine.calc(s);tracked=[s.sign,s.I,s.V].join()
   graph=''
 }
 function jump(z){
   if(live!==me||!data||tracked!==[s.sign,s.I,s.V].join())recalc()
   const a=data.dataset.out
   s.t=a[clamp(Math.round((z+17)/.04),0,a.length-1)].t/a.at(-1).t
   s.play=false;to.cy=-z;m.cy=-z
 }
 function direction(val){Object.assign(to,camera(s,val));if(s.mode===2&&me.o)to.cy=-me.o.z;if(s.mode===0)to.fov=(val==='top'?34:26)+s.spread*12;qa('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===val))}
 function choose(mode,reset=false){
   if(reset)Object.assign(s,init(mode))
   s.mode=mode;s.slice=false;s.play=s.particles=false;s.preview='';s.vector=-1;s.part='';s.bare=false;s.spread=0;s.cut=true
   direction(mode===1?'front':'3d');if(mode===2&&engine)jump(-1.6)
   controls();ask()
 }
 function controls(){
   box.dataset.mode=s.mode
   q('.tabs i').style.transform='translateX('+s.mode*100+'%)'
   qa('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===s.mode))
   let slide=range('I','励磁电流',0,2.6,.05,s.I,'A'),volts=range('V','加速电压',8,30,1,s.V,'kV')
   inspect.innerHTML=''
   if(s.mode===0){
     tools.innerHTML=btn('cut','剖切',s.cut)+btn('bare','仅线圈',s.bare)+btn('labels','标注',s.labels)+range('spread','拆解',0,1,.005,s.spread,'')
     q('[data-key=spread]').disabled=s.bare
   }else if(s.mode===1){
     tools.innerHTML=slide+btn('flip','反转电流')+range('probe','探针位置',-10,10,.05,s.probe,'mm')
     inspect.innerHTML='<b>轴上磁场</b><div class="primary"></div><svg class="graph" viewBox="0 0 260 142" role="img" aria-label="沿轴磁感应强度，可拖动探针"></svg><p>拖动曲线，查看极靴内对应位置的磁场。</p>'
   }else if(s.mode===2){
     tools.innerHTML=timeBtn(s)+range('t','飞行时间',0,1,.0005,s.t,'ps')+btn('entrance','入口')+btn('middle','中心')+btn('exit','出口')+btn('flip','反转电流')
     inspect.innerHTML='<b>沿光轴俯视</b><svg class="polar" viewBox="-96 -90 192 180"></svg><div class="vectors">'+['磁场 B','速度 v','磁力 F'].map((t,i)=>btn('vec'+i,t,s.vector===i)).join('')+'</div><div class="primary"></div><div class="components"></div><p>箭头只示方向，可点选单独观察。</p>'
   }else{
     tools.innerHTML=timeBtn(s)+slide+volts+btn('flip','反转电流')+btn('flux','磁感线',s.flux)+btn('slice','束斑截面',s.slice)
     if(s.slice)tools.innerHTML+='<div class="sliceDial">'+range('z','观察面',2,19,.01,s.z,'mm')+btn('edge','外圈焦点')+btn('axis','近轴焦点')+'</div>'
     inspect.innerHTML='<b>近轴焦点</b><div class="primary"></div><div class="outer"></div><svg class="polar" viewBox="-96 -90 192 180"></svg><p>俯视轨迹。实线为当前旋向，虚线为反向励磁。</p>'
   }
   if(s.mode===3&&s.slice){
     q('.inspection p').textContent='截面范围 ±1.7 mm，点表示各射线穿过观察面的位置。'
     q('.polar').setAttribute('aria-label','观察面上的束斑截面')
   }
   graph='';readouts()
 }
 function readouts(){
  const val=(k,t)=>{const node=q('.val-'+k);if(node&&node.textContent!==t)node.textContent=t}
  val('z',s.z.toFixed(2));val('spread',Math.round(100*s.spread)+'%');val('I',(s.I*s.sign).toFixed(2));val('V',s.V);val('probe',s.probe.toFixed(2))
 }
 function graphDraw(){
   let label=q('.primary')
   if(!label)return
   if(s.mode===1){
    const I=s.I*s.sign,peak=.25
    let d=Array.from({length:201},(_,i)=>(i?'L':'M')+(10+i*1.2)+' '+(69-LensPhysics.sample(0,(i-100)/10,I)[0]/peak*59)).join('')
    let v=LensPhysics.sample(0,s.probe,I)[0]
    q('.graph').innerHTML=`<text x="8" y="12" font-size="11" fill="currentColor">250 mT</text><path d="M10 69H250 M130 5V131" stroke="var(--rule)" fill="none"/><path d="${d}" fill="none" stroke="var(--teal)" stroke-width="2.1"/><g transform="translate(${130+s.probe*12},0)"><path d="M0 6V128" stroke="currentColor" stroke-dasharray="3 4"/><circle cy="${69-v/peak*59}" r="4" fill="var(--teal)"/></g><g fill="currentColor" font-size="11"><text x="5" y="140">−10</text><text x="130" text-anchor="middle" y="140">0</text><text x="254" y="140" text-anchor="end">10 mm</text></g>`
    label.textContent=(v*1000).toFixed(1)+' mT'
   }
   if(s.mode===2||s.mode===3){
    const points=data.dataset.out
    if(s.mode===3&&s.slice){
      const radius=me.hits.every(point=>Math.hypot(point.x,point.y)<=.5) ? .5 : 1.7
      const size=80/radius
      q('.polar').innerHTML='<g stroke="var(--rule)" fill="none"><circle r="80"/><circle r="40"/><circle r="20"/><path d="M-88 0H88M0 -87V87"/></g>'+me.hits.map(point=>'<circle cx="'+point.x*size+'" cy="'+point.y*size+'" fill="'+(point.outer?'var(--accent)':'var(--teal)')+'" r="2.25"/>').join('')
      q('.inspection p').textContent='截面半径 '+radius+' mm，橙色为外圈。'+(me.hits.length===40?'':'仅显示仍在计算域内的 '+me.hits.length+' 条射线。')
      for(const [key,value] of [['axis',data.focus],['edge',data.outer]])q('[data-ui='+key+']').disabled=!value||value<2||value>19
    }else if(graph===''){
      const path=points.map(({x,y},i)=>(i?'L':'M')+(x*58).toFixed(2)+' '+(y*58).toFixed(2)).join('')
      let mirror=path
      q('.polar').innerHTML=`<g stroke="var(--rule)" fill="none"><circle r="78"/><circle r="39"/><path d="M-89 0H89M0 -88V88"/></g><g stroke-width="1.8" fill="none">${s.mode===3?'<path transform="scale(1,-1)" stroke="var(--muted)" stroke-dasharray="4 4" d="'+mirror+'"/>':''}<path stroke="var(--accent)" d="${path}"/></g><circle r="2" fill="currentColor"/><circle cx="${points[0].x*58}" r="3" fill="var(--accent)"/><g class="arrows2d"></g><circle class="mark" r="4" fill="var(--accent)"/>`
      graph=path
    }
    if(s.mode===2){
     const o=me.o
     if(!o)return
     label.textContent='z = '+o.z.toFixed(2)+' mm'
     const scale=data.dataset.speed*1.602176634e-4
     const o2=q('.components'),fmt=x=>Math.abs(x)<.005?'0':x.toFixed(2)
     o2.innerHTML=['Bᵣ　'+fmt(1000*o.br)+' mT','B<sub>z</sub>　'+fmt(1000*o.bz)+' mT','Fᵣ　'+fmt(scale*o.fr)+' fN','F<sub>θ</sub>　'+fmt(scale*o.ft)+' fN'].map(a=>'<div>'+a+'</div>').join('')
     const nums=[[o.br*o.ux,o.br*o.uy],[o.a,o.b],[o.fr*o.ux-o.ft*o.uy,o.fr*o.uy+o.ft*o.ux]]
     q('.arrows2d').innerHTML=nums.map(([x,y],i)=>{
       if((s.vector!==-1&&s.vector!==i)||Math.hypot(x,y)<1e-7)return ''
       return '<path fill="none" stroke="'+['var(--teal)','var(--accent)','#5276c9'][i]+'" stroke-width="2" d="M0 0h29m-6-4 6 4-6 4" transform="translate('+o.x*58+' '+o.y*58+')rotate('+Math.atan2(y,x)*180/Math.PI+')"/>'
     }).join('')
     q('.mark').setAttribute('transform','translate('+o.x*58+' '+o.y*58+')')
     q('.val-t').textContent=o.t.toFixed(1);q('[data-key=t]').value=s.t
    }else{
     const str=data.focus?'z = '+data.focus.toFixed(2)+' mm':s.I?'域内未会聚':'平行入射'
     if(label.textContent!==str)label.textContent=str
     const outside='外圈射线　'+(data.outer?'z = '+data.outer.toFixed(2)+' mm':s.I?'域内未会聚':'平行入射');if(q('.outer').textContent!==outside)q('.outer').textContent=outside
     q('.mark')?.setAttribute('r',0)
    }
   }
 }
 function render(){
   if(!engine)return
   if(live!==me||tracked!==[s.sign,s.I,s.V].join())recalc()
   if(s.mode===2){let a=data.dataset.out;to.cy=m.cy=-a.find(o=>o.t>=s.t*a.at(-1).t).z}
   const {labels,w,h,now,pixels,hits}=engine.render(s,m);me.hits=hits
   let d='',links='';me.o=now
   const scale=stage.querySelector('.ruler')||stage.appendChild(Object.assign(document.createElement('div'),{className:'ruler'}))
   const len=[10,5,2,1,.5,.2].find(v=>pixels*v<Math.min(92,w*.19))||.1
   scale.style.width=(len*pixels)+'px';scale.innerText=len+' mm'
   scale.hidden=s.mode!==0||!s.labels||s.spread>0||m.zoom>1.18
   
   if(Math.abs(m.yaw)<1.35&&m.pitch<1.1){
    for(let {text,xy:[x,y],side,id} of labels){
     if(x<3||x>w-3||y<5||y>h-5)continue
     let k=clamp(y+(y<h*.49?-1:1)*Math.min(64,h*.13),47,h-58)
     let u=side>0?w-18:18,right=side===1,ex=u-side*(w<440?50:68)
     d+=`<path d="M${x},${y} L${ex},${k}H${u}" fill="none" stroke="currentColor" opacity=".65"/><circle cx="${x}" cy="${y}" r="3.3" fill="var(--accent)" stroke="var(--bg)"/>`
     links+=`<span data-part="${id}" style="top:${k-22}px;${right?'right':'left'}:18px">${text}</span>`
    }
   }
   if(q('.lines').innerHTML!==d)q('.lines').innerHTML=d
   if(q('.tags').dataset.last!==links){q('.tags').innerHTML=links;q('.tags').dataset.last=links}
   const part=s.preview||s.part
   const desc=part&&s.labels&&s.mode===0?({iron:'磁轭为磁通提供低磁阻的回路。',shoe:'上下极靴相隔 2.4 mm，磁场集中在窄缝附近。',copper:'线圈的 12 层铜线，每层 24 匝。'})[part]:''
   const note=stage.querySelector('.partnote')||stage.appendChild(Object.assign(document.createElement('div'),{className:'partnote'}))
   if(note.innerText!==desc)note.innerText=desc
   
   graphDraw();readouts()
 }
 function command(a){
   if(a==='reset'){choose(s.mode,true);return}
   if(a==='expand'){big.open?big.close():open();return}
   if(a==='info'){msg.hidden=!msg.hidden;msg.innerHTML=infoText;return}
   if(['plus','minus'].includes(a)){to.zoom=clamp(to.zoom*(a==='plus'?1.22:1/1.22),.6,3.5);ask();return}
   if(a==='flip')s.sign*=-1
   if(a==='play'){if(s.t>=.999)s.t=0;s.play=!s.play;s.particles=true;q('[data-ui=play]').textContent=s.play?'暂停':'播放';ask();return}
   if(a==='cut'){s.cut=!s.cut;s.part=s.preview=''}
   if(a==='bare'){s.part=s.preview='';s.bare=!s.bare;s.spread=to.spread=0;to.fov=26}
   if(a==='labels'){s.labels=!s.labels;s.part=s.preview=''}
   if(a==='flux')s.flux=!s.flux
   if(a==='slice'){s.slice=!s.slice;direction('3d');if(s.slice){to.pitch=.30;to.fov=43;to.cy=-1.5}}
   if(a==='edge'||a==='axis'){const target=a==='edge'?data.outer:data.focus;if(target)s.z=+target.toFixed(2)}
   if(['entrance','middle','exit'].includes(a))jump(({entrance:-1.8,middle:0,exit:1.8})[a])
   if(a.startsWith('vec'))s.vector=s.vector===+a.at(-1)?-1:+a.at(-1)
   if(['iron','shoe','copper'].includes(a))s.part=s.part===a?'':a
   const had=q(':focus')?.dataset.ui
   controls();ask()
   if(had)q('[data-ui="'+had+'"]')?.focus({preventScroll:true})
 }
 function open(){
  if(big.open)return
  returnTarget=document.activeElement;expanded=me;big.querySelector('.context')?.remove();slot.style.height=slot.offsetHeight+'px';big.append(box);q('[data-ui=expand]').innerHTML=icon('close');q('[data-ui=expand]').title='返回正文';q('[data-ui=expand]').setAttribute('aria-label','返回正文');big.showModal();ask()
 }
 q('[data-ui=info]').innerHTML=uiIcon('M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18M12 11v5m0-9v.4')
 for(const k of ['expand','reset'])q('[data-ui='+k+']').innerHTML=icon(k)
 qa('button[aria-label]').forEach(b=>b.title=b.getAttribute('aria-label'))
 box.onclick=e=>{
  const b=e.target.closest('button')
  if(!b){if(e.target.dataset.part)command(e.target.dataset.part);if(!msg.contains(e.target))msg.hidden=true;return}
  if(b.dataset.ui!=='info')msg.hidden=true
  if(b.dataset.mode!=null){if(expanded===me)big.querySelector(".context")?.remove();choose(+b.dataset.mode)}else if(expanded===me&&b.dataset.ui!=="expand"&&b.dataset.ui!=="info")clearStep()
  if(b.dataset.ui)command(b.dataset.ui)
  if(b.dataset.view){direction(b.dataset.view);ask()}
 }
 box.oninput=e=>{
  const k=e.target.dataset.key
  if(!k)return
  if(expanded===me)clearStep()
  s[k]=+e.target.value
  if(k==='spread'){to.spread=m.spread=s.spread;to.fov=m.fov=25+s.spread*12}
  if(k==='t'){s.play=false;q('[data-ui=play]').textContent='播放';to.cy=m.cy=-data.dataset.out.find(o=>o.t>=s.t*data.dataset.out.at(-1).t).z}
  readouts();ask()
 }
 inspect.onpointerdown=e=>{
   let svg=e.target.closest('.graph');if(!svg)return
   const rect=svg.getBoundingClientRect();svg.setPointerCapture(e.pointerId)
   svg.onpointermove=ev=>{s.probe=clamp(((ev.clientX-rect.left)/rect.width*260-130)/12,-10,10);q('[data-key=probe]').value=s.probe;ask()}
   svg.onlostpointercapture=()=>svg.onpointermove=null;svg.onpointermove(e)
 }
 function orbit(x,y){m.yaw=to.yaw+=x;m.pitch=to.pitch=clamp(to.pitch+y,-1.52,1.56);qa('[data-view]').forEach(b=>b.setAttribute('aria-pressed',false));ask()}
 stage.onpointerover=e=>{if(e.target.dataset.part&&e.pointerType==='mouse'){s.preview=e.target.dataset.part;ask()}}
 stage.onpointerout=e=>{if(s.preview){s.preview='';ask()}}
 stage.onpointerdown=e=>{
   if(!e.target.matches('canvas'))return
   if(!engine)return
   if(!big.open&&e.pointerType==='touch'&&e.isPrimary===false)return
   mount();stage.setPointerCapture(e.pointerId);let x=e.clientX,y=e.clientY
   stage.onpointermove=ev=>{orbit((x-ev.clientX)*.008,(ev.clientY-y)*.008);x=ev.clientX;y=ev.clientY}
   stage.onlostpointercapture=()=>stage.onpointermove=null
 }
 stage.onkeydown=e=>{if(!e.target.matches('canvas'))return
   if(e.key.startsWith('Arrow')){e.preventDefault();orbit((e.key==='ArrowRight')*.12-(e.key==='ArrowLeft')*.12,(e.key==='ArrowUp')*.12-(e.key==='ArrowDown')*.12)}
   if('+-='.includes(e.key))command(e.key==='-'?'minus':'plus')
 }
 stage.ondblclick=e=>{if(e.target.matches('canvas')){direction('3d');ask()}}
 stage.addEventListener('wheel',e=>{if(!big.open&&!e.ctrlKey)return;e.preventDefault();to.zoom=clamp(to.zoom*Math.exp(-e.deltaY*.002),.6,3.5);ask()},{passive:false})
 new ResizeObserver(ask).observe(stage)
 new IntersectionObserver(([e])=>{me.visible=e.isIntersecting;if(!me.visible&&!big.open)me.stop();else ask()},{rootMargin:'100px 0px'}).observe(slot)
 direction(seed===1?'front':'3d');Object.assign(m,to)
 controls()
}
if(engine)slots.forEach(setup)
big.onclose=()=>{
 big.querySelector('.context')?.remove();let me=expanded;expanded=null;me.slot.append(me.box);let close=me.box.querySelector('[data-ui=expand]');close.innerHTML=icon('expand');close.title='展开实验';close.setAttribute('aria-label','展开实验');me.slot.style.height='';me.dirty=true;if(returnTarget?.isConnected)returnTarget.focus({preventScroll:true});returnTarget=null;if(!me.visible)me.stop();request()
}

$('#lablink').onclick=()=>{let me=stages.find(a=>a.visible)||stages[0];me.open()}
document.addEventListener('visibilitychange',request)
panel.addEventListener('close',request)


// 读者通过原文短语进入实验。退出时保留滚动位置和实验条件。
const tours=[
 [['仅看线圈','一圈圈导线围绕中央通孔。旋转模型，可以看到绕组的内外侧。','wire'],['磁轭','磁轭包住线圈的外侧与上下两面，提供磁通回路。','iron'],['极靴','看向光轴，找到上、下两个铁嘴之间的窄缝。','shoe']],
 [['入口','探针在间隙上方。沿轴向下，轴上磁场在增强。',-2],['中心','磁场在中面附近最强。沿轴继续前进，场强开始下降。',0],['出口','对照入口处的读数，观察同一距离处的场强。',2]],
 [['进门先转圈','离轴的电子进入边缘场。俯视轨迹，观察切向力怎样改变绕轴速度。','entrance'],['向内收拢','在中面附近观察径向力。此时电子仍有切向速度。','middle'],['离开极靴','切向力改变方向，绕轴速度减小，已经积累的转角保留下来。','exit']],
 [['正向励磁','留意俯视图中的实线和最近轴位置。','forward'],['反向励磁','对比先前的虚线，观察旋向和焦点位置分别怎样变化。','backward']]
]
function readAt(mode,idx){
 const me=stages[mode],{s,box}=me
 me.open()
 const ctx=document.createElement('div');ctx.className='context';big.prepend(ctx)
 ctx.innerHTML='<div>'+tours[mode].map(([t],i)=>'<button data-i="'+i+'">'+t+'</button>').join('')+'</div><p></p>'
 function point(i){
   me.choose(mode,true)
   const [,note,a]=tours[mode][i]
   if(mode===0){if(a==='wire'){me.command('bare');me.command('cut')}else me.command(a)}
   if(mode===1){s.probe=a;me.controls()}
   if(mode===2)me.command(a)
   if(a==='backward')me.command('flip')
   ctx.querySelector('p').textContent=note
   ctx.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i))
 }
 ctx.onclick=e=>{const b=e.target.closest('button');if(b)point(+b.dataset.i)}
 ctx.style.minHeight='72px'
 point(idx)
}
function bindPhrase(node,phrase,fn,help){
 if(!node)return
 let walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),leaf
 while(leaf=walker.nextNode()){
   const i=leaf.data.indexOf(phrase)
   if(i<0||leaf.parentElement.closest('button,.katex'))continue
   const b=document.createElement('button');b.type='button';b.className='callout';b.textContent=phrase;b.title=help
   const mid=leaf.splitText(i);mid.splitText(phrase.length);mid.replaceWith(b);b.onclick=fn
   return b
 }
}
function firstText(str,sel='strong'){return $$('article '+sel).find(n=>n.textContent.includes(str))}
if(engine){
 for(const [word,mode,step,sel] of [['环形通电线圈',0,0],['磁轭（Yoke）',0,1],['极靴（Pole Piece）',0,2],['走极靴窄缝',1,1],['轴向分量',1,1],['径向分量',2,0],['进门先转圈',2,0],['转起来就被往中间拉',2,1],['出门刹住旋转，留下转角',2,2],['线圈电流反向',3,1,'em'],['拉莫尔旋转',3,0]]){
   bindPhrase(firstText(word,sel),word,()=>readAt(mode,step),'在透镜中观察'+word)
 }
}else{
 for(let [i,slot] of slots.entries()){
  slot.innerHTML='<img alt="透镜实验静态视图" src="still'+i+'.png"><small>当前环境未开启 WebGL 2，展示对应实验的静态视图。</small>'
 }
 $('#lablink').onclick=()=>slots[0].scrollIntoView()
}


if(engine){
 const passage=$('#lens2').previousElementSibling
 if(passage.matches('ol')){
   let n=document.createElement('div');n.className='narrative';passage.before(n);n.append(passage,$('#lens2'))
   const items=[...passage.children],actions=['entrance','middle','middle','exit'],me=stages[2]
   const lg=matchMedia('(min-width:961px) and (min-height:666px)')
   let current=-1
   function select(i,force){
     if(big.open||panel.open||!lg.matches||(!force&&(me.s.mode!==2||me.s.play||current===i)))return
     if(me.s.mode!==2)me.choose(2)
     current=i
     items.forEach((li,j)=>li.classList.toggle('inview',i===j))
     me.command(actions[i])
   }
   function updateStory(){
     if(!lg.matches||!me.visible||!passage.isConnected)return
     const center=innerHeight*.46
     let i=items.findLastIndex(x=>x.getBoundingClientRect().top<=center)
     if(i>=0&&passage.getBoundingClientRect().bottom>center)select(i,false)
   }
   items.forEach((li,i)=>{
     const word=li.querySelector('.callout')
     if(!word)return
     word.onclick=()=>lg.matches?select(i,true):readAt(2,[0,1,1,2][i])
     word.onpointerenter=e=>{if(e.pointerType==='mouse'&&lg.matches&&!me.s.play&&me.s.mode===2)select(i,false)}
   })
   addEventListener('scroll',updateStory,{passive:true})
   addEventListener('resize',updateStory);new IntersectionObserver(()=>requestAnimationFrame(updateStory)).observe(passage)
 }
}


if(engine){
 const term=firstText('球差')
 bindPhrase(term,'球差',()=>{
   const me=stages[3]
   me.open();me.choose(3,true);me.command('slice')
 },'拖动观察面，比较内外圈的焦点')
}


function clearStep(){
 const note=big.querySelector('.context')
 if(!note||!note.querySelector('[aria-pressed=true]'))return
 note.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',false))
 note.querySelector('p').textContent=['拖动模型查看通孔、绕组与极靴的装配关系。','移动探针，对照轴上场曲线与间隙的位置。','拖动时间轴或暂停播放，比较磁力和速度的方向。','正反向的轨迹同时留在俯视图中。'][expanded.s.mode]
}

