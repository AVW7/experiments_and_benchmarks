import {portable} from './room-physics.js'
import {sides,walnut,bronze,teak,oak,linen as cream,ivory,plaster,green,gold,ebony,turned,R} from './carpentry.js'
import {BRASS,CANE,CHINA,FABRIC,JACQUARD,LEATHER,OAK,STEEL,MARBLE,GLASS} from './paint.js'
import {TAU} from './kit.js'
import {decal,LETTER,PAGES,BOOK} from './engraving.js'

const rosewood=0x653318,lightCane=0xc79b59,braid=0xd9b778
function hoop(q,y,r,zScale,t,c,k,amount=1,start=0,count=12){
 let pt
 for(let j=0;j<=count;j++){
   let a=TAU*(start+amount*j/count),p=[Math.sin(a)*r,y,-Math.cos(a)*r*zScale]
   if(pt)q.rod(pt,p,t,c,k,5)
   pt=p
 }
}
function band(q,x,y,z,w,h,d,c,k,amount=.5,start=-.25,count=16){
 const at=(t,s)=>{
   let a=TAU*(start+amount*t/count)
   return [x+Math.sin(a)*w,y+h*s,z-d*Math.cos(a)-s*.027]
 }
 for(let i=0;i<count;i++)q.quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),c,k)
}
export function caneChair(q,x,z,angle,paint=0x315841,travel){
 portable(q,'cane',x,0,z,{left:.29,right:.29,mu:.071,width:.29,height:.92,rest:.18,density:.48,mass:4,...travel},()=>{
   q.local(x,0,z,[0,angle,0],()=>{
     if(q.coarse){
      q.cyl(0,.444,0,.244,.097,lightCane,CANE,11,null,1.04,.965)
      q.cyl(0,.512,0,.248,.055,paint,FABRIC,12,null,1,.935)
      band(q,0,.459,-.054,.269,.441,.205,lightCane,CANE,.411,-.205,10)
      for(let a of sides)q.rod([a*.177,.002,.123],[a*.185,.42,.123],.023,lightCane,CANE,4)
     }
     if(q.detail===1){
      for(let a of sides){
       q.rod([a*.18,.009,-.171],[a*.183,.881,-.21],.02,lightCane,CANE,6)
       q.rod([a*.22,.438,.156],[a*.24,.674,.156],.018,lightCane,CANE,6)
       q.rod([a*.24,.687,.159],[a*.253,.71,-.123],.026,braid,CANE,6)
       q.rod([a*.178,.144,-.17],[-a*.173,.146,.124],.014,lightCane,CANE,5)
      }
      for(let y of [.417,.49,.674,.712,.877,.901]){
       q.local(0,0,y>.5?-.055:0,[0,0,0],()=>hoop(q,y,y>.5?.27:.25,.908,.014,y>.89?paint:braid,CANE,y>.5?.435:1,y>.5?-.218:0,12))
      }
      for(let i=-6;i<=6;i++){
       let t=i*.21
       q.rod([.253*Math.sin(t),.524,-.055-.225*Math.cos(t)],[.27*Math.sin(t),.902,-.072-.22*Math.cos(t)],.0068,braid,CANE,4)
      }
      for(let j of sides)q.box(j*.212,.329,0,.027,.043,.351,paint,CANE)
     }
   })
 })
}
export function bentChair(q,x,z,angle,cushion=green,curved=true,travel){
 portable(q,'chair',x,0,z,{left:.52,right:.52,mu:.093,width:.279,height:1.04,rest:.196,density:.61,mass:6,...travel},()=>{
   q.local(x,0,z,[0,angle,0],()=>{
    if(q.coarse){
      q.cyl(0,.424,0,.252,.074,rosewood,OAK,11,null,.979,.94)
      q.ball(0,.483,.006,.238,.055,.227,cushion,JACQUARD,9)
      q.box(0,.894,-.259,.432,.117,.065,rosewood,OAK)
      for(let d of sides){
        q.rod([d*.185,.024,.149],[d*.18,.396,.154],.026,rosewood,OAK,5)
        q.rod([d*.17,.01,-.162],[d*.204,.98,-.251],.025,rosewood,OAK,5)
      }
    }
    if(q.detail===1){
      hoop(q,.17,.23,.879,.016,rosewood,OAK)
      hoop(q,.442,.253,.936,.018,oak,OAK)
      for(let s of sides){
        q.ball(s*.2,.987,-.252,.036,.053,.035,teak,OAK,8)
        if(curved){
         let last
         for(let j=0;j<=7;j++){
          let a=j*Math.PI/7
          let p=[s*(.092+.057*Math.cos(a)),.688+.132*Math.sin(a),-.216-.04*Math.sin(a)]
          if(last)q.rod(last,p,.018,rosewood,OAK,5)
          last=p
         }
         q.rod([s*.15,.68,-.21],[s*.187,.51,-.179],.017,rosewood,OAK,5)
         q.rod([s*.036,.678,-.214],[s*.081,.507,-.21],.017,rosewood,OAK,5)
        }
      }
      if(!curved)q.box(0,.739,-.226,.265,.296,.057,cushion,JACQUARD,[-.103,0,0])
      q.box(0,.9,-.221,.358,.015,.007,gold,BRASS)
      q.ball(0,.906,-.214,.043,.034,.018,bronze,BRASS,7)
    }
   })
 })
}
export function club(q,x,z,a,colour,style=0,scale=1,travel){
 portable(q,'armchair',x,0,z,{left:.16,right:.16,mu:.133,width:.462*scale,height:1.23*scale,rest:.32*scale,density:.81,mass:21,...travel},()=>{
   const c=style===1?ivory:style===2?walnut:rosewood
   const upholstery=style===2?LEATHER:JACQUARD
   q.local(x,0,z,[0,a,0],()=>{
    if(q.coarse){
     q.cyl(0,.342,0,.362,.123,c,OAK,10,null,1,.989)
     q.ball(0,.445,.02,.356,.109,.334,colour,upholstery,10)
     q.ball(0,.751,-.288,.371,.403,.118,colour,upholstery,11,[.169,0,0])
     for(let s of sides){
      q.ball(s*.321,.64,-.038,.092,.096,.361,colour,upholstery,9,[.082,0,0])
      q.rod([s*.258,.011,.246],[s*.222,.337,.211],.035,c,OAK,6,1.7)
     }
    }
    if(q.detail===1){
     for(let s of sides){
      q.rod([s*.266,.013,-.286],[s*.237,.363,-.184],.037,c,OAK,6,1.3)
      q.rod([s*.266,.329,.216],[s*.324,.611,.248],.036,c,OAK,7,1.217)
      q.ball(s*.322,.608,.249,.063,.073,.063,c,OAK,10)
      q.rod([s*.255,.325,-.178],[s*.325,.842,-.279],.037,c,OAK,7)
      q.rod([s*.321,.579,.289],[s*.321,.63,-.269],.039,c,OAK,7)
      q.ball(s*.247,.229,.226,.053,.06,.053,gold,BRASS,7)
      q.ball(s*.255,.042,.248,.047,.04,.048,c,OAK,7)
      for(let j=0;j<7;j++)q.ball(s*.323,.581,-.259+j*.081,.011,.012,.012,braid,BRASS,6)
     }
     if(style===2){
      for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)
       q.ball(.139*j,.764+.109*k,-.179-.01*j*j-.022*k*k,.012,.013,.012,bronze,BRASS,7)
     }
     let prev
     for(let j=0;j<=20;j++){
      let phi=j*TAU/20
      let p=[.364*Math.cos(phi),.75+.403*Math.sin(phi),-.302-.067*Math.sin(phi)]
      if(prev)q.rod(prev,p,.029,c,OAK,6)
      prev=p
     }
     q.ball(0,1.17,-.363,.089,.046,.038,c,OAK,10)
     q.ball(0,1.169,-.329,.03,.035,.013,gold,BRASS,7)
    }
   },scale)
 })
}
export function writingTable(q,x,z,angle,w=1.39,d=.857,timber=walnut,ink=0x294737){
 q.local(x,0,z,[0,angle,0],()=>{
  if(q.coarse){
    q.box(0,.756,0,w,.066,d,timber,OAK)
    q.box(0,.796,0,w*.83,.016,d*.81,ink,LEATHER)
    q.box(0,.642,0,w*.93,.158,d*.905,timber,OAK)
    for(let s of sides)for(let j of sides)q.box(s*w*.433,.309,j*d*.377,.063,.589,.064,timber,OAK)
  }
  if(q.detail===1){
    q.box(0,.717,0,w*.984,.016,d*.984,gold,BRASS)
    for(let s of sides){
      for(let j of sides){
       let a=s*w*.433,b=j*d*.377
       q.ball(a,.41,b,.052,.079,.054,timber,OAK,8)
       for(let h of [.098,.23,.529])q.cyl(a,h,b,.051,.044,gold,BRASS,9)
      }
      q.box(s*w*.225,.639,d*.464,w*.417,.115,.029,oak,OAK)
      q.ball(s*w*.222,.64,d*.494,.031,.031,.031,0xb68135,BRASS,8)
    }
    q.local(-w*.199,.808,d*.083,[0,-.186,0],()=>{
      q.box(0,.014,0,.408,.028,.267,0xf0dbb9,FABRIC)
      decal(q,PAGES,0,.032,0,.411,.267,[-R,0,0])
    })
    q.local(w*.145,.809,d*.026,[0,.245,0],()=>{
      q.box(0,.004,0,.227,.006,.186,cream,FABRIC)
      decal(q,LETTER,0,.009,0,.228,.188,[-R,0,0])
      q.rod([.106,.018,.047],[-.105,.018,.084],.007,ebony,OAK,7)
    })
    q.box(w*.281,.832,-d*.228,.155,.054,.107,0xb68135,BRASS)
    q.cyl(w*.281,.894,-d*.228,.047,.076,0x182f43,GLASS,12)
    q.cyl(w*.281,.943,-d*.228,.039,.024,gold,BRASS,9)
    q.rod([w*.281,.932,-d*.228],[w*.31,1.12,-d*.246],.007,ebony,OAK,6)
    for(let j=0;j<3;j++){
      let a=-.22+j*.109,y=.824+j*.047
      q.local(w*.392,y,d*.19,[0,a,0],()=>{
       q.box(0,0,0,.212,.047,.23,j===2?0x873421:green,OAK)
       q.box(-.001,0,.002,.203,.036,.233,plaster,FABRIC)
       if(j===2)decal(q,BOOK,0,.025,0,.211,.226,[-R,0,0])
      })
    }
  }
 })
}
export function marbleTable(q,x,z,r=.479,y=.74){
 if(q.coarse){
  q.cyl(x,y-.034,z,r,.065,cream,MARBLE,22)
  q.cyl(x,.358,z,.051,.708,ebony,STEEL,8)
 }
 if(q.detail===1){
  q.torus(x,y-.036,z,r,.022,bronze,BRASS,[R,0,0],22)
  q.cyl(x,.114,z,.119,.164,ebony,STEEL,10,null,.753)
  for(let j=0;j<3;j++){
    let a=j*TAU/3
    q.rod([x,.219,z],[x+Math.sin(a)*.276,.037,z+Math.cos(a)*.276],.036,ebony,STEEL,6)
  }
  q.ball(x,.42,z,.078,.122,.081,ebony,STEEL,9)
 }
}
