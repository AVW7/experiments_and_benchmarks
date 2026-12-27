import * as T from 'three'
import {WL,clamp,deckY,X,mix} from './plan.js'
import {uniforms} from './kit.js'
import {funnelSpray} from './immersion.js'
import {funnels} from './funnels.js'

const A=[-88.85-36.6*.141,deckY(6,-88.85)+36.6]
const F=[94.1-33.8*.141,deckY(6,94.1)+33.8]
const length=Math.hypot(A[0]-F[0],A[1]-F[1]),sag=2.44
const unstretched=length+8*sag*sag/(3*length)
function locate(f,[x,y]){
 const c=1/Math.hypot(1,f.q)
 return [f.offset+(x+y*f.q)*c,WL+(y-f.h-x*f.q)*c]
}
export function span(f){
 const a=locate(f.aft||f,A),b=locate(f,F)
 return Math.hypot(b[0]-a[0],b[1]-a[1])
}
// Two strings of equal masses, attached at their respective yards. Keep
// the time integration in uncompressed seconds even on a backward scrub.
const n=23,dt=1/40
export function parted(sim,t0){
 const f=sim.at(t0),a=locate(f.aft,A),b=locate(f,F)
 function chain(side){
   return Array.from({length:n+1},(_,i)=>{
     let k=side?1-i*.5/n:i*.5/n
     let x=mix(a[0],b[0],k),y=mix(a[1],b[1],k)
     return {x,y,px:x,py:y}
   })
 }
 const h=[chain(0),chain(1)]
 const interval=unstretched/(2*n)
 const history=[]
 let steps=0
 const snapshot=()=>history.push(h.flat().flatMap(p=>[p.x,p.y]))
 snapshot()
 function advance(){
   const s=sim.at(t0+(++steps)*dt)
   for(let side=0;side<2;side++){
     const arr=h[side],body=side?s:s.aft
     const [u,v]=locate(body,side?F:A)
     arr[0].x=u;arr[0].y=v
     for(let j=1;j<=n;j++){
       const p=arr[j],drag=p.y<WL?.79:.994
       const motion=Math.min(drag,18*dt/Math.hypot(p.x-p.px,p.y-p.py))
       const x=p.x+(p.x-p.px)*motion
       const y=p.y+(p.y-p.py)*motion-9.81*dt*dt
       p.px=p.x;p.py=p.y;p.x=x;p.y=y
     }
     for(let k=0;k<10;k++)for(let j=1;j<=n;j++){
       const l=arr[j-1],r=arr[j],x=l.x-r.x,y=l.y-r.y
       const d=1-interval/Math.max(.001,Math.hypot(x,y))
       const t=(j===1?1:.5)*d
       r.x+=x*t;r.y+=y*t
       if(j>1){l.x-=x*t;l.y-=y*t}
       // Catch the hanging strands on the housetops.
       const c=1/Math.hypot(1,body.q)
       let sx=((r.x-body.offset)-(r.y-WL)*body.q)*c
       const sy=body.h+((r.x-body.offset)*body.q+r.y-WL)*c
       if((sx>X[10])===!!side&&Math.abs(sx)<79&&sy<31&&sy>30.55){
         const dx=(31-sy)*body.q*c,dy=(31-sy)*c
         r.x+=dx;r.y+=dy
         // A position correction must not become a launch impulse.
         r.px+=dx;r.py+=dy
         const into=Math.min(0,((r.x-r.px)*body.q+r.y-r.py)*c)
         r.px+=into*body.q*c;r.py+=into*c
       }
     }
   }
   if(steps%2===0)snapshot()
 }
 return time=>{
   const idx=clamp((time-t0)/(2*dt),0,(sim.seconds-t0)/(2*dt))
   while(history.length<Math.floor(idx)+2)advance()
   const i=Math.floor(idx)
   return history[i].map((p,j)=>mix(p,history[i+1][j],idx-i))
 }
}
function wires(scene){
 const material=new T.ShaderMaterial({uniforms,
  vertexShader:`
    uniform mat4 helmsman;
    varying vec3 p;
    varying float light;
    void main(){
     vec4 v=helmsman*instanceMatrix*vec4(position,1.);
     p=v.xyz;
     light=dot(normalize(mat3(instanceMatrix)*normal),vec3(.3,.75,.58));
     gl_Position=projectionMatrix*viewMatrix*v;
    }`,
  fragmentShader:`
   varying vec3 p;varying float light;
   uniform float seaLevel,power;
   void main(){
    if(p.y<seaLevel)discard;
    vec3 tint=mix(vec3(.094,.125,.131),vec3(.255,.201,.157),power);
    gl_FragColor=vec4(tint*(.85+.5*light),1.);
   }`})
 const m=new T.InstancedMesh(new T.CylinderGeometry(.031,.031,1,4,1,true),material,n*2*4)
 m.frustumCulled=false;m.layers.enable(1);m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(m)
 let last,t0,drop
 const rod=new T.Object3D(),dir=new T.Vector3(),up=new T.Vector3(0,1,0)
 function set(p,q){
   const len=dir.set(q[0]-p[0],q[1]-p[1],0).length()
   rod.scale.y=len;rod.quaternion.setFromUnitVectors(up,dir.normalize())
   for(let z of [-3.6,-1.2,1.2,3.6]){
     rod.position.set((p[0]+q[0])*.5,(p[1]+q[1])*.5,z)
     rod.updateMatrix();m.setMatrixAt(m.count++,rod.matrix)
   }
 }
 return ({sim,f,seconds,final})=>{
  if(last!==sim){
    t0=Infinity;drop=null;last=sim
    for(let i=0;i<sim.frames.length;i++){
      const s=sim.frames[i]
      if(!s.aft||span(s)<unstretched*1.005)continue
      let l=sim.frames[i-1].t,r=s.t
      for(let j=0;j<12;j++){
        let half=(l+r)*.5
        if(span(sim.at(half))<unstretched*1.005)l=half;else r=half
      }
      t0=r;break
    }
  }
  const a=locate(f.aft||f,A),b=locate(f,F)
  m.visible=Math.max(a[1],b[1])>WL&&final<1
  if(!m.visible)return
  m.count=0
  if(seconds<t0){
    const l=span(f),height=Math.sqrt(Math.max(0,(unstretched-l)*3*l/8))
    let p=a
    for(let i=1;i<=2*n;i++){
       const u=i/(2*n)
       const q=[mix(a[0],b[0],u),mix(a[1],b[1],u)-4*u*(1-u)*height]
       set(p,q);p=q
    }
  }else{
    drop||=parted(sim,t0)
    const pts=drop(seconds)
    for(let start of [0,2*n+2])for(let j=0;j<n;j++){
      const i=start+j*2
      set([pts[i],pts[i+1]],[pts[i+2],pts[i+3]])
    }
  }
  m.instanceMatrix.needsUpdate=true
 }
}

// A flooded uptake can no longer support its shell. Integrate the rotation
// about a rim of the casing under an estimated lateral water load, gravity
// and drag. The sides and strengths of the stays are illustrative.
export function tiltCurve(sim,x){
 const body=f=>x<X[10]&&f.aft?f.aft:f
 const depth=f=>body(f).h+x*body(f).q-deckY(9,x)-2.5
 const i=sim.frames.findIndex(f=>depth(f)>1.12)
 if(i<=0)return ()=>0
 const p=sim.frames[i-1],q=sim.frames[i]
 const t0=mix(p.t,q.t,(1.12-depth(p))/(depth(q)-depth(p)))
 const history=[0],end=1.61,step=.025
 let speed=0,theta=0
 for(let j=1;j<=480&&theta<end;j++){
    const f=sim.at(t0+j*step)
    const ratio=clamp(depth(f)/12)
    const moment=.788*Math.sin(theta)+.159+ratio*.92
    speed+=(moment-(.14+ratio*.74)*speed*Math.abs(speed))*step
    theta=Math.min(end,theta+step*speed)
    history.push(theta)
 }
 return Object.assign(t=>{
    let k=clamp((t-t0)/step,0,history.length-1)
    return mix(history[Math.floor(k)],history[Math.ceil(k)],k%1)
 },{start:t0,end:t0+(history.length-1)*step})
}
export function rigging(group){
 const aerial=wires(group.parent),splash=funnelSpray(group.parent)
 const frames=group.children.filter(m=>m.userData.stack!=null)
 const v=new T.Vector3(),r=new T.Matrix4()
 let last,curves
 return s=>{
   aerial(s)
   if(last!==s.sim){
     curves=funnels.map(x=>tiltCurve(s.sim,x));last=s.sim
   }
   splash(s,curves)
   for(const m of frames){
     const {stack:i,stay}=m.userData,x=funnels[i]
     const side=i%2===0?1:-1
     const theta=curves[i](s.seconds)
     uniforms.down.value.setComponent(i,theta)
     if(stay){m.visible=theta<.106;continue}
     const y=deckY(9,x)+2.28
     v.set(x,y,2.896*side)
     m.matrix.makeTranslation(v.x,v.y,v.z)
      .multiply(r.makeRotationX(side*theta))
      .multiply(r.makeTranslation(-v.x,-v.y,-v.z))
     m.matrixAutoUpdate=false;m.matrixWorldNeedsUpdate=true
   }
 }
}
