import { T, v, group, mat } from './art.js'

// A small periodic noise volume lets the camera move through the plume.
// The post pass truncates each ray at the first opaque surface.
export function blastUniforms(cam) {
  const bytes = new Uint8Array(64 ** 3)
  let seed = 1425
  for (let i = 0; i < bytes.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    bytes[i] = seed >>> 24
  }
  const noise = new T.Data3DTexture(bytes, 64, 64, 64)
  noise.format = T.RedFormat
  noise.wrapS = noise.wrapT = noise.wrapR = T.RepeatWrapping
  noise.minFilter = noise.magFilter = T.LinearFilter
  noise.needsUpdate = true
  return {
    turbulence: { value: noise },
    explosion: { value: new T.Vector4(0, 0, 0, -1) },
    eyeWorld: { value: cam.matrixWorld },
    inverseLens: { value: cam.projectionMatrixInverse },
  }
}
export const blastShader = `
uniform highp sampler3D turbulence;
uniform vec4 explosion;
uniform mat4 eyeWorld, inverseLens;
float texNoise(vec3 p){return texture(turbulence,p/64.).r-.5;}
float folds(vec3 p){
  return texNoise(p)+.55*texNoise(p.yzx*2.21)+.3*texNoise(p.zxy*4.67)
         +.17*texNoise(p*9.36)+.09*texNoise(p*20.3);
}
vec3 detonation(vec3 color,float depthM,float jitter){
  float t=explosion.w;
  vec3 ray=(eyeWorld*vec4((inverseLens*vec4(pos*2.-1.,1.,1.)).xyz,0.)).xyz;
  vec3 eye=eyeWorld[3].xyz-explosion.xyz;
  float limit=depthM*length(ray);
  ray=normalize(ray);
  vec3 surface=eye+ray*limit;
  float dist=length(surface.xz);
  if(surface.y<.13 && dist<3.1){
    float n=folds(surface*4.);
    // Hot pressure front kicking dust out of the turf, then cooling ash.
    float front=dist-2.68*(1.-exp(-6.4*t))+.1*n;
    float wave=exp(-35.*front*front-5.8*t);
    color+=vec3(2.,1.1,.44)*wave*max(.0,1.+n);
    float charred=1.-smoothstep(.24,.99,dist+.32*n);
    color=mix(color,vec3(.038,.021,.011)*(1.+n),charred*(1.-smoothstep(1.5,4.2,t)));
  }
  if(t>2.75)return color;
  float spread=1.-exp(-10.*t);
  float radius=.22+1.04*spread+.21*t;
  vec3 center=vec3(.27*t*t,.22+.43*spread+.84*t,-.16*t);
  vec3 scale=vec3(radius,radius*(.86+.29*t),radius);
  vec3 q=(eye-center)/scale,dr=ray/scale;
  float aa=dot(dr,dr),b=dot(q,dr),h=b*b-aa*(dot(q,q)-1.96);
  if(h<=0.)return color;
  float start=max(0.,(-b-sqrt(h))/aa),end=min(limit,(-b+sqrt(h))/aa);
  if(end<=start)return color;
  float stepSize=(end-start)/48.;
  vec3 sum=vec3(0.);
  float trans=1.,fade=1.-smoothstep(.53,2.75,t);
  for(int i=0;i<48;i++){
    vec3 w=eye+ray*(start+stepSize*(float(i)+jitter));
    if(w.y<.012)continue;
    vec3 p=(w-center)/scale;
    vec3 u=p*3.4-vec3(.25*t,1.76*t,.2*t);
    float r=length(p);
    float curl=texNoise(1.52*u.yzx+vec3(.0,.0,t));
    float n=folds(u+vec3(curl,-curl,curl)*.35);
    float cloud=.84-r+.63*n;
    float density=smoothstep(.0,.34,cloud)*fade;
    if(density<.001)continue;
    float extinction=1.-exp(-stepSize*density*(14.-3.4*t));
    float lit=clamp(.45+.28*p.y+.48*(n-texNoise(u+vec3(.38,.62,-.45))),.0,1.);
    vec3 smoke=mix(vec3(.016,.012,.009),vec3(.285,.246,.21),lit*lit);
    smoke+=vec3(.14,.138,.13)*smoothstep(.55,1.85,t);
    // Fiery pockets behind a cooler shell of rolling soot.
    float heat=clamp(1.57-1.86*t-.92*r+.83*curl+.41*n+.18*texNoise(u*10.),0.,1.);
    vec3 flame=vec3(8.*pow(heat,2.65),2.93*pow(heat,5.5),.67*pow(heat,10.));
    flame+=vec3(14.,9.,5.)*exp(-32.*t)*density;
    sum+=trans*extinction*(smoke+flame);
    trans*=1.-extinction;
    if(trans<.012)break;
  }
  return color*trans+sum;
}`

const stone = new T.DodecahedronGeometry(1),
  spark = new T.SphereGeometry(1, 6, 4),
  soil = mat(0xffffff, { roughness: 1 }),
  fire = new T.MeshBasicMaterial({
    color: 0xffffff,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
const colors = [0x392613, 0x583418, 0x93643a, 0x50731a, 0x7c1811]
const up = v(0, 1, 0),
  temp = new T.Object3D(),
  vel = v(),
  tint = new T.Color()
function volley(parent, count, hot, small) {
  const cloud = new T.InstancedMesh(
    hot ? spark : stone,
    hot ? fire : soil,
    count,
  )
  cloud.frustumCulled = false
  cloud.castShadow = !hot
  parent.add(cloud)
  const pieces = []
  for (let i = 0; i < count; i++) {
    const angle = i * 2.39996,
      speed =
        (hot ? 5 + Math.random() * 8 : 0.4 + Math.random() * 4.2) *
        (small ? 0.38 : 1)
    const size =
      (hot
        ? 0.002 + Math.random() * 0.008
        : 0.012 + 0.053 * Math.random() ** 3) * (small ? 0.56 : 1)
    const kind = i % 5
    pieces.push({
      p: v(
        Math.cos(angle) * 0.11,
        small ? 0.068 : 0.21,
        Math.sin(angle) * 0.11,
      ),
      velocity: v(
        Math.cos(angle) * speed,
        (small ? 0.6 : 2) + Math.random() * (small ? 1.65 : hot ? 6 : 4.7),
        Math.sin(angle) * speed,
      ),
      spin: Math.random() * 24,
      size,
      kind,
      life: small
        ? 0.5 + Math.random() * 0.34
        : hot
          ? 0.16 + Math.random() * 0.56
          : 1.4 + Math.random() * 1.3,
    })
    if (!hot) cloud.setColorAt(i, tint.setHex(colors[small ? i % 4 : kind]))
  }
  let time = 0
  return (age) => {
    const dt = age - time
    time = age
    let active = 0
    for (const part of pieces) {
      const { p, velocity, size, kind, life } = part
      if (age > life) continue
      for (let remain = dt; remain > 0; remain -= 1 / 120) {
        const h = Math.min(remain, 1 / 120)
        velocity.y -= 9.81 * h
        velocity.multiplyScalar(Math.exp(-(hot ? 2.2 : 0.77) * h))
        p.addScaledVector(velocity, h)
        if (p.y < 0.034 + size * 0.42) {
          p.y = 0.034 + size * 0.42
          velocity.y = Math.abs(velocity.y) * 0.32
          velocity.x *= 0.68
          velocity.z *= 0.68
          part.spin *= 0.75
        }
      }
      const r = size * Math.min(1, (life - age) * 6)
      temp.position.copy(p)
      if (hot) {
        temp.quaternion.setFromUnitVectors(up, vel.copy(velocity).normalize())
        temp.scale.set(r, 0.013 * velocity.length() + r, r)
        cloud.setColorAt(
          active,
          tint
            .setRGB(14, 4.3 * (1 - age / life), 0.45)
            .multiplyScalar(1 - age / life),
        )
      } else {
        temp.rotation.set(part.spin * age, kind + part.spin * 0.64 * age, kind)
        temp.scale.set(
          r,
          kind === 3 ? r * 2.4 : r * 0.72,
          kind >= 3 ? r * 0.21 : r * 0.86,
        )
      }
      temp.updateMatrix()
      cloud.setMatrixAt(active++, temp.matrix)
    }
    cloud.count = active
    cloud.instanceMatrix.needsUpdate = true
    if (hot) cloud.instanceColor.needsUpdate = true
  }
}
export function spray(small) {
  const o = group(),
    clumps = volley(o, small ? 33 : 185, false, small)
  const sparks = small ? null : volley(o, 142, true, false)
  o.advance = (age) => {
    clumps(age)
    sparks?.(age)
  }
  o.dispose = () => o.children.forEach((m) => m.dispose())
  return o
}
