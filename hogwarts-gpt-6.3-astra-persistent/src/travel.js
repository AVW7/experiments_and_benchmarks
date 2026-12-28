// A route is a sequence of poses in the same survey coordinates as the model.
// Keep orientation separate from the focus distance. OrbitControls uses a
// 0.12-unit pivot inside rooms and a very distant one over the landscape.
import {Vector3 as V} from '../vendor/three.module.js'
import {axial,views} from './views.js'
import {hallAxes,lakeLevel,bentBridge} from './survey.js'
const {sin,cos,atan2,PI,abs,hypot,min,max,sqrt}=Math
const mix=(a,b,t)=>a+t*(b-a)
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const smooth=(x,a=0,b=1)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
const offset=(yaw,pitch,r)=>new V(sin(yaw)*cos(pitch)*r,sin(pitch)*r,cos(yaw)*cos(pitch)*r)
export const targetOf=p=>offset(p.yaw,p.pitch,-p.range).add(p.eye)
export function frame(eye,target,fov,props){
 const {x,y,z}=eye.clone().sub(target)
 return {eye,yaw:atan2(x,z),pitch:atan2(y,hypot(x,z)),range:hypot(x,y,z),fov,near:.7,
  room:'',lane:'',station:0,door:0,port:0,opening:0,cut:0,amount:0,depth:0,...props}
}
export function lens(aspect,room,cut){
 if(room)return {fov:(aspect<.85?79:63)+(room==='stairs'?13:0)-(room==='approach'?10:0),fit:1}
 const w=max(1,(cut===3?.285:1.08)/aspect)
 return {fov:360/PI*Math.atan(Math.tan(39*PI/360)*w**.62),fit:w**.38}
}
export function preset(id,aspect,pose){
 const [,eye,aim,,room='',cut=0]=views[id]
 const {fit,fov}=lens(aspect,room||'',cut)
 const target=new V(...(pose?.[1]??aim))
 const position=new V(...(pose?.[0]??eye)).sub(target).multiplyScalar(fit).add(target)
 // Portrait framing backs away from the target, which can otherwise put
 // an eye looking up at the cliffs beneath the water on narrow screens.
 position.y=max(position.y,lakeLevel+1.76)
 return frame(position,target,fov,{room,cut,near:room?.08:.7,amount:+!!cut,depth:cut===2?.454:.533})
}

// The wide part of the move orbits the model. Move away from the outgoing
// landmark before traversing, then hold the new centre as the lens settles.
function overflight(a,b,clearance){
 const A=targetOf(a),B=targetOf(b),d=A.distanceTo(B)
 const arc=turn(a.yaw,b.yaw),w=abs(arc)
 const extent=max(a.range,b.range)
 const span=clamp(d/450+w*.5+abs(a.pitch-b.pitch)+abs(a.range-b.range)/560,.16,1)
 const high=max(extent*(1+.165*span),min(940,218+320*span+d*.69))
 const pull=sqrt(min(high,max(2450,extent)))-(sqrt(a.range)+sqrt(b.range))*.5
 const path=[]
 for(let i=0;i<=160;i++){
  const u=i/160,bow=4*u*(1-u),pan=smooth(u,.10,.90)
  const aim=A.clone().lerp(B,pan)
  const range=(mix(sqrt(a.range),sqrt(b.range),u)+bow*pull)**2
  const yaw=a.yaw+arc*pan
  const elevation=mix(a.pitch,b.pitch,pan)
  const pitch=mix(elevation,max(elevation,.35+.27*span),sin(PI*u)**2)
  const eye=aim.add(offset(yaw,pitch,range))
  eye.y=max(eye.y,lakeLevel+1.76)
  const fov=mix(a.fov,b.fov,smooth(u))+(3+6*span)*bow
  const amount=a.amount*(1-smooth(u,0,.4))+b.amount*smooth(u,.60,1)
  const cut=u<.5?a.cut:b.cut,depth=u<.5?a.depth:b.depth
  path.push({...a,eye,range,yaw,pitch,fov,near:mix(a.near,b.near,u),opening:a.opening*(1-smooth(u,0,.14)),amount,cut,depth})
 }
 path[0]=a;path[path.length-1]=b
 if(!clearance)return path
 const {lift,first,last,escape}=clearance(path)
 if(!lift)return path
 // Rise once over the entire obstruction, keeping the landmark in view.
 // When the wall is immediately behind us, climb before translating at all.
 const left=first<.11?0:first-.05,right=last>.89?1:last+.05
 const lifted=path.map((p,i)=>{
  const t=i/(path.length-1)
  const rise=(lift+9)*(left?smooth(t,0,left):1)*(right<1?smooth(1-t,0,1-right):1)
  if(rise===0)return p
  const eye=p.eye.clone();eye.y+=rise
  const h=p.range*cos(p.pitch),y=p.range*sin(p.pitch)+rise
  return {...p,eye,range:hypot(h,y),pitch:atan2(y,h)}
 })
 if(escape?.length){
  const end=escape.at(-1)
  lifted[0].eye.x=end.x;lifted[0].eye.z=end.z
  lifted.unshift(...escape.map(eye=>({...a,eye})))
 }else if(escape){
  // A free orbit can already be inside the solid shell of a building.
  // Reveal the surroundings locally while rising out of the closed mesh.
  const top=lifted[0],rise=top.eye.y-a.eye.y
  top.opening=0
  const under=blend(a,top,min(.1,.55/rise)),over=blend(a,top,1-min(.24,10/rise))
  under.opening=over.opening=12
  lifted.unshift(under,over)
 }
 if(!left)lifted.unshift(a)
 if(right===1)lifted.push(b)
 return lifted
}

// Inside the walls the eye has to pass through a particular opening. Points
// run from inside to out, so entering and leaving follow the same passage.
const marker=(eye,aim,fov,props)=>frame(new V(...eye),new V(...aim),fov,{near:.08,...props})
const axialFrame=(u,y,v,h,fov,props)=>marker(axial(u,y),axial(v,h),fov,props)
const axis=p=>hallAxes(p.eye.x,p.eye.z)[0]
function passage(name,aspect){
 const wide=aspect<.85?15:0
 let points
 switch(name){
 case 'hall':
  points=[
   axialFrame(71,10.9,-5,22,65,{room:'hall',door:1}),
   axialFrame(84,10.5,15,21,68,{door:1}),
   axialFrame(97,8.79,78.4,11.93,58,{room:'approach',door:.26}),
   axialFrame(128,13,78,21,53,{room:'approach'}),
   axialFrame(205,62,80,23,46,{near:.7})
  ];break
 case 'bridge':
  points=[
   marker([219.6,2.65,660.4],[245,2.6,643],71,{room:name}),
   marker([219.55,2.72,664.5],[225,2.6,638],73),
   marker([219.55,3.82,671],[221,1.8,656],68),
   marker([225,13,703],[221,1.7,659],56),
   marker([257,74,879],[260,-6,661],46,{near:.7})
  ];break
 case 'observatory':
  points=[
   marker([838,243,437],[860,244,445],72,{room:name}),
   marker([833,245.7,447],[848,245,426],68),
   marker([831,247,467],[835,245,433],60),
   marker([790,289,601],[833,246,448],44,{near:.7})
  ];break
 case 'stairs':
  points=[
   marker([854,121,733],[822,107,733],76,{room:name,port:.5}),
   marker([879,122,733],[831,117,733],69,{port:1}),
   marker([920,137,733],[836,121,733],59,{port:1}),
   marker([999,176,733],[838,133,733],49),
   marker([1095,214,733],[838,132,733],43,{near:.7})
  ];break
 default:return []
 }
 return points.map((p,i)=>({...p,fov:p.fov+wide,lane:i===points.length-1?'':name,station:i+1}))
}
function departure(p,aspect){
 const name=p.lane||p.room
 if(!name)return [p]
 if(name==='approach'){
  const u=axis(p)
  const track=[p]
  if(u<105)track.push(axialFrame(114,10,75,16,62,{lane:name,room:name}))
  const x=max(156,u+36)
  track.push(axialFrame(x,98,max(100,x-168),8,aspect<.85?62:46,{near:.7}))
  return track
 }
 const lane=passage(name,aspect)
 return [p,...lane.filter(q=>q.station>p.station+.001)]
}

// Interpolate yaw on the short arc, including across north. Metadata for
// openings and cut planes travels with the camera, even when redirected.
const scalars=['pitch','range','fov','near','door','port','opening']
function blend(a,b,t){
 const p={...(t<.5?a:b),eye:a.eye.clone().lerp(b.eye,t),yaw:a.yaw+t*turn(a.yaw,b.yaw)}
 for(const key of scalars)p[key]=mix(a[key],b[key],t)
 p.amount=mix(a.amount,b.amount,t)
 if(a.lane||b.lane){
  p.lane=a.lane||b.lane
  p.station=mix(a.station,b.station,t)
 }
 if(a.cut!==b.cut)p.cut=a.cut||b.cut
 if(p.cut)p.depth=p.cut===a.cut?a.depth:b.depth
 return p
}

function local(a,b,focus){
 const path=[]
 const sameWalk=a.room==='approach'&&b.room==='approach'
 const dy=sameWalk?min(4,a.eye.distanceTo(b.eye)*.025):0
 for(let i=0;i<=60;i++){
  const u=i/60,p=blend(a,b,u)
  const bow=4*u*(1-u)
  if(!focus){
   p.fov+=bow*min(10,101-max(a.fov,b.fov))
   p.eye.y+=dy*bow
   if(sameWalk){
    const [x,z]=axial(11*bow*(1-u),0),[x0,z0]=axial(0,0)
    p.eye.x+=x-x0;p.eye.z+=z-z0
   }
  }
  path.push(p)
 }
 return path
}
// Walking around a room changes the point of departure. Rejoin its passage
// using the shape of the bridge deck or the open spaces between the stairs.
function walkBack(p,home,guide){
 const path=[p]
 if(p.room==='bridge'){
  const centre=x=>bentBridge((x-94)/372)
  const a=centre(p.eye.x),b=centre(home.eye.x)
  const n=Math.ceil(Math.abs(p.eye.x-home.eye.x)/6)
  for(let j=1;j<n;j++){
   const u=j/n,v=blend(p,home,u)
   const [,y,z]=centre(v.eye.x)
   v.eye.y=y+mix(p.eye.y-a[1],home.eye.y-b[1],u)
   v.eye.z=z+mix(p.eye.z-a[2],home.eye.z-b[2],u)
   path.push(v)
  }
 }else if(guide){
  const corners=guide(p.eye)
  for(const [i,eye] of corners.entries()){
   path.push({...blend(p,home,(i+1)/(corners.length+1)),eye})
  }
 }
 path.push(home)
 return path
}
function pathBetween(a,b,aspect,focus,guide,clearance){
 if(focus)return local(a,b,true)
 if(!a.lane&&(a.room==='stairs'||a.room==='bridge')){
  const home=preset(a.room==='stairs'?18:14,aspect)
  if(a.eye.distanceTo(home.eye)>4){
   const path=walkBack(a,home,guide)
   if(b.room===a.room)return path
   return [...path.slice(0,-1),...pathBetween(home,b,aspect,false,guide,clearance)]
  }
 }
 if(a.room&&a.room===b.room&&!a.lane&&!b.lane)return local(a,b,false)
 const A=departure(a,aspect),B=departure(b,aspect)
 // Follow the entrance road from the porch through the real oak doorway.
 const enter=(p,q)=>[p,...passage('hall',aspect).slice(0,2).reverse(),q]
 if(a.room==='approach'&&axis(a)<199&&b.room==='hall')return enter(a,b)
 if(b.room==='approach'&&axis(b)<199&&a.room==='hall')return enter(b,a).reverse()
 if(a.lane&&a.lane===b.room){
  return [a,...passage(a.lane,aspect).filter(q=>q.station<a.station-.001).reverse(),b]
 }
 const arc=overflight(A.pop(),B.pop(),clearance)
 return [...A,...arc,...B.reverse()]
}

// Allocate travel time by apparent motion rather than world units. A few
// feet beside a doorway can fill the screen as much as a whole exterior wing.
function measure(a,b){
 const range=max(16,(a.range+b.range)/2)
 const indoors=a.room||a.lane||b.room||b.lane
 const move=a.eye.distanceTo(b.eye)/(indoors?min(150,25+range*.52):40+range*.83)
 const angle=hypot(turn(a.yaw,b.yaw),a.pitch-b.pitch)
 const swing=abs(a.door-b.door)
 const reveal=swing&&(axis(a)+axis(b))*.5>78?1.24:.32
 return hypot(move,(indoors?1.54:1.14)*angle,abs(a.fov-b.fov)*.024,
  abs(a.amount-b.amount)*.82,swing*reveal,abs(a.port-b.port)*.36,abs(a.opening-b.opening)*.007)
}
function resample(path,count){
 const time=[0]
 for(let i=1;i<path.length;i++)time.push(time.at(-1)+measure(path[i-1],path[i]))
 const distance=time.at(-1),frames=[path[0]]
 for(let j=1,i=1;j<count;j++){
  const pos=distance*j/count
  while(i<time.length-1&&time[i]<pos)i++
  frames.push(blend(path[i-1],path[i],(pos-time[i-1])/(time[i]-time[i-1]||1)))
 }
 frames.push(path.at(-1))
 return {frames,distance}
}
// Round joins between the long aerial path and short entry turns. A fixed
// window in visual distance preserves the exact destination and both ends.
function roundCorners(frames,radius){
 return frames.map((pose,i)=>{
  const k=min(radius,i,frames.length-1-i)
  if(!k)return pose
  const p={...pose,eye:new V()}
  for(const key of scalars)p[key]=0
  let angle=0
  for(let n=-k;n<=k;n++){
   const q=frames[i+n],w=(k+1-abs(n))/((k+1)*(k+1))
   p.eye.addScaledVector(q.eye,w)
   angle+=w*turn(pose.yaw,q.yaw)
   for(const key of scalars)p[key]+=w*q[key]
  }
  p.yaw+=angle
  return p
 })
}
const ease=t=>t<.22?t*t/.3432:t>.78?1-(1-t)**2/.3432:(t-.11)/.78
export function planFlight(start,goal,aspect,{focus=false,previous=null,guide=null,clearance=null}={}){
 // A new selection carries the existing velocity for a fraction of a second.
 // Coast along the already safe curve and ease to rest before turning away.
 const brake=previous?min(155,2*(previous.duration-previous.elapsed)):0
 const coast=u=>previous.at((previous.elapsed+brake*.5*u*(2-u))/previous.duration)
 const route=pathBetween(brake?coast(1):start,goal,aspect,focus,guide,clearance)
 const {frames,distance}=resample(route,320)
 const poses=roundCorners(frames,clamp(Math.round(60/(distance||1)),6,27))
 // A long walk followed by a turn shouldn't compress the turn when the
 // normal travel time reaches its cap. Bound the angular speed as well.
 let peak=0
 for(let i=1;i<poses.length;i++){
  const p=poses[i-1],q=poses[i]
  peak=max(peak,hypot(turn(p.yaw,q.yaw),q.pitch-p.pitch))
 }
 // Limit the fastest part of an orbit to 153 degrees per second, including
 // long interior routes that turn away from a close-up before climbing.
 const maxTurn=153*PI/180000
 const turnTime=peak*(poses.length-1)/(.78*maxTurn)
 const duration=brake+(focus?550:max(turnTime,clamp(775+distance*350,1100,6350)))
 function at(t){
  if(t<=0)return start
  if(t>=1)return goal
  const ms=t*duration
  if(ms<brake)return coast(ms/brake)
  const x=ease((ms-brake)/(duration-brake))*(poses.length-1),i=min(poses.length-2,Math.floor(x))
  return blend(poses[i],poses[i+1],x-i)
 }
 return {start,goal,duration,at}
}
