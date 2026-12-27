import {marked} from './build/marked/lib/marked.esm.js'
import katex from './build/katex/dist/katex.mjs'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const dst=fileURLToPath(new URL('.',import.meta.url)),dir=dst+'../'
const text=fs.readFileSync(dir+'03-电磁透镜与扫描系统.md','utf8').trim(),math=[]
const input=text.replace(/\$\$([\s\S]*?)\$\$|\$([^$\n]+?)\$/g,(_,block,inline)=>{
 const val=katex.renderToString((block||inline).trim(),{displayMode:!!block,strict:false,throwOnError:true})
 return 'MATHID'+(math.push(val)-1)+'ENDEQ'
}).replace(/\*\*([^\n]+?)\*\*/g,'<strong>$1</strong>')
let j=0
let body=marked.parse(input).replace(/MATHID(\d+)ENDEQ/g,(_,n)=>math[n]).replace(/<h([123])>/g,(_,n)=>'<h'+n+' id="s'+j+++'">')
.replace(/<img src="\.\/assets\/([^"]+)"/g,(_,file)=>{
 const buf=fs.readFileSync(dir+'assets/'+file)
 return '<img tabindex="0" role="button" loading="lazy" width="'+buf.readUInt32BE(16)+'" height="'+buf.readUInt32BE(20)+'" src="../assets/'+file+'"'
})

const station=(id,kind,seed,still,label)=>'<section class="station" id="'+id+'" data-kind="'+kind+'" data-seed="'+seed+'" aria-label="'+label+'"><noscript><img alt="'+label+'静态示意" src="'+still+'"></noscript></section>'

body=body.replace('——电磁透镜与扫描系统','<span class="subtitle">——电磁透镜与扫描系统</span>')
 .replace('</h1>','</h1>'+station('lens0','lens',0,'still0.png','电磁透镜三维结构交互图'))

// 前半篇 3 个电磁透镜交互站
for(const [n,key] of [[1,'fig03_02_'],[2,'fig03_04a_'],[3,'fig03_04b_']]){
 const ix=body.lastIndexOf('<p>',body.indexOf(key))
 body=body.slice(0,ix)+station('lens'+n,'lens',n,'still'+n+'.png','电磁透镜交互图')+body.slice(ix)
}

// 后半篇 3 个高精度镜筒三维交互站（不改动作者原文一字）：
// 1. 两级聚光镜：插在“为什么实际 SEM 普遍要用两级聚光镜（C1 和 C2）？”小节四点列表之后（即 2. 物镜光阑 标题前）
{
 const ix=body.indexOf('<h3 id="s10">')
 body=body.slice(0,ix)+station('condense','condense',4,'still4.png','两级聚光镜三维装配与缩倍交互图')+body.slice(ix)
}
// 2. 物镜光阑与双级电子对中：插在 fig03_08_ 之前
{
 const ix=body.lastIndexOf('<p>',body.indexOf('fig03_08_'))
 body=body.slice(0,ix)+station('aperture3d','aperture',5,'still5.png','物镜光阑与双级对中线圈三维交互图')+body.slice(ix)
}
// 3. 三级与四级偏转选孔：插在 fig03_09d_ 之前
{
 const ix=body.lastIndexOf('<p>',body.indexOf('fig03_09d_'))
 body=body.slice(0,ix)+station('sap','selector',6,'still6.png','三级与四级偏转选孔三维交互图')+body.slice(ix)
}

const topics=['透镜结构','磁场聚焦','镜筒与光阑','工作距离与衍射','扫描与倍率']
const anchors=[1,5,8,12,15]
const page=fs.readFileSync(dst+'page.template','utf8')
 .replace('ARTICLE_BODY',()=>body)
 .replace('SIDE_LINKS',()=>topics.map((title,i)=>'<a href="#s'+anchors[i]+'">'+title+'</a>').join(''))
fs.writeFileSync(dst+'index.html',page)
console.log(j,math.length,body.match(/<img /g).length)
