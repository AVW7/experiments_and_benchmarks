import {portable} from './room-physics.js'
import {BULKHEAD,MATTE,LIGHT,WINDOW,LAMP,BRASS,OAK,PLANK,FABRIC,STEEL,TILE,CHINA,ENAMEL,WALL,MIRROR,LEAF,CARPET,CHECK,GLASS} from './paint.js'
import {R,sides,walnut,oak,cherry,ebony,teak,gold,bronze,plaster,enamel,ivory,linen,glass,silver,steel,iron,green,leather,velvet,pine,frame,panel,port,door,curtain,windowPane,canvasArt,column,pendant,sconce,rug,turned,plantPot} from './carpentry.js'
import {luxury,plant} from './rooms.js'
import {TAU} from './kit.js'
import {stairCentre} from './landing.js'
import {grandStair,dining,saloon,swimming} from './public-rooms.js'
import {chinaSet as washSet,wallSink,berthCabin} from './quarters.js'
import {bedding,cushion} from './linen.js'
import {decal,SUITCASE,LETTER} from './engraving.js'
import {helm,chartRoom,officersCabin} from './navigation.js'
import {postOffice} from './post.js'
import {machinery,cargo} from './works.js'
import {personalRoom,personalColours} from './stateroom.js'
function scheme(r){
 if(['parlour','stateroom','cabin'].includes(r.type))return personalColours(r)
 if(r.type==='chart'||r.type==='officer')return [0xead9bf,0x243646,0x926543,PLANK,0x422417]
 const i=r.id%5
 if(r.type==='tunnel')return [0x444447,0x353434,0x41423d,STEEL,0x69401a]
 if(plant(r))return [0x676864,0x42382c,0x4c5050,STEEL,0x85502a]
 if(['wash','galley','linen','pantry'].includes(r.type))return [0xdce0d3,0x496467,0xbcae8f,TILE,green]
 if(r.type==='pool')return [0xf1ebcf,0x7ca59e,0xcbc2a6,TILE,0x2d6a6e]
 if(r.type==='turkish')return [0x196a72,0xa85f34,0x8bb3bb,CHECK,0x397774]
 if(r.type==='dining')return [0xe3d5bc,0xbb9672,0xd8cda8,CHECK,0x67724c]
 if(r.type==='cafe')return [0xe2dbba,0x89a176,0x998966,CHECK,0x40836c]
 if(r.type==='smoking')return [0x69422a,0x4c2517,0x72382d,CARPET,0x532d20]
 if(r.type==='grand')return [0xb77539,walnut,0xf2dfbd,CHECK,0x7d5135]
 if(r.type==='reading'||r.type==='restaurant')return [0xf2e6cc,0xb99668,0x6b6944,CARPET,green]
 if(['bunks','mess','crew'].includes(r.type))return [[0xe1d7b7,0xddd4bd,0xc6c9b8,0xe1ded2,0xd3bc92][i],0x866040,0x85644c,PLANK,0x647468]
 if(r.type==='library')return [0xb78046,0x714326,0xa7865e,CHECK,0x42604b]
 if(r.type==='lounge')return [0x986442,0x713b20,0xab8d65,PLANK,0x214639]
 return [[0xc8ac82,0xc5bd9f,0xe4cda4,0xdcb999,0x9faaa1][i],[0x7a472d,0x63351e,0x855534,0x56291d,0x765436][i],0x997454,PLANK,[0x733126,0x485d52,0x8b7134,0x365962,0x87363c][i]]
}
// Match the deck camber along both sides of a ceiling. A single flat
// box spanning a long saloon can break through the floor of a short
// cabin above when the ship's sheer rises near the ends.
function horizontal(q,y,w,d,depth,c,kind,z=-d*.5){
 const n=Math.ceil(w/1.34)
 for(let j=0;j<n;j++){
   const lo=w*(j/n-.5),hi=w*((j+1)/n-.5)
   for(let s of sides){
     const h=y+depth*s*.5,a=z+d*.5,b=z-d*.5
     q.quad([lo,h,a],[hi,h,a],[hi,h,b],[lo,h,b],c,kind)
     const p=z+d*.5*s
     q.quad([lo,y-depth*.5,p],[hi,y-depth*.5,p],[hi,y+depth*.5,p],[lo,y+depth*.5,p],c,kind)
   }
 }
}
function stairOpening(q,r,y,t,c,k){
 let mid=stairCentre-r.cx,hw=r.w*.5,d=r.depth
 function part(a,b,back,front){
  q.local((a+b)*.5,0,0,[0,0,0],()=>horizontal(q,y,b-a,front-back,t,c,k,(front+back)*.5))
 }
 part(-hw,mid-3.369,-d,0)
 part(mid-1.773,mid+1.773,-d,0)
 part(mid+3.369,hw,-d,0)
 for(let s of sides){
   let a=mid+s*2.571-.798,b=a+1.596
   part(a,b,-d,-3.928)
   part(a,b,-.961,0)
   for(let x of [a,b])q.box(x,y,-2.444,.027,t,2.968,oak,OAK)
 }
}
function structure(q,r){
 let [paint,trim,floor,k,accent]=r.colors
 let {h,w,depth:d,type}=r,hw=w*.5,machine=plant(r)
 let tall=type==='grand',posh=luxury(r),berths=type==='bunks'||type==='crew'
 if(q.coarse){
   const landing=type==='gallery'&&r.d===6
   if(landing||tall)stairOpening(q,r,-.062,.126,floor,k)
   else horizontal(q,-.062,w,d,.126,floor,k)
   if(landing||type==='reception')stairOpening(q,r,h+.05,.104,0xdfc597,MATTE)
   else horizontal(q,h+.05,w,d,.104,machine?0x393739:0xe7d7b8,machine?STEEL:MATTE)
   horizontal(q,-.074,w,.10,.134,machine?0x6d5447:trim,OAK,.016)
   q.box(0,h*.5,-d,w,h,.105,paint,machine?BULKHEAD:!berths&&r.d>4?WALL:MATTE)
   if(!machine&&!berths){
    q.box(0,.4,-d+.065,w,.8,.046,trim,OAK)
    q.box(0,.84,-d+.092,w,.093,.07,accent,OAK)
   }
   for(let s of sides){
    q.box(s*(hw-.048),h*.5,-d*.5,.096,h,d,machine?0x514d48:paint,machine?BULKHEAD:MATTE)
    q.box(s*(hw-.054),h*.5,.003,.12,h,.13,machine?0x796654:trim,machine?STEEL:OAK)
   }
 }
 if(q.detail===1){
   q.box(0,.097,-d+.135,w,.195,.098,trim,OAK)
   for(let s of sides){
    q.box(s*(hw-.124),.091,-d/2,.12,.18,d,trim,OAK)
    for(let [yy,ww] of [[h-.086,.14],[h-.167,.08],[h-.214,.04]]){
      q.box(s*(hw-.131),yy,-d/2,ww,ww,d,machine?iron:plaster,machine?STEEL:MATTE)
    }
   }
   for(let [yy,b,a] of [[h-.052,.1,.24],[h-.135,.084,.19],[h-.2,.051,.12]]){
     q.box(0,yy,-d+a*.5,w,b,a,machine?metalColor(r):posh?plaster:trim,machine?STEEL:OAK)
   }
   if(!machine&&!berths&&!['pool','turkish','galley','wash'].includes(type)){
     let n=Math.round(w/.88),step=(w-.24)/n
     for(let j=0;j<n;j++){
      let x=-hw+.12+step*(j+.5)
      panel(q,x,.49,-d+.095,step-.072,.525,trim,posh?teak:oak,.022,.019)
      if(posh&&!tall){
        q.box(x-step*.5,h*.656,-d+.057,.041,h*.53,.08,trim,OAK)
        q.box(x,h-.34,-d+.096,step,.043,.084,trim,OAK)
      }
     }
     q.box(0,.89,-d+.111,w,.051,.108,teak,OAK)
   }
 }
 if(machine||berths)return
 const n=Math.max(1,Math.round(w/r.spacing))
 if(!['grand','wheel','chart','stair','turkish'].includes(type))for(let i=0;i<n;i++){
    let x=(i-(n-1)*.5)*r.spacing
    if((type==='gallery'&&r.d===6||type==='reception')&&Math.abs(x+r.cx-stairCentre)<3.69)continue
    pendant(q,x,h,-Math.min(d*.48,2.16),posh?.208:.145,posh?.43:.295,posh?1:0)
    if(posh){
     sconce(q,x,h*.68,-d+.17)
     if(q.detail===1){
      q.box(x,h-.07,-d*.5,.105,.14,d,plaster,MATTE)
      for(let z=-d+1;z<0;z+=2.25)q.box(x,h-.069,z,Math.min(r.spacing,2*(hw-Math.abs(x))),.13,.11,plaster,MATTE)
     }
    }
 }
}
function metalColor(){return 0x797972}
export function dresser(q,x,z,w=1.14,h=.81,mirror=false){
 if(q.coarse){
  q.box(x,h*.5,z,w,h,.58,walnut,OAK)
  q.box(x,h,z,w+.085,.08,.65,mirror?ivory:oak,mirror?CHINA:OAK)
  if(mirror)q.box(x,h+.58,z-.21,w*.87,.93,.085,0x928a71,MIRROR)
 }
 if(q.detail!==1)return
 if(mirror)frame(q,x,h+.58,z-.13,w*.87,.93,bronze,.043)
 for(let i=0;i<3;i++){
  panel(q,x,h*(i+.53)/3,z+.304,w-.076,h*.29,oak,walnut,.025,.05)
  for(let j of sides)q.ball(x+j*w*.28,h*(i+.53)/3,z+.366,.039,.035,.036,gold,BRASS,6)
 }
}
function bed(q,x,y,z,w=1.16,l=2.14,c=0x765038){
 bedding(q,x,y,z,w,l,c)
 if(q.coarse){
  q.box(x,y+.37,z,w+.08,.163,l,walnut,OAK)
  q.box(x,y+.55,z-l*.51,w+.1,1.05,.09,oak,OAK)
  for(let j of sides)q.box(x+j*w*.49,y+.165,z+l*.49,.076,.326,.075,bronze,BRASS)
 }
 if(q.detail!==1)return
 for(let a of sides){
   for(let b of sides){
     let xx=x+a*w*.49,zz=z+b*l*.49
     q.cyl(xx,y+.45,zz,.044,.9,bronze,BRASS,9)
     q.ball(xx,y+.93,zz,.064,.068,.064,gold,BRASS,10)
     for(let h of [.106,.298,.819])q.cyl(xx,y+h,zz,.053,.042,gold,BRASS,9)
   }
   q.box(x,y+.838,z+a*l*.49,w,.063,.048,oak,OAK)
   q.box(x,y+.377,z+a*l*.499,w,.021,.024,bronze,BRASS)
 }
 for(let k=-3;k<=3;k++){
   let xx=x+k*w*.124
   q.cyl(xx,y+.636,z+l*.49,.014,.408,gold,BRASS,8)
   q.ball(xx,y+.745,z+l*.49,.033,.043,.033,bronze,BRASS,7)
 }
 frame(q,x,y+.666,z-l*.48,w*.82,.543,bronze)
}
function trunk(q,x,y,z,w=.91,d=.53,c=cherry){
 if(q.coarse)q.box(x,y+.215,z,w,.43,d,c,OAK)
 if(q.detail!==1)return
 q.box(x,y+.35,z,w+.013,.026,d+.013,ebony,ENAMEL)
 for(let side of sides){
   q.box(x+w*.34*side,y+.221,z,.049,.446,d+.026,leather,FABRIC)
   q.box(x+w*.34*side,y+.292,z+d*.5+.023,.059,.133,.021,bronze,BRASS)
 }
 q.box(x,y+.25,z+d*.5+.018,w*.21,.04,.069,ebony,OAK)
 q.box(x,y+.305,z+d*.5+.024,.065,.067,.038,gold,BRASS)
}
function suite(q,r){
 const {w,h,depth:d,id,colors:[,trim,,,accent]}=r,y=-d+.09
 windowPane(q,2.12,1.58,y,1.04,1.15,trim,accent)
 door(q,-2.87,y,.92,h-.36,walnut,oak)
 bed(q,2.12,0,-d*.57,1.75,2.13,accent)
 dresser(q,.3,y+.37,1.03,.846,true);washSet(q,.3,.886,y+.41)
 canvasArt(q,-1.49,1.96,y+.12,.82,.58,id)
 rug(q,-.57,-1.54,3.1,1.78,accent)
 q.loose(.65,w*.5-2.12-.784,3,()=>trunk(q,2.12,0,-d*.57+1.62,1.09,.51,leather),[2.12,-d*.57+1.62,.569,.595])
 if(q.detail===1){
   q.box(-w*.455,h*.447,-1.93,.28,h*.894,1.18,trim,OAK)
   for(let j=0;j<3;j++)q.box(-w*.457,.51+j*.52,-1.33,.22,.46,.015,oak,OAK)
 }
 settee(q,-2.12,-1.75,1.92,accent)
 stand(q,-.51,-1.72,.53)
 shadeLamp(q,-.51,.69,-1.72,.35,0xffcc79,{left:.25,right:.562,fall:true,mu:.1388,precise:true,run:.492})
 r.readingLight=[-.51,1.04,-1.72,1.52]
 plantPot(q,-3.56,0,-1.18)
 sconce(q,3.19,1.8,y+.2)
}
export function sideChair(q,x,z,c=green,a=0,s=1,light=false){
 portable(q,'chair',x,0,z,{left:.17,right:.17,mu:.109,width:.28,height:1.06,rest:.205,density:.63,mass:6},()=>{
   q.local(x,0,z,[0,a,0],()=>{
    if(q.coarse){
     q.box(0,.473,0,.49,.116,.467,c,FABRIC)
     for(let s of sides)for(let t of sides)q.box(s*.194,.218,t*.181,.028,.431,.028,walnut,OAK)
     q.box(0,.774,-.216,.414,.463,.062,walnut,OAK,[-.096,0,0])
    }
    if(q.detail===1){
     for(let i of sides){
      for(let j of sides)turned(q,i*.194,0,j*.181,.462,.025)
      q.rod([i*.204,.493,-.191],[i*.204,1.035,-.256],.027,walnut,OAK)
      q.box(i*.193,.179,0,.029,.042,.39,oak,OAK)
     }
     q.box(0,.42,0,.496,.073,.475,walnut,OAK)
     q.box(0,.788,-.177,.307,.286,.056,c,FABRIC,[-.09,0,0])
     q.box(0,1.013,-.259,.469,.077,.075,oak,OAK)
    }
    if(q.macro){
     for(let j=-1;j<=1;j++)q.ball(j*.079,.778,-.144,.012,.012,.01,gold,BRASS,6)
    }
   },s)
 })
}
export function settee(q,x,z,w,c,angle=0){
 q.local(x,0,z,[0,angle,0],()=>{
  if(q.coarse){
   q.box(0,.256,0,w,.372,.712,c,FABRIC)
   for(let s of sides)for(let t of sides)q.box(s*(w*.5-.083),.064,t*.273,.071,.126,.071,walnut,OAK)
   q.box(0,.639,-.32,w,.668,.218,c,FABRIC,[-.099,0,0])
   for(let s of sides)q.box(s*(w*.5-.091),.499,0,.18,.322,.784,c,FABRIC)
  }
  if(q.detail===1){
   let n=Math.max(1,Math.round(w/.61))
   for(let j=0;j<n;j++){
    let cx=w*((j+.5)/n-.5)
    q.ball(cx,.425,.043,w/(n*1.89),.116,.344,c,FABRIC,10)
    q.ball(cx,.685,-.19,w/(n*1.88),.314,.12,c,FABRIC,10)
    q.ball(cx,.725,-.073,.019,.019,.014,gold,BRASS,6)
   }
   q.box(0,.12,0,w+.02,.089,.812,walnut,OAK)
   q.box(0,.973,-.36,w+.03,.067,.206,oak,OAK)
   for(let a of sides){
    q.cyl(a*(w*.5-.083),.639,0,.114,.793,c,FABRIC,10,[R,0,0])
    for(let b of sides)q.cyl(a*(w*.5-.083),.081,b*.273,.062,.162,walnut,OAK,7)
   }
  }
 })
}
export function stand(q,x,z,r=.49,h=.69,c=walnut){
 if(q.coarse){
  q.cyl(x,h-.033,z,r,.065,c,OAK,12)
  q.cyl(x,h*.45,z,.066,h*.91,c,OAK,7)
 }
 if(q.detail===1){
  q.cyl(x,.069,z,r*.55,.092,c,OAK,10,null,.59)
  q.ball(x,h*.57,z,.106,.111,.106,c,OAK,9)
  q.cyl(x,h-.069,z,r*.96,.023,gold,BRASS,16)
  for(let i of sides)for(let j of sides)q.rod([x,.17,z],[x+i*r*.49,.026,z+j*r*.49],.038,c,OAK)
 }
}
export function shadeLamp(q,x,y,z,h=.42,c=0xffcc79,travel){
 portable(q,'lamp',x,y,z,{width:.23*h,height:1.29*h,rest:.39*h,mass:1.79,mu:.088,
   left:.13,right:.14,source:true,...travel},()=>{
   if(q.coarse){
    q.cyl(x,y+h*.48,z,.024,h*.96,gold,BRASS,6)
    q.cyl(x,y+h,z,h*.42,h*.44,c,LIGHT,9,null,.64)
   }
   if(q.detail===1){
    q.cyl(x,y+.02,z,h*.227,.038,gold,BRASS)
    q.ball(x,y+h*.42,z,.049,.094,.049,gold,BRASS)
    q.cyl(x,y+h*.77,z,h*.44,.021,bronze,BRASS)
    q.ball(x,y+h*1.27,z,.026,.034,.026,gold,BRASS)
   }
 })
}
function steerage(q,r){
 const {w,depth:d,id,type}=r,z=-d+.098
 if(d<2.8){cargo(q,r);return}
 berthCabin(q,r)
 if(type==='crew'){
   port(q,0,1.649,z,.237)
   dresser(q,0,z+.36,.924,.76);washSet(q,0,.8,z+.367)
 }else wallSink(q,r.h,z)
 // Luggage remains in front of the ladder, even in a short room.
 if(d>3.21)q.loose(w*.68-.591,w*.32-.591,2,()=>trunk(q,w*.18,0,-.449,.761,.422,id%2?leather:0x8c5c35),[w*.18,-.449,.405,.53])
}
// The service companionways are interrupted at a raised landing.
// The rear passage continues beyond this cut, leaving a proper door
// opening beneath the intact saloon floor instead of a blocked flight.
function companionway(q,r){
 const {h,w,depth:d}=r,fine=r.d>=5,back=-d+.13
 const n=Math.max(2,Math.round((h-1.951)/.174))
 const rise=(h-1.951)/n,up=rise*n,tread=.313,run=n*tread
 const base=-Math.max(.674,(d-run-1.29)*.65),edge=base-run,wide=fine?.969:.849
 const post=wide-.074,light=fine?0xf4d899:0xfbd99d
 const c=fine?walnut:0x74402f
 if(q.coarse){
   q.box(0,up*.5,(edge+back)*.5,wide*2,up,edge-back,c,OAK)
   q.box(0,up-.033,(edge+back)*.5,wide*2+.041,.077,edge-back,oak,OAK)
   q.box(0,up+.912,back,2.37,1.849,.135,0x613820,OAK)
 }
 q.local(0,up,0,[0,0,0],()=>door(q,0,back+.097,1.094,1.736,c,teak))
 if(q.detail===1){
   q.box(0,up+.953,back+.287,.656,.717,.046,0x192935,GLASS)
   frame(q,0,up+.953,back+.317,.669,.718,bronze,.035)
   q.box(0,up+.956,back+.319,.023,.712,.036,oak,OAK)
   q.box(0,up+.955,back+.319,.649,.027,.036,oak,OAK)
   q.box(0,up+.022,edge-.515,1.208,.027,.768,0x643324,CARPET)
 }
 for(const side of sides){
   const x=post*side
   const dx=side*(w*.5+wide)*.5
   door(q,dx,back,.895,Math.min(h-.29,2.164))
   onWall(q,side,w,-d*.445,()=>canvasArt(q,0,h*.581,.038,1.035,.642,r.id))
   if(q.coarse){
     q.rod([x,.865,base],[x,.865+up,edge],.049,c,OAK,9)
     q.rod([x,.865+up,edge],[x,.865+up,back+.256],.049,c,OAK,9)
     q.box(x,.435,base,.152,.871,.153,c,OAK)
     q.box(x,(up+.872)*.5,edge,.137,up+.872,.137,c,OAK)
     q.ball(x,.998,base,.097,.142,.099,light,LIGHT,8)
   }
   if(q.detail===1){
     for(let z of [base,edge]){
       const y=z===base?0:up
       for(let v of [.105,.682,.81,.86])q.box(x,y+v,z,.176,.041,.176,v===.81?bronze:oak,v===.81?BRASS:OAK)
       q.box(x,y+.374,z+.073,.09,.438,.026,teak,OAK)
       if(z===edge)q.ball(x,y+.943,z,.084,.103,.084,bronze,BRASS,8)
       else{
         q.cyl(x,1.132,z,.069,.036,bronze,BRASS,8,null,.482)
         q.cyl(x,.891,z,.087,.036,gold,BRASS,8)
         for(let ang of [0,R])q.torus(x,1.,z,.101,.007,bronze,BRASS,[0,ang,0],14,4)
       }
     }
     const fill=back+.317
     for(let z=edge-.213;z>fill;z-=.235)turned(q,x,up,z,.873,.021,oak)
     sconce(q,side*1.039,h-.68,back+.14)
   }
 }
 for(let k=0;k<n;k++){
    let y=rise*(k+1),z=base-(k+.5)*tread
    if(q.coarse){
      q.box(0,y*.5,z,wide*2,y,tread,c,OAK)
      q.box(0,y-.021,z+.008,wide*2+.023,.045,tread+.019,oak,OAK)
    }
    if(q.detail===1){
      q.box(0,y+.011,z,1.172,.021,tread+.012,fine?0x7e2723:0x674132,CARPET)
      q.box(0,y-rise*.5,z+tread*.5+.023,1.172,rise,.019,fine?0x7e2723:0x674132,CARPET)
      q.rod([-.648,y+.024,z-tread*.426],[.648,y+.024,z-tread*.426],.014,gold,BRASS,7)
      for(let s of sides){
        turned(q,post*s,y,z,.865-rise*.5,.025,c)
        q.box(s*.532,y+.024,z,.021,.008,tread,gold,BRASS)
      }
    }
 }
}
function onWall(q,s,w,z,draw){q.local(s*(w*.5-.112),0,z,[0,-s*R,0],draw)}
function service(q,r){
 let {w,h,depth:d,type}=r,z=-d+.17,hw=w*.5
 if(d<2.6){cargo(q,r);return}
 if(type==='wash'){
  for(let x=-hw+.84;x<hw-.61;x+=1.26){
   dresser(q,x,z+.27,1,.77,true);washSet(q,x,.821,z+.24)
   if(q.detail===1)q.box(x,.846,z+.14,.72,.043,.5,enamel,CHINA)
  }
  for(let x=-hw+1;x<hw-.6;x+=2){
   if(q.coarse)q.box(x,.253,-1.39,1.6,.47,.7,enamel,CHINA)
   if(q.detail===1){
    q.box(x,.48,-1.39,1.49,.05,.61,0x827965,CHINA)
    q.cyl(x-.61,.52,-1.46,.032,.471,gold,BRASS)
    q.box(x-.56,.75,-1.46,.138,.06,.056,gold,BRASS)
   }
  }
  return
 }
 if(type==='stair')return companionway(q,r)
 if(['pantry','galley'].includes(type)){
   if(q.coarse){
    q.box(0,.44,z+.37,w-.3,.89,.76,steel,STEEL)
    q.box(0,2.11,z+.46,w-.37,.29,1.04,0x605952,STEEL)
    q.box(0,.852,-1.35,w*.62,.108,.94,silver,STEEL)
    for(let x of sides)for(let j of sides)q.box(x*w*.272,.41,-1.35+j*.39,.073,.81,.076,steel,STEEL)
   }
   if(q.detail===1){
    for(let x=-hw+.55;x<hw-.42;x+=.72){
      q.cyl(x,1.061,z+.44,.201,.314,0xad5125,BRASS,10)
      q.cyl(x,1.229,z+.44,.227,.035,silver,STEEL)
      q.cyl(x,1.27,z+.44,.052,.076,ebony,OAK)
      panel(q,x,.464,z+.81,.574,.552,iron,steel,.057)
      q.cyl(x,1.77,z+.174,.158,.063,0x9b431b,BRASS,10,[R,0,0])
      q.box(x,1.965,z+.18,.048,.235,.04,bronze,BRASS)
      if(Math.abs(x)<w*.275){
       q.box(x,.934,-1.29,.59,.06,.49,teak,OAK)
       q.ball(x,.99,-1.26,.19,.077,.107,0xd59a52,MATTE)
      }
    }
   }
   return
 }
 for(let x=-hw+.73;x<hw-.52;x+=1.25){
   if(q.coarse)q.box(x,1.1,z+.34,1.225,2.2,.64,oak,OAK)
   if(q.detail===1)for(let k=0;k<5;k++){
    q.box(x,.24+.4*k,z+.63,1.161,.36,.32,walnut,OAK)
    for(let b of sides)for(let u=0;u<3;u++)q.box(x+b*.279,.164+.4*k+u*.085,z+.73,.477,.071,.44,(u+k)%3?enamel:0xc1b397,FABRIC)
   }
 }
 for(let x=-hw+.9;x<hw-.56;x+=1.38)trunk(q,x,0,-1.14,1.18,.69,r.id%2?cherry:0x4e5236)
}
export function space(q,r){
 r.colors=scheme(r)
 structure(q,r)
 switch(r.type){
 case 'grand':return grandStair(q,r)
 case 'dining':case 'restaurant':case 'second':case 'mess':case 'cafe':return dining(q,r)
 case 'reading':case 'lounge':case 'reception':case 'library':case 'gallery':case 'smoking':case 'verandah':return saloon(q,r)
 case 'pool':case 'turkish':return swimming(q,r)
 case 'wheel':return helm(q,r)
 case 'chart':return chartRoom(q,r)
 case 'officer':return officersCabin(q,r)
 case 'bunks':case 'crew':return steerage(q,r)
 case 'parlour':case 'stateroom':case 'cabin':return personalRoom(q,r)
 case 'suite':return suite(q,r)
 case 'boiler':case 'engine':case 'turbine':case 'electric':return machinery(q,r)
 case 'post':return postOffice(q,r)
 case 'tunnel':case 'mail':case 'cargo':case 'peak':case 'cold':case 'store':return cargo(q,r)
 default:return service(q,r)
 }
}
