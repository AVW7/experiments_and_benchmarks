// A depth-averaged first surge along the tank top. Each column stores
// actual volume and longitudinal momentum. The compartment model counts
// ALL incoming water, including the part still in the air. This local
// calculation distributes it, and never adds another load to the ship.
//
// Hydrostatic reconstruction follows Audusse et al. (2004). A local
// Lax-Friedrichs flux with a pressure correction balances the inclined
// bottom. Solid ends reflect momentum but transmit no mass.
import {X,clamp,mix,smooth} from './plan.js'
import {clearWidth,hitAt} from './flood.js'
import {stream,inletStation,outletY,surfaceAt} from './stream.js'

export const stride=.125
const gravity=9.81, life=68
const jets=new WeakMap()
export const margins=Array.from({length:16},(_,i)=>({
   lo:Math.max(-122.303,X[i+1]+.101),hi:Math.min(128.583,X[i]-.101),floor:i===10?1.98:1.605
}))
export function channel(i,N=36){
 const {lo,hi,floor}=margins[i],dx=(hi-lo)/N
 const array=()=>new Float64Array(N)
 const V=array(),P=array(),b=array(),H=array(),U=array(),A=array()
 const x=j=>lo+(j+.5)*dx
 for(let j=0;j<N;j++){
   b[j]=clearWidth(i,x(j),floor+.174)
   A[j]=b[j]*dx
 }
 let volume=0
 // The sheet lands in a finite patch. Cargo, floor frames and the
 // transverse jet dissipate much of the original horizontal momentum.
 function add(w,where,v){
   if(w<=0){
     if(volume>0){
       let scale=Math.max(0,1+w/volume)
       for(let j=0;j<N;j++){V[j]*=scale;P[j]*=scale}
       volume*=scale
     }
     return
   }
   let u=clamp((where-lo)/dx-.5,0,N-1)
   let k=Math.min(N-2,Math.floor(u)),a=u-k
   V[k]+=w*(1-a);V[k+1]+=w*a
   P[k]+=w*v*(1-a);P[k+1]+=w*a*v
   volume+=w
 }
 function step(duration,q,incoming,where,v){
   const g=gravity/Math.hypot(1,q),s=q*dx
   let left=duration
   while(left>1e-9){
     let c=0
     for(let j=0;j<N;j++){
       const h=H[j]=V[j]/A[j]
       const u=U[j]=h<1e-7?0:P[j]/V[j]
       c=Math.max(c,Math.abs(u)+Math.sqrt(g*h))
     }
     const dt=Math.min(left,.395*dx/Math.max(2,c))
     left-=dt
     // Residual pressure of a wall Riemann state.
     for(let j=0;j<N;j+=N-1){
        const h=H[j],u=U[j],inward=j===0?1:-1
        P[j]+=b[j]*dt*(inward*h*u*u-(Math.sqrt(g*h)+Math.abs(u))*h*u)
     }
     for(let j=0;j<N-1;j++){
       const h=Math.max(0,H[j]+Math.min(0,s)),r=Math.max(0,H[j+1]-Math.max(0,s))
       if(r+h<=1e-10)continue
       const u=U[j],v=U[j+1],l=h*u,m=r*v
       const wave=Math.max(Math.abs(u)+Math.sqrt(g*h),Math.abs(v)+Math.sqrt(g*r))
       const area=.5*dt*Math.min(b[j],b[j+1])
       const mass=area*(l+m+wave*(h-r))
       const thrust=area*(l*u+m*v+wave*(l-m))
       const pressure=.5*g*area*(h*h-r*r)
       V[j]-=mass;V[j+1]+=mass
       P[j]+=pressure-thrust;P[j+1]+=pressure+thrust
     }
     add(incoming*dt/duration,where,v)
     for(let j=0;j<N;j++){
       if(V[j]<1e-9)P[j]=0
       else P[j]/=1+dt*(.234+.323*Math.abs(P[j]/V[j]))
     }
   }
 }
 return {N,V,P,H,U,A,b,dx,x,step,add,get volume(){return volume},floor,lo,hi}
}

// Water still travelling from a breach contributes to the ship's
// weight but has yet to reach the receiving pool. Both resolutions
// of the first surge use the same free flight and volume ledger.
export function landing(sim,i,t,current){
 const {floor,lo,hi}=margins[i],ix=inletStation(i)
 const mean=current.water[i]-floor
 const arc=stream(current,i,ix,outletY,current.inlet[i],floor,lo+.21,hi-.21)
 const flight=arc?.duration||0
 const delay=flight*(1-smooth(.29,.89,mean))
 const ready=delay>0?sim.at(t-delay).vol[i]:current.vol[i]
 return {ready,arc,station:arc?arc.at(1)[0]:ix,u:arc?arc.linear/arc.duration*.242:0,radius:arc?.radius||0}
}

// Store the first minute at 8 samples/s. Extend the cache only when
// playback reaches a new time. Seeking back never re-integrates from a
// different initial condition.
function surge(sim){
 const runs=Array.from({length:16},(_,i)=>{
   if(!(sim.mask>>i&1))return
   const lane=channel(i)
   return {lane,frames:[new Float32Array(lane.N*2)]}
 })
 let last=0
 function advance(i,k,current){
   const run=runs[i],t=k*stride
   const {lane:l,frames}=run
   if(t<hitAt(i,sim.plan)){frames.push(frames[0]);return}
   const mean=current.water[i]-l.floor
   if(mean>1.12){frames.push(null);return}
   const {ready,station,u}=landing(sim,i,t,current)
   l.step(stride,current.q,ready-l.volume,station,u)
   const frame=new Float32Array(l.N*2)
   for(let j=0;j<l.N;j++){
     frame[2*j]=l.V[j]/l.A[j]
     frame[2*j+1]=l.V[j]>1e-8?l.P[j]/l.V[j]:0
   }
   frames.push(frame)
 }
 return (time,f)=>{
   const k=Math.floor(time/stride),a=time/stride-k
   while(last<k+1){
      const state=sim.at(++last*stride)
      for(let i=0;i<16;i++)if(runs[i])advance(i,last,state)
   }
   return runs.map((run,i)=>{
     if(!run)return null
     const {lane:l,frames}=run
     const factor=(1-smooth(37,life,time))*(1-smooth(.38,.95,f.water[i]-l.floor))
     const one=frames[k],two=frames[k+1]
     if(!factor||!one||!two)return null
     function field(x,type){
       const s=clamp((x-l.lo)/l.dx-.5,0,l.N-1)
       const j=Math.min(l.N-2,Math.floor(s)),v=s-j
       const id=2*j+type
       return mix(mix(one[id],one[id+2],v),mix(two[id],two[id+2],v),a)
     }
     return {
       y(x){return mix(surfaceAt(f,i,x),l.floor+field(x,0),factor)},
       u(x){return factor*field(x,1)},
       volume:()=>l.A.reduce((n,b,j)=>n+b*mix(one[2*j],two[2*j],a),0)
     }
   })
 }
}
export function runout(sim,time,f){
 if(time<=0||time>=life||!sim.mask)return null
 if(!jets.has(sim))jets.set(sim,surge(sim))
 return jets.get(sim)(time,f)
}
