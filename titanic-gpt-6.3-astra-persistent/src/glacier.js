import * as T from 'three'
import {faceZ} from './contact.js'
import {smooth,mix} from './plan.js'
import {rng,TAU} from './kit.js'

const {cos,sin,exp,sqrt,abs,max,min,pow}=Math
const bell=x=>exp(-x*x)
const squash=(a,b,n)=>pow(abs(a)**n+abs(b)**n,-1/n)

// A broad, scalloped waterplane. The narrow part in contact with the
// steel is sampled more finely than the far side or deep underside.
// Each contour includes the wave-cut section and its overhangs.
export function glacier(options={}){
 const {depth=31.4838689,base=1,dx=-0.1519694,dz=-3.2157272,height=0.6510584}=options
 const angles=[]
 for(let j=0;j<256;j++){
   const t=j/256
   const steps=t>.646&&t<.902?4:t>.924||t<.235?2:1
   for(let i=0;i<steps;i++)angles.push(TAU*(j+i/steps)/256)
 }
 const n=angles.length,pts=[],idx=[],surf=[],random=rng(11014)
 const rim=angles.map(a=>{
   const u=cos(a),v=sin(a),r=squash(u,v,2.67)
   const broad=1+.052*sin(a*3.0+.615)+.044*cos(a*5-.77)+.028*cos(9*a)+.019*sin(17*a+.342)+.011*sin(29*a+.66)
   const low=.9+.042*cos(8.*a)+.013*sin(18*a)
   const x=23.14*u*r*broad,z=21.56*v*r*(.23+.77*broad)
   const ramp=.32*cos(4*a)+.17*sin(11*a+.81)+.13*cos(29*a+.166)+.067*sin(53*a)
   return {x,z,a,r,broad,low,ramp}
 })
 let rings=0
 function row(gen){
   const start=pts.length/3
   for(let j=0;j<n;j++){
     const p=gen(rim[j],j)
     pts.push(p[0],p[1],p[2]);surf.push(p[3]??1)
     if(!rings)continue
     const i=start+j,k=start+(j+1)%n
     if((j+rings)%2)idx.push(i-n,i,k,i-n,k,k-n)
     else idx.push(i-n,i,k-n,k-n,i,k)
   }
   if(!rings||pts[3*start+1]<.33)roundContour(start)
   rings++
 }
 // Clipping a scallop by a straight shear can otherwise fold two
 // neighbouring meridians back over one another. Redistribute only
 // reversed arcs, keeping radial distance and preserving the contact lip.
 function roundContour(start){
   const y=pts[start*3+1],foot=1-smooth(-18.,-.16,y)
   const cx=dx*foot,cz=4.56+dz*foot,eps=.00077
   const blocks=[]
   for(let j=0;j<n;j++){
     const id=3*(start+j)
     let a=Math.atan2(pts[id+2]-cz,pts[id]-cx)
     if(a-angles[j]<-Math.PI)a+=TAU
     if(a-angles[j]>Math.PI)a-=TAU
     let b={i:j,count:1,angle:a-j*eps}
     while(blocks.length&&blocks.at(-1).angle>b.angle){
       const last=blocks.pop()
       b.angle=(last.angle*last.count+b.angle*b.count)/(last.count+b.count)
       b.i=last.i;b.count+=last.count
     }
     blocks.push(b)
   }
   for(const {i,count,angle} of blocks)if(count>1){
     for(let k=i;k<i+count;k++){
       const j=3*(start+k),a=angle+k*eps
       const length=Math.hypot(pts[j]-cx,pts[j+2]-cz)
       pts[j]=cx+length*cos(a);pts[j+2]=cz+length*sin(a)
     }
   }
 }
 function water(y,s,o){
   const {a,x:X,z:Z,ramp}=o
   const loss=.097*bell((y-.34)*1.32)*(.53+.38*sin(a*6.71)+.36*cos(a*14.))
   const foot=1-smooth(-18.,-.16,y)
   const fissure=.62+.38*cos(23.*a-1.2)
   const rad=base*(s-loss+.0086*sin(37*a+y*.42)+.0181*sin(12*a-.31*y)+.009*sin(19*a+.3*y))
   const asymmetric=(dx+.11*sin(a*12.7))*foot
   let x=rad*X+asymmetric,z=rad*Z+4.56+dz*foot
   const near=(1-smooth(6.5,13.,abs(x)))*smooth(-19,-9,y)
   const flake=sin(22.*a+y*1.76+.81*sin(47*a+y))*.114+.038*sin(a*79.-3.31*y)
   const profile=(sin(88*a+.364*y)+.62*cos(56.*a-.367*y)+.43*cos(173*a+.14*y))*.126
   const drift=profile+flake+.061*(random()-.5)
   const wt=(1-near*.947)
   let notch=bell((y-.38-.4*ramp)*2.92)
   x+=wt*(drift-.481*notch*fissure)*cos(a)
   z+=wt*(drift-.481*notch*fissure)*sin(a)
   if(Z<0&&y>-19.1){
     // The pressure nose projects beyond the softer, scoured
     // shoulders. Eroded recesses lie behind the pressure envelope.
     const y0=y
     const groove=y< -1?bell((y+7.44)*.742):0
     y+=.119*sin(x*2.61+1.43)*groove*near+.062*sin(x*5.47-.69)*groove*near
     const edge=faceZ(x,y)
     const extent=-15.179+.0142*x*x+.196*y
     const fade=smooth(-19.1,-11.62,y)
     z=mix(z,edge,near)
     z=mix(z,max(z,min(edge,extent)),fade)
     const split=abs(sin(1.17*x+1.12*y+1.67*cos(.618*x+1.33*y)))
     const crack=abs(sin(2.66*x-.67*y+.18*sin(31*x)))
     const shoulder=near*(1-.62*groove)
     const cuts=.261*split**11+.079*crack**12+.163*abs(flake)+.011*random()
     z+=shoulder*(cuts+.091*abs(profile))
     if(y0>0)z+=.16*profile*smooth(0,1.68,y)
   }
   return [x,y,z,.983-.137*notch]
 }
 // The flat y = 0 contour is shared by the air and water volumes.
 let surface=0
 const profile=[[-depth,.151],[-.974*depth,.37],[-.91*depth,.592],[-.784*depth,.813],[-.632*depth,.958],[-.498*depth,1.061],[-12,1.124],[-9,1.116],[-7.44,1.084],[-5.4,1.058],[-3.2,1.03],[-1.52,1.023],[-.45,1.018],[0,1],[.326,1.012]]
 for(let j=0;j<profile.length;j++){
   let [y,s]=profile[j]
   let [u,r]=profile[j+1]??[y,s]
   const div=Math.max(1,Math.ceil((u-y)/(y< -12?6.4:y<-10?1.1:y< -4?.125:y< -1?.247:.127)))
   for(let k=0;k<div;k++){
     let yy=mix(y,u,k/div),ss=mix(s,r,k/div)
     if(yy===0)surface=pts.length/3
     row(o=>water(yy,ss,o))
   }
 }
 // Close the base at full depth, before adding the upper shore.
 const edge=pts.slice(-n*3)
 const coreZ=4.56
 function peak(x,z){
   const a=x+.261*z+.225*sin(.63*z)+.086*cos(1.46*x-.151*z)
   const b=z-.214*x+.263*cos(.652*x+.284*z)+.132*cos(1.277*z+.365*x)
   const plateau=(u,v,c,d,n)=>{
     const f=(u/c)**2+(v/d)**2
     return exp(-pow(f,n)*.767)
   }
   const east=plateau(a-6.84,b+12.212,6.816,8.79,2.948)*(13.199+.212*a-.092*b)
   const west=plateau(a+4.915,b+14.64,8.956,5.827,3.316)*(8.285+.239*a-.043*b)
   const back=plateau(a+5.961,b-6.546,7.842,7.621,4.556)*(21.56-.243*a-.344*b)
   const arm=plateau(x-7.826,z-8.038,8.33,7.89,3.421)*(6.857+.096*x-.221*z)
   const roof=plateau(a-1.14,b+2.395,7.677,8.06,3.694)*(12.141+.39*b)
   const bay=plateau(x+13.041,z+1.763,7.12,6.623,3.215)*(6.615-.137*x-.344*z)
   const main=max(east,west*.86,back,arm,roof*.81,bay*.52)
   const corner=abs(a-4.52-.463*b+.317*sin(.46*z)+.112*cos(1.37*x))
   const joint=abs(b-.331*a+7.295+.126*sin(.635*x)+.062*sin(2.878*x))
   const crack=bell(corner*2.536)+bell(joint*1.373)
   const ribs=sin(x*.671-z*.281)*.412+.329*sin(a*.353+z*.738)+.224*cos(1.426*b+.207*a)
   const chute=sin(3.41*x+.97*z+.47*cos(x))+.379*cos(4.95*z-.336*x)
   const wind=1+.124*ribs+.027*chute+.058*sin(.37*a-.345*b)
   const cleft=.127*exp(-(((x-11.487)+.36*z)**2)/.164)*smooth(-1.,-7.,z)
   return [height*max(0,main*wind*(1-.213*crack-cleft)),.98-.366*min(1,crack+4.*cleft)]
 }
 const layers=93
 for(let j=1;j<layers;j++){
   const k=j/layers,t=k*(.383+.617*k)
   row((o,i)=>{
     const {a,ramp,low}=o
     const rand=random()-.5
     const x=mix(edge[3*i],0,t),z=mix(edge[3*i+2],coreZ,t),w=z-coreZ
     const [h,shade]=peak(x,w)
     const crest=.321*low+.398*ramp+.47*cos(t*22.+.73*cos(8.*a))*exp(-4.41*t)
     const lift=1.-exp(-18*t)
     const texture=sin(1.72*z-.553*x)+.39*cos(2.817*x+.32*z)+.341*sin(3.12*x+1.19*z)
     const slope=.211*sin(39*a+3.3*t)+.111*sin(69*a-3.42*t)*sin(a*7.+.31)+.098*sin(91.*a+.7*t)
     let y=.326+lift*(.141+.669*crest*(1-t)+h+.241*texture+slope*exp(-4.072*t))
     y=max(.118,y)+rand*lift*sqrt(1-k)*(.108+.0181*h)
     // Scalloped erosion around the old waterline, where the swell
     // undercuts exposed walls. Keep the submerged load envelope.
     const face=smooth(2.3,5.9,h)*smooth(.36,.97,y)
     const scallop=1.39+.371*sin(12*a+.88*cos(18.*a))+.162*cos(31.*a+.39)+.071*sin(91.*a)
     const recess=bell((y-scallop)*1.867)
     const pipe=bell(2.327*sin(19.*a+.16*y+.69*cos(28.*a)))
     const ledge=bell((y-(scallop+.486))*5.38)
     const stria=.076*cos(71.*a+y*.26)+.04*cos(118*a+y*.18)
     const dx=face*(recess*(.451+.192*cos(23*a))-.124*ledge+.42*pipe+stria+.026*rand)
     const r=1-dx/21.8
     return [x*r,y,w*r+coreZ,shade*(1.-face*(.217*recess+.249*pipe))]
   })
 }
 const last=pts.length/3
 pts.push(0,.467+.241*.39+peak(0,0)[0],coreZ);surf.push(1)
 pts.push(dx,-depth-.216,coreZ+dz);surf.push(.92)
 for(let i=0;i<n;i++){
   const j=(i+1)%n
   idx.push(last-n+i,last,last-n+j)
   idx.push(i,j,last+1)
 }
 // An irregular high shoulder on the side facing the foredeck.
 // This shear dies out above the waterline, leaving the original
 // displacement, waterplane and submerged contact envelope untouched.
 const [rise,slopeX,slopeZ]=options.balance||[-.0444482619,-.0007692187,.0051224549]
 for(let j=surface*3;j<pts.length;j+=3){
   const x=pts[j],y=pts[j+1],z=pts[j+2]
   if(y<=.36)continue
   const a=bell((x-6.55)/3.73)*smooth(-4.1,-11.7,z)
   const b=bell((x-6.55)/2.86)*smooth(-2.4,-10.7,z)
   const crown=y*(1.+smooth(.36,2.4,y)*(rise+x*slopeX+z*slopeZ+.593*a))
   pts[j+1]=crown
   pts[j+2]=z-(3.26+.17*sin(3.71*x+.498*y))*b*smooth(7.,14.,crown)
 }
 const g=new T.BufferGeometry()
 g.userData={meridians:n,surface}
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('ambient',new T.Float32BufferAttribute(surf,1))
 g.setIndex(idx);g.computeVertexNormals()
 // Worn ice has bevels at the junction of stacked slabs. Smooth the
 // irradiance normal over a geodesic neighbourhood without rounding
 // any vertex on the contact envelope. A broad depression receives
 // less sky light than a knife edge.
 const N=g.attributes.normal.array,prev=new Float32Array(N)
 const A=g.attributes.ambient.array
 for(let step=0;step<3;step++){
   prev.set(N)
   for(let j=n;j<last;j++){
     const p=3*j,x=prev[p],y=prev[p+1],z=prev[p+2]
     let nx=x*1.362,ny=y*1.362,nz=z*1.362,occ=0,weight=0
     for(let dir=0;dir<4;dir++){
       const k=dir===0?j-n:dir===1?j+n:dir===2?j+(j%n===0?n-1:-1):j+(j%n===n-1?1-n:1)
       if(k>=last)continue
       const q=k*3
       const dx=pts[q]-pts[p],dy=pts[q+1]-pts[p+1],dz=pts[q+2]-pts[p+2]
       const l=1/(.074+sqrt(dx*dx+dy*dy+dz*dz))
       const w=.84*smooth(-.89,-.04,x*prev[q]+y*prev[q+1]+z*prev[q+2])
       nx+=w*prev[q];ny+=w*prev[q+1];nz+=w*prev[q+2]
       occ+=max(-.25,(x*dx+y*dy+z*dz)*l);weight++
     }
     const rec=1/max(1e-7,sqrt(nx*nx+ny*ny+nz*nz))
     N[p]=nx*rec;N[p+1]=ny*rec;N[p+2]=nz*rec
     if(step===2)A[j]*=1.-.94*max(-.067,min(.53,occ/weight))
   }
 }
 return g
}
