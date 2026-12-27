import {portable} from './room-physics.js'
// Each berth, writing desk, washstand and dressing room is built in metres.
// The section moves private rooms to the viewer's side of the passage.
// These are representative fittings and layouts, not assigned cabin numbers.
import {BRASS,ENAMEL,FABRIC,JACQUARD,LEATHER,MARBLE,MIRROR,OAK,PLANK,WOOL} from './paint.js'
import {R,sides,bronze,walnut,oak,gold,teak,ebony,ivory,linen,leather,plaster,enamel,green,velvet,
        panel,frame,rug,windowPane,port,door,plantPot,canvasArt,sconce} from './carpentry.js'
import {dresser,sideChair,settee,shadeLamp,stand} from './furnish.js'
import {boots,chinaSet,peg} from './quarters.js'
import {drape,bedding,cushion} from './linen.js'
import {decal,SUITCASE,BOOK,LETTER,PAGES} from './engraving.js'
import {vesselCup,flowers} from './table.js'
import {club,writingTable} from './joinery.js'

const fabrics=[
 [0xd8dfc6,0x825634,0x946740,PLANK,0x315957],
 [0x94abaf,0xebe0bf,0x855237,PLANK,0x253d58],
 [0xebd6b2,0xa57143,0xae7c4c,PLANK,0x893239],
 [0xc1a975,0x593321,0x956740,PLANK,0x355635],
 [0xc2c8a0,0x75432a,0x7c472d,PLANK,0x96563c],
 [0xd69c89,0xe6caa5,0xa16e45,PLANK,0x782c45],
 [0x899991,0x533024,0x87583a,PLANK,0xab7937],
 [0xefdcb8,0x754528,0xa67645,PLANK,0x305473],
]
export function personalColours(r){
 return fabrics[(r.d*5+3*r.id+Math.floor(r.cx*.11)+256)%fabrics.length]
}
function readingLamp(q,r,x,y,z,h=.349){
 shadeLamp(q,x,y,z,h)
 r.readingLight=[x,y+h,z,1.73]
 if(q.macro)portable(q,'lamp',x,y,z,{width:.23*h,rest:.39*h,height:1.29*h,mass:1.79,mu:.088,left:.13,right:.14,source:true},()=>{
   // Pleated silk and two thin bindings around the shade.
   for(let u of [-1,1])q.torus(x,y+h*(1+u*.218),z,h*(.346-.075*u),.006,gold,BRASS,[R,0,0],24,5)
   for(let i=0;i<24;i++){
     let a=i*Math.PI/12,X=h*Math.cos(a),Z=h*Math.sin(a)
     q.rod([x+.267*X,y+h*1.22,z+.267*Z],[x+.413*X,y+h*.785,z+.413*Z],.0029,plaster,FABRIC,4)
   }
 })
}
function sash(q,r,x,w=1.27){
 const {depth:d,h,colors:[,trim,,,c]}=r
 const top=Math.min(h-.337,2.29),bottom=top-1.14,z=-d+.133
 const small=r.d<6||r.type==='cabin'&&r.d<7||h<2.24
 const curtain=r.d>4&&h>2.24
 if(small){
   if(q.detail!==2)port(q,x,(bottom+top)*.5-.028,z+.067,.279)
 }else windowPane(q,x,(bottom+top)*.5,z,w,top-bottom,trim)
 if(!curtain)return
 const shade=r.id%4===2?0xd9bf8e:c
 if(q.coarse){
    q.box(x,top+.047,z+.234,w+.49,.15,.13,shade,JACQUARD)
    for(let s of sides)q.box(x+s*(w*.5-.014),top-.655,z+.228,.149,1.336,.087,shade,JACQUARD)
 }
 if(q.detail!==1)return
 const y=top+.038,drop=1.523
 for(let sign of sides){
   const cloth=(u,v,piping=false)=>{
     const t=(v-.639),b=Math.min(1,Math.abs(t)*(v>.639?2.75:1.63))
     const a=u*2-1,fold=Math.cos(27.1*u+.448*v)+.17*Math.sin(7.5*u+.57*v)
     let side=w*.5+.055-.074*b-(.17*b*b*(1-v)) + a*(.119+b*.116)
     const hem=.011*Math.sin(27.1*u+.4)+.029*a*a
     return [x+sign*side,y-v*drop+hem*v*v,z+.346+(.032+.012*b)*fold+.079*b+(piping?.006:0)]
   }
   drape(q,24,12,cloth,shade,JACQUARD)
   drape(q,24,2,(u,v)=>cloth(u,.621+v*.046,true),gold,BRASS)
   drape(q,2,12,(u,v)=>cloth(.041+.025*u,v,true),0xc69745,JACQUARD)
   let a=x+sign*(w*.5-.038)
   q.rod([a,y-.972,z+.385],[a-sign*.035,y-1.064,z+.437],.009,gold,BRASS)
   q.cyl(a-sign*.035,y-1.119,z+.437,.031,.114,gold,BRASS,7,null,.39)
   q.ball(x+sign*(w*.5+.298),y+.072,z+.32,.057,.044,.044,gold,BRASS,9)
 }
 q.rod([x-w*.5-.289,y+.072,z+.32],[x+w*.5+.289,y+.072,z+.32],.024,bronze,BRASS,8)
 for(let j=0;j<2;j++){
   drape(q,35,4,(u,v)=>{
     if(j)v=.921+v*.081
     const sag=(1-Math.cos(4*Math.PI*u))*.037
     return [x+(u-.5)*(w+.46),y+.051-sag*(.18+.82*v)-v*.124-j*.01,
       z+.449+.027*Math.cos(53*u)+v*.017+j*.006]
   },j?0xbb8b42:shade,j?BRASS:JACQUARD)
 }
}
function bedstead(q,x,z,angle,w,c,enamelled){
 q.local(x,0,z,[0,angle,0],()=>{
   const rail=enamelled?enamel:0xc48a45,metal=enamelled?ENAMEL:BRASS
   bedding(q,0,0,0,w,2.07,c)
   if(q.coarse){
     q.box(0,.37,0,w,.151,2.084,walnut,OAK)
     for(let sign of sides){
       const hh=sign<0?1.012:.806
       for(let side of sides)q.box(w*.488*side,hh*.5,sign*1.049,.031,hh,.031,rail,metal)
       q.box(0,hh,sign*1.049,w,.036,.033,rail,metal)
     }
     return
   }
   if(q.detail!==1)return
   for(let sign of sides){
     const hh=sign<0?1.012:.806,dz=1.049*sign
     for(let a of sides){
       const xx=w*.488*a
       q.cyl(xx,hh*.5,dz,.031,hh,rail,metal,8)
       for(let y of [.067,.341,hh-.009,hh+.06])q.cyl(xx,y,dz,.043,.033,gold,BRASS,8,null,.84)
       q.ball(xx,hh+.109,dz,.052,.053,.052,gold,BRASS,8)
       q.cyl(xx,.047,dz,.046,.087,bronze,BRASS,7,null,.73)
     }
     const arch=(xx)=>[xx*w,hh+.106*(1-(xx/.5)**2),dz]
     for(let j=0;j<12;j++)q.rod(arch(j/12-.5),arch((j+1)/12-.5),.023,rail,metal,7)
     for(let k=-3;k<=3;k++){
       const xx=k*.119,[a,b]=arch(xx)
       q.cyl(a,(b+.371)*.5,dz,.012,b-.371,rail,metal,6)
       q.ball(a,hh-.039,dz,.024,.037,.023,gold,BRASS,6)
     }
     q.rod([-.476*w,.388,dz],[.476*w,.388,dz],.033,bronze,BRASS,8)
     q.torus(0,hh-.052,dz+sign*.018,.107,.012,gold,BRASS,null,14,5)
     q.ball(0,hh-.052,dz+sign*.024,.062,.082,.014,bronze,BRASS,10)
   }
 })
}

// The case and contents share a single travel limit. The depth of the open
// lid sets how close it can start to the foot rail. Only the lane between
// the two supplied stops is clear. Loose cases weigh more than the chairs.
function steamer(q,r,x,z,open=false,left=-r.w*.5+.192,right=r.w*.5-.192){
 const c=[0x924934,0x715333,0x372422,0x8a5433][r.id%4]
 const w=.904,d=.476,a=w*.5,b=d*.5,h=.304
 q.loose(x-left-a-.021,right-x-a-.021,3,()=>{
   if(q.coarse){
     q.box(x,h*.5,z,w,h,d,c,LEATHER)
     if(!open)q.box(x,h+.053,z,w,.103,d,c,LEATHER)
     else q.box(x,h+.22,z-b-.053,w,.462,.048,c,LEATHER,[-.214,0,0])
   }
   if(q.detail===1){
     for(let s of sides){
       q.box(x+s*a,.166,z,.024,.328,d+.023,walnut,LEATHER)
       q.box(x,.166,z+s*b,w,.328,.022,c,LEATHER)
       q.box(x+s*.319,.164,z,.049,.31,d+.035,0x42221a,LEATHER)
       q.box(x+s*.319,.253,z+b+.026,.058,.082,.024,bronze,BRASS)
       for(let y of [.028,.283]){
         q.box(x+s*a,y,z+b,.037,.049,.043,bronze,BRASS)
         q.box(x,y,z+b+.014,w,.014,.013,oak,LEATHER)
       }
     }
     q.box(x,.251,z+b+.028,.068,.079,.018,gold,BRASS)
     q.chain([[-.109,.168,b],[-.103,.145,b+.067],[.103,.145,b+.067],[.109,.168,b]].map(([u,v,k])=>[x+u,v,z+k]),.018,ebony,LEATHER,6)
     decal(q,SUITCASE,x-.213,.171,z+b+.016,.121,.131,[0,0,.178])
     if(open){
       q.local(x,h+.22,z-b-.053,[-.214,0,0],()=>{
         panel(q,0,0,.029,w-.024,.456,0xbd946f,c,.029,.017)
         for(let s of sides)q.box(.239*s,0,.05,.027,.425,.01,leather,LEATHER,[0,0,.139*s])
         decal(q,LETTER,.161,.032,.061,.238,.167,[0,0,.138])
       })
       for(let s of sides)q.rod([x+s*.427,h,z+.036],[x+s*.427,.558,z-b-.017],.008,bronze,BRASS,6)
       cushion(q,x-.188,h+.021,z,.425,.077,.391,linen)
       cushion(q,x-.173,h+.067,z,.389,.077,.343,0xd8d2bd,FABRIC,[0,.09,.03])
       cushion(q,x+.225,h+.019,z,.387,.087,.357,0x445462,WOOL)
       q.box(x+.24,h+.089,z,.218,.055,.261,green,LEATHER,[0,.17,0])
       decal(q,BOOK,x+.24,h+.118,z,.21,.252,[-R,0,.17])
     }else for(let s of sides){
       q.box(x+s*.319,h+.055,z,.051,.12,d+.033,0x42221a,LEATHER)
       q.box(x,h+.004,z+s*b,w,.025,.028,ebony,LEATHER)
     }
   }
   if(q.macro){
     for(let s of sides)for(let u of [-1,1])for(let y of [.043,.266])
       q.ball(x+.411*s,y,z+(b+.023)*u,.009,.009,.006,gold,BRASS,7)
     q.cyl(x,.258,z+b+.042,.009,.012,ebony,ENAMEL,8,[R,0,0])
   }
 },[x,z,.472,open?.758:.42])
}
function coatRack(q,side,hw,z,h,c){
 q.local(side*(hw-.131),0,z,[0,-side*R,0],()=>{
   const top=Math.min(h-.449,1.872),felt=0x533420
   if(q.coarse){
     q.box(0,top,0,1.04,.132,.062,oak,OAK)
     q.box(-.204,top-.47,.088,.197,.88,.031,c,WOOL)
   }
   if(q.detail===1){
     peg(q,-.208,top,.024,c)
     q.rod([.189,top,.016],[.189,top+.063,.166],.016,bronze,BRASS,8)
     q.local(.199,top-.08,.138,[1.28,0,.113],()=>{
       q.cyl(0,.002,0,.177,.017,felt,WOOL,19,null,1,1.084)
       q.cyl(0,.057,0,.104,.114,felt,WOOL,19,null,.918,1.201)
       q.cyl(0,.032,0,.105,.034,ebony,FABRIC,19,null,.974,1.195)
       q.ball(0,.119,0,.095,.027,.111,felt,WOOL,16)
     })
   }
   if(q.macro)boots(q,-.111,.254)
 })
}
function armoire(q,x,z,h,trim){
 const v=Math.min(h-.283,2.147),w=.998
 if(q.coarse){
   q.box(x,v*.5,z,w,v,.607,trim,OAK)
   q.box(x,v,z,w+.119,.099,.692,oak,OAK)
   q.box(x,v*.56,z+.315,w*.611,v*.688,.032,0x857b68,MIRROR)
 }
 if(q.detail!==1)return
 for(let s of sides){
   q.box(x+s*.47,v*.5,z+.329,.068,v,.072,walnut,OAK)
   q.cyl(x+s*.47,v*.51,z+.379,.029,v*.867,oak,OAK,8)
   q.box(x,.117,z+.346,w+.064,.145,.107,oak,OAK)
   q.box(x+s*.346,v*.552,z+.356,.069,.149,.026,bronze,BRASS)
   q.ball(x+s*.346,v*.552,z+.389,.034,.031,.026,gold,BRASS,8)
 }
 for(let j of [0,1])frame(q,x,v*.56,z+.344,w*(.622+.131*j),v*(.691+.088*j),j?walnut:gold,.023)
 q.box(x,v-.095,z+.336,w+.051,.068,.073,walnut,OAK)
}
function basin(q,x,z,triple=false){
 dresser(q,x,z,1.083,.779,true)
 chinaSet(q,x,.819,z+.021)
 if(q.detail===1){
   q.box(x,.821,z,1.181,.028,.68,ivory,MARBLE)
   if(triple){
     for(const s of sides)q.local(x+.469*s,1.351,z-.16,[0,-.64*s,0],()=>{
       q.box(.126*s,0,0,.258,.774,.043,0x839496,MIRROR)
       frame(q,.126*s,0,.027,.258,.79,bronze,.033)
     })
     q.box(x,1.866,z-.195,.975,.064,.118,oak,OAK)
     q.ball(x,1.902,z-.193,.257,.112,.054,walnut,OAK,10)
     q.torus(x,1.937,z-.132,.06,.016,gold,BRASS,null,12,6)
   }
 }
}
function onSide(q,side,hw,z,draw){
 q.local(side*(hw-.131),0,z,[0,-side*R,0],draw)
}
function entry(q,r,side,z){
 onSide(q,side,r.w*.5,z,()=>door(q,0,.009,.911,Math.min(2.098,r.h-.269),walnut,oak))
}
function trimRoom(q,r){
 if(q.detail!==1)return
 let {depth:d,h,w,colors:[paint,trim]}=r
 for(let s of sides)onSide(q,s,w*.5,-d*.5,()=>{
   q.box(0,.442,0,d,.761,.035,trim,OAK)
   q.box(0,.867,.03,d,.07,.079,teak,OAK)
   q.box(0,h-.221,.015,d,.035,.04,trim,OAK)
   const upper=h-1.31
   for(let i=0;i<5;i++){
     const x=(i-2)*d/5
     panel(q,x,.475,.022,d/5-.109,.531,trim,oak,.017,.012)
     if(r.d>=6&&upper>.823)frame(q,x,.946+upper*.5,.006,d/5-.087,upper,trim,.018)
   }
 })
}

function parlour(q,r,s){
 const {h,w,id,depth:d,colors:[,trim,,,c]}=r,b=-d,hw=w*.5
 const long=d>=5
 const setX=s*(hw-1.814),setZ=b+1.116
 sash(q,r,setX,1.67)
 settee(q,setX,setZ,2.285,c)
 const desk=-s*(hw-1.198)
 writingTable(q,desk,b+.783,0,1.445,.782)
 const ay=Math.min(h-.766,1.632)
 canvasArt(q,desk,ay,b+.163,1.033,.608,id)
 sideChair(q,desk+s*.162,b+1.49,0x835736,Math.PI+.371*s)
 sconce(q,desk+.79*s,ay+.019,b+.126)
 const lx=setX-s*1.556
 stand(q,lx,setZ,.313,.71)
 readingLamp(q,r,lx,.71,setZ,.386)
 const tx=setX-s*.195,tz=setZ+1.142
 rug(q,setX*.596,tz,3.225,2.457,id%3?c:0x763329)
 stand(q,tx,tz,.526,.608)
 flowers(q,tx+s*.17,.607,tz-.124,.948,id%2?0xa33b41:0xe5c995)
 vesselCup(q,tx-s*.325,.608,tz+.084)
 if(q.detail===1){
   q.box(tx,.624,tz+.226,.325,.029,.201,ivory,FABRIC,[0,-.179,0])
   decal(q,PAGES,tx,.641,tz+.226,.317,.195,[-R,0,-.179])
   for(let a of sides)cushion(q,setX+a*.786,.669,setZ-.003,.36,.357,.156,a<0?0xd5b672:0x92583a,JACQUARD,[-.232,.234*a,-a*.18])
 }
 club(q,setX-1.077*s,tz+.428,s*1.957,id%3===2?leather:c,id%3,.915)
 onSide(q,s,hw,tz,()=>canvasArt(q,0,1.573,.041,.843,.556,id+1))
 plantPot(q,s*(hw-.609),0,-.865,1.159)
 entry(q,r,-s,-1.76)
 if(long){
   coatRack(q,-s,hw,-3.11,h,0x3b4755)
   steamer(q,r,-s*(hw-.952),-.566,false,s===1?-hw+.192:-hw+1.253,s===1?hw-1.253:hw-.192)
 }else{
   coatRack(q,-s,hw,-.745,h,0x57412d)
   steamer(q,r,-s*(hw-1.233),-.537,false,-hw+(s>0?.642:1.092),hw-(s<0?.642:1.092))
 }
}
function twin(q,r,s){
 const {h,w,depth:d,colors:[,,,,c],id}=r,hw=w*.5,z=-d+1.726
 const fine=r.type==='stateroom'||r.d===7
 const spread=hw*.44,bw=fine?1.126:.939
 for(let a of sides){
   const x=spread*a
   if(a===s||r.d>=6)sash(q,r,x,1.141)
   else canvasArt(q,x,Math.min(1.66,h-.6),-d+.176,.784,.487,id)
   bedstead(q,x,z,0,bw,c,!fine)
 }
 dresser(q,0,-d+1.134,.598,.729)
 readingLamp(q,r,0,.77,-d+1.138)
 onSide(q,-s,hw,z+.109,()=>basin(q,0,.367,fine&&h>2.37))
 entry(q,r,s,-1.388)
 coatRack(q,s,hw,z,h,0x303c45)
 rug(q,0,-1.608,1.63,2.453,id%2?0x78372f:c)
 const chair=-s*spread
 const chairZ=-1.123
 sideChair(q,chair,chairZ,c,s*.566)
 const stop=chair+.471*s
 steamer(q,r,s*spread,-1.217,r.d>5&&id%3!==2,s>0?stop:-hw+.328,s>0?hw-.328:stop)
 if(fine&&h>2.27){
   onSide(q,-s,hw,-1.214,()=>canvasArt(q,0,1.54,.026,.781,.539,id+1))
   for(let a of sides)sconce(q,spread*a+a*.929,1.661,-d+.128)
 }
}
function bedroom(q,r,s){
 const {w,depth:d,h,colors:[,trim,,,c],id}=r,hw=w*.5,b=-d
 const first=r.d>=6,rich=r.type==='stateroom'
 const bx=s*(hw-1.381),bz=b+1.795
 const width=rich?1.523:first?1.269:1.093
 sash(q,r,bx,rich?1.492:1.182)
 bedstead(q,bx,bz,0,width,c,!rich)
 const tx=bx-s*(width*.5+.443)
 dresser(q,tx,bz-.373,.581,.695)
 readingLamp(q,r,tx,.734,bz-.373)
 const dx=-s*(hw-1.085)
 if(first){
   armoire(q,dx,b+.529,h,trim)
   onSide(q,-s,hw,b+1.963,()=>basin(q,0,.411,rich&&h>2.244))
   canvasArt(q,tx-.484*s,Math.min(1.677,h-.618),b+.126,.793,.577,id)
 }else{
   basin(q,dx,b+.59)
   onSide(q,-s,hw,b+1.851,()=>canvasArt(q,0,1.556,.031,.86,.568,id))
   sconce(q,dx+.752*s,1.518,b+.098)
 }
 onSide(q,s,hw,b+1.727,()=>canvasArt(q,0,Math.min(h-.58,1.681),.032,.756,.541,id+1))
 entry(q,r,-s,-1.272)
 coatRack(q,s,hw,-1.523,h,0x403d35)
 const cx=-s*(first?.98:.817)
 rug(q,cx*.397,-1.301,2.328,1.754,id%3===1?0x733939:c)
 const cz=-1.238
 if(rich)club(q,cx,cz,.632*s,c,1,.996)
 else sideChair(q,cx,cz,c,.591*s)
 const stop=cx+s*(rich?.593:.47)
 steamer(q,r,bx,-1.151,first&&id%4!==2,s>0?stop:-hw+.619,s>0?hw-.619:stop)
 if(d>5.48){
   const x=-s*(hw-.664)
   plantPot(q,x,0,-2.508,1.074)
 }
}
function transverse(q,r,s){
 const {w,h,id,depth:d,colors:[,,,,c]}=r,hw=w*.5,b=-d
 const bx=s*(hw-1.497),bz=b+1.319,rich=r.type==='stateroom'
 bedstead(q,bx,bz,-s*R,rich?1.336:1.077,c,r.d<7)
 sash(q,r,bx,1.37)
 const dx=-s*(hw-.996)
 basin(q,dx,b+.586,rich&&h>2.36)
 const tx=bx-s*1.466
 stand(q,tx,bz+.018,.292,.647)
 readingLamp(q,r,tx,.647,bz+.018,.364)
 bookShelf(q,bz,h,s,hw,id)
 const sz=-1.746,sx=-s*(hw-.713)
 if(r.d>=6){
   settee(q,sx,sz,1.856,c,s*R)
   rug(q,-s*.452,sz,2.449,1.929,id%2?c:0x744136)
   const ax=sx+s*.984
   stand(q,ax,sz,.417,.603)
   vesselCup(q,ax+.176,.603,sz+.078)
   flowers(q,ax-.125,.603,sz-.102,.943)
 }else{
   writingTable(q,sx,sz,s*R,1.306,.743)
   sideChair(q,sx+.717*s,sz,c,-s*1.439)
 }
 onSide(q,-s,hw,sz,()=>canvasArt(q,0,Math.min(1.58,h-.579),.05,.885,.481,id))
 entry(q,r,s,-1.863)
 coatRack(q,s,hw,-.712,h,0x343943)
 const stop=hw-2.345
 steamer(q,r,s*(hw-1.116),-.838,rich||id%2===0,s>0?-stop:-hw+.619,s>0?hw-.619:stop)
}
function bookShelf(q,z,h,s,hw,id){
 if(h<2.204)return
 onSide(q,s,hw,z,()=>{
   if(q.coarse)q.box(0,1.397,.101,.801,.047,.194,ivory,OAK)
   if(q.detail===1){
     for(let j of sides)q.rod([.293*j,1.236,.006],[.293*j,1.376,.175],.019,bronze,BRASS)
     for(let j=0;j<3;j++){
       const y=1.441+j*.039
       q.box(.091+j*.013,y,.091,.202,.039,.134,[velvet,green,oak][j],LEATHER,[0,.059*j,0])
       if(j===2)decal(q,BOOK,.117,y+.02,.091,.199,.13,[-R,0,.118])
     }
   }
   flowers(q,-.168,1.421,.097,.668,id%2?velvet:ivory)
 })
}
export function personalRoom(q,r){
 const s=(r.id+r.d*3+Math.round(r.cx*.09))%4<2?-1:1
 trimRoom(q,r)
 if(r.type==='parlour')return parlour(q,r,s)
 const plan=(r.id+r.d)%3
 if(plan===0)return twin(q,r,s)
 if(plan===1)return bedroom(q,r,s)
 transverse(q,r,s)
}
