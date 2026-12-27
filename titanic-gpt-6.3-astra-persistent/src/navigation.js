import {portable} from './room-physics.js'
import {LatheGeometry,Vector2} from 'three'
import {TAU} from './kit.js'
import {bedding} from './linen.js'
import {boots,peg} from './quarters.js'
import {R,sides,bronze,ebony,ivory,oak,plaster,steel,teak,walnut,door,panel,frame,port} from './carpentry.js'
import {OAK,CHINA,LAMP,STEEL,MATTE,ENAMEL,FABRIC,LEATHER} from './paint.js'
import {GUNMETAL,ALLOY,LACQUER,NIGHT} from './gloss.js'
import {decal,ORDER,CHART,CLOCK,BOOK,LETTER,PAGES} from './engraving.js'

const dark=0x271914,black=0x182229,brass=0xc88a39,silver=0xa89e90,chestnut=0xa3441d,oxblood=0x712516
const rich=0x71351f,cream=0xf4debe,mahogany=0x65311c
const turnings=new Map()
function turned(q,x,y,z,points,colour,finish=GUNMETAL,segments=24,rot){
 const k=segments+':'+points.join()
 if(!turnings.has(k))turnings.set(k,new LatheGeometry(points.map(([y,r])=>new Vector2(r,y)),segments))
 q.put(turnings.get(k),x,y,z,1,1,1,colour,finish,rot)
}
function circle(q,x,y,z,r,width,c,k=GUNMETAL,n=40){
 q.torus(x,y,z,r,width,c,k,null,n,7)
}
function fasten(q,x,y,z,r,colour=brass){
 q.cyl(x,y,z,r,.013,colour,GUNMETAL,8,[R,0,0])
 q.box(x,y,z+.006,r*1.42,.002,.003,black,STEEL,[0,0,x*3.9])
}
function flange(q,r,height=.086){
 q.cyl(0,height*.45,0,r,height*.881,brass,GUNMETAL,24,null,.938)
 q.torus(0,height*.93,0,r*.875,.015,brass,GUNMETAL,[R,0,0],24,6)
 for(let k=0;k<8;k++){
   const a=k*TAU/8
   q.cyl(r*.792*Math.cos(a),height+.008,r*.792*Math.sin(a),.016,.034,silver,ALLOY,6)
 }
}
function spindle(q,angle,n){
 q.local(0,0,0,[0,0,angle],()=>{
   if(q.coarse){
     q.cyl(0,.45,0,.023,.659,chestnut,OAK,8)
     return
   }
   if(q.detail!==1)return
   turned(q,0,0,0,[[.092,.045],[.126,.045],[.132,.053],[.164,.047],[.176,.031],[.19,.044],[.202,.044],[.221,.029],[.231,.028],[.239,.036],[.247,.037],[.253,.033],[.274,.035],[.344,.045],[.401,.048],[.437,.041],[.473,.031],[.491,.031],[.498,.041],[.508,.042],[.517,.034],[.525,.048],[.542,.049],[.559,.041],[.58,.047]],n%3===1?0x954627:chestnut,LACQUER,15)
   q.box(0,.592,0,.091,.089,.092,oxblood,LACQUER)
   turned(q,0,0,0,[[.612,.035],[.642,.046],[.654,.043],[.667,.044],[.672,.035],[.681,.028],[.719,.034],[.769,.042],[.793,.042],[.807,.036],[.818,.027],[.823,.014],[.825,0]],n===0?0xc39054:chestnut,LACQUER,18)
   q.cyl(0,.224,0,.035,.01,brass,GUNMETAL)
   q.cyl(0,.664,0,.046,.011,brass,GUNMETAL)
   fasten(q,0,.588,.047,.0086)
 })
}
function wheel(q){
 const y=1.124,z=-1.172
 if(q.coarse){
   q.box(0,.527,-1.688,.346,1.056,.319,mahogany,LACQUER)
   q.cyl(0,y,-1.517,.182,.635,brass,GUNMETAL,26,[R,0,0])
   circle(q,0,y,z,.595,.035,chestnut,LACQUER,56)
 }else if(q.detail===1){
   q.box(0,.044,-1.692,.52,.088,.552,dark,LACQUER)
   for(const s of sides){
     q.box(0,.139,-1.706,.467,.091,.448,mahogany,LACQUER)
     q.cyl(.186*s,.112,-1.447,.026,.049,brass,GUNMETAL,6)
     q.box(.145*s,.531,-1.522,.026,.712,.026,brass,GUNMETAL)
   }
   q.cyl(0,y,-1.237,.169,.091,black,STEEL,28,[R,0,0])
   circle(q,0,y,-1.285,.187,.016,brass)
   turned(q,0,y,z,[[.039,.634],[-.012,.645],[-.039,.636],[-.044,.567],[-.034,.554],[.021,.551],[.038,.569],[.039,.634]],oxblood,LACQUER,80,[-R,0,0])
   for(let r of [.554,.568,.615,.636])circle(q,0,y,z+.045,r,r===.615?.006:.0029,r===.568?0xd8a263:brass,GUNMETAL,80)
   q.cyl(0,y,z,.143,.126,silver,ALLOY,36,[R,0,0])
   circle(q,0,y,z+.055,.143,.009,brass)
   q.cyl(0,y,z+.062,.087,.031,brass,GUNMETAL,32,[R,0,0])
   q.ball(0,y,z+.078,.078,.078,.042,silver,ALLOY,32)
   circle(q,0,y,z+.076,.08,.004,black)
   for(let n=0;n<8;n++){
     let a=n*TAU/8
     fasten(q,.116*Math.cos(a),y+.116*Math.sin(a),z+.065,.013,silver)
     const u=a+TAU/16
     fasten(q,.591*Math.cos(u),y+.591*Math.sin(u),z+.045,.006,brass)
   }
 }
 q.local(0,y,z,[0,0,0],()=>{
   for(let i=0;i<8;i++)spindle(q,i*TAU/8,i)
 })
}
function telegraph(q,side){
 const x=side*1.272
 q.local(x,0,-1.598,[0,0,0],()=>{
   if(q.coarse){
     q.box(0,.043,0,.453,.086,.408,bronze,GUNMETAL)
     q.cyl(0,.515,0,.114,.889,brass,GUNMETAL,36,null,.887)
     q.cyl(0,1.201,0,.316,.225,brass,GUNMETAL,40,[R,0,0])
     q.cyl(0,1.201,.112,.284,.033,0xffedc4,CHINA,40,[R,0,0])
   }else if(q.detail===1){
     q.box(0,.026,0,.471,.045,.417,dark,STEEL)
     for(const a of sides)for(const b of sides)q.cyl(a*.183,.099,b*.154,.027,.042,silver,ALLOY,6)
     q.local(0,.083,0,[0,0,0],()=>flange(q,.183,.043))
     turned(q,0,0,0,[[.13,.154],[.157,.143],[.193,.123],[.234,.116],[.32,.11]],brass)
     for(const [y,r] of [[.145,.154],[.243,.121],[.803,.112],[.877,.126],[.91,.124]])q.cyl(0,y,0,r,.025,brass,GUNMETAL,24)
     for(let v of [-.104,-.074,.064,.098,.121])circle(q,0,1.201,v,.314,.009,brass)
     circle(q,0,1.201,.124,.294,.018,brass)
     circle(q,0,1.201,.126,.282,.007,0x492e15)
     decal(q,ORDER,0,1.201,.132,.569,.569)
     for(let i=0;i<12;i++){
       let a=i*TAU/12
       fasten(q,.294*Math.cos(a),1.201+.294*Math.sin(a),.141,.0058)
     }
     q.cyl(0,1.201,.167,.043,.066,brass,GUNMETAL,18,[R,0,0])
     q.ball(0,1.201,.204,.033,.033,.022,silver,ALLOY)
     q.journal(side>0?1:0,10,()=>{
       q.rod([0,1.175,.161],[0,1.518,.161],.01,dark,STEEL,9,1.221)
       q.box(0,1.504,.102,.033,.038,.147,brass,GUNMETAL)
       q.cyl(0,1.543,.127,.014,.066,brass,GUNMETAL,10)
       turned(q,0,1.575,.127,[[-.017,.014],[0,.021],[.017,.022],[.057,.018],[.105,.024],[.119,.022],[.13,.014],[.134,0]],dark,LACQUER,14)
     })
   }
 })
}

function binnacle(q){
 q.local(0,0,-2.265,[0,0,0],()=>{
   if(q.coarse){
     q.cyl(0,.592,0,.192,1.173,chestnut,LACQUER,14)
     q.cyl(0,1.252,0,.274,.25,brass,GUNMETAL,26)
     q.ball(0,1.375,0,.279,.246,.279,brass,GUNMETAL,26)
     for(let s of sides){
       q.rod([s*.146,1.154,0],[s*.482,1.154,0],.03,brass,GUNMETAL,10)
       q.cyl(s*.46,1.203,0,.03,.115,brass,GUNMETAL)
       q.ball(s*.46,1.332,0,.104,.104,.104,s<0?0x982e24:0x324d32,ALLOY,14)
     }
   }
   if(q.detail!==1)return
   flange(q,.273)
   for(let [h,r] of [[.127,.218],[.165,.21],[.75,.207],[1.06,.221],[1.147,.297],[1.306,.287],[1.349,.295]]){
     q.cyl(0,h,0,r,.038,brass,GUNMETAL,30)
   }
   q.local(0,1.422,.236,[-.43,0,0],()=>{
     q.cyl(0,0,0,.16,.096,brass,GUNMETAL,26,[R,0,0])
     q.cyl(0,0,.049,.133,.01,ivory,ENAMEL,23,[R,0,0])
     for(let j=0;j<32;j++)q.local(0,0,.058,[0,0,TAU*j/32],()=>{
       q.box(0,.114,0,.004,j%4?.016:.032,.004,dark,MATTE)
     })
     q.rod([.042,-.107,.058],[-.044,.109,.058],.008,0xb03218,ENAMEL,6,.1)
     circle(q,0,0,.051,.143,.012,brass)
   })
 })
}
function shade(q,x,y,z){
 q.local(x,y,z,[0,0,0],()=>{
   if(q.coarse){
     q.cyl(0,.204,0,.031,.339,brass,GUNMETAL)
     q.cyl(0,.076,0,.19,.09,bronze,GUNMETAL,20,null,.417)
     q.ball(0,.003,0,.059,.066,.059,0xffcf8d,LAMP,14)
   }
   if(q.detail!==1)return
   q.cyl(0,.337,0,.124,.039,brass,GUNMETAL,16)
   q.cyl(0,.144,0,.071,.068,brass,GUNMETAL,16)
   q.cyl(0,.025,0,.177,.018,0xd58f49,CHINA,26)
   q.torus(0,.026,0,.188,.009,brass,GUNMETAL,[R,0,0],25,6)
   for(let h of [.224,.241,.256])q.cyl(0,h,0,.044,.008,brass,GUNMETAL,15)
 })
}
function panelling(q,r){
 const {depth:d,h,w}=r
 if(q.coarse){
   q.box(0,.535,-d+.141,w-.16,1.07,.113,rich,LACQUER)
   q.box(0,1.101,-d+.184,w-.147,.093,.273,mahogany,LACQUER)
   q.box(0,1.797,-d+.116,w-.188,1.39,.044,0x131e2d,NIGHT)
   for(const s of sides){
     q.box(s*(w*.5-.172),.493,-d/2,.094,.985,d-.079,rich,LACQUER)
     q.box(s*(w*.5-.181),1.071,-d/2,.198,.137,d-.044,mahogany,LACQUER)
   }
 }
 if(q.detail!==1)return
 const span=(w-.26)/7.
 for(let j=-3;j<=3;j++){
   let x=j*span,z=-d+.193
   panel(q,x,.559,z,span-.054,.792,mahogany,walnut,.034,.025)
   q.box(x,1.193,z+.015,span+.002,.126,.111,rich,LACQUER)
   q.box(x,2.323,z+.015,span+.002,.174,.131,rich,LACQUER)
   for(const s of sides){
     q.box(x+s*(span*.5-.031),1.758,z+.011,.062,1.129,.129,mahogany,LACQUER)
     q.box(x+s*(span*.5-.066),1.758,z+.017,.012,1.064,.072,brass,GUNMETAL)
     q.box(x,1.733+s*.44,z+.028,span-.106,.028,.051,oak,LACQUER)
     fasten(q,x+s*.307,1.21,z+.082,.01)
   }
   q.box(x,1.234,z+.04,.187,.064,.071,bronze,GUNMETAL)
   q.rod([x-.064,1.227,z+.059],[x+.064,1.227,z+.059],.013,brass,GUNMETAL)
   q.box(x,1.37,-d+.152,span+.001,.032,.023,steel,STEEL)
   q.box(x,1.463,-d+.152,span+.001,.023,.023,steel,STEEL)
   q.box(x+.232,1.349,-d+.155,.019,.237,.018,steel,STEEL)
 }
 q.box(0,1.126,-d+.318,w-.315,.023,.016,brass,GUNMETAL)
 q.box(0,2.346,-d+.282,w-.336,.038,.049,teak,LACQUER)
 for(const s of sides){
   q.local(s*(w*.5-.224),0,-d*.5,[0,-s*R,0],()=>{
     for(let k=-1;k<=1;k++){
       panel(q,k*1.083,.533,.0,1.006,.776,mahogany,walnut)
       q.box(k*1.083,1.702,-.093,1.001,.984,.061,black,NIGHT)
       frame(q,k*1.083,1.712,-.068,1.027,1.054,rich,.063)
     }
   })
 }
 for(let j=-3;j<=3;j++){
   const x=j*.893
   q.box(x,h-.041,-d*.5,.088,.077,d-.09,plaster,MATTE)
   q.box(x,h-.085,-d*.5,.117,.014,d-.13,ivory,MATTE)
   for(let k=0;k<9;k++)q.cyl(x,h-.098,-.27-.4*k,.014,.011,steel,STEEL,6)
 }
}
export function helm(q,r){
 panelling(q,r)
 for(const s of sides){
   shade(q,s*r.spacing*.5,r.h-.36,-r.depth*.48)
   telegraph(q,s)
 }
 binnacle(q)
 wheel(q)
}


// The chart room immediately abaft the wheelhouse. The dials, chronometer
// hands and plotting instruments still have depth when seen nearly edge-on.
const navy=0x192a38,leaves=0xe5ce9f
function dial(q,x,y,clock){
 const r=clock?.194:.274
 q.local(x,y,-3.715,[0,0,0],()=>{
   if(q.coarse){
     q.cyl(0,0,0,r+.032,.14,walnut,LACQUER,28,[R,0,0])
     q.cyl(0,0,.092,r,.093,brass,GUNMETAL,32,[R,0,0])
     q.cyl(0,0,.141,r-.022,.013,ivory,CHINA,32,[R,0,0])
     return
   }
   if(q.detail!==1)return
   for(let [rad,z,d,c] of [[r+.039,.047,.012,rich],[r+.017,.076,.011,bronze],[r,.112,.007,brass],[r-.012,.142,.016,brass],[r-.031,.148,.003,0x372919]])circle(q,0,0,z,rad,d,c)
   for(let j=0;j<6;j++){
     let a=TAU*j/6
     fasten(q,(r+.018)*Math.cos(a),(r+.018)*Math.sin(a),.078,.009)
   }
   if(clock){
     decal(q,CLOCK,0,0,.151,.329,.329)
     for(let j=0;j<2;j++)q.journal(j,11,()=>{
       q.rod([0,-.029,.159+j*.008],[0,j?.131:.084,.159+j*.008],.0051,ebony,STEEL,6,.62)
       q.ball(0,j?.084:.061,.159+j*.008,.007,.016,.0045,black,ENAMEL)
     })
   }else{
     circle(q,0,0,.15,.183,.0022,bronze)
     circle(q,0,0,.15,.128,.002,steel)
     for(let j=-42;j<=42;j++)q.local(0,0,.152,[0,0,j*TAU/115],()=>{
       const major=j%6===0
       q.box(0,.216,0,major?.0048:.0027,major?.042:.025,.004,navy,ENAMEL)
       if(major)q.ball(0,.164,0,.0048,.0048,.0024,bronze,GUNMETAL,6)
     })
     q.rod([-.034,-.058,.159],[.124,.176,.159],.008,ebony,ENAMEL,8,.33)
     q.ball(-.024,-.041,.16,.014,.021,.006,ebony,ENAMEL,14,[0,0,-.54])
     q.rod([-.036,-.014,.169],[.202,.063,.169],.0045,brass,GUNMETAL)
     for(let s of sides)fasten(q,.094*s,-.143,.152,.008,silver)
   }
   q.cyl(0,0,.171,.016,.035,brass,GUNMETAL,12,[R,0,0])
   q.cyl(0,0,.191,.01,.011,silver,ALLOY,7,[R,0,0])
 })
}

function swingLamp(q,r){
 const x=-.18,y=1.779,z=-2.291
 r.readingLight=[x,y,z,.775]
 q.local(x,y,z,[0,0,0],()=>{
   if(q.coarse){
     q.box(0,.191,-1.442,.131,.384,.067,bronze,GUNMETAL)
     q.rod([0,.268,-1.456],[0,.268,0],.021,brass,GUNMETAL,16)
   }
   portable(q,'pendant',0,.268,0,{length:.274,limit:.45,height:.31,source:true},()=>{
    if(q.coarse){
     q.cyl(0,.211,0,.033,.132,brass,GUNMETAL)
     q.cyl(0,.131,0,.228,.108,0x86602a,GUNMETAL,22,null,.34)
     q.ball(0,0,0,.066,.107,.066,0xffd594,LAMP,16)
   }
    if(q.detail===1)lampRim(q)
   })
   if(q.detail!==1)return
   for(let u of [-1.318,-.732,0]){
     q.cyl(0,.268,u,.04,.082,brass,GUNMETAL)
     q.cyl(0,.312,u,.031,.019,bronze,GUNMETAL)
     q.ball(0,.331,u,.021,.023,.021,brass,GUNMETAL)
   }
   q.rod([0,.079,-1.419],[0,.251,-.768],.013,brass,GUNMETAL,8)
   q.cyl(0,.268,-1.386,.082,.103,brass,GUNMETAL,21,[R,0,0],.691)
 })
}
function lampRim(q){
   q.cyl(0,.068,0,.218,.016,ivory,ENAMEL,26)
   q.torus(0,.077,0,.229,.009,brass,GUNMETAL,[R,0,0],28,7)
   for(let [h,w] of [[-.073,.056],[-.091,.078],[-.112,.081],[-.131,.061]])q.cyl(0,h,0,w,.019,brass,GUNMETAL,20)
   for(let s of sides){
     q.chain([[.124*s,.067,0],[.122*s,-.029,0],[s*.068,-.091,0]],.0055,brass,GUNMETAL,7)
   }
   q.ball(0,-.15,0,.023,.032,.023,brass,GUNMETAL)
}
function flatFile(q,x,z){
 q.local(x,0,z,[0,0,0],()=>{
   if(q.coarse){
     q.box(0,.535,0,1.012,1.07,.715,rich,LACQUER)
     q.box(0,1.083,0,1.058,.079,.761,chestnut,LACQUER)
   }
   if(q.detail!==1)return
   q.box(0,.066,0,1.038,.122,.731,dark,LACQUER)
   for(let j=0;j<6;j++){
     const y=.207+j*.149
     q.box(0,y,.37,.92,.146,.037,dark,OAK)
     q.box(0,y,.39,.907,.132,.034,mahogany,LACQUER)
     q.box(0,y,.412,.129,.066,.014,brass,GUNMETAL)
     q.box(0,y,.42,.1,.039,.011,leaves,MATTE)
     for(let s of sides){
       let x=s*.314
       q.ball(x,y,.411,.061,.031,.031,brass,GUNMETAL,13)
       q.box(x,y-.018,.421,.088,.012,.046,dark,STEEL)
       for(let v of sides)fasten(q,x+v*.054,y,.421,.007)
     }
   }
 })
}
function chartStores(q){
 flatFile(q,-1.859,-3.319)
 if(q.coarse){
   q.box(-.887,1.218,-3.451,.869,2.437,.446,rich,LACQUER)
   q.box(-1.858,1.781,-3.468,1.012,1.311,.403,walnut,LACQUER)
   q.box(-1.393,2.442,-3.448,1.984,.091,.524,mahogany,LACQUER)
 }
 if(q.detail!==1)return
 for(let i=0;i<2;i++){
   let x=i?-.887:-1.86,w=i?.807:.946,z=-3.185
   q.box(x,1.742,z-.055,w,1.272,.07,0x170f0d,LACQUER)
   for(let h of [1.132,1.442,1.901,2.342])q.box(x,h,z+.039,w,.034,.192,mahogany,LACQUER)
   for(let j=0;j<2;j++){
     let h=1.463+j*.46
     q.rod([x-w/2,h+.113,z+.141],[x+w/2,h+.113,z+.141],.011,brass,GUNMETAL,10)
     for(let s of sides)q.cyl(x+s*w*.496,h+.113,z+.141,.021,.076,bronze,GUNMETAL,12,[R,0,0])
     const n=i?11:13
     for(let k=0;k<n;k++){
       let u=x+((k+.5)/n-.5)*(w-.026)
       let size=.281+.098*(.5+.5*Math.sin(x+k*4.76+j*5.7))
       const colour=[navy,0x4d2117,0x294842,0x2e2e31,0x352b24][(k*7+j+i*3)%5]
       q.box(u,h+size/2,z+.044,.068,size,.15,colour,LEATHER)
       q.cyl(u,h+size/2,z+.116,.034,size,colour,LEATHER,9,null,1,.44)
       for(const v of [.026,size-.057,size-.04])q.box(u,h+v,z+.131,.057,.006,.009,brass,GUNMETAL)
       q.box(u,h+size*.673,z+.129,.043,.031,.005,mahogany,LACQUER)
       q.box(u,h+size*.671,z+.132,.032,.007,.003,leaves,MATTE)
     }
   }
   for(let j=-2;j<=2;j++){
     for(let b of [0,1]){
       const u=x+j*(w-.03)/5,h=1.211+b*.113
       q.cyl(u,h,z+.024,.056,.224,leaves,MATTE,16,[R,0,0])
       q.cyl(u,h,z+.137,.044,.004,dark,MATTE,16,[R,0,0])
       circle(q,u,h,z+.139,.05,.0035,ivory,MATTE,16)
     }
   }
 }
 for(const x of [-2.336,-1.375,-1.305,-.484])q.box(x,1.742,-3.119,.039,1.31,.218,rich,LACQUER)
 for(let s of sides)panel(q,-.887+s*.198,.601,-3.19,.344,.903,rich,walnut)
}

function draftingTools(q){
 // Brass dividers on the paper, steel points and a knurled hinge.
 portable(q,'dividers',.346,1.018,-1.646,{left:.987,right:1.273,mu:.131,width:.146,height:.037,mass:.114},()=>q.local(.346,1.018,-1.646,[0,-.53,0],()=>{
   for(let s of sides){
     q.rod([0,0,0],[s*.049,0,.224],.009,brass,GUNMETAL,7,.682)
     q.rod([s*.049,0,.224],[s*.061,0,.279],.0053,silver,ALLOY,8,.026)
     q.box(s*.022,.002,.102,.012,.011,.174,brass,GUNMETAL,[0,s*.22,0])
   }
   q.cyl(0,0,0,.022,.023,brass,GUNMETAL,18)
   q.cyl(0,.016,0,.011,.012,silver,ALLOY,8)
 }))
 // Ebony and brass parallel rule with its two swing links.
 portable(q,'rule',.858,1.014,-1.624,{left:1.398,right:.535,mu:.127,width:.296,height:.035,mass:.234},()=>q.local(.858,1.014,-1.624,[0,-.534,0],()=>{
   for(let j=0;j<2;j++){
     const z=j*.093,x=j*.061
     q.box(x,0,z,.551,.012,.061,0x6d411f,LACQUER)
     for(let s of sides)q.box(x,.002,z+s*.027,.55,.013,.009,brass,GUNMETAL)
     q.cyl(x,.013,z,.018,.017,brass,GUNMETAL)
     q.ball(x,.024,z,.018,.012,.018,brass,GUNMETAL,9)
     for(let s of sides){
       q.cyl(x+s*.151,.009,z,.011,.015,silver,ALLOY,9)
       if(j===0)q.box(x+s*.151+.03,.01,.047,.021,.006,.113,brass,GUNMETAL,[0,.58,0])
     }
     for(let i=1;i<55;i++){
       q.box(x-.275+i*.01,.009,z+.019,.001,.003,i%5?.005:.012,0x241810,MATTE)
     }
   }
 }))
}
function ledger(q){
 q.local(1.424,1.012,-2.137,[0,.222,0],()=>{
   q.box(0,0,0,.548,.024,.391,0x4e2416,LEATHER)
   for(let s of sides){
     q.box(.135*s,.034,0,.253,.036,.369,leaves,MATTE)
     q.box(.139*s,.053,0,.245,.017,.368,cream,MATTE,[0,0,-.063*s])
     q.box(s*.021,.046,0,.051,.022,.366,ivory,MATTE,[0,0,.344*s])
     // Divide the folio along the spine and bow each leaf.
     const start=q.buf.length
     q.local(s*.132,.065,0,[0,0,-s*.063],()=>decal(q,PAGES,0,0,0,.254,.366,[-R,0,0]))
     for(let i=0;i<4;i++){
       q.buf[start+6+i*10]-=(q.buf[start+6+i*10]-(PAGES%4+.5)*.25)*.50-s*.062
     }
   }
 })
 q.local(1.579,1.002,-2.577,[0,0,0],()=>{
   turned(q,0,0,0,[[0,.084],[.013,.086],[.019,.071],[.023,.061],[.085,.061],[.092,.069],[.104,.069],[.109,.034],[.127,.011],[.143,.019],[.151,0]],brass)
   q.cyl(-.12,0,0,.041,.016,brass,GUNMETAL,11)
   q.rod([-.119,0,0],[-.194,.197,.051],.006,dark,LACQUER,8)
   q.rod([-.186,.17,.045],[-.198,.21,.055],.008,brass,GUNMETAL,8)
 })
}
function chartTable(q){
 const x=.38,z=-2.039,h=.961,w=2.764,d=1.493
 if(q.coarse){
   q.box(x,h,z,w,.082,d,mahogany,LACQUER)
   q.box(.135,1.002,-2.042,2.151,.003,1.178,leaves,MATTE)
   for(let s of sides){
     q.box(x+s*(w*.5-.301),.46,z,.47,.92,d-.163,rich,LACQUER)
     q.box(x+s*(w*.5-.018),1.017,z,.037,.089,d,chestnut,LACQUER)
   }
   q.box(x,.817,z+.513,w-.164,.211,.268,rich,LACQUER)
   q.box(x,1.026,z-.727,w,.05,.044,mahogany,LACQUER)
 }
 if(q.detail!==1)return
 decal(q,CHART,.135,1.006,-2.042,2.151,1.178,[-R,0,0])
 for(let s of sides){
   for(let k=0;k<3;k++){
     let u=x+s*(w*.5-.301),y=.181+.267*k
     panel(q,u,y,z+.674,.413,.246,walnut,mahogany,.021,.031)
     q.ball(u,y+.042,z+.713,.059,.033,.034,brass,GUNMETAL,11)
   }
   q.box(x,s*.026+h,z+.744,w,.011,.018,bronze,GUNMETAL)
   q.box(x+1.343*s,1.051,z+.687,.076,.018,.114,brass,GUNMETAL)
   q.cyl(x+1.343*s,1.064,z+.699,.017,.014,silver,ALLOY,6)
   for(let j=0;j<2;j++){
     let u=.135+s*1.032,v=-2.043+(j-.5)*1.101
     q.cyl(u,1.011,v,.027,.011,brass,GUNMETAL,15)
     q.ball(u,1.024,v,.016,.01,.016,silver,ALLOY)
   }
 }
 for(let [u,v,size,angle] of [[-.794,-2.133,.064,.06],[-.668,-2.166,.048,.02]]){
   portable(q,'chart',u,1.006+size,v,{mu:size>.06?.128:.124,precise:true,width:size+.005,height:.12,
     left:u+.918-size,right:1.052-u-size,roller:size,mass:.224},()=>q.local(u,1.006+size,v,[0,angle,0],()=>{
     q.cyl(0,0,0,size,.939,leaves,MATTE,20,[R,0,0])
     for(let s of sides){
       q.cyl(0,0,s*.47,size-.007,.002,0x61472b,MATTE,20,[R,0,0])
       for(let j=0;j<2;j++)circle(q,0,0,s*.472,size-.002-.004*j,.0015,cream,MATTE,21)
       q.cyl(0,0,s*.344,size+.001,.014,0xad9575,FABRIC,20,[R,0,0])
     }
     q.box(.013,size,-.013,.047,.0018,.894,ivory,MATTE,[0,0,-.17])
   }))
 }
 draftingTools(q)
 ledger(q)
}
export function chartRoom(q,r){
 const z=-r.depth
 chartStores(q)
 if(q.detail===1){
   for(let x of [-.182,.471,1.202,1.958]){
     panel(q,x,1.648,z+.084,x<0?.562:.717,1.397,cream,plaster,.022,.019)
     frame(q,x,1.648,z+.113,x<0?.501:.647,1.329,0xd2b791,.011)
   }
   for(let x of [-2,-1,0,1,2]){
     q.box(x,r.h-.051,-1.914,.067,.102,3.764,plaster,MATTE)
     for(let k=0;k<7;k++)q.cyl(x,r.h-.112,-.31-.536*k,.012,.02,steel,STEEL,7)
   }
   for(let s of sides){
     q.local(2.431*s,0,-1.906,[0,-s*R,0],()=>{
       q.box(0,.42,0,3.638,.84,.123,navy,OAK)
       q.box(0,.883,0,3.698,.076,.188,walnut,LACQUER)
     })
   }
 }
 // Mount the instruments clear of the raised framing around each panel.
 dial(q,.466,1.712,false);dial(q,1.202,1.798,true)
 q.local(2.329,0,-1.593,[0,-R,0],()=>door(q,0,0,.883,2.176,rich,oak))
 q.local(-2.329,0,-1.247,[0,R,0],()=>door(q,0,0,.883,2.176,rich,oak))
 chartTable(q)
 swingLamp(q,r)
}

export function officersCabin(q,r){
 const z=-r.depth
 const oakDesk=0x75371d
 if(q.coarse){
   q.box(-1.107,.224,-2.373,1.024,.443,2.212,mahogany,LACQUER)
   q.box(-1.107,.587,-3.468,1.072,1.174,.083,walnut,LACQUER)
   q.box(-1.107,.324,-1.231,1.06,.648,.078,walnut,LACQUER)
   q.box(1.458,1.087,-2.745,.531,2.174,1.649,chestnut,LACQUER)
   q.box(.183,.39,-1.121,1.237,.782,.663,oakDesk,LACQUER)
   q.box(.183,.806,-1.121,1.312,.061,.722,mahogany,LACQUER)
 }
 bedding(q,-1.107,0,-2.354,.992,2.142,navy)
 port(q,-1.026,1.772,z+.162,.263)
 door(q,.357,z+.194,.936,2.133,0x694021)
 if(q.detail!==1)return
 panel(q,-1.107,.326,-1.173,.941,.482,rich,oak)
 for(let s of sides){
   q.local(1.774*s,.0,-1.916,[0,-s*R,0],()=>{
     q.box(0,.475,0,3.668,.95,.091,navy,OAK)
     q.box(0,.959,0,3.668,.058,.149,walnut,LACQUER)
     for(let x of [-1.167,0,1.167]){
       panel(q,x,1.678,.053,1.109,1.302,cream,plaster)
       panel(q,x,.516,.056,1.109,.741,navy,0x35444d)
     }
   })
   q.ball(-1.107+.469*s,.691,-1.237,.049,.068,.049,brass,GUNMETAL)
   panel(q,.183+s*.301,.419,-.763,.548,.618,walnut,oakDesk)
   q.ball(.183+s*.111,.528,-.707,.026,.026,.037,brass,GUNMETAL)
 }
 q.local(1.177,0,-2.743,[0,-R,0],()=>{
   for(let s of sides){
     panel(q,s*.388,1.117,.016,.726,1.929,rich,walnut,.047)
     q.ball(s*.104,.981,.077,.029,.029,.039,brass,GUNMETAL)
   }
 })
 peg(q,1.427,1.839,-1.876,navy)
 boots(q,1.406,-1.558)
 for(let j=0;j<3;j++)q.box(-.181,.863+j*.049,-1.177,.23,.046,.326,j===2?navy:rich,LEATHER,[0,j*.12,0])
 decal(q,BOOK,-.181,.988,-1.177,.224,.309,[-R,0,.24])
 q.box(.334,.84,-1.161,.308,.004,.236,cream,MATTE,[0,.103,0])
 decal(q,LETTER,.334,.844,-1.161,.306,.235,[-R,0,.103])
 q.rod([.361,.849,-1.249],[.472,.849,-1.091],.006,ebony,OAK)
}
