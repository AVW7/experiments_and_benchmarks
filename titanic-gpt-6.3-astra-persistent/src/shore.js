import * as T from 'three'
import {iceAxes,columns,iceRows} from './contact.js'
import {mix,clamp} from './plan.js'

// Radial waterline around the moving centre of gravity. The undersides
// and overhangs tilt through the surface. At each meridian, locate the
// first crossing as we move up from the base, then project the longest
// intersection onto a 1D strip for the water shader.
const bins=1024
const metres=40
export function shoreline(g){
 const P=g.attributes.position.array,field=g.attributes.loadMap?.array
 const {meridians:n,surface:ring}=g.userData
 const radius=new Float32Array(bins)
 const map=new T.DataTexture(new Uint8Array(bins*4),bins,1)
 map.wrapS=T.RepeatWrapping
 map.magFilter=map.minFilter=T.LinearFilter
 const angles=new Float32Array(n),radii=new Float32Array(n)
 const k=bins/(Math.PI*2)
 let valid=false,prev=NaN,previousMotion
 function offset(i,scars){
    if(!field||!scars||!field[i+2])return 0
    const a=field[i],b=field[i+1],col=Math.floor(a),row=Math.floor(b)
    const j=columns*row+col,dx=col<columns-1?1:0,dy=row<iceRows.length-1?columns:0
    return field[i+2]*mix(mix(scars[j],scars[j+dx],a-col),mix(scars[j+dy],scars[j+dx+dy],a-col),b-row)
 }
 function sample(m,scars){
   const {A,B,C,D,E,F,G,H,J}=iceAxes(m.turn,m.bank,m.pitch)
   const ox=m.ix-m.cgx,oz=m.iz-m.cgz
   const step=n*3
   for(let j=0;j<n;j++){
      let i=3*(ring+j)
      const h=m.iy+D*P[i]+E*P[i+1]+F*(P[i+2]+offset(i,scars))
      const sign=h>=0?-step:step
      let next=h
      const lo=j*3,hi=P.length-6
      while(i+sign>=lo&&i+sign<hi&&(sign<0?next>=0:next<0)){
        i+=sign
        next=m.iy+D*P[i]+E*P[i+1]+F*(P[i+2]+offset(i,scars))
      }
      let v=i-sign
      const a=P[i+2]+offset(i,scars),b=P[v+2]+offset(v,scars)
      const d=m.iy+D*P[v]+E*P[v+1]+F*b
      const t=clamp(-next/(d-next||1))
      const x=mix(P[i],P[v],t),y=mix(P[i+1],P[v+1],t),z=mix(a,b,t)
      const dx=ox+A*x+B*y+C*z,dz=oz+G*x+H*y+J*z
      angles[j]=k*Math.atan2(dz,dx)
      radii[j]=Math.hypot(dx,dz)
    }
    radius.fill(0)
    for(let j=0;j<n;j++){
      const l=j+1===n?0:j+1
      let a=angles[j],b=angles[l]
      if(b-a>bins/2)b-=bins
      if(a-b>bins/2)b+=bins
      if(b<=a)continue
      for(let s=Math.ceil(a);s<=b;s++){
         const index=(s+bins)%bins
         radius[index]=Math.max(radius[index],mix(radii[j],radii[l],(s-a)/(b-a)))
      }
    }
    const data=map.image.data
    // Two linear-filtered bytes retain sub-centimetre precision without
    // requiring floating-point texture filtering on mobile.
    for(let j=0;j<bins;j++){
       const length=Math.round(65535*clamp(radius[j]/metres))
       data[4*j]=length>>>8;data[4*j+1]=length&255
    }
    map.needsUpdate=true
    return radius
 }
 function update(m,scars,t,motion){
   const key=t<=0?-1+m.turn:t
   if(valid&&key===prev&&motion===previousMotion)return
   valid=true;prev=key;previousMotion=motion
   sample(m,scars)
 }
 return {map,sample,update}
}

export const contactLine=`
 uniform sampler2D shoreline;
 float iceDistance(vec2 position){
   float angle=atan(position.y,position.x)*.15915494309+.5/1024.;
   vec2 bytes=texture2D(shoreline,vec2(angle,.5)).rg;
   return length(position)-dot(bytes,vec2(256.,1.))*(40./257.);
 }`
