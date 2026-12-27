import * as T from 'three'

const transform=new T.Matrix4(),frustum=new T.Frustum()
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()

// A bulkhead can be far outside a cabin shot even when the hull's
// bounding sphere fills the screen. Group static faces in longitudinal
// strips, then draw a single interval of the index buffer per camera.
// Actual triangle extents keep long mast stays and railings visible.
export function strips(mesh,step=8){
 const g=mesh.geometry,P=g.attributes.position,I=g.index.array
 const blocks=new Map()
 for(let j=0;j<I.length;j+=3){
   a.fromBufferAttribute(P,I[j])
   b.fromBufferAttribute(P,I[j+1])
   c.fromBufferAttribute(P,I[j+2])
   const station=Math.floor((a.x+b.x+c.x)/(3*step))
   if(!blocks.has(station))blocks.set(station,{station,box:new T.Box3(),ids:[]})
   const entry=blocks.get(station)
   entry.box.expandByPoint(a).expandByPoint(b).expandByPoint(c)
   entry.ids.push(I[j],I[j+1],I[j+2])
 }
 const sections=Array.from(blocks.values()).sort((a,b)=>a.station-b.station)
 let next=0
 for(const s of sections){
   s.start=next
   I.set(s.ids,next)
   next+=s.ids.length
   s.end=next
   delete s.ids
 }
 mesh.onBeforeRender=function(_engine,_scene,camera,_geo,mat){
   transform.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(this.matrixWorld)
   frustum.setFromProjectionMatrix(transform)
   let lo=I.length,hi=0
   const inFront=mat.defines?.OPEN&&mat.uniforms.mirror.value<.5
   const cut=mat.uniforms.reveal.value
   for(const {start,end,box} of sections){
     if(inFront&&box.min.x>-118&&box.max.x<112&&box.min.y>1.03&&box.min.z>=-.0001&&box.min.x>cut&&box.max.x<mat.uniforms.endCut.value)continue
     if(!frustum.intersectsBox(box))continue
     lo=Math.min(lo,start);hi=Math.max(hi,end)
   }
   g.setDrawRange(lo,Math.max(0,hi-lo))
 }
 return mesh
}
