// Plant meshes use metre coordinates. The normal maps carry roughness in alpha.
import {
  T,
  PI,
  tau,
  v,
  mesh,
  group,
  mat,
  orb,
  surface,
  geo,
  path,
  skin,
} from './art.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const { sin, cos, sqrt, abs, exp, max, min, pow } = Math
const clamp = (x) => max(0, min(1, x)),
  bell = (x) => exp(-x * x)
function random(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
const loader = new T.TextureLoader()
async function pigment(name, translucency, strength) {
  const [map, normalMap] = await Promise.all(
    [name, name + '-relief'].map((s) =>
      loader.loadAsync('./assets/' + s + '.png'),
    ),
  )
  map.colorSpace = T.SRGBColorSpace
  for (let t of [map, normalMap]) {
    t.anisotropy = 8
    if (name === 'cuticle') t.wrapS = T.RepeatWrapping
  }
  const m = mat(0xffffff, {
    map,
    normalMap,
    normalScale: new T.Vector2(strength, strength),
    side: T.DoubleSide,
    vertexColors: true,
  })
  // Thin leaves and petals transmit a warm fraction of the incident light.
  m.customProgramCacheKey = () => name
  m.onBeforeCompile = (shader) => {
    shader.uniforms.thinness = { value: translucency }
    shader.fragmentShader =
      'uniform float thinness;\n' +
      shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          'float roughnessFactor=mix(.94,texture2D(normalMap,vNormalMapUv).a,smoothstep(.006,.14,vColor.g));',
        )
        .replace(
          '#include <opaque_fragment>',
          `
    #if NUM_DIR_LIGHTS > 0
      vec3 sunDir=directionalLights[0].direction;
      float thinLight=max(0.,dot(-normal,sunDir));
      float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      vec3 tint=mix(diffuseColor.rgb,sqrt(diffuseColor.rgb),.21)*vec3(1.,.9,.46);
      outgoingLight*=mix(.14,1.,smoothstep(.008,.135,vColor.g));
      outgoingLight+=thinness*tint*(.07+thinLight*.86+.24*edge)*directionalLights[0].color*.318;
    #endif
    #include <opaque_fragment>`,
        )
  }
  return m
}
const [blade, silk, rind] = await Promise.all([
  pigment('lamina', 0.54, 1.1),
  pigment('ray', 0.87, 0.85),
  pigment('cuticle', 0.14, 0.95),
])
const ink = new T.MeshPhysicalMaterial({
  color: 0x1d0d04,
  roughness: 0.11,
  clearcoat: 1,
  clearcoatRoughness: 0.055,
})
const shine = new T.MeshBasicMaterial({ color: 0xfff7de })
const pollen = mat(0xffffff, {
  vertexColors: true,
  roughness: 0.76,
  side: T.DoubleSide,
})
const filament = mat(0xffffff, {
  vertexColors: true,
  roughness: 0.58,
  side: T.DoubleSide,
})
// Light concentrates opposite the sky reflection. The underlying
// epidermis stays visible through the centre of each drop.
const dew = new T.MeshPhysicalMaterial({
  color: 0x182b0a,
  roughness: 0.045,
  clearcoat: 1,
  clearcoatRoughness: 0.02,
  ior: 1.333,
  transparent: true,
  opacity: 0.63,
  depthWrite: false,
})
dew.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
 vec3 N=normal, V=normalize(vViewPosition);
 float rim=1.-abs(dot(N,V));
 vec3 sky=normalize(mat3(viewMatrix)*vec3(.45,.9,.29));
 vec3 halfVector=normalize(V+sky);
 float glint=pow(max(dot(halfVector,N),0.),142.);
 float lightArc=pow(max(dot(normalize(V-.63*sky),N),0.),26.);
 float skyArc=pow(max(dot(halfVector,N),0.),21.);
 outgoingLight+=vec3(1.,1.,.93)*(glint*4.+.33*skyArc)+vec3(.83,1.,.34)*lightArc*.61+vec3(.65,.86,1.)*pow(rim,4.);
 diffuseColor.a=clamp(.35+.51*rim+glint+lightArc*.35+skyArc*.32,0.,1.);
 #include <opaque_fragment>`,
  )
}
function beads(parent, drops) {
  // Small oblate beads, flattened along the normal at their contact patch.
  let pieces = []
  for (let [p, n, r] of drops) {
    let q = new T.Quaternion().setFromUnitVectors(v(0, 1, 0), n)
    let origin = p.clone().addScaledVector(n, r * 0.26)
    pieces.push(
      new T.SphereGeometry(1, 16, 10)
        .scale(r, r * 0.8, r)
        .applyQuaternion(q)
        .translate(...origin.toArray()),
    )
  }
  const beads = mesh(parent, join(pieces), dew)
  beads.castShadow = false
}
function eye(p, x, y, z, w, h, yaw, pitch) {
  const g = group(p, x, y, z)
  g.rotation.set(pitch, yaw, 0, 'YXZ')
  orb(g, ink, 0, 0, 0, w, h, w * 0.79, 48)
  orb(
    g,
    shine,
    w * 0.14,
    h * 0.37,
    w * 0.716,
    w * 0.176,
    w * 0.225,
    w * 0.108,
    18,
  )
  orb(
    g,
    shine,
    -w * 0.29,
    h * 0.224,
    w * 0.739,
    w * 0.064,
    w * 0.079,
    w * 0.05,
    12,
  )
}
function leafPoint(u, t, seed, flower) {
  const f = 2 * u - 1,
    d = abs(f),
    k = seed * 7.17
  const arch = max(0, sin(t * PI))
  const width =
    (flower ? 0.16 : 0.145) *
    pow(arch, flower ? 0.605 : 0.78) *
    (1.15 - 0.35 * t)
  const jag = flower ? 0.035 : 0.012
  const rim =
    1 +
    jag * d ** 4 * (abs(sin(18 * PI * t + sin(9 * t + k))) - 0.5) +
    0.021 * sin(17 * t + k + f)
  const x = width * f * rim + 0.033 * sin(t * PI) * sin(k + t * 2.4)
  const y =
    (0.146 + 0.023 * cos(k)) * arch -
    0.055 * d * arch +
    0.027 * sin(4 * t + k) * f * arch +
    0.008 * sin(18 * t + k) * d ** 3 * arch +
    0.006 * bell(f * 28) * (1 - t)
  const z = 0.434 * t + 0.019 * f * f * arch + 0.009 * sin(k) * t
  return [x, y, z]
}
function leaf(seed, flower, hi) {
  const k = seed * 7.17
  return colored(hi ? 42 : 14, hi ? 86 : 22, (u, t) => {
    let f = u * 2 - 1,
      bright = 0.48 + 0.49 * sin(PI * 0.79 * t) + 0.09 * sin(k)
    return [
      ...leafPoint(u, t, seed, flower),
      bright * (flower ? 0.93 : 1.19),
      bright * (flower ? 0.83 : 1.05),
      bright * (flower ? 1.18 : 0.98),
      seed % 2 ? 1 - u : u,
      t +
        0.028 * sin(k + 9 * t) * sin(PI * t) +
        0.01 * sin(5 * f + k) * sin(PI * t),
    ]
  })
}
function onLeaf(seed, flower, u, t, r, transform) {
  const pos = (a, b) =>
    v(...leafPoint(a, b, seed, flower)).applyMatrix4(transform)
  let p = pos(u, t),
    n = pos(u, t + 0.001)
      .sub(p)
      .cross(pos(u + 0.001, t).sub(p))
      .normalize()
  return [p, n, r]
}
function rosette(p, flower) {
  let drops = []
  const parts = [[], []]
  for (let j = 0; j < 6; j++) {
    const rot = new T.Euler(0, (j * tau) / 6 + 0.15 + 0.107 * sin(j * 11), 0)
    let factor = (j % 2 ? 0.88 : 1) + 0.044 * cos(j * 5)
    let scale = v(factor, 0.97 + 0.25 * cos(j * 5), factor)
    const m = new T.Matrix4().compose(
      v(0, 0.106 + 0.024 * (j % 2), 0),
      new T.Quaternion().setFromEuler(rot),
      scale,
    )
    for (let i = 0; i < 2; i++)
      parts[i].push(leaf(j, flower, !i).applyMatrix4(m))
    for (let [u, t, r] of [
      [0.358, 0.636, 0.016],
      [0.453, 0.741, 0.005],
      [0.668, 0.481, 0.007],
      [0.376, 0.695, 0.003],
      [0.192, 0.468, 0.003],
      [0.62, 0.627, 0.002],
      [0.477, 0.772, 0.0018],
      [0.738, 0.378, 0.0024],
    ]) {
      if (j % 3 === 1 && r > 0.009) continue
      drops.push(
        onLeaf(
          j,
          flower,
          u + 0.094 * sin(j * 4 + t),
          t + 0.14 * sin(j * 4.73 + u * 6),
          r * (1 + 0.23 * sin(j * 3)),
          m,
        ),
      )
    }
  }
  detail(p, blade, (hi) => join(parts[hi ? 0 : 1]))
  beads(p, drops)
}
function shoot(t, a) {
  let r =
    0.042 +
    0.039 * exp(-15 * t) +
    0.012 * exp(-17 * (1 - t)) +
    0.0016 * cos(14 * a + 1.4 * t)
  return [
    -0.059 * sin(t * PI) + sin(a) * r,
    0.7 * t,
    0.014 * sin(t * PI) + r * cos(a),
  ]
}
function stem(hi) {
  return colored(hi ? 92 : 28, hi ? 50 : 16, (u, t) => {
    let a = u * tau,
      q = 0.59 + 0.19 * cos(a * 14 + t * 1.4) + 0.14 * sin(t * PI)
    return [...shoot(t, a), 0.76 * q, 0.68 * q, 0.67 * q, u, t]
  })
}
// Tapered fine hairs and filaments, batched into a single indexed mesh.
function hairs() {
  let pos = [],
    colors = [],
    idx = [],
    uv = []
  return {
    add(origin, dir, r, tint) {
      let b = pos.length / 3
      let n = dir.clone().normalize(),
        a = v(0, 1, 0)
      if (abs(n.y) > 0.97) a = v(0, 0, 1)
      a.cross(n).normalize().multiplyScalar(r)
      let c = n.clone().cross(a)
      for (let j = 0; j < 3; j++) {
        let w = (tau * j) / 3
        pos.push(
          origin.x + a.x * cos(w) + c.x * sin(w),
          origin.y + a.y * cos(w) + c.y * sin(w),
          origin.z + a.z * cos(w) + c.z * sin(w),
        )
        colors.push(...tint)
        uv.push(0, 0)
        idx.push(b + j, b + ((j + 1) % 3), b + 3)
      }
      pos.push(origin.x + dir.x, origin.y + dir.y, origin.z + dir.z)
      colors.push(...tint.map((n) => n * 1.42))
      uv.push(0.5, 1)
    },
    make() {
      return geo(pos, idx, uv, colors)
    },
  }
}
export function foliage(root, type) {
  const base = group(root)
  base.name = 'rosette'
  rosette(base, type === 1)
  const stalk = group(root)
  stalk.name = 'stalk'
  detail(stalk, rind, stem)
  let fine = hairs(),
    rand = random(2313)
  for (let i = 0; i < 1550; i++) {
    let a = rand() * tau,
      t = rand() * 0.77,
      q = 0.003 + rand() * 0.007
    fine.add(
      v(...shoot(t, a)),
      v(sin(a) * q, q * 0.63, cos(a) * q),
      0.00049,
      [0.49, 0.61, 0.137],
    )
  }
  const hairsMesh = mesh(stalk, fine.make(), filament)
  hairsMesh.castShadow = false
}

// Profile along the shooting axis. The outer wall folds back over itself
// at the rim and descends into a tapered, progressively darker throat.
const profile = new T.CatmullRomCurve3(
  [
    [0, -0.327],
    [0.118, -0.306],
    [0.229, -0.229],
    [0.294, -0.106],
    [0.308, -0.025],
    [0.298, 0.054],
    [0.257, 0.13],
    [0.187, 0.198],
    [0.137, 0.252],
    [0.12, 0.306],
    [0.128, 0.357],
    [0.156, 0.397],
    [0.171, 0.42],
    [0.163, 0.439],
    [0.145, 0.443],
    [0.127, 0.429],
    [0.112, 0.399],
    [0.094, 0.337],
    [0.079, 0.236],
    [0.06, 0.159],
    [0, 0.128],
  ].map(([r, z]) => v(r, z, 0)),
)
function peaPoint(u, t) {
  const p = profile.getPoint(t)
  let a = (u - 0.5) * tau,
    lip = bell((t - 0.673) / 0.16)
  let r =
    p.x *
    (1 +
      0.011 * sin(a * 7 + 0.5) +
      0.007 * cos(a * 4) +
      lip * 0.012 * sin(a * 17 + t * 4))
  r +=
    0.00092 * lip * sin(33 * a + 2 * t) +
    0.0032 * bell((t - 0.565) * 9) * sin(12 * a - 0.6)
  let x = -r * sin(a) - 0.024 * (1 - clamp((t - 0.34) * 4))
  let y = r * cos(a) * (0.925 + 0.075 * clamp((t - 0.36) * 5))
  let z = p.y + 0.0038 * cos(a * 5) * lip
  const socket = Math.hypot(
    (abs(x + 0.024) - 0.155) / 0.043,
    (y - 0.11) / 0.074,
  )
  z +=
    (0.004 * bell((socket - 1) * 6) - 0.011 * bell(socket)) *
    clamp((z - 0.08) * 13)
  return [x, y, z]
}
function bulb(hi) {
  return colored(hi ? 220 : 68, hi ? 150 : 54, (u, t) => {
    const [x, y, z] = peaPoint(u, t)
    let a = tau * (u - 0.5),
      lip = bell((t - 0.68) * 12)
    let brightness =
      (0.76 + y * 0.84 + 0.074 * sin(a * 8) + lip * 0.29) *
      (1 - 0.975 * clamp((t - 0.71) / 0.165))
    let distance = Math.hypot(
      (abs(x + 0.024) - 0.156) / 0.045,
      (y - 0.109) / 0.082,
    )
    let lid = 1 - 0.53 * bell(distance * 0.86) * clamp((z - 0.11) * 18)
    let light = brightness * lid
    let gold = bell((t - 0.68) * 15)
    return [
      x,
      y,
      z,
      light * (1.04 + 0.34 * gold),
      light,
      light * (0.96 + 0.57 * gold),
      u,
      t,
    ]
  })
}

export function pea(head) {
  detail(head, rind, bulb)
  for (let i of [-1, 1]) {
    eye(head, 0.155 * i - 0.024, 0.11, 0.194, 0.036, 0.062, i * 0.59, -0.42)
  }
  const drops = []
  for (let [u, t, r] of [
    [0.691, 0.257, 0.016],
    [0.711, 0.266, 0.006],
    [0.725, 0.232, 0.003],
    [0.657, 0.291, 0.004],
    [0.643, 0.275, 0.002],
    [0.583, 0.217, 0.009],
    [0.577, 0.235, 0.002],
    [0.554, 0.181, 0.003],
    [0.631, 0.4, 0.005],
    [0.725, 0.335, 0.006],
    [0.744, 0.345, 0.002],
    [0.697, 0.373, 0.003],
    [0.67, 0.203, 0.0025],
    [0.697, 0.282, 0.003],
    [0.559, 0.155, 0.008],
    [0.81, 0.266, 0.005],
    [0.355, 0.221, 0.011],
    [0.32, 0.233, 0.004],
    [0.6, 0.535, 0.004],
    [0.774, 0.551, 0.006],
  ]) {
    let p = v(...peaPoint(u, t)),
      n = v(...peaPoint(u + 0.0001, t))
        .sub(p)
        .cross(v(...peaPoint(u, t + 0.0001)).sub(p))
        .normalize()
    drops.push([p, n, r])
  }
  beads(head, drops)
  const crest = group(head, -0.016, 0.028, -0.301)
  crest.rotation.y = PI
  crest.rotation.x = 0.27
  crest.scale.set(0.55, 0.65, 0.56)
  detail(crest, blade, (hi) => leaf(2, false, hi))
}
// Sunflower ray florets have parallel striations, longitudinal folds,
// notched tips and two overlapping whorls. Curl varies by petal.
function petals(hi, head) {
  let parts = [],
    rand = random(439),
    dust = random(616),
    drops = [],
    stamens = hairs()
  for (let j = 0; j < 32; j++) {
    let inner = j >= 16,
      a = (tau * ((j % 16) + (inner ? 0.47 : 0) + rand() * 0.083)) / 16
    let length = 0.204 + rand() * 0.036 - (inner ? 0.028 : 0),
      w = 0.044 + rand() * 0.014
    let curl = rand() * 0.055 - (inner ? 0.024 : 0.096),
      phase = rand() * tau
    let twist = (rand() - 0.35) * 0.92,
      hue = 0.88 + rand() * 0.18
    const rayPoint = (u, t) => {
      let f = u * 2 - 1,
        edge = abs(f),
        base = sin(PI * t) ** 0.56
      let lobe = 0.82 + 0.19 * t + 0.036 * sin(8 * t + phase)
      let width = w * base * lobe * f * (1 + 0.034 * sin(t * 19 + phase) * edge)
      let l =
        0.208 +
        length * t +
        0.003 * sin(f * 11 + phase * 0.15) * t ** 5 -
        0.005 * bell(f * 8) * t ** 6 +
        0.003 * edge * sin(t * 34 + phase) * base
      let ripple =
        0.0019 * cos(f * PI * 3 + 0.37 * sin(8 * t)) +
        0.0011 * sin(f * 29 + phase)
      let z =
        (inner ? 0.034 : -0.012) +
        curl * t * t +
        0.032 * sin(PI * t) +
        (0.017 * f * f + ripple + 0.011 * sin(t * 13 + phase) * edge ** 4) *
          base
      let cross = width * cos(t * twist) + 0.012 * sin(4 * t + phase) * base
      let lum =
        (inner ? 1.03 : 0.86) *
        (0.55 + 0.53 * clamp(t * 2.4)) *
        (1 - 0.085 * cos(f * 11 + phase))
      return [
        l * sin(a) + cross * cos(a),
        l * cos(a) - cross * sin(a),
        z + width * sin(t * twist),
        lum,
        lum * hue,
        lum * hue * hue,
        j % 2 ? 1 - u : u,
        t + 0.028 * sin(phase + t * 5 + f) * base,
      ]
    }
    parts.push(colored(hi ? 32 : 10, hi ? 62 : 16, rayPoint))
    if (hi && inner) {
      function contact(u, t) {
        const pos = (a, b) => v(...rayPoint(a, b).slice(0, 3))
        const p = pos(u, t),
          n = pos(u + 0.001, t)
            .sub(p)
            .cross(pos(u, t + 0.001).sub(p))
            .normalize()
        return [p, n]
      }
      // Pollen grains cling along the inner folds and thin out towards the tip.
      for (let k = 0; k < 59; k++) {
        const [p, n] = contact(
          0.11 + 0.78 * dust(),
          0.28 + 0.48 * dust() ** 2.65,
        )
        const r = 0.00036 + 0.001 * dust()
        stamens.add(p, n.multiplyScalar(r * 1.6), r, [1.22, 0.63, 0.041])
      }
      if ([16, 18, 22, 25, 30].includes(j)) {
        const u = 0.33 + 0.36 * dust(),
          t = 0.48 + 0.21 * dust()
        for (let [du, dt, r] of [
          [0, 0, 0.0062],
          [0.109, 0.042, 0.00245],
          [-0.067, 0.072, 0.0017],
        ]) {
          drops.push([...contact(u + du, t + dt), r])
        }
      }
    }
  }
  if (hi) {
    beads(head, drops)
    const grains = mesh(head, stamens.make(), filament)
    grains.castShadow = false
  }
  return join(parts)
}
function calyx(hi) {
  let parts = []
  for (let i = 0; i < 16; i++) {
    let a = (i * tau) / 16
    parts.push(
      colored(hi ? 14 : 6, hi ? 24 : 9, (u, t) => {
        let d = u * 2 - 1,
          r = 0.03 + 0.296 * t,
          w = d * 0.069 * sin(t * PI) ** 0.82
        return [
          r * sin(a) + w * cos(a),
          r * cos(a) - w * sin(a),
          -0.117 +
            0.075 * t * t +
            0.026 * abs(d) * sin(t * PI) -
            0.019 * sin(8 * t + i) * t,
          0.75,
          0.82,
          0.86,
          u,
          t,
        ]
      }),
    )
  }
  return join(parts)
}
// A single indexed mesh of tapered, fluted florets in a Fermat spiral.
function disk(hi) {
  let rand = random(864),
    pos = [],
    indices = [],
    uv = [],
    colors = []
  let count = 1040,
    segs = hi ? 10 : 5
  let rings = hi
    ? [
        [0, 0.85, 0.46],
        [0.56, 1, 0.73],
        [0.93, 0.91, 0.96],
        [1, 0.625, 1.08],
        [0.81, 0.315, 0.7],
        [0.91, 0, 0.46],
      ]
    : [
        [0, 0.94, 0.59],
        [0.93, 0.84, 1],
        [1, 0, 0.87],
      ]
  for (let i = 0; i < count; i++) {
    let a = i * 2.3999632297,
      r = sqrt((i + 0.42) / count),
      x = sin(a) * 0.269 * r,
      y = cos(a) * 0.258 * r
    let z = 0.109 * sqrt(1 - r * r * 0.906)
    let high = 0.011 + rand() * 0.007 + 0.009 * r ** 6,
      width = 0.0092 * (0.865 + 0.23 * rand())
    let f = 0.58 + 0.81 * rand(),
      amber = clamp((r - 0.77) * 5.7),
      k = f * (0.95 - 0.44 * amber)
    let tone = [k * 0.52, k * (0.128 + rand() * 0.082), k * 0.036]
    const nx = (0.35 * x) / (z + 0.11),
      ny = (0.35 * y) / (z + 0.11)
    let base = pos.length / 3
    for (let [j, [h, s, l]] of rings.entries())
      for (let m = 0; m < segs; m++) {
        let b = (tau * m) / segs + a,
          rr = width * s * (m % 2 ? 1 : 0.772),
          dh = high * h * (m % 2 ? 1 : 0.85)
        let px = rr * cos(b),
          py = rr * sin(b)
        pos.push(x + px + nx * dh, y + py + ny * dh, z + dh - nx * px - ny * py)
        let val = l * (m % 2 ? 1 : 0.68)
        colors.push(tone[0] * val, tone[1] * val, tone[2] * val)
        uv.push(m / segs, h)
        let q = base + j * segs + m,
          next = base + j * segs + ((m + 1) % segs)
        if (j) indices.push(q - segs, next - segs, q, q, next - segs, next)
      }
  }
  return geo(pos, indices, uv, colors)
}
// Each open floret carries a ring of pollen-coated lobes and a pair
// of diverging styles. Distant florets resolve to a smaller tuft.
function pollenRing(hi) {
  let parts = hairs(),
    rand = random(711)
  let pos = [],
    idx = [],
    uv = [],
    colors = []
  function anther(p, d, w, hue) {
    let n = d.clone().normalize()
    let tangent = v(0, 1, 0).cross(n).normalize(),
      bitan = n.clone().cross(tangent)
    let l = pos.length / 3
    const shape = [
      [0.03, 0.5, 0.49],
      [0.68, 1, 0.86],
      [0.94, 0.87, 1.15],
      [1, 0.24, 1.31],
    ]
    for (let j = 0; j < shape.length; j++) {
      let [s, r, brightness] = shape[j]
      for (let k = 0; k < 5; k++) {
        let a = (k * tau) / 5,
          c = tangent
            .clone()
            .multiplyScalar(cos(a) * w * r)
            .addScaledVector(bitan, sin(a) * w * r)
        c.addScaledVector(d, s).add(p)
        pos.push(c.x, c.y, c.z)
        colors.push(hue * brightness, hue * brightness ** 2 * 0.47, 0.012)
        uv.push(k / 5, s)
        let i = l + j * 5 + k,
          m = l + j * 5 + ((k + 1) % 5)
        if (j) idx.push(i - 5, m - 5, i, i, m - 5, m)
      }
    }
  }
  for (let i = 0; i < 1040; i++) {
    let r = sqrt((i + 0.42) / 1040),
      a = i * 2.3999632297
    let x = sin(a),
      y = cos(a),
      z = 0.109 * sqrt(1 - r * r * 0.906)
    let outer = r > 0.775,
      n = outer ? (hi ? 6 : 4) : 2
    if (!outer && !hi) continue
    let length = 0.005 + 0.012 * rand() + 0.012 * r ** 10
    for (let j = 0; j < n; j++) {
      let b = (j * tau) / n + a,
        w = (outer ? 0.004 : 0.0015) * rand()
      let h = outer ? length * (0.61 + rand() * 0.48) : 0.004 + 0.003 * rand()
      let gold = outer ? 0.45 + rand() * 0.64 : 0.326 + rand() * 0.37
      let p = v(
        0.269 * r * x + w * cos(b) + 0.006 * x * r,
        0.258 * r * y + w * sin(b) + 0.006 * y * r,
        z + 0.012,
      )
      let d = v(
        0.004 * cos(b) + x * h * r * 0.64,
        0.004 * sin(b) + y * h * r * 0.64,
        h,
      )
      if (outer && hi) anther(p, d, 0.00165 + rand() * 0.00143, gold)
      else parts.add(p, d, outer ? 0.003 : 0.00154, [gold, gold * 0.42, 0.027])
    }
  }
  let g = parts.make()
  return hi ? join([geo(pos, idx, uv, colors), g]) : g
}
const diskBase = skin(0x6e3013, 0.86, 0.003),
  smile = skin(0x2c1007, 0.72)
export function flower(head) {
  orb(head, diskBase, 0, 0, 0, 0.278, 0.27, 0.109, 68)
  detail(head, blade, calyx)
  detail(head, silk, (hi) => petals(hi, head))
  detail(head, pollen, disk)
  detail(head, filament, pollenRing)
  for (let i of [-1, 1])
    eye(head, i * 0.098, 0.046, 0.119, 0.027, 0.052, i * 0.15, -0.06)
  for (let i of [-1, 1])
    orb(head, smile, 0.132 * i, -0.031, 0.108, 0.011, 0.011, 0.011, 18)
  path(
    head,
    smile,
    [
      [-0.132, -0.031, 0.108],
      [-0.088, -0.08, 0.112],
      [0, -0.101, 0.117],
      [0.088, -0.08, 0.112],
      [0.132, -0.031, 0.108],
    ],
    0.011,
    42,
    12,
  )
}

function colored(nx, ny, fn) {
  const data = [],
    uv = []
  let g = surface(nx, ny, (u, t) => {
    const [x, y, z, r, green, b, U = u, V = t] = fn(u, t)
    data.push(r, green, b)
    uv.push(U, V)
    return [x, y, z]
  })
  g.setAttribute('color', new T.Float32BufferAttribute(data, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  return g
}
function join(parts) {
  return parts.length === 1 ? parts[0] : mergeGeometries(parts)
}
// Keep the same profiles at play distance. Reserve fine tessellation for zoom.
function detail(root, m, build, cutoff = 7) {
  const level = new T.LOD()
  for (let hi of [true, false]) {
    const obj = mesh(null, build(hi), m)
    level.addLevel(obj, hi ? 0 : cutoff, 0.08)
  }
  root.add(level)
}
