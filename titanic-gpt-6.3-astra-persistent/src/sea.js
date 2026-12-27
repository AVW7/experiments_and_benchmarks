import * as T from 'three'
import {uniforms,rng} from './kit.js'
import {contactLine} from './shore.js'
import {waterline} from './interface.js'
import {WL} from './plan.js'
function noiseMap(){
 const n=256,data=new Uint8Array(n*n*4),r=rng(100)
 for(let i=0;i<n*n;i++){data[i*4]=r()*255;data[i*4+1]=r()*255;data[i*4+2]=r()*255;data[i*4+3]=r()*255}
 let map=new T.DataTexture(data,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map
}
const vertexShader=`
varying vec3 ray;
void main(){
 gl_Position=vec4(position.xy,1.,1.);
 ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
}`
const fragmentShader=waterline+contactLine+`
uniform vec4 pulse;
varying vec3 ray;
uniform sampler2D grainMap,mirrorMap;
uniform mat4 mirrorVP;
uniform vec2 iceAt;
uniform float iceShown;
uniform mat4 courseInverse;
uniform vec4 contactPoint,bodyOffsets;
uniform vec3 rupture;
uniform float tick,speed,hullH,slope,power,turn,reveal,endCut;
vec4 no(vec2 p){return texture2D(grainMap,p/256.);}
float cloud(vec2 p){return .48*no(p).r+.26*no(p*2.1).g+.14*no(p*4.2).b+.08*no(p*9.).a+.04*no(p*18.).g;}
vec3 sky(vec3 d){
 vec3 haze=vec3(.067,.096,.142)*(.69+.35*smoothstep(-.6,.5,-d.x));
 float h=max(0.,d.y);
 vec3 top=vec3(.002,.004,.009);
 vec3 c=mix(top,haze,.502*exp(-16.6*h)+.368*exp(-188.*h));
 // Galactic longitude and latitude. Wrapping at integer texture
 // periods keeps the grain isotropic on the band as the lens turns.
 vec3 pole=normalize(vec3(.567,1.,-.291));
 vec3 across=normalize(vec3(.291,0.,.567));
 float axis=dot(d,pole);
 vec2 q=vec2(dot(d,cross(pole,across)),dot(d,across));
 if(abs(axis)<.34){
   vec2 uv=vec2(atan(q.y,q.x),asin(axis))*40.74366543;
   vec4 cirrus=no(d.xz*9.53+vec2(0.,axis*8.14));
   vec4 a=no(uv+1.138*(cirrus.xy-.5));
   vec4 b=no(uv*2.+1.18*a.zx);
   vec4 e=no(uv*4.+1.379*b.rg);
   vec4 f=no(uv*8.+.921*e.xy);
   vec4 g=no(uv*16.+.761*f.ba);
   float dust=.33*a.z+.27*b.b+.20*e.g+.12*f.r+.08*g.a;
   float span=axis-.006+.031*(cirrus.b-.5)+.094*(dust-.5);
   float reach=exp(-139.*span*span)*(1.-smoothstep(.21,.331,abs(axis)));
   float dark=exp(-65.*abs(span+.037*(b.a-.5)+.034*(cirrus.g-.5)));
   float diffuse=.39*a.x+.29*b.y+.162*e.w+.109*f.y+.049*g.r;
   float floc=pow(max(.0,.43*e.y+.52*f.x+.35*g.a),3.);
   float branches=max(.0,.58*diffuse+.73*dust+.54*floc-.526);
   vec3 galaxy=mix(vec3(.197,.243,.369),vec3(.391,.307,.228),smoothstep(.27,.73,cirrus.g*.41+diffuse*.59));
   c+=galaxy*reach*branches*smoothstep(.013,.104,h)*(.688-.51*dark)*(.49+.731*diffuse);
 }
 c+=vec3(.007,.01,.017)*smoothstep(.063,.185,h);
 float stratus=cloud(d.xz/(h+.19)*vec2(2.13,1.5));
 c+=vec3(.027,.037,.062)*(stratus-.5)*exp(-h*16.);
 return max(c,top*.72);
}
vec3 water(vec3 d){
 float plane=10.54;
 float dist=min(-.001,plane-cameraPosition.y)/min(-.000013,d.y);
 vec3 w=cameraPosition+d*dist;
 vec2 pos=(courseInverse*vec4(w,1.)).xz;
 float t=tick;
 float trim=slope,depthAtOrigin=hullH,off=bodyOffsets.x;
 if(rupture.x!=0.){
   float afterQ=bodyOffsets.w;
   float station=(pos.x-bodyOffsets.y-bodyOffsets.z*afterQ/sqrt(1.+afterQ*afterQ))/sqrt(1.+afterQ*afterQ);
   if(station<-22.1172||rupture.z>.9){trim=afterQ;depthAtOrigin=bodyOffsets.z;off=bodyOffsets.y;}
 }
 float q=sqrt(1.+trim*trim);
 float x=(pos.x-off-depthAtOrigin*trim/q)/q;
 float broad=x>0.?14.1*max(0.,1.-pow(x/134.55,3.43)):14.1*pow(max(.001,1.-pow(-x/134.55,3.3)),.58);
 float h=depthAtOrigin+trim*x;
 broad*=(1.-.80*smoothstep(58.,132.,x)*(1.-clamp(h/25.,0.,1.)))*(1.-.95*smoothstep(64.,126.,-x)*(1.-smoothstep(3.,19.,h)));
 float wakeZ=abs(pos.y)-max(0.,(133.-x)*.16);
 float shore=abs(pos.y)-broad;
 float up=clamp((1.-abs(d.y))*.95+.04,.13,1.);
 float far=1.-smoothstep(360.,2300.,dist);
 float move=turn*3.45;
 vec2 uv=pos*vec2(.16,.39)+vec2(move*.13,0.);
 vec4 a=no(uv*.42+vec2(t*.048,-.052*t));
 vec4 b=no(uv+vec2(-t*.095,t*.16)+a.rg*.47);
 vec4 e=no(uv*2.74+vec2(t*.34,-.23*t)+b.ba*.5);
 vec4 f=no(uv*7.61-t*.51+e.xy*.52);
 vec4 g=no(uv*18.6+t*.69+f.xy*.53);
 vec2 tilt=(a.xy-.5)*.30+(b.zw-.5)*.41+(e.xy-.5)*.56+(f.zw-.5)*.51+(g.xy-.5)*.44;
 float ripple=exp(-.33*abs(wakeZ-4.-1.7*a.z))*speed;
 tilt.y+=.28*sin(wakeZ*2.+a.y*5.)*ripple;
 // A dispersive packet from the largest pressure pulse. Use the
 // deep-water phase and group speeds. The amplitude is illustrative.
 vec2 delta=w.xz-pulse.xy;
 float r=length(delta);
 float shock=.0,peak=.0;
 if(pulse.w>.0&&pulse.z>-.45&&pulse.z<24.){
   float u=pulse.z;
   float packet=(r-2.1*max(0.,u))/(3.88+.39*max(0.,u));
   shock=exp(-packet*packet-.16*r)*smoothstep(-.45,.65,u);
   float wave=r*.551-2.325*u+.241*b.x+.117*g.y;
   peak=shock*(.5+.5*cos(wave));
   vec2 drift=normalize(delta+vec2(.0001))*shock;
   tilt+=mat2(courseInverse[0].xz,courseInverse[2].xz)*drift*(sin(wave)*2.6+.76*(f.y-.5));
 }
 vec3 n=normalize(vec3(tilt.x*.063*far,1.,tilt.y*.105*far));
 vec3 ref=reflect(d,n);
 float l=clamp(abs(ref.y),.005,1.);
 vec3 base=mix(vec3(.003,.008,.014),vec3(.01,.019,.031),up);
 vec3 cloudRef=mix(vec3(.041,.071,.116),vec3(.008,.022,.043),smoothstep(.01,.23,l));
 float fres=.035+.965*pow(1.-max(.001,-dot(d,n)),4.1);
 vec3 c=base+cloudRef*fres*(.42+.205*(1.-power));
 vec4 tc=mirrorVP*vec4(w,1.);
 vec2 ruv=tc.xy/tc.w*.5+.5;
 float depth=max(0.,shore);
 vec2 duv=tilt*vec2(.024,.155)*mix(.092,1.,smoothstep(0.,124.,depth))*far;
 duv.y+=.008*sin(pos.y*1.28+e.b*1.69-t*.64)*smoothstep(.0,28.,depth);
 // At water height the same little ripples occupy a larger angle of
 // the lens. Break up close reflections without roughening the horizon.
 float nearField=1.-smoothstep(21.,92.,dist);
 duv+=nearField*vec2(.021,.096)*(tilt+.48*(g.rg-.5)+.3*(f.yz-.5))*smoothstep(.0,2.6,depth);
 float liner=smoothstep(66.,148.,dist)*power*speed*smoothstep(.0,35.,depth);
 vec2 crosswind=vec2(-d.z*tilt.x+d.x*tilt.y,d.x*tilt.x+d.z*tilt.y);
 duv=mix(duv,vec2(.0083*crosswind.x,.313*crosswind.y+.027*(g.b-.5))*far,liner);
 float lod=.63+min(3.,depth*.011)+liner*.11;
 vec4 refl=textureLod(mirrorMap,ruv+duv,lod)*.58;
 refl+=textureLod(mirrorMap,ruv+duv*1.19,lod+1.4)*.42;
 // Scatter some light to nearby facets with similar slope.
 vec3 rich=vec3(1.35,1.495,1.27)*max(vec3(.0),refl.rgb-vec3(.095));
 vec3 dim=textureLod(mirrorMap,ruv+duv*.71,lod+2.67).rgb;
 refl.rgb+=liner*(rich*.61+vec3(.526,.421,.281)*dim);
 vec2 bd=min(ruv,1.-ruv);
 float edge=smoothstep(-.01,.045,min(bd.x,bd.y));
 c*=1.-refl.a*edge*.85;
 c+=refl.rgb*(.485+fres*.843)*edge;
 // The open section exposes lights all the way to the tank top. Extend
 // their glints down to the lower edge of the virtual cut. Intersect
 // the reflected light columns with the same moving wave field.
 if(reveal<125.&&d.z<-.17&&cameraPosition.z>1.&&power>.0){
   float s=-cameraPosition.z/d.z;
   vec3 a0=cameraPosition+d*s;
   float sx=((courseInverse*vec4(a0,1.)).x-hullH*slope/q)/q;
   float h0=a0.y-10.54+(hullH+slope*sx)/q;
   float depthBelow=-h0;
   float inside=smoothstep(reveal-1.,reveal+4.,sx)*(1.-smoothstep(endCut-4.,endCut+1.,sx));
   float az=smoothstep(.16,.64,-d.z);
   float lit=power*az*inside*(1.-smoothstep(118.,136.,abs(sx)))*exp(-.026*max(0.,depthBelow-11.));
   float sway=tilt.x*(.71+.182*max(0.,depthBelow))+e.y-.5;
   float column=sx+sway+.87*(b.x-.5)+1.33*sin(sx*.23)+.427*cos(sx*.743);
   float sharp=abs(sin(column*.611+.21*sin(sx*2.)));
   float group=abs(sin(column*.316+.54));
   float shade=pow(max(0.,a.x*.24+b.y*.245+e.x*.581+f.z*.622+g.a*.524-.687),2.);
   float flecks=max(0.,shade-.16);
   float highlights=(.302+.613*pow(sharp,6.)+.39*pow(group,4.))*(.057+2.033*flecks);
   // The trailing light under a wet compartment dies with the nearest
   // lamps as the hull submerges, even while the stern still has power.
   float localPower=1.-smoothstep(13.1,24.,hullH+slope*sx);
   highlights*=localPower*.88;
   float trail=smoothstep(-1.,1.,depthBelow)*(1.-smoothstep(29.,68.,depthBelow));
   c+=vec3(1.008,.613,.286)*lit*trail*highlights;
 }
 // Foam clings to the stem and falls away from the waterline in long streaks.
 float wave=abs(wakeZ-.25+(a.y-.5)*1.7+(b.w-.5)*.83);
 float hullWash=exp(-abs(shore-.23+.4*b.a)*1.4)*smoothstep(137.,130.,abs(x));
 float bow=smoothstep(85.,132.,x)*smoothstep(137.,132.,x);
 float spray=(.5*exp(-wave*.43)*smoothstep(137.,130.,x)+hullWash)*(.29+bow*.81);
 float prop=exp(-.053*abs(pos.y))*smoothstep(-99.,-136.,x)*smoothstep(-290.,-127.,x)*.86;
 float churn=no(vec2((x+t*6.)*.48,pos.y*1.2)+b.xz*2.).r;
 float foam=(spray+prop)*speed*clamp((churn*.29+e.r*.35+f.b*.55+g.z*.38-.38)*1.48,0.,1.);
 float face=nearField*(1.-smoothstep(.254,1.96,abs(shore)))*smoothstep(84.,119.,x);
 c+=vec3(.349,.55,.663)*foam*(1.-.916*face);
 float activeSide=pos.y>0.?max(smoothstep(-2.,2.,reveal-x),smoothstep(-2.,2.,x-endCut)):1.;
 float grazing=activeSide*speed*smoothstep(53.,93.,dist)*smoothstep(-111.,113.,x);
 float coast=exp(-1.63*abs(shore-.47+.37*f.y-.34*g.z));
 float wash=coast*(.24+.87*bow)*grazing*(1.-smoothstep(132.,135.,abs(x)));
 float flakes=smoothstep(.46,.74,f.x*.41+e.y*.28+g.z*.543);
 c+=vec3(.51,.487,.451)*wash*(.136+flakes);
 c+=vec3(.04,.092,.15)*pow(max(0.,tilt.y+.27),3.)*far;
 float submerge=clamp((h-11.5)*.195,.0,1.)*(1.-smoothstep(27.,32.,h));
 float churning=submerge*exp(-abs(shore+.6-3.9*e.x)*.44)*(1.-smoothstep(124.,135.,abs(x)));
 if(contactPoint.w>.0){
   float side=pos.y-broad;
   vec2 ray=vec2((pos.x-contactPoint.x)*.083,.438*(side-1.42));
   float froth=exp(-dot(ray,ray))*(.27+.73*sqrt(contactPoint.w));
   c+=vec3(.59,.82,.91)*froth*(.419+.83*g.r);
 }
 vec2 ice=w.xz-iceAt;
 float flank=length(ice);
 if(flank<42.&&iceShown>.001){
   float edge=iceDistance(ice);
   float rim=1.-smoothstep(-1.14,5.22,edge);
   vec2 path=ice*vec2(1.18,1.46);
   vec3 swirls=no(path+vec2(.39,-.81)*t+.59*b.bg).rgb;
   vec3 floe=no(path*3.84+1.12*swirls.rg+vec2(.84,.231)*t).rgb;
   vec3 froth=no(path*8.42+.86*floe.gb+.546*swirls.rb-vec2(.431,-.46)*t).rgb;
   vec3 powder=no(path*18.88+1.611*froth.rg+.58*swirls.yz).rgb;
   vec3 dust=no(path*48.91+.54*powder.br+.85*floe.zy+vec2(.236,.72)*t).rgb;
   float breakLine=edge-.197-.29*(e.x-.5)-.241*(swirls.y-.5)-.126*(floe.x-.5);
   float thread=1.-smoothstep(.02,.166,abs(breakLine-.116*(froth.r-.5)));
   float rush=.317+.81*sqrt(max(0.,contactPoint.w))*exp(-abs(pos.x-contactPoint.x)*.132);
   float foamZone=exp(-abs(breakLine)/(.26+.47*swirls.g+.52*rush));
   float circulation=.29*floe.g+.266*swirls.b+.371*froth.y+.171*powder.b;
   float lace=1.-smoothstep(.003,.052,abs(floe.g+.32*froth.x+.14*powder.r-.716));
   float grain=.331*powder.g+.34*dust.g+.32*froth.r+.16*floe.x;
   float clumps=smoothstep(.409,.669,circulation+.094*thread);
   float glint=pow(clamp(grain+.123*floe.g,.0,1.),7.);
   float iceLight=clamp(.336*clumps+.298*lace+.28*glint+.414*grain,.0,1.);
   float loose=smoothstep(.619,.776,grain+.116*floe.r);
   float mottled=min(1.,foamZone*(.186+.87*clumps+.329*lace)+.31*thread+.11*loose*rim);
   vec3 brash=mix(vec3(.052,.17,.227),vec3(.578,.753,.851),iceLight);
   brash+=vec3(.231,.52,.546)*glint;
   float tint=.29+.44*swirls.g+.29*floe.z;
   c*=1.-.316*rim;
   c+=vec3(.013,.091,.116)*tint*rim;
   c=mix(c,brash,clamp(mottled*(.62+.48*rush),.0,.961)*iceShown);
 }
 if(dist<84.&&shore<12.&&x>72.&&x<134.2){
   // Continuous film of smaller air bubbles outside the mesh crest.
   float head=134.1-x;
   vec2 q=vec2(head-7.92*turn,1.84*shore-.124*head);
   vec3 run=no(q*.927+vec2(.0,-.644*t)).rgb;
   vec3 small=no(q*vec2(2.37,5.56)+run.gb).rgb;
   vec3 haze=no(q*vec2(5.63,14.1)+small.rb*.91+run.rg).rgb;
   vec3 fizz=no(q*vec2(17.74,38.79)+haze.rg+small.gb).rgb;
   float frac=.219*run.g+.263*small.b+.26*haze.r+.219*fizz.g+.147*fizz.b;
   float lace=1.-smoothstep(.0,.062,abs(.615*small.r+.423*haze.b+.21*fizz.g-.671));
   float wet=exp(-2.1*abs(shore-.398-.064*head+.386*run.g-.517*small.y)/(.813+.051*head));
   float crest=wet*(1.-smoothstep(24.,67.,head))*smoothstep(-.1,1.2,head)*(1.-smoothstep(60.,84.,dist));
   float frothy=.143*lace+.266*smoothstep(.5,.75,frac)+.37*pow(clamp(.685*fizz.r+.421*fizz.b,0.,1.),5.);
   c+=vec3(.342,.461,.597)*speed*crest*frothy;
 }
 c+=vec3(.191,.37,.463)*peak*max(0.,.32+g.r*f.y);
 c+=vec3(.236,.424,.523)*churning*max(0.,churn-.22+f.y*.64);
 vec3 haze=vec3(.067,.096,.142)*(.69+.35*smoothstep(-.6,.5,-d.x));
 float stratus=cloud(d.xz/.19*vec2(2.13,1.5));
 haze=haze*.87+vec3(.027,.037,.062)*(stratus-.5);
 return mix(haze,c,smoothstep(0.,.0087,-d.y));
}
void main(){
 vec3 d=normalize(ray);
 #ifdef GLACIER
   if(d.y>=0.||meniscus()<0.||cameraPosition.y<10.54)discard;
   vec2 xz=cameraPosition.xz+d.xz*((10.54-cameraPosition.y)/d.y);
   vec2 q=(xz-iceAt)/vec2(23.97,21.42);
   float w=1.-smoothstep(1.121,2.315,length(q));
   // A grazing ray intersects the water well ahead of the visible
   // ice. Retain this column too and let it fall away at the flanks.
   vec2 forward=normalize(d.xz);
   vec2 separation=iceAt-xz;
   float path=dot(separation,forward);
   float side=abs(dot(separation,vec2(forward.y,-forward.x)));
   float front=smoothstep(-13.,12.,path);
   float r=no(vec2(2.15*side,.456*path)+vec2(.164*tick,.411*tick)).b;
   float radius=length(vec2(24.13,22.49)*forward.yx);
   float left=(side+.846*(r-.5))/radius;
   float trail=front*(1.-smoothstep(.67,1.939,left));
   float a=max(.998*w,trail*.974);
   if(a<.005)discard;
   vec3 c=water(d);
   gl_FragColor=vec4(c,a*iceShown);
 #else
 vec3 sub=vec3(.003,.026,.054)+vec3(.019,.092,.128)*max(0.,d.y+.24);
 // Below the whole meniscus the surface contributes zero radiance.
 if(waterLens.x<-.713||(waterLens.w<.5&&waterLens.x<=0.)){
   gl_FragColor=vec4(sub,1.);return;
 }
 vec3 c=d.y>=0.?sky(d):water(d);
 c=mix(sub,c,smoothstep(.0,.24,meniscus()));
 gl_FragColor=vec4(c,1.);
 #endif
}`
export function ocean(scene){
 Object.assign(uniforms,{grainMap:{value:noiseMap()},speed:{value:1},hullH:{value:WL},starScale:{value:1}})
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const water=new T.Mesh(geo,new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthWrite:false,depthTest:true}))
 water.renderOrder=99;water.frustumCulled=false;scene.add(water)
 // A cutaway removes the ocean in front of the ship. Keep the local
 // interface around the ice so its reflection meets the waterline.
 const detail=new T.Mesh(new T.PlaneGeometry(98,1).rotateX(-Math.PI/2),new T.ShaderMaterial({
  vertexShader:`varying vec3 ray;uniform vec2 iceAt;
    void main(){
     vec2 axis=cameraPosition.xz-iceAt;
     float dist=max(.001,length(axis));axis/=dist;
     float lengthToEye=min(dist+6.,49.+dist*12./max(12.,cameraPosition.y+1.46));
     float extent=mix(-41.,lengthToEye,position.z+.5);
     vec2 uv=iceAt+vec2(axis.y,-axis.x)*position.x+axis*extent;
     vec3 p=vec3(uv.x,10.54,uv.y);
     ray=p-cameraPosition;
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,fragmentShader,uniforms,transparent:true,depthWrite:false,defines:{GLACIER:1}
 }))
 detail.frustumCulled=false
 detail.renderOrder=14
 scene.add(detail)
 const g=new T.BufferGeometry(),stars=[],sizes=[],rand=rng(257)
 for(let i=0;i<188630;i++){
   let angle=rand()*6.283,h=rand(),r=Math.sqrt(1-h*h)
   let x=Math.sin(angle)*r,z=Math.cos(angle)*r
   if(i>60100&&Math.abs(h+.567*x-.291*z-.013)>rand()*.26)continue
   stars.push(x,h,z);sizes.push(rand()**5.21,rand())
 }
 g.setAttribute('position',new T.Float32BufferAttribute(stars,3));g.setAttribute('size',new T.Float32BufferAttribute(sizes,2))
 let points=new T.Points(g,new T.ShaderMaterial({vertexShader:`
 attribute vec2 size;varying vec3 v;
 uniform float starScale;
 void main(){
 vec3 direction=mat3(viewMatrix)*position;
 gl_Position=projectionMatrix*vec4(direction*1200.,1.);
 float bright=(.259+1.036*size.x)*smoothstep(.016,.104,position.y)*step(10.54,cameraPosition.y);
 v=mix(vec3(1.,.78,.61),vec3(.62,.77,1.),size.y)*bright;
 gl_PointSize=(1.14+1.27*size.x+1.77*smoothstep(.96,1.,size.x))*starScale;}`,
 fragmentShader:`varying vec3 v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(v,.66*(1.-smoothstep(.021,.279,d))+.377*(1.-smoothstep(.037,.493,d)));}`,uniforms,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
 points.renderOrder=-90;points.frustumCulled=false;scene.add(points)
 return (s,camera)=>{
   detail.visible=(!camera||camera.position.y>=WL)&&uniforms.iceShown.value>.001&&s.seconds<95&&uniforms.reveal.value<129
 }
}
