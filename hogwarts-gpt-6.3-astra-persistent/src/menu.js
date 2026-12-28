import {survey} from './atlas.js'
import {drawing} from './plate.js'
import {axial,stops,times,views,route,details} from './views.js'
import {hallAxes} from './survey.js'
const $=s=>document.querySelector(s)
const icon=name=>'<svg><use href="#'+name+'"/></svg>'
const num=i=>String(i+1).padStart(2,'0')
const mapped=route.map(i=>views[i]).filter(v=>v[3])
export function interfaceKit(state){
 const canvas=state.renderer.domElement
 const entries={2:[13,'Enter Great Hall'],13:[2,'Exit Great Hall'],10:[14,'Enter bridge'],14:[10,'Exit bridge'],8:[16,'Enter observatory'],16:[8,'Exit observatory'],4:[18,'Enter staircase'],18:[4,'Exit staircase'],17:[4,'Grand Staircase']}
 let surveyed=false,timer,current=0,lastStop=-1
 function station(n){
  if(n===stops.length)return state.setView(13)
  const [u,y,v,h]=stops[n]
  state.setView(21,[axial(u,y),axial(v,h)])
 }
 function approach(target){
  if(current!==21)return
  target??=state.controls.target
  const u=hallAxes(target.x,target.z)[0]
  const n=u>346?0:u>190?1:u>113?2:3
  if(lastStop===n)return
  const btn=$('#passage')
  btn.innerHTML=icon('doorway')+stops[n][4]
  btn.onclick=()=>station(n+1)
  lastStop=n
 }
 const popup=(loc,opener,active)=>{ $(loc).hidden=!active;$(opener).setAttribute('aria-expanded',active) }
 function close(){
  popup('nav','#views',false);popup('#times','#light',false);popup('#cutmenu','#section',false)
  for(let d of document.querySelectorAll('dialog[open]'))d.close()
 }
 function arrows(id,queued=0){
  const order=route.indexOf(id),end=order+queued
  $('#prev').disabled=end===0
  $('#next').disabled=end===route.length-1
  $('#count').textContent=num(order)+' / '+route.length
  $('#views').setAttribute('aria-label',views[id][0]+', view '+(order+1)+' of '+route.length)
 }
 const display=(id,i=id,queued=0)=>{
  close();current=i;$('#views span').textContent=views[id][0]
  arrows(id,queued)
  $('#slice').hidden=!views[i][5]
  $('#depth').value=i===19?454:533
  for(const b of document.querySelectorAll('[data-section]'))b.setAttribute('aria-current',+b.dataset.section===(views[i][5]?i:0))
  const entry=entries[i],button=$('#passage')
  button.hidden=!entry&&![3,5,21].includes(i)
  lastStop=-1
  if(entry){
   button.innerHTML=icon('doorway')+entry[1]
   button.onclick=()=>state.setView(entry[0])
  }else if(i===3||i===5){
   button.innerHTML=icon('doorway')+(i===3?'Stand in the court':'Walk the viaduct')
   button.onclick=()=>station(i===3?2:0)
  }
  for(const b of document.querySelectorAll('[data-id]'))b.setAttribute('aria-current',+b.dataset.id===id)
 }
 function light(i){
  $('#light').innerHTML=icon(times[i][1]);$('#light').title=times[i][0]+' · Change light (L)'
  $('#times').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-current',i===j))
  popup('#times','#light',false)
 }
 function map(){
  close()
  if(!surveyed){survey(state.scene,state.renderer,$('#sheet canvas'));surveyed=true}
  $('#plan').showModal()
 }
 for(let [order,i] of route.entries()){
  const [name,,,pin]=views[i]
  const b=document.createElement('button');b.innerHTML='<b>'+num(order)+'</b>'+name;b.dataset.id=i
  $('nav').appendChild(b)
  b.onclick=()=>state.setView(i)
  if(!pin)continue
  const key=b.cloneNode(true),p=b.cloneNode(false);p.title=name;p.ariaLabel=name;p.textContent=num(order)
  p.style.left=(pin[0]+35)/15.2+'%';p.style.top=(pin[1]-45)/9.7+'%'
  $('#pins').appendChild(p);$('#index').appendChild(key)
  for(const e of [key,p,b]){
   e.onclick=()=>state.setView(i)
   e.onmouseenter=()=>{p.classList.add('hot');key.classList.add('hot')}
   e.onmouseleave=()=>{p.classList.remove('hot');key.classList.remove('hot')}
  }
 }
 for(let [i,[title,s]] of times.entries()){
  const b=document.createElement('button');b.innerHTML=icon(s)+title;b.onclick=()=>state.setLight(i)
  $('#times').appendChild(b)
 }
 for(const [key,title,id,pose] of details){
  const button=document.createElement('button')
  button.dataset.detail=key;button.textContent=title
  button.onclick=()=>state.setView(id,pose)
  $('#details').appendChild(button)
 }
 function quality(mode){
  const notes={
   fast:'Lowers resolution as you move for a higher frame rate.',
   native:'Keeps the same resolution while moving. Shadows and reflections sharpen when you stop.',
   full:'Keeps every effect at full quality while moving. This can lower the frame rate.'
  }
  for(const b of document.querySelectorAll('[data-quality]'))b.setAttribute('aria-pressed',String(mode===b.dataset.quality))
  $('#quality-note').textContent=notes[mode]
 }
 for(const b of document.querySelectorAll('[data-quality]'))b.onclick=()=>state.setQuality(b.dataset.quality)
 $('#views').onclick=()=>{const open=$('nav').hidden;close();popup('nav','#views',open);if(open)$('nav [aria-current=true]')?.scrollIntoView({block:'nearest'})}
 $('#light').onclick=()=>{const open=$('#times').hidden;close();popup('#times','#light',open)}
 $('#section').onclick=()=>{const open=$('#cutmenu').hidden;close();popup('#cutmenu','#section',open)}
 for(const b of document.querySelectorAll('[data-section]'))b.onclick=()=>state.setView(+b.dataset.section)
 $('#depth').oninput=state.request
 $('#leave').onclick=()=>state.setView(current===19?2:4)
 $('#prev').onclick=()=>state.inc(-1);$('#next').onclick=()=>state.inc(1)
 $('#reset').onclick=()=>state.setView(0)
 $('#atlas').onclick=map;$('#help').onclick=()=>{close();$('#guide').showModal()}
 $('#save').onclick=async()=>{
  const btn=$('#save')
  btn.disabled=true;btn.querySelector('span').textContent='Preparing…'
  try{
   const sheet=await drawing(state.scene,state.renderer,$('#sheet canvas'),mapped)
   const data=await new Promise(resolve=>sheet.toBlob(resolve,'image/png'))
   const link=document.createElement('a')
   link.href=URL.createObjectURL(data);link.download='Hogwarts-plan.png';link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),20000)
  }finally{
   btn.disabled=false;btn.querySelector('span').textContent='Save drawing'
  }
 }
 $('#full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{
   const msg=$('#notice')
   msg.textContent='This window does not allow fullscreen. Press H to hide the controls.'
   msg.hidden=false;clearTimeout(timer);timer=setTimeout(()=>msg.hidden=true,4100)
  }
 }
 document.addEventListener('fullscreenchange',()=>{
  $('#full').setAttribute('aria-pressed',!!document.fullscreenElement)
  $('#full').title=document.fullscreenElement?'Exit fullscreen (F)':'Fullscreen (F)'
 })
 if(!document.fullscreenEnabled)$('#full').hidden=true
 document.querySelectorAll('dialog').forEach(d=>d.onclick=e=>{if(e.target===d||e.target.closest('button.close'))d.close()})
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||document.getElementById('loading'))return
  const k=e.key.toLowerCase()
  if(e.target.id==='depth'&&k.startsWith('arrow'))return
  if(k==='escape'){close();$('#ui').hidden=false;return}
  if(k==='m'){if($('#plan').open)close();else map();return}
  if(document.querySelector('dialog[open]'))return
  if(k==='x')state.setView(current===19?20:current===20?0:current===4||current===18?20:19)
  if(k==='t')state.setView(views.findIndex(v=>v[4]==='stairs'))
  if(k==='o')state.setView(views.findIndex(v=>v[4]==='observatory'))
  if(k==='g')state.setView(views.findIndex(v=>v[4]==='hall'))
  if(k==='v')station(0)
  if(k==='r'||k==='home')state.setView(0)
  if(k==='arrowright'||k==='arrowleft'){
   e.preventDefault()
   if(!e.repeat)state.inc(k==='arrowright'?1:-1)
  }
  if(k==='f')$('#full').click()
  if(k==='l')state.nextLight()
  if(k==='h'){$('#ui').hidden=!$('#ui').hidden;close()}
  if(k==='?')$('#help').click()
 })
 canvas.addEventListener('pointerdown',close)
 const bearing=$('#bearing svg')
 const compass=yaw=>bearing.style.transform='rotate('+yaw+'rad)'
 state.controls.addEventListener('change',()=>{compass(state.controls.getAzimuthalAngle());approach()})
 compass(state.controls.getAzimuthalAngle())
 return {display,arrows,quality,light,close,approach,compass}
}
