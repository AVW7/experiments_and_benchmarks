import {tearX,hitAt,firstOpen} from './contact.js'
import {X,center,clamp,mix,smooth,width,WL} from './plan.js'
import {finish} from './voyage.js'
import * as T from 'three'

export const clips=['sea','engine','ice','inrush','cascade','strain','flex','immersion','shear','buckling','surge']
const ambient=i=>i===0||i===1||i===3||i===4
const at=new T.Vector3(),sternAt=new T.Vector3(),source=new T.Vector3(),right=new T.Vector3()
function looped(ctx,buffer,lo,hi,seconds){
 const hz=buffer.sampleRate
 const first=Math.round(lo*hz),last=Math.round(hi*hz),fade=Math.round(seconds*hz)
 const b=ctx.createBuffer(buffer.numberOfChannels,last-first-fade,hz)
 for(let i=0;i<b.numberOfChannels;i++){
  let a=buffer.getChannelData(i),out=b.getChannelData(i)
  out.set(a.subarray(first+fade,last))
  for(let j=0;j<fade;j++){
   let u=j/fade
   out[out.length-fade+j]=a[last-fade+j]*Math.cos(u*Math.PI*.5)+a[first+j]*Math.sin(u*Math.PI*.5)
  }
 }
 return b
}
// Same listener model feeds browser playback and frame-locked film exports.
export function mixAt(state,camera,group){
 const {f,power,age,seconds,mask,replay}=state
 group.updateMatrixWorld()
 at.copy(camera.position);group.worldToLocal(at)
 if(state.aft&&group.aft){
    group.aft.worldToLocal(sternAt.copy(camera.position))
    if(sternAt.lengthSq()<at.lengthSq())at.copy(sternAt)
 }
 right.set(1,0,0).applyQuaternion(camera.quaternion)
 function locate(x,y,z,range){
  source.set(x,y,z).applyMatrix4(x<X[10]&&state.aft&&group.aft?group.aft.matrixWorld:group.matrixWorld).sub(camera.position)
  let d=source.length()
  let pan=clamp(source.normalize().dot(right),-.86,.86)
  return {near:range/(range+d),pan}
 }
 let key=0,flow=0,spill=0,hot=0
 for(let i=0;i<16;i++){
   let incident=Math.max(0,f.inlet[i])+.05*f.exterior[i]+.23*Math.abs(f.cross[i])
   let w=incident*locate(center(i),6,0,22).near
   if(w>hot){hot=w;key=i}
   flow+=Math.max(0,f.inlet[i]);spill+=Math.abs(f.cross[i])+f.exterior[i]*.13
 }
 // Isolate the chosen opening during the six-second underwater replay.
 // Aft openings can occur long after the main ice sample has ended.
 if(replay){
   key=replay.i;flow=Math.max(0,f.inlet[key]);spill=0
 }
 const contact=state.contact
 let engine=locate(-33,6,0,37),stress=locate(-25,11,0,41)
 const ux=tearX(key),outer=width(ux,3.1)
 const inrush=seconds<10&&f.inlet[key]>.03
 const water=inrush?locate(ux,3.1,outer,30):locate(center(key),7,0,56)
 const ice=contact?locate(contact.cx,contact.cy,contact.cz,54):{near:0,pan:0}
 const lead=replay?replay.i:mask&8?3:Math.max(0,firstOpen(mask))
 const mainTear=locate(tearX(lead),3.1,width(tearX(lead),3.1),10)
 // Distinguish looking up at the underwater skin from looking directly
 // into a dry room in the cutaway, even below the waterline.
 const submerged=smooth(WL+.32,WL-.59,camera.position.y)*smooth(-.015,1.13,at.z-width(at.x,at.y))*smooth(0,1.8,at.y)
 const pressure=Math.sqrt(contact?.pressure||0)
 let effort=smooth(.02,.33,Math.abs(f.q))+smooth(13.3,23,f.h)
 let close=1-smooth(4,42,Math.abs(at.z))
 let low=at.y<10||close>.8
 const end=state.duration??finish
 let mute=state.sim.sunk?1-smooth(end-6,end-.8,state.t):1
 const clip=(amp,pan,hz,rate=1,one=-1)=>({amp:amp*mute,pan,hz,rate,one})
 const iceRate=.556
 const grinding=.484+iceRate*(replay?replay.since:age)
 const touched=!replay||!!(state.sim.plan.direct&1<<lead)
 const hit=mask!==0&&touched&&grinding>=0&&grinding<6.45?grinding:-1
 const dip=replay?.time??state.t-23.52
 const immersed=mask!==0&&dip>=0&&dip<7.79?dip:-1
 const crackRate=replay ? .798 : .842
 const failure=(replay?replay.since:state.t-state.screenTime(hitAt(lead,state.sim.plan)))*crackRate+.281
 const shear=mask!==0&&failure>=0&&failure<3.89?failure:-1
 // The first complaint of the plates is the tail of a resonant groan.
 // The full impact of the same recording and a different tension sound
 // come into play only when the hull takes on serious trim or draft.
 const stressLevel=clamp(effort)*smooth(.02,.07,Math.abs(f.q)+.018*(f.h-10.54))
 const early=age<58,rate=early?1.11:.884
 const creak=early?3.95+(age-43)*rate:(age-62)*rate
 const crush=creak>=(early?3.95:0)&&creak<10.94?creak:-1
 const flex=(age-(state.yieldAt?74.8:74.6))*.792
 const bend=flex>=0&&flex<9.88?flex:-1
 const crumple=(state.t-state.yieldTime)*.893+1.37
 const breakSound=crumple>=0&&crumple<11.46?crumple:-1
 const wave=(state.t-state.returnTime)*.775+.27
 const impactWater=wave>=0&&wave<10.41?wave:-1
 const after=locate(-118,5,1,63)
 let live=mask===0?1:1-smooth(3,15,age)
 return [
  clip((.41+.29*state.speed)*(1-.6*close)*(1-.72*submerged),0,mix(low?1650:13700,514,submerged)),
  clip((.20+engine.near*.76)*live,engine.pan,mix(790+engine.near*8950,582,submerged),.76+.24*live),
  clip(hit<0?0:(.82+.74*ice.near)*(.489+.771*pressure)*(replay ? .577 : 1),ice.pan,mix(low?3800:11800,1440,submerged),iceRate,hit),
  clip((.12+water.near*.6)*smooth(0,2.7,flow)*(1-.638*submerged),water.pan,mix(700+water.near*5500,965,submerged),.83+.15*water.near),
  clip((.1+water.near*.49)*clamp(spill*.65+flow*.11+smooth(14,29,f.h)),water.pan*.83,1600+water.near*7300,.78+.16*water.near),
  clip(crush<0?0:(.7+stress.near)*Math.sqrt(stressLevel)*(early?.69:.82),stress.pan*.6,early?3000:5100,rate,crush),
  clip(bend<0?0:.61*stressLevel*(.8+stress.near),stress.pan*.74,3600,.792,bend),
  clip(immersed<0?0:submerged*(.41+.488*mainTear.near),ice.pan*.36,5910,1,immersed),
  clip(shear<0?0:(.167+.598*mainTear.near),mainTear.pan,mix(6100,2160,submerged),crackRate,shear),
  clip(breakSound<0?0:.46+.45*stress.near,stress.pan*.87,mix(2730,553,submerged),.893,breakSound),
  clip(impactWater<0?0:.54+.38*after.near,after.pan*.8,mix(4890,806,submerged),.775,impactWater)
 ]
}
export async function loadAudio(ctx){
 return Promise.all(clips.map(async(name,i)=>{
   const path=globalThis.titanicSounds?.[name]||'assets/'+name+'.mp3'
   let buffer=await ctx.decodeAudioData(await (await fetch(path)).arrayBuffer())
   return ambient(i)?looped(ctx,buffer,i===3?1.45:.28,i===1?11.56:buffer.duration-.46,i===1?.54:.89):buffer
 }))
}
export function sound(){
 let ctx,master,buses=[],enabled=false,loaded=false,promise,priorTime=-100,priorJoint=-1
 function startLoop(i,offset=0){
   let b=buses[i]
   if(b.source){try{b.source.stop()}catch{}}
   const player=ctx.createBufferSource()
   player.buffer=b.buffer;player.loop=b.loop
   player.connect(b.filter);player.start(0,Math.max(0,offset));b.source=player
 }
 async function on(){
   if(!ctx){
    ctx=new AudioContext()
    master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
   }
   await ctx.resume()
   if(!promise)promise=loadAudio(ctx).then(buffers=>{
    buses=buffers.map((buffer,i)=>{
     let gain=ctx.createGain(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner()
     gain.gain.value=0;filter.type='lowpass';filter.Q.value=.25;filter.connect(gain);gain.connect(pan);pan.connect(master)
     return {filter,pan,gain,buffer,loop:ambient(i),one:-1}
    })
    for(let i=0;i<buses.length;i++)if(buses[i].loop)startLoop(i)
    loaded=true
   })
   // A failed request or interrupted decode must not poison the next tap.
   try{await promise;enabled=true}catch(e){promise=null;throw e}
 }
 function update(s,camera,group,playing,tempo=1){
   if(!loaded)return
   const now=ctx.currentTime
   master.gain.setTargetAtTime(playing&&enabled?.86:0,now,.047)
   if(!enabled||!playing){priorTime=-100;return}
   const clock=s.replay?.time??s.t,joint=s.replay?.i??-1
   const continuous=joint===priorJoint&&clock>=priorTime&&clock-priorTime<.48
   let values=mixAt(s,camera,group)
   for(let i=0;i<buses.length;i++){
    let a=values[i],b=buses[i]
    if(!b.loop&&a.one>=0&&(!continuous||b.one<0||a.one<b.one))startLoop(i,a.one)
    b.one=a.one
    b.gain.gain.setTargetAtTime(a.amp,now,i===2?.014:.08)
    b.pan.pan.setTargetAtTime(a.pan,now,.079)
    b.filter.frequency.setTargetAtTime(a.hz,now,.072)
    if(b.source)b.source.playbackRate.setTargetAtTime(b.loop?a.rate:Math.min(a.rate*tempo,2.15),now,.034)
   }
   priorTime=clock;priorJoint=joint
 }
 function capture(){
   if(!loaded)throw Error('Enable sound before recording')
   const target=ctx.createMediaStreamDestination()
   master.connect(target)
   return {stream:target.stream,stop(){master.disconnect(target)}}
 }
 return {update,on,capture,off(){enabled=false;if(master)master.gain.setTargetAtTime(0,ctx.currentTime,.04)},get enabled(){return enabled}}
}
