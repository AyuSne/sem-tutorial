const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const glyph={search:'M16 16l5 5M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 1 1 0 15',next:'M4 12h16m-7-7 7 7-7 7',prev:'M20 12H4m7-7-7 7 7 7',expand:'M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5',close:'M5 5l14 14M5 19 19 5',menu:'M3 6H21M3 12H21M3 18H21',down:'M6 9l6 6 6-6',reset:'M4 11a8 8 0 1 1 2 7 M4 4v7h7',sun:'M12 6a6 6 0 1 0 .01 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.5 1.5M20 20l-1.5-1.5M4 20l1.5-1.5M20 4l-1.5 1.5'}
const icon=k=>'<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyph[k]+'"/></svg>';
const p=new URLSearchParams(location.search),sync=()=>{try{history.replaceState(null,'','?'+p+location.hash)}catch{}}
const panel=$('#panel'),big=$('#big'),article=$('article'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
const uiIcon=(d)=>'<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
$('#find').innerHTML=icon('search');$('#night').innerHTML=icon('sun')
$('#night').onclick=()=>{document.body.classList.toggle('night');document.dispatchEvent(new CustomEvent('themechange'))}
$('.close').innerHTML=icon('close')

const jumps=[
 ['lens0','三维透镜结构'],
 ['lens1','轴上磁场探针'],
 ['lens2','单电子受力'],
 ['lens3','聚焦与球差截面'],
 ['busch','布施焦距公式'],
 ['condense','三维两级聚光镜'],
 ['aperture3d','三维物镜光阑与对中'],
 ['wobble','Wobble 对中'],
 ['sap','三维三级与四级选孔'],
 ['s11','物镜'],
 ['distance','工作距离 WD'],
 ['raster','光栅扫描'],
 ['pivot','双偏转扫描']
]

function showSheet(type){
 panel.className=type;const box=$('.sheet');box.replaceChildren();panel.showModal()
 if(type==='zoom')return box
 const title=document.createElement('h2');title.textContent=type==='toc'?'第三篇':'查找本篇';box.append(title)
 const list=document.createElement('div')
 if(type==='find'){
  const q=document.createElement('input');q.type='search';q.placeholder='搜索原文、公式或术语';q.setAttribute('aria-label',q.placeholder);box.append(q)
  q.oninput=()=>{
   const key=q.value.trim().toLowerCase();list.replaceChildren()
   if(!key){jumps.forEach(([id,t])=>add(id,t));return}
   $$('article :is(h1,h2,h3,h4,p,li)').filter(x=>!x.closest('section')&&!x.querySelector('ol,ul')).forEach((x,i)=>{
    const t=x.innerText||x.textContent,idx=t.toLowerCase().indexOf(key)
    if(idx<0)return
    if(!x.id)x.id='line-'+i
    add(x.id,(idx>18?'…':'')+t.slice(Math.max(0,idx-18),idx+45))
   })
   if(!list.childElementCount)list.textContent='未找到匹配内容'
  };q.oninput();q.focus()
 }else{
  const keys=['开篇','透镜结构','闭合磁场','磁轭与极靴','磁通与磁阻','磁场聚焦','近轴聚焦','旋转与磁滞','镜筒与光阑','聚光镜','物镜光阑','物镜','工作距离与衍射','工作距离','衍射极限','扫描与倍率','扫描线圈','双偏转','放大倍率']
  const extras={
   1:[['lens0','三维剖切与拆解']],
   4:[['lens1','轴上磁场探针']],
   5:[['lens2','单电子受力'],['lens3','聚焦与球差']],
   6:[['busch','布施公式验算']],
   9:[['condense','三维两级聚光镜']],
   10:[['aperture3d','三维物镜光阑与对中'],['wobble','Wobble 对中'],['sap','三维三级与四级选孔']],
   13:[['distance','工作距离与景深']],
   16:[['raster','光栅扫描']],
   17:[['pivot','单偏转与双偏转']]
  }
  keys.forEach((t,i)=>{
   add('s'+i,t,$('#s'+i).matches('h3'))
   for(const [id,name] of (extras[i]||[]))add(id,name,true)
  })
 }
 function add(id,t,indent=false){
  const a=document.createElement('a');a.textContent=t;a.href='#'+id;a.className=indent?'indent':''
  a.onclick=()=>{panel.close();const el=$('#'+id);el?.closest('details')?.setAttribute('open','');el?.scrollIntoView({behavior:reduced.matches?'instant':'smooth'})}
  list.append(a)
 }
 box.append(list);panel.scrollTop=0
}
$('#toc').onclick=()=>showSheet('toc');$('#find').onclick=()=>showSheet('find')
document.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!big.open){e.preventDefault();panel.open?panel.close():showSheet('find')}}
panel.onclick=e=>{if(e.target===panel||e.target.closest('.close'))panel.close()}
for(const img of $$('article img')){
 img.onclick=()=>{const node=img.cloneNode(true);node.loading='eager';node.onclick=()=>node.classList.toggle('native');showSheet('zoom').append(node)}
 img.onkeydown=e=>{if(e.key==='Enter')img.click()}
}
const sublinks={
 's1':[['s2','线圈'],['s3','磁轭与极靴'],['s4','磁通与磁阻']],
 's5':[['lens2','单电子'],['lens3','聚焦对照'],['s6','近轴证明']],
 's8':[['condense','两级聚光镜'],['aperture3d','物镜光阑'],['wobble','Wobble 对中'],['sap','偏转选孔'],['s11','物镜']],
 's12':[['distance','工作距离'],['s14','衍射极限']],
 's15':[['raster','光栅扫描'],['pivot','双偏转'],['s18','放大倍率']]
}
for(const [id,links] of Object.entries(sublinks)){
 $('aside a[href="#'+id+'"]').insertAdjacentHTML('afterend','<div><section>'+links.map(([h,t])=>'<a href="#'+h+'">'+t+'</a>').join('')+'</section></div>')
}
const tocLinks=$$('aside a')
let prev=''
function follow(){
 const on=tocLinks.filter(a=>($(a.hash)?.getBoundingClientRect().top??Infinity)<Math.min(280,innerHeight*.36)).at(-1)||tocLinks[0]
 if(!on||on.hash===prev)return
 prev=on.hash
 tocLinks.forEach(a=>{a.classList.toggle('active',a===on||(a.nextElementSibling?.contains(on)&&a.nextElementSibling.matches('div')))})
}
addEventListener('scroll',follow,{passive:true});follow()
