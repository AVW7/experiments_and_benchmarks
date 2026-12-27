import * as T from 'three'
import {deckY} from './plan.js'

// A fixed lamp shares the ship's frame. Its projection only needs to be
// made once, even while the entire ship is pitching and rolling.
export const lanterns=[[82.1,10.08,6],[101.2,7.319,7],[113.3,5.37,7],[124.46,2.459,7]].map(([x,z,d])=>new T.Vector3(x,deckY(d,x)+2.425,z))
const spread=3.65,tile=512
export function deckLights(renderer,uniforms,supported){
 const texture={value:null}
 Object.assign(uniforms,{pools:{value:lanterns},wellShadow:texture,hasShadows:{value:0}})
 if(!supported)return ()=>{}
 const save=new T.Color(),light=new T.PerspectiveCamera(Math.atan(spread)*360/Math.PI,1,.143,12.4)
 light.up.set(0,0,-1)
 const material=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`
   attribute vec4 tint;
   varying vec2 depth;
   void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);
    depth=vec2(-v.z,tint.a);
    gl_Position=projectionMatrix*v;
   }`,fragmentShader:`
   varying vec2 depth;
   void main(){
    if(depth.x<.25||depth.y>1.5)discard;
    gl_FragColor=vec4(depth.x,0.,0.,1.);
   }`})
 let stored=false
 renderer.domElement.addEventListener('webglcontextrestored',()=>{stored=false;uniforms.hasShadows.value=0})
 const atlas=new T.WebGLRenderTarget(tile*4,tile*2,{depthBuffer:true,type:T.HalfFloatType,format:T.RedFormat,magFilter:T.NearestFilter,minFilter:T.NearestFilter})
 return (group,q)=>{
   const p=uniforms.hullEye.value
   if(stored||!q||p.x<57||p.x>271||p.y<14||p.y>89||Math.abs(p.z)>186)return
   const stage=new T.Scene()
   group.traverse(m=>{if(m.userData.deckFitting)stage.add(new T.Mesh(m.geometry,material))})
   const old=renderer.getRenderTarget(),auto=renderer.autoClear,opacity=renderer.getClearAlpha()
   renderer.getClearColor(save);renderer.setClearColor(0,0);renderer.autoClear=false
   atlas.viewport.set(0,0,4*tile,2*tile)
   renderer.setRenderTarget(atlas);renderer.clear()
   for(let j=0;j<4;j++)for(let row=0;row<2;row++){
     const {x,y,z}=lanterns[j],a=row===1?z:-z
     light.position.set(x,y,a);light.lookAt(x,y-1,a)
     atlas.viewport.set(j*tile,row*tile,tile,tile)
     renderer.setRenderTarget(atlas)
     renderer.render(stage,light)
   }
   renderer.setRenderTarget(old);renderer.autoClear=auto;renderer.setClearColor(save,opacity)
   stored=true;texture.value=atlas.texture;uniforms.hasShadows.value=1
 }
}
export const onDeckLight=`
#if !defined(INTERIOR) && !defined(CRAFT)
uniform vec3 pools[4];
uniform mat4 hullInverse;
uniform sampler2D wellShadow;
uniform float hasShadows;
float unblocked(vec2 uv,float depth){
 float stored=texture2D(wellShadow,uv).r;
 return stored<.02?1.:smoothstep(-.017,.005,stored-depth);
}
// Deck C. Separate narrow caulk joints from the long grain and wet
// patches. The wide broken reflection follows the eye and the actual
// forward lantern. Use the same shadow depth as the crane and bitts.
vec3 wellBoards(vec3 normal,vec3 ray,float powerOn){
 vec2 v=p.xz;
 vec3 localV=normalize(mat3(hullInverse)*ray);
 vec3 localN=normalize(mat3(hullInverse)*normal);
 vec3 lamp=pools[0];
 lamp.z*=sign(p.z);
 vec3 l=lamp-p;
 float d2=dot(l,l);
 vec3 L=normalize(l);
 vec3 H=normalize(L+localV);
 float shadow=1.;
 if(hasShadows>.5&&l.y>.25){
   vec2 uv=vec2(-l.x,l.z)/(l.y*7.30)+.5;
   float fade=smoothstep(.0,.012,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
   if(fade>0.){
     uv=(uv+vec2(.0,step(.0,p.z)))*vec2(.25,.5);
     vec2 offset=vec2(.000473,.000923);
     float pass=.0;
     for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
       pass+=unblocked(uv+vec2(i,j)*offset,l.y-.029);
     }
     shadow=mix(1.,.052+.948*pass/9.,fade);
   }
 }
 float board=v.y/.151;
 float row=floor(board);
 float butt=v.x/5.73+.247*mod(row,4.);
 vec2 joint=abs(fract(vec2(board,butt)+.5)-.5)*vec2(.151,5.73);
 vec2 filterW=max(fwidth(v.yx),vec2(.0003));
 vec2 caulk=1.-smoothstep(vec2(.002),vec2(.003)+filterW*.889,joint);
 float gap=max(caulk.x,caulk.y);
 float edge=1.-smoothstep(.002,.007+filterW.x,joint.x);
 vec3 drift=grain(v*vec2(.386,2.43)).rgb;
 vec3 id=grain(floor(vec2(row,butt))+.5).rgb;
 vec3 plank=grain(v*vec2(2.94,22.53)+drift.rg*.68).rgb;
 vec2 split=grain(v*vec2(12.,184.)+plank.br*.6).rg;
 vec3 vein=grain(v*vec2(29.6,283.7)+.539*split).rgb;
 vec3 grit=grain(v*vec2(238.,386.)+plank.xy*.51).rgb;
 float knots=pow(max(.0,plank.z*.62+drift.r*.38),6.);
 float fibre=sin(804.*v.y+9.1*plank.g+4.*drift.b+9.*knots);
 float pattern=.399+.241*plank.x+.165*vein.y+.176*split.g+.071*fibre+.094*grit.z;
 float depthFog=1.-smoothstep(.024,.083,filterW.x);
 float pegs=length(vec2(joint.y-.052,joint.x-.037));
 float nail=(1.-smoothstep(.004,.007+max(filterW.x,filterW.y),pegs))*depthFog;
 float grainW=clamp(.62*id.y+.21*drift.b+.12*plank.g+.17*vein.r,.0,1.);
 vec3 pine=mix(vec3(.236,.146,.081),vec3(.617,.458,.31),grainW);
 pine*=pattern*(.721+.41*id.r+.146*split.r);
 pine*=1.-.42*knots;
 vec3 N=normalize(localN+vec3(.034*grit.r+.061*vein.r-.047,.0,.173*split.r+.12*vein.b+.187*plank.b-.231+.059*fibre));
 vec3 grazing=normalize(N+vec3(.034*(grit.y-.5),.0,(edge-gap)*.38*sign(fract(board)-.5)));
 float key=max(.0,dot(grazing,L));
 float wetness=.187+.676*smoothstep(.26,.78,.57*drift.g+.385*plank.r+.26*vein.y+.082*fibre);
 float spec=max(.0,dot(grazing,H));
 float shine=(.326*pow(spec,13.)+1.14*pow(spec,61.)+2.63*pow(spec,301.));
 float flare=pow(1.-abs(dot(localV,localN)),2.);
 vec3 warm=vec3(1.,.729,.468);
 vec3 ambient=pine*vec3(.349,.398,.437)+vec3(.123,.177,.251)*(.137+.47*flare)*wetness;
 vec3 hit=warm*(powerOn*shadow*17.17/(d2+2.56))*(pine*key*1.79+vec3(1.,.848,.681)*shine*wetness*(.54+.97*flare));
 vec3 finish=(ambient+hit)*(1.-.563*gap*depthFog);
 return mix(finish,vec3(.073,.064,.058),nail*.7)+warm*powerOn*(edge-gap)*shadow*.056;
}
vec3 lamplight(vec3 N,vec3 V,vec3 base,float kind){
 vec3 light=vec3(.0);
 for(int i=0;i<4;i++){
   vec3 l=pools[i];
   if(abs(l.x-p.x)>10.8)continue;
   for(int j=0;j<2;j++){
    vec3 offset=vec3(l.x,l.y,j==0?-l.z:l.z)-p;
    float dist2=dot(offset,offset);
    if(dist2>121.)continue;
    float pass=1.;
    if(hasShadows>.5&&offset.y>.251){
     vec2 uv=vec2(-offset.x,offset.z)/(offset.y*${(spread*2).toFixed(2)})+.5;
     if(min(uv.x,uv.y)>.008&&max(uv.x,uv.y)<.992){
      uv=(uv+vec2(float(i),float(j)))*vec2(.25,.5);
      vec2 dx=vec2(.00035,.00014),dy=vec2(-.00007,.0007);
      float h=offset.y-.032;
      pass=.057+.23575*(unblocked(uv-dx,h)+unblocked(uv+dx,h)+unblocked(uv-dy,h)+unblocked(uv+dy,h));
     }
    }
    vec3 L=offset*inversesqrt(max(.0001,dist2));
    float illumination=pass*(i==0?8.813:8.97)/(dist2+1.671)*(1.-smoothstep(51.,121.,dist2));
    float lambert=max(.012,dot(N,L));
    float sheen=max(.0,dot(N,normalize(L+V)));
    float metal=kind<-11.5||abs(kind+4.)<.4?1.:.12;
    if(i==0)metal+=.233;
    light+=vec3(1.,.624,.293)*(base*lambert+metal*(pow(sheen,103.)*.797+pow(sheen,20.)*.261))*illumination;
   }
 }
 return light;
}
#endif
`
