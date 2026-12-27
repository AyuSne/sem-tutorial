// 轴对称磁静场，未知量 ψ=rAφ，长度 mm，场强 T，单位电流 1 A。
// 上下镜像，四边形网格上的线性三角形，材料分界处累加相邻单元贡献。
const fs=require('fs')
const h=+(process.argv[2]||.05), L=+(process.argv[3]||36),N=Math.round(L/h),n=N+1
const grid=()=>new Float64Array(n*n)
const p=grid(),d=grid(),R=grid(),Z=grid(),S=grid()
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 const a=j*n+i,r=(i+.5)*h,z=(j+.5)*h
 const iron=r<14&&z<7&&(r>=11.6||z>=5.2&&r>=5.6||r>2&&r<=5.6&&z>=1.2+0.65*Math.max(0,r-3)&&z<=3.1+1.25*(r-2.03))
 const J= r>6&&r<11&&z<4.8 ? 4e-4*Math.PI*288/(5*9.6):0
 const w=.5/(r*(iron?1200:1))
 for(let k of [a,a+n]){R[k]+=w;d[k]+=w;d[k+1]+=w}
 for(let k of [a,a+1]){Z[k]+=w;d[k]+=w;d[k+n]+=w}
 for(let k of [a,a+1,a+n,a+n+1])S[k]+=J*h*h/4
}
let err=1,iter=0
while(err>1e-10&&iter++<12000){
 err=0
 for(let j=0;j<N;j++)for(let a=n*j+1;a<n*j+N;a++){
 const dx=((p[a-1]*R[a-1]+p[a+1]*R[a]+p[a+n]*Z[a]+(j?p[a-n]*Z[a-n]:0)+S[a])/d[a]-p[a])*(h<.09?1.986:1.973)
 err=Math.max(err,Math.abs(dx));p[a]+=dx
 }
}
const field=[],contours=[]
for(let j=0;j<=Math.round(20/h);j++){
 const line=[]
 for(let i=0;i<=Math.round(1.7/h);i++){
 const k=j*n+i
 let bz=i?(p[k+1]-p[k-1])/(2*h*h*i):2*p[k+1]/(h*h)
 let br=i&&j?(p[k-n]-p[k+n])/(2*h*h*i):0
 line.push([+bz.toPrecision(9),+br.toPrecision(9)])
 }
 field.push(line)
}
const integral=field.reduce((s,v,i)=>s+v[0][0]**2*(i?2:1)*h,0)
console.log({h,L,iter,err,bz:field[0][0],integral})
if(err>1e-8)throw Error('未收敛')
// 逐格提取等磁通线。以像素网格共边缝合，镜像到另一半。
for(let f of [.014,.035,.065,.10,.15,.22,.30,.39,.49,.60,.71,.81,.90,.975]){
 let lev=p[Math.round(8/h)]*f
 const edges=new Map(), segs=[]
 function edge(a,b){
 if((p[a]>lev)===(p[b]>lev))return
 let i=Math.min(a,b),k=i*2+(Math.abs(a-b)>1?1:0)
 if(!edges.has(k)){
 let t=(lev-p[a])/(p[b]-p[a])
 edges.set(k,{x:(a%n+t*(b%n-a%n))*h,z:(Math.floor(a/n)+t*(Math.floor(b/n)-Math.floor(a/n)))*h,links:[]})}
 return edges.get(k)
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 const a=n*j+i,b=a+1,c=b+n,u=a+n
 if(Math.max(p[a],p[b],p[c],p[u])<lev||Math.min(p[a],p[b],p[c],p[u])>lev)continue
 let e=[edge(a,b),edge(b,c),edge(c,u),edge(u,a)].filter(Boolean)
 if(e.length===2){e[0].links.push(e[1]);e[1].links.push(e[0])}
 }
 let prev,cur=[...edges.values()].filter(o=>o.z===0).sort((a,b)=>a.x-b.x)[0]
 while(cur&&segs.length<3000){segs.push([+cur.x.toFixed(4),+cur.z.toFixed(4)]);[prev,cur]=[cur,cur.links.find(a=>a!==prev)]}
 if(segs.length>5)contours.push(segs)
}
fs.writeFileSync(process.argv[4]||__dirname+"/field.js",'const DATA='+JSON.stringify({h,field,contours,integral})+';')
