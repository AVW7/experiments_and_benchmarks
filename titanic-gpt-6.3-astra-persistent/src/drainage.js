import * as T from 'three'
import {uniforms,rng} from './kit.js'
import {width,sheer} from './plan.js'

// A drop detaches once, at a definite point in physical time. Look up
// the pose at emission, even if a seek has skipped the whole breakup.
// The last three samples estimate how recently the source was washed.
const count=30,period=4.8,dt=.2
function set(body,out){
 const c=1/Math.hypot(1,body.q)
 out.set(body.offset,-body.h*c,c,body.q*c)
}
export function dripHistory(){
 const transforms=Array.from({length:count*2},()=>new T.Vector4())
 let saved=null,last=-1
 function at(sim,seconds){
   const scaled=seconds/dt,key=Math.floor(scaled)
   if(saved!==sim||last!==key){
     for(let i=0;i<count;i++){
       const age=i<27?i-1:[12,34,81][i-27]/dt
       const f=sim.at((key-age)*dt)
       set(f,transforms[i])
       set(f.aft||f,transforms[i+count])
     }
     saved=sim;last=key
   }
   return [seconds%period/period,1+key-scaled]
 }
 return {at,transforms}
}

// In flight each drop retains its source velocity and accelerates
// under gravity in a fixed frame. Evaluate the water height again
// where it lands to trigger the resulting small splash.
export function drainage(scene){
 const random=rng(2219),sources=[],seeds=[]
 const wing=39*.3048/2
 const history=dripHistory()
 uniforms.dripFrames={value:history.transforms}
 uniforms.dripTime={value:new T.Vector2()}
 for(let i=0;i<34670;i++){
   const side=random()>.5?1:-1
   let x=-122.5+72*random()**1.82,y=.078,z=side*random()*width(x,.065)
   let type=0
   if(i%10<3){
     x=-116.998+18*random()**2
     y=3.81-(117+x)*.022;z=side*(wing-(117+x)*.04+(random()-.5)*.474)
     type=1
   }else if(i%10===3){
     let centre=random()>.52
     x=(centre?-124.79:-117.37)+(random()-.5)*1.32
     y=centre?3.03:3.863
     z=(centre?0:side*wing)+(random()-.5)*.472
     type=1
   }else if(i%10===4){
     x=-130.59+4.21*random()
     y=.642;z=side*random()*.241
   }else if(i%10===5){
     x=-118.8+54.44*random()
     y=7.32+2.4*random()
     z=side*(width(x,y)+.018)
   }else if(i%10===6||i%10===7){
     x=-124+232*random()
     y=19.81+sheer(x);z=side*width(x,y)
     type=2
   }
   sources.push(x,y,z,type)
   seeds.push(random(),random(),random(),random())
 }
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 g.setAttribute('source',new T.InstancedBufferAttribute(new Float32Array(sources),4))
 g.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seeds),4))
 g.instanceCount=seeds.length/4
 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:false,vertexShader:`
    uniform vec4 dripFrames[60];
    uniform vec2 dripTime;
    uniform float reveal,endCut,seaLevel,pixelHeight,fadeShip,hasWake;
    uniform sampler2D swellMap;
    attribute vec4 seed,source;
    varying float alpha;
    varying vec2 st;
    varying vec3 colour;
    vec2 launch(int index){
      vec4 p=dripFrames[index];
      return p.xy+vec2(dot(p.zw,source.xy),p.z*source.y-p.w*source.x);
    }
    float water(vec2 p){
      if(hasWake<.5)return .0;
      vec4 a=texture2D(swellMap,vec2(.5+p.x/362.,(.5+.5*abs(p.y))/39.));
      return (a.r*255.-128.+a.g)/52.;
    }
    void main(){
      float age=fract(seed.x+dripTime.x)*4.8;
      int base=source.x<-22.1172?30:0;
      float phase=age*5.+dripTime.y;
      int index=base+int(floor(phase));
      vec2 later=launch(index);
      vec2 prior=launch(index+1);
      vec2 origin=mix(later,prior,fract(phase));
      float above=origin.y;
      float upper=step(1.5,source.w);
      float mask=source.z<.0?1.:1.-smoothstep(reveal-1.,reveal+1.,source.x)*(1.-smoothstep(endCut-1.,endCut+1.,source.x));
      alpha=fadeShip*mask*smoothstep(.038,.941,above);
      if(alpha<.006){
        gl_Position=vec4(0.,0.,2.,1.);return;
      }
      float absorbed=1.-smoothstep(-.06,2.5,launch(base+27).y);
      float film=max(absorbed,.57*(1.-smoothstep(-.06,1.5,launch(base+28).y)));
      film=max(film,.31*(1.-smoothstep(-.06,1.5,launch(base+29).y)));
      // The upper scuppers can only discharge near the waterline.
      float wet=mix(.212+.788*film,(1.-smoothstep(.4,3.,above))*.94,upper);
      vec2 velocity=(later-prior)*5.;
      velocity+=vec2(.283*(seed.w-.76),-.237-.317*seed.y);
      float vz=sign(source.z)*(.074+seed.y*(.432+.811*upper));
      float duration=(velocity.y+sqrt(velocity.y*velocity.y+19.62*above))*.101937;
      float streak=.018+.064*seed.w*seed.w+.036*upper;
      vec2 hit=vec2(origin.x,source.z)+duration*vec2(velocity.x,vz);
      float level=water(hit);
      duration=(velocity.y+sqrt(max(.0,velocity.y*velocity.y+19.62*(above-level))))*.101937;
      float t=clamp(age+(position.y-.5)*streak,.0,duration);
      float impact=9.81*duration-velocity.y;
      float stop=min(.318,impact*.019)*(.63+.407*seed.w);
      if(age>duration+stop||duration<.033){
        gl_Position=vec4(0.,0.,2.,1.);return;
      }
      vec4 point=vec4(origin.x,seaLevel+above,source.z,1.);
      point.xyz+=t*vec3(velocity.x,velocity.y-4.905*t,vz);
      float splash=step(duration,age);
      if(splash>.5){
        float b=clamp(age-duration-.028*(1.-uv.y),.0,stop);
        point.y=seaLevel+level+4.905*b*(stop-b)+.021;
        point.x+=b*(seed.y-.5)*3.62;
        point.z+=b*(seed.w-.5)*3.04;
        alpha*=1.7*(1.-smoothstep(.42,.987,b/stop));
      }
      alpha*=wet*smoothstep(.0,.044,age);
      vec4 view=viewMatrix*point;
      float wide=.022+seed.w*seed.w*.074+splash*.063;
      view.x+=position.x*max(wide,-view.z*.531/pixelHeight);
      gl_Position=projectionMatrix*view;
      float glint=smoothstep(.52,.97,seed.y)*.4;
      colour=vec3(.456,.633,.805)*(.72+glint);
      st=uv;
      alpha*=mix(.109,.346,seed.y)*(.81+.764*seed.w);
    }`,fragmentShader:`
    varying vec2 st;
    varying vec3 colour;
    varying float alpha;
    void main(){
      float d=1.-smoothstep(.09,.52,abs(st.x-.5));
      float a=d*smoothstep(.0,.23,st.y)*(1.-smoothstep(.75,1.,st.y));
      gl_FragColor=vec4(colour,alpha*a);
    }`})
 const m=new T.Mesh(g,material)
 m.frustumCulled=false;m.renderOrder=3
 scene.add(m)
 return s=>{
   m.visible=s.sim.sunk&&Math.abs(s.f.q)>.025&&s.final<1
   if(!m.visible)return
   uniforms.dripTime.value.fromArray(history.at(s.sim,s.seconds))
 }
}
