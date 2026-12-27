import {sill,clamp,mix,smooth, X} from './plan.js'
import {trajectory,localWater} from './stream.js'
import {margins} from './runout.js'
import {rng,TAU} from './kit.js'

// Real cross-flow is computed by flood.js. In section the aggregate
// opening appears at the visible edge of the transverse bulkhead.
// Critical depth at a free overfall is 2/3 of the upstream head.
// Flux / speed gives the wet cross section at the brink. Use the
// thickness of the submerged layer when both sides are above the sill.
export function overfall(f,j,upstream,downstream){
 const amount=f.cross[j]
 if(Math.abs(amount)<=.007)return null
 const dir=amount>0?-1:1,receiver=dir<0?j:j-1,crest=sill(j)
 const {q}=localWater(f,receiver),g=9.81/Math.hypot(1,q)
 const head=upstream-Math.max(crest,downstream)
 if(head<.002)return null
 const u=Math.min(3.45,Math.sqrt(2*g*head/3))
 const flux=Math.abs(amount),width=clamp(flux/(u*head*.66667),.168,1.49)
 const depth=Math.min(.927*head,flux/(u*width))
 const start=X[j]+.151*dir,lip=upstream-.54*depth
 const {lo,hi,floor}=margins[receiver]
 const path=trajectory(start,lip,u*dir,q,downstream+dir*.151*q,floor,lo+.039,hi-.039)
 if(!path)return null
 const speed=Math.hypot(path.wall==null?u+dir*path.duration*g*q:0,g*path.duration)
 return {j,dir,receiver,crest,upstream,downstream,start,head,u,g,q,width,depth,flux,path,speed,lo,hi,floor}
}

const r=rng(76509)
const particles=Array.from({length:2467},()=>[r(),r(),r(),r(),r(),r()])
const symmetric=(a,b)=>Math.sign(a)*Math.abs(a)**b
// The liquid sheet accelerates and thins. As eddies roll off the lip,
// small differences in launch speed separate some ribbons from the core.
// Ripple phases depend on emission time, including after a seek.
export function curtain(c,jets,drops,t,strength,detail,level){
 const {j,dir,start,upstream,depth,width,head,g,path,lo,hi,u,speed,receiver:i,floor}=c
 const reach=path.duration
 const center=1.316,margin=.026
 const xclip=x=>clamp(x,lo+.003,hi-.003)
 const zclip=z=>clamp(z,.292,2.221)
 const yAt=(x,z)=>Math.max(floor,level(i,x,z))
 const [land]=path.at(1),drop=upstream-yAt(land,center)
 if(drop<.001)return null
 const loops=detail>0?45:16
 const sides=detail>0?38:12
 const submerged=smooth(.001,.24,head)
 const half=width*.499
 let previous
 // Carry the higher surface around the lip, across its full width.
 for(let n=-3;n<=loops;n++){
   const a=clamp(n/loops)
   const forward=reach*a
   const time=t-forward
   const [x,y]=path.at(a)
   const vx=forward>=path.hit?0:path.linear/reach+c.q*g*forward,vy=-g*forward,V=Math.hypot(vx,vy)
   const thin=u/Math.max(u,V)
   const shed=smooth(.0,.423,forward)
   const base=depth*.54*thin
   const row=[]
   for(let k=0;k<=sides;k++){
      const angle=TAU*k/sides
      // A nearly rectangular section at the crest becomes a rounded,
      // corrugated curtain as the free edges contract.
      const normal=dir*symmetric(Math.cos(angle),.368+.55*a)
      const side=symmetric(Math.sin(angle),.777)
      const vortex=.682*Math.sin(side*11.32+time*7.16)+.318*Math.cos(time*17.07-side*19.34)
      const wrinkled=.47*Math.sin(7.5*side+time*13.13)+.51*Math.cos(time*7.519+side*26.43)
      const d=normal*(base*(.981+.141*vortex)+shed*(.042+.051*a)*submerged)
      const wave=(vortex*.093+wrinkled*.122)*shed*submerged
      const wobble=wave*(.45+.64*a)
      let xx=xclip(x-vy/V*d+wobble),yy=y+vx/V*d
      let zz=zclip(center+side*half*(1.-.216*a+.131*wrinkled*shed)+wobble*.619)
      let age=forward
      if(n<=0){
        const b=(n+3)/3,top=normal*dir
        xx=mix(X[j]-dir*.59,start,b)
        yy=upstream-depth*.54*(1.-top)*b+Math.min(0.,.043*(b-1)*top)
        yy=Math.max(yy,c.crest+.002)
        zz=zclip(center+side*half*(1.+.107*(1.-b)))
        age=-(1.-b)*.728/Math.max(.41,u)
      }else{
        // Extend all filaments a little past the lowest moving trough.
        yy+=wave*.357-.076*a**8*submerged
        yy=Math.max(yAt(xx,zz)-.078,yy)
      }
      const alpha=strength*(1.-.21*shed+.12*vortex)
      row.push([xx,yy,zz,k/sides,age,Math.min(.995,alpha)])
      if(previous&&k>0)jets.quad(previous[k-1],previous[k],row[k],row[k-1])
   }
   previous=row
 }
 const power=Math.min(1,speed*.123)
 // Ballistic free filaments peel away at the sides.
 const count=detail>0?86:8
 const v=path.linear/reach
 const steps=detail>0?20:7
 for(let k=0;k<count;k++){
   const [a,b,e,d,f,h]=particles[k+171]
   const lateral=2*a-1
   const z0=center+half*lateral
   const initial=upstream-b*depth*.963
   const flow=v*(.657+.548*d)
   const section=reach*1.12
   const w=(.017+.084*e*e)*Math.min(1.093,depth*2.46)
   let aa,bb
   for(let m=0;m<=steps;m++){
     const dt=m/steps*section
     const spin=(t-dt)*10.976+a*26.8
     const toss=.73*Math.sin(spin)+.27*Math.sin(1.871*spin)
     const vx=flow+(h-.63)*.238*toss
     const x=start+dt*(vx+.5*g*c.q*dt)
     const y=initial+dt*(.063+.171*toss-.5*g*dt)
     const z=zclip(z0+dt*(.14*lateral+.147*toss))
     const quiver=w*(1.+.383*toss)
     const surface=yAt(x,z)
     const alpha=strength*(k<8?1:detail)*(.333+.771*f)*smooth(0,.147,dt)*submerged
     const a0=[xclip(x-quiver),Math.max(surface-.046,y),z-.073*quiver,.0,dt+a,-2-alpha]
     const b0=[xclip(x+quiver),Math.max(surface-.046,y),z+.073*quiver,1.,dt+a,-2-alpha]
     if(aa)jets.quad(aa,bb,b0,a0)
     aa=a0;bb=b0
     if(y<surface-.038||x<=lo||x>=hi)break
   }
 }
 // Resolve the spray in the receiving bay. Neither a rivulet nor a
 // drop can jump through a closed neighbouring bulkhead.
 const scatter=(k,x,y,z,w,a,bubble=false)=>{
   if(x<=lo+margin||x>=hi-margin||z<.168||z>2.216||y<floor+.013||a<.007)return
   if(!bubble&&y<=yAt(x,z))return
   drops.put(x,y,z,w,a*(k<148?1:detail),+bubble)
 }
 const E=strength*power*submerged
 for(let k=0;k<(detail>0?2113:148);k++){
   const [a,b,h,d,e,f]=particles[k]
   const wet=E*(.63+.36*a)
   // Detached from the free sheet, still falling.
   const elapsed=((t/Math.max(.212,reach*1.06)+b*76.1)%1)*reach*1.06
   const vx=v*(.39+.932*a)+.152*Math.sin(6.32*(t-elapsed)+72.*h)
   const x=start+elapsed*(vx+.5*g*c.q*elapsed)
   const y=upstream-depth*f+elapsed*(.451*(d-.663)-g*.5*elapsed)
   const z=center+width*(e-.5)+elapsed*(h-.5)*.7
   scatter(k,x,y,z,.003+.02*d**4,wet*smooth(.0,.146,elapsed))
   // At the toe, some incident kinetic energy goes into a fountain.
   const jump=power*(.825+3.596*h**1.4)
   const life=2*jump/g
   const dt=((t/life+b*135)%1)*life
   const direction=a*TAU
   const dx=Math.cos(direction),dz=Math.sin(direction)
   const reachX=(.186+.289*d)*power
   const ix=land+dx*reachX,iz=center+dz*reachX*.811
   const base=yAt(ix,iz)
   const Xp=ix+dt*(dx*(.783+1.88*e)+v*.197)
   const Yp=base+dt*(jump-.5*g*dt)
   const Zp=iz+dt*dz*(.77+1.121*d)
   scatter(k,Xp,Yp,Zp,.004+.038*f**3,wet*(1.-(dt/life)**4))
   if(k%4===0){
     const f0=(t*(1.102+h)+e*21.881)%1
     const radius=.213+f0*(.776+.691*e)
     const x0=land+dx*radius,z0=center+dz*radius*.58
     const h0=f0*(1.-f0)*(1.17+.8*b)*power
     const puff=E*(.54+.389*b)*(1.-f0)**1.54
     scatter(k,x0,yAt(x0,z0)+h0,z0,.064+.121*d,puff)
   }
   if(k%3===0){
     const phase=(t*(.62+.51*h)+f*7.83)%1
     const bx=ix+dx*(.289+.487*phase),bz=iz+dz*.239
     const by=yAt(bx,bz)-(.036+phase*(.34+1.13*e))*power
     scatter(k,bx,by,bz,.009+.034*d*d,wet*.864*(1.-phase),true)
   }
 }
 return {x:land,strength:strength*submerged,r:.336+.531*power,fall:c}
}
