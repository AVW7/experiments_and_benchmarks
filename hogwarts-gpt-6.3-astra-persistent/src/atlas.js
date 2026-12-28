import * as T from 'three'
import {lakeLevel} from './survey.js'

// Orthographic plan from the same meshes as the perspective viewer. Extract roof
// folds and wall outlines from changes in slope and height at the output resolution.
export function survey(scene,renderer,canvas){
 const w=canvas.width,h=canvas.height
 const cam=new T.OrthographicCamera(-760,760,485,-485,10,2000)
 cam.position.set(725,1200,530);cam.up.set(0,0,-1);cam.lookAt(725,0,530)
 const off=scene.children.filter(o=>o.visible&&(!o.userData.category||o.name==='Highlands'))
 off.forEach(o=>o.visible=false)
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{lake:{value:lakeLevel}},
  vertexShader:`
   attribute vec4 surface;
   varying vec4 data;
   void main(){
    data=vec4(position.y,normal.x*.65+normal.z*.35,surface.x,normal.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform float lake;
   varying vec4 data;
   void main(){
    if(data.x<lake)discard;
    float land=step(11.5,data.z)*step(data.z,15.5);
    float height=clamp((data.x+190.)/560.,0.,1.);
    gl_FragColor=vec4(height,.5+data.y*.5,land,1.);
   }`})
 const rt=new T.WebGLRenderTarget(w,h,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const picture=new T.WebGLRenderTarget(w,h,{depthBuffer:false})
 const save=renderer.getClearColor(new T.Color())
 renderer.setClearColor(0x0080ff);renderer.setRenderTarget(rt);scene.overrideMaterial=m;renderer.render(scene,cam)
 scene.overrideMaterial=null;off.forEach(o=>o.visible=true);renderer.setClearColor(save)
 const inks=new T.ShaderMaterial({uniforms:{sheet:{value:rt.texture},pixel:{value:new T.Vector2(1/w,1/h)}},vertexShader:`
   varying vec2 v;
   void main(){v=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`
    varying vec2 v;
    uniform sampler2D sheet;
    uniform vec2 pixel;
    float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    void main(){
     vec3 p=texture2D(sheet,v).rgb;
     float line=0.;
     for(int i=0;i<4;i++){
      vec2 u=i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(-1,0):vec2(0,-1);
      vec3 diff=abs(texture2D(sheet,v+pixel*u).rgb-p);
      line=max(line,clamp(diff.r*53.+diff.g*1.15+diff.b,0.,1.));
     }
     float grid=step(.984,max(fract(v.x*30.4),fract(v.y*19.4)));
     float contour=step(.822,fract(p.r*21.12));
     float wave=step(.925,fract(v.y*155.+.22*sin(v.x*147.)));
     vec3 ink=vec3(.91,.826,.628);
     vec3 bg=vec3(.067,.148,.196);
     float paper=hash(gl_FragCoord.xy)*.022;
     float fill=.08+p.r*.35+p.g*.16;
     if(p.b>.5){fill=.037+p.r*.11+contour*.069+line*.1;if(p.r<.024)fill=wave*.054;}
     else fill+=line*.54;
     gl_FragColor=vec4(mix(bg,ink,fill+grid*.055)+paper,1.);
    }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),inks);quad.frustumCulled=false
 renderer.setRenderTarget(picture);renderer.render(quad,cam);renderer.setRenderTarget(null)
 const bytes=new Uint8Array(w*h*4)
 renderer.readRenderTargetPixels(picture,0,0,w,h,bytes)
 const ctx=canvas.getContext('2d')
 ctx.putImageData(new ImageData(new Uint8ClampedArray(bytes.buffer),w,h),0,0)
 // Offset three labels to avoid stacking the interior and exterior pins
 // on the same tower. Connect the offsets to their actual plan locations.
 ctx.save();ctx.scale(w/1520,h/970);ctx.translate(35,-45)
 for(const [u,v,x,y] of [[817,345,833,434],[747,688,806,722],[916,670,849,718]]){
  ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(x,y)
  ctx.lineWidth=4;ctx.strokeStyle='#132733';ctx.stroke()
  ctx.lineWidth=1.5;ctx.strokeStyle='#f7e5bc';ctx.stroke()
  ctx.beginPath();ctx.arc(x,y,3.7,0,Math.PI*2);ctx.fillStyle='#f7e5bc';ctx.fill()
 }
 ctx.restore()
 quad.geometry.dispose();rt.dispose();picture.dispose();m.dispose();inks.dispose()
}
