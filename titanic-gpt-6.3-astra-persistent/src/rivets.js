import * as T from 'three'
import {behindShell} from './skin-mask.js'
import {Kit,uniforms,rng} from './kit.js'
import {vertexShader,fragmentShader,IRON} from './paint.js'
import {aperture,hitAt,fractureTime} from './contact.js'
import {clamp,smooth} from './plan.js'
import {margins} from './runout.js'

// Sample the release on the same pressure ramp as the seam, then use
// short ballistic arcs between floor contacts. Retain the last pose on
// deck. This is a local effect and exerts no force on the ship.
export function rivetTrack(i,row,s,p){
 const {lo,hi,floor}=margins[i]
 const rn=rng(2037+row*15485863+i*487+s*811)
 const phase=.29+.36*rn()-.086*Math.sin(row*3.47)
 const time=plan=>hitAt(i,plan)+fractureTime(i,plan)*phase
 const vz=.61+.7*rn(),vx=-.24-1.111*rn(),vy=rn()*2.55-.72
 const r=.034,g=9.81,rest=floor+r
 const release=smooth(0,1,phase)
 const x=p[0]+.069*p[3]*release,y=p[1]+p[3]*release,z=p[2]+.023+p[4]*release
 const k=vy*vy+2*g*(y-rest),speed=Math.sqrt(k)
 const first=(vy+speed)/g
 const bounce=.23+.172*rn()
 const second=first+2*speed*bounce/g,end=second+2*speed*bounce*bounce/g
 const sign=rn()>.5?1:-1,spin=(11+rn()*23)*sign
 return {i,time,first,end,
   at(t,open=true,plan){
     const dt=open?t-time(plan):-1
     if(dt<=0){
       const f=open?aperture(i,t,plan):0
       return [p[0]+.069*p[3]*f,p[1]+p[3]*f,p[2]+.023+p[4]*f,0,0]
     }
     const u=clamp(dt,0,end),a=Math.min(first,u)
     const b=clamp(u-first,0,second-first),c=Math.max(0,u-second)
     const h=y+vy*a-.5*g*a*a + b*(speed*bounce-.5*g*b)+c*(speed*bounce*bounce-.5*g*c)
     const travel=a+.492*b+.203*c
     return [clamp(x+vx*travel,lo+.08,hi-.08),Math.max(rest,h),Math.min(z+vz*travel,2.193),spin*travel,spin*.521*travel]
   }}
}

export function heads(group,paths){
 const q=new Kit(),axis=[Math.PI/2,0,0]
 q.cyl(0,0,0,.034,.024,0x956953,IRON,10,axis,.821)
 q.cyl(0,0,-.021,.016,.021,0x50382d,IRON,8,axis)
 q.cyl(0,0,.013,.022,.006,0xbc9174,IRON,9,axis,.647)
 const vs=vertexShader.replace('p=position;','p=(instanceMatrix*vec4(position,1.)).xyz;').replace('mat3(modelMatrix)*normal','mat3(modelMatrix*instanceMatrix)*normal')
 const mat=new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader,side:T.DoubleSide,defines:{SPINE:1}})
 const mesh=new T.InstancedMesh(q.mesh(new T.Group(),mat).geometry,mat,paths.length)
 behindShell(mesh)
 group.add(mesh)
 mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const m=new T.Matrix4(),rot=new T.Euler()
 return s=>{
   const mask=uniforms.sectionMask.value
   const eye=uniforms.hullEye.value
   let n=0
   if(eye.z>-.2&&uniforms.reveal.value<129){
     for(const path of paths){
       if(!mask[path.i])continue
       const [x,y,z,ax,ay]=path.at(s.seconds,s.mask>>path.i&1,s.sim.plan)
       if(x<uniforms.innerCut.value-.1||x>uniforms.endCut.value+.1)continue
       m.makeRotationFromEuler(rot.set(ax,ay,0)).setPosition(x,y,z)
       mesh.setMatrixAt(n++,m)
     }
   }
   mesh.visible=n>0
   mesh.count=n
   if(n)mesh.instanceMatrix.needsUpdate=true
 }
}
