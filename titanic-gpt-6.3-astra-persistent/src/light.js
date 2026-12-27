import * as T from 'three'
import {uniforms} from './kit.js'
import {interiorVertex} from './interior-shader.js'
import {smooth} from './plan.js'
import {rooms} from './rooms.js'

// Three adjacent ceiling lights use one shadow atlas. Cache the three
// projections until a moving object, a change in detail or a new room
// invalidates them. Neither shadows nor reflections need a second model.
const focus=new T.Vector3()
function roomAt(p){
 let best=Infinity,choice
 for(const r of rooms){
  if(p.x<r.lo-.15||p.x>r.hi+.15)continue
  let d=Math.abs((p.y-r.floor)/r.h-.5)
  if(d<best&&d<.67){best=d;choice=r}
 }
 return choice
}
export function cabinLights(renderer){
 const count=3,tile=896,scale=2.26
 const atlas=new T.WebGLRenderTarget(count*tile,tile,{depthBuffer:true,type:T.HalfFloatType,
   magFilter:T.NearestFilter,minFilter:T.NearestFilter})
 const light=new T.PerspectiveCamera(2*Math.atan(scale)*180/Math.PI,1,.084,21)
 light.up.set(0,0,-1)
 const lamp=new T.Vector4(),room=new T.Vector4()
 Object.assign(uniforms,{lamps:{value:lamp},shadedCabin:{value:room},lampDepth:{value:atlas.texture}})
 const proxies=new Map(),stage=new T.Scene()
 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
 vertexShader:interiorVertex,fragmentShader:`
   varying vec4 c;
   varying vec3 p;
   uniform vec4 lamps;
   void main(){
    float d=lamps.y-p.y;
    if(d<.265||c.a==2.||c.a==6.||c.a==22.)discard;
    gl_FragColor=vec4(d,0.,0.,1.);
   }`})
 let cache=''
 const save=new T.Color()
 return (group,camera,radius,quality)=>{
   room.w=0
   if(quality===0||radius>23||uniforms.reveal.value>128||camera.position.z<-9)return
   camera.getWorldDirection(focus).multiplyScalar(radius).add(camera.position)
   group.worldToLocal(focus)
   if(focus.x<uniforms.innerCut.value-1||focus.x>uniforms.endCut.value+1)return
   let r=roomAt(focus)
   if(!r)return
   let spacing=r.spacing,units=Math.max(1,Math.round(r.w/spacing)),even=units%2===0?.5:0
   const near=Math.round((focus.x-r.cx)/spacing-even)
   const cx=r.cx+spacing*(near+even)
   const y=r.floor+r.h-(r.type==='grand'?.949:.36)
   const z=-Math.min(2.16,r.depth*.48)
   lamp.set(cx,y,z,spacing)
   room.set(r.cx,r.floor,scale,1-smooth(12,23,radius))
   let selected=[]
   for(let m of group.children){
     if(!m.visible||!m.material?.defines?.INTERIOR)continue
     const b=m.geometry.boundingBox
     if(!b||b.max.x<r.lo+.03||b.min.x>r.hi-.03||b.max.y<r.floor+.2||b.min.y>y)continue
     selected.push(m)
   }
   if(!selected.length){room.w=0;return}
   const moving=['dining','restaurant','second','mess','cafe','suite','bunks','cabin','stateroom','parlour','crew','reception']
   let motion=r.type==='wheel'?Math.round(uniforms.speed.value*4000):r.type==='engine'?uniforms.turn.value:r.type==='mail'?Math.round(uniforms.flood.value[3]*250):r.type==='pool'?Math.round(uniforms.slope.value*800):moving.includes(r.type)?uniforms.slip.value.map(x=>Math.round(500*x)).join('/'):0
   let key=[r.id,near,motion,uniforms.roomRevision.value[r.id],selected.map(m=>m.id).join(',')].join(':')
   if(key===cache)return
   cache=key
   for(const [id,m] of proxies)if(!selected.some(s=>s.id===id)){m.removeFromParent();proxies.delete(id)}
   for(const m of selected)if(!proxies.has(m.id)){
    let p=new T.Mesh(m.geometry,material)
    stage.add(p);proxies.set(m.id,p)
   }
   const previous=renderer.getRenderTarget(),auto=renderer.autoClear,alpha=renderer.getClearAlpha()
   renderer.getClearColor(save);renderer.setClearColor(0,0)
   renderer.autoClear=false
   atlas.viewport.set(0,0,tile*count,tile)
   renderer.setRenderTarget(atlas);renderer.clear()
   for(let j=0;j<count;j++){
     let x=cx+spacing*(j-1)
     if(x<=r.lo||x>=r.hi)continue
     atlas.viewport.set(j*tile,0,tile,tile);renderer.setRenderTarget(atlas)
     light.position.set(x,y,z)
     light.lookAt(x,y-1,z)
     renderer.render(stage,light)
   }
   renderer.autoClear=auto;renderer.setClearColor(save,alpha);renderer.setRenderTarget(previous)
 }
}
