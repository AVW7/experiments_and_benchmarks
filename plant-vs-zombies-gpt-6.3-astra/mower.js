import {
  T,
  PI,
  tau,
  group,
  mat,
  orb,
  box,
  ring,
  cyl,
  path,
  lathe,
  batch,
  shadow,
} from './art.js'
import { steel, iron, brass, rubber, enamel, finish } from './finishes.js'
const { sin, cos } = Math
const alloy = finish('machined', 0.27, 0xfff4da, 0.42, 1.06)
const recess = mat(0x0d0c0a, { roughness: 0.95 })
const hot = finish('machined', 0.22, 0x8a6c52, 0.62, 1.52)
function bolt(p, x, y, z, r = 0.009) {
  cyl(p, iron, x, y, z, r * 1.29, 0.002)
  cyl(p, steel, x, y + 0.003, z, r, 0.006, r, 6)
}
function wheel() {
  const g = group()
  const tire = lathe(
    g,
    rubber,
    [
      [0.068, -0.037],
      [0.084, -0.041],
      [0.104, -0.04],
      [0.114, -0.03],
      [0.117, -0.02],
      [0.117, 0.02],
      [0.114, 0.03],
      [0.104, 0.04],
      [0.084, 0.041],
      [0.068, 0.037],
    ],
    56,
  )
  tire.rotation.x = PI / 2
  for (let k = 0; k < 32; k++) {
    const a = (tau * k) / 32
    for (const d of [-1, 1]) {
      const tread = box(
        g,
        rubber,
        0.117 * cos(a),
        0.117 * sin(a),
        0.019 * d,
        0.012,
        0.014,
        0.042,
      )
      tread.rotation.set(0.32 * d, 0, a, 'ZYX')
    }
  }
  for (const r of [0.078, 0.099, 0.107]) ring(g, rubber, 0, 0, 0.04, r, 0.0017)
  cyl(g, alloy, 0, 0, 0, 0.071, 0.084).rotation.x = PI / 2
  ring(g, steel, 0, 0, 0.042, 0.066, 0.0045)
  ring(g, iron, 0, 0, 0.043, 0.03, 0.003)
  for (let k = 0; k < 8; k++) {
    const a = (k * tau) / 8
    orb(
      g,
      iron,
      0.048 * cos(a),
      0.048 * sin(a),
      0.041,
      0.009,
      0.006,
      0.002,
      12,
    ).rotation.z = a
  }
  cyl(g, iron, 0, 0, 0.046, 0.026, 0.015).rotation.x = PI / 2
  cyl(g, steel, 0, 0, 0.055, 0.016, 0.012, 0.016, 6).rotation.x = PI / 2
  cyl(g, iron, 0, 0, 0.061, 0.008, 0.003).rotation.x = PI / 2
  g.name = 'wheel'
  return batch(g)
}
function engine(g) {
  // Crankcase, cylinder cooling fins and exhaust shield.
  cyl(g, iron, 0, 0.219, 0, 0.153, 0.033, 0.163, 52)
  for (let i = 0; i < 6; i++) {
    cyl(g, steel, 0, 0.236 + i * 0.013, 0, 0.129, 0.005, 0.129, 48)
    cyl(g, iron, 0, 0.242 + i * 0.013, 0, 0.113, 0.009)
  }
  for (let d of [-1, 1]) {
    for (let z of [-0.078, 0.078])
      cyl(g, steel, d * 0.117, 0.269, z, 0.008, 0.105)
    box(g, iron, 0.032, 0.268, d * 0.135, 0.125, 0.102, 0.066, 0.01)
  }
  box(g, hot, 0.164, 0.272, 0.038, 0.092, 0.092, 0.157, 0.018)
  box(g, steel, 0.194, 0.281, 0.038, 0.044, 0.09, 0.162, 0.014)
  for (let i = -3; i <= 3; i++)
    box(
      g,
      recess,
      0.216,
      0.283,
      0.038 + i * 0.018,
      0.002,
      0.052,
      0.009,
      0.001,
    ).rotation.x = 0.19
  for (let z of [-0.03, 0.106])
    cyl(g, iron, 0.216, 0.285, z, 0.005, 0.006, 0.005, 6).rotation.z = PI / 2
  cyl(g, hot, 0.18, 0.258, 0.138, 0.021, 0.06).rotation.x = PI / 2
  cyl(g, recess, 0.18, 0.258, 0.168, 0.016, 0.002).rotation.x = PI / 2
  // Rear fuel tank with a knurled cap.
  box(g, iron, -0.185, 0.275, 0, 0.133, 0.134, 0.25, 0.024)
  box(g, rubber, -0.185, 0.292, 0, 0.137, 0.009, 0.255, 0.004)
  cyl(g, rubber, -0.199, 0.356, 0.046, 0.042, 0.035)
  for (let k = 0; k < 18; k++) {
    const a = (tau * k) / 18
    box(
      g,
      iron,
      -0.199 + 0.042 * cos(a),
      0.357,
      0.046 + 0.042 * sin(a),
      0.007,
      0.027,
      0.007,
    ).rotation.y = -a
  }
  ring(g, iron, -0.199, 0.374, 0.046, 0.031, 0.002).rotation.x = PI / 2
  cyl(g, brass, -0.199, 0.374, 0.046, 0.006, 0.004)
  // Stamped red shroud and a perforated recoil housing.
  cyl(g, iron, 0, 0.319, 0, 0.16, 0.022, 0.166, 56)
  lathe(
    g,
    enamel,
    [
      [0.163, 0.32],
      [0.164, 0.334],
      [0.16, 0.361],
      [0.146, 0.387],
      [0.132, 0.392],
      [0.096, 0.393],
      [0.09, 0.38],
    ],
    72,
  )
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24
    box(
      g,
      recess,
      0.158 * cos(a),
      0.361,
      0.158 * sin(a),
      0.006,
      0.017,
      0.015,
    ).rotation.set(0, -a, 0.39, 'YXZ')
  }
  for (let j = 0; j < 4; j++) {
    const a = (j * PI) / 2 + PI / 4
    bolt(g, 0.119 * cos(a), 0.392, 0.119 * sin(a), 0.0075)
  }
  cyl(g, recess, 0, 0.383, 0, 0.096, 0.013)
  for (let j = -8; j <= 8; j++) {
    let w = Math.sqrt(0.089 ** 2 - (j * 0.01) ** 2)
    box(g, iron, 0, 0.393, j * 0.01, 2 * w, 0.006, 0.004)
  }
  for (let r of [0.029, 0.058, 0.089, 0.095])
    ring(g, iron, 0, 0.396, 0, r, 0.003).rotation.x = PI / 2
  cyl(g, steel, 0, 0.399, 0, 0.031, 0.006)
  cyl(g, enamel, 0, 0.403, 0, 0.026, 0.005)
  bolt(g, 0, 0.405, 0, 0.009)
  // Ignition lead and ceramic insulator.
  cyl(g, alloy, 0.086, 0.28, 0.174, 0.011, 0.05).rotation.x = PI / 2
  for (let k = 0; k < 4; k++)
    cyl(g, alloy, 0.086, 0.28, 0.174 + k * 0.005, 0.014, 0.003).rotation.x =
      PI / 2
  path(
    g,
    rubber,
    [
      [0.086, 0.28, 0.198],
      [0.054, 0.295, 0.212],
      [-0.05, 0.35, 0.175],
      [-0.13, 0.307, 0.082],
    ],
    0.007,
  )
}
function frame(g) {
  box(g, enamel, 0, 0.138, 0, 0.645, 0.139, 0.423, 0.049)
  box(g, enamel, 0, 0.106, 0, 0.653, 0.043, 0.435, 0.019)
  box(g, iron, 0, 0.079, 0, 0.637, 0.02, 0.42, 0.009)
  cyl(g, enamel, 0, 0.166, 0, 0.204, 0.084, 0.22, 64)
  for (let d of [-1, 1]) {
    box(g, iron, 0.0, 0.145, d * 0.213, 0.22, 0.036, 0.018, 0.007)
    for (let i of [-1, 1]) {
      bolt(g, i * 0.249, 0.207, d * 0.132, 0.011)
      box(g, enamel, i * 0.218, 0.197, d * 0.126, 0.126, 0.023, 0.081, 0.011)
    }
    const z = d * 0.18
    path(
      g,
      iron,
      [
        [-0.201, 0.163, z],
        [-0.412, 0.492, z],
        [-0.685, 0.764, z],
      ],
      0.016,
    )
    path(
      g,
      steel,
      [
        [-0.202, 0.164, z],
        [-0.265, 0.271, z],
        [-0.337, 0.394, z],
      ],
      0.019,
    )
    path(
      g,
      iron,
      [
        [-0.22, 0.162, z],
        [-0.27, 0.18, z],
        [-0.308, 0.323, z],
      ],
      0.009,
    )
    for (const [x, y] of [
      [-0.31, 0.34],
      [-0.233, 0.208],
    ]) {
      cyl(g, steel, x, y, z, 0.015, 0.049, 0.015, 6).rotation.x = PI / 2
      cyl(g, iron, x, y, z * 1.14, 0.008, 0.01).rotation.x = PI / 2
    }
  }
  path(
    g,
    rubber,
    [
      [-0.215, 0.276, -0.113],
      [-0.338, 0.324, -0.162],
      [-0.47, 0.52, -0.204],
      [-0.623, 0.713, -0.178],
    ],
    0.005,
  )
  box(g, enamel, -0.601, 0.68, -0.182, 0.086, 0.05, 0.042, 0.01).rotation.z =
    -0.73
  path(
    g,
    steel,
    [
      [-0.622, 0.68, -0.182],
      [-0.661, 0.74, -0.18],
      [-0.666, 0.784, 0],
      [-0.661, 0.74, 0.18],
      [-0.622, 0.68, 0.182],
    ],
    0.007,
    36,
  )
  cyl(g, rubber, -0.685, 0.764, 0, 0.026, 0.41).rotation.x = PI / 2
  for (let i = -17; i <= 17; i++)
    ring(g, rubber, -0.685, 0.764, i * 0.011, 0.026, 0.0019)
  // Starter cord, guide eye and T handle.
  path(
    g,
    alloy,
    [
      [-0.107, 0.373, 0.09],
      [-0.231, 0.435, 0.103],
      [-0.449, 0.549, 0.139],
    ],
    0.0028,
  )
  ring(g, steel, -0.455, 0.548, 0.143, 0.016, 0.003).rotation.y = 1.03
  box(g, iron, -0.476, 0.565, 0.137, 0.058, 0.021, 0.021, 0.006).rotation.z =
    -0.43
  cyl(g, rubber, -0.498, 0.578, 0.137, 0.013, 0.088).rotation.x = PI / 2
  for (let k = 0; k < 5; k++)
    box(g, iron, 0.324, 0.138, (k - 2) * 0.055, 0.003, 0.023, 0.031, 0.001)
}
let prototype
export function mower(p) {
  if (!prototype) {
    prototype = group()
    frame(prototype)
    engine(prototype)
    batch(prototype)
    const tire = wheel()
    for (const d of [-1, 1])
      for (const side of [-1, 1]) {
        const w = tire.clone()
        w.position.set(d * 0.223, 0.123, side * 0.25)
        w.rotation.y = side < 0 ? PI : 0
        prototype.add(w)
      }
    shadow(prototype, 0, 0, 1, 0.83)
  }
  const g = prototype.clone()
  const wheels = g.children.filter((o) => o.name === 'wheel')
  g.roll = (metres) => {
    for (const w of wheels)
      w.rotation.z = (-Math.sign(w.position.z) * metres) / 0.123
  }
  p.add(g)
  return g
}
