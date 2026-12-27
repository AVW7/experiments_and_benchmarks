import * as T from 'three'
import {rng} from './kit.js'

// Sixteen miniature light wells behind exterior glass. The colour
// channels carry painted wall and lamp radiance. Drapes and catch lights
// on the nearer pane have a different parallax in the fragment shader.
export function lightWells(){
 const canvas=document.createElement('canvas')
 const side=192
 canvas.width=canvas.height=4*side
 const c=canvas.getContext('2d'),rnd=rng(9581)
 const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const shape=(color,points)=>{
   c.beginPath();c.moveTo(...points[0])
   for(let i=1;i<points.length;i++)c.lineTo(...points[i])
   c.closePath();c.fillStyle=color;c.fill()
 }
 function halo(x,y,r,center,edge){
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,center);g.addColorStop(1,edge)
   fill(g,x-r,y-r,2*r,2*r)
 }
 for(let i=0;i<16;i++){
   c.save()
   c.translate((i%4)*side,(i>>2)*side)
   c.beginPath();c.rect(0,0,side,side);c.clip()
   const y=82+27*rnd(),x=56+81*rnd()
   fill(['#753f20','#9a633e','#7c5134','#9d6542','#b07746'][i%5],0,0,side,side)
   for(let j=0;j<6;j++){
     const a=j*36-9
     fill('#58341d',a,0,3,192);fill('#ffd78b',a+2,0,1,192)
     fill('#91603c',a+6,29,24,85);fill('#644227',a+7,31,22,81)
     fill('#956641',a+8,33,20,77)
     for(let p=0;p<6;p++)fill('#ffe1c910',a+9+p*3,33,1,76)
   }
   fill('#ffdb98',0,17,side,3)
   fill('#3f2316',0,21,side,4)
   for(let k=0;k<4;k++)fill('#ffdc94',0,117+k*2,side,1)
   fill('#3b2115',0,125,side,67)
   if(i%4!==3){
     let l=x>98?18:120
     fill('#311b11',l,52,53,42);fill('#d89851',l+2,54,49,38)
     fill('#784727',l+4,56,45,34);fill('#f7be6e',l+6,58,41,30)
     fill('#71676a',l+9,61,35,24)
     shape('#54351f',[[l+9,77],[l+20,68],[l+29,77],[l+37,73],[l+44,78],[l+44,85],[l+9,85]])
   }
   halo(x,y,127,'#ffcd7fff','#ffcd7f00')
   halo(x,y,58,'#fff6c1ff','#ffbe5600')
   if(i%5!==1){
     const pendant=i%4===2
     const yy=pendant?y-31:y
     fill('#492814',x-1,pendant?0:yy,2,pendant?yy:144-yy)
     if(!pendant){
       fill('#814523',x-9,136,18,3)
       fill('#331707',x-11,139,22,3)
       fill('#4a2819',x-41,142,82,33);fill('#cc7840',x-42,142,84,2)
       for(let j=0;j<5;j++){
          fill(j%2?'#ffcd88':'#67312a',x+14,139-3*j,23,3)
       }
     }
     shape('#fff8dc',[[x-9,yy-12],[x+9,yy-12],[x+16,yy+11],[x-16,yy+11]])
     for(let j=-3;j<=3;j++)shape('#d890384f',[[x+2.2*j,yy-12],[x+2.2*j+1,yy-12],[x+4.3*j+1,yy+11],[x+4.3*j,yy+11]])
     fill('#d19049',x-16,yy+11,32,1.5)
     halo(x,yy+10,29,'#fff3b5cc','#ffbb5700')
   }else{
     // Lamps shining through muslin.
     for(let j=0;j<14;j++){
       const a=j*14
       fill('#ffdf99ac',a,0,10,192)
       fill('#f0b07199',a,0,4,192)
     }
   }
   c.restore()
 }
 const map=new T.CanvasTexture(canvas)
 map.anisotropy=2
 return map
}
