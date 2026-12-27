import * as T from 'three'
// Only submerged plating, spray and detached pieces in the inspection lens.
export const inspectionLayer=2
export const TAU=Math.PI*2
export function rng(s=813){return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
export const uniforms={down:{value:new T.Vector4()},rupture:{value:new T.Vector3()},bodyOffsets:{value:new T.Vector4()},waterLens:{value:new T.Vector4(1,1,0,0)},elapsed:{value:0},tears:{value:new Float32Array(16)},pixelHeight:{value:810},hullEye:{value:new T.Vector3()},helmsman:{value:new T.Matrix4()},course:{value:new T.Matrix4()},courseInverse:{value:new T.Matrix4()},contactPoint:{value:new T.Vector4()},hullInverse:{value:new T.Matrix4()},clockHands:{value:new T.Vector2()},iceAt:{value:new T.Vector2(10000,10000)},iceGlow:{value:0},slope:{value:0},slip:{value:[0,0,0,0]},viewRadius:{value:200},turn:{value:0},generatorTime:{value:0},folio:{value:null},reveal:{value:0},innerCut:{value:0},endCut:{value:129},power:{value:1},tick:{value:0},seaLevel:{value:10.54},eye:{value:new T.Vector3()}}
import {vertexShader,fragmentShader} from './paint.js'
Object.assign(uniforms,{section:{value:0},blackout:{value:0}})
const cube=new T.BoxGeometry(1,1,1),geo=new Map()
function primitive(key,make){if(!geo.has(key))geo.set(key,make());return geo.get(key)}
const normal=new T.Matrix3(),m=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),e=new T.Euler(),tmp=new T.Vector3()
export class Kit{
 constructor(open=false){this.open=open;this.buf=[];this.ids=[];this.root=new T.Matrix4();this.reflected=true}
 put(g,x,y,z,a,b,d,color,k=0,rot){
   if(!a||!b||!d)return
   if(rot?.isQuaternion)q.copy(rot);else if(rot)q.setFromEuler(e.set(...rot));else q.identity()
   m.compose(tmp.set(x,y,z),q,v.set(a,b,d)).premultiply(this.root)
   normal.getNormalMatrix(m)
   let P=g.attributes.position,N=g.attributes.normal,i0=this.buf.length/10
   const R=(color>>16)/255,G=((color>>8)&255)/255,B=(color&255)/255
   for(let i=0;i<P.count;i++){
     v.fromBufferAttribute(P,i).applyMatrix4(m);tmp.fromBufferAttribute(N,i).applyMatrix3(normal).normalize()
     this.buf.push(v.x,v.y,v.z,tmp.x,tmp.y,tmp.z,R,G,B,k)
   }
   if(g.index)for(let j of g.index.array)this.ids.push(i0+j)
   else for(let j=0;j<P.count;j++)this.ids.push(i0+j)
 }
 box(x,y,z,a,b,d,color,k=0,rot){this.put(cube,x,y,z,a,b,d,color,k,rot)}
 cyl(x,y,z,r,h,color,k=0,sides=12,rot,top=1,depth=1){
   this.put(primitive('c'+sides+'_'+top,()=>new T.CylinderGeometry(top,1,1,sides)),x,y,z,r,h,depth*r,color,k,rot)
 }
 ball(x,y,z,a,b,d,color,k=0,s=10,rot){
   this.put(primitive('b'+s,()=>new T.SphereGeometry(1,s,Math.max(4,Math.floor(s*.6)))),x,y,z,a,b,d,color,k,rot)
 }
 rod(A,B,r,c,k=0,s=5,r2=1){
   let [x,y,z]=A,[a,b,d]=B
   const dir=new T.Vector3(a-x,b-y,d-z),len=dir.length()
   this.cyl((a+x)/2,(b+y)/2,(d+z)/2,r,len,c,k,s,new T.Quaternion().setFromUnitVectors(up,dir.normalize()),r2)
 }
 torus(x,y,z,r,tube,col,k=0,rot,seg=16,sides=5){
   const f=(tube/r).toFixed(3)
   this.put(primitive('r'+seg+'_'+sides+'_'+f,()=>new T.TorusGeometry(1,+f,sides,seg)),x,y,z,r,r,r,col,k,rot)
 }
 local(x,y,z,rot,fn,scale=1){
   let previous=this.root
   this.root=previous.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...rot)),new T.Vector3(scale,scale,scale)))
   fn();this.root=previous
 }
 chain(pts,r,c,k=0,s=5){
   for(let i=1;i<pts.length;i++)this.rod(pts[i-1],pts[i],r,c,k,s)
 }
 quad(A,B,C,D,col,k=0){
   if(this.root.elements[12]||this.root.elements[13]||this.root.elements[14]||this.root.elements[0]!==1||this.root.elements[5]!==1||this.root.elements[10]!==1){
     ;[A,B,C,D]=[A,B,C,D].map(pt=>new T.Vector3(...pt).applyMatrix4(this.root).toArray())
   }
   const a=new T.Vector3(...A),n=new T.Vector3(...B).sub(a).cross(new T.Vector3(...C).sub(a)).normalize()
   let j=this.buf.length/10
   for(let pt of [A,B,C,D])this.buf.push(...pt,n.x,n.y,n.z,(col>>16)/255,((col>>8)&255)/255,(col&255)/255,k)
   this.ids.push(j,j+1,j+2,j,j+2,j+3)
 }
 mesh(group,material){
   const g=new T.BufferGeometry(),b=new T.InterleavedBuffer(new Float32Array(this.buf),10)
   for(const [name,s,i] of [['position',3,0],['normal',3,3],['tint',4,6]])g.setAttribute(name,new T.InterleavedBufferAttribute(b,s,i))
   g.setIndex(this.ids);this.buf=[];this.ids=[]
   const out=new T.Mesh(g,material||new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,uniforms,defines:this.open?{OPEN:1}:{}}));if(this.reflected)out.layers.enable(1);group.add(out);return out
 }
}
