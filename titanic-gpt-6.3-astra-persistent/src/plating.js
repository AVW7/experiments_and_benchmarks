import * as T from 'three'
import {starboard} from './skin-mask.js'
import {areas} from './flood.js'
import {tearX,strike,hitAt,fractureTime} from './contact.js'
import {mix,smooth,clamp} from './plan.js'
import {uniforms,inspectionLayer} from './kit.js'
import {vertexShader,fragmentShader} from './paint.js'
import {strips} from './visibility.js'

const {sin,cos,abs,sqrt,min,max,exp}=Math
const N=78
// Normalise projected opening width to the hydraulic aperture. Each lip
// follows the same torn line before failure. No outer skin remains behind
// a separated seam. Only the distorted inner return of each plate and
// an unlit recess are behind it.
export function fault(i){
 const centre=tearX(i),length=.66+4.17*sqrt(areas[i])
 const step=length/N
 const shape=[]
 let integral=0
 for(let j=0;j<=N;j++){
   const f=j/N
   const k=j===0||j===N?0:Math.pow(sin(f*Math.PI),.63)*(.88+.12*sin(19*f+i)+.067*sin(49*f+.73*i)+.055*cos(136*f+i))
   integral+=k*step
   shape.push(k)
 }
 const power=i<6?Math.sqrt(clamp(strike.jointImpulse[i]/2.4e6)):.65
 const maxDent=(i===0?.102:.193+power*.202)
 return {centre,length,step,maxDent,rows:shape.map((a,j)=>{
   const r=j/N,u=r*2-1
   const x=centre+(r-.5)*length
   const rise=3.10+.067*sin(x*2.3)+.017*cos(x*7.82)+.038*u
   const jag=(.011*sin(87*r+i)+.018*cos(33*r-.6)+.012*sin(51*r+i*.21)+.009*sin(131.6*r+i*.68))*a
   return {x,y:rise+jag,gap:a*areas[i]/integral,u,shape:a}
 })}
}
export function plateIndex(x,hi){
 for(let i=0;i<16;i++){
  const a=i===15?-119.38:tearX(i)
  if(a+3.63>x&&a-3.63<hi)return i
 }
 return -1
}
// Mesh the panels in longitudinal strips. At each boundary copy the
// actual vertices of the adjacent strake to make the surface watertight.
export function platedShell(group,patches,hullPoint){
 let raw=[],bent=[],code=[],tri=[],colour=[],arm=[]
 function push(p,b,tag,delta){
    if(delta)arm.push(...delta)
    else arm.push(0,0,0)
    raw.push(...p);bent.push(...b)
    code.push(...tag)
    colour.push(.62,.222,.167,-2)
    return raw.length/3-1
 }
 function quad(a,b,c,d){tri.push(a,b,c,a,c,d)}
 function close(a,b){return abs(a-b)<1e-6}
 for(let i=0;i<16;i++){
   const starts=patches[i]
   if(!starts?.length)continue
   const f=fault(i),begin=starts[0],end=starts.at(-1)
   // The stem and stern have some rake. Invert that rake at the
   // seam itself so both the impact and the aperture have the same x.
   function abscissa(x,y){
    let a=x
    for(let j=0;j<36;j++){
      const delta=x-hullPoint(a,y,1)[0]
      if(abs(delta)<1e-8)break
      a+=delta
    }
    return a
   }
   const first=abscissa(f.rows[0].x,f.rows[0].y),last=abscissa(f.rows[N].x,f.rows[N].y)
   const samples=[]
   function fill(x,y,u){
     const count=Math.ceil((y-x)/.25)
     for(let k=u<0?0:1;k<count;k++)samples.push({r:mix(x,y,k/count),y:3.10,gap:0,shape:0,u})
   }
   fill(begin,first,-1)
   const pitch=Math.round(.16/f.step)
   for(let [j,row] of f.rows.entries())samples.push({...row,r:abscissa(row.x,row.y),bolt:j%pitch===Math.floor(pitch*.5)})
   fill(last,end,1)
   samples.push({r:end,y:3.10,gap:0,shape:0,u:1})
   samples.sort((a,b)=>a.r-b.r)
   for(const r of starts){
     const k=samples.findIndex(a=>a.r>=r)
     if(k<1||close(samples[k].r,r)||close(samples[k-1].r,r))continue
     const a=samples[k-1],b=samples[k]
     const m=(r-a.r)/(b.r-a.r)
     const edge={r}
     for(let attr of ['u','y','gap','shape'])edge[attr]=mix(a[attr],b[attr],m)
     samples.splice(k,0,edge)
   }
   for(let j=samples.length-1;j>0;j--)if(close(samples[j].r,samples[j-1].r))samples.splice(j,1)
   const levels=[1.4,2.6,3.7,4.9,6.7]
   function sample(r,y){
     let n=starts.findIndex(x=>x>=r)-1
     if(n<0)n=r<=begin?0:starts.length-2
     let k=clamp(levels.findIndex(h=>h>=y)-1,0,levels.length-2)
     let a=starts[n],b=starts[n+1],lo=levels[k],hi=levels[k+1]
     const left=hullPoint(a,lo,1),right=hullPoint(b,lo,1)
     const topL=hullPoint(a,hi,1),topR=hullPoint(b,hi,1)
     const fy=(y-lo)/(hi-lo),fx=(r-a)/(b-a)
     // Follow the triangle diagonal, including at an intermediate edge.
     const e=hullPoint(r,y,1)
     const exact=smooth(0,.68,Math.min(r-begin,end-r))*smooth(0,.57,Math.min(y-1.4,6.7-y))
     for(let j=0;j<3;j++){
       const flat=left[j]*(1-max(fx,fy))+topR[j]*min(fx,fy)+right[j]*max(0,fx-fy)+topL[j]*max(0,fy-fx)
       e[j]=mix(flat,e[j],exact)
     }
     return e
   }
   for(const sign of [-1,1]){
     const heads=[],seats=[],punch=new Set()
     // Cut a real socket in the outer strake wherever a head shears.
     // The dark end of the bore is the next layer in the lap joint.
     // Preserve the neighbour columns inserted at hull patch boundaries.
     for(let j=1;j<samples.length-1;j++){
       const h=samples[j]
       if(!h.bolt||h.shape<.39)continue
       if(sin(h.r*64.49+sign*28.7)<(sign>0?-.63:.56))continue
       let a=j-1,b=j+1
       while(a>0&&h.r-samples[a].r<.036)a--
       while(b<samples.length-1&&samples[b].r-h.r<.036)b++
       for(let k=a;k<b;k++)punch.add(k)
       seats[j]={a,b}
     }
     let prior=null
     for(const [column,row] of samples.entries()){
       const {r,y,gap,u,shape}=row
       const edge=sign===1?6.7:1.4,dist=abs(edge-y),band=[]
       const t=smooth(0,.49,min(r-begin,end-r))
       const wide=exp(-(((r-(first+last)*.5)/(f.length*.66))**2))*t
       const offsets=[0,.024,.054,.093,.142,.214,.316,.483,.66,.93,1.24]
       if(sign>0)offsets.push(1.65,2.11,2.72)
       // Preserve boundary heights at both ends.
       let heights=offsets.filter(k=>k<dist-.08).map(k=>sign*k+y)
       for(let h of levels)if((sign>0?h>y:h<y))heights.push(h)
       heights.sort((a,b)=>sign*(a-b))
       let mouth,turned
       let prev=-1
       for(let h of heights){
         if(close(h,prev))continue
         prev=h
         const d=abs(h-y),surface=sample(r,h)
         // Before impact, both edges lie on a fair horizontal lap.
         // Pull the jagged failure out of that smooth run as the plate yields.
         const p=sample(r,h+(3.10-y)*(1-smooth(.12,.433,d)))
         const k=(1-smooth(.41,dist,d))*exp(-d*1.59)
         const gouge=.66*wide+.33*shape
         const fold=exp(-d*5.8)*shape
         const ripple=.117*sin(r*12.86+d*4.7)+.077*cos(7.24*r-5.1*d)
         // A wide pressure bruise, plastically folded returns and small
         // chips on the sheared edges. Keep the hydraulic gap unchanged.
         const bite=.021*fold*sin(82.*r+2.*sign)*exp(-d*46.)
         const crimp=(.062*cos(17.31*r+sign+d*6.)+.029*sin(32.5*r-.41*sign))*fold
         const curl=fold*(.081+.032*sign)*exp(-d*21.)
         const dent=-f.maxDent*k*(gouge+.101*fold+sign*.107*fold+ripple*shape)+bite+crimp+curl+
            .027*fold*cos(46*r+sign)*exp(-d*34)
         const dy=sign*.5*gap*k
         const b=[surface[0],surface[1]+dy,surface[2]+dent]
         let v=push(p,b,[i,u,sign*(d+.0001),shape])
         if(d<.001){mouth=p;turned=b}
         if(close(d,.093))heads.push({p,b,r,u,shape,mouth,turned,band,bolt:row.bolt})
         band.push({h,v,d})
       }
       // The inside thickness is a distinct strip with a raw steel edge.
       const dark=[mouth[0],mouth[1],mouth[2]-.041]
       const rim=[turned[0]-.019*shape,turned[1]+.008*sign*shape,turned[2]-.059-.018*shape*sin(133*r)]
       const bevel=[turned[0]-.002*shape,turned[1]-.003*sign*shape,turned[2]-.013-.007*shape*cos(131*r)]
       const a=push(mouth,turned,[i,u,sign*4.2,shape])
       const b=push([mouth[0],mouth[1],mouth[2]-.012],bevel,[i,u,sign*4.4,shape])
       const c=push(dark,rim,[i,u,sign*4.8,shape])
       if(prior){
         let j=0,k=0
         // Stitch the seven common offset curves by material distance
         // before merging the unequal levels further from the joint.
         while(j<6){
           if(!punch.has(column-1)||j!==2&&j!==3)
             quad(prior.band[j].v,band[j].v,band[j+1].v,prior.band[j+1].v)
           k=++j
         }
         while(j+1<prior.band.length||k+1<band.length){
           const p=prior.band[j].v,q=band[k].v
           if(j+1>=prior.band.length||k+1<band.length&&sign*(band[k+1].h-prior.band[j+1].h)<0){
             tri.push(p,q,band[++k].v)
           }else tri.push(p,q,prior.band[++j].v)
         }
         quad(prior.a,a,b,prior.b)
         quad(prior.b,b,c,prior.c)
       }
       prior={a,b,c,band}
     }
     rivets(i,sign,heads,seats)
   }
   // Dark frames just inside the hull close off the far side, leaving
   // the opening large enough to see the bent returns under grazing light.
   let lastA,lastB
   for(const row of f.rows){
     // The backing belongs to the starboard plate. Even at the narrow
     // stern it must come away on opening the cut, clear of the tunnel.
     const p=sample(abscissa(row.x,row.y),row.y),rear=max(.011,p[2]-f.maxDent*1.97-.092)
     const a=[p[0],3.10-.59,rear],b=[p[0],3.10+.59,rear]
     const depth=p[2]-rear
     const ia=push(a,a,[i,depth,7,1]),ib=push(b,b,[i,depth,7,1])
     if(lastA!=null)quad(lastA,lastB,ib,ia)
     lastA=ia;lastB=ib
   }
 }
 // Rivet heads are attached to the local tangent plane of both the
 // original and the buckled plate. Several shear away at the impact.
 function rivets(index,sign,heads,seats){
   function frame(k,damaged){
     const key=damaged?'b':'p',h=heads[k]
     const p=new T.Vector3(...h[key])
     const tangent=new T.Vector3(...heads[k+1][key]).sub(new T.Vector3(...heads[k-1][key])).normalize()
     const dir=p.clone().sub(new T.Vector3(...h[damaged?'turned':'mouth'])).multiplyScalar(sign)
     const n=new T.Vector3().crossVectors(tangent,dir).normalize()
     const up=new T.Vector3().crossVectors(n,tangent)
     return (dx,dy,dz)=>p.clone().addScaledVector(tangent,dx).addScaledVector(up,dy).addScaledVector(n,dz).toArray()
   }
   for(let j=1;j<heads.length-1;j++){
     const h=heads[j]
     if(!h.bolt)continue
     const seat=seats[j]
     const r=.032+sin(h.r*126.7)*.002
     const rest=frame(j,false),dent=frame(j,true)
     const sides=seat?16:10
     function ring(radius,z,code,tone){
       return Array.from({length:sides},(_,k)=>{
         const theta=k*2*Math.PI/sides-Math.PI*3/4
         const x=radius*cos(theta),y=radius*sin(theta)
         const p=rest(x,y,z),q=dent(x,y,z)
         return push(p,q,[index,h.u,code,tone],code===9?q.map((a,i)=>a-h.b[i]):null)
       })
     }
     function bridge(a,b){
       for(let k=0;k<sides;k++)quad(a[k],a[(k+1)%sides],b[(k+1)%sides],b[k])
     }
     if(seat){
       // Replace the missing rectangle with an annulus sharing every
       // perimeter vertex. Then turn a shallow countersink into the lap.
       const edge=[],phase=[]
       const {a,b}=seat,lo=sign>0?2:4,hi=6-lo
       for(let k=a;k<b;k++){edge.push(heads[k].band[lo].v);phase.push((k-a)/(b-a))}
       edge.push(heads[b].band[lo].v,heads[b].band[3].v);phase.push(1,1.5)
       for(let k=b;k>a;k--){edge.push(heads[k].band[hi].v);phase.push(2+(b-k)/(b-a))}
       edge.push(heads[a].band[hi].v,heads[a].band[3].v);phase.push(3,3.5,4)
       let band=ring(.031,0,sign*.093,h.shape)
       let k=0
       for(let m=0;m<edge.length;m++){
          const u=edge[m],v=edge[(m+1)%edge.length]
          while(k+1<=Math.round(phase[m+1]*4))tri.push(u,band[(k+1)%sides],band[k++%sides])
          tri.push(u,v,band[k%sides])
       }
       let last=ring(.031,0,10,0)
       for(const [rad,z,depth] of [[.026,.002,.18],[.020,-.001,.32],[.017,-.006,.53],[.016,-.034,.87],[0,-.037,1]]){
          const next=ring(rad,z,10,depth)
          bridge(last,next);last=next
       }
     }
     // Turn the head and its torn shank together around the seat.
     let prev
     const profile=seat?[[0,-.032],[.45,-.032],[.478,-.028],[.478,.001],[.96,.001],[1.053,.004]]:
        [[1.21,-.012],[1.08,.001]]
     for(const [a,b] of [...profile,[.928,.013],[.64,.022],[0,.028]]){
       const circle=ring(r*a,b,seat?9:8,b/.028)
       if(prev)bridge(prev,circle)
       prev=circle
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setIndex(tri)
 const attr=(v,n=3)=>new T.Float32BufferAttribute(v,n)
 g.setAttribute('position',attr(bent));g.computeVertexNormals()
 g.setAttribute('foldNormal',g.getAttribute('normal').clone())
 g.setAttribute('position',attr(raw));g.computeVertexNormals()
 g.setAttribute('arm',attr(arm))
 g.setAttribute('yielded',attr(bent));g.setAttribute('separation',attr(code,4))
 g.setAttribute('tint',attr(colour,4))
 let vs=vertexShader.replace('p=position;',`
   float open=tears[int(separation.x+.5)];
   float amount=open+.94*open*(1.-open)*separation.y;
   p=mix(position,yielded,amount);
   cutEdge=vec4(separation.z,separation.w,amount,separation.y);
   vec3 face=normalize(mix(normal,foldNormal,amount));
   if(separation.z==9.&&open>.0){
     float seed=separation.y;
     int bay=int(separation.x+.5);
     float phase=.704-.219*seed-.141*sin(137.*seed);
     float dt=max(0.,elapsed-contactTimes[bay]-fracture[bay]*phase);
     float drag=1.-exp(-2.71*dt);
     float fall=dt-drag/2.71;
     float spin=drag*(4.1+sin(seed*54.)*2.)+3.5*dt;
     vec3 axis=normalize(vec3(.281+sin(seed*36.),1.,cos(seed*38.)));
     float sn=sin(spin),cs=cos(spin);
     vec3 rotated=arm*cs+cross(axis,arm)*sn+axis*dot(axis,arm)*(1.-cs);
     face=face*cs+cross(axis,face)*sn+axis*dot(axis,face)*(1.-cs);
     float load=smoothstep(.0,1.,phase);
     float release=load+.94*load*(1.-load)*seed;
     p=mix(position,yielded,min(amount,release))+rotated-arm;
     p+=vec3(-.42*drag-7.41*fall,.236*drag*sin(58.*seed)-2.13*fall,.69*drag+fall*.87);
     if(dt>=2.)cutEdge.x=17.;
   }
 `).replace('mat3(modelMatrix)*normal;','mat3(modelMatrix)*face;')
 uniforms.contactTimes={value:Array.from({length:16},(_,i)=>hitAt(i))}
 uniforms.fracture={value:Array.from({length:16},(_,i)=>fractureTime(i))}
 vs='uniform float elapsed,contactTimes[16],fracture[16];attribute vec4 separation;attribute vec3 yielded,foldNormal,arm;varying vec4 cutEdge;uniform float tears[16];\n'+vs
 const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader,side:T.DoubleSide,defines:{OPEN:1,SEAM:1}}))
 mesh.layers.enable(1);mesh.layers.enable(inspectionLayer);starboard(mesh)
 group.add(strips(mesh,5))
}
