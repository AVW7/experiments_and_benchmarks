import {deckY,width,mix} from './plan.js'

// Match the nineteen straight runs of planking and rail on the forward well.
export const spans=19,run=(96.45-76.2)/spans
export function deckSurface(x){
 const u=(x-76.2)/run
 const left=76.2+run*Math.floor(u)
 return mix(deckY(6,left),deckY(6,left+run),u-Math.floor(u))
}

// The final straight length of each shroud, from its lower eye to the
// last bend of the line. Shared by the rope, rigging screws and ice paths.
export const stays=[0,1,2].map(j=>{
 const x=94.1-(5.8+2.3*j),y=deckSurface(x),z=width(x,y)-.62
 const h=40.6-10.95+.19*j,dy=deckY(6,94.1)+h-y-3*.19
 const dx=(94.1-h*.141-x)/dy,dz=(.27-z)/dy
 return {x,y,z,dx,dz,point:(t,s=1)=>[x+t*dx,y+t,(z+t*dz)*s]}
})
