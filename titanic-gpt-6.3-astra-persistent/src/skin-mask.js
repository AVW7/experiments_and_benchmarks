import * as T from 'three'

// In the narrow bow and counter the cutaway brings some rooms closer
// to the viewer than the physical shell. A near-side stencil keeps the
// tank top, spray and inflow behind every pixel of the uncut plating.
// Share the existing 24-bit depth attachment. No extra geometry pass.
export function starboard(mesh){
 mesh.renderOrder=-3
 Object.assign(mesh.material,{
   stencilWrite:true,stencilRef:1,stencilFunc:T.AlwaysStencilFunc,
   stencilZPass:T.ReplaceStencilOp
 })
 return mesh
}
export function behindShell(mesh){
 Object.assign(mesh.material,{
   stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc
 })
 return mesh
}
export function copyMask(to,from){
 for(const key of ['stencilWrite','stencilRef','stencilFunc','stencilZPass'])to[key]=from[key]
}
