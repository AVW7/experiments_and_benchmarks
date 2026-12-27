import {center,compartment,deckY,clamp,mix,smooth} from './plan.js'

// Metres, radians and playback seconds. The hydraulic clock can run
// hundreds of times faster. A cup still needs time to fall in the image.
export const hz=40
const dt=1/hz,g=9.81
const {abs,sign,sin,cos,max,min,atan}=Math
// Every room samples the same ship and the same compartment levels, even
// when its close-up mesh arrives later, or the viewer jumps to a new time.
export function deckLoads(sim,collision,clockAt,impact){
 const frames=[]
 function at(step){
   const index=step*2
   if(frames[index])return frames[index]
   const age=step*dt,seconds=clockAt(age),f=sim.at(seconds)
   const early=sim.mask&&seconds<12
   const v=sim.mask&&age<19.8?collision.at(seconds):null
   const brake=early?clamp((collision.at(max(0,seconds-.042)).speed-collision.at(seconds+.042).speed)/.084,0,.43):0
   function gravity(body){
     const b=atan(body.q),c=cos(b)
     return {q:body.q,b,down:g*c,along:g*sin(b)+brake}
   }
   const fore=gravity(f),aft=f.aft?gravity(f.aft):fore
   const levels=f.water.map((h,i)=>f.vol[i]>.002?h-center(i)*(i>=10?aft:fore).q:-80)
   return frames[index]={fore,aft,levels,roll:(v?.roll||0)*(1-smooth(9.8,19.8,age)),brake}
 }
 return {at,impact}
}

// A local coordinate frame on the actual geometry, shared across all its
// levels of detail. A dry bolted fitting never enters this list.
export function portable(q,kind,x,y,z,options,draw){
 if(!q.body||q.onCarrier)return draw()
 const e=q.root.elements
 return q.body({kind,x:e[0]*x+e[4]*y+e[8]*z+e[12],
    y:e[1]*x+e[5]*y+e[9]*z+e[13],z:e[2]*x+e[6]*y+e[10]*z+e[14],...options},draw)
}
export function fitting(room,spec){
 const {kind,x,y,z}=spec
 const station=room.cx+x,bay=compartment(station)
 const base=deckY(room.d,station)
 const top=room.up>9?base+2.78:deckY(room.up,station)
 const cy=base+y+(top-base-room.h-.13)*clamp(y/room.h)
 // The table is level with its deck. Keep the change in deck height
 // between stations when a piece crosses the sheer near the bow.
 const grade=(deckY(room.d,station+.1)-deckY(room.d,station-.1))*5
 const seed=Math.abs(Math.sin(station*4.296+z*17.143+room.id*8.114))
 const {width=.08,height=.095,left=.16,right=.16,mu=.092,density=2.3}=spec
 // Use the same property layout for all bodies in the integration loop.
 const floorL=min(0,-room.w/2+.126+width-x),floorR=max(0,room.w/2-.126-width-x)
 return {kind,x,y,z,slot:-1,room:room.id,station,bay,base,cy,grade,seed,width,height,
   hero:!!spec.hero,source:!!spec.source,limit:spec.limit||.35,length:spec.length||0,roller:spec.roller||0,
   fall:!!spec.fall,run:spec.run||.42,ceiling:top-cy-.24,drop:cy-base,
   left:clamp(left,0,-floorL),right:clamp(right,0,floorR),
   floorL,floorR,
   mu:mu*(spec.precise?1:.92+.16*seed),density,
   inertia:spec.mass||1,pendant:kind==='pendant',cup:kind==='cup',
   floating:density<1,rest:spec.rest??width}
}

// A light has a fixed pin and two angular degrees of freedom. The bob
// follows the apparent vertical. Drag increases once the shade gets wet.
function swing(b,o,G,L,wet){
 const k=g/b.length,damp=1.14+.4*b.seed+wet*4.3
 o.w+=(k*sin(G.b+L.brake/g-o.a)-damp*o.w)*dt
 o.a+=o.w*dt
 o.spin+=(k*sin(-L.roll-o.roll)-damp*o.spin)*dt
 o.roll+=o.spin*dt
 if(abs(o.a)>b.limit){o.a=b.limit*sign(o.a);o.w*=-.19}
}
function still(){
 return {x:0,v:0,y:0,vy:0,a:0,w:0,roll:0,spin:0,air:0,wet:0,slosh:0,liquid:0,spill:0}
}
function rock(o,dv,b){
 // An impulse through the feet pitches the back of a chair forward.
 o.w+=clamp(dv*.91/max(.15,b.height),-1.95,1.95)
 if(b.cup)o.slosh+=clamp(dv*5,-3.8,3.8)
}
function stepBody(b,o,L){
 const G=b.bay>=10?L.aft:L.fore
 const level=L.levels[b.bay]+G.q*(b.station+o.x)-b.cy-b.grade*o.x
 const depth=level-o.y
 const wet=clamp((depth+(b.length||0))/b.height)
 o.wet=wet
 if(b.pendant){swing(b,o,G,L,wet);return}
 const prevV=o.v
 const buoyancy=wet/b.density
 const weight=max(0,1-buoyancy)
 const floating=b.floating&&(buoyancy>1||o.y>.0001)
 const free=o.air===1||floating
 const normal=G.down*weight
 // Coulomb friction with a separate breakaway threshold. A wet surface
 // loses grip. Submerged objects feel drag even after leaving a table.
 const friction=b.mu*normal*(1-.51*wet)
 const drive=(G.along-G.down*clamp(b.grade,-abs(G.q)*.56,abs(G.q)*.56))*(1-buoyancy)
 let next=o.v+drive*dt
 if(!free){
   if(abs(o.v)<.0002&&abs(drive)<=friction)next=0
   else next=sign(next)*max(0,abs(next)-.71*friction*dt)
 }
 o.v=next/(1+dt*(wet*(2.45+abs(next)*2.12)+.14))
 o.x+=(prevV+o.v)*.5*dt
 if(b.fall&&!o.air&&(o.x>b.right&&b.floorR>b.right+.02||o.x< -b.left&&b.floorL< -b.left-.02)){
   o.air=1
   o.w-=sign(o.x)*(1.37+min(3.2,abs(o.v)*2.64))
 }
 const low=o.air?max(b.floorL,-b.left-(b.run||.42)):-b.left
 const high=o.air?min(b.floorR,b.right+(b.run||.42)):b.right
 if(o.x>high||o.x<low){
   o.x=clamp(o.x,low,high)
   const inSpeed=o.v
   o.v=abs(o.v)>.105?-.17*o.v:0
   if(abs(inSpeed)>.079)rock(o,o.v-inSpeed,b)
 }
 if(b.roller){
   o.a=-o.x/b.roller
   return
 }
 if(o.air===1){
   o.vy=(o.vy-normal*dt)/(1+wet*dt*2.8)
   o.y+=o.vy*dt
   o.a+=o.w*dt
   // Lowest corner of the rotated object touches the deck first.
   const contact=-b.drop+abs(sin(o.a))*b.rest-min(0,cos(o.a)*b.height)
   if(o.y<=contact){
     o.y=contact
     o.vy*=-.18
     o.w-=sign(o.x)*abs(o.vy)*1.8
     o.v*=.79
     if(o.vy<.23){o.vy=0;o.air=2}
   }
 }else if(o.air===2){
   const side=b.height<.055?0:-sign(o.x)*Math.PI*.5
   o.w+=dt*(131*(side-o.a)-14*o.w)
   o.a=clamp(o.a+o.w*dt,-2,2)
   o.y=-b.drop+abs(sin(o.a))*b.rest-min(0,cos(o.a)*b.height)
 }else{
   if(floating){
     // Displaced volume is proportional to the immersed part of the
     // proxy. The upthrust and gravity act at different centres.
     o.vy=(o.vy+dt*G.down*(buoyancy-1))/(1+dt*(2.86+abs(o.vy)*1.72))
     o.y+=dt*o.vy
     const top=max(0,b.ceiling-b.height-.072)
     if(o.y<0||o.y>top){o.vy=0;o.y=clamp(o.y,0,top)}
   }
   const lean=floating?clamp(G.b+(.18+.23*b.seed)*clamp(o.y/.56),-.59,.59):0
   const k=floating?10:86
   o.w+=dt*((lean-o.a)*k-(floating?2.3:8.1)*o.w)
   o.a=clamp(o.a+dt*o.w,-(floating?.62:.113),floating?.62:.113)
 }
 if(b.cup){
   // The liquid settles towards horizontal and lags acceleration of the
   // saucer. A collision launches a damped wave relative to the china.
   const target=G.b-o.a+(L.brake-clamp((o.v-prevV)/dt,-3,3))/g
   o.slosh+=dt*(161*(target-o.liquid)-4.2*o.slosh)
   o.liquid=clamp(o.liquid+o.slosh*dt,-.34,.34)
   if(o.air||wet>.71)o.spill=min(1,o.spill+dt*4.4)
 }
}
function write(b,a,o,t,out,k){
 const x=mix(a.x,o.x,t),angle=mix(a.a,o.a,t),y=mix(a.y,o.y,t)
 const lift=b.pendant||o.air||b.roller?0:max(0,abs(sin(angle))*b.rest-y)
 out[k]=b.station;out[k+1]=b.cy;out[k+2]=b.z;out[k+3]=angle
 out[k+4]=x;out[k+5]=y+b.grade*x+lift;out[k+6]=0;out[k+7]=mix(a.roll,o.roll,t)
 out[k+8]=mix(a.liquid,o.liquid,t);out[k+9]=mix(a.spill,o.spill,t)
 out[k+10]=b.kind==='lamp'?clamp(1-o.wet*1.44)*clamp(2.1-abs(angle)*1.52):1
}
// One contact list per room. Neighbours share an impulse along the
// deck only when their footprints overlap across the ship. The transverse
// separation is fixed for most slides, so the contact distance is constant.
function contacts(items){
 const hits=[]
 for(let j=0;j<items.length;j++){
   const b=items[j]
   if(b.pendant)continue
   for(let i=0;i<j;i++){
     const a=items[i]
     if(a.pendant||abs(a.y-b.y)>.06)continue
     const dz=abs(a.z-b.z),r=a.width+b.width
     if(dz>=r)continue
     const distance=Math.sqrt(r*r-dz*dz),gap=abs(a.x-b.x)
     if(gap<distance-.016||gap>distance+a.left+a.right+b.left+b.right+.02)continue
     hits.push(a.x<=b.x?[i,j,min(distance,gap)]:[j,i,min(distance,gap)])
   }
 }
 return hits
}
function resolve(a,b,A,B,d){
 if((a.x===0&&b.x===0)||a.air!==b.air||a.air===1)return
 if(!a.air&&abs((A.y+a.y)-(B.y+b.y))>max(.06,min(A.height,B.height)))return
 const over=A.x+a.x+d-B.x-b.x
 if(over<=.00001)return
 const split=B.inertia/(A.inertia+B.inertia)
 const minA=a.air?max(A.floorL,-A.left-A.run):-A.left,maxB=b.air?min(B.floorR,B.right+B.run):B.right
 const moveA=min(max(0,a.x-minA),max(over*split,over-(maxB-b.x)))
 a.x-=moveA;b.x+=min(max(0,maxB-b.x),over-moveA)
 const closing=a.v-b.v
 if(closing<=0)return
 const impulse=closing*(closing>.082?1.16:1)
 a.v-=split*impulse;b.v+=(1-split)*impulse
 if(closing>.082){rock(a,-split*impulse,A);rock(b,(1-split)*impulse,B)}
}

// Rewind restores exact state (including velocity and contact modes) from
// a checkpoint. Only the two bounding steps are interpolated for display.
export function roomTrack(items,loads){
 let n=0,current=items.map(still),previous=items.map(still)
 const pairs=contacts(items),cache=[]
 function restore(step){
   const start=Math.max(0,Math.floor((step-1)/(hz*4)))
   const saved=cache[start]
   current=saved?saved.map(o=>({...o})):items.map(still)
   previous=current.map(o=>({...o}))
   n=saved?start*hz*4:0
 }
 function advance(end){
   if(end<n)restore(end)
   while(n<end){
     const L=loads.at(n+.5)
     for(let i=0;i<items.length;i++){
       if(n+1===end)Object.assign(previous[i],current[i])
       stepBody(items[i],current[i],L)
     }
     for(let pass=0;pass<2;pass++)for(const [i,j,d] of pairs)resolve(current[i],current[j],items[i],items[j],d)
     if(++n%(4*hz)===0)cache[n/(4*hz)]=current.map(o=>({...o}))
   }
 }
 // Work towards a future camera destination in bounded slices. Sampling
 // still goes through the same fixed steps, including the last pair
 // needed to interpolate at a non-integral display time.
 function sample(time,out){
   const p=max(0,time-loads.impact)*hz
   advance(Math.ceil(p))
   const t=n?1+p-n:1
   for(let i=0;i<items.length;i++)write(items[i],previous[i],current[i],t,out,items[i].slot*12)
   return current
 }
 sample.prime=(time,steps)=>{
   const end=Math.ceil(max(0,time-loads.impact)*hz)
   if(end>n)advance(min(end,n+steps))
   return n>=end
 }
 return sample
}
