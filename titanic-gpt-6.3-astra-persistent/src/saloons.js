import {portable} from './room-physics.js'
import {R,sides,walnut,oak,cherry,ebony,teak,gold,bronze,plaster,enamel,ivory,linen,glass,silver,steel,iron,green,leather,velvet,pine,frame,panel,port,door,curtain,windowPane,canvasArt,column,pendant,sconce,rug,turned,plantPot} from './carpentry.js'
import {BRASS,OAK,PLANK,FABRIC,STEEL,TILE,CHINA,ENAMEL,WALL,MIRROR,LEAF,CARPET,CHECK,GLASS,MATTE,LIGHT,WINDOW,PORT,FIRE,LAMP,CANE,JACQUARD,LEATHER,MARBLE,CRYSTAL} from './paint.js'
import {TAU,rng} from './kit.js'
import {shadeLamp,stand,settee} from './furnish.js'
import {flowers,vesselCup,setting} from './table.js'
import {decal,CHART,PLAYING,LETTER,BOOK,PAGES,DAMASK} from './engraving.js'
import {caneChair,bentChair,club,writingTable,marbleTable} from './joinery.js'
import {shelf,fireplace} from './public-rooms.js'

function curvedTrim(q,x,y,z,w,h,r,color,mat=OAK,n=18){
 let prev
 for(let j=0;j<=n;j++){
  let a=j*Math.PI/n
  let p=[x+w*.5*Math.cos(a),y+h*Math.sin(a),z]
  if(prev)q.rod(prev,p,r,color,mat,6)
  prev=p
 }
}
function arch(q,x,y,z,w,h,color,mould=gold){
 if(q.coarse){
   q.cyl(x,y+h*.369,z,w*.5,.071,color,OAK,18,[R,0,0],1,h*.26/w)
   q.box(x,y-h*.066,z,w,h*.87,.08,color,OAK)
 }
 if(q.detail===1){
   curvedTrim(q,x,y+h*.36,z+.06,w,h*.131,.056,color)
   curvedTrim(q,x,y+h*.36,z+.105,w-.112,h*.109,.013,mould,BRASS)
   for(let a of sides){
    q.box(x+w*.501*a,y-h*.068,z+.061,.105,h*.86,.092,color,OAK)
    q.box(x+(w*.5-.053)*a,y-h*.068,z+.11,.022,h*.86,.026,mould,BRASS)
    q.box(x+a*w*.5,y+h*.354,z+.074,.149,.079,.123,color,OAK)
   }
   q.ball(x,y+h*.49,z+.076,.139,.076,.068,mould,BRASS,9)
 }
}
function ledge(q,x,z,w,h,paint,accent){
 if(!q.coarse)return
 q.box(x,h*.5,z,.261,h,.226,paint,OAK)
 q.box(x,h-.102,z,.402,.211,.353,paint,OAK)
 q.box(x,h-.233,z,.331,.079,.297,accent,BRASS)
 q.box(x,.171,z,.348,.342,.244,paint,OAK)
 q.box(x,.399,z,.299,.084,.295,accent,BRASS)
}
function leaded(q,x,y,z,w,h,trim,stained=false){
 windowPane(q,x,y,z,w,h,trim)
 if(q.detail!==1)return
 for(let j=-3;j<=3;j++){
  let cx=x+j*.123*w
  q.box(cx,y,z+.201,.012,h,.016,0x947347,BRASS)
  for(let s of sides)for(let t of [-1,1]){
    q.rod([cx,y+h*.328*s,z+.203],[cx+.061*w*t,y+h*.426*s,z+.203],.009,bronze,BRASS,4)
  }
  if(stained){
    let co=[0x758d8b,0xceb664,0x6c8266,0x8b4035][(j+3)%4]
    q.box(cx,y,z+.151,w*.113,h*.916,.029,co,ENAMEL)
    for(let k of [-1,1])q.box(cx,y+h*.354*k,z+.216,w*.093,w*.093,.031,gold,BRASS,[0,0,.786])
  }
 }
}
export function reading(q,r){
 const z=-r.depth+.14,accent=0xb99055
 const w=r.w/3
 for(let j=-1;j<=1;j++){
   let x=w*j
   for(let s of sides){
     let dx=x+w*.449*s
     ledge(q,dx,z+.176,.38,r.h,ivory,accent)
     if(q.detail===1){
      panel(q,x+1.78*s,1.513,z+.09,1.044,1.601,linen,plaster,.061,.045)
      frame(q,x+1.78*s,1.49,z+.142,.816,1.372,accent,.017)
      sconce(q,x+1.784*s,1.808,z+.155)
      for(let h of [.696,2.212])q.box(x+1.788*s,h,z+.137,1.18,.054,.132,ivory,MATTE)
     }
   }
   if(!j){
     fireplace(q,0,z+.297,true)
     for(let s of sides){
       column(q,2.199*s,-2.984,r.h,.104,plaster,gold)
       club(q,1.414*s,-2.481,-1.06*s,0xb16553,1,1.03)
     }
     rug(q,0,-2.371,4.19,3.412,0x934944)
     stand(q,.09,-1.92,.71,.654,0x895230)
     shadeLamp(q,.025,.654,-2.068,.384,0xecba73)
     if(q.detail===1){
      portable(q,'book',.245,.666,-1.65,{left:.341,right:.28,width:.215,height:.038,mu:.093,mass:.64},()=>{
      q.box(.245,.666,-1.65,.419,.025,.276,walnut,FABRIC,[0,.243,0])
      decal(q,PAGES,.246,.681,-1.651,.406,.268,[-R,0,.243])
     })
     }
     vesselCup(q,-.293,.654,-1.697)
     plantPot(q,-1.997,0,-3.655,1.244)
   }else{
     arch(q,x,1.429,z,2.073,2.229,ivory,accent)
     windowPane(q,x,1.41,z+.113,1.81,1.558,ivory,0xb86c4e)
     writingTable(q,x,-3.981,0,1.91,.934,walnut)
     bentChair(q,x+.197,-3.174,Math.PI-.36,0x6a6044,false)
     rug(q,x,-1.796,3.671,2.26,0xa6654e)
     club(q,x-1.27,-1.622,.943,0xa86649,1,.991)
     club(q,x+1.327,-1.837,-1.117,0x8f6043,1,1.057)
     stand(q,x,-1.668,.517,.669)
     flowers(q,x,.668,-1.668,.938,velvet)
     shadeLamp(q,x-.673,.804,-4.029,.359)
   }
 }
}
export function library(q,r){
 let z=-r.depth+.151,step=r.w/3
 for(let j=-1;j<=1;j++){
  let x=j*step
  shelf(q,x-1.192,z+.312,2.214,1.604,j+3,2)
  leaded(q,x+.524,1.522,z+.117,1.358,1.46,teak)
  shelf(q,x+1.813,z+.289,2.21,.781,j+5,2)
  if(q.detail===1){
    q.box(x,.533,z+.328,step-.187,.976,.574,oak,OAK)
    q.box(x,1.025,z+.342,step-.174,.088,.674,walnut,OAK)
    for(let k=0;k<5;k++)panel(q,x+step*(k-2)*.19,.514,z+.632,.767,.735,walnut,teak,.045)
    q.box(x,2.25,z+.329,step-.167,.141,.617,oak,OAK)
  }
  writingTable(q,x+.069,-2.388,j*.075,2.272,1.357,0x764426,0x325348)
  for(let a of sides)for(let b of sides){
   let angle=(b>0?Math.PI:0)+.16*Math.sin(a+b+j*7)
   bentChair(q,x+a*.54,-2.411+b*(b===1?1.035:1.086),angle,0x874730)
  }
  if(j<1){
   let u=x+step*.5
   if(q.coarse){
     q.box(u,r.h*.5,-2.438,.277,r.h,.322,oak,OAK)
     q.box(u,.286,-2.438,.497,.574,.47,oak,OAK)
     q.box(u,r.h-.202,-2.438,.458,.413,.432,oak,OAK)
   }
   if(q.detail===1){
    for(let y of [.129,.546,.635,r.h-.404,r.h-.138]){
     q.box(u,y,-2.437,.511,.084,.51,walnut,OAK)
     q.box(u,y+.05,-2.437,.481,.021,.481,teak,OAK)
    }
    for(let k=0;k<7;k++)q.box(u+(k-3)*.036,1.421,-2.271,.017,1.391,.043,teak,OAK)
    sconce(q,u,1.65,-2.263)
   }
   plantPot(q,u,0,-4.043,1.079)
  }
  if(q.detail===1){
   q.box(x+.091,.826,-2.712,.391,.045,.188,walnut,OAK)
   for(let j of sides){
     q.cyl(x+.091+.114*j,.903,-2.712,.06,.113,ebony,GLASS,8)
     q.cyl(x+.091+.114*j,.974,-2.712,.046,.043,bronze,BRASS,10)
   }
   q.box(x,r.h-.116,-2.438,step,.164,.169,oak,OAK)
  }
 }
}
function ivy(q,w,y,z,drop,variant){
 if(q.detail!==1)return
 const r=rng(231+variant)
 let old
 let n=Math.round(w/.105)
 for(let i=0;i<=n;i++){
   const u=i/n,x=w*(u-.5),dy=.033*Math.sin(31*u)+.042*Math.cos(78.34*u)
   const base=y+dy-drop*Math.abs(Math.sin(14*u))
   if(old)q.rod(old,[x,base,z],.009,0x384f31,LEAF,4)
   old=[x,base,z]
   let b=r()>.88?4:1
   for(let k=0;k<b;k++){
    const l=.064+r()*.087,xx=x+k*.033,level=base-.087*k
    const color=[0x244e2e,0x557442,0x436238,0x789151,0x486537][Math.floor(r()*5)]
    for(let j of sides){
     let p=[xx,level,z+.058]
     q.quad([xx,level+l*.28,z],[xx+l*j*.58,level+l*.241,z+.017],[xx+j*l*.71,level-l*.434,z+.032],[xx,level-l*1.13,z+.078],color,LEAF)
     q.quad(p,[xx+j*l*.67,level-l*.428,z+.024],[xx,level-l*1.13,z+.078],p,color,LEAF)
    }
   }
 }
}
export function cafe(q,r){
 const z=-r.depth+.136,h=r.h,step=r.w/6
 for(let j=0;j<6;j++){
   let x=step*(j-2.5),c=j%2===0?0xa88549:0x46664c
   if(q.coarse){
     q.box(x,1.395,z,step-.146,2.18,.16,linen,MATTE)
     q.box(x,.374,z+.085,step-.219,.651,.119,0x9ca884,OAK)
   }
   windowPane(q,x,1.51,z+.22,1.932,1.59,plaster)
   if(j)ledge(q,x-.5*step,z+.267,.272,h,ivory,0xb4b286)
   if(q.detail===1){
    for(let s of sides){
      q.box(x+s*.876,1.516,z+.436,.081,1.626,.083,ivory,MATTE)
      q.box(x+s*.645,.71,z+.502,.069,.16,.068,bronze,BRASS)
    }
    for(let k=0;k<11;k++)q.box(x+(k-5)*.172,.397,z+.192,.021,.591,.032,ivory,MATTE)
    q.box(x,.694,z+.379,2.33,.104,.501,ivory,MARBLE)
    q.box(x,h-.169,-r.depth/2,.122,.148,r.depth,ivory,MATTE)
   }
 }
 for(let j=-2;j<=2;j++){
   let x=j*3.059,u=r.rng(),color=j%2?0x45644d:0x79553b
   for(let k=0;k<2;k++){
     const a=x+(k?-.304:.014),b=-1.238-k*2.291
     marbleTable(q,a,b,.556,.733)
     for(let d of sides){
       caneChair(q,a+d*.828,b+.123*Math.sin(j+u),-d*(1.427+.19*Math.cos(k+j+d)),color,{left:d===1?.018:.447,right:d===1?.447:.018})
       setting(q,a+d*.273,.739,b,-d*R,false,{left:d<0?.36:.114,right:d<0?.114:.36,fall:d>0,run:.104})
     }
     if(j%2!==0||k===1)caneChair(q,a,b-.756,.075*Math.cos(j),color)
     flowers(q,a,.734,b,.749,j%2===0?0xc14a44:0xe6c0aa)
   }
   if(j%2===0)plantPot(q,x-1.396,0,-4.512,1.274)
 }
 for(let i=0;i<3;i++){
   const a=-.656-1.988*i
   if(q.coarse)q.box(0,h-.228,a,r.w,.083,.109,ivory,OAK)
   ivy(q,r.w-.426,h-.228,a+.047,.134,i)
 }
 for(let j of sides){
  q.local(j*(r.w*.5-.332),0,-r.depth*.483,[0,-j*R,0],()=>{
   if(q.detail===1){
    for(let i=-12;i<=12;i++)q.box(i*.194,h*.5,0,.031,h,.066,ivory,OAK)
    for(let k=0;k<12;k++)q.box(0,k*.205+.182,.046,4.871,.041,.046,ivory,OAK)
   }
   for(let k=0;k<4;k++)ivy(q,4.72,h-.487-k*.497,.131,.154,10*k+5)
  })
 }
}


function timberWall(q,x,z,w,h,red){
 const n=Math.ceil(w/.784),step=w/n
 if(q.detail===1){
  for(let j=0;j<n;j++){
   let a=x+step*(j+.5-n/2)
   panel(q,a,1.518,z+.071,step-.047,1.122,red?0x68331f:0x905434,0x55301f,.046)
   panel(q,a,1.518,z+.129,step-.198,.967,red?0x693723:0x794527,0x9a6843,.022)
  }
  for(let b of [.09,.795,.908,2.182,2.307,h-.18]){
    q.box(x,b,z+.14,w,.082,.155,red?0x53261a:0x623419,OAK)
    q.box(x,b+.043,z+.192,w,.023,.084,teak,OAK)
  }
 }
}
function banquette(q,x,z,w,c){
 if(q.coarse){
  q.box(x,.254,z,w,.403,.634,walnut,OAK)
  q.box(x,.728,z-.301,w,.881,.207,c,LEATHER)
  q.box(x,.43,z+.018,w,.176,.642,c,LEATHER)
  q.box(x,1.151,z-.288,w+.062,.105,.262,oak,OAK)
 }
 if(q.detail===1){
  let n=Math.round(w/.621)
  for(let j=0;j<n;j++){
   let u=x+w*(j+.5-n/2)/n
   q.ball(u,.862,z-.193,w/n*.527,.308,.122,c,LEATHER,12)
   q.ball(u,.472,z+.047,w/n*.536,.087,.342,c,LEATHER,12)
   for(let s of sides)for(let k of sides)q.ball(u+s*.102,.861+k*.076,z-.08,.012,.013,.012,gold,BRASS,7)
  }
  for(let s of sides){
   q.cyl(x+s*(w/2-.037),.639,z,.092,.776,c,LEATHER,11,[R,0,0])
   q.box(x+s*(w/2-.04),.383,z+.351,.099,.611,.111,walnut,OAK)
   q.ball(x+s*(w/2-.04),.657,z+.382,.054,.056,.057,gold,BRASS)
  }
  q.box(x,.261,z+.351,w,.074,.059,teak,OAK)
 }
}
function smokedGlass(q,x,z,wide,seed){
 let n=Math.ceil(wide/1.025)
 for(let j=0;j<n;j++){
  const a=x+(j+.5-n/2)*(wide/n)
  leaded(q,a,1.563,z+.266,wide/n-.126,1.331,walnut,true)
  if(q.detail===1){
   for(let k=0;k<4;k++){
    let col=[0x79a899,0xc79348,0x457067,0xa14c2e][(j+k+seed+16)%4]
    q.cyl(a,1.572,z+.5+k*.017,.301-.063*k,.037,col,ENAMEL,8,[R,0,.393])
   }
   q.torus(a,1.572,z+.589,.317,.018,gold,BRASS,null,16)
   q.box(a,1.571,z+.604,.032,.994,.041,bronze,BRASS)
  }
 }
}
export function smokingRoom(q,r){
 const z=-r.depth+.11,h=r.h
 let step=r.w/5
 for(let j=-2;j<=2;j++){
   const x=j*step
   timberWall(q,x,z,step,h,true)
   if(j===-1)fireplace(q,x,z+.361)
   else{
    smokedGlass(q,x,z,3.047,j)
    banquette(q,x,-4.613,3.328,0x84382a)
    for(let s of sides){
     q.local(x+s*1.723,0,-3.863,[0,-s*R,0],()=>banquette(q,0,0,1.621,0x793326))
    }
   }
   for(let s of sides){
    const a=x+s*1.909
    ledge(q,a,z+.274,.34,h,walnut,bronze)
    sconce(q,a,1.89,z+.468)
   }
   const rugColor=j%2===0?0x5c4231:0x6a4734
   rug(q,x,-2.621,4.364,4.003,rugColor)
   stand(q,x,-3.157,.656,.688,0x63321d)
   club(q,x+.858,-1.802,-2.36,0x76312a,2)
   club(q,x-.978,-1.657,2.184,0x7d3629,2)
   shadeLamp(q,x-.199,.689,-3.172,.407,0xdba366)
   if(q.detail===1){
     for(let k=0;k<4;k++){
      let angle=k*1.31
      const px=x+.221+.127*Math.cos(angle),pz=-3.062+.147*Math.sin(angle)
      portable(q,'card',px,.69+.001*k,pz,{left:.26,right:x+.714-px,width:.049,height:.003,mu:.057+.011*k,mass:.008,fall:true,run:.32},()=>
        decal(q,PLAYING,px,.69+.001*k,pz,.082,.115,[-R,0,angle+.342]))
     }
     q.cyl(x-.18,.714,-2.819,.073,.044,bronze,BRASS,14)
     q.torus(x-.18,.735,-2.819,.07,.011,gold,BRASS,[R,0,0],14)
     q.box(x+.237,.727,-3.496,.213,.072,.163,oak,OAK)
     q.box(x+.236,.765,-3.495,.176,.009,.128,bronze,BRASS)
     q.cyl(x-.399,.761,-3.403,.049,.141,0xad6133,CRYSTAL,12)
     q.torus(x-.399,.827,-3.403,.05,.005,silver,BRASS,[R,0,0])
     q.box(x,h-.285,-1.851,step,.142,.283,walnut,OAK)
   }
   if(j<2){
    let a=x+step*.5
    column(q,a,-1.844,h,.154,oak,bronze)
    q.local(a,0,-3.313,[0,R,0],()=>{
     if(q.coarse)q.box(0,.729,0,2.741,1.457,.083,walnut,OAK)
     if(q.detail===1){
      for(let j=-3;j<=3;j++)q.box(j*.355,1.819,0,.045,.71,.047,teak,OAK)
      q.box(0,2.179,0,2.723,.077,.132,teak,OAK)
     }
    })
   }
 }
}
export function lounge(q,r){
 let z=-r.depth+.111,step=r.w/7,h=r.h
 for(let j=-3;j<=3;j++){
   let x=j*step
   timberWall(q,x,z,step,h,false)
   if(!j){
    fireplace(q,x,z+.386,false)
    for(let s of sides)plantPot(q,x+1.936*s,0,-r.depth+1.112,1.684)
   }else if(j%2===0){
    arch(q,x,1.282,z+.23,2.492,2.326,oak)
    for(let s of sides)door(q,x+s*.578,z+.314,1.086,2.099,0x642f19,teak)
   }else{
    arch(q,x,1.467,z+.185,2.915,2.214,oak)
    for(let s of sides)leaded(q,x+s*.65,1.49,z+.263,1.201,1.404,oak)
    curtain(q,x,1.414,z+.521,2.944,1.755,0x69563e)
    settee(q,x,-4.891,2.675,0x305349,.036)
   }
   for(let s of sides)if(q.detail===1){
    panel(q,x+s*1.937,1.509,z+.242,.789,1.412,oak,walnut,.063)
    panel(q,x+s*1.937,1.478,z+.318,.637,1.184,walnut,teak,.021)
    sconce(q,x+s*1.937,1.884,z+.376)
   }
   if(j<3){
    const a=x+step*.5
    for(let s of sides)column(q,a+s*.147,-3.374,h,.099,walnut,teak)
    if(q.coarse)q.box(a,h*.5,-3.402,.419,h,.367,walnut,OAK)
    if(q.detail===1){
      panel(q,a,h*.512,-3.173,.334,h*.754,oak,teak,.032)
      q.box(a,h-.137,-3.374,.712,.264,.639,oak,OAK)
      q.box(a,h-.265,-3.374,.643,.044,.61,bronze,BRASS)
    }
   }
   let c=j===-1||j===2?0x815640:0x325749
   rug(q,x,-2.622,step-.474,3.877,0x3d5e51)
   club(q,x-1.293,-2.49,.967,c,0,1.084,{left:.664,right:.211,mu:.108})
   club(q,x+1.228,-2.466,-.927,c,0,1.058,{left:.14,right:.638,mu:.067,precise:!j})
   if(j%2!==0)club(q,x+.34,-1.119,-2.556,0x814c32,0,.996)
   stand(q,x,-2.492,.57,.734,0x78401e)
   shadeLamp(q,x-.133,.734,-2.573,.443,0xffcc79,{left:.296,right:.468,mu:.068})
   if(j%2===0)flowers(q,x+.152,.73,-2.426,.847,0xc54431,{left:.431,right:.474,mu:.077,fall:true,run:.097})
   else vesselCup(q,x+.164,.733,-2.328,false,{left:.634,right:.468,fall:true,mu:.069,run:.125})
   if(q.detail===1){
    q.box(x,h-.12,-3.373,step,.212,.213,oak,OAK)
    q.box(x,h-.276,-3.373,step,.056,.261,walnut,OAK)
    q.box(x,h-.15,-1.484,step,.185,.127,oak,OAK)
   }
 }
}
