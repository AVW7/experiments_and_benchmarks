// Launches and their occupants are illustrative. Fleet order and approximate
// historical times follow the British inquiry's boat table. The last two
// collapsibles float free as the deckhouse goes under.
import {WL,X,deckY,smooth,mix} from './plan.js'
import {historical} from './flood.js'

export const sizes=[[9.144,2.769,1.2192],[7.67,2.17,.9144],[8.36,2.44,.914]]
const minutes=[0,90,125,80,135,75,75,65,90,100,100,105,105,115,110,115,115,120,145]
const stations=[65.67,55.5,45.33,35.16,-35.27,-45.48,-55.69,-65.9,65.58,65.82]
// Adjacent boats take diverging courses from their stations. C and D
// reuse the cutters' davits and leave inside the cutters' tracks.
const courses=[.48,.086,-.009,-.168,.193,.003,-.113,-.283,.186,-.017]
const reach=1.125
const sparZ=lift=>13.52+3.79*Math.sin(reach*lift)-1.98*Math.cos(reach*lift)
export function fleet(){
 const list=[]
 for(const s of [-1,1]){
   const start=list.length
   for(let j=0;j<10;j++){
     const id=j*2+(s>0?1:2),x=stations[j],y=deckY(9,x),type=j===0?1:j<8?0:2
     let z=s*(j===9?2.22:j===8?10.87:11.54)
     list.push({id,x,y,z,s,j,type,draft:type===0?.428:.341,bed:y+.446+(j===9?3.709:0)})
   }
   list[start].fold=list[start+8]
 }
 return list
}
function contact(sim,b){
 // A roof boat is free only once both of its saddles are awash.
 const depth=f=>{
   const body=b.x<X[10]&&f.aft?f.aft:f
   return body.h+b.x*body.q-b.bed-(b.j===9?b.draft*Math.hypot(1,body.q)+2.46*Math.abs(body.q):0)
 }
 let frames=sim.frames,index=frames.findIndex(f=>depth(f)>0)
 if(index<0)return sim.seconds
 // Interpolating this crossing matters. Near the plunge a six-second
 // sample can place a lifeboat metres below the exterior surface.
 const lo=frames[index-1],hi=frames[index]
 return mix(lo.t,hi.t,-depth(lo)/(depth(hi)-depth(lo)))
}
export function schedule(list,{sim,screenTime}){
 for(const b of list){
   b.at=Infinity
   if(!sim.sunk)continue
   const afloat=contact(sim,b)
   const planned=sim.mask===historical?minutes[b.id]*60:sim.seconds*minutes[b.id]/160
   let seconds=b.j===9?afloat:Math.min(afloat,planned)
   b.at=screenTime(seconds)
   const f=sim.at(seconds),{q,offset}=b.x<X[10]&&f.aft?f.aft:f
   b.awayX=offset+(b.x+(b.bed+(b.j===9?0:1.057))*q)/Math.hypot(1,q)
 }
}
export function launch(b,state){
 const {j,x,z,bed,draft,s:side,id}=b
 const roof=j===9,cutter=j===0
 const tau=state.t-b.at
 const hoist=roof?0:cutter?1:smooth(-5.34,-4.55,tau)
 const lift=roof?0:cutter?1:smooth(-4.55,-3.08,tau)
 let lower=roof?0:smooth(-3.08,0,tau)
 const arm=side*reach*lift
 const {q,h,offset}=x<X[10]&&state.f.aft?state.f.aft:state.f,cos=1/Math.hypot(1,q)
 const keel=bed+1.057*hoist
 let px=offset+(x+keel*q)*cos
 let py=mix(WL+(keel-h-x*q)*cos,WL-draft,lower)
 let pz=mix(z,side*sparZ(lift),lift)
 let pitch=-Math.atan(q)*(1-lower)
 if(roof){
   const d=2.46*Math.sin(pitch)
   const a=Math.max(py+d,WL-draft),b=Math.max(py-d,WL-draft)
   py=(a+b)*.5
   pitch=Math.asin((a-b)/4.92)
   lower=smooth(WL+.12,WL-draft,py)
 }
 const dt=Math.max(0,tau)
 // Distance in the transverse direction uses a smooth start and drag.
 // Do not multiply this motion by the changing time compression.
 const range=44+8.73*Math.sin(id*2.553)
 const distance=range*(1-Math.exp(-4.8*(dt-1.42*(1-Math.exp(-dt/1.42)))/range))
 const drift=smooth(0,4.54,dt),course=courses[j]+.028*Math.sin(id*1.421)
 if(tau>0){
   if(roof){py=WL-draft;pitch=0;lower=1}
   px=b.awayX+course*distance
   pz=(roof?z:side*sparZ(1))+side*distance
   py+=drift*.034*Math.sin(state.t*1.23+id*7.1)
 }
 const yaw=-drift*(.118+.327*Math.sin(id*7.9))
 let roll=drift*.021*Math.sin(id+state.t)
 if(state.swell&&tau>0){
   // The keel spans a short wave. Estimate heave, pitch and roll from
   // a cross of soundings in the same coordinates as the displaced sea.
   const c=Math.cos(yaw),s=Math.sin(yaw)
   const dx=sizes[b.type][0]*.329,dz=sizes[b.type][1]*.449
   const sample=(x,z)=>state.swell(px+c*x+s*z,pz+c*z-s*x)
   const a=sample(-dx,0),f=sample(dx,0),port=sample(0,-dz),star=sample(0,dz)
   const free=drift*smooth(14,18,Math.abs(pz))
   py+=free*(a+f+port+star+2*sample(0,0))/6
   pitch+=free*Math.atan2(f-a,2*dx)
   roll+=free*Math.atan2(port-star,2*dz)
 }
 return {px,py,pz,arm,tau,drift,lower,roll,yaw,pitch}
}
