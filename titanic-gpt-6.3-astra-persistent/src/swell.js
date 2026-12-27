// A symmetric patch of ocean surrounding the foundering hull. Δx is
// in metres. Use the linear long-wave equations for surface elevation η
// and mean horizontal velocity u, with the vertical hull flux S.
//    η_t + D div u = S,      u_t + g grad η = -γ u.
// Eliminating the two velocity components leaves their divergence. The
// depth D is an effective inertia for the dominant (~20 m) wavelength,
// not the depth of the Atlantic. The capillary wake is drawn separately.
import {X,width,deckY,clamp,mix,smooth} from './plan.js'

export const seaGrid={cols:181,rows:39,dx:2,dt:1/6,depth:3.18}
const {cols:n,rows:m,dx,dt,depth}=seaGrid
const size=n*m,k=9.81*depth*dt*dt/(dx*dx),centre=(n-1)*.5
const block=72
const grid=()=>new Float32Array(size)
const boundary=grid(),drag=grid()
for(let j=0;j<m;j++)for(let i=0;i<n;i++){
 const d=Math.min(i,n-1-i,m-1-j)
 const edge=1-smooth(0,8,d)
 boundary[i+n*j]=1-.118*edge
 drag[i+n*j]=Math.exp(-dt*(.327+2.43*edge))
}
const top=x=>deckY(x<-101.7||x>96.45?7:x<-88||x>76.2?6:9,x)
const one=p=>({c:1/Math.hypot(1,p.q),q:p.q,h:p.h,x:p.offset})
function patch(){
 let first=-Infinity,step=-Infinity,now
 let front=grid(),back=grid(),velocity=grid(),bubbles=grid(),prevBubbles=grid()
 let forcing=grid(),air=grid(),lastWidth=new Float32Array(n)
 const open=grid().fill(1)
 const reset=start=>{
   first=step=start
   front.fill(0);velocity.fill(0);bubbles.fill(0);lastWidth.fill(0)
 }
 // A strip at ocean station X intercepts the tilted hull at one
 // ship-fixed abscissa x. Evaluate the heave plus pitch of that point
 // independently of the moving waterline.
 function stroke(f,old,init){
   forcing.fill(0);air.fill(0)
   const bow=one(f),aft=f.aft?one(f.aft):null
   const seam=aft?aft.x+X[10]/aft.c+aft.q*aft.h*aft.c:-Infinity
   for(let j=1;j<n-1;j++){
     const station=(j-centre)*dx
     const after=station<seam
     const p=after?aft:bow,prior=after&&old.aft?old.aft:old
     const x=(station-p.x)*p.c-p.q*p.h*p.c*p.c
     const y=p.h+x*p.q
     const stop=top(x),end=Math.min(X[0]-Math.abs(x),!after&&aft?x-X[10]:100)
     const present=smooth(-1.88,1.36,end)*smooth(-1.21,1.72,y)*(1-smooth(stop-.68,stop+2.89,y))
     let w=present>0?width(x,clamp(y,1.66,stop)):0
     const section=w*present,delta=init?0:section-lastWidth[j]
     lastWidth[j]=section
     // A closed shell blocks the wave. Limit the flux shared by each
     // pair of cells according to the clear part of their common face.
     for(let z=0;z<9;z++)open[z*n+j]=clamp(.52+z-section/dx)
     if(!present)continue
     const down=(p.h-prior.h+x*(p.q-prior.q))*p.c
     // Incoming water can occupy a large part of a newly submerged
     // deck. Only the fraction that must go around the shell drives
     // this short surface mode. Include lateral sweep of the waterline.
     const sealed=1-.7*smooth(13,stop,y)
     const flux=.267*section*down*sealed+.302*delta
     const amount=flux/Math.sqrt(1+flux*flux/3.84)/dx
     const at=Math.max(1.32,.728+w/dx)
     const z=Math.floor(at),s=at-z
     const d=z*n+j
     forcing[d-n]=amount*.217*(1-s)
     forcing[d  ]=amount*(.558-.341*s)
     forcing[d+n]=amount*(.225+.333*s)
     forcing[d+2*n]=amount*.225*s
     // White water lives for several seconds after a violent crossing.
     const strength=present*Math.min(1,Math.abs(down)*1.92+.89*Math.abs(delta))
     air[d]=strength*.294;air[d+n]=strength*.463;air[d+2*n]=strength*.161
   }
 }
 function advance(next){
   stroke(next,now,false)
   ;[front,back]=[back,front];[prevBubbles,bubbles]=[bubbles,prevBubbles]
   // Symmetry at z = 0. The other three sides have damping strips.
   for(let j=0;j<m-1;j++){
     const below=j===0?n:-n
     for(let i=j*n+1,limit=(j+1)*n-1;i<limit;i++){
       const h=back[i],a=prevBubbles[i]
       let lap,clear=1
       if(j<10){
         const o=open[i]
         lap=(back[i-1]-h)*Math.min(o,open[i-1])+(back[i+1]-h)*Math.min(o,open[i+1])+
           (back[i+n]-h)*Math.min(o,open[i+n])+(back[i+below]-h)*Math.min(o,open[i+below])
         clear=clamp(o*4)
       }else lap=back[i-1]+back[i+1]+back[i+n]+back[i+below]-4*h
       const v=velocity[i]=clear*drag[i]*(velocity[i]+k*lap)
       const up=h+v+.036*lap+forcing[i]
       front[i]=boundary[i]*up*clear
       const neighbour=prevBubbles[i-1]+prevBubbles[i+1]+prevBubbles[i+n]+prevBubbles[i+below]
       const breaking=Math.max(0,Math.abs(lap)-.154)*.214
       bubbles[i]=clear*Math.min(1,.838*a+.021*neighbour+air[i]+breaking)
     }
   }
   now=next;step++
 }
 return {
   run(sim,start,end,budget=Infinity){
     if(first!==start||step>end){
       reset(start);now=sim.at(start*dt);stroke(now,now,true)
     }
     const until=Math.min(step+budget,end)
     while(step<until)advance(sim.at((step+1)*dt))
     return {front,back,bubbles,prevBubbles}
   }
 }
}


// Fixed physical-time windows. Build the next patch alongside the old
// one and blend only after it has absorbed several wave periods. The
// field at the same time is identical after a rewind or a dropped frame.
// Memory stays independent of the number of hours in the scenario.
export function oceanResponse(sim){
 const layers=[patch(),patch()]
 const height=grid(),foam=grid()
 const bytes=new Uint8Array(size*4)
 let active=false
 function render(t,force=false){
   const elapsed=t/dt,base=Math.floor(elapsed)
   const index=Math.floor(base/block),a=index*block
   const u=elapsed-base,weight=smooth(.37,.998,(base+u-a)/block)
   if(!force){
     // At very slow immersion the short-wave response is below the
     // background ripples. As the bow speeds up, start both histories
     // in small batches. Keep them off the water until the usual onset.
     // A direct seek still solves every missing step before displaying it.
     const f=sim.at(t),lo=sim.at(t-14),hi=sim.at(t+2)
     const change=Math.abs(hi.h-lo.h)+130*Math.abs(hi.q-lo.q)
     if(!lo.aft&&!f.aft&&!hi.aft&&change<.232){
        if(change>.16){
          layers[(index+1)%2].run(sim,a-block,base+1,12)
          layers[index%2].run(sim,a,base+1,12)
        }
        active=false
        return false
     }
   }
   const A=layers[(index+1)%2].run(sim,a-block,base+1)
   const B=layers[index%2].run(sim,a,base+1)
   active=true
   for(let i=0;i<size;i++){
     const h=mix(mix(A.back[i],A.front[i],u),mix(B.back[i],B.front[i],u),weight)
     const f=mix(mix(A.prevBubbles[i],A.bubbles[i],u),mix(B.prevBubbles[i],B.bubbles[i],u),weight)
     // Soft saturation stands in for overturn at a breaking crest.
     const wave=height[i]=h/Math.sqrt(1+.206*h*h)
     foam[i]=f
     const packed=Math.round(128*256+wave*52*256)
     bytes[i*4]=packed>>8;bytes[i*4+1]=packed&255
     bytes[i*4+2]=Math.round(f*255)
     const speed=mix(A.front[i]-A.back[i],B.front[i]-B.back[i],weight)/dt
     bytes[i*4+3]=Math.round(128+clamp(speed*47,-127,127))
   }
   return true
 }
 function sample(x,z){
   if(!active)return 0
   const a=centre+x/dx,b=Math.abs(z)/dx
   if(a<0||a>=n-1||b>=m-1)return 0
   const j=Math.floor(a),k=Math.floor(b),i=k*n+j
   return mix(mix(height[i],height[i+1],a-j),mix(height[i+n],height[i+n+1],a-j),b-k)
 }
 return {render,bytes,height,foam,sample}
}
