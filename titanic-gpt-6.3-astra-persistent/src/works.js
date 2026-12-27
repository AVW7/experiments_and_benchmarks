import {tunnel} from './tunnel.js'
import {parsons,generators} from './plant.js'
import {uptake} from './uptakes.js'
import {stowage,cage} from './cargo.js'
import {mailHold} from './post.js'
import {decal,GAUGE,BOX} from './engraving.js'
import {R,sides,walnut,oak,cherry,ebony,teak,gold,bronze,plaster,enamel,ivory,linen,glass,silver,steel,iron,green,leather,velvet,pine,frame,panel,port,door,curtain,windowPane,canvasArt,column,pendant,sconce,rug,turned,plantPot} from './carpentry.js'
import {CAST,BRASS,OAK,PLANK,FABRIC,STEEL,TILE,CHINA,ENAMEL,WALL,MIRROR,LEAF,CARPET,CHECK,GLASS,MATTE,LIGHT,WINDOW,PORT,FIRE,LAMP} from './paint.js'
import {TAU} from './kit.js'
const plate=0x404445,coal=0x212225,rust=0x704732,copper=0xb66534,marine=0x335650,oxide=0x792a20,pipe=0x856349
import {dial,valve,stokehold} from './firebox.js'
function trunkline(q,x1,x2,y,z,r,c=copper){
 if(q.coarse)q.rod([x1,y,z],[x2,y,z],r,c,c===steel||c===silver?STEEL:BRASS,8)
 if(q.detail===1)for(let j=x1+.57;j<x2-.05;j+=1.917){
   q.cyl(j,y,z,r+.047,.112,bronze,BRASS,9,[0,0,R])
   q.box(j,y+.15,z,.116,.316,.114,iron,STEEL)
 }
}
function ladder(q,x,y,z,h){
 for(let s of sides)q.coarse&&q.box(x+s*.317,y+h*.5,z,.068,h,.087,steel,STEEL)
 if(q.detail===1)for(let a=y+.181;a<h+y;a+=.327)q.box(x,a,z,.662,.044,.067,silver,STEEL)
}
function walk(q,y,w,z,d=.67){
 if(q.coarse){
   q.box(0,y,z,w,.125,d,iron,STEEL)
   q.box(0,y+.899,z+d*.483,w,.053,.053,bronze,BRASS)
 }
 if(q.detail===1){
   q.box(0,y+.416,z+d*.483,w,.031,.031,silver,STEEL)
   for(let j=.32;j<w;j+=1.02){
    q.box(j-w/2,y+.446,z+d*.483,.047,.89,.047,bronze,BRASS)
    q.rod([j-w/2,y,z+d*.39],[j-w/2,y-.51,z-d*.53],.047,steel,STEEL)
   }
 }
}
function bay(q,r){
 let {w,h,depth:d}=r
 let n=Math.round(w/2.11)
 if(q.coarse)for(let i=0;i<n;i++){
  let x=w*((i+.5)/n-.5)
  q.box(x,h*.5,-d+.171,.192,h,.27,plate,STEEL)
  q.box(x,h-.126,-d*.5,.139,.245,d,steel,STEEL)

 }
 const lights=Math.max(1,Math.round(w/r.spacing))
 for(let i=0;i<lights;i++)cage(q,(i-(lights-1)*.5)*r.spacing,h,-Math.min(d*.48,2.16),h<3?.639:.92)
 if(q.fine&&!q.macro)for(let j=0;j<n;j++){
  let x=w*((j+.5)/n-.5)
  for(let i=0;i<h;i+=1.7)q.box(x,i,-d+.106,w/n,.048,.156,iron,STEEL)
  q.box(x,h*.5,-d+.314,.302,h,.04,steel,STEEL)
  q.box(x,h-.266,-d*.5,.286,.045,d,plate,STEEL)
  q.box(x,h-.313,-d+.298,.216,.44,.14,iron,STEEL)
  if(d>1.88){
   q.rod([x,h-1.17,-d+.238],[x,h-.16,-d+1.34],.093,plate,STEEL,4)
   q.box(x,h-.274,-d+1.26,.233,.103,.31,iron,STEEL)
   q.quad([x,h-.264,-d+.336],[x,h-.28,-d+1.16],[x,h-.54,-d+1.017],[x,h-1.05,-d+.336],plate,STEEL)
  }
  for(let y=.417;y<h-.134;y+=.392)q.cyl(x,y,-d+.344,.031,.047,steel,STEEL,6,[R,0,0])
 }
}
function boiler(q,r){
 const {w,h,depth:d}=r
 const n=w>13?3:2,step=(w-.921)/n
 for(let j=0;j<n;j++){
   const x=(j-(n-1)*.5)*step,y=2.918,z=-.798,rad=Math.min(2.365,step*.477)
   if(q.coarse){
    q.cyl(x,y,-3.491,rad,5.196,plate,STEEL,18,[R,0,0])
    q.cyl(x,y,z,rad*.976,.219,iron,STEEL,20,[R,0,0])
    q.cyl(x,y,z+.12,rad*.914,.084,0x594f44,CAST,32,[R,0,0])
    q.box(x,.413,-3.192,rad*1.36,.819,4.85,plate,STEEL)

   }
   uptake(q,r,x,j,n)
   stokehold(q,x,y,z,rad,j+3*r.id)
 }
 for(let j=0;j<=n;j++){
   const x=(j-n*.5)*step
   if(q.coarse){
    q.box(x-(j===n?.422:0),5.192,-.635,.111,.109,1.059,iron,STEEL)
    q.box(x,2.614,-.761,.072,5.227,.064,0x875837,BRASS)
   }
   if(q.detail===1){
    for(let k=0;k<8;k++)q.cyl(x,k*.64+.116,-.762,.093,.079,steel,STEEL,7)
   }
   cage(q,x-(j===n?.422:0),5.19,-.142,.695)
 }
 walk(q,5.296,w,-1.315,.934)
 ladder(q,w*.5-.573,.031,-.47,5.25)
 for(let k=0;k<2;k++)trunkline(q,-w*.5+.12,w*.5-.12,h-.326-k*.27,-.931,k===0?.119:.073,k===0?0x72503c:steel)
 trunkline(q,-w*.5+.12,w*.5-.12,5.682,-1.977,.079,0x614332)
 for(let a of sides){
  const x=a*(w*.5-1.193)
  if(q.coarse)q.cyl(x,4.45,-1.835,.223,8.861,bronze,BRASS,10)
  if(q.detail===1){
   for(let y=0;y<h;y+=.84)q.cyl(x,y,-1.835,.277,.091,steel,STEEL)
   valve(q,x,1.663,-1.541,.353)
  }
 }
}
function engine(q,r){
 const {w,h}=r
 for(let i=0;i<4;i++){
  const x=(i-1.5)*4.73
  const r=i===0?1.29:i===1?1.584:1.95
  if(q.coarse){
   q.cyl(x,8.623,-3.714,r,3.065,marine,ENAMEL,14)
   for(let y of [7.176,9.893])q.cyl(x,y,-3.714,r+.146,.273,iron,STEEL,16)
   q.journal(i,5,()=>{
     for(let d of sides){
       q.cyl(x+d*.673,2.01,-3.714,.594,.257,iron,STEEL,11,[0,0,R])
       q.box(x+d*.673,2.163,-3.714,.267,1.86,.624,marine,ENAMEL)
       q.cyl(x+d*.673,2.85,-3.714,.345,.388,bronze,BRASS,9,[0,0,R])
     }
     q.cyl(x,2.849,-3.714,.186,1.336,silver,STEEL,10,[0,0,R])
   })
   q.journal(i,6,()=>{
      q.cyl(x,4.129,-3.714,.22,2.56,steel,STEEL,11,null,.704)
      q.cyl(x,2.849,-3.714,.373,.886,copper,BRASS,14,[0,0,R])
      q.cyl(x,5.409,-3.714,.255,.869,steel,STEEL,12,[0,0,R])
   })
   q.journal(i,7,()=>{
     q.cyl(x,6.176,-3.714,.169,3.023,silver,STEEL,12)
     q.box(x,4.575,-3.714,1.052,.344,.606,steel,STEEL)
     q.cyl(x,4.822,-3.714,.246,.117,bronze,BRASS,11)
   })
   for(let d of sides){
    q.rod([x+d*1.873,.64,-2.52],[x+d*1.198,7.111,-2.52],.256,marine,ENAMEL,9,.815)
    q.rod([x+d*1.845,.64,-5.03],[x+d*1.198,7.111,-5.03],.245,marine,ENAMEL,9,.815)
   }
   q.box(x,.393,-3.714,4.49,.749,4.74,plate,STEEL)
   q.cyl(x+.96,2.01,-3.714,.471,.537,bronze,BRASS,10,[0,0,R])
  }
  if(q.detail===1){
   for(let s of sides){
    let a=x+s*1.214
    q.cyl(a,5.013,-2,.094,4.79,gold,BRASS,9)
    q.cyl(a,7.427,-2,.239,.155,bronze,BRASS,9)
    q.box(x,6.889,-3,3.45,.451,3.13,marine,ENAMEL)
    q.cyl(x+s*1.111,3.893,-2.15,.092,4.35,silver,STEEL,7)
    dial(q,x+s*.464,8.837,-3.7+r,.355)
    valve(q,x+s*1.184,2.92,-1.711,.38)
   }
   for(let a=0;a<12;a++){
    q.cyl(x+(r+.065)*Math.cos(a*TAU/12),8.573,-3.714+(r+.065)*Math.sin(a*TAU/12),.046,2.666,bronze,BRASS,6)
   }
   for(let y of [7.5,9.61])q.cyl(x,y,-3.714,r+.103,.14,bronze,BRASS,14)
   for(let s of sides){
     q.box(x+s*.673,4.716,-3.714,.175,3.46,.513,marine,ENAMEL)
     q.box(x+s*.537,4.716,-3.714,.073,3.38,.234,bronze,BRASS)
   }
   for(let y of [6.147,6.308])q.cyl(x,y,-3.714,.484,.127,y<6.2?bronze:silver,BRASS,10)
   for(let j=0;j<6;j++){
      q.cyl(x-.493+j*.196,6.174,-3.25,.066,.16,iron,STEEL,6)
   }
   q.rod([x,9.9,-3.71],[x,10.74,-3.71],.38,bronze,BRASS,10)
   q.rod([x,10.74,-3.71],[x,10.74,-6.8],.38,bronze,BRASS,10)
  }
 }
 for(let x of [-7.095,-2.365,2.365,7.095])cage(q,x,6.456,-.64,.932)
 walk(q,6.472,w,-.81,1.221)
 walk(q,2.184,w,-1.27,1.165)
 for(let x of [-9.373,-4.77,4.77,9.373])ladder(q,x,.06,-.488,6.455)
 trunkline(q,-w*.5,w*.5,h-.857,-1.754,.312)
 trunkline(q,-w*.5,w*.5,h-1.4,-1.754,.169,silver)
 if(q.coarse)for(let j=0;j<=4;j++){
  let a=j===0?-w/2:4.73*(j-2.5)+.589,b=j===4?w/2:4.73*(j-1.5)-.589
  q.cyl((a+b)*.5,2.01,-3.714,.281,b-a,silver,STEEL,12,[0,0,R])
  q.box((a+b)*.5,1.303,-3.714,.454,1.386,.52,marine,ENAMEL)
  q.cyl((a+b)*.5,2.01,-3.714,.536,.742,bronze,BRASS,14,[0,0,R])
 }
}
export function machinery(q,r){
 bay(q,r)
 if(r.type==='boiler')return boiler(q,r)
 if(r.type==='engine')return engine(q,r)
 if(r.type==='turbine')return parsons(q,r)
 return generators(q,r)
}
export function cargo(q,r){
 const {w,h,depth:d,type}=r
 if(type==='tunnel')return tunnel(q,r)
 bay(q,r)
 if(type==='mail')return mailHold(q,r)
 stowage(q,r)
 if(h>4){
   trunkline(q,-w*.5,w*.5,h-.261,-Math.min(1.49,d*.918),.108,steel)
   ladder(q,-w*.5+.694,0,-.217,h-.146)
 }
}
