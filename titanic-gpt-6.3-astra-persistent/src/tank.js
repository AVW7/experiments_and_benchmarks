// Short-range spreading on a tank top. A cutaway compresses the transverse
// dimension. Use real clear breadth in the computation and map it into the
// visible part of the compartment only at draw time.
import {clamp,mix,smooth,width} from './plan.js'
import {hitAt,clearWidth} from './flood.js'
import {margins,landing,stride} from './runout.js'
const {abs,max,min,sqrt}=Math
export const lip=2.234
export const back=(x,y)=>-max(.0,min(width(x,y)-.246,5.2))
export const sectionCoordinate=(x,y,z)=>clamp((z-back(x,y))/(lip-back(x,y)))
export const sectionZ=(x,y,t)=>mix(back(x,y),lip,t)

// V stores volume. P and Q are the two horizontal components of volume
// transport multiplied by the cell area. Sloping-bottom reconstruction
// is identical to the long wave calculation, on both sides of a dry edge.
export function basin(i,nx=46,requested=20){
 const {lo,hi,floor}=margins[i],dx=(hi-lo)/nx
 const x=j=>lo+(j+.5)*dx
 const breadth=Float64Array.from({length:nx},(_,j)=>clearWidth(i,x(j),floor+.174))
 const nz=max(2,min(requested,Math.round(Math.min(...breadth)/.257)))
 const n=nx*nz,dz=breadth.map(b=>b/nz)
 const alloc=()=>new Float64Array(n)
 const A=alloc(),V=alloc(),P=alloc(),Q=alloc(),H=alloc(),U=alloc(),W=alloc()
 const wall=alloc()
 for(let j=0;j<nx;j++){
   for(let k=0;k<nz;k++){
     const m=j*nz+k
     A[m]=dx*dz[j]
     wall[m]=j===0?1:j===nx-1?-1:0
   }
 }
 let volume=0
 function inject(m,d,u,v){
    V[m]+=d;P[m]+=d*u;Q[m]+=d*v
 }
 function add(amount,s,eta,u,v){
    if(amount<=0){
      if(amount<0&&volume>1e-12){
        const a=max(0,1+amount/volume)
        for(let j=0;j<n;j++){V[j]*=a;P[j]*=a;Q[j]*=a}
        volume*=a
      }
      return
    }
    const fx=clamp((s-lo)/dx-.5,0,nx-1),fz=clamp(eta*nz-.5,0,nz-1)
    const j=min(Math.floor(fx),nx-2),k=min(Math.floor(fz),nz-2)
    const a=fx-j,b=fz-k,r=j*nz+k
    inject(r,amount*(1-a)*(1-b),u,v)
    inject(r+1,amount*(1-a)*b,u,v)
    inject(r+nz,amount*a*(1-b),u,v)
    inject(r+nz+1,amount*a*b,u,v)
    volume+=amount
 }
 // A jet has a finite footprint. Resolve the radial component into
 // opposing pairs. Their horizontal impulses cancel one another.
 function deposit(amount,s,eta,u,v,radius){
   if(radius<=0||amount<=0){add(amount,s,eta,u,v);return}
   const b=breadth[clamp(Math.floor((s-lo)/dx),0,nx-1)]
   const spread=min(radius/b,.19)
   const outward=1.36
   add(amount*.24,s,eta,u,v)
   for(let side of [-1,1]){
     add(amount*.19,s+side*radius,eta,u+outward*side,v)
     add(amount*.19,s,eta+side*spread,u,v+outward*side)
   }
 }
 function step(duration,q,d=0,station=0,eta=.5,u=0,v=0,radius=0){
   const g=9.81/Math.hypot(1,q),s=q*dx
   const a=min(0,s),b=max(0,s)
   let left=duration
   while(left>1e-9){
     let rate=16
     for(let j=0;j<n;j++){
       const h=H[j]=V[j]/A[j],p=h<1e-7?0:1/V[j]
       const uu=U[j]=P[j]*p,vv=W[j]=Q[j]*p
       const c=sqrt(g*max(0,h))
       rate=max(rate,(abs(uu)+c)/dx+(abs(vv)+c)*dx/A[j])
     }
     const dt=min(left,.681/rate)
     left-=dt
     for(let l=0;l<nx;l++){
       const start=l*nz,len=dz[l],last=start+nz-1
       const ax=.5*dt*min(len,l<nx-1?dz[l+1]:len),az=.5*dt*dx
       for(let j=start;j<=last;j++){
         const h=H[j],uu=U[j],vv=W[j]
         if(h>0&&(wall[j]||j===start||j===last)){
           const c=sqrt(g*h)
           if(wall[j])P[j]+=dt*len*h*uu*(wall[j]*uu-c-abs(uu))
           if(j===start||j===last)Q[j]+=dt*dx*h*vv*((j===start?vv:-vv)-c-abs(vv))
         }
         if(l<nx-1){
           const k=j+nz,r=max(0,h+a),w=max(0,H[k]-b)
           if(r+w>1e-11){
             const vel=U[k]
             const wave=max(abs(uu)+sqrt(g*r),abs(vel)+sqrt(g*w))
             const m=r*uu,t=w*vel
             const mass=ax*(m+t+wave*(r-w))
             const fx=ax*(m*uu+t*vel+wave*(m-t))
             const fz=ax*(m*vv+t*W[k]+wave*(r*vv-w*W[k]))
             const pressure=.5*g*ax*(r*r-w*w)
             V[j]-=mass;V[k]+=mass
             P[j]+=pressure-fx;P[k]+=pressure+fx
             Q[j]-=fz;Q[k]+=fz
           }
         }
         if(j<last&&h+H[j+1]>1e-11){
           const k=j+1,w=H[k],vel=W[k]
           const wave=max(abs(vv)+sqrt(g*h),abs(vel)+sqrt(g*w))
           const m=h*vv,t=w*vel
           const mass=az*(m+t+wave*(h-w))
           const fz=az*(m*vv+t*vel+wave*(m-t))
           const fx=az*(m*uu+t*U[k]+wave*(h*uu-w*U[k]))
           const pressure=.5*g*az*(h*h-w*w)
           V[j]-=mass;V[k]+=mass
           Q[j]+=pressure-fz;Q[k]+=pressure+fz
           P[j]-=fx;P[k]+=fx
         }
       }
     }
     deposit(d*dt/duration,station,eta,u,v,radius)
     for(let j=0;j<n;j++){
       if(V[j]<1e-9){P[j]=Q[j]=0;continue}
       const speed=sqrt(P[j]*P[j]+Q[j]*Q[j])/V[j]
       const drag=1/(1+dt*(.234+.323*speed))
       P[j]*=drag;Q[j]*=drag
     }
   }
 }
 return {n,nx,nz,x,dx,dz,A,V,P,Q,lo,hi,floor,step,add,get volume(){return volume}}
}

// The transients are local to a breach. Retain immutable samples, so
// that rewinding across first touch cannot inject the same water twice.
const stored=new WeakMap()
function evolution(sim,i){
 const b=basin(i)
 const start=Math.floor(hitAt(i,sim.plan)/stride)
 const frames=[new Float32Array(b.n*2)]
 function advance(k){
   const t=k*stride,s=sim.at(t)
   const {ready,arc,station,u,radius}=landing(sim,i,t,s)
   let x=station,eta=sectionCoordinate(station,b.floor,1.656)
   if(arc&&b.volume>.004){
      // Intersect the incoming sheet with the local free surface.
      // An advancing crest shortens the flight before the next update.
      let lo=0,hi=1
      const previous=frames[frames.length-1]
      for(let j=0;j<8;j++){
        const f=(lo+hi)*.5,[X,Y]=arc.at(f)
        const v=sectionCoordinate(X,b.floor,1.342+.389*f)
        const a=clamp((X-b.lo)/b.dx-.5,0,b.nx-1),c=clamp(v*b.nz-.5,0,b.nz-1)
        const n=min(b.nx-2,Math.floor(a)),m=min(b.nz-2,Math.floor(c))
        const l=2*(n*b.nz+m),r=l+b.nz*2
        const wave=mix(mix(previous[l],previous[l+2],c-m),mix(previous[r],previous[r+2],c-m),a-n)
        if(Y>b.floor+wave)lo=f
        else hi=f
      }
      x=arc.at(hi)[0]
      eta=sectionCoordinate(x,b.floor,1.342+.389*hi)
   }
   b.step(stride,s.q,ready-b.volume,x,eta,u,.24,radius*1.64)
   const f=new Float32Array(b.n*2)
   for(let j=0;j<b.n;j++){
      f[j*2]=b.V[j]/b.A[j]
      f[j*2+1]=b.V[j]>1e-8?sqrt(b.P[j]**2+b.Q[j]**2)/b.V[j]:0
   }
   frames.push(f)
 }
 return time=>{
    const r=max(0,time/stride-start),k=Math.floor(r)
    while(frames.length<=k+1)advance(start+frames.length)
    const one=frames[k],two=frames[k+1],w=r-k
    function sample(x,eta,attr=0){
      const a=clamp((x-b.lo)/b.dx-.5,0,b.nx-1)
      const d=clamp(eta*b.nz-.5,0,b.nz-1)
      const col=min(b.nx-2,Math.floor(a)),j=min(b.nz-2,Math.floor(d))
      const lo=2*(col*b.nz+j)+attr,hi=lo+b.nz*2,u=a-col,v=d-j
      const A=mix(mix(one[lo],one[lo+2],v),mix(one[hi],one[hi+2],v),u)
      const B=mix(mix(two[lo],two[lo+2],v),mix(two[hi],two[hi+2],v),u)
      return mix(A,B,w)
    }
    return {
      depth:sample,
      speed:(x,eta)=>sample(x,eta,1),
      volume:()=>b.A.reduce((v,a,j)=>v+a*mix(one[j*2],two[j*2],w),0)
    }
 }
}
export function spread(sim,i,time){
 if(!(sim.mask>>i&1)||time<hitAt(i,sim.plan)||time>=hitAt(i,sim.plan)+21)return null
 let cache=stored.get(sim)
 if(!cache)stored.set(sim,cache=[])
 cache[i]??=evolution(sim,i)
 return cache[i](time)
}
// Interpolate two fields computed from the same volume. The cross-flow
// detail is needed only while the pool is shallow and seen up close.
export function shallowField(state,i,eye,distance){
 const {lo,hi,floor}=margins[i],age=state.seconds-hitAt(i,state.sim.plan)
 if(age<0||age>=21||!(state.mask>>i&1)||distance>54)return
 const distanceX=max(0,lo-eye.x,eye.x-hi)
 const detail=(1-smooth(11,19,distanceX))*(1-smooth(27,54,distance))*
       (1-smooth(10,21,age))*(1-smooth(.41,.87,state.f.water[i]-floor))
 if(detail<=0)return
 const field=spread(state.sim,i,state.seconds)
 return {field,detail,floor}
}
