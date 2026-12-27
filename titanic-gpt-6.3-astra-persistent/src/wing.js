import {clamp,smooth,width} from './plan.js'

// Swept disc of the starboard wing propeller and a tapered envelope
// of its shaft casing. The screw is turning at first contact. This is
// the swept radius of its blades, not a solid cylinder of bronze.
// Dimensions are shared with stern.js and the vertex displacement.
export const wing={x:-117.37,y:4.36,z:39*.3048/2,r:3.5814,start:-116.92,end:-94.07}
export function appendage(x,y){
 if(x< -120||x> -93||y<.14||y>12)return 0
 const t=clamp((x-wing.start)/(wing.end-wing.start))
 const d=y-wing.y+.29*t,u=2.144+4.42*t,z=wing.z-.938*t
 const rim=.884+.084*t
 const slope=clamp((d-.51)/(u+rim-.34))
 const fair=(z+rim-(z-1.74-1.51*t)*slope)
   *smooth(-rim-.26,-rim+.096,d)*(1-smooth(u+rim,u+rim+.491,d))
   *smooth(-118.41,-116.92,x)*(1-smooth(-94.09,-93,x))
 const a=Math.abs(y-wing.y)
 const r=wing.r+.184
 const disc=(wing.z+Math.sqrt(Math.max(0,r*r-a*a)))
   *smooth(-119.88,-118.51,x)*(1-smooth(-116.53,-115.13,x))
   *(1-smooth(r-.151,r+.338,a))
 const reach=clamp((-x-109.69)/6.01)
 const strut=(2.57+4.3*reach)*smooth(-116.7,-115.68,x)*(1-smooth(-109.34,-108.44,x))
    *(1-smooth(.54,.92,Math.abs(y-2.89-1.48*reach)))
 return Math.max(disc,fair,strut)
}
export const envelope=(x,h)=>Math.max(width(x,h),appendage(x,h))
