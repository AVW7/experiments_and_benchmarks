import {portable} from './room-physics.js'
import {TAU} from './kit.js'
import {BRASS,OAK,LIGHT,FABRIC,TILE,ENAMEL,CHINA,SILVER,JACQUARD,GLASS,STEEL,MATTE,WATER,MARBLE} from './paint.js'
import {R,sides,walnut,oak,teak,gold,bronze,plaster,enamel,ivory,linen,silver,frame,port,plantPot} from './carpentry.js'
import {decal,DAMASK,CLOCK} from './engraving.js'
import {cushion} from './linen.js'

const cedar=0x723220,mahogany=0x4e2619,sky=0x8cb4b6,sea=0x16676e,cord=0xc4a366
function capital(q,x,z,h){
 if(q.coarse){
   q.box(x,h*.5,z,.184,h,.202,cedar,OAK)
   q.box(x,.279,z,.337,.558,.34,cedar,OAK)
   q.box(x,h-.236,z,.324,.482,.323,cedar,OAK)
 }
 if(q.detail!==1)return
 for(let [y,w,b,c] of [[.049,.389,.098,mahogany],[.129,.355,.04,teak],[.546,.382,.094,mahogany],[.617,.291,.039,bronze],[.716,.224,.04,teak],[h-.558,.249,.037,bronze],[h-.506,.314,.06,teak],[h-.396,.362,.039,bronze],[h-.321,.408,.086,cedar]]){
   q.box(x,y,z,w,b,w,c,c===bronze?BRASS:OAK)
 }
 for(let s of sides){
   q.box(x+s*.065,1.26,z+.1,.018,1.094,.018,teak,OAK)
   q.box(x+s*.092,1.26,z,.018,1.094,.135,oak,OAK)
 }
 for(let i=-4;i<=4;i++)q.box(x,1.269+i*.111,z+.114,.05,.05,.025,cord,BRASS,[0,0,.7854])
 frame(q,x,.329,z+.178,.229,.296,teak,.021)
}
// Shape the pierced arches under the transverse beams from a set of
// tapered wooden spandrels. The flat face, soffit and inlay share a curve.
function arcade(q,x,z,w,h){
 if(q.coarse){
   q.box(x,h-.141,z,w,.286,.25,mahogany,OAK)
   return
 }
 if(q.detail!==1)return
 q.box(x,h-.247,z+.128,w,.087,.057,oak,OAK)
 q.box(x,h-.158,z+.126,w,.018,.043,gold,BRASS)
 const a=(w-.198)*.5
 for(let s of sides){
  let last
  for(let i=0;i<=13;i++){
    let t=i/13,xx=x+s*a*(1-Math.cos(t*Math.PI*.5))
    let y=h-.296-.48*(1-Math.cos(t*Math.PI*.5))**1.6-.018*Math.sin(4*Math.PI*t)*t
    if(last){
      let [px,py]=last
      q.quad([px,h-.221,z+.095],[xx,h-.221,z+.095],[xx,y,z+.095],[px,py,z+.095],cedar,OAK)
      q.quad([px,py,z+.095],[xx,y,z+.095],[xx,y,z-.096],[px,py,z-.096],mahogany,OAK)
      q.rod([px,py,z+.116],[xx,y,z+.116],.026,teak,OAK,5)
      q.rod([px,py+.05,z+.116],[xx,y+.05,z+.116],.009,gold,BRASS,4)
    }
    last=[xx,y]
  }
  for(let j=0;j<4;j++){
    let fx=x+s*(a-.165-j*.141),fy=h-.397-j*-.012
    q.box(fx,fy,z+.11,.077,.077,.027,teak,OAK,[0,0,.7854])
    q.box(fx,fy,z+.127,.039,.039,.015,sea,ENAMEL,[0,0,.7854])
  }
 }
}
function lamp(q,x,h,z){
 portable(q,'pendant',x,h,z,{length:.45,limit:.48,height:.45},()=>{
   const y=h-.411
   if(q.coarse){
     q.cyl(x,h-.081,z,.027,.163,bronze,BRASS,8)
     q.cyl(x,y+.192,z,.14,.156,bronze,BRASS,8,null,.28)
     q.cyl(x,y,z,.123,.234,0xffce83,LIGHT,8)
     q.cyl(x,y-.17,z,.056,.125,bronze,BRASS,8,null,2.4)
   }
   if(q.detail!==1)return
   for(let i=0;i<8;i++){
     let a=i*TAU/8,lx=x+.124*Math.sin(a),lz=z+.124*Math.cos(a)
     q.cyl(lx,y,lz,.011,.249,bronze,BRASS,5)
     q.ball(lx,y-.144,lz,.014,.034,.014,gold,BRASS,6)
   }
   for(let s of sides)q.cyl(x,y+.116*s,z,.151,.038,gold,BRASS,8)
   q.ball(x,y-.263,z,.047,.062,.047,bronze,BRASS,8)
 })
}
function mashrabiya(q,x,y,z,w,h){
 if(q.coarse)q.box(x,y,z,w,h,.083,0x152731,GLASS)
 if(q.detail!==1)return
 frame(q,x,y,z+.062,w,h,oak,.08)
 frame(q,x,y,z+.083,w-.129,h-.133,cord,.021)
 for(let s of sides)for(let i=-6;i<=6;i++){
   let b=i*.168,u=w*.5-.075,v=h*.5-.07,lo=Math.max(-u,-v-b),hi=Math.min(u,v-b)
   if(lo<hi)q.rod([x+s*lo,y+b+lo,z+.097],[x+s*hi,y+b+hi,z+.097],.013,teak,OAK,4)
 }
 for(let s of sides)q.box(x+s*w*.236,y,z+.125,.036,h,.04,oak,OAK)
}
function daybed(q,x,z,color,k){
 if(q.coarse){
   q.box(x,.285,z,2.322,.211,.908,mahogany,OAK)
   cushion(q,x,.463,z,2.228,.166,.843,color,JACQUARD,null,false)
   for(let s of sides){
    q.box(x+s*1.143,.487,z,.102,.59,.886,cedar,OAK)
    for(let t of sides)q.box(x+s*1.106,.131,z+t*.353,.107,.262,.116,mahogany,OAK)
   }
 }
 if(q.detail!==1)return
 for(let s of sides){
   q.cyl(x+s*.953,.681,z,.15,.822,color,JACQUARD,14,[R,0,0])
   q.torus(x+s*.953,.681,z+.407,.127,.014,cord,FABRIC,null,14)
   q.ball(x+s*.953,.681,z+.417,.049,.049,.025,cord,FABRIC,8)
   for(let t of sides){
    q.cyl(x+s*1.147,.62,z+t*.416,.052,.448,cedar,OAK,9)
    q.ball(x+s*1.147,.854,z+t*.416,.066,.097,.066,teak,OAK,9)
   }
 }
 for(let j=-4;j<=4;j++){
   q.box(x+j*.23,.297,z+.46,.121,.121,.029,teak,OAK,[0,0,.7854])
   q.box(x+j*.23,.297,z+.479,.063,.063,.019,sky,ENAMEL,[0,0,.7854])
 }
 q.box(x,.412,z+.426,2.229,.029,.036,cord,FABRIC)
 cushion(q,x-.598,.741,z-.092,.511,.495,.193,k%2?0xc48645:0x427377,JACQUARD,[-.34,0,.23])
 for(let i=0;i<2;i++){
  cushion(q,x+.42,.585+i*.075,z+.054,.476,.076,.366,linen,FABRIC,[0,.026*i,0],false)
  q.box(x+.59,.625+.076*i,z+.054,.025,.006,.354,sky,FABRIC)
 }
}
function teaStand(q,x,z,style){
 if(q.coarse){
   q.cyl(x,.456,z,.361,.091,cedar,OAK,8)
   q.cyl(x,.516,z,.362,.036,gold,BRASS,8)
   for(let j=0;j<4;j++)q.box(x+.206*(j&1?1:-1),.214,z+.206*(j&2?1:-1),.054,.419,.054,mahogany,OAK)
 }
 if(q.detail!==1)return
 for(let j=0;j<8;j++){
  let a=(j+.5)*TAU/8
  q.local(x+.299*Math.sin(a),0,z+.299*Math.cos(a),[0,a,0],()=>{
   q.box(0,.376,0,.265,.107,.043,cedar,OAK)
   q.box(0,.373,.025,.056,.056,.022,cord,BRASS,[0,0,.7854])
   for(let s of sides)q.rod([s*.026,.347,0],[s*.115,.229,0],.019,cedar,OAK)
  })
 }
 q.cyl(x,.542,z,.315,.017,bronze,BRASS,22)
 q.torus(x,.553,z,.311,.012,gold,BRASS,[R,0,0],24)
 if(style){
  q.cyl(x-.065,.574,z,.078,.047,bronze,BRASS)
  q.ball(x-.065,.665,z,.105,.097,.106,gold,BRASS,12)
  q.cyl(x-.065,.757,z,.068,.094,gold,BRASS,12,null,.72)
  q.ball(x-.065,.818,z,.064,.042,.064,bronze,BRASS)
  q.ball(x-.065,.876,z,.019,.039,.019,gold,BRASS)
  q.torus(x-.168,.705,z,.076,.012,gold,BRASS)
  q.chain([[x,.648,z],[x+.061,.687,z],[x+.101,.773,z],[x+.136,.781,z]],.018,gold,BRASS,7)
  q.cyl(x+.131,.597,z+.123,.039,.092,ivory,CHINA,12,null,1.26)
  q.cyl(x+.131,.64,z+.123,.04,.009,walnut,ENAMEL,12)
 }else for(let j of sides)q.cyl(x+.084*j,.653,z,.08,.2,sky,GLASS,10,null,1.092)
}
export function coolingRoom(q,r){
 let {w,h,depth:d}=r
 const step=w/5,wall=-d+.199
 for(let j=-2;j<=2;j++){
   let x=j*step
   if(q.coarse)q.box(x,1.22,wall,step,2.445,.083,sea,TILE)
   if(q.detail===1){
     for(let k=-1;k<=1;k++)for(let l=0;l<2;l++)decal(q,DAMASK,x+step*k/3,.606+l*1.156,wall+.043,step/3,1.157)
     q.box(x,h-.122,wall+.072,step,.231,.25,mahogany,OAK)
     q.box(x,h-.255,wall+.145,step,.036,.15,gold,BRASS)
     for(let pos of [-1,0,1])q.box(x,h-.063,-2.16+pos*1.625,step,.122,.094,cedar,OAK)
     for(let k=-2;k<=2;k++){
       let u=x+k*step/5
       q.box(u,h-.011,-d/2,step/5,.056,d,oak,OAK)
       if(j!==-2||k!==-2)q.box(u-step/10,h-.061,-d/2,.049,.101,d,mahogany,OAK)
     }
   }
   mashrabiya(q,x,1.486,wall+.099,1.39,1.252)
   arcade(q,x,-3.214,step,h)
   daybed(q,x,-4.061,j===0?0x983531:0x8c4229,Math.abs(j))
   lamp(q,x,h,-2.16)
   teaStand(q,x-.223,-2.068,j%2===0)
   if(j<2){
     capital(q,x+step/2,-3.214,h)
     if(q.detail===1)q.box(x+step/2,h-.112,-2.812,.219,.209,5.607,cedar,OAK)
     if(j%2===0)plantPot(q,x+step/2-.032,0,-1.206,1.365)
     else q.local(x+step/2,0,-4.35,[0,R+.121,0],()=>{
       mashrabiya(q,0,1.064,0,1.438,1.687)
       if(q.detail===1)for(let s of sides)q.box(s*.687,.171,.018,.094,.342,.071,cedar,OAK)
     })
   }
 }
}

// Low ceramic coping, a walk around the sides and two pairs of curved
// grab rails. Water is its own mesh inside the well. The vertex shader
// keeps it level against the changing trim and limits it at the rim.
export function swimmingBath(q,r){
 const {w,h,depth:d}=r
 const z=-2.913,edge=.755,sill=.15
 if(q.coarse){
   q.box(0,sill*.5,z,13.56,sill,3.964,0x76abb0,TILE)
   for(let s of sides){
    q.box(0,.356,z+1.997*s,13.86,.698,.25,sky,TILE)
    q.box(0,.686,z+2.12*s,13.81,.088,.042,sea,ENAMEL)
    q.box(0,edge-.057,z+2.008*s,13.826,.114,.298,enamel,TILE)
    q.box(s*7.45,.357,z,1.46,.708,4.296,sky,TILE)
    q.box(s*7.455,.711,z,1.48,.088,4.255,enamel,TILE)
   }
   q.box(0,.336,-d+.593,13.86,.657,1.114,enamel,TILE)
   // Extend just under the inner faces to avoid a hairline opening.
   for(let j=0;j<56;j++){
     let u=13.49*(j/56-.5),v=u+13.49/56
     for(let k=0;k<12;k++){
      let a=z+3.804*(k/12-.5),b=a+3.804/12
      q.quad([u,.586,a],[u,.586,b],[v,.586,b],[v,.586,a],0x24929f,WATER)
     }
   }
 }
 for(let i=-4;i<=4;i++)port(q,i*1.64,1.724,-d+.142,.225)
 if(q.detail!==1)return
 const rod=(a,b,r=.024)=>q.rod(a,b,r,silver,SILVER,8)
 for(let s of sides){
   const x=s*6.86
   for(let u of [z-.392,z+.392]){
     q.rod([x-.496*s,.173,u],[x-.496*s,1.19,u],.029,silver,SILVER,10)
     q.rod([x+.496*s,edge,u],[x+.496*s,1.19,u],.029,silver,SILVER,10)
     let prev
     for(let m=0;m<=14;m++){
       let a=m*Math.PI/14,p=[x+.496*s*Math.cos(a),1.19+.549*Math.sin(a),u]
       if(prev)rod(prev,p,.031)
       prev=p
     }
     q.cyl(x+.496*s,edge+.015,u,.081,.055,bronze,BRASS)
   }
   for(let j=0;j<3;j++){
      q.box(x-.496*s,.293+j*.268,z,.154,.046,.791,teak,OAK)
      q.box(s*(7.66-j*.126),.121+j*.248,-.46,1.06-.251*j,.25,.93,enamel,TILE)
      q.box(s*(8.172-.251*j),.239+j*.248,-.46,.061,.031,.938,sea,TILE)
   }
   for(let u of [z-1.651,z+1.655]){
     rod([s*7.33,edge,u],[s*7.33,1.54,u])
     rod([s*7.33,1.54,u],[s*8.548,1.54,u])
   }
   q.local(s*(w*.5-.142),1.689,-2.864,[0,-s*R,0],()=>{
    q.cyl(0,0,0,.257,.124,bronze,BRASS,22,[R,0,0])
    q.torus(0,0,.076,.24,.019,gold,BRASS,null,24)
    decal(q,CLOCK,0,0,.071,.486,.486)
    rod([0,0,.084],[-.176,-.096,.084],.011)
    q.rod([0,0,.084],[-.042,.131,.084],.014,walnut,OAK,6)
    for(let side of sides){
     q.box(side*1.677,-.346,0,.48,1.127,.068,0x61989f,TILE)
     q.box(side*1.677,.238,0,.557,.085,.135,enamel,ENAMEL)
    }
   })
 }
 for(let i=-5;i<5;i++){
   let x=(i+.5)*1.64
   q.box(x,h-.077,-d*.5,.108,.152,d,enamel,MATTE)
   if(i===-5||i===4)continue
   q.cyl(x,(h+.66)*.5,-d+.788,.053,h-.654,enamel,ENAMEL,10)
   for(let a of [.706,1.66,h-.221])q.cyl(x,a,-d+.788,.074,.081,silver,SILVER,10)
 }
 for(let k=0;k<2;k++){
   rod([-7.63,1.093+k*.323,-d+.946],[7.63,1.093+k*.323,-d+.946],.026)
   for(let i=-4;i<=4;i++){
     q.rod([1.64*(i-.5),1.093+k*.323,-d+.786],[1.64*(i-.5),1.093+k*.323,-d+.953],.019,silver,SILVER)
   }
 }
 for(let j=0;j<12;j++){
  let u=(j-5.5)*1.162
  q.box(u,.389,z+2.123,.03,.528,.013,enamel,TILE)
  q.box(u,.58,z+2.126,.116,.116,.016,enamel,TILE,[0,0,.7854])
 }
 for(let k=0;k<3;k++)q.rod([-8.525,h-.186,-d+.385+k*.196],[8.525,h-.186,-d+.385+k*.196],.054,enamel,ENAMEL,10)
}
