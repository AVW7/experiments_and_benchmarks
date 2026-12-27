import * as T from 'three'
import {Kit,uniforms,rng} from './kit.js'
import {rooms,plant,lightSpacing} from './rooms.js'
import {fragmentShader} from './paint.js'
import {interiorVertex} from './interior-shader.js'
import {deckY,clamp,width,mix} from './plan.js'
import {space} from './furnish.js'
import {atlasTexture} from './engraving.js'
import {fitting,roomTrack} from './room-physics.js'
import {taskWorker} from './workers.js'

let material,matrices=new T.Matrix4(),frustum=new T.Frustum()
const t=new T.Vector3(),aftLocal=new T.Vector3(),after=new T.Frustum()
class CabinBatch extends Kit{
 constructor(){
  super()
  this.reflected=false;this.blocks=[];this.movable=[];this.bodies=[]
 }
 body(spec,draw){
   const start=this.buf.length/10
   const body={room:this.room.id,spec,start,fluid:[]}
   this.current=body
   draw()
   this.current=null
   body.end=this.buf.length/10
   if(body.end>start||this.coarse)this.bodies.push(body)
 }
 liquid(draw){
   const start=this.buf.length/10
   draw()
   this.current?.fluid.push([start,this.buf.length/10])
 }
 journal(index,kind,build){
   let start=this.buf.length/10
   build()
   this.movable.push({start,end:this.buf.length/10,code:[index,0,kind,0]})
 }
 loose(left,right,classID,build,anchor){
  if(anchor){
    const trolley=classID===0
    this.onCarrier=true
    this.body({kind:trolley?'trolley':'trunk',x:anchor[0],y:0,z:anchor[1],left,right,
       width:anchor[2],height:anchor[3],mass:trolley?28:18,mu:trolley?.048:classID===3?.139:.114,
       density:trolley?1.47:.76},build)
    this.onCarrier=false
    return
  }
  const bodies=this.bodies.length
  const start=this.buf.length/10
  build()
  let end=this.buf.length/10
  if(this.bodies.length===bodies&&end>start)this.movable.push({start,end,code:[
    Math.floor(clamp(left,0,3.96)*64),Math.floor(clamp(right,0,3.96)*64),classID+1,
    this.room.d===0?0:this.room.d>=7?18:100
  ]})
 }
 build(r,detail){
   this.room=r
   const start=this.buf.length/10,first=this.ids.length
   let utility=plant(r)?1:['crew','wash','bunks','galley','pool','pantry','wheel','linen','mess'].includes(r.type)?.67:.04
   r.spacing=lightSpacing(r)
   r.rng=rng(307+r.id*33)
   this.detail=detail
   this.coarse=detail===0
   this.fine=detail>0
   this.macro=detail===2
   space(this,r)
   let end=this.buf.length/10
   const machinery=r.type==='turbine'||r.type==='electric'||r.type==='tunnel'
   for(let j=start;j<end;j++){
    let k=j*10,x=this.buf[k]+r.cx,y=this.buf[k+1]
    const a=r.d===0?r.floor:deckY(r.d,x)
    const b=r.up>9?a+2.78:deckY(r.up,x)
    this.buf[k]=x
    this.buf[k+1]=y+a+(b-a-r.h-.13)*(machinery?clamp((y-Math.min(6.77,r.h-.654))/Math.max(.654,r.h-6.77)):clamp(y/r.h))
    if(Math.abs(x)>86&&this.buf[k+2]<0){
      const z=width(x,this.buf[k+1])
      this.buf[k+2]=Math.max(this.buf[k+2],.14-z)
    }
   }
   let props=[r.cx,r.floor,r.w/2,r.depth,r.h,r.spacing,utility,r.type==='boiler'?1:r.type==='engine'?2:r.type==='turbine'?2.14:r.type==='electric'?2.31:r.type==='tunnel'?2.46:r.type==='grand'?3:r.type==='reception'||r.type==='gallery'&&r.d===6?4:0,...(r.readingLight||[0,0,0,0])]
   this.blocks.push({start,end,props,r,first,last:this.ids.length})
 }
 // A vertex carries a room number, a normal and motion flags as bytes.
 // Keep the twelve lighting parameters per room in one small lookup
 // texture, rather than repeating them on every vertex of a dining chair.
 pack(){
   const count=this.buf.length/10
   if(!count)return null
   const vertices=new Float32Array(count*7),flags=new Uint8Array(count*8)
   const Index=count>65534?Uint32Array:Uint16Array
   const indices=new Index(this.ids)
   const b=this.buf
   for(const {start,end,r} of this.blocks)for(let j=start;j<end;j++){
     const a=j*10,v=j*7,f=j*8
     vertices[v]=b[a];vertices[v+1]=b[a+1];vertices[v+2]=b[a+2]
     for(let k=0;k<3;k++)flags[f+k]=Math.round(b[a+3+k]*127)+127
     flags[f+3]=r.id
     for(let k=0;k<4;k++)vertices[v+3+k]=b[a+6+k]
   }
   for(let {start,end,code} of this.movable)for(let j=start;j<end;j++)flags.set(code,j*8+4)
   this.buf=[];this.ids=[]
   return {vertices,flags,indices,bodies:this.bodies}
 }
}
function meshFrom(data,group){
 if(!data)return null
 const {vertices,flags,indices}=data,g=new T.BufferGeometry()
 group.roomMotion.bind(data)
 const v=new T.InterleavedBuffer(vertices,7),b=new T.InterleavedBuffer(flags,8)
 g.setIndex(new T.BufferAttribute(indices,1))
 g.setAttribute('position',new T.InterleavedBufferAttribute(v,3,0))
 g.setAttribute('tint',new T.InterleavedBufferAttribute(v,4,3))
 g.setAttribute('packedFrame',new T.InterleavedBufferAttribute(b,4,0))
 g.setAttribute('mobility',new T.InterleavedBufferAttribute(b,4,4))
 if(!material)material=new T.ShaderMaterial({defines:{INTERIOR:1},uniforms,vertexShader:interiorVertex,fragmentShader,side:T.DoubleSide})
 const mesh=new T.Mesh(g,material)
 g.computeBoundingBox()
 g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
 group.add(mesh);return mesh
}
export function buildLayer(id,d){
 const q=new CabinBatch()
 q.build(rooms[id],d)
 return q.pack()
}
export function detailWorker(){
 self.onmessage=({data:[key,id,d]})=>{
   const layer=buildLayer(id,d)
   self.postMessage({key,layer},layer?[layer.vertices.buffer,layer.flags.buffer,layer.indices.buffer]:[])
 }
}
function detailQueue(buffer,group){
 let worker=null,busy=false,failed=false,pending=-1
 const queue=new Map()
 function disable(){
   worker?.terminate();worker=null;failed=true;busy=false;pending=-1;queue.clear()
 }
 function work(){
   if(failed||busy||!queue.size)return
   if(!worker){
     try{
       worker=taskWorker('Titanic room detail')
       if(!worker)return disable()
       worker.onerror=disable
       worker.onmessage=({data:{key,layer}})=>{
         busy=false;pending=-1
         if(!buffer.has(key)){
           const mesh=meshFrom(layer,group)
           if(mesh)mesh.visible=false
           buffer.set(key,{mesh,last:-1})
         }
         work()
       }
     }catch{disable();return}
   }
   while(queue.size){
     const [key,args]=queue.entries().next().value
     queue.delete(key)
     if(buffer.has(key))continue
     pending=key;busy=true
     worker.postMessage(args);return
   }
 }
 return {
   get available(){return !failed},
   get active(){return busy||queue.size!==0},
   add(r,d){
     let key=2*r.id+d
     if(!failed&&!buffer.has(key)&&key!==pending)queue.set(key,[key,r.id,d])
   },work
 }
}
// One rigid transform per fitting. Detail meshes come and go, but all
// parts of the same object keep a single pivot, velocity and contact state.
function movingRooms(table,roomMap){
 const data=new Float32Array(4096*12)
 const texture=new T.DataTexture(data,768,16,T.RGBAFormat,T.FloatType)
 uniforms.fittingsMotion={value:texture}
 const sets=rooms.map(()=>({items:[],index:new Map(),stamp:0}))
 const matrixAt=new Float32Array(rooms.length)
 uniforms.roomRevision={value:matrixAt}
 let count=0,hero
 function bind({flags,bodies}){
   for(const {room,spec,start,end,fluid} of bodies){
     const bucket=sets[room]
     const key=[spec.kind,spec.x.toFixed(4),spec.y.toFixed(4),spec.z.toFixed(4)].join('/')
     let prop=bucket.index.get(key)
     if(!prop){
       prop=fitting(rooms[room],spec)
       if(count===4096)throw Error('Room motion texture full')
       prop.slot=count++
       if(prop.hero)hero=prop
       bucket.index.set(key,prop);bucket.items.push(prop)
       bucket.track=null
     }
     const a=prop.slot&255,b=prop.slot>>8
     for(let j=start*8+4;j<end*8;j+=8){flags[j]=a;flags[j+1]=b;flags[j+2]=15}
     for(const [i,n] of fluid)for(let j=i*8+6;j<n*8;j+=8)flags[j]=16
   }
 }
 function ensure(entry,state){
   if(entry.track&&entry.loads===state.loads)return
   entry.items.sort((a,b)=>a.x-b.x||a.z-b.z||a.y-b.y||a.kind.localeCompare(b.kind))
   entry.track=roomTrack(entry.items,state.loads)
   entry.loads=state.loads
   entry.time=undefined
 }
 // The director already preloads two forthcoming camera locations.
 // Catch up their physics while the current scene is still on screen.
 // The remaining time budget goes to adjacent rooms in the wide cutaway.
 const upcoming=new Set()
 let cursor=0
 function prepare(id){
   upcoming.delete(id)
   upcoming.add(id)
   if(upcoming.size>4)upcoming.delete(upcoming.values().next().value)
 }
 function prime(state,view){
   if(state.t<=state.loads.impact||state.cinematic.t>66)return
   const start=performance.now()
   function fill(id){
     const entry=sets[id],count=entry.items.length
     if(!count||view.has(id))return true
     ensure(entry,state)
     const step=Math.max(1,Math.floor(820/count))
     while(!entry.track.prime(state.t,step)){
       if(performance.now()-start>2.45)return false
     }
     return performance.now()-start<2.45
   }
   for(const id of upcoming)if(!fill(id))return
   for(let k=0;k<sets.length;k++){
     if(!fill(cursor))break
     cursor=(cursor+1)%sets.length
   }
 }
 function update(state,view){
   let upload=false,lights=false
   for(const id of view){
     const entry=sets[id],r=rooms[id]
     if(!entry.items.length)continue
     ensure(entry,state)
     if(entry.time===state.t)continue
     entry.time=state.t
     entry.track(state.t,data);upload=true
     let stamp=0
     for(const b of entry.items){
       const j=12*b.slot,angle=data[j+3],x=data[j+4],y=data[j+5]
       // Cache static shadows. Moving silhouettes invalidate the shadow
       // tile for this room, including when playback is scrubbed back.
       stamp=(Math.imul(stamp,31)+Math.round(300*x)+Math.round(300*y)*71+
          Math.round((b.pendant?42:150)*angle)*1237)|0
       if(b.source&&r.readingLight){
         const [u,v]=r.readingLight,dy=v-b.y
         const k=12*id+8
         table[k]=u+x-dy*Math.sin(angle)
         table[k+1]=v+y+dy*(Math.cos(angle)-1)
         table[k+3]=r.readingLight[3]*data[j+10]
         lights=true
       }
     }
     if(stamp!==entry.stamp){matrixAt[id]++;entry.stamp=stamp}
   }
   if(upload)texture.needsUpdate=true
   if(lights)roomMap.needsUpdate=true
 }
 function cup(state){
   if(!hero)return null
   update(state,[hero.room])
   return data.subarray(hero.slot*12+4,hero.slot*12+7)
 }
 return {bind,update,sets,data,cup,prepare,prime}
}
export function interiors(group){
 const base=[]
 const table=new Float32Array(rooms.length*12)
 if(rooms.length>256)throw Error('Packed room index is full')
 let map=new T.DataTexture(table,3,rooms.length,T.RGBAFormat,T.FloatType)
 uniforms.roomTable={value:map}
 const moving=group.roomMotion=movingRooms(table,map)
 const view=new Set()
 uniforms.folio.value=atlasTexture()
 // Sort by deck as well as station, so below-deck cameras do not draw
 // the saloons. Each batch submits one contiguous range of indices.
 const sorted=rooms.slice().sort((a,b)=>a.d-b.d||a.cx-b.cx)
 for(const r of sorted){
   r.bounds=new T.Box3(new T.Vector3(r.lo-.12,r.floor-.55,-r.depth-.25),new T.Vector3(r.hi+.12,r.floor+r.h+.78,.42))
 }
 for(let i=0;i<sorted.length;i+=13){
   const q=new CabinBatch()
   for(let r of sorted.slice(i,i+13))q.build(r,0)
   for(const {props,r} of q.blocks)table.set(props,r.id*12)
   const mesh=meshFrom(q.pack(),group)
   if(mesh)base.push({mesh,blocks:q.blocks})
 }
 map.needsUpdate=true
 const buffer=new Map(),fr=new T.Matrix4(),queue=detailQueue(buffer,group)
 let frame=0,stage=0
 const nearFore=rooms.filter(r=>r.cx>44&&r.cx<122&&r.d<=6).sort((a,b)=>Math.abs(a.cx-78)-Math.abs(b.cx-78))
 const nearPlant=rooms.filter(r=>r.cx>16&&r.cx<89&&r.d<=6).sort((a,b)=>Math.abs(a.cx-56)-Math.abs(b.cx-56))
 function update(state,camera,rig,quality,force=false){
   frame++;view.clear()
   const lower=uniforms.innerCut.value,upper=uniforms.endCut.value
   const open=lower<129&&camera.position.z>-9.95
   if(!force&&state.historical&&rig.mode==='story'&&state.t>1.5&&state.t<73){
     const desire=state.t<40?1:2
     if(stage!==desire){
       for(const r of desire===1?nearFore:nearPlant)queue.add(r,1)
       queue.work();stage=desire
     }
   }else if(!state.historical||state.t<1.5)stage=0
   fr.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(group.matrixWorld)
   frustum.setFromProjectionMatrix(fr)
   if(state.aft){
     fr.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(group.aft.matrixWorld)
     after.setFromProjectionMatrix(fr)
     group.aft.worldToLocal(aftLocal.copy(camera.position))
   }
   function visible(box){
     return frustum.intersectsBox(box)||state.aft&&after.intersectsBox(box)
   }
   for(const {mesh,blocks} of base){
     let first=Infinity,last=0
     if(open)for(const {first:a,last:b,r} of blocks){
       if(r.hi<lower-.22||r.lo>upper+.22||!visible(r.bounds))continue
       view.add(r.id);first=Math.min(a,first);last=Math.max(b,last)
     }
     mesh.visible=last>first
     if(mesh.visible)mesh.geometry.setDrawRange(first,last-first)
   }
   for(let v of buffer.values())if(v.mesh)v.mesh.visible=false
   if(!force&&state.cinematic)moving.prime(state,view)
   if(!open)return
   const local=group.worldToLocal(t.copy(camera.position))
   const candidates=[]
   const mobile=camera.aspect<1.
   const limit=quality===0?(mobile?43:33):quality===1?54:88
   for(const r of rooms){
     if(r.hi<lower-.5||r.lo>upper+.5)continue
     let dist=r.bounds.distanceToPoint(local)
     if(state.aft)dist=Math.min(dist,r.bounds.distanceToPoint(aftLocal))
     const broad=['boiler','engine','turbine','electric','tunnel','cargo'].includes(r.type)
     const ornate=['grand','dining','reading','turkish','lounge','library','mail','gallery','reception'].includes(r.type)
     const range=quality===2?limit:broad?limit:ornate?limit*.616:limit*.783
     if(dist>range||!visible(r.bounds))continue
     candidates.push({r,d:1,dist})
     if(dist<12)candidates.push({r,d:2,dist:dist+.45})
   }
   candidates.sort((a,b)=>a.dist-b.dist)
   const start=performance.now()
   for(let {r,d,dist} of candidates){
     const key=2*r.id+d
     let info=buffer.get(key)
     if(!info){
       if(!force&&queue.available){
         queue.add(r,d);continue
       }
       if(!force&&performance.now()-start>3.)continue
       const mesh=meshFrom(buildLayer(r.id,d),group)
       info={mesh,last:frame};buffer.set(key,info)
     }
     if(info.mesh)info.mesh.visible=true
     info.last=frame
   }
   queue.work()
   moving.update(state,view)
   if(buffer.size>125)for(const [k,v] of buffer){
     if(buffer.size<=105)break
     if(v.last>=0&&v.last<frame-150){
       v.mesh?.removeFromParent();v.mesh?.geometry.dispose();buffer.delete(k)
     }
   }
 }
 // A direct room link should never expose a blank dial while the
 // background worker is still furnishing the forward holds.
 update.prepare=([x,y,z],now)=>{
   const r=rooms.find(r=>x>=r.lo&&x<=r.hi&&r.floor<=y&&y<=r.floor+r.h+.13)
   if(!r)return
   moving.prepare(r.id)
   for(const detail of [1,2]){
     const key=2*r.id+detail
     if(buffer.has(key))continue
     if(!now&&queue.available){
       queue.add(r,detail)
     }else{
       const mesh=meshFrom(buildLayer(r.id,detail),group)
       if(mesh)mesh.visible=false
       buffer.set(key,{mesh,last:frame})
     }
   }
   queue.work()
 }
 update.cache=buffer
 update.busy=()=>queue.active
 return update
}
