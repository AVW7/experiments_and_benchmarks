import * as T from 'three'
import {Kit,uniforms,TAU} from './kit.js'
import {deckY,smooth} from './plan.js'

// Adults in the quiet opening. Poses are in metres with the feet at zero.
const ink=0x171c24,coal=0x28232a,navy=0x233247,brass=0xd8a558,cream=0xf1e2c0,
 chestnut=0x563324,smoke=0x616670,jet=0x211e1c
const side=[-1,1]
const styles=[
 [navy,ink,0xcb906d,jet,0xb53d36],
 [0x503c38,0x362b29,0xdeac87,chestnut,0x334751],
 [0xe0d3b1,0x433145,0xd99a76,chestnut,0x7c4059],
 [0x743647,0x5a2739,0xc28b68,0x39231a,0xdec685],
 [navy,navy,0xda9d70,chestnut,cream],
 [cream,ink,0x9c6243,jet,0x393737]
]
function face(q,hair,skin,coat,style){
 const lady=style===2||style===3,officer=style===4
 const lips=0x854336
 q.cyl(0,1.515,-.014,.064,.161,skin,1,10)
 q.local(0,1.642,-.006,[.053,lady?-.217:.126,0],()=>{
  q.ball(0,0,0,.092,.124,.099,skin,1,14)
  q.ball(0,-.046,.021,.075,.078,.077,skin,1,12)
  q.ball(0,-.103,.052,.042,.021,.032,skin,1,9)
  for(let s of side){
   q.ball(.088*s,-.018,.001,.012,.031,.02,skin,1,8)
   q.ball(.047*s,-.034,.068,.031,.031,.019,skin,1,9)
   q.ball(.033*s,.005,.09,.018,.005,.005,0x5d382e,1,7,[0,0,.08*s])
   q.rod([s*.019,.019,.095],[s*.055,.023,.079],.004,hair,1,5,.74)
   q.ball(s*.034,.0039,.094,.004,.004,.003,hair,1,6)
   if(lady)q.ball(s*.092,-.05,.002,.007,.008,.007,cream,2,7)
  }
  q.ball(0,-.021,.093,.014,.026,.018,skin,1,8,[.18,0,0])
  q.ball(0,-.04,.104,.014,.011,.012,skin,1,9)
  q.ball(0,-.073,.094,.023,.005,.005,lips,1,8)
  q.ball(0,.051,-.021,.101,.094,.099,hair,1,11)
  q.ball(0,.003,-.071,.092,.092,.054,hair,1,11)
  if(lady){
   q.ball(0,.041,-.121,.089,.08,.077,hair,1,12)
   for(let j of side){
    q.ball(j*.073,.054,.024,.04,.057,.071,hair,1,9,[.11,.08,j*.438])
    q.ball(j*.045,.077,.056,.059,.037,.039,hair,1,9,[.183,0,-j*.39])
   }
   if(style===3){
    q.local(0,.114,0,[0,0,-.097],()=>{
      q.cyl(0,0,0,.205,.019,coat,0,18,null,1,1.09)
      q.cyl(0,.051,0,.131,.091,coat,0,16,null,.896)
      q.cyl(0,.039,0,.135,.032,cream,0,14)
      for(let j=0;j<5;j++)q.ball(-.12,.076+.01*j,.07-.023*j,.033,.024,.027,cream,0,8)
    })
   }
  }else if(officer){
    q.cyl(0,.081,.04,.109,.014,ink,0,13,null,1,1.135)
    q.cyl(0,.108,0,.114,.071,navy,0,14,null,1.19)
    q.cyl(0,.093,0,.115,.012,brass,2,13)
    q.ball(0,.124,.132,.017,.019,.008,brass,2,7)
  }else if(style!==5){
   q.cyl(0,.079,0,.15,.012,coal,0,16,null,1,1.094)
   q.cyl(0,.118,0,.107,.074,coal,0,14,null,.986)
   q.ball(0,.154,0,.106,.048,.1,coal,0,14)
   q.cyl(0,.098,0,.108,.026,ink,0,14)
   if(style===1)for(let j of side)q.ball(j*.023,-.061,.096,.031,.009,.011,hair,0,8,[0,0,-.171*j])
  }
 })
}
function figure(q,style){
 const [coat,base,skin,hair,sash]=styles[style]
 const lady=style===2||style===3,officer=style===4
 for(let d of side){
   const heel=[d*.114,.102,-.041*d],knee=[d*.103,.534,.027-.026*d],hip=[d*.087,.958,0]
   if(!lady){
    q.rod(heel,knee,.073,base,0,9,1.147)
    q.rod(knee,hip,.086,base,0,10,1.278)
    q.ball(...knee,.087,.103,.084,base,0,9)
    q.cyl(heel[0],.132,heel[2],.074,.044,base,0,9)
   }
   q.local(heel[0],0,heel[2],[0,d*.17,0],()=>{
     q.ball(0,.064,.031,.068,.064,.133,jet,0,10)
     q.cyl(0,.047,-.038,.061,.091,ink,0,8)
   })
 }
 if(lady){
   for(let j=0;j<32;j++){
    const point=(k,t)=>{
     let a=k*TAU/32
     let u=.148+.146*(1.-t)**1.64+.013*(1.-t)*Math.sin(11*a+.25)
     return [Math.cos(a)*u,.083+1.018*t+.012*(1.-t)*Math.sin(7*a),Math.sin(a)*u*.839-.048*(1.-t)]
    }
    for(let t=0;t<4;t++){
      let lo=t*.25,hi=lo+.25
      q.quad(point(j,lo),point(j+1,lo),point(j+1,hi),point(j,hi),base,0)
    }
    q.quad(point(j,.064),point(j+1,.064),point(j+1,.079),point(j,.079),sash,0)
   }
   q.cyl(0,1.116,0,.159,.095,sash,0,14,null,.87,.744)
   q.ball(0,1.309,.007,.172,.224,.139,coat,0,14)
   q.cyl(0,1.21,.004,.138,.149,coat,0,12,null,1.14,.73)
   q.cyl(0,1.48,0,.097,.118,cream,0,11,null,.743)
   for(let j=0;j<4;j++)q.ball(0,1.287+j*.048,.145-j*.008,.011,.011,.012,sash,0,6)
   q.ball(.019,1.457,.104,.024,.039,.017,sash,0,9)
 }else{
   q.cyl(0,1.007,-.015,.218,.331,coat,0,12,null,.862,.748)
   q.cyl(0,1.292,-.011,.186,.319,coat,0,14,null,1.199,.746)
   q.ball(0,1.425,-.014,.231,.1,.153,coat,0,14)
   q.cyl(0,1.474,.002,.113,.077,cream,0,11,null,.804,.91)
   q.quad([-.096,1.463,.122],[.096,1.463,.122],[.008,1.219,.146],[-.008,1.219,.146],cream,0)
   for(let d of side){
    q.quad([d*.171,1.473,.067],[d*.074,1.497,.108],[d*.006,1.216,.148],[d*.111,1.344,.151],style===5?cream:base,0)
    q.ball(d*.031,1.459,.143,.039,.022,.013,sash,0,8)
    if(officer)q.box(d*.185,1.488,-.001,.135,.019,.099,brass,2)
   }
   for(let j=0;j<4;j++){
    for(let x of officer?[-.069,.069]:[.007])q.ball(x,1.181-j*.083,.142,.011,.011,.011,officer?brass:0x867561,2,6)
   }
 }
 for(let d of side){
   let raised=d===1&&style%2===0
   const shoulder=[d*(lady?.167:.203),1.409,-.009]
   const elbow=[d*.241,1.141,.035]
   const wrist=raised||lady?[d*.139,1.084,.242]:[d*.267,.888,.111]
   const palm=raised||lady?[d*.081,1.084,.268]:[d*.247,.818,.124]
   q.ball(...shoulder,.078,.086,.087,coat,0,10)
   q.rod(shoulder,elbow,.082,coat,0,10,.806)
   q.ball(...elbow,.065,.073,.065,coat,0,8)
   q.rod(elbow,wrist,.068,coat,0,9,.613)
   q.rod(wrist,palm,.041,lady?cream:skin,1,8,.82)
   q.ball(...palm,.043,.05,.035,lady?cream:skin,1,9)
   q.rod(wrist,wrist.map((v,j)=>v+(elbow[j]-v)*.151),.049,officer?brass:cream,officer?2:0,9)
   if(lady)q.ball(...shoulder,.091,.092,.104,coat,0,9)
 }
 face(q,hair,skin,coat,style)
}
const vertexShader=`
attribute vec4 tint;
varying vec3 p,n,base;
varying float kind;
uniform float tick;
void main(){
  vec3 pos=position;
  float life=tick*.823+instanceMatrix[3].x;
  float move=smoothstep(.859,1.57,pos.y);
  float nod=sin(life*.651)*.149*smoothstep(1.53,1.60,pos.y);
  mat2 turn=mat2(cos(nod),-sin(nod),sin(nod),cos(nod));
  pos.xz=turn*pos.xz;
  pos.z+=move*.012*sin(life);
  pos.y+=move*.0047*sin(life*1.891);
  p=(instanceMatrix*vec4(pos,1.)).xyz;
  vec3 normalNow=normal;normalNow.xz=turn*normal.xz;
  n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normalNow);
  base=tint.rgb;kind=tint.w;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const fragmentShader=`
varying vec3 p,n,base;
varying float kind;
uniform sampler2D grainMap;
uniform float reveal,tick,mirror;
void main(){
  if(mirror>.5&&p.z<0.&&p.y<28.)discard;
  if((p.y<28.||p.x>71.)&&p.z>5.&&p.x>reveal&&mirror<.5)discard;
  if(p.z<0.&&p.z>-7.&&p.x<reveal)discard;
  float cover=1.-smoothstep(17.25,19.52,tick);
  if(cover<.999&&cover<=texture2D(grainMap,gl_FragCoord.xy/256.).r)discard;
  vec3 N=normalize(n);
  float key=max(.0,dot(N,normalize(vec3(-.46,.796,.37))));
  float rim=pow(max(0.,dot(N,normalize(vec3(.62,.43,-.53)))),2.);
  float fabric=texture2D(grainMap,(p.xy+p.z*.675)*.82).x;
  vec3 amb=vec3(.293,.307,.354);
  if(p.y<28.&&p.z<0.)amb=vec3(.447,.324,.258);
  vec3 warm=vec3(.969,.722,.454);
  vec3 lit=base*(amb+.848*key*warm+vec3(.279,.358,.521)*rim);
  if(kind<.5)lit*=.887+.19*fabric;
  if(kind>1.5)lit+=warm*key*.34;
  if(kind>.5&&kind<1.5)lit+=base*vec3(.122,.055,.027);
  gl_FragColor=vec4(lit,1.);
}`
export function visitors(group){
 let places=[]
 const add=(style,x,d,z,face,size,extra=0)=>places.push({style,x,y:deckY(d,x)+extra,z,face,size})
 for(let side of [-1,1]){
   let z=side*12.41,phi=side>0?0:Math.PI
   for(const [x,a,t] of [[-22.1,0,3],[-7.21,1,2],[9.45,3,1],[22.71,0,1]]){
    const k=side>0?x:x+2.51
    add(a,k,9,z,phi+side*1.12,1.)
    add(t,k+.978,9,z+.134*side,phi-side*1.19,t===1?1.044:.954)
   }
   add(4,73.58,9,side*10.71,1.53,1.037,.266)
   for(let x of [-56,-42,-20,-4]){
    add(0,x,8,side*12.39,phi+side*.385,1.025)
    add(2,x+.77,8,side*12.46,phi-side*.32,.968)
   }
 }
 add(4,73.966,9,-1.573,3.553,1.017)
 add(3,41.501,7,-3.475,-1.017,.975,1.405)
 add(0,40.582,7,-3.808,1.21,1.022,1.405)
 add(5,16.578,5,-4.94,1.12,1.029)
 add(5,13.216,5,-1.79,-1.19,.982)
 add(1,-55.84,8,-3.527,.213,1.018)
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide})
 const bodies=[]
 const dummy=new T.Object3D()
 for(let i=0;i<styles.length;i++){
   const q=new Kit();figure(q,i)
   const geom=q.mesh(new T.Group(),mat).geometry
   const row=places.filter(p=>p.style===i)
   const instances=new T.InstancedMesh(geom,mat,row.length)
   for(let [index,p] of row.entries()){
    dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(0,p.face,0);dummy.scale.setScalar(p.size)
    dummy.updateMatrix();instances.setMatrixAt(index,dummy.matrix)
   }
   group.add(instances);bodies.push(instances)
 }
 return s=>{for(let mesh of bodies)mesh.visible=!s.editing&&s.t<19.52}
}
