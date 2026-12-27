import {waterline} from './interface.js'
import * as T from 'three'
import {uniforms,rng} from './kit.js'
import {WL,width} from './plan.js'

// Fold a dense mesh over the slender bow wave. The aerated face, spray
// and dome of displaced water sample the same crest. The transverse
// coordinate is measured from the ship, both sides in metres.
const surface=`
 uniform mat4 course;
 uniform float tick,turn,speed;
 uniform vec4 contactPoint;
 uniform sampler2D grainMap;
 float sq(float x){return x*x;}
 vec4 waterNoise(vec2 uv){return textureLod(grainMap,uv/256.,.0);}
 float bow(float x,float y){
   return 14.1*max(.0,1.-pow(x/134.55,3.43))*(1.-.8*smoothstep(58.,132.,x)*(1.-clamp(y/25.,.0,1.)));
 }
 vec3 surface(float d,float s,float side,out vec4 ridge){
    float x=134.1-d;
    float z=bow(x,10.54);
    float u=d-6.17*turn;
    float impact=side>0.?sqrt(contactPoint.w)*exp(-sq((x-contactPoint.x-.86)/7.491)):0.;
    float near=1.-smoothstep(.0,39.,d);
    // The main crest pulls away from the bow. Variations about its
    // mean line travel aft more slowly than the advected foam.
    vec2 curve=waterNoise(vec2(u*.486,side+tick*.891)).rg-.5;
    float scale=.78+.057*d;
    float centre=.27+.061*d+.043*near*sin(3.06*u-.221*d)+.172*curve.x;
    float off=(s-centre)/scale;
    float surge=exp(-sq(off)*3.854);
    float edge=exp(-sq(off-.035)*29.);
    float under=exp(-sq(off+.63)*.91);
    float wake=smoothstep(-.1,2.6,d)*(.063+.937*near)+.436*impact;
    vec2 small=waterNoise(vec2(u*1.94,5.16*s+.226*tick)+curve).gb-.5;
    float H=(.711*surge+.244*under+.263*edge)*(.951+.22*curve.y);
    float fleck=waterNoise(vec2(6.18*u,11.3*s-.821*tick)+small.yx).b-.5;
    float turbulence=(.157*small.x+.082*small.y+.112*fleck)*(.63*surge+1.08*edge);
    float level=wake*speed*(H+turbulence);
    float curl=speed*wake*edge*(.084+.071*curve.x+.046*small.y);
    ridge=vec4(off,edge,wake,impact);
    return vec3(x,10.516+level,side*(z+s+curl));
 }`

const vertex=surface+`
 attribute vec3 data;
 varying vec3 p,st,N;
 varying vec4 form;
 void main(){
   p=surface(data.x,data.y,data.z,form);
   // Recover the slope across several cells. The foam scatters
   // across the crest even where one triangle faces into the curl.
   vec4 ignored;
   vec3 dx=surface(data.x+.157,data.y,data.z,ignored)-surface(data.x-.157,data.y,data.z,ignored);
   vec3 ds=surface(data.x,data.y+.11,data.z,ignored)-surface(data.x,data.y-.11,data.z,ignored);
   N=normalize(cross(dx,ds)*data.z+vec3(.0,.016,.0));
   st=data;
   gl_Position=projectionMatrix*viewMatrix*course*vec4(p,1.);
 }`
const fragment=waterline+`
 varying vec3 p,st,N;
 varying vec4 form;
 uniform sampler2D grainMap;
 uniform float tick,turn,speed,reveal,endCut;
 uniform mat4 course;
 vec4 foam(vec2 uv){return texture2D(grainMap,uv/256.);}
 float ridge(float v,float w){return 1.-smoothstep(.0,w,abs(v));}
 void main(){
   float x=st.x,s=st.y,side=st.z;
   float outside=side<.0?1.:max(smoothstep(-3.,3.,reveal-p.x),smoothstep(-3.,3.,p.x-endCut));
   if(outside<.005||speed<.01||meniscus()<0.)discard;
   float d=form.x,edge=form.y,disturb=form.z,hit=form.w;
   // Long filaments stretch in the flow, their edges breaking into
   // isolated bubbles. A second, finer scale drifts across the sheet.
   float flow=x-7.92*turn;
   vec2 drift=vec2(flow,1.84*s-.124*x+side*31.);
   vec3 a=foam(drift*.876+vec2(.0,-.671*tick)).rgb;
   vec3 b=foam(drift*vec2(1.742,2.536)+a.yz*.86+vec2(.0,.677*tick)).rgb;
   vec2 uv=drift+(.597*a.rg+.216*b.gb);
   vec3 c=foam(uv*vec2(4.16,6.7)+.66*b.gr).rgb;
   vec3 ca=foam(uv*vec2(6.7,13.87)+.91*c.xy+vec2(.0,.92*tick)).rgb;
   vec3 m=foam(uv*vec2(13.89,26.91)+1.161*ca.rg).rgb;
   vec3 g=foam(uv*vec2(39.93,89.66)+m.yz).rgb;
   vec2 fine=foam(uv*vec2(71.1,199.)+.716*m.bg+g.xy).rg;
   float shoulder=1.-smoothstep(.142,1.01,abs(d)+.32*(b.b-.5)+.168*(ca.r-.46));
   float fringe=ridge(d+.433*(a.r-.54)+.246*(b.y-.5)+.085*(m.x-.5),.318);
   float lace=ridge(.231*b.b+.291*c.g+.253*ca.y+.214*m.x-.481,.053);
   float scale=.118*a.b+.22*b.r+.171*c.g+.169*ca.b+.176*m.b+.146*g.r;
   float skin=smoothstep(.41,.593,scale+.076*fringe+.052*edge-.091*(1.-shoulder));
   float streak=ridge(.521*ca.b+.11*c.r+.361*m.r+.093*g.b-.561,.058);
   float beads=smoothstep(.49,.761,.254*m.b+.421*g.g+.221*g.b+.246*fine.y);
   float bubble=pow(max(0.,.71*fine.x+.21*g.r+.136*m.y),5.);
   float bubbles=(.246*lace+.287*streak+.319*beads+.147*bubble);
   float dense=skin*(.223+.399*ca.y+.236*g.b+.421*bubbles);
   vec3 normal=normalize(N);
   vec3 W=(course*vec4(p,1.)).xyz;
   vec3 V=normalize(cameraPosition-W);
   normal=normalize(mat3(course)*(normal+.346*(m-.5)+.146*(g-.5)));
   normal=normalize(normal+max(.0,-dot(normal,V)+.034)*V);
   vec3 R=reflect(-V,normal);
   float fresnel=.033+.967*pow(clamp(1.-dot(V,normal),.0,1.),4.);
   float glint=pow(max(.0,dot(R,normalize(vec3(.136,.43,.84)))),29.);
   float sky=clamp(.51+.49*normal.y,.0,1.);
   vec3 water=mix(vec3(.005,.036,.067),vec3(.067,.224,.286),.42*shoulder+.47*sky);
   water+=vec3(.29,.369,.434)*fresnel+vec3(.716,.872,1.04)*glint;
   water+=vec3(.05,.116,.144)*(fringe+.71*bubbles)*shoulder;
   vec3 white=vec3(.506,.616,.692)*(.496+.479*sky+.462*bubbles+.249*edge);
   white+=vec3(.841,.937,1.12)*(.77*bubble+.29*glint);
   float aeration=clamp(dense+.5*bubbles*shoulder+.178*fringe+.18*edge,.0,1.);
   vec3 colour=mix(water,white,aeration);
   float past=smoothstep(68.,119.,distance(cameraPosition,W));
   float fading=(.26+.74*exp(-.046*x))*(1.-smoothstep(47.,94.,x));
   float variation=pow(.269+.29*c.r+.281*b.b+.424*a.r+.384*fine.g,2.);
   fading=mix(fading,(.414+.586*exp(-.034*x))*(1.-smoothstep(71.,123.,x)),past);
   colour*=mix(vec3(1.),vec3(1.63,1.478,1.401)*(.31+.536*variation),past);
   float span=1.-smoothstep(.1,.77,d-.29*(a.y-.47)-.143*c.r);
   float foot=smoothstep(-.24,.11,s);
   float film=smoothstep(.027,.241,p.y-10.54)*(.59+.34*bubbles);
   float alpha=foot*span*clamp(film+.31*shoulder+.416*dense+.47*fringe+.233*bubbles,.0,1.);
   float weight=outside*speed*mix(fading,1.,clamp(1.64*disturb+.43*hit,.0,1.));
   gl_FragColor=vec4(colour,alpha*weight*smoothstep(-.03,.278,x)*smoothstep(10.509,10.784,p.y));
 }`

const sprayVertex=surface+`
 attribute vec4 seed;
 uniform float pixelHeight,reveal,endCut;
 varying vec2 packet;
 void main(){
    float side=seed.x>.5?1.:-1.;
    float u=seed.z*seed.z;
    float vy=1.152+seed.y*2.912;
    float phase=fract(seed.w+tick*(4.905/vy));
    float time=phase*vy/4.905;
    float d=.9+u*32.;
    float shift=6.17*time;
    float off=.27+.061*d+.184*(fract(seed.x*2.)-.5);
    vec4 props;
    vec3 p=surface(d+shift,off+.061*shift,side,props);
    p.x-=time*(1.9*seed.y-1.15);
    p.y+=(vy-4.905*time)*time*speed*props.z;
    p.z+=side*time*(.29+.82*seed.y+.86*fract(seed.x*2.));
    float cover=side<.0?1.:max(smoothstep(-3.,3.,reveal-p.x),smoothstep(-3.,3.,p.x-endCut));
    float volume=.009+.041*pow(fract(6.2*seed.x+seed.z),3.);
    vec4 eye=viewMatrix*course*vec4(p,1.);
    float px=volume*pixelHeight*1.62/max(.38,-eye.z);
    float gate=min(1.,phase*(1.-phase)*6.);
    packet=vec2((.33+.511*seed.y)*props.z*speed*gate*cover*min(1.,px),seed.z);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(px,1.,9.);
 }`
const sprayFragment=waterline+`
 varying vec2 packet;
 void main(){
   if(meniscus()<0.)discard;
   vec2 u=gl_PointCoord-.5;
   float centre=1.-smoothstep(.07,.49,length(u));
   float highlight=1.-smoothstep(.0,.18,length(u+vec2(.13,.18)));
   gl_FragColor=vec4(vec3(.603,.827,.923)*(.69+packet.y*.497+.418*highlight),centre*packet.x);
 }`

export function bowWave(scene){
 const points=[],params=[],indices=[],r=rng(329)
 const cross=49
 for(let side of [-1,1]){
   const rows=548
   for(let i=0;i<=rows;i++){
     const d=104*(.401*i/rows+.599*(i/rows)**2)
     const x=134.1-d,z=width(x,WL)
     for(let j=0;j<cross;j++){
       const v=j/(cross-1),k=points.length/3
       const s=-.448+v*(1.88+d*.139)
       points.push(x,WL,side*(z+s))
       params.push(d,s,side)
       if(j&&i){
         if(side>0)indices.push(k,k-cross,k-1,k-cross,k-cross-1,k-1)
         else indices.push(k,k-1,k-cross,k-cross,k-1,k-cross-1)
       }
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('data',new T.Float32BufferAttribute(params,3));g.setIndex(indices)
 const mat=new T.ShaderMaterial({uniforms,side:T.FrontSide,transparent:true,depthWrite:false,
   vertexShader:vertex,fragmentShader:fragment})
 const run=new T.Mesh(g,mat);run.renderOrder=1;run.frustumCulled=false;scene.add(run)
 const drops=[]
 for(let j=0;j<16228;j++)drops.push(r(),r(),r(),r())
 const dot=new T.BufferGeometry()
 dot.setAttribute('seed',new T.Float32BufferAttribute(drops,4))
 dot.setAttribute('position',new T.BufferAttribute(new Float32Array(drops.length/4*3),3))
 const spray=new T.Points(dot,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
   vertexShader:sprayVertex,fragmentShader:sprayFragment}))
 spray.frustumCulled=false;spray.renderOrder=2;scene.add(spray)
 return s=>{
   run.visible=spray.visible=s.speed>.005&&s.f.h<11.6
 }
}
