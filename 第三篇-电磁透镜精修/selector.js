function aperture(root){
const target=root.querySelector('img[src*="fig03_09d"]')
if(!target)return
const box=document.createElement('section');box.id='sap'
const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>'
const block=(y,n)=>'<g transform="translate(0 '+y+')"><path fill="var(--iron)" stroke="var(--stroke)" d="M94 -10h42v20H94zM280 -10h42v20H280z"/>'+label(46,5,'D'+n)+'<path stroke="var(--muted)" stroke-dasharray="3 5" d="M136 0H280"/></g>'
box.innerHTML=`<div class="compare"><button data-n="3">三级偏转</button><button data-n="4">四级偏转</button></div><div class="views"><svg viewBox="0 0 400 416" role="img" aria-label="偏转器与光阑的纵剖面"><defs><pattern id="foil" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="var(--muted)" stroke-width=".7"/></pattern></defs>
<path stroke="var(--dim)" stroke-dasharray="4 4" d="M160 16V406"/>${label(171,20,'光轴')}${block(38,1)}
<g class="three">${block(250,2)}${block(364,3)}</g><g class="four">${block(114,2)}${block(250,3)}${block(364,4)}</g>
<path class="metal" stroke="var(--stroke)" fill="url(#foil)"/>${label(339,178,'光阑')}
<g stroke="var(--accent)" stroke-width="2.5" fill="none" stroke-linejoin="round"><path class="three" d="M160 3V38L253.5294 250 160 364V408"/><path class="four" d="M160 3V38L220 114V250L160 364V408"/></g>
<circle cx="220" cy="174" r="38" stroke="var(--teal)" stroke-dasharray="4 3" fill="none"/></svg>
<div class="zoomside">孔内束路<svg viewBox="0 0 400 258" aria-label="放大的光阑孔剖面"><path class="magnified" stroke="var(--stroke)" fill="url(#foil)"/><path d="M200 0V258" stroke="var(--dim)" stroke-dasharray="3 5"/><g stroke="var(--accent)" fill="none" stroke-width="3"><path class="three" d="M143.088 0L256.912 258"/><path class="four" d="M200 0V258"/></g></svg><output aria-live="polite"></output></div></div>
<label class="dial">光阑厚度　薄<input type="range" aria-label="光阑相对厚度" min="5" max="28" value="20">厚</label>
<small>近轴几何示意，横向放大。固定孔径和孔位，只看中心射线。</small>`
target.closest('p').before(box)
let chosen=p.get('deflect')==='4'?4:3
for(const n of [3,4]){
 const t=n===3?'三级偏转':'四级偏转'
 const st=[...root.querySelectorAll('strong')].find(el=>el.innerHTML.startsWith(t+'（'))
 if(st)st.innerHTML=st.innerHTML.replace(t,'<button class="inlineSwitch" data-n="'+n+'">'+t+'</button>')
}
function draw(n){
 box.dataset.display=n;box.dataset.choice=chosen;
 box.querySelector('output').value=n===3?'斜穿孔板，出孔后归轴':'垂直穿孔，出孔后归轴'
 root.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===chosen))
}
function thickness(){
 const h=+box.querySelector('input').value
 box.querySelector('.metal').setAttribute('d',`M94 ${174-h}H207v${2*h}H94Z M233 ${174-h}H322v${2*h}H233Z`)
 box.querySelector('.magnified').setAttribute('d',`M32 ${129-4*h}H148v${8*h}H32Z M252 ${129-4*h}H368v${8*h}H252Z`)
}
box.querySelector('input').oninput=thickness;thickness();draw(chosen)
root.querySelectorAll('[data-n]').forEach(b=>{
 b.onpointerenter=e=>{if(e.pointerType==='mouse')draw(+b.dataset.n)}
 b.onpointerleave=()=>draw(chosen)
 b.onclick=()=>{chosen=+b.dataset.n;p.set('deflect',chosen);sync();draw(chosen);if(!box.contains(b))box.scrollIntoView({block:'center'})}
})
}
