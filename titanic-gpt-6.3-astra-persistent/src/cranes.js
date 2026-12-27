import {Kit,TAU} from './kit.js'
import {deckY,mix} from './plan.js'
import {IRON,FORGING,GOLD,PAINT,CABLE,TEAK} from './paint.js'
import {strips} from './visibility.js'

const lead=0x757976,pearl=0xcec7b8,ivory=0xe7e0ce,oil=0x282729,steel=0x42474b,
 nickel=0x8f9491,oak=0x855635,brass=0xc0914f,tar=0x181819,rope=0x837761
const R=Math.PI/2,sides=[-1,1],ft=.3048

// The Shipbuilder, Midsummer 1911, Electrical Equipment, fig. 129.
// Reach and pulley height in feet. The smaller pair on A handles
// No. 4 hatch. These are fixed-angle jibs held up by paired stays.
export const hoists=[
 {x:80,deck:6,z:9.1,bearing:.371,reach:27,high:29},
 {x:-82.9,deck:8,z:10.6,bearing:.067,reach:21,high:20},
 {x:-92.3,deck:6,z:8.4,bearing:Math.PI-.293,reach:28,high:27},
 {x:-105.3,deck:7,z:6.36,bearing:Math.PI-.153,reach:29,high:26}
]
function drum(q,x,y,z,r,w,rotations){
 const rot=[R,0,0]
 q.cyl(x,y,z,r,w,oil,IRON,18,rot)
 for(let s of sides){
   q.cyl(x,y,z+s*w*.494,r*1.283,.066,steel,FORGING,18,rot)
   q.cyl(x,y,z+s*w*.52,r*.541,.124,nickel,FORGING,14,rot)
   q.cyl(x,y,z+s*(w*.5+.088),r*.32,.022,oil,FORGING,8,rot)
 }
 if(rotations)for(let j=0;j<14;j++){
   q.torus(x,y,z+(j-6.5)*w*.064,r,.021,rope,CABLE,null,16,4)
 }
}
function sheave(q,x,y,z,r,detail){
 for(let s of sides){
   if(!detail){
     q.cyl(x,y,z+s*.059,r,.052,lead,IRON,16,[R,0,0])
     q.cyl(x,y,z+s*.118,r*.411,.151,steel,FORGING,12,[R,0,0])
   }else{
     q.torus(x,y,z+s*.082,r*.904,.018,pearl,IRON,null,16,4)
     q.cyl(x,y,z+s*.204,r*.25,.042,brass,FORGING,6,[R,0,0])
     for(let j=0;j<6;j++){
       let a=j*TAU/6
       q.cyl(x+r*.624*Math.cos(a),y+r*.624*Math.sin(a),z+s*.089,r*.126,.015,oil,IRON,7,[R,0,0])
     }
   }
 }
 if(!detail)q.cyl(x,y,z,r*.817,.113,oil,IRON,16,[R,0,0])
}
function pedestal(q,h,fine){
 const lower=h*.318
 if(!fine){
   q.cyl(0,h*.5,0,.527,h,pearl,PAINT,18,null,.721)
   q.cyl(0,.112,0,.889,.237,steel,FORGING,20,null,.923)
   q.cyl(0,lower,0,.693,lower*1.426,lead,FORGING,20,null,.821)
   for(let y of [.256,1.63*lower,1.79*lower,h-.35])q.cyl(0,y,0,y<.4?.779:.596,.095,steel,IRON,18)
   q.cyl(0,h-.147,0,.873,.214,oil,FORGING,24,null,1.1)
   q.cyl(0,h-.032,0,1.239,.124,pearl,PAINT,24)
   q.cyl(0,h+.032,0,1.225,.046,oak,TEAK,24)
   drum(q,-.732,lower+.056,0,.374,1.114,false)
   for(let s of sides){
     q.box(-.69,lower*.581,s*.594,.681,lower*1.03,.098,steel,IRON)
     q.rod([-.901,lower*1.033,s*.581],[-.021,lower*1.66,s*.518],.083,lead,IRON,6)
     q.rod([.53,h-.904,0],[1.121,h-.075,s*.278],.075,pearl)
   }
   return
 }
 // Vertical laps in the tapered pedestal and the lower through bolts.
 for(let i=0;i<6;i++){
   const a=TAU*i/6,x=Math.cos(a),z=Math.sin(a)
   const at=y=>{
     const r=.693*(1.-.179*(y/lower-.287)/1.426)
     return [r*x,y,r*z]
   }
   q.rod(at(.317),at(1.61*lower),.016,lead,IRON,4)
   for(let j=.36;j<1.62*lower;j+=.137){
     const [u,h,w]=at(j)
     q.rod([u-.018*x,h,w-.018*z],[u+.033*x,h,w+.033*z],.023,pearl,FORGING,6,.731)
   }
 }
 for(let j=0;j<14;j++){
   let a=TAU*j/14
   q.cyl(.747*Math.sin(a),.258,.747*Math.cos(a),.037,.063,lead,FORGING,6)
   q.cyl(.878*Math.sin(a),h-.164,.878*Math.cos(a),.057,.153,lead,IRON,4)
 }
 for(let j=0;j<12;j++)q.torus(-.732,lower+.056,(j-5.5)*.085,.372,.036,rope,CABLE,null,18,4)
 for(let x of [-1.055,-.43]){
   q.rod([x,.071,-.715],[x,.071,.715],.078,steel,IRON,4)
 }
 for(let s of sides)q.rod([.576,.32,s*.207],[.572,h+.30,s*.207],.029,lead,IRON,7)
 for(let y=.377;y<h;y+=.326)q.rod([.55,y,-.22],[.55,y,.22],.023,pearl,IRON,5)
 q.cyl(.378,h+.68,0,.178,.984,lead,IRON,12,[R,0,0])
}
function consoleStand(q,h,fine){
 const sections=13
 let previous
 for(let j=0;j<=sections;j++){
   const a=-2.2+4.4*j/sections,x=-1.178*Math.cos(a),z=1.178*Math.sin(a)
   if(!fine){
     q.cyl(x,h+.538,z,.027,.996,pearl,PAINT,6)
   }
   if(j>0)for(let y of fine?[.342,.683]:[1.031]){
     q.rod([previous.x,h+y,previous.z],[x,h+y,z],fine?.018:.034,ivory,PAINT,6)
   }
   previous={x,z}
 }
 if(!fine){
    q.box(-.596,h+.375,.267,.761,.639,.714,steel,IRON)
    q.cyl(-.267,h+.586,.648,.277,.53,lead,FORGING,13,[0,0,R])
    q.box(-.464,h+.379,-.637,.492,.671,.44,pearl)
    q.cyl(-.105,h+.612,-.465,.064,1.118,steel,FORGING,8)
 }else{
    for(let s of sides){
      q.rod([-.65,h+.733,.281+.112*s],[-.524,h+1.19,.281+.112*s],.016,steel,FORGING,6)
      q.ball(-.524,h+1.19,.281+.112*s,.037,.079,.041,oil,IRON,9,[0,0,-.261])
    }
    q.torus(-.105,h+1.189,-.465,.195,.021,brass,GOLD,[R,0,0],16,5)
    for(let a of [0,TAU/3,-TAU/3]){
      q.rod([-.105,h+1.189,-.465],[-.105+.189*Math.cos(a),h+1.189,-.465+.189*Math.sin(a)],.016,lead,FORGING,6)
    }
    for(let i=0;i<5;i++){
      q.box(-.915+i*.112,h+.697,.271,.018,.034,.54,lead,IRON)
      q.box(-.466,h+.276+i*.074,-.859,.357,.028,.027,steel,IRON)
    }
 }
}
function flatBar(q,a,b,h,d,c,kind=PAINT){
 let [x,y,z]=a,[u,v,w]=b
 const dx=u-x,dy=v-y,dz=w-z,theta=Math.atan2(dy,dx),len=Math.hypot(dx,dy,dz)
 q.box((x+u)/2,(y+v)/2,(z+w)/2,len,h,d,c,kind,[0,-Math.atan2(dz,Math.hypot(dx,dy)),theta,'ZYX'])
}
function jib(q,reach,high,h,mast,fine){
 const y0=h+.718,m=.184,y1=high
 const x0=.336,x1=reach
 const n=12
 const node=(i,s,v)=>{
   const u=i/n,bulge=Math.sin(u*3.14159265)
   return [mix(x0,x1,u),mix(y0,y1,u)+v*(.166*(1-u)+.057*u+.093*bulge),s*(.359*(1-u)+m*u+.088*bulge)]
 }
 for(let s of sides){
   if(!fine){
     // Two upper and two lower chords, with diagonal webbing.
     for(let j=0;j<n;j++){
       for(let e of sides)flatBar(q,node(j,s,e),node(j+1,s,e),.072,.072,pearl)
       let v=j%2===0?1:-1
       flatBar(q,node(j,s,v),node(j+1,s,-v),.043,.041,ivory)
     }
     q.rod([-.08,mast-.183,s*.19],node(n,s,1),.029,steel,CABLE,5)
     q.rod([0,mast-.28,s*.192],node(n-1,s,1),.025,rope,CABLE,5)
     q.rod([.333,y0,s*.27],node(2,s,-1),.071,pearl,PAINT)
     q.rod([.44,h+.082,s*.419],[.365,y0+.198,s*.358],.092,steel,IRON,7)
   }else{
     for(let j=0;j<n;j++){
       const a=node(j,s,j%2?1:-1)
       q.cyl(...a,.044,.097,nickel,FORGING,7,[R,0,0])
       if(j%2===0)q.rod(node(j,s,-1),node(j+1,-s,-1),.023,pearl,PAINT,5)
     }
     const a=[-.08,mast-.183,s*.19],b=node(n,s,1)
     const point=t=>a.map((p,i)=>mix(p,b[i],t))
     q.rod(point(.091),point(.14),.053,nickel,FORGING,7)
     q.rod(point(.143),point(.179),.049,steel,IRON,7)
   }
 }
 if(!fine)for(let j=0;j<=n;j++)q.rod(node(j,-1,-1),node(j,1,-1),.041,pearl,PAINT,5)
 sheave(q,x1,y1,0,.238,fine)
 // A separate running wire, over both sheaves to a stowed hook.
 if(!fine){
   q.rod([-.368,.924,0],[-.468,mast+.11,0],.021,tar,CABLE,6)
   q.rod([-.159,mast+.193,0],[x1,y1+.205,0],.024,oil,CABLE,6)
   q.rod([x1+.198,y1,0],[x1+.198,y1-1.349,0],.022,steel,CABLE,6)
   q.cyl(x1+.198,y1-1.326,0,.084,.208,oil,FORGING,10,null,.55)
   q.chain([[x1+.198,y1-1.404,0],[x1+.226,y1-1.537,0],[x1+.135,y1-1.636,0],[x1+.042,y1-1.592,0],[x1+.016,y1-1.507,0]],.035,steel,FORGING,7)
 }
}
function machine(q,t,side,fine){
 const {x,deck,z,bearing}=t,r=t.reach*ft,high=t.high*ft
 const size=t.reach===21?.744:1,h=3.283*size,mast=high+1.68*size
 const baseY=deckY(deck,x)
 q.local(x,baseY,z*side,[0,bearing*side,0],()=>{
   q.local(0,0,0,[0,0,0],()=>{
     pedestal(q,3.283,fine)
     consoleStand(q,3.283,fine)
   },size)
   if(!fine){
     q.cyl(0,h+(mast-h)*.5,0,.322*size,mast-h+.109,pearl,PAINT,18,null,.46)
     q.rod([.34,h+.08,0],[.28,h+.99,0],.168,lead,FORGING,9)
     for(let [y,w] of [[h+.153,.365],[h+.778,.356],[h+1.664,.331],[mast-.397,.209],[mast-.053,.211]])q.cyl(0,y,0,w*size,.124*size,steel,FORGING,14)
     for(let j of sides){
       q.rod([-.54,h+.432,j*.292],[0,mast-.135,j*.124],.046*size,lead,IRON,6)
     }
   }else{
     const dz=.119*size
     for(let s of sides)q.rod([-.343,h+1.06,s*dz],[-.196,mast-.383,s*dz],.019,steel,IRON,6)
     for(let y=h+1.34;y<mast-.42;y+=.29){
       const x=mix(-.343,-.196,(y-h-1.06)/(mast-h-1.44))
       q.rod([x,y,-dz],[x,y,dz],.021,lead,IRON,6)
     }
   }
   sheave(q,-.196,mast,0,.234,fine)
   jib(q,r,high,h,mast,fine)
 })
}
export function deckCranes(group){
 const far=new Kit(),fine=new Kit()
 for(const t of hoists)for(const s of sides){
   machine(far,t,s,false)
   machine(fine,t,s,true)
 }
 strips(far.mesh(group)).userData.deckFitting=true
 fine.reflected=false
 const close=strips(fine.mesh(group))
 close.userData.deckFitting=true
 return eye=>{
   close.visible=Math.abs(eye.x)>31&&Math.abs(eye.x)<154&&eye.y>7&&eye.y<81&&Math.abs(eye.z)<67
 }
}
