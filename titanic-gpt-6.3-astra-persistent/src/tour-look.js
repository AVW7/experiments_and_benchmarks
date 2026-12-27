import {clamp,mix,smooth,WL} from './plan.js'

// Mouse gestures operate on top of the moving camera. A change of
// station releases the old framing while accepting the next gesture,
// even if the same finger or mouse button stays down throughout.
export function tourLook(){
 const goal=new Float64Array(5),now=new Float64Array(5),previous=new Float64Array(5)
 const displayed=new Float64Array(5)
 let leg=-1,progress=1,active=false,settling=false
 function reset(){
   goal.fill(0);now.fill(0);previous.fill(0)
   displayed.fill(0);progress=1;leg=-1;active=settling=false
 }
 function turn(dx,dy){
   goal[0]-=.0057*dx
   goal[1]=clamp(goal[1]+.0055*dy,-1.4,1.4)
   settling=true
 }
 function pan(x,y){
   goal[3]=clamp(goal[3]-x,-1.2,1.2)
   goal[4]=clamp(goal[4]+y,-.79,.79)
   settling=true
 }
 function zoom(factor){
   goal[2]=clamp(goal[2]+Math.log(Math.max(.01,factor)),-2.2,1.36)
   settling=true
 }
 function apply(pose,shot,dt,hull=140){
   active=true
   if(leg!==shot.to){
     const depart=leg===shot.from&&shot.to!==shot.from
     previous.fill(0)
     if(depart){
       previous.set(displayed)
       // A completed orbit must never unwind through another full turn.
       previous[0]=Math.atan2(Math.sin(displayed[0]),Math.cos(displayed[0]))
     }
     now.fill(0);goal.fill(0)
     leg=shot.to;progress=shot.u
   }
   const alpha=1-Math.exp(-dt*23)
   const release=1-smooth(0,.69,shot.u)
   // Ease out any drag made on the way out. Gestures on arrival carry
   // into the new location. Pausing also pauses this release.
   const fade=Math.exp(-6.8*Math.max(0,shot.u-progress)*(1-smooth(.29,.86,shot.u)))
   progress=shot.u
   settling=false
   for(let i=0;i<goal.length;i++){
     goal[i]*=fade
     now[i]+=alpha*(goal[i]-now[i])
     if(Math.abs(goal[i]-now[i])>.000003)settling=true
     displayed[i]=now[i]+previous[i]*release
   }
   const [x,y,z,az,el,r]=pose
   // In a small room, turn about the eye so looking around never
   // orbits through the adjacent wall. Offshore, orbit the subject.
   const wide=smooth(22,72,r)
   // Hand off the angle actually visible in the outgoing view, even
   // after a long drag in a tight room or several complete orbits.
   const value=displayed
   value[0]=mix(.76*Math.tanh(now[0]/.76),now[0],wide)+previous[0]*release
   value[1]=mix(.43*Math.tanh(now[1]/.43),now[1],wide)+previous[1]*release
   const angle=az+value[0],up=clamp(el+value[1],-1.52,1.52)
   const scale=Math.exp(value[2]*wide)
   const radius=clamp(r*scale,.16,Math.max(930,r*2.9))
   const fixed=1-wide
   const a=angle-fixed*.61*Math.tanh(1.8*value[3])
   const e=clamp(up-fixed*.47*Math.tanh(2.1*value[4]),-1.53,1.53)
   const dx=(Math.sin(az)*Math.cos(el)*r-Math.sin(a)*Math.cos(e)*radius)*fixed
   const dy=(Math.sin(el)*r-Math.sin(e)*radius)*fixed
   const dz=(Math.cos(az)*Math.cos(el)*r-Math.cos(a)*Math.cos(e)*radius)*fixed
   const lateral=value[3]*radius*wide,vertical=value[4]*radius*wide
   const lens=Math.exp(-fixed*clamp(value[2],-1.04,.49))
   const out=[x+dx+lateral*Math.cos(angle)-vertical*Math.sin(angle)*Math.sin(up),
      y+dy+vertical*Math.cos(up),z+dz-lateral*Math.sin(angle)-vertical*Math.cos(angle)*Math.sin(up),a,e,radius]
   // A small tilt at a long radius can put the lens several metres
   // underwater. Ease the orbit down to wave height on surface shots.
   // Leave the guided dive at the ice, the cutaway and free orbit alone.
   const eyeY=out[1]+radius*Math.sin(e)
   const guideY=y+r*Math.sin(el)
   const start=Math.min(guideY,WL+2.6)
   const pad=start-WL-1.14
   if(pad>0&&eyeY<start&&hull>0&&wide>0){
     const weight=smooth(0,129,hull)*smooth(0,.34,pad)*smooth(0,.22,wide)
     const desired=start-pad*Math.tanh((start-eyeY)/pad)
     // When panning and zooming together the old pivot can be too
     // deep to reach the surface by changing just the camera pitch.
     const pivot=Math.max(out[1],desired-.99*radius)
     const tilt=Math.asin(clamp((desired-pivot)/radius,-1,1))
     out[1]=mix(out[1],pivot,weight)
     out[4]=mix(e,tilt,weight)
   }
   return {pose:out,lens}
 }
 return {turn,pan,zoom,apply,reset,get active(){return active},get moving(){return settling}}
}
