// Right-handed frame: X forward, Z starboard. Positive yaw swings the bow to
// port. The iceberg is free to translate and turn. Its pressure face is also
// used to build the visible mesh. All three axes are in metres, time in s.
import {WL,L,X,center,clamp,smooth,mix} from './plan.js'
import {appendage,envelope as width,wing} from './wing.js'

export const entrySpeed=11.30
// The small last leak was in the forward starboard bunker of boiler room 5.
export const tearX=i=>i===5?X[5]-1.456:i===15?-115.66:Math.min(128.14,center(i))
const {sin,cos,abs,min,max,exp,hypot}=Math
export function faceZ(u,y){
  const k=Math.max(0,1-Math.abs(y+7.44)/7.6)
  return -15.64-3.24*k-.85*k**5+.0405*u*u+.08*sin(u*1.93+y*.527)+.03*cos(3.46*u-y)+max(0,y)*.162
}
// Moments from the closed triangle mesh. Tests reintegrate the
// immersed and total volumes separately and check these constants.
export const berg={
  mass:48e6, gx:-.0498, gy:-11.11901, gz:3.6264, cfx:-.0397,cfz:5.2979,
  rx:14.19052,ry:16.10949,rz:15.31241,gmX:1.38033,gmZ:2.35078
}
const {gx,gy,gz,cfx,cfz}=berg
export const iceRows=[-8.3,-7.44,-6.5,-4.4,-2.6,-1.05,.36,1.52,3.38]
export const columns=42
const slices=[]
for(let y of iceRows){
 for(let j=-23;j<columns-23;j++){
  const x=j*.4
  slices.push({x,z:faceZ(x,y),y,weight:.4*(y< -6?.86:1.39)})
 }
}
// The high shoulder clears the forward rails on the historical pass.
// It can bear on the wider afterbody in a hypothetical glancing pass.
// Measured from the same rendered mesh in tests/ice.test.mjs. Each row
// stores its first column, then the outermost ordinate in centimetres.
export const ridge=[
 [6,-869,-886,-915,-1192,-1230,-1228,-1218,-1141,-1196,-1230,-1202,-1152,-1319,-1330,-1327,-1339,-1334,-1316,-1299,-1305,-1305,-1295,-1287,-1287,-1282,-1319,-1314,-1284,-1253,-1240,-1193,-1178,-1138,-1102,-1059,-1011],
 [20,-1186,-1268,-1273,-1253,-1259,-1263,-1272,-1274,-1272,-1260,-1274,-1293,-1278,-1254,-1218,-1163,-1148,-1151,-1086,-1065,-1008,-972],
 [23,-1126,-1205,-1228,-1253,-1266,-1269,-1235,-1261,-1273,-1252,-1196,-1167,-1114,-1119,-1042,-1036,-993,-959,-791],
 [23,-938,-1133,-1259,-1306,-1326,-1311,-1280,-1280,-1273,-1223,-1157,-1097,-1068,-1055,-987,-958,-920,-845],
 [24,-1024,-1287,-1389,-1393,-1370,-1355,-1307,-1274,-1162,-1120,-964,-931,-815,-862,-874],
 [25,-1267,-1420,-1423,-1395,-1372,-1330,-1240,-1080],
 [26,-1381,-1422,-1388,-1364,-1324]
]
export const airStep=.625,airFirst=16,airBase=4,airBand=1.5
export const pressureRows=iceRows.length+ridge.length
const count=columns*pressureRows
for(let [j,[lead,...values]] of ridge.entries()){
 for(let [k,value] of values.entries()){
   const col=k+lead
   slices.push({x:(col-airFirst)*airStep,y:airBase+(j+.5)*airBand,z:value*.01,
     index:(iceRows.length+j)*columns+col,weight:airStep*airBand,upper:true})
 }
}
// A narrower well deck lies between raised decks at the stern. Include
// its rail and the crane pedestal, with a short transition at the ends.
export function deckEnvelope(x,h){
  const rail=21.7+.89*smooth(-89.,-105.,x)
  const a=width(x,h)
  const shoulder=13.54*smooth(-89.41,-88.02,x)*smooth(-64.,-76.,x)
  const aft=1.-smooth(-102.45,-101.35,x)
  const exposed=1.-smooth(rail-.6,rail+.3,h)*smooth(-86.3,-88.0,x)*(1.-aft)
  const raised=1.-aft*smooth(24.21,24.95,h)
  const crane=9.74*smooth(1.85,1.24,abs(x+92.3))*smooth(26.,24.51,h)
  return max(a*exposed*raised,shoulder,crane)
}
const referenceHz=120
const t0=0,t1=32
// Map a point in the glacial body to axes parallel to the sea, with
// the horizontal origin at the centre of mass. YXZ Euler order is
// shared with the renderer. Hold the centre of flotation on the sea.
export function iceAxes(turn,bank,pitch){
 const a=cos(turn),b=sin(turn),c=cos(bank),d=sin(bank),e=cos(pitch),f=sin(pitch)
 const A=a*e+b*d*f,B=b*d*e-a*f,C=b*c
 const D=c*f,E=c*e,F=-d
 const G=a*d*f-b*e,H=a*d*e+b*f,J=a*c
 const heave=-(cfx-gx)*D+gy*E-(cfz-gz)*F
 return {A,B,C,D,E,F,G,H,J,heave}
}
const strips=Array.from({length:32},(_,i)=>{
 const u=2*L*((i+.5)/32-.5)
 // Average the two ends where the bottom sweeps up.
 const h=WL*(1-.57*smooth(.864,1,abs(u/L)))
 return {u,depth:h/2,area:h*(2*L/32)}
})
const keys=['waterX','waterZ','shaftImpulse','discImpulse','wingTravel','nearVolume','deepVolume','upperVolume','surfaceForce','surfaceX','dissipation','bank','pitch','bankRate','pitchRate','volume','x','z','v','w','yaw','rate','roll','rollRate','ix','iz','iv','iw','turn','spin','force','forceX','forceZ','cx','cy','cz','impulse','sink','speed']
export function solveStrike(options={}){
  const hz=options.hz??referenceHz,dt=1/hz
  // Approximate the extra water accelerated by the berg with a
  // constant 1/2 added-mass coefficient. Only the solid mass enters
  // the restoring moment, and this is an uncertain approximation.
  const m=options.mass??52.214e6, solid=options.iceMass??berg.mass
  const M=solid*(1+(options.added??.5))
  const mx=m*1.055,mz=m*1.72
  const inertia=1.45*m*(.512*L)**2,rollI=m*19.7**2,iceI=M*berg.ry**2
  const xx=M*berg.rx**2,zz=M*berg.rz**2
  const plastic=options.plastic??.40
  const halfPlate=options.halfPlate??15*.3048
  const scars=new Float32Array(count)
  const history=options.history?new Float32Array((t1*hz+1)*count):null
  let volume=0,nearVolume=0,deepVolume=0,upperVolume=0,dissipation=0,bank=0,pitch=0,bankRate=0,pitchRate=0
  // A grazing approach. At initial tangency the stem has practically
  // no sideways speed. The rest swings toward the starboard side as
  // the bow starts to turn to port.
  const v0=options.speed??entrySpeed,r0=options.yawRate??.006,w0=options.sway??L*r0
  const grid=[],jointImpulse=new Float64Array(16),hits=Array(16).fill(Infinity),release=new Float64Array(16)
  let x=0,z=0,v=v0,w=w0,yaw=0,rate=r0,roll=0,rollRate=0
  let ix=(options.station??132)+gx,iz=0,iv=0,iw=0,turn=0,spin=0
  // Translate the two shapes into first tangency. The incoming normal
  // speed and subsequent forces follow from the shape and the helm.
  for(const p of slices)iz=max(iz,(p.upper?deckEnvelope:width)(ix-gx+p.x,WL+p.y)-p.z+gz)
  iz+=options.clearance??0
  let impulse=0,speed=v0,peak=0,shaftImpulse=0,discImpulse=0,wingTravel=0
  let cx=ix,cy=3.1,cz=0,waterX=0,waterZ=0
  for(let frame=0;frame<=t1*hz;frame++){
    const time=frame*dt
    const c=cos(yaw),s=sin(yaw),a=cos(turn),b=sin(turn)
    const relX=ix-x,relZ=iz-z
    const shaftStart=shaftImpulse,discStart=discImpulse
    let force=0,forceX=0,forceZ=0,yawTorque=0,rollTorque=0,iceTorque=0
    let surfaceForce=0,centre=0
    let meanX=0,meanY=0,meanZ=0,sink=0,tx=0,tz=0
    const R=iceAxes(turn,bank,pitch)
    if(s*relX+c*relZ<41)for(let j=0;j<slices.length;j++){
      const p=slices[j]
      // A strip on the ice in the moving hull frame. Roll is linearised
      // here and applied exactly as a rigid transform for rendering.
      const channel=p.index??j
      const q=p.x-gx,r=p.y-gy,l=p.z-gz+scars[channel]
      const iu=R.A*q+R.B*r+R.C*l,iuZ=R.G*q+R.H*r+R.J*l
      const arm=R.D*q+R.E*r+R.F*l,level=arm+R.heave
      const dx=relX+iu,dz=relZ+iuZ
      const u=c*dx-s*dz,zp=s*dx+c*dz-roll*level,h=WL+level+roll*zp
      if(u>L||u< -L)continue
      const envelope=p.upper?deckEnvelope:width
      const skin=envelope(u,h)
      const crush=skin-zp
      if(crush<=0)continue
      const guard=appendage(u,h)
      const shaft=guard>0&&skin===guard
      const disc=shaft&&Math.abs(u-wing.x)<1.71
      const slope=(envelope(u+.12,h)-envelope(u-.12,h))/.24
      const n=1/hypot(1,slope)
      const nx=n*(s-c*slope),nz=n*(c+s*slope)
      // Spin and heel both affect the velocity of the point in contact.
      const dvx=v+rate*dz-iv-spin*iuZ+(a*pitchRate-b*bankRate)*arm
      const dvz=w-rate*dx+rollRate*level-iw+spin*iu-(a*bankRate+b*pitchRate)*arm
      const closing=nx*dvx+nz*dvz,slip=nz*dvx-nx*dvz
      // Elastic loading, crushing plateau, dissipation on approach.
      const stress=min(3.8e6,crush*(options.k??2.1e6)+max(0,closing)*.65e6*min(1,crush*13))
      // Retain the permanently crushed part of the local indentation.
      // The remainder unloads elastically. No strip grows back on release.
      const total=crush+scars[channel]*max(.5,c*R.J+s*R.C)
      // At the screws the fast moving blades and edges of the
      // brackets cut into the ice. Represent this as a permanent
      // groove. Scale disc pressure for intermittent blade contact.
      const cut=p.upper?.872:disc?.957:shaft?.84:plastic
      const more=max(0,cut*(total-.031)-scars[channel])
      scars[channel]+=more
      volume+=more*p.weight
      const f=stress*p.weight*(disc?.391:p.upper?.51:1)
      if(shaft)shaftImpulse+=f*dt
      if(disc)discImpulse+=f*dt
      const mu=.101*clamp(slip*2,-1,1)
      const fx=f*(nx+mu*nz),fz=f*(nz-mu*nx)
      // The waterline spray is driven by the top of the contact patch.
      // Keep a separate volume budget for ice crushed at depth. Only
      // fragments near the surface are thrown into the air.
      const surface=p.upper?0:smooth(-2.4,-.63,level)
      nearVolume+=more*p.weight*surface
      if(p.upper)upperVolume+=more*p.weight
      else deepVolume+=more*p.weight*(1-surface)
      surfaceForce+=f*surface
      centre+=u*f*surface
      dissipation+=f*(mu*slip*dt+more*max(0,nx*R.C+nz*R.J))
      forceX+=fx;forceZ+=fz;force+=f
      yawTorque+=dx*fz-dz*fx
      rollTorque-=level*(s*fx+c*fz)
      iceTorque+=iuZ*fx-iu*fz
      tx+=arm*(b*fx+a*fz)
      tz-=arm*(a*fx-b*fz)
      meanX+=u*f;meanY+=h*f;meanZ+=skin*f
      sink=max(sink,total)
      if(p.upper)continue
      for(let i=0;i<16;i++){
        const span=abs(u-tearX(i))
        // One half-length either side of the joint. A force acts on
        // the fasteners even when its footprint is offset from the seam.
        if(span>halfPlate)continue
        const lever=1-span/halfPlate
        const load=f*lever/(1+((h-3.1)/1.829)**2)
        jointImpulse[i]+=dt*load
        if(load>2000)release[i]=time
        if(jointImpulse[i]>15000&&!Number.isFinite(hits[i]))hits[i]=time
      }
    }
    if(force>1){
      cx=meanX/force;cy=meanY/force;cz=meanZ/force
    }
    peak=max(peak,force)
    speed=c*v-s*w
    if(history)history.set(scars,frame*scars.length)
    const surfaceX=surfaceForce>0?centre/surfaceForce:cx
    grid.push({time,waterX,waterZ,shaftImpulse:shaftStart,discImpulse:discStart,wingTravel,nearVolume,deepVolume,upperVolume,surfaceForce,surfaceX,dissipation,bank,pitch,bankRate,pitchRate,volume,x,z,v,w,yaw,rate,roll,rollRate,ix,iz,iv,iw,turn,spin,force,forceX,forceZ,cx,cy,cz,impulse,sink,speed})
    // Equal and opposite impulses at each contact point, with effective
    // masses including entrained water. Restoring moment about the keel
    // direction and fluid damping keep the long-period heel bounded.
    impulse+=force*dt
    // Braking impulse on the starboard screw. One effective inertia
    // represents shaft, engine and blades. The blade tip has a much
    // larger moment arm than the casing. A jam cannot reverse rotation.
    const moment=.033*(shaftImpulse-discImpulse)+.87*discImpulse
    wingTravel+=dt*max(0,1-moment/(287000*7.84))
    // Cross-flow drag. Resolve the velocity normal to each area of
    // underwater profile, including the local swing of the stern.
    const side=s*v+c*w
    let sideForce=0
    for(const {u,depth,area} of strips){
      const slip=side-u*rate-depth*rollRate
      const drag=-.5*1025*(options.cross??1)*area*abs(slip)*slip
      sideForce+=drag
      yawTorque-=u*drag
      rollTorque-=depth*drag
    }
    const iceDrag=.5*1025*(options.drag??.81)*1143*hypot(iv,iw)
    const dragX=sideForce*s,dragZ=sideForce*c
    waterX+=dt*(dragX-iceDrag*iv);waterZ+=dt*(dragZ-iceDrag*iw)
    v+=dt*(dragX-forceX)/mx;w+=dt*(dragZ-forceZ)/mz
    rate+=dt*(yawTorque/inertia-(options.resistance??.066)*rate)
    rollRate+=dt*(rollTorque/rollI-.443*rollRate-.119*roll)
    iv+=dt*(forceX-iceDrag*iv)/M;iw+=dt*(forceZ-iceDrag*iw)/M
    spin+=dt*(iceTorque/iceI-.214*spin)
    bankRate+=dt*((tx-solid*9.81*berg.gmX*bank)/xx-.227*bankRate)
    pitchRate+=dt*((tz-solid*9.81*berg.gmZ*pitch)/zz-.242*pitchRate)
    bank+=dt*bankRate;pitch+=dt*pitchRate
    x+=v*dt;z+=w*dt;yaw+=rate*dt;roll+=rollRate*dt
    ix+=iv*dt;iz+=iw*dt;turn+=spin*dt
  }
  function at(seconds){
    const t=clamp(seconds,t0,t1)*hz
    const j=Math.min(Math.floor(t),grid.length-2)
    const f=t-j,A=grid[j],B=grid[j+1]
    let value={time:seconds}
    for(let k of keys)value[k]=mix(A[k],B[k],f)
    return value
  }
  function sampleDamage(seconds,out){
    if(!history||seconds<=0)return out.fill(0)
    const t=clamp(seconds,0,t1)*hz,i=Math.min(Math.floor(t),grid.length-2)
    for(let j=0;j<scars.length;j++){
      const k=i*scars.length+j
      out[j]=mix(history[k],history[k+scars.length],t-i)
    }
    return out
  }
  return {hits,release,grid,at,peak,impulse,jointImpulse,mx,mz,M,scars,sampleDamage}
}


// Compute the run once. Rewinding and direct seeks sample the same solution.
export const strike=solveStrike({history:typeof document!=='undefined'})
// With every station sealed, show a clean pass in parallel. Even at
// the broadest station the furthest ice spur still clears the shell.
export const miss=solveStrike({clearance:18.5,sway:0,yawRate:0})
// The editor can put the first opening well aft of the historical
// scrape. Give those runs their own glancing course. Intersect the ice
// at the selected station, approaching with a modest transverse component.
// These are illustrative oblique encounters, not measured 1912 manoeuvres.
const lateral=[0,0,0,0,.33,.96,1.28,1.28,1.23,1.145,1.325,2.426,3.11,3.57,1.95,1.46]
const store=new Map()
export const firstOpen=mask=>mask===0?-1:31-Math.clz32(mask&-mask)
export function motionFor(mask){
 if(!mask)return miss
 const i=firstOpen(mask)
 if(i<4)return strike
 if(store.has(i))return store.get(i)
 const sway=lateral[i]
 // Aft of the raised promenade, its end can catch the high shelf
 // before the submerged nose reaches the hold. Start at that tangency.
 const lead=i===14?11.41:3.41
 const result=solveStrike({station:tearX(i)+lead,sway,speed:Math.sqrt(entrySpeed**2-sway**2),
    yawRate:.004,history:typeof document!=='undefined'})
 // Limit WebGL clients to three other pressure histories. The batch
 // audit needs only the much smaller paths without the history arrays.
 if(typeof document!=='undefined'&&store.size>=3)store.delete(store.keys().next().value)
 store.set(i,result)
 return result
}

const schedules=new WeakMap()
export function schedule(motion){
 if(schedules.has(motion))return schedules.get(motion)
 let direct=0,anchor=-1
 const hit=motion.hits.slice(),duration=Array(16).fill(0)
 for(let i=0;i<16;i++)if(Number.isFinite(hit[i])){
    direct|=1<<i;anchor=i;duration[i]=Math.max(1/referenceHz,motion.release[i]-hit[i])
 }
 // Disconnected openings and damage beyond the pressure footprint
 // are hypothetical. Continue the tear from the last loaded joint
 // at the relative separation speed instead of claiming another hit.
 if(anchor>=0){
   const leaving=motion.at(Math.max(7,motion.release[anchor]+.05))
   for(let i=0;i<16;i++)if(!Number.isFinite(hit[i])){
     hit[i]=Math.max(0,hit[anchor]+(tearX(anchor)-tearX(i))/(leaving.v-leaving.iv))
     duration[i]=1.95/(leaving.v-leaving.iv)
   }
 }else{
   hit.fill(0);duration.fill(1)
 }
 const timing={hit,duration,direct}
 schedules.set(motion,timing)
 return timing
}
export const baseline=schedule(strike)
export const hitAt=(i,plan=baseline)=>plan.hit[i]
export const fractureTime=(i,plan=baseline)=>plan.duration[i]
export const aperture=(i,seconds,plan=baseline)=>smooth(plan.hit[i],plan.hit[i]+plan.duration[i],seconds)

// A moving origin keeps the liner by the camera without dragging the
// iceberg through it. Until the last pressure pulse both bodies are in
// this same frame. As the camera settles it resumes tracking the course.
export function encounter(seconds,age,enabled,motion=enabled?strike:miss){
 const early=seconds<0,late=max(0,seconds-t1)
 const t=early?seconds:min(seconds,t1)
 const p=motion.at(t)
 if(early){
   p.x=t*p.v;p.z=t*p.w;p.yaw=t*p.rate
 }
 const lock=smooth(-6.15,-2.2,t)*(1-smooth(9.8,19.8,age))
 const follow=1-smooth(10.,18.,t)
 const x=(p.x-(entrySpeed-4.16)*t)*lock*follow,z=p.z*lock*follow
 const yaw=p.yaw*lock*follow,roll=p.roll*lock
 const relative=yaw-p.yaw
 const a=cos(relative),b=sin(relative)
 // Continue past the stern as the voyage clock accelerates.
 const trail=late>0?min(late,96):0
 const relX=p.ix-p.x+(p.iv-p.v)*trail,relZ=p.iz-p.z+(p.iw-p.w)*trail
 const cgx=x+relX*a+relZ*b,cgz=z-relX*b+relZ*a
 // The contact solve ends after separation. Continue the small damped
 // angles analytically so that the berg never snaps back to vertical.
 const turn=p.turn+relative+p.spin*(1-exp(-.214*late))/.214
 const bank=decay(p.bank,p.bankRate,.227,berg.gmX,berg.rx,late)
 const pitch=decay(p.pitch,p.pitchRate,.242,berg.gmZ,berg.rz,late)
 const R=iceAxes(turn,bank,pitch)
 const ix=cgx-R.A*gx-R.B*gy-R.C*gz, iz=cgz-R.G*gx-R.H*gy-R.J*gz
 const iy=R.heave-R.D*gx-R.E*gy-R.F*gz
 // Fixed-world observation points need the inverse change of origin.
 const originX=x-p.x*a-p.z*b,originZ=z+p.x*b-p.z*a
 return {x,z,yaw,roll,originX,originZ,relative,ix,iy,iz,turn,bank,pitch,cgx,cgz,
    shaftImpulse:p.shaftImpulse,discImpulse:p.discImpulse,wingTravel:p.wingTravel,speed:p.speed,throughWater:hypot(p.v,p.w),force:p.force,cx:p.cx,cy:p.cy,cz:p.cz,pressure:motion.peak?p.force/motion.peak:0,
    crush:p.sink,impulse:p.impulse,active:seconds>=0&&seconds<t1}
}
function decay(x,v,c,gm,r,t){
 if(t===0)return x
 const d=c*.5,w=Math.sqrt(9.81*gm/(1.5*r*r)-d*d)
 return exp(-d*t)*(x*cos(w*t)+(v+d*x)*sin(w*t)/w)
}
export function localPoint(x,y,z,m){
 if(!m)return [x,y,z]
 const a=cos(m.yaw),b=sin(m.yaw),u=cos(m.roll),v=sin(m.roll)
 const normal=z*u+(y-WL)*v
 return [m.x+x*a+normal*b,WL+(y-WL)*u-z*v,m.z-x*b+normal*a]
}
