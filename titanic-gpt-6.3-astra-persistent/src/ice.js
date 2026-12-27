import * as T from 'three'
import {waterline,shellSurface,wingSurface} from './interface.js'
import {columns,iceRows,airStep,airFirst,airBase,airBand,pressureRows} from './contact.js'
import {flaking} from './spall.js'
import {iceOnDeck} from './deck-ice.js'
import {rng,uniforms} from './kit.js'
import {WL,smooth,clamp} from './plan.js'

import {shoreline} from './shore.js'
import {glacier} from './glacier.js'
export {glacier}

// Coordinates in the grid of glacial pressure strips. Use the same
// coordinates in the vertex shader and the offline clearance check.
export function pressureGrid(g){
 const p=g.attributes.position, map=new T.BufferAttribute(new Float32Array(p.count*3),3)
 for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
   if(y>=airBase){
     if(z>-6||x< -11.1||x>17.9)continue
     const col=x/airStep+airFirst,row=iceRows.length+(y-airBase)/airBand-.5
     const w=smooth(-6,-10,z)*smooth(15.,13.75,y)*smooth(-4,0,col)*smooth(columns+3,columns-1,col)
     map.setXYZ(j,clamp(col,0,columns-1),clamp(row,iceRows.length-.5,pressureRows-1),w)
     continue
   }
   if(z> -10||x>9||x< -11||y< -11)continue
   const col=x/.4+23
   const k=clamp(iceRows.findLastIndex(u=>u<=y),0,iceRows.length-2)
   const row=k+clamp((y-iceRows[k])/(iceRows[k+1]-iceRows[k]))
   const w=smooth(-10,-15,z)*smooth(-11,-8.3,y)*smooth(6,3.38,y)*
     smooth(-4,0,col)*smooth(columns+3,columns-1,col)
   map.setXYZ(j,clamp(col,0,columns-1),row,w)
 }
 g.setAttribute('loadMap',map)
 return map
}
const iceVS=shellSurface+wingSurface+`
 uniform mat4 hullInverse;
 uniform float closePass;
 uniform sampler2D ablation;
 attribute vec3 loadMap;
 attribute float ambient;
 float loss(){
   vec2 uv=loadMap.xy,f=fract(uv);
   ivec2 ij=ivec2(floor(uv));
   ivec2 end=min(ij+ivec2(1),textureSize(ablation,0)-1);
   float a=texelFetch(ablation,ij,0).r;
   float b=texelFetch(ablation,ivec2(end.x,ij.y),0).r;
   float c=texelFetch(ablation,ivec2(ij.x,end.y),0).r;
   float d=texelFetch(ablation,end,0).r;
   return mix(mix(a,b,f.x),mix(c,d,f.x),f.y)*loadMap.z;
 }
 varying float crushed;
 varying vec3 W,pos,normalW;
 varying float shade;
 void main(){
   pos=position;
   float depth=loadMap.z>0.?loss():0.;
   vec4 pt=modelMatrix*vec4(position+vec3(0.,0.,depth),1.);
   crushed=smoothstep(.0,.39,depth)*.58;
   if(closePass>.0&&pos.z< -6.&&pos.y<16.){
     vec3 hp=(hullInverse*pt).xyz;
     // Yielding of the ice nose. Its crushed volume is replaced with
     // fragments, preventing intact ice from crossing the steel shell.
     float z=max(hullHalfWidth(hp.x,hp.y),wingWidth(hp.x,hp.y));
     if(pos.y>=4.&&hp.x< -64.){
       float rail=21.7+.89*smoothstep(-.0,16.,-89.-hp.x);
       float shoulder=13.54*smoothstep(-89.41,-88.02,hp.x)*smoothstep(64.,76.,-hp.x);
       float aft=1.-smoothstep(-102.45,-101.35,hp.x);
       float exposed=1.-smoothstep(rail-.6,rail+.3,hp.y)*smoothstep(86.3,88.,-hp.x)*(1.-aft);
       float raised=1.-aft*smoothstep(24.21,24.95,hp.y);
       float crane=9.74*(1.-smoothstep(1.24,1.85,abs(hp.x+92.3)))*(1.-smoothstep(24.51,26.,hp.y));
       z=max(max(z*exposed*raised,shoulder),crane);
     }
     float touch=max(0.,z-hp.z)*smoothstep(-.4,.03,hp.y)*(1.-smoothstep(134.52,134.68,abs(hp.x)));
     pt.xyz+=transpose(mat3(hullInverse))*vec3(0.,0.,touch);
     crushed=max(crushed,smoothstep(0.,.19,touch));
   }
   W=pt.xyz;normalW=mat3(modelMatrix)*normal;shade=ambient;
   gl_Position=projectionMatrix*viewMatrix*pt;
 }`
const iceFS=waterline+`
 varying float crushed,shade;
 varying vec3 W,pos,normalW;
 uniform float iceGlow,iceShown,mirror,framing;
 uniform vec3 eye;
 uniform sampler2D grainMap;
 uniform mat4 courseInverse;
 uniform highp sampler3D inclusions;
 vec3 grains(vec3 v){return texture(inclusions,v/64.).rgb;}
 float seam(float a,float margin){
   float dx=fwidth(a);
   return (1.-smoothstep(.0,margin+dx*.67,abs(a)))*(1.-smoothstep(.11,.43,dx));
 }
 float rim(float x,float power){
   return pow(clamp(x,0.,1.),power);
 }
 void main(){
   if(iceShown<.999&&texture2D(grainMap,gl_FragCoord.xy/256.).g>iceShown)discard;
   float h=W.y-10.54;
   if(h<0.&&(meniscus()>=0.||mirror>.5))discard;
   vec3 V=normalize(cameraPosition-W);
   vec3 fn=normalize(cross(dFdx(W),dFdy(W)));
   vec3 n=normalize(normalW);
   if(!gl_FrontFacing)n=-n;
   if(dot(fn,n)<0.)fn=-fn;
   vec3 p=pos;
   float dist=length(W-eye);
   // Advect the grain through three dimensions. A planar projection
   // stretches into stripes around the spurs of the pressure face.
   vec3 q=p+vec3(.17*p.y,-.068*p.z,.15*p.x);
   vec3 layer=grains(q*vec3(.346,.454,.287));
   vec3 rock=grains(q*vec3(.731,.248,.899)+1.12*layer.zxy);
   vec3 faults=grains(q*vec3(1.814,.427,1.532)+.64*rock-1.1*layer.xzy);
   vec3 swell=grains(q*vec3(3.246,1.975,3.113)+.81*rock.yzx+.74*faults.yzx);
   vec3 flakes=grains(q*vec3(7.463,2.712,7.814)+swell+.371*layer);
   vec3 grain=grains(q*vec3(17.94,13.34,19.845)+.41*flakes);
   vec3 fine=grains(q*vec3(43.52,57.68,47.64)+1.61*grain.yzx);
   vec3 pepper=grains(q*vec3(147.7,204.22,176.1)+fine);
   vec3 bubbles=grains(q*336.79+pepper);
   // Most of the glacier is optically thick. Where the sea has planed
   // through the weathered crust, the exposed core transmits blue.
   float wear=1.-smoothstep(.19,4.26,h+2.67*(rock.x-.5)+.519*(grain.x-.5));
   float coldshelf=1.-smoothstep(.04,.64,abs(h-1.478-.24*p.x+1.16*layer.g+.38*flakes.g));
   float spall=seam(faults.r-.492+.153*(flakes.y-.467),.021);
   float weave=abs(swell.y-.5)+.08*(grain.b-.472);
   float cleavage=seam(weave,.011);
   float filaments=seam(grain.z-.5,.026);
   float shatter=crushed*(.486+.617*smoothstep(.362,.684,grain.y));
   float flake=pow(max(0.,swell.z),3.)+.477*pow(max(0.,flakes.y),4.);
   float a=atan(p.z-4.56,p.x);
   float lip=1.39+.371*sin(12.*a+.88*cos(18.*a))+.162*cos(31.*a+.39)+.071*sin(91.*a)+.16*(layer.r-.384);
   float shift=p.y-lip+.112*(swell.y-.42)+.073*(fine.z-.41)+.137*(flakes.x-.44);
   float shore=1.-smoothstep(.47,1.38,abs(shift));
   float brow=exp(-12.5*pow(abs(shift-.492),2.))*(1.-abs((grain.x-.5)*.71));
   float gully=1.-smoothstep(.021,.22,abs(faults.z-.5+.041*grain.y));
   float fracture=sin(.521*q.x+.417*q.z+.19*layer.x+.513*rock.x+.105*faults.y+.038*swell.x+.017*grain.g);
   float split=seam(fracture,.016)*smoothstep(.24,.63,swell.g);
   float crust=fracture+.012+.069*smoothstep(.38,.63,flakes.g);
   float rough=seam(crust,.028);
   float shear=sin(.71*q.y+.041*p.x+.14*p.z+.897*layer.g+.162*rock.b+.098*flakes.z+.071*fine.y);
   float strat=seam(shear,.018)*smoothstep(.36,.72,faults.g);
   float glass=smoothstep(.217,.832,.35*layer.z+.216*faults.x+.28*rock.y+.259*grain.r+.183*flakes.r);
   float sharp=clamp(.72*split-.51*rough+strat-.326*brow,0.,1.);
   vec3 band=abs(faults-.5)*2.-.5;
   vec3 speck=abs(grain-.5)*1.869-.495;
   vec3 hand=(rock-.5)*.198+band.zxy*.141+(swell-.5)*.268+(flakes-.5)*.146+speck*.153;
   vec3 blade=normalize(vec3(.53,.11,-.79)+.27*rock.xzy);
   vec3 N=normalize(mix(n,fn,.047)+hand*(.477+.427*glass)+(fine-.5)*.147+(pepper-.5)*.108+blade*(sharp*.481-.192*gully));
   float fresnel=.056+.944*rim(1.-abs(dot(N,V)),4.);
   float sky=clamp(.51+.52*N.y,0.,1.);
   float light=clamp(.5+.5*dot(N,normalize(vec3(-.491,.838,.351))),0.,1.);
   float forward=clamp(dot(N,normalize(vec3(.491,.117,-.851))),0.,1.);
   vec3 R=reflect(-V,N);
   float waterEdge=1.-smoothstep(.0,.327,abs(h));
   float cap=smoothstep(.386,.822,sky+.146*flakes.x-.053);
   float snow=smoothstep(.29,.821,.236*grain.g+.304*rock.b+.271*swell.x+.298*fine.y+.061*pepper.x);
   float frost=clamp((cap*.816+.439*snow+.181*flake)*(1.-.83*wear)+.771*shatter,0.,1.);
   float cave=clamp(.567*layer.r+.412*rock.g+.277*grain.b+.271*swell.b-.213,.0,1.);
   vec3 sss=mix(vec3(.024,.103,.156),vec3(.191,.39,.422),cave);
   vec3 white=mix(vec3(.272,.364,.463),vec3(.644,.771,.866),frost);
   vec3 albedo=mix(sss,white,clamp(.196+frost*.973+.213*flake,0.,1.));
   vec3 col=albedo*(vec3(.124,.156,.178)+vec3(.264,.286,.318)*light*light+.188*sky+.088*forward);
   col*=shade*(.579+.357*rock.y+.273*flakes.b+.147*fine.g+.166*swell.b);
   col*=.972-.158*spall-.112*cleavage-.414*split-.273*gully*(1.-cap);
   col+=vec3(.124,.233,.266)*(((.244+.066*brow)*rough+.322*strat)*glass+.372*brow);
   col+=vec3(.016,.046,.045)*shore*(.667+.496*flakes.g+.32*flake);
   col+=vec3(.137,.21,.274)*fresnel*(.314+.62*sky);
   col+=vec3(.167,.256,.311)*(spall*.173+cleavage*.387+filaments*.193)*(.118+.722*flake);
   col+=vec3(.011,.046,.047)*coldshelf*(.395+.61*grain.g);
   col+=vec3(.148,.233,.268)*pow(max(.0,pepper.r),4.)*(.12+.746*cap);
   col+=vec3(.338,.482,.554)*rim(dot(R,normalize(vec3(-.823,.419,-.412))),31.)*(.97-.56*frost);
   float height=rim(.5+.5*cos(p.y*5.3+.318*p.x+.713*p.z+.72*rock.b+.52*faults.b),6.);
   float tint=pow(clamp((.711*faults.b+.478*rock.r+.32*flakes.g+.134*fine.y),0.,1.),2.);
   float bandT=.066*height*tint*glass;
   if(h>=0.){
     col+=vec3(.071,.083,.084)*(1.-gully)*tint*(.64+.518*shade)*(.63+.39*glass);
     col+=vec3(.234,.317,.388)*bandT+vec3(.032,.047,.049)*cap*.74;
     // Warm light gathers into the rough face of the ice and sharp
     // glints from individual windows break across the wet facets.
     vec3 local=(courseInverse*vec4(W,1.)).xyz;
     vec3 ray=mat3(courseInverse)*R;
     vec3 localN=mat3(courseInverse)*N;
     float side=14.1*(1.-pow(clamp(abs(local.x)/134.55,.0,1.),3.43));
     float gap=max(1.,local.z-side);
     float reach=gap/max(.014,-ray.z);
     float y=h+reach*ray.y;
     float x=local.x+reach*ray.x;
     float belt=exp(-.059*pow(abs(y-8.53),2.))+.281*exp(-.181*pow(abs(y-4.33),2.));
     float pane=rim(cos(y*2.216+x*.019+.661),2.41)*(.514+.474*sin(x*3.418));
     float angle=smoothstep(.0,.78,-localN.z);
     float through=smoothstep(.0,.95,dot(-localN,normalize(vec3(-.13,.0,.97))));
     float flame=smoothstep(.23,.86,.31*grain.x+.23*pepper.g+.26*flakes.z+.192*fine.z+.16*bubbles.x);
     float lighted=.84*through*(.527+.767*rock.r+.246*fine.y);
     float lobe=(.193*lighted+.273*angle*(.341+.733*cave))*(.804+.389*flakes.g);
     float glitter=belt*(.339+1.53*pane)*smoothstep(.084,.39,-ray.z)*(.12+.887*flame);
     float sodium=iceGlow*(1.06*lobe+1.217*glitter+.114*angle)*exp(-gap*.027)*(.89-.598*cap);
     sodium*=.581+.416*smoothstep(-.278,1.021,h-1.264);
     sodium*=.481+.693*glass+.266*sharp;
     // The warm rows of portholes are lower than the top of the cliff.
     float heightShade=smoothstep(3.9,13.8,h);
     float closeDeck=(1.-smoothstep(16.,45.,dist))*smoothstep(9.,12.,eye.y-10.54);
     sodium*=1.-.68*heightShade*closeDeck;
     col*=1.-.096*closeDeck;
     col+=mix(vec3(1.,.58,.253),vec3(1.,.648,.342),closeDeck)*sodium*(.418+.572*flame+.224*flake+.231*spall);
     col+=vec3(.151,.137,.097)*sodium*rim(.63*grain.r+.536*fine.b+.353*pepper.y,7.);
     col*=.976-.129*waterEdge;
     col+=.146*vec3(.4,.713,.762)*rim(dot(R,normalize(vec3(.888,.28,-.483))),9.)*(.3+.7*shore+.361*grain.r);
     col+=vec3(.17,.221,.24)*rim(.483*pepper.r+.482*fine.g+.523*grain.z,14.)*sky;
   }else{
     // Fractured, highly scattering ice on darker old blue ice.
     float deep=exp(h*.061);
     float lightZone=smoothstep(-14.5,-8.06,h)*(1.-smoothstep(-6.3,-2.63,h));
     float splits=seam(faults.g-.431+(flakes.z-.499)*.082,.016);
     float stress=smoothstep(.19,.73,spall+splits*.77+filaments*.39)*shatter;
     float flakesLight=pow(max(0.,fine.g*.461+pepper.z*.719+.383*grain.b-.276),6.);
     float sublight=.191+.378*forward+.341*sky+.13*light;
     vec3 s=mix(vec3(.003,.045,.072),vec3(.124,.327,.352),cave);
     s*=.734+.479*smoothstep(.17,.74,grain.b+.186*flakes.b);
     s+=vec3(.063,.19,.207)*sky*(.663+.623*layer.z);
     s+=vec3(.172,.378,.393)*(spall*.136+splits*.213+filaments*.196+cleavage*.29);
     s+=vec3(.244,.572,.638)*(.402*flake+.662*shatter+.86*stress+.289*flakesLight);
     s+=vec3(.126,.34,.354)*rim(dot(R,normalize(vec3(-.161,.893,-.332))),7.);
     s*=shade*sublight*deep*(.668+.649*lightZone+.33*waterEdge);
     s*=vec3(1.11,1.166,1.378);
     s+=vec3(.098,.229,.341)*(.139+sky*.173+.739*sharp+.327*strat+.413*split+.412*rough)*(.679+.451*grain.y);
     s*=1.-.289*gully;
     col=mix(.68*col,s,.921);
   }
   col=mix(col,vec3(.042,.076,.117),smoothstep(92.,361.,dist*framing)*.96);
   float sub=1.-smoothstep(-.41,.04,meniscus());
   col=mix(col,vec3(.004,.032,.051),(1.-exp(-dist*.064))*sub);
   gl_FragColor=vec4(col,1.);
 }`

function iceField(){
 const dimension=64,data=new Uint8Array(4*dimension**3),r=rng(877)
 for(let j=0;j<data.length;j++)data[j]=r()*256
 const f=new T.Data3DTexture(data,dimension,dimension,dimension)
 f.wrapS=f.wrapT=f.wrapR=T.RepeatWrapping
 f.magFilter=T.LinearFilter
 f.minFilter=T.LinearMipmapLinearFilter
 f.generateMipmaps=true
 f.needsUpdate=true
 return f
}

export function collision(scene){
 uniforms.inclusions={value:iceField()}
 uniforms.iceShown={value:1}
 const g=glacier()
 pressureGrid(g)
 const line=shoreline(g)
 uniforms.shoreline={value:line.map}
 const loss=new Float32Array(columns*pressureRows)
 const ablation=new T.DataTexture(loss,columns,pressureRows,T.RedFormat,T.FloatType)
 ablation.needsUpdate=true
 uniforms.ablation={value:ablation}
 uniforms.closePass={value:0}
 uniforms.framing={value:1}
 let last=-1
 const material=new T.ShaderMaterial({uniforms,vertexShader:iceVS,fragmentShader:iceFS,side:T.DoubleSide})
 const ice=new T.Mesh(g,material)
 ice.layers.enable(1);scene.add(ice)
 const update=flaking(scene),shed=iceOnDeck(scene,g)
 let pulse,x0,z0,prior
 uniforms.pulse={value:new T.Vector4()}
 return (s,aspect=16/9)=>{
   // The portrait lens moves back to fit the same span of ship.
   // Preserve the extinction at that framing distance.
   uniforms.framing.value=clamp(aspect*9/16,.25,1)
   const f=s.contact
   // A close interior lens can be inside the physical iceberg. In a
   // cut, remove the intervening ice along with the opened plating.
   // Exterior and fixed cameras retain the full contact geometry.
   const p=uniforms.hullEye.value,r=uniforms.viewRadius.value
   const cut=smooth(.0,7.,p.x-uniforms.reveal.value)*smooth(.0,8.,uniforms.endCut.value-p.x)
   const open=cut*smooth(-3.5,.25,p.z)*(1.-smooth(34,69,r))
   uniforms.iceShown.value=1.-open
   ice.visible=!!f&&!s.inspecting&&s.seconds<95&&open<.999
   if(f){
     ice.position.set(f.ix,WL+f.iy,f.iz)
     ice.rotation.set(f.bank,f.turn,f.pitch,'YXZ')
     uniforms.iceAt.value.set(f.cgx,f.cgz)
     uniforms.closePass.value=s.mask&&s.seconds<32?1:0
     const key=s.mask?Math.min(12,s.seconds):0
     if(prior!==s.collision){
       prior=s.collision
       last=NaN
       pulse=prior.grid.reduce((a,b)=>a.force>=b.force?a:b)
       x0=pulse.x+Math.cos(pulse.yaw)*pulse.cx+Math.sin(pulse.yaw)*pulse.cz
       z0=pulse.z-Math.sin(pulse.yaw)*pulse.cx+Math.cos(pulse.yaw)*pulse.cz
     }
     if(last!==key){
       prior.sampleDamage(key,loss)
       last=key;ablation.needsUpdate=true
     }
     if(ice.visible)line.update(f,loss,s.mask===0?-1:s.seconds,prior)
     const u=Math.cos(f.relative),v=Math.sin(f.relative)
     uniforms.pulse.value.set(f.originX+x0*u+z0*v,f.originZ-x0*v+z0*u,
       s.seconds-pulse.time,s.mask===0?0:1)
   }else uniforms.iceAt.value.set(10000,10000)
   uniforms.iceGlow.value=f?smooth(-3.7,.96,s.age)*(1-smooth(7.34,14.7,s.age)):0
   update(s);shed(s)
 }
}
