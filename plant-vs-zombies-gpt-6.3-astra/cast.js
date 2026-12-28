import {
  T,
  PI,
  tau,
  v,
  rnd,
  mat,
  group,
  mesh,
  orb,
  box,
  ring,
  cyl,
  path,
  lathe,
  geo,
  surface,
  batch,
  skin,
  cloth,
  shadow,
  organic,
  scan,
} from './art.js'
const { cos, sin, sqrt, pow } = Math
import { pea, flower, foliage } from './botany.js'
const green = organic(0x418211, true),
  deep = skin(0x294408)
const black = mat(0x100b07, { roughness: 0.15 }),
  glint = new T.MeshBasicMaterial({ color: 0xffffff }),
  red = organic(0xdf0b14)
const leafGeo = surface(14, 24, (u, t) => {
  let e = 2 * u - 1,
    f = sin(t * PI) ** 0.68
  return [
    0.149 * e * f,
    0.13 * sin(PI * t) -
      0.058 * Math.abs(e) * f +
      0.016 * sin(7 * t + e * 2) * e,
    0.44 * t,
  ]
})
green.side = T.DoubleSide
function eye(p, x, y, z, w, h) {
  let e = group(p, x, y, z)
  orb(e, black, 0, 0, 0, w, h, w * 0.65, 32)
  orb(e, glint, w * 0.18, h * 0.42, w * 0.55, w * 0.26, w * 0.27, w * 0.16, 14)
  orb(
    e,
    glint,
    -w * 0.36,
    h * 0.11,
    w * 0.6,
    w * 0.115,
    w * 0.105,
    w * 0.07,
    10,
  )
}
function cherry(p) {
  for (let d of [-1, 1]) {
    let o = group(p, d * 0.198, 0.301, 0.015)
    o.rotation.y = d * 0.24
    orb(o, red, 0, 0, 0, 0.23, 0.234, 0.23, 52)
    for (let i of [-1, 1]) {
      eye(o, i * 0.079, 0.046, 0.21, 0.024, 0.049)
      box(
        o,
        black,
        i * 0.067,
        0.114,
        0.209,
        0.141,
        0.022,
        0.02,
        0.006,
      ).rotation.z = i * 0.43
    }
    path(
      o,
      black,
      [
        [-0.08, -0.089, 0.197],
        [0, -0.061, 0.226],
        [0.08, -0.089, 0.197],
      ],
      0.009,
    )
    path(
      p,
      deep,
      [
        [d * 0.198, 0.464, 0],
        [d * 0.144, 0.756, 0],
        [0, 0.873, 0],
      ],
      0.019,
    )
  }
  let l = mesh(p, leafGeo, green, 0, 0.867, 0)
  l.rotation.y = -1.45
}
const models = {}
function plantModel(type) {
  let root = group()
  shadow(root, 0, 0, 1.38, 1.17, 0.095)
  let fixed = group(root)
  if (type === 2) cherry(fixed)
  else {
    foliage(fixed, type)
    let h = group(root, 0, 0.709, 0)
    h.name = 'face'
    ;(type ? flower : pea)(h)
    batch(h)
  }
  batch(fixed)
  return root
}
export function plant(type) {
  models[type] ??= plantModel(type)
  let o = models[type].clone()
  o.face = o.getObjectByName('face')
  if (o.face) {
    o.stalk = o.getObjectByName('stalk')
    o.rosette = o.getObjectByName('rosette')
  }
  return o
}
export function posePlant(o, type, t, kick = 0) {
  if (!o.face) return
  let h = o.face
  h.position.set(
    0.029 * sin(t * 2.65) - kick * 0.095,
    0.71 + 0.022 * sin(t * 3.26),
    0,
  )
  // Bend from the soil with the recoil, keeping the stem inside the head.
  o.stalk.rotation.z = -Math.atan2(h.position.x, h.position.y)
  o.stalk.scale.y = h.position.y / 0.71
  o.rosette.rotation.y = 0.038 * sin(1.73 * t) + 0.105 * kick
  o.rosette.scale.y = 1 + 0.026 * sin(2.14 * t)
  h.rotation.set(
    (type ? -0.62 : -0.265) + 0.039 * cos(t * 2.4) - kick * 0.19,
    (type ? 0.19 : 1.11) + 0.061 * sin(t * 2.31),
    0.071 * sin(t * 2.65),
    'YXZ',
  )
}
const flesh = organic(0x85936c),
  dark = organic(0x48573b),
  lip = organic(0x727654),
  bone = skin(0xfff4ce, 0.38),
  mouth = skin(0x261313),
  suit = scan('poly_wool_herringbone', 0.27, 0x72442c, 6.7, 2.35),
  lapel = scan('poly_wool_herringbone', 0.27, 0x865233, 6.7, 2.2),
  seam = cloth(0x351c12),
  shirt = scan('cotton_jersey', 0.264, 0xffedcc, 2.1, 1.45),
  tie = scan('cotton_jersey', 0.264, 0xc3200d, 2.2, 1.57),
  blue = scan('denim_fabric_03', 0.271, 0xc3c5ce, 1.29, 1.79),
  cuff = scan('denim_fabric_03', 0.271, 0xeeeeef, 1.64, 1.76),
  boot = scan('brown_leather', 0.4, 0xffefe1, 1.43, 1.49),
  sole = skin(0x20100b),
  orange = organic(0xff6706)
const thread = cloth(0xb98b56),
  stitch = skin(0x9c7849),
  metal = mat(0xb48438, { metalness: 0.63, roughness: 0.42 })
function stitches(p, a, b, n, r = 0.0017, m = thread) {
  for (let i = 0; i < n; i++) {
    let start = v(...a).lerp(v(...b), i / n),
      end = v(...a).lerp(v(...b), (i + 0.58) / n)
    let o = cyl(
      p,
      m,
      ...start.clone().lerp(end, 0.5).toArray(),
      r,
      start.distanceTo(end),
      r,
      5,
    )
    o.quaternion.setFromUnitVectors(v(0, 1, 0), end.sub(start).normalize())
  }
}
import { face } from './face.js'
function skull(h, cone) {
  let jaw = group()
  jaw.name = 'mandible'
  face(h, cone, jaw)
  batch(h)
  if (cone) {
    let hat = group(h, 0.047, 0.302, -0.037)
    hat.name = 'cone'
    hat.rotation.z = -0.28
    hat.rotation.x = -0.16
    box(hat, orange, 0, 0, 0, 0.586, 0.052, 0.552, 0.024)
    cyl(hat, orange, 0, 0.256, 0, 0.065, 0.512, 0.244, 58)
    ring(hat, orange, 0, 0.513, 0, 0.059, 0.012).rotation.x = PI / 2
    cyl(hat, seam, 0, 0.514, 0, 0.048, 0.004)
    cyl(hat, shirt, 0, 0.141, 0, 0.186, 0.067, 0.211, 60)
    batch(hat)
  }
  batch(jaw)
  h.add(jaw)
}
function body(g) {
  cyl(g, flesh, 0, 0.352, 0.054, 0.091, 0.253)
  let coat = lathe(
    g,
    suit,
    [
      [0.001, -0.294],
      [0.219, -0.294],
      [0.216, -0.233],
      [0.188, -0.16],
      [0.189, 0.028],
      [0.236, 0.19],
      [0.223, 0.243],
      [0.129, 0.301],
      [0.013, 0.308],
    ],
    38,
  )
  coat.scale.z = 0.76
  let bib = cyl(g, shirt, 0, 0.166, 0.146, 0.133, 0.269, 0.035)
  bib.scale.z = 0.41
  for (let d of [-1, 1]) {
    box(
      g,
      lapel,
      d * 0.122,
      0.125,
      0.143,
      0.083,
      0.345,
      0.038,
      0.009,
    ).rotation.z = -d * 0.389
    box(
      g,
      shirt,
      d * 0.059,
      0.244,
      0.193,
      0.093,
      0.11,
      0.02,
      0.004,
    ).rotation.z = d * 0.41
    stitches(g, [d * 0.061, -0.018, 0.166], [d * 0.173, 0.275, 0.166], 19)
    box(g, seam, d * 0.128, -0.105, 0.127, 0.097, 0.027, 0.013).rotation.z =
      -d * 0.2
    for (let j = 0; j < 5; j++)
      cyl(
        g,
        suit,
        d * (0.033 + j * 0.037),
        -0.304,
        0.079,
        0.026,
        0.057 + 0.04 * sin(j * 5),
        0.003,
        6,
      )
  }
  let knot = group(g, 0, 0.214, 0.22)
  knot.rotation.z = 0.217
  knot.rotation.x = -0.17
  box(knot, tie, 0, 0, 0, 0.076, 0.073, 0.052, 0.012)
  let blade = surface(16, 52, (u, t) => {
    let f = 2 * u - 1
    return [
      f * (0.029 + 0.022 * t),
      -0.024 - 0.358 * t - 0.048 * (1 - Math.abs(f)) * t ** 9,
      0.023 + 0.013 * (1 - f * f) + 0.011 * sin(7 * t),
    ]
  })
  let silk = tie.clone()
  silk.side = T.DoubleSide
  let tieUV = blade.attributes.uv
  for (let j = 0; j < tieUV.count; j++)
    tieUV.setXY(j, tieUV.getX(j) * 0.36, tieUV.getY(j) * 1.55)
  mesh(knot, blade, silk)
  for (let i = 0; i < 4; i++) {
    let stripe = surface(16, 3, (u, v) => {
      let f = 2 * u - 1,
        t = 0.127 + 0.222 * i + v * 0.056 - f * 0.052
      return [
        f * (0.029 + 0.022 * t),
        -0.024 - 0.358 * t - 0.048 * (1 - Math.abs(f)) * t ** 9,
        0.024 + 0.013 * (1 - f * f) + 0.011 * sin(7 * t),
      ]
    })
    mesh(knot, stripe, shirt).material.side = T.DoubleSide
  }
  for (let j = 0; j < 3; j++)
    orb(g, metal, -0.091, -0.056 - j * 0.091, 0.151, 0.015, 0.016, 0.008)
  for (let d of [-1, 1]) {
    stitches(g, [d * 0.089, -0.115, 0.141], [d * 0.173, -0.099, 0.141], 7)
    for (let i = 0; i < 11; i++) {
      let x = d * (0.051 + 0.012 * i)
      path(
        g,
        thread,
        [
          [x, -0.274, 0.124],
          [x + 0.003, -0.298, 0.133],
          [x + 0.004 * cos(i), -0.329 - 0.021 * sin(i), 0.13],
        ],
        0.0015,
        5,
        4,
      )
    }
  }

  batch(g)
}
// Irregular gathering at a flexed elbow. Each ridge runs diagonally
// around the sleeve, tapering into a smoother outer elbow.
function sleeve(p, length, upper, d) {
  let g = surface(72, 66, (u, t) => {
    let a = u * tau,
      run = t * length,
      bend = upper ? 1 - t : t,
      folds = Math.exp(-bend * bend * 8)
    let wrinkle = sin(
      run * 163 + 1.28 * sin(2 * a + 0.7) + 3 * sin(a + run * 17) + d,
    )
    let crease = sin(105 * run + 2.8 * cos(a + run * 12)) * sin(a * 3 + 1)
    let r =
      (upper ? 0.087 + 0.012 * cos(t * 3.6) : 0.08 - 0.012 * t) +
      folds * (0.006 + 0.011 * wrinkle + 0.007 * crease) +
      0.002 * sin(4 * a + run * 7)
    return [r * sin(a), -run, r * cos(a)]
  })
  let o = mesh(p, g, suit)
  o.material.side = T.DoubleSide
  // Keep the actual length of the weave when unwrapping the tube.
  let uv = g.attributes.uv
  for (let j = 0; j < uv.count; j++)
    uv.setXY(j, (uv.getX(j) * 0.52) / 0.27, (uv.getY(j) * length) / 0.27)
  o.userData.mapped = true
}
function patch(a, d) {
  const patchMat = seam
  let shape = surface(10, 14, (u, v) => {
    let t = (u - 0.5) * 0.92 + d * 0.9
    let r = 0.078 - 0.006 * v
    return [r * sin(t), -0.115 - 0.081 * v + 0.016 * (u - 0.5), r * cos(t)]
  })
  mesh(a, shape, patchMat).material.side = T.DoubleSide
  for (let j = 0; j < 13; j++) {
    let x = (j / 12 - 0.5) * 0.92 + d * 0.9
    let y = -0.115 + 0.016 * (j / 12 - 0.5)
    path(
      a,
      thread,
      [
        [0.078 * sin(x), y, 0.078 * cos(x)],
        [0.079 * sin(x + 0.027), y - 0.012, 0.079 * cos(x + 0.027)],
        [
          0.08 * sin(x + 0.08),
          y - 0.019 - 0.01 * sin(j * 5),
          0.08 * cos(x + 0.08),
        ],
      ],
      0.0013,
      5,
      4,
    )
  }
}

function arm(g, d) {
  orb(g, suit, 0, -0.026, 0, 0.097, 0.096, 0.094)
  sleeve(g, 0.302, true, d)
  batch(g)
  let a = group(g, 0, -0.288, 0)
  a.name = 'elbow'
  a.rotation.x = -0.237
  orb(a, suit, 0, 0, 0, 0.084, 0.081, 0.081)
  sleeve(a, 0.25, false, d)
  if (d === 1) patch(a, d)
  cyl(a, lapel, 0, -0.236, 0, 0.078, 0.032)
  cyl(a, shirt, 0, -0.27, 0, 0.063, 0.041)
  for (let i = 0; i < 3; i++)
    orb(a, metal, 0.075 * d, -0.216 + i * 0.032, 0.013, 0.008, 0.011, 0.011, 16)
  stitches(a, [d * 0.073, -0.241, 0.025], [d * 0.075, -0.025, 0.026], 18)
  orb(a, flesh, 0, -0.353, 0, 0.066, 0.099, 0.046)
  for (let j = 0; j < 4; j++) {
    let x = d * (j - 1.5) * 0.026
    path(
      a,
      flesh,
      [
        [x, -0.394, 0],
        [x * 1.27, -0.463 - 0.015 * sin(j), 0.015],
        [x * 1.16, -0.479 - 0.016 * sin(j), 0.041],
      ],
      0.014,
      10,
    )
  }
  path(
    a,
    flesh,
    [
      [-0.04 * d, -0.327, 0.008],
      [-0.083 * d, -0.373, 0.03],
      [-0.068 * d, -0.402, 0.048],
    ],
    0.021,
  )
  batch(a)
}
function leg(g, torn) {
  orb(g, blue, 0, -0.139, 0, 0.094, 0.227, 0.107)
  let k = group(g, 0, -0.302, 0)
  k.name = 'knee'
  if (torn) {
    path(
      k,
      flesh,
      [
        [0, 0.062, 0],
        [0.017, -0.093, -0.008],
        [-0.006, -0.18, 0.006],
        [0, -0.272, 0.025],
      ],
      0.042,
    )
    orb(k, flesh, 0.01, -0.089, 0.019, 0.052, 0.042, 0.04)
    const hem = surface(64, 12, (u, t) => {
      let a = u * tau,
        r = 0.104 + 0.012 * t + 0.005 * sin(4 * a)
      let rag = 0.029 * sin(9 * a) + 0.014 * sin(17 * a) + 0.009 * cos(23 * a)
      return [
        r * sin(a),
        0.081 - t * (0.116 + rag + 0.018 * cos(a)),
        r * cos(a),
      ]
    })
    mesh(k, hem, blue).material.side = T.DoubleSide
    for (let j = 0; j < 14; j++) {
      let a = j * 2.4,
        x = 0.111 * sin(a),
        z = 0.111 * cos(a)
      path(
        k,
        cuff,
        [
          [x, 0.013, z],
          [x, -0.024, z],
          [x + 0.005, -0.05 - 0.021 * cos(j), z + 0.004],
        ],
        0.0017,
        5,
        4,
      )
    }
    cyl(k, cuff, 0, -0.238, 0, 0.092, 0.054, 0.107).rotation.x = 0.17
  } else {
    cyl(k, blue, 0, -0.116, 0, 0.1, 0.305, 0.084)
    for (let d of [-1, 1]) {
      stitches(
        k,
        [d * 0.098, -0.025, 0.006],
        [d * 0.083, -0.254, 0.006],
        21,
        0.00195,
      )
      stitches(
        k,
        [d * 0.094, -0.025, 0.024],
        [d * 0.079, -0.254, 0.024],
        21,
        0.0016,
      )
    }
  }
  orb(k, boot, 0, -0.306, 0.073, 0.115, 0.096, 0.216)
  for (let j = torn ? 1 : 0; j < 3; j++) {
    let fold = orb(k, blue, 0, -0.187 - 0.031 * j, 0, 0.11, 0.037, 0.119, 32)
    fold.rotation.z = 0.22 * sin(j * 5)
    fold.rotation.x = 0.09 * cos(j * 3)
  }
  for (let d of [-1, 1]) {
    stitches(
      k,
      [d * 0.094, -0.346, -0.094],
      [d * 0.096, -0.346, 0.175],
      23,
      0.0024,
      stitch,
    )
    for (let i = 0; i < 4; i++)
      orb(
        k,
        metal,
        d * 0.059,
        -0.245,
        0.064 + i * 0.026,
        0.012,
        0.006,
        0.013,
        14,
      )
  }

  box(k, sole, 0, -0.369, 0.058, 0.224, 0.042, 0.417, 0.019)
  for (let i = 0; i < 4; i++)
    path(
      k,
      lapel,
      [
        [-0.071, -0.257, 0.067 + i * 0.028],
        [0, -0.219, 0.067 + i * 0.028],
        [0.071, -0.257, 0.067 + i * 0.028],
      ],
      0.006,
      7,
    )
  batch(k)
}
const rigs = []
export function zombie(cone) {
  let index = +cone
  if (!rigs[index]) {
    let o = group()
    shadow(o, 0, 0, 1.28, 1.03, 0.096)
    let pivot = group(o)
    pivot.name = 'pivot'
    let torso = group(pivot, 0, 0.913, 0)
    torso.name = 'torso'
    body(torso)
    let h = group(torso, 0, 0.567, 0.166)
    h.name = 'skull'
    skull(h, cone)
    for (let d of [-1, 1]) {
      let a = group(torso, d * 0.212, 0.21, 0)
      a.name = 'arm' + d
      arm(a, d)
      let l = group(pivot, d * 0.108, 0.677, 0)
      l.name = 'leg' + d
      leg(l, d > 0)
    }
    rigs[index] = o
  }
  let o = rigs[index].clone()
  o.pivot = o.getObjectByName('pivot')
  o.pivot.rotation.y = -1.036
  o.head = o.getObjectByName('skull')
  o.mask = o.getObjectByName('mask')
  o.jaw = o.getObjectByName('mandible')
  o.torso = o.getObjectByName('torso')
  o.arms = [-1, 1].map((d) => o.getObjectByName('arm' + d))
  o.legs = [-1, 1].map((d) => o.getObjectByName('leg' + d))
  return o
}
export function poseZombie(o, t, bite, hit) {
  let chew = bite ? 0.48 + 0.45 * sin(t * 3.8) : 0.072 + 0.07 * sin(t * 1.35)
  o.mask.morphTargetInfluences[0] = chew
  o.jaw.position.y = 0.051 * chew
  let step = sin(t),
    bob = 0.031 * Math.abs(step)
  o.pivot.position.y = (bite ? 0.014 : bob) + 0.026
  o.torso.rotation.x =
    0.432 + 0.061 * sin(t * 2) - hit * 0.31 + (bite ? 0.36 : 0)
  o.torso.rotation.z = 0.075 * step
  o.torso.rotation.y = 0.1 * cos(t)
  o.head.rotation.set(
    -0.732 + 0.064 * cos(t) - (bite ? 0.25 * sin(t * 3) : 0),
    0.377 + 0.078 * cos(t),
    -0.065 + 0.061 * sin(t),
  )
  for (let j = 0; j < 2; j++) {
    let d = j ? 1 : -1
    o.arms[j].rotation.set(
      (bite ? -1.01 : -0.341) + d * 0.23 * step,
      0,
      d * 0.166,
    )
    o.legs[j].rotation.x = bite ? d * 0.18 : -d * 0.42 * step - 0.22
    o.legs[j].getObjectByName('knee').rotation.x =
      0.231 + (bite ? 0 : Math.max(0, d * cos(t)) * 0.492)
  }
}
