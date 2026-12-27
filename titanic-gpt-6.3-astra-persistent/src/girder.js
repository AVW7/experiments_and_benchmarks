// Joined beam check and hydrodynamic response of two damaged sections.
// Metres, uncompressed seconds, seawater-equivalent masses.
import {X,WL,clamp,smooth} from './plan.js'
const g=9.81,joint=X[10],deck=21.3
// Marine Forensics Panel SD-7, Mengot & Woytowich (2009), pp. 3–9.
// Lower section modulus, estimated double-riveted joint stress (MPa)
// and concentration near the tank top transition. Using the local
// increase against the joint limit is a modelling assumption.
export const steel={
  modulus:2.23e6*.0254**3,
  limit:18*6.894757,
  stressFactor:1.40
}
const lever=(x,y,c,s)=>x*c+y*s
export function girder(cells,integral,level,kg){
 // Approximate the dry longitudinal weights by the displacement curve
 // in the upright condition. Remove the linear acceleration and pitch
 // components of unbalanced load before taking the bending stress.
 const sections=[cells.slice(0,10),cells.slice(10)]
 let mass=0,cg=0,J=0,W=0,B=0
 for(const p of cells){
   integral(p,WL,0,false)
   p.dry=p.v;p.moment=p.m;p.cg=p.m/p.v;p.plan=p.a
   mass+=p.dry;cg+=p.m;J+=p.cg*p.m
   if(p.i<10){
     W+=p.dry*(p.cg-joint);B+=p.cg*p.dry*(p.cg-joint)
   }
 }
 const det=mass*J-cg*cg,af=(W*J-B*cg)/det,bm=(B*mass-W*cg)/det
 function stress(force,moment,fore,q){
   return (fore-force*af-moment*bm)*1.025*g*.001*steel.stressFactor/steel.modulus/Math.hypot(1,q)
 }
 function makeBody(s,dt,body,index){
   let W=0,B=0
   for(let p of body){W+=p.dry;B+=p.moment}
   const cx=B/W
   const ang=Math.atan(s.q),ca=Math.cos(ang),sa=Math.sin(ang)
   const dAng=ang-Math.atan(s.q0),alpha=dAng/dt
   const vY=(s.h0*Math.cos(ang-dAng)-s.h*ca)/dt
   const x=cx*ca+kg*sa,y=(kg-s.h)*ca-cx*sa+WL
   return {cx,x,y,ang,vx:(y+s.h*ca-WL)*alpha,vy:vY-x*alpha,alpha,body,index}
 }
 function position(s,b){
   const {ang,cx,x,y}=b,c=b.c=Math.cos(ang),a=b.a=Math.sin(ang)
   const q=a/c
   const offset=x-c*cx-a*kg
   const h=kg+(WL-y)/c-q*cx
   const f=b.index?s.aft:s
   f.h=h;f.q=q;f.offset=offset
   b.q=q;b.h=h
   for(let p of b.body)s.water[p.i]=level(p,s.vol[p.i],q,s.water[p.i])
 }
 function start(s,dt){
   const bodies=sections.map((p,i)=>makeBody(s,dt,p,i))
   s.assembly={bodies,elapsed:0,failed:false,peak:0,tear:0}
   s.aft={}
   for(let b of bodies)position(s,b)
 }
 // Each body has planar surge, heave and pitch. Work at the instantaneous
 // wet centre of mass. Include an estimate of added mass from the swept
 // volume. Coefficients for transverse drag, end drag, radiation damping
 // and entrainment are approximate, especially once fully submerged.
 function forces(s,b,dt){
   const {c,a,q,h,cx,x,y,alpha,vx,vy}=b
   let mass=0,B=0,Y=0,I=0,F=0,G=0,T=0
   for(const p of b.body){
     const vol=s.vol[p.i]
     integral(p,s.water[p.i],q,true)
     const mx=p.m,yw=p.y
     integral(p,h+q*p.c,q,false)
     const dx=c*(p.c-cx),dy=-a*(p.c-cx)
     const added=1.12*p.v
     const m=p.dry+vol+added
     const u=p.moment+mx+added*p.c-m*cx,v=yw-kg*vol
     const r=lever(u,v,c,a),z=c*v-a*u
     mass+=m;B+=r;Y+=z;I+=m*((p.c-cx)**2+83)
     const f=(p.v-vol-p.dry)*g
     G+=f
     T+=g*lever(p.moment+mx-p.m+(p.v-vol-p.dry)*cx,yw-kg*vol-p.y+kg*p.v,c,a)
     // Crossflow drag on wetted breadth, resolved normal to each body.
     const normal=a*(vx+dy*alpha)+c*(vy-dx*alpha)
     const tangent=c*(vx+dy*alpha)-a*(vy-dx*alpha)
     const area=Math.max(8,p.plan)*smooth(0,2,p.v/Math.max(8,p.plan))
     const drag=-.5*area*1.78*normal*Math.hypot(normal,2.8)
     const friction=-.5*area*.356*tangent*Math.hypot(tangent,2.13)
     const entrain=Math.max(0,s.exterior[p.i])
     F-=entrain*(vx+dy*alpha);G-=entrain*(vy-dx*alpha)
     T+=entrain*((vy-dx*alpha)*dx-(vx+dy*alpha)*dy)
     F+=drag*a+friction*c;G+=drag*c-friction*a
     T-=(p.c-cx)*drag
   }
   const dx=b.dx=B/mass,dy=b.dy=Y/mass
   b.im=1/mass;b.ir=1/Math.max(I-mass*(dx*dx+dy*dy),mass*300)
   b.u=vx+dy*alpha+F*dt*b.im
   b.v=vy-dx*alpha+G*dt*b.im
   b.w=alpha+(T+dx*G-dy*F)*dt*b.ir
   b.sx=c*(joint-cx)+a*(deck-kg)-dx;b.sy=c*(deck-kg)-a*(joint-cx)-dy
   b.jx=x+dx+b.sx;b.jy=y+dy+b.sy
 }
 function advance(b,dt){
  const {dx,dy,u,v,w}=b
  // The free surfaces are graphs in keel coordinates. Increase rotational
  // damping near vertical to keep that representation well conditioned.
  const damp=smooth(1.31,1.52,Math.abs(b.ang))
  const angular=b.ang*w>0?w*Math.pow(1-damp,8*dt):w
  const dc=Math.cos(angular*dt),ds=Math.sin(angular*dt)
  const rx=dx*dc+dy*ds,ry=dy*dc-dx*ds
  b.x+=u*dt+dx-rx;b.y+=v*dt+dy-ry
  b.vx=u-ry*angular;b.vy=v+rx*angular;b.alpha=angular
  b.ang+=angular*dt
 }
 function impulse(b,x,y){
   b.u+=x*b.im;b.v+=y*b.im;b.w+=(b.sy*x-b.sx*y)*b.ir
 }
 function pair(s,dt){
   const a=s.assembly,[bow,stern]=a.bodies
   for(let b of a.bodies)forces(s,b,dt)
   const d=bow.ang-stern.ang
   a.peak=Math.max(a.peak,d)
   a.tear=Math.max(a.tear,smooth(0,.21,d))
   if(!a.failed){
    // A plastic hinge can carry decreasing torque as the bottom tears.
    const cap=steel.limit/steel.stressFactor*steel.modulus*1000/1.025
    const resistance=.631*Math.exp(-a.elapsed/6.35)+.321
    const moment=Math.min(cap*resistance,Math.abs(bow.w-stern.w)/(dt*(bow.ir+stern.ir)))*Math.sign(bow.w-stern.w)
    bow.w-=dt*moment*bow.ir;stern.w+=dt*moment*stern.ir
    // Solve the two velocity constraints at the common pin, with a
    // small position correction. The equal and opposite impulse is also
    // our estimate of the load on the remaining deck connections.
    const ex=(stern.jx-bow.jx)*.26/dt+stern.u+stern.sy*stern.w-bow.u-bow.sy*bow.w
    const ey=(stern.jy-bow.jy)*.26/dt+stern.v-stern.sx*stern.w-bow.v+bow.sx*bow.w
    const M=bow.im+stern.im
    const A=M+bow.sy**2*bow.ir+stern.sy**2*stern.ir
    const B=-bow.sx*bow.sy*bow.ir-stern.sx*stern.sy*stern.ir
    const C=M+bow.sx**2*bow.ir+stern.sx**2*stern.ir
    const det=A*C-B*B
    const fx=(C*ex-B*ey)/det,fy=(A*ey-B*ex)/det
    impulse(bow,fx,fy);impulse(stern,-fx,-fy)
    a.load=Math.hypot(fx,fy)/dt
    // Effective area of steel still in tension (m²) after plastic
    // folding. The damage law and residual section are estimates.
    const remaining=.167+.53*Math.exp(-a.peak*11.2)
    if(d>.75||(a.peak>.09&&d<0)||a.load>200000*remaining){
      a.failed=true;a.tear=1
    }
   }
   a.elapsed+=dt
   for(let b of a.bodies){advance(b,dt);position(s,b)}
 }
 return {stress,start,pair}
}
