import {hallAxes,locate} from './survey.js'
import {WOOD,IRON,BRASS} from './mesh.js'

// Bind the porch's existing boards and metalwork to their two hinge pins.
// Split by triangle so the shared centreline of the arch follows each leaf.
export function hallDoor(data,index){
 const b=data.array,stride=data.stride,vertices=new Map()
 const pins=[locate(78.49,-5.27),locate(78.49,5.27)]
 let first=b.length,last=0,previous=0
 for(let i=0;i<index.length;i+=3){
  const a=index[i]*stride,mat=b[a+8]
  if(mat!==WOOD&&mat!==IRON&&mat!==BRASS)continue
  const c=index[i+1]*stride,d=index[i+2]*stride
  const [u,v]=hallAxes((b[a]+b[c]+b[d])/3,(b[a+2]+b[c+2]+b[d+2])/3)
  if(u<78.39||u>79.12||Math.abs(v)>5.4||b[a+1]>24)continue
  const side=v>0?1:-1,[x,z]=pins[+(v>0)]
  for(const k of [a,c,d]){
   vertices.set(k,{k,x,z,side,dx:b[k]-x,dz:b[k+2]-z,nx:b[k+3],nz:b[k+5]})
   first=Math.min(first,k);last=Math.max(last,k+6)
  }
 }
 const parts=Array.from(vertices.values())
 return fraction=>{
  if(fraction===previous)return
  previous=fraction
  const angle=1.51*fraction,c=Math.cos(angle),sin=Math.sin(angle)
  for(const {k,x,z,side,dx,dz,nx,nz} of parts){
   const s=side*sin
   b[k]=x+c*dx-s*dz;b[k+2]=z+s*dx+c*dz
   b[k+3]=c*nx-s*nz;b[k+5]=s*nx+c*nz
  }
  data.clearUpdateRanges()
  data.addUpdateRange(first,last-first);data.needsUpdate=true
 }
}
