import {TAU,rng} from './kit.js'
import {clamp,smooth} from './plan.js'
import {margins} from './runout.js'
import {lip} from './tank.js'
import {hitAt} from './contact.js'

const random=rng(11821)
const seed=Array.from({length:55},()=>Array.from({length:8},random))

// The falling jet meets a shallow pool before it becomes submerged.
// Its downward momentum produces an irregular, outward-travelling sheet,
// which thins and breaks into smaller, independent ballistic droplets.
export function crown(mesh,drops,s,i,level,x,path,contact,strength,radius,z0=null){
 const {lo,hi,floor}=margins[i]
 const fall=path.duration*contact
 const elapsed=s.seconds-hitAt(i,s.sim.plan)-fall
 const g=9.81/Math.hypot(1,s.f.q)
 const vy=g*fall
 if(vy<.21||elapsed<=0||strength<.001)return
 const {t}=s
 const drift=path.linear/path.duration
 const head=Math.hypot(vy,drift)
 const size=clamp(radius*1.82,.187,.46)
 const impactZ=z0??1.344+.389*contact
 const pool=Math.max(0,level(i,x,impactZ)-floor)
 const splash=z0!=null?.91:(.61+.39*smooth(.09,.61,strength))*(1-.44*smooth(.19,.93,pool))
 const impulse=(z0==null?head:Math.min(9.41,head))*splash*Math.sqrt(strength)
 const zLimit=lip-.007
 const X=v=>clamp(v,lo+.015,hi-.015)
 const Z=v=>clamp(v,.127,zLimit)
 // Apply a common motion to neighbouring filaments as the source
 // pulses. Within each family keep gravity and launch time consistent.
 for(let j=0;j<seed.length;j++){
   const [a,b,c,d,e,f,h,w]=seed[j]
   const theta=TAU*(j+.33*c)/seed.length
   const dx=Math.cos(theta),dz=Math.sin(theta)
   const shove=.61*Math.sin(theta*5.41+t*9.6)+.39*Math.cos(theta*12.4-t*5.32)
   const along=impulse*(.247+.216*a+.048*shove)
   const U=dx*along+drift*.148
   const V=dz*along*.61
   const Y=impulse*(.22+.301*b**1.42+.052*shove)
   const left=x+dx*size*(.64+.391*c)
   const front=impactZ+.491*dz*size
   const base=Math.max(floor,level(i,left,front))-(z0==null?.032:.004)
   let l,r
   const stop=Math.min(.927*Y/g,elapsed)
   const spread=(.018+.169*d)*(.51+.49*strength)
   for(let m=0;m<=9;m++){
      let q=m/9,u=stop*q
      let phase=t-u
      let spin=.72*Math.sin(phase*16.16+c*52)+.321*Math.sin(phase*27.82+w*124)
      let xx=left+u*(U+.48*spin)
      let z=front+u*(V+.329*spin)
      let y=base+u*(Y-g*u*.5+.227*spin)
      let k=spread*(1.-.72*q)*(.86+.38*spin)*(z0==null?1:1.37)
      let opacity=strength*(.87-.29*q)*smooth(.012,.119,elapsed-u)*smooth(0.,.042,Math.min(xx-lo,hi-xx,zLimit-z))
      let c0=[X(xx-k*dz),y+.031*spin,Z(z+k*dx),0,u+e,-2-opacity]
      let c1=[X(xx+k*dz),y-.031*spin,Z(z-k*dx),1,u+e,-2-opacity]
      if(l)mesh.quad(l,r,c1,c0)
      l=c0;r=c1
   }
   for(let k=0;k<37;k++){
      const [p,q,l,m,n,bubble]=seed[(j*29+k*13)%seed.length]
      const speed=Y*(.74+.77*(p-.12))
      const duration=2*speed/g
      const time=((h*331+q+t/Math.max(.16,duration))%1)*duration
      if(time>=elapsed)continue
      const xx=left+time*(U*(.83+.36*l)+(b-.5)*.864)
      const z=front+time*(V+(m-.462)*1.17)
      const y=base+time*(speed-.5*g*time)
      if(xx<=lo||xx>=hi||z>=zLimit||z<.07||y<=floor||y<level(i,xx,z))continue
      const a=strength*(.43+.54*n)*smooth(.0,.061,time)*smooth(.0,.07,elapsed-time)
      const size=.003+.023*bubble**4
      drops.put(xx,y,z,size,a)
      if(k%6===0)drops.put(X(xx+.012),y+.021,z,size*.462,a*.62)
   }
 }
}
