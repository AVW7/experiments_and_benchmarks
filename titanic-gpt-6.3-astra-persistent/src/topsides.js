import * as T from 'three'
import {stays} from './well.js'
import {Kit,rng,TAU,uniforms} from './kit.js'
import {D,WL,deckY,width,smooth,clamp,mix} from './plan.js'
import {FORGING,SPAR,IRON,ROOF,PAINT,HULL,TEAK,GOLD,LIGHT,WINDOW,PORT,LAMP,CABLE,CANVAS,BOAT} from './paint.js'
const vanilla=0xf0e8d8, milk=0xfbf1dc,grey=0x958f86,coal=0x151e29,black=0x0e1620,spar=0xbc8757,mahogany=0x653927,teak=0xad8154,glass=0xffc078,bronze=0xf6b550,metal=0x3c4349,flax=0x968670,rope=0x3d3931,R=Math.PI/2
import {stack,funnels} from './funnels.js'
const sides=[-1,1]
const boatY=x=>deckY(9,x)
function line(q,A,B,tension,r=.029,c=rope,n=9,eye){
  let pt=A
  for(let j=1;j<=n;j++){
   let u=j/n,end=A.map((x,i)=>mix(x,B[i],u))
   end[1]-=4*tension*u*(1-u)
   if(eye&&j===n)end=eye
   q.rod(pt,end,r,c,CABLE,eye?7:4);pt=end
  }
}
function rail(q,x,y,z,a,b,n,y1=y,c=vanilla){
 let count=n||Math.ceil(Math.hypot(a,b)/1.95)
 for(let j=0;j<=count;j++){
  let u=j/count
  q.rod([x+u*a,mix(y,y1,u),z+b*u],[x+u*a,mix(y,y1,u)+1.03,z+b*u],.035,c,0,4)
 }
 for(let j=1;j<4;j++)q.rod([x,y+j*.342,z],[x+a,y1+j*.342,z+b],j===3?.048:.021,j===3?spar:c,0,4)
}
function vent(q,x,y,z,r,h,d=1){
 q.cyl(x,y+h/2,z,r,h,vanilla,0,10)
 q.cyl(x,y+.15,z,r*1.16,.3,grey,0,10)
 q.cyl(x,y+h-.12,z,r*1.13,.11,grey,0,10)
 q.ball(x,y+h,z,r*1.1,r*1.17,r*1.1,vanilla,0,10)
 q.cyl(x+r*d*.66,y+h,z,r,r*1.33,vanilla,0,10,[0,0,-d*R],1.29)
 q.cyl(x+r*d*1.34,y+h,z,r*1.19,.06,0x70291e,0,10,[0,0,R])
}
function grille(q,x,y,z,l,h,d){
 q.box(x,y+h*.5,z,l,h,d,vanilla)
 q.box(x,y+h,z,l+.19,.13,d+.13,grey)
 for(let s of sides){
  q.box(x,y+.5*h,z+s*d*.5,l*.84,h*.7,.12,metal)
  for(let k=0;k<4;k++)q.box(x,y+(.24+k*.16)*h,z+s*(d*.5+.08),l*.84,.065,.17,vanilla)
 }
}
function casing(q,x,y,z,l,h,d,windows=0){
 q.box(x,y+h*.5,z,l,h,d,vanilla)
 q.box(x,y+.16,z,l+.14,.31,d+.18,grey)
 q.box(x,y+h-.04,z,l+.25,.23,d+.29,milk)
 q.box(x,y+h+.1,z,l+.18,.115,d+.23,0xab8b66,TEAK)
 if(windows)for(let s of sides)for(let i=0;i<windows;i++){
  let a=x+l*((i+.5)/windows-.5),b=z+s*(d/2+.04)
  q.box(a,y+h*.57,b,.78,h*.43,.083,mahogany)
  q.box(a,y+h*.58,b+s*.05,.63,h*.36,.064,glass,WINDOW)
  q.box(a,y+h*.62,b+s*.1,.68,.065,.03,mahogany)
 }
}
function funnelHousing(q,x,j){
 const y=boatY(x)
 casing(q,x,y,0,12.7,2.28,11.8,6)
 for(let s of sides){
  for(let l of sides){
    let a=x+l*5.14
    vent(q,a,y+2.39,s*4.4,.54,(l>0?2.1:1.55),l)
    grille(q,a,y,s*6.63,2.65,1.78,1.38)
  }
 }
}
function masts(q){
 for(let [x,y,h] of [[94.1,deckY(6,94.1),40.6],[-88.85,deckY(6,-88.85),43.4]]){
  let pos=(t,z=0)=>[x-t*.141,y+t,z]
  q.rod(pos(0),pos(h),.54,spar,SPAR,14,.24)
  q.rod(pos(h-9.4),pos(h),.198,0x79563e,SPAR,10,.54)
  q.rod(pos(h-6.8,-4.44),pos(h-6.8,4.44),.098,spar,SPAR,8)
  q.rod(pos(-.021),pos(1.227),.714,vanilla,0,16,.92)
  q.rod(pos(1.148),pos(1.285),.676,metal,IRON,16)
  for(let j of [1.5,5,11,16.05,h-11.1,h-10.72,h-8.76,h-6.87])q.cyl(...pos(j),j<19?.53:.31,.146,metal,0,10)
  q.ball(...pos(h+.2),.19,.19,.19,bronze,GOLD)
  q.cyl(...pos(h-2.3),.205,.52,0xffedcc,LAMP,9)
  if(x>0){
    const p=pos(15.3),a=p[0]+.92,b=p[1]
    q.cyl(a,b,0,1.01,1.08,spar,0,18,null,1.15)
    q.cyl(a,b+.52,0,1.22,.12,vanilla,0,18)
    q.cyl(a,b-.59,0,1.05,.145,coal)
    q.rod([a,b-.55,0],pos(13.47),.12,metal)
    q.ball(a+.84,b-.31,0,.13,.135,.135,0xffc579,LAMP)
  }
  for(let s of sides){
   line(q,pos(h-1),pos(h-6.86,4.43*s),.23,.025,flax,4)
   for(let j=0;j<3;j++){
     const a=x+(x>0?-1:1)*(5.8+2.3*j),z=s*(width(a,deckY(6,a))-.62)
     line(q,pos(h-10.95+.19*j,.27*s),[a,deckY(6,a),z],.19,.046,rope,4,x>0?stays[j].point(.851,s):null)
   }
   let a=x>0?120.9:-115
   line(q,pos(h-10.7),[a,deckY(7,a),s*(width(a,deckY(7,a))-1.5)],.52,.057)
   line(q,pos(h-6.75,4.4*s),[x+(x>0?5:-14),deckY(7,x>0?99:-103),s*5],.93,.024)
  }
  let a=x>0?132.7:-131.7
  line(q,pos(h-3),[a,deckY(7,a)+.5,0],1.2,.04)
 }
 const f=[94.1-33.8*.141,deckY(6,94.1)+33.8]
 for(let z of [-3.6,-1.2,1.2,3.6]){
   line(q,[f[0]-9,f[1]-.46,z],[56.6,31.1,z*.46],.53,.026,rope,5)
 }
}
import {deckCranes} from './cranes.js'
function winch(q,x,y,z,s=1){
 q.box(x,y+.14,z,1.66,.27,1.65,metal)
 for(let j of [-1,0,1]){
   q.cyl(x,y+.72,z+j*.49,.46,.44,0x665950,IRON,10,[R,0,0])
   q.cyl(x,y+.72,z+j*.51+.24,.555,.085,coal,IRON,10,[R,0,0])
 }
 q.cyl(x,y+.74,z+s*.88,.19,.36,spar,0,10,[R,0,0])
}
function endDecks(q){
 for(let s of sides){
   for(let x of [-97,-110,-119,-123]){
    let d=x<0?(x<-101?7:6):x<96?6:7,y=deckY(d,x),z=s*Math.min(width(x,y)-1.35,6.2)
    q.box(x,y+.14,z,1.63,.25,.92,0x51504d)
    for(let j of [-.44,.44]){
     q.cyl(x+j,y+.48,z,.25,.81,coal,IRON,8)
     q.cyl(x+j,y+.85,z,.31,.124,metal,IRON,8)
    }
   }
   for(let x of [97.9,-112.8,-118.3])vent(q,x,deckY(7,x),s*3.48,.45,2.13,x>0?1:-1)
   for(let x of [-107,-116.4])winch(q,x,deckY(7,x),s*(x>120?1.6:3.09),s)
   for(let x of [-119,-93]){
     let y=deckY(Math.abs(x)>100?7:6,x),z=s*(width(x,y)-.62)
     q.cyl(x,y+1.42,z,.069,2.93,metal)
     q.cyl(x,y+2.97,z,.18,.38,0xffd394,LAMP)
     q.cyl(x,y+3.25,z,.27,.17,black,0,8,null,.27)
   }
 }
 // The aft crane pair always stays on a continuous weather deck,
 // including when the starboard cabins are opened up.
 for(let i=0;i<7;i++){
   const a=-87.95+(11.35/7)*i,b=a+11.35/7
   for(let sign of sides){
     const u=deckY(8,a),v=deckY(8,b),z=sign*13.475
     q.quad([a,u,0],[a,u,z],[b,v,z],[b,v,0],teak,TEAK)
     q.quad([a,u-.132,0],[b,v-.132,0],[b,v-.132,z],[a,u-.132,z],milk,0)
     q.quad([a,u,z],[a,u-.132,z],[b,v-.132,z],[b,v,z],vanilla,0)
   }
 }
 for(const s of sides)rail(q,-87.95,deckY(8,-87.95),13.43*s,11.35,0,7,deckY(8,-76.6))
 rail(q,-87.95,deckY(8,-87.95),-13.43,0,26.86,14)
 q.box(-87.95,deckY(8,-87.95)-.064,0,.051,.141,26.93,vanilla)
 for(let x of [-96,-111]){
   let y=deckY(wellFor(x)?6:7,x)
   q.local(x,y,0,[0,0,x>0?.042:-.024],()=>{
    q.box(0,.52,0,5.8,1.06,5.46,0x6b5950)
    q.box(0,1.12,0,6.03,.18,5.78,0xbea984,CANVAS)
    for(let k=-2.4;k<=2.5;k+=.81)q.box(k,1.24,0,.12,.059,5.78,mahogany)
   })
 }
 for(let x of [-131.25,131.25]){
   let y=deckY(7,x)
   q.cyl(x,y+2.27,0,.108,4.54,spar)
   q.cyl(x,y+4.48,0,.13,.26,x<0?0xff5b35:0xffdeb1,LAMP)
 }
}
const wellFor=x=>x===86||x===-96
import {bridge} from './bridge.js'
import {strips} from './visibility.js'
export function topsides(group){
 const q=new Kit()
 for(let x=-76.5;x<74.8;x+=2){
  const a=Math.min(74.8,x+2)
  q.quad([x,boatY(x),-13.66],[x,boatY(x),13.66],[a,boatY(a),13.66],[a,boatY(a),-13.66],teak,TEAK)
 }
 for(let s of sides){
  for(let j=-76;j<74;j+=15){
    let y=boatY(j),y2=boatY(j+15)
    rail(q,j,y,13.47*s,15,0,10,y2)
    q.rod([j,y-.11,s*13.54],[j+15,y2-.11,s*13.54],.155,vanilla,0,4)
  }
  for(let x=-70;x<71;x+=7.5){
   let y=boatY(x)
   q.cyl(x,y+1.72,s*8.36,.061,3.49,vanilla)
   q.cyl(x,y+3.49,s*8.36,.186,.37,0xffce8d,LAMP)
   q.cyl(x,y+3.73,s*8.36,.26,.115,metal)
  }
 }
 for(let x of [39,2.25,-29,-61]){
   let y=boatY(x)
   casing(q,x,y,0,15.9,2.49,12.12,8)
   for(let i=-2;i<=2;i++){
     q.box(x+i*2.41,y+2.85,0,2.27,.51,5.91,mahogany)
     for(let s of sides)q.box(x+i*2.41,y+3.24,s*1.39,2.16,.13,2.87,0xb4793b,WINDOW,[s*.17,0,0])
   }
   rail(q,x-7.8,y+2.7,5.91,15.6,0,9)
   rail(q,x-7.8,y+2.7,-5.91,15.6,0,9)
 }
 for(let x of [-72.4,10,29.4,-20.22])grille(q,x,boatY(x),0,3.8,2.94,8.2)
 funnels.forEach((x,i)=>{
   funnelHousing(q,x,i)
   const shell=new Kit(),stays=new Kit()
   stack(shell,x,i,stays)
   for(const part of [shell,stays]){
     const mesh=part.mesh(group)
     mesh.userData={stack:i,stay:part===stays,deckFitting:true}
   }
 })
 const house=new Kit(true)
 bridge(house,casing,rail,q);house.mesh(group)
 endDecks(q);masts(q)
 strips(q.mesh(group)).userData.deckFitting=true
 return deckCranes(group)
}
