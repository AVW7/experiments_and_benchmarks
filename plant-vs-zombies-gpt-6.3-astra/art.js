import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export { T }
export const PI = Math.PI,
  tau = 2 * PI,
  v = (...a) => new T.Vector3(...a)
let seed = 461
export function rnd(a = 0, b = 1) {
  seed = (1664525 * seed + 1013904223) >>> 0
  return a + ((b - a) * seed) / 4294967296
}
export const mat = (color, extra = {}) =>
  new T.MeshStandardMaterial({ color, roughness: 0.68, ...extra })
const mats = new Map()
function material(m) {
  if (m.isMaterial) return m
  if (!mats.has(m)) mats.set(m, mat(m))
  return mats.get(m)
}
export function group(p, x = 0, y = 0, z = 0) {
  let g = new T.Group()
  p?.add(g)
  g.position.set(x, y, z)
  return g
}
export function mesh(p, g, m, x = 0, y = 0, z = 0) {
  let o = new T.Mesh(g, material(m))
  o.position.set(x, y, z)
  p?.add(o)
  o.castShadow = o.receiveShadow = true
  return o
}
const shapes = new Map()
function cached(key, fn) {
  if (!shapes.has(key)) shapes.set(key, fn())
  return shapes.get(key)
}
export function orb(p, m, x, y, z, a, b = a, c = a, n = 24) {
  let o = mesh(
    p,
    cached('s' + n, () => new T.SphereGeometry(1, n, (n * 0.667) | 0)),
    m,
    x,
    y,
    z,
  )
  o.scale.set(a, b, c)
  return o
}
export function box(p, m, x, y, z, a, b, c, r = 0) {
  if (r > 0)
    return mesh(
      p,
      cached([a, b, c, r].join(), () => new RoundedBoxGeometry(a, b, c, 2, r)),
      m,
      x,
      y,
      z,
    )
  let o = mesh(
    p,
    cached('b', () => new T.BoxGeometry()),
    m,
    x,
    y,
    z,
  )
  o.scale.set(a, b, c)
  return o
}
export function cyl(p, m, x, y, z, r, h, b = r, n = 32) {
  return mesh(
    p,
    cached('c' + [r, h, b, n], () => new T.CylinderGeometry(r, b, h, n)),
    m,
    x,
    y,
    z,
  )
}
export function ring(p, m, x, y, z, r, t) {
  return mesh(
    p,
    cached('t' + [r, t], () => new T.TorusGeometry(r, t, 10, 40)),
    m,
    x,
    y,
    z,
  )
}
export function path(p, m, pts, r, n = 20, k = 8) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((a) => v(...a))),
      n,
      r,
      k,
    ),
    m,
  )
}
export function lathe(p, m, pts, n = 60) {
  return mesh(
    p,
    new T.LatheGeometry(
      pts.map(([x, y]) => new T.Vector2(x, y)),
      n,
    ),
    m,
  )
}
export function geo(pos, idx, uv, colors) {
  const g = new T.BufferGeometry()
  for (const [a, data, k] of [
    ['position', pos, 3],
    ['uv', uv, 2],
    ['color', colors, 3],
  ])
    if (data) g.setAttribute(a, new T.Float32BufferAttribute(data, k))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
export function surface(nx, ny, fn) {
  let pos = [],
    idx = [],
    uv = []
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      let k = i + j * (nx + 1)
      pos.push(...fn(i / nx, j / ny))
      uv.push(i / nx, j / ny)
      if (i * j) idx.push(k - nx - 2, k - nx - 1, k, k - nx - 2, k, k - 1)
    }
  return geo(pos, idx, uv)
}
// Collapse rigid subassemblies before cloning animated rigs.
export function batch(p) {
  let sets = new Map()
  p.updateWorldMatrix(true, true)
  let inv = p.matrixWorld.clone().invert()
  p.traverse((o) => {
    if (
      !o.isMesh ||
      o.isInstancedMesh ||
      o.material.transparent ||
      o.geometry.attributes.color
    )
      return
    calibrate(o)
    let m = o.material
    if (!sets.has(m)) sets.set(m, [])
    sets.get(m).push(o)
  })
  for (let [m, set] of sets) {
    if (set.length < 2) continue
    let gs = set.map((o) => {
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
      o.removeFromParent()
      return g
    })
    let o = mesh(p, mergeGeometries(gs), m)
    o.castShadow = set[0].castShadow
  }
  return p
}
export function tile(name, u, w = u, strength = 0.7) {
  let get = (s) => {
    let t = new T.TextureLoader().load('assets/' + name + '_' + s + '.jpg')
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.repeat.set(u, w)
    t.anisotropy = 8
    return t
  }
  let map = get(name === 'soil' ? 'diff' : 'Diffuse')
  map.colorSpace = T.SRGBColorSpace
  return {
    map,
    normalMap: get('nor_gl'),
    normalScale: new T.Vector2(strength, strength),
  }
}
function noise(fabric) {
  let N = 512,
    b = new Uint8Array(N * N * 4)
  for (let i = 0; i < N * N; i++) {
    let x = i % N,
      y = (i / N) | 0
    let val =
      128 +
      rnd(-36, 36) +
      14 * Math.sin(0.19 * x + Math.sin(0.23 * y)) +
      12 * Math.cos(0.07 * y + 0.11 * x)
    if (fabric)
      val +=
        ((x >> 2) + (y >> 2)) % 2
          ? 44 * Math.sin(x * 1.56)
          : 44 * Math.sin(y * 1.56)
    b.set([val, val, val, 255], i * 4)
  }
  let t = new T.DataTexture(b, N, N)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.generateMipmaps = true
  t.minFilter = T.LinearMipmapLinearFilter
  t.magFilter = T.LinearFilter
  t.needsUpdate = true
  return t
}
const pores = noise(false),
  weave = noise(true)
export const skin = (c, r = 0.42, s = 0.0012) =>
  mat(c, { roughness: r, bumpMap: pores, bumpScale: s * 127 })
export const cloth = (c) =>
  mat(c, { roughness: 0.91, bumpMap: weave, bumpScale: 0.57 })
export function gradient(stops) {
  let c = document.createElement('canvas')
  c.width = c.height = 128
  let ctx = c.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  stops.forEach(([k, col]) => g.addColorStop(k, col))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  let t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  return t
}
const shade = new T.MeshBasicMaterial({
  map: gradient([
    [0, '#261202dd'],
    [0.42, '#29150477'],
    [1, '#19150500'],
  ]),
  transparent: true,
  depthWrite: false,
})
export function shadow(p, x, z, a, b = a, h = 0.014) {
  let o = mesh(
    p,
    cached('plane', () => new T.PlaneGeometry()),
    shade,
    x,
    h,
    z,
  )
  o.rotation.x = -PI / 2
  o.scale.set(a, b, 1)
  o.castShadow = false
  return o
}

// Scan width in metres per UV repeat. Geometry dimensions are in metres too.
const scans = {}
export function scan(name, width, color, boost = 1, strength = 1) {
  if (!scans[name]) {
    const get = (s) => {
      let t = new T.TextureLoader().load('assets/' + name + '_' + s + '.jpg')
      t.wrapS = t.wrapT = T.RepeatWrapping
      t.anisotropy = 8
      return t
    }
    const map = get('diff')
    map.colorSpace = T.SRGBColorSpace
    scans[name] = { map, normalMap: get('nor_gl'), roughnessMap: get('rough') }
  }
  let m = mat(color, {
    ...scans[name],
    normalScale: new T.Vector2(strength, strength),
    roughness: 1,
  })
  m.color.multiplyScalar(boost)
  m.metres = width
  if (name !== 'white_planks_clean') {
    m.onBeforeCompile = (shader) => {
      shader.uniforms.patina = { value: poreMap }
      shader.fragmentShader =
        'uniform sampler2D patina;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
 #include <map_fragment>
 float dirt=texture2D(patina,vMapUv*.48).r;
 float fleck=texture2D(patina,vMapUv*1.87).r;
 diffuseColor.rgb*=clamp(1.+1.45*(dirt-.71)+1.2*(fleck-.71),.38,1.55);
 diffuseColor.rgb+=vec3(.033,.019,.006)*smoothstep(.76,.89,dirt);
 `,
        )
    }
  }
  return m
}
function calibrate(o) {
  let m = o.material
  if (!m.metres || o.userData.mapped) return
  o.userData.mapped = true
  let g = (o.geometry = o.geometry.clone()),
    p = g.parameters,
    uv = g.attributes.uv
  let u = 1,
    w = 1
  // The six box faces usually have three different physical aspect ratios.
  // Preserve the built-in UVs over the bevels, scale each face independently.
  if (
    m.projectBox &&
    (g.type === 'BoxGeometry' || g.type === 'RoundedBoxGeometry')
  ) {
    const x = p.width * o.scale.x,
      y = p.height * o.scale.y,
      z = p.depth * o.scale.z
    for (let j = 0; j < uv.count; j++) {
      const axis = Math.floor((j * 3) / uv.count)
      uv.setXY(
        j,
        (uv.getX(j) * (axis === 0 ? z : x)) / m.metres +
          o.position.x * 0.61 +
          o.position.z * 0.83,
        (uv.getY(j) * (axis === 1 ? z : y)) / m.metres + o.position.y * 0.69,
      )
    }
    return
  }
  if (g.type === 'SphereGeometry') {
    u = (tau * (o.scale.x + o.scale.z)) / 2
    w = PI * o.scale.y
  } else if (g.type === 'CylinderGeometry') {
    u = PI * (p.radiusTop + p.radiusBottom)
    w = p.height
  } else if (g.type === 'LatheGeometry') {
    u = tau * Math.max(...p.points.map((a) => a.x))
    w =
      Math.max(...p.points.map((a) => a.y)) -
      Math.min(...p.points.map((a) => a.y))
  } else if (g.type === 'BoxGeometry') {
    u = o.scale.x
    w = o.scale.y
  } else if (g.type === 'TubeGeometry') {
    u = p.path.getLength()
    w = tau * p.radius
  } else if (g.type !== 'ExtrudeGeometry') {
    g.computeBoundingBox()
    let s = g.boundingBox.getSize(v())
    u = s.x
    w = Math.max(s.y, s.z)
  }
  for (let j = 0; j < uv.count; j++)
    uv.setXY(j, (uv.getX(j) * u) / m.metres, (uv.getY(j) * w) / m.metres)
}
function pattern(size, fn) {
  let data = new Uint8Array(size * size * 4)
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      let c = fn(i / size, j / size)
      data.set(
        [
          Math.max(0, Math.min(255, c)),
          Math.max(0, Math.min(255, c)),
          Math.max(0, Math.min(255, c)),
          255,
        ],
        (i + j * size) * 4,
      )
    }
  let t = new T.DataTexture(data, size, size)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  t.generateMipmaps = true
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.needsUpdate = true
  return t
}
const oldSeed = seed
const lattice = Float32Array.from({ length: 256 * 256 }, () => rnd(-1, 1))
function fb(x, y, n) {
  let a = (x * n) | 0,
    b = (y * n) | 0,
    f = x * n - a,
    g = y * n - b
  f = f * f * (3 - 2 * f)
  g = g * g * (3 - 2 * g)
  function at(i, j) {
    return lattice[(i % n) + (j % n) * 256]
  }
  return (
    (at(a, b) * (1 - f) + at(a + 1, b) * f) * (1 - g) +
    (at(a, b + 1) * (1 - f) + at(a + 1, b + 1) * f) * g
  )
}
const poreMap = pattern(
  768,
  (u, w) =>
    182 +
    fb(u, w, 5) * 31 +
    fb(u, w, 18) * 23 +
    fb(u, w, 49) * 15 +
    fb(u, w, 175) * 23 +
    rnd(-20, 20) -
    (rnd() < 0.017 ? 73 : 0),
)
const bladeMap = pattern(512, (u, w) => {
  let a = Math.abs(u - 0.5),
    y = w - 0.33 * a - 0.18 * a * a + 0.005 * fb(u, w, 23)
  let stem = Math.exp(-a * 107) * 84,
    side = Math.pow(Math.max(0, Math.cos(79 * y)), 14) * 48
  return (
    162 +
    stem +
    side +
    fb(u, w, 9) * 26 +
    fb(u, w, 49) * 22 +
    fb(u, w, 180) * 18 +
    rnd(-14, 14)
  )
})
seed = oldSeed
export function organic(c, leaf = false) {
  let map = leaf ? bladeMap : poreMap
  let m = mat(c, {
    map,
    bumpMap: map,
    bumpScale: leaf ? 0.89 : 0.51,
    roughness: leaf ? 0.51 : 0.44,
  })
  m.color.multiplyScalar(1.33)
  if (!leaf) m.metres = 0.41
  return m
}
