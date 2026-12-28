import {lakeLevel} from './survey.js'
const floor=lakeLevel+1.75
import * as T from 'three'

export function navigate(camera,controls,element,depthAt,request,rooms,focus){
 const dir=new T.Vector3(),aim=new T.Vector3(),cursor=new T.Vector2(),forward=new T.Vector3()
 let motion=0,locked=false,tx=0,ty=0
 function stop(){motion=0;locked=false}
 function pick(x,y){
  cursor.set(x/innerWidth,1-y/innerHeight)
  const d=depthAt(cursor)
  camera.updateMatrixWorld()
  camera.getWorldDirection(forward)
  dir.set(cursor.x*2-1,cursor.y*2-1,.5).unproject(camera).sub(camera.position).normalize()
  const radius=controls.getDistance()
  return Math.min(d,radius*1.64)/dir.dot(forward)
 }
 function zoom(e){
  if(e.ctrlKey&&e.deltaY===0)return
  e.preventDefault();e.stopImmediatePropagation()
  const speed=e.ctrlKey?.009:.0017,travel=e.deltaY*speed*(e.deltaMode===1?16:e.deltaMode===2?360:1)
  if(rooms.active)return rooms.lens(travel)
  if(!locked||Math.abs(tx-e.clientX)+Math.abs(ty-e.clientY)>5){
   tx=e.clientX;ty=e.clientY
   const d=pick(tx,ty)
   aim.copy(camera.position).addScaledVector(dir,d)
   locked=true
  }
  motion=T.MathUtils.clamp(motion+travel,-1.76,1.76)
  request()
 }
 function step(){
  let radius=controls.getDistance()
  controls.maxPolarAngle=Math.PI*.5+Math.asin(T.MathUtils.clamp((controls.target.y-floor)/radius,-.2,.61))
  if(motion===0)return false
  const amount=motion*(Math.abs(motion)<.00035?1:.31)
  motion-=amount
  const d=aim.distanceTo(camera.position)
  const factor=T.MathUtils.clamp(Math.exp(amount),Math.max(controls.minDistance/radius,Math.min(1,3.5/d)),controls.maxDistance/radius)
  let delta=dir.copy(aim).sub(camera.position).multiplyScalar(1-factor)
  if(camera.position.y+delta.y < floor)delta.y=floor-camera.position.y
  camera.position.add(delta)
  camera.getWorldDirection(forward)
  controls.target.copy(camera.position).addScaledVector(forward,radius*factor)
  controls.update();return true
 }
 // Preserve the same point during a pause and the return trip. Resampling
 // depth after a long zoom would magnify subpixel changes in the picked surface.
 element.addEventListener('wheel',zoom,{passive:false,capture:true})
 element.addEventListener('pointerdown',stop)
 addEventListener('resize',stop)
 document.querySelector('#depth').addEventListener('input',stop)
 element.addEventListener('dblclick',e=>{
  if(e.button!==0)return
  if(rooms.active)return focus(rooms.forwardTo(e.clientX,e.clientY))
  const d=pick(e.clientX,e.clientY)
  const newRange=T.MathUtils.clamp(d*.41,5,1250)
  const target=camera.position.clone().addScaledVector(dir,d)
  focus({eye:target.clone().addScaledVector(dir,-newRange),aim:target,fov:camera.fov})
 })
 return {step,stop}
}
