import * as T from 'three'
import {Kit} from './kit.js'
import {stays,spans,run} from './well.js'
import {deckY,width,mix} from './plan.js'
import {FORGING,IRON,TEAK,GOLD,WINDOW,LAMP,PORT,CANVAS,CABLE} from './paint.js'
const sides=[-1,1],R=Math.PI/2
const white=0xeee6d6,steel=0x414143,black=0x191f29,tar=0x0c1219,grey=0x8b8880,wood=0xa36d40,elm=0x754932,gilt=0xc59655,flax=0xbd956b
const fall=(x,d=7)=>Math.atan(deckY(d,x+.5)-deckY(d,x-.5))
function onDeck(q,d,x,z,fn){
 q.local(x,deckY(d,x),z,[0,0,fall(x,d)],fn)
}
// The vertical faces at the ends of the two sunken well decks. The
// coaming and steps remain on the uncut top skin, as do the cranes.
export function wellEnds(q,s){
 for(let [x,f,end] of [[96.45,-1,true],[76.2,1,false],[-101.7,1,true],[-88,-1,false]]){
  const y=deckY(6,x),a=deckY(7,x),z=width(x,y),h=a-y,b=width(x,y+2.74)
  q.quad([x,y,0],[x,y,s*z],[x,y+2.74,s*b],[x,y+2.74,0],white)
  // Width follows hull flare, including the slightly raised outer strake.
  q.box(x+.019*f,y+.125,s*z*.5,.122,.24,z-.03,grey)
  q.box(x+.01*f,a-.105,s*b*.5,.29,.21,b,white)
  q.box(x+.045*f,a+.014,s*b*.5,.12,.046,b,wood,TEAK)
  for(let k=1;k*1.47<z;k++){
   q.box(x+.039*f,y+h*.5,s*k*1.47,.08,h-.22,.076,white)
  }
  const v=end?2.22:3.63,dh=Math.min(1.97,h-.24)
  q.local(x+.078*f,y,s*v,[0,-f*R,0],()=>{
   q.box(0,dh*.5+.072,0,1.12,dh+.088,.112,elm)
   q.box(0,dh*.5+.082,-.062,.936,dh-.047,.066,wood,TEAK)
   for(let u of sides){
    q.box(u*.507,dh*.5+.08,-.091,.074,dh,.054,0x6a3e27)
    q.box(0,.346+(1+u)*.186,-.097,.691,.264,.043,elm)
    q.box(0,.346+(1+u)*.186,-.12,.609,.208,.027,wood)
    q.box(-.461,.371+(1+u)*.588,-.123,.106,.14,.045,gilt,GOLD)
   }
   q.box(0,dh-.416,-.109,.71,.615,.05,0x573323)
   q.box(0,dh-.416,-.151,.637,.541,.04,0xe3ac61,WINDOW)
   q.box(0,dh-.416,-.185,.028,.558,.049,elm)
   q.ball(.363,.966,-.165,.063,.06,.062,gilt,GOLD,7)
   q.box(0,.062,-.081,1.23,.118,.21,white)
  })
  for(let t of end?[.737,3.705,5.146]:[.74,2.2,5.15,6.62,8.1,9.55,11.03]){
   q.local(x+.061*f,y+Math.min(h-.549,1.62),s*t,[0,-f*R,0],()=>{
    q.cyl(0,0,0,.318,.13,black,IRON,16,[R,0,0])
    q.cyl(0,0,-.089,.238,.035,(t>6.9?0xc99051:0xffca77),PORT,16,[R,0,0])
    q.torus(0,0,-.089,.26,.028,gilt,GOLD,null,14,4)
    q.box(0,.329,-.041,.725,.056,.216,white)
   })
  }
  q.cyl(x+f*.23,a-.336,s*(v+.68),.089,.27,0xffd397,LAMP,8)
  q.box(x+f*.154,a-.154,s*(v+.68),.39,.081,.293,steel)
  if(!end)continue
  let line=(p,t)=>{
   for(let k=1;k<=3;k++)q.rod([x,a+.34*k,s*p],[x,a+.34*k,s*t],k===3?.052:.026,k===3?wood:white,0,5)
   let n=Math.ceil((t-p)/1.2)
   for(let k=0;k<=n;k++)q.rod([x,a,s*mix(p,t,k/n)],[x,a+1.04,s*mix(p,t,k/n)],.037,white,0,4)
  }
  const u=6.564
  line(0,u-.528);line(u+.528,b-.13)
  // Both rails and stair stringers meet the landings at the true sheer.
  const foot=x+f*2.48,lo=deckY(6,foot)
  for(let j of sides){
   let t=(u+j*.535)*s
   for(let k of [0,.55,1.023])q.rod([x,a+k-.052,t],[foot,lo+k-.033,t],k===0?.089:.043,k>1?wood:white,0,k===0?4:6)
   for(let k of [.5,1])q.rod([mix(x,foot,k),mix(a,lo,k),t],[mix(x,foot,k),mix(a,lo,k)+.994,t],.039,white)
  }
  for(let j=1;j<=13;j++){
   let t=j/13,X=mix(x,foot,t),Y=mix(a,lo,t)
   q.box(X,Y+.005,s*u,.284,.094,1.04,0xad7c4c,TEAK)
   q.box(X+f*.141,Y+.027,s*u,.024,.048,1,grey,IRON)
  }
 }
}

const stamp=new Map()
function casting(q,points,t,color=steel,r=.039){
 const key=JSON.stringify([points,t,r])
 if(!stamp.has(key)){
   const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
   stamp.set(key,new T.ExtrudeGeometry(shape,{depth:t,bevelSize:r,bevelThickness:r,bevelSegments:2,curveSegments:3}).translate(0,0,-t/2))
 }
 q.put(stamp.get(key),0,0,0,1,1,1,color,FORGING)
}
// Hall's stockless pattern. The flukes and crown pivot as one casting
// around the pin through the heel of the tapered shank.
function hall(q,centre=false){
 const crown=[[-.32,.33],[-.47,.61],[-.592,.55],[-1.296,.247],[-1.383,.039],[-1.259,-.431],[-.864,-.41],[-.38,-.484],[-.253,-.584],[.253,-.584],[.38,-.484],[.864,-.41],[1.259,-.431],[1.383,.039],[1.296,.247],[.592,.55],[.47,.61],[.32,.33]]
 casting(q,crown,.48,0x34363a,.073)
 const h=centre?4.229:3.135
 q.local(0,.017,.012,[centre?0:-.226,0,0],()=>{
  casting(q,[[-.208,.27],[-.252,.507],[-.155,h-.482],[-.18,h-.28],[-.142,h-.067],[.142,h-.067],[.18,h-.28],[.155,h-.482],[.252,.507],[.208,.27]],.353,0x46474a)
  q.box(0,.527,0,.605,.193,.516,0x363737,FORGING)
  if(centre){
   q.cyl(0,h-.185,0,.104,.517,grey,FORGING,10,[0,0,R])
   q.torus(0,h+.039,0,.254,.087,steel,FORGING)
  }
 })
 for(let s of sides){
  const fluke=[[.847,.062],[.932,.903],[.747,1.396],[.978,1.39],[1.137,2.148],[1.426,1.242],[1.537,.956],[1.365,.668],[1.284,.244]]
  q.local(0,0,0,[centre?-.131:-.24,0,0],()=>{
   casting(q,fluke.map(([a,b])=>[a*s,b]),.279,0x3b3e42,.054)
   q.rod([s*1.111,.166,.152],[s*1.119,1.979,.131],.128,0x46484a,FORGING,6,.119)
  })
  q.cyl(0,.045,s*.294,.33,.159,steel,FORGING,16,[R,0,0])
  q.cyl(0,.045,s*.379,.21,.122,0x515354,FORGING,12,[R,0,0])
  q.box(0,.045,s*.449,.31,.063,.049,black,FORGING)
  q.box(s*.737,-.061,0,.19,.608,.779,steel,FORGING,[0,0,-s*.28])
  q.cyl(s*.8,.032,.418,.067,.091,grey,FORGING,6,[R,0,0])
 }
}
export function bowers(q,s){
 const x=127.59,y=17.123,z=width(x,y)*s
 const tilt=Math.atan((width(x,y+2)-width(x,y))*.5)
 const rake=-Math.atan((width(x+1,y)-width(x-1,y))*.5)
 q.local(x,y,z,[tilt*s,rake*s,-.108],()=>{
   // Upper end vanishes into a heavy cast lip in the shell.
   q.cyl(0,2.59,s*.066,.779,.291,0x343439,FORGING,28,[R,0,0],1,1.239)
   q.cyl(0,2.59,s*.176,.644,.119,0x050810,0,24,[R,0,0],1,1.239)
   q.torus(0,2.63,s*.206,.699,.071,steel,FORGING,null,22,6)
   for(let k=0;k<12;k++){
    let a=k*Math.PI/6
    q.cyl(.744*Math.cos(a),2.59+.88*Math.sin(a),s*.21,.046,.062,0x58534b,FORGING,6,[R,0,0])
   }
   q.local(0,0,s*.598,[0,s>0?0:2*R,0],()=>hall(q))
 })
}

// Turned cast-iron fittings share an axis but have distinct flared lips.
function turn(q,profile,color=black,count=18){
 let [a,r]=profile[0]
 for(let j=1;j<profile.length;j++){
   let [b,t,c=color]=profile[j]
   q.cyl(0,(a+b)*.5,0,r,b-a,c,FORGING,count,null,t/r)
   a=b;r=t
 }
}
function bolts(q,r,y,n=10,b=.037,c=grey){
 for(let i=0;i<n;i++){
   let a=(i+.5)*Math.PI*2/n
   q.cyl(r*Math.cos(a),y,r*Math.sin(a),b,b*.95,c,FORGING,6)
 }
}
function capstan(q,t,x,z){
 onDeck(q,7,x,z,()=>turn(q,[[0,.962],[.106,.936],[.176,.819],[.245,.82],[.317,.725],[.372,.718],[.478,.563],[.61,.514],[1.043,.529],[1.18,.609],[1.24,.758],[1.317,.761],[1.364,.693,0x3d3834],[1.387,.57]],0x252327,24))
 onDeck(t,7,x,z,()=>{
   bolts(t,.889,.132,16,.051);bolts(t,.64,1.373,10,.032)
   for(let [h,r] of [[.205,.819],[.349,.718],[1.28,.762],[1.387,.48]])t.torus(0,h,0,r,.021,0x625a53,FORGING,[R,0,0],24,4)
   t.cyl(0,1.396,0,.264,.047,steel,FORGING,18)
   t.cyl(0,1.444,0,.135,.074,gilt,GOLD,8)
   for(let k=0;k<8;k++){
    let a=k*Math.PI*.25
    t.box(.624*Math.cos(a),1.191,.624*Math.sin(a),.069,.052,.146,tar,0,[0,-a,0])
   }
 })
}
function bitts(q,t,d,x,z){
 onDeck(q,d,x,z,()=>{
   q.box(0,.073,0,1.672,.122,.787,black,FORGING)
   for(let s of sides)q.local(s*.428,0,0,[0,0,0],()=>{
    turn(q,[[.13,.289],[.216,.257],[.277,.211],[.881,.211],[.9,.242],[.935,.281],[.973,.289],[1.002,.277],[1.031,.213]],black,18)
   })
 })
 onDeck(t,d,x,z,()=>{
   for(let s of sides)for(let i of [-.739,0,.739])t.cyl(i,.146,s*.302,.044,.052,0x806953,FORGING,6)
 })
}
function coil(q,d,x,z,size=1){
 onDeck(q,d,x,z,()=>{
  const points=[]
  for(let k=0;k<=150;k++){
   let i=k/15,a=i*Math.PI*2,r=(.159+.082*Math.min(3.9,i)-.061*Math.max(0,i-6)+.034*Math.sin(2*a))*size
   points.push(new T.Vector3(r*Math.cos(a),(.05+.08*Math.max(0,Math.min(i,6.77)-3.9)+.056*Math.max(0,i-8))*size,r*.788*Math.sin(a)))
  }
  const cord=new T.TubeGeometry(new T.CatmullRomCurve3(points),155,.042*size,5,false)
  q.put(cord,0,0,0,1,1,1,flax,CANVAS)
 })
}
function lamp(q,t,l,s){
 const {x,y,z}=l,a=s*z
 q.cyl(x,y-1.144,a+s*.35,.054,2.648,white,0,9)
 q.cyl(x,y-2.16,a+s*.35,.127,.574,steel,FORGING,10,null,.793)
 let points=[]
 for(let k=0;k<8;k++){
   let angle=Math.PI*k/7
   points.push([x,y+.174+.176*Math.sin(angle),a+s*.175*(1+Math.cos(angle))])
 }
 q.chain(points,.038,white,0,5)
 q.cyl(x,y,a,.091,.269,0xffcc8b,LAMP,12)
 q.cyl(x,y+.155,a,.176,.102,0x32291d,FORGING,12,null,.394)
 q.cyl(x,y-.147,a,.129,.048,gilt,GOLD,12)
 for(let k=0;k<6;k++){
   let b=k*Math.PI/3
   t.cyl(x+.119*Math.cos(b),y,a+.119*Math.sin(b),.008,.273,steel,FORGING,4)
 }
 for(let h of [-.123,-.023,.123])t.torus(x,y+h,a,.121,.009,gilt,GOLD,[R,0,0],14,4)
 t.cyl(x,y-.181,a,.061,.043,steel,FORGING,9,null,1.7)
 t.cyl(x,y+.224,a,.069,.047,gilt,GOLD,10,null,.867)
 const base=deckY(6,x)
 if(l.z===lanterns[0].z){
   t.cyl(x,base+.038,a+s*.35,.222,.075,black,FORGING,12)
   t.cyl(x,base+.131,a+s*.35,.173,.123,steel,FORGING,10,null,.73)
   for(let h of [.512,1.634])t.cyl(x,base+h,a+s*.35,h<1?.142:.067,.032,gilt,GOLD,9)
 }
}
function winch(q,t,s){
 const x=109.23,z=s*2.718
 onDeck(q,7,x,z,()=>{
   q.box(0,.142,0,2.396,.32,3.15,0x2a2c2d,FORGING)
   q.box(.023,.327,0,2.28,.099,2.982,black,FORGING)
   for(let a of [-1.24,-.46,.22,1.08]){
    q.box(0,.554,s*a,1.42,.478,.155,black,FORGING)
    q.cyl(0,.789,s*a,.37,.173,0x37383b,FORGING,14,[R,0,0])
   }
   q.cyl(0,.799,0,.139,3.757,steel,FORGING,12,[R,0,0])
   for(let [offset,r,depth,c] of [[-1.375,.344,.33,steel],[-.92,.43,.445,tar],[-.33,.54,.198,black],[.205,.653,.201,0x393435],[.356,.582,.084,0x89613f],[.598,.383,.327,0x47484a],[.815,.526,.36,black],[1.203,.645,.156,0x322d2b],[1.47,.427,.23,0x343639],[1.801,.367,.133,0x292729]]){
     q.cyl(0,.799,s*offset,r,depth,c,FORGING,18,[R,0,0])
   }
   q.cyl(-.744,.628,s*.586,.255,1.276,0x4b4240,FORGING,14,[R,0,0])
   q.cyl(-.744,.628,s*1.185,.319,.092,steel,FORGING,14,[R,0,0])
   for(let u of [-1,1])q.cyl(u*.517,.512,-s*.951,.174,.881,steel,FORGING,8)
 })
 onDeck(t,7,x,z,()=>{
   for(let a of [.204,1.203]){
    const b=a===.204?.655:.645
    t.torus(0,.799,s*a,b,.063,0x4c433b,FORGING,null,25,4)
    for(let k=0;k<29;k++){
     const r=k*2*Math.PI/29
     t.box(b*Math.cos(r),.799+b*Math.sin(r),s*a,.168,.061,.146,0x706052,FORGING,[0,0,r])
    }
   }
   for(let u of sides){
    for(let i=-4;i<=4;i++)t.cyl(1.088*u,.385,i*.34,.036,.066,0x97826c,FORGING,6)
    for(let m of [-1,1]){
     t.cyl(u*1.008,.631,1.344*m,.032,.649,gilt,GOLD,6)
     t.ball(u*1.008,.969,1.344*m,.064,.067,.063,0x76502b,GOLD,6)
    }
    t.rod([-1.01,.964,1.344*u],[1.01,.964,1.344*u],.028,gilt,GOLD)
    t.rod([1.01*u,.964,-1.344],[1.01*u,.964,1.344],.028,0x945b32,GOLD)
   }
   for(let u of sides){
    const z=s*(u<0?-1.575:1.886)
    t.cyl(0,.799,z,.232,.092,0x484339,FORGING,16,[R,0,0])
    t.cyl(0,.799,z+.057*s*u,.154,.058,0x93734f,FORGING,6,[R,0,0])
    for(let k=0;k<6;k++){
     let a=k*Math.PI/3
     t.cyl(.257*Math.cos(a),.799+.257*Math.sin(a),z-.034*u*s,.034,.091,grey,FORGING,6,[R,0,0])
    }
   }
   t.cyl(-1.01,.807,s*.016,.046,1.008,gilt,GOLD,8)
   t.cyl(-1.01,1.264,s*.016,.121,.19,gilt,GOLD,10)
   t.cyl(-1.01,1.37,s*.016,.138,.04,steel,FORGING,12)
   t.torus(-.526,1.246,s*1.394,.201,.031,gilt,GOLD,null,15,4)
   for(let k of [0,Math.PI/3,-Math.PI/3])t.box(-.526,1.246,s*1.394,.414,.039,.034,gilt,GOLD,[0,0,k])
   t.rod([-.526,1.246,s*1.434],[0,.799,s*1.43],.058,0x584f41,FORGING,6)
 })
}

function groundTackle(q,t,s){
 const z=1.799*s
 onDeck(q,7,126.175,z,()=>{
   q.cyl(0,.107,0,.472,.198,steel,FORGING,16,null,.977,.926)
   q.cyl(0,.207,0,.372,.023,tar,0,14,null,1,.862)
   q.torus(0,.23,0,.414,.074,0x514944,FORGING,[R,0,0],16)
 })
 const cable=x=>deckY(7,x)+.222+1.063*Math.max(0,1-(x-109.23)/3.42)**2
 for(let i=0;i<8;i++){
   let a=mix(109.3,126.17,i/8),b=mix(109.3,126.17,(i+1)/8)
   onDeck(q,7,(a+b)/2,z,()=>{
    q.box(0,.045,0,b-a+.024,.078,.527,0x262529,FORGING)
    for(let u of sides)q.box(0,.097,u*.247,b-a+.02,.102,.055,0x373c41,FORGING)
   })
 }
 // The cable wraps the wildcat before descending into the chain locker.
 for(let j=1;j<=11;j++){
  const a=j*.468-.401
  let l=a<1.57?-.49*Math.sin(a):-.49,h=a<1.57?.794+.49*Math.cos(a):.794-.224*(j-4)
  if(h<.1)break
  onDeck(t,7,109.23,z,()=>t.local(l,h,0,[0,0,Math.min(a,1.57)],()=>{
   t.root.scale(new T.Vector3(1.496,1,1))
   t.torus(0,0,0,.113,.041,0x363335,FORGING,j%2?null:[R,0,0],12,5)
   t.cyl(0,0,0,.023,.183,0x524943,FORGING,5,j%2?null:[R,0,0])
  }))
 }
 for(let i=0;i<70;i++){
  let x=109.415+.242*i
  t.local(x,cable(x),z,[0,0,Math.atan((cable(x+.12)-cable(x-.12))/.24)],()=>{
    t.root.scale(new T.Vector3(1.496,1,1))
    t.torus(0,0,0,.113,.041,0x363335,FORGING,i%2?null:[R,0,0],12,5)
    t.cyl(0,0,0,.023,.183,0x524943,FORGING,5,i%2?null:[R,0,0])
  })
 }
 // Stoppers arrest the cable before it reaches the hawse pipe.
 for(let x of [112.4,123.02]){
  onDeck(q,7,x,z,()=>{
    q.box(0,.074,0,.973,.127,.921,steel,FORGING)
    for(let u of sides)q.box(0,.288,u*.318,.861,.414,.101,black,FORGING)
    q.cyl(-.241,.444,0,.104,.882,steel,FORGING,9,[R,0,0])
    q.rod([-.3,.486,s*.096],[.304,.319,s*.011],.069,0x554535,FORGING,7)
  })
 }
}
function derrick(q,t){
 const x=121.23
 onDeck(q,7,x,0,()=>{
   q.box(0,.092,0,1.434,.19,1.393,grey)
   q.cyl(0,.391,0,.523,.477,white,0,14,null,.783)
   q.cyl(0,2.41,0,.273,4.17,white,0,12,null,.647)
   for(let y of [.645,1.139,3.879,4.421])q.cyl(0,y,0,y<1.2?.33:.227,.113,grey)
   for(let s of sides){
    q.rod([-.067,1.136,s*.286],[-5.135,3.829,s*.116],.127,white,0,8,.737)
    q.rod([0,4.422,s*.083],[-5.127,3.921,s*.077],.036,black,CABLE,5)
    q.rod([-.319,.149,s*.492],[0,1.673,s*.145],.092,white,0,5)
    q.rod([-5.11,3.863,s*.064],[-4.82,.631,s*.052],.027,tar,CABLE,5)
   }
   q.cyl(-5.088,3.816,0,.229,.342,steel,FORGING,12,[R,0,0])
   q.cyl(-4.814,.609,0,.171,.172,steel,FORGING,12,[R,0,0])
   q.cyl(-4.82,.255,0,.185,.398,white)
   q.box(-4.836,.081,0,.69,.178,.65,grey)
   q.cyl(0,4.553,0,.25,.17,white,0,12,null,.4)
 })
 onDeck(t,7,x,0,()=>{
   bolts(t,.645,.209)
   for(let k=1;k<5;k++){
    let u=k/5
    t.rod([-5.135*u,1.136+2.693*u,-.248],[-5.135*u,1.136+2.693*u,.248],.039,white)
   }
   t.rod([0,2.658,-.277],[0,2.658,.277],.051,gilt,GOLD)
 })
 // The spare centre anchor lies horizontally on chocks aft of the stem.
 onDeck(q,7,125.013,0,()=>{
   q.box(0,.078,0,5.768,.141,2.997,tar)
   for(let s of sides){
     q.box(0,.179,s*1.527,5.828,.312,.119,black,FORGING)
     q.box(s*2.882,.179,0,.113,.313,3.141,black,FORGING)
   }
   for(let dx of [-1.91,.203,2.263])q.box(dx,.259,0,.336,.273,2.839,elm,TEAK)
   q.local(2.027,.649,0,[R,0,R],()=>hall(q,true),.951)
 })
}
function tarpaulin(q,t,x,d){
 onDeck(q,d,x,0,()=>{
  q.box(0,.483,0,5.842,.993,5.711,0x534b44,FORGING)
  q.box(0,.117,0,5.987,.186,5.862,steel,FORGING)
  q.box(0,.961,0,6.008,.096,5.901,wood,TEAK)
  for(let s of sides){
   q.box(0,1.061,s*1.47,6.037,.123,3.021,0xb8a482,CANVAS,[s*.045,0,0])
   q.box(0,.87,s*2.986,6.056,.365,.091,0x9e8a6e,CANVAS)
   q.box(s*3.039,.863,0,.11,.364,6.061,0xa49377,CANVAS)
   q.box(0,.808,s*3.026,6.065,.082,.121,elm,TEAK)
   q.box(s*3.076,.808,0,.111,.082,6.065,elm,TEAK)
  }
  for(let a=-2.698;a<2.72;a+=.9)for(let s of sides){
   q.box(a,1.145,s*1.502,.096,.035,3.041,0x5f4934,CANVAS,[s*.045,0,0])
   q.box(a,.942,s*3.048,.096,.31,.038,0x594231,CANVAS)
   q.box(a,.51,s*2.895,.129,.789,.122,steel,FORGING)
  }
 })
 onDeck(t,d,x,0,()=>{
  for(let a=-2.698;a<2.72;a+=.9)for(let s of sides){
   t.box(a,.899,s*3.067,.143,.109,.026,0x70532c,GOLD)
   t.cyl(a,.929,s*3.089,.031,.034,black,FORGING,7,[R,0,0])
   t.box(s*2.942,.53,a,.069,.668,.091,steel,FORGING)
  }
 })
}

import {lanterns} from './decklight.js'
import {strips} from './visibility.js'
function hawserVent(q,t,x,z){
 onDeck(q,7,x,z,()=>{
  q.cyl(0,.492,0,.227,.981,white)
  q.cyl(0,.127,0,.312,.192,grey)
  q.ball(0,.952,0,.23,.248,.23,white)
  q.cyl(.197,.952,0,.229,.36,white,0,14,[0,0,-R],1.23)
  q.cyl(.381,.952,0,.249,.026,0x5f2b25,0,14,[0,0,R])
 })
 onDeck(t,7,x,z,()=>{
   bolts(t,.261,.225,7,.023)
   t.torus(.378,.952,0,.254,.029,white,0,[0,R,0],17,4)
   for(let k=-2;k<=2;k++)t.box(.401,.952+k*.076,0,.028,.013,2*Math.sqrt(.24**2-(k*.076)**2),0x352c27,FORGING)
 })
}
// Rigging screws and eyes are aligned with the lower lengths of the
// shrouds. Only this near-camera mesh carries the pins and collar bolts.
function wellHardware(q,s){
 for(const {x,y,z,dx,dz,point} of stays){
   onDeck(q,6,x,s*z,()=>{
     q.cyl(0,.032,0,.166,.062,black,FORGING,12)
     q.cyl(0,.078,0,.114,.064,steel,FORGING,10,null,.687)
     for(let a of [-1,1])for(let b of [-1,1])q.cyl(a*.093,.074,b*.089,.019,.027,grey,FORGING,6)
   })
   const p=h=>point(h,s)
   q.rod(p(.06),p(.162),.054,steel,FORGING,9)
   q.torus(...p(.182),.058,.027,steel,FORGING,[Math.atan(dz*s),0,-Math.atan(dx)],12,5)
   for(let a of sides){
     const u=(h,z)=>{const v=p(h);v[2]+=z*a;return v}
     q.rod(u(.17,.047),u(.281,.029),.024,steel,FORGING,6)
     q.rod(u(.389,.054),u(.667,.054),.022,black,FORGING,7)
     q.rod(u(.376,.021),u(.404,.056),.022,steel,FORGING)
     q.rod(u(.667,.054),u(.701,.023),.022,steel,FORGING)
   }
   q.rod(p(.236),p(.466),.034,grey,FORGING,9)
   q.rod(p(.612),p(.793),.033,grey,FORGING,9)
   q.cyl(...p(.182),.026,.168,gilt,FORGING,7,[R,0,0])
   for(let h of [.327,.373,.703,.747]){
     q.rod(p(h-.016),p(h+.016),.058,h===.747?grey:steel,FORGING,7)
   }
   q.rod(p(.76),p(.89),.053,steel,FORGING,9,1.16)
   for(let h of [.785,.847,.884])q.rod(p(h),p(h+.012),.063,0xb78e5c,FORGING,9)
 }
 for(let i=0;i<spans;i++){
   const x=76.2+run*i,y=deckY(6,x),z=s*(width(x,y)-.135)
   q.cyl(x,y+.031,z,.087,.069,steel,FORGING,8)
   q.cyl(x,y+.103,z,.058,.133,0x92795a,FORGING,8,null,.82)
   for(let h of [.35,.7,1.038]){
     q.cyl(x,y+h,z,h>1?.057:.052,.097,h>1?gilt:white,h>1?GOLD:0,8)
     q.cyl(x,y+h,z,.021,.133,h>1?steel:grey,FORGING,6,[R,0,0])
     if(h<1)q.cyl(x,y+h,z,.037,.147,white,0,8,[0,0,R])
   }
 }
}
export function forecastle(group){
 const q=new Kit(),detail=new Kit()
 for(let s of sides){
  for(let [x,z] of [[84,7.77],[90,8.47],[99.37,7.27],[105.46,6.387],[110.2,5.86],[119.3,3.571]])bitts(q,detail,x>96?7:6,x,s*z)
  wellHardware(detail,s)
  for(let lampPos of lanterns)lamp(q,detail,lampPos,s)
  for(let [x,z] of [[106.79,6.195],[117.36,3.78]])hawserVent(q,detail,x,s*z)
  winch(q,detail,s)
  groundTackle(q,detail,s)
  capstan(q,detail,114.043,s*3.983)
  coil(detail,7,106.88,s*4.738)
  coil(detail,7,111.725,s*5.179,.883)
  coil(detail,7,120.73,s*3.417,.837)
 }
 derrick(q,detail)
 tarpaulin(q,detail,86,6)
 tarpaulin(q,detail,102.873,7)
 coil(detail,7,107.373,0,1.16)
 const main=strips(q.mesh(group))
 main.userData.deckFitting=true
 detail.reflected=false
 const fine=strips(detail.mesh(group))
 fine.userData.deckFitting=true
 return eye=>{
   fine.visible=eye.x>34&&eye.x<202&&eye.y>10&&eye.y<96&&Math.abs(eye.z)<84
 }
}
