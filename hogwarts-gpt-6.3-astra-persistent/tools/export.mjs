// A portable, grouped, PBR version of the architectural meshes, with no browser dependencies.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {assemble} from '../src/assembly.js'
import {smooth,block,finish,takeParts} from '../src/mesh.js'
import {foot,lakeLevel as water} from '../src/survey.js'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const model={
 asset:{version:'2.0',generator:'Hogwarts · architectural study'},
 scene:0,scenes:[{nodes:[0,1,2,3]}],
 nodes:[{name:'Hogwarts Castle',children:[]},{name:'Grounds & lake',children:[]},{name:'Inside the Great Hall',children:[]},{name:'Grand Staircase interior',children:[]}],
 meshes:[],materials:[],textures:[],images:[],accessors:[],bufferViews:[],buffers:[]
}
const insert=(arr,data)=>arr.push(data)-1
const align=n=>(4-n%4)%4
const chunks=[]
let size=0
function put(bytes,target){
 const data=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const i=insert(model.bufferViews,{buffer:0,byteOffset:size,byteLength:data.length,target})
 chunks.push(data,Buffer.alloc(align(data.length)));size+=data.length+align(data.length)
 return i
}
function accessor(values,n,position=false){
 const type=values instanceof Uint32Array?5125:values instanceof Uint16Array?5123:5126
 const o={bufferView:put(values,n===1?34963:34962),count:values.length/n,type:['','SCALAR','VEC2','VEC3','VEC4'][n],componentType:type}
 if(position){
  const lo=[1e9,1e9,1e9],hi=lo.map(x=>-x)
  for(let i=0;i<values.length;i++){let j=i%3;lo[j]=Math.min(lo[j],values[i]);hi[j]=Math.max(hi[j],values[i])}
  o.min=lo;o.max=hi
 }
 return insert(model.accessors,o)
}
const textures=new Map()
function texture(name){
 if(!textures.has(name)){
  const source=insert(model.images,{name,mimeType:'image/jpeg',bufferView:put(fs.readFileSync('assets/'+name+'.jpg'))})
  textures.set(name,insert(model.textures,{source}))
 }
 return {index:textures.get(name)}
}
const wall='medieval_wall_02',slate='roof_slates_03',rock='rock_face_03'
function material(name,col,rough=.79,metal=0,tex=null,norm=null,emission=null){
 const pbrMetallicRoughness={baseColorFactor:[...col,1],metallicFactor:metal,roughnessFactor:rough}
 if(tex)pbrMetallicRoughness.baseColorTexture=texture(tex)
 const m={name,pbrMetallicRoughness,doubleSided:true}
 if(norm)m.normalTexture={...texture(norm),scale:.76}
 if(emission)m.emissiveFactor=emission
 return insert(model.materials,m)
}
material('Weathered masonry',[1,1,1],.88,0,wall,wall+'_n')
material('Dressed limestone',[.47,.396,.294],.83,0,null,wall+'_n')
material('Blue Welsh slate',[.41,.62,.84],.52,.14,slate,slate+'_n')
material('Verdigris',[.128,.237,.221],.53,.58)
material('Aged oak',[.69,.57,.46],.72,0,'medieval_wood','medieval_wood_n')
material('Flagstones',[.93,.87,.82],.74,0,'slate_floor','slate_floor_n')
material('Wrought iron',[.023,.02,.018],.46,.75)
material('Brass',[.77,.473,.118],.29,.67)
material('Recess',[.008,.009,.011])
material('Leaded glass',[.028,.043,.059],.23,.44)
material('Greenhouse glass',[.226,.407,.378],.23,.41)
material('Carved sandstone',[.51,.417,.296],.87,0,null,wall+'_n')
material('Crag',[.52,.62,.72],.94,0,rock,rock+'_n')
material('High pasture',[.68,.79,.67],1,0,'aerial_rocks_04','aerial_rocks_04_n')
material('Foliage',[.034,.071,.05])
material('Courtyard lawn',[.78,.82,.71],.95,0,'rocky_terrain_02')
material('Path',[.325,.247,.182])
material('Black Lake',[.022,.08,.106],.195,.46)
material('Lantern glass',[.65,.42,.211],.35,.15,null,null,[1,.478,.13])
material('Opaline clock face',[.38,.62,.69],.26,.19,null,null,[.06,.12,.17])
material('Flame',[1,.52,.071],.42,0,null,null,[1,.48,.076])
material('Stained glass',[.53,.69,.87],.24,.14,null,null,[.44,.51,.62])
material('Velvet',[.34,.019,.013],.77)
material('Porcelain and candle wax',[.78,.73,.58],.29,.02)
const panes=material('Horticultural glass',[.15,.32,.28],.21,.31)
model.materials[panes].alphaMode='BLEND'
model.materials[panes].doubleSided=false
model.materials[panes].pbrMetallicRoughness.baseColorFactor[3]=.34
material('Palm fronds and herbs',[.124,.247,.065],.63)
material('Terracotta',[.49,.167,.058],.82)
material('Flowers',[.82,.184,.16],.57)

material('Portrait gallery',[1,1,1],.71,0,'portrait_gallery')
material('Polished marble',[.53,.424,.312],.33,.14)
material('Plaster',[.238,.162,.11],.87)
material('Gilding',[.821,.438,.138],.29,.62)
material('Courtyard setts',[.83,.81,.79],.83,0,wall,wall+'_n')
material('Granite chippings',[1,.866,.742],.89,0,rock,rock+'_n')
material('Brazier coals',[1,.371,.058],.62,0,null,null,[1,.39,.043])

assemble()
block(740,water-8,545,1810,8,1310,17);finish('Black Lake','land')
let faces=0
for(const {name,category,index,buffer:v} of takeParts()){
 if(name==='Highlands')continue
 const terrain=category==='land',groups=new Map()
 for(let i=0;i<index.length;i+=3){
  const a=index[i]*12,b=index[i+1]*12,c=index[i+2]*12
  let id=v[a+8]
  if(id===9&&v[a+9]>.876)id=18
  if(terrain&&id!==17){
   const x=v[a],z=v[a+2]
   if(x< -128||x>1604||z< -73||z>1164)continue
   if(id===12&&v[a+4]+v[b+4]+v[c+4]>2.17&&v[a+1]>-111)id=13
   if(v[a+11]<-.94)id=16
  }
  const abx=v[b]-v[a],aby=v[b+1]-v[a+1],abz=v[b+2]-v[a+2],acx=v[c]-v[a],acy=v[c+1]-v[a+1],acz=v[c+2]-v[a+2]
  if(Math.hypot(aby*acz-abz*acy,abz*acx-abx*acz,abx*acy-aby*acx)<1e-8)continue
  if(!groups.has(id))groups.set(id,[])
  groups.get(id).push(a,b,c)
 }
 if(!groups.size)continue
 const primitives=[]
 for(let [id,src] of groups){
  if(!model.materials[id])throw new Error('Missing material '+id+' in '+name)
  const map=new Map(),pos=[],norm=[],uv=[],inds=[]
  // glTF has no triplanar shader. Split the UVs at changes in the
  // dominant face axis, so sheer cliffs keep the scale of flat ground.
  let projection=0
  for(let offset=0;offset<src.length;offset++){
   const j=src[offset]
   if(id===12&&offset%3===0){
    const b=src[offset+1],c=src[offset+2]
    const x=Math.abs(v[j+3]+v[b+3]+v[c+3])
    const y=Math.abs(v[j+4]+v[b+4]+v[c+4])
    const z=Math.abs(v[j+5]+v[b+5]+v[c+5])
    projection=x>y&&x>z?1:z>y?2:0
   }
   const key=j+projection
   if(!map.has(key)){
    map.set(key,pos.length/3)
    let [x,y,z]=[v[j],v[j+1],v[j+2]],s=.3048/foot
    if(terrain&&id!==17){
     const edge=Math.max(smooth(32,-107,x),smooth(1433,1581,x),smooth(90,-54,z),smooth(1041,1142,z))
     y+=(water-4-y)*edge
    }
    pos.push((x-780)*s,(y-water)*s,(z-540)*s)
    let nx=v[j+3],ny=v[j+4],nz=v[j+5],len=Math.hypot(nx,ny,nz)
    if(len<.0001){nx=0;ny=1;nz=0;len=1}
    norm.push(nx/len,ny/len,nz/len)
    let pitch=[14.5,22,14.2,40,9.37,12.53][id]||18
    if(id===32||id===33)pitch=id===32?6.81:2.64
    if(id===28)uv.push(v[j+6],1-v[j+7])
    else if(id===4)uv.push(v[j+6]/9.37,1-v[j+7]/11.6)
    else if(id===12)uv.push((projection===1?z:x)/38,1-(projection===0?z:y)/38)
    else if(id===13||id===15)uv.push(x/111,1-z/111)
    else uv.push(v[j+6]/pitch,1-v[j+7]/pitch)
   }
   inds.push(map.get(key))
  }
  const attributes={POSITION:accessor(new Float32Array(pos),3,true),NORMAL:accessor(new Float32Array(norm),3),TEXCOORD_0:accessor(new Float32Array(uv),2)}
  const indices=accessor(map.size>65534?new Uint32Array(inds):new Uint16Array(inds),1)
  primitives.push({attributes,indices,material:id})
  faces+=inds.length/3
 }
 const mesh=insert(model.meshes,{name,primitives})
 model.nodes[terrain?1:category==='interior'?2:category.startsWith('stair')||category==='framing'?3:0].children.push(insert(model.nodes,{name,mesh}))
}
model.buffers.push({byteLength:size})
const json=Buffer.from(JSON.stringify(model))
const text=Buffer.concat([json,Buffer.alloc(align(json.length),32)])
const header=Buffer.alloc(20),binary=Buffer.alloc(8)
header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(size+28+text.length,8)
header.writeUInt32LE(text.length,12);header.write('JSON',16)
binary.writeUInt32LE(size);binary.write('BIN\x00',4)
const filename='Hogwarts.glb'
fs.writeFileSync(filename,Buffer.concat([header,text,binary,...chunks]))
console.log(filename,model.meshes.length,'groups,',faces,'triangles,',model.materials.length,'materials')
