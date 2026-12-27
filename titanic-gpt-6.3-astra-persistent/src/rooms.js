// The section pulls some off-centre rooms into the cut plane so that
// individual fittings are visible. Dimensions and all fittings are in metres.
import {X,D,center,width,deckY,clamp,sheer} from './plan.js'
import {rng} from './kit.js'

export const rooms=[]
function add(type,d,lo,hi,depth,up=d+1){
 const cx=(lo+hi)*.5
 let floor=d===0?(type==='engine'?1.98:1.6):deckY(d,cx)
 let height=up>9?2.78:deckY(up,cx)-floor
 const nearEnd=Math.abs(cx)>86
 const maxDepth=nearEnd?Math.max(1.2,Math.min(width(lo,floor),width(hi,floor))-.21):9.8
 let room={id:rooms.length,type,d,lo,hi,cx,depth:Math.min(depth||5.1,maxDepth),w:hi-lo,floor,h:height-.13,up}
 rooms.push(room);return room
}
const choose=rng(416)
function fill(deck,a,b,palette,size=5.2,depth=4.7){
 let count=Math.max(1,Math.round((b-a)/size))
 const w=(b-a)/count
 for(let j=0;j<count;j++){
  let k=(j+Math.floor(choose()*palette.length))%palette.length
  const recent=rooms.slice(-3).filter(r=>r.d===deck)
  for(let a=0;a<palette.length;a++){
    const kind=palette[k]
    if((kind!=='stair'||!recent.some(r=>r.type==='stair'))&&(
       recent.at(-1)?.type!==kind||!palette.some(t=>t!==kind)))break
    k=(k+1)%palette.length
  }
  add(palette[k],deck,a+w*j,a+w*(j+1),depth)
 }
}
// Below F deck, the engine spaces occupy the full height.
for(let i=0;i<16;i++){
 let a=Math.max(-122.5,X[i+1]),b=Math.min(128.8,X[i])
 let machinery=i>=4&&i<=12
 if(machinery){
   let kind=i<10?'boiler':i===10?'engine':i===11?'turbine':'electric'
   add(kind,0,a,b,7.4,i===10?4:3)
 }else{
   add(i>=13?'tunnel':i===0?'peak':'cargo',0,a,b,i>=13?1.664:5.1,1)
   add(i===3?'mail':i===13?'cold':'store',1,a,b,4.95)
   if(i===3){
    add('post',2,a,80.86,4.46)
    add('bunks',2,80.86,86,4.57)
    add('stair',2,86,b,4.3)
   }else if(i===2||i===1||i===13||i===14){
    fill(2,a,b,['bunks','bunks','crew'],4.41,4.1)
   }else add('store',2,a,b,4)
 }
}
fill(3,-122.5,-79.72,['crew','bunks','wash'],4.8,4.3)
fill(3,-79.72,X[11],['galley','pantry','crew'],6)
fill(3,X[10],-11.7,['galley','pantry'],5.3)
add('mess',3,-11.7,7.14,6.5)
add('mess',3,7.14,24.54,6.5)
add('turkish',3,24.54,41.89,5.8)
add('pool',3,41.89,59.26,5.86)
fill(3,59.26,75.72,['linen','crew','pantry'])
fill(3,75.72,120.5,['bunks','crew','wash'],4.58,4.2)
add('store',3,120.5,128.8,3.5)
fill(4,-122.5,-81,['bunks','crew','linen','wash'],4.78)
fill(4,-81,-40,['cabin','stair','cabin','pantry','cabin'],5)
fill(4,-40,24,['cabin','parlour','cabin','linen','stair'],5.82)
fill(4,24,59.26,['cabin','wash','cabin','pantry'],5.52)
fill(4,59.26,120.5,['bunks','crew','wash','linen'],5.23)
add('store',4,120.5,128.8,3)
fill(5,-124,-85,['bunks','luggage','crew'],5.04,4.1)
add('second',5,-85,-49,6.8)
fill(5,-49,-22,['pantry','galley','galley','linen'],6.6,5.65)
add('dining',5,-22,-2,7.43)
add('dining',5,-2,10,7.43)
add('dining',5,10,29.8,7.43)
add('reception',5,29.8,49.5,6.5)
fill(5,49.5,77,['cabin','parlour','stair'],5.68)
fill(5,77,120.5,['crew','mess','wash'],7.35)
add('store',5,120.5,128.8,4)
fill(6,-129,-101.7,['store','crew','bunks'],5.6)
fill(6,-88,-78,['cabin','wash'])
add('library',6,-78,-63.8,5.7)
fill(6,-63.8,-36,['cabin','cabin','stair','linen'])
fill(6,-36,30,['cabin','parlour','stateroom','cabin','wash'],6.05)
add('gallery',6,30,46.8,6.1)
fill(6,46.8,76.2,['stateroom','cabin','pantry','cabin'],5.89)
fill(6,96.45,128.7,['crew','galley','store'],6.24)
fill(7,-87.96,-70,['cabin','stair','crew'])
add('cafe',7,-70,-53.6,5.42)
add('restaurant',7,-53.6,-32,6.14)
add('stair',7,-32,-25,5.5)
fill(7,-25,32.8,['parlour','cabin','stateroom'],6.45,5.76)
add('grand',7,32.8,45.6,7.93,9)
add('suite',7,45.6,54.36,5.15)
fill(7,54.36,76.2,['stateroom','parlour','cabin'],6.65,5.15)
add('verandah',8,-76.6,-63.6,5.2)
add('smoking',8,-63.6,-39.4,6.05)
fill(8,-39.4,-24,['stair','pantry'],7.7,5.13)
add('lounge',8,-24,11.3,6.8)
add('gallery',8,11.3,16.1,5.1)
add('reading',8,16.1,32.8,5.45)
fill(8,45.6,74.71,['stateroom','parlour','cabin'],6.15,5.5)
add('wheel',9,68,74.51,3.87)
add('chart',9,62.81,68,3.87)
add('officer',9,58.96,62.81,3.87)
export const period=r=>['grand','gallery','library','reading','cafe','smoking','lounge','verandah','reception','dining','restaurant','second','suite'].includes(r.type)
export const plant=r=>['boiler','engine','turbine','electric','tunnel','peak','cargo','store','cold','mail'].includes(r.type)
export const luxury=r=>r.d>=5&&period(r)
// Keep the pendant rows and their analytic lighting aligned.
export function lightSpacing(r){
 if(r.type==='turkish')return r.w/5
 if(r.type==='boiler')return (r.w-.921)/(r.w>13?3:2)
 if(r.type==='engine')return 4.73
 if(r.type==='dining')return 3.3
 return r.w/Math.max(1,Math.round(r.w/4.3))
}
