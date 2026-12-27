import * as T from 'three'
import {behindShell} from './skin-mask.js'
import {overfall,curtain} from './cascade.js'
import {crown} from './crown.js'
import {inletStation,outletY,stream,surfaceAt,localWater,streamWake} from './stream.js'
import {aperture,hitAt} from './contact.js'
import {rivulets} from './sheets.js'
import {openings,throat} from './damage.js'
import {runout,margins} from './runout.js'
import {lip,back,sectionCoordinate,shallowField} from './tank.js'
import {uniforms,rng} from './kit.js'
import {X,clamp,center,width,deckY,mix,smooth} from './plan.js'

// Each strip is the actual free surface from the integration, intersected
// with the local section. Only the short surface waves are illustrative.
const frag=`
centroid varying vec3 p,w,props;
uniform float tick,innerCut,endCut,power,fadeShip,seaLevel;
uniform vec3 rupture;
uniform vec3 hullEye;
uniform sampler2D grainMap;
vec3 no(vec2 q){return texture2D(grainMap,q/256.).rgb;}
void main(){
 if(p.x<innerCut||p.x>endCut||hullEye.z<-.24||rupture.x*(p.x+22.1172)<0.)discard;
 // At the step between a well deck and the forecastle a triangle can
 // cover just one MSAA sample. Extrapolating depth to a pixel centre
 // outside it would turn the exponential attenuation into a light.
 float depth=max(.0,props.x),type=props.y,flow=clamp(props.z,.0,1.56);
 float t=tick;
 vec2 v=type>.5?p.xz:p.xy;
 vec3 a=no(v*vec2(1.63,2.31)+vec2(-t*.52,t*.54));
 vec3 b=no(v*vec2(5.64,10.3)+1.08*a.xy+vec2(t*1.52,-t*1.64));
 vec3 c=no(v*vec2(16.39,29.16)+b.yz*1.22+vec2(t*2.69,t*2.12));
 vec3 d=no(v*vec2(38.19,71.26)+c.yz*1.22+vec2(t*4.231,t*1.77));
 float pixel=max(fwidth(depth),.007);
 float edge=1.-smoothstep(.0,max(.043,1.42*pixel),depth);
 float belt=exp(-depth*.69);
 float noise=dot(a,vec3(.32,.41,.27));
 float waterline=mix(.17,.87,min(1.,flow))*(.54+.46*c.g);
 float caustic=pow(max(.0,1.-abs(a.g*.42+b.b*.24+c.z*.25-.49)),18.);
 float light=.43+.57*power;
 float fizz=c.y*.33+c.x*.23+d.y*.294+d.z*.31;
 vec3 col;
 float alpha;
 if(type>.5){
  vec3 eye=normalize(cameraPosition-w);
  vec2 rough=(a.yz-.5)*.393+(b.xy-.5)*.458+(c.zy-.5)*.33+(d.xz-.5)*.239;
  rough+=.052*vec2(cos(p.z*12.+t*1.7),sin(p.x*7.26-t*3.21));
  vec3 normal=normalize(vec3(rough.x,1.,rough.y));
  vec3 ray=reflect(-eye,normal);
  float fresnel=pow(max(.0,1.-abs(dot(eye,normal))),3.);
  float glint=smoothstep(.08,.43,ray.y);
  float lamp=sin(p.x*2.46+.46*sin(p.y*4.093)+.41*a.g+rough.x*3.314);
  vec3 orange=vec3(1.,.578,.221)*power*pow(max(.0,lamp),8.);
  float nl=clamp((noise+caustic*.21)*.89,.0,1.);
  vec3 ref=mix(vec3(.017,.037,.043),vec3(.156,.243,.284),nl);
  col=mix(ref,vec3(.046,.132,.157),fresnel);
  col+=glint*(.29*vec3(.46,.706,.853)+orange*(1.2+1.67*fresnel));
  col+=vec3(.403,.544,.658)*smoothstep(.59,.72,ray.y);
  float shelf=power*exp(-.246*pow(abs(p.x-81.28+.37*b.g),2.));
  col+=shelf*vec3(1.,.603,.293)*(.171+glint*.219)*(.276+.58*c.g+1.1*pow(d.g,6.));
  float bubbles=clamp((fizz+.13*noise+.273*flow-.877)*4.3,0.,1.);
  col=mix(col,vec3(.892,.946,1.),bubbles*min(1.,flow+.27));
  alpha=.443+.223*fresnel+.255*glint+.274*bubbles;
  if(type<1.9999&&flow>.178){
    vec3 grain=no(p.xz*vec2(21.1,34.9)+.37*c.yz+vec2(.697,-.721)*t);
    vec3 beads=no(p.xz*vec2(71.16,99.5)+grain.yz);
    vec3 glitter=no(p.xz*vec2(143.9,162.4)+beads.xy);
    float head=smoothstep(.178,1.52,flow);
    float coat=clamp(.44*grain.r+.34*beads.b+.4*glitter.g+.271*c.r,.0,1.);
    float gleam=pow(coat,5.);
    float lace=1.-smoothstep(.005,.126,abs(grain.r*.31+.347*c.g+.36*beads.g-.492));
    vec3 wake=vec3(.81,.86,.925)+power*vec3(.129,.096,.05);
    col=mix(col,wake*(.39+.56*coat+.51*gleam),clamp(head*(.45+lace*.423+gleam),0.,1.));
    col+=vec3(1.,.892,.721)*.187*gleam*head;
    alpha+=.399*head;
  }
  if(type>1.0001){
    // The contact line advances over individual rivets, rather than
    // displaying the rectangular boundary of each numerical cell.
    float detail=smoothstep(1.,2.,type);
    vec3 flutes=no(p.xz*vec2(5.71,7.624)+.83*a.xy+vec2(.73,-.746)*tick);
    vec3 cells=no(p.xz*vec2(21.56,31.62)+.614*flutes.bg+vec2(1.02,-.51)*tick);
    vec3 beads=no(p.xz*vec2(67.72,87.6)+1.14*c.bg+cells.rg);
    vec3 dust=no(p.xz*vec2(187.8,184.6)+.76*beads.xy);
    float grain=.163*a.y+.313*flutes.g+.271*c.g+.164*cells.x+.112*beads.y;
    float d=depth-.00113-.0073*grain*grain;
    float px=clamp(.691*fwidth(depth),.00027,.006);
    float film=smoothstep(-px,.00187+px,d);
    if(film<.001&&detail>=.999)discard;
    float lip=smoothstep(-px,.00041,d)*(1.-smoothstep(.0017,.0054+px,d));
    float runup=smoothstep(.0,.082,depth);
    float lace=1.-smoothstep(.003,.079,abs(.53*flutes.y+.371*cells.g+.146*beads.b-.51));
    float globes=.292*cells.r+.52*beads.b+.313*dust.g;
    float sparks=pow(clamp(globes+.046,.0,1.),7.);
    float lightNet=smoothstep(.447,.763,grain+.19*lace+.094*beads.g);
    vec3 GN=normalize(cross(dFdx(w),dFdy(w)));
    if(GN.y<.0)GN=-GN;
    vec3 normal2=normalize(mix(vec3(.0,1.,.0),GN,.48)+
       vec3(.484*rough.x+.141*(flutes.x-.5),.0,.488*rough.y+.121*(cells.y-.5)));
    vec3 R=reflect(-eye,normal2);
    float rim=pow(clamp(1.-abs(dot(normal2,eye)),.0,1.),3.);
    float reflectivity=clamp(.053+.578*rim+.118*lightNet,0.,1.);
    vec3 source=normalize(vec3(81.221,4.091,1.013)-p);
    float shine=pow(clamp(dot(source,R),.0,1.),26.);
    float warm=exp(-.173*pow(abs(p.x-81.22),2.));
    vec3 yellow=power*warm*vec3(1.,.62,.336);
    float streak=pow(clamp(.28*flutes.g+.314*cells.b+.581*beads.x+.165*dust.g,.0,1.),7.);
    vec3 metal=mix(vec3(.022,.049,.066),vec3(.137,.108,.094),.393+.297*flutes.g);
    vec3 fall=mix(metal,vec3(.052,.127,.171),runup);
    fall+=vec3(.349,.513,.669)*reflectivity*(.51+.44*flutes.y);
    fall+=yellow*(.096+.391*rim+shine*.791+(.267+.38*lightNet)*streak);
    float highlights=pow(max(0.,dot(R,normalize(vec3(.136,.96,-.48)))),61.);
    fall+=vec3(.841,.918,1.)*(highlights*.679+.572*sparks+.287*lip*(.36+globes)+.315*streak);
    float froth=smoothstep(.379,1.719,flow)*runup;
    float air=(.16+.51*lightNet+.48*lace+.48*sparks)*froth;
    fall=mix(fall,vec3(.792,.846,.894)+vec3(.184,.074,.016)*power,clamp(air,.0,.956));
    fall+=vec3(.985,1.036,1.11)*(sparks*.487+.29*beads.g*beads.g)*froth;
    float cover=clamp(.289+.292*runup+.421*reflectivity+.401*froth+.42*lip+.31*sparks,.0,1.);
    alpha=mix(alpha,film*cover,detail);
    col=mix(col,fall,detail);
  }
 }else{
  col=mix(vec3(.001,.043,.073),vec3(.036,.193,.237),belt*(.46+.54*noise));
  col+=vec3(.021,.113,.127)*caustic*belt;
  col+=vec3(.094,.191,.217)*exp(-depth*3.6)*smoothstep(.44,.74,c.b*a.y+.22*b.b);
  float crest=smoothstep(.131,.49,c.b*b.y+.147*a.y);
  float rim=edge*(.2+.61*crest+.38*flow);
  float glint=pow(max(.0,sin(p.x*2.46+.46*sin(p.y*4.093)+.41*a.g)),10.)*power;
  col+=(vec3(.49,.696,.751)+vec3(.963,.481,.129)*glint)*rim;
  float churn=flow*exp(-depth*1.981)*max(.0,4.38*(fizz-.573));
  col+=vec3(.415,.535,.611)*churn;
  alpha=.221+.273*(1.-belt)+.484*edge+.11*caustic*belt+.25*churn;
 }
 float actual=max(0.,seaLevel-w.y);
 float visibility=1.-smoothstep(13.,34.,actual);
 gl_FragColor=vec4(col*light,min(1.,alpha)*visibility*fadeShip);
}`
const vert=`attribute vec3 extra;centroid varying vec3 p,w,props;
void main(){p=position;w=(modelMatrix*vec4(position,1.)).xyz;props=extra;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`
// The circumferential coordinate wraps once around each stream. The
// second texture coordinate measures flight time (so the streaks speed
// up as they fall). The broken edge is made of separate droplets.
const sheetFrag=`
centroid varying vec3 p,w,props;
uniform float tick,innerCut,endCut,fadeShip,power;
uniform vec3 rupture;
uniform vec3 hullEye;
uniform sampler2D grainMap;
vec3 no(vec2 q){return texture2D(grainMap,q/256.).rgb;}
void main(){
 if(p.x<innerCut||p.x>endCut||hullEye.z<-.24||rupture.x*(p.x+22.1172)<0.)discard;
 vec2 s=props.xy;
 float age=s.y;
 if(props.z< -1.5){
   vec2 st=vec2(s.x*2.1,32.*(age-tick));
   vec3 islands=no(st*vec2(.851,.22));
   vec3 braid=no(st+1.164*islands.zy);
   vec3 mist=no(st*vec2(3.82,2.81)+1.212*braid.xy);
   vec3 film=no(st*vec2(11.33,8.87)+2.714*mist.xz);
   vec3 luster=no(st*vec2(47.1,29.31)+.73*film.yz);
   float fold=.339*islands.x+.271*braid.y+.268*mist.z;
   float flash=pow(clamp(.459*film.z+.523*luster.g+.23*mist.r,.0,1.),6.);
   float wisp=.17+.54*braid.b+.321*mist.g;
   float core=1.-smoothstep(.09,.483,abs(s.x-.5)/wisp);
   float thread=pow(1.-smoothstep(.01,.47,abs(s.x-.46+.18*mist.y)),1.4);
   vec3 foam=mix(vec3(.051,.119,.164),vec3(.717,.78,.813),smoothstep(.07,.938,fold+.216*thread));
   foam+=vec3(1.421,1.371,1.128)*flash+.117*film.g;
   foam+=vec3(.462,.157,.039)*smoothstep(.623,.963,braid.b);
   float body=smoothstep(.311,.84,fold+.283*mist.g);
   gl_FragColor=vec4(foam*(.384+.657*power),(-props.z-2.)*core*(.144+.549*body)*smoothstep(.391,.737,fold+.365*luster.y)*fadeShip);
   return;
 }
 vec2 phase=vec2(s.x*9.54,(age-tick)*6.3);
 vec3 a=no(phase+vec2(.013*p.y,.12*p.x));
 vec3 b=no(phase*vec2(2.32,2.73)+a.xy*1.14);
 vec3 c=no(phase*vec2(4.86,4.2)+b.yz*1.38);
 vec3 d=no(phase*vec2(9.88,8.66)+c.yz*1.24);
 vec3 n=normalize(cross(dFdx(w),dFdy(w)));
 vec3 eye=normalize(cameraPosition-w);
 n=normalize(n+(a-.5)*.72+(b-.5)*.661+(c-.5)*.436);
 float ang=abs(dot(n,eye));
 float edge=pow(max(0.,1.-ang),2.);
 float aeration=clamp(age*1.32,0.,1.);
 float frost=.281*a.g+.346*b.r+.226*c.z+.294*d.x;
 float bright=smoothstep(.433,.782,frost+.099*edge+.096*aeration);
 bool breach=props.z<.0;
 float shine=pow(max(.0,reflect(-eye,n).y),5.);
 vec3 col=mix(vec3(.013,.107,.156),vec3(.72,.826,.889),bright*bright);
 col+=edge*vec3(.117,.177,.173);
 col+=vec3(.262,.367,.403)*shine;
 col+=vec3(1.,.731,.441)*.82*pow(max(.0,dot(reflect(-eye,n),normalize(vec3(-.42,.77,.305)))),15.);
 float weight=clamp(.28+.456*bright+.194*edge+.079*shine,.0,1.);
 float spindrift=1.-smoothstep(.5,.888,(1.-frost)*(.61+.37*aeration));
 if(breach){
   vec2 pstr=vec2(s.x*419.7+13.37*a.x,phase.y*19.391);
   vec3 film=no(pstr+vec2(.71*c.g,1.3*b.r));
   vec3 drops=no(pstr*vec2(3.78,4.13)+2.5*film.xy);
   vec3 shineMap=no(pstr*vec2(8.51,7.33)+drops.xy);
   float fold=pow(clamp(.29*a.r+.377*b.g+.369*film.b+.188*drops.g,.0,1.),2.);
   float glint=pow(clamp(.55*drops.g+.64*shineMap.r,.0,1.),9.);
   float froth=smoothstep(.441,.886,fold+.262*film.g+.163*edge+.167*aeration);
   float shineIce=.294*glint+.13*shineMap.g;
   vec3 streaks=vec3(.743,.817,.862)*(froth+.94*glint)*(.31+.76*drops.b);
   float bubbles=pow(clamp(.325*shineMap.b+.51*drops.r+.431*film.y+.163*bright,.0,1.),5.);
   streaks+=vec3(.45,.421,.405)*bubbles;
   vec3 gloss=vec3(1.0,.726,.491)*(glint+.56*fold)*pow(abs(sin(6.28*s.x+.823*a.g)),3.);
   col=mix(col,vec3(.058,.081,.093)+streaks*.513+.56*gloss,.72)+vec3(.137,.152,.158)*(glint+fold);
   float source=smoothstep(.006,.189,age);
   float bend=pow(abs(cos(6.283*s.x+.821*a.y+.277*b.x)),2.);
   vec2 speckle=vec2(112.13*s.x+2.26*b.g,(age-tick)*53.41+2.234*c.b);
   vec3 peel=no(speckle);
   vec3 detail=no(speckle*3.1+.36*peel.xz);
   float grain=.281*peel.b+.231*detail.r+.31*film.y+.293*drops.b;
   float ripples=smoothstep(.34,.71,grain+.112*cos(phase.x+.818*peel.g));
   float caustic=pow(max(.0,.689*shineMap.x+.515*detail.g),9.);
   col*=.61+.35*source+.13*ripples;
   col+=vec3(.69,.781,.839)*(.487+.68*edge)*caustic*(.331+.69*source);
   col+=vec3(.912,.946,1.)*bend*(.113+.134*edge)*ripples;
   vec3 lamp=vec3(81.22,4.09,1.013)-p;
   float illum=power/(1.+.718*dot(lamp,lamp));
   col=mix(col,col*vec3(1.276,.942,.707)+vec3(1.,.71,.43)*(.449*glint+.54*fold),illum);
   col*=.88+.23*drops.g;
   weight=clamp(.534+.177*froth+.24*edge+.124*ripples+.301*shineIce,.34,.95);
   spindrift=(1.-smoothstep(.518,.89,(1.-fold)*(.613+.269*aeration)))*(1.-smoothstep(.286,.581,age)*(.483+.497*film.r));
 }else{
    vec2 st=vec2(s.x*165.13+4.9*b.y,(age-tick)*71.54);
    vec3 ripple=no(st+.51*vec2(d.b,c.g));
    vec3 cells=no(vec2(4.79,2.063)*st+ripple.rg*1.24);
    vec3 beads=no(vec2(8.84,4.77)*st+cells.rb);
    vec3 curve=no(vec2(18.72*s.x+1.159*a.b,14.17*(age-tick))+.367*b.yz);
    float luster=pow(clamp(.329*ripple.g+.217*cells.r+.423*beads.b+.271*d.g,.0,1.),7.);
    float foam=smoothstep(.438,.915,.266*ripple.g+.248*cells.y+.246*beads.b+.273*c.g+.347*aeration);
    float roll=pow(clamp(.546*curve.r+.316*b.g+.35*ripple.r,.0,1.),4.);
    float white=smoothstep(.427,.903,.18*edge+.273*foam+.26*roll+.319*luster+.193*d.r+.274*beads.r);
    vec3 color=vec3(.73,.801,.837)*(white+.281*foam+.398*luster);
    vec3 shadow=mix(vec3(.012,.054,.073),vec3(.161,.216,.237),.39*roll+.387*edge+.226*c.g);
    vec3 top=vec3(58.8184,16.35688,.857)-p;
    vec3 side=vec3(56.6524,14.52988,.783)-p;
    float temp=power*min(1.,3.56/(1.+dot(top,top))+2.38/(1.+dot(side,side)));
    vec3 lit=color+shadow+vec3(.163,.143,.129)*shine;
    vec3 spec=vec3(1.93,1.19,.529)*(.31*white+.326*luster+.341*roll+.079*a.r);
    col=mix(col,lit,.823);
    col=mix(col,col*vec3(1.186,.891,.677)+spec,temp*.859);
    weight=clamp(.51+.295*bright+.317*edge+.092*white,.0,1.);
    spindrift=(1.-smoothstep(.48,.832,(1.-frost)*(.656+.536*aeration)))*(1.-.71*aeration*(.281+.719*ripple.r));
 }
 gl_FragColor=vec4(col*(.44+.56*power),weight*clamp(abs(props.z),.0,1.)*fadeShip*spindrift);
}`
function dynamic(group,size,fragmentShader,order){
 const g=new T.BufferGeometry()
 let pos=new T.BufferAttribute(new Float32Array(size*3),3),e=new T.BufferAttribute(new Float32Array(size*3),3)
 pos.setUsage(T.DynamicDrawUsage);e.setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',pos);g.setAttribute('extra',e)
 let m=new T.Mesh(g,new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true}))
 // Preserve the transmittance of the water independently of colour.
 // The depth pre-pass contains the opaque room behind this layer.
 Object.assign(m.material,{blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,
   blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor})
 let n=0
 behindShell(m)
 m.frustumCulled=false;m.renderOrder=order;group.add(m)
 function tri(a,b,c){
  for(let p of [a,b,c]){pos.setXYZ(n,p[0],p[1],p[2]);e.setXYZ(n,p[3],p[4],p[5]);n++}
 }
 function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
 function done(){g.setDrawRange(0,n);if(n){pos.clearUpdateRanges();e.clearUpdateRanges();pos.addUpdateRange(0,n*3);e.addUpdateRange(0,n*3);pos.needsUpdate=e.needsUpdate=true;}m.visible=n>0;n=0}
 return {quad,done}
}
function foam(group){
 const n=53248,g=new T.BufferGeometry()
 const p=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 const d=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',p);g.setAttribute('extra',d)
 const spray=new T.Points(g,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:`
  attribute vec3 extra;
  varying vec3 a;
  uniform vec3 rupture;
uniform vec3 hullEye;
  uniform float innerCut,endCut,fadeShip,power,starScale;
  void main(){
   vec4 v=modelViewMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*v;
   gl_PointSize=clamp(extra.x*1330.*starScale/max(-v.z,.1),1.,19.);
   a=vec3(step(.0,rupture.x*(position.x+22.1172))*step(innerCut,position.x)*step(position.x,endCut)*fadeShip*step(-.24,hullEye.z)*extra.y,extra.z,.56+.44*power);
  }`,fragmentShader:`
   uniform vec3 rupture;
   varying vec3 a;
   void main(){
    vec2 s=gl_PointCoord-.5;
    float r=length(s);
    float core=1.-smoothstep(.02,.5,r);
    float rim=1.-smoothstep(.02,.14,abs(r-.362));
    float alpha=mix(core,.8*rim+.29*core,a.y);
    vec3 c=mix(vec3(.619,.719,.804),vec3(.529,.679,.698),a.y);
    c+=vec3(.87,.76,.596)*exp(-64.*dot(s+vec2(.14,.24),s+vec2(.14,.24)));
    gl_FragColor=vec4(c*a.z,a.x*alpha);
   }`}))
 behindShell(spray)
 spray.frustumCulled=false;spray.renderOrder=7;group.add(spray)
 let used=0
 function put(x,y,z,size,alpha,type=0){
   if(used>=n||alpha<=0)return
   p.setXYZ(used,x,y,z);d.setXYZ(used,size,alpha,type);used++
 }
 function done(){
   g.setDrawRange(0,used);spray.visible=used>0;if(used){p.clearUpdateRanges();d.clearUpdateRanges();p.addUpdateRange(0,used*3);d.addUpdateRange(0,used*3);p.needsUpdate=d.needsUpdate=true;}used=0
 }
 return {put,done}
}
const edges=Array.from({length:16},(_,i)=>{
 const {lo,hi,floor}=margins[i]
 const xs=Array.from({length:121},(_,j)=>mix(lo,hi,j/120))
 // Keep the shoulders of the well decks sharp even at a steep angle.
 for(let v of [-101.7,-88,-76.6,74.7,76.2,96.45]){
  if(v>lo&&v<hi)xs.push(v-.009,v+.009)
 }
 return {lo,hi,xs:xs.sort((a,b)=>a-b),floor}
})
function ceiling(x){
 return deckY(x<-101.7||x>96.45?7:x<-88||x>76.2?6:x<-76.6||x>74.7?8:9,x)
}
export function flooding(group){
 const water=dynamic(group,16*149*12+6*149*24*6,frag,5),jets=dynamic(group,206400,sheetFrag,6),particles=foam(group)
 const skirt=dynamic(group,10*55*9*6,sheetFrag,6)
 const r=rng(1957),rand=Array.from({length:16*1024},()=>[r(),r(),r(),r(),r()])
 // Each hold has a one-dimensional waterline and 25 extra rows
 // for close views across the floor. Crates and rivets sample this
 // same texture as the edge advances across them.
 const rows=16+16*26
 const field=new Float32Array(rows*128)
 const table=new T.DataTexture(field,128,rows,T.RedFormat,T.FloatType)
 table.magFilter=T.NearestFilter;table.minFilter=T.NearestFilter;table.needsUpdate=true
 uniforms.poolMap={value:table}
 uniforms.poolRange={value:edges.map(({lo,hi})=>new T.Vector3(lo,120/(hi-lo),0))}
 const levels=new Float32Array(16)
 uniforms.flood={value:levels};uniforms.fadeShip={value:1}
 function draw(state){
  const {f,t}=state
  const surge=runout(state.sim,state.seconds,f)
  const near=edges.map((_,i)=>{
    const e=shallowField(state,i,uniforms.hullEye.value,uniforms.viewRadius.value)
    uniforms.poolRange.value[i].z=e?1:0
    return e
  })
  const baseline=(i,x)=>surge?.[i]?surge[i].y(x):surfaceAt(f,i,x)
  const yAt=(i,x,z=1.686)=>{
    const q=near[i]
    const level=baseline(i,x)
    if(!q)return level
    return mix(level,q.floor+q.field.depth(x,sectionCoordinate(x,q.floor,z)),q.detail)
  }
  const impacts=Array.from({length:16},()=>[])
  function spray(i,x,strength,reach,kind){
   let {lo,hi,floor}=edges[i]
   let num=(kind===0?498:299)*strength
   for(let j=0;j<num;j++){
     const [a,b,c,d,e]=rand[j+1024*i+(kind===0?0:501)]
     let phase=(t*(kind===0?1.56+2.03*c:.57+.865*c)+a)%1
     const sign=b>.5?1:-1
     const lateral=reach*(b-.5)
     let fx=clamp(x+lateral*(.237+phase*.917),lo+.041,hi-.041)
     let z=1.359+.448*c,pool=Math.max(floor,yAt(i,fx,z))
     if(pool>=ceiling(fx)-.081)continue
     if(kind===0){
       let height=4*phase*(1-phase)*(.096+.921*d**3)*strength
       z+=.304*(e-.56)*phase
       let size=(.009+.034*e**3)*(1.-.39*phase)
       particles.put(fx,pool+height,z,size,.958*(1.-phase**4)*strength)
       if(j%3===0){
         let fx2=clamp(fx+sign*.257*phase,lo+.04,hi-.04)
         particles.put(fx2,Math.max(floor,yAt(i,fx2))+.027+height*.154,z, .067+c*.073,(.42-.39*phase)*strength)
       }
       let bed=Math.min(1.521,pool-floor)
       if(bed>.069&&j%2===0)particles.put(fx,pool-bed*phase*phase*.861,1.1+.796*b, .008+.031*e,.499*(1.-phase)*strength,1)
     }else{
       let from=Math.max(1.66,Math.min(3.,pool-1.46))
       if(pool<from+.13)continue
       let wobble=.173*Math.sin(4.4*t+24*b+phase*7.31)
       let h=from+phase*(pool-from)
       particles.put(clamp(fx+wobble,lo+.02,hi-.02),h,z,.023+.078*e**3,.558*(1.-phase**6)*strength,1)
     }
   }
  }
  // Solve the impact point before making any free surfaces. Containing
  // both the flow and its foam inside the receiving cell prevents splash
  // from appearing on the dry side of a bulkhead.
  function pour(i,x,y,flux){
   const {lo,hi,floor}=edges[i]
   let strength=smooth(.006,.48,Math.abs(flux))
   if(state.seconds-hitAt(i,state.sim.plan)<1)strength=Math.max(strength,smooth(0,.36,aperture(i,state.seconds,state.sim.plan)))
   if(strength<.008)return
   const level=yAt(i,x)
   if(level>y-.704){
     let spread=1.43+Math.min(2.63,level*.341)
     const f=strength*smooth(-.704,.92,level-y)
     spray(i,x-.56,f,spread,1)
     impacts[i].push({x:x-.58,z:1.49,strength:f*.327,r:.827})
   }
   const path=stream(f,i,x,y,flux,floor,lo+.194,hi-.194)
   if(!path)return
   // An incoming jet exists for a finite flight time before it first
   // wets the floor. Intersect it with the disturbed local pool.
   let contact=1
   if(surge?.[i]){
     let a=0,b=1
     for(let j=0;j<9;j++){
       const u=(a+b)*.5,[xx,yy]=path.at(u)
       if(yy>yAt(i,xx,1.342+.389*u))a=u
       else b=u
     }
     contact=b
   }
   const end=Math.min(contact,clamp((state.seconds-hitAt(i,state.sim.plan))/path.duration))
   const [target,endY]=path.at(contact),drop=y-endY
   if(drop<.02)return
   strength*=smooth(.0,.215,drop)
   let radius=path.radius
   const R=clamp(radius,.055,.274)
   const length=clamp(Math.ceil(9+2.7*drop+2*Math.abs(target-x)),15,31),sides=i===3?48:i<6?28:16
   let last
   // At the shell an oblong cut issues a thin ribbon. It turns inboard
   // through the visible section and contracts into a round stream.
   const mouth=.5*openings[i].length
   const gap=uniforms.tears.value[i]
   for(let j=0;j<=length;j++){
     const u=end*j/length,age=path.duration*u,phase=(age-t)*11.32
     // The front was shed by a much smaller aperture. Use the
     // pressure history at emission, including during reverse seeks.
     const lip=aperture(i,state.seconds-age,state.sim.plan)
     const developed=Math.sqrt(lip/Math.max(.0001,gap))
     const [px,py]=path.at(u)
     const centerX=px+.031*Math.sin(phase*1.31)*u
     const centerY=py+.034*Math.sin(phase*.886)*u*(1.-u)
     const scale=R*(.681+.374*u+.436*u*u)*developed
     const loop=[]
     for(let k=0;k<=sides;k++){
       let a=k/sides*6.2831853
       let perturb=.985+u*(.162*Math.sin(a*3+phase)+.141*Math.cos(a*5-phase*2.46))
       // Follow the split at the lip. Pressure sends a thin fan
       // across the frame. It folds inward and sheds droplets.
       const side=Math.sin(a),tip=throat(i,side),blend=1-smooth(0.,.69,u)
       const profile=Math.cos(a)
       const flutter=u*(.083*Math.sin(phase*1.07+side*9)+.065*Math.cos(phase*1.43+side*6.1))
       const spread=.813*R*u*(.89+.167*Math.sin(phase*1.718+side))
       const wide=side*(mouth*(1.-.934*u+.142*u*u)+spread*.76)
       const height=mix(scale*1.036*profile*perturb,Math.sign(profile)*.549*tip.gap*lip,blend)
       const X=clamp(centerX+wide-.043*side*u+flutter,lo+.018,hi-.018)
       const Y=Math.max(floor,yAt(i,X)-.08,centerY+height+blend*(tip.y-y)+u*side*.157+flutter+u*.08*Math.sin(11.*side+phase*2.))
       const bow=.797+.146*gap*tip.shape
       const Z=bow+.017+.46*smooth(.0,.171,u)+.406*u+side*spread*1.146+flutter*.652
       const alpha=Math.sqrt(developed)*smooth(0,.036,lip)
       loop.push([X,Y,Z,k/sides,age,-strength*alpha])
       if(k&&last)jets.quad(last[k-1],last[k],loop[k],loop[k-1])
     }
     last=loop
   }
   // Detached spray keeps the velocity at the lip under gravity.
   // Terminate each track at the floor or its receiving pool.
   const detail=(1-smooth(17,26,Math.abs(uniforms.hullEye.value.x-x)))*(1-smooth(25,39,uniforms.viewRadius.value))
   rivulets(jets,particles,i,state,path,yAt,gap,strength,detail)
   const drops=i===3?1492:478
   for(let j=0;j<Math.floor(strength*drops);j++){
     let [a,b,c,d,e]=rand[462+j+i*1024]
     const u=(a+t/Math.max(.201,path.duration*(1.+.351*d)))%1
     if(u>end)continue
     let [px,py]=path.at(u)
     const side=b*2-1,mouthPt=throat(i,side)
     const age=u*path.duration
     const speed=(1.24+1.134*e)*(j%5===0?1:.65)
     px+=side*mouth*(1.-.617*u)+(d-.55)*u*.884
     py+=mouthPt.y-y+age*speed*(c-.19)
     const pz=.867+.166*gap*mouthPt.shape+(.666+d*.507)*Math.min(1,u*5.4)+.193*side
     px=clamp(px,lo+.019,hi-.019)
     if(py>floor&&py>yAt(i,px,pz))particles.put(px,py,pz,.004+.018*e**2,.946*strength*smooth(0,.171,u)*(1.-u**6))
   }
   if(end<contact)return
   strength*=smooth(.0,.238,state.seconds-hitAt(i,state.sim.plan)-contact*path.duration)*smooth(.0,.197,aperture(i,state.seconds-contact*path.duration,state.sim.plan))
   impacts[i].push({x:target,z:1.342+.389*contact,strength,r:.331+R*1.424})
   spray(i,target,strength,1.23+3.24*R,0)
   if(near[i]){
     crown(skirt,particles,state,i,yAt,target,path,contact,strength*near[i].detail,R)
   }
  }
  for(let i=0;i<16;i++){
    let {lo}=edges[i]
    if(f.inlet[i]>.007)pour(i,inletStation(i),outletY,f.inlet[i])
    if(f.exterior[i]>.011)spray(i,lo+1.59,smooth(.01,2.6,f.exterior[i]),2.72,0)
    if(i>0&&Math.abs(f.cross[i])>.007){
      const k=f.cross[i]>0?i:i-1
      const from=k===i?i-1:i,x=X[i]
      const y=Math.min(ceiling(x),yAt(from,x))
      const fall=overfall(f,i,y,yAt(k,x))
      if(!fall)continue
      const view=uniforms.hullEye.value
      const weight=(1-smooth(24,43,uniforms.viewRadius.value))*(1-smooth(12,22,Math.abs(view.x-x)))
      const amount=smooth(.007,.5,fall.flux)*smooth(.002,.13,fall.head)
      const toe=curtain(fall,jets,particles,t,amount,weight,yAt)
      if(!toe)continue
      toe.detail=weight;impacts[k].push(toe)
      if(weight>0){
         crown(skirt,particles,state,k,yAt,toe.x,fall.path,1,toe.strength*weight,.204,1.314)
      }
    }
  }
  for(let i=0;i<16;i++){
   let {lo,hi,xs,floor}=edges[i]
   levels[i]=f.vol[i]>.002?f.water[i]-center(i)*localWater(f,i).q:-80
   if(f.vol[i]>.002){
    let current=Math.abs(f.inlet[i])+.396*Math.abs(f.cross[i]||0)+.396*Math.abs(f.cross[i+1]||0)
    let previous,previousRow
    const q=near[i]
    const falls=impacts[i].filter(j=>j.fall&&j.detail>0)
    const streams=impacts[i].filter(j=>!j.fall)
    // Only the few nearby impacts need transverse rows. Fade to the
    // one-dimensional surface before the eye can see beyond that range.
    const focus=uniforms.hullEye.value.x
    for(const jet of streams){
      jet.detail=(1-smooth(16,28,Math.abs(focus-jet.x)))*(1-smooth(27,52,uniforms.viewRadius.value))
    }
    const wake=falls.length>0||streams.some(j=>j.detail>0)
    if(wake)uniforms.poolRange.value[i].z=1
    for(let x of xs){
     const edge=clamp(Math.min(x-lo,hi-x)*2)
     let y=baseline(i,x),top=ceiling(x)
     let flow=clamp(current*.051,.0,.17)
     for(const jet of impacts[i]){
       const r=(x-jet.x)/jet.r
       flow+=jet.strength*Math.exp(-r*r)
     }
     const u=surge?.[i]?.u(x)||0
     let front=clamp(Math.abs(u)*1.51)*smooth(.0,.056,y-floor)
     flow+=front*.53
     const swell=clamp((y-floor)*4)*(Math.sin(x*2.7+t*3.)+.44*Math.sin(x*4.1-t*6.)+.21*Math.cos(x*8.52+t*5.76))
     const depth=y-floor
     y+=edge*swell*(.017+.042*clamp(current*.54)+.076*flow)
     y=clamp(y,floor,top)
     const col=Math.round((x-lo)/(hi-lo)*120)
     if(q||wake){
       const start=128*(16+i*26)+col
       field[start]=back(x,q?floor:y)
       const points=[]
       const edgeFlow=flow
       for(let j=0;j<=24;j++){
          const eta=j/24
          const z=mix(field[start],lip,eta)
          let wave=0,foam=edgeFlow
          for(const jet of streams){
            if(!jet.detail||q?.detail===1)continue
            const dx=x-jet.x
            const energy=jet.detail*jet.strength
            const line=energy*Math.exp(-(dx*dx)/(jet.r*jet.r))
            const disturbance=streamWake(dx,z-jet.z,depth,jet.r,t)
            foam+=energy*disturbance.foam-line
            wave+=energy*disturbance.lift
            // Take the line source back out of the long wave.
            wave-=.076*swell*line
          }
          for(const fall of falls){
            const delta=x-fall.x
            const w=delta/fall.r
            foam-=fall.detail*fall.strength*Math.exp(-w*w)
            const r=Math.sqrt(delta*delta+(z-1.313)**2)
            const v=fall.fall.speed,energy=fall.strength*fall.detail*clamp(v/10.)
            const quiver=.16*Math.sin(x*3.7+z*1.75-t*2.1)+.048*Math.cos(z*7.4-t*4.)
            // Concentric wave trains at two wavelengths. Deep water
            // dispersion governs the phase. Mask the bulkhead edge.
            const rho=r+quiver*r/(1.+r)
            const phase=Math.cos(5.83*rho-Math.sqrt(5.83*9.81)*t)
            const peak=Math.cos(10.36*rho-Math.sqrt(10.36*9.81)*t)
            const curl=energy*Math.exp(-r*.693)
            wave+=curl*(.213*phase+.112*peak+.046*Math.sin(x*16.4+z*6.7-t*8.6))
            foam+=energy*(1.339*Math.exp(-r*r*.954)+.366*Math.max(0,phase)*Math.exp(-.383*r))
          }
          let level=clamp(y+edge*wave,floor,top),froth=Math.max(0,foam)
          if(q){
            const D=q.field.depth(x,eta)
            let speed=q.field.speed(x,eta)
            if(D<.0002)speed=0
            let fizz=clamp(speed*.308,.0,.673)*smooth(.00014,.061,D)
            for(let jet of impacts[i]){
              const d1=(x-jet.x+.126)/(jet.r*.941),d2=(z-1.656)/.523
              fizz+=1.259*jet.strength*Math.exp(-d1*d1-d2*d2)
            }
            const ripple=.66*Math.sin(x*7.42-4.75*z-6.43*t)+.37*Math.sin(8.74*z+x*9.15-t*9.6)+
              .31*Math.cos(x*14.29+3.58*z+6.21*t)+.51*Math.sin(2.567*x+z*1.376-t*3.5)
            const agitation=clamp(fizz+.043*current,0,1.56)
            const layer=D+edge*Math.min(D*.31,.016+.042*agitation)*ripple
            level=clamp(mix(level,floor+Math.max(0,layer),q.detail),floor,top)
            froth=mix(froth,agitation,q.detail)
          }
          field[start+128*(j+1)]=level
          const pt=[x,level,z,level-floor,1+(q?.detail??0),froth]
          points.push(pt)
          if(j&&previousRow&&(pt[3]>.00033||points[j-1][3]>.00033||previousRow[j][3]>.00033||previousRow[j-1][3]>.00033)){
             water.quad(previousRow[j-1],points[j-1],pt,previousRow[j])
          }
          if(j===24){y=level;flow=froth}
       }
       previousRow=points
     }
     field[i*128+col]=y
     let z=-Math.max(0,Math.min(width(x,y)-.246,5.2))
     let face=[[x,floor,2.234,y-floor,0,flow],[x,y,2.234,0,0,flow],[x,y,2.234,0,1,flow],[x,y,z,0,1,flow]]
     if(previous&&(previous[0][3]>.001||face[0][3]>.001)){
       water.quad(previous[0],face[0],face[1],previous[1])
       if(!q&&!wake)water.quad(previous[2],face[2],face[3],previous[3])
     }
     previous=face
    }
   }
  }
  table.needsUpdate=true
  water.done();jets.done();skirt.done();particles.done()
 }
 return draw
}
