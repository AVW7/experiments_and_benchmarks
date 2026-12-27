import * as T from 'three'
import {Kit,uniforms,rng} from './kit.js'
import {WL,smooth} from './plan.js'
import {sizes} from './launch.js'

// Anonymous seated silhouettes for the boats and lifejackets on the sea.
// They share the rigid transforms and wave field of the visible craft.
// These representative groups do not model the fate of individuals.
function torso(q,r,afloat){
 const fabric=[0x27212a,0x18222c,0x453c3e,0x34313b,0x292526][Math.floor(r()*5)]
 const cork=r()<.64?0xd9cdb2:0xb2b2a5
 const height=r()*.121+.833
 const head=height-.103
 const lean=.108*(r()-.5)
 q.cyl(0,.353,0,.165,.54,fabric,0,7,null,1.26,.71)
 q.ball(0,.56,.004,.219,.131,.148,fabric,0,7)
 const belted=afloat||r()<.72
 if(belted){
   q.cyl(0,.539,.002,.217,.267,cork,1,8,null,.88,.76)
   q.cyl(0,.468,.002,.226,.037,0x62574b,0,8,null,.99,.76)
 }
 for(const sign of [-1,1]){
   if(belted)q.box(.126*sign,.618,.003,.096,.114,.243,cork,1,[.12,0,sign*-.21])
   const a=[.195*sign,.561,0],b=[.228*sign,afloat?.491:.295,.063]
   q.rod(a,b,.067,fabric,0,5,.9)
   if(!afloat)q.rod(b,[sign*.114,.223,.246],.061,fabric,0,5,.83)
 }
 q.cyl(lean*.5,.667,.013,.077,.146,fabric,0,6)
 q.ball(lean,head,.026,.106,.14,.117,0x786152,0,8)
 q.ball(lean,head+.035,-.008,.116,.125,.123,0x201e22,0,8)
 if(!afloat||r()<.24){
   const brim=r()<.28
   q.cyl(lean,head+.094,.012,brim?.119:.111,brim?.122:.078,fabric,0,8,null,.91)
   q.cyl(lean,head+.052,.035,brim?.179:.126,.024,fabric,0,9)
 }
}
function seated(type){
 const q=new Kit(),r=rng(2847+type*174),[l,b,h]=sizes[type]
 for(let j=-3;j<=3;j++){
   const u=j*.218
   const lanes=Math.abs(j)===3?[0]:type===0&&Math.abs(j)<2?[-.51,0,.51]:[-.305,.305]
   for(const z of lanes){
     if(r()<.087)continue
     const s=.904+.124*r()
     q.local(l*.5*u,.744*h+.165*u*u+.021,z,[.022+.066*r(),Math.PI*(r()<.5?.5:-.5)+.71*(r()-.5),0],()=>{
       q.ball(0,.105,0,.165,.114,.141,0x181e2b,0,7)
       torso(q,r,false)
     },s)
   }
 }
 return q
}
const vertexShader=`
 attribute vec4 tint;
 attribute float visibility;
 varying vec3 albedo,N,P;
 varying float amount;
 void main(){
   vec4 w=instanceMatrix*vec4(position,1.);
   P=w.xyz;
   albedo=tint.rgb;
   N=mat3(instanceMatrix)*normal;
   amount=visibility;
   gl_Position=projectionMatrix*viewMatrix*w;
 }`
const fragmentShader=`
 varying vec3 albedo,N,P;
 varying float amount;
 uniform float mirror,power,seaLevel;
 uniform sampler2D grainMap;
 void main(){
   if(amount<.999&&amount<texture2D(grainMap,gl_FragCoord.xy/256.).r)discard;
   #ifdef AFLOAT
   if(P.y<seaLevel-.008)discard;
   #endif
   vec3 v=normalize(cameraPosition-P),n=normalize(N);
   float sky=.45+.55*n.y;
   float edge=pow(1.-abs(dot(v,n)),2.)*max(0.,n.y+.24);
   float moon=max(0.,dot(n,normalize(vec3(-.49,.77,-.53))));
   float cabin=power*max(0.,dot(n,normalize(vec3(.26,.57,-sign(P.z)))));
   vec3 light=vec3( .084,.131,.206)*(.61*sky+.91*moon+.401)+vec3(.46,.268,.113)*cabin;
   vec3 color=albedo*light+vec3(.211,.297,.401)*edge*(.47+.46*moon);
   #ifdef AFLOAT
   color*=1.81;
   #endif
   gl_FragColor=vec4(color,1.);
 }`

export function driftSites(){
 const r=rng(19120415),sites=[]
 for(let j=0;j<440;j++){
   const bank=j%4,x=(bank===0?14:bank===1?-23:bank===2?32:-54)+(r()-.5)*37
   const z=(r()<.31?-1:1)*(20+23*r())
   if(sites.some(p=>(p.x-x)**2+(p.z-z)**2<2.15**2))continue
   sites.push({x,z,phase:r()*Math.PI*2,turn:r()*Math.PI*2,at:89+17*r()+Math.max(0,-x)*.084})
   if(sites.length===120)break
 }
 return sites
}
export function drift(p,s){
 const t=s.t,a=p.phase+t*.41
 const x=p.x+.34*Math.cos(a*.69),z=p.z+.26*Math.sin(a*.83)
 const y=WL+(s.swell?.(x,z)??0)+.019*Math.sin(a*2.51)
 return {x,y,z,turn:p.turn+.18*Math.sin(a*.6),roll:.067*Math.cos(a),show:smooth(p.at,p.at+1.87,s.railTime??t)}
}
export function silhouettes(scene){
 const sites=driftSites(),r=rng(26173),p=new T.Object3D()
 function mesh(q,n,afloat){
   const m=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,defines:afloat?{AFLOAT:1}:{},side:T.DoubleSide})
   const geo=q.mesh(new T.Group(),m).geometry
   geo.setAttribute('visibility',new T.InstancedBufferAttribute(new Float32Array(n),1).setUsage(T.DynamicDrawUsage))
   const row=new T.InstancedMesh(geo,m,n)
   row.instanceMatrix.setUsage(T.DynamicDrawUsage)
   row.frustumCulled=false;row.layers.enable(1)
   scene.add(row)
   return row
 }
 const seats=[0,1,2].map(type=>mesh(seated(type),type===0?14:type===1?2:4,false))
 const atSea=[0,1,2].map(()=>{
   const q=new Kit();torso(q,r,true)
   return mesh(q,sites.length,true)
 })
 const all=[...seats,...atSea]
 function add(row,transform,alpha){
   if(alpha<=.001)return
   row.geometry.attributes.visibility.setX(row.count,alpha)
   row.setMatrixAt(row.count++,transform)
 }
 let enabled=false
 return {
   reset(s){enabled=s.historical&&!s.edit&&!s.inspecting&&s.sim.sunk;for(const m of all)m.count=0},
   board(b,pose,cover,tau,distance){
     if(!enabled||b.j===9)return
     add(seats[b.type],pose,cover*smooth(-6.56,-5.36,tau)*smooth(6,12,distance))
   },
   draw(s,camera){
     if(enabled&&(s.railTime??s.t)>89&&camera.position.y>WL){
       const show=smooth(-60,95,uniforms.reveal.value)
       for(let i=0;i<sites.length;i++){
         const a=drift(sites[i],s)
         if(!a.show)continue
         p.position.set(a.x,a.y-.557,a.z)
         const fade=show*a.show*smooth(9,19,camera.position.distanceTo(p.position))
         if(fade<=.001)continue
         p.rotation.set(.052,a.turn,a.roll,'YXZ')
         p.updateMatrix()
         add(atSea[i%3],p.matrix,fade)
       }
     }
     for(const m of all){
       m.visible=m.count>0
       if(m.visible)m.geometry.attributes.visibility.needsUpdate=m.instanceMatrix.needsUpdate=true
     }
   }
 }
}
