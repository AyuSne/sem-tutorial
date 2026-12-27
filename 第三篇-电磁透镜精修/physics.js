const LensPhysics=(()=>{
 const {h,field,contours}=DATA
 const e=1.602176634e-19,m=9.1093837e-31,c=299792458
 function sample(r,z,i){
   let u=Math.min(Math.abs(r)/h,field[0].length-1.00001),v=Math.min(Math.abs(z)/h,field.length-1.00001)
   let a=u|0,b=v|0; u-=a;v-=b
   const mix=k=>i*((field[b][a][k]*(1-u)+field[b][a+1][k]*u)*(1-v)+(field[b+1][a][k]*(1-u)+field[b+1][a+1][k]*u)*v)
   return [mix(0),mix(1)*Math.sign(z)]
 }
 function ray(r0,I,V,step=.04){
   const gamma=1+e*V*1000/(m*c*c),speed=c*Math.sqrt(1-1/(gamma*gamma)),q=-e/(gamma*m*speed*1000)
   const out=[]
   function rhs(z,[x,y,a,b,d]){
     const r=Math.hypot(x,y),[bz,br]=sample(r,z,I),bx=br*x/(r||1),by=br*y/(r||1)
     return [a/d,b/d,q*(b*bz-d*by)/d,q*(d*bx-a*bz)/d,q*(a*by-b*bx)/d,1e9/speed/d]
   }
   let s=[r0,0,0,0,1,0],focus=null,maxDrift=0,theta=0,prevPhi=0
   for(let j=0;j<=Math.round(37/step);j++){
     let z=-17+j*step
     const [x,y,a,b,d,t]=s,r=Math.hypot(x,y)
     if(r>1.69999||d<=0)break
     const [bz,br]=sample(r,z,I),ux=x/(r||1),uy=y/(r||1),vr=a*ux+b*uy,vt=b*ux-a*uy
     const fr=-vt*bz,ft=vr*bz-d*br,fz=vt*br
     if(r>1e-5){
       const phi=Math.atan2(y,x)
       if(j>0){
         let dPhi=phi-prevPhi
         if(dPhi>Math.PI)dPhi-=2*Math.PI
         if(dPhi<-Math.PI)dPhi+=2*Math.PI
         theta+=dPhi
       }
       prevPhi=phi
     }
     maxDrift=Math.max(maxDrift,Math.abs(Math.hypot(a,b,d)-1))
     const o={x,y,z,r,a,b,d,t,bz,br,vt,vr,fr,ft,fz,ux,uy,theta}
     if(!focus&&z>0&&out.length>2){
       const p=out.at(-1),p0=out.at(-2)
       if(r>=p.r&&p.r<p0.r&&p.r<r0*.1){
         const delta=(p0.r**2-r**2)/(2*(p0.r**2+r**2-2*p.r**2))
         focus=p.z+delta*step
       }
     }
     out.push(o)
     const plus=(k,hh)=>s.map((v,i)=>v+k[i]*hh)
     const A=rhs(z,s),B=rhs(z+step/2,plus(A,step/2)),C=rhs(z+step/2,plus(B,step/2)),D=rhs(z+step,plus(C,step))
     s=s.map((v,i)=>v+step*(A[i]+2*B[i]+2*C[i]+D[i])/6)
   }
   return {out,focus,maxDrift,speed}
 }
 function locate(a,t){
   if(!a||!a.length)return 0
   if(t<=a[0].t)return 0
   if(t>=a.at(-1).t)return a.length-1
   let lo=0,hi=a.length-1
   while(lo<hi){let m=(lo+hi)>>1;if(a[m].t<t)lo=m+1;else hi=m}
   return lo
 }
 return {ray,sample,contours,locate}
})();
