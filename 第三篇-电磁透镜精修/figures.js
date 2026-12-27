// 正文的轻量插图用本节自己的例值，保留静态原图。
function insertBeforeImage(key,id,content){
 let parent=$('img[src*="'+key+'"]').closest('p')
 const box=document.createElement('section')
 box.className='figure';box.id=id;box.innerHTML=content;parent.before(box);return box
}
function plot(w,h,s){return '<svg class="illustration" viewBox="0 0 '+w+' '+h+'">'+s+'</svg>'}
function txt(x,y,t,anchor='middle',color='currentColor'){return `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}">${t}</text>`}
function stroke(d,color='currentColor',width=1,dash=''){return `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" fill="none" stroke-linejoin="round"/>`}
function dot(x,y,r,col){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`}
function dial(name,lo,hi,x,step=1){return `<label>${name}<input type="range" min="${lo}" max="${hi}" step="${step}" value="${x}" aria-label="${name}"><output></output></label>`}
const copper='var(--accent)',sea='var(--teal)',grey='var(--muted)',rule='var(--rule)'
function jumpFig(box){if(box.getBoundingClientRect().bottom>innerHeight||box.getBoundingClientRect().top<75)box.scrollIntoView({block:'center'})}
function attachAt(element,phrase,fn){bindPhrase(element,phrase,fn,'查看对应图解')}
function leftChart(box){return box.querySelector('.chart')}
function pick(box,n,v){let a=box.querySelectorAll('input')[n];a.value=v;a.dispatchEvent(new Event('input'));jumpFig(box)}
function write(box,vals){box.querySelectorAll('output').forEach((o,i)=>o.value=vals[i])}
// 同一磁场的轴上值和平方积分
{
const box=document.createElement('section')
box.id='busch';box.className='figure'
box.innerHTML=`<div class="compare"><button>轴向磁场</button><button>磁场平方</button><button>累计积分</button></div><div class="chart"></div><div class="dials">${dial('励磁电流',-2.5,2.5,1.8,.05)}${dial('加速电压',8,30,15)}</div><div class="answer"></div><small>教学透镜的轴上场。薄透镜、近轴、非相对论近似，焦距从等效主面起算。三维实验的最近轴坐标从极靴中面起算。</small>`
const title=$$('h4').find(h=>h.textContent.includes('常数'))
let relation=title.nextElementSibling;while(relation&&!relation.innerText.includes('这个关系直接解释'))relation=relation.nextElementSibling
;(relation||title.nextElementSibling).before(box)
let m=1
function draw(){
 const [a,b]=[...box.querySelectorAll('input')].map(n=>+n.value)
 write(box,[a.toFixed(2)+' A',b+' kV'])
 let vals=[],sum=0
 for(let j=0;j<=400;j++){let v=LensPhysics.sample(0,-20+j/10,a)[0];sum+=v*v*.1;vals.push([v*1e3,v*v,sum][m])}
 const w=660,base=m===0?130:222,scale=[.37,3070,1160][m]
 const path=vals.map((y,i)=>(i?'L':'M')+(50+i*1.4).toFixed(2)+' '+(base-y*scale).toFixed(3)).join('')
 const f=a?8*9.1093837e-31*b*1e3/1.602176634e-19/(sum*1e-3)*1e3:Infinity
 leftChart(box).innerHTML=plot(w,266,stroke('M50 '+base+'H610 M330 28V230',rule)+
 '<path fill="'+sea+'" opacity=".085" d="'+path+'L610 '+base+'H50Z"/>'+stroke(path,sea,2.3)+txt(50,20,['Bz  (mT)','Bz²  (T²)','∫ Bz² dz  (T² mm)'][m],'start')+txt(610,20,m===0?(a*DATA.field[0][0][0]*1000).toFixed(1)+' mT':m===1?((a*DATA.field[0][0][0])**2).toFixed(5)+' T²':sum.toFixed(5)+' T² mm','end',sea)+[-20,-10,0,10,20].map(v=>txt(330+14*v,252,v+'')).join('')+txt(655,252,'mm','end'))
 box.querySelector('.answer').textContent=a?'薄透镜焦距  '+f.toFixed(2)+' mm':'零励磁，平行束不发生磁聚焦'
 box.querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',i===m))
}
box.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{m=i;draw()});box.oninput=draw;draw()
}
// 两级聚光镜的中间实像
{
const b=document.createElement('section')
b.id='condense';b.className='figure'
b.innerHTML='<div class="chart"></div><div class="dials">'+dial('第一像距',8,50,10)+dial('第二像距',8,38,10)+'</div><div class="answer"></div><small>近轴薄透镜示例。初始源直径 20 μm，物距 100 mm，C1 与 C2 间距 110 mm。光路分别在两个中间像处交叉，横向放大。</small>'
let heading=$$('h4').find(h=>h.textContent.includes('两级聚光镜'))
let node=heading.nextElementSibling;while(!node.matches('ul'))node=node.nextElementSibling
node.after(b)
function draw(){
 const [v,w]=[...b.querySelectorAll('input')].map(n=>+n.value),u=110-v
 const x=z=>36+2.68*z,first=x(100),a=x(100+v),second=x(210),end=x(210+w)
 const top=84*Math.min(1,v/u),bottom=-top*u/v
 let shapes=stroke('M19 156H716',grey,1,'5 4')
 for(const [cx,t] of [[first,'C1'],[second,'C2']]){
  shapes+=txt(cx,30,t)+[-1,1].map(s=>`<rect x="${cx-13}" y="${s===1?246:43}" width="26" height="23" rx="3" fill="var(--iron)" stroke="var(--stroke)"/>`).join('')+stroke('M'+cx+' 66V246',sea,1.5)
 }
 for(let j=-4;j<=4;j++)shapes+=stroke(`M36 156L${first} ${156+j/4*top} L${second} ${156+j/4*bottom}L${end} 156`,j===4?sea:copper,j===4?2.2:.95)
 for(const [cx,t] of [[36,'d₁'],[a,'d₂'],[end,'d₃']])shapes+=dot(cx,156,4,sea)+stroke('M'+cx+' 162V276',grey,1,'3 5')+txt(cx,298,t,'middle',sea)
 leftChart(b).innerHTML=plot(740,319,shapes)
 write(b,[v+' mm',w+' mm'])
 b.querySelector('.answer').textContent='C1 缩小 '+(100/v).toFixed(1)+' 倍，C2 缩小 '+(u/w).toFixed(1)+' 倍，合计 '+(100*u/v/w).toFixed(1)+' 倍'
}
b.oninput=draw;draw()
}
{
 const box=insertBeforeImage('fig03_12_wd','distance','<div class="chart"></div><div class="dials">'+dial('工作距离',2,22,4,.5)+dial('光阑直径',10,80,30,5)+'</div><div class="answer"></div><small>简化几何，光阑紧邻物镜主面，允许模糊直径 50 nm。每次改变工作距离后保持对焦。图中横向及焦区分别放大，浅色带标出容许范围。</small>')
 function draw(){
  let [wd,d]=[...box.querySelectorAll('input')].map(x=>+x.value)
  let a=d/(2*wd),dep=50/a,y=52+wd*9,r=d*1.25,r2=Math.min(105,52*a),dy=r2/a*2
  let left=txt(155,22,'物镜光阑')+stroke('M155 46V282',rule,1,'4 4')+
    stroke(`M32 52H${155-r} M${155+r} 52H278`,grey,10)+stroke(`M${155-r} 52L155 ${y}L${155+r} 52`,copper,2)+stroke('M50 '+y+'H260',sea,4)+txt(155,y+25,'样品面')
  const wing=Math.min(100,dep)
  let right=txt(475,22,'焦点附近')+`<rect x="345" width="260" y="${154-wing}" height="${wing*2}" fill="${sea}" opacity=".10"/>`+
    stroke(`M${475-r2} ${154-dy}L${475+r2} ${154+dy} M${475+r2} ${154-dy}L${475-r2} ${154+dy}`,copper,2)+stroke('M345 154H605',sea,1,'4 3')+txt(475,293,'景深约 '+dep.toFixed(1)+' μm','middle',sea)
  leftChart(box).innerHTML=plot(640,312,left+right)
  write(box,[wd+' mm',d+' μm'])
  box.querySelector('.answer').textContent='会聚半角约 '+a.toFixed(2)+' mrad'
 }
 box.oninput=draw;draw()
 for(const [t,n] of [['拉近工作距离',4],['拉远工作距离',15]])attachAt(firstText(t),t,()=>pick(box,0,n))
}
// 光栅扫描，采样顺序、画面及两路偏转驱动共用一个像素序号
{
 const b=insertBeforeImage('fig03_13','raster','<div class="chart"></div><div class="dials"><button>播放</button>'+dial('像素列、行',0,383,154)+'<button>回到起点</button></div><small>24 × 16 像素教学样品。当前束斑、偏转驱动与灰度写入逐点同步，省略回扫耗时。</small>')
 $('#s17').before(b);const range=b.querySelector('input'),[play,reset]=b.querySelectorAll('button')
 let pieces='',running=false,last=0
 for(let j=0;j<16;j++)for(let i=0;i<24;i++){
   let r=Math.hypot(i-8,j-8),r2=Math.hypot(i-16.5,j-5),c=42+Math.round((r<5?135+10*(7-j):r2<3.3?124+16*(5-j):0)+12*Math.sin(i*32+j*13))
   pieces+=`<rect x="${i*11}" y="${j*11}" width="11" height="11" fill="rgb(${c},${c},${c})"/>`
 }
 let trace='';for(let j=0;j<16;j++)trace+=(j?'L':'M')+(46+j*17)+' 311l16 -55'
 leftChart(b).innerHTML=plot(740,340,txt(176,25,'扫描位置')+txt(560,25,'图像写入')+`<g transform="translate(44,49)">${pieces}<path id="cross" stroke="#ffc068" fill="none"/></g><g transform="translate(428,49)"><rect width="264" height="176" fill="var(--rule)"/><clipPath id="opening"><path id="filled"/></clipPath><g clip-path="url(#opening)">${pieces}</g><rect id="pixel" width="11" height="11" stroke="#ffa359" stroke-width="2.8" fill="none"/></g>`+stroke(trace,copper,1.5)+stroke(Array.from({length:16},(_,i)=>'M'+(425+i*17)+' '+(311-i*3.6)+'h17v-3.6').join(''),sea,1.6)+txt(175,338,'X 快扫')+txt(560,338,'Y 慢扫')+'<circle id="xx" r="4.5" fill="'+copper+'"/><circle id="yy" r="4.5" fill="'+sea+'"/>')
 function paint(){
  const n=+range.value,j=n/24|0,i=n%24,x=i*11,y=j*11
  $('#filled').setAttribute('d',`M0 0H264V${y}H${x+11}v11H0Z`)
  $('#pixel').setAttribute('transform',`translate(${x} ${y})`)
  $('#cross').setAttribute('d',`M0 ${y+5.5}H264M${x+5.5} 0V176 M${x} ${y}h11v11h-11Z`)
  $('#xx').setAttribute('transform',`translate(${46+j*17+16*i/23} ${311-i/23*55})`)
  $('#yy').setAttribute('transform',`translate(${425+j*17+17*i/24} ${311-j*3.6})`)
  b.querySelector('output').value=(i+1)+' , '+(j+1)
 }
 function stop(){running=false;play.textContent='播放'}
 function step(t){if(!running)return;if(t-last>46){last=t;range.value=+range.value+1;paint();if(+range.value===383)stop()}if(running)requestAnimationFrame(step)}
 play.onclick=()=>{if(running)return stop();if(+range.value===383)range.value=0;running=true;play.textContent='暂停';requestAnimationFrame(step)}
 range.oninput=()=>{stop();paint()};reset.onclick=()=>{stop();range.value=0;paint()}
 new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()}).observe(b)
 paint()
}


// 单轴 Wobble。固定标称像面，物镜焦距按励磁的平方反比变化。
// 主射线在样品上的偏移 Δx=h(1-f0/f)，图像平移方向相反。
{
 const w=insertBeforeImage('fig03_09b','wobble','<div class="wgrid"><div class="pathview"></div><div class="micro"><canvas width="480" height="392" aria-label="模拟颗粒图像"></canvas><i></i><span>模拟样品</span></div></div><div class="dials"><button>播放摆动</button>'+dial('束轴偏心',-30,30,20)+dial('电流变化',-5,5,4,.1)+'<button>对中</button></div><div class="answer"></div><small>单轴薄透镜示意，偏移量横向放大。图像由教学颗粒和随离焦变化的高斯模糊合成，白色十字固定在屏幕中心。</small>')
 const [offset,drive]=w.querySelectorAll('input'),[play,align]=w.querySelectorAll('button')
 const c=w.querySelector('canvas'),ctx=c.getContext('2d')
 const src=document.createElement('canvas');src.width=660;src.height=520
 const g=src.getContext('2d'),imageData=g.createImageData(660,520)
 let seed=32;const rng=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const spots=[[330,260,55]]
 for(let i=0;i<760;i++){
  let x=rng()*660,y=rng()*520,r=4+Math.pow(rng(),2)*53
  if(spots.every(([a,b,R])=>Math.hypot(x-a,y-b)>r+R+1))spots.push([x,y,r])
 }
 for(let i=0;i<660*520;i++){
   let v=22+rng()*17
   imageData.data.set([v,v,v,255],i*4)
 }
 g.putImageData(imageData,0,0)
 for(const [x,y,r] of spots){
   const layer=g.createImageData(2*Math.ceil(r)+2,2*Math.ceil(r)+2)
   const sx=Math.floor(x-r),sy=Math.floor(y-r)
   const tex=g.getImageData(sx,sy,layer.width,layer.height)
   for(let j=0;j<tex.height;j++)for(let i=0;i<tex.width;i++){
     let u=(sx+i-x)/r,v=(sy+j-y)/r,r2=u*u+v*v
     if(r2>1)continue
     const shade=132-52*u-53*v+76*Math.pow(r2,7)+rng()*24+10*Math.sin(40*r2)
     tex.data.set([shade,shade,shade,255],4*(i+j*tex.width))
   }
   g.putImageData(tex,sx,sy)
 }
 let playing=false,last=0,phase=0
 function redraw(){
   const h=+offset.value,delta=+drive.value,k=(1+delta/100)**2,dx=h*(1-k),x=164+2*h,focus=90+146/k
   write(w,[h+' μm',delta.toFixed(1)+'%'])
   const y=x=>164+x*2
   let fig=stroke('M164 8V300',grey,1,'4 4')+txt(32,75,'物镜','start')+stroke('M28 90H300',grey,6)
   for(let i=-2;i<=2;i++){
     const px=y(h+i*8),end=164+(px-164)*(1-200*k/146)
     fig+=stroke(`M${px} 11V90L${end} 290`,i?grey:copper,i?1:2.2)
   }
   w.querySelector('.pathview').innerHTML=plot(330,316,fig+stroke('M30 236H300',sea,2)+txt(28,260,'样品面','start',sea)+dot(164,focus,3.8,copper)+txt(285,48,'光轴','end')+stroke('M239 44H167',grey))
   ctx.filter='blur('+Math.abs(1-k)*43+'px)';ctx.drawImage(src,-90-dx*18,-64)
   w.querySelector('.answer').textContent='主射线落点偏移 '+(Math.abs(dx)<.005?'0.00':dx.toFixed(2))+' μm'
   align.textContent=h?'对中':'恢复偏心'
 }
 function stop(){playing=false;play.textContent='播放摆动'}
 function advance(t){
   if(!playing)return
   if(t-last>=32){phase+=Math.min(t-last,60)*.002;drive.value=5*Math.sin(phase);last=t;redraw()}
   requestAnimationFrame(advance)
 }
 play.onclick=()=>{if(playing)return stop();phase=Math.asin(+drive.value/5);playing=true;play.textContent='暂停摆动';requestAnimationFrame(advance)}
 align.onclick=()=>{offset.value=+offset.value?0:20;redraw()}
 drive.oninput=stop;w.oninput=redraw;redraw()
 new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()}).observe(w)
 attachAt(firstText('Wobble','strong'),'Wobble',()=>jumpFig(w))
}
// 双偏转扫描的概念验证，支点上游两级线性小角度偏转。
{
 const b=insertBeforeImage('fig03_14_','pivot','<div class="compare"><button>单偏转</button><button>双偏转</button></div><div class="chart"></div><div class="dials">'+dial('目标偏移',-100,100,73)+'</div><div class="answer"></div><small>横向放大的主射线几何图。虚线为未被孔板遮挡时的延伸线，省略透镜作用。可拖动目标比较过孔位置。</small>')
 let dual=true
 function draw(){
  const x=+b.querySelector('input').value,dx=x*145/251,blocked=!dual&&Math.abs(dx)>16
  write(b,[x+'%'])
  let lines=stroke('M300 3V300',grey,1,'4 4')
  const coil=(y,t)=>stroke(`M145 ${y}H191 M409 ${y}H455`,grey,13)+txt(130,y+5,t,'end')
  const path=dual?`M300 5V38L${300-x*72/106} 111L300 183L${300+x} 289`:`M300 5V38L${300+dx} 183`
  lines+=coil(38,'上偏转器')+(dual?coil(111,'下偏转器'):'')+stroke('M145 183H284M316 183H455',grey,6)+txt(130,188,'光阑','end')+stroke(path,copper,2.6)
  if(!dual)lines+=stroke(`M${300+dx} 183L${300+x} 289`,copper,2.6,blocked?'4 6':'')
  lines+=dot(300+(dual?0:dx),183,4,copper)+stroke('M160 289H440',sea,2)+dot(300+x,289,4,blocked?grey:sea)+txt(130,294,'样品面','end')
  leftChart(b).innerHTML=plot(600,313,lines)
  b.querySelector('.answer').textContent=blocked?'射线被孔板截断':dual||!x?'穿过光阑中心':'穿过小孔，偏离光轴'
  b.querySelectorAll('button').forEach((n,i)=>n.setAttribute('aria-pressed',!!i===dual))
 }
 b.oninput=draw;b.querySelectorAll('button').forEach((n,i)=>n.onclick=()=>{dual=!!i;draw()});draw()
}

