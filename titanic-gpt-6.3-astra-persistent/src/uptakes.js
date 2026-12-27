import * as T from 'three'
import {compartment} from './plan.js'
import {BRASS,CAST,STEEL} from './paint.js'

const soot=0x3c3b3a,iron=0x292929,strap=0x655549,lead=0x888173
// A sectional projection. Boiler rooms 1+2, 3+4, 5+6 each feed an
// uptake at their common bulkhead. The far branches are set further
// back so their curves clear the ones nearer to the centre of the duct.
export function uptake(q,r,x,j,n){
 if(q.macro)return
 const side=compartment(r.cx)%2===0?-1:1
 const order=side<0?j:n-1-j
 const w=r.w, h=r.h, riser=side*(w*.5-.991-order*.18)
 const z=-2.13-order*1.601
 const y=h-1.094-order*.187
 const k=Math.min(1.427,Math.abs(riser-x)*.37)
 const A=new T.Vector3(x,5.345,z)
 const path=new T.CatmullRomCurve3([A,new T.Vector3(x,y-k,z),
   new T.Vector3(x+side*k*.253,y-.276*k,z),
   new T.Vector3(x+side*k,y,z),
   new T.Vector3(riser-side*.51,y+.064,z),
   new T.Vector3(riser,h-.396,z),
   new T.Vector3(riser,h+.027,z)])
 const rad=order===0?.633:.586
 if(q.coarse){
   // The breeching narrows as the gases leave the smokebox.
   q.cyl(x,5.175,-3.74,1.78,1.746,soot,CAST,12,null,.561,1.291)
   q.cyl(x,5.118,-3.74,1.358,.192,strap,STEEL,12,null,1,1.397)
   q.rod([x,5.213,-3.74],[x,5.911,z],.994,soot,CAST,12,.68)
   q.cyl(x,5.968,z,rad+.124,.354,iron,CAST,12,null,.92)
   const curve=new T.TubeGeometry(path,12,rad,12,false)
   q.put(curve,0,0,0,1,1,1,order%2?0x504c49:0x454443,CAST)
   for(let u of [.31,.773]){
     const p=path.getPointAt(u),d=path.getTangentAt(u).multiplyScalar(.072)
     q.rod(p.clone().sub(d).toArray(),p.add(d).toArray(),rad+.056,strap,STEEL,12)
   }
   for(let a of [-1,1]){
     q.rod([x+a*1.091,5.252,-1.751],[x+a*1.091,h,-1.751],.051,iron,STEEL,5)
   }
   q.cyl(x,6.126,z,rad+.102,.127,0x78553b,BRASS,12)
 }
 if(q.detail===1){
   for(let u of [.19,.426,.515,.592,.913]){
     let p=path.getPointAt(u),d=path.getTangentAt(u).multiplyScalar(.022)
     q.rod(p.clone().sub(d).toArray(),p.add(d).toArray(),rad+.019,0x53483e,STEEL,15)
   }
   for(let m=0;m<16;m++){
     const a=m*Math.PI/8
     q.cyl(x+(rad+.057)*Math.cos(a),6.12,z+(rad+.057)*Math.sin(a),.038,.178,lead,STEEL,6)
   }
   for(let a of [-1,1]){
    let u=x+a*1.091
    q.cyl(u,h-.415,-1.751,.074,.233,lead,STEEL,6)
    q.cyl(u,5.85,-1.751,.083,.592,strap,STEEL,6)
    q.rod([u,h-.225,-2.66],[u,h-.803,-1.751],.041,lead,STEEL)
    q.box(u,h-.153,-1.751,.363,.129,.439,iron,STEEL)
   }
 }
}
