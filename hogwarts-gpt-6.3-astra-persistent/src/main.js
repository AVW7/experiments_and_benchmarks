import {flamePass} from './fire.js'
import {heath} from './moor.js'
import {lakeMotion} from './ripples.js'
import {roofMap} from './clearance.js'
import {stairGuide} from './aisles.js'
import {hallDoor} from './hinge.js'
import {director} from './director.js'
import {assemble} from './assembly.js'
import {roomCamera} from './room.js'
import {lakeLevel} from './survey.js'
import {interfaceKit} from './menu.js'
import {views as scenes,times,details} from './views.js'
import {lightField,windowField} from './lanterns.js'
import {navigate} from './navigation.js'
import {woods} from './forest.js'
import {finishPass} from './finish.js'
import * as T from 'three'
import {OrbitControls} from '../vendor/OrbitControls.js'
import {takeParts} from './mesh.js'
import {lighting,lake} from './light.js'

const $=s=>document.querySelector(s)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,innerWidth/innerHeight,.7,18000)
const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true})
const canvas=renderer.domElement;$('#stage').appendChild(canvas)
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault()
 const msg=document.createElement('div')
 msg.id='loading';msg.className='error'
 msg.textContent='The graphics connection was interrupted. Trying to reconnect…'
 document.body.appendChild(msg)
})
canvas.addEventListener('webglcontextrestored',()=>location.reload())
const controls=new OrbitControls(camera,canvas)
controls.minDistance=3;controls.maxDistance=2750;controls.maxPolarAngle=Math.PI*.583
controls.enableDamping=true;controls.dampingFactor=.157
controls.zoomSpeed=1.38;controls.zoomToCursor=true;controls.rotateSpeed=.61
let navigation,dirty=true,ready=false
const request=()=>{dirty=true}
const rooms=roomCamera(camera,controls,canvas,request)
function size(){
 const previous=camera.aspect
 renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(8100000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight
 travel.resize(previous)
 camera.updateProjectionMatrix();request()
}
const query=new URLSearchParams(location.search)
// Native keeps the main image at the same resolution during a flight.
// Full also locks the shadow, reflection, vegetation and anti-aliasing passes.
let quality=['fast','full'].includes(query.get('quality'))?query.get('quality'):'native'
function setQuality(mode){
 if(!['fast','native','full'].includes(mode))return
 quality=mode
 ui.quality(mode)
 request()
}
controls.addEventListener('change',request)
let lightIndex=0
const setView=(i,custom)=>travel.setView(i,custom)
const ui=interfaceKit({scene,renderer,controls,setView,setLight,setQuality,request,inc:d=>travel.increment(d),nextLight:()=>setLight(lightIndex+1)})
ui.quality(quality)
const steps=[],roofs=roofMap()
const travel=director({camera,controls,canvas,rooms,ui,request,guide:stairGuide(steps),clearance:roofs.clearance,stop:()=>navigation?.stop()})
size();addEventListener('resize',size)
const initialDetail=details.find(([name])=>name===query.get('detail'))
if(initialDetail)setView(initialDetail[2],initialDetail[3])
else setView(parseInt(query.get('v'),10)||0)
const lights=await lighting(scene,renderer)
function setLight(i){
 const old=lightIndex
 lightIndex=Number.isSafeInteger(i)?(i%3+3)%3:0
 const [,,d,n]=times[lightIndex]
 if((old===2)!==(lightIndex===2)){
  lights.uniforms.sun.value.set(...(lightIndex===2?[1,1.23,.267]:[.206,.426,1])).normalize()
  if(ready)lights.bake()
 }
 lights.uniforms.dusk.value=d;lights.uniforms.night.value=n;ui.light(lightIndex);request()
}
assemble()
lights.uniforms.torches={value:lightField()}
const model=takeParts()
Object.assign(lights.uniforms,windowField(model))
let total=0,openDoor
const inside=[],stairwell=[],fields=[]
for(const {buffer,index,name,category} of model){
 roofs.add(buffer,index,category)
 const geo=new T.BufferGeometry()
 const b=new T.InterleavedBuffer(buffer,12)
 if(name==='Entrance Hall')openDoor=hallDoor(b.setUsage(T.DynamicDrawUsage),index)
 for(const [k,n,o] of [['position',3,0],['normal',3,3],['uv',2,6],['surface',4,8]])geo.setAttribute(k,new T.InterleavedBufferAttribute(b,n,o))
 geo.setIndex(new T.BufferAttribute(index,1))
 geo.computeBoundingSphere()
 const stair=category.startsWith('stair')
 if(category==='stairs')steps.push({buffer,index})
 const mesh=new T.Mesh(geo,stair?lights.stairs:category==='glass'?lights.glass:category==='land'?lights.terrain:lights.material);mesh.name=name;mesh.userData.category=category
 scene.add(mesh);total+=index.length/3
 if(category==='land'){
  fields.push(mesh);mesh.renderOrder=name==='Highlands'?4:1
 }else if(category==='interior')inside.push(mesh)
 if(name.startsWith('Great Hall'))mesh.layers.enable(2)
 if(name.startsWith('Grand Staircase Tower'))mesh.layers.enable(3)
 if(category==='framing')mesh.layers.set(3)
 if(stair){stairwell.push(mesh);mesh.layers.set(1);mesh.layers.enable(3);mesh.visible=false}
}
setLight(parseInt(query.get('light'),10)||0)
if(query.has('hide'))$('#ui').hidden=true
const forest=woods(scene,lights),trees=forest.total
const shrubs=heath(scene,lights,model,roofs)
lights.bake()
const water=lake(scene,renderer,lights,lakeLevel)
const fire=flamePass(renderer,camera,lights)
const composite=finishPass(renderer,camera,scene,lights,fire)
const quick=finishPass(renderer,camera,scene,lights,fire,true)
const ripples=lakeMotion(renderer,water,fire,composite,query)
// Warm the hidden portrait stair and section shaders and upload their buffers
// once. The first trip inside can then run without a shader compilation stall.
function preload(){
 const cam=new T.PerspectiveCamera(76,1,.08,1200)
 cam.position.set(865,123,733);cam.lookAt(817,122,733)
 cam.layers.set(1);cam.layers.enable(3)
 const target=new T.WebGLRenderTarget(8,8)
 for(const part of stairwell)part.visible=true
 renderer.setRenderTarget(target);renderer.render(scene,cam);renderer.setRenderTarget(null)
 for(const part of stairwell)part.visible=false
 const tile=fields[0]
 tile.material=lights.travelling
 cam.layers.set(0);renderer.setRenderTarget(target);renderer.render(tile,cam);renderer.setRenderTarget(null)
 tile.material=lights.terrain
 target.dispose()
}
preload()
let currentPass=composite
navigation=navigate(camera,controls,canvas,cursor=>currentPass.depthAt(cursor),request,rooms,travel.focus)
let refineAt=0
function render(inMotion=false){
 const moving=inMotion&&quality!=='full'
 for(const tile of fields)tile.material=moving?lights.travelling:lights.terrain
 forest.detail(camera,moving)
 lights.uniforms.motion.value=moving?1:0
 ripples.begin(moving)
 currentPass=moving?quick:composite
 camera.updateMatrixWorld()
 const nearHall=Math.hypot(camera.position.x-831,camera.position.z-834.5)<170&&camera.position.y<147
 const {room,cut,amount,door,port,opening}=travel.pose
 const aperture=door*door*(3-2*door)
 openDoor(aperture)
 lights.uniforms.passage.value.set(aperture,port,opening)
 function draw(layer,reveal=1){
  const ratio=travel.depth
  const stairs=room==='stairs'
  for(const obj of inside)obj.visible=nearHall||layer===2||door>0
  for(const obj of stairwell)obj.visible=stairs||layer===3||port>0
  camera.layers.set(layer||(stairs&&port<=0?1:0))
  if(!layer&&port>0)camera.layers.enable(1)
  lights.uniforms.section.value.set(layer,layer===2?ratio*45-19.48:ratio*79.4-29.54)
  lights.uniforms.liveFire.value=false
  if(layer||room==='hall'||stairs)water.surface.visible=false
  else water.prepare(camera,moving)
  fire.prepare(!layer&&!stairs&&reveal===1&&!query.has('raw'))
  lights.uniforms.under.value=water.surface.visible?lakeLevel-.05:-9999
  if(query.has('raw'))renderer.render(scene,camera)
  else currentPass.draw(reveal,quality==='fast')
 }
 if(cut&&amount>.0001&&amount<.9999){
  draw(0,0)
  draw(cut,amount)
 }else draw(amount>.5?cut:0)
 ripples.end()
 dirty=false;refineAt=moving?performance.now()+109:0
}
function loop(time){
 if(!travel.step()){
  if(rooms.active)rooms.step();else navigation.step()
  controls.update()
 }
 if(dirty)render(ready)
 else if(refineAt&&performance.now()>refineAt)render()
 else if(!refineAt)ripples.update(time)
 requestAnimationFrame(loop)
}
loop();$('#loading').remove();ready=true
window.study={setTime:ripples.setTime,ripples,scene,camera,controls,renderer,setView,setLight,render,request,scenes,total,trees,shrubs,ready,composite,rooms,travel,
 setQuality,get quality(){return quality},get resolution(){return currentPass.resolution}}
console.log('Model ready',total,'triangles')
