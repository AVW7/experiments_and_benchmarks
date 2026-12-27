// One section through the three shaft passages, showing the central
// line. The screw and its tail shaft run at turbine speed. The outboard
// drive is behind the section except at the external bossings.
import {BRASS,ENAMEL,STEEL,CAST} from './paint.js'
import {R,sides} from './carpentry.js'
import {TAU} from './kit.js'
import {dial,valve} from './firebox.js'
import {cage} from './cargo.js'

const shaft=0x9c9889,oil=0x221e16,iron=0x383937,body=0x274c43,lip=0x406759
const brass=0xc29a5e,copper=0xa76237,paint=0x514e44,milk=0xd4bf95,seal=0x722e28
const y=1.82,z=-.492,across=[0,0,R],front=[R,0,0]
const gaugeZ=-.191

function collar(q,x){
 q.journal(0,14,()=>{
   if(q.coarse){
     for(let s of sides){
       q.cyl(x+s*.128,y,z,.412,.229,iron,CAST,22,across)
       q.cyl(x+s*.036,y,z,.42,.049,brass,BRASS,23,across)
     }
     q.cyl(x,y,z,.395,.047,oil,CAST,22,across)
   }
   if(q.detail===1)for(let j=0;j<12;j++){
     const a=j*TAU/12,u=y+.347*Math.cos(a),v=z+.347*Math.sin(a)
     q.cyl(x,u,v,.027,.624,iron,STEEL,7,across)
     for(let s of sides)q.cyl(x+.272*s,u,v,.043,.061,j%3===0?brass:shaft,BRASS,6,across)
   }
 })
}

function support(q,x,mirror,packing=false){
 const c=packing?paint:body
 if(q.coarse){
   q.box(x,.16,z,1.346,.317,.978,iron,CAST)
   q.box(x,.326,z,1.23,.156,.987,paint,STEEL)
   q.box(x,.823,z,.938,.951,.787,c,ENAMEL)
   q.box(x,1.239,z,1.146,.147,.917,lip,ENAMEL)
   q.box(x,1.449,z,.953,.318,.716,c,ENAMEL)
   q.cyl(x,y,z,.462,1.028,c,ENAMEL,24,across)
   q.box(x,y,z,1.151,.131,1.066,paint,CAST)
   for(let s of sides)q.cyl(x+s*.498,y,z,.402,.157,brass,BRASS,20,across)
   q.box(x,y+.513,z,.411,.119,.497,c,ENAMEL)
   q.cyl(x,y+.676,z,.086,.214,brass,BRASS,12)
   q.cyl(x,y+.792,z,.127,.064,iron,CAST,10)
 }
 if(q.detail!==1)return
 for(let s of sides){
   for(let t of sides){
     for(let [xx,yy,zz,r,h] of [[.524,.424,.344,.057,.104],[.384,1.328,.379,.046,.099],[.412,y+.056,.449,.047,.213]]){
       q.cyl(x+s*xx,yy,z+t*zz,r,h,shaft,STEEL,6)
       q.cyl(x+s*xx,yy+h*.395,z+t*zz,r*1.17,.065,brass,BRASS,6)
     }
   }
   q.cyl(x+s*.577,y,z,.335,.087,iron,STEEL,20,across)
   q.cyl(x+s*.627,y,z,.316,.045,brass,BRASS,20,across)
   q.box(x+s*.347,.793,z+.399,.083,.813,.107,lip,ENAMEL)
   q.box(x+s*.039,.793,z+.399,.077,.813,.077,lip,ENAMEL)
   for(let j=0;j<12;j++){
     let a=j*TAU/12
     q.cyl(x+s*.576,y+.356*Math.sin(a),z+.356*Math.cos(a),.026,.043,iron,STEEL,6,across)
   }
   q.cyl(x+s*.349,y+.389,z,.041,.257,brass,BRASS,7)
   q.cyl(x+s*.349,y+.531,z,.068,.04,shaft,STEEL,8)
 }
 // Oil feed from the header running above the tunnel, return pipe,
 // sight glass and a handwheel on the cooling-water line.
 const a=x-.649*mirror
 const t=y+.787
 q.chain([[x,t,z],[x,t+.101,z],[a+.091*mirror,t+.101,z],[a,t+.177,z],[a,3.812,z],[a,3.828,-.738]],.036,copper,BRASS,9)
 q.cyl(a,t+.681,z,.056,.262,shaft,STEEL,9)
 q.cyl(a,t+.688,z,.106,.096,c,ENAMEL,10)
 q.cyl(a,t+.693,z+.122,.046,.224,brass,BRASS,9,front)
 valve(q,a,t+.693,z+.246,.211,.53*mirror,seal)
 q.cyl(x,2.524,z+.133,.086,.277,brass,BRASS,11,front)
 dial(q,x,2.548,gaugeZ,.214,mirror*.41)
 q.box(x,.916,-.061,.438,.212,.043,iron,STEEL)
 q.box(x,.916,-.032,.395,.177,.021,brass,BRASS)
 for(let j=0;j<4;j++)q.box(x,.951-.026*j,-.014,j===0?.163:.283,.011,.012,oil,CAST)
 q.chain([[x,.617,z],[x+.737*mirror,.59,z],[x+.776*mirror,.541,z],[x+.777*mirror,.094,z]],.054,copper,BRASS,7)
}

function tube(q,r){
 // Beyond the aftermost gland the outer tube narrows into the deadwood.
 const l=-r.w*.5+.061,h=r.w*.5-.061
 const x=-117.622-r.cx
 if(q.coarse){
   q.cyl((x+l)/2,y,-.471,.484,x-l,iron,CAST,22,across)
   q.cyl((x+h)/2,y,-.492,.282,h-x+.03,shaft,STEEL,20,across)
   for(let a of [-.814,-.437,-.086])q.cyl(x+a,y,-.471,.528,.136,brass,BRASS,24,across)
   q.box(x-.736,.833,-.296,1.634,1.663,.694,iron,CAST)
   q.box(x-.738,1.372,-.3,1.783,.216,.727,paint,STEEL)
   q.box(x-.726,.236,-.298,1.921,.437,.727,body,ENAMEL)
 }
 if(q.detail===1)for(let j=0;j<7;j++)q.cyl(x-.103-j*.212,1.502,-.022,.057,.077,brass,BRASS,7)
 support(q,2.717,1,true)
}

export function tunnel(q,r){
 if(q.macro)return
 const {w,h,cx}=r,last=cx<-114,n=last?2:4
 if(last)tube(q,r)
 else{
   if(q.coarse)q.cyl(0,y,z,.259,w-.034,shaft,STEEL,24,across)
   for(let j=0;j<3;j++){
     const x=(j-1)*w*.332
     support(q,x,j===1?1:-1)
     collar(q,x+1.773)
     if(q.detail===1){
       q.cyl(x-1.611,y,z,.274,.351,0xa07a49,BRASS,20,across)
       q.cyl(x-1.612,y,z,.287,.142,paint,STEEL,20,across)
       q.cyl(x-1.612,y,z,.289,.047,brass,BRASS,20,across)
     }
   }
 }
 for(let j=0;j<n;j++){
   let a=w/n*(j-(n-1)/2)
   cage(q,a,h,-.513,.833)
 }
 if(q.coarse){
   for(let j=0;j<n*2;j++){
     const x=w/(2*n)*(j+.5)-w*.5
     q.box(x,h*.5,-r.depth+.147,.116,h,.166,iron,CAST)
     q.box(x,h-.109,-r.depth*.5,.136,.167,r.depth,paint,STEEL)
   }
   for(let k=0;k<3;k++)q.cyl(0,3.831+k*.225,-.731,.082,w-.024,k===0?copper:k===1?paint:milk,k===0?BRASS:STEEL,9,across)
 }
 if(q.detail===1){
   for(let j=0;j<n*2;j++){
     const a=w/(2*n)*(j+.5)-w*.5
     q.cyl(a,(h+3.694)/2,-.535,.032,h-3.694,iron,STEEL,7)
     q.box(a,3.703,-.738,.069,.056,.443,paint,STEEL)
     for(let k=0;k<3;k++)q.cyl(a+.156,3.831+k*.225,-.731,.106,.057,iron,STEEL,9,across)
     q.box(a,.236,-r.depth+.19,.305,.434,.273,iron,CAST)
   }
 }
}
