// Machinery is projected onto the near side of the section, just as
// the outboard rooms are. Local X points to the bow. The Parsons machine
// is longitudinal. The four generating sets are viewed end-on.
import {TAU} from './kit.js'
import {CAST,STEEL,BRASS,ENAMEL,CHINA} from './paint.js'
import {sides,R} from './carpentry.js'
import {dial,valve} from './firebox.js'
import {cage} from './cargo.js'

const foot=.3048
export const rotorLength=(13+8/12)*foot,rotorR=6*foot
const top=3.28,z=-3.214
const brass=0xc49054,bronze=0x95623e,copper=0x975335,iron=0x292e32,lead=0x474745,
 mill=0x373839,ash=0x241e1c,slate=0x132025,paint=0x234540,green=0x3f6357,
 silver=0xb6ad93,steel=0x716b60,oxide=0x7e3123,white=0xeee0c0
const axis=[0,0,-R],front=[R,0,0]

function along(q,x,r,w,c,k=STEEL,n=28){
 q.cyl(x,top,z,r,w,c,k,n,axis)
}
function bolt(q,x,y,z,r=.046,c=steel){
 q.cyl(x,y,z,r,r*.96,c,STEEL,6,front)
}
function collar(q,x,r,w){
 if(q.coarse){
   along(q,x,r,w,iron,CAST)
   along(q,x-w*.311,r+.029,w*.147,bronze,BRASS)
   along(q,x+w*.311,r+.029,w*.147,bronze,BRASS)
 }
 if(q.detail!==1)return
 for(let i=0;i<18;i++){
   const a=i*TAU/18
   q.cyl(x,top+Math.sin(a)*r*.847,z+Math.cos(a)*r*.847,.055,w+.124,steel,STEEL,7,axis)
 }
}
function radial(x,r,a){return [x,top+Math.cos(a)*r,z+Math.sin(a)*r]}
function halfRing(q,x,r,inner,width,start,end,c,edge,k=CAST,steps=32){
 const l=x-width*.5,h=x+width*.5
 for(let i=0;i<steps;i++){
   const a=start+(end-start)*i/steps,b=start+(end-start)*(i+1)/steps
   q.quad(radial(l,r,a),radial(l,r,b),radial(h,r,b),radial(h,r,a),c,k)
   q.quad(radial(l,inner,a),radial(h,inner,a),radial(h,inner,b),radial(l,inner,b),iron,k)
   for(let u of [l,h])q.quad(radial(u,r,a),radial(u,inner,a),radial(u,inner,b),radial(u,r,b),c,k)
 }
 for(let a of [start,end])q.quad(radial(l,r,a),radial(h,r,a),radial(h,inner,a),radial(l,inner,a),edge,BRASS)
}

// The tip length increases towards the exhaust. Each illustrated row
// represents a group of much finer laced blades. Rotating and stationary
// rows retain an axial and radial clearance, at all shaft angles.
function rotor(q){
 const n=21
 if(q.coarse){
   along(q,0,rotorR,rotorLength,0x6c6856,STEEL,50)
   for(let s of sides){
     along(q,s*2.298,1.652,.45,iron,CAST,42)
     along(q,s*2.661,1.46,.34,steel,STEEL,32)
   }
 }
 if(q.macro)return
 q.journal(0,12,()=>{
   for(let j=0;j<n;j++){
     let u=j/(n-1),x=rotorLength*(.5-u)*.974
     let h=.4572*(1+.416*u)
     if(q.coarse){
       along(q,x,rotorR+.056,.085,bronze,BRASS,40)
       // Blur of the inner part of each blade packet at ship scale.
       along(q,x,rotorR+h-.092,.055,0x8c785e,STEEL,48)
       q.torus(x,top,z,rotorR+h-.033,.031,brass,BRASS,[0,R,0],56,4)
     }else{
       let m=78
       // Laced blades are built from two intersecting ruled faces.
       // The chord twists about the radial centreline.
       for(let i=0;i<m;i++){
         let a=TAU*(i+.441*j)/m,outer=rotorR+h
         const col=i%13===2?bronze:i%2?0xb9a277:0xd3be92
         q.quad(radial(x-.037,rotorR,a-.026),radial(x+.052,rotorR,a+.026),
           radial(x+.034,outer,a+.039),radial(x-.028,outer,a-.028),col,STEEL)
         q.quad(radial(x-.024,outer,a-.027),radial(x+.034,outer,a+.039),
           radial(x+.043,outer,a+.015),radial(x-.012,outer,a-.031),brass,BRASS)
       }
     }
   }
   if(q.detail===1)for(let s of sides){
     for(let j=0;j<18;j++){
       let a=j*TAU/18
       q.cyl(...radial(s*2.813,1.212,a),.075,.152,bronze,BRASS,6,axis)
     }
   }
 })
 if(q.detail!==1)return
 // A small strip of the fixed blading remains visible at the cut.
 for(let j=0;j<n-1;j++){
   const u=(j+.5)/(n-1),x=rotorLength*(.5-u)*.974
   for(let a of [.59,.676,.762,2.379,2.465,2.551]){
     q.quad(radial(x-.036,rotorR+.089,a+.025),radial(x+.046,rotorR+.089,a-.035),
       radial(x+.041,2.531,a-.023),radial(x-.041,2.531,a+.029),silver,STEEL)
   }
 }
}
function casing(q){
 // Retain both bearing housings and the heavy split flanges of the
 // cast-iron casing. Only the part facing the viewer is sectioned.
 const a=2.472,b=TAU+.661
 if(q.coarse){
   halfRing(q,0,2.746,2.563,5.53,a,b,paint,bronze,ENAMEL)
   for(let j=-3;j<=3;j++)halfRing(q,j*.847,2.842,2.726,.097,a,b,green,brass,ENAMEL)
   for(let s of sides){
     const x=s*2.966
     along(q,x,2.644,.364,paint,ENAMEL,41)
     along(q,x,2.791,.169,lead,CAST,42)
     along(q,s*3.21,2.172,.332,green,ENAMEL,39)
     along(q,s*3.558,1.421,.393,lead,CAST,30)
     q.box(s*3.042,top,-1.466,.86,.176,2.894,steel,CAST)
     q.box(s*3.017,top-.59,-1.524,.866,.091,2.626,bronze,BRASS)
     const y=top+s*2.093
     q.box(0,y,-1.388,5.477,.123,.234,bronze,BRASS)
     q.box(0,y-.064*s,-1.479,5.462,.044,.114,iron,STEEL)
   }
 }
 if(q.detail!==1)return
 for(let s of sides){
   for(let j=0;j<28;j++){
     const x=-2.649+.196*j,y=top+2.095*s
     bolt(q,x,y,-1.257,.033,silver)
   }
   for(let j=0;j<32;j++){
     let u=j*TAU/32
     q.cyl(...radial(s*3.02,2.51,u),.083,.448,steel,STEEL,6,axis)
     q.cyl(...radial(s*3.35,1.977,u),.071,.153,bronze,BRASS,6,axis)
   }
   for(let i=0;i<3;i++){
     const x=s*(2.731+i*.294)
     for(let j=0;j<8;j++)q.cyl(x,top,-.191-.266*j,.064,.302,steel,STEEL,7)
     for(let j=0;j<6;j++){
       const y=top+(j-2.5)*.461
       q.box(x,y,-.642,.045,.091,.673,paint,ENAMEL)
     }
   }
   q.cyl(...radial(0,2.786,s>0?b-.034:a+.036),.042,5.42,brass,BRASS,9,axis)
 }
}
function bearing(q,x){
 if(q.coarse){
   q.box(x,top*.438,z,.917,top*.871,1.547,paint,ENAMEL)
   q.box(x,.546,z,1.467,.684,2.16,lead,CAST)
   q.box(x,top-.502,z,1.154,.614,1.88,green,ENAMEL)
   q.box(x,top,z,1.413,.176,2.201,steel,CAST)
   along(q,x,.784,1.29,paint,ENAMEL)
   for(let u of sides)along(q,x+u*.598,.827,.09,brass,BRASS)
 }
 if(q.detail!==1)return
 for(let j of sides)for(let k of sides){
   q.cyl(x+.509*j,top+.025,z+.94*k,.077,.432,steel,STEEL,6)
   q.cyl(x+.553*j,.919,z+k*.904,.071,.259,bronze,BRASS,6)
 }
 q.box(x,top+.788,z,.462,.114,.513,iron,CAST)
 q.cyl(x,top+.956,z,.118,.298,brass,BRASS,13)
 q.cyl(x,top+1.13,z,.183,.064,bronze,BRASS,18)
 q.cyl(x,top+1.214,z,.052,.139,steel,STEEL)
 for(const h of [.974,1.136,2.44])q.box(x,h,z,.989,.096,1.681,green,ENAMEL)
}
function exhaust(q,s){
 // The two main exhaust lines bend down at opposite ends of the
 // condenser bank. Keep a clear maintenance aisle below.
 const x=6.483*s
 if(q.coarse){
   const line=[[x,.53,-5.82],[x,5.933,-5.82],[x-.089*s,6.279,-5.82],
     [x-.382*s,6.576,-5.82],[x-.7*s,6.722,-5.82],[x-1.014*s,6.791,-5.82],
     [2.131*s,6.791,-5.82],[1.871*s,6.683,-5.82],[1.644*s,6.353,-5.82],
     [1.601*s,5.877,-5.643],[1.601*s,5.293,-4.638]]
   q.chain(line,.605,lead,CAST,15)
   for(let u of [3.05,5.213])q.cyl(u*s,6.791,-5.82,.723,.131,steel,STEEL,18,axis)
   for(let y of [2.19,4.74,5.881])q.cyl(x,y,-5.82,.736,.134,bronze,BRASS,18)
   q.box(x,.393,-5.82,1.772,.784,2.134,iron,CAST)
   q.cyl(x,3.137,-5.82,1.031,3.741,paint,ENAMEL,19)
 }
 if(q.detail!==1)return
 for(let i=0;i<8;i++){
   q.cyl(x,1.46+i*.474,-5.82,1.101,.052,lead,STEEL,20)
 }
 dial(q,x,3.946,-4.791,.263,.72*s)
 q.chain([[x,2.211,-4.864],[x,2.21,-4.398],[x+s*.667,2.211,-4.398],[x+s*.717,2.308,-4.398],[x+s*.717,5.022,-4.398],[x+s*.69,5.079,-4.398],[x+s*.53,5.162,-4.398],[x,5.178,-5.853]],.071,copper,BRASS,8)
 valve(q,x,2.211,-4.336,.316)
}

function plinth(q,w){
 if(q.coarse){
   q.box(0,.254,z,w-.155,.502,3.508,lead,CAST)
   q.box(0,.073,z,w-.067,.154,3.781,iron,CAST)
   for(let s of sides)q.box(0,.456,z+1.694*s,w-.182,.156,.236,steel,CAST)
 }
 if(q.detail===1){
   for(let x=-w*.5+.342;x<w*.5-.26;x+=.456)q.cyl(x,.55,z+1.676,.061,.147,steel,STEEL,7)
   for(let x=-w*.5+.714;x<w*.5-.26;x+=1.347)q.box(x,.312,z+1.782,.14,.487,.181,iron,CAST)
 }
}
function pipeRun(q,w,h,side){
 const x=side*(w*.5-1.124)
 const c=side>0?bronze:copper
 if(q.coarse){
   q.cyl(x,h*.456,-1.008,.203,h*.908,c,BRASS,12)
   q.rod([x,h-.921,-1.008],[x-.132*side,h-.682,-1.008],.205,c,BRASS,12)
   q.rod([x-.132*side,h-.682,-1.008],[x-.38*side,h-.585,-1.008],.205,c,BRASS,12)
   q.rod([x-.38*side,h-.585,-1.008],[0,h-.585,-1.008],.204,c,BRASS,12)
   q.cyl(x,.197,-1.008,.34,.401,steel,STEEL,10)
   q.cyl(x,2.752,-1.008,.311,.493,paint,ENAMEL,14)
 }
 if(q.detail!==1)return
 for(let y=.478;y<h-.888;y+=1.14){
   q.cyl(x,y,-1.008,.261,.089,iron,CAST,14)
   q.cyl(x,y+.063,-1.008,.251,.039,bronze,BRASS,15)
 }
 for(let i=0;i<6;i++){
   let t=(i+.326)*side*(w*.5-1.62)/6
   q.cyl(t,h-.585,-1.008,.267,.075,steel,STEEL,14,axis)
   q.cyl(t,h-.304,-1.008,.044,.557,lead,CAST,6)
 }
 valve(q,x,2.752,-.517,.354,.262,oxide)
 dial(q,x,3.776,-.75,.324,side*.87)
}
function upperWalk(q,w,y,z0){
 if(q.coarse){
   q.box(0,y,z0,w-.23,.142,.843,iron,STEEL)
   q.rod([-w/2+.18,y+.821,z0+.38],[w/2-.18,y+.821,z0+.38],.038,brass,BRASS,6)
 }
 if(q.detail!==1)return
 q.rod([-w/2+.18,y+.393,z0+.38],[w/2-.18,y+.393,z0+.38],.021,lead,STEEL,6)
 q.box(0,y-.061,z0+.389,w-.24,.05,.105,steel,CAST)
 for(let j=0;j<=14;j++){
   let x=(j/14-.5)*(w-.36)
   q.cyl(x,y+.419,z0+.38,.031,.819,steel,STEEL,7)
   q.ball(x,y+.818,z0+.38,.048,.056,.044,bronze,BRASS,7)
   q.rod([x,y,z0+.335],[x,y-.534,z0-.328],.04,lead,CAST,4)
 }
 const x=w*.5-.53
 for(let s of sides)q.box(x+s*.326,y*.5,z0+.509,.051,y,.087,lead,CAST)
 for(let h=.195;h<y;h+=.322)q.box(x,h,z0+.521,.651,.049,.065,silver,STEEL)
}
export function parsons(q,r){
 const {w,h}=r
 if(q.macro)return
 plinth(q,w-.28)
 rotor(q);casing(q)
 if(q.coarse){
   along(q,0,.394,w-.025,silver,STEEL,16)
   for(let s of sides){
     q.box(s*2.66,.968,z,.97,.92,3.314,paint,ENAMEL)
     q.box(s*2.66,.639,z,1.226,.215,3.91,lead,CAST)
     q.box(s*2.66,1.031,-1.747,.597,1.022,.218,green,ENAMEL)
   }
 }
 for(let s of sides){
   bearing(q,s*4.468)
   bearing(q,s*6.877)
   collar(q,s*5.614,.723,.462)
   exhaust(q,s)
   pipeRun(q,w,h,s)
   if(q.detail===1){
     dial(q,3.059*s,top+.891,-.581,.268,-s*.71)
     valve(q,3.022*s,top-.591,-.288,.222)
     q.cyl(s*4.433,5.19,-1.85,.092,4.287,copper,BRASS,9)
     q.rod([s*4.461,3.037,-1.836],[s*4.445,3.051,-3.161],.108,bronze,BRASS,8)
   }
 }
 upperWalk(q,w,7.574,-1.196)
 for(let x of [-5.45,0,5.45])cage(q,x,7.492,-.996,1.12)
}

// Four compact vertical steam sets directly coupled to ten-pole
// continuous-current dynamos. The slate panel gallery stands above them.
function dynamo(q,index,x){
 q.local(x,0,0,[0,0,0],()=>{
   const y=2.103
   if(q.coarse){
     q.box(0,.327,-3.536,3.674,.654,5.69,iron,CAST)
     q.box(0,.733,-3.523,3.497,.208,5.623,green,ENAMEL)
     q.box(0,.121,-3.534,3.919,.236,5.871,steel,STEEL)
     // Heavy yoke, end covers and journal blocks.
     q.cyl(0,y,-2.561,1.491,1.632,iron,CAST,30,front)
     q.cyl(0,y,-1.781,1.533,.132,paint,ENAMEL,28,front)
     q.cyl(0,y,-1.663,1.323,.128,ash,CAST,28,front)
     q.cyl(0,y,-1.532,1.388,.091,iron,CAST,28,front)
     q.cyl(0,y,-1.47,1.241,.087,slate,CAST,28,front)
     q.torus(0,y,-1.439,1.428,.08,bronze,BRASS,null,25,5)
     q.cyl(0,y,-1.244,.244,1.31,silver,STEEL,16,front)
     q.box(0,1.342,-.914,.731,1.088,.511,green,ENAMEL)
     q.cyl(0,y,-.868,.369,.577,green,ENAMEL,20,front)
     q.cyl(0,y,-.574,.264,.061,bronze,BRASS,18,front)
     q.box(0,y-.021,-.872,1.019,.076,.662,lead,STEEL)
     for(let s of sides){
       q.box(s*1.143,.977,-2.479,.699,.316,2.02,paint,ENAMEL)
       q.rod([s*1.209,.924,-4.572],[s*.836,3.75,-4.572],.184,green,ENAMEL,8)
       q.cyl(s*.87,3.23,-4.343,.061,4.23,brass,BRASS,7)
     }
     for(let k=0;k<3;k++){
       let u=-3.817-k*1.067
       q.cyl(0,4.312,u,.774,1.627,green,ENAMEL,16)
       q.cyl(0,5.087,u,.827,.204,iron,CAST,15)
       q.cyl(0,3.573,u,.845,.153,bronze,BRASS,15)
     }
     q.box(0,3.433,-4.875,2.142,.223,3.468,paint,ENAMEL)
     q.box(0,5.422,-4.875,2.21,.19,3.516,iron,CAST)
     for(let j=0;j<10;j++)q.local(0,y,-1.352,[0,0,j*TAU/10],()=>{
       q.box(0,1.242,0,.286,.387,.372,copper,BRASS)
     })
   }
   if(q.detail===1){
     for(let s of sides){
       const u=1.457*s
       for(let v of [-2.84,-1.618,-.884])q.cyl(u,.865,v,.082,.217,steel,STEEL,7)
       q.cyl(s*.419,y,-.872,.067,.267,silver,STEEL,6)
       q.cyl(s*.69,4.41,-3.092,.065,1.734,bronze,BRASS)
       q.rod([s*.66,5.134,-3.184],[s*.634,5.134,-5.859],.065,bronze,BRASS,8)
       for(let k=0;k<3;k++)q.cyl(.339*s,.854,-.92-k*.23,.035,.225,brass,BRASS,6)
     }
     q.cyl(0,y,-.528,.206,.056,lead,CAST,17,front)
     q.cyl(0,y,-.482,.131,.068,brass,BRASS,12,front)
     for(let j=0;j<40;j++){
       let a=j*TAU/40
       bolt(q,1.422*Math.cos(a),y+1.422*Math.sin(a),-1.351,.039)
     }
     for(let j=0;j<10;j++)q.local(0,y,-1.063,[0,0,j*TAU/10],()=>{
       q.box(0,1.255,-.163,.316,.254,.118,bronze,BRASS)
       q.box(0,1.28,-.065,.322,.041,.12,lead,STEEL)
       bolt(q,0,1.28,.008,.059,steel)
     })
     dial(q,-.096,4.611,-3.014,.321,index*.141+.43)
     valve(q,.488,4.056,-2.763,.211,index,index===2?bronze:oxide)
     for(let u of [-1.045,1.045]){
       q.cyl(u,2.797,-3.148,.071,4.631,steel,STEEL,8)
       q.cyl(u,2.571,-3.148,.103,.194,bronze,BRASS,12)
     }
     for(let v of [-1.956,-2.827,-3.141])q.torus(0,y,v,1.517,.066,green,ENAMEL,null,27)
     q.cyl(0,2.471,-.918,.083,.319,brass,BRASS)
   }
   q.journal(index,13,()=>{
     if(q.coarse){
       q.torus(0,y,-1.301,.936,.092,silver,STEEL,null,28)
       q.cyl(0,y,-1.215,.348,.269,steel,STEEL,18,front)
       for(let j=0;j<6;j++)q.local(0,y,-1.277,[0,0,TAU*j/6],()=>{
         q.box(0,.599,0,.185,.713,.135,green,ENAMEL)
       })
     }
     if(q.detail===1)for(let j=0;j<24;j++){
       const a=TAU*j/24
       bolt(q,.967*Math.sin(a),y+.967*Math.cos(a),-1.196,.034,j%3?steel:brass)
     }
   })
 })
}
export function generators(q,r){
 if(q.macro)return
 const {w,h}=r,step=(w-.971)/4
 for(let i=0;i<4;i++){
   let x=(i-1.5)*step
   dynamo(q,i,x)
   cage(q,x+.734,5.913,-1.654,.847)
   q.local(x,0,0,[0,0,0],()=>{
     if(q.coarse){
       q.box(0,7.28,-3.89,step-.075,2.774,.612,slate,ENAMEL)
       q.box(0,5.897,-2.811,step,.178,2.835,lead,CAST)
       q.box(0,8.706,-3.91,step,.11,.916,paint,CAST)
       q.box(0,7.369,-1.826,.183,3.09,.171,iron,CAST)
       for(let s of sides){
         q.cyl(s*1.909,5.458,-2,.149,6.901,bronze,BRASS,9)
         q.cyl(s*1.909,1.545,-2,.136,3.078,lead,CAST,9)
       }
     }
     if(q.detail===1){
       for(let k=-2;k<=2;k++){
         let u=k*.708
         q.box(u,7.357,-3.526,.632,2.433,.137,iron,CAST)
         q.box(u,7.357,-3.446,.533,2.343,.041,0x1d2021,STEEL)
         dial(q,u,8.147,-3.321,.217,i-k*.753)
         for(let t=0;t<3;t++){
           let v=6.579+t*.446
           q.box(u,v,-3.389,.379,.233,.085,ash,ENAMEL)
           for(let a of sides)q.cyl(u+a*.146,v,-3.322,.062,.161,brass,BRASS,10,front)
           q.rod([u+.162,v,-3.326],[u-.16,v+(k===t?.146:.011),-3.232],.054,oxide,ENAMEL,7)
         }
       }
       for(let u of [-.858,.858])q.cyl(u,6.343,-1.395,.049,.801,lead,CAST,7)
     }
   })
 }
 upperWalk(q,w,5.881,-1.526)
 for(let u of [-1,0,1])q.cyl(0,h-.477-u*.257,-2.12,.111,w-.12,u===1?lead:copper,u===1?STEEL:BRASS,9,axis)
}
