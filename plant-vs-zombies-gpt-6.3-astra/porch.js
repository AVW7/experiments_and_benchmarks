import {
  T,
  PI,
  tau,
  mat,
  mesh,
  group,
  box,
  orb,
  cyl,
  ring,
  path,
  surface,
} from './art.js'
import { finish, oak, walnut, brass, steel, iron, rubber } from './finishes.js'
const { sin, cos } = Math
const bronze = finish('machined', 0.24, 0x946137, 0.51, 1.18)
const glass = mat(0x4d6984, {
  metalness: 0.74,
  roughness: 0.094,
  envMapIntensity: 0.77,
  opacity: 0.69,
  transparent: true,
})
// Capture the stationary yard once for the window panes. Near clipping excludes the facade.
export function reflectYard(renderer, scene) {
  const rt = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType })
  const eye = new T.CubeCamera(0.42, 75, rt)
  eye.position.set(-5.76, 1.53, 0.11)
  // Only include the static scenery and lighting. No frozen actors or tokens.
  const dynamic = scene.children.filter(
    (obj) => obj.visible && !obj.isLight && obj.name !== 'yard',
  )
  for (const o of dynamic) o.visible = false
  try {
    eye.update(renderer, scene)
  } finally {
    for (const o of dynamic) o.visible = true
  }
  glass.envMap = rt.texture
  glass.needsUpdate = true
}
const trim = finish('oak', 1.18, 0xdacabb)
const gutter = finish('machined', 0.47, 0xb3b6ae, 0.63, 1.5)
export function roofing(roof, h) {
  const colors = [0xffe0ba, 0xe5bbb2, 0xf7d6cf, 0xfff6e6, 0xc8a09c, 0xdda18a]
  const tiles = colors.map((color) => {
    const m = finish('terracotta', 0.67, color)
    m.side = T.DoubleSide
    return m
  })
  // Rolled nose, shaded underside and a tapered overlap under the next course.
  const profile = [
    [0.039, -0.011],
    [0.004, -0.013],
    [-0.002, -0.009],
    [-0.004, -0.004],
    [0, 0],
    [0.008, 0.002],
    [0.082, 0.0],
    [0.23, 0],
    [0.414, 0],
    [0.462, -0.004],
  ]
  for (let j = -19; j < 20; j++)
    for (let i = 0; i < 12; i++) {
      const id = (j + 19) * 12 + i,
        variation = sin(71.38 * id)
      const tg = surface(16, profile.length - 1, (u, t) => {
        const [s, lip] = profile[Math.round(t * (profile.length - 1))]
        const curve = 0.071 * sin(PI * u)
        return [
          -s,
          0.067 -
            0.136 * s +
            curve +
            lip +
            0.0024 * sin(u * 14 + id) * cos(5 * s + id),
          (0.254 - 0.009 * s) * (0.5 - u),
        ]
      })
      const uv = tg.attributes.uv
      for (let k = 0; k < uv.count; k++) {
        const s = profile[Math.round(uv.getY(k) * (profile.length - 1))][0]
        uv.setXY(k, 0.43 * uv.getX(k) + sin(id * 78.4), s / 0.67 + cos(id * 21))
      }
      const tile = mesh(
        roof,
        tg,
        tiles[Math.floor(3 + 2.999 * sin(87.13 * id))],
        0.11 - 0.397 * i + variation * 0.007,
        0.16 + variation * 0.003,
        -0.25 * j,
      )
      tile.userData.mapped = true
    }
  // Half-round gutter, rolled edges, joint collars, brackets and rain pipe.
  const channel = surface(18, 1, (s, t) => [
    0.365 + 0.091 * cos(PI * s),
    2.998 - 0.091 * sin(PI * s),
    9.66 * (t - 0.5),
  ])
  gutter.side = T.DoubleSide
  mesh(h, channel, gutter)
  for (let d of [-1, 1])
    cyl(h, gutter, 0.365 + 0.091 * d, 3, 0, 0.009, 9.7).rotation.x = PI / 2
  for (let i = -5; i <= 5; i++) {
    box(h, iron, 0.222, 2.91, i * 0.875, 0.38, 0.021, 0.036, 0.005)
    const strap = mesh(
      h,
      new T.TorusGeometry(0.093, 0.011, 7, 24, PI),
      gutter,
      0.365,
      2.997,
      i * 0.875,
    )
    strap.rotation.z = PI
  }
  path(
    h,
    gutter,
    [
      [0.37, 2.95, 3.94],
      [0.37, 2.81, 3.94],
      [0.1, 2.5, 3.94],
      [0.1, 2.19, 3.94],
      [0.1, 0.36, 3.94],
      [0.15, 0.22, 3.94],
      [0.32, 0.159, 3.94],
    ],
    0.054,
    72,
    16,
  )
  for (let y of [0.38, 1.64, 2.37]) {
    box(h, iron, 0.034, y, 3.94, 0.075, 0.043, 0.17, 0.004)
    cyl(h, gutter, 0.1, y, 3.94, 0.059, 0.038)
  }
}
function coir(door) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 448
  const c = canvas.getContext('2d')
  c.fillStyle = '#be8e59'
  c.fillRect(0, 0, 1024, 448)
  c.strokeStyle = c.fillStyle = '#372113'
  c.lineWidth = 10
  c.strokeRect(30, 30, 964, 388)
  c.lineWidth = 4
  c.strokeRect(47, 47, 930, 354)
  c.font = 'bold 136px Georgia,serif'
  c.textAlign = 'center'
  c.fillText('WELCOME', 512, 274)
  let seed = 1234
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const fibers = c.getImageData(0, 0, 1024, 448)
  for (let i = 0; i < fibers.data.length; i += 4) {
    const f = (random() - 0.5) * 117
    for (let j = 0; j < 3; j++) fibers.data[i + j] += f
  }
  c.putImageData(fibers, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 8
  map.colorSpace = T.SRGBColorSpace
  box(door, rubber, 0, 0.155, 0.452, 1.184, 0.015, 0.404, 0.007)
  box(
    door,
    mat(0xffffff, { map, bumpMap: map, bumpScale: 0.5, roughness: 1 }),
    0,
    0.169,
    0.452,
    1.17,
    0.019,
    0.392,
    0.005,
  )
}
function screw(parent, x, y, z, r = 0.008) {
  orb(parent, brass, x, y, z, r, r, r * 0.4, 14)
  box(parent, iron, x, y, z + r * 0.38, r * 1.4, 0.0018, 0.001).rotation.z =
    sin(178 * x + 112 * y)
}
export function entry(door) {
  for (let d of [-1, 1]) {
    box(door, trim, d * 0.526, 0.846, 0.218, 0.044, 1.39, 0.036, 0.006)
    for (let y of [0.531, 1.229]) {
      const x = d * 0.236
      box(door, walnut, x, y, 0.211, 0.417, 0.624, 0.027, 0.013)
      box(door, oak, x, y, 0.222, 0.363, 0.57, 0.042, 0.015)
      box(door, trim, x, y, 0.241, 0.314, 0.515, 0.012, 0.005)
      for (const j of [-1, 1]) {
        box(door, trim, x + 0.19 * j, y, 0.237, 0.016, 0.587, 0.022, 0.007)
        box(door, trim, x, y + 0.29 * j, 0.237, 0.39, 0.016, 0.022, 0.007)
      }
    }
  }
  for (let r of [0.533, 0.605, 0.676]) {
    mesh(
      door,
      new T.TorusGeometry(r, 0.012, 9, 60, PI),
      r > 0.62 ? brass : trim,
      0,
      1.49,
      r > 0.58 ? 0.161 : 0.227,
    )
  }
  // Round glazed peephole with cast retaining flange.
  ring(door, bronze, 0, 1.756, 0.218, 0.147, 0.034)
  ring(door, brass, 0, 1.756, 0.238, 0.128, 0.01)
  ring(door, brass, 0, 1.756, 0.235, 0.168, 0.008)
  orb(door, glass, 0, 1.756, 0.212, 0.136, 0.136, 0.023)
  for (let i = 0; i < 8; i++)
    screw(
      door,
      0.147 * cos((i * PI) / 4),
      1.756 + 0.147 * sin((i * PI) / 4),
      0.252,
    )
  // Mortise lock and thumb latch.
  const lock = group(door, 0.45, 0.93, 0.244)
  box(lock, bronze, 0, 0, 0, 0.091, 0.249, 0.025, 0.012)
  box(lock, brass, 0, 0, 0.013, 0.078, 0.228, 0.013, 0.006)
  for (let y of [-0.093, 0.093]) screw(lock, 0, y, 0.021)
  ring(lock, bronze, 0, 0.037, 0.025, 0.033, 0.009)
  cyl(lock, brass, 0, 0.037, 0.052, 0.024, 0.067).rotation.x = PI / 2
  orb(lock, brass, 0, 0.037, 0.089, 0.057, 0.057, 0.047, 44)
  orb(lock, iron, 0, -0.048, 0.02, 0.01, 0.01, 0.004)
  box(lock, iron, 0, -0.061, 0.022, 0.008, 0.019, 0.002)
  for (let y of [0.38, 1.4]) {
    box(door, bronze, -0.526, y, 0.248, 0.09, 0.101, 0.012, 0.006)
    cyl(door, brass, -0.559, y, 0.26, 0.014, 0.138)
    for (let j of [-1, 1]) screw(door, -0.509, y + j * 0.027, 0.255)
  }
  coir(door)
}
export function glazing(w, white) {
  box(w, iron, 0, 0, 0, 0.019, 1.64, 1.38)
  for (let j = -17; j <= 17; j++)
    box(w, steel, 0.028, j * 0.043, 0, 0.038, 0.004, 1.28).rotation.z = -0.81
  for (const d of [-1, 1]) cyl(w, walnut, 0.047, 0, d * 0.49, 0.003, 1.57)

  for (const d of [-1, 1])
    for (const k of [-1, 1]) {
      const pane = group(w, 0.067, 0.395 * d, 0.332 * k)
      const g = box(pane, glass, 0, 0, 0, 0.027, 0.73, 0.613, 0.005)
      g.rotation.z = d * 0.015
      g.castShadow = false
      for (const sign of [-1, 1]) {
        box(pane, white, 0.055, 0.36 * sign, 0, 0.079, 0.037, 0.614, 0.006)
        box(pane, white, 0.055, 0, 0.299 * sign, 0.079, 0.729, 0.036, 0.006)
      }
    }
  for (const t of [-1, 0, 1]) {
    box(w, white, 0.11, 0.79 * t, 0, 0.15, 0.083, 1.44, 0.008)
    box(w, white, 0.107, 0, 0.663 * t, 0.14, 1.65, 0.08, 0.008)
  }
  box(w, white, 0.137, -0.86, 0, 0.34, 0.115, 1.57, 0.016)
  box(w, white, 0.104, -0.941, 0, 0.203, 0.051, 1.43, 0.009)
  box(w, white, 0.116, 0.865, 0, 0.244, 0.077, 1.55, 0.012)
  box(w, white, 0.112, 0.919, 0, 0.286, 0.047, 1.61, 0.008)
  for (let d of [-1, 1]) {
    box(w, white, 0.105, -1.003, 0.521 * d, 0.195, 0.19, 0.111, 0.018)
    box(
      w,
      white,
      0.166,
      -0.977,
      0.521 * d,
      0.16,
      0.122,
      0.089,
      0.011,
    ).rotation.z = 0.52
  }
}
