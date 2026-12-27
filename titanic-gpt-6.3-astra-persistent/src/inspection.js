import * as T from 'three'
import {aperture,firstOpen} from './contact.js'
import {fault} from './plating.js'
import {width,clamp,mix} from './plan.js'
import {areas} from './flood.js'
import {uniforms,inspectionLayer} from './kit.js'
import {impact} from './voyage.js'

// The sectional camera omits the obstructing ice. Its plate, rivets,
// debris and inflow use the live simulation, including during a seek.
const faults=new Map()
function profile(i){
 if(!faults.has(i))faults.set(i,fault(i))
 return faults.get(i)
}
export function majorJoint(mask){
 let which=firstOpen(mask)
 for(let i=which+1;i<16;i++)if((mask>>i&1)&&areas[i]>areas[which])which=i
 return which
}
export function jointOnScreen(s){
 const i=firstOpen(s.mask),j=majorJoint(s.mask)
 return i===j||s.seconds<s.sim.plan.hit[j]-.31?i:j
}
export function jointPose(i,aspect,amount=1){
 const f=profile(i),mid=f.rows[40],x=mid.x,y=mid.y
 const slope=(width(x+.4,y)-width(x-.4,y))/.8
 const full=width(x,y)
 const angle=-Math.atan(slope)+.356
 const el=-.182
 const z=full-(.69*f.maxDent-.022)*amount
 const radius=(.736+1.23*Math.sqrt(areas[i]))*mix(1.32,1,amount)
 return [x,y,z,angle,el,radius*clamp(1.11/aspect,1,1.76)]
}
export const replayLength=6,replayContact=.13,replayOpen=.78
export function inspectionCue(inspection){
 if(!inspection)return null
 return {i:inspection.i,time:inspection.phase*replayLength,since:(inspection.phase-replayContact)*replayLength}
}
export function jointTime(plan,i,phase){
 const t=plan.hit[i],dt=plan.duration[i]
 if(phase<replayContact)return t-(replayContact-phase)*2.35
 if(phase>replayOpen)return t+dt+(phase-replayOpen)*3.7
 return t+dt*clamp((phase-replayContact)/(replayOpen-replayContact))
}
export function replayFrame(trip,i,phase){
 const seconds=jointTime(trip.sim.plan,i,phase)
 return seconds<=0?impact+seconds:trip.screenTime(seconds)
}

// Render a second view into the same WebGL canvas. The exterior camera
// still sees the entire iceberg. Scope the inspection uniforms to this
// draw so the voyage can resume from exactly the same frame.
export function closeUp(renderer){
 const camera=new T.PerspectiveCamera(34,2,.005,32)
 camera.layers.set(inspectionLayer)
 const localEye=new T.Vector3(),aim=new T.Vector3()
 const saveEye=new T.Vector3(),saveHull=new T.Vector3(),saveLens=new T.Vector4()
 const view=new T.Vector4(),scissor=new T.Vector4(),clear=new T.Color()
 return (scene,group,s,i,rect)=>{
   if(rect.width<2||rect.height<2)return
   const u=uniforms
   const [x,y,z,a,e,r]=jointPose(i,rect.width/rect.height,aperture(i,s.seconds,s.sim.plan))
   aim.set(x,y,z)
   localEye.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(r).add(aim)
   camera.position.copy(localEye).applyMatrix4(group.matrixWorld)
   camera.up.set(0,1,0).transformDirection(group.matrixWorld)
   camera.lookAt(aim.applyMatrix4(group.matrixWorld))
   camera.aspect=rect.width/rect.height
   camera.updateProjectionMatrix()
   saveEye.copy(u.eye.value);saveHull.copy(u.hullEye.value);saveLens.copy(u.waterLens.value)
   const cut=u.reveal.value,end=u.endCut.value,d=u.viewRadius.value,h=u.pixelHeight.value
   renderer.getViewport(view);renderer.getScissor(scissor);renderer.getClearColor(clear)
   const alpha=renderer.getClearAlpha(),enabled=renderer.getScissorTest()
   const yy=innerHeight-rect.bottom
   u.eye.value.copy(camera.position);u.hullEye.value.copy(localEye)
   u.waterLens.value.set(-1,1/h,s.t,1)
   u.reveal.value=140;u.endCut.value=129;u.viewRadius.value=r
   u.pixelHeight.value=rect.height*renderer.getPixelRatio()
   renderer.setClearColor(0x031018,1)
   renderer.setViewport(rect.left,yy,rect.width,rect.height)
   renderer.setScissor(rect.left,yy,rect.width,rect.height)
   renderer.setScissorTest(true)
   renderer.render(scene,camera)
   renderer.setScissorTest(enabled);renderer.setScissor(scissor);renderer.setViewport(view)
   renderer.setClearColor(clear,alpha)
   u.eye.value.copy(saveEye);u.hullEye.value.copy(saveHull);u.waterLens.value.copy(saveLens)
   u.reveal.value=cut;u.endCut.value=end;u.viewRadius.value=d;u.pixelHeight.value=h
 }
}
