import {PI,half,tau,cos,sin,place,radial,beam,block,face,turn,finish,WOOD,CARVE,TRIM,IRON,PAVING} from './mesh.js'
import {foot} from './survey.js'

// Interior framing of the conical roof, after the art department's
// Dumbledore's Tower sections. Twenty-four radial principals, curved braces,
// diminishing rings and close boarding sit inside the weathering surface.
export function rafters(){
 place(838,0,733,0,()=>{
  const R=y=>46.1-(y-188)*.343
  function beamRing(y,r,w,d,m,n=48){
   const pos=i=>[cos(tau*i/n)*r,y,sin(tau*i/n)*r]
   for(let i=0;i<n;i++)beam(pos(i),pos(i+1),w,d,m)
  }
  function rib(y,r,A,Y,X,B,n=12,d=.82){
   let p=[0,y,r]
   for(let i=1;i<=n;i++){
    let a=i*half/n
    let q=[0,y+(Y-y)*sin(a),r-(r-X)*(1-cos(a))]
    beam(p,q,d*A,d*B,WOOD,1.31);p=q
   }
  }
  radial(24,0,(j,a)=>{
   beam([0,188,46.1],[0,321,1.06],.89,1.21,WOOD)
   block(0,172,41,1.19,16.45,1.47,WOOD)
   beam([0,172,40.53],[0,188,0],1.06,1.18,WOOD)
   rib(176.3,40.87,1.12,188,.31,1.13)
   for(let k=0;k<6;k++){
    const y=188.2+k*19.2,r=R(y)
    beam([0,y,0],[0,y,r],.86,1.01,WOOD,1.22)
    if(j%3===0){
     beam([0,y,r-.42],[0,y+19.2,1.27],.86,.91,WOOD)
     if(r>20)beam([0,y,1.41],[0,y+19.2,r-7.2],.67,.88,WOOD)
    }
    const X=sin(PI/12)*(r-6.61),Z=cos(PI/12)*(r-6.61)
    beam([0,y,r],[X,y+19.2,Z],.48,.59,WOOD)
   }
   for(let i=0;i<4;i++){
    const t=i*PI/48
    beam([sin(t)*46.87,188.54,cos(t)*46.87],[sin(t)*2.38,319,cos(t)*2.38],.229,.46,WOOD,.86)
   }
  })
  turn(0,186.82,0,1.51,.41,137.8,WOOD,16)
  for(let i=0;i<7;i++){
   let y=188.2+i*19.2,r=R(y)
   beamRing(y,r,.87,.98,WOOD)
   turn(0,y-.7,0,1.67-i*.127,1.67-i*.127,1.4,IRON,12)
   if(i<5)beamRing(y+9.6,r-3.33,.43,.68,WOOD)
  }
  for(let j=0;j<49;j++){
   let y=188.92+2.58*j,r=R(y)+1.26
   beamRing(y,r,.21,.29,WOOD)
  }
  for(let h of [176.08,182.34,185.71,187.74])beamRing(h,41.4,1.58,1.39,WOOD)
  // Passageways encircling the double well. Their inside limit follows the
  // rectangular shaft, the outside follows the cylindrical drum.
  const points=[0,PI*.5,PI,PI*1.5]
  for(let i=0;i<64;i++)points.push(tau*(i+.39)/64)
  for(let s of [-1,1])for(let k of [-1,1])points.push((tau+Math.atan2(k*14.21,s*32.29))%tau)
  points.sort((a,b)=>a-b)
  function radialPoint(a,y,outer){
   const r=outer?(y>157?44.69:39.63):Math.min(32.29/Math.abs(cos(a)),14.21/Math.abs(sin(a)))
   return [r*cos(a),y,r*sin(a)]
  }
  for(let i=-1;i<=19;i++){
   const y=i*10*foot
   for(let j=0;j<points.length;j++){
    const a=points[j],b=points[(j+1)%points.length]
    face(radialPoint(a,y,false),radialPoint(a,y,true),radialPoint(b,y,true),radialPoint(b,y,false),PAVING)
    face(radialPoint(a,y-.67,false),radialPoint(a,y-.67,true),radialPoint(b,y-.67,true),radialPoint(b,y-.67,false),TRIM,.62)
    face(radialPoint(a,y-.67,false),radialPoint(a,y,false),radialPoint(b,y,false),radialPoint(b,y-.67,false),TRIM)
   }
   radial(12,38.23,()=>{
    block(0,y,-.07,1.16,8.63,1.86,TRIM)
    block(0,y+7.29,-.57,1.51,.68,2.94,CARVE)
   })
  }
  turn(0,-10.37,0,39.61,39.61,.46,TRIM,72)
 })
 finish('Staircase Tower · ring walks and structural roof trusses','framing')
}
