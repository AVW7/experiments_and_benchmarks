import * as T from 'three'
import {width,smooth} from './plan.js'
import {wing as prop} from './wing.js'
import {Kit,uniforms,TAU} from './kit.js'
import {GOLD,HULL,IRON,vertexShader,fragmentShader} from './paint.js'
const oxide=0x90362c,keel=0x582620,black=0x141e23,brass=0xe2ac65
const R=Math.PI*.5
const wing=prop.z
function propeller(q,x,y,z,r,hand){
 q.cyl(x,y,z,.196*r,.48*r,brass,GOLD,26,[0,0,-R],1.19)
 // Leave room between the rounded hub and the rudder stock.
 q.ball(x-(z?.696:.51),y,z,z?.87:.539,.196*r,.196*r,brass,GOLD,22)
 for(let j=0;j<3;j++){
  let root=TAU*j/3+(z<0?1.86:z>0?.204:.68)
  // A loft of twisted foil sections. The hydrodynamic pitch decreases
  // outwards, with the outermost sections swept back at the tip.
  function foil(u,v,face){
    let a=.169+.831*u
    let chord=(.227*(1.-u)+.544*Math.pow(Math.max(0,Math.sin(Math.PI*u)),.48))*(v-.41)
    const twist=(.96-.568*u)*hand
    let pos=r*a,arc=root+chord*Math.cos(twist)/a+hand*(u*u*.31-.15*u)
    let sweep=r*chord*Math.sin(twist)+.12*u*u
    let thickness=.129*Math.sin(v*Math.PI)*(.86-.59*u)*face*smooth(1,.93,u)
    return [x+sweep+thickness,y+pos*Math.cos(arc),z+pos*Math.sin(arc)]
  }
  // A continuous normal field over each side of the blade keeps a
  // metallic reflection travelling across the twist as the stern lifts.
  const a=new T.Vector3(),b=new T.Vector3(),e=.0005
  function normal(u,v,s){
   u=Math.min(.999,u)
   a.fromArray(foil(u+e,v,s)).sub(b.fromArray(foil(u-e,v,s)))
   const p=foil(u,v+e,s),h=foil(u,v-e,s)
   return a.cross(b.set(p[0]-h[0],p[1]-h[1],p[2]-h[2])).normalize()
  }
  for(let s of [-1,1]){
    const off=q.buf.length/10,U=21,V=11
    for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){
      const u=i/U,v=j/V
      const n=normal(u,v,s)
      q.buf.push(...foil(u,v,s),n.x,n.y,n.z,.821,.598,.322,GOLD)
      if(i&&j){
       const c=off+i*(V+1)+j,k=c-V-2
       q.ids.push(k,c-1,c,k,c,k+1)
      }
    }
  }
  for(let n=0;n<5;n++){
   let angle=root+.18*n
   q.cyl(x-.24*r,y+.167*r*Math.cos(angle),z+.167*r*Math.sin(angle),.067,.123,keel,IRON,7,[0,0,R])
  }
 }
}
export function stern(group){
 const q=new Kit(),props=new Kit(),plates=new Kit(),liner=new Kit()
 for(let side of [-1,1]){
  let z=wing*side
  const shell=side>0?plates:q
  // Wing shafts and fairings over the after and forward cast arms.
  shell.rod([prop.start,prop.y,z],[prop.end,4.07,side*5.013],.642,oxide,HULL,20,1.32)
  const fin=(a,y,z)=>[a,y,z*side]
  for(let j=0;j<33;j++){
    function section(i,u){
      const t=i/33,x=-116+21.93*t
      const radius=.641+.206*t,body=wing-.938*t
      const top=2.144+4.42*t
      return fin(x,4.36-.29*t+Math.sin(u)*radius+Math.pow(Math.max(0,Math.sin(u)),3.71)*top,
        body+Math.cos(u)*radius-(body-1.72-1.52*t)*Math.pow(Math.max(0,Math.sin(u)),2.53))
    }
    for(let i=0;i<20;i++){
      const a=i*TAU/20,b=(i+1)*TAU/20
      shell.quad(section(j,a),section(j+1,a),section(j+1,b),section(j,b),j%6===0?0x812d28:oxide,HULL)
    }
  }
  for(let i=0;i<6;i++){
    let x=-116+.238*i
    shell.cyl(x,4.36,z,.772,.057,keel,HULL,26,[0,0,R])
  }
  shell.rod([-115.7,4.37,z],[-109.69,7,side*1.69],.372,keel,HULL,9,2.1)
  shell.rod([-115.7,4.37,z],[-109.69,2.89,side*1.73],.292,keel,HULL,9,1.72)
  shell.cyl(-116.27,4.36,z,.746,1.26,oxide,HULL,24,[0,0,R],.91)
  propeller(props,prop.x,prop.y,z,prop.r,side)
 }
 // The inner line of the starboard shaft is visible only when the
 // skin of its bossing has been taken away with the outer hull.
 const rear=[prop.start,prop.y,wing],head=[prop.end,4.07,5.013]
 liner.rod(rear,head,.362,0xbb9465,GOLD,17,.919)
 for(let t of [.037,.299,.624,.958]){
   const x=prop.start+(prop.end-prop.start)*t,y=prop.y-.29*t,z=wing-.931*t
   liner.cyl(x,y,z,t>.94?.769:.625,t>.94?.913:1.067,0x413231,IRON,20,[0,0,R])
   for(let s of [-1,1]){
     liner.cyl(x+s*.517,y,z,.642,.145,0xd89c51,GOLD,19,[0,0,R])
     liner.cyl(x+s*.636,y,z,.498,.113,keel,HULL,19,[0,0,R])
   }
   if(t>.94){
     liner.rod([x,y,z],[x+1.013,y-.12,.023],.575,oxide,HULL,16,1.374)
   }else{
     const xx=x+1.39
     liner.rod([x,y,z],[xx,y+1.931,.019],.223,oxide,HULL,11,1.36)
     liner.rod([x,y,z],[xx,y-1.667,.019],.178,keel,HULL,11,1.42)
     liner.cyl(xx,y+1.931,.046,.408,.154,oxide,HULL,12,[R,0,0])
   }
 }
 q.rod([-124.376,3.42,0],[-123.51,3.42,0],.298,brass,GOLD,22)
 q.rod([-123.822,3.42,0],[-118.1,3.42,0],.563,keel,HULL,24,1.41)
 for(let j=0;j<4;j++)q.cyl(-123.768+.31*j,3.42,0,.615+j*.022,.088,oxide,HULL,24,[0,0,R])
 q.cyl(-123.942,3.42,0,.392,.166,0xb48041,GOLD,24,[0,0,R])
 propeller(props,-124.796,3.42,0,2.5908,1)
 // Rudder, gudgeons, shoe and sternpost.
 q.cyl(-126.41,6.237,0,.366,12.01,oxide,HULL,24)
 q.cyl(-126.41,17.66,0,.299,12.01,keel,HULL,20)
 for(let i=0;i<4;i++){
   let y=2.58+i*1.97
   let w=4.157-i*.072
   q.box(-126.61-w*.5,y,0,w,.125,.607,keel,HULL)
   for(let s of [-1,1])for(let j=0;j<12;j++){
      q.cyl(-126.84-j*w/13,y+.139,s*.291,.064,.038,keel,HULL,6,[R,0,0])
   }
 }
 // Bilge keels 25 inches deep over about 300 feet amidships.
 for(let s of [-1,1]){
    function strip(x,tip){
      const y=1.364,depth=.635*smooth(45.72,42.8,Math.abs(x))
      return [x,y-.49*depth*tip,s*(width(x,y)-.037+.87*depth*tip)]
    }
    for(let i=0;i<60;i++){
      let x=-45.72+i*1.524,a=x+1.524
      q.quad(strip(x,0),strip(x,1),strip(a,1),strip(a,0),oxide,HULL)
      q.rod(strip(x,1),strip(a,1),.069,keel,HULL)
    }
 }
 // The plate keel and a dark seam at each edge.
 q.box(-1.6,.057,0,233.28,.097,1.21,keel,HULL)
 q.cyl(-123.665,.343,0,.314,7.96,oxide,HULL,12,[0,0,R],.821)
 for(let y=1.08;y<11.1;y+=1.618)q.cyl(-126.408,y,0,.616,.461,keel,IRON,11)
 let edge=[[-126.65,.617],[-130.78,.617],[-131.05,3.62],[-130.77,7.62],[-130.61,9.14],[-127.19,10.87],[-126.57,10.72]]
 for(let j=0;j<edge.length;j++){
  let [x,y]=edge[j],[u,v]=edge[(j+1)%edge.length]
  for(let s of [-1,1]){
   q.quad([-127.65,5.93,.312*s],[x,y,.258*s],[u,v,.258*s],[-127.65,5.93,.312*s],oxide,HULL)
  }
  q.quad([x,y,.258],[u,v,.258],[u,v,-.258],[x,y,-.258],keel,HULL)
 }
 q.mesh(group)
 uniforms.starboardTurn={value:0}
 // The section passes through the painted bossing first. Moving in
 // closer cuts through the wing shaft to reveal the central passage.
 const exposed=fragmentShader.replace('float deep=max(',`
   bool sectioning=hullEye.z>0.&&mirror<.5&&p.x>reveal&&p.x<endCut;
   // Open toward the bearings from the centreline. Keep the hub
   // attached to the shaft and show the blade roots before the tips.
   float limit=mix(-.28,6.86,smoothstep(29.,43.,viewRadius));
   #if defined(BOSS)
     if(sectioning)discard;
   #elif defined(LINER)
     if(!sectioning||p.z>limit)discard;
   #else
     if(sectioning&&p.z>1.4){
       float radius=mix(-.104,3.61,smoothstep(42.,51.,viewRadius));
       if(length(p.yz-vec2(4.36,5.9436))>radius)discard;
     }
   #endif
   float deep=max(`)
 plates.mesh(group,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:exposed,defines:{BOSS:1},side:T.DoubleSide}))
 liner.mesh(group,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:exposed,defines:{LINER:1},side:T.DoubleSide}))
 let rotating=vertexShader.replace(' c=tint;',`
   float side=sign(position.z);
   float offset=step(-121.,position.x);
   vec2 axis=vec2(mix(3.42,4.36,offset),side*5.9436*offset);
   float t=(offset>.5&&side>.5?starboardTurn:turn)*(offset>.5?side*7.84:14.97);
   mat2 roll=mat2(cos(t),sin(t),-sin(t),cos(t));
   p.yz=axis+roll*(p.yz-axis);
   n=mat3(modelMatrix)*vec3(normal.x,roll*normal.yz);
   w=(modelMatrix*vec4(p,1.)).xyz;
   c=tint;`)
 props.mesh(group,new T.ShaderMaterial({uniforms,vertexShader:'uniform float turn,starboardTurn;\n'+rotating,fragmentShader:exposed,side:T.DoubleSide}))
}
