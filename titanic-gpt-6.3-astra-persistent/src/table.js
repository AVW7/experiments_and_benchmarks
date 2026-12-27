import {portable} from './room-physics.js'
import * as T from 'three'
import {TAU} from './kit.js'
import {drape} from './linen.js'
import {SILVER,CRYSTAL,TEA,DAMASK,BRASS,OAK,PLANK,FABRIC,STEEL,TILE,CHINA,ENAMEL,WALL,MIRROR,LEAF,CARPET,CHECK,GLASS,MATTE,LIGHT,WINDOW,PORT,FIRE,LAMP} from './paint.js'
import {R,sides,walnut,oak,cherry,ebony,teak,gold,bronze,plaster,enamel,ivory,linen,glass,silver,steel,iron,green,leather,velvet,pine} from './carpentry.js'
const porcelain=0xf5ecd9
const profiles=new Map()
function surface(q,draw){
 if(q.liquid)q.liquid(draw)
 else draw()
}
function lathe(q,name,x,y,z,points,color,mat,segments=32){
 let id=name+segments
 if(!profiles.has(id))profiles.set(id,new T.LatheGeometry(points.map(([a,b])=>new T.Vector2(a,b)),segments))
 q.put(profiles.get(id),x,y,z,1,1,1,color,mat)
}
function ring(q,x,y,z,r,t,c,k=BRASS,n=24){
 q.torus(x,y,z,r,t,c,k,[R,0,0],n,5)
}
export function vesselCup(q,x,y,z,main=false,travel){
 const tableY=y
 portable(q,'cup',x,y,z,{mu:main?.034:.086,precise:main,hero:main,width:.085,height:.089,rest:.084,mass:.36,
   left:.117,right:.124,...travel},()=>{
   if(q.detail===1&&!main){
    q.cyl(x,y+.013,z,.079,.013,porcelain,CHINA,10)
    q.cyl(x,y+.051,z,.031,.072,porcelain,CHINA,12,null,1.48)
    q.torus(x+.044,y+.056,z,.02,.005,porcelain,CHINA,null,8,4)
    surface(q,()=>q.cyl(x,y+.089,z,.041,.003,0x773616,ENAMEL,10))
    return
   }
   if(!(q.detail===1&&main))return
   // Hollow china, an actual meniscus, gilt rings, a loop handle and a
   // small painted pennant. The eye can move below the lip of the cup.
   lathe(q,'saucer',x,y,z,[[0,.002],[.036,.002],[.052,.006],[.072,.014],[.083,.017],[.086,.019],[.085,.021],[.078,.021],[.054,.013],[.036,.008],[.024,.008],[0,.008]],porcelain,CHINA,64)
   ring(q,x,y+.0205,z,.083,.0014,gold,BRASS,60)
   ring(q,x,y+.0172,z,.064,.00086,0x2b5b57,ENAMEL,56)
   ring(q,x,y+.0136,z,.056,.00066,gold,BRASS,56)
   y+=.008
   lathe(q,'cup',x,y,z,[[.0,0],[.027,0],[.03,.002],[.03,.005],[.026,.008],[.026,.011],[.031,.014],[.037,.02],[.042,.03],[.046,.043],[.048,.059],[.049,.071],[.051,.076],[.051,.0775],[.049,.0783],[.047,.0765],[.046,.062],[.044,.044],[.04,.032],[.035,.023],[.028,.017],[.018,.013],[.0,.013]],porcelain,CHINA,72)
   ring(q,x,y+.078,z,.0497,.00138,gold,BRASS,72)
   ring(q,x,y+.071,z,.049,.00073,0x254b41,ENAMEL,64)
   ring(q,x,y+.0676,z,.0488,.00115,gold,BRASS,64)
   ring(q,x,y+.004,z,.0299,.00108,gold,BRASS,56)
   surface(q,()=>{
   lathe(q,'tea',x,y,z,[[0,.059],[.039,.059],[.044,.0596],[.0456,.061],[.046,.0622]],0x81330e,TEA,56)
   ring(q,x,y+.0605,z,.0448,.00073,0xc27222,ENAMEL,56)
   for(let i=0;i<10;i++){
    const a=i*.048+.718
    q.ball(x+.043*Math.cos(a),y+.0603,z+.043*Math.sin(a),.00085,.00046,.00071,0xeabd59,CHINA,6)
   }
   })
   const line=new T.CatmullRomCurve3([[.046,.062],[.063,.069],[.078,.06],[.077,.044],[.064,.032],[.048,.026],[.039,.024]].map(v=>new T.Vector3(...v,0)))
   if(!profiles.has('cuphandle'))profiles.set('cuphandle',new T.TubeGeometry(line,34,.00455,9,false))
   q.put(profiles.get('cuphandle'),x,y,z,1,1,1,porcelain,CHINA)
   if(!profiles.has('pinstripe'))profiles.set('pinstripe',new T.TubeGeometry(line,31,.00077,6,false))
   q.put(profiles.get('pinstripe'),x,y,z+.004,1,1,1,gold,BRASS)
   // The tiny red burgee follows the curvature of the porcelain.
   const badge=(u,v)=>{
     let yy=.044+v,rr=.04705+v*.169-v*v*3.0
     return [x+Math.sin(u/.046)*rr,y+yy,z+Math.cos(u/.046)*rr]
   }
   for(let j=0;j<14;j++){
     let a=j/14,b=(j+1)/14
     const point=(t,s)=>badge(-.018+.036*t,.002*Math.sin(t*TAU)+s*.0095)
     for(let sign of sides){
      const px=(t,b)=>point(t-(1-Math.abs(b))*.188*Math.max(0.,t-.51)/.49,b)
      q.quad(px(a,0),px(b,0),px(b,sign),px(a,sign),0xa80f1d,MATTE)
     }
   }
   for(let j=0;j<10;j++){
     let point=k=>{
      let a=k*TAU/10,r=k%2?.003:.007
      let [u,v,w]=badge(-.003+r*Math.sin(a),.001+r*Math.cos(a))
      return [u,v,w+.00059]
     }
     let c=badge(-.003,.001);c[2]+=.00072
     q.quad(c,point(j),point(j+1),c,ivory,CHINA)
   }
   for(let j=0;j<30;j++){
     let a=j*TAU/30
     const leaf=(u,rise)=>[x+Math.sin(a+u)*rise,y+.0093+(rise-.067)*.318,z+Math.cos(a+u)*rise]
     const dot=leaf(0,.0757)
     for(let s of sides)q.quad(leaf(0,.0754),leaf(.079*s,.0746),leaf(.052*s,.071),leaf(.009*s,.0701),j%2?gold:0x356761,j%2?BRASS:ENAMEL)
     q.ball(dot[0],dot[1]+.00034,dot[2],.00081,.00071,.00081,gold,BRASS,5)
   }
 })
 // The spoon initially comes along with the saucer. Its centre of
 // support crosses the edge a moment later, so it falls separately.
 if(main)portable(q,'spoon',x-.10,tableY,z+.01,{width:.019,height:.023,rest:.049,mass:.04,
    left:(travel?.left??.117)-.10,right:(travel?.right??.124)+.10,fall:!!travel?.fall,run:.257,
    mu:.034,precise:true},()=>{if(q.detail===1)spoon(q,x,tableY,z)})
}
function spoon(q,x,y,z){
 const sx=x-.052,sz=z-.022
 q.local(sx,y,sz,[0,.617,0],()=>{
   const path=(r,a)=>{
    const u=r*Math.cos(a),v=r*Math.sin(a)
    return [u*.0188,.01569+.0059*r*r-u*.0032,v*.0121*(1+.19*u)]
   }
   for(let j=0;j<26;j++){
    const a=TAU*j/26,b=TAU*(j+1)/26
    for(let k=0;k<5;k++){
     q.quad(path(k/5,a),path(k/5,b),path((k+1)/5,b),path((k+1)/5,a),silver,SILVER)
    }
    q.rod(path(1,a),path(1,b),.00044,silver,SILVER,4)
   }
   const track=[
     [-.015,.0236,.0031],[-.022,.024,.0028],[-.035,.0231,.00195],[-.045,.0213,.00187],
     [-.071,.0132,.0028],[-.087,.00745,.0038],[-.101,.004,.0058],[-.112,.00315,.0069],
     [-.12,.0032,.00562],[-.1247,.0037,.00223],[-.1261,.0037,.00002]]
   const point=(i,j)=>{
     const [a,b,c]=track[i],angle=TAU*j/12
     return [a,b+.00118*Math.cos(angle),c*Math.sin(angle)]
   }
   for(let i=0;i<track.length-1;i++)for(let j=0;j<12;j++)
    q.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),silver,SILVER)
   for(let s of sides)for(let i=5;i<track.length-1;i++){
     const edge=([a,b,c])=>[a,b+.000873,c*.706*s]
     q.rod(edge(track[i]),edge(track[i+1]),.000434,silver,SILVER,5)
   }
   q.ball(-.112,.0044,0,.006,.00052,.0023,silver,SILVER,10)
 })
}
function waterGlass(q,x,y,z,hero){
 if(q.detail===1){
  q.cyl(x,y+.041,z,.006,.082,silver,SILVER,5)
  q.cyl(x,y+.101,z,.023,.062,0xbac1af,CRYSTAL,14,null,1.44)
 }
 if(q.macro&&hero){
  q.cyl(x,y+.004,z,.029,.007,silver,CRYSTAL,16)
  ring(q,x,y+.132,z,.033,.0016,silver,CRYSTAL,18)
  q.ball(x,y+.064,z,.008,.015,.008,silver,GLASS)
  for(let j=0;j<9;j++){
   let a=j*TAU/9
   q.rod([x+Math.cos(a)*.022,y+.071,z+Math.sin(a)*.022],[x+Math.cos(a)*.034,y+.132,z+Math.sin(a)*.034],.00089,silver,SILVER)
  }
 }
}
// A starched napkin curls through the ring. The end is a folded hem
// with air between the layers. Under its own weight the loose outer
// wrap flattens on the shallow bowl and turns up at the lip.
function napkin(q){
 const path=(u,z,side)=>{
   let a=u*TAU*3.23+2.77
   const wave=Math.cos(4*a+.623)-.6*Math.sin(3*a+z*.827)
   const flare=Math.max(0,(Math.abs(z)-.2)*1.25)
   a+=.059*z+.236*flare*flare*z
   const r=(.005+.0237*u)*(1.+.213*flare+.058*wave*flare)+.00163*side
   const expand=.096+.004*wave*flare-.005*(1-u)
   const x=r*Math.cos(a)*(1+.114*flare)+.0025*z+.0015*Math.sin(z*3.1)
   const d=z*expand-.0039*Math.sin(a*.739)*flare
   const bowl=.009+Math.max(0,Math.hypot(x+.007,d+.001)-.084)*.487
   const y=.0411+r*Math.sin(a)+.0042*flare**2
   return [x,Math.max(bowl+.00163*side,y),d]
 }
 const zs=[-1,-.978,-.921,-.747,-.525,-.29,-.2,.2,.29,.525,.747,.921,.978,1],n=87
 for(let i=0;i<n;i++){
   let u=i/n,v=(i+1)/n
   for(let k=1;k<zs.length;k++){
     const a=zs[k-1],b=zs[k]
     for(let d of sides){
       const fabric=d<0?0xcabfa4:k===1||k===zs.length-1?0xffefcb:k===2||k===zs.length-2?0xd5c6a4:linen
       q.quad(path(u,a,d),path(u,b,d),path(v,b,d),path(v,a,d),fabric,DAMASK)
     }
     if(i===n-1)q.quad(path(v,a,1),path(v,b,1),path(v,b,-1),path(v,a,-1),ivory,DAMASK)
   }
   for(let d of sides)q.quad(path(u,d,1),path(u,d,-1),path(v,d,-1),path(v,d,1),ivory,DAMASK)
 }
 const rim=(i,z,r)=>[Math.cos(i*TAU/44)*r,.0411+Math.sin(i*TAU/44)*r,z]
 for(let i=0;i<44;i++){
   q.quad(rim(i,-.017,.0307),rim(i+1,-.017,.0307),rim(i+1,.017,.0307),rim(i,.017,.0307),gold,BRASS)
   if(i%2===1){
     const p=rim(i,0,.0304)
     q.ball(...p,.0013,.0013,.0022,0xf1d599,BRASS,6)
   }
 }
 for(let d of sides){
   q.torus(0,.0411,.017*d,.0307,.00156,gold,BRASS,null,44,6)
   q.torus(0,.0411,.013*d,.0307,.00065,bronze,BRASS,null,44,5)
 }
}
export function setting(q,x,y,z,rotation=0,main=false,travel){
 portable(q,'plate',x,y,z,{mu:.105,width:.133,height:.042,rest:.135,mass:.66,left:.138,right:.138,...travel},()=>{
   if(q.coarse)return
   q.local(x,y,z,[0,rotation,0],()=>{
    if(q.detail===1){
      if(main){
       lathe(q,'plate',0,-.004,0,[[0,.0],[.061,.0],[.065,.0038],[.065,.006],[.092,.009],[.117,.021],[.131,.024],[.133,.026],[.132,.028],[.127,.029],[.111,.026],[.103,.022],[.097,.017],[.085,.013],[0,.013]],ivory,CHINA,62)
      }else{
       q.cyl(0,.008,0,.132,.016,enamel,CHINA,12)
       q.cyl(0,.022,0,.105,.014,ivory,CHINA,12)
      }
    }
    if(q.macro&&main){
      ring(q,0,.025,0,.128,.0017,gold,BRASS,70)
      ring(q,0,.0179,0,.102,.00124,0x305a54,ENAMEL,60)
      q.local(.007,0,.001,[0,.13,0],()=>napkin(q))
    }
   },1)
 })
 q.local(x,y,z,[0,rotation,0],()=>{
   // The same table edge in ship coordinates for both sides of the table.
   const limits=(u,v)=>{
     const offset=u*Math.cos(rotation)+v*Math.sin(rotation)
     return {left:(travel?.left??.28)+offset,right:(travel?.right??.28)-offset,
        fall:!!travel?.fall,run:travel?.run??.23}
   }
   portable(q,'glass',.141,.002,-.221,{width:.034,rest:.034,height:.135,mass:.21,mu:.083,
      ...limits(.141,-.221)},()=>waterGlass(q,.141,.002,-.221,main))
   for(const j of sides){
     const u=j*.164
     portable(q,j<0?'fork':'knife',u,0,0,{width:.012,rest:.012,height:.012,mass:.057,
       mu:j<0?.074:.068,...limits(u,0)},()=>{
       if(q.detail===1)q.box(u,.0025,0,.012,.008,.213,silver,SILVER)
       if(q.macro&&main){
         if(j<0)for(let i=0;i<4;i++)q.box(-.173+.006*i,.0025,-.121,.003,.006,.052,silver,SILVER)
         else q.box(.16,.0025,-.077,.019,.006,.106,silver,SILVER)
         q.ball(u,.0025,.089,.011,.006,.041,silver,SILVER,9)
       }
     })
   }
 })
}
export function flowers(q,x,y,z,scale=1,color=0xc54431,travel){
 portable(q,'vase',x,y,z,{mu:.113,width:.077*scale,rest:.082*scale,height:.413*scale,mass:.91,left:.115,right:.115,...travel},()=>{
   if(q.coarse){
    q.cyl(x,y+.112*scale,z,.068*scale,.224*scale,0x819b8b,GLASS,7,null,.72)
    q.ball(x,y+scale*.312,z,.113*scale,.073*scale,.108*scale,0x648154,LEAF,7)
   }
   if(q.macro){
     for(let i=0;i<9;i++){
       const a=i*2.399
       bloom(q,x+.124*scale*Math.cos(a),y+scale*(.298+.045*(i%3)),z+.124*scale*Math.sin(a),scale,a,i%2?color:plaster)
     }
   }
   if(q.detail===1){
     ring(q,x,y+scale*.216,z,.053*scale,.008*scale,gold)
     for(let i=0;i<9;i++){
       let a=i*2.399,sx=Math.cos(a),sz=Math.sin(a),b=scale*.124,h=scale*(.298+.09*(i%3)/2)
       q.rod([x,y+.166*scale,z],[x+b*sx,y+h,z+b*sz],.006*scale,green,LEAF,4)
       let sc=scale*.039
       q.ball(x+b*sx,y+h,z+b*sz,sc,sc,sc,i%2?color:plaster,FABRIC,7)
       q.ball(x+b*.73*sx,y+.245*scale,z+b*.73*sz,.02*scale,.074*scale,.047*scale,pine,LEAF,6,[.57,a,.42])
     }
   }
 })
}
// Petals are small folded surfaces that survive a close camera orbit.
function bloom(q,x,y,z,scale,angle,c){
 q.local(x,y,z,[0,-angle,0],()=>q.local(0,0,0,[0,0,-.883],()=>{
   for(let layer=0;layer<2;layer++)for(let i=0;i<(layer?6:7);i++){
     const a=TAU*i/(layer?6:7)+layer*.373
     const r=layer?.037:.061
     drape(q,5,3,(s,t)=>{
       const b=a+(s-.5)*1.53,radius=.011+r*t*(1.-.265*(s-.5)**2)
       const bend=.018*Math.sin(3.14*t)+t*(.006*Math.cos(6.28*s)-.004)+layer*t*.022
       return [Math.sin(b)*radius,bend+.014,Math.cos(b)*radius]
     },i%3===1?(c===plaster?linen:0xc55d43):c,FABRIC)
   }
   q.ball(0,.043,0,.017,.013,.017,0xbf9233,FABRIC,7)
 },scale))
}
export function cloth(q,x,z,w,d,y=.801,round=false){
 if(q.coarse){
  if(round){
    q.cyl(x,y-.214,z,w*.54,.421,linen,FABRIC,14,null,.9)
    q.cyl(x,y-.419,z,w*.542,.029,plaster,FABRIC,14)
  }else{
    q.box(x,y-.031,z,w,.062,d,linen,DAMASK)
    for(let i of sides){
      q.box(x+i*(w*.5-.065),y-.21,z,.019,.374,d-.089,0xefe1c4,FABRIC)
      q.box(x,y-.21,z+i*(d*.5-.065),w-.089,.374,.019,0xf4e7cf,FABRIC)
    }
  }
  q.box(x,.3,z,.27,.61,.27,walnut,OAK)
 }
 if(q.detail===1){
   if(!round)for(const end of [false,true])for(let j of sides){
     const phase=1.38*x+z*5.39+j*.466+(end?2.34:0)
     const w2=w*.5,d2=d*.5
     // An extra diagonal at each corner hangs farther than the centres.
     // Adjacent skirts share all four corner lines, including the hem.
     const edge=(u,v,offset=0)=>{
        const a=2*u-1,b=Math.abs(a),corner=Math.max(0,(b-.731)/.269)**2
        const phase1=TAU*(end?5:6)*u+phase+Math.sin(v+phase)*.362
        const gather=(Math.sin(phase1)+.425*Math.cos(1.89*phase1))*v
        const ripple=(.026*gather+.007*Math.sin(5*phase1)*v*v)*(1-corner)
        const hem=.421+corner*.109+.022*gather*(1-corner)
        const face=.0006+v*.009+ripple+v*.04*corner+offset
        const side=v*.049*corner+.0006
        return [x+(end?j*(w2+face):a*(w2+side)),y-.003-v*hem,z+(end?a*(d2+side):j*(d2+face))]
     }
     const n=end?36:44
     drape(q,n,5,edge,0xf4e7cf,FABRIC)
     drape(q,n,1,(u,v)=>edge(u,.938+v*.014,.0011),0xe0c297,FABRIC)
   }
   for(let i of sides)for(let j of sides)q.cyl(x+i*w*.34,.259,z+j*d*.29,.044,.54,walnut,OAK,7)
 }
}
