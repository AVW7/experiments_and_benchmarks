import {clamp,mix} from './plan.js'

// Rolling resistance or static friction, then kinetic friction. This is
// an independent, one-dimensional prop model in *playback* seconds. The
// load on a level ship cannot move furniture. Cached samples make a scrub
// and a continuous playback agree, even after visiting another scenario.
export const resistance=[.048,.082,.121,.167]
export function looseObjects(tiltAt,seconds=113){
 const n=resistance.length,hz=60,dt=1/hz
 const data=new Float32Array((1+Math.ceil(seconds*hz))*n),velocity=new Float64Array(n)
 let built=0
 function advance(){
   let step=++built,q=tiltAt((step-.5)*dt)
   const g=9.81/Math.sqrt(1+q*q)
   for(let k=0;k<n;k++){
     let v=velocity[k],mu=resistance[k],u=v
     if(Math.abs(v)<.0001&&Math.abs(q)<=mu)u=0
     else{
       const a=g*(q-.74*mu*Math.sign(v||q))
       u=v+a*dt
       if(v*u<0)u=0
     }
     const index=step*n+k
     data[index]=clamp(data[index-n]+(v+u)*.5*dt,-5,5)
     velocity[k]=u
   }
 }
 return time=>{
   let pos=clamp(time,0,seconds)*hz
   while(built<Math.ceil(pos))advance()
   let index=Math.floor(pos)
   return resistance.map((_,i)=>mix(data[n*index+i],data[n*Math.ceil(pos)+i],pos-index))
 }
}
