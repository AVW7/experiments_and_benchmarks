import * as T from 'three'
import {starboard} from './skin-mask.js'
import {Kit,uniforms,rng} from './kit.js'
import {plateIndex,platedShell} from './plating.js'
import {wellEnds,bowers} from './forecastle.js'
import {lightWells} from './panes.js'
import {X,WL,D,L,width,deckY,sheer,clamp,smooth,mix} from './plan.js'
import {PAINT,HULL,TEAK,IRON,LIGHT,WINDOW,PORT,GOLD,LAMP,CABLE} from './paint.js'
const navy=0x1d2a39,oxide=0x9e392b,ochre=0xcd9c53,teak=0xbf915c,ivory=0xf3eada,iron=0x414447,ebony=0x10151e
const R=Math.PI/2
const yd=(deck,x)=>deckY(deck,x)
export const well=x=>(x>-101.7&&x<-88)||(x>76.2&&x<96.45)
const under=(x,y)=>x<0?
 x+(11.41*(1-smooth(7.1,20.1,y))+.096*smooth(20.4,23.2,y))*clamp((-x-107.4)/(L-107.4))**1.38:
 x-(1.1*(1-smooth(.8,25,y))+1.36*(1-smooth(0,4.5,y)))*smooth(112,L,x)
const hullPoint=(x,y,s,o=0)=>[under(x,y),y,s*(width(under(x,y),y)* (1-smooth(L-2.29,L,Math.abs(x)))+o)]
// Surface derivatives share a normal across patches. The laps are
// still visible in specular light as the wet counter leaves the sea.
function platingNormal(q,x,y,s,idx){
 const x0=hullPoint(x-.019,y,s),x1=hullPoint(x+.019,y,s)
 const y0=hullPoint(x,y-.019,s),y1=hullPoint(x,y+.019,s)
 const a=x1[0]-x0[0],b=x1[2]-x0[2],d=y1[0]-y0[0],e=y1[2]-y0[2]
 const u=-b*.038,v=b*d-a*e,w=a*.038,len=Math.hypot(u,v,w)
 if(len>.000001){
   q.buf[idx+3]=u/len;q.buf[idx+4]=v/len;q.buf[idx+5]=w/len
 }
}
function shell(q,s,patches,top,keel){
 const xs=[-L,-101.7,-88,76.2,96.45,L]
 const edge=x=>[.06,.5,1.4,2.6,3.7,4.9,6.7,8,9.7,10.1,10.4,10.75,11.35,12.25,13.4,14.6,16,17.2,18.7,19.83+sheer(x),20.02+sheer(x),20.16+sheer(x),21.55+sheer(x),22.57+sheer(x)]
 for(let i=0;i<xs.length-1;i++){
   const num=Math.ceil((xs[i+1]-xs[i])/(i===2?3.0:1.1))
   for(let u=0;u<num;u++){
     let x=mix(xs[i],xs[i+1],u/num),xx=mix(xs[i],xs[i+1],(u+1)/num)
     let t=well((x+xx)*.5),A=edge(x),B=edge(xx)
     const patch=s>0?plateIndex(x,xx):-1
     if(patch>=0){
       patches[patch]??=[x]
       patches[patch].push(xx)
     }
     for(let j=1;j<A.length;j++){
       if(patch>=0&&j>=3&&j<=6)continue
       if(j>20&&t)continue
       let c=j<11?oxide:j===11?0x181d24:j===20?ochre:j>20&&i===2?ivory:navy
       const k=q.buf.length
       q.quad(hullPoint(x,A[j-1],s),hullPoint(xx,B[j-1],s),hullPoint(xx,B[j],s),hullPoint(x,A[j],s),c,j===20?GOLD:c===ivory?PAINT:HULL)
       if((x<-49||xx>48||A[j]<6)&&xx<134.5){
         platingNormal(q,x,A[j-1],s,k)
         platingNormal(q,xx,B[j-1],s,k+10)
         platingNormal(q,xx,B[j],s,k+20)
         platingNormal(q,x,A[j],s,k+30)
       }
     }
     let a=hullPoint(x,.06,s),b=hullPoint(xx,.06,s)
     // The hull floor can be visible behind the tank top. Only the
     // upright side should occlude the projected cutaway.
     keel.quad(a,b,[b[0],.06,0],[a[0],.06,0],oxide,HULL)
     let h=t?6:7
     let y=h===7&&i===2?22.57+sheer(x):yd(h,x),yy=h===7&&i===2?22.57+sheer(xx):yd(h,xx)
     // End the outer deck planking at the inboard panelling. The
     // staircase spans two decks, and the centreline is intentionally open.
     let inner=(u,v)=>i===2?Math.min(8.25,width(u,v))*s:0
     const floor=i===2?q:top
     floor.quad(hullPoint(x,y,s),hullPoint(xx,yy,s),[xx,yy,inner(xx,yy)],[x,y,inner(x,y)],teak,TEAK)
     // Railings follow the rise of the forecastle and poop decks.
     if(i!==2){
       let edgeP=(x,y)=>hullPoint(x,y,s,-.135)
       let start=edgeP(x,y),end=edgeP(xx,yy)
       top.quad(hullPoint(x,y,s),hullPoint(xx,yy,s),hullPoint(xx,yy-.142,s),hullPoint(x,y-.142,s),iron,IRON)
       top.rod(start,end,.066,teak,TEAK,4)
       for(let k=1;k<=3;k++){
         let h=k*.35
         top.rod([x,y+h,start[2]],[xx,yy+h,end[2]],k===3?.05:.026,k===3?teak:ivory,PAINT,4)
       }
       top.rod(start,[x,y+1.08,start[2]],.04,ivory,0,4)
     }
   }
 }
}
import {glassPane,sash} from './glazing.js'
// Bake the spill on the steel at the same centres and intensities as the
// apertures. Both sides use the same seeded layout. R is diffuse light,
// G is the narrow tail of a reflection, B is the shadow of the metal lip.
function lampField(){
 const w=2048,h=112,dx=w/270,dy=h/16
 const data=new Uint8Array(w*h*4)
 const map=new T.DataTexture(data,w,h)
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipMapLinearFilter
 map.generateMipmaps=true
 map.needsUpdate=true
 uniforms.lampField={value:map}
 return (x,y,radius,intensity)=>{
   const u=(x+135)*dx-.5,v=(y-9)*dy-.5
   const rad=radius+.04,amount=intensity*.004
   for(let i=Math.max(0,Math.ceil(u-1.72*dx));i<=Math.min(w-1,u+1.72*dx);i++){
     const a=(i-u)/dx
     const core=a*a/(rad*rad)
     if(core>35)continue
     const col=amount*Math.exp(-1.89*core)
     for(let j=Math.max(0,Math.ceil(v-8.3*dy));j<=Math.min(h-1,v+1.38*dy);j++){
       const b=(v-j)/dy,d2=core+b*b/(rad*rad)
       const k=(j*w+i)*4
       const light=amount*Math.exp(-d2*.297)*(b>=0?1:.6)
       const tail=b>0?col*Math.exp(-b*.51)*smooth(0,rad,b):0
       data[k]=Math.min(255,data[k]+light*255)
       data[k+1]=Math.min(255,data[k+1]+tail*255)
       data[k+2]=Math.max(data[k+2],255*(1-smooth(.9,2.1,d2)))
     }
   }
 }
}
function sideLights(q,s,illuminate){
 let r=rng(880)
 for(let j=3;j<7;j++){
  let x=-130,limit=j===3?92:126
  while(x<limit){
   let dx=j===6?1.86:j===5?1.84:j===4?2.09:2.24
   x+=dx
   if(j===6&&well(x)||j===3&&(x<-111||x>81)||x>123&&j===4||x>113&&j>4||x<-119&&j>4)continue
   let y=D[j]+sheer(x)+(j===5?1.66:1.45)
   let z=width(x,y),z2=width(x+.2,y)
   let angle=-s*Math.atan((z2-z)*5)
   let radius=j===6?.288:j===5?.261:j===4?.233:.182
   let color=[0xffb761,0xffe09f,0xffc775,0xffdc9a,0xd78b43,0xdf9946,0xfbbe77][Math.floor(r()*7)]
   let broad=j===6&&x<74&&x>-86
   if(s>0)illuminate(x,y,broad?.492:radius,(color>>8)&255)
   if(broad||j===5&&(x>-18&&x<38)){
     q.local(x,y,s*(z+.035),[0,angle,0],()=>{
       const h=broad?.91:.71,w=broad?.83:.61
       q.box(0,0,0,w+.19,h+.17,.105,0x362f2a)
       glassPane(q,0,0,s*.069,w,h,color)
       q.box(0,.24,s*.103,w,.065,.032,iron)
       q.box(0,h*.5+.12,s*.08,w+.25,.06,.12,ivory)
     })
   }else{
     q.local(x,y,s*(z+.035),[0,angle,0],()=>{
       const r=radius+.065
       q.cyl(0,0,0,r,.127,0x24211f,IRON,14,[R,0,0])
       glassPane(q,0,0,s*.066,r*1.935,r*1.935,color,true)
     })
   }
   if(j!==6&&r()<.13)x+=dx*(r()>.3?1:.42)
  }
 }
 for(let x of [123.2,126.6]){
  let y=19.08+sheer(x),z=width(x,y)
  q.cyl(x,y,s*z,.53,.25,0x0b111b,IRON,14,[R,0,-.24*s])
 }
}
function nameplate(group,s,x1,x2,y0,h,text,size=88,offset=.095){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=128
 let ctx=canvas.getContext('2d')
 ctx.fillStyle='#ffdfa0';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 '+size+'px Georgia,serif'
 ctx.save();ctx.translate(512,64);ctx.scale(922/ctx.measureText(text).width,1);ctx.fillText(text,0,3);ctx.restore()
 const map=new T.CanvasTexture(canvas);map.anisotropy=4
 const g=new T.PlaneGeometry(1,1,26,1),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=mix(x1,x2,.5+s*p.getX(i)),y=y0+sheer(x)+p.getY(i)*h
  p.setXYZ(i,x,y,s*(width(x,y)+offset))
 }
 const mat=new T.ShaderMaterial({uniforms:{ink:{value:map},rupture:uniforms.rupture,reveal:uniforms.reveal,endCut:uniforms.endCut,power:uniforms.power},side:T.DoubleSide,vertexShader:`
 varying vec2 v;varying vec3 pos;varying float yy;
 void main(){v=uv;pos=position;vec4 w=modelMatrix*vec4(position,1.);yy=w.y;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`
 varying vec2 v;varying vec3 pos;varying float yy;
 uniform vec3 rupture;uniform sampler2D ink;uniform float power,reveal,endCut;
 void main(){
 if(yy<10.54||rupture.x*pos.x<0.)discard;
 vec4 c=texture2D(ink,v);if(c.a<.24)discard;
 gl_FragColor=vec4(c.rgb*(.53+.24*power),1.);}`})
 const o=new T.Mesh(g,mat);group.add(o)
}
function superstructure(q,s){
 const r=rng(25)
 for(let d of [7,8]){
  const start=d===8?-76.6:-87.95,end=d===8?74.8:76.05,z=d===8?13.1:13.47,shift=d===8?0:.02
  const N=d===8?80:87
  const span=(end-start)/N
  for(let i=0;i<N;i++){
   let lo=start+i*span,hi=lo+span,x=(lo+hi)/2,y=yd(d,x)
   const floorZ=z*s,covered=d===8&&x>1
   const back=d===8?9.2:x<-48||x>40?11.6:13.25
   let wall=s*back
   const c=0xffc578+(r()<.3?0x001623:0)
   q.box(x,y+1.4,wall,span+.005,2.84,.16,ivory)
   q.box(x,y+1.48,wall+s*.13,span*.67,1.42,.12,0x553b2b)
   glassPane(q,x,y+1.5,wall+s*.235,span*.58,1.26,c)
   q.box(x,y+1.48,wall+s*.27,.065,1.43,.05,0x69442a)
   q.box(x,y+1.8,wall+s*.27,span*.66,.065,.05,0x69442a)
   q.box(x,y+.08,floorZ,.014+span,.28,.32,ivory)
   q.box(x,y+2.61,floorZ,.012+span,d===8?.49:.36,.36,ivory)
   q.box(x-span*.5,y+1.4,floorZ,d===8?.125:.133,2.65,.17,ivory)
   if(covered){
     q.box(x,y+.46,floorZ,span+.002,.75,.18,ivory)
     glassPane(q,x,y+1.57,floorZ,span-.15,1.35,r()<.44?0xeaaf64:0xffd598)
     q.box(x,y+1.02,floorZ+s*.06,span+.002,.095,.14,ivory)
     q.box(x,y+1.52,floorZ+s*.06,.068,1.82,.13,ivory)
   }else{
     for(let k=0;k<3;k++)q.box(x,y+.48+k*.3,floorZ+s*.05,span+.01,k===2?.063:.035,.06,k===2?teak:ivory)
     if(d===8&&i%3===0)q.ball(x,y+2.33,s*11.9,.145,.108,.143,0xffd298,LAMP,6)
   }
   const inner=s<0?-8.02:0
   q.quad([lo,yd(d,lo)+shift,inner],[hi,yd(d,hi)+shift,inner],[hi,yd(d,hi)+shift,floorZ],[lo,yd(d,lo)+shift,floorZ],teak,TEAK)
  }
  for(let x of [start,end]){
    let facing=x===end?1:-1,y=yd(d,x)
    q.box(x,y+1.34,s*z/2,.21,2.75,z,ivory)
    q.box(x+.115*facing,y+.103,s*z*.5,.312,.137,z+.143,ivory)
    q.box(x+.162*facing,y+2.668,s*z*.5,.443,.26,z+.215,ivory)
    q.box(x+.177*facing,y+2.798,s*z*.5,.457,.066,z+.221,teak,TEAK)
    q.box(x+.102*facing,y+.776,s*z*.5,.224,.066,z,ivory)
    for(let j=0;j<8;j++){
      const centre=(.5+j)*s*z/8
      q.local(x+.108*facing,y+1.55,centre,[0,facing*R,0],()=>{
        sash(q,d===8?1.182:1.014,d===8?1.208:1.116,r()<.31?0xffc376:0xffd79d,2)
      })
      const a=x+.236*facing
      q.box(a,y+.318,centre,.109,.587,.095,ivory)
      q.box(a-.049*facing,y+2.476,centre,.128,.108,.064,ivory)
    }
  }
 }
}
import {strips} from './visibility.js'
export function buildHull(group){
 if(typeof document!=='undefined')uniforms.lightWells={value:lightWells()}
 const illuminate=lampField()
 const top=new Kit(),keel=new Kit(true)
 for(let s of [-1,1]){
   let q=new Kit(s>0)
   const patches=[]
   shell(q,s,patches,top,s>0?keel:q);wellEnds(top,s);sideLights(q,s,illuminate);superstructure(q,s)
   if(s>0)platedShell(group,patches,hullPoint)
   bowers(q,s)
   nameplate(group,s,114.73,122.82,21.03,1.52,'T I T A N I C',82)
   nameplate(group,s,-128,-120.5,21.1,1.16,'T I T A N I C')
   nameplate(group,s,-127.7,-120.9,20.29,.64,'L I V E R P O O L',82)
   const side=strips(q.mesh(group))
   if(s>0)starboard(side)
   else side.renderOrder=2
 }
 // The starboard floor winds upwards. The visible face is underneath.
 // Looking down at the section, the tank top is the bottom of the view.
 const bottom=strips(keel.mesh(group))
 bottom.material.side=T.BackSide
 bottom.renderOrder=1
 strips(top.mesh(group)).userData.deckFitting=true
}
