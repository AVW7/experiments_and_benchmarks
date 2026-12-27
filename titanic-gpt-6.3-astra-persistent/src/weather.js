import * as T from 'three'
import {uniforms,rng} from './kit.js'
export {collision} from './ice.js'
import {funnels} from './funnels.js'

// Drifting smoke. Three uptake funnels, the fourth is a ventilator.
export function smoke(group){
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 let r=rng(132),data=[]
 for(let j=0;j<3;j++)for(let i=0;i<62;i++)data.push(funnels[j]-3.02,(i+r()*.6)/62,r(),r())
 g.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(data),4));g.instanceCount=data.length/4
 const m=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,vertexShader:`
 attribute vec4 a;
 uniform float tick,speed,power;
 uniform vec4 down;
 varying vec2 v;
 varying float d,h,id;
 void main(){
   float life=fract(tick*.068+a.y);
   float heat=life*life;
   float drift=life*life*(3.-2.*life);
   vec3 p=vec3(a.x-107.*life*(.27+.73*speed),48.84+34.*pow(life,.69),0.);
   p.x+=sin(life*8.+a.x)*life*7.;
   p.z+=life*11.*(a.z-.5)+life*12.;
   float extent=(4.5+27.*pow(life,.91))*(.62+.63*a.z);
   vec4 pos=modelViewMatrix*vec4(p,1.);
   pos.xy+=position.xy*extent;
   gl_Position=projectionMatrix*pos;
   v=uv-.5;
   d=pow(1.-life,3.116)*.642*smoothstep(0.,.014,life);
   d*=1.-smoothstep(.0,.46,down[int(clamp(floor((50.-a.x)/32.82+.5),.0,2.))]);
   h=life;id=a.w;
 }`,fragmentShader:`
 uniform sampler2D grainMap;
 uniform float tick,power,speed;
 varying vec2 v;varying float d,h,id;
 void main(){
   vec2 p=v*4.+id*185.+h*3.;
   float n=.56*texture2D(grainMap,p/256.).r+.28*texture2D(grainMap,p*2.4/256.).g+.16*texture2D(grainMap,p*6.9/256.).a;
   float a=1.-smoothstep(.03,.49,length(v)+(.51-n)*.49);
   vec3 shade=mix(vec3(.04,.055,.077),vec3(.352,.342,.354),n*(.77+v.y));
   shade+=vec3(.091,.059,.029)*(1.-smoothstep(.0,.12,h));
   gl_FragColor=vec4(shade,a*d*power*(.25+.75*speed));
 }`})
 const sm=new T.Mesh(g,m);sm.frustumCulled=false;sm.renderOrder=3;group.add(sm)
 return s=>{sm.visible=s.power>.01}
}
