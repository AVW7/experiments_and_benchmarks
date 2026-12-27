import * as T from 'three'
import {WL,width,smooth,clamp,mix} from './plan.js'
import {uniforms,rng,TAU} from './kit.js'
import {waterline,shellSurface} from './interface.js'
import {strike} from './contact.js'

// Chipped, bevelled ice. Preserve coincident vertices on the cleavage
// planes so the signed tetrahedra below measure a closed solid.
export function splinter(){
 const g=new T.IcosahedronGeometry(1,1),v=g.attributes.position
 for(let i=0;i<v.count;i++){
   let x=v.getX(i),y=v.getY(i),z=v.getZ(i)
   const t=.069*Math.cos(21*x+27*y-14*z)
   const a=x+.13*y-.119*z+t,b=Math.max(-.41+.143*x,Math.min(y+.11*z+t,.56-.373*x))
   v.setXYZ(i,a,b,z*(.67+.144*x)-.13*y+.47*t)
 }
 g.computeVertexNormals()
 let volume=0
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 for(let j=0;j<v.count;j+=3){
   a.fromBufferAttribute(v,j);b.fromBufferAttribute(v,j+1);c.fromBufferAttribute(v,j+2)
   volume+=a.dot(b.cross(c))/6
 }
 g.userData.volume=volume
 return g
}

// Allocate a fraction of the crushed material to distinct chips. The
// balance represents snow, powder and finely ground ice in the plume.
// Sort births by cumulative volume, not by clock time. Each chip must
// have broken free before it can be launched.
export function chips(shape,underwater=false,solution=strike){
 const r=rng(underwater?6741:2570),events=[]
 const key=underwater?'deepVolume':'nearVolume',grid=solution.grid
 const fraction=underwater?.012:.813
 const budget=grid.at(-1)[key]*fraction
 if(!budget)return events
 let total=0
 for(let i=0;i<(underwater?2136:488);i++){
   const scale=(.131+.869*r()**4)*(i%43===19?1.52:1)
   const sy=.472+r()*.855,sz=.54+r()*.817
   const volume=shape.userData.volume*sy*sz*scale**3
   events.push({sy,sz,scale,volume})
   total+=volume
 }
 let sum=0,j=0
 const ratio=Math.cbrt(budget/total)
 for(let e of events){
   e.size=e.scale*ratio
   e.volume*=budget/total
   sum+=e.volume
   while(j<grid.length-1&&grid[j][key]<Math.min(sum,budget)/fraction-1e-12)j++
   const p=grid[j]
   const strength=Math.cbrt(p.force/solution.peak)
   e.birth=p.time
   e.strength=strength
   e.twist=r()*TAU
   if(underwater){
     e.x=p.cx+3.13*(r()-.5)
     e.y=mix(3.1,p.cy,r())+(r()-.44)*1.89
     e.vy=(r()-.34)*2.17;e.vx=2.73+r()*6.83;e.vz=r()*2.8+.277
     e.life=2.07+r()*1.35
   }else{
     // Ejection toward the two ends of the pressure patch, then a
     // ballistic flight. Aft is negative in the moving hull frame.
     const forward=r()<.614,sign=forward?1:-1
     e.x=p.surfaceX+sign*(1.14+r()*3.69)
     e.z=width(e.x,WL)+.06+r()*.37
     e.vx=-p.speed+sign*(.732+r()*6.68)
     e.vz=clamp(-e.vx*.175+r()*.946-.23,.4,4.7)
     e.vy=(2.3+7.93*r())*strength/(1+e.size*1.74)
     e.life=4.38+8.55*r()
     e.speed=p.speed
   }
 }
 return events
}

export function chipAt(e,seconds){
 const dt=seconds-e.birth
 if(dt<0||dt>=e.life)return null
 const size=e.size*smooth(0,.037,dt)*(1-smooth(e.life-2,e.life,dt))
 const flight=Math.min(dt,e.vy/4.905),rest=dt-flight
 // Exponential drag relative to the water. The short damped dip on
 // re-entry is deeper for larger and faster slivers.
 const drag=(1-Math.exp(-rest*2.68))/2.68
 const x=e.x+e.vx*flight-e.speed*rest+(e.vx+e.speed)*drag
 const dip=.34*e.vy*rest*Math.exp(-rest*3.8/(.39+2.6*e.size))
 const rise=.017*Math.sin(4.14*rest+e.twist)*smooth(0,.35,rest)
 const y=WL+flight*(e.vy-4.905*flight)-dip+rise-size*.177
 const z=Math.max(e.z+e.vz*(flight+drag),width(x,y)+.036+size)
 return {x,y,z,size,flight,rest}
}

function jet(r,solution=strike){
 const start=[],dir=[],seeds=[]
 let maxForce=0
 for(let p of solution.grid)maxForce=Math.max(maxForce,p.surfaceForce)
 // Emit families of droplets. Each packet leaves with one velocity
 // and breaks up during flight. Sparse vapour surrounds the dense core.
 const drop=(x,y,z,t,vx,vy,vz,radius,a,seed)=>{
   start.push(x,y,z,t);dir.push(vx,vy,vz,radius);seeds.push(a,seed)
 }
 for(const p of solution.grid){
   if(p.force<=0)continue
   const thrust=p.force/solution.peak
   const shallow=p.surfaceForce/Math.max(1,maxForce)
   const pulse=.48*thrust+.52*shallow
   const count=Math.floor(9*pulse**.53+r())
   for(let i=0;i<count;i++){
     const sign=r()<.64?1:-1
     const x=mix(p.cx,p.surfaceX,shallow)+sign*(.43+r()*4.08)
     const z=width(x,WL)+.116+.58*r()
     const vx=-p.speed+sign*(1.35+9.8*r())
     const vz=-vx*.171+(r()-.074)*1.34
     const vy=(2.8+8.32*r()**1.05)*pulse**.275
     const intensity=.38+.62*Math.sqrt(pulse)
     const scatter=.19+r()*.47
     for(let j=0;j<22;j++){
       const u=r(),v=r(),speed=.86+.247*u
       const mist=j<3
       const area=mist?-(.18+.486*v):.008+.085*v**2.42
       const dt=(1-u)*.046
       drop(x+vx*dt,WL,z,p.time+dt,
         vx+.82*(r()-.5)*scatter,vy*speed,vz+(r()-.5)*scatter*1.42,area,
         intensity*(mist?.119:.46+.41*r()),r())
     }
   }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(start.length/4*3),3))
 for(const [name,array,n] of [['start',start,4],['velocity',dir,4],['seeds',seeds,2]]){
    geometry.setAttribute(name,new T.Float32BufferAttribute(array,n))
 }
 return geometry
}
const sprayVertex=shellSurface+`
 attribute vec4 start,velocity;
 attribute vec2 seeds;
 uniform float elapsed,pixelHeight,reveal,endCut;
 uniform mat4 course;
 varying vec4 mask;
 void main(){
   float dt=elapsed-start.w;
   float a=seeds.x;
   vec3 p=start.xyz+dt*velocity.xyz;
   p.y-=4.905*dt*dt;
   if(dt<=0.||p.y<=10.54||(p.x>reveal&&p.x<endCut)){
     gl_Position=vec4(0.,0.,2.,1.);gl_PointSize=1.;mask=vec4(0.);return;
   }
   float wid=hullHalfWidth(p.x,p.y);
   p.z=max(p.z,wid+.071);
   bool mist=velocity.w<0.;
   vec4 mv=viewMatrix*course*vec4(p,1.);
   float d=-mv.z;
   float size=abs(velocity.w)*pixelHeight*1.55/max(.64,d);
   if(mist)size*=.56+dt*.82;
   gl_Position=projectionMatrix*mv;
   gl_PointSize=clamp(size,1.,mist?137.:22.);
   a*=smoothstep(.0,.063,dt)*smoothstep(.0,.246,p.y-10.54);
   if(mist)a*=1.-smoothstep(.19,1.49,dt);
   mask=vec4(a*min(1.,size)*smoothstep(.19,1.09,d),velocity.w,seeds.y,dt);
 }`
const sprayFragment=waterline+`
 varying vec4 mask;
 uniform sampler2D grainMap;
 void main(){
   vec2 uv=gl_PointCoord-.5;
   float r=length(uv);
   if(meniscus()<0.||r>.5)discard;
   float a=mask.x;
   float mist=step(mask.y,0.);
   float core=1.-smoothstep(.027,.50,r);
   float glow=.10+.61*mask.z;
   if(mist>.5){
     float g=texture2D(grainMap,(uv*6.57+mask.z*174.82+1.41*mask.w)/256.).r;
     core*=.145+1.72*g;
   }else{
     float shine=exp(-118.*dot(uv+vec2(.132,.169),uv+vec2(.132,.169)));
     glow+=.7*shine;
     core*=.72+.43*smoothstep(.12,.31,r);
   }
   gl_FragColor=vec4(mix(vec3(.356,.558,.693),vec3(.998,1.10,1.16),glow),core*a);
 }`

export function flaking(scene){
 const geometry=splinter()
 let events=chips(geometry),prior=strike
 const mat=new T.ShaderMaterial({uniforms,vertexShader:`
   varying vec3 N,W,at,P;
   varying float seed;
   uniform mat4 course;
   void main(){
     N=normalize(mat3(course)*transpose(inverse(mat3(instanceMatrix)))*normal);
     at=(instanceMatrix*vec4(position,1.)).xyz;
     P=position;
     W=(course*vec4(at,1.)).xyz;
     seed=instanceColor.r;
     gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
   }`,fragmentShader:waterline+`
   varying vec3 N,W,at,P;
   varying float seed;
   uniform highp sampler3D inclusions;
   uniform float seaLevel,reveal,endCut;
   void main(){
     if(at.x>reveal&&at.x<endCut&&cameraPosition.z>0.)discard;
     if((at.y<seaLevel)!=(meniscus()<0.))discard;
     vec3 v=normalize(cameraPosition-W);
     vec3 g=texture(inclusions,P*.117+seed).rgb;
     vec3 grain=texture(inclusions,P*.32+seed+.076*g).rgb;
     vec3 n=normalize(N+.67*(g-.5)+.246*(grain-.5));
     vec3 L=normalize(vec3(.58,.71,.31));
     float rim=pow(1.-max(.0,dot(v,n)),3.);
     float spec=pow(max(0.,dot(normalize(v+L),n)),19.);
     float bulk=.51+.383*dot(n,L)+.239*grain.r+.133*g.b;
     vec3 color=mix(vec3(.155,.384,.551),vec3(.816,.945,1.02),.26+.67*g.r+.16*seed);
     color=color*bulk+vec3(.344,.481,.577)*rim+vec3(.911,.961,1.)*spec;
     color+=vec3(.34,.177,.086)*max(0.,-n.z)*(.5+g.g);
     gl_FragColor=vec4(color,1.);
   }`})
 const bits=new T.InstancedMesh(geometry,mat,events.length),temp=new T.Object3D(),colour=new T.Color()
 bits.setColorAt(0,colour)
 bits.frustumCulled=false;bits.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(bits)
 const foam=new T.Points(jet(rng(974)),new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:sprayVertex,fragmentShader:sprayFragment}))
 foam.frustumCulled=false;foam.renderOrder=3;scene.add(foam)
 return s=>{
   const t=s.seconds
   if(s.mask&&s.collision!==prior){
     prior=s.collision
     events=chips(geometry,false,prior)
     foam.geometry.dispose()
     foam.geometry=jet(rng(974),prior)
   }
   bits.visible=s.mask!==0&&t>0&&t<20
   foam.visible=bits.visible&&t<10
   if(!bits.visible)return
   let j=0
   for(const e of events){
     const p=chipAt(e,t)
     if(!p)continue
     const {x,y,z,size,flight,rest}=p
     temp.position.set(x,y,z)
     temp.rotation.set(.1+.35*Math.cos(e.twist+flight*6),e.twist+3.88*flight+rest*.44,.69*Math.cos(flight*4.32+e.twist))
     temp.scale.set(size,size*e.sy,size*e.sz)
     temp.updateMatrix()
     bits.setMatrixAt(j,temp.matrix)
     bits.setColorAt(j++,colour.setScalar(e.twist/TAU))
   }
   bits.count=j;bits.instanceMatrix.needsUpdate=true
   if(j)bits.instanceColor.needsUpdate=true
 }
}
