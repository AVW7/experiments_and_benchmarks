import {portable} from './room-physics.js'
import {decal,HARBOUR,CLIFFS} from './engraving.js'
import {TAU} from './kit.js'
import {BRASS,OAK,PLANK,FABRIC,STEEL,TILE,CHINA,ENAMEL,WALL,MIRROR,LEAF,CARPET,CHECK,GLASS,MATTE,LIGHT,WINDOW,PORT,FIRE,LAMP} from './paint.js'
export const R=Math.PI/2, sides=[-1,1]
export const walnut=0x66351e,oak=0xa05f2f,cherry=0x7d371e,ebony=0x261e1b,teak=0xc58d50,gold=0xd99b48,bronze=0xaa6b2c,plaster=0xe5d2ad,enamel=0xede1c9,ivory=0xfbf2d7, linen=0xfff6de,glass=0xffcf89,silver=0xbfc4c7,steel=0x646666,iron=0x282b2d,green=0x34634f,leather=0x7d2d21,velvet=0x8a3140,pine=0x788859
export function panel(q,x,y,z,w,h,c=oak,trim=teak,t=.033,d=.036){
 q.box(x,y,z,w,h,d,c,OAK)
 for(let s of sides){
  q.box(x+s*(w-t)*.5,y,z+d*.59,t,h,d*.67,trim,OAK)
  q.box(x,y+s*(h-t)*.5,z+d*.59,w,t,d*.67,trim,OAK)
 }
}
export function frame(q,x,y,z,w,h,c=gold,t=.036){
 for(let s of sides){
  q.box(x+s*w*.5,y,z,t,h+.02,t,c,BRASS)
  q.box(x,y+s*h*.5,z,w,t,t,c,BRASS)
 }
}
export function port(q,x,y,z,r=.264){
 q.cyl(x,y,z,r+.052,.105,bronze,BRASS,14,[R,0,0])
 q.cyl(x,y,z+.06,r,.028,0x132a3a,GLASS,18,[R,0,0])
 if(q.detail===1){
  q.torus(x,y,z+.071,r+.012,.026,gold,BRASS,null,20)
  for(let j=0;j<6;j++){
   let a=j*TAU/6
   q.cyl(x+Math.cos(a)*(r+.033),y+Math.sin(a)*(r+.033),z+.089,.018,.028,bronze,BRASS,6,[R,0,0])
  }
  q.box(x,y+r+.058,z+.081,r*.97,.056,.096,steel,STEEL)
 }
}
export function door(q,x,z,w=1.02,h=2.12,c=walnut,frameColor=oak,style=0){
 if(q.coarse){
  q.box(x,h/2,z,w+.14,h+.06,.115,frameColor,OAK)
  q.box(x,h/2,z+.075,w,h,.08,c,OAK)
 }
 if(q.detail===1){
  for(let j of [-1,1])for(let k of [0,1]){
   let hh=k?h*.52:h*.277
   panel(q,x+j*w*.218,k?h*.664:h*.225,z+.14,w*.365,hh,c,frameColor,.022,.025)
  }
  q.box(x+.33*w,.92,z+.14,.072,.22,.043,bronze,BRASS)
  q.ball(x+.33*w,.95,z+.2,.052,.052,.058,gold,BRASS)
  q.box(x,h*.79,z+.164,.245,.088,.029,gold,BRASS)
  q.box(x,h+.03,z,w+.23,.105,.18,frameColor,OAK)
 }
}
export function curtain(q,x,y,z,w,h,c=velvet){
 if(q.coarse)for(let s of sides)q.box(x+s*w*.43,y,z,.183*w,h,.16,c,FABRIC)
 if(q.detail===1)for(let s of sides){
  for(let j=0;j<6;j++){
   let u=(j-2.5)*.047*w
   let a=x+s*(w*.46+u),b=x+s*(w*.52+u*.44)
   q.rod([a,y+h*.49,z+.074],[b,y-h*.15,z+.092],.069*w,c,FABRIC,7,.49)
   q.rod([b,y-h*.15,z+.092],[a,y-h*.5,z+.072],.038*w,c,FABRIC,7,1.66)
  }
  q.ball(x+s*w*.52,y-h*.15,z+.09,w*.116,.043,w*.079,gold,BRASS)
  q.ball(x+s*w*.59,y+h*.51,z+.03,.066,.068,.066,gold,BRASS)
 }
 if(q.detail===1)q.rod([x-w*.6,y+h*.5,z],[x+w*.6,y+h*.5,z],.032,gold,BRASS)
}
export function windowPane(q,x,y,z,w=1.18,h=1.4,trim=oak,curtainColor=0){
 if(q.coarse){
  q.box(x,y,z,w+.14,h+.14,.093,trim,OAK)
  q.box(x,y,z+.08,w,h,.11,0x23405a,GLASS)
 }
 if(q.detail===1){
  for(let j=-1;j<=1;j++)q.box(x+j*.24*w,y,z+.162,.039,h,.056,trim,OAK)
  for(let j of [-1,1])q.box(x,y+j*.208*h,z+.162,w,.038,.067,trim,OAK)
  q.box(x,y-h*.5,z+.116,w+.28,.085,.31,trim,OAK)
  q.box(x,y+h*.5,z+.116,w+.28,.085,.22,trim,OAK)
 }
 if(curtainColor)curtain(q,x,y-.09,z+.247,w*1.18,h+.39,curtainColor)
}
export function canvasArt(q,x,y,z,w=1.1,h=.85,variant=0){
 if(q.coarse){
  q.box(x,y,z,w+.12,h+.12,.07,bronze,BRASS)
  q.box(x,y,z+.05,w,h,.03,0x53727c,MATTE)
 }
 if(q.detail!==1)return
 frame(q,x,y,z+.067,w,h,gold,.04)
 frame(q,x,y,z+.061,w+.099,h+.099,walnut,.028)
 decal(q,variant%2?CLIFFS:HARBOUR,x,y,z+.084,w-.02,h-.02)
 q.box(x,y-h*.5-.036,z+.098,w*.23,.059,.027,gold,BRASS)
 for(let s of sides)q.box(x,y+h*.53*s,z+.067,w+.147,.028,.048,bronze,BRASS)
}
export function column(q,x,z,h,r=.116,c=plaster,trim=gold){
 if(q.coarse){
  q.cyl(x,h*.5,z,r,h,c,MATTE,8,null,.89)
  q.box(x,.205,z,r*2.54,.41,r*2.54,c)
  q.box(x,h-.12,z,r*3.32,.245,r*3.32,c)
 }
 if(q.detail===1){
  for(let [y,s,b] of [[.085,1.82,.125],[.41,1.45,.074],[.51,1.21,.068],[h-.405,1.14,.044],[h-.34,1.28,.072],[h-.278,1.56,.066],[h-.067,1.91,.086]]){
    q.cyl(x,y,z,r*s,b,b<.08?trim:c,b<.08?BRASS:MATTE,10)
  }
  for(let j=0;j<8;j++){
    let a=TAU*j/8,dx=Math.cos(a)*r,dz=Math.sin(a)*r
    q.cyl(x+dx,h*.5+.06,z+dz,r*.09,h-.94,c,MATTE,5)
    q.ball(x+dx*1.15,h-.245,z+dz,r*.39,.11,r*.41,trim,BRASS,6)
  }
 }
}
export function pendant(q,x,y,z,r=.18,drop=.38,kind=0){
 portable(q,'pendant',x,y-.037,z,{length:drop,limit:.34,height:.4},()=>{
   let h=y-drop
   if(q.coarse){
    q.cyl(x,h+drop*.5,z,.022,drop,bronze,BRASS,6)
    q.ball(x,h,z,r,r*.72,r,0xffd08d,LIGHT,7)
   }
   if(q.detail!==1)return
   q.cyl(x,y-.045,z,r*.76,.098,gold,BRASS,12,null,1.22)
   q.cyl(x,h+.1,z,r*.72,r*.64,bronze,BRASS,12,null,.33)
   q.cyl(x,h-r*.51,z,r*.78,.04,gold,BRASS)
   q.ball(x,h-r*.81,z,.04,.068,.04,gold,BRASS,7)
   if(kind){
    let count=kind===2?7:4
    for(let j=0;j<count;j++){
     let a=j*TAU/count,dx=Math.cos(a)*r*1.97,dz=Math.sin(a)*r*1.97
     q.rod([x,h-.05,z],[x+dx,h+.006,z+dz],.019,gold,BRASS)
     q.cyl(x+dx,h+.028,z+dz,r*.44,.067,gold,BRASS,8)
     q.ball(x+dx,h+.105,z+dz,r*.45,r*.62,r*.45,0xffdb98,LIGHT,7)
    }
   }
 })
}
export function sconce(q,x,y,z){
 if(q.detail!==1)return
 q.box(x,y,z,.147,.29,.1,bronze,BRASS)
 q.rod([x,y-.07,z],[x,y-.04,z+.235],.024,gold,BRASS)
 q.cyl(x,y+.09,z+.198,.135,.157,0xfcd492,LIGHT,10,null,.7)
 q.cyl(x,y-.027,z+.199,.091,.065,gold,BRASS)
}
export function rug(q,x,z,w,d,color=0x813b33){
 if(q.coarse)q.box(x,.02,z,w,.035,d,color,CARPET)
 if(q.detail===1){
  for(let side of sides){
   for(let inset of [.083,.154]){
    q.box(x,.044,z+side*(d*.5-inset),w-inset*2,.008,.027,0xcca966,FABRIC)
    q.box(x+side*(w*.5-inset),.044,z,.027,.008,d-inset*2,0xcca966,FABRIC)
   }
   for(let j=-d*.5;j<d*.5;j+=.076)q.box(x+side*(w*.5+.035),.028,z+j,.084,.02,.045,plaster,FABRIC)
  }
 }
}
export function turned(q,x,y,z,h,r=.04,c=walnut){
 q.cyl(x,y+h*.5,z,r,h,c,OAK,6,null,1.16)
 if(q.detail===2)for(let u of [.12,.29,.78,.97]){
   q.ball(x,y+h*u,z,r*1.56,r*1.71,r*1.56,c,OAK,7)
 }
}
export function plantPot(q,x,y,z,s=1.15,small=false){
 if(q.macro)return
 if(q.coarse){
   q.cyl(x,y+s*.153,z,.139*s,.308*s,small?ivory:0x9d5732,CHINA,10,null,1.36)
 }else{
  q.cyl(x,y+s*.304,z,s*.209,s*.043,small?gold:0xa9633b,CHINA,13)
  q.cyl(x,y+s*.328,z,s*.191,s*.018,0x32231c,MATTE)
  q.cyl(x,y+s*.051,z,s*.156,s*.033,oak,OAK)
  for(let h of [.175,.276])q.torus(x,y+s*h,z,s*(.139+.17*h),s*.0086,gold,BRASS,[R,0,0],14,4)
 }
 // Arched fronds with paired leaflets and a separate central rachis.
 const n=q.coarse?6:17
 for(let j=0;j<n;j++){
  let a=j*2.399+1.28+Math.sin(x*42.31)+(q.coarse?.33:0),dx=Math.cos(a)*s,dz=Math.sin(a)*s
  let w=.139+.031*(j%9),h=.5+.031*(j%9)
  if(q.coarse){w*=.75;h*=.9}
  let color=[0x647b3e,0x60793f,0x40643c,0x375934,0x7d954e,0x597638,0x394f2b][j%7]
  function leaf(t,v=0,extra=0){
    const a=w*t*(.271+.923*t)+extra
    return [x+dx*a-dz*v,y+s*(.29+h*(1.804*t-.968*t*t)-t*t*w*.42+Math.abs(v)*.18),z+dz*a+dx*v]
  }
  if(q.coarse){
    for(let k=0;k<3;k++){
     const point=(i,d)=>leaf(i/3,.056*d*Math.sin(Math.PI*i/3))
     q.quad(point(k,-1),point(k+1,-1),point(k+1,1),point(k,1),color,LEAF)
    }
  }else{
    let prev=leaf(0)
    for(let i=1;i<=5;i++){
      const b=leaf(i/5)
      q.rod(prev,b,s*.0064,0x55713c,LEAF,4,.81);prev=b
    }
    for(let i=0;i<9;i++)for(let d of sides){
      let t=.245+i*.078,v=d*(.066+.062*Math.sin(t*Math.PI))*(1.-.59*t)
      q.quad(leaf(t),leaf(t+.041,v*.427,.044),leaf(t+.12,v,.069),leaf(t+.09,v*.43,.036),color,LEAF)
    }
  }
 }
}
