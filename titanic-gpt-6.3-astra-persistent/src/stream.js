import {clamp,center} from './plan.js'

// The transverse solver fades once it is too deep for the thin-sheet
// approximation. Keep a local disturbance about each actual landing even
// then. A longitudinal slice alone would draw the jet across the full hold.
// This modulates the surface detail only. The compartment owns the volume.
export function streamWake(dx,dz,depth,r,time){
 const rho=Math.hypot(dx,dz)
 const radius=Math.max(.34,r)
 const s=rho/radius
 const core=Math.exp(-s*s)
 // A narrow turbulent core, then two short gravity waves. The crests
 // taper at the advancing front. Both phases use a continuous clock.
 const d=Math.max(0,depth)
 const range=Math.exp(-.88*rho)
 const k1=5.18,k2=8.87
 const ripple=Math.cos(k1*rho-Math.sqrt(k1*9.81)*time)
 const ripple2=Math.sin(k2*rho-Math.sqrt(k2*9.81)*time)
 const crest=.63*ripple+.37*ripple2
 return {
   foam:core*1.14+range*(.094+.307*Math.max(.0,crest)),
   lift:range*(1.-core)*crest*Math.min(.154,d*.33)-core*Math.min(.063,d*.21)
 }
}

export const outletY=3.10
export {tearX as inletStation} from './contact.js'
export const localWater=(f,i)=>f.aft&&i>=10?f.aft:f
export const surfaceAt=(f,i,x)=>f.water[i]+(x-center(i))*localWater(f,i).q

// Travel from an inlet or sill to the receiving pool. Solve in the
// ship's reference frame, where the free surface is y=a+q*x and
// gravity points along (q,-1). Dissipate any remaining energy on contact.
// v is the visible longitudinal component of a mostly transverse jet.
export function trajectory(x,y,v,q,surface,floor,lo,hi){
 const g=9.81/Math.hypot(1,q)
 const height=y-surface
 if(height<=0||y<=floor)return null
 const normal=g*(1+q*q)
 const tangent=q*v
 const tPool=(Math.sqrt(tangent*tangent+2*normal*height)-tangent)/normal
 const tFloor=Math.sqrt(2*(y-floor)/g)
 let duration=Math.min(tPool,tFloor)
 // On a steep deck, gravity can turn a slow stream back against the
 // face of the sill before it reaches the receiving pool. Remove the
 // horizontal component at the first wall and solve again at that x.
 let wall=null,hit=Infinity
 if(x>=lo&&x<=hi)for(const edge of [lo,hi]){
   const sign=edge===lo?-1:1
   const speed=v*sign,a=g*q*sign,distance=(edge-x)*sign
   const disc=speed*speed+2*a*distance
   if(disc<0)continue
   const root=Math.sqrt(disc)
   const time=speed>=0?(speed+root>0?2*distance/(speed+root):Infinity):
      a>0?(root-speed)/a:Infinity
   if(time>=0&&time<duration&&time<hit){hit=time;wall=edge}
 }
 if(wall!=null){
   const pool=Math.max(floor,surface+(wall-x)*q)
   duration=Math.sqrt(2*Math.max(0,y-pool)/g)
 }
 const ax=.5*g*q*duration*duration,ay=-.5*g*duration*duration
 const linear=duration*v
 return {duration,ax,ay,linear,x,y,wall,hit,
   at(u){
     return [duration*u>=hit?wall:clamp(x+linear*u+ax*u*u,lo,hi),y+ay*u*u]
   }}
}
export function stream(f,i,x,y,flow,floor,lo,hi){
 const flux=Math.abs(flow)
 if(flux<.004)return null
 const d=surfaceAt(f,i,x)
 const {h,q}=localWater(f,i)
 const head=Math.max(.0,(h+x*q-Math.max(d,y))/Math.hypot(1,q))
 const pressure=Math.sqrt(2*9.81*head)
 const v=-pressure*(.589+.043*Math.cos(i*5.27))
 const arc=trajectory(x,y,v,q,d,floor,lo,hi)
 if(!arc)return null
 const equivalent=Math.sqrt(flux/Math.max(.5,pressure)/Math.PI)
 arc.radius=clamp(equivalent,.019,.357)
 arc.flux=flux
 return arc
}
