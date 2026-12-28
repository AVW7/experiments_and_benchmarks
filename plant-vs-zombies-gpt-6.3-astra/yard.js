import { neighborhood, backOfHouse } from './neighborhood.js'
import { roofing, entry, glazing } from './porch.js'
import {
  T,
  PI,
  tau,
  rnd,
  mat,
  group,
  mesh,
  orb,
  box,
  ring,
  cyl,
  path,
  geo,
  surface,
  batch,
  tile,
  skin,
  scan,
  organic,
  shadow,
} from './art.js'
const { sin, cos, sqrt } = Math
import {
  masonry,
  finish,
  iron,
  brass,
  steel,
  rubber,
  oak,
  walnut,
  clay,
} from './finishes.js'
export { mower } from './mower.js'
const plaster = masonry('white_plaster_02', 1.38, 0xffebd1, 1.25),
  concrete = masonry('concrete_wall_008', 1.11, 0xffedce, 1.18),
  white = scan('white_planks_clean', 1.8, 0xfff9ee, 1.64, 1.45)
white.projectBox = true
function inst(p, g, m, n, place, cast = true) {
  let o = new T.InstancedMesh(g, m, n),
    tmp = new T.Object3D(),
    c = new T.Color()
  for (let i = 0; i < n; i++) {
    tmp.rotation.set(0, 0, 0)
    tmp.scale.setScalar(1)
    place(tmp, c, i)
    tmp.updateMatrix()
    o.setMatrixAt(i, tmp.matrix)
    o.setColorAt(i, c)
  }
  o.castShadow = cast
  o.receiveShadow = true
  p.add(o)
  return o
}
function ground(p) {
  let dirt = mat(0xffd29c, tile('soil', 5, 3, 1.35))
  let g = surface(190, 120, (a, b) => {
    let x = a * 19 - 10,
      z = 6 - b * 13
    return [x, -0.084 + rnd(-0.014, 0.014) + 0.012 * sin(x * 6 + cos(z * 5)), z]
  })
  mesh(p, g, dirt)
  const lawn = mat(0xaff774, tile('leafy_grass', 4.8, 2.3, 0.96))
  box(p, lawn, 0, -0.046, 0, 9, 0.095, 4.35, 0.032)
  // A bent, tapered ribbon per grass blade. Darker bases, brighter tips.
  const blade = surface(1, 4, (s, t) => [
    (s - 0.5) * (1 - t * t),
    t,
    t * t * 0.28,
  ])
  let a = blade.attributes.position,
    cols = []
  for (let i = 0; i < a.count; i++) {
    let y = a.getY(i)
    cols.push(0.16 + y * 0.85, 0.21 + y * 0.8, 0.09 + y * 0.74)
  }
  let normals = blade.attributes.normal
  for (let i = 0; i < a.count; i++) normals.setXYZ(i, 0, -0.956, 0.291)
  blade.setAttribute('color', new T.Float32BufferAttribute(cols, 3))
  let gm = mat(0xffffff, {
    side: T.DoubleSide,
    vertexColors: true,
    roughness: 0.87,
  })
  gm.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\n normal *= -faceDirection;',
    )
  }
  const grass = inst(
    p,
    blade,
    gm,
    222000,
    (d, c) => {
      let x = rnd(-4.52, 4.52),
        z = rnd(-2.19, 2.19),
        m = sin(3 * x + cos(z * 3)) + cos(z * 6 + x * 0.38),
        k = (Math.floor(x + 4.5) + Math.floor(z / 1.45 + 1.5)) % 2
      d.position.set(x, -0.006, z)
      d.rotation.set(
        rnd(-0.48, 0.52),
        rnd(0, tau),
        rnd(-0.33, 0.33) + 0.24 * k,
        'YXZ',
      )
      d.scale.set(
        rnd(0.009, 0.019),
        rnd(0.047, 0.089) + m * 0.006,
        rnd(0.039, 0.157),
      )
      c.setHSL(
        rnd(0.225, 0.274) + 0.009 * m,
        0.75,
        rnd(0.193, 0.292) + m * 0.01 + k * 0.108,
        T.SRGBColorSpace,
      )
    },
    false,
  )
  inst(
    p,
    new T.DodecahedronGeometry(1, 1),
    skin(0xffe4cb, 0.86, 0.006),
    640,
    (d, c) => {
      let x = rnd(-5, 5),
        z = (rnd() < 0.5 ? -1 : 1) * rnd(2.19, 4.45),
        r = 0.01 + 0.061 * rnd() ** 6
      d.position.set(x, -0.089, z)
      d.rotation.set(rnd(), rnd() * 6, rnd())
      d.scale.set(r * 1.4, r * 0.65, r)
      c.setScalar(rnd(0.074, 0.26))
    },
  )
  let detail = group(p)
  for (let j = 0; j < 51; j++) {
    let x = rnd(-4.42, 4.42),
      z = rnd(-2.09, 2.09)
    for (let i = 0; i < 3; i++) {
      let a = i * 2.094
      orb(
        detail,
        0x5e9424,
        x + 0.034 * cos(a),
        0.081,
        z + 0.034 * sin(a),
        0.036,
        0.009,
        0.029,
        8,
      ).rotation.y = -a
    }
    if (j % 2) continue
    for (let i = 0; i < 7; i++) {
      let a = (i * tau) / 7
      orb(
        detail,
        j % 4 ? 0xfffce1 : 0xff9c72,
        x + 0.031 * cos(a),
        0.096,
        z + 0.031 * sin(a),
        0.029,
        0.009,
        0.014,
        10,
      ).rotation.y = -a
    }
    orb(detail, 0xf8b12e, x, 0.101, z, 0.023, 0.013, 0.023, 10)
  }
  batch(detail)
  return grass
}
function bushes(p) {
  let base = group(p),
    centers = []
  function bush(x, y, z, r, n) {
    // Keep the end of the boundary hedge clear of the sidewalk.
    if (x > 4.5 && z > 2.65) z = 2.65 + (z - 2.65) * 0.08
    orb(base, 0x152b08, x, y, z, r * 0.77, r * 0.71, r * 0.77, 18)
    centers.push({ x, y, z, r, n })
  }
  for (let i = -6; i <= 6; i++) bush(7.91, 0.47, i, 1.13, 840)
  for (let i = 0; i < 48; i++)
    bush(
      rnd(5.32, 7.55),
      rnd(0.16, 1.11),
      rnd(-5.45, 5.9),
      rnd(0.77, 1.09),
      660,
    )
  for (let j = -5; j <= 5; j++) bush(5.44, 0.63, j, 0.91, 950)
  for (let i = 0; i < 26; i++)
    bush(rnd(-10, 10), rnd(-0.15, 0.97), rnd(-9.3, -7.56), rnd(1.4, 2.15), 560)
  for (let i = 0; i < 7; i++)
    bush(rnd(-8.45, -7.1), 0.21, rnd(3.4, 5.4), 0.77, 590)
  bush(-5.47, 1.02, -1.89, 0.33, 680)
  for (let i = -6; i <= 6; i++) bush(i * 1.55, 0.62, -6.69, 1.51, 1030)
  batch(base)
  let leaf = surface(4, 6, (u, t) => {
    let e = (2 * u - 1) * sin(PI * t) ** 0.78
    return [e * 0.39, 0.26 * sin(t * 3) - 0.13 * e * e - 0.2 * t * t, t]
  })
  let idx = 0,
    j = 0
  const lm = organic(0xffffff, true)
  lm.side = T.DoubleSide
  return inst(
    p,
    leaf,
    lm,
    centers.reduce((n, x) => n + x.n, 0),
    (d, c) => {
      let { x, y, z, r, n } = centers[idx]
      if (++j === n) {
        idx++
        j = 0
      }
      let a = rnd(0, tau),
        b = rnd(-1, 1),
        q = sqrt(1 - b * b),
        s = rnd(0.705, 1) * r
      d.position.set(x + sin(a) * q * s, y + b * s * 0.91, z + cos(a) * q * s)
      d.rotation.set(
        -b * 0.89 + rnd(-0.7, 0.65),
        a + rnd(-1, 1),
        rnd(-1.1, 1.1),
        'YXZ',
      )
      d.scale.setScalar(
        rnd(0.116, 0.235) * (r < 0.5 ? 0.42 : r > 1.3 ? 1.52 : 1.24),
      )
      c.setHSL(
        rnd(0.187, 0.249),
        rnd(0.48, 0.85),
        rnd(0.165, 0.313) + b * 0.056,
        T.SRGBColorSpace,
      )
    },
  )
}
function fence(p) {
  let f = group(p, 0, 0, -4.24)
  for (let y of [0.24, 0.82]) box(f, white, 0, y, -0.09, 18, 0.124, 0.11, 0.015)
  for (let i = -14; i <= 14; i++) {
    let g = group(f, i * 0.54, -0.29, rnd(-0.04, 0.04))
    g.rotation.z = rnd(-0.047, 0.047)
    g.rotation.y = rnd(-0.06, 0.06)
    let h = rnd(1.23, 1.37)
    let s = new T.Shape()
    s.moveTo(-0.224, 0)
    s.lineTo(0.224, 0)
    s.lineTo(0.224, h)
    s.lineTo(0.012, h + 0.24)
    s.lineTo(-0.224, h)
    s.closePath()
    let pick = mesh(
      g,
      new T.ExtrudeGeometry(s, {
        depth: 0.062,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 3,
      }),
      white,
    )
    const uv = pick.geometry.attributes.uv
    for (let k = 0; k < uv.count; k++)
      uv.setXY(k, uv.getX(k) + i * 0.594, uv.getY(k) + sin(i * 2.431))
    pick.castShadow = true
    for (let y of [0.41, 0.99])
      for (let x of [-0.13, 0.13]) {
        orb(g, steel, x, y, 0.076, 0.015, 0.015, 0.006, 14)
        box(g, iron, x, y, 0.082, 0.019, 0.002, 0.001).rotation.z = sin(
          i * 2 + x + y,
        )
      }
  }
  batch(f)
  for (let x = -5; x < 6; x += 0.61) shadow(p, x, -4.18, 1.6, 1.16, -0.044)
}
function house(p) {
  let h = group(p, -6.08, -0.08, 0)
  h.rotation.y = -0.19
  box(h, plaster, -1.92, 1.54, 0, 3.84, 3.1, 9.5, 0.035)
  box(h, white, 0, 0.13, 0, 0.12, 0.22, 9.5, 0.016)
  let roof = group(h, 0.24, 3.04, 0)
  roof.rotation.z = -0.58
  box(roof, white, -2.43, 0, 0, 4.98, 0.21, 9.76, 0.013)
  box(roof, 0x703424, -2.43, 0.12, 0, 4.98, 0.08, 9.76)
  roofing(roof, h)
  backOfHouse(h, plaster, white)
  const stone = masonry('concrete_wall_008', 0.72, 0xc89474, 1.65)
  const buff = masonry('concrete_wall_008', 0.67, 0xdab995, 1.65)
  for (let j = 0; j < 3; j++)
    for (let i = -11; i <= 11; i++) {
      const z = 0.409 * i + 0.205 * (j % 2)
      if (Math.abs(z - 0.1) < 0.82) continue
      box(
        h,
        (i + 2 * j) % 3 ? stone : buff,
        0.042,
        0.11 + 0.128 * j,
        z,
        0.104,
        0.123,
        0.404,
        0.009,
      )
    }
  for (let d of [-1, 1])
    box(h, white, 0.057, 0.447, 2.73 * d + 0.1, 0.156, 0.055, 3.95, 0.011)
  let door = group(h, 0.025, 0, 0.1)
  door.rotation.y = PI / 2
  function arch(m, w, z) {
    let s = new T.Shape()
    s.moveTo(-w, 0)
    s.lineTo(w, 0)
    s.lineTo(w, 1.49)
    s.absarc(0, 1.49, w, 0, PI)
    s.lineTo(-w, 0)
    mesh(
      door,
      new T.ExtrudeGeometry(s, {
        depth: 0.06,
        bevelThickness: 0.02,
        bevelSize: 0.018,
        bevelSegments: 3,
      }),
      m,
      0,
      0,
      z,
    )
  }
  arch(white, 0.69, 0)
  arch(walnut, 0.61, 0.08)
  arch(oak, 0.55, 0.13)
  box(door, concrete, 0, 0.063, 0.341, 1.57, 0.17, 0.682, 0.031)
  entry(door)
  for (let z of [-2.76, 2.64]) glazing(group(h, 0.035, 1.47, z), white)
  let pot = group(p, -5.47, 0, -1.89)
  cyl(pot, clay, 0, 0.126, 0, 0.21, 0.35, 0.134)
  cyl(pot, clay, 0, 0.261, 0, 0.226, 0.085)
  for (const y of [0.209, 0.229, 0.295])
    ring(pot, clay, 0, y, 0, y === 0.209 ? 0.195 : 0.223, 0.007).rotation.x =
      PI / 2
  cyl(pot, mat(0x4d3420, tile('soil', 1)), 0, 0.302, 0, 0.19, 0.014)
  for (let j = 0; j < 52; j++) {
    const r = 0.18 * sqrt(j / 52)
    orb(
      pot,
      j % 5 ? walnut : concrete,
      r * cos(j * 2.4),
      0.308,
      r * sin(j * 2.4),
      0.012,
      0.008,
      0.009,
      8,
    )
  }
  path(
    pot,
    walnut,
    [
      [0, 0.29, 0],
      [0.037, 0.7, -0.065],
      [0, 1, 0],
    ],
    0.049,
  )
  let l = group(h, 0.19, 1.88, 1.01)
  box(l, iron, -0.09, 0.18, 0, 0.3, 0.045, 0.049)
  cyl(l, brass, 0, 0.13, 0, 0.053, 0.15, 0.183, 6)
  cyl(
    l,
    mat(0xffdc92, { emissive: 0xffb428 }),
    0,
    -0.083,
    0,
    0.123,
    0.28,
    0.083,
    6,
  )
  cyl(l, iron, 0, -0.24, 0, 0.112, 0.082, 0.061, 6)
  for (let i = 0; i < 6; i++)
    cyl(
      l,
      iron,
      0.106 * cos((i * PI) / 3),
      -0.086,
      0.106 * sin((i * PI) / 3),
      0.009,
      0.31,
    )
  batch(pot)
  batch(h)
  shadow(p, -5.51, -1.89, 0.87, 0.88)
  shadow(p, -5.52, 0.03, 1.4, 2.25, 0.014)
}
function street(p) {
  let st = group(p)
  for (let i = -8; i <= 7; i++)
    box(st, concrete, i * 1.42, -0.112, 4.59, 1.414, 0.17, 1.34, 0.025)
  for (let i = -5; i < 6; i++)
    box(st, concrete, -5.58, -0.09, i * 1.03, 2.11, 0.19, 1.021, 0.016)
  let hose = finish('machined', 0.19, 0xffd539, 0.01, 1.38)
  path(
    st,
    hose,
    [
      [-7.91, 0.08, 4.15],
      [-6.8, 0.05, 4.14],
      [-6.39, 0.1, 4.48],
      [-5.74, 0.02, 4.33],
      [-5.55, 0.044, 4.01],
      [-5.95, 0.038, 3.96],
      [-6.06, 0.04, 4.38],
      [-5.53, 0.12, 4.35],
      [-4.94, 0.02, 4.47],
      [-4.44, 0.02, 4.38],
    ],
    0.045,
    110,
  )
  cyl(st, brass, -4.39, 0.02, 4.38, 0.064, 0.165).rotation.z = PI / 2
  for (let i = 0; i < 6; i++)
    ring(
      st,
      i === 5 ? rubber : brass,
      -4.453 + i * 0.024,
      0.02,
      4.38,
      0.064,
      0.005,
    ).rotation.y = PI / 2
  cyl(st, rubber, -4.305, 0.02, 4.38, 0.045, 0.005).rotation.z = PI / 2
  const bike = group(st, -5.65, 0.02, 3.01)
  bike.rotation.y = 0.48
  let pink = finish('machined', 0.25, 0xff63ab, 0.31, 0.94),
    cream = 0xfff9df
  for (let [x, z, r] of [
    [0.31, 0, 0.23],
    [-0.32, -0.257, 0.146],
    [-0.32, 0.257, 0.146],
  ]) {
    ring(bike, rubber, x, r, z, r - 0.035, 0.037)
    ring(bike, cream, x, r, z, r - 0.068, 0.015)
    for (let i = 0; i < 6; i++)
      box(bike, steel, x, r, z, 0.01, 2 * r - 0.123, 0.009).rotation.z =
        (PI * i) / 6
    cyl(bike, pink, x, r, z, 0.052, 0.13).rotation.x = PI / 2
  }
  cyl(bike, pink, -0.32, 0.15, 0, 0.032, 0.556).rotation.x = PI / 2
  path(
    bike,
    pink,
    [
      [-0.32, 0.15, 0],
      [-0.17, 0.334, 0],
      [0.22, 0.48, 0],
    ],
    0.053,
  )
  path(
    bike,
    pink,
    [
      [0.31, 0.23, 0.067],
      [0.21, 0.54, 0],
      [0.17, 0.72, 0],
    ],
    0.034,
  )
  path(
    bike,
    white,
    [
      [0.085, 0.72, -0.241],
      [0.18, 0.72, 0],
      [0.085, 0.72, 0.241],
    ],
    0.025,
  )
  orb(bike, pink, -0.17, 0.46, 0, 0.16, 0.048, 0.137)
  for (const d of [-1, 1]) {
    cyl(bike, rubber, 0.111, 0.72, d * 0.195, 0.033, 0.127).rotation.x = PI / 2
    for (let i = 0; i < 8; i++)
      ring(bike, rubber, 0.111, 0.72, d * (0.15 + i * 0.012), 0.034, 0.002)
    for (const [x, y, z] of [
      [0.31, 0.23, 0.074],
      [-0.32, 0.146, 0.32],
    ]) {
      cyl(bike, steel, x, y, d * z, 0.023, 0.031, 0.023, 6).rotation.x = PI / 2
    }
    path(
      bike,
      steel,
      [
        [0.31, 0.23, 0.087 * d],
        [0.31, 0.23 + d * 0.077, 0.09 * d],
        [0.31, 0.23 + d * 0.077, 0.148 * d],
      ],
      0.009,
    )
    box(
      bike,
      rubber,
      0.31,
      0.23 + d * 0.077,
      0.15 * d,
      0.07,
      0.029,
      0.092,
      0.005,
    )
  }
  batch(st)
}
// At board distance a blade is roughly one pixel wide. Keep every blade
// and leaf, but use fewer segments along their curves until zoomed in.
function simplify(full, cols, rows, sx, sy) {
  const low = new T.BufferGeometry()
  for (const [name, attr] of Object.entries(full.attributes))
    low.setAttribute(name, attr)
  const indices = []
  for (let i = 0; i < rows; i += sy)
    for (let j = 0; j < cols; j += sx) {
      const a = i * (cols + 1) + j,
        b = a + sx,
        c = b + sy * (cols + 1),
        d = c - sx
      indices.push(a, b, c, a, c, d)
    }
  low.setIndex(indices)
  return low
}
export function yard(scene) {
  const p = group(scene),
    grass = ground(p)
  p.name = 'yard'
  street(p)
  house(p)
  fence(p)
  const hedge = bushes(p)
  const updateScenery = neighborhood(p)
  const blades = grass.geometry,
    leaves = hedge.geometry
  const smallBlades = simplify(blades, 1, 4, 1, 2),
    smallLeaves = simplify(leaves, 4, 6, 2, 2)
  const leafMaterial = hedge.material
  const distanceLeaf = mat(0xffffff, {
    map: leafMaterial.map,
    roughness: 0.54,
    side: T.DoubleSide,
  })
  distanceLeaf.color.copy(leafMaterial.color)
  return (distance) => {
    updateScenery(distance)
    grass.geometry = distance < 10 ? blades : smallBlades
    hedge.geometry = distance < 10 ? leaves : smallLeaves
    hedge.material = distance < 10 ? leafMaterial : distanceLeaf
  }
}
