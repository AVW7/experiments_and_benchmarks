import * as T from 'three'
import {uniforms} from './kit.js'

// The undisturbed sea is a full-screen ray intersection. Place a patch
// of the disturbed surface at each keel. This keeps the water under a
// close launch from costing twenty extra lookups for every ocean pixel.
export function boatWater(scene){
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2))
 const a=new T.InstancedBufferAttribute(new Float32Array(80),4).setUsage(T.DynamicDrawUsage)
 const b=new T.InstancedBufferAttribute(new Float32Array(80),4).setUsage(T.DynamicDrawUsage)
 const level=new T.InstancedBufferAttribute(new Float32Array(60),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute("level",level)
 g.setAttribute('waterAt',a);g.setAttribute('swell',b);g.instanceCount=0
 const m=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,vertexShader:`
  attribute vec4 waterAt,swell;
  attribute vec3 level;
  uniform mat4 course;
  uniform float seaLevel;
  varying vec2 p;
  varying vec4 param;
  void main(){
   p=position.xy*(swell.xy+vec2(2.31,2.39));
   vec2 coord=waterAt.xy+mat2(waterAt.z,-waterAt.w,waterAt.w,waterAt.z)*p;
   param=swell;
   gl_Position=projectionMatrix*viewMatrix*course*vec4(coord.x,seaLevel+.005+level.x+dot(level.yz,p),coord.y,1.);
  }`,fragmentShader:`
  uniform sampler2D grainMap;
  uniform float tick,power,seaLevel;
  varying vec2 p;
  varying vec4 param;
  void main(){
   if(cameraPosition.y<seaLevel)discard;
   vec2 h=param.xy;
   float u=abs(p.x)/h.x;
   float flank=(1.-pow(min(1.,u),2.53))*.76*h.y;
   float t=tick;
   vec3 a=texture2D(grainMap,(p*vec2(3.,8.)+vec2(t*.37,t*.63))/256.).xyz;
   vec3 f=texture2D(grainMap,(p*vec2(16.,32.)+vec2(-t*.83,t*1.5)+a.xy)/256.).xyz;
   float r=length(vec2(max(0.,abs(p.x)-h.x*.91),max(.0,abs(p.y)-flank)));
   r+=.181*(a.x-.5)+.101*(f.y-.5);
   float touch=exp(-6.25*max(0.,r));
   float wave=.5+.5*cos(18.*r-4.9*t+a.x*3.12+f.g*1.54);
   float agitation=(1.-smoothstep(3.,16.,param.w));
   float rim=exp(-abs(r-.084)*13.);
   float light=pow(wave,5.)*(1.-smoothstep(.13,1.87,r))*(.284+.49*agitation);
   float sparkle=clamp(1.94*(f.b*.54+a.z*.46-.286),.0,1.);
   vec3 c=mix(vec3(.004,.013,.028),vec3(.347,.506,.631),clamp(light+rim*.832,.0,1.)*sparkle);
   c+=power*vec3(.602,.314,.107)*light*pow(f.g,2.);
   float opacity=clamp(.481*touch+.71*rim+.85*light,.0,1.)*param.z;
   gl_FragColor=vec4(c,opacity);
  }`})
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=3;scene.add(mesh)
 return {
   reset(){g.instanceCount=0},
   float(x,z,yaw,[l,w],amount,elapsed,height,pitch,roll){
     let k=g.instanceCount++
     level.setXYZ(k,height*amount,pitch*amount,-roll*amount)
     a.setXYZW(k,x,z,Math.cos(yaw),Math.sin(yaw))
     b.setXYZW(k,l/2,w/2,amount,elapsed)
   },
   done(){mesh.visible=g.instanceCount>0;if(mesh.visible)level.needsUpdate=a.needsUpdate=b.needsUpdate=true}
 }
}
