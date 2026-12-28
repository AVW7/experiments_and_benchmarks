import * as T from 'three'
import {foot,lakeLevel,bearing} from './survey.js'

// Generate two orthographic drawings directly from the geometry. The side
// view shares the plan scale. The section through the nave is enlarged.
function elevation(scene,renderer,w,h,section=false){
 const width=section?185:1520,height=width*h/w
 const cam=new T.OrthographicCamera(-width*.5,width*.5,height*.5,-height*.5,1,4400)
 const focus=section?new T.Vector3(834,66,832):new T.Vector3(748,103,563)
 const a=section?-bearing:.822
 const axis=new T.Vector3(Math.sin(a),0,Math.cos(a))
 cam.position.copy(focus).addScaledVector(axis,2000);cam.lookAt(focus)
 if(section)cam.layers.set(2)
 const hidden=scene.children.filter(o=>o.visible&&(!o.userData.category||o.name==='Highlands'))
 const show=scene.children.filter(o=>section&&o.layers.isEnabled(2)&&!o.visible&&o.userData.category)
 const prevTarget=renderer.getRenderTarget(),prevColor=renderer.getClearColor(new T.Color()),prevAlpha=renderer.getClearAlpha()
 const oldMaterial=scene.overrideMaterial
 const data=new T.WebGLRenderTarget(w,h,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const result=new T.WebGLRenderTarget(w,h,{depthBuffer:false})
 const flat=new T.ShaderMaterial({
  uniforms:{sectionView:{value:section},direction:{value:axis},focus:{value:focus},lake:{value:lakeLevel}},
  side:T.DoubleSide,
  vertexShader:`attribute vec4 surface;
  varying vec3 P,N;
  varying float M;
  void main(){ P=position;N=normal;M=surface.x;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader:`varying vec3 P,N;varying float M;
  uniform bool sectionView;uniform vec3 direction,focus;uniform float lake;
  void main(){
    if(P.y<lake)discard;
    float v=dot(direction,P-focus);
    if(sectionView&&v>.27)discard;
    float slope=dot(N,vec3(.37,.66,.53));
    float depth=clamp(.5+v/(sectionView?67.:1730.),.001,.999);
    float group=(M>11.5&&M<15.9)?.10:(M==9.||M==21.?.95:(M==2.?.40:.69));
    gl_FragColor=vec4(depth,slope*.46+.5,group,1.);
  }`
 })
 const ink=new T.ShaderMaterial({
  uniforms:{sheet:{value:data.texture},pixel:{value:new T.Vector2(1/w,1/h)},isSection:{value:section}},
  vertexShader:`varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   varying vec2 v;
   uniform vec2 pixel;
   uniform sampler2D sheet;
   uniform bool isSection;
   void main(){
    vec4 p=texture2D(sheet,v);
    float line=0.;
    for(int i=0;i<4;i++){
     vec2 t=i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(-1,0):vec2(0,-1);
     vec4 d=abs(p-texture2D(sheet,v+pixel*t));
     line=max(line,clamp(max(d.a,d.r*31.+d.g*1.38+d.b*.58),0.,1.));
    }
    vec3 paper=vec3(.067,.148,.196),warm=vec3(.93,.855,.69);
    float hatch=step(.802,fract((gl_FragCoord.x+gl_FragCoord.y)/8.));
    float shade=p.b<.2?.064+p.g*.096+.088*hatch:((p.b<.54?.116:.18)+.202*p.g);
    if(p.b>.9)shade=.47;
    if(isSection)shade*=.7;
    float value=clamp(shade*p.a+line*((p.b<.2&&p.a>.1)?.19:.61),0.,1.);
    gl_FragColor=vec4(mix(paper,warm,value),1.);
   }
  `
 })
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),ink);quad.layers.enableAll();quad.frustumCulled=false
 const pixels=new Uint8Array(w*h*4)
 try{
  hidden.forEach(o=>o.visible=false);show.forEach(o=>o.visible=true)
  scene.overrideMaterial=flat;renderer.setClearColor(0,0)
  renderer.setRenderTarget(data);renderer.render(scene,cam)
  renderer.setRenderTarget(result);renderer.render(quad,cam)
  renderer.readRenderTargetPixels(result,0,0,w,h,pixels)
 }finally{
  renderer.setRenderTarget(prevTarget);renderer.setClearColor(prevColor,prevAlpha)
  hidden.forEach(o=>o.visible=true);show.forEach(o=>o.visible=false)
  scene.overrideMaterial=oldMaterial
  quad.geometry.dispose();data.dispose();result.dispose();flat.dispose();ink.dispose()
 }
 return new ImageData(new Uint8ClampedArray(pixels.buffer),w,h)
}

const navy='#112632',ink='#f1dfbc',brass='#d2b581',muted='#a9bab7'
export async function drawing(scene,renderer,map,views){
 await document.fonts.ready
 const canvas=document.createElement('canvas')
 canvas.width=3840;canvas.height=3150
 const ctx=canvas.getContext('2d',{alpha:false})
 const text=(s,x,y,size,color=ink,align='left',font='Cinzel',space=0)=>{
  ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='alphabetic'
  ctx.font=size+'px '+font+',Georgia,serif'
  ctx.letterSpacing=space+'px';ctx.fillText(s,x,y)
 }
 const line=(x,y,X,Y,c=brass,t=2)=>{
  ctx.strokeStyle=c;ctx.lineWidth=t;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
 }
 const border=(x,y,w,h,c=brass,t=1.5)=>{ctx.strokeStyle=c;ctx.lineWidth=t;ctx.strokeRect(x,y,w,h)}
 const disc=(x,y,r,c,b)=>{
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()
  if(b){ctx.strokeStyle=b;ctx.lineWidth=2.5;ctx.stroke()}
 }
 const tag=(s,x,y)=>text(s,x,y,29,brass,'left','Cinzel',2.8)
 const num=i=>String(i+1).padStart(2,'0')
 const scaleBar=(x,y,d,dist)=>{
  const unit=d/4
  for(let i=0;i<4;i++){
   if(i%2===0){ctx.fillStyle=brass;ctx.fillRect(x+unit*i,y,unit,12)}
   border(x+unit*i,y,unit,12)
  }
  for(let i=0;i<=4;i+=2){
   text(i*dist/4+(i===4?' m':''),x+unit*i,y-13,24,ink,'center','Georgia')
  }
 }
 ctx.fillStyle=navy;ctx.fillRect(0,0,canvas.width,canvas.height)
 border(38,38,3764,3074,brass,3)
 border(51,51,3738,3048,brass,1)
 for(let x of [51,3789])for(let y of [51,3099])disc(x,y,7,brass)
 text('HOGWARTS CASTLE',103,157,78,ink,'left','Cinzel',9)
 text('Architectural study',3736,117,42,ink,'right','Cinzel',4)
 text('FILM RECONSTRUCTION      /      SHEET   01',3736,165,23,brass,'right','Cinzel',3)
 line(96,204,3744,204);line(96,2008,3744,2008);line(2817,221,2817,3060)
 tag('A    ·    Site plan',101,258)
 const x0=100,y0=291,w=2672,h=Math.round(w*970/1520),px=w/1520
 ctx.drawImage(map,x0,y0,w,h)
 border(x0,y0,w,h,'#a78e65',1.65)
 for(let i=0;i<views.length;i++){
  const [title,,,pos]=views[i];if(!pos)continue
  const x=x0+(pos[0]+35)*px,y=y0+(pos[1]-45)*px
  disc(x,y,29,navy,ink);text(num(i),x,y+9,26,ink,'center','Cinzel',-.25)
 }
 // North is the negative Z direction of the model's survey grid.
 ctx.save();ctx.translate(2608,474)
 text('N',0,-87,30,ink,'center')
 for(let i=0;i<32;i++){
  let a=i*Math.PI/16,s=Math.sin(a),c=Math.cos(a),d=i%8?66:94
  line(s*56,c*56,s*d,c*d,i%8?muted:brass,i%8?1.3:2.1)
 }
 ctx.beginPath();ctx.arc(0,0,58,0,2*Math.PI);ctx.strokeStyle=brass;ctx.stroke()
 ctx.beginPath();ctx.moveTo(0,-76);ctx.lineTo(16,19);ctx.lineTo(0,9);ctx.lineTo(-16,19);ctx.closePath();ctx.fillStyle=ink;ctx.fill()
 ctx.restore()
 scaleBar(160,1933,100*px*foot/.3048,100)
 tag('Key    /    Viewpoints',2877,258)
 for(let i=0;i<views.length;i++){
  if(!views[i][3])continue
  const y=341+i*1476/(views.length-1)
  text(num(i),2883,y,30,brass,'left','Cinzel',.78)
  text(views[i][0],2986,y,39,ink,'left','Georgia')
  if(i!==views.length-1)line(2883,y+23,3737,y+23,'#405556',1.29)
 }
 line(2883,1882,3737,1882)
 text('Plan and elevation share one scale.',2885,1936,30,muted,'left','Georgia')
 text('Dimensions are approximate.',2885,1976,30,muted,'left','Georgia')
 tag('B    ·    Elevation from the Black Lake',101,2065)
 const eh=980,ey=2082
 ctx.putImageData(elevation(scene,renderer,w,eh),100,ey)
 const water=ey+eh/2+(103-lakeLevel)*px,grade=ey+eh/2+103*px
 line(100,water,100+w,water,brass,2)
 ctx.setLineDash([12,8])
 line(100,grade,630,grade,'#9e977e',1.46)
 line(100,water-184.5*foot*px,100+w,grade,'#b7ac8c77',1.2)
 ctx.setLineDash([])
 text('COURT   +56.24 m',105,grade-18,24,ink,'left','Cinzel',1.3)
 text('LAKE   ±0 m',105,water-15,24,ink,'left','Cinzel',1.3)
 tag('C    ·    Great Hall section',2877,2065)
 ctx.putImageData(elevation(scene,renderer,878,791,true),2870,2102)
 const ratio=878/185
 scaleBar(2923,2941,20*ratio*foot/.3048,20)
 line(2879,2986,3738,2986)
 text('Longitudinal section through the nave.',2882,3040,31,muted,'left','Georgia')
 return canvas
}
