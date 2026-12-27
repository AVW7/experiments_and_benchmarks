import * as T from 'three'
import {uniforms,rng,TAU,inspectionLayer} from './kit.js'
import {smooth,clamp,mix,width,WL} from './plan.js'
import {strike,hitAt,fractureTime,baseline} from './contact.js'
import {fault} from './plating.js'
import {splinter,chips} from './spall.js'
import {areas} from './flood.js'

import {shellSurface,waterline} from './interface.js'

function plume(group,r,params,faults,solution,plan){
 const start=[],speed=[],misc=[]
 // Ejection depends on the sampled contact force. A few cohesive pockets
 // of fine bubbles travel together before turbulent diffusion wins out.
 for(let j=0;j<1248;j++){
   const p=solution.grid[Math.floor(r()*834)]
   if(p.force<1e4)continue
   const strength=Math.sqrt(p.force/solution.peak)
   const x=p.cx+(r()-.5)*3.1
   const y=mix(3.1,p.cy,r())+(r()-.5)*1.18
   const vx=2.86+r()*7.7,vz=.34+r()*1.49,vy=-.63+r()*(1.95+strength)
   for(let i=0;i<22;i++){
     const haze=i<2
     const spread=i<11?.131:.619
     start.push(x+(r()-.5)*spread,y+(r()-.5)*spread,.012+r()*.206,p.time)
     speed.push(vx+(r()-.5)*spread*5,vy+(r()-.5)*spread*2,vz+spread*r(),(haze?-.64-.45*r():.003+.029*r()**3))
     misc.push(strength,r(),r(),-1)
   }
 }
 // Converging streamlines in front of a slit. Conservation in a
 // cylindrical control surface gives u_r ~ 1/r. Use r² as the clock,
 // limiting the final speed at the throat to the orifice velocity.
 for(let i=0;i<16;i++){
   const f=faults[i]
   const count=i===3?2310:i<6?832:198
   for(let j=0;j<count;j++){
     const k=f.rows[3+Math.floor(r()*(f.rows.length-6))]
     const a=(r()-.5)*2.87
     const reach=.16+r()**1.37*1.084
     const size=j%25===0?-.13-.19*r():.004+.021*r()**3
     start.push(k.x,k.y,k.shape,hitAt(i,plan))
     speed.push(.67+1.17*r(),Math.sin(a)*reach,Math.cos(a)*reach,size)
     misc.push(r(),r(),r(),i)
   }
 }
 // Air carried down by the breaking bow crest and by surface contact
 // with the iceberg. A parcel first descends with a short-lived eddy,
 // then the bubbles rise through the wake at their own terminal speed.
 const air=rng(50241)
 for(let j=0;j<1290;j++){
   const hit=j>=765
   const point=solution.grid[Math.floor(air()*864)]
   if(hit&&point.surfaceForce<50000)continue
   const ridge=1.67+21.6*air()
   const d=hit?134.1-point.surfaceX:ridge
   const x=hit?point.surfaceX+(air()-.5)*7.581:134.1-d
   const z=hit?.137+air()*.81:.27+.061*d+(.78+.057*d)*(air()-.593)*.793
   const birth=hit?point.time:air()*7.57-2.92
   const pulse=hit?Math.min(1.7,Math.sqrt(point.surfaceForce/1.97e6)):.94-.023*ridge
   const plunge=(.84+air()**2*4.51)*pulse
   const vx=(.81+air()*.247)*point.speed
   for(let k=0;k<19;k++){
     let haze=k<2
     const span=k<14?.274:.828
     const size=haze?-.546-air()*.69:.0058+air()**3*.0241
     start.push(x+span*(air()-.5),WL-.036-air()*.13,z+.36*span*(air()-.5),birth)
     speed.push(vx+span*(air()-.5),plunge*(.751+air()*.523),.234+1.21*air(),size)
     misc.push(pulse,air(),air(),-2)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(start.length/4*3),3))
 for(let [name,list] of [['birth',start],['velocity',speed],['seed',misc]])g.setAttribute(name,new T.Float32BufferAttribute(list,4))
 const material=new T.ShaderMaterial({uniforms:params,transparent:true,depthWrite:false,
  vertexShader:shellSurface+`
    attribute vec4 birth,velocity,seed;
    uniform float elapsed,starScale,reveal,endCut,flux[16],tears[16],pixelHeight,seaLevel;
    varying vec4 surf;
    void main(){
      float dt=elapsed-birth.w;
      vec3 p=birth.xyz;
      float size=velocity.w;
      float alpha=0.;
      bool fine=size>0.;
      float lum=.57+.43*seed.y;
      if(dt>0.&&seed.w< -1.5){
        float drag=1.-exp(-dt*2.63);
        float turb=sin(6.28*seed.y+dt*6.1+birth.y);
        float radius=abs(size);
        float rise=fine?.15+.264*smoothstep(.0,.025,radius):.145;
        p.x-=velocity.x*dt;
        p.y+=rise*dt-.38*velocity.y*drag+.151*turb*drag;
        p.z=max(.071,p.z+velocity.z*dt+.376*turb*drag);
        alpha=(.65+.37*seed.x)*smoothstep(.0,.031,dt)*(1.-smoothstep(1.,3.,dt));
        if(!fine){
          size*=.214+.681*drag;
          alpha*=.18*(1.-smoothstep(.391,2.15,dt));
        }
      }else if(dt>0.&&seed.w<0.){
        float drag=1.-exp(-dt*1.3);
        float turb=sin(6.33*seed.y+dt*7.+birth.y);
        p.x-=velocity.x*dt+(10.79-velocity.x)*(dt-drag/1.3);
        p.y+=velocity.y*drag+(.14+.43*seed.z)*dt+.162*drag*turb;
        p.z+=velocity.z*(1.-exp(-dt*2.8))+.147*turb*drag;
        alpha=(.347+.614*seed.x)*smoothstep(.0,.058,dt)*(1.-smoothstep(1.46,3.61,dt));
        if(!fine){
          size*=.27+drag;
          alpha*=.126*(1.-smoothstep(.24,2.1,dt));
        }
      }else if(dt>0.&&seed.w>=0.){
        int i=int(seed.w+.5);
        float v=flux[i];
        float phase=fract(seed.z+dt*(.55+.62*seed.x)*1.32);
        float u=(sqrt(1.013-phase)-.114)*1.12;
        float spin=.413*sin(5.1*u+seed.x*6.283);
        float f=sin(spin),c=cos(spin);
        float yp=velocity.y*c-velocity.z*f;
        float zp=velocity.z*c+velocity.y*f;
        p.x+=velocity.x*u*u+.024*sin(seed.y*6.28+u*3.14)*u;
        p.y+=yp*u;
        p.z=max(.009,(zp+.055)*u)-.39*birth.z*exp(-u*6.);
        alpha=smoothstep(.0,.36,phase)*tears[i]*v*(1.-smoothstep(.98,1.,phase))*smoothstep(.1,.38,dt+.08);
        alpha*=fine?.447+.45*seed.y:.113;
        lum*=.73+.853*phase;
      }
      if(alpha<.001||(p.x>reveal&&p.x<endCut)){
        gl_Position=vec4(0.,0.,2.,1.);gl_PointSize=1.;surf=vec4(0.);return;
      }
      p.z+=hullHalfWidth(p.x,p.y);
      vec4 world=modelMatrix*vec4(p,1.);
      vec4 mv=viewMatrix*world;
      gl_Position=projectionMatrix*mv;
      float d=-mv.z;
      float pixels=abs(size)*pixelHeight*1.57/max(.08,d);
      gl_PointSize=clamp(pixels,1.,fine?37.:286.);
      float sub=1.-smoothstep(seaLevel-.35,seaLevel,world.y);
      float weight=fine?min(1.,.37+pixels*.36):min(1.,240./max(1.,pixels));
      float near=smoothstep(.21,1.6,d)*(1.-smoothstep(14.,53.,d));
      surf=vec4(alpha*weight*near*sub,lum,size,seed.y);
    }`,fragmentShader:waterline+`
    varying vec4 surf;
    uniform sampler2D grainMap;
    void main(){
      vec2 uv=gl_PointCoord-.5;
      float r=length(uv);
      if(r>=.5||meniscus()>.0)discard;
      float soft=1.-smoothstep(.17,.5,r);
      float a=surf.x;
      vec3 rgb=vec3(.54,.869,1.)*surf.y;
      if(surf.z>0.){
        float rim=1.-smoothstep(.03,.114,abs(r-.349));
        float shine=exp(-78.*dot(uv+vec2(.133,.201),uv+vec2(.133,.201)));
        float n=.47+.72*rim+.88*shine;
        rgb*=n;
        a*=soft*(.74+.56*rim);
      }else{
        vec2 tc=(uv*7.+149.*surf.w)/256.;
        float g=texture2D(grainMap,tc).g;
        a*=soft*soft*(.23+1.16*g);
      }
      gl_FragColor=vec4(rgb,a);
    }`})
 const points=new T.Points(g,material)
 points.layers.enable(inspectionLayer);points.frustumCulled=false;points.renderOrder=4;group.add(points)
 return points
}

function debris(group,r,params,faults,solution,plan){
 // High drag in water shortens the ballistic part of a flight. The
 // remaining drift is aft. Steel settles, ice rises. The same positions
 // are obtained by rewinding, pausing or scrubbing directly to a frame.
 const geometry=splinter()
 const entries=chips(geometry,true,solution).map(e=>({...e,t:e.birth,i:-1,theta:e.twist,steel:false}))
 for(let i=0;i<16;i++){
   const rows=faults[i].rows
   for(let j=0;j<rows.length-1;j++){
     let k=rows[j]
     if(k.shape<.31)continue
     const lip=r()<.5?-1:1
     const t=hitAt(i,plan)+fractureTime(i,plan)*(.33-k.u*.25)+.49*r()**2
     const y=k.y+lip*(.052+.44*k.gap)
     entries.push({i,x:k.x,y,t,size:.007+.027*r()**.68,vy:(r()-.5)*2.8,vx:1.2+r()*3.4,vz:1.01+r()*3.17,theta:r()*TAU,steel:true,life:1.88+r()*.5})
   }
 }
 const material=new T.ShaderMaterial({uniforms:params,vertexShader:`
  varying vec3 colour,point;
  varying vec3 P,N,V;
  varying vec2 phase;
  void main(){
   point=(instanceMatrix*vec4(position,1.)).xyz;
   vec4 mv=modelViewMatrix*vec4(point,1.);
   N=normalize(transpose(inverse(mat3(instanceMatrix)))*normal);
   P=position;
   V=normalize((vec4(-mv.xyz,0.)*modelViewMatrix).xyz);
   phase=vec2(instanceColor.b,-mv.z);
   float blue=.47+.529*dot(N,normalize(vec3(.432,.685,.69)));
   float shine=pow(max(.0,dot(N,normalize(vec3(.12,.37,.86)))),6.);
   colour=(instanceColor*(.18+blue*.916)+vec3(.416,.64,.812)*shine)*exp(.024*mv.z);
   gl_Position=projectionMatrix*mv;
  }`,fragmentShader:waterline+`
  uniform float reveal,endCut;
  uniform highp sampler3D inclusions;
  varying vec3 colour,point;
  varying vec3 P,N,V;
  varying vec2 phase;
  void main(){
   if((point.x>reveal&&point.x<endCut)||meniscus()>.0)discard;
   if(phase.x<.4){
     gl_FragColor=vec4(colour,1.);
     return;
   }
   vec3 air=texture(inclusions,P*.068+2.36*phase.x).rgb;
   vec3 cracks=texture(inclusions,P*.237+air*.073).rgb;
   vec3 grain=texture(inclusions,P*.681+cracks*.046).rgb;
   vec3 n=normalize(N+.487*(grain-.5)+.472*(air-.5));
   vec3 L=normalize(vec3(.411,.89,.413));
   vec3 v=normalize(V);
   float rim=pow(1.-clamp(dot(n,v),.0,1.),3.1);
   float spec=pow(max(0.,dot(normalize(v+L),n)),22.);
   float back=pow(max(0.,dot(L,reflect(v,n))),4.);
   float light=.47+.388*n.y+.271*air.g+.17*grain.r;
   float filament=1.-smoothstep(.015,.049,abs(cracks.r-.46));
   vec3 color=mix(vec3(.039,.295,.418),vec3(.657,.877,.916),.59*air.r+.229*grain.y+.128*filament)*light;
   color+=vec3(.31,.526,.669)*rim+vec3(.85,.95,1.09)*spec+vec3(.152,.43,.5)*back;
   gl_FragColor=vec4(mix(vec3(.006,.058,.086),color,exp(-.063*phase.y)),1.);
  }`})
 const mesh=new T.InstancedMesh(geometry,material,entries.length)
 const dummy=new T.Object3D(),tint=new T.Color()
 mesh.setColorAt(0,tint)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.layers.enable(inspectionLayer);mesh.frustumCulled=false;group.add(mesh)
 const update=(s,show)=>{
   const t=s.seconds
   mesh.visible=show&&t<28
   if(!mesh.visible)return
   let count=0
   for(let e of entries){
     const dt=t-e.t
     if(dt<=0||dt>e.life||e.i>=0&&!(s.mask>>e.i&1))continue
     const k=1-Math.exp(-2.09*dt)
     const x=e.x-e.vx*dt-(9.42-e.vx)*(dt-k/2.09)
     const y=e.y+e.vy*k*.68+(e.steel?-1.73:.357)*(dt-k/2.09)
     if(y>WL-.4)continue
     const size=e.size*smooth(0,.049,dt)*(1-smooth(e.life-.87,e.life,dt))
     const z=width(x,y)+size*.691+e.vz*k*.614
     dummy.position.set(x,y,z)
     dummy.rotation.set(e.theta+k*5,dt*2.44+e.theta,dt*3.4)
     if(!e.steel)dummy.scale.set(size,size*e.sy,size*e.sz)
     else dummy.scale.set(size*(.95+.46*Math.sin(e.theta)),size*(.85+.34*Math.cos(e.theta)),size*.35)
     dummy.updateMatrix()
     mesh.setMatrixAt(count,dummy.matrix)
     if(e.steel)tint.setRGB(.414,.196,.108)
     else tint.setRGB(.579,.854,.57+.43*e.theta/TAU)
     mesh.setColorAt(count++,tint)
   }
   mesh.count=count
   mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
 return {mesh,update}
}

export function undercurrent(group){
 const faults=Array.from({length:16},(_,i)=>fault(i))
 const params={...uniforms,flux:{value:new Float32Array(16)}}
 let dots,pieces,previous
 function build(motion,plan){
   if(previous)for(const mesh of [dots,pieces.mesh]){
     group.remove(mesh)
     mesh.geometry.dispose()
     mesh.material.dispose()
     if(mesh.isInstancedMesh)mesh.dispose()
   }
   previous=motion
   const r=rng(9425)
   dots=plume(group,r,params,faults,motion,plan)
   pieces=debris(group,r,params,faults,motion,plan)
 }
 build(strike,baseline)
 return (s,camera)=>{
   if(s.mask&&s.collision!==previous)build(s.collision,s.sim.plan)
   const show=s.mask!==0&&s.seconds>0&&s.seconds<68&&(s.magnify||uniforms.reveal.value>-125&&camera.position.y<WL+1.09)
   dots.visible=show
   pieces.update(s,show)
   if(!show)return
   for(let i=0;i<16;i++)params.flux.value[i]=clamp(Math.max(0,s.f.inlet[i])/areas[i]/6.79)
 }
}
