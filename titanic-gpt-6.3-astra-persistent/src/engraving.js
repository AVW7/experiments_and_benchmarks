import * as T from 'three'
import {uniforms,rng,TAU} from './kit.js'

// The pennants, faces, stationery and paintings are drawn here at run time.
// The atlas uses the player's serif font. No fonts or scans are embedded.
export const MENU=0,CLOCK=1,ORDER=2,BOX=3,CHART=4,LETTER=5,HARBOUR=6,CLIFFS=7,
 GAUGE=8,DAMASK=9,PAGES=10,SUITCASE=11,BOOK=12,POST=13,TEA=14,PLAYING=15
const paper='#f2e7cd',dark='#362d26',red='#8f2423',azure='#2c5158',gold='#ba9053'
let atlas
export function atlasTexture(){
 if(atlas)return atlas
 const canvas=document.createElement('canvas'),size=innerWidth<740?256:512
 canvas.width=canvas.height=4*size
 const g=canvas.getContext('2d'),random=rng(14286)
 function colour(fill,x,y,w,h){g.fillStyle=fill;g.fillRect(x,y,w,h)}
 function border(c,x,y,w,h,th=2){g.strokeStyle=c;g.lineWidth=th;g.strokeRect(x,y,w,h)}
 function text(s,x,y,height,col=dark,face='bold',align='center'){
  g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.font=face+' '+height+'px Georgia, "Times New Roman", serif';g.fillText(s,x,y,473)
 }
 function line(c,x,y,u,v,th=2){
  g.strokeStyle=c;g.lineWidth=th;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 function circle(c,x,y,r,th){
  g.beginPath();g.arc(x,y,r,0,TAU)
  if(th){g.lineWidth=th;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function poly(c,arr){
  g.beginPath();for(let [x,y] of arr)g.lineTo(x,y)
  g.closePath();g.fillStyle=c;g.fill()
 }
 function star(x,y,r,c){
  poly(c,Array.from({length:10},(_,i)=>{
    let a=TAU*i/10,t=i%2?r*.414:r
    return [x+t*Math.sin(a),y-t*Math.cos(a)]
  }))
 }
 function flag(y=91){
  poly(red,[[185,y-42],[313,y-42],[280,y],[313,y+42],[185,y+42]])
  star(232,y,32,'#fff6df')
 }
 for(let i=0;i<16;i++){
  g.save();g.translate(size*(i%4),size*Math.floor(i/4));g.scale(size/512,size/512)
  g.beginPath();g.rect(0,0,512,512);g.clip()
  colour(paper,0,0,512,512)
  if(i===MENU){
    border(gold,21,21,470,470,4);border(azure,30,30,452,452)
    flag();text('WHITE  STAR  LINE',256,162,31,red)
    text('R.M.S.  TITANIC',256,212,37,azure)
    line(gold,117,249,395,249,4)
    text('Sunday, April 14th 1912',256,297,31,dark,'italic')
    text('D I N N E R',256,364,38,dark)
    line(gold,159,404,353,404,2)
    text('First Class',256,443,26,azure,'italic')
  }else if(i===CLOCK||i===ORDER||i===GAUGE){
    const clock=i===CLOCK,signal=i===ORDER
    circle(dark,256,256,256)
    circle(gold,256,256,252);circle(paper,256,256,246)
    circle(dark,256,256,233,2);circle(gold,256,256,clock?155:138,3)
    for(let j=0;j<60;j++){
     let a=TAU*j/60,s=Math.sin(a),c=-Math.cos(a),r=j%5===0?210:221
     line(dark,256+s*r,256+c*r,256+s*233,256+c*233,j%5===0?5:2.2)
     if(clock&&j%5===0){
      g.save();g.translate(256+s*182,256+c*182);g.rotate(a)
      text(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j/5],0,0,39)
      g.restore()
     }
    }
    if(signal){
      circle(red,256,256,204,5)
      for(let j=-4;j<=4;j++){
       let a=TAU*j/11
       g.save();g.translate(256,256);g.rotate(a)
       let words=['STOP','SLOW','HALF','FULL','STAND BY']
       let color=j<0?red:dark
       text(words[Math.abs(j)],0,-176,j===0?33:24,color)
       g.rotate(TAU/22);line(dark,0,-146,0,-208,3)
       g.restore()
      }
      text('ASTERN',156,234,22,red);text('AHEAD',352,234,22,dark)
      text('ENGINE ROOM',256,331,21)
    }
    if(i===GAUGE){
     for(let j=0;j<=8;j++){
       let a=(j/8-.5)*4.5
       text(String(j*30),256+178*Math.sin(a),256-178*Math.cos(a),33,j>7?red:dark)
     }
     text('LBS. / SQ. IN.',256,194,23)
     text('STEAM',256,330,31,red)
     text('BELFAST',256,368,19)
    }
  }else if(i===BOX||i===SUITCASE||i===POST){
    colour(i===BOX?'#c7a977':'#ddd2ad',0,0,512,512)
    border(dark,22,22,468,468,10);border(red,37,37,438,438,2)
    if(i===SUITCASE)flag(125)
    else text(i===POST?'G. R.':'No. 17',256,110,61)
    text(i===BOX?'NEW YORK':i===POST?'ROYAL MAIL':'SOUTHAMPTON',256,238,i===POST?71:68,red)
    line(dark,52,306,460,306,5);text('VIA  TITANIC',256,383,46)
  }else if(i===CHART){
    // A hand-drawn North Atlantic folio. Geographic coordinates are
    // projected before plotting. Only the planned track is shown.
    const rad=Math.PI/180,ink='#393c3c',land='#b5b59a',tide='#685f56'
    const north=lat=>Math.asinh(Math.tan(lat*rad))
    const top=north(62),delta=top-north(31)
    const at=([lon,lat])=>[15+482*(lon+83)/93,15+482*(top-north(lat))/delta]
    colour('#e9ddbf',0,0,512,512)
    border(ink,8,8,496,496,1.5);border(ink,15,15,482,482)
    g.save();g.beginPath();g.rect(15,15,482,482);g.clip()
    for(let lon=-82;lon<=10;lon++){
      const [x]=at([lon,31])
      line(ink,x,15,x,lon%5?19:23,1.43)
      line(ink,x,497,x,lon%5?493:489,1.43)
      if(lon%5)continue
      line('#b1a98d',x,22,x,489,.88)
      if(lon%10===0)text(Math.abs(lon)+'°',x,479,9)
    }
    for(let lat=31;lat<62;lat++){
      const [,y]=at([0,lat])
      line(ink,15,y,lat%5?17:20,y,1.22)
      line(ink,497,y,lat%5?495:492,y,1.22)
      if(lat%5===0)line('#b1a98d',20,y,492,y,.91)
    }
    for(let coords of [
      [[-86,63],[-64,63],[-64,60],[-62,59],[-62,57],[-60,56],[-59,55],[-57,54.8],[-60,54],[-56,53.5],[-55.5,51.5],[-58,51],[-61,50.1],[-66,50],[-70,48],[-67,48.5],[-64.4,48.8],[-65.2,47.6],[-64.4,46.1],[-62.6,45.5],[-60.5,47],[-59.8,46],[-61,45.2],[-66,43.4],[-66,44.4],[-64.9,45.3],[-67,45],[-69.5,43.8],[-70.8,42.7],[-70.7,41.8],[-70,41.7],[-73.4,41.1],[-74,40.7],[-74.3,39.4],[-75.5,39.5],[-75.1,38.2],[-76.2,36.9],[-75.4,35.7],[-77.8,33.9],[-81,31],[-85,26]],
      [[-55.7,51.6],[-56,49.9],[-54.9,49.5],[-53,49.3],[-54.1,48.4],[-52.7,47.8],[-53.4,46.7],[-54.4,47.6],[-55.6,46.9],[-56.1,47.6],[-59.3,47.7],[-58.2,48.6],[-57.7,50]],
      [[-50,63],[-45,59.7],[-43.5,60.1],[-42.8,61.2],[-42,63]],
      [[-10.3,51.7],[-9.4,52.3],[-10.2,53.4],[-9.4,54.4],[-8.4,54.4],[-7.4,55.3],[-5.5,55],[-6,53.1],[-6.5,52.3],[-8.3,51.8]],
      [[-5.6,50.1],[-3,50.3],[-1.9,50.8],[1.3,51.1],[.8,52],[1.7,52.7],[0,53],[-.4,54],[-2,55.4],[-3,56],[-1.8,57.4],[-3.9,57.6],[-3.1,58.7],[-5.1,58.5],[-5.6,56.8],[-4.8,56],[-5,54.7],[-3,54.9],[-3.3,53.6],[-4.8,52.8],[-4,52.5],[-5.1,51.7],[-3.2,51.5]],
      [[11,66],[5.3,62],[4.9,60],[7,58],[8.6,58],[10.5,59]],
      [[13,57],[6.3,53.6],[3.2,51.3],[1.6,51.1],[0,49.6],[-1.8,49.7],[-1.4,48.7],[-4.8,48.5],[-3.3,47.7],[-2,47],[0,45.5],[-1.6,43.4],[-4.2,43.4],[-8.2,43.7],[-9.2,43],[-8.7,41.5],[-9.4,38.7],[-8.9,37],[-6.5,36.9],[-5.5,36.2],[0,38.7],[.7,41],[3.1,42.6],[7,43.6],[11,44]],
      [[-11,29],[-9.5,32.1],[-6.6,34.2],[-5.9,35.8],[0,35.7],[3,37],[11,37],[12,28]]
    ]){
      const pts=coords.map(at)
      poly(land,pts);g.lineWidth=1.86;g.strokeStyle=ink;g.stroke()
      // Short hachures and offshore marks.
      for(let j=1;j<pts.length;j++){
        const [x,y]=pts[j-1],[a,b]=pts[j]
        let n=Math.ceil(Math.hypot(a-x,b-y)*.35)
        for(let k=1;k<n;k++){
          const u=x+(a-x)*k/n,v=y+(b-y)*k/n
          line(tide,u,v,u+(y-b)/n*1.24,v+(a-x)/n*.86,1)
        }
      }
    }
    g.save();g.translate(...at([-32,38.72]));g.scale(1,1.91)
    for(let j=0;j<32;j++){
      g.rotate(TAU/32)
      line('#b7a788',0,0,0,308,.55)
      line(ink,0,16,0,j%4?18:21,.8)
      if(j%4)continue
      const r=j%8?10:16
      poly(azure,[[0,-r],[-1.9,0],[0,0]])
      poly(gold,[[0,-r],[1.9,0],[0,0]])
    }
    circle(ink,0,0,19,.7)
    text('N',0,-26,7)
    g.restore()
    text('N O R T H   A T L A N T I C',281,123,17,azure)
    text('O C E A N',281,146,14,azure)
    line(ink,240,167,322,167,1.2)
    text('NEW YORK',87,384,10,ink,'italic')
    text('FASTNET',388,211,10,ink,'italic')
    text('Azores',304,391,10,tide,'italic')
    for(let p of [[-31.2,39.5],[-28.4,38.5],[-27,38.6],[-25.4,37.7]])circle(ink,...at(p),1.65)
    const route=[[-73-50/60,40+28/60],[-69-36.5/60,40+35/60],[-47,42]]
    for(let i=1;i<=28;i++){
      const t=i/28,angle=37.4*rad
      const lat=Math.atan((Math.sin((1-t)*angle)*Math.tan(42*rad)+Math.sin(t*angle)*Math.tan((51+23/60)*rad))/Math.sin(angle))
      route.push([-47+37.4*t,lat/rad])
    }
    for(let j=1;j<route.length;j++)line(red,...at(route[j-1]),...at(route[j]),1.82)
    for(let j of [0,1,2,10,19,30])circle(red,...at(route[j]),3.18,1.42)
    g.restore()
  }else if(i===LETTER||i===PAGES){
    if(i===LETTER){
      border(red,381,35,92,119,4);border(red,395,48,65,92,5);circle(azure,357,114,62,4);circle(azure,357,114,55,2)
      text('1912',357,115,22)
    }else{
      line('#a98763',256,0,256,512,7);text('CHAPTER XIII',128,43,17);text('THE VOYAGE',384,43,17)
    }
    const n=i===LETTER?4:23
    for(let j=0;j<n;j++)for(let col=0;col<(i===LETTER?1:2);col++){
     let x=i===LETTER?100:28+col*256,y=i===LETTER?224+j*49:83+j*17
     for(let word=0;word<(i===LETTER?4:7);word++){
       let l=10+random()*(i===LETTER?61:16)
       if(i===LETTER)for(let a=0;a<l;a+=4)line(azure,x+a,y,x+a+3,y-(4+random()*13),2)
       else colour('#705e49',x,y,l,6)
       x+=l+(i===LETTER?14:6)
     }
    }
  }else if(i===HARBOUR||i===CLIFFS){
    let sky=g.createLinearGradient(0,0,0,512)
    const dusk=i===CLIFFS
    for(let [p,c] of [[0,dusk?'#5f5867':'#476584'],[.63,dusk?'#edb67a':'#f3d6b1'],[.65,'#9e8b77'],[1,dusk?'#2c3d4d':'#385262']])sky.addColorStop(p,c)
    colour(sky,0,0,512,512)
    circle('#f6d891',dusk?176:328,226,32)
    for(let layer=0;layer<2;layer++){
      let peaks=[]
      for(let j=0;j<40;j++){
        let x=j*13.2,y=322-(28+18*Math.sin(j*.39+layer)+random()*16)*(dusk?1.32:.66)*(1+.45*Math.sin(.2*j))
        peaks.push([x,y])
      }
      poly(layer===1?'#475156':'#777377',[[0,339],...peaks,[512,342]])
    }
    for(let j=0;j<1100;j++){
      let x=512*random(),y=332+183*random()
      g.globalAlpha=.13+random()*.28
      line(random()>.5?'#dbc199':'#283746',x,y,x+23*random(),y+2*random(),random()*4)
    }
    g.globalAlpha=1
    for(let j=0;j<4;j++){
      let x=136+random()*290,y=401-random()*56,r=1/(1+j*.84)
      g.save();g.translate(x,y);g.scale(r,r)
      line(dark,0,0,0,-191,4)
      poly('#d9bb93',[[-4,-173],[-76,-45],[-4,-30]])
      poly('#ded6bf',[[5,-152],[56,-51],[5,-39]])
      poly('#2d2a28',[[-89,-28],[79,-28],[57,-6],[-62,0]])
      g.restore()
    }
    for(let j=0;j<8000;j++){
      g.globalAlpha=random()*.125
      let x=random()*512,y=random()*512
      line(random()>.48?'#f0dda3':'#13202b',x,y,x+random()*13,y+random()*6,random()*4)
    }
    g.globalAlpha=1
  }else if(i===DAMASK){
    // A repeating eight-point faience tile with a cobalt border and a
    // double interlace. Each complete panel is just one textured face.
    colour('#156370',0,0,512,512)
    for(let a=0;a<=4;a++)for(let b=0;b<=4;b++){
      g.save();g.translate(64+a*128,64+b*128)
      let motif=(c,outer,inner)=>{
        poly(c,Array.from({length:16},(_,i)=>{
          let t=TAU*i/16,r=i%2===0?outer:inner
          return [Math.sin(t)*r,Math.cos(t)*r]
        }))
      }
      for(let i=0;i<4;i++){
       g.rotate(TAU/4)
       poly('#183b63',[[0,67],[42,40],[65,0],[65,65]])
       line('#e1bc71',-64,-64,-64,64,4)
       line('#c2e3d1',-62,0,-28,-34,5)
       line('#e7c78f',-42,-29,-57,-56,3)
       circle('#d7844c',-48,-48,5)
       circle('#8bcfbe',-30,-56,4)
      }
      motif('#e1ce93',64,32);motif('#19507c',57,27)
      motif('#8ec5b6',47,22);motif('#18545e',38,17)
      circle('#ac4c2c',0,0,13);circle('#e8c582',0,0,7)
      g.restore()
    }
  }else if(i===BOOK){
    colour('#6b2728',0,0,512,512);border(gold,24,21,466,470,7)
    border(gold,42,40,430,433,2);text('ATLANTIC',256,178,59,'#e2ba72')
    text('CROSSINGS',256,259,57,'#e2ba72');star(256,384,43,'#d3af7c')
  }else if(i===TEA){
    colour('#eadec2',0,0,512,512);border(azure,19,19,474,474,7);flag(115)
    text('WHITE STAR',256,240,61,red);text('T E A',256,355,66,azure)
  }else{
    for(let j=0;j<2;j++){
     text('A',67,72,58,red)
     star(67,135,23,red);g.translate(512,512);g.rotate(Math.PI)
    }
    star(256,256,92,red)
  }
  for(let j=0;j<4700;j++){
    g.globalAlpha=random()*.095;colour(random()<.5?'#100a08':'#ffdfab',512*random(),512*random(),random()*5,random()*3)
  }
  g.globalAlpha=1;g.restore()
 }
 atlas=new T.CanvasTexture(canvas);atlas.anisotropy=4
 return atlas
}
export function decal(q,i,x,y,z,w,h,rot=null){
 if(!q.fine)return
 if(!uniforms.folio.value&&typeof document!=='undefined')uniforms.folio.value=atlasTexture()
 q.local(x,y,z,rot||[0,0,0],()=>{
  let n=q.buf.length
  q.quad([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],0xffffff,22)
  const a=(i%4+.004)*.25,b=1-(Math.floor(i/4)+.996)*.25
  for(let j=0;j<4;j++){
   q.buf[n+6+j*10]=a+(j===1||j===2?.248:0)
   q.buf[n+7+j*10]=b+(j>=2?.248:0)
   q.buf[n+8+j*10]=0
  }
 })
}
