import * as T from 'three'
import {foot,galleryFloor,hallAxes,locate,bentBridge} from './survey.js'
import {lens as cameraLens} from './travel.js'

// Use the regular orbit controls around a very small pivot for enclosed spaces.
// The mouse wheel adjusts the lens, so zooming does not push through a wall.
export function roomCamera(camera,controls,canvas,request){
 const keys=new Set(),dir=new T.Vector3()
 let room='',zoom=0,previous=0,time=0,modeFov=65
 function focus(fov){
  camera.fov=T.MathUtils.clamp(fov,15,101)
  controls.rotateSpeed=.348*camera.fov/65
  camera.updateProjectionMatrix();request()
 }
 function enter(name,fov=camera.fov){
  room=name||'';zoom=0;keys.clear()
  controls.enablePan=controls.enableZoom=!room
  controls.minDistance=room?.04:3;controls.maxDistance=room?.41:2750
  camera.near=room?.08:.7
  if(room){
   dir.copy(controls.target).sub(camera.position).normalize()
   controls.target.copy(camera.position).addScaledVector(dir,.12)
   controls.maxPolarAngle=Math.PI-.003
   modeFov=cameraLens(camera.aspect,room).fov
   focus(fov)
  }else{controls.rotateSpeed=.61;camera.updateProjectionMatrix()}
 }
 function lens(delta){zoom=T.MathUtils.clamp(zoom+delta,-1.35,1.35)}
 function step(){
  const now=performance.now(),dt=Math.min(.055,(now-time)/1000)
  time=now
  if(!room)return
  if(zoom!==0){
   const delta=zoom*(Math.abs(zoom)<.00035?1:.32)
   focus(camera.fov*Math.exp(delta))
   zoom-=delta
  }
  if(!keys.size)return
  const tgt=controls.target,forward=+keys.has('w')-keys.has('s'),lateral=+keys.has('d')-keys.has('a')
  camera.getWorldDirection(dir);dir.y=0;dir.normalize()
  const scale=dt*(keys.has('shift')?(room==='approach'?50:29):12)/Math.max(1,Math.hypot(forward,lateral))
  const x=tgt.x+(dir.x*forward-dir.z*lateral)*scale
  const z=tgt.z+(dir.z*forward+dir.x*lateral)*scale
  const y=tgt.y+(+keys.has('e')-keys.has('q'))*scale
  const before=tgt.clone(),limit=T.MathUtils.clamp
  if(room==='hall'){
   const [u,v]=hallAxes(x,z)
   const [a,b]=locate(limit(u,-62,72),limit(v,-15.37,15.37))
   tgt.set(a,limit(y,8.03,52.31),b)
  }else if(room==='approach'){
   // Walk the nave axis from the far abutment to the oak doors. Restrict the
   // width at the paired gatehouses. Carry eye height up the ten outer risers.
   const [a,b]=hallAxes(x,z),u=limit(a,80.1,600.3)
   const halfWidth=u>251?6.61:u>227?10.75:u>106?43.44:u>94?10.17:4.14
   const [X,Z]=locate(u,limit(b,-halfWidth,halfWidth))
   const grade=q=>q<88?galleryFloor:galleryFloor/11*limit(10-(q-93.9)/foot,0,10)
   const last=grade(hallAxes(tgt.x,tgt.z)[0])
   tgt.set(X,limit(y-last,2.38,12.62)+grade(u),Z)
  }else if(room==='stairs'){
   tgt.set(limit(x,808.61,867.39),limit(y,-6.03,171.87),limit(z,721.27,744.73))
  }else if(room==='observatory'){
   tgt.set(limit(x,820.87,845.31),limit(y,234.57,252.57),limit(z,425.66,444.38))
  }else{
   const [a,b,c]=bentBridge(limit((x-94)/372,.01,.983))
   tgt.set(a,limit(y,b+2.19,b+7.08),limit(z,c-3.32,c+3.32))
  }
  camera.position.add(dir.copy(tgt).sub(before));request()
 }
 function forwardTo(x,y){
  camera.updateMatrixWorld()
  dir.set(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(camera).sub(camera.position).normalize()
  return {eye:controls.target.clone().addScaledVector(dir,-.12),aim:controls.target.clone(),fov:camera.fov<modeFov*.6?modeFov:modeFov*.47}
 }
 addEventListener('keydown',e=>{
  if(!room||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return
  if(['w','a','s','d','e','q','shift'].includes(e.key.toLowerCase()))keys.add(e.key.toLowerCase())
 })
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 addEventListener('blur',()=>keys.clear())
 const distance=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)
 canvas.addEventListener('touchstart',e=>{previous=e.touches.length===2?distance(e.touches):0},{passive:true})
 canvas.addEventListener('touchmove',e=>{
  if(!room||e.touches.length!==2)return
  const d=distance(e.touches)
  if(previous&&d>0)focus(camera.fov*previous/d)
  previous=d
 },{passive:true})
 return {enter,step,lens,forwardTo,get active(){return !!room},get mode(){return room}}
}
