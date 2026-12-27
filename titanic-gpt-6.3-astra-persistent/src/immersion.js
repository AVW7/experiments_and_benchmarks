import * as T from 'three'
import {uniforms,rng,TAU} from './kit.js'
import {X,mix,deckY,clamp} from './plan.js'
import {funnels} from './funnels.js'

// Track points on the elliptical shell as the casing rolls about a rim.
// Position and velocity at the first downward crossing of still water
// set the location, time and scale of each fan of spray.
const intervals=38,levels=9,sectors=16,rays=38
function position(row,x,y,z){
  const height=row.ey+(y-row.ey)*row.co-(z-row.ez)*row.si
  const cross=row.ez+(z-row.ez)*row.co+(y-row.ey)*row.si
  return [row.offset+(x+height*row.q)*row.c,(height-row.h-x*row.q)*row.c,cross]
}
export function crossings(sim,i,curve){
 if(!Number.isFinite(curve.start))return []
 const x=funnels[i],s=i%2===0?1:-1
 const deck=deckY(9,x),ey=deck+2.28,ez=2.896*s
 const dt=(curve.end-curve.start)/intervals
 const sample=Array.from({length:intervals+1},(_,j)=>{
   const t=curve.start+j*dt,theta=curve(t)*s
   const f=sim.at(t),{h,q,offset}=x<X[10]&&f.aft?f.aft:f
   return {t,co:Math.cos(theta),si:Math.sin(theta),ey,ez,h,q,c:1/Math.hypot(1,q),offset}
 })
 const out=[]
 for(let j=0;j<levels;j++){
   const H=mix(4.4,20.305,j/(levels-1))
   for(let k=0;k<sectors;k++){
     const a=(k+.337*j)*TAU/sectors
     const u=3.734*Math.cos(a),z=2.896*Math.sin(a)
     const x0=x+u*.98907-H*.14746,y=deck+.61+u*.14746+.98907*H
     let p=position(sample[0],x0,y,z)
     if(p[1]<0)continue
     for(let l=1;l<sample.length;l++){
       const row=sample[l]
       const q=position(row,x0,y,z)
       if(q[1]<=0){
        const f=p[1]/(p[1]-q[1])
        out.push({
          x:mix(p[0],q[0],f),z:mix(p[2],q[2],f),
          t:row.t-dt*(1-f),speed:(p[1]-q[1])/dt,
          vx:(q[0]-p[0])/dt,vz:(q[2]-p[2])/dt,
          radial:Math.cos(a),side:s
        })
        break
       }
       p=q
     }
   }
 }
 return out
}
export function funnelSpray(scene){
 const strikes=Array.from({length:4},()=>new T.Vector4(0,0,-100,0))
 uniforms.plunges={value:strikes}
 const g=new T.BufferGeometry()
 const count=4*levels*sectors*rays
 const attr=()=>new T.BufferAttribute(new Float32Array(count*4),4)
 const start=attr(),flow=attr(),seed=attr()
 const r=rng(70043)
 for(let i=0;i<count;i++)seed.setXYZW(i,r(),r(),r(),r())
 g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(count*3),3))
 g.setAttribute('entry',start);g.setAttribute('flight',flow);g.setAttribute('seed',seed)
 const m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:`
  attribute vec4 entry,flight,seed;
  uniform mat4 course;
  uniform float seaLevel,elapsed,pixelHeight;
  varying vec4 haze;
  void main(){
    float t=elapsed-entry.z-seed.z*.074;
    float power=min(1.,entry.w/16.);
    bool mist=seed.a>.93;
    float vy=min(12.47,.641*entry.w)*(.411+.786*seed.g*seed.g);
    float stop=.203874*vy;
    float time=mist?stop+.626:stop;
    if(t<.0||t>time){
      gl_Position=vec4(.0,.0,-2.,1.);
      gl_PointSize=1.;haze=vec4(.0);return;
    }
    float u=t/time;
    float r=mist?1.:.0;
    vec2 start=entry.xy+vec2(seed.x-.5,seed.y-.5)*.772;
    float outward=sign(flight.w);
    vec2 kick=vec2(flight.z*4.86+3.7*(seed.x-.5),outward*(.8+2.18*seed.b));
    vec2 delta=(.361*flight.xy+power*kick)*t;
    float h=t*(vy-4.905*t);
    if(mist)h=vy*.072+t*(.316+.71*seed.x)+.328*power;
    vec4 mv=viewMatrix*course*vec4(start.x+delta.x,seaLevel+.021+h,start.y+delta.y,1.);
    gl_Position=projectionMatrix*mv;
    float size=mix(.044+.23*seed.a*seed.a,1.51+u*1.816,r);
    gl_PointSize=clamp(size*pixelHeight/max(.7,-mv.z),1.,71.);
    float opacity=smoothstep(.0,.149,u)*(1.-smoothstep(.54,1.,u))*(.113+.729*power);
    haze=vec4(opacity,mist?.041:.967,seed.x,seed.y);
  }`,fragmentShader:`
  varying vec4 haze;
  void main(){
    float r=length(gl_PointCoord-.5);
    if(r>=.5)discard;
    float edge=1.-smoothstep(.036,.491,r);
    vec3 color=vec3(.44,.617,.781)*(.69+.824*haze.z);
    gl_FragColor=vec4(color,edge*haze.x*haze.y);
  }`})
 const obj=new T.Points(g,m)
 obj.frustumCulled=false;obj.renderOrder=4;scene.add(obj)
 let last,countUsed=0
 return (s,curves)=>{
   obj.visible=false
   const silent=curves.every(c=>!c.start||s.seconds<c.start-.41||s.seconds>c.end+9.1)
   if(last!==s.sim||silent){
     last=null
     for(let v of strikes)v.w=0
   }
   if(silent)return
   if(last===s.sim){
     obj.visible=countUsed>0
     return
   }
   last=s.sim;countUsed=0
   // Keep each group of seeds at fixed offsets for the whole crossing,
   // even as droplets from an earlier section reach the surface.
   for(let i=0;i<4;i++){
     const entries=crossings(s.sim,i,curves[i])
     let ax=0,az=0,at=0,amount=0
     for(const e of entries){
       if(e.speed<.73)continue
       const pressure=e.speed**2
       ax+=pressure*e.x;az+=pressure*e.z;at+=pressure*e.t;amount+=pressure
       for(let k=0;k<rays;k++){
         start.setXYZW(countUsed,e.x,e.z,e.t,clamp(e.speed,0,19))
         flow.setXYZW(countUsed++,e.vx,e.vz,e.radial,e.side)
       }
     }
     if(amount>0)strikes[i].set(ax/amount,az/amount,at/amount,clamp(Math.sqrt(amount/26866),0,1.21))
   }
   if(!countUsed)return
   obj.visible=true
   g.setDrawRange(0,countUsed)
   for(let a of [start,flow]){
     a.clearUpdateRanges();a.addUpdateRange(0,countUsed*4)
     a.needsUpdate=true
   }
 }
}
