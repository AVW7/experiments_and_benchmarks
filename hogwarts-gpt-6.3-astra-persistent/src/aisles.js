import {Vector3 as V,Triangle} from '../vendor/three.module.js'
import {views} from './views.js'
const {max,min,ceil,floor,round}=Math

// Build a small local occupancy grid only when free exploration has taken the
// camera off a known route. Keep enough space for the camera's near plane.
function freeSpace(meshes,origin,w,h,d,unit,margin){
 const layer=w*d,grid=new Int32Array(layer*h)
 const index=(x,y,z)=>x+z*w+y*layer
 const world=i=>new V(i%w,floor(i/layer),floor(i/w)%d).multiplyScalar(unit).add(origin)
 const cell=(x,y,z)=>index(max(0,min(w-1,round(x))),max(0,min(h-1,round(y))),max(0,min(d-1,round(z))))
 const local=p=>p.clone().sub(origin).divideScalar(unit)
 const t=new Triangle(),v=new V(),q=new V()
 const lo=(a,b,c)=>max(0,ceil(min(a,b,c)-margin))
 const hi=(a,b,c,limit)=>min(limit-1,floor(max(a,b,c)+margin))
 for(const {buffer,index:faces} of meshes){
  for(let i=0;i<faces.length;i+=3){
   const a=t.a.fromArray(buffer,faces[i]*12).sub(origin).divideScalar(unit)
   const b=t.b.fromArray(buffer,faces[i+1]*12).sub(origin).divideScalar(unit)
   const c=t.c.fromArray(buffer,faces[i+2]*12).sub(origin).divideScalar(unit)
   const x0=lo(a.x,b.x,c.x),X=hi(a.x,b.x,c.x,w)
   if(x0>X)continue
   const z0=lo(a.z,b.z,c.z),Z=hi(a.z,b.z,c.z,d)
   if(z0>Z)continue
   const y0=lo(a.y,b.y,c.y),Y=hi(a.y,b.y,c.y,h)
   for(let y=y0;y<=Y;y++)for(let z=z0;z<=Z;z++)for(let x=x0;x<=X;x++){
    const k=index(x,y,z)
    if(grid[k])continue
    v.set(x,y,z)
    if(t.closestPointToPoint(v,q).distanceToSquared(v)<margin**2)grid[k]=-1
   }
  }
 }
 function nearest(p,occupied){
  const {x,y,z}=local(p)
  const id=cell(x,y,z)
  if(grid[id]>occupied)return id
  let k=id,best=Infinity
  for(let i=0;i<grid.length;i++)if(grid[i]>occupied){
   const distance=(i%w-x)**2+(floor(i/layer)-y)**2+(floor(i/w)%d-z)**2
   if(distance<best){best=distance;k=i}
  }
  return k
 }
 // Breadth-first traversal stores a parent for each reachable cell. A
 // staircase reuses the tree across moves. An exterior search stops as soon
 // as it reaches a clear column wide enough for the climb.
 function search(from,finish){
  const queue=new Int32Array(grid.length)
  const root=nearest(from,-1)
  grid[root]=root+1;queue[0]=root
  let tail=1
  function visit(i,parent){
   if(grid[i]===0){grid[i]=parent+1;queue[tail++]=i}
  }
  for(let head=0;head<tail;head++){
   const i=queue[head],x=i%w,z=floor(i/w)%d
   if(finish&&finish(world(i)))return world(i)
   if(i>=layer)visit(i-layer,i)
   if(i<grid.length-layer)visit(i+layer,i)
   if(x>0)visit(i-1,i)
   if(x<w-1)visit(i+1,i)
   if(z>0)visit(i-w,i)
   if(z<d-1)visit(i+w,i)
  }
 }
 function visible(a,b){
  const n=ceil(a.distanceTo(b)*3/unit)
  for(let j=1;j<n;j++){
   v.lerpVectors(a,b,j/n).sub(origin).divideScalar(unit)
   if(grid[cell(v.x,v.y,v.z)]<0)return false
  }
  return true
 }
 function route(p){
  const path=[p]
  for(let i=nearest(p,0);grid[i]>0;i=grid[i]-1){
   path.push(world(i))
   if(grid[i]===i+1)break
  }
  const corners=[]
  for(let a=0;a<path.length-1;){
   let b=path.length-1
   while(b>a+1&&!visible(path[a],path[b]))b--
   if(b<path.length-1)corners.push(path[b])
   a=b
  }
  return corners
 }
 return {search,route}
}
export function stairGuide(meshes){
 const middle=new V(...views[18][1])
 let space
 return eye=>{
  if(eye.distanceToSquared(middle)<1)return []
  if(!space){
   space=freeSpace(meshes,new V(808,-6,721),61,175,25,1,1.36)
   space.search(middle)
  }
  return space.route(eye)
 }
}
export function openAir(meshes,eye,height){
 const origin=eye.clone().sub(new V(48,12,48))
 const space=freeSpace(meshes,origin,49,33,49,2,1.23)
 const exit=space.search(eye,p=>p.y>height(p.x,p.z)+8)
 return exit?[...space.route(exit).reverse(),exit]:[]
}
