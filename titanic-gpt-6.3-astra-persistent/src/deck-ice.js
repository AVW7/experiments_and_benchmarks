import * as T from 'three'
import {berg,iceAxes,strike} from './contact.js'
import {deckY,width,WL,clamp,smooth,mix} from './plan.js'
import {rng,uniforms,TAU} from './kit.js'
import {splinter} from './spall.js'
import {waterline} from './interface.js'
import {deckSurface,stays} from './well.js'

// The forward well is below the forecastle. Use the same deck chord,
// rail line, hatch coaming and bitts as the exterior geometry.
const {sin,cos,sqrt,hypot,min,max,abs}=Math
const gravity=9.81,step=1/120
const obstacles=[
 // min x, max x, min z, max z, height above deck
 [82.78,89.22,-3.18,3.18,1.28],
 [83.14,84.86,7.32,8.22,1.08],[89.14,90.86,8.02,8.92,1.08],
 [78.72,81.3,7.82,10.38,4.05],[81.93,82.26,9.91,10.25,2.66],
 [93.78,96.5,5.91,7.24,3.85],[93.42,94.85,-.58,.58,5]
]
// Ship and berg share an inertial sea frame up to the first bounce.
// The start point is a vertex of the moving exposed ridge. The ejection
// velocity of the fragments is an assumption, bounded by the contact work.
function icePoint(o,t,id,p){
 const a=o.at(t),r=iceAxes(a.turn,a.bank,a.pitch)
 const x=p.getX(id)-berg.gx,y=p.getY(id)-berg.gy,z=p.getZ(id)-berg.gz
 return [a.ix+r.A*x+r.B*y+r.C*z,r.heave+r.D*x+r.E*y+r.F*z,a.iz+r.G*x+r.H*y+r.J*z]
}
function vesselPoint(o,t,x,y,z){
 const a=o.at(t),c=cos(a.yaw),s=sin(a.yaw),e=cos(a.roll),f=sin(a.roll)
 const dx=x-a.x,dz=z-a.z,side=dx*s+dz*c
 return [dx*c-dz*s,WL+y*e+side*f,side*e-y*f]
}
function path(o,p,id,birth,kick,size,spin,yaw,sy,sz,mu,rebound){
 const a=icePoint(o,birth,id,p),before=icePoint(o,birth-step,id,p)
 const [u,v,w]=a.map((n,i)=>(n-before[i])/step+kick[i])
 let x,y,z,vx=0,vy=0,vz=0,hits=0,flight=true,first=0,roll=0
 const trace=[]
 for(let j=0;j<step**-1*6;j++){
   const dt=j*step
   if(flight){
     const [px,py,pz]=vesselPoint(o,birth+dt,a[0]+dt*u,a[1]+dt*(v-gravity*dt*.5),a[2]+dt*w)
     if(j){vx=(px-x)/step;vy=(py-y)/step;vz=(pz-z)/step}
     x=px;y=py;z=pz
     // Only fragments that actually clear the step and the rail reach
     // this deck. The lower pressure plume is rendered separately.
     const d=x+1.16*size>96.295?7:6,edge=width(x,deckY(d,x))-(d===7?-.02:.135)
     if(z<=edge+size*1.16&&(d===7||z>=edge-size*1.16)&&y-size*1.16<deckY(d,x)+1.10)return null
     if(x<=76.2||y<deckSurface(x)+.21&&z>edge-size)return null
   }else{
     vx-=.383*step
     x+=vx*step;z+=vz*step;y+=vy*step-.5*gravity*step*step;vy-=gravity*step
     if(x<76.33+size){x=76.33+size;vx=abs(vx)*.27}
     if(z>=width(x,deckSurface(x))-.23-size)return null
   }
   const deck=deckSurface(x),bottom=deck+size*sy*.51
   for(const a of stays){
     if(abs(x-a.x)>1.93)continue
     const h=y-a.y,rr=(h<.16?.168:h<.98?.097:.057)+size*1.16
     if((x-a.x-a.dx*h)**2+(z-a.z-a.dz*h)**2<rr*rr)return null
   }
   for(const [l,r,b,f,h] of obstacles){
     if(x+size<=l||x-size>=r||z+size<=b||z-size>=f||y-size>=deck+h)continue
     if(flight)return null
     const d=min(x+size-l,r+size-x,z+size-b,f+size-z)
     if(d===x+size-l){x=l-size;vx=-abs(vx)*.26}
     else if(d===r+size-x){x=r+size;vx=abs(vx)*.26}
     else if(d===z+size-b){z=b-size;vz=-abs(vz)*.26}
     else{z=f+size;vz=abs(vz)*.26}
   }
   if(y<=bottom){
     if(flight){first=dt;flight=false}
     let speed=hypot(vx,vz)
     // Coulomb friction dissipates part of the grazing velocity on
     // impact and the rest during the short slide down the sheer.
     const vn=max(0,-vy+.038*vx),bounce=vn>.32&&hits<4?rebound*vn:0
     hits+=bounce>0?1:0
     const scale=max(0,1.-mu*max(gravity*step,vn+bounce)/max(.0001,speed))
     vx*=scale;vz*=scale
     vy=bounce+vx*.038;y=bottom
     spin*=bounce>0?.61:scale
   }
   roll+=step*spin
   trace.push([x,y,z,roll,yaw+roll*.69])
   if(!flight&&hypot(vx,vy,vz)<.021&&abs(y-bottom)<.002)break
 }
 if(flight||!hits||trace.length>=6/step)return null
 return {id,birth,first,size,sy,sz,hits,trace,kick}
}
export function pieceAt(e,time){
 if(time<e.birth)return null
 const r=clamp((time-e.birth)/step,0,e.trace.length-1)
 const j=Math.floor(r),a=e.trace[j],b=e.trace[j+1]
 if(!b)return a
 return a.map((v,k)=>mix(v,b[k],r-j))
}
// Subsample the ejecta to keep separated chips. Reject a whole path
// if their swept bounds would intersect, including a chip already at rest.
function crowded(e,k){
 const a=e.trace,b=k.trace
 const shift=Math.round((e.birth-k.birth)/step)
 const r=(e.size+k.size)*1.16+.072
 for(let j=max(0,-shift);j<max(a.length,b.length-shift);j++){
   const x=a[min(a.length-1,j)],y=b[min(b.length-1,j+shift)]
   if(abs(x[0]-y[0])>=r)continue
   if((x[0]-y[0])**2+(x[1]-y[1])**2+(x[2]-y[2])**2<r*r)return true
 }
 return false
}
export function deckPieces(g,o=strike){
 if(!Number.isFinite(o.hits[3])||!o.jointImpulse[3])return []
 const p=g.attributes.position,ids=[],r=rng(57104),list=[]
 for(let j=0;j<p.count;j++){
    if(p.getX(j)>5.19&&p.getX(j)<8.76&&p.getY(j)>11.88&&p.getZ(j)< -13.41)ids.push(j)
 }
 // Give each visible chip a distinct origin and landing place.
 for(let trial=0;trial<214&&list.length<24&&ids.length;trial++){
   const j=Math.floor(r()*ids.length),id=ids[j]
   const birth=o.hits[3]+.088+r()*.574
   const force=o.at(birth).force
   if(force<1)continue
   const speed=clamp(Math.cbrt(force/o.peak),.31,1)
   const size=.029+.085*r()**1.53
   const kick=[(r()-.5)*3.14,.52+r()*2.146,-(7.+3.81*r())*speed]
   const e=path(o,p,id,birth,kick,size,(r()-.5)*30,r()*TAU,.68+.554*r(),.67+r()*.386,.344+r()*.248,.14+.141*r())
   if(!e)continue
   if(list.some(k=>crowded(e,k)))continue
   ids.splice(j,1)
   list.push(e)
 }
 return list
}

export function iceOnDeck(scene,g){
 const geometry=splinter(),events=deckPieces(g)
 const mat=new T.ShaderMaterial({uniforms,vertexShader:`
   varying vec3 N,W,P,Q;
   varying float seed;
   void main(){
     P=position;
     Q=(instanceMatrix*vec4(position,1.)).xyz;
     N=normalize(mat3(modelMatrix)*transpose(inverse(mat3(instanceMatrix)))*normal);
     W=(modelMatrix*vec4(Q,1.)).xyz;
     seed=instanceColor.r;
     gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
   }`,fragmentShader:waterline+`
    varying vec3 N,W,P,Q;
    varying float seed;
    uniform highp sampler3D inclusions;
    uniform float power,seaLevel;
    void main(){
      if((W.y<seaLevel)!=(meniscus()<0.))discard;
      vec3 load=texture(inclusions,P*.138+seed).rgb-.5;
      vec3 chr=texture(inclusions,P*.394+seed+.102*load).rgb;
      vec3 n=normalize(N+.517*load+.21*(chr-.5));
      vec3 v=normalize(cameraPosition-W),l=normalize(vec3(.37,.64,.69));
      float rim=pow(1.-clamp(dot(n,v),.0,1.),3.);
      float flare=pow(max(0.,dot(n,normalize(v+l))),18.);
      vec3 colour=mix(vec3(.046,.169,.271),vec3(.865,.965,.985),.236+.382*chr.y+.19*seed);
      float vein=1.-smoothstep(.024,.083,abs(load.r+.076*load.b));
      float light=.37+.48*dot(l,n)+.412*chr.b+.28*load.x+.29*vein;
      vec3 lamp=vec3(82.10,23.31,10.08)-Q;
      float lampLux=power*10./(1.+dot(lamp,lamp));
      vec3 warm=vec3(1.1,.713,.363)*lampLux;
      float local=.192+.514*max(.0,dot(n,normalize(lamp)))+.41*pow(max(.0,dot(n,normalize(v+normalize(lamp)))),13.);
      vec3 reflected=reflect(-v,n);
      vec3 through=refract(-v,n,.763);
      float sky=smoothstep(-.32,.16,reflected.y);
      float gleam=pow(max(.0,dot(normalize(lamp),reflected)),34.);
      float air=pow(abs(load.g)*1.951,5.);
      vec3 col=colour*light+vec3(.13,.371,.541)*(rim+.27*sky)+vec3(.68,.915,1.)*flare+warm*local;
      col+=vec3(1.,.716,.379)*power*(.24*pow(max(.0,-through.y),3.)+.84*gleam);
      col+=vec3(.731,.844,.935)*(.934*air+.38*rim+pow(abs(dot(n,l)),53.));
      gl_FragColor=vec4(col,1.);
    }`})
 const bits=new T.InstancedMesh(geometry,mat,events.length)
 const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
   uniforms,depthWrite:false,transparent:true,side:T.DoubleSide,
   vertexShader:`varying vec2 xy;varying float weight;
      void main(){xy=2.*uv-1.;weight=instanceColor.r;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 xy;varying float weight;
     void main(){gl_FragColor=vec4(.005,.011,.015,weight*exp(-4.86*dot(xy,xy)));}`
 }),events.length)
 const dummy=new T.Object3D(),temp=new T.Vector3(),col=new T.Color()
 const inverse=new T.Quaternion(),up=new T.Vector3()
 const shape=geometry.attributes.position
 for(const m of [bits,shade]){
   m.frustumCulled=false;m.matrixAutoUpdate=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   m.setColorAt(0,col);scene.add(m)
 }
 bits.layers.enable(1)
 return s=>{
   const show=s.mask!==0&&s.collision===strike&&s.seconds>=strike.hits[3]&&s.f.h<24&&!s.aft
   bits.visible=shade.visible=!!show
   if(!show)return
   bits.matrix.copy(uniforms.hullInverse.value).invert()
   shade.matrix.copy(bits.matrix)
   bits.matrixWorldNeedsUpdate=shade.matrixWorldNeedsUpdate=true
   let n=0
   for(const event of events){
     const pos=pieceAt(event,s.seconds)
     if(!pos)continue
     let [x,y,z,r,a]=pos
     const {size,sy,sz}=event
     const h=deckSurface(x),slope=500*(deckSurface(x+.001)-deckSurface(x-.001))
     const above=max(0,y-h-size*sy*.51)
     const scale=size*smooth(0,.038,s.seconds-event.birth)
     if(scale<.0001)continue
     dummy.rotation.set(r,a,Math.atan(slope),'ZYX')
     dummy.scale.set(scale,scale*sy,scale*sz)
     if(above<size*2){
       // Settle on the lowest rotated vertex without snapping the rotation.
       up.set(-slope,1,0).applyQuaternion(inverse.copy(dummy.quaternion).invert()).multiply(dummy.scale)
       let minY=0
       for(let i=0;i<shape.count;i++)minY=min(minY,temp.fromBufferAttribute(shape,i).dot(up))
       y=mix(h-minY+above,y,smooth(size,2*size,above))
     }
     dummy.position.set(x,y,z);dummy.updateMatrix()
     bits.setMatrixAt(n,dummy.matrix)
     bits.setColorAt(n,col.setRGB((event.id*37%271)/271,0,0))
     dummy.position.set(x+.18*above,h+.005,z-.053*above)
     dummy.rotation.set(-Math.PI/2,0,Math.atan(slope),'ZYX')
     const w=scale*4.514+min(.4,above)
     dummy.scale.set(w,w*.812,1);dummy.updateMatrix()
     shade.setMatrixAt(n,dummy.matrix);shade.setColorAt(n,col.setRGB(.896*Math.exp(-14.*above),0,0))
     n++
   }
   for(const m of [bits,shade]){
     m.count=n;m.visible=n>0
     m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
   }
 }
}
