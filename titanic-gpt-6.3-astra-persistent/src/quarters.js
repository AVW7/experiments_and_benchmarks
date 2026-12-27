import {portable} from './room-physics.js'
// Painted iron berths and wall basins. The checked ticking, the compact
// basin with a header tank and the panned bulkhead follow a photograph of
// a four-berth third-class cabin on Olympic. Measurements are illustrative.
import {LatheGeometry,Vector2} from 'three'
import {BRASS,FABRIC,WOOL,LEATHER,STEEL,ENAMEL,OAK,CHINA,LIGHT,MIRROR,MATTE} from './paint.js'
import {R,sides,bronze,walnut,oak,ivory,enamel,linen,gold,iron,ebony} from './carpentry.js'
import {bedding,drape} from './linen.js'

const painted=0xe4ddc7,duck=0xb9ad98
const basin=new LatheGeometry([[.008,.015],[.108,.019],[.164,.056],[.197,.139],
 [.211,.152],[.221,.153],[.224,.133],[.214,.121],[.169,.021],[.115,-.014],[.006,-.027]]
 .map(a=>new Vector2(...a)),36)
const ewer=new LatheGeometry([[0,0],[.086,0],[.09,.009],[.080,.018],[.1,.04],[.109,.12],
 [.088,.177],[.059,.227],[.054,.274],[.06,.294],[.075,.304],[.074,.316],[.058,.32],[.047,.294],[.046,.225]]
 .map(a=>new Vector2(...a)),28)
export function chinaSet(q,x,y,z){
 if(q.detail===1){
   q.put(basin,x,y+.023,z,.815,.788,.812,ivory,CHINA)
   q.torus(x,y+.139,z,.179,.003,bronze,BRASS,[R,0,0],32)
   q.cyl(x,y+.043,z,.071,.008,0xb2b8aa,ENAMEL,16)
   portable(q,'ewer',x-.292,y,z,{left:.047,right:.095,width:.115,height:.32,mass:1.4,mu:.118},()=>{
    q.put(ewer,x-.292,y,z,1,1,1,ivory,CHINA)
   q.chain([[-.341,.265],[-.412,.289],[-.44,.262],[-.43,.192],[-.37,.135]].map(([a,b])=>[x+a,y+b,z]),.013,ivory,CHINA,7)
   q.cyl(x-.292,y+.287,z,.056,.007,gold,BRASS,20)
   q.cyl(x-.292,y+.032,z,.096,.004,gold,BRASS,20)
   })
   portable(q,'soap',x+.282,y,z,{left:.02,right:.152,width:.074,height:.059,mu:.068,mass:.197},()=>{
   q.cyl(x+.282,y+.012,z,.074,.023,ivory,CHINA,12,null,1.28,.74)
   q.ball(x+.282,y+.034,z,.064,.021,.043,0xe9cc8f,ENAMEL,8)
   })
 }
}
function handTowel(q,x,y,z,dir=1){
 q.cyl(x,y,z-.04,.019,.09,gold,BRASS,8,[R,0,0])
 q.ball(x,y,z+.011,.024,.024,.024,bronze,BRASS,8)
 function fabric(from,to,off,c){
   drape(q,18,6,(u,t)=>{
     const f=from+(to-from)*t,m=u*2-1
     const edge=.008+.13*f**.7
     const crease=Math.sin(m*9.3+1.5*f)+.52*Math.sin(m*17+1.5)
     return [x+dir*(.066*f+m*edge),y-(.593+.07*m+.031*crease)*f,
       z+(.024*crease+.061)*f**.55+off]
   },c)
 }
 fabric(0,1,0,linen)
 fabric(.81,.839,.0024,0x3b6967)
 fabric(.88,.892,.0024,0x3b6967)
}
export function wallSink(q,h,back){
 const f=back+.139
 if(q.coarse){
  q.box(0,.944,f,.512,1.014,.097,0x412315,OAK)
  q.box(0,1.286,f+.114,.471,.245,.223,enamel,CHINA)
  q.box(0,1.744,f-.009,.354,.373,.055,0x807f71,MIRROR)
  q.cyl(0,.673,f+.204,.193,.117,ivory,CHINA,12,null,1.27,.77)
  q.cyl(0,.321,f,.032,.642,bronze,BRASS,6)
 }
 if(q.detail!==1)return
 for(let s of sides){
   q.box(0,1.744+s*.189,f+.021,.392,.027,.045,ebony,OAK)
   q.box(s*.181,1.744,f+.021,.026,.387,.045,ebony,OAK)
   q.box(0,1.285+s*.11,f+.104,.497,.032,.277,ivory,CHINA)
   q.ball(s*.138,1.447,f+.092,.067,.061,.064,ivory,CHINA,8)
   q.cyl(s*.138,1.467,f+.092,.053,.096,ivory,CHINA,12,null,.88)
   handTowel(q,s*.297,1.057,f+.089,s)
   q.box(s*.224,.683,f+.144,.046,.121,.292,iron,STEEL)
   q.rod([s*.194,.443,f+.034],[s*.194,.654,f+.217],.012,bronze,BRASS)
 }
 q.put(basin,0,.699,f+.195,1.18,1.02,.95,ivory,CHINA)
 q.cyl(0,.726,f+.18,.022,.013,ebony,STEEL)
 q.chain([[0,1.187,f+.109],[0,1.009,f+.109],[0,.981,f+.167],[0,.925,f+.173]],.016,bronze,BRASS,9)
 q.cyl(0,1.05,f+.122,.012,.106,gold,BRASS,9,[R,0,0])
 q.cyl(0,1.05,f+.173,.012,.108,gold,BRASS,9,[0,0,R])
 q.chain([[0,.649,f+.196],[0,.542,f+.196],[0,.49,f+.12],[0,.49,f]],.029,bronze,BRASS,9)
 q.torus(0,.057,f,.044,.011,bronze,BRASS,[R,0,0])
}
export function boots(q,x,z){
 for(let s of sides)q.local(x+.079*s,0,z+s*.033,[0,s*.105,0],()=>{
  const hide=0x38201a,sole=0x1d1310
  q.ball(0,.049,.037,.067,.045,.138,hide,LEATHER,11)
  q.cyl(0,.024,.031,.068,.029,sole,LEATHER,12,null,.99,2.03)
  q.cyl(0,.111,-.032,.061,.176,hide,LEATHER,12,null,.94,1.32)
  q.ball(0,.094,.016,.06,.067,.065,hide,LEATHER,8)
  q.cyl(0,.2,-.032,.055,.004,sole,MATTE,12,null,1,1.27)
  for(let i=0;i<5;i++){
    let y=.106+i*.018,o=.075-i*.009
    q.rod([-.026,y,o],[.026,y+.013,o-.003],.0038,duck,FABRIC,4)
    q.rod([.026,y,o],[-.026,y+.013,o-.003],.0035,0x785638,FABRIC,4)
  }
 })
}
export function peg(q,x,h,z,c){
 q.box(x,h,z,.078,.1,.055,walnut,OAK)
 q.chain([[x,h,z+.016],[x,h-.036,z+.092],[x,h+.047,z+.104]],.012,bronze,BRASS,7)
 q.ball(x,h+.051,z+.104,.018,.018,.018,bronze,BRASS,7)
 // Wool coat hung by its loop. One sleeve falls across the front.
 drape(q,20,12,(s,t)=>{
   let u=2*s-1,grow=(1-(1-t)**6)*.132+t*.074
   const r=Math.cos(u*10.5+t*2.1)+.45*Math.cos(u*13.5-5*t)
   return [x+u*(.025+grow),h+.025-t*(.994+.024*r),z+.102+.051*r*Math.sqrt(t)]
 },c,WOOL)
 q.rod([x+.026,h-.114,z+.124],[x-.099,h-.61,z+.249],.062,c,WOOL,10,.86)
 q.cyl(x-.1,h-.609,z+.249,.049,.011,ebony,WOOL,9,[.17,0,.215])
 for(let j=0;j<3;j++)q.ball(x+.061,h-.267-j*.114,z+.137,.008,.008,.01,bronze,BRASS,5)
}
function studs(q,x,low,high,z){
 for(let j=low;j<=high;j+=.147)q.ball(x,j,z,.017,.017,.01,painted,ENAMEL,6)
}
export function berthCabin(q,r){
 const {id,w,h,depth:d}=r
 const z=-d+.095,crew=r.type==='crew',checked=!crew
 const tone=(crew?[0x4d6558,0x5b5350,0x606351]:[0x3e5969,0x735047,0x4f6055])[id%3]
 const mid=Math.min(1.19,w*.5-.618),width=.822,len=1.978
 const bedZ=z+1.137,front=bedZ+len*.5
 const mount=-Math.min(d*.48,2.16)
 if(q.coarse){
   q.box(0,.06,z,w,.12,.107,0x88735e,ENAMEL)
   q.cyl(0,h-.038,mount,.159,.081,bronze,BRASS,10)
   q.ball(0,h-.072,mount,.143,.125,.143,0xffd08d,LIGHT,10)
 }
 if(q.detail===1){
   q.torus(0,h-.082,mount,.149,.014,gold,BRASS,[R,0,0],20)
   q.cyl(0,h-.018,mount,.203,.032,iron,STEEL,20)
   q.box(0,h-.137,z+.105,w,.137,.124,painted,ENAMEL)
   for(let j=-1.645;j<=1.65;j+=.149)q.ball(j,h-.121,z+.169,.018,.018,.013,painted,ENAMEL,6)
   for(let j=0;j<3;j++)q.cyl(-.738+j*.12,h-.125,-d*.49,.028,d*.966,painted,ENAMEL,8,[R,0,0])
   if(!crew)boots(q,-mid+.391,front-.537)
 }
 for(let dir of sides){
   const x=dir*mid,inner=x-dir*(width*.5+.017)
   const rail=crew?painted:0x5a3224
   const edge=x+dir*(width*.5+.035)
   if(q.coarse){
     for(let side of sides){
       // The continuous corner stanchions carry both tiers. Keep them
       // in the first batch so occupied decks also read in the wide shot.
       q.box(x+side*(width*.5+.007),h*.5,front,.045,h,.049,painted,ENAMEL)
       q.box(x+side*(width*.5+.007),h*.5,bedZ-len*.5,.045,h,.073,painted,ENAMEL)
     }
     q.box(edge+dir*.017,h*.5,bedZ,.047,h,len+.21,painted,MATTE)
     q.box(dir*.499,h*.5,z-.012,.093,h,.114,painted,ENAMEL)
   }
   if(q.detail===1){
     q.box(inner,h-.096,-d*.5,.084,.151,d,painted,ENAMEL)
     for(let side of sides){
       const xx=x+side*(width*.5+.007)
       q.cyl(xx,h*.5,front,.036,h,painted,ENAMEL,10)
       for(let yy of [.051,.398,1.373,h-.154]){
         q.cyl(xx,yy,front,.045,.059,duck,ENAMEL,9)
         q.cyl(xx,yy+.028,front,.048,.018,painted,ENAMEL,10)
       }
     }
     studs(q,dir*.499,.2,h-.16,z+.049)
     if(crew)handTowel(q,dir*.405,1.554,z+.14,dir)
     if(w/2>Math.abs(edge)+.579){
        peg(q,edge+dir*.289,Math.min(h-.24,1.814),z+.088,dir<0?0x513324:0x32353a)
     }
     const ax=inner+dir*.239
     for(let k=0;k<5;k++)q.cyl(ax,.291+k*.285,front+.056,.017,.432,painted,ENAMEL,7,[0,0,R])
     for(let k of sides){
       q.box(ax+.2*k,.736,front+.056,.04,1.47,.031,painted,ENAMEL)
       q.box(ax+.2*k,.029,front+.056,.082,.058,.077,iron,STEEL)
       for(let height of [.372,1.334])q.box(ax+.2*k,height,front+.031,.042,.059,.061,painted,ENAMEL)
       for(let y of [.368,1.333])q.cyl(ax+.2*k,y,front+.079,.014,.027,bronze,BRASS,7,[R,0,0])
     }
   }
   for(let y of [-.022,.961]){
     const colour=crew&&y>0?0x596f73:tone
     bedding(q,x,y,bedZ,width,len,colour,true,checked)
     if(q.coarse){
       q.box(x,y+.386,bedZ,width+.049,.156,len,rail,OAK)
       q.box(inner,y+.49,bedZ,.056,.241,len+.019,rail,OAK)
       q.box(x,y+.472,front,width+.03,.224,.051,rail,OAK)
     }
     if(q.detail===1){
       q.box(inner,y+.619,bedZ,.066,.023,len+.022,crew?painted:oak,ENAMEL)
       for(let zz of [-.873,.873]){
         q.box(inner-dir*.027,y+.493,bedZ+zz,.021,.206,.062,painted,ENAMEL)
         for(let a of sides)q.cyl(inner-dir*.041,y+.493+a*.062,bedZ+zz,.011,.012,bronze,BRASS,6,[0,0,R])
       }
       for(let k=0;k<11;k++)q.box(x,y+.304,bedZ-.889+k*.177,width,.027,.082,duck,OAK)
     }
   }
 }
}
