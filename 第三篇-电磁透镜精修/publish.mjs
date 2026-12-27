import {marked} from './build/marked/lib/marked.esm.js'
import katex from './build/katex/dist/katex.mjs'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const dst=fileURLToPath(new URL('.',import.meta.url)),dir=dst+'../'
let text=fs.readFileSync(dir+'03-电磁透镜与扫描系统.md','utf8').trim(),math=[]
let input=text.replace(/\$\$([\s\S]*?)\$\$|\$([^$\n]+?)\$/g,(_,block,inline)=>{
 const val=katex.renderToString((block||inline).trim(),{displayMode:!!block,strict:false,throwOnError:true})
 return 'MATHID'+(math.push(val)-1)+'ENDEQ'
}).replace(/\*\*([^\n]+?)\*\*/g,'<strong>$1</strong>')
let j=0
let body=marked.parse(input).replace(/MATHID(\d+)ENDEQ/g,(_,n)=>math[n]).replace(/<h([123])>/g,(_,n)=>'<h'+n+' id="s'+j+++'">')
.replace(/<img src="\.\/assets\/([^"]+)"/g,(_,file)=>{
 let buf=fs.readFileSync(dir+'assets/'+file)
 return '<img tabindex="0" role="button" loading="lazy" width="'+buf.readUInt32BE(16)+'" height="'+buf.readUInt32BE(20)+'" src="../assets/'+file+'"'
})
const slot=i=>'<section class="station" id="lens'+i+'" data-seed="'+i+'" aria-label="电磁透镜交互图"><noscript><img alt="电磁透镜静态示意" src="still'+i+'.png"></noscript></section>'
body=body.replace('——电磁透镜与扫描系统','<span class="subtitle">——电磁透镜与扫描系统</span>').replace('</h1>','</h1>'+slot(0))
for(const [n,key] of [[1,'fig03_02_'],[2,'fig03_04a_'],[3,'fig03_04b_']]){
 const ix=body.lastIndexOf('<p>',body.indexOf(key));body=body.slice(0,ix)+slot(n)+body.slice(ix)
}
const topics=['透镜结构','磁场聚焦','镜筒与光阑','工作距离与衍射','扫描与倍率']
const anchors=[1,5,8,12,15]
let page=fs.readFileSync(dst+'page.template','utf8').replace('ARTICLE_BODY',()=>body).replace('SIDE_LINKS',()=>topics.map((title,i)=>'<a href="#s'+anchors[i]+'">'+title+'</a>').join(''))
fs.writeFileSync(dst+'index.html',page)
console.log(j,math.length,body.match(/<img /g).length)
