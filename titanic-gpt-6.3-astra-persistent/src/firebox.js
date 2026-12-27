import {R,sides,bronze,iron,steel,silver,ebony,ivory} from './carpentry.js'
import {STEEL,CAST,BRASS,FIRE,ENAMEL,GLASS,CHINA} from './paint.js'
import {TAU} from './kit.js'
import {GAUGE,decal} from './engraving.js'

const ash=0x282828,rust=0x78503b,copper=0xb76939,gunmetal=0x4c4540
const front=[R,0,0]
export function dial(q,x,y,z,r=.18,angle=.618){
 if(q.detail!==1)return
 q.cyl(x,y,z,r,.114,bronze,BRASS,18,front)
 q.cyl(x,y,z+.064,r*.90,.036,ebony,STEEL,20,front)
 q.cyl(x,y,z+.079,r*.841,.021,ivory,CHINA,20,front)
 q.torus(x,y,z+.084,r*.85,.011,copper,BRASS,null,22,4)
 decal(q,GAUGE,x,y,z+.094,r*1.668,r*1.668)
 q.rod([x-r*.17*Math.cos(angle),y-r*.17*Math.sin(angle),z+.103],[x+r*.71*Math.cos(angle),y+r*.71*Math.sin(angle),z+.103],r*.046,ebony,ENAMEL,4,.54)
 q.cyl(x,y,z+.107,r*.108,.023,iron,STEEL,8,front)
 q.cyl(x,y,z+.122,r*.052,.012,copper,BRASS,6,front)
}
export function valve(q,x,y,z,r=.206,rot=0,colour=0x822d20){
 if(q.detail!==1)return
 const k=colour===bronze?BRASS:ENAMEL
 q.torus(x,y,z,r,.022,colour,k,null,17,6)
 q.rod([x,y,z-.285],[x,y,z],.03,bronze,BRASS,7)
 for(let j=0;j<5;j++){
   let a=TAU*j/5+rot
   q.rod([x,y,z-.023],[x+r*Math.cos(a),y+r*Math.sin(a),z],.017,colour,k,5,.713)
 }
 q.cyl(x,y,z,.054,.105,bronze,BRASS,10,front)
 q.cyl(x,y,z+.057,.033,.04,iron,STEEL,6,front)
}
function grate(q,x,y,z,fire){
 // Smokebox front, hearth, ash pan, and a cast door with a raised crown.
 // A few of the doors are part open. The remaining ones show the fire
 // through the sliding lower register.
 const heat=fire?0xff6816:0xe13e08
 if(q.coarse){
   q.cyl(x,y,z-.104,.532,.334,0x352f2c,CAST,14,front)
   q.box(x,y-.576,z-.019,.957,.258,.302,ash,CAST)
   q.box(x,y,z+.052,.835,.854,.111,0x322d2a,CAST)
   q.box(x,y+.415,z+.053,.786,.116,.091,0x332e2b,STEEL)
   q.box(x,y-.201,z+.108,.512,.173,.011,heat,FIRE)
   if(fire)q.box(x+.006,y+.064,z+.109,.605,.318,.016,0xff690e,FIRE+.21)
 }
 if(q.detail!==1)return
 // Bevel strips describe the crown without needing a cut texture.
 for(let s of sides){
  q.box(x+.375*s,y-.01,z+.128,.059,.734,.052,rust,CAST)
  q.box(x+.163*s,y+.393,z+.117,.35,.07,.049,rust,CAST,[0,0,-s*.177])
  q.box(x+.344*s,y+.316,z+.116,.125,.067,.052,rust,CAST,[0,0,-s*.80])
  q.box(x+.306*s,y-.326,z+.119,.118,.091,.045,gunmetal,CAST)
  q.cyl(x+.296*s,y-.328,z+.157,.024,.047,steel,STEEL,6,front)
  q.box(x-.391,y+s*.204,z+.152,.151,.07,.054,gunmetal,CAST)
  q.cyl(x-.435,y+s*.204,z+.168,.044,.142,iron,STEEL,7)
  q.cyl(x-.435,y+.067+s*.204,z+.168,.041,.031,bronze,BRASS,6)
 }
 q.box(x,y-.388,z+.129,.733,.065,.047,rust,CAST)
 q.box(x,y-.571,z+.153,.786,.079,.043,ebony,CAST)
 q.box(x,y-.539,z+.181,.748,.031,.048,rust,CAST)
 q.box(x,y-.069,z+.141,.543,.039,.05,ash,CAST)
 for(let k=-3;k<=3;k++){
   q.box(x+k*.083,y-.201,z+.125,.041,.197,.034,gunmetal,CAST)
   if(fire&&k%2===0)q.box(x+k*.139,y+.065,z+.148,.034,.363,.048,iron,CAST)
 }
 if(fire){
  q.box(x,y+.286,z+.128,.647,.077,.047,iron,STEEL)
 }else{
  q.box(x,y+.105,z+.105,.65,.289,.048,0x5b4b40,CAST)
  q.cyl(x,y+.103,z+.143,.091,.044,gunmetal,CAST,12,front)
  q.box(x,y+.111,z+.169,.244,.039,.047,bronze,BRASS,[0,0,.16])
 }
 q.box(x+.407,y+.023,z+.154,.183,.09,.068,gunmetal,CAST)
 q.cyl(x+.352,y+.022,z+.197,.039,.049,bronze,BRASS,6,front)
 q.rod([x+.465,y+.03,z+.187],[x+.49,y-.138,z+.22],.022,iron,STEEL,7)
 q.cyl(x+.49,y-.179,z+.215,.031,.152,copper,BRASS,7)
}
function inlet(q,x,y,z){
 const points=[[x,y,z],[x,y,z+.162],[x,y+.027,z+.262],[x,y+.104,z+.347],[x,y+.21,z+.38],[x,y+.921,z+.38],[x,y+1.072,z+.341],[x,y+1.154,z+.235],[x,y+1.194,z+.105],[x,y+1.194,-2.861]]
 q.chain(points,.148,0x48403a,CAST,12)
 q.box(x,y,z+.045,.534,.573,.118,0x393737,CAST)
 q.cyl(x,y,z+.121,.232,.096,iron,CAST,14,front)
 for(let s of sides)for(let t of sides)q.cyl(x+s*.211,y+t*.218,z+.127,.041,.069,steel,STEEL,6,front)
 for(let j=0;j<2;j++)q.cyl(x,y+.627+.058*j,z+.38,.201,.052,j?gunmetal:copper,j?CAST:BRASS,14)
 for(let j=0;j<6;j++){
   const a=j*TAU/6
   q.cyl(x+Math.cos(a)*.169,y+.666,z+.38+Math.sin(a)*.169,.021,.168,steel,STEEL,5)
 }
}
export function stokehold(q,x,y,z,r,j){
 const aperture=(j+1)%3-1
 for(let k=-1;k<=1;k++)grate(q,x+k*r*.497,y-.638,z+.412,j%3!==1&&aperture===k)
 if(q.detail!==1)return
 q.torus(x,y,z+.14,r*.951,.057,0x7e5a43,CAST,null,35)
 q.torus(x,y,z+.162,r*.901,.04,iron,STEEL,null,33)
 for(let a=0;a<48;a++){
  const angle=TAU*a/48
  q.cyl(x+Math.cos(angle)*r*.854,y+Math.sin(angle)*r*.854,z+.186,.047,.067,steel,STEEL,6,front)
 }
 for(let k of [-1.435,.062,1.393]){
   const b=Math.sqrt((r*.865)**2-k*k)
   q.box(x,y+k,z+.173,b*2,.123,.037,0x635447,CAST)
   const n=Math.floor(b/.186)
   for(let i=-n;i<=n;i++)q.cyl(x+i*.186,y+k,z+.213,.031,.049,0x968372,STEEL,6,front)
 }
 q.box(x+.372,y+.711,z+.187,.109,1.32,.041,0x635447,CAST)
 for(let i=0;i<6;i++)q.cyl(x+.372,y+.223+i*.21,z+.226,.032,.047,steel,STEEL,6,front)
 inlet(q,x+.274,y+1.735,z+.17)
 // Glass water level and the copper return pipe below the gauge.
 const a=x+.796,b=y+.844
 q.cyl(a,b,z+.289,.094,.582,0xe5c58e,GLASS,12)
 q.cyl(a,b-.137,z+.292,.099,.309,0x856740,BRASS,12)
 for(let s of sides){
   q.cyl(a+s*.106,b,z+.339,.014,.629,copper,BRASS,6)
   q.cyl(a,b+s*.332,z+.295,.139,.088,bronze,BRASS,12)
   q.cyl(a,b+s*.398,z+.295,.059,.066,steel,STEEL,7)
 }
 q.cyl(a-.032,b,z+.386,.012,.57,ivory,CHINA,6)
 q.chain([[a,b-.36,z+.302],[a,b-.49,z+.302],[a+.064,b-.553,z+.302],[x+1.53,b-.553,z+.302],[x+1.61,b-.481,z+.302],[x+1.61,b-.373,z+.302],[x+1.61,b-.373,z+.127]],.032,copper,BRASS,7)
 q.cyl(x+1.339,y+.288,z+.302,.064,.053,bronze,BRASS,7,[0,0,R])
 const c=x-.632,d=y+.992
 dial(q,c,d,z+.269,.237,.338+Math.sin(j*1.234)*.086)
 q.chain([[c,d-.218,z+.27],[c,y+.359,z+.27],[c-.082,y+.29,z+.27],[x-1.54,y+.29,z+.27],[x-1.603,y+.387,z+.27],[x-1.603,y+.486,z+.27],[x-1.603,y+.486,z+.137]],.034,copper,BRASS,8)
 for(let dy of [.42,.707])q.cyl(c,y+dy,z+.27,.057,.071,bronze,BRASS,6)
 for(let s of sides)q.cyl(x+s*1.60,y+.475,z+.199,.104,.065,copper,BRASS,9,front)
 const d1=x-1.265
 q.chain([[d1,y+.768,z+.122],[d1,y+.768,z+.296],[d1,y+.84,z+.351],[d1,y+2.45,z+.351],[d1,y+2.536,z+.279],[d1,y+2.536,-2.666]],.062,bronze,BRASS,9)
 for(let k of [.956,1.619,1.83,2.276])q.cyl(d1,y+k,z+.351,.109,.083,bronze,BRASS,10)
 valve(q,d1,y+1.17,z+.549,.215,j,bronze)
 q.box(x,y-1.841,z+.154,2.678,.112,.177,0x614a39,CAST)
 for(let s of sides){
   q.box(x+s*1.14,y-2.309,z+.154,.109,.839,.177,0x61554d,CAST)
   q.box(x+s*1.14,y-2.633,z+.226,.318,.17,.116,0x524538,CAST)
 }
}
