import * as T from 'three'
import {Kit,uniforms} from './kit.js'
import {silhouettes} from './silhouettes.js'
import {boatWater} from './boat-water.js'
import {fleet,schedule,launch,sizes} from './launch.js'
import {smooth,WL,X} from './plan.js'
import {vertexShader,fragmentShader,GOLD,IRON,TEAK,BOAT,CANVAS,CABLE} from './paint.js'

const milk=0xede3c9,timber=0xae7444,tar=0x29303a,canvas=0xb7a782,
 copper=0xa36739,inside=0xc1a276,rope=0xa39071
const signs=[-1,1],R=Math.PI/2
function clinker(q,type,fine=false){
 const [len,beam,depth]=sizes[type],b=beam*.5,l=len*.5
 const plank=(u,v,s,d=0)=>{
   let taper=Math.max(0,1-Math.pow(Math.abs(u),2.53))
   let bow=1-.08*(1-v)
   let side=b*taper*(.23+.77*Math.sqrt(v))+.047+d
   return [u*l*bow,depth*v+.181*u*u,s*side]
 }
 for(let s of signs){
   for(let j=0;j<16;j++){
    let u=j/8-1,k=u+.125
    let co=type===2?0xcabc9d:milk
    for(let n=0;n<7;n++){
      let v=n/7,t=(n+1)/7
      let f=(a,v)=>plank(a,v,s)
      q.quad(f(u,v),f(k,v),f(k,t),f(u,t),n===0?0x686050:n%2?co:0xdccfb8,BOAT)
    }
    let a=plank(u,1,s),bb=plank(k,1,s)
    q.rod(a,bb,.060,timber,TEAK,5)
    q.quad(a,bb,plank(k,1,s,-.095),plank(u,1,s,-.095),inside,TEAK)
    let baseA=plank(u,0,s),baseB=plank(k,0,s)
    q.quad(baseA,baseB,[baseB[0],baseB[1],0],[baseA[0],baseA[1],0],tar,IRON)
    if(fine&&j%2===0){
      // Manila life line hanging from eyes below the gunwale.
      const step=t=>{
         let sag=4*t*(1-t)
         let pt=plank(u+.25*t,.978,s,.045)
         pt[1]-=.248*sag;pt[2]+=.04*sag*s
         return pt
      }
      let c=step(0)
      q.ball(...c,.038,.046,.032,tar,IRON,5)
      for(let k=1;k<=6;k++){
        let next=step(k/6)
        q.rod(c,next,.0145,rope,CABLE,4);c=next
      }
    }
    if(fine&&j>0)q.rod(plank(u,.21,s,-.025),plank(u,.971,s,-.063),.035,inside,TEAK,4)
   }
 }
 q.box(0,.126,0,len*.783,.185,.65,timber,TEAK)
 for(let j=-3;j<=3;j++){
   let u=j*.218,z=plank((Math.abs(u)+.032)/.979,.742,1)[2]
   let ty=.744*depth+.165*u*u
   q.box(l*u,ty,0,.237,.061,z*1.962,inside,TEAK)
   if(fine)for(let s of signs){
     const wall=plank(u/.976,.778,s,-.035)
     q.rod([l*u,ty+.016,s*(z-.138)],wall,.024,tar,IRON,4)
     if(type===0&&j%2===0){
       // Copper air tanks sit beneath a thwart, inside even the narrow
       // floor section of the flaring strakes.
       const edge=plank((Math.abs(u)+.041)/.92,.259,1,-.182)[2]
       q.box(l*u,depth*.507+u*u*.169,edge*s,.224,.401*depth,.213,copper,GOLD)
     }
   }
 }
 if(fine&&type!==2){
   const height=.744*depth+.087
   for(let i=0;i<4;i++){
     const z=(i-1.5)*.093,h=height+.022*(i%2),offset=i*.08
     q.rod([-.555*l+offset,h,z],[.321*l+offset,h,z],.029,i%2?inside:timber,TEAK,7,1.21)
     q.cyl(-.523*l+offset,h,z,.033,.281,inside,TEAK,6,[0,0,R])
     q.ball(.389*l+offset,h,z,.482,.015,.057,i%2?timber:inside,TEAK,9,[.71,0,0])
   }
   for(let j of signs){
     for(let n=0;n<3;n++)q.cyl(j*l*.183+.018*n,height+.012,0,.066,.018,rope,CABLE,10,[0,0,R],1,3.28)
   }
   // The sail bag is supported on the forward thwart.
   q.local(-.676*l,.744*depth+.278,.01,[0,.064,0],()=>{
     q.ball(0,0,0,.289,.185,.48,canvas,CANVAS,10)
     for(let s of signs){
       q.ball(0,.01,s*.318,.241,.153,.164,canvas,CANVAS,7)
       q.chain(Array.from({length:13},(_,i)=>[.279*Math.cos(i*Math.PI/6),.181*Math.sin(i*Math.PI/6),s*.176]),.0125,rope,CABLE,4)
       q.ball(0,.16,s*.176,.044,.049,.04,rope,CABLE,5)
     }
   })
 }
 for(let j of signs){
   q.rod([j*l*.915,.19,0],[j*l,depth+.294,0],.07,timber,TEAK)
   if(!fine)continue
   let px=j*l*.812,py=.877*depth
   q.rod([px,py,-.156],[px,py,.156],.051,tar,IRON)
   for(let s of signs)q.rod([px,py,.107*s],[px,depth*.226,0],.021,tar,IRON,4)
   q.ball(px,py+.076,0,.081,.141,.057,timber,TEAK,9)
   q.torus(px,py+.076,0,.079,.014,tar,IRON,null,11,4)
 }
}
function arm(q){
 const curve=[[0,0,0],[0,1.54,-.045],[0,2.61,-.25],[0,3.394,-.79],[0,3.78,-1.45],[0,3.79,-1.98]]
 for(let j=1;j<curve.length;j++)q.rod(curve[j-1],curve[j],.149-j*.011,milk,0,6,.89)
 q.rod([0,.09,-.36],[0,2.44,-.388],.056,milk)
 q.rod([0,.54,-.04],[0,3.79,-1.98],.027,tar,CABLE,4)
 q.rod([0,2.447,-.388],[0,3.79,-1.98],.035,milk)
 q.cyl(0,3.734,-1.98,.138,.235,tar,IRON,9,[0,0,R])
 for(let j=0;j<3;j++)q.rod([0,2.73+.25*j,-.476],[0,2.73+.25*j,-1.37-.153*j],.042,milk,0,4)
}
function set(q,parent,n){
 const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,defines:{CRAFT:1},side:T.DoubleSide})
 const o=q.mesh(new T.Group(),mat),m=new T.InstancedMesh(o.geometry,mat,n)
 m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 m.geometry.setAttribute('coverage',new T.InstancedBufferAttribute(new Float32Array(n),1).setUsage(T.DynamicDrawUsage))
 m.layers.enable(1);parent.add(m)
 return m
}
const v=(...p)=>new T.Vector3(...p)
const unit=v(0,1,0)
export function boats(group){
 const scene=group.parent
 let rail=new Kit(),davits=new Kit(),falls=new Kit()
 arm(davits)
 for(let d of signs)falls.cyl(d*.046,0,0,.021,1,0x726043,CABLE,5)
 const arms=set(davits,scene,32),lines=set(falls,scene,40)
 const shapes=[false,true].flatMap(fine=>sizes.map((a,type)=>{
  const q=new Kit();clinker(q,type,fine)
  return set(q,scene,type===0?14:type===1?2:4)
 }))
 const list=fleet()
 for(let {x,y,z,s,j,type} of list){
   if(j<8)for(let d of signs){
    const u=x+sizes[type][0]*.406*d
    rail.cyl(u,y+.28,s*13.52,.208,.547,milk,0,9)
    rail.box(u,y+.13,s*12.922,.29,.255,1.82,tar,IRON)
    rail.rod([u,y+.139,s*12.14],[u,y+.723,s*13.49],.066,milk)
   }
   if(j!==0)for(let d of signs){
     let bottom=y+(j===9?3.713:0)
     if(j===9){
       rail.box(x+2.46*d,bottom-.337,z,.20,.829,2.21,timber,TEAK)
       rail.box(x+2.46*d,bottom-.661,z,.31,.16,2.5,tar,IRON)
     }
     rail.box(x+2.46*d,bottom+.24,z,.193,.402,2.21,tar,IRON)
     for(let e of signs)rail.box(x+2.46*d,bottom+.459,z+.8*e,.22,.389,.265,timber,TEAK)
   }
 }
 rail.mesh(group)
 const temp=new T.Object3D(),hook=v(),origin=v(),bottom=v(),dir=v(),scale=v(1,1,1),a=new T.Matrix4(),rotation=new T.Quaternion()
 const people=silhouettes(scene),water=boatWater(scene),local=v(),proj=v(),inverse=new T.Matrix4()
 let lastSim
 function instance(m,matrix,cover=1){
   m.geometry.attributes.coverage.setX(m.count,cover)
   m.setMatrixAt(m.count++,matrix)
 }
 function fall(from,to,cover){
   dir.subVectors(to,from)
   let len=dir.length()
   if(len<.015)return
   rotation.setFromUnitVectors(unit,dir.normalize())
   a.compose(dir.addVectors(from,to).multiplyScalar(.5),rotation,scale.set(1,len,1))
   instance(lines,a,cover)
 }
 function visiblePart(eye,keel){
   const lo=uniforms.reveal.value,hi=uniforms.endCut.value
   if(!eye||eye.z<-.3||keel.z<0||lo>=hi)return 1
   local.copy(keel).applyMatrix4(inverse)
   if(local.y>28)return 1
   // When the lens passes through open water on the near side, clip
   // launches with the missing half of the sea. This also covers a
   // camera crossing a boat's keel plane as the crane moves in.
   const near=smooth(155,90,uniforms.viewRadius.value)
   const band=near*smooth(lo-6,lo+1,local.x)*smooth(hi+6,hi-1,local.x)
   let blocking=0
   if(eye.z>keel.z+.01){
     proj.copy(eye).lerp(keel,eye.z/(eye.z-keel.z)).applyMatrix4(inverse)
     const inCut=smooth(lo-4,lo+3,proj.x)*smooth(hi+4,hi-3,proj.x)
     blocking=inCut*smooth(-2.4,.3,proj.y)*smooth(30,26,proj.y)
   }
   return 1-Math.max(band,blocking)*smooth(28,24,local.y)
 }
 return (state,camera)=>{
   people.reset(state);water.reset();inverse.copy(group.matrixWorld).invert()
   const all=[...shapes,lines,arms]
   for(let m of all)m.count=0
   if(state.sim!==lastSim){schedule(list,state);lastSim=state.sim}
   for(let b of list){
     const {x,y,s:side,j,type}=b
     const {px,py,pz,pitch,yaw,roll,arm,tau}=launch(b,state)
     temp.position.set(px,py,pz)
     temp.rotation.set(roll,yaw,pitch,'ZYX')
     temp.updateMatrix()
     if(state.contact){
       temp.matrix.premultiply(uniforms.helmsman.value)
       temp.position.setFromMatrixPosition(temp.matrix)
     }
     if(state.aft)inverse.copy(x<X[10]?group.aft.matrixWorld:group.matrixWorld).invert()
     const cover=visiblePart(camera?.position,temp.position)
     const detail=camera&&temp.position.distanceToSquared(camera.position)<64**2
     if(cover>.0005){
       instance(shapes[detail?3+type:type],temp.matrix,cover)
       people.board(b,temp.matrix,cover,tau,camera?.position.distanceTo(temp.position)??Infinity)
     }
     if(py<WL+.132&&cover>.001)water.float(px,pz,yaw,sizes[type],cover*smooth(WL+.132,WL-.246,py),tau,py+b.draft-WL,pitch,roll)
     if(j===9)continue
     // After the cutters land, take up the lines, swing inboard and
     // attach the same two blocks to the next boat at that station.
     const swap=j===0?state.t-b.fold.at:-Infinity
     if(j===0&&swap>=-5.77||j===8&&tau< -5.77)continue
     const rotation=arm*(1-smooth(-6.664,-5.77,swap))
     for(let e of signs){
       const offset=e*sizes[j===8?1:type][0]*.406
       origin.set((j===8?65.67:x)+offset,y+.28,side*13.52)
       a.makeRotationX(rotation)
       if(side<0)a.scale(scale.set(1,1,-1))
       a.setPosition(origin).premultiply(state.aft&&x<X[10]?group.aft.matrixWorld:group.matrixWorld)
       instance(arms,a)
       hook.set(0,3.742,-1.98).applyMatrix4(a)
       bottom.set(offset,sizes[type][2]*.877,0).applyMatrix4(temp.matrix)
       if(tau>0){
         bottom.x=hook.x;bottom.z=hook.z
         bottom.lerp(hook,smooth(0,1.088,tau))
       }
       if(j===8)bottom.lerp(hook,1-smooth(-5.77,-5.353,tau))
       fall(hook,bottom,cover)
     }
   }
   water.done();people.draw(state,camera)
   for(let m of all){m.geometry.attributes.coverage.needsUpdate=true;m.instanceMatrix.needsUpdate=true;m.visible=m.count>0;if(m.count)m.computeBoundingSphere()}
 }
}
