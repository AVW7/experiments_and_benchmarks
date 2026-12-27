import {sash} from './glazing.js'
import {TEAK,GOLD,IRON,LAMP,FORGING,PAINT,CABLE} from './paint.js'
import {deckY} from './plan.js'
const cream=0xebe3d6,white=0xfaf1e5,teak=0x98603b,oak=0x763722,mahogany=0x552d1d,coal=0x171b21,gilt=0xeabb64,steel=0x555961
const sides=[-1,1],R=Math.PI/2

function bracket(q,x,y,z,s){
 q.box(x,y,z,.112,.308,.154,white)
 q.rod([x+.095,y-.18,z],[x+.462,y,z],.049,cream,PAINT,6)
 q.box(x+.231,y+.042,z,.583,.066,.171,white)
 q.cyl(x+.444,y-.012,z,.044,.103,steel,IRON,8)
 q.box(x-.04,y-.163,z-.053*s,.184,.072,.204,cream)
}
function bell(q,y){
 const x=75.179
 q.box(x-.212,y+.167,0,.843,.135,.126,coal,IRON)
 for(const s of sides){
   q.rod([x-.495,y+.117,s*.39],[x-.167,y+.449,0],.026,coal,IRON)
   q.rod([x-.167,y+.449,0],[x+.121,y+.216,0],.024,coal,IRON)
 }
 q.cyl(x,y+.264,0,.044,.27,gilt,GOLD)
 q.torus(x,y+.079,0,.079,.026,steel,FORGING,null,12,5)
 q.ball(x,y+.015,0,.093,.074,.073,gilt,GOLD,10)
 // A flared brass mouth and separate clapper.
 const profile=[[-.332,.214],[-.302,.211],[-.273,.181],[-.225,.147],[-.146,.125],[-.061,.117],[-.033,.104],[-.017,.063]]
 for(let j=1;j<profile.length;j++){
   let [a,r]=profile[j-1],[b,t]=profile[j]
   q.cyl(x,y+(a+b)*.5,0,r,b-a,gilt,GOLD,20,null,t/r)
 }
 q.cyl(x,y-.333,0,.182,.01,coal,IRON,16)
 q.cyl(x,y-.356,0,.026,.061,steel,FORGING,8)
 q.ball(x,y-.396,0,.046,.054,.046,gilt,GOLD,8)
 q.rod([x,y-.442,0],[x+.017,y-.635,.021],.016,0xbcb299,CABLE)
 q.torus(x+.017,y-.672,.021,.046,.012,0x9c7854,CABLE,[0,R,0],10,4)
}
function sidelamp(q,y,s){
 const x=73.71,z=s*14.36
 q.cyl(x,y+.144,z,.179,.3,coal,IRON)
 q.cyl(x,y+.047,z,.249,.094,steel,FORGING)
 q.cyl(x,y+.309,z,.197,.254,s>0?0x44cb93:0xf04422,LAMP,18)
 for(const h of [.181,.446])q.cyl(x,y+h,z,.223,.047,coal,FORGING,16)
 for(let i=1;i<4;i++)q.cyl(x,y+.18+.063*i,z,.208,.017,0x72563a,GOLD)
 q.cyl(x,y+.506,z,.21,.104,coal,IRON,14,null,.48)
 q.cyl(x,y+.588,z,.087,.069,gilt,GOLD)
 for(const d of sides)q.cyl(x+.221*d,y+.314,z,.019,.257,coal,IRON,6)
 q.box(x,y+.32,z-.228*s,.546,.632,.049,0x292d32)
 q.box(x-.264,y+.32,z,.034,.631,.442,0x21282b)
}
function wing(q,y,s){
 // Narrow, open wing walks outboard to the cabs. A handrail and a
 // line of knee braces return to the Navigation Bridge.
 q.box(72.984,y+.121,s*11.252,4.086,.282,7.34,teak,TEAK)
 q.box(74.98,y+.052,s*11.32,.21,.237,7.13,white)
 q.box(72.98,y+.039,s*14.867,4.23,.278,.124,white)
 for(let j=0;j<4;j++){
   let z=(8.37+1.129*j)*s
   q.rod([74.75,y+.278,z],[74.887,y+1.21,z],.065,cream,0,5)
   q.rod([74.079,y+.273,z],[74.729,y+.947,z],.05,cream,0,6)
   q.box(74.71,y+.305,z,1.112,.081,.107,cream)
 }
 q.box(74.886,y+.723,s*10.117,.193,1.117,4.62,cream)
 q.box(74.935,y+1.28,s*10.11,.28,.119,4.639,oak,TEAK)
 q.box(74.951,y+1.187,s*10.122,.089,.109,4.627,white)
 for(let j=0;j<=4;j++){
   const z=(7.959+j*1.117)*s
   q.cyl(71.054,y+.731,z,.039,1.102,white,PAINT,7)
 }
 for(let k=1;k<=3;k++)q.rod([71.054,y+.234+k*.34,s*7.941],[71.054,y+.234+k*.34,s*12.46],k===3?.054:.026,k===3?teak:white,k===3?TEAK:PAINT,5)
 q.box(73.013,y+1.536,s*13.538,3.676,2.591,2.337,cream)
 q.box(73.027,y+.341,s*13.54,3.731,.18,2.41,steel)
 q.box(73.027,y+1.272,s*13.54,3.747,.069,2.436,white)
 q.box(73.027,y+2.812,s*13.54,3.957,.221,2.687,white)
 q.box(73.027,y+2.961,s*13.54,4.01,.114,2.716,0x5f544b,TEAK)
 for(const k of sides){
   q.local(74.866,y+2.022,s*(13.538+.525*k),[0,R,0],()=>sash(q,.866,1.05,k>0?0xeeb56a:0xdeb46c,1))
   q.local(71.169,y+2.006,s*(13.538+.525*k),[0,-R,0],()=>sash(q,.81,1.00,0xffc87f,1,false))
 }
 for(let j=-1;j<=1;j++){
   q.local(73.033+j*1.091,y+2.018,s*14.72,[0,s>0?0:Math.PI,0],()=>sash(q,.924,1.052,0xe8b06c,1))
 }
 q.local(72.168,y+1.331,s*12.355,[0,s>0?Math.PI:0,0],()=>{
   q.box(0,0,.02,.988,2.08,.08,oak,TEAK)
   q.box(0,-.326,.081,.799,1.121,.047,mahogany)
   q.box(0,-.327,.093,.726,1.047,.061,teak,TEAK)
   q.local(0,.561,.047,[0,0,0],()=>sash(q,.741,.674,0xb88954,1,false))
   q.ball(.372,-.108,.136,.062,.062,.064,gilt,GOLD)
 })
 sidelamp(q,y+3.015,s)
}

function standardCompass(q,x,y){
 // Brass hood with side correctors and a small spoon-shaped lamp.
 q.cyl(x,y+.064,0,.37,.158,oak,TEAK,18,null,.91)
 q.cyl(x,y+.55,0,.305,.922,teak,TEAK,15,null,.784)
 for(let h of [.186,.233,.84,.977])q.cyl(x,y+h,0,.335-.068*h,.052,gilt,GOLD,18)
 q.cyl(x,y+.946,0,.372,.18,gilt,GOLD,18)
 q.cyl(x,y+1.062,0,.425,.065,steel,FORGING,18)
 q.ball(x,y+1.06,0,.382,.303,.382,gilt,GOLD,20)
 q.cyl(x-.302,y+1.146,0,.164,.168,0xccc39b,GOLD,12,[0,0,1.15])
 q.cyl(x-.391,y+1.19,0,.135,.051,coal,IRON,14,[0,0,1.15])
 for(const s of sides){
   q.rod([x,y+.916,s*.232],[x,y+.915,s*.634],.045,gilt,GOLD)
   q.cyl(x,y+.973,s*.611,.074,.135,steel,FORGING)
   q.ball(x,y+1.086,s*.622,.151,.151,.151,s>0?0x1a4939:0xa33424,IRON,12)
 }
}
export function bridge(q,casing,rail,top){
 const y=deckY(9,71)
 for(const s of sides){
   casing(q,64.736,y,s*6.695,11.98,2.819,.205,8)
   q.box(72.623,y+1.385,s*7.941,4.122,2.813,.183,cream)
   q.box(70.647,y+1.406,s*7.324,.198,2.808,1.331,cream)
   for(const x of [71.33,73.228])q.local(x,y+1.866,s*8.041,[0,s>0?0:Math.PI,0],()=>sash(q,1.316,1.242,0xffcf93,1))
   q.box(70.698,y+2.846,s*7.335,.181,.216,1.6,white)
   q.box(72.64,y+2.858,s*8.063,4.423,.217,.13,white)
   rail(top,59,y+3.02,s*6.614,11.726,0,8)
   for(let k=0;k<4;k++){
     let x=60.62+k*3.173
     top.box(x,y+3.179,s*4.541,2.191,.37,2.057,mahogany,TEAK)
     for(let j=-1;j<=1;j++){
       let a=x+j*.668
       top.local(a,y+3.383,s*4.541,[-R,0,0],()=>sash(top,.531,1.776,0xe5ab59,0,false))
     }
   }
   wing(q,y,s)
 }
 q.box(58.8,y+1.38,0,.23,2.77,13.6,cream)
 q.box(74.64,y+1.38,0,.18,2.77,16.08,cream)
 // Carry both roof boats on a continuous canopy above the cut.
 top.box(64.656,y+2.89,0,12.044,.295,13.693,teak,TEAK)
 top.box(72.801,y+2.89,0,4.36,.295,16.21,teak,TEAK)
 q.box(74.817,y+.141,0,.439,.237,16.374,0xbab3a6)
 q.box(74.81,y+.634,0,.226,1.031,16.293,white)
 q.box(74.886,y+1.177,0,.247,.114,16.386,oak,TEAK)
 q.box(74.762,y+2.606,0,.217,.142,16.154,cream)
 q.box(74.913,y+2.799,0,.27,.213,16.276,white)
 q.box(74.874,y+2.984,0,.355,.127,16.317,0x735339,TEAK)
 for(let j=-4;j<=4;j++){
   const z=j*1.719
   q.local(74.734,y+1.89,z,[0,R,0],()=>sash(q,1.532,1.17,j%2===0?0xffd091:0xf2b776,1))
   for(let k=0;k<2;k++){
     const u=z+(k-.5)*.71
     q.box(74.928,y+.677,u,.045,.853,.049,cream)
     for(const n of [0,1])q.cyl(74.961,y+.377+n*.588,u,.027,.037,steel,FORGING,7,[0,0,R])
   }
   if(j!==0)bracket(q,74.761,y+2.616,z-Math.sign(z)*.848,Math.sign(z))
 }
 bell(q,y+2.813)
 standardCompass(top,72.178,y+3.034)
}
