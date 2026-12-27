import * as T from 'three'
import {STACK,FUNNEL_RIM,GOLD,FORGING,CABLE,IRON} from './paint.js'
import {deckY} from './plan.js'

export const funnels=[52.28,19.46,-13.36,-46.18]
const white=0xefe8de,cream=0xd6a05f,flax=0x89654b,tan=0xeaba6f,bronze=0xaf712e,iron=0x34353b,coal=0x15161c
const sides=[-1,1],R=Math.PI/2
// 24 ft 6 in by 19 ft elliptical shell. The top edge is open and
// the inner smoke liner descends below the cap band.
const a=24.5*.3048*.5,b=19*.3048*.5,h=20.312
const wall=new T.CylinderGeometry(1,1,1,60,1,true)
function shell(q,lo,hi,r,c,k){
 q.put(wall,0,(lo+hi)*.5,0,a+r,hi-lo,b+r,c,k)
}
function rim(q,y,r,size,c,k){
 q.local(0,y,0,[0,0,0],()=>{
   q.root.scale(new T.Vector3(1,1,(b+r)/(a+r)))
   q.torus(0,0,0,a+r,size,c,k,[R,0,0],48,4)
 })
}
export function stack(q,x,j,stays=q){
 const y=deckY(9,x)+.61
 q.local(x,y,0,[0,0,.148],()=>{
  shell(q,.61,h-4.31,0,0xf9b663,STACK)
  shell(q,h-4.34,h,.014,coal,FUNNEL_RIM)
  shell(q,h-3.7,h,-.179,0x0f1013,0)
  q.cyl(0,h-3.38,0,a-.09,.035,0x010307,0,48,null,1,b/a)
  for(let [level,r,size,c,k] of [[h,.01,.104,iron,FORGING],[h,-.135,.086,coal,FORGING],[h-.24,.019,.039,coal,FORGING],[h-4.329,.025,.054,iron,FORGING],[h-4.507,.012,.035,bronze,GOLD],[2.06,.05,.081,bronze,GOLD]]){
   rim(q,level,r,size,c,k)
  }
  // Under the projecting fairing the boiler-house roof is continuous.
  shell(q,.621,2.27,.132,0xb48755,FORGING)
  rim(q,2.295,.177,.116,cream,GOLD)
  for(let side of sides){
   let f=a*side
   q.cyl(f+.188*side,9.37,0,.169,16.15,0xc69352,GOLD,12)
   q.cyl(f+.188*side,17.328,0,.248,.218,iron,FORGING,12)
   for(let l=0;l<6;l++){
    let level=3.294+l*2.341
    q.box(f,level,0,.507,.153,.608,0x6e5334,GOLD)
    q.cyl(f+.188*side,level,0,.201,.228,bronze,GOLD,10)
   }
   for(let k=1;k<=4;k++){
     let y=h-4.246-k*.648
     q.cyl(f+.188*side,y,0,.178,.052,0x433935,IRON,12)
   }
  }
  // The vertical ascent is on the forward face, beside the steam pipe.
  for(let k of sides)q.cyl(a+.16,9.41,-.709+.246*k,.036,14.26,bronze,GOLD,6)
  for(let k=0;k<=40;k++){
    let y=2.518+.347*k
    q.rod([a+.161,y,-.978],[a+.161,y,-.439],.023,0xc3924d,GOLD,5)
    if(k%8===0)q.rod([a+.18,y,-.703],[a-.157,y,-.703],.054,0x785738,GOLD,5)
  }
  // Steam whistle group with three different resonators and a supply chest.
  q.box(a+.251,h-4.09,0,.894,.132,2.535,0x503931,IRON)
  q.box(a+.311,h-3.946,0,.558,.193,1.79,0xaa773b,GOLD)
  for(let u of sides)q.rod([a-.155,h-4.78,u*.84],[a+.589,h-4.11,u*.89],.062,bronze,IRON)
  for(let k=-1;k<=1;k++){
   const y=h-3.86,x=a+.324,z=k*.524,l=1.288-.281*k
   q.cyl(x,y+.308,z,.101,.733,0xe6ae5b,GOLD,10)
   q.cyl(x,y+.581,z,.166,.179,0xe5ab52,GOLD,10,null,1.286)
   q.cyl(x,y+.719,z,.165,.135,coal,IRON,10)
   q.cyl(x,y+.79+l*.5,z,.218,l,0xc99447,GOLD,12)
   q.cyl(x,y+.83+l,z,.237,.103,tan,GOLD,12,null,.844)
   q.cyl(x,y+.793,z,.236,.081,bronze,GOLD,12)
  }
  if(j===3){
    // The fourth casing exhausted ventilation and galley air.
    for(let k=-2;k<=2;k++){
     let d=k*1.14
     q.box(d,h-.58,0,.134,.14,2*b*Math.sqrt(1-(d/a)**2),iron,FORGING)
    }
  }
 })
 q=stays
 // Six shrouds each side. Carry the end load into a seated eye and a
 // short bright turnbuckle, rather than stopping the cable in midair.
 for(let s of sides)for(let k of sides)for(let u=0;u<3;u++){
   const theta=k*(.197+.316*u)
   let dx=a*Math.sin(theta),dz=b*Math.cos(theta)
   let from=[x+dx*.989-.14746*(h-4.535),y+.14746*dx+.98907*(h-4.535),s*(dz+.018)]
   const end=x+k*(5.48+u*3.196),z=s*(8.232+u*.503)
   const to=[end,deckY(9,end)+.25,z]
   let lower=from.map((p,i)=>.09*p+.91*to[i])
   q.ball(...from,.104,.136,.088,bronze,IRON,6)
   q.rod(from,lower,.03,0x504634,CABLE,4)
   q.rod(lower,to,.046,iron,FORGING,5)
   q.ball(...lower,.072,.111,.08,flax,IRON,6)
   q.cyl(end,to[1]-.121,z,.119,.268,white,0,6)
 }
}
