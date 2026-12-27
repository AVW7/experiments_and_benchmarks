import * as T from 'three'
import {behindShell} from './skin-mask.js'
import {vertexShader,fragmentShader,IRON,GOLD,HULL} from './paint.js'
import {trunk,trunkFinish} from './trunk.js'
import {Kit,uniforms} from './kit.js'
import {X,deckY,sill,clamp,smooth,width} from './plan.js'

// At an oblique angle the edge of the outer shell and the projected
// tank top are several metres apart. Carry the inside of the ship up
// to the same ray. The opaque hull still masks the overlap.
export function innerEdge(x,eye,radius){
 if(x>=129||x<=-126||eye.z<.22||eye.x<=x||radius>=72)return x
 const side=width(x,4.41)+.32
 const reach=side*(eye.x-x)/Math.max(.5,eye.z-side)
 const near=(1-smooth(43,72,radius))*smooth(.22,2.8,eye.z)*(1-smooth(128,129,x))
 return Math.max(-126,x-clamp(reach,0,39)*near)
}

// The added edge is the exposed thickness of the cut, in front of the
// cabins. The web of each bulkhead ends at exactly the sill used by the
// solver. Gutter space outboard of the visible rooms stays clear for water.
import {strips} from './visibility.js'
export function sectionEdge(group){
 const q=new Kit()
 const dark=0x26333d,red=0x802920,steel=0x8a8b7d,gold=0xc68842
 q.reflected=false
 // Carry the near edge of the tank top forward to support the exposed
 // inner plates. The water, knee plates and torn strakes stand on it.
 q.box(3.18,1.548,1.183,251.5,.112,2.168,0x57534e,IRON)
 q.box(3.18,.814,1.187,251.5,1.513,1.973,red,HULL)
 // The port and starboard reciprocating engines stand on a raised
 // foundation. Bring that bed to the face of the section as well.
 const cx=(X[10]+X[11])/2,len=X[10]-X[11]-.162
 q.box(cx,1.779,1.151,len,.388,2.179,0x413831,IRON)
 q.box(cx,1.939,1.144,len,.082,2.222,steel,IRON)
 for(let j=0;j<27;j++){
   const x=cx+len*(j-13)/27
   q.box(x,1.778,2.251,.061,.348,.049,dark,IRON)
 }
 q.box(3.18,1.521,2.164,251.5,.154,.213,steel,IRON)
 q.box(3.18,.17,2.163,251.5,.241,.227,dark,IRON)
 q.box(3.18,.302,2.184,251.5,.038,.214,gold,GOLD)
 for(let j=0;j<238;j++){
   let x=-122.38+j*1.056
   q.box(x,.871,2.231,.052,1.199,.075,dark,IRON)
   if(j%4===0)q.box(x+.533,.883,2.222,.874,.69,.054,0x592621,IRON)
 }
 for(let j=1;j<=15;j++){
  const x=X[j],h=sill(j),floor=1.514
  q.box(x,(floor+4.22)/2,1.104,.166,4.22-floor,2.201,dark,IRON)
  q.box(x,(floor+h)/2,.409,.187,h-floor,.829,dark,IRON)
  q.box(x,(floor+h)/2,.851,.261,h-floor,.077,steel,IRON)
  q.box(x+.004,(floor+h)/2,.896,.124,h-floor,.047,0x5a5042,IRON)
  q.box(x,h-.073,.481,.296,.146,.938,gold,GOLD)
  for(let y=1.76;y<h-.25;y+=.551)q.box(x,y,.925,.059,.059,.032,steel,GOLD)
  for(let s of [-1,1]){
    q.box(x+s*.049,2.842,2.213,.075,2.593,.071,steel,IRON)
   q.box(x+s*.284,1.756,.445,.387,.356,.764,dark,IRON)
    // A coaming opening into the inter-deck passage on each side.
    q.box(x+s*.495,h-.209,.052,.782,.122,.164,dark,IRON)
    q.rod([x+s*.12,h-.9,.38],[x+s*.12,h-.07,.706],.044,steel,IRON,5)
  }
 }
 trunk(q)
 // Frames around the forepeak and the counter.
 for(let [x,d] of [[-122.52,1],[128.81,-1]]){
   const h=deckY(7,x)
   q.box(x,h*.5,.211,.297,h,.27,0x333338,IRON)
   q.box(x+d*.18,h*.5,.272,.073,h,.114,0xbc8248,GOLD)
   for(let i=0;i<5;i++){
     let y=1.65+i*.914
     q.rod([x,y,.31],[x+d*1.372,y-.923,.31],.063,0x5a5348,IRON,5)
   }
 }
 // Wear and the wet sheen on the edges of the riveted tank top.
 const floorShader=fragmentShader.replace('lit=exterior(N,V,kind,base,xy,key,rim,powerOn);',`
  lit=exterior(N,V,kind,base,xy,key,rim,powerOn);
  ${trunkFinish}
  if(abs(p.y-1.604)<.006&&p.z>.08&&viewRadius<67.){
   vec2 st=p.xz;
   vec3 a=grain(st*vec2(1.23,1.05)).rgb;
   vec3 b=grain(st*vec2(24.,20.)+a.zy*1.2).rgb;
   vec3 speck=grain(st*vec2(218.,263.)+b.yz).rgb;
   vec3 rough=grain(st*vec2(76.,81.)+.31*speck.zx).rgb;
   float seamX=abs(mod(p.x+.37,1.37)-.685);
   float seamZ=abs(p.z-1.333);
   float seam=min(seamX,seamZ);
   float line=1.-smoothstep(.003,.009+fwidth(seam),seam);
   float lip=1.-smoothstep(.002,.006+fwidth(seam),abs(seam-.013));
   float bolt=length(vec2(seamX-.046,mod(p.z,.149)-.0745));
   float stud=1.-smoothstep(.011,.021,bolt);
   float sheen=pow(max(.0,.34*a.x+.24*rough.x+.31*b.y+.31*speck.g),3.);
   float band=sin(p.x*2.414+1.177*p.z+.363*a.g+.43*b.g+.29*rough.g);
   float pool=pow(max(.0,band),6.);
   float edge=pow(max(.0,1.-abs(dot(N,V))),3.);
   vec3 hot=vec3(1.,.662,.374)*powerOn;
   vec3 paint=vec3(.128,.107,.097)*(.42+.47*b.g+.54*a.b+.36*speck.g);
   lit=paint+vec3(.147,.186,.217)*(.11+.481*edge)*(.52+.48*rough.x);
   lit+=(.109+.56*edge)*hot*sheen*(.47+2.69*pool);
   lit+=hot*(.21*lip+.16*stud)*(1.+rough.b);
   lit*=1.-line*.71;
  }`)
 const mesh=q.mesh(group,new T.ShaderMaterial({vertexShader,fragmentShader:floorShader,uniforms,side:T.DoubleSide,defines:{SPINE:1}}))
 behindShell(mesh)
 strips(mesh)
 return ()=>{mesh.visible=uniforms.reveal.value<129}
}
