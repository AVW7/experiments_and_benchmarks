import {TAU} from './kit.js'
import {BRASS,OAK,FABRIC,STEEL,ENAMEL,LIGHT,LAMP,PACKING} from './paint.js'
import {R,sides,walnut,oak,teak,bronze,plaster,ivory,steel,iron} from './carpentry.js'
import {decal,BOX,SUITCASE,TEA} from './engraving.js'

const raw=0xb08250,rope=0xb18b55,cork=0x593622,hemp=0x8b683a,rust=0x593b2b
export function cage(q,x,y,z,scale=1){
 q.local(x,y,z,[0,0,0],()=>{
   if(q.coarse){
     q.cyl(0,-.149,0,.058,.298,bronze,BRASS,7)
     q.cyl(0,-.377,0,.229,.156,iron,STEEL,12,null,.278)
     q.cyl(0,-.586,0,.136,.287,0xffcb82,LAMP,10)
   }
   if(q.detail!==1)return
   q.cyl(0,-.026,0,.111,.046,iron,STEEL,9)
   q.cyl(0,-.439,0,.237,.048,bronze,BRASS,14)
   q.cyl(0,-.762,0,.151,.051,bronze,BRASS,12)
   q.torus(0,-.653,0,.174,.012,bronze,BRASS,[R,0,0],12,4)
   for(let a=0;a<TAU-.02;a+=TAU/7){
     q.rod([.145*Math.cos(a),-.759,.145*Math.sin(a)],[.183*Math.cos(a),-.449,.183*Math.sin(a)],.011,cork,STEEL,4)
   }
 },scale)
}
function barrel(q,x,y,z,k,deep){
 q.local(x,y,z,[0,.247*k,0],()=>{
  const oak2=k%2?0xa77343:0x85502f
  const levels=[0,.128,.327,.565,.767,.919,1.006]
  const rad=t=>.371+.069*Math.sin(Math.PI*t)
  if(q.coarse){
    for(let j=0;j<3;j++){
      const a=levels[2*j],b=levels[2*j+2]
      q.cyl(0,(a+b)*.5,0,rad(a),b-a,oak2,PACKING,14,null,rad(b)/rad(a))
    }
    for(let j of [1,4])q.cyl(0,levels[j],0,rad(levels[j])+.013,.072,iron,STEEL,14)
  }
  if(q.detail!==1)return
  for(let yy of [.048,.403,.616,.965]){
    q.cyl(0,yy,0,rad(yy)+.014,.042,iron,STEEL,14)
    if(!deep)q.cyl(0,yy+.026,0,rad(yy)+.012,.012,steel,STEEL,14)
  }
  if(deep)return
  q.cyl(0,1.013,0,.344,.012,raw,PACKING,14)
  q.torus(0,1.013,0,.362,.017,rust,STEEL,[R,0,0],14,4)
  q.cyl(-.172,1.022,.164,.033,.022,cork,OAK,8)
  for(let j=-3;j<=3;j++){
    const a=j*TAU/14,X=Math.sin(a),Z=Math.cos(a)
    const pts=levels.map(t=>[X*(rad(t)+.001),t,Z*(rad(t)+.001)])
    for(let i=0;i<pts.length-1;i++){
      const p=pts[i],r=pts[i+1]
      q.quad(p,[p[0]+.008,p[1],p[2]],[r[0]+.008,r[1],r[2]],r,cork,OAK)
    }
  }
 })
}
function crate(q,x,y,z,w,h,d,c,seed,deep=false){
 if(q.coarse)q.box(x,y+h*.5,z,w,h,d,c,PACKING)
 if(q.detail!==1)return
 let b=z+d*.5
 const wood=seed%4?raw:teak
 const stripes=seed%5===2,diag=seed%3!==0
 for(let s of sides){
   q.box(x,y+h*(.5+.438*s),b+.012,w,.078,.089,wood,OAK)
   q.box(x+s*w*.438,y+h*.5,b+.013,.094,h,.102,wood,OAK)
   if(!deep){
     q.box(x+s*(w*.5-.013),y+h*.93,z,.052,.082,d,wood,OAK)
     if(stripes)q.box(x+s*w*.301,y+h*.5,z+.021,.056,h+.005,d+.114,iron,STEEL)
     for(let j of sides){
       q.box(x+s*(w*.499),y+h*(.5+.376*j),b-.081,.031,.118,.263,rust,STEEL)
       q.box(x+s*w*.428,y+h*(.5+.381*j),b+.066,.194,.112,.018,rust,STEEL)
       q.cyl(x+s*w*.414,y+h*(.5+.381*j),b+.084,.021,.021,steel,STEEL,6,[R,0,0])
     }
   }
 }
 const turn=seed%4<2?-1:1
 if(diag)q.box(x,y+h*.5,b+.017,Math.hypot(w*.77,h*.756),.089,.064,wood,OAK,[0,0,turn*Math.atan2(h*.756,w*.77)])
 if(seed%4!==1&&!deep){
   const xx=x-turn*w*.195,yy=y+h*.753
   q.box(xx,yy,b+.043,w*.216,.162,.033,plaster,FABRIC,[0,0,.027*turn])
   decal(q,seed%6===1?TEA:seed%7===2?SUITCASE:BOX,xx,yy,b+.061,w*.21,.158,[0,0,.027*turn])
 }
}
// A loose knotted sling. Each row is supported at the two corners and
// hangs lower at the centre. The upper edge folds over the load.
function sling(q,x,y,z,w,h){
 if(q.detail!==1)return
 let columns=8,rows=Math.max(4,Math.round(h/.238))
 const point=(i,j)=>{
   const u=(i+.5*(j%2))/columns,v=j/rows
   const sag=Math.sin(u*Math.PI)
   const dy=-.152*sag-.027*Math.cos(17*u)+.021*Math.sin(i*4.49+j*2.66)
   return [x+(u-.5)*w+.068*Math.sin(2.81*v),y+h*(1.-v)+dy,z+.047+.082*sag*Math.sin(v*3.14159)+.023*Math.sin(j+i*2.01)]
 }
 for(let j=0;j<=rows;j++)for(let i=0;i<=columns-j%2;i++){
   let p=point(i,j)
   if(j===0){
     q.rod(p,[p[0],y+h+.032,z-.31],.022,rope,FABRIC,5)
     if(i>0)q.rod(point(i-1,j),p,.019,hemp,FABRIC,5)
   }
   if(j===rows)continue
   for(let k of [i,i+(j%2?1:-1)]){
    if(k<0||k>columns-(j+1)%2)continue
    const end=point(k,j+1)
    q.rod(p,end,.014,(i+j+k)%4?rope:hemp,FABRIC,4)
    if(k===i&&j%2===1)q.box(...p,.045,.037,.043,rope,FABRIC,[0,.61,.241])
   }
 }
 for(let s of sides){
   for(let i=0;i<rows;i+=2)q.rod(point(s>0?columns:0,i),point(s>0?columns:0,Math.min(rows,i+2)),.024,hemp,FABRIC,5)
 }
}
function cable(q,x,y,z){
 if(q.detail!==1)return
 for(let k=0;k<4;k++)q.torus(x,y+.032+.054*k,z,.318-.021*k,.036,hemp,FABRIC,[R,0,0],18,4)
 q.chain([[x,y+.199,z+.235],[x+.398,y+.023,z+.21],[x+.413,y+.033,z+.662],[x+.517,y-.081,z+.772],[x+.615,y-.312,z+.856]],.026,rope,FABRIC)
}
export function stowage(q,r){
 let {w,h,depth:d,type,id}=r
 const n=Math.max(2,Math.floor((w-.36)/1.472)),step=(w-.55)/n
 const z=-Math.min(d*.442,1.566),dep=Math.min(d*.606,1.52),front=z+dep*.5
 const along=i=>(i-(n-1)*.5)*step,hold=type==='cargo'
 const bay=hold&&r.cx>76&&r.cx<91
 const cap=Math.max(1,Math.floor((h-.44)/.91))
 for(let i=0;i<n;i++){
   let x=along(i)
   let levels=1+Math.floor(cap*.811*r.rng())
   if(bay)levels=[2,3,3,1,1,2,2,3,3,1][i]||1
   if(type==='peak')levels=Math.min(levels,2)
   levels=Math.min(cap,levels)
   const cask=bay?i===3||i===9:i%6===2&&dep>1.13
   for(let j=0;j<levels;j++){
     const seed=i*37+j*53+id
     const co=[0x976341,0xb18050,0x91542e,0x986a47,0x775138,0xb59164][Math.floor(r.rng()*6)]
     if(cask&&j===levels-1)barrel(q,x,j*.91,z+.139,seed,!hold)
     else crate(q,x,j*.91,z,step-.067,.91,dep,co,seed,!hold)
   }
   if(d>3.77){
     const high=Math.max(1,Math.floor(cap*(.474+.297*r.rng())))
     for(let j=0;j<high;j++)crate(q,x,j*.91,-d+.893,step-.114,.91,1.23,0x865f3b,i*17+j*31,true)
   }
   if(hold&&levels*.91+1.132<h&&i%4===0&&!cask&&dep>1.04){
    barrel(q,x+.103,levels*.91,z-.07,i+id,false)
   }
   if(hold&&levels>=2&&!cask&&i%3===1)sling(q,x,.19,front+.125,step-.104,levels*.91-.171)
   else if(hold&&i%5===0&&!cask&&i%4!==0&&levels*.91+.345<h&&dep>1.27)cable(q,x-.151,levels*.91,z+.092)
 }
 if(bay){
   if(q.detail===1){
    const x=along(3)
    q.rod([x-.492,1.352,front],[x+.387,1.352,front],.024,hemp,FABRIC)
    q.rod([x-.492,1.352,front],[x-.492,.015,front],.027,hemp,FABRIC)
    q.rod([x+.387,1.352,front],[x+.387,.015,front],.027,hemp,FABRIC)
   }
   sling(q,along(3),.1,front+.018,.979,1.31)
 }
}
