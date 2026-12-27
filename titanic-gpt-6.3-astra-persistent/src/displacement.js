import * as T from 'three'
import {oceanResponse,seaGrid} from './swell.js'
import {rng,uniforms} from './kit.js'
import {WL,X,smooth,clamp,width,deckY} from './plan.js'

// Stations in the still-water frame. A strip's immersed area changes at
// roughly 2 * half-breadth * normal velocity per metre of length. Use
// that displacement flux to excite a short wave train on both sides.
// It is a local surface approximation, not a second flooding solver.
const N=512,range=180,steps=9,spacing=.34
function body(f,k){return k&&f.aft?f.aft:f}
function estimate(t,state){
 const {sim}=state
 let a=sim.at(Math.max(0,t-.63)),f=sim.at(t),b=sim.at(t+.63)
 const out=[]
 for(let i=0;i<=(f.aft?1:0);i++){
   const {q,h,offset}=body(f,i)
   const c=1/Math.hypot(1,q),s=c*q
   const one=body(a,i),two=body(b,i),dt=Math.max(.05,b.t-a.t)
   out.push({q,h,offset,c,s,dh:(two.h-one.h)/dt,dq:(two.q-one.q)/dt})
 }
 return out
}
function write(data,row,state,t){
 const [a,b]=estimate(t,state)
 const seam=b?b.offset+X[10]/b.c+b.s*b.h:-Infinity
 const low=uniforms.reveal.value,high=uniforms.endCut.value
 for(let i=0;i<N;i++){
   const x0=((i+.5)*2/N-1)*range
   const p=x0<seam?b:a
   let x=(x0-p.offset-p.s*p.h)*p.c
   const h=p.h+x*p.q
   const k=(row*N+i)*4
   const top=deckY(x<-101.7||x>96.45?7:x<-88||x>76.2?6:9,x)
   const shift=(p.dh+x*p.dq)*p.c
   const cut=1-smooth(low-3,low+1,x)*smooth(high+3,high-1,x)
   let w=width(x,clamp(h,1.65,top))
   const edge=Math.min(1,(134.55-Math.abs(x))*.25)
   const draft=smooth(-2.8,.35,h)*(1-smooth(top-.6,top+4.9,h))
   const present=clamp(edge)*draft
   const approach=smooth(11,20,h)*.146
   const flux=Math.abs(shift)*w*(shift<0?.63:1)
   const height=present*(1.18*(1-Math.exp(-flux*.065))+approach)
   // The broken ends expose several decks at once. A more aerated
   // surface collects at these openings and at immersed portholes.
   const crush=b?(1-smooth(1,14,Math.abs(x-X[10]))):0
   const breaking=clamp(height*.67+present*(crush*.54+.282*smooth(14,26,h)))
   data[k]=Math.round(255*w/15)
   data[k+1]=Math.round(clamp(height)*255)
   data[k+2]=Math.round(breaking*255)
   data[k+3]=Math.round(cut*255)
 }
}
function field(){
 const data=new Uint8Array(N*steps*4)
 const map=new T.DataTexture(data,N,steps,T.RGBAFormat,T.UnsignedByteType)
 map.magFilter=map.minFilter=T.LinearFilter
 uniforms.displaced={value:map}
 return (s,journey)=>{
   if(!s.sim.sunk||s.f.h+120*Math.abs(s.f.q)<13){
     // Upload the empty field and compile its shaders in the hidden
     // initial pass. The first displaced wave should cost a normal frame.
     if(map.version===0){map.needsUpdate=true;return true}
     return false
   }
   for(let j=0;j<steps;j++){
     const past=journey.secondsAt(s.t-j*spacing)
     write(data,j,s,past)
   }
   map.needsUpdate=true
   return true
 }
}
const common=`
 uniform float hasWake;
 uniform sampler2D swellMap;
 vec3 pulseAt(vec2 p){
    if(hasWake<.5)return vec3(.0);
    vec4 a=texture2D(swellMap,vec2(.5+p.x/362.,(.5+.5*abs(p.y))/39.));
    return vec3((a.r*255.-128.+a.g)/52.,a.b,(a.a*255.-128.)/47.);
 }
 uniform mat4 course;
 uniform sampler2D displaced,grainMap;
 uniform float tick,seaLevel;
 vec4 strip(float x,float j){
    vec4 a=texture2D(displaced,vec2(.5+x/${2*range}.,(j+.5)/${steps}.));
    a.r*=15.;
    return a;
 }
 vec3 noiseAt(vec2 p){return texture2D(grainMap,p/256.).rgb;}
`
function chop(scene){
 const g=new T.PlaneGeometry(range*2,151,512,216)
 // The water stays in the sea frame. The phases of its crests trail
 // the motion of the changing intersection with the hull.
 const mat=new T.ShaderMaterial({uniforms,transparent:true,side:T.DoubleSide,forceSinglePass:true,
   depthWrite:false,vertexShader:common+`
   varying vec3 p,flow;
   varying vec3 longWave;
   uniform vec4 plunges[4];
   uniform float elapsed;
   void main(){
     float x=position.x,z=position.y;
     vec2 uv=vec2(x,abs(z));
     float t=tick;
     vec3 a=noiseAt(uv*.247+vec2(.51*t,-.7*t));
     vec3 b=noiseAt(uv*.635+vec2(-.47*t,.61*t)+.51*a.xy);
     float jitter=.65*(a.r-.5)+.51*(b.g-.5);
     float h=0.,crest=0.,churn=0.,lateral=0.;
     for(int i=0;i<${steps};i++){
       float age=float(i)*${spacing};
       vec4 cell=strip(x,float(i));
       float side=z>0.?cell.a:1.;
       float r=abs(z)-cell.r;
       float advance=r-5.93*age+1.326*jitter;
       float radius=.27*age+1.;
       float distance=advance/radius;
       float peak=exp(-.713*distance*distance)*side;
       float energy=cell.g*exp(-age*.76);
       float roll=1.+.324*sin(r*1.569+1.421*jitter-t*3.7+x*.876);
       float high=energy*peak*roll;
       h+=high*(1.62-.12*age);
       crest+=peak*cell.b*exp(-age*.520);
       churn+=high;
       lateral+=high*advance;
     }
     float mask=z<0.?1.:strip(x,0.).a;
     vec3 wave=pulseAt(uv)*mask;
     // Local impulses at the centre of pressure of each capsizing shell.
     // The two sides receive different splash wakes.
     for(int i=0;i<4;i++){
       vec4 q=plunges[i];
       float age=elapsed-q.z;
       if(q.w<.001||age<-.37||age>9.)continue;
       vec2 r=vec2(x,z)-q.xy;
       r.y*=.769;
       float d=length(r)+1.12*jitter;
       float v=max(.0,age);
       float energy=q.w*exp(-v*.447)*smoothstep(-.37,.31,age)*(1.-smoothstep(7.,9.,age))*mask;
       float arc=d-2.19-3.06*v;
       float ring=exp(-.114*arc*arc);
       float white=exp(-.039*d*d/(1.+v*.34));
       wave.y+=energy*(.793*ring+white*1.44);
       float surge=energy*ring*(.833+.382*a.g+.43*b.r);
       wave.x+=surge;
       crest+=.373*surge+.593*white*energy;
       churn+=.729*surge;
     }
     float teeth=.417+.719*a.g+.582*(b.b-.5);
     float white=wave.g*(.183+.706*b.x+.377*a.z);
     float offset=wave.x+h*teeth*.841+.269*crest*b.z+.316*white;
     longWave=wave;
     crest+=.677*white;
     churn+=.361*white;
     offset+=.166*abs(wave.x)*jitter;
     lateral+=.57*jitter*wave.x;
     p=vec3(x+.203*jitter*h,seaLevel+.01+offset,z+sign(z)*.306*lateral);
     flow=vec3(crest,churn,jitter);
     gl_Position=projectionMatrix*viewMatrix*course*vec4(p,1.);
   }`,fragmentShader:common+`
   varying vec3 p,flow;
   varying vec3 longWave;
   uniform sampler2D mirrorMap;
   uniform mat4 mirrorVP;
   void main(){
     float air=flow.x,lift=flow.y;
     float swash=longWave.x,roll=longWave.z;
     float energy=clamp(.63*air+.517*lift+.983*abs(swash)+.258*abs(roll),0.,1.67);
     if(energy<.009||cameraPosition.y<seaLevel)discard;
     vec2 uv=vec2(p.x,abs(p.z));
     vec2 courseFlow=vec2(.231,2.189)*tick;
     vec3 a=noiseAt((uv-courseFlow)*.328);
     vec3 b=noiseAt((uv-courseFlow)*.788+.94*a.rg+tick*.273);
     vec3 c=noiseAt((uv-courseFlow)*2.17+b.zx*1.127-.83*a.xy+vec2(.48,1.71)*tick);
     vec3 d=noiseAt(uv*5.47+c.zy*1.21+.51*b.rb+vec2(.712,-2.487)*tick);
     vec3 e=noiseAt(uv*16.46+d.yx*1.23+.84*c.br);
     vec3 f=noiseAt(uv*37.76+2.282*d.bg+e.yx);
     vec4 world=course*vec4(p,1.);
     vec3 N=cross(dFdx(world.xyz),dFdy(world.xyz));
     if(N.y<0.)N=-N;
     N=normalize(N);
     vec2 slope=.24*(a.zy-.5)+.22*(b.rg-.5)+.31*(c.xz-.5)+.17*(d.rg-.5);
     N=normalize(N+vec3(slope.x,.0,slope.y)*(.42+.911*min(1.,energy)));
     vec3 view=normalize(cameraPosition-world.xyz);
     vec3 R=reflect(-view,N);
     float fresnel=pow(1.-max(0.,dot(view,N)),4.);
     vec4 proj=mirrorVP*world;
     vec2 uvref=proj.xy/proj.w*.5+.5;
     vec2 mirror=uvref+vec2(.094,.24)*N.xz*min(1.,.43+energy);
     vec4 ship=textureLod(mirrorMap,mirror,1.43);
     vec2 bounds=min(mirror,1.-mirror);
     float fit=smoothstep(.01,.071,min(bounds.x,bounds.y));
     vec3 deep=mix(vec3(.003,.019,.034),vec3(.021,.139,.168),clamp(.39*swash+.51*lift+.18*longWave.g,0.,1.));
     vec3 sky=mix(vec3(.076,.13,.203),vec3(.01,.027,.054),smoothstep(.01,.37,abs(R.y)));
     vec3 water=deep+sky*(.17+.93*fresnel);
     water=water*(1.-.838*fit*ship.a)+ship.rgb*(.63+.65*fresnel)*fit;
     float shine=pow(max(.0,dot(R,normalize(vec3(.37,.17,-.91)))),53.);
     float cold=pow(max(.0,dot(R,normalize(vec3(-.21,.277,-.896)))),89.);
     float grain=dot(vec4(e.r,e.b,d.g,f.y),vec4(.37,.28,.27,.19));
     water+=vec3(.128,.22,.272)*(.37+.909*grain)*(.92*shine+.967*cold);
     // The faces of steep waves reflect the sky. Patches of white
     // water start in turbulent crests and linger in thin cells astern.
     float face=smoothstep(.16,.71,1.-N.y);
     float crest=smoothstep(.045,.761,p.y-seaLevel+.28*max(.0,roll));
     float level=.106+.452*crest+.38*face;
     float foam=dot(vec4(a.r,b.b,c.x,d.z),vec4(.221,.29,.262,.251));
     float line=abs(.653*b.x+.334*c.y+.137*d.z-.563);
     float vein=(1.-smoothstep(.0,.057,line))*smoothstep(.22,.68,foam);
     float thread=1.-smoothstep(.005,.059,abs(.438*c.r+.433*d.b+.258*e.z-.604));
     float net=.319*vein+.117*thread;
     float white=min(1.,.282*air+.242*lift+.099*longWave.g);
     float froth=smoothstep(.537,.741,foam+.047*grain+net*.26+.32*white+.083*level);
     float slip=1.-smoothstep(.07,.72,air+.88*lift+.221*longWave.g);
     float breath=clamp(.599*white+.405*level+.95*net+.159*grain,.0,1.);
     float aeration=min(1.,(.136*white+.817*froth+.356*net)*breath*(1.-.93*slip));
     float flare=pow(clamp(.47*c.g+.41*d.r+.32*e.r,0.,1.),8.);
     aeration+=crest*flare*min(1.,energy*.816+.4*white);
     vec3 milky=vec3(.487,.621,.739)*(.576+.389*f.g+.234*d.g+.168*crest);
     vec3 col=mix(water,milky,clamp(aeration,.0,.987));
     col+=vec3(.291,.431,.541)*pow(clamp(.549*grain+.436*e.z+.186*f.z,.0,1.),7.)*min(.79,.43*white+level);
     float opacity=smoothstep(.014,.238,energy)*(.51+.548*aeration+.22*min(1.,energy)+.32*crest);
     gl_FragColor=vec4(col,clamp(opacity,.0,.962));
   }`})
 const water=new T.Mesh(g,mat)
 water.frustumCulled=false;water.renderOrder=1;scene.add(water)
 return water
}
function mist(scene){
 const r=rng(879),n=20640,data=new Float32Array(n*4)
 for(let j=0;j<n;j++){
   data[4*j]=(r()-.5)*276
   data[4*j+1]=r();data[4*j+2]=r();data[4*j+3]=r()
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(n*3),3))
 g.setAttribute('seed',new T.Float32BufferAttribute(data,4))
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:common+`
    attribute vec4 seed;
    uniform float pixelHeight;
    varying vec3 plume;
    void main(){
      float side=seed.w<.5?-1.:1.;
      float mist=step(.898,seed.z);
      float t=fract(seed.y+tick*(.68+.622*seed.z));
      vec4 s=strip(seed.x,2.46*t);
      float strength=mix(s.g,s.b,.428)*(side>0.?s.a:1.);
      if(strength<.083){gl_Position=vec4(.0,.0,2.,1.);gl_PointSize=1.;plume=vec3(0.);return;}
      float u=fract(seed.y*137.);
      float v=fract(seed.x*17.44);
      float height=4.*t*(1.-t)*(1.31+3.82*u*u)*strength;
      vec3 p=vec3(seed.x+(seed.z-.47)*3.4*t,
        seaLevel+height+.362*strength,
        side*(s.r+.56*seed.z+t*(1.24+v*5.51)*strength));
      vec4 mv=viewMatrix*course*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      float size=mix(.046+.202*seed.w,1.24+2.1*u,mist);
      gl_PointSize=clamp(size*pixelHeight/max(1.,-mv.z),1.,71.);
      plume=vec3(strength*smoothstep(.0,.26,t)*(1.-smoothstep(.57,1.,t)),mist,u);
    }`,fragmentShader:`
      varying vec3 plume;
      void main(){
        float d=length(gl_PointCoord-.5);
        float a=1.-smoothstep(.0,.5,d);
        float mask=mix(.728,.078*pow(a,1.74),plume.y);
        gl_FragColor=vec4(vec3(.531,.716,.88)*(.71+.51*plume.z),a*plume.x*mask);
      }`})
 const obj=new T.Points(g,mat)
 obj.frustumCulled=false;obj.renderOrder=3;scene.add(obj)
 return obj
}
export function displacement(scene){
 const map=new T.DataTexture(null,seaGrid.cols,seaGrid.rows,T.RGBAFormat,T.UnsignedByteType)
 map.magFilter=map.minFilter=T.LinearFilter
 uniforms.swellMap={value:map};uniforms.hasWake={value:0}
 const update=field(),crest=chop(scene),spray=mist(scene)
 let previous,ocean
 return (state,trip,camera)=>{
   const active=update(state,trip)
   if(previous!==state.sim){
     previous=state.sim;ocean=oceanResponse(previous)
     map.image.data=ocean.bytes
   }
   if(map.version===0)map.needsUpdate=true
   const resolved=active&&ocean.render(state.seconds+1.88*Math.max(0,state.t-(state.duration??120)))
   uniforms.hasWake.value=resolved?1:0
   if(resolved){map.needsUpdate=true;state.swell=ocean.sample}
   // The crest shader discards every fragment when the eye is below
   // sea level. Keep updating the wave field used inside the cutaway.
   crest.visible=active&&(!camera||camera.position.y>=WL)
   spray.visible=active
 }
}
