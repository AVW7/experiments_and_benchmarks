import {PAINT,TEAK,IRON,GOLD} from './paint.js'
const frame=0x613e2b,bronze=0xbc8a4f,black=0x181e23,cream=0xeadfcf

// Give each lantern or pane its own UVs and light well. Groups of
// windows share panel geometry while still catching light separately.
export function glassPane(q,x,y,z,w,h,col,port=false,type=0){
 const start=q.buf.length
 const variation=((start/10*29+Math.floor(q.ids.length/3)*7+(col>>8))%16)*.002
 const channel=port?4.125:type===1?3.25:type===2?3.375:3.125
 q.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],0xffffff,channel+variation)
 for(let i=0;i<4;i++){
   q.buf[start+i*10+6]=i===1||i===2?1:0
   q.buf[start+i*10+7]=i>1?1:0
   q.buf[start+i*10+8]=((col>>8)&255)/255
 }
}

// Coordinates are relative to the outer bulkhead. The runner, drip
// moulding and bronze locking shoes stand out in silhouette at grazing
// angles. Navigation sashes have a wider sight line than cabin lights.
export function sash(q,w,h,col,type=0,detail=true){
 const wood=type===1?0x72432c:frame
 q.box(0,0,.018,w+.168,h+.148,.077,black,IRON)
 q.box(0,0,.051,w+.129,h+.108,.054,wood,TEAK)
 glassPane(q,0,0,.084,w,h,col,false,type)
 for(let s of [-1,1]){
   q.box(s*(w*.5+.029),0,.104,.065,h+.026,.086,wood,TEAK)
   q.box(0,s*(h*.5+.029),.109,w+.148,.065,.083,wood,TEAK)
   if(detail){
     q.box(s*(w*.5+.075),0,.072,.033,h+.114,.134,cream,PAINT)
     q.box(s*(w*.5-.015),0,.094,.026,h,.028,bronze,GOLD)
     q.box(0,s*(h*.5-.008),.094,w-.02,.017,.018,black)
     q.box(s*(w*.5-.062),-h*.5,.164,.066,.038,.061,bronze,GOLD)
   }
 }
 const band=type===1?.073:.148
 q.box(0,h*band,.124,w,.043,.061,wood,TEAK)
 if(detail){
   q.box(0,h*band+.017,.159,w,.012,.016,bronze,GOLD)
   q.box(0,h*.5+.104,.114,w+.193,.061,.213,cream,PAINT)
   q.box(0,-h*.5-.088,.139,w+.183,.049,.243,cream,PAINT)
   q.box(-w*.31,h*band-.031,.159,.082,.048,.057,bronze,GOLD)
 }
}
