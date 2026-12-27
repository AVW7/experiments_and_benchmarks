import {BoxGeometry,Vector3,BufferGeometry,Float32BufferAttribute} from 'three'
import {FABRIC,WOOL,TICKING} from './paint.js'

// Rounded hems and the puckering of stuffed fabric. Share the moulds
// between bunks and the divans rather than tessellating each item.
const moulds=new Map()
function mould(a,b,d,soft){
 const key=[a,b,d,soft].join(',')
 if(moulds.has(key))return moulds.get(key)
 const base=new BoxGeometry(a,b,d,soft?12:6,4,soft?10:6)
 const pos=base.attributes.position,normal=base.attributes.normal
 const radius=Math.min(a,b,d)*(soft?.46:.335)
 const bound=new Vector3(a/2-radius,b/2-radius,d/2-radius)
 const lo=bound.clone().negate(),core=new Vector3(),n=new Vector3(),p=new Vector3()
 for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i)
   let x=p.x*2/a,z=p.z*2/d,y=p.y*2/b
   core.copy(p).clamp(lo,bound)
   n.subVectors(p,core).normalize()
   p.copy(core).addScaledVector(n,radius)
   const ex=Math.max(0,1-x*x),ez=Math.max(0,1-z*z)
   const u=Math.pow(ex*ez,.63)
   if(soft){
     let crease=Math.sin(x*19+z*4.3+.19)*Math.abs(z)**5+Math.sin(z*23-x*7.5)*Math.abs(x)**5
     p.y+=b*y*(u*.18+.041*crease)
     p.z+=.074*b*Math.sin(x*8.6+y*3)*z*z
     n.x+=.18*x*ez+.045*crease
     n.z+=.13*z*ex+.029*crease
   }else{
     p.y+=.021*b*y*u
   }
   n.normalize()
   pos.setXYZ(i,p.x,p.y,p.z)
   normal.setXYZ(i,n.x,n.y,n.z)
 }
 moulds.set(key,base)
 return base
}
export function cushion(q,x,y,z,a,b,d,color,kind=FABRIC,rot=null,soft=true){
 q.put(mould(a,b,d,soft),x,y,z,1,1,1,color,kind,rot)
}

// A fabric surface with an irregular outline. Normals are shared across
// the folds, even at the turn where a cover hangs over the mattress.
export function drape(q,u,v,point,c,k=FABRIC){
 const indices=[],xyz=[]
 for(let j=0;j<=v;j++)for(let i=0;i<=u;i++){
   const n=j*(u+1)+i
   xyz.push(...point(i/u,j/v))
   if(i&&j)indices.push(n-u-2,n-1,n,n-u-2,n,n-u-1)
 }
 const g=new BufferGeometry()
 g.setAttribute('position',new Float32BufferAttribute(xyz,3))
 g.setIndex(indices);g.computeVertexNormals()
 q.put(g,0,0,0,1,1,1,c,k)
}
const white=0xf5ead5
export function bedding(q,x,y,z,w,l,c,bunk=false,checks=false){
 const count=w>1.33?2:1,a=w/count
 const pillowZ=z-l*.328
 const offsets=j=>x+(j-(count-1)*.5)*a
 if(q.coarse){
   // Cores sit inside the high-detail textiles, with a solid underside
   // so there is no gap under either mattress when viewed from below.
   q.box(x,y+.508,z,w-.044,.138,l-.068,white,FABRIC)
   q.box(x,y+.598,z+l*.115,w-.012,.071,l*.664,c,FABRIC)
   for(let j=0;j<count;j++)q.box(offsets(j),y+.657,pillowZ,a*.68,.128,.33,checks?0xabaaa0:white,FABRIC)
   return
 }
 if(q.detail!==1)return
 const phase=x*3.26+1.97*y+z*.376
 cushion(q,x,y+.529,z,w+.006,.178,l-.018,white,FABRIC,null,false)
 for(let j=0;j<count;j++){
   const angle=phase+j*1.91
   cushion(q,offsets(j),y+.69,pillowZ,a*.907,.188,.49,white,checks?TICKING:FABRIC,
     [.107+.038*Math.cos(angle),.053*Math.sin(angle),.029*Math.cos(angle*1.81)])
 }
 const cover=(a,b,raise,colour,n,wool)=>{
   drape(q,20,n,(s,t)=>{
     const u=(s-.5)*2,at=a+(b-a)*t
     const bulge=Math.abs(u)
     const turn=Math.max(0,(bulge-.79)/.21)
     const phi=Math.min(1,turn*2.0)*Math.PI*.5
     const side=Math.min(bulge/.79,1)*(w*.5-.045)+Math.sin(phi)*.064
     const along=(at-.213)*l
     const fold=.014*Math.cos(u*11+at*2+phase)+.007*Math.cos(phase-u*21+at*11)
     const sag=.027*(1-Math.cos(phi))+(bunk?.136:.233)*turn*turn
     const toe=(Math.max(0,(at-.616)*12))**2*.037
     const rumple=fold*(.5+.4*Math.cos(6*at+phase))+.009*Math.cos(phase+4*u+9*at)
     const roll=.019*Math.cos(turn*2.6+at*25)*turn
     return [x+Math.sign(u)*(side+roll),y+.672+raise+rumple-sag-toe,
       z+along+.019*Math.sin(u*2.7+phase)+fold*.49]
   },colour,wool?WOOL:FABRIC)
 }
 cover(.0,.693,0,c,20,true)
 cover(-.047,.077,.013,white,5,false)
 // Fold back the clean top sheet, complete with a sewn border.
 cover(.058,.065,.017,bunk?0xb8ab91:0xc19a66,1,false)
 for(const [origin,width] of [[.532,.009],[.553,.022],[.588,.009]]){
   cover(origin,origin+width,.005,bunk?0xd5c6ab:0xc7a16c,1,false)
 }
 // Fold the foot end down into the angle behind the retaining board.
 drape(q,16,4,(s,t)=>{
   let u=s*2-1
   return [x+u*(w*.5-.008),y+.639-.199*t+.012*Math.sin(8*u+phase),z+l*.472+.02*Math.sin(3.14*t)]
 },c,WOOL)
}
