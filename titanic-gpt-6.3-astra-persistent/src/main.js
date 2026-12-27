import * as T from 'three'
import {ocean} from './sea.js'
import {bowWave} from './wake.js'
import {displacement} from './displacement.js'
import {drainage} from './drainage.js'
import {lens} from './lens.js'
import {closeUp,jointOnScreen,jointPose,majorJoint,replayFrame,replayLength,replayContact,inspectionCue} from './inspection.js'
import {historical,simulate,sample,areas} from './flood.js'
import {taskWorker} from './workers.js'
import {flooding} from './flood-view.js'
import {voyage,impact,inPoint,finish as liveFinish,editFinish,clockText,formatDuration} from './voyage.js'
import {smoke,collision} from './weather.js'
import {ship} from './ship.js'
import {innerEdge} from './section.js'
import {breakup} from './breakup.js'
import {uniforms} from './kit.js'
import {clamp,smooth,X,names,center,WL,sill} from './plan.js'
import {director,front,V3} from './director.js'
import {icon} from './icons.js'
import {stops} from './stops.js'
import {cameras,cameraPose as roomPose,exposed,highlights,slug,sequence,tourAt} from './viewpoints.js'
import {previews} from './previews.js'
import {sound,loadAudio,mixAt} from './audio.js'
import {detailWorker} from './interior.js'

// One entry point lets the single-file export and the hosted build use
// the same workers. Only the main window creates a renderer.
if(typeof document!=='undefined')boot()
else if(self.name==='Titanic flooding'){
 self.onmessage=({data:mask})=>{
   const {at,...result}=simulate(mask)
   self.postMessage(result)
 }
}else detailWorker()
function boot(){
const $=id=>document.getElementById(id)
const all=q=>Array.from(document.querySelectorAll(q))
const set=(node,v)=>{if(node.textContent!==v)node.textContent=v}
const remembrance='In memory of the more than 1,500 people who lost their lives that night.'
set($('dedication'),remembrance)
const params=new URLSearchParams(location.search)
const test=location.hash==='#inspect'||params.has('inspect')
const editFilm=test&&params.get('edit')==='1'
const finish=editFilm?editFinish:liveFinish
const first=editFilm?0:inPoint,length=finish-first
$('line').max=length
const impactPosition=100*(impact-first)/length+'%'
$('impactMark').style.left=impactPosition
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.2,3100),canvas=$('ocean')
function createRenderer(){
 const context=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
 if(!context){
  $('ui').hidden=true
  $('loading').insertAdjacentHTML('beforeend','<p>This 3D view needs WebGL 2. Turn on hardware acceleration in your browser or try a different device.</p>')
  throw new Error('WebGL 2 unavailable')
 }
 canvas.addEventListener('webglcontextlost',event=>{
   event.preventDefault()
   $('loading').className=''
   $('loading').insertAdjacentHTML('beforeend','<p>Restoring the 3D view…</p>')
 })
 canvas.addEventListener('webglcontextrestored',()=>{
   $('loading').className='done'
   $('loading').querySelector('p')?.remove()
   resize()
 })
 return new T.WebGLRenderer({canvas,context,alpha:false,antialias:false,powerPreference:'high-performance'})
}
const engine=createRenderer()
const post=lens(engine),group=new T.Group(),zoomed=closeUp(engine)
group.matrixAutoUpdate=false
scene.add(group)
const sea=ocean(scene)
const wake=bowWave(scene),movingSea=displacement(scene),drain=drainage(scene),drawWater=flooding(group),ice=collision(scene),steam=smoke(group),audio=sound()
const model=ship(group),wreck=breakup(scene,group)
const journeys=new Map()
function getTrip(mask,solved){
 if(!journeys.has(mask)){
   if(journeys.size>3)journeys.delete(journeys.keys().next().value)
   journeys.set(mask,voyage(solved??simulate(mask),editFilm))
 }
 return journeys.get(mask)
}
// Shared times are still frames unless the link asks to play from there.
const cameraId=params.get('view')
const observer=cameraId==='impact'||(['deck','broadside','boats','tour'].includes(cameraId)?cameraId:false)
const locationIndex=cameras.findIndex(([name])=>slug(name)===params.get('room')||slug(name)===cameraId)
const startMask=/^\d{1,5}$/.test(params.get('damage'))?clamp(+params.get('damage'),0,65535):historical
let trip=getTrip(startMask)
const startTime=params.has('t')&&Number.isFinite(+params.get('t'))?clamp(first+Number(params.get('t')),first,finish+2)
 :params.has('minute')&&Number.isFinite(+params.get('minute'))?trip.screenTime(60*+params.get('minute')):null
let state=trip.at(startTime??first)
let time=(observer==='deck'||observer===true)&&startTime==null?(observer==='deck'?20.41:15.75):state.t,running=!reduce&&(startTime==null||params.get('play')==='1'),last=performance.now(),rate=1,override=null,selected=-1
// A normal launch uses the same camera selection as the Cinematic menu item.
// Preserve intentional links to a room, an exterior lens or a custom simulation.
const defaultCamera=startMask===historical&&!editFilm&&!(test&&params.has('manual'))?'cinematic':'story'
const launchCamera=locationIndex>=0?locationIndex:observer||(['cinematic','story'].includes(cameraId)?cameraId:defaultCamera)
let cinematic=false
let shotIndex=-1
function autoView(on){
 rig.resetLook()
 cinematic=on
 shotIndex=-1
}
function directShot(s){
 const shot=s.cinematic=tourAt(s.t-first)
 const key=sequence[shot.index][1]
 // Keep the outgoing room identified until we leave it. The destination
 // name appears only after the camera has reached its open face.
 selected=typeof key==='number'&&(shot.from===shot.to||shot.u<.3||shot.u>.7)?key:-1
 if(shotIndex===shot.to)return
 shotIndex=shot.to
 for(let i=shot.from;i<=shot.to+2;i++){
   const id=sequence[i]?.[1]
   if(typeof id==='number'&&!exposed(id))model.prepare(roomPose(id,camera.aspect),i<=shot.to&&!running)
 }
}
const quality=2
let editing=false,draft=historical,saved,dragPlay=false,dragging=false
let alertTimer,awakeTimer,idle=0,painted=-1,paintedEditor=false,paintedQuality=-1
const rig=director(camera,canvas,(event,pos)=>{
 if(event==='locked')return editing
 if(event==='grab'){selected=-1;closeMenus()}
 if(event==='look'){idle=0;closeMenus()}
 if(event==='tap')controls(false)
})
function resize(){
 const mode=quality
 // Leave pixel bandwidth for four samples per pixel, the mirror pass
 // and the late debris. All lenses use the same Cinematic pipeline.
 const cap=2600000
 const density=params.has('dpr')&&test?Number(params.get('dpr')):Math.min(devicePixelRatio,Math.sqrt(cap/innerWidth/innerHeight))
 idle=0;engine.setPixelRatio(density);engine.setSize(innerWidth,innerHeight,false)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 post.size(canvas.width,canvas.height,mode)
 uniforms.pixelHeight.value=canvas.height
 uniforms.starScale.value=Math.sqrt(density)*1.15
 if(editing)rig.snap(rig.adjusted(editPose()),-126)
 else if(inspection)focusJoint()
 else if(selected>=0&&rig.mode==='follow')rig.fly(roomPose(selected,camera.aspect),.001,true,exposed(selected))
}
function notify(msg){
 $('toast').hidden=false;set($('toast'),msg);clearTimeout(alertTimer)
 alertTimer=setTimeout(()=>$('toast').hidden=true,2700)
}
function closeMenus(){
 for(const id of ['settings','views','help'])$(id).hidden=true
 for(const id of ['quality','cameras'])$(id).setAttribute('aria-expanded','false')
}
function menu(id,b){
 if($('ui').hidden)controls(false)
 const open=$(id).hidden;closeMenus()
 if(open){$(id).hidden=false;if(b)$(b).setAttribute('aria-expanded','true')}
}
// Isolate a six-second, seekable view of one plate failure. Store the
// viewer's location, running state, camera and speed on the main timeline.
let inspection=null,clipReturn=null,editReturn=null
function plot(phase){
 inspection.phase=clamp(phase)
 time=replayFrame(trip,inspection.i,inspection.phase)
 idle=0
 if(inspection.phase>=1)play(false)
}
function focusJoint(){
 if(!inspection)return
 const {i}=inspection
 rig.snap(jointPose(i,camera.aspect),140)
 idle=0
}
function detail(i,autoplay=true){
 if(editing)return
 const mask=trip.sim.mask
 if(!mask){
   closeMenus()
   notify('No openings in this run. Use Settings to change damage.')
   return
 }
 if($('ui').hidden)controls(false)
 closeMenus()
 if(!inspection){
   clipReturn={time,running,selected,rate,pose:rig.pose.slice(),mode:rig.mode,observer:rig.observer,cut:rig.section??rig.shown}
   setRate(1)
 }
 const all=names.map((_,k)=>k).filter(k=>mask>>k&1)
 if(!all.includes(i))i=majorJoint(mask)
 inspection={i,all,phase:0}
 selected=-1;override=null
 $('line').setAttribute('aria-label','Rupture replay')
 $('impactMark').style.left=100*replayContact+'%'
 $('replay').title='Replay the rupture';$('replay').setAttribute('aria-label','Replay the rupture')
 $('prevJoint').hidden=$('nextJoint').hidden=all.length===1
 set($('detailName'),names[i])
 set($('detailCount'),'Opening '+(all.indexOf(i)+1)+' of '+all.length+' · 7.4 m below water')
 focusJoint()
 const start=autoplay&&!reduce
 plot(start?0:1);play(start)
}
function leaveDetail(){
 if(!inspection)return
 const snap=clipReturn
 inspection=null;clipReturn=null;idle=0
 $('line').setAttribute('aria-label','Voyage timeline')
 $('impactMark').style.left=impactPosition
 $('replay').title='Replay from the start';$('replay').setAttribute('aria-label','Replay from the start')
 time=snap.time;selected=snap.selected;setRate(snap.rate)
 if(snap.mode==='story'){
   rig.story(0,snap.observer)
   if(snap.observer==='broadside'&&snap.cut<0)rig.reveal(-126,.001)
 }
 else if(snap.mode==='follow'&&selected>=0){
   rig.fly(roomPose(selected,camera.aspect),.001,true,exposed(selected))
   rig.reveal(snap.cut,.001)
 }else rig.snap(snap.pose,snap.cut)
 play(snap.running)
}
function nextJoint(k){
 if(!inspection)return
 const {i,all}=inspection
 detail(all[(all.indexOf(i)+k+all.length)%all.length],running)
}
// Keep secondary controls steady between consecutive rooms, including
// the pullback where neither room name belongs on the screen.
function roomPass(s){
 const guide=s.cinematic
 return selected>=0||!!guide&&[guide.from,guide.to].some(i=>{
   const key=sequence[i][1]
   return typeof key==='number'||key==='spill'
 })
}
function damageHUD(s){
 const lens=!!inspection
 const offer=!lens&&!editing&&!!s.mask&&!roomPass(s)&&time>=impact&&time<finish
 $('scar').hidden=!offer
 $('inspectDamage').disabled=!s.mask
 $('scope').hidden=!s.magnify
 $('viewButtons').hidden=lens
 $('damageButtons').hidden=$('detailLabel').hidden=$('centre').hidden=!lens
 $('skip').hidden=editing||lens||time<impact||time>=finish
 if(offer){
   const i=jointOnScreen(s)
   set($('scopePlace'),s.magnify?names[i]+' · Below water':'')
   if(s.magnify){
     const el=$('scope')
     zoomed(scene,group,s,i,el.getBoundingClientRect())
   }
 }
 if(!lens)return
 const {phase,i}=inspection,amount=uniforms.tears.value[i]
 const status=amount>=.999?'Open':amount>.00001?'Tearing':'Intact'
 const flow=1.025*Math.max(0,s.f.inlet[i])
 set($('scenario'),status+' · Slow replay')
 set($('wet'),(areas[i]*amount).toFixed(3)+' m² · '+flow.toFixed(1)+' t/s entering')
 $('line').setAttribute('aria-valuetext',status+', '+Math.round(100*phase)+'% of replay')
}
function setRate(v){rate=v;set($('speed'),v+'×')}
function play(v){
 if(v)$('toast').hidden=true
 if(v&&inspection&&inspection.phase>=1)plot(0)
 if(v&&time>=finish+2&&!inspection)restart()
 running=v;icon($('play'),v?'pause':'play',v?'Pause':'Play')
}
function seek(to){
 if(cinematic&&Math.abs(to-time)>2.1)rig.resetLook()
 time=clamp(to,first,finish+2)
 if(time>=finish+2)play(false)
}
function restart(original=false){
 if(editing)cancelEdit()
 leaveDetail()
 if(original)trip=getTrip(historical)
 autoView(trip.sim.mask===historical);time=first;selected=-1;override=null
 rig.story(0,cinematic?'cinematic':false);play(true);closeMenus()
}
function replayImpact(deck=false){
   leaveDetail()
   if(editing)return
   closeMenus()
   trip=getTrip(historical)
   selected=-1;override=null
   autoView(false);time=deck?20.41:17.84;setRate(1);rig.story(0,deck?'deck':false);play(true)
}
function watchPass(){
   leaveDetail()
   if(editing)return
   closeMenus();selected=-1;override=null
   autoView(false);time=15.75;setRate(1);rig.story(0,true);play(true)
}
function visit(i,duration=.001){
 leaveDetail()
 if(editing||!cameras[i])return
 closeMenus()
 autoView(false);selected=i;override=null;idle=0
 const goal=roomPose(i,camera.aspect)
 const deck=exposed(i)
 rig.reveal(deck?140:-126,.001)
 if(!deck)model.prepare(goal,reduce||duration===.001)
 rig.fly(goal,duration,true,deck)
 updateCameraSelection()
}
function switchView(key){
 if(editing)return
 if(typeof key==='number')return visit(key)
 leaveDetail();closeMenus();selected=-1;override=null;idle=0
 autoView(key==='cinematic')
 rig.story(0,key==='story'?false:key)
 updateCameraSelection()
}
function home(){switchView('broadside')}
function switchHull(){
 if(editing)return
 leaveDetail();closeMenus()
 autoView(false)
 const on=rig.shown<0
 const retain=rig.mode==='free'&&rig.distance>44&&rig.pose[3]>-1.37&&rig.pose[3]<1.37
 if(!retain&&rig.observer!=='broadside')home()
 rig.reveal(on?140:-126,reduce?.001:1.28)
 idle=0
}
function controls(hide){
 idle=0
 $('ui').hidden=hide;$('show').hidden=!hide;closeMenus()
}
function compact(){return innerWidth<=810||innerHeight<=580}
function editPose(){return [0,compact()?(innerHeight<=580&&innerWidth>=540?14:-1):19,0,0,.023,277]}
function startEdit(event){
 if($('ui').hidden)controls(false)
 if(editing)return
 editReturn=inspection&&{...inspection,rate,running,pose:rig.pose.slice()}
 leaveDetail()
 closeMenus();$('toast').hidden=true;draft=trip.sim.mask
 saved={time,running,focus:document.activeElement,pose:rig.pose.slice(),observer:rig.observer,mode:rig.mode,cut:rig.section??rig.shown,selected}
 play(false);selected=-1;time=14;editing=true
 document.body.classList.add('editing')
 $('bar').hidden=true;$('editor').hidden=false
 rig.fly(rig.adjusted(editPose()),reduce?.001:1.28);rig.reveal(-126,reduce?.001:.66)
 refreshDraft()
 if(!event||event.isTrusted&&event.detail===0){
   const preset=$('presets').querySelector('[aria-pressed="true"]')
   ;(preset||$('bay0')).focus({preventScroll:true})
 }
}
let worker=null,pendingMask=null,loadingTimer
function releaseSolver(){
 pendingMask=null
 clearTimeout(loadingTimer)
 $('run').disabled=false
 set($('run').querySelector('span'),'Run simulation')
}
function stopSolver(){
 if(pendingMask!==null){
   worker?.terminate();worker=null
   releaseSolver()
 }
}
function refreshDraft(){
 if(pendingMask!==draft)stopSolver()
 let n=0
 for(let i=0;i<16;i++){
   let chosen=(draft>>i&1)===1
   n+=Number(chosen);$('bay'+i).setAttribute('aria-pressed',chosen)
   $('band'+i).classList.toggle('open',chosen)
 }
 set($('draft'),(n===0?'No compartments':n+(n===1?' compartment':' compartments'))+' open')
 for(const btn of all('[data-mask]'))btn.setAttribute('aria-pressed',draft===+btn.dataset.mask)
}
function closeEdit(){
 stopSolver()
 editing=false;$('bar').hidden=false;$('editor').hidden=true;document.body.classList.remove('editing')
 if(document.activeElement===document.body)(saved.focus===document.body?canvas:saved.focus)?.focus({preventScroll:true})
}
function cancelEdit(){
 if(!editing)return
 closeEdit();time=saved.time;selected=saved.selected
 if(saved.mode==='story'){
   rig.story(0,saved.observer)
   if(saved.observer==='broadside'&&saved.cut<0)rig.reveal(-126,.001)
 }
 else if(saved.mode==='follow'&&saved.selected>=0){
   const p=roomPose(saved.selected,camera.aspect)
   rig.fly(p,.001,true,exposed(saved.selected));rig.reveal(saved.cut,.001)
 }
 else {rig.fly(saved.pose,reduce?.001:1.08);rig.reveal(saved.cut,reduce?.001:1.1)}
 play(saved.running)
 if(editReturn){
   const {i,phase,running,rate,pose}=editReturn
   editReturn=null;detail(i,false);plot(phase);setRate(rate);play(running);rig.snap(pose,140)
 }
}
function runEdit(){
 if(!editing||pendingMask!==null)return
 const mask=draft
 function begin(sim){
   releaseSolver();closeEdit();editReturn=null
   autoView(!editFilm&&mask===historical)
   trip=getTrip(mask,sim);time=Math.max(first,impact-(mask&&!(mask&8)?6.46:4.17))
   rig.story(reduce?.001:.79,cinematic?'cinematic':false)
   setRate(mask===historical?1:2);play(true)
 }
 if(journeys.has(mask))return begin()
 // Counterfloods with very slow leakage can take days of simulated
 // time. The viewer can change the damage or cancel during the solve.
 worker||=taskWorker('Titanic flooding')
 if(!worker)return begin()
 pendingMask=mask
 $('run').disabled=true
 loadingTimer=setTimeout(()=>set($('run').querySelector('span'),'Calculating…'),160)
 worker.onmessage=({data:sim})=>{
   if(!editing||pendingMask!==sim.mask)return
   sim.at=t=>sample(sim.frames,t)
   begin(sim)
 }
 worker.onerror=()=>{
   worker?.terminate();worker=null
   if(editing&&pendingMask===mask)begin()
 }
 worker.postMessage(mask)
}
function align(){
 const mobile=compact()
 for(let i=0;i<16;i++){
   let btn=$('bay'+i)
   if(mobile&&btn.hasAttribute('style'))btn.removeAttribute('style')
   const target=mobile?$('band'+i):btn
   let l=V3(X[i+1],1,0).project(camera),h=V3(X[i],17,0).project(camera)
   const gap=mobile?.30:.18
   Object.assign(target.style,{left:((l.x+1)*50+gap*.5)+'%',width:Math.max(.1,(h.x-l.x)*50-gap)+'%',top:((1-h.y)*50)+'%',height:Math.max(mobile?1.7:4,(h.y-l.y)*50)+'%'})
 }
}
function frame(dt){
 state=trip.at(time)
 const s=state
 s.inspecting=!!inspection;s.editing=editing
 if(cinematic&&!inspection&&!editing&&!override)directShot(s)
 s.replay=inspectionCue(inspection)
 s.magnify=!inspection&&!editing&&!!s.mask&&selected<0&&time>=impact&&time<35.52&&
   (rig.observer===true||rig.observer==='broadside'||rig.mode==='free')&&!$('ui').hidden
 // Retain the buoyancy solution in the ship's longitudinal frame. The
 // pressure response rotates the whole assembly about the waterplane.
 const contact=s.contact
 const course=uniforms.course.value,motion=uniforms.helmsman.value
 course.makeRotationY(contact?.yaw||0).setPosition(contact?.x||0,0,contact?.z||0)
 uniforms.courseInverse.value.copy(course).invert()
 const heel=contact?.roll||0
 motion.makeRotationX(heel).setPosition(0,WL*(1-Math.cos(heel)),-WL*Math.sin(heel)).premultiply(course)
 group.matrix.makeRotationZ(s.angle).setPosition(s.offset,s.shift,0).premultiply(motion)
 group.updateMatrixWorld(true)
 wreck.update(s)
 uniforms.hullInverse.value.copy(group.matrixWorld).invert()
 uniforms.contactPoint.value.set(contact?.cx||0,contact?.cy||0,contact?.cz||0,contact?.pressure||0)
 uniforms.elapsed.value=s.seconds
 uniforms.slope.value=s.f.q;uniforms.hullH.value=s.f.h;uniforms.speed.value=s.speed
 uniforms.power.value=s.power;uniforms.fadeShip.value=1-s.final
 uniforms.clockHands.value.set(s.clock%43200*Math.PI/21600,s.clock%3600*Math.PI/1800)
 uniforms.tick.value=time;uniforms.turn.value=s.turn;uniforms.generatorTime.value=s.generatorTime;uniforms.starboardTurn.value=s.starboardTurn;uniforms.slip.value=s.slide
 if(!cinematic&&selected===2&&!inspection&&!editing)s.cup=group.roomMotion.cup(s)
 uniforms.reveal.value=rig.update(s,dt,override,uniforms.hullInverse.value);uniforms.endCut.value=rig.end;uniforms.viewRadius.value=rig.distance
 uniforms.section.value=1-smooth(0,140,rig.shown)
 uniforms.hullEye.value.copy(camera.position).applyMatrix4(uniforms.hullInverse.value)
 uniforms.innerCut.value=innerEdge(uniforms.reveal.value,uniforms.hullEye.value,rig.distance)
 // Update the seam apertures before building their streams, including
 // the very first frame after jumping or rewinding.
 movingSea(s,trip,camera)
 if(model)model(s,camera,rig,quality,test&&dt===.1)
 drawWater(s);ice(s,camera.aspect);sea(s,camera);steam(s);wake(s);drain(s)
 wreck.sync(s,camera)
 audio.update(s,camera,group,running&&!editing&&!document.hidden,rate)
 post.paint(scene,camera,rig.distance,group,s)
 $('dedication').hidden=!$('ui').hidden||!s.historical||s.t<finish||editing
 if(!$('ui').hidden)hud(s)
 return engine.info.render
}
function hud(s){
 updateCameraSelection()
 const atEnd=time>=finish
 const ct=clockText(s.clock,true)
 set($('date'),ct.date);set($('clock'),ct.time)
 const progress=inspection?inspection.phase:clamp((time-first)/length)
 $('line').value=progress*length
 $('line').setAttribute('aria-valuetext',ct.time)
 $('scrub').style.setProperty('--pc',100*progress+'%')
 $('caption').hidden=selected<0||editing||atEnd
 if(selected>=0){
   const [name,d]=cameras[selected]
   set($('caption').firstElementChild,rig.submerged?'Submerged · At the surface':d.length<4&&d!=='Bow'?'Deck '+d:d)
   set($('caption').lastElementChild,name)
 }
 $('return').hidden=!cinematic&&rig.mode==='story'&&(!rig.observer||rig.observer==='broadside')
 const opened=rig.shown<0
 $('cut').setAttribute('aria-pressed',String(opened))
 $('cut').title=opened?'Close cutaway (X)':'Open cutaway (X)'
 const clock=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')
 const played=inspection?inspection.phase*replayLength:clamp(time-first,0,length)
 const timing=clock(played)+' / '+clock(inspection?replayLength:length)
 set($('timer'),timing)
 if(!inspection)$('line').setAttribute('aria-valuetext',timing+' · '+ct.time)
 const fixed=(rig.observer===true||rig.observer==='deck')&&time>15.39&&time<32.75
 $('runStatus').hidden=!inspection&&(editing||time<impact&&!fixed||atEnd||roomPass(s))
 const breached=s.mask.toString(2).split('1').length-1
 const name=s.historical?'Historical damage':breached===0?'No damage':breached+(breached===1?' compartment open':' compartments open')
 if(!$('runStatus').hidden&&!inspection){
   set($('scenario'),fixed?rig.observer==='deck'?'Forward well deck':'Fixed camera':name)
   let wet=s.f.vol.filter(v=>v>1).length
   const holes=uniforms.tears.value.filter(t=>t>.01).length
   const tonnes=Math.round(s.f.tonnes).toLocaleString('en-US')
   const rate=s.f.inlet.reduce((a,b)=>a+Math.max(0,b),0)*1.025
   const flow=holes===0?'Hull intact':holes+(holes===1?' breach':' breaches')+' · '+rate.toFixed(1)+' t/s entering'
   const speed=(s.contact.throughWater*3600/1852).toFixed(1)
   const roll=(Math.abs(s.contact.roll)*180/Math.PI).toFixed(1)
   let line=fixed?speed+' kn · '+roll+'° heel':s.mask&&s.seconds<20?flow:tonnes+' t of water · '+wet+' of 16 flooded'
   if((s.mask===15||s.mask===31)&&rig.mode==='story'&&s.seconds>=3322&&s.seconds<=5900){
     const i=breached,q=s.f.q,cross=s.f.cross[i]
     const below=(sill(i)-s.f.water[i-1]-(X[i]-center(i-1))*q)/Math.hypot(1,q)
     line=cross>.007?(cross*1.025).toFixed(2)+' t/s spilling into '+names[i].toLowerCase()
       :below>.005?below.toFixed(2)+' m to the top of the wall':'Water at the top of the wall'
   }
   set($('wet'),line)
 }
 $('result').hidden=!atEnd||editing
 if(atEnd){
   const sunk=s.sim.sunk
   $('result').classList.toggle('lost',sunk)
   set($('resultLabel'),name)
   set($('outcome'),sunk?'SHE SINKS':s.sim.stable?'SHE SURVIVES':'STILL FLOODING')
   set($('elapsed'),(sunk?'After ':s.sim.stable?'Still afloat after ':'No equilibrium after ')+formatDuration(s.sim.seconds))
   set($('memory'),s.historical?remembrance:'')
   $('memory').hidden=!s.historical
 }
 damageHUD(s)
 if(editing)align()
}
function tick(now){
 const dt=clamp((now-last)/1000,0,.25);last=now
 if(running&&!editing&&!document.hidden){
   if(inspection)plot(inspection.phase+dt*rate/replayLength)
   else seek(time+dt*rate)
 }
 if(running||test||model.busy()||rig.moving||time!==painted||editing!==paintedEditor||quality!==paintedQuality)idle=0
 if(idle<13){
   frame(dt);idle++;painted=time;paintedEditor=editing;paintedQuality=quality
 }
 requestAnimationFrame(tick)
}
for(let el of all('[data-icon]'))icon(el,el.dataset.icon)
for(let i=15;i>=0;i--){
 let band=document.createElement('i');band.id='band'+i;$('damageMap').append(band)
 let b=document.createElement('button')
 b.id='bay'+i;b.innerHTML='<span>'+(i+1)+'</span>'
 b.title=(i+1)+' · '+names[i];b.setAttribute('aria-label',b.title)
 b.onclick=band.onclick=()=>{draft^=1<<i;refreshDraft()}
 b.onpointerenter=()=>{if(!compact())set($('draft'),names[i]+' · '+(draft>>i&1?'Open':'Sealed'))}
 b.onfocus=()=>{if(b.matches(':focus-visible'))set($('draft'),names[i]+' · '+(draft>>i&1?'Open':'Sealed'))}
 b.onblur=refreshDraft;b.onpointerleave=refreshDraft;$('targets').append(b)
}
const cameraButtons=new Map()
function addCamera(parent,key,label,note){
 const b=document.createElement('button')
 b.dataset.camera=String(key)
 if(typeof key==='string')b.id=key==='broadside'?'home':key
 if(parent==='highlights'){
   if(previews[key]){
     const img=document.createElement('img')
     img.src=previews[key];img.alt='';img.width=74;img.height=41
     b.append(img)
   }
   const text=document.createElement('span')
   text.textContent=label
   const small=document.createElement('small');small.textContent=note
   text.append(small);b.append(text)
 }else{
   b.textContent=label
   const small=document.createElement('small')
   small.textContent=note.length===1?'Deck '+note:note
   b.append(small)
 }
 b.onclick=()=>{switchView(key);$('cameras').focus({preventScroll:true})}
 $(parent).append(b);cameraButtons.set(b,key)
}
for(const entry of highlights)addCamera('highlights',...entry)
stops.forEach(([name,d],i)=>addCamera('stop-list',i,name,d))
function chooseList(id){
 for(const b of all('#cameraTabs button')){
   const active=b.dataset.panel===id
   b.setAttribute('aria-pressed',String(active))
   $(b.dataset.panel).hidden=!active
 }
 const section=$(id)
 const active=section.querySelector('[aria-pressed=true]')
 section.scrollTop=active?Math.max(0,active.offsetTop-section.offsetTop-section.clientHeight*.46):0
}
for(const b of all('#cameraTabs button'))b.onclick=()=>chooseList(b.dataset.panel)
let indicatedCamera
function updateCameraSelection(){
 const current=inspection?'damage':cinematic?'cinematic':selected>=0?selected:rig.mode==='story'?rig.observer||'story':null
 if(current===indicatedCamera)return
 indicatedCamera=current
 const tour=current==='cinematic'
 set($('cameraLabel'),tour?'Cinematic':'Cameras')
 $('cameras').title=tour?'Cinematic tour · Switch camera (V)':'Switch camera (V)'
 $('cameras').setAttribute('aria-label',tour?'Cinematic tour, switch camera':'Switch camera')
 for(const [b,key] of cameraButtons)b.setAttribute('aria-pressed',String(current===key))
}
function openViews(){
 if(editing)return
 menu('views','cameras')
 if($('views').hidden)return
 updateCameraSelection()
 const tab=inspection?'replays':!cinematic&&selected>=0&&!highlights.some(([i])=>i===selected)?'stop-list':'highlights'
 chooseList(tab)
}
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('.menu,#cameras,#quality'))closeMenus()
})
$('views').addEventListener('keydown',e=>{
 if(e.key==='Tab')return
 const items=all('#views button').filter(b=>b.offsetWidth&&!b.disabled)
 const i=items.indexOf(document.activeElement)
 if(!['Home','End','ArrowUp','ArrowDown'].includes(e.key))return
 e.preventDefault();e.stopPropagation()
 const n=e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowUp'?-1:1)+items.length)%items.length
 items[n].focus()
})
$('cameras').addEventListener('keydown',e=>{
 if(!['ArrowUp','ArrowDown','Enter',' '].includes(e.key))return
 e.preventDefault();e.stopPropagation()
 if($('views').hidden)openViews()
 const list=document.querySelector('.cameraList:not([hidden])')
 ;(list.querySelector('[aria-pressed=true]')||list.querySelector('button')).focus()
})
for(const b of all('[data-mask]'))b.onclick=()=>{draft=+b.dataset.mask;refreshDraft()}
$('play').onclick=()=>play(!running)
$('home').onclick=home;$('return').onclick=home

$('observer').onclick=watchPass
$('strike').onclick=()=>replayImpact()
$('deck').onclick=()=>replayImpact(true)
$('scar').onclick=()=>detail(state.magnify?jointOnScreen(state):majorJoint(trip.sim.mask))
$('inspectDamage').onclick=()=>detail()
$('centre').onclick=focusJoint
$('prevJoint').onclick=()=>nextJoint(-1)
$('nextJoint').onclick=()=>nextJoint(1)
$('leave').onclick=leaveDetail
$('replay').onclick=()=>{if(inspection){plot(0);play(true)}else restart()}
$('cut').onclick=switchHull
$('speed').onclick=()=>setRate(({.5:1,1:2,2:4,4:8,8:.5})[rate]||1)
$('skip').onclick=()=>{seek(finish+2);play(false);switchView('story')}
$('what').onclick=startEdit;$('cancel').onclick=cancelEdit;$('run').onclick=runEdit
$('cameras').onclick=openViews;$('quality').onclick=()=>menu('settings','quality')
$('tips').onclick=()=>menu('help');$('closeHelp').onclick=closeMenus
$('hide').onclick=()=>controls(true);$('show').onclick=()=>controls(false)
function wakeControls(){
 if(!$('show').hidden&&!test){
   $('show').classList.add('awake');clearTimeout(awakeTimer);awakeTimer=setTimeout(()=>$('show').classList.remove('awake'),1700)
 }
}
addEventListener('pointermove',wakeControls)
addEventListener('pointerdown',wakeControls)
$('fullscreen').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{notify('Fullscreen is unavailable in this browser.')}
}
document.addEventListener('fullscreenchange',()=>icon($('fullscreen'),document.fullscreenElement?'restore':'full',document.fullscreenElement?'Exit fullscreen':'Fullscreen'))
$('sound').onclick=async()=>{
 const button=$('sound')
 if(button.getAttribute('aria-busy')==='true')return
 try{
  $('toast').hidden=true
  if(audio.enabled)audio.off()
  else{
   button.setAttribute('aria-busy','true')
   button.setAttribute('aria-label','Loading sound')
   await audio.on()
  }
  if(audio.enabled&&!running)notify('Sound on · Press play to listen')
 }catch{notify('Sound did not load. Tap the speaker to retry.')}
 finally{
  button.removeAttribute('aria-busy')
  const action=audio.enabled?'Mute':'Turn on sound'
  icon(button,audio.enabled?'sound':'mute',action)
  button.setAttribute('aria-label',action)
 }
}
$('line').onpointerdown=()=>{dragPlay=running;if(cinematic)rig.resetLook();dragging=true;play(false)}
$('line').oninput=e=>{
 if(inspection)plot(+e.target.value/length)
 else seek(first+Number(e.target.value))
}
function endDrag(){
 if(!dragging)return
 dragging=false
 if(dragPlay&&time<finish&&(!inspection||inspection.phase<1))play(true)
}
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag)
$('line').onpointermove=e=>{
 const b=e.currentTarget.getBoundingClientRect(),r=clamp((e.clientX-b.x)/b.width)
 let t=length*r,tooltip=$('hoverTime')
 tooltip.hidden=false;tooltip.style.left=100*r+'%'
 if(inspection){set(tooltip,r<.13?'Intact':r<.78?'Tearing':'Open');return}
 set(tooltip,Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+' · '+(Math.abs(first+t-impact)<1.3&&trip.sim.mask?'Impact':clockText(trip.at(first+t).clock,true).time))
}
$('line').onpointerleave=()=>$('hoverTime').hidden=true
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 let k=e.key.toLowerCase()
 if(k==='escape'){
   if(!$('views').hidden)$('cameras').focus({preventScroll:true})
   const menuOpen=!$('settings').hidden||!$('help').hidden||!$('views').hidden
   closeMenus()
   if(!menuOpen){if(editing)cancelEdit();else leaveDetail()}
   controls(false);return
 }
 if(k==='h'){controls(!$('ui').hidden);return}
 if(editing){
   if(k==='w'&&$('ui').hidden)controls(false)
   return
 }
 if(k===' '){
   if(e.target.closest('button:focus-visible'))return
   e.preventDefault();play(!running)
 }
 else if(k==='0')home()
 else if(k==='c')switchView('cinematic')
 else if(k==='v')openViews()
 else if(k==='b'){if(inspection)leaveDetail();else detail()}
 else if(k==='i')replayImpact()
 else if(k==='d')replayImpact(true)
 else if(k==='f')watchPass()
 else if(k==='w')startEdit()
 else if(k==='x')switchHull()
 else if(k==='?')menu('help')
 else if(k==='m')$('sound').click()
 else if(k==='r')restart(true)
 else if(k==='arrowleft'||k==='arrowright'){
   e.preventDefault()
   const d=k==='arrowleft'?-1:1
   if(inspection){
     if(e.shiftKey)nextJoint(d)
     else plot(inspection.phase+d/24)
   }else seek(time+d*(e.shiftKey?10:2))
 }
})
canvas.ondblclick=e=>{
 if(editing||rig.shown>0)return
 if(cinematic&&!inspection){rig.zoom(e.clientX,e.clientY,.69);return}
 const p=rig.pick(e.clientX,e.clientY);if(!p)return
 group.worldToLocal(p)
 autoView(false)
 rig.fly([p.x,p.y,-1.27,.025,.035,clamp(rig.distance*.22,1.,18)],1.38,true);play(false)
}
resize();addEventListener('resize',resize)
play(running)
if(test){
 window.inspectShip=(t,options={})=>{
   time=t;play(false)
   if(options.story||options.pose)autoView(false)
   if(options.mask!=null)trip=getTrip(options.mask)
   if(options.stop!=null){visit(options.stop,.001);time=t}
   if(options.pose)rig.snap(options.pose,options.cut??-126)
   if(options.story)rig.story(0,options.observer||false)
   if(options.hide!=null)controls(options.hide)
   override=options.override||null
   return {...frame(.1),time:state.seconds,pose:rig.pose,h:state.f.h,power:state.power,cut:rig.shown}
 }
 window.vessel={get cinematic(){return cinematic},post,loadAudio,mix:()=>mixAt(state,camera,group),get elapsed(){return state.t-first},get state(){return state},get rig(){return rig},get audio(){return audio},get engine(){return engine},get camera(){return camera},get group(){return group},get journey(){return trip},stops,getTrip,visit,frame,seek,quality,cameras,switchView,get selected(){return selected},play,setRate,controls,edit:startEdit,run:runEdit,get editing(){return editing},get draft(){return draft},get playing(){return running}}
}
// Prime the cut, ice spray and inward jets before revealing the canvas.
// Metal can defer compilation and buffer uploads until the first draw.
// No warm-up frame, sound or clock change reaches the viewer.
{
 const initial=time
 time=impact+6.7
 override={pose:rig.adjusted(front),cut:-126}
 frame(0)
 override={pose:[82,3.1,7,.993,-.045,3.5],cut:140}
 frame(0)
 time=initial;override=null
}
if(cameraId==='damage'&&startMask){
 play(false)
 detail(+params.get('bay')-1,false)
 frame(.01)
}else{
 if(locationIndex>=0&&startTime==null){time=first;play(false)}
 switchView(launchCamera)
 frame(.01)
}
$('loading').className='done';last=performance.now()
if(!test||!params.has('manual'))requestAnimationFrame(tick)
}
