import * as T from 'three'
import {copyMask} from './skin-mask.js'
import {uniforms} from './kit.js'
import {X,smooth} from './plan.js'

// Two transforms share the original vertex buffers. The fragment test
// also cuts through long rails, plates and decks that span the rupture.
// Independent flood heights and camera positions keep the cut usable.
export function breakup(scene,group){
 const aft=group.aft=new T.Group()
 aft.matrixAutoUpdate=false;aft.visible=false;scene.add(aft)
 const list=new Map(),materials=new Map()
 const wet={
   slope:{value:0},hullH:{value:0},hullEye:{value:new T.Vector3()},
   hullInverse:{value:new T.Matrix4()},rupture:{value:new T.Vector3()}
 }
 function revised(m){
   if(materials.has(m))return materials.get(m)
   const copy=new T.ShaderMaterial({vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,
     defines:m.defines,uniforms:{...m.uniforms,...wet},transparent:m.transparent,depthWrite:m.depthWrite,
     depthTest:m.depthTest,side:m.side,blending:m.blending,polygonOffset:m.polygonOffset,
     polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits})
   copyMask(copy,m)
   materials.set(m,copy)
   return copy
 }
 function prepare(){
    // The streaming room builder can add or retire meshes at any time.
    for(const [m,copy] of list)if(!m.parent){copy.removeFromParent();list.delete(m)}
    for(const m of group.children){
      if(list.has(m)||!m.material?.fragmentShader.includes('rupture'))continue
      // Keep the draw type and share live per-instance buffers as well.
      // Converting rivet heads to a plain mesh drops instanceMatrix and
      // would also select the wrong shader on a rewind through the split.
      const material=revised(m.material)
      const copy=m.isInstancedMesh?new T.InstancedMesh(m.geometry,material,0):
        new (m.isPoints?T.Points:T.Mesh)(m.geometry,material)
      copy.layers.mask=m.layers.mask
      copy.frustumCulled=m.frustumCulled
      copy.onBeforeRender=m.onBeforeRender
      copy.renderOrder=m.renderOrder
      aft.add(copy);list.set(m,copy)
    }
    for(let [m,copy] of list){
      copy.visible=m.visible
      if(m.isInstancedMesh){
        copy.instanceMatrix=m.instanceMatrix
        copy.instanceColor=m.instanceColor
        copy.count=m.count
        copy.boundingSphere=m.boundingSphere
      }
      if(!m.matrixAutoUpdate){
        copy.matrixAutoUpdate=false;copy.matrix.copy(m.matrix);copy.matrixWorldNeedsUpdate=true
      }
    }
 }
 function update(s){
    aft.visible=!!s.aft
    const split=s.f.aft
    const gap=split?.aperture||0
    uniforms.rupture.value.set(s.aft?1:0,gap,0)
    uniforms.bodyOffsets.value.set(s.offset,0,0,0)
    if(!s.aft)return
    const {angle,shift,offset}=s.aft
    const joint=X[10]
    const seam=(angle,shift,offset)=>[offset+joint*Math.cos(angle)-21.3*Math.sin(angle),shift+joint*Math.sin(angle)+21.3*Math.cos(angle)]
    const a=seam(s.angle,s.shift,s.offset),b=seam(angle,shift,offset)
    const shear=smooth(0,9,Math.hypot(a[0]-b[0],a[1]-b[1]))
    uniforms.rupture.value.z=shear
    uniforms.bodyOffsets.value.set(s.offset,offset,split.h,split.q)
    wet.rupture.value.set(-1,gap,shear)
    aft.matrix.makeRotationZ(angle).setPosition(offset,shift,0).premultiply(uniforms.helmsman.value)
    aft.updateMatrixWorld(true)
    wet.hullInverse.value.copy(aft.matrixWorld).invert()
    wet.slope.value=split.q;wet.hullH.value=split.h
 }
 function sync(s,camera){
   if(!s.aft)return
   wet.hullEye.value.copy(camera.position).applyMatrix4(wet.hullInverse.value)
   prepare()
 }
 return {update,sync}
}
