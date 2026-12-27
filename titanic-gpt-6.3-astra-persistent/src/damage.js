import * as T from 'three'
import {behindShell} from './skin-mask.js'
import {Kit,uniforms} from './kit.js'
import {IRON,HULL,GOLD,LAMP,vertexShader,fragmentShader} from './paint.js'
import {X,center,deckY,clamp,smooth} from './plan.js'
import {aperture} from './contact.js'
import {fault} from './plating.js'
import {rivetTrack,heads} from './rivets.js'
import {strips} from './visibility.js'

// Project the torn strake onto the near rail of the section. The solid
// shell and its cutaway keep the same longitudinal profile, seam gap
// and opening time. A pair of rolled angles stands on each floor.
export const openings=Array.from({length:16},(_,i)=>fault(i))
export function throat(i,u){
 const rows=openings[i].rows,t=clamp(u*.5+.5)*(rows.length-1)
 return rows[Math.round(t)]
}
const oxide=0x97472f,grey=0x847768,iron=0x574942,edge=0xa49379
const finish=`
   vec3 GN=normalize(cross(dFdx(w),dFdy(w)));
   if(dot(GN,V)<0.)GN=-GN;
   vec2 a=p.xy+vec2(.642,.37)*p.z;
   vec3 mill=grain(a*vec2(36.,95.)).rgb;
   vec3 salt=grain(a*vec2(267.,344.)+.4*mill.xy).rgb;
   vec3 rough=grain(a*vec2(553.,783.)-4.7*mill.xy).rgb;
   vec3 work=grain(a*vec2(5.8,9.4)).rgb;
   float drip=grain(a*vec2(64.,1.96)+work.bg*.7).x;
   float wound=seamInfo.y;
   float high=smoothstep(.0,1.,seamInfo.x);
   float peeled=1.-smoothstep(.004,.019+salt.g*.031,abs(wound));
   float bright=smoothstep(.57,.93,rough.g+mill.b*.22);
   float lacing=pow(max(.0,drip*.667+salt.b*.445),5.);
   vec3 coat=base*(.642+.31*work.g+.162*mill.b+.163*salt.y+.21*drip);
   coat*=1.-.35*high*(1.-smoothstep(.0,.339,abs(wound)));
   vec3 S=normalize(mix(GN,N,.24)+.201*(salt-.5)+.141*(rough-.5)+.127*(mill-.5));
   vec3 lamp=normalize(vec3(-.98,.97,.467));
   vec3 other=normalize(vec3(.811,.311,.479));
   float g=pow(max(0.,dot(S,normalize(lamp+V))),16.);
   float d=pow(max(0.,dot(S,normalize(other+V))),32.);
   float tight=pow(max(0.,dot(S,normalize(vec3(-.07,.56,.754)+V))),57.);
   float bounce=pow(.5+.5*dot(S,lamp),2.);
   float wetFilm=high*(1.-smoothstep(.0,1.08,p.y-3.24));
   vec3 glint=vec3(1.,.684,.393)*powerOn*(g+.48*tight+.19*bright)+.574*d*vec3(.56,.811,.984);
   lit=coat*(vec3(.145,.183,.242)+vec3(.962,.708,.5)*powerOn*(.223+1.27*bounce));
   lit*=.62+.38*smoothstep(1.62,1.97,p.y);
   lit+=glint*(.116+.235*bright+.39*lacing+.518*wetFilm);
   lit+=vec3(.46,.734,.873)*(wetFilm*(.11*salt.r+.144*bright)*lacing);
   lit+=vec3(.571,.81,.94)*peeled*high*(.27+.53*salt.g);
   lit+=.024*mill.b*work.g;
   vec3 bulb=vec3(81.221,4.091,1.013);
   vec3 rel=bulb-p;
   float fall=powerOn*smoothstep(.236,.787,length(rel))/(1.+2.18*dot(rel,rel));
   vec3 hal=normalize(V+normalize(rel));
   float spec=pow(max(.0,dot(S,hal)),22.);
   lit+=vec3(1.,.56,.223)*fall*(coat*1.84+.118+.32*bright+spec*2.469);
   if(length(rel)<.366)lit*=.447+.39*salt.y;
   // Small beads descend along channels from the folded plate.
   vec2 tube=vec2(a.x*102.,a.y*8.+tick*3.);
   float bead=grain(floor(tube)+.5).g;
   vec2 falloff=fract(tube)-vec2(.48,bead*.43+.305);
   float drop=1.-smoothstep(.09,.32,length(falloff*vec2(1.,3.))+.42*fwidth(p.x)*31.);
   lit+=wetFilm*step(.623,bead)*drop*(.48+glint)*vec3(.601,.673,.711);
   if(kind< -14.5)lit=vec3(.002,.012,.019)+.004*mill;
`

export function shellDamage(group){
 const q=new Kit(),meta=[],loose=[]
 q.reflected=false
 const tears=uniforms.tears.value
 const sectionMask=new Float32Array(16)
 uniforms.sectionMask={value:sectionMask}
 const right=[Math.PI*.5,0,0]
 for(let i=0;i<16;i++){
   const floor=i===10?1.975:1.59
   const {rows,centre:x,length}=openings[i]
   const z=.821,lo=x-length*.5,hi=x+length*.5
   const left=Math.max(lo-.159,X[i+1]+.14),rightEnd=Math.min(hi+.159,X[i]-.14)
   const tall=i>=2&&i<=3,top=tall?deckY(1,center(i))-.192:i<2?4.49:3.89
   if(i===3){
     // Floodlight on a bent iron gooseneck by the frame.
     const bx=left-.516,bz=z+.192,h=4.389
     q.box(left,h+.224,z+.164,.24,.358,.15,iron,IRON)
     q.chain([[left,h+.251,bz],[left-.365,h+.253,bz],[bx,h+.184,bz],[bx,h-.016,bz]],.031,iron,IRON,8)
     q.cyl(bx,h-.062,bz,.195,.147,0x794a2d,GOLD,18,null,.41)
     q.cyl(bx,h-.144,bz,.215,.037,0xae7e4c,GOLD,18)
     q.cyl(bx,h-.167,bz,.155,.056,0xfacd8e,LAMP,14)
     q.ball(bx,h-.307,bz,.116,.167,.116,0xffd599,LAMP,14)
     for(let j=0;j<8;j++){
       let a=j*Math.PI*.25,dx=Math.cos(a),dz=Math.sin(a)
       q.chain([[bx+.163*dx,h-.151,bz+.163*dz],[bx+.146*dx,h-.422,bz+.146*dz],[bx+.085*dx,h-.515,bz+.085*dz]],
        .009,0x916e44,GOLD,6)
     }
     q.torus(bx,h-.337,bz,.157,.008,iron,IRON,[Math.PI/2,0,0],18,5)
     q.cyl(bx,h-.519,bz,.096,.028,0x6a482c,GOLD,12)
   }
   // Each vertex stores its own displacement at full opening. The
   // pressure history supplies the continuously varying interpolation.
   function mark(dy=0,dz=0,offset=1){
     while(meta.length/4<q.buf.length/10)meta.push(i,dy,dz,offset)
   }
   function rivet(xx,y,zz,r=.022,c=iron){
      q.cyl(xx,y,zz,r,.022,c,IRON,7,right,.843)
   }
   function row(a,h,s){
     const load=(1-smooth(.0,.553,h))*a.shape
     const move=.5*s*a.gap*(1-smooth(.0,.51,h))
     const bend=load*(.132-.043*s+.044*Math.sin(a.x*7.)+.023*Math.sin(a.x*27.))
     return [a.x,a.y+s*h,z-.027*(s<0),move,bend,s*h]
   }
   const width=rightEnd-left,c=(left+rightEnd)*.5
   // A dark glimpse into the missing depth of the hull, behind the rip.
   q.box(c,3.09,z-.277,width-.068,.782,.052,0x04111b,-15)
   q.box(c,2.235,z-.029,width,.041,.057,0x552e21,HULL)
   q.box(c,2.226,z+.008,width,.031,.037,0x723723,HULL)
   q.box(c,3.673,z+.009,width,.033,.026,iron,IRON)
   q.box(c,top+.006,z,width+.095,.057,.146,iron,IRON)
   q.box(c,top+.021,z+.073,width+.107,.025,.026,edge,IRON)
   q.box(c,floor+.038,.571,width+.24,.087,.817,iron,IRON)
   q.box(c,floor+.111,z+.024,width,.146,.088,iron,IRON)
   if(tall){
     // The remaining strip of shell is carried by frames from the
     // double bottom up to the orlop beams and their triangular knees.
     const h=top-.069
     q.box(c,h,.192,width+2.313,.179,1.532,iron,IRON)
     q.box(c,h-.122,.215,width+2.385,.076,1.588,edge,IRON)
     q.box(c,h,1.016,width+2.317,.227,.087,grey,IRON)
     for(let u=left-.983;u<rightEnd+1.107;u+=.153)rivet(u,h,1.071,.022,iron)
   }
   for(let sign of [-1,1]){
     let xx=sign<0?left:rightEnd
     q.box(xx,(floor+top)*.5,z-.018,.164,top-floor,.141,iron,IRON)
     q.box(xx,(floor+top)*.5,z+.091,.071,top-floor,.197,0x514943,IRON)
     q.box(xx,(floor+top)*.5,z+.202,.136,top-floor,.035,0x6b6053,IRON)
     const limit=sign<0?Math.max(X[i+1]+.216,-122.31):Math.min(X[i]-.216,128.78)
     const end=sign<0?Math.max(xx-.604,limit):Math.min(xx+.604,limit)
     if(tall){
       q.box(xx,top-.115,-.517,.159,.381,3.111,iron,IRON)
       q.box(xx,top-.287,-.517,.251,.075,3.199,edge,IRON)
       for(let xx2 of [xx-.046,xx+.046]){
         q.quad([xx2,top-.239,-.456],[xx2,top-.239,.825],[xx2,top-1.655,.825],[xx2,top-1.598,.712],iron,IRON)
       }
       q.rod([xx,top-.313,-.487],[xx,top-1.615,.748],.083,grey,IRON,6)
       for(let off of [.011,.076]){
         q.quad([xx,top-.172,z+off],[xx+1.062*sign,top-.172,z+off],[xx+1.062*sign,top-.269,z+off],[xx,top-1.24,z+off],iron,IRON)
       }
       q.rod([xx,top-1.239,z+.043],[xx+1.062*sign,top-.27,z+.043],.053,edge,IRON,5)
       for(let j=1;j<7;j++){
         const ax=xx+.127*j*sign
         rivet(ax,top-.323,z+.085)
         if(j<6)rivet(ax,top-1.103+j*.12,z+.085,.021,grey)
       }
     }else{
       const run=Math.min(Math.abs(limit-xx),1.428)
       const a=xx+sign*run
       // Scalloped returns meet the cut edge of the lower strake.
       for(let off of [-.037,.025]){
         q.quad([xx,2.246,z+off],[a,2.246,z+off],[a,2.557,z+off],[xx,top-.314,z+off],grey,IRON)
         q.quad([xx,floor,z+off],[a,floor,z+off],[a,2.246,z+off],[xx,2.246,z+off],oxide,IRON)
       }
       q.rod([xx,top-.286,z],[a,2.56,z],.058,grey,IRON,5)
       q.box(a,(floor+2.556)*.5,z,.097,2.556-floor,.211,iron,IRON)
       if(run>.2){
         q.box((xx+a)*.5,2.241,z+.035,run,.071,.089,iron,IRON)
         for(let off=.141;off<run-.111;off+=.163)rivet(xx+sign*off,2.334,z+.043,.023,iron)
       }
     }
     q.box((xx+end)*.5,floor+.064,.748,Math.abs(xx-end)+.105,.071,.514,iron,IRON)
     for(let off of [-.023,.023]){
       const a=z+off
       q.quad([xx,floor+.067,a],[end,floor+.067,a],[end,floor+.149,a],[xx,floor+.931,a],grey,IRON)
     }
     q.rod([xx,floor+.931,z],[end,floor+.149,z],.05,iron,IRON,5)
     for(let j=0;j<Math.floor((top-floor)/.166);j++)rivet(xx,floor+.165+j*.166,z+.224,.026,grey)
     for(let k=1;k<=3&&k*.153<Math.abs(xx-end);k++){
       q.cyl(xx+.153*k*sign,floor+.134,z+.142,.041,.071,0x7e6854,GOLD,6)
     }
   }
   for(let j=0,n=Math.floor(width/.144);j<n;j++){
     const a=left+width*(j+.5)/n
     rivet(a,floor+.124,z+.078)
     rivet(a,2.178,z-.015,.021,oxide)
     rivet(a,3.742,z+.013,.022,grey)
   }
   if(tall){
     for(let y of [4.86,5.93,6.955]){
       q.box(c,y-.041,z+.026,width,.046,.066,grey,IRON)
       for(let u=left+.146;u<rightEnd-.081;u+=.156)rivet(u,y+.026,z+.019,.025,iron)
     }
   }
   mark()
   function face(a,b,c,d,col,kind=HULL){
     q.quad(...[a,b,c,d].map(v=>v.slice(0,3)),col,kind)
     for(let v of [a,b,c,d])meta.push(i,...v.slice(3))
   }
   const full=[{x:left,y:rows[0].y,shape:0,gap:0},...rows,{x:rightEnd,y:rows.at(-1).y,shape:0,gap:0}]
   for(let s of [-1,1]){
     let prev=null
     for(let a of full){
       const ends=[.0,.023,.117,.232,.371,.523].map(h=>row(a,h,s))
       const last=ends[0]
       ends.push([a.x,s>0?top:floor,last[2],0,0,s])
       const lip=last.slice()
       lip[2]-=.052;lip[4]+=.009*a.shape;lip[5]=0.
       ends.unshift(lip)
       if(prev)for(let j=1;j<ends.length;j++){
          face(prev[j-1],ends[j-1],ends[j],prev[j],j===1?edge:s>0?grey:oxide,j===1?IRON:HULL)
       }
       prev=ends
     }
     for(let j=3;j<rows.length-3;j+=4){
       const a=rows[j],p=row(a,.074,s)
       q.cyl(p[0],p[1],p[2]+.008,.031,.016,0x0c0909,-15,7,right)
       mark(p[3],p[4],p[5])
       if(j%3===0&&a.shape>.34)loose.push(rivetTrack(i,j,s,p))
       else{
         rivet(p[0],p[1],p[2]+.023,.034,s>0?iron:0x703528)
         mark(p[3],p[4],p[5])
       }
     }
   }
 }
 let vs=vertexShader.replace('p=position;',`
   int bay=int(damage.x+.5);
   float f=tears[bay];
   seamInfo=vec2(f,damage.w);
   p=position+vec3(.069*f*damage.y,f*damage.y,f*damage.z);
 `).replace('projectionMatrix*viewMatrix*vec4(w,1.);','sectionMask[bay]>.5?projectionMatrix*viewMatrix*vec4(w,1.):vec4(2.,2.,2.,1.);')
 vs='varying vec2 seamInfo;attribute vec4 damage;uniform float sectionMask[16],tears[16];\n'+vs
 const fs='varying vec2 seamInfo;\n'+fragmentShader.replace('lit=exterior(N,V,kind,base,xy,key,rim,powerOn);',finish)
 const mesh=q.mesh(group,new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,defines:{SPINE:1}}))
 mesh.geometry.setAttribute('damage',new T.BufferAttribute(new Float32Array(meta),4))
 behindShell(mesh)
 strips(mesh)
 const move=heads(group,loose)
 return s=>{
   mesh.visible=uniforms.reveal.value<129
   for(let i=0;i<16;i++){
     const failed=s.mask>>i&1
     tears[i]=failed?aperture(i,s.seconds,s.sim.plan):0
     uniforms.contactTimes.value[i]=s.sim.plan.hit[i]
     uniforms.fracture.value[i]=s.sim.plan.duration[i]
     // Retain the skin at the close inspection point, including on
     // a clean pass. Elsewhere open undamaged bays to the viewer.
     sectionMask[i]=failed||i===3?1:0
   }
   move(s)
 }
}
