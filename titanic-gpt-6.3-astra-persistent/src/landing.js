import {portable} from './room-physics.js'
// Carved wood, brass and enamel. All dimensions are in metres.
import {R,sides,walnut,oak,teak,gold,bronze,ebony,iron,ivory,steel,panel,frame,door,sconce,plantPot,column} from './carpentry.js'
import {BRASS,OAK,STEEL,CHINA,ENAMEL,CHECK,CRYSTAL,LIGHT,WINDOW,LAMP,LEATHER,FABRIC} from './paint.js'
import {decal,CLOCK} from './engraving.js'
import {TAU} from './kit.js'

const maple=0xd1a064,relief=0xbe8146,fumed=0x864725,metal=0x271e18
const front=[R,0,0],flat=[0,0,0]
function bead(q,x,y,z,size,color=gold){
 q.ball(x,y,z,size,size,size*.757,color,BRASS,6)
}
function rosette(q,x,y,z,r,c=gold,n=8){
 for(let j=0;j<n;j++){
   let a=TAU*j/n
   q.ball(x+r*.568*Math.sin(a),y+r*.568*Math.cos(a),z,r*.195,r*.446,r*.206,c,c===gold?BRASS:OAK,6,[0,0,-a])
 }
 bead(q,x,y,z+r*.206,r*.283)
}
function newel(q,x,y,z,top=true){
 if(q.coarse){
   q.box(x,y+.487,z,.32,.974,.324,relief,OAK)
   q.box(x,y+1.017,z,.422,.096,.411,teak,OAK)
   if(top)q.ball(x,y+1.371,z,.143,.18,.143,0xffe3ad,LIGHT,14)
 }
 if(q.detail===1){
  for(let [h,r,c] of [[.061,.224,walnut],[.14,.205,teak],[.207,.19,oak],[.731,.188,teak],[.779,.197,walnut],[.942,.202,oak],[.99,.218,relief]]){
    q.box(x,y+h,z,r*2,.061,r*2,c,OAK)
    q.box(x,y+h+.03,z,r*2+.01,.013,r*2+.013,gold,BRASS)
  }
  panel(q,x,y+.473,z+.17,.25,.443,fumed,teak,.019,.022)
  if(top){
    for(let [yy,r,h,c,d] of [[1.107,.154,.089,bronze,.622],[1.16,.103,.056,gold,.846],[1.221,.116,.069,bronze,1.32],[1.529,.096,.047,gold,.623],[1.576,.036,.063,bronze,.27]]){
      q.cyl(x,y+yy,z,r,h,c,BRASS,13,null,d)
    }
    for(let k=0;k<9;k++){
     let a=k*TAU/9
     for(let s of sides){
       let pt=v=>[x+Math.cos(a)*.145*Math.cos(v),y+1.371+s*.177*Math.sin(v),z+Math.sin(a)*.145*Math.cos(v)]
       q.chain([pt(0),pt(.39),pt(.81),pt(1.16)],.007,gold,BRASS,4)
     }
    }
    q.torus(x,y+1.37,z,.146,.008,gold,BRASS,[R,0,0],16,4)
  }else q.ball(x,y+1.114,z,.087,.114,.087,teak,OAK)
 }
 if(!q.macro)return
 rosette(q,x,y+.857,z+.182,.078,maple)
 for(let s of sides)for(let j=0;j<5;j++){
   q.ball(x+s*.039,y+.312+j*.069,z+.204,.019,.056,.019,maple,OAK,6,[0,0,-s*.746])
 }
 q.rod([x,y+.267,z+.204],[x,y+.706,z+.204],.013,gold,BRASS)
}
function rail(q,A,B,n){
 const [x1,y1,z1]=A,[x2,y2,z2]=B
 const dx=x2-x1,dz=z2-z1,dy=y2-y1
 const point=(t,h=0)=>[x1+t*dx,y1+t*dy+h,z1+t*dz]
 const w=Math.hypot(dx,dz)/n
 if(q.coarse){
   q.rod(point(0,.949),point(1,.949),.065,fumed,OAK,8)
   q.rod(point(0,.081),point(1,.081),.057,oak,OAK,6)
 }
 if(q.detail===1){
   q.rod(point(0,.864),point(1,.864),.021,teak,OAK,7)
   q.rod(point(0,.986),point(1,.986),.04,maple,OAK,8)
   q.rod(point(0,.178),point(1,.178),.023,metal,STEEL,6)
 }
 if(q.coarse)return
 const angle=Math.atan2(-dz,dx)
 for(let i=0;i<n;i++){
   const t=i/n
   if(q.detail===1)q.rod(point(t,.094),point(t,.873),.021,metal,STEEL)
   q.local(...point(t+.5/n,.501),[0,angle,0],()=>{
     if(q.detail===1){
       q.torus(0,0,0,w*.449,.014,metal,STEEL,null,12,4)
       q.ball(0,0,0,.062,.071,.034,gold,BRASS,7)
       for(let s of sides){
          q.torus(0,s*.222,0,.081,.012,iron,STEEL,null,9,4)
          q.rod([s*.082,s*.221,0],[s*w*.47,s*.287,0],.012,metal,STEEL,5)
       }
     }else{
       for(let s of sides){
        rosette(q,0,0,s*.036,.069,gold,7)
        for(let b of sides){
         const curve=[]
         for(let k=0;k<=9;k++){
          const a=k*.62-.3,r=.086-k*.007
          curve.push([b*(w*.292+r*Math.cos(a)),s*(.218+r*Math.sin(a)),0])
         }
         q.chain(curve,.009,metal,STEEL,4)
        }
       }
     }
   })
 }
}
function figure(q,s){
 // A pair of shallow oak reliefs flanking the dial. Faces are in
 // profile, with tied hair, draped sleeves, a wreath and an hourglass.
 const X=u=>s*(1.009+u)
 const b=(u,y,z,w,h,d,c,a=0)=>q.ball(X(u),y,z,w,h,d,c,OAK,9,[0,0,a*s])
 const rod=(list,r,c)=>q.chain(list.map(([x,y,z])=>[X(x),y,z]),r,c,OAK,7)
 b(.031,.077,.038,.21,.348,.113,relief,s*.071)
 b(.021,-.408,.051,.214,.422,.116,relief,.147)
 b(-.034,.377,.096,.071,.097,.072,maple,-.18)
 b(-.064,.527,.106,.104,.125,.091,maple,-.093)
 b(-.075,.473,.118,.082,.079,.074,maple,.16)
 b(-.158,.509,.154,.023,.024,.019,maple,.48)
 b(-.093,.536,.199,.023,.007,.005,walnut)
 b(-.109,.488,.193,.022,.005,.005,fumed,.119)
 b(-.018,.588,.078,.133,.111,.112,oak)
 b(.094,.543,.062,.093,.084,.097,teak)
 for(let k=0;k<7;k++){
   const a=k*.341-.931
   b(.012+.121*Math.sin(a),.581+.089*Math.cos(a),.15,.034,.048,.027,relief,a*.78)
 }
 rod([[.113,.308,.073],[.046,.251,.143],[-.104,.186,.18],[-.237,.241,.143]],.052,maple)
 b(.13,.251,.069,.139,.105,.105,relief,.478)
 b(-.237,.257,.156,.051,.044,.044,maple,.35)
 rod([[.176,.309,.071],[.209,.196,.096],[.232,.06,.101],[.187,-.056,.161],[.062,-.106,.193]],.053,maple)
 b(.044,-.113,.202,.05,.029,.021,maple,.646)
 for(let i=0;i<7;i++){
   const u=i/6-.5,mid=u*.337
   let line=[[mid*.747,-.049,.152],[mid-.037,-.246,.169],[mid*.912+.093,-.568,.148],[mid*1.543-.01,-.827-.044*Math.cos(i*3.4),.104]]
   rod(line,.027,i%2?maple:teak)
 }
 for(let i=0;i<4;i++)rod([[.154,.344,.141],[.136,.217-i*.038,.16],[.021,.098-.04*i,.199],[-.148,.039-.032*i,.17]],.018,i%2?maple:teak)
 if(s<0){
   rod([[-.19,.236,.148],[-.301,.451,.12],[-.406,.687,.098]],.014,maple)
   for(let j=0;j<7;j++)b(-.228-.036*j,.328+j*.057,.119,.034,.084,.024,maple,j%2?-.311:1.161)
 }else{
   for(let y of [-.092,.114])q.box(X(-.033),y,.224,.139,.024,.037,teak,OAK)
   for(let side of sides)q.cyl(X(-.033),.012+side*.049,.193,.052,.085,maple,OAK,8,side>0?null:[Math.PI,0,0],.18)
 }
}
function surround(q){
 if(q.detail===1){
   panel(q,0,.024,0,3.424,2.077,0x955321,teak,.079,.1)
   frame(q,0,.024,.075,3.157,1.883,bronze,.026)
   for(let s of sides){
    q.box(s*1.673,.016,.058,.176,2.111,.212,oak,OAK)
    for(let i=-1;i<=1;i++)q.cyl(s*1.677+i*.052,.039,.162,.019,1.74,teak,OAK,6)
    for(let j of sides)q.box(s*1.673,.934*j,.125,.229,.117,.247,relief,OAK)
    q.box(s*1.64,.036,.081,.214,.796,.201,fumed,OAK)
    for(let j=0;j<4;j++){
      let a=j*.214
      q.box(s*(1.425-a*.17),.681-a,.074,.097,.092,.11,relief,OAK,[0,0,.783])
    }
    for(let j=0;j<13;j++){
      let a=(j/12)*1.329-.63
      q.ball(s*.594*Math.cos(a),.622*Math.sin(a),.22,.042,.076,.04,maple,OAK,7,[0,0,s*(a-.514)])
    }
   }
   for(let [y,w,d,h,c] of [[-1.039,3.643,.294,.104,oak],[1.084,3.761,.277,.094,teak],[1.157,3.837,.306,.065,oak],[1.21,3.991,.31,.051,maple]]){
    q.box(0,y,.052,w,h,d,c,OAK)
   }
 }
 if(q.macro){
   for(let s of sides){
     figure(q,s)
     rosette(q,s*1.68,.021,.205,.113,maple)
     let arch=[]
     for(let i=0;i<16;i++){
       let t=i/15
       arch.push([s*(.101+1.63*t),1.469-.208*Math.sin(t*2.45),.121])
       bead(q,s*(.082+i*.1),1.031,.164,.021,maple)
     }
     q.chain(arch,.049,teak,OAK,7)
     for(let i=0;i<8;i++){
       let a=.28+i*.097
       q.ball(s*a,.822-.386*(a-.28),.152,.049,.107,.044,teak,OAK,7,[0,0,s*.907])
     }
   }
   for(let i=-4;i<=4;i++){
    q.ball(.084*i,1.282+.147*Math.cos(i*.398),.16,.068,.21,.073,relief,OAK,8,[0,0,-i*.285])
    q.ball(.064*i,-.782+.057*Math.cos(i*.424),.149,.045,.13,.043,maple,OAK,7,[0,0,-i*.263])
   }
 }
}
export function landingClock(q,x,y,z,scale=1,grand=false){
 if(grand)q.local(x,y,z-.107,flat,()=>surround(q))
 q.local(x,y,z,flat,()=>{
   if(q.coarse){
    q.cyl(0,0,0,.563,.194,walnut,OAK,36,front)
    q.cyl(0,0,.128,.514,.08,gold,BRASS,32,front)
    q.cyl(0,0,.181,.454,.051,ivory,CHINA,36,front)
   }
   if(q.detail!==1)return
   decal(q,CLOCK,0,0,.211,.91,.91)
   for(let [i,a,l] of [[0,-.19,.251],[1,4.083,.368]]){
     const hand=()=>{
       let dir=grand?0:a
       const P=r=>[Math.sin(dir)*r,Math.cos(dir)*r,.232+i*.01]
       q.rod(P(-.077),P(l),.014,ebony,ENAMEL,7,.571)
       q.ball(...P(l*.658),.021,.043,.009,iron,ENAMEL,7,[0,0,-dir])
     }
     if(grand)q.journal(i,9,hand)
     else hand()
   }
   q.cyl(0,0,.252,.039,.061,gold,BRASS,12,front)
   for(let [r,c] of [[.541,bronze],[.506,teak],[.481,gold],[.459,walnut]])q.torus(0,0,.184,r,.016,c,BRASS,null,44,5)
   for(let j=0;j<38;j++){
     let a=TAU*j/38
     bead(q,.532*Math.sin(a),.532*Math.cos(a),.203,.0138)
   }
 },scale)
}
function dome(q,h){
 const ring=(a,f,drop=0)=>[Math.cos(a)*f*3.581,h-.088-.658*f*f-drop,-3.471+Math.sin(a)*f*2.966]
 const N=36
 for(let i=0;i<N;i++){
   let a=TAU*i/N,b=TAU*(i+1)/N
   if(q.coarse){
     for(let j=0;j<6;j++){
       const r=j/6,s=(j+1)/6
       q.quad(ring(a,r),ring(a,s),ring(b,s),ring(b,r),(j+i)%2?0xffdb9b:0xffd098,WINDOW)
     }
     q.rod(ring(a,1,.021),ring(b,1,.021),.154,teak,OAK,7)
   }
   if(q.detail===1){
     for(let k=0;k<6;k++)q.rod(ring(a,k/6,.038),ring(a,(k+1)/6,.038),.021,metal,STEEL,5)
     for(let r of [.213,.426,.776,.966,1])q.rod(ring(a,r,.047),ring(b,r,.047),r===1?.071:.021,r===1?oak:bronze,r===1?OAK:BRASS,5)
   }
   if(q.macro){
     for(let j of sides){
       let line=[]
       for(let k=0;k<=8;k++){
         let theta=TAU*k/8
         line.push(ring((a+b)*.5+j*(.043+.037*Math.cos(theta)),.88+.068*Math.sin(theta),.061))
       }
       q.chain(line,.013,bronze,BRASS,4)
     }
     bead(q,...ring(a,.773,.061),.043)
     let garland=[]
     for(let j=0;j<=6;j++){
       let u=j/6
       garland.push(ring(a+(b-a)*u,.784+.139*Math.sin(3.14159*u),.064))
     }
     q.chain(garland,.018,gold,BRASS,5)
   }
 }
 const z=-3.471
 portable(q,'pendant',0,h-.088,z,{length:.813,limit:.41,height:.75},()=>{
 if(q.coarse){
   q.cyl(0,h-.499,z,.041,.956,bronze,BRASS,9)
   q.cyl(0,h-.78,z,.392,.237,0xffcb80,LIGHT,22,null,1.375)
   q.ball(0,h-.854,z,.396,.278,.396,0xffdda2,LIGHT,16)
 }
 if(q.detail===1){
   for(let [r,dy,tube] of [[.573,.612,.045],[.526,.681,.032],[.409,.886,.019],[.251,1.053,.022],[.095,1.112,.031]]){
     q.torus(0,h-dy,z,r,tube,bronze,BRASS,[R,0,0],36,6)
   }
   q.cyl(0,h-1.111,z,.089,.201,bronze,BRASS,11,null,1.37)
   for(let i=0;i<20;i++){
     let a=TAU*i/20
     const p=(radius,drop)=>[radius*Math.cos(a),h-drop,z+radius*Math.sin(a)]
     q.chain([p(.565,.626),p(.414,.917),p(.231,1.047),p(.062,1.163)],.009,gold,BRASS,5)
   }
 }
 if(q.macro){
  for(let i=0;i<36;i++){
   let a=TAU*i/36
   for(let j=0;j<5;j++){
    let f=j/4,r=.495-.255*Math.pow(f,1.49)
    q.ball(r*Math.cos(a),h-.723-.336*f,z+r*Math.sin(a),.043,.062,.041,j%2?0xfcc483:0xfbefd9,i%3?CRYSTAL:LIGHT,6)
   }
  }
 }
 })
}
// Each piece rests on one tread, inside the two railings. The case
// gains lift later than the felt hat because it displaces less water
// for its weight. Both are shown in the dry and flooded staircase visits.
function stairLuggage(q,rise,start,run,steps){
 const x=-.782,y=rise*2/steps+.009,z=start-run*1.5/steps
 portable(q,'case',x,y,z,{left:.232,right:1.813,mu:.166,precise:true,
    width:.313,height:.363,rest:.301,mass:7.24,density:.58},()=>{
   if(q.coarse){
     q.box(x,y+.175,z,.591,.35,.223,0x713d23,LEATHER)
     q.box(x,y+.187,z,.604,.016,.229,0x482612,LEATHER)
     for(let s of sides)q.box(x+s*.184,y+.176,z,.033,.359,.234,0x4b281b,LEATHER)
     q.box(x,y+.417,z,.192,.032,.035,0x4a2818,LEATHER)
     for(let s of sides)q.box(x+s*.089,y+.378,z,.027,.067,.031,bronze,BRASS)
   }
   if(q.detail===1){
     for(let s of sides){
       for(let dy of [.027,.322])q.box(x+s*.275,y+dy,z,.052,.048,.231,bronze,BRASS)
       q.box(x+s*.184,y+.236,z+.12,.044,.04,.011,gold,BRASS)
       q.box(x+s*.184,y+.236,z+.126,.027,.025,.005,oak,LEATHER)
       q.box(x+s*.092,y+.361,z,.057,.019,.049,gold,BRASS)
     }
     q.box(x,y+.188,z+.119,.054,.079,.015,bronze,BRASS)
     q.ball(x,y+.187,z+.127,.009,.013,.006,ebony,STEEL)
   }
 })
 const u=.161,v=rise*4/steps+.009,w=start-run*3.5/steps
 portable(q,'hat',u,v,w,{left:1.369,right:1.106,width:.177,height:.161,
    density:.29,mu:.181,precise:true,rest:.084,mass:.18},()=>{
   if(q.coarse){
     q.cyl(u,v+.012,w,.174,.024,0x292325,FABRIC,24,null,1,.79)
     q.cyl(u,v+.081,w,.108,.127,0x372f2c,FABRIC,20,null,.926,.878)
     q.ball(u,v+.137,w,.101,.031,.091,0x342927,FABRIC,14)
     q.cyl(u,v+.046,w,.109,.034,0x161315,FABRIC,20,null,.99,.884)
   }
   if(q.detail===1)q.box(u+.057,v+.048,w+.082,.074,.024,.008,0x7b6253,FABRIC,[0,.46,0])
 })
}
export function grandStair(q,r){
 const rise=1.374,steps=9,run=2.747,h=r.h
 const start=-.145,end=start-run
 if(q.coarse){
   q.box(0,rise-.108,-5.28,10.055,.216,4.81,oak,OAK)
   q.box(0,3.39,-5.889,11.86,4.027,.37,oak,OAK)
   q.box(0,.686,-5.33,10.74,1.37,.378,walnut,OAK)
   q.box(0,rise+.012,-4.195,10.48,.024,2.568,0xc3a978,CHECK)
   q.box(0,4.057,-5.663,11.812,.132,.387,walnut,OAK)
   q.box(0,2.897,-5.61,3.481,2.14,.325,relief,OAK)
   q.box(0,h-.064,-3.317,11.84,.107,6.635,0xb87a3b,OAK)
 }
 stairLuggage(q,rise,start,run,steps)
 const centre=1.586
 for(let i=0;i<steps;i++){
   let v=i/steps,y=rise*(i+1)/steps,z=start-run*(v+.5/steps)
   if(q.coarse){
     q.box(0,y-.103,z,3.321,.202,.315,oak,OAK)
     q.box(0,y-.017,z,3.247,.046,.30,0x9d6137,OAK)
     q.box(0,y-.008,z+.142,3.319,.047,.049,teak,OAK)
   }
   if(q.detail===1){
     q.box(0,y-.049,z+.164,3.24,.019,.018,walnut,OAK)
     q.box(0,y+.01,z+.152,3.28,.012,.027,gold,BRASS)
   }
 }
 for(let s of sides){
   const u=centre*s
   newel(q,u,.062,start)
   newel(q,u,rise,end,false)
   newel(q,s*3.326,rise*2,start)
   newel(q,s*5.333,rise*2,start,false)
   rail(q,[u,.093,start],[u,rise,end],8)
   const path=(v,t=0,dy=0)=>[s*(1.764+1.562*v+t),rise*(1+v)+dy,end+run*v]
   for(let t of [0,2.01])rail(q,path(0,t),path(1,t),9)
   rail(q,path(1,2.01),[s*6.277,rise*2,start],3)
   if(q.coarse){
     q.box(s*5.69,2.634,-3.79,1.192,.222,7.244,teak,OAK)
     q.box(s*4.068,.682,-3.11,1.312,1.365,.264,oak,OAK)
     q.box(s*1.676,.655,-1.608,.155,1.31,2.608,fumed,OAK)
     for(let k of [0,2.01]){
       q.rod(path(0,k,-.127),path(1,k,-.127),.137,relief,OAK,6)
       const floor=v=>path(v,k,-rise*(1+v))
       q.quad(floor(0),floor(1),path(1,k,-.137),path(0,k,-.137),oak,OAK)
     }
     q.box(s*4.33,1.322,start-.039,2.012,2.644,.097,relief,OAK)
   }
   for(let i=0;i<steps;i++){
     const a=i/steps,b=(i+1)/steps,dy=rise/steps
     const point=(v,t,u=0)=>path(v,t,(b-v)*rise+u)
     if(q.coarse){
       q.quad(point(a,0),point(b,0),point(b,2.012),point(a,2.012),teak,OAK)
       q.quad(point(b,0),point(b,2.012),point(b,2.012,-dy-.077),point(b,0,-dy-.077),oak,OAK)
       for(let t of [0,2.012])q.quad(point(a,t),point(b,t),point(b,t,-dy-.082),point(a,t,-dy-.082),fumed,OAK)
     }
     if(q.detail===1)q.rod(point(a,0),point(a,2.05),.029,teak,OAK,6)
   }
   if(q.detail===1){
     for(let k of [-1,1]){
       panel(q,s*(4.33+k*.462),1.21,start+.038,.833,2.078,fumed,teak,.056,.065)
       panel(q,s*(4.33+k*.462),1.21,start+.09,.725,1.938,oak,maple,.022,.025)
     }
     for(let y of [.067,.126,.2,.829,2.365,2.501,2.591,2.67])q.box(s*4.338,y,start+.063,2.16,.063,.093,y>2.4?teak:fumed,OAK)
     for(let j=0;j<5;j++){
       let t=(j+.5)/5
       let [x,y,z]=path(t,-.047,-.271)
       q.local(x,y*.493,z,[0,-s*1.054,0],()=>panel(q,0,0,0,.598,y*.902,fumed,teak,.037,.044))
     }
     for(let j=0;j<9;j++){
       const x=s*(.305+j*.619)
       panel(q,x,2.653,-5.646,.598,2.31,teak,oak,.066,.054)
       panel(q,x,4.626,-5.61,.566,.78,relief,oak,.047)
     }
     for(let y of [.42,.521,1.172,1.231]){
       q.rod([s*1.203,y,-5.401],[s*5.741,y,-5.401],.044,fumed,OAK,5)
     }
     for(let j=0;j<3;j++)q.box(s*3.659,4.015+j*.067,-5.38,3.617,.078,.204-j*.027,j%2?teak:walnut,OAK)
   }
   column(q,s*5.478,-1.263,h,.197,oak,bronze)
   column(q,s*4.881,-4.317,h,.171,relief,bronze)
   q.local(0,rise+.036,0,flat,()=>door(q,s*3.701,-5.459,1.47,2.272,fumed,teak))
   sconce(q,s*2.487,2.917,-5.375)
   plantPot(q,s*5.841,2.75,-1.93,1.11)
 }
 landingClock(q,0,2.871,-5.274,.922,true)
 dome(q,h)
}

// A pair of return flights runs through real apertures in the floors.
// The wide central stair starts beyond the trolley's service aisle.
export const stairCentre=39.2
export function lowerHall(q,r){
 const h=r.h,rise=(h+.13)*.5,z0=-1.116,z1=-3.856,steps=r.d===5?10:9
 if(q.macro)return
 const white=r.d===5,wall=white?0xd8cba3:0x965a35
 q.local(stairCentre-r.cx,0,0,flat,()=>{
   if(q.coarse){
     q.cyl(0,h-.039,-1.971,.449,.093,bronze,BRASS,20,null,.963)
     q.ball(0,h-.083,-1.971,.361,.164,.361,0xffd48e,LIGHT,16)
     q.box(0,rise-.104,-4.85,7.079,.208,2.06,fumed,OAK)
     q.box(0,rise+.004,-4.857,7.013,.028,2.044,0xe4cd97,CHECK)
     q.box(0,rise*.5,-3.901,6.931,rise,.144,oak,OAK)
     q.box(0,h*.5,-5.884,8.213,h,.171,wall,OAK)
     q.box(0,rise+.074,-5.733,7.591,.106,.17,teak,OAK)
     for(let s of sides){
       q.box(s*3.549,h*.5,-3.578,.202,h,4.573,wall,OAK)
       q.box(s*1.635,rise*.5,-2.507,.276,rise,2.748,teak,OAK)
       for(let a of [1.69,3.348])q.rod([s*a,rise-.121,z1],[s*a,h-.039,z0],.147,fumed,OAK,6)
     }
   }
   if(q.detail===1){
    q.cyl(0,h-.25,-1.971,.076,.082,gold,BRASS,12,null,.949)
    for(let k=0;k<10;k++){
      let a=TAU*k*.1
      let points=[0,.39,.83,1.22,1.48].map(t=>[Math.cos(a)*.367*Math.cos(t),h-.087-.172*Math.sin(t),-1.971+Math.sin(a)*.367*Math.cos(t)])
      q.chain(points,.009,bronze,BRASS,4)
    }
    for(let v of [h-.062,h-.123]){
     q.box(0,v,-.733,6.974,.059,.103,teak,OAK)
     q.box(0,v,-3.711,3.531,.059,.109,oak,OAK)
    }
   }
   for(let s of sides){
    // Dark iron scrolls, pale oak handrails and half-landing lights.
    newel(q,s*1.476,.022,z0)
    rail(q,[s*1.479,.048,z0],[s*1.479,rise,z1],7)
    newel(q,s*1.503,rise,z1,false)
    rail(q,[s*1.814,rise,z1],[s*1.814,2*rise,z0],7)
    if(q.coarse){
     q.box(s*2.56,rise*.5,-3.806,1.622,rise,.203,fumed,OAK)
     q.box(s*3.55,h*.5,-1.195,.384,h,.34,fumed,OAK)
     q.box(s*3.55,.142,-1.156,.456,.284,.424,teak,OAK)
     q.box(s*3.55,h-.146,-1.156,.463,.292,.435,teak,OAK)
     for(let t of [0,1])q.box(s*(3.47+.162*t),h*.5,-.997,.031,h-.472,.049,gold,BRASS)
    }
    if(q.detail===1){
      for(let k of sides)panel(q,s*2.56+k*.38,rise*.474,-3.693,.705,rise-.28,oak,walnut,.048,.048)
      q.box(s*2.56,.13,-3.655,1.63,.18,.215,teak,OAK)
      q.box(s*2.56,rise-.064,-3.638,1.603,.121,.146,walnut,OAK)
      panel(q,s*3.548,h*.536,-1.011,.293,h-.652,oak,teak,.022,.025)
      for(let k=0;k<4;k++){
       let xx=s*(k+.5)*.917
       panel(q,xx,rise+.472,-5.783,.843,.657,wall,fumed,.034,.027)
      }
      q.box(s*3.55,h-.291,-1.17,.526,.06,.477,gold,BRASS)
      q.box(s*3.55,.276,-1.17,.519,.052,.49,gold,BRASS)
    }
    sconce(q,s*2.257,rise+.569,-5.716)
    column(q,s*4.014,-.946,h,.148,white?ivory:oak)
    if(r.d===6)plantPot(q,s*4.686,0,-1.964,1.274)
   }
   for(let k=0;k<steps;k++){
     const t=(k+.5)/steps,z=z0+(z1-z0)*t,Y=(k+1)*rise/steps,dz=(z0-z1)/steps
     if(q.coarse){
       q.box(0,Y-.09,z,3.025,.181,dz+.026,0x81461f,OAK)
       q.box(0,Y-.001,z+dz*.5,3.033,.047,.052,teak,OAK)
       for(let s of sides)q.box(s*2.562,Y+rise-.097,z1+z0-z,1.557,.19,dz+.013,oak,OAK)
     }
     if(q.detail===1){
       q.box(0,Y-.032,z+dz*.5+.028,3.02,.015,.018,gold,BRASS)
       for(let s of sides)q.box(s*2.561,Y+rise-.018,z1+z0-z-dz*.5,1.584,.054,.048,maple,OAK)
     }
   }
 })
 const left=stairCentre-r.lo,right=r.hi-stairCentre
 for(let s of sides){
   let w=(s<0?left:right)-4.184,x=stairCentre-r.cx+s*(4.184+w*.5)
   door(q,x,-r.depth+.149,Math.max(1.258,Math.min(w-.21,1.67)),h*.776)
   if(w>2.99)plantPot(q,x+s*Math.min(1.307,w*.5-.564),0,-r.depth+1.093,Math.min(1.52,w*.339))
   if(w>4.39)column(q,x+s*1.988,-4.091,h,.129,white?ivory:oak)
 }
}
