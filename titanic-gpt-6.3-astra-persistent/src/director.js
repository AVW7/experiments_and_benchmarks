import * as T from 'three'
import {carry,seaSeat,cameraPose,exposed,sequence} from './viewpoints.js'
import {tourLook} from './tour-look.js'
import {bridgeLens} from './stops.js'
import {jointPose} from './inspection.js'
import {spline,impact,finish} from './voyage.js'
import {berg,tearX,firstOpen,localPoint} from './contact.js'
import {smooth,clamp,mix,WL,width,X} from './plan.js'
export const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const rad=180/Math.PI
export const front=[0,20,0,.024,.049,270]
// x, y, z, azimuth, elevation and radius of the crane. A ship-length
// shot, a move in on the impact, then two looks inside the lower spaces.
const shots=[
 [0,57.7,25.5,0,.724,.121,174.5],
 [4.2,35.55,22.63,0,.496,.127,228],
 [10,11.35,20.66,0,.174,.061,256.6],
 [14,3,21.12,0,.045,.035,259],
 [15.2,7,21.12,0,.014,.035,258],
 [17,48,20.6,0,.095,.119,212],
 [18.54,83.5,18.56,4,.548,.306,155],
 [20.058,110.43,14.5,7,1.119,.397,96],
 [21.293,118.5,15.3,5.7,1.401,.284,72],
 [22.547,115,13.34,5.3,1.478,.169,55],
 [23.284,109.33,12.14,5.86,1.477,.092,41],
 [24.106,101.8,8.47,5.83,1.488,.022,30],
 [25.053,90.51,4.232,5.72,1.538,-.023,17.01],
 [25.72,84.117,3.23,6.891,1.648,-.142,7.411],
 [26.023,83.989,3.114,7.036,1.567,-.204,4.29],
 [26.34,83.941,3.033,7.04,1.391,-.329,2.542],
 [26.76,83.858,3.042,6.924,1.194,-.334,1.648],
 [27.44,83.731,3.049,6.883,1.037,-.253,1.436],
 [28.25,83.728,3.056,6.872,.913,-.154,1.405],
 [29.127,83.467,3.073,6.903,.681,-.126,1.538],
 [29.54,83.291,3.094,6.983,.537,-.093,2.718],
 [30.26,82.682,3.167,6.681,.237,.075,6.737],
 [31.352,82.247,3.589,2.688,.146,.091,10.04],
 [32.682,81.672,2.913,1.223,.169,.091,7.683],
 [33.504,81.547,2.853,.976,.186,.089,7.31],
 [35.55,78.047,4.021,-.205,.055,.135,12.962],
 [37.524,79.89,5.297,-.465,-.166,.116,20.08],
 [40.2,85.79,8.03,0,-.131,.097,42.21],
 [49,39,15,0,-.074,.086,192],
 [54,30,16,0,.028,.074,211],
 [59,54,11.5,0,.098,.082,95],
 [62.496,58.47,6.51,.186,-.068,.153,25.183],
 [64.27,58.14,6.514,.464,-.178,.104,15.493],
 [65.647,58.125,7.271,.711,-.232,.101,13.556],
 [66.82,57.485,7.839,.63,-.254,.12,15.561],
 [69.738,50.732,8.47,-.146,-.167,.115,48.619],
 [78,15,18,0,-.081,.086,221],
 [85,0,20,0,-.032,.056,271],
 [92,-2,21,0,-.056,.052,272],
 [98,-15,22,0,-.178,.084,268],
 [103,-49,20,0,-.376,.114,216],
 [108,-72,16,0,-.561,.098,149],
 [113,-75,12,0,-.65,.073,132]
]
// Keep visual space ahead of the moving stern. The view converges on
// the computed mid-stern track as the after section alone stays afloat.
const breaking=[
 ...shots.filter(p=>p[0]<=78),
 [84,1,21,0,-.067,.075,272],
 [87,-7.2,22,0,-.088,.077,264],
 [90,-19.2,20,0,-.123,.052,240],
 [93,-29.1,20.1,0,-.201,.046,211],
 [95.5,-36.9,21,0,-.324,.021,194],
 [98.5,-49.38,23.34,0,-.561,-.039,162],
 [100.31,-52.76,26.93,0,-.792,-.066,153],
 [102.65,-41.93,23.79,0,-.903,-.057,142],
 [104.05,-23.69,25.24,0,-.964,-.009,139],
 [105.6,4.37,27.39,0,-1.017,.054,134],
 [107.5,27.9,28.4,0,-.968,.074,126],
 [109.84,31,17.52,0,-.897,-.026,124],
 [111.8,28.6,14.72,0,-.819,-.021,126],
 [113,28.34,13.93,0,-.797,-.017,126]
]
const intro=shots.slice(0,5)
// Follow the ice round the shoulder, then follow the first chosen
// opening. The outward angle at the stern clears its flared topsides.
function followJoint(s,i){
 const x=tearX(i),ice=s.collision.grid[0].ix-berg.gx
 const shelf=width(ice,WL),z=width(x,3.1)
 const rake=smooth(-42,-96,x),bow=smooth(46,127,x)
 const lower=i>=14?1:0,tight=i===5?.77:i===0||i===15?.86:1.
 // Relative to initial contact, a joint on the bow can arrive at
 // the ice seconds later than a glancing contact amidships.
 const delay=s.sim.plan.hit[i]
 const a=21+Math.min(2.35,delay)
 const forward=i===1||i===2
 const track=forward?1.599:1.47-.157*rake-(i===15?.284:i===14?.116:i===13?.098:0)
 const lead=forward?(i===1?4.2:6.9):0
 const neck=Math.max(4.24,ice-x-delay*11.03)
 const near=width(x,WL)
 const [sx,sy,sz,sa,se,sr]=jointPose(i,16/9)
 return [
   ...intro,
   [16.68,ice*.62,19.77,4,.407,.231,190],
   [18.27,ice-10,14.36,shelf+2.41,1.126-.131*rake,.346,94],
   [19.25,ice-4.66,12.46,shelf+1.06,1.386-.145*rake,.159,59.39],
   [20+delay*.6,mix(ice,x,.457)-2.53,10.23,near+.714,forward?1.526:1.44-.079*rake,.067,35.77],
   [20.82+delay*.864,x+neck*.87,5.047,mix(z,near,.43)+.562+1.017*lower,track,.027,19.432+lead],
   [a+.4,x+1.768+lead*.514,3.926,z+.542+1.376*lower,track-.012,-.039-.124*lower,13.719+lead*.617],
   [a+1.51,x-.31+lead*.316,3.215,z+.162+.56*lower,forward?1.557:1.385-.092*rake-.213*lower-(i===13?.063:0),-.047-.17*lower,8.332+lead*.958],
   [a+2.265,x-.514+lead*.175,3.068,z-.018,forward?1.511:1.216-.048*rake-.306*lower+(i===12?.13:0),-.137-.146*lower,5.6*tight+lead*1.1],
   [a+3.11,x-.251,3.111,z-.078,forward?1.366:1.-.218*rake+.053*bow+(i===12?.195:0),-.151-.067*lower,3.513*tight+lead*.914],
   // Follow the bowed lap and loose rivets, then clear the side
   // before the cutaway reaches this station.
   [a+4.236,sx+.063,sy+.014,sz+.021,sa+.423+(forward?.25:0),se-.072,sr*(forward?1.987:1.241)],
   [a+4.849,sx+.005,sy,sz,sa+.077,se-.013,sr*1.031],
   [a+5.319,sx-.053,sy-.006,sz-.015,sa-.073,se+.07,sr*1.499],
   [a+6.27,x-.55,3.116,z*.877+.34,.218,.066-.268*lower,6.916*tight],
   [a+7.447,x-1.147,3.239,z*.313+.816,.087,.095-.21*lower,8.786],
   [a+8.835,x-1.232,2.946,1.275,.104,.094,6.437*tight],
   [33.39,x-1.814,2.78,1.056,.213,.077,7.423*tight]
 ]
}
const nearMiss=[
 ...intro,
 [18.94,62.5,14.327,7.5,.455,.312,184],
 [22,85,13.63,16,.676,.456,138],
 [27.1,76,13.5,16,.846,.564,141],
 [32.2,57.243,15.53,9,.563,.46,176],
 [40,2,19,0,.097,.126,264]
]
const wideEnd=[[55,-4,18,0,-.095,.075,273],[84,0,19,0,.053,.061,272],[112,0,20,0,.04,.052,276]]
const pass=[...nearMiss,...wideEnd]
// Compare neighbouring openings at the same elapsed ship time. The
// view spans both sides of boiler room 6. Its centre moves down with
// that deck as the ship trims. These keyframes only choose a viewpoint.
function watchBulkheads(s){
 const time=s.screenTime(90*60)
 const glide=(at,x,y,az,el,r)=>{
   const f=s.sim.at(at),c=1/Math.hypot(1,f.q),b=-f.q*c
   return [s.screenTime(at),c*x-b*y+f.offset,b*x+c*y+WL-c*f.h,.255,az,el,r]
 }
 return [
   glide(3322,78.31,11.12,-.149,.119,64.33),
   glide(4400,69.98,10.46,-.124,.088,41.46),
   glide(5400,66.08,9.8,-.073,.083,33.6),
   glide(5900,64.92,9.69,-.033,.072,33.29),
   [s.screenTime(5900)+6.98,49.63,10.78,0,.048,.077,82.26],
   [s.screenTime(5900)+15.32,2.34,18.83,0,.018,.058,265.5],
   ...wideEnd.filter(p=>p[0]>time+22.)
 ]
}
const trips=new WeakMap()
function custom(s){
 const {sim}=s
 if(!sim.mask)return pass
 if(trips.has(sim))return trips.get(sim)
 const first=firstOpen(sim.mask),last=31-Math.clz32(sim.mask)
 const x=clamp((X[first]+X[last+1])*.5,-113,114)
 const length=X[first]-X[last+1]
 const span=clamp(15+length*1.16,28,251)
 const hold=sim.mask&8
 const from=hold?shots.slice(0,shots.findIndex(p=>p[0]>33.36)):followJoint(s,first)
 const near=from.at(-1)[1]
 const spread=Math.abs(near-x)
 const target=[
   ...from,
   [35.96,mix(near,x,.184),6.5+span*.012,.31,.134,.122,Math.max(20.65,span*.347,.762*spread)],
   [40.81,x,10.628+span*.026,0,.024,.097,span],
   [44.115,x*.94,11.67+span*.021,0,-.067,.091,span*1.066],
   ...(sim.mask===15||sim.mask===31?watchBulkheads(s):wideEnd)
 ]
 trips.set(sim,target)
 return target
}
export function shot(s){
 const p=spline(s.historical?(s.yieldAt?breaking:shots):custom(s),s.t)
 if(s.contact&&s.t>14&&s.t<41){
   const m=s.contact
   const follow=!s.mask?smooth(19.91,35.69,s.t)*.9:s.mask&8?smooth(18.67,24.3,s.t):smooth(16.6,20.65,s.t)
   const v=localPoint(p[0],p[1],p[2],m)
   for(let i=0;i<3;i++)p[i]=mix(p[i],v[i],follow)
   p[3]+=m.yaw*follow
 }
 return p
}
// The default pass stays outside the hull, including the short dive
// along the starboard seam. Rise clear on the bow side of the ice and
// let the profile of the whole liner show the changing trim.
const passOutside=[
 ...shots.filter(p=>p[0]<=29.127),
 [29.73,83.61,3.178,6.914,.764,-.046,3.41],
 [30.57,84.14,4.2,6.92,.705,.083,9.48],
 [31.58,86.12,6.48,6.91,.764,.198,23.86],
 [32.84,88.63,11.92,5.7,.85,.231,46.91],
 [35.12,91.37,16.3,4.2,.922,.19,81.09],
 [40.22,76,17.4,2,.843,.139,130.73],
 [47.16,45.93,19,0,.662,.084,204.4],
 [57.76,14,20.29,0,.28,.048,252.3],
 [71,5.11,18.69,0,.097,.025,264.03],
 [80.63,1.22,19.39,0,.016,.069,272],
 ...breaking.filter(p=>p[0]>=84)
]
const profile=[[0,0,22,0,.028,.056,273],[31,0,22,0,.016,.055,273],
 [54,0,20,0,0,.034,273],[84,0,20,0,0,.034,273],[94,-12,22,0,0,.041,271],
 [104,-16,22,0,0,.04,264],[111,-1,19,0,0,.038,252]]
const openSea=[...nearMiss,[49,8,20,0,.063,.087,263],[70,0,19,0,.018,.078,270],...breaking.filter(p=>p[0]>=84)]
export function outside(s,side=false){
 const p=spline(side?profile:s.mask&8?passOutside:s.mask?openSea:pass,s.t)
 if(s.contact&&s.t>14&&s.t<41){
   const follow=side?smooth(15,22,s.t)*.67:s.mask&8?smooth(18.67,24.3,s.t):smooth(19.91,35.69,s.t)*.9
   const v=localPoint(p[0],p[1],p[2],s.contact)
   for(let i=0;i<3;i++)p[i]=mix(p[i],v[i],follow)
   p[3]+=s.contact.yaw*follow
 }
 return p
}
const openHold=[[15.2,-126],[20.62,140],[29.87,140],[30.55,94.5],[31.02,86.15],[31.74,76.03],[32.39,51.5],[34.24,-126]]
const trace=[[15.2,-126],[20.91,140],[26.58,140],[30.74,80.5],[32.63,48],[34.54,-4],[37.79,-126]]
export function revealAt(s){
 if(s.t>15.2&&s.t<37.79){
    if(!s.mask||s.mask&8)return spline(s.mask?openHold:trace,s.t)[0]
    // Reveal the section through this particular joint. The close
    // camera starts outside and must stay outside until it is open.
    const i=firstOpen(s.mask),x=tearX(i),a=21+s.sim.plan.hit[i]
    return spline([[15.2,-126],[18.815,140],[a+5.63,140],[a+6.29,Math.min(139,x+10.4)],
      [a+6.79,x+2.7],[a+7.402,Math.max(-125,x-7.44)],[a+8.425,Math.max(-126,x-32)],[34.24,-126]],s.t)[0]
 }
 if(!s.sim.sunk||s.t<84)return s.reveal
 return mix(s.reveal,140,s.yieldAt?smooth(84.87,90.36,s.t):smooth(90.6,99.7,s.t))
}
// Hold a viewpoint in the stationary sea frame. Here the ship travels
// its full simulated distance while the ice responds to the impulse.
// Ease out of that frame before the accelerated flooding clock takes over.
export function stationary(s){
 const p=outside(s,true)
 const k=smooth(11.93,15.41,s.t)*(1-smooth(30.61,36.72,s.t))
 if(!k)return p
 const m=s.contact
 const x=s.collision.grid[0].ix-berg.gx+1
 const z=s.mask?7.2+width(x,WL):15.8,c=Math.cos(m.relative),a=Math.sin(m.relative)
 const fixed=[m.originX+x*c+z*a,17.6,m.originZ-x*a+z*c,1.274+m.relative,.347,126.44]
 const v=poseAt(p,fixed,k)
 // A head-on transition to the narrow breach would cut through the ice.
 // This route stays high through the pass and returns via a wide lens.
 if(s.t>30.61&&s.t<36.72){
    const t=smooth(30.61,36.72,s.t)
    const near=smooth(32,36.72,s.t)
    const settle=p
    v[0]=mix(fixed[0],settle[0],t)
    v[1]=mix(fixed[1],settle[1],near)
    v[2]=mix(fixed[2],settle[2],t)
    v[3]=mix(fixed[3],settle[3],t)
    v[4]=mix(fixed[4],settle[4],t)
    v[5]=mix(fixed[5],settle[5],near)
 }
 return v
}
// A second pass from the starboard rail. The position of the eye is
// specified in metres above the hull, independently of lens length.
// Preserve eye height on portrait displays so the camera cannot move
// back through the hatch. The horizon stays level during the heel.
const overRail=[
 [13.34,37.8,42,189,-.195,.101,192],
 [16.51,79.65,38.3,53.5,-.244,.309,43],
 [17.67,88.31,32.64,16.82,-.512,.485,16.3],
 [18.67,90.746,27.06,5.13,-1.365,.311,9.38],
 [20.37,89.56,23.122,5.683,-2.179,-.027,8.67],
 [22.19,89.77,23.095,5.621,-2.399,-.037,8.47],
 [24.24,90.054,23.118,5.104,-2.681,-.016,8.293],
 [25.81,90.393,23.178,4.36,-2.76,-.065,8.173],
 [26.73,90.705,23.391,3.588,-3.035,.003,8.341],
 [27.896,91.164,23.946,2.403,-3.794,.176,8.93],
 [29.27,91.57,24.218,1.814,-3.999,.235,9.18],
 [30.52,91.191,24.447,2.066,-4.115,.349,9.193],
 [31.76,88.3,25.51,5.32,-4.57,.431,9.7],
 [32.31,87.342,25.964,8.13,-4.951,.46,10.66],
 [32.93,87.29,26.312,12.39,-5.423,.487,12.772],
 [34.605,86.38,24.07,26.85,-6.17,.427,24.61],
 [36.04,84.77,18.76,29.37,-6.304,.348,29.31],
 [38.12,81.86,11.18,31.58,-6.32,.168,31.49],
 [40.02,81.91,11.73,41.47,-6.413,.097,41.61]
]
export function forwardDeck(s){
 const [x,y,z,az,el,r]=spline(overRail,s.t)
 const c=Math.cos(s.angle),b=Math.sin(s.angle),m=s.contact
 const [u,v,w]=localPoint(c*x-b*y+s.offset,b*x+c*y+s.shift,z,m)
 const a=az+m.yaw,d=Math.cos(el)*r
 return [u-Math.sin(a)*d,v-r*Math.sin(el),w-Math.cos(a)*d,a,el,r]
}
const vec=new T.Vector3()
function poseAt(a,b,f){
 return a.map((x,i)=>{
   if(i===5)return Math.exp(mix(Math.log(x),Math.log(b[i]),f))
   if(i===3)return x+Math.atan2(Math.sin(b[i]-x),Math.cos(b[i]-x))*f
   return mix(x,b[i],f)
 })
}
// Describe an orbit in another coordinate system without changing
// either its line of sight or its lens-to-subject distance.
export function transformPose(p,matrix){
 if(!matrix)return p
 const target=V3(...p).applyMatrix4(matrix)
 const [az,el]=[p[3],p[4]]
 const sight=V3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).transformDirection(matrix)
 return [...target.toArray(),Math.atan2(sight.x,sight.z),Math.asin(clamp(sight.y,-1,1)),p[5]]
}
function bridgeStop(p){
 return p[5]<17&&p[2]<-.65&&p[1]>29.19&&p[1]<29.77&&p[0]>65.17&&p[0]<71.86
}
function bowStop(p){
 return p[0]>114.4&&p[0]<115.3&&p[2]>-.5&&p[1]>26.3&&p[1]<27&&p[5]<14.5
}
function forecastleRail(p,door){
 // Circle the outer end of the forestay before descending between
 // the two anchor winches. The lens stays ahead of the foremast.
 const r=p[5],w=smooth(door[5],23.75,r)
 return [door[0],door[1],door[2],mix(door[3],-.309,w),mix(door[4],.329,w),r]
}
function underDeck(p,frame){
 // Ease under the overhang of the boat deck as the camera crosses
 // the guardrail. Apply this constraint in the ship's own frame.
 const l=transformPose(p,frame)
 const x=l[0]+l[5]*Math.sin(l[3])*Math.cos(l[4])
 const z=l[2]+l[5]*Math.cos(l[3])*Math.cos(l[4])
 const y=l[1]+l[5]*Math.sin(l[4])
 if(y<27.24||Math.abs(x)>91||z>28||l[1]>27.99)return p
 const can=smooth(91,76,Math.abs(x))*smooth(28,16.3,z)*smooth(27.99,27.03,l[1])
 const cap=27.24+.285*Math.tanh((y-27.24)/.285)
 const out=l.slice()
 out[4]=Math.asin(clamp((mix(y,cap,can)-l[1])/l[5],-1,1))
 return transformPose(out,frame?.clone().invert())
}
function rightWing(p,door){
 // One clear passage ahead of the starboard cutter, inboard past
 // its forward davit, then under the bridge canopy. Bend the rail
 // about the room rather than steering through the collapsible.
 const r=p[5],u=smooth(door[5],13.444,r),v=smooth(door[5],10.055,r)
 const x0=door[0]+Math.sin(door[3])*Math.cos(door[4])*door[5]
 const y0=door[1]+Math.sin(door[4])*door[5]
 const az=mix(x0,70.977,u),el=mix(y0,30.214,v)
 const x=mix(door[0],door[0]<68?67.56:71.21,smooth(door[5],15,r))
 const y=mix(door[1],29.536,v)
 const elevation=Math.asin(clamp((el-y)/r,-1,1))
 const angle=Math.asin(clamp((az-x)/(r*Math.cos(elevation)),-1,1))
 return [x,y,door[2],angle,elevation,r]
}
// During a change of scale, cover equal ratios of distance per unit
// time. Move the point of interest with the remaining linear distance,
// so the lens is already over the correct seat before it reaches a cup.
export function crane(a,b,f,shipFrame){
 if(f<=0)return a.slice()
 if(f>=1)return b.slice()
 const r0=a[5],r1=b[5]
 const span=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 const from=transformPose(a,shipFrame),to=transformPose(b,shipFrame)
 const arrival=bridgeStop(to)?rightWing:bowStop(to)?forecastleRail:null
 const departure=bridgeStop(from)?rightWing:bowStop(from)?forecastleRail:null
 const arrive=!!arrival,leave=!!departure
 const both=arrive&&leave&&arrival===departure
 const height=both?Math.max(7.753,r0,r1):clamp(8+span*.76,arrive||leave?43:8,218)
 let radius=Math.exp(mix(Math.log(r0),Math.log(r1),f))
 let crest=.5
 const out=height>Math.max(r0,r1)*1.09&&span>1.6
 let aim=clamp((radius-r0)/(r1-r0||1))
 if(Math.abs(r0-r1)<.000001)aim=f
 if(out){
   // Clear the compartment through its open face before traversing.
   const h=Math.log(height)
   const up=h-Math.log(r0),down=h-Math.log(r1)
   const mid=clamp(up/(up+down),.27,.73)
   crest=mid
   let u=f<mid?f/mid:(1.-f)/(1.-mid)
   const lift=1.-(1.-u)**1.64
   radius=Math.exp(h-(1.-lift)*(f<mid?up:down))
   aim=smooth(mid*.23,mid+.79*(1.-mid),f)
 }else{
   const even=smooth(.4,1.56,Math.abs(Math.log(r1/r0)))
   aim=mix(f,aim,even)
 }
 let p=poseAt(a,b,aim)
 p[5]=radius
 const over=(1.-smooth(2.6,11.,Math.min(r0,r1)))*smooth(.56,2.1,radius)*(1.-smooth(2.1,10.,radius))
 const ramp=smooth(0.,.21,f)*smooth(1.,.79,f)
 p[4]+=over*ramp*.103
 if(both){
   const local=poseAt(from,to,aim)
   local[5]=radius
   const z0=from[5]*Math.sin(from[4]),z1=to[5]*Math.sin(to[4])
   local[4]=Math.asin(clamp(mix(z0,z1,aim)/radius,-1,1))
   return transformPose(local,shipFrame?.clone().invert())
 }
 if((arrive&&(!out||f>=crest))||(leave&&(!out||f<crest))){
   let w=1.-smooth(19.69,42.62,radius)
   if(!out)w*=arrive?smooth(0,.247,f):1.-smooth(.753,1,f)
   if(w>0){
     const toRoom=arrive&&(!leave||f>=crest)
     const guided=toRoom?arrival(p,to):departure(p,from)
     p=poseAt(p,transformPose(guided,shipFrame?.clone().invert()),w)
     if(w>.999999)return p
   }
 }
 if(arrival===forecastleRail||departure===forecastleRail){
    // Sweep outside the hull before turning back along the foredeck.
    const arc=smooth(21,39,radius)*(1.-smooth(99,150,radius))*smooth(0,.16,f)*smooth(1,.84,f)
    let yaw=Math.atan2(Math.sin(p[3]),Math.cos(p[3]))
    let turn=Math.sign(yaw)*(.532+.186*Math.tanh((Math.abs(yaw)-.532)/.186))
    if(Math.abs(yaw)>.532)p[3]+=(turn-yaw)*arc
 }
 const toA=to[1]>26&&to[1]<27.04&&to[2]<-.27&&to[5]<22
 const fromA=from[1]>26&&from[1]<27.04&&from[2]<-.27&&from[5]<22
 return toA||fromA?underDeck(p,shipFrame):p
}
// A metre beside the teacup sweeps through more of the image than
// a metre outside the hull. Integrate the angular motion of the
// subject, camera rotation and change of scale once per flight.
// This is a change of speed along the same clearance-tested path.
export function travelCurve(from,to,duration,frame){
 const steps=224,d=new Float64Array(steps+1)
 let a=from
 for(let k=1;k<=steps;k++){
   const b=crane(from,to,k/steps,frame)
   const scale=1/Math.sqrt(a[5]*b[5])
   const az=b[3]-a[3]
   const shift=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*scale
   const turn=Math.hypot(Math.atan2(Math.sin(az),Math.cos(az)),b[4]-a[4])
   const zoom=.553*Math.abs(Math.log(b[5]/a[5]))
   d[k]=d[k-1]+Math.hypot(shift,turn,zoom)+.254*(turn+shift)+.217/steps
   a=b
 }
 const total=d[steps]
 const seconds=Math.max(duration,Math.min(7.45,total*1.066))
 const edge=.247
 const start=u=>u*u*u*(1-.5*u/edge)/(edge*edge)
 function at(u){
   if(u<=0||u>=1)return clamp(u)
   const w=u<edge?start(u):u>1-edge?1-edge-start(1-u):u-.5*edge
   const s=total*w/(1-edge)
   let lo=0,hi=steps
   while(hi-lo>1){
     const mid=(lo+hi)>>1
     if(d[mid]<s)lo=mid;else hi=mid
   }
   const delta=d[hi]-d[lo],v=(s-d[lo])/delta
   // Monotone Hermite interpolation with harmonic mean slopes.
   const m=lo?2*delta/(d[hi]-d[lo-1]):1
   const n=hi<steps?2*delta/(d[hi+1]-d[lo]):1
   return (lo+v*((1-v)*(1-v)*m+v*((3-2*v)-(1-v)*n)))/steps
 }
 return {seconds,at}
}
export function director(camera,canvas,invoke){
 const look=tourLook()
 const pointers=new Map(),ray=new T.Raycaster(),plane=new T.Plane(V3(0,0,1),0)
 let current=front.slice(),target=null,move=null,prev=null,mode='story',start=null
 let cut=null,cutMove=null,shown=140,low=140,high=129,observer=false
 let attached=false,submerged=false,deckLens=false
 const carrier=new T.Matrix4(),inverseCarrier=new T.Matrix4()
 const factor=()=>Math.max(.87,(16/9)/camera.aspect)
 const adjusted=p=>{
  const scale=factor()
  // Keep the whole liner between the edges on a narrow phone. Once
  // inside, ease closer and let the portrait crop follow the water.
  const close=(1.-smooth(41,106,p[5]))*smooth(1.5,.58,camera.aspect)
  let a=[...p.slice(0,5),p[5]*mix(scale,1+(scale-1)*.416,close)]
  if(camera.aspect<1.6){
    a[0]-=Math.sin(a[3])*85*(1-1/scale)*smooth(137,182,p[5])
    // Reframe the broad interior shot only. The adjacent rivets
    // must stay centred while the lens is against the plating.
    a[0]+=close*smooth(4.55,7.19,p[5])*smooth(68,77,p[0])*(1-smooth(78,90,p[0]))*1.97
    const narrow=smooth(1.45,.62,camera.aspect)
    a[5]*=1+narrow*smooth(131,172,p[5])*(.066+.091*smooth(.32,.71,p[3]))
    a[0]-=3.3*narrow*smooth(.27,.7,p[3])*smooth(135,165,p[5])
  }
  return a
 }
 function setCamera(pose,shipFrame,aboard,magnification=1){
  let [x,y,z,az,el,r]=pose
  camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(r).add(vec.set(x,y,z))
  camera.zoom=1.
  if(camera.aspect<.81&&r<26){
    const aim=transformPose(pose,shipFrame)
    const at=smooth(54.,63.27,aim[0])*(1.-smooth(74.7,84.3,aim[0]))*smooth(27.32,29.153,aim[1])
    camera.zoom=mix(1,bridgeLens(camera.aspect),at*(1-smooth(8.3,25.9,r)))
  }
  if(aboard&&camera.aspect<1.6)camera.zoom=mix(camera.zoom,Math.max(.454,camera.aspect/1.6),aboard)
  camera.zoom*=magnification
  camera.near=clamp(r*.008,.006,1.9)
  camera.far=3100
  camera.updateProjectionMatrix()
  camera.lookAt(x,y,z)
  camera.updateMatrixWorld()
 }
 function reveal(to,duration=1.46){
   cutMove={from:shown,low,high,to,elapsed:0,duration};cut=to
 }
 function fly(p,duration=1.6,follow=false,openDeck=false){
  deckLens=openDeck
  target=p.slice();mode=follow?'follow':'free'
  move={from:current.slice(),elapsed:0,duration:Math.max(.001,duration)}
 }
 function story(duration=0,staticView=false){
   observer=staticView
   mode='story';target=null
   move=duration>0?{from:current.slice(),elapsed:0,duration}:null
   if(duration>0)cutMove={from:shown,low,high,elapsed:0,duration}
   else cutMove=null
   cut=null
 }
 function compose(s,mode,target,observer,deckLens,cut){
   const fixed=observer===true&&mode==='story',deck=observer==='deck'&&mode==='story'
   const tour=s.edit||mode==='story'&&observer==='tour'
   const broad=observer==='broadside'&&mode==='story'
   if(s.railTime!=null&&(s.historical||!tour))s={...s,t:s.railTime}
   const atSea=observer==='boats'&&mode==='story'
   // Keep the visit attached to the right half. Once an exterior
   // station is deep under water, or a flooded room has gone dark,
   // hold on the remaining ship. Scrubbing back restores that station.
   const body=mode==='follow'&&target[0]<X[10]&&s.aft?s.aft:s
   const stationHeight=mode==='follow'?Math.sin(body.angle)*target[0]+Math.cos(body.angle)*target[1]+body.shift:WL
   const submerged=mode==='follow'&&s.sim.sunk&&s.t>37&&(
      (deckLens?stationHeight<WL-3.2:stationHeight<WL-7.1&&s.power<.38)||s.t>=110.74)
   const rail=mode==='story'?(tour?shot(s):fixed?stationary(s):outside(s,broad||deck)):submerged?outside(s):null
   let next=rail?adjusted(rail):target.slice()
   if(rail&&tour&&(s.mask===15||s.mask===31)&&camera.aspect<.91){
     // Leave room for both walls of the boiler room and the foot of
     // the falling stream on narrow phones.
     const framing=smooth(2460,4370,s.seconds)*(1.-smooth(5900,6830,s.seconds))
     const room=smooth(.91,.52,camera.aspect)
     next[5]=mix(next[5],Math.max(next[5],43./camera.aspect),framing*room)
   }
   const aboard=deck?smooth(13.34,16.51,s.t)*(1-smooth(35.82,40.02,s.t)):0
   if(aboard)next=poseAt(next,forwardDeck(s),aboard)
   // As the stern turns upright the remaining subject grows in
   // height and shrinks in width. Ease in on portrait screens.
   if(rail&&!broad&&!deck&&!fixed&&s.historical&&s.yieldAt&&s.t>85&&camera.aspect<1.52){
     const near=spline([[96,0],[99.7,.25],[102.88,.22],[104.9,.499],
       [106.93,.769],[108.95,.884],[111.26,.92],[113,.93]],s.t)[0]
     const scale=Math.max(1,1.52/camera.aspect)
     next[5]*=mix(1,1/scale,near)
     const aim=smooth(85,93,s.t)*(1-smooth(98.26,102.3,s.t))*smooth(1.52,.92,camera.aspect)
     next[0]=mix(next[0],rail[0],Math.max(near,aim*.66))
   }
   if(rail&&!broad&&!deck&&!fixed&&s.historical&&s.yieldAt&&s.t>87){
     // Leave headroom above the taffrail on wide monitors. The
     // reduction in required horizontal coverage doesn't apply to
     // the height of the stern once she is close to vertical.
     const upright=smooth(93.3,97.93,s.t)*(1-smooth(107.49,109.03,s.t))
     const nearEdge=smooth(87,94,s.t)*(1-smooth(96.4,99.14,s.t))
     const mast=smooth(.502,.316,camera.aspect)*smooth(105,108.51,s.t)*(1-smooth(109.07,111.7,s.t))
     next[0]+=mast*6.62
     next[5]*=1+.084*mast
     const widthRoom=smooth(.82,1.37,camera.aspect)
     next[5]+=widthRoom*(Math.max(0,1.035-factor())*rail[5]*upright+
       .048*next[5]*nearEdge)
   }
   // A narrow screen moves the lens back. Keep its intended height
   // above the waves while the crane looks up towards the stern.
   if(rail&&s.t>85&&rail[4]<0&&next[5]>rail[5]){
     next[4]=Math.asin(Math.sin(rail[4])*rail[5]/next[5])
   }
   if(rail&&tour&&!fixed&&!deck&&s.mask&&!(s.mask&8)){
     // Changing radius to fit a portrait screen can move the lens
     // through solid ice. Stay on the rail while in the narrow gap.
     const u=s.t-s.sim.plan.hit[firstOpen(s.mask)]
     const gap=smooth(18.,20.04,s.t)*(1.-smooth(24.65,26.71,u))
     for(let k of [0,5])next[k]=mix(next[k],rail[k],gap)
   }
   if(atSea)next=seaSeat(s,camera.aspect)
   // When a visitor chooses the cup, follow its actual displacement.
   // Pull back from the rim as it reaches the edge and drops to the deck.
   if(mode==='follow'&&!submerged&&s.cup){
     const [x,y,z]=s.cup,wide=smooth(.121,.984,Math.abs(x))
     next[0]+=x*.91;next[1]+=y*.91;next[2]+=z
     next[5]*=1+wide*2.526
     next[3]+=wide*.344
     next[4]-=wide*.079
   }
   if(mode==='follow'&&!submerged)next=carry(next,s,body)
   const weight=mode==='follow'&&deckLens&&!submerged?1:aboard
   const desired=submerged?140:cut??(tour?revealAt(s):140)
   const reverse=tour&&cut==null&&s.sim.sunk&&s.t>(s.yieldAt?84.75:90.5)
   return {next,weight,desired,reverse,submerged}
 }
 const curves=new Map()
 let aspect
 function scene(s,shot,index){
   const [mid,key]=sequence[index]
   const room=typeof key==='number'||key==='spill'
   const deck=room&&exposed(key)
   const arrive=mid+sequence[index][2]/2
   const next=sequence[index+1]
   const leave=next?next[0]-next[2]/2:107
   const phase=smooth(arrive,leave,shot.t)
   // Hold the spill camera on the moving bulkhead. Its previous route
   // changed distance during the approach and could switch arcs mid-flight.
   const target=!room?null:key==='spill'
     ?[57.6,mix(11.68,12.69,phase),.57,mix(-.153,-.231,phase),.104,14.52*Math.max(1,1.22/camera.aspect)]
     :cameraPose(key,camera.aspect)
   if(room&&key!=='spill'&&key!==16&&key!==23&&key!==19){
     const hand=index%2===0?1:-1
     target[3]+=hand*mix(.036,-.036,phase)
     target[5]*=mix(1.046,.957,phase)
   }
   const rail=key==='section'?'broadside':key==='tour'||key==='boats'?key:false
   const stop=compose(s,room?'follow':'story',target,rail,deck,
       key==='section'?-126:room?deck?140:-126:null)
   const p=stop.next
   stop.local=target
   if(key==='profile'){
     // Let the stern rotate in profile against the sky.
     p[3]=mix(-.38,.16,phase)
     p[5]*=mix(1.12,1.035,phase)
     p[4]=mix(.167,.061,phase)
   }
   if(key==='swell'){
     // Track the last exposed decks from just above the waves.
     p[3]=mix(.171,-.387,phase)
     p[5]*=mix(1.,.87,phase)
     p[4]=Math.asin(clamp((WL+2.2-p[1])/p[5],-.85,.85))
   }
   return stop
 }
 function sequencePose(s,shot,frame){
   const a=scene(s,shot,shot.from)
   if(shot.from===shot.to)return a
   const b=scene(s,shot,shot.to)
   const x=sequence[shot.from][1],y=sequence[shot.to][1]
   const u=shot.u
   let f=smooth(0,1,u)
   // The two stations are fixed in the hull during transit. Measuring
   // their route in this frame keeps the arc independent of playback order.
   const inside=a.local&&b.local&&!exposed(x)&&!exposed(y)&&!a.submerged&&!b.submerged
   if(aspect!==camera.aspect){curves.clear();aspect=camera.aspect}
   if(x===19||y===19){
     // Round the foremast high over the starboard rail. A single sweep
     // keeps the approaching ice in sight without a second yaw reversal.
     const outside=x===19?b.next:a.next,deck=x===19?a.next:b.next
     const w=x===19?1-f:f
     const orbit=poseAt(outside,deck,w)
     const span=outside[5]-deck[5]
     const aim=Math.abs(span)>.001?(outside[5]-orbit[5])/span:w
     for(let i=0;i<3;i++)orbit[i]=mix(outside[i],deck[i],aim)
     orbit[4]+=.119*Math.sin(w*Math.PI)
     return {next:orbit,desired:140,weight:w,reverse:false,submerged:false}
   }
   if(inside){
     if(!curves.has(shot.to)){
       curves.set(shot.to,travelCurve(a.local,b.local,sequence[shot.to][2]))
     }
     f=curves.get(shot.to).at(u)
   }
   const next=inside?carry(crane(a.local,b.local,f),s,s):crane(a.next,b.next,f,frame)
   const open=a.desired>b.desired
   const reveal=open?smooth(.015,.53,u):smooth(.47,.985,u)
   return {next,weight:mix(a.weight,b.weight,f),desired:mix(a.desired,b.desired,reveal),
    reverse:false,submerged:false}
 }
 function update(s,dt,override,shipFrame){
   const guide=s.cinematic&&!override&&!s.inspecting&&!s.editing
   const view=guide?sequencePose(s,s.cinematic,shipFrame):compose(s,mode,target,observer,deckLens,cut)
   const next=view.next
   submerged=view.submerged
   let magnification=1
   if(guide){
     const guided=look.apply(next,s.cinematic,dt,view.desired)
     current=guided.pose;magnification=guided.lens
     cutMove=move=null
   }else if(override?.pose){current=override.pose.slice()}
   else if(move){
    if(move.elapsed===0&&move.duration>=1.67&&mode!=='story'){
      move.progress=travelCurve(move.from,next,move.duration,shipFrame)
      move.duration=move.progress.seconds
    }
    move.elapsed+=dt
    let u=clamp(move.elapsed/move.duration)
    let v=move.progress?move.progress.at(u):u*u*u*(u*(6*u-15)+10)
    current=crane(move.from,next,v,shipFrame)
    if(u===1)move=null
   }else if(mode==='free'){
     current=poseAt(current,next,1-Math.exp(-dt*23))
   }else current=next
   let desired=view.desired
   if(override?.cut!=null)desired=override.cut
   // During the final plunge restore the starboard side from the bow.
   // A sweep in the other direction exposes an isolated submerged slice.
   const reverse=view.reverse&&override?.cut==null
   const nextLow=reverse?-126:desired,nextHigh=reverse?3-desired:129
   if(cutMove&&override?.cut==null){
    cutMove.elapsed+=dt
    const t=smooth(0,cutMove.duration,cutMove.elapsed)
    shown=mix(cutMove.from,desired,t)
    low=mix(cutMove.low,nextLow,t);high=mix(cutMove.high,nextHigh,t)
    if(cutMove.elapsed>=cutMove.duration)cutMove=null
   }else{shown=desired;low=nextLow;high=nextHigh}
   attached=!!s.inspecting
   if(!guide&&look.active)look.reset()
   setCamera(current,shipFrame,override?.pose?0:view.weight,magnification)
   if(attached){
     inverseCarrier.copy(shipFrame)
     carrier.copy(shipFrame).invert()
     camera.applyMatrix4(carrier)
     camera.updateMatrixWorld()
   }
   return high<=low?140:low
 }
 function grab(){
   if(look.active){invoke('look');return}
   if(mode==='free'&&!move)return
   if(submerged||mode==='story'&&cut==null){cut=shown;cutMove=null}
   mode='free';target=current.slice();move=null
   invoke('grab')
 }
 function pan(dx,dy){
   if(look.active){
     const metres=2*Math.tan(camera.fov*.5/rad)/(camera.zoom*canvas.clientHeight)
     look.pan(dx*metres,dy*metres);return
   }
   vec.set(-dx,dy,0).applyQuaternion(camera.quaternion).multiplyScalar(target[5]*2*Math.tan(camera.fov*.5/rad)/(camera.zoom*canvas.clientHeight))
   if(attached)vec.applyMatrix3(new T.Matrix3().setFromMatrix4(inverseCarrier))
   target[0]=clamp(target[0]+vec.x,-180,180);target[1]=clamp(target[1]+vec.y,-60,100);target[2]=clamp(target[2]+vec.z,-55,55)
 }
 function zoom(x,y,d){
   grab()
   if(look.active){look.zoom(d);return}
   const z=target[5],r=clamp(z*d,.22,Math.max(760,460*factor()))
   let va=V3(2*x/canvas.clientWidth-1,1-2*y/canvas.clientHeight,0)
   va.unproject(camera).sub(camera.position)
   va.multiplyScalar(current[5]/va.dot(camera.getWorldDirection(vec)))
   va.add(camera.position)
   if(attached)va.applyMatrix4(inverseCarrier)
   va.sub(V3(...current))
   for(let i=0;i<3;i++)target[i]+=va.getComponent(i)*(1-r/z)*z/current[5]
   target[5]=r
 }
 function gesture(){
  let [a,b]=pointers.values()
  return b?{x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:Math.hypot(a.x-b.x,a.y-b.y)}:a
 }
 canvas.addEventListener('pointerdown',e=>{
   if(invoke('locked'))return
   canvas.setPointerCapture(e.pointerId)
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});prev=gesture()
   start=pointers.size===1?{...prev}:null
 })
 canvas.addEventListener('pointermove',e=>{
   if(!pointers.has(e.pointerId))return
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   let cur=gesture(),dx=cur.x-prev.x,dy=cur.y-prev.y
   if(start&&Math.hypot(cur.x-start.x,cur.y-start.y)<3)return
   start=null;grab()
   if(cur.d&&prev.d){zoom(cur.x,cur.y,prev.d/cur.d);pan(dx,dy)}
   else if(e.buttons===2||e.buttons===4||e.shiftKey)pan(dx,dy)
   else if(look.active){
     // A portrait close-up shows a fraction of the horizontal arc.
     // Keep the same freedom to orbit outside on every screen.
     const sensitivity=mix(clamp(camera.aspect/1.6,.24,1),1,smooth(22,72,current[5]))
     look.turn(dx*sensitivity,dy)
   }
   else {
    target[3]-=dx*.0057;target[4]=clamp(target[4]+dy*.0055,-1.54,1.54)
   }
   prev=cur
 })
 function release(e){
  if(!pointers.has(e.pointerId))return
  if(start&&e.type==='pointerup'&&e.button===0)invoke('tap',start)
  pointers.delete(e.pointerId);prev=gesture();start=null
 }
 for(let n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,release)
 canvas.addEventListener('contextmenu',e=>e.preventDefault())
 canvas.addEventListener('wheel',e=>{
   e.preventDefault();if(invoke('locked'))return
   zoom(e.clientX,e.clientY,Math.exp(clamp(e.deltaY*(e.deltaMode?14:1)*(e.ctrlKey?.014:.00176),-1.36,1.36)))
 },{passive:false})
 function pick(x,y){
   ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera)
   return ray.ray.intersectPlane(plane,V3())
 }
 return {fly,story,reveal,update,pick,adjusted,zoom,resetLook:look.reset,home(duration=1.6){fly(adjusted(front),duration)},
   get submerged(){return submerged},get section(){return cut},get observer(){return mode==='story'?observer:false},get mode(){return mode},get shown(){return shown},get end(){return high},get pose(){return current},get moving(){return !!(look.moving||move||cutMove||mode==='free'&&target&&target.some((v,i)=>Math.abs(i===3?Math.atan2(Math.sin(v-current[i]),Math.cos(v-current[i])):v-current[i])>.000003))},
   get distance(){return current[5]},get target(){return target},
   snap(p,c){mode='free';move=cutMove=null;current=p.slice();target=p.slice();shown=low=cut=c;high=129;setCamera(current)}}
}
