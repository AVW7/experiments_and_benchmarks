import {clamp,mix,smooth,WL,L,sheer} from './plan.js'
import {deckLoads} from './room-physics.js'
import {looseObjects} from './motion.js'
import {encounter,entrySpeed,motionFor,firstOpen} from './contact.js'
import {historical} from './flood.js'
export const impact=21
// The interactive cut starts on the last full profile before the
// collision. Keep physical events and the separate film on the master clock.
export const inPoint=15,finish=120,editFinish=111
export const playbackLength=finish-inPoint
// Solve for immersion of the top edge of the hull at the forward
// quarter station. The steel shell rises with the sheer at this point.
// Only the playback clock is warped. No water or attitude is imposed.
export function quarterCrossing(sim){
 const x=L/2,edge=22.57+sheer(x)
 const wet=f=>f.h+f.q*x-edge
 const i=sim.frames.findIndex(f=>wet(f)>=0)
 if(i<1)return null
 const a=sim.frames[i-1],b=sim.frames[i]
 return mix(a.t,b.t,-wet(a)/(wet(b)-wet(a)))
}
// Monotone piecewise cubic travel. The camera and the rates of time
// compression pass through their control points without snapping.
export function spline(seq,x,entryRate=0){
 let i=0
 if(x<=seq[0][0])return seq[0].slice(1)
 const n=seq.length
 if(x>=seq[n-1][0])return seq[n-1].slice(1)
 while(i<n-2&&x>seq[i+1][0])i++
 const a=seq[i],b=seq[i+1],dt=b[0]-a[0],u=(x-a[0])/dt
 function tangent(i,k){
  if(i===0)return entryRate
  if(i===n-1)return 0
  let p=seq[i-1],q=seq[i],r=seq[i+1]
  const l=(q[k]-p[k])/(q[0]-p[0]),h=(r[k]-q[k])/(r[0]-q[0])
  return l*h<=0?0:2*l*h/(l+h)
 }
 return a.slice(1).map((v,j)=>mix(v,b[j+1],u*u*(3-2*u))+dt*u*(1-u)*((1-u)*tangent(i,j+1)-u*tangent(i+1,j+1)))
}
export function voyage(sim,edit=false){
 const duration=edit?editFinish:finish
 const filmLength=duration-impact
 const end=sim.seconds,mask=sim.mask,collision=motionFor(mask)
 const yieldAt=sim.frames.find(f=>f.aft)?.t
 let heat=sim.frames.find(f=>f.water[12]>4.45||[5,7,8].every(i=>f.water[i]>6.7))?.t??Infinity
 let prepare=sim.frames.find(f=>f.h>14.12||Math.abs(f.q)>.077)?.t??Infinity
 // Slow the contact and the last loss of buoyancy to make them legible.
 const slow=mask!==0&&!(mask&8)
 const anchor=slow?sim.plan.hit[firstOpen(mask)]:2
 const curve=slow?[[0,0],[anchor+.166,anchor+.166],[anchor+1.728,anchor+.593],[anchor+3.428,anchor+1.449],
       [anchor+5.919,anchor+3.49],[9.86,6.90],[12,9.54],[14,24],[16,95]]:
       [[0,0],[2,2],[5,3.89],[9.86,6.9],[12,9.54],[14,24],[16,95]]
 if(!sim.sunk)curve.push([25,end*.115],[52,end*.44],[90,end])
 else if(!yieldAt)curve.push([23,end*.156],[39,end*.515],[54,end*.846],[64,end-455],[73,end-149],[83,end-60],[90,end])
 else{
   // Make room for the initial fall of the stern and the pull on its
   // forward end. The compression curve follows computed events.
   const p=yieldAt,span=end-p,k=Math.min(1,span/75)
   const drop=p+32*k
   curve.push([23,end*.156],[39,end*.515],[54,p*.861],[62,p-359],[66,p-69],
    [68,p-8],[69.51,p],[73.62,p+7*k],[77.24,p+19*k],[80,drop],
    [82.23,mix(drop,end,.129)],[86,mix(drop,end,.57)],[90,end])
 }
 const clockAtRail=t=>t<impact?0:spline(curve,t-impact,1)[0]
 const quarter=sim.mask===historical&&sim.sunk?quarterCrossing(sim):null
 let marker
 if(quarter!=null){
   let a=impact,b=editFinish
   for(let j=0;j<46;j++){
     const mid=(a+b)/2
     if(clockAtRail(mid)<quarter)a=mid;else b=mid
   }
   marker=b
 }
 // Keep the existing motion and sound cues at contact. Compress the
 // slow middle and give the plunge more screen time, including the
 // return of the stern to the surface. The short film has its own edit.
 const timing=marker>81.7&&marker<86.48?
  [[0,0],[29,29],[32,32],[34,34.67],[36,38.41],[38,43.3],
   [41,50.44],[44,57.76],[47,64.88],[50,71.42],[53,76.61],[56,81.41],
   [60,marker],[67,86.49],[74,87.89],[81,89.51],[88,93.66],[94,97.28],
   [99.8,100.25],[104,102.96],[109,105.83],[113,107.99],[116.2,109.27],
   [118.8,110.14],[120,111],[122,113]]:
  [[0,0],[29,29],[36,36],[52,51],[120,111],[122,113]]
 const railTime=t=>edit||t<=29?t:t>=duration?editFinish+t-duration:spline(timing,t,1)[0]
 const clockAt=age=>clockAtRail(railTime(impact+age))
 // Invert the same clock for operations that take several seconds on
 // screen but must finish at a particular time in the inquiry record.
 function screenTime(seconds){
   if(seconds<=0)return impact
   if(seconds>=end)return duration
   let a=0,b=filmLength
   for(let i=0;i<38;i++){
     const m=(a+b)*.5
     if(clockAt(m)<seconds)a=m;else b=m
   }
   // Choose the upper bound. A shared minute must not display the
   // previous second after rounding a tiny inverse-clock error down.
   return impact+b
 }
 // The generator shafts are independent of the screws. Integrate
 // their short run-down as main electrical output is lost.
 const powerTrip=Number.isFinite(heat)?screenTime(heat):Infinity
 const yieldTime=yieldAt==null?Infinity:screenTime(yieldAt)
 let returnTime=Infinity
 if(yieldAt){
   // An exposed portion of the stern meets water again as the keel
   // folds. Trigger the splash at that crossing, if it occurs.
   const datum=f=>f.h-118*f.q
   for(let j=1;j<sim.frames.length;j++){
      const f=sim.frames[j],a=sim.frames[j-1].aft
      if(!a)continue
      if(datum(a)<0&&datum(f.aft)>=0){
        returnTime=screenTime(mix(sim.frames[j-1].t,f.t,-datum(a)/(datum(f.aft)-datum(a))))
        break
      }
   }
 }
 const loads=deckLoads(sim,collision,clockAt,impact)
 const props=looseObjects(t=>t<=impact?0:sim.at(clockAt(t-impact)).q,duration+2)
 function at(t){
  let age=t-impact,seconds=clockAt(age)
  let f=sim.at(seconds)
  const die=smooth(heat-32,heat+2,seconds)
  let blackout=Number.isFinite(heat)?die:0
  let final=sim.sunk?smooth(duration-1.8,duration+1.8,t):0
  let depart=sim.sunk?Math.max(0,t-duration)*1.52:0
  const coast=clamp((t-powerTrip)/2.4)
  const generatorTime=Math.min(t,powerTrip)+2.4*(coast-coast**3+.5*coast**4)
  const angle=-Math.atan(f.q)
  const contact=encounter(age<0?age:seconds,age,mask!==0,collision)
  const speed=mask===0?1:(contact.speed/entrySpeed)*(1-smooth(10,18,age))
  const power=(1-blackout)*(1-final)
  const u=clamp((age-10)/8)
  const turn=mask===0?t:t-8*(u*u*u-.5*u**4)-Math.max(0,age-18)
  // For a screw caught in the ice, play its integrated rotation on
  // the contact clock from first touch, including the approach to a jam.
  let starboardTurn=turn
  if(collision.grid.at(-1).shaftImpulse>0&&age>=0){
    starboardTurn=Math.min(turn,impact+contact.wingTravel)
  }
  let shift=WL-f.h*Math.cos(angle)-depart
  const aft=f.aft?{angle:-Math.atan(f.aft.q),shift:WL-f.aft.h/Math.hypot(1,f.aft.q)-depart,offset:f.aft.offset}:null
  return {t,age,seconds,loads,railTime:railTime(t),duration,edit,contact,collision,screenTime,f,mask,sim,angle,shift,offset:f.offset,aft,yieldAt,yieldTime,returnTime,power,speed,turn,generatorTime,starboardTurn,slide:props(t),blackout,final,alarms:prepare,
     reveal:140-266*smooth(2.8,13.7,t),historical:mask===historical,
     clock:14*86400+23*3600+40*60+(age<0?age:mask===historical&&Math.abs(end-9600)<=2?Math.min(seconds,9600):seconds)}
 }
 return {at,sim,curve,screenTime,quarter,duration,railTime,secondsAt:t=>clockAt(t-impact)}
}
export function formatDuration(seconds,precise=false){
 let t=precise?Math.round(seconds):Math.round(seconds/60)*60
 let h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60
 return (h?h+'h ':'')+m+'m'+(precise?' '+s+'s':'')
}
export function clockText(s,seconds=false){
 let t=Math.floor(s),hour=Math.floor(t/3600)%24,min=Math.floor(t/60)%60
 let two=n=>String(n).padStart(2,'0')
 return {date:Math.floor(t/86400)+' APRIL 1912',time:(hour%12||12)+':'+two(min)+(seconds?':'+two(t%60):'')+(hour>=12?' PM':' AM')}
}
