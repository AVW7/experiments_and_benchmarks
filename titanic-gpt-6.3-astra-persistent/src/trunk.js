import {X,sill} from './plan.js'
import {IRON,GOLD,LAMP} from './paint.js'
import {TAU} from './kit.js'

// The E deck spill and the swimming bath occupy different transverse
// positions. Show an open trunk outboard of the tiled bath. Nothing
// in the trunk closes off the vertical path to the stokehold.
export function trunk(q){
 const x=X[5],h=sill(5),span=3.66
 const dark=0x282723,iron=0x58575a,paint=0xa39986,brass=0x95663e,edge=0xd9d1af
 function lamp(x,y,z){
   q.cyl(x,y+.321,z,.039,.433,dark,IRON,8)
   q.cyl(x,y+.161,z,.175,.147,brass,GOLD,14,null,.445)
   q.ball(x,y-.016,z,.104,.173,.104,0xffbd6a,LAMP,12)
   for(let i=0;i<8;i++){
     const a=TAU*i/8,u=Math.cos(a),v=Math.sin(a)
     q.chain([[x+.077*u,y-.17,z+.077*v],[x+.145*u,y-.099,z+.145*v],[x+.145*u,y+.116,z+.145*v]],.011,iron,IRON)
   }
   for(let k of [-.137,-.044,.117])q.torus(x,y+k,z,k<-.1?.121:.145,.012,brass,GOLD,[Math.PI/2,0,0])
 }
 // The backing plate sits in front of the bath, behind the
 // falling sheet. Flange and angle irons end flush with the top of E.
 q.box(x-span/2,h-1.115,.122,span,3.757,.146,iron,IRON)
 for(let j=0;j<4;j++){
   q.box(x-span/2,h+.267-j*.919,.207,span,.893,.055,j%2===0?0x625e52:0x555555,IRON)
   q.box(x-span/2,h-.18-j*.919,.24,span,.074,.025,dark,IRON)
   q.box(x-span/2,h-.194-j*.919,.256,span,.014,.025,paint,IRON)
 }
 q.box(x-span/2,h-2.919,.302,span+.197,.153,.324,dark,IRON)
 for(let s of [0,-1]){
   const a=x+s*span
   q.box(a,h-1.22,.28,.146,3.582,.42,dark,IRON)
   q.box(a,h-1.22,.493,.23,3.582,.052,iron,IRON)
   q.box(a+.067,h-1.22,.524,.026,3.582,.011,paint,IRON)
   for(let j=0;j<17;j++)q.ball(a-.047,h-2.882+j*.203,.519,.029,.029,.019,iron,IRON,6)
 }
 for(let j=0;j<3;j++)q.box(x-1.084-j*.77,h-1.073,.248,.053,3.47,.057,0x3b3936,IRON)
 q.box(x-.5*span,h+.754,.214,span,.12,.371,iron,IRON)
 q.box(x-.5*span,h+.664,.403,span,.064,.044,brass,GOLD)
 q.box(x-.5*span,h+2.544,.514,span,.115,1.002,dark,IRON)
 q.box(x-.5*span,h+2.513,1.015,span,.159,.108,iron,IRON)
 // Side ladder, with a landing and braces at its foot.
 const left=x-span
 const top=h+.806,foot=h-4.017
 q.box(left+.431,foot,.226,1.044,.129,1.583,dark,IRON)
 for(let a of [left+.114,left+.711]){
   q.rod([a,foot,.792],[a,h-2.895,.162],.047,iron,IRON)
   q.rod([a,foot,-.64],[a,h-2.89,.063],.058,iron,IRON)
 }
 for(let i=0;i<2;i++){
   const x0=left+.196+i*.444
   q.cyl(x0,(foot+top)/2,.525,.035,top-foot,iron,IRON,8)
   for(let k=0;k<5;k++)q.rod([x0,h-2.83+k*.87,.528],[x0,h-2.83+k*.87,.075],.028,dark,IRON)
 }
 for(let i=0;i<17;i++){
   const y=foot+.21+.274*i
   q.rod([left+.196,y,.529],[left+.64,y,.529],.021,paint,IRON,8)
 }
 // Enclosed companionway, with its stringer bearing on the landing.
 q.box(x-span*.5,h+1.624,.063,span,1.773,.052,0x756d62,IRON)
 for(let j=0;j<5;j++)q.box(x-.127-.754*j,h+1.63,.116,.059,1.78,.061,0x5c5151,IRON)
 q.box(x-span+.391,top,.644,.767,.079,.656,iron,IRON)
 for(let j=0;j<9;j++){
   const a=left+.773+j*.258,y=top+.036+j*.199
   q.box(a,y,.461,.287,.069,.722,iron,IRON)
   q.box(a-.125,y+.03,.48,.048,.022,.728,edge,IRON)
   q.box(a+.123,y+.119,.461,.039,.189,.727,dark,IRON)
   if(j<5&&j%2===0)q.cyl(a,y+.357,.802,.02,.751,iron,IRON,6)
 }
 q.rod([left+.626,top-.051,.766],[left+2.91,h+2.493,.766],.055,iron,IRON,7)
 q.rod([left+.627,top+.635,.796],[left+1.957,h+2.464,.796],.041,0x966d48,GOLD,8)
 q.box(x-.102,h+1.609,.452,.156,1.83,.793,dark,IRON)
 const wall=(xx,hh,height)=>{
   q.box(xx,hh,1.531,.153,height,1.289,iron,IRON)
   q.box(xx,hh,2.162,.267,height,.062,dark,IRON)
   q.box(xx,hh,2.201,.221,height,.033,iron,IRON)
   q.box(xx-.128,hh,2.191,.018,height,.039,paint,IRON)
   for(let j=0;j<height/.219-1;j++){
     let y=hh-height*.5+.111+.219*j
     for(let d of [-1,1])q.ball(xx+d*.061,y,2.217,.024,.024,.018,0x49454a,IRON,6)
   }
 }
 wall(x,(h+4.229)/2,h-4.248)
 q.box(x,h-.041,1.281,.241,.082,1.839,brass,GOLD)
 // Gauge marks on the exposed thickness of the plate.
 for(let j=0;j<33;j++)q.box(x+.104,h-.198-j*.3048,2.221,j%5===0?.127:.065,.015,.01,edge,IRON)
 lamp(x-.446,h+2.016,.857)
 lamp(x-2.612,h+.189,.783)
 q.rod([x-2.612,h+.668,.364],[x-2.612,h+.668,.784],.046,dark,IRON)
 q.box(x-2.602,h+.675,.414,.161,.058,.154,iron,IRON)
}

// Mirror the two warm work lights in the wet enamel. A fine roll of
// rivets following each lap catches the light one row at a time.
export const trunkFinish=`
 if(p.x>55.307&&p.x<59.55&&p.z>.006&&p.y>4.202&&p.y<17.083){
   vec3 delta=p-vec3(58.8184,16.35688,.857);
   vec3 second=p-vec3(56.6524,14.52988,.783);
   vec3 fleck=grain(xy*vec2(35.,51.)).xyz;
   vec3 soot=grain(xy*vec2(4.71,2.79)+.37*fleck.yz).rgb;
   float grit=.47+.43*soot.x+.311*fleck.g;
   float ring=0.,shadow=0.;
   if(p.z<.306&&p.y>11.49&&p.y<15.017){
     vec2 bolt=vec2(mod(p.x-.06,.173)-.0865,mod(p.y-14.245+.45,.919)-.45);
     ring=1.-smoothstep(.013,.022+fwidth(bolt.x),length(bolt));
     shadow=1.-smoothstep(.028,.078,length(bolt));
   }
   vec3 h=normalize(N+.37*(fleck-.5)+vec3(ring*.31,0.,0.));
   float glow=1./(.617+dot(delta,delta))+.854/(.69+dot(second,second));
   vec3 R=reflect(-V,h);
   float shine=pow(max(.0,dot(R,-normalize(delta))),12.)+.78*pow(max(.0,dot(R,-normalize(second))),13.);
   float scrape=pow(max(.0,fleck.z*.48+.406*soot.x+.33*soot.g),6.);
   vec3 hot=vec3(1.,.62,.29)*powerOn;
   if(kind<.5){
     lit=base*(.188+.24*key)*grit*(1.-.41*shadow)+vec3(.04,.047,.06)*(.64+soot.b);
     lit+=hot*(.76*glow*(.42+.57*key)*base+.121*glow+.36*shine*(.797+.42*scrape));
     lit+=vec3(.059,.072,.092)*scrape+(.13+ring)*hot*glow*.198;
     if(kind> -4.5)lit+=base*(.046+.086*powerOn);
   }
 }`
