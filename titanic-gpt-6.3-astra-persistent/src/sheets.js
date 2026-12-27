import {throat} from './damage.js'
import {aperture,hitAt} from './contact.js'
import {margins} from './runout.js'
import {rng} from './kit.js'
import {clamp,smooth} from './plan.js'

// Follow separate streaks from the deformed lip. Speed, spread and
// breakup vary across the split. Advect the disturbances with the
// material by sampling them at emission time.
const r=rng(8295),seed=Array.from({length:96},()=>[r(),r(),r(),r(),r(),r()])
export function rivulets(jets,particles,i,s,path,level,gap,strength,detail){
 const {lo,hi,floor}=margins[i]
 const {t}=s,elapsed=s.seconds-hitAt(i,s.sim.plan)
 const n=detail>0?72:12,steps=detail>0?26:12

 const v=path.linear/path.duration,gravity=path.ay/(path.duration**2)
 for(let k=0;k<n;k++){
   const amount=strength*(k<12?1:detail)
   const [a,b,c,d,e,f]=seed[k]
   const side=a*1.98-.99,src=throat(i,side)
   const flutter=t*11.4+c*457
   const w=(.006+.061*e)*(.27+.77*gap)
   const launch=src.y+(b-.5)*src.gap*gap
   const velocity=v*(.82+.324*d)
   const climb=1.18*(f-.45)-.124*side
   const initial=.819+.145*src.shape*gap
   const yaw=.266+.454*c
   const g=-gravity
   const surface=Math.max(floor,level(i,src.x+path.linear))
   const drop=launch-surface
   if(drop<=0)continue
   const stop=(climb+Math.sqrt(climb*climb+4*g*drop))/(2*g)
   const duration=Math.min(stop,elapsed)
   let L,R,impact
   for(let m=0;m<=steps;m++){
     const u=m/steps,age=duration*u
     const drift=flutter-age*11.4
     const spin=.61*Math.sin(drift*.844)+.28*Math.sin(drift*2.91+d)
     const roll=.67*Math.sin(1.277*drift)+.33*Math.sin(3.77*drift)
     let x=src.x+velocity*age+age*spin*.326
     let y=launch+age*(climb+.332*roll)-g*age*age
     const z=initial+.436*smooth(0,.099,age)+age*(yaw+.34*roll)+.096*d
     const onWall=x<=lo+.049||x>=hi-.049
     x=clamp(x,lo+.012,hi-.012)
     const ground=Math.max(floor,level(i,x,z))
     const hit=y<=ground||onWall
     y=Math.max(y,ground-.017)
     const radius=w*(.631+.46*roll+.43*age)
     const dx=radius*(1.+.64*spin),z0=clamp(z,.88,2.163)
     const op=amount*smooth(0,.108,aperture(i,s.seconds-age,s.sim.plan))*(.281+.52*b)*smooth(.0,.032,age)*smooth(.0,.203,y-ground)*(.521+.479*roll)
     const a0=[clamp(x-dx,lo+.009,hi-.009),y+radius,z0+radius*.518,0.,age+e,-2-op]
     const b0=[clamp(x+dx,lo+.009,hi-.009),y-radius,z0-radius*.396,1.,age+e,-2-op]
     if(m)jets.quad(L,R,b0,a0)
     L=a0;R=b0
     if(hit||m===steps){
       if((!onWall&&age>=stop-.003)||y<=ground+.029)impact=[x,ground,z0]
       break
     }
   }
   if(!impact)continue
   // A fast, shallow crown of droplets at each separate touchdown.
   const [ix,iy,iz]=impact
   for(let j=0;j<(detail>0?14:4);j++){
     const [h,p,q,r0,l]=seed[(41*k+7*j)%seed.length]
     const life=(t*(1.792+3.264*p)+h*31)%1
     const vx=h*2.62-1.72,vy=.78+1.689*q
     const age=vy/g*life
     if(age>elapsed-stop)continue
     const x=clamp(ix+age*vx+.083*(d-.5),lo+.026,hi-.026)
     const z=clamp(iz+(r0-.5)*1.267*age,.35,2.26)
     const y=iy+age*(vy-g*age)
     if(y>Math.max(floor,level(i,x,z)))particles.put(x,y,z,.006+.052*l**3,amount*(j<4?1:detail)*(1.-life**4))
   }
 }
}
