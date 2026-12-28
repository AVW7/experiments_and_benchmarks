import {frame,lens,planFlight,preset,targetOf} from './travel.js'
import {views,route} from './views.js'
import {lakeLevel} from './survey.js'

// One owner of the live camera at a time. On an interruption the manual
// controls inherit exactly the position, viewing direction and lens on screen.
export function director({camera,controls,canvas,rooms,ui,request,stop,guide,clearance}){
 const depth=document.querySelector('#depth')
 // The selected stop is independent of the room or cut plane under the
 // camera. Crossing the Great Hall door must never rewind the itinerary.
 let current=0,context=0,pose,flight,selection,fade
 let queued=0,resumeAt=0
 const readDepth=p=>p.cut===views[context][5]?+depth.value/1000:p.depth

 function live(){
  if(flight)return pose
  const p=frame(camera.position.clone(),controls.target,camera.fov,{
   near:camera.near,room:rooms.mode,cut:pose.cut,depth:readDepth(pose),
   amount:pose.amount,lane:pose.lane,station:pose.station,door:pose.door,port:pose.port,opening:pose.opening
  })
  if(p.room)p.range=pose.range
  return p
 }
 function place(p){
  pose=p
  camera.position.copy(p.eye)
  controls.target.copy(targetOf(p))
  camera.lookAt(controls.target)
  camera.fov=p.fov;camera.near=p.near
  camera.updateProjectionMatrix()
  ui.compass(p.yaw)
  request()
 }
 function release(p){
  flight=null
  if(queued)resumeAt=performance.now()+650
  place(p)
  controls.enabled=true
  controls.maxPolarAngle=Math.PI*.71
  rooms.enter(p.room,p.fov)
  camera.near=p.near
  camera.updateProjectionMatrix()
  controls.update()
  ui.approach()
 }
 function start(from,to,focus=false){
  stop();fade=null
  if(!from||from.eye.distanceToSquared(to.eye)<1e-9&&
     targetOf(from).distanceToSquared(targetOf(to))<1e-9&&
     Math.abs(from.fov-to.fov)<.001&&from.cut===to.cut&&from.depth===to.depth){
   release(to)
   return
  }
  // Flush any inertial pan/rotation on the old pivot. place() restores the
  // actual rendered pose before any new frame is drawn.
  if(!flight){
   controls.enableDamping=false;controls.update();controls.enableDamping=true
  }
  controls.enabled=false
  place(from)
  flight={...planFlight(from,to,camera.aspect,{focus,previous:flight,guide,clearance}),last:performance.now(),elapsed:0,focus}
 }
 function setView(i,custom,remaining=0){
  const id=Number.isSafeInteger(i)?(i%views.length+views.length)%views.length:0
  queued=remaining
  const from=pose?live():null
  const goal=preset(id,camera.aspect,custom)
  if(flight&&id===current&&goal.eye.distanceToSquared(flight.goal.eye)<1e-8&&!flight.focus){
   ui.close();ui.arrows(current,queued)
   return
  }
  current=context=id;selection=custom
  ui.display(id,context,queued)
  start(from,goal)
  ui.approach(goal.eye)
 }
 // Keep one step for every deliberate press, even if the previous flight
 // is still in progress. Opposite presses undo pending steps. An explicit
 // selection from the map or menu still redirects immediately.
 function increment(direction){
  const index=route.indexOf(current)
  const end=index+queued+direction
  if(end<0||end>=route.length)return
  if(flight||queued){
   queued=end-index
   ui.close();ui.arrows(current,queued)
  }else setView(route[end])
 }
 function focus({eye,aim,fov}){
  const from=live()
  const to={...from,...frame(eye,aim,fov),room:from.room,near:from.near,
   cut:from.cut,depth:from.depth,amount:from.amount,door:from.door,port:from.port,opening:from.opening,
   lane:from.lane,station:from.station}
  if(from.room)to.range=from.range
  start(from,to,true)
 }
 function cancel(){
  if(queued){queued=0;ui.arrows(current,0)}
  if(!flight)return
  const p={...pose,depth:readDepth(pose)}
  if(p.room==='approach'&&p.eye.y>13)p.room=''
  const cut=p.amount>=.5?p.cut:0
  if(p.opening>0||p.amount>0&&p.amount<1)fade={from:p.amount,to:+!!cut,time:performance.now(),opening:p.opening}
  else p.cut=cut
  // If a drag takes over before entering, keep the outside controls and
  // entry button. The user can then finish entering without leaving first.
  const outside={13:2,14:10,16:8,18:4,19:2,20:4,21:5}
  const id=p.room?views.findIndex(v=>v[4]===p.room):cut?views.findIndex(v=>v[5]===cut):outside[current]??current
  if(id!==context){context=id;ui.display(current,context,0)}
  if(p.cut)depth.value=p.depth*1000
  release(p)
 }
 function resize(previous){
  if(!pose)return
  if(flight){
   if(!flight.focus)start(pose,preset(current,camera.aspect,selection))
   else if(!flight.goal.room){
    const old=lens(previous,'',pose.cut),next=lens(camera.aspect,'',pose.cut)
    const to={...flight.goal,fov:next.fov}
    const aim=targetOf(to)
    to.range*=next.fit/old.fit
    to.eye=to.eye.clone().sub(aim).multiplyScalar(next.fit/old.fit).add(aim)
    to.eye.y=Math.max(lakeLevel+1.76,to.eye.y)
    start(pose,to,true)
   }
   return
  }
  if(!rooms.active){
   const old=lens(previous,'',pose.cut),next=lens(camera.aspect,'',pose.cut)
   camera.fov=next.fov
   camera.position.sub(controls.target).multiplyScalar(next.fit/old.fit).add(controls.target)
   camera.position.y=Math.max(lakeLevel+1.76,camera.position.y)
  }
 }
 function step(){
  const now=performance.now()
  if(!flight&&queued&&now>=resumeAt&&!document.hidden&&!document.querySelector('dialog[open]')){
   const step=Math.sign(queued)
   setView(route[route.indexOf(current)+step],undefined,queued-step)
  }
  if(fade){
   const t=Math.min(1,(now-fade.time)/210)
   pose.opening=fade.opening*(1-t)
   pose.amount=fade.from+(fade.to-fade.from)*t*t*(3-2*t)
   if(t>=1){if(!fade.to)pose.cut=0;fade=null}
   request()
  }
  if(!flight)return false
  // Don't skip the remainder of the trip when returning from a hidden tab.
  flight.elapsed+=Math.min(now-flight.last,50)
  flight.last=now
  const t=flight.elapsed/flight.duration
  if(t>=1)release(flight.goal)
  else place(flight.at(t))
  return true
 }
 for(const type of ['pointerdown','wheel'])canvas.addEventListener(type,cancel,{capture:true,passive:true})
 addEventListener('keydown',event=>{
  if((!flight&&!queued)||event.metaKey||event.altKey||event.ctrlKey||document.querySelector('dialog[open]'))return
  if(['escape','w','a','s','d','q','e'].includes(event.key.toLowerCase()))cancel()
 },true)
 return {setView,increment,focus,step,resize,get current(){return current},get queued(){return queued},get flight(){return flight},get pose(){return pose},
  get depth(){return readDepth(pose)}}
}
