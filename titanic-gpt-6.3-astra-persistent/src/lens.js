import * as T from 'three'
import {uniforms} from './kit.js'
import {waterline} from './interface.js'
import {dive} from './dive.js'
import {WL,smooth} from './plan.js'
import {deckLights} from './decklight.js'
import {cabinLights} from './light.js'
import {ambient,defocus} from './optics.js'

// Mirrored camera and a multi-resolution light scatter pass. All radiance
// values here are in the same display-referred working space as the shaders.
const screen = new T.BufferGeometry()
screen.setAttribute('position', new T.Float32BufferAttribute([-1,-1,0, 3,-1,0,-1,3,0],3))
const vertexShader=`varying vec2 uv0; void main(){ uv0=position.xy*.5+.5;gl_Position=vec4(position,1.); }`
function pass(fragmentShader,uniforms){
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader:'varying vec2 uv0;\n'+fragmentShader,uniforms,depthTest:false,depthWrite:false})
 const mesh=new T.Mesh(screen,mat);mesh.frustumCulled=false;return mesh
}
const down=`
uniform sampler2D source;
uniform vec2 texel;
uniform float knee;
vec3 pick(vec2 s){vec3 rgb=texture2D(source,s).rgb;return max(vec3(0.),rgb-vec3(knee));}
void main(){
 vec2 d=texel*.77;
 vec3 c=pick(uv0)*.2;
 c+=.2*(pick(uv0+d)+pick(uv0-d)+pick(uv0+vec2(-d.x,d.y))+pick(uv0+vec2(d.x,-d.y)));
 gl_FragColor=vec4(c,1.);
}`
const composite=waterline+`
uniform sampler2D source,blur1,blur2,blur3,blur4;
uniform float gain,sectionWet,waveActive;
uniform sampler2D seaSwell;
uniform mat3 rayFrame;
uniform vec2 rayScale,eyeXZ;
${defocus}
${dive}
// A section cuts away the outer water, but objects below the sea
// still need a shared optical reference. Reconstruct each surface in
// the sea frame so a rolling deck cannot tilt the exterior waterline.
vec3 submergedSection(vec3 color,vec2 uv){
 float z=linearDepth(uv);
 if(z>.99*optics.y)return color;
 vec3 ray=rayFrame*vec3((uv-.5)*rayScale,-1.);
 float depth=portRay.w-z*ray.y;
 if(depth< -1.65)return color;
 vec2 world=eyeXZ+z*ray.xz;
 if(waveActive>.5){
   vec2 wave=texture2D(seaSwell,vec2(.5+world.x/362.,(.5+.5*abs(world.y))/39.)).rg;
   depth+=(wave.r*255.-128.+wave.g)/52.;
 }
 float t=waterLens.z;
 float swell=.059*sin(dot(world,vec2(.83,.41))+1.37*t)
             +.022*sin(dot(world,vec2(2.19,-.84))-2.15*t);
 depth+=swell;
 float filterWidth=clamp(.75*z*rayScale.y/pixels.y,.027,.36);
 float wet=smoothstep(-filterWidth,filterWidth,depth);
 float metres=max(0.,depth);
 // Absorb red first. In-scattered light remains blue-green, with a
 // short bright fringe where waves catch the edge of the section.
 vec3 transmittance=vec3(.55,.79,.88)*exp(-metres*vec3(.18,.086,.059));
 vec3 haze=vec3(.012,.094,.146)*(.46+.54*exp(-metres*.064));
 float brightness=dot(color,vec3(.3,.59,.11));
 vec3 filtered=color*transmittance+haze+vec3(.013,.106,.161)*brightness*exp(-metres*.086);
 float rim=1.-smoothstep(.0,.105+1.46*filterWidth,abs(depth));
 float fold=.52+.23*sin(1.73*world.x+.62*world.y+.97*t)+.19*sin(5.17*world.x-1.87*t);
 return mix(color,filtered,sectionWet*wet)+sectionWet*rim*fold*vec3(.06,.202,.238);
}
float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec2 st=uv0;
 float level=meniscus();
 bool atLine=waterLens.w>.5&&abs(level)<.196;
 vec4 wave=vec4(.0);
 if(atLine){
   wave=capillary(st,level);
   // Sample deeper into the same optical medium. Taking a sample
   // across the boundary would draw a second copy of the air-water line.
   float attenuation=exp(-abs(level)*46.);
   float chroma=dot(wave.xyz,vec3(.005,.003,.001));
   vec2 delta=vec2(chroma,sign(level)*(.009+.011*wave.y));
   st=clamp(st+delta*attenuation,.0,1.);
 }
 vec3 src=sampleFilm(st);
 vec3 bloom=.15*texture2D(blur1,st).rgb+.43*texture2D(blur2,st).rgb+.74*texture2D(blur3,st).rgb+.99*texture2D(blur4,st).rgb;
 vec3 col=src+bloom*gain;
 if(waterLens.w>.0){
   float submerged=waterLens.w*(1.-smoothstep(-.025,.036,level));
   vec2 v=uv0*2.-1.;
   float top=smoothstep(-.3,.87,v.y);
   vec3 blue=vec3(.023,.229,.29);
   col=mix(col,col*vec3(.88,.982,.962)+blue*(.091+.253*top*top),submerged);
   if(waterLens.w>.5)col=surfaceFilm(uv0,level,col);
   if(atLine)col=splitView(st,level,col,wave);
 }
 if(sectionWet>.001)col=submergedSection(col,st);
 // A soft shoulder retains variations in the lit panes and brass.
 vec3 hot=max(vec3(0.),col-.70);
 col=min(vec3(.70),col)+.30*(1.-exp((-1./.30)*hot));
 vec2 v=st*2.-1.;
 col*=1.-.15*dot(v,v)*(.95-.52*min(1.,src.r));
 col+=.009*(grain(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(col,1.);
}`
export function lens(renderer){
 const highRange=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')
 const illuminateDeck=deckLights(renderer,uniforms,highRange)
 const updateLighting=highRange?cabinLights(renderer):()=>{
   uniforms.lampDepth??={value:null}
   uniforms.lamps??={value:new T.Vector4()}
   uniforms.shadedCabin??={value:new T.Vector4()}
 }
 const mirror=new T.PerspectiveCamera(),mat=new T.Matrix4(),mPos=new T.Vector3(),mDir=new T.Vector3()
 const make=(depth=false)=>new T.WebGLRenderTarget(1,1,{type:highRange?T.HalfFloatType:T.UnsignedByteType,depthBuffer:depth})
 const reflection=make(true),screenTarget=make(true),levels=[make(),make(),make(),make()]
 reflection.texture.generateMipmaps=true;reflection.texture.minFilter=T.LinearMipMapLinearFilter
 const ao=make()
 ao.texture.magFilter=T.NearestFilter;ao.texture.minFilter=T.NearestFilter
 screenTarget.stencilBuffer=true
 screenTarget.resolveStencilBuffer=false
 const depth=new T.DepthTexture(1,1,T.UnsignedInt248Type)
 depth.format=T.DepthStencilFormat
 screenTarget.depthTexture=depth
 const optics={value:new T.Vector3()},field={value:new T.Vector2()},pixels={value:new T.Vector2()},shadeAmount={value:0}
 const zbuf={value:screenTarget.depthTexture}
 const visibility=pass(ambient,{optics,zbuf,field,pixels})
 uniforms.mirrorMap={value:reflection.texture}
 uniforms.mirrorVP={value:mat}
 uniforms.mirror={value:0}
 const sample=pass(down,{source:{value:null},texel:{value:new T.Vector2()},knee:{value:.48}})
 const film=pass(composite,{sectionWet:{value:0},waveActive:{value:0},seaSwell:{value:null},
  rayFrame:{value:new T.Matrix3()},rayScale:field,eyeXZ:{value:new T.Vector2()},source:{value:screenTarget.texture},...Object.fromEntries(levels.map((t,i)=>['blur'+(i+1),{value:t.texture}])),gain:{value:.64},swash:{value:null},portRay:{value:new T.Vector4()},waterLens:uniforms.waterLens,pixels,zbuf,optics,ao:{value:ao.texture},shadeAmount})
 let quality=1
 function size(w,h,mode=1){
   quality=mode
   screenTarget.samples=mode===0?0:4
   screenTarget.setSize(w,h)
   pixels.value.set(w,h)
   ao.setSize(Math.ceil(w/2),Math.ceil(h/2))
   const factor=mode===2?.67:mode===1?.46:.32
   reflection.setSize(Math.max(96,w*factor|0),Math.max(64,h*factor|0))
   for(let i=0;i<4;i++)levels[i].setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1)))
 }
 let index=0
 function paint(scene,camera,distance,group,state){
   camera.updateMatrixWorld()
   uniforms.eye.value.copy(camera.position)
   // The subject can be a seam anywhere along the ship. Keep the
   // exterior underwater until the local section reaches that seam.
   const aim=camera.getWorldDirection(mDir).multiplyScalar(distance).add(camera.position).applyMatrix4(uniforms.hullInverse.value)
   const cut=uniforms.reveal.value
   const sub=Math.max(smooth(129,138,cut),smooth(-6,2.1,cut-aim.x))
   const M=camera.matrixWorld.elements
   film.material.uniforms.portRay.value.set(M[1]*2/camera.projectionMatrix.elements[0],M[5]*2/camera.projectionMatrix.elements[5],-M[9],WL-camera.position.y)
   const uSea=film.material.uniforms
   uSea.sectionWet.value=state.edit||state.editing?0:(1-sub)*(.38+.62*smooth(.05,90,state.seconds))
   uSea.waveActive.value=uniforms.hasWake.value
   uSea.seaSwell.value=uniforms.swellMap.value
   uSea.rayFrame.value.setFromMatrix4(camera.matrixWorld)
   uSea.eyeXZ.value.set(camera.position.x,camera.position.z)
   uniforms.waterLens.value.set((camera.position.y-WL)*.555,1/pixels.value.y,uniforms.tick.value,sub)
   renderer.info.reset()
   updateLighting(group,camera,distance,quality)
   illuminateDeck(group,quality)
   // Reflections have their own culling mask, excluding the sea and interiors.
   if(camera.position.y>WL&&((quality>0||index%2===0)||uniforms.tick.value===0)){
    mirror.copy(camera);mirror.layers.set(1)
    mPos.copy(camera.position);mPos.y=WL*2-mPos.y
    camera.getWorldDirection(mDir);mDir.y=-mDir.y
    mirror.position.copy(mPos)
    mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);mirror.up.y=-mirror.up.y
    mirror.lookAt(mDir.add(mPos))
    mirror.updateMatrixWorld()
    mat.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    renderer.setRenderTarget(reflection)
    renderer.setClearColor(0x000000,0)
    uniforms.mirror.value=1
    renderer.render(scene,mirror)
    uniforms.mirror.value=0
   }
   index++
   renderer.setRenderTarget(screenTarget)
   renderer.render(scene,camera)
   optics.value.set(camera.near,camera.far,distance)
   field.value.set(2/camera.projectionMatrix.elements[0],2/camera.projectionMatrix.elements[5])
   shadeAmount.value=!highRange||quality===0?0:1-smooth(39,72,distance)
   film.material.uniforms.swash.value=uniforms.grainMap.value
   film.material.uniforms.gain.value=.33+.31*smooth(11,127,distance)
   if(shadeAmount.value>0){
     renderer.setRenderTarget(ao);renderer.render(visibility,camera)
   }
   let src=screenTarget
   const u=sample.material.uniforms
   for(let i=0;i<levels.length;i++){
     u.source.value=src.texture
     u.texel.value.set(1/src.width,1/src.height)
     u.knee.value=i===0?.48:0
     renderer.setRenderTarget(levels[i]);renderer.render(sample,camera)
     src=levels[i]
   }
   renderer.setRenderTarget(null);renderer.render(film,camera)
 }
 renderer.info.autoReset=false
 return {size,paint,highRange,reflection,screenTarget,film}
}
