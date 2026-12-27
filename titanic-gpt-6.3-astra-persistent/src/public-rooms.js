import {portable} from './room-physics.js'
import {coolingRoom,swimmingBath} from './baths.js'
import {reading,library,cafe,smokingRoom,lounge} from './saloons.js'
import {caneChair,marbleTable,bentChair} from './joinery.js'
import {R,sides,walnut,oak,cherry,ebony,teak,gold,bronze,plaster,enamel,ivory,linen,glass,silver,steel,iron,green,leather,velvet,pine,frame,panel,port,door,curtain,windowPane,canvasArt,column,pendant,sconce,rug,turned,plantPot} from './carpentry.js'
import {BRASS,OAK,PLANK,FABRIC,STEEL,TILE,CHINA,ENAMEL,WALL,MIRROR,LEAF,CARPET,CHECK,GLASS,MATTE,LIGHT,WINDOW,PORT,FIRE,LAMP} from './paint.js'
import {decal,CLOCK,ORDER,MENU,CHART,LETTER,DAMASK,PAGES,BOOK,PLAYING} from './engraving.js'
import {TAU} from './kit.js'
import {sideChair,settee,stand,shadeLamp} from './furnish.js'
import {vesselCup,cloth,setting,flowers} from './table.js'
const figured=0xbb7944,cream=0xecddbf,moss=0x505c3e,polish=0x613213

import {grandStair,landingClock,lowerHall,stairCentre} from './landing.js'
export {grandStair}
function wallRow(q,r,trim,curt,spacing=2.49){
 let {w,h,depth}=r
 let n=Math.floor((w-.5)/spacing),step=w/n
 for(let j=0;j<n;j++){
  let x=(j-(n-1)/2)*step
  if(r.type==='restaurant')windowPane(q,x,h-.793,-depth+.137,Math.min(1.379,step*.493),.857,trim,curt)
  else windowPane(q,x,h*.57,-depth+.14,Math.min(1.386,step*.51),Math.min(1.49,h*.54),trim,curt)
 }
}
function serviceTable(q,x,z,fancy,bare,main,r,clothColor){
 if(!bare)cloth(q,x,z,2.16,1.62)
 else{
  if(q.coarse){
    q.box(x,.747,z,2.44,.092,1.09,teak,OAK)
    for(let s of sides){
     q.box(x+.93*s,.352,z,.127,.705,.944,oak,OAK)
     q.box(x,.438,z+s*.71,2.34,.092,.334,oak,OAK)
     for(let dx of sides)q.box(x+dx*.92,.247,z+s*.71,.097,.43,.265,walnut,OAK)
    }
  }
 }
 if(!bare){
  flowers(q,x,.804,z,.95,r.type==='restaurant'?0xbd4252:0xb33a36,{left:.93,right:.96,mu:.12})
  for(let dx of sides)for(let s of sides){
    // Back-to-back seats in the centre aisle must stop at the
    // cut-glass column bases. Outboard chairs have a wider clear lane.
    const pitch=r.w/Math.floor(r.w/3.25)
    const inner=z< -3?s>0:s<0
    const gap=inner?pitch*.5-.989:pitch-1.536
    const lo=dx===1?.428:Math.min(gap,r.w/2+x-.962)
    const hi=dx===-1?.428:Math.min(gap,r.w/2-x-.962)
    const bound=pitch*.5-(inner?.532:.38)
    const chair=()=>bentChair(q,x+dx*.489,z+s*1.125,s>0?Math.PI:0,clothColor,false,{
      left:bound+dx*.489,right:bound-dx*.489,mu:main&&s>0?(dx>0?.146:.148):(dx===s?.079:.133)+.007*s,precise:main&&s>0
    })
    // The aisle and column bases bound the pair. The two chairs exchange
    // impulses if the trailing seat catches up to its neighbour.
    if(dx===s)q.loose(lo,hi,s>0?1:2,chair)
    else chair()
    let chosen=main&&dx===-1&&s===1
    if(!q.macro||chosen){
      setting(q,x+.49*dx,.805,z+.441*s,s===1?0:Math.PI,chosen,{left:1.167+.49*dx,right:1.167-.49*dx,fall:true,run:.264,mu:.092+.022*s})
      if(chosen)vesselCup(q,x-.33,.799,z+.62,true,{left:.799,right:1.473,fall:true,run:.317})
      else if(dx>0)vesselCup(q,x+dx*.796,.805,z+s*.427,false,{left:1.925,right:.346,fall:true,run:.326,mu:.079+.017*s})
    }
  }
  if(fancy){
   if(!q.macro){
    portable(q,'lamp',x+.42,.801,z,{mu:main?.147:.116,precise:main,left:1.58,right:.738,fall:true,run:.36,width:.089,rest:.13,height:.44,mass:2.7},()=>{
     if(q.coarse)return
     q.cyl(x+.42,.984,z,.033,.36,bronze,BRASS,7)
    q.cyl(x+.42,1.173,z,.134,.134,0xf4c178,LIGHT,10,null,.64)
    q.cyl(x+.42,.822,z,.074,.047,gold,BRASS)
    })
    portable(q,'bottle',x-.32,.808,z-.05,{mu:.093,left:.81,right:1.46,fall:true,run:.41,width:.054,rest:.052,height:.309,mass:.73},()=>{
     if(q.coarse)return
     q.cyl(x-.32,.922,z-.05,.049,.216,0x334530,GLASS,8)
    q.cyl(x-.32,1.062,z-.05,.023,.107,0x4d4126,GLASS,8)
    q.cyl(x-.32,.911,z-.05,.05,.108,plaster,MATTE,8)
    })
   }
   if(!q.macro&&main){
     portable(q,'menu',x-.166,.802,z+.11,{mu:.119,left:.821,right:1.354,fall:true,width:.086,height:.196,mass:.015},()=>{
     if(q.coarse)return
     for(let i of sides){
      q.box(x-.166,.892,z+.11+i*.04,.169,.195,.004,ivory,MATTE,[-i*.426,0,0])
      if(i>0)decal(q,MENU,x-.166,.894,z+.1545,.168,.194,[-.426,0,0])
     }
     })
   }
  }
 }else if(!q.macro){
   for(let dx=-1;dx<=1;dx++)for(let s of sides)setting(q,x+.677*dx,.807,z+.288*s,s===1?0:Math.PI,false,{left:1.312+.677*dx,right:1.312-.677*dx,fall:true,run:.442})
 }
}
export function dining(q,r){
 let {type,w,h,depth:d,cx}=r
 let bare=type==='mess',fancy=type==='dining'||type==='restaurant'
 if(type==='cafe')return cafe(q,r)
 wallRow(q,r,bare?oak:cream,bare?0:r.type==='restaurant'?velvet:0xba8654,bare?4.5:2.62)
 let n=Math.floor(w/3.25),step=w/n
 const rows=bare?(d>=5.449?[-1.38,-4]:d>4.59?[-1.087,-3.232]:[-1.422]):type==='restaurant'?[-1.504,-4.431]:[-1.66,-4.71]
 for(let j=0;j<n;j++){
  let x=step*(j-(n-1)/2)
  const main=Math.abs(x+cx-18.25)<.15
  for(let k=0;k<rows.length;k++){
   let z=rows[k]
   serviceTable(q,x,z,fancy,bare,main&&k===0,r,r.type==='restaurant'?velvet:0x665135)
   if(j>0&&k===1)column(q,x-step*.5,bare?(rows[0]+rows[1])*.5:-3.149,h,.125,bare?steel:ivory,gold)
  }
  if(q.detail===1){
   if(j>0)q.box(x-step*.5,h-.119,-d*.5,.184,.234,d,cream,MATTE)
   q.box(x,h-.129,bare?-d*.5:-3.12,step,.26,.229,cream,MATTE)
   for(let z of rows){
    q.cyl(x,h-.206,z,.392,.044,ivory,MATTE,16)
    q.torus(x,h-.233,z,.321,.025,gold,BRASS,[R,0,0],18)
   }
  }
 }
}
export function shelf(q,x,z,h=2.14,w=1.58,seed=0,lower=0){
 if(q.coarse){
  q.box(x,h*.5,z,w,h,.29,walnut,OAK)
  for(let i=lower;i<5;i++)q.box(x,h*(.247+i*.159),z+.166,w*.91,.247,.234,[0x61492f,0x694133,0x5b6749][(i+seed)%3],OAK)
 }
 if(q.detail!==1)return
 for(let i=lower;i<5;i++){
   let y=h*(.156+i*.159)
   q.box(x,y,z+.169,w,.048,.376,oak,OAK)
   for(let j=0;j<16;j++){
    let col=[0x5d2727,0x3b5743,0x2c4252,0x85512f,0xa5733c,0xc0a372][(j*13+i*7+seed)%6]
    let b=h*(.102+.031*Math.abs(Math.sin(j*302.17+i*11+seed))),xx=x+w*(j-7.5)*.057
    q.box(xx,y+.03+b*.5,z+.282,w*.051,b,.139,col,FABRIC)
    if(j%3!==0)q.box(xx,y+b*.76,z+.358,w*.054,.016,.009,gold,BRASS)
   }
 }
 q.box(x,h,z,w+.13,.145,.53,oak,OAK)
}
export function fireplace(q,x,z,pale=false){
 if(q.coarse){
   q.box(x,.663,z,2.471,1.33,.526,0xb89c77,CHINA)
   q.box(x,.505,z+.32,1.593,.96,.259,iron,ENAMEL)
   q.box(x,1.369,z,2.69,.124,.792,plaster,CHINA)
   q.box(x,.243,z+.502,1.31,.205,.32,0xe66f22,FIRE)
 }
 if(q.detail===1){
   for(let j of sides){
    q.box(x+j*.935,.682,z+.263,.247,1.276,.35,ivory,CHINA)
    q.cyl(x+j*.935,.692,z+.413,.107,1.077,plaster,CHINA,9)
    q.box(x+j*.935,1.2,z+.376,.347,.14,.426,plaster,CHINA)
   }
   for(let j=-4;j<=4;j++){
    q.ball(x+j*.141,.314,z+.452,.098,.126*(1+.33*Math.sin(j*654)),.107,0xff8935,FIRE,6)
    q.cyl(x+j*.156,.26,z+.642,.021,.528,iron,STEEL,5)
   }
   q.box(x,.45,z+.641,1.54,.052,.045,bronze,BRASS)
 }
 if(!pale)canvasArt(q,x,1.921,z+.193,1.317,.83,1)
 else{
  if(q.coarse)q.box(x,1.937,z+.154,1.528,.969,.067,0xc7c8bd,MIRROR)
  if(q.detail===1){
   frame(q,x,1.94,z+.231,1.57,1.038,plaster,.088)
   frame(q,x,1.94,z+.254,1.47,.932,gold,.019)
   for(let s of sides)flowers(q,x+s*.896,1.431,z+.066,.815)
   landingClock(q,x,1.598,z+.309,.27)
   q.box(x,1.454,z+.324,.489,.075,.22,bronze,BRASS)
  }
 }
}
function teaTrolley(q,r){
 // The edge of the luggage rack at each end of the service aisle
 // catches the trolley at the two displacements below.
 for(let x of [-5.663,2.21]){
   if(q.coarse)q.box(x,.563,-.407,.304,1.126,.66,walnut,OAK)
   if(q.detail===1){
    q.box(x,1.128,-.407,.329,.043,.675,gold,BRASS)
    q.cyl(x,1.187,-.407,.129,.098,bronze,BRASS,10)
    q.ball(x,1.321,-.407,.125,.147,.125,0xffcf89,LIGHT)
    panel(q,x,.608,-.068,.237,.875,oak,bronze,.022,.032)
   }
 }
 q.loose(3.141,3.212,0,()=>q.local(-1.76,0,-.326,[0,0,0],()=>{
   if(q.coarse){
    for(let x of sides){
     for(let z of sides){
       q.cyl(x*.473,.47,z*.223,.024,.842,bronze,BRASS,7)
       q.cyl(x*.473,.092,z*.223,.092,.042,ebony,ENAMEL,10,[R,0,0])
     }
    }
    for(let y of [.226,.794])q.box(0,y,0,1.041,.057,.538,oak,OAK)
    q.cyl(.14,.894,0,.209,.117,silver,BRASS,12)
    q.ball(.14,.957,0,.21,.103,.21,silver,BRASS,12)
   }
   if(q.detail===1){
    for(let x of sides)for(let z of sides){
       q.ball(x*.473,.909,z*.223,.047,.047,.047,gold,BRASS,7)
       q.cyl(x*.473,.092,z*.223,.041,.055,gold,BRASS,10,[R,0,0])
       q.rod([x*.479,.891,z*.235],[x*.574,.977,z*.235],.017,bronze,BRASS)
    }
    for(let x of sides){
     q.rod([x*.574,.977,-.235],[x*.574,.977,.235],.018,walnut,OAK)
     for(let y of [.303,.887])q.rod([-.477,y,x*.241],[.477,y,x*.241],.016,gold,BRASS)
    }
    q.ball(.14,1.084,0,.047,.038,.047,gold,BRASS,10)
    vesselCup(q,-.282,.82,.11)
    vesselCup(q,-.282,.82,-.11)
    for(let j of sides)for(let k=0;k<5;k++)q.cyl(j*.204,.263+.033*k,0,.16,.031,ivory,CHINA,16)
   }
 }),[-1.76,-.326,.584,1.13])
}
export function saloon(q,r){
 let {type,w,cx,h,depth:d}=r
 if(type==='reading')return reading(q,r)
 if(type==='library')return library(q,r)
 if(type==='smoking')return smokingRoom(q,r)
 if(type==='lounge')return lounge(q,r)
 const tall=type==='reception'
 if(tall)teaTrolley(q,r)
 if(tall||type==='gallery'&&r.d===6){
   lowerHall(q,r)
   for(let s of sides){
    const x=stairCentre-r.cx+s*(tall?6.369:5.81)
    settee(q,x,-2.311,tall?2.204:1.797,s<0?0x724432:0x7a3523,-s*.264)
    stand(q,x+s*1.178,-1.459,.536)
    flowers(q,x+s*1.178,.672,-1.459,1.135)
   }
   return
 }
 let n=Math.max(1,Math.round(w/5.54)),step=w/n
 for(let i=0;i<n;i++){
  let x=step*(i-(n-1)*.5)
  if(type==='verandah'){
    windowPane(q,x,1.49,-d+.136,2.143,1.632,plaster)
    marbleTable(q,x,-2.41,.69)
    for(let j of sides)caneChair(q,x+j*.904,-2.455,-j*1.104)
    flowers(q,x,.746,-2.409,1.103)
    plantPot(q,x+1.911,0,-3.349,1.857)
  }else{
    door(q,x,-d+.11,1.43,2.24)
    for(let j of sides)canvasArt(q,x+j*1.47,1.61,-d+.131,.84,.957,i+(j+1)/2)
    if(i>0)column(q,x-step*.5,-d*.72,h,.116,tall?ivory:oak)
    if(step>5)for(let j of sides)plantPot(q,x+j*1.797,0,-d+.996,1.467)
    settee(q,x+1.11,-1.711,1.967,i%2?0x824635:0x914f36,.133)
    stand(q,x-.713,-1.893,.565)
    flowers(q,x-.713,.69,-1.893,1.23)
  }
 }
}
export function swimming(q,r){
 return r.type==='pool'?swimmingBath(q,r):coolingRoom(q,r)
}
