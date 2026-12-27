// Longitudinal hydrostatics. Time is in uncompressed seconds, mass in
// seawater-equivalent cubic metres. There are no scenario-specific outcomes.
import {WL,D,X,clamp,sill,smooth,width,center,deckY,sheer,mix} from './plan.js'
export const historical=63
import {aperture,hitAt,fractureTime,tearX,schedule,motionFor} from './contact.js'
export {hitAt}
// Approximate areas in square feet. The forepeak is a small isolated tank.
// BR6 includes the damage in its transverse bunker. BR5 has a small leak.
export const areas=[.95,1.35,2.6,4,1.55,.25,1.55,1.55,1.55,1.55,2,2,2,2.6,2.6,.95].map(a=>a*.092903)
const N=16, slices=5,dy=.20,ny=160
const arr=(f=()=>0)=>Array.from({length:N},(_,i)=>f(i))
const gravity=9.81, rho=1.025, KG=10.86
const bottom=i=>i===10?1.98:1.60
const topAt=x=>Math.abs(x)<76?deckY(9,x):Math.abs(x)<98?deckY(6,x):deckY(7,x)
const voidFraction=(i,h,x)=>h<bottom(i)?0:h>deckY(3,x)?.90:
  i===0||i===15?.88:i<4||i>=13?(h<D[2]+sheer(x)?.68:.89):i<=9?(h<8?.61:.68):.79
export const clearWidth=(i,x,y)=>2*width(x,y)*voidFraction(i,y,x)
function station(x,dx,i){
 const V=new Float64Array(ny+1),F=new Float64Array(ny+1),Y=new Float64Array(ny+1),Z=new Float64Array(ny+1)
 const top=topAt(x)
 for(let k=1;k<=ny;k++){
  let h=(k-.5)*dy,v=h>=top?0:dx*width(x,h)*2*dy
  if(h>deckY(7,x)&&Math.abs(x)<76)v*=.83
  let f=v*voidFraction(i,h,x)
  V[k]=V[k-1]+v;Y[k]=Y[k-1]+v*h
  F[k]=F[k-1]+f;Z[k]=Z[k-1]+f*h
 }
 return {x,V,F,Y,Z,top}
}
const cells=arr(i=>{
 let dx=(X[i]-X[i+1])/slices,c=center(i)
 let pts=Array.from({length:slices},(_,j)=>station(X[i+1]+dx*(j+.5),dx,i))
 let cap=pts.reduce((a,p)=>a+p.F[ny],0)
 return {c,pts,cap,i,inletX:tearX(i),bed:bottom(i),roof:Math.max(...pts.map(s=>s.top)),crest:sill(i),hole:3.1}
})
export const capacity=cells.map(c=>c.cap)
function integral(cell,mid,q,water){
 let v=0,m=0,y=0,A=0,B=0,C=0
 for(const p of cell.pts){
  const x=p.x,u=clamp((mid+(x-cell.c)*q)/dy,0,ny-.0001),k=Math.floor(u),f=u-k
  const vals=water?p.F:p.V,ys=water?p.Z:p.Y
  const dv=vals[k+1]-vals[k],dvx=dv*x
  const a=vals[k]+dv*f
  v+=a;m+=a*x;y+=ys[k]+(ys[k+1]-ys[k])*f
  A+=dv;B+=dvx;C+=dvx*x
 }
 cell.v=v;cell.m=m;cell.y=y;cell.a=A/dy;cell.b=B/dy;cell.j=C/dy
}
function level(cell,vol,q,guess){
 let lo=cell.bed-Math.abs(q)*10,hi=cell.roof+Math.abs(q)*10
 if(vol<.00001||vol>cell.cap-.00001){
   const h=vol<.00001?lo:hi
   if(vol>0)integral(cell,h,q,true)
   return h
 }
 let h=clamp(guess,lo,hi)
 for(let j=0;j<12;j++){
  integral(cell,h,q,true)
  let err=vol-cell.v
  if(Math.abs(err)<1e-7)return h
  if(err>0)lo=h;else hi=h
  let next=h+err/cell.a
  h=next>lo&&next<hi?next:(lo+hi)*.5
 }
 integral(cell,h,q,true)
 return h
}
let dry=0,dryMoment=0
for(const p of cells){
 integral(p,WL,0,false)
 dry+=p.v;dryMoment+=p.m
}
export const initial={mass:dry*rho,cg:dryMoment/dry}
import {steel,girder} from './girder.js'
const frame=girder(cells,integral,level,KG)
function forces(state){
 let {h,q,vol,water}=state
 let fore=0,load=dry,M=dryMoment+q*dry*KG,buoy=0,W=0,B=0,J=0
 for(const p of cells){
  let i=p.i
  integral(p,h+p.c*q,q,false)
  if(i<10)fore+=(p.moment-p.m)-X[10]*(p.dry-p.v)+q*(p.v*(10.11)-p.y+p.dry*(KG-10.11))
  buoy+=p.v;M-=p.m+p.y*q;W+=p.a;B+=p.b;J+=p.j
  const v=vol[i]
  water[i]=level(p,v,q,water[i])
  if(v>0){
   if(i<10)fore+=(p.m-v*X[10])+q*(p.y-v*10.11)
   load+=v;M+=p.m+q*p.y
   // Free surface reduces the restoring moment of the waterplane.
   if(p.a>.01)J-=p.j-p.b*p.b/p.a
  }
 }
 state.stress=frame.stress(load-buoy,M,fore,q)
 return {load,buoy,M,W,B,J}
}
function settle(s,dt){
 let {load,buoy,M,W,B,J}=forces(s)
 let F=load-buoy
 const det=W*J-B*B
 let dh=0,dq=0
 if(W>50&&det>1e7){
  dh=(F*J-B*M)/det;dq=(M*W-F*B)/det
 }else dh=F/Math.max(350,W)
 const rate=Math.min(.92,dt*.45)
 // Near loss of waterplane the Newton estimate becomes singular.
 // Limit vertical and angular speed to represent added mass and drag.
 s.h0=s.h;s.q0=s.q
 s.h+=clamp(dh*rate,-.7*dt,1.2*dt)
 s.q=clamp(s.q+clamp(dq*rate,-.008*dt,.008*dt),-.92,.92)
 s.net=F
 s.moment=M
}
const velocity=head=>Math.sqrt(2*gravity*Math.abs(head))*Math.sign(head)
function advance(s,mask,dt,opts){
 let {water,vol,inlet,cross,exterior}=s
 let delta=s.delta
 let sum=0
 delta.fill(0)
 for(let p of cells){
  const {h,q}=(s.aft&&p.i>=10?s.aft:s),cos=1/Math.sqrt(1+q*q)
  let {c,i,hole,cap}=p,sea=h+c*q,level=water[i]
  const inletSea=h+p.inletX*q,inletPool=level+(p.inletX-c)*q
  let head=(Math.max(hole,inletSea)-Math.max(inletPool,hole))*cos
  let flow=0
  if((mask>>i&1)&&s.t>=s.plan.hit[i]-1e-9){
    flow=opts.cd*areas[i]*velocity(head)*(s.t>s.plan.hit[i]+s.plan.duration[i]?1:aperture(i,s.t+dt*.5,s.plan))
    if(Math.abs(head)<.0002)flow*=Math.sqrt(Math.abs(head)/.0002)
    if(i===0&&level>6.4)flow=0 // closed forepeak tank under the orlop
  }
  inlet[i]=flow
  // Flooding through the upper hull, hatch coamings and then deck openings.
  let hatch=deckY(6,c)+.65
  if(i===0||i===15)hatch=deckY(6,c)+.4
  let head2=(sea-Math.max(level,hatch))*cos
  let upper=opts.cd*(head2>0?Math.min(12,head2*2.4)*velocity(head2):0)
  // An open shell door at the D-deck gangway, near the forward entrance.
  if(i===5||i===10)upper+=opts.cd*3.2*velocity(Math.max(0,sea-Math.max(level,deckY(5,c)+.23))*cos)
  // Torn double bottom near boiler rooms 1 and 2 and the open end
  // of the reciprocating engine room. Effective breach areas scale
  // with irreversible hinge deformation.
  if(s.assembly&&(i===8||i===9||i===10)){
    const xx=i===8?X[9]:X[10],levelAt=level+(xx-c)*q,outside=h+xx*q
    const gap=2.4+(i===8?54:130)*s.assembly.tear
    upper+=opts.cd*gap*velocity((Math.max(3,outside)-Math.max(3,levelAt))*cos)
  }
  exterior[i]=upper
  // Suction in No. 5, operated from aft. Lose it if the plant floods.
  let pump=i===5?opts.pump*smooth(150,480,s.t)*smooth(0,32,vol[5])*(1-smooth(3.1,6.5,water[12])):0
  delta[i]=(flow+upper-pump)*dt
 }
 for(let i=1;i<N;i++){
   if(s.aft&&i===10){cross[i]=0;continue}
   const q=s.aft&&i>10?s.aft.q:s.q,cos=1/Math.sqrt(1+q*q)
   const crest=cells[i].crest,x=X[i]
   const left=Math.max(0,water[i-1]+(x-cells[i-1].c)*q-crest)*cos
   const right=Math.max(0,water[i]+(x-cells[i].c)*q-crest)*cos
   const a=Math.max(left,right),b=Math.min(left,right)
   let f=0
   if(a>0){
    // Broad-crested weir, with a drowned-flow correction. Restrict flow
    // through the passage and stair openings in the deck above.
    let span=opts.weir*(1+Math.max(0,a-2.7)*.28)
    // Open circulation on the upper decks as successive levels flood.
    span+=Math.min(13,Math.max(0,a-5.5)*1.68)
    f=1.62*span*Math.min(a,3.5)*Math.sqrt(a-b)*Math.sign(left-right)
    let j=f>0?i-1:i,k=f>0?i:i-1
    let available=Math.min(.35*vol[j],.35*(capacity[k]-vol[k]))
    // A drowned opening can reverse flow at a fraction of a millimetre
    // of head. Bound the transfer by the amount needed to equalise the
    // two free surfaces. Both neighbours can exchange water in one step.
    if(b>0&&cells[j].a>.01&&cells[k].a>.01){
      const equilibrium=(a-b)/(cos*(1/cells[j].a+1/cells[k].a))
      available=Math.min(available,.45*equilibrium)
    }
    f=Math.sign(f)*Math.min(Math.abs(f),available/dt)
   }
   cross[i]=f;delta[i-1]-=f*dt;delta[i]+=f*dt
 }
 for(let i=0;i<N;i++){
   let next=clamp(vol[i]+delta[i],0,capacity[i])
   sum+=Math.abs(next-vol[i]);vol[i]=next
 }
 s.change=sum/dt
 s.t+=dt
 if(s.assembly)frame.pair(s,dt)
 else{
   settle(s,dt)
   if(s.stress>=steel.limit&&opts.flex!==false)frame.start(s,dt)
 }
}
function snapshot(s){
 let {t,h,q,vol,water,cross,inlet,exterior}=s
 const p=s.assembly
 return {t,h,q,offset:s.offset||0,stress:s.stress||0,aft:p?{
   ...s.aft,load:p.failed?0:p.load||0,aperture:p.tear,failed:p.failed
 }:null,water:water.slice(),vol:vol.slice(),cross:cross.slice(),inlet:inlet.slice(),exterior:exterior.slice(),tonnes:vol.reduce((a,b)=>a+b,0)*rho}
}
export function simulate(mask=historical, options={}){
 const opts={bodyStep:.125,cd:.55,weir:1.5,pump:.10,dt:2,limit:7*86400,...options}
 const plan=schedule(motionFor(mask))
 const s={plan,t:0,h:WL,q:0,vol:arr(),water:arr(bottom),inlet:arr(),cross:arr(),exterior:arr(),delta:arr()}
 // Retain both endpoints of every actual rupture. Linear sampling
 // through an opening otherwise shows water before the plates have split.
 const events=[]
 for(let i=0;i<16;i++)if((mask>>i)&1)events.push(hitAt(i,plan),hitAt(i,plan)+fractureTime(i,plan))
 events.sort((a,b)=>a-b)
 let nextEvent=0
 let frames=[snapshot(s)],quiet=0,sunk=false,stable=false,nextSample=.25,previous=0
 while(s.t<opts.limit){
   let dt=Math.min(s.assembly?opts.bodyStep:opts.dt,opts.limit-s.t)
   if(s.t<30){
     while(nextEvent<events.length&&s.t+1e-9>=events[nextEvent])nextEvent++
     const next=events[nextEvent]??30
     const step=Math.floor(4*s.t+1e-8)*.25+.25
     dt=Math.min(dt,step-s.t,next-s.t)
   }
   advance(s,mask,dt,opts)
   const stern=s.aft||s
   let above=Math.max(0,65-94*s.q-s.h,63+89*stern.q-stern.h,25-134*s.q-s.h,27+134*stern.q-stern.h)
   for(let p of cells){const f=p.i<10?s:stern;above=Math.max(above,p.roof-f.h-p.c*f.q)}
   // Two-second steps can straddle a waterline at tiny heads. Measure
   // accumulated change per cell, not the sum across the ship. A very
   // slow leak can still tip a nearly flooded ship after a whole day.
   if(!s.assembly&&s.t>=9360){
     while(frames[previous+1]?.t<=s.t-1200)previous++
     const ago=frames[previous]
     let change=0
     for(let i=0;i<N;i++)change+=Math.abs(s.vol[i]-ago.vol[i])
     const still=change<.00008*(s.t-ago.t)&&Math.abs(s.net)<3&&Math.abs(s.moment)<300
     quiet=still?quiet+dt:0
     stable=quiet>=240&&s.t>=9600
   }
   sunk=above===0
   // Store the calm middle of a long run sparsely. The integration
   // step stays the same even when the viewer scrubs through two days.
   const changed=!!s.assembly&&frames.at(-1).aft?.failed!==s.assembly.failed
   if(changed||s.t<=30||s.t+1e-8>=nextSample||stable||sunk||s.t>=opts.limit||s.change>1&&s.t-frames.at(-1).t>=6){
    frames.push(snapshot(s))
    nextSample=s.t+(s.assembly&&s.assembly.elapsed<600||s.t<29.999?.25:s.t>14400&&s.change<.18?60:6)
   }
   if(stable||sunk)break
 }
 const last=frames.at(-1)
 return {mask,plan,frames,seconds:s.t,sunk,stable,last,at:time=>sample(frames,time)}
}
export function sample(frames,t){
 if(t<=0)return frames[0]
 if(t>=frames.at(-1).t)return frames.at(-1)
 let i=0,j=frames.length-1
 while(j>i+1){const mid=(i+j)>>1;if(t<frames[mid].t)j=mid;else i=mid}
 const a=frames[i],b=frames[j],r=(t-a.t)/(b.t-a.t)
 let out={t,aft:null}
 for(let k of ['h','q','tonnes','stress','offset'])out[k]=mix(a[k],b[k],r)
 if(a.aft){
   out.aft={failed:a.aft.failed}
   for(let k of ['h','q','offset','aperture','load'])out.aft[k]=mix(a.aft[k],b.aft[k],r)
 }
 for(let k of ['water','vol','inlet','exterior','cross'])out[k]=a[k].map((v,j)=>mix(v,b[k][j],r))
 return out
}
