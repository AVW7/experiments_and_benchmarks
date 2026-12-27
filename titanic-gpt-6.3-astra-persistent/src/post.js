import {decal,POST,LETTER,PAGES} from './engraving.js'
import {R,sides,walnut,oak,teak,ebony,gold,bronze,plaster,ivory,linen,steel,iron,green,frame,panel,door} from './carpentry.js'
import {BRASS,OAK,FABRIC,STEEL,GLASS,ENAMEL,LIGHT} from './paint.js'
import {TAU,rng} from './kit.js'

const canvas=0xceae79,twine=0x664526,cord=0xbd955d,ink=0x20252b
// A tied canvas bag bulges below the gathered neck. A subset in the
// mail hold is unlashed and can lift once the water reaches the load.
function sack(q,x,z,seed,loose=false){
 if(q.macro)return
 const brown=[0xb99461,0xcaa87b,0xb7a587,0xbaa883,0xbfa27b][seed%5]
 const angle=.177*Math.sin(seed*46.127),scale=.893+.105*Math.sin(seed*1.913)
 const make=()=>q.local(x,0,z,[0,angle,0],()=>{
   if(q.coarse){
     const profile=[[0,.247],[.073,.325],[.346,.359],[.662,.329],[.866,.267],[1.024,.097],[1.193,.183]]
     function pt(k,j){
       let a=j*TAU/12,[h,r]=profile[k],f=Math.max(0,h-.665)
       let b=r*(1+(.063+f*.153)*Math.sin(a*5+seed)+.085*Math.sin(a*2+h*2.273))
       return [b*Math.sin(a)+f*.127,h+(k===profile.length-1?.044*Math.sin(a*4+seed):0),b*Math.cos(a)*.929]
     }
     for(let j=0;j<12;j++)for(let k=0;k<profile.length-1;k++){
        q.quad(pt(k,j),pt(k,j+1),pt(k+1,j+1),pt(k+1,j),brown,FABRIC)
     }
     q.cyl(0,.009,0,.24,.017,brown,FABRIC,10)
     q.cyl(.048,1.151,0,.137,.042,twine,FABRIC,12)
     q.cyl(.045,1.022,0,.136,.059,twine,FABRIC,9)
   }
   if(q.detail!==1)return
   for(let dy of [-.019,0,.019])q.torus(.045,1.021+dy,0,.134,.011,cord,FABRIC,[R,0,0],12,4)
   for(let s of sides){
     q.chain([[.064,1.026,.131],[.094+s*.084,.995,.198],[.142+s*.085,.936,.213],[.069,.871,.246]],.007,twine,FABRIC,4)
     q.chain([[.28*s,.043,.094],[.339*s,.341,.104],[.313*s,.621,.108],[.266*s,.873,.094],[.068*s,1.029,.038]],.009,cord,FABRIC,4)
   }
   q.local(0,.536,.326,[.068,0,-.132*Math.sin(seed)],()=>{
     q.box(0,0,0,.392,.209,.041,plaster,FABRIC)
     decal(q,POST,0,0,.023,.379,.199)
   })
   q.rod([.064,1.021,.131],[.231,.888,.188],.012,cord,FABRIC,5)
   q.box(.218,.866,.19,.091,.13,.017,ivory,FABRIC,[.59,.13,.3])
 },scale)
 if(loose)q.journal(Math.round(x*10)+128,8,make)
 else make()
}
function pigeonholes(q,x,z,w){
 let n=Math.round(w/.379),a=w/n,random=rng(7713)
 if(q.coarse){
   q.box(x,1.428,z,w,1.467,.444,walnut,OAK)
   q.box(x,.381,z,w,.762,.514,oak,OAK)
   q.box(x,.749,z+.16,w+.083,.093,.783,teak,OAK)
 }
 if(q.detail!==1)return
 for(let i=0;i<=n;i++){
   let ox=x+a*(i-n*.5)
   q.box(ox,1.457,z+.343,.029,1.437,.275,oak,OAK)
   if(i===n)break
   for(let k=0;k<6;k++){
     let ny=.804+k*.226,cx=ox+a*.5,t=random(),stack=Math.floor(t*5)
     q.box(cx,ny+.098,z+.228,a-.025,.205,.024,0x2c1d13,OAK)
     for(let b=0;b<stack;b++){
       let spread=(random()-.5)*.052
       q.box(cx+spread,ny+.027+b*.033,z+.367,.237+random()*.026,.031,.163,random()<.6?plaster:ivory,FABRIC,[0,spread*1.95,0])
     }
     q.box(cx,ny+.214,z+.486,.108,.028,.015,bronze,BRASS)
     q.box(cx,ny+.213,z+.495,.074,.016,.01,plaster,FABRIC)
   }
 }
 for(let k=0;k<7;k++)q.box(x,.793+.226*k,z+.356,w,.027,.257,oak,OAK)
 q.box(x,2.162,z+.225,w+.068,.079,.626,teak,OAK)
 for(let i=0;i<6;i++){
   let xx=x+(i-2.5)*w/6
   panel(q,xx,.394,z+.292,w/6-.028,.589,walnut,oak,.038,.071)
   q.ball(xx+.162,.576,z+.348,.021,.026,.026,gold,BRASS,7)
 }
}
function letters(q,x,z,total,angle,wrapped){
 if(q.detail!==1)return
 const random=rng(925+total*67)
 q.local(x,.889,z,[0,angle,0],()=>{
   let v=.011
   for(let k=0;k<total;k++){
     let rot=(random()-.5)*.168
     q.box(0,v*(k+.5),0,.244,v,.168,k%3===0?ivory:k%2===0?canvas:plaster,FABRIC,[0,rot,0])
     if(k===total-1)decal(q,LETTER,0,v*total+.001,0,.244,.168,[-R,0,rot])
   }
   if(wrapped)for(let s of sides){
     q.box(s*.068,total*v*.5,0,.007,total*v+.009,.186,cord,FABRIC)
   }
 })
}
function postalScale(q,x,z){
 if(q.detail!==1)return
 q.local(x,.889,z,[0,-.11,0],()=>{
   q.box(0,.032,0,.356,.064,.196,walnut,OAK)
   q.box(0,.074,0,.281,.036,.166,gold,BRASS)
   for(let s of sides){
     q.cyl(s*.114,.153,0,.014,.158,bronze,BRASS,8)
     q.cyl(s*.114,.228,0,.051,.044,gold,BRASS,14,null,1.99,.665)
     q.cyl(s*.114,.253,0,.102,.016,bronze,BRASS,14,null,1,.665)
     q.box(s*.081,.121,0,.163,.016,.034,bronze,BRASS)
   }
   q.cyl(0,.129,0,.036,.097,bronze,BRASS,10,[R,0,0])
   q.cyl(-.114,.289,0,.038,.063,iron,STEEL)
   q.ball(-.114,.333,0,.02,.02,.02,gold,BRASS,7)
   q.box(.114,.275,0,.214,.024,.142,plaster,FABRIC)
   decal(q,LETTER,.114,.289,0,.214,.142,[-R,0,0])
 })
}
export function postOffice(q,r){
 const d=r.depth
 pigeonholes(q,-.383,-d+.324,r.w-.994)
 sack(q,-1.953,-2.348,3);sack(q,-1.44,-2.843,6);sack(q,1.66,-2.458,4)
 if(q.coarse){
   q.box(.015,.831,-1.238,3.45,.113,1.065,oak,OAK)
   q.box(.015,.697,-1.239,3.292,.186,.924,walnut,OAK)
   for(let s of sides)for(let j of sides)q.box(1.534*s,.344,-1.227+j*.406,.092,.705,.098,oak,OAK)
 }
 if(q.detail===1){
   door(q,1.983,-d+.205,.734,1.957)
   for(let s of sides){
     q.box(1.534*s,.24,-1.231,.063,.053,.815,oak,OAK)
     q.box(.015,.24,-1.223+s*.414,3.096,.05,.056,walnut,OAK)
   }
   for(let i=-2;i<=2;i++){
     panel(q,i*.649,.699,-.766,.596,.134,oak,walnut,.023,.025)
     q.ball(i*.649,.7,-.718,.027,.027,.027,gold,BRASS,7)
   }
   q.box(.089,.888,-1.139,.85,.006,.581,0x324e3c,ENAMEL)
   q.box(.128,.916,-1.226,.409,.053,.325,walnut,OAK,[0,.198,0])
   decal(q,PAGES,.128,.946,-1.226,.409,.326,[-R,0,.198])
   q.cyl(.395,.919,-1.324,.05,.06,ink,GLASS,9)
   q.cyl(.395,.96,-1.324,.031,.027,gold,BRASS)
   q.rod([.4,.97,-1.316],[.49,1.149,-1.323],.008,ebony,OAK,5)
   q.cyl(-.231,.904,-1.324,.049,.031,iron,STEEL)
   q.cyl(-.231,.952,-1.324,.017,.07,oak,OAK,8)
   q.ball(-.231,1.008,-1.324,.038,.044,.038,walnut,OAK,9)
   postalScale(q,-.725,-1.392)
   for(let [x,z,count,a,tie] of [[-.849,-.916,11,.038,true],[-1.211,-1.143,4,.228,false],[-1.47,-1.416,13,-.142,true],[-.31,-.983,2,-.087,false],[.84,-1.066,8,-.138,false],[1.125,-1.282,18,.091,true],[1.419,-1.119,11,.09,true],[.652,-1.458,5,-.089,false]])letters(q,x,z,count,a,tie)
   for(let j of sides){
     q.box(2.469*j,.229,-1.094,.103,.397,1.705,oak,OAK)
     q.box(2.331*j,.424,-1.094,.371,.082,1.709,teak,OAK)
   }
 }
}
export function mailHold(q,r){
 const n=Math.floor((r.w-1.1)/.855)
 for(let j=0;j<n;j++){
   const x=(j-(n-1)*.5)*(r.w-1.43)/n
   for(let b=0;b<4;b++){
     if(j%7===1&&b<2)continue
     let front=b===0||b===1&&j%7===1
     sack(q,x+(b%2)*.267,-.853-b*.892+.041*Math.sin(j*7),j*7+b,front)
   }
 }
 if(q.detail===1){
   for(let i=-2;i<=2;i++){
     q.box(i*2.997,.874,-2.177,.084,1.749,.087,iron,STEEL)
     q.box(i*2.997,1.716,-3.418,.086,.081,2.719,iron,STEEL)
     if(i<2)for(let j=0;j<3;j++){
       q.rod([i*2.997,.442+j*.407,-2.13],[(i+1)*2.997,.442+j*.407,-2.13],.018,cord,FABRIC)
     }
   }
   for(let k=-7;k<=7;k++){
     q.box(k*.941,1.699,-4.433,.916,.457,.723,k%3?oak:teak,OAK)
     q.box(k*.941,1.947,-4.433,.921,.063,.737,walnut,OAK)
     decal(q,POST,k*.941,1.733,-4.063,.327,.176)
   }
   q.box(0,1.436,-4.367,r.w-.474,.143,1.117,walnut,OAK)
   for(let j=-2;j<=2;j++)q.box(j*2.997,.722,-3.973,.116,1.448,.106,walnut,OAK)
 }
}
