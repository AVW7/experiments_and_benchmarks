// Repeatable relief maps with physical repeat widths specified in finishes.js.
import { bake, random, bell, smooth, tau } from './material-map.js'
const { floor, sin, cos, max, min, abs, hypot } = Math
const lut = Float32Array.from({ length: 512 ** 2 }, () => random() - 0.5)
function noise(x, y, n, m = n) {
  x *= n
  y *= m
  const i = floor(x),
    j = floor(y),
    a = smooth(x - i),
    b = smooth(y - j)
  const at = (u, v) => lut[(u & (n - 1)) + ((v & (m - 1)) << 9)]
  return (
    (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) +
    (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b
  )
}
bake(
  'oak',
  1024,
  1024,
  (u, v) => {
    let x =
      u +
      0.026 * noise(u, v, 4, 2) +
      0.009 * noise(u, v, 16, 4) +
      0.0015 * noise(u, v, 64, 8)
    let burl = 0
    for (const [a, b] of [
      [0.32, 0.22],
      [0.77, 0.69],
      [0.17, 0.81],
    ]) {
      let d = hypot(u - a, (v - b) * 0.62)
      x += (u - a) * 0.92 * bell(d / 0.07)
      burl += bell(d / 0.026) * (0.76 + 0.24 * cos(770 * d))
    }
    let ring = sin(tau * (x * 44 + noise(x, v, 32, 4))),
      fibre = noise(x, v, 512, 32),
      grain = random() - 0.5
    let pore = smooth((fibre - 0.21) * 5),
      z =
        10 * ring +
        noise(x, v, 32, 4) * 33 +
        noise(x, v, 128, 8) * 23 +
        fibre * 26 +
        grain * 17 -
        48 * pore -
        65 * burl
    return [
      141 + z,
      82 + 0.79 * z,
      42 + 0.55 * z,
      0.11 * ring + 0.19 * fibre + 0.1 * grain - 0.49 * pore,
      0.4 + 0.12 * fibre + 0.19 * pore + 0.14 * burl,
    ]
  },
  true,
)
bake(
  'terracotta',
  1024,
  1024,
  (x, y) => {
    const grit = random() - 0.5,
      fine = noise(x, y, 256),
      fired = noise(x, y, 8) + 0.6 * noise(x, y, 32) + 0.34 * noise(x, y, 128)
    const pit = smooth(10 * (fine + grit * 0.3 - 0.32)),
      lime = smooth(7 * (fired + 0.32 * fine - 0.35))
    const tone = fired * 52 + grit * 28 + fine * 43 - pit * 62
    return [
      207 + tone + lime * 14,
      86 + 0.81 * tone + lime * 33,
      44 + 0.63 * tone + lime * 30,
      1.5 * fired + fine * 0.49 + grit * 0.27 - 0.86 * pit,
      0.73 + grit * 0.15 + lime * 0.13,
    ]
  },
  true,
)
// Fine directional scratches in the clear coat, with occasional chips.
const scratches = new Float32Array(1024 ** 2)
for (let i = 0; i < 530; i++) {
  const x = random() * 1024,
    y = random() * 1024,
    angle = random() * tau,
    len = 6 + random() ** 4 * 146,
    k = random() ** 2
  for (let j = 0; j < len; j += 0.5) {
    const u = floor(x + cos(angle) * j),
      v = floor(y + sin(angle) * j + j * j * 0.0006)
    scratches[(u & 1023) + (v & 1023) * 1024] =
      Math.sin((Math.PI * j) / len) * k
  }
}
bake(
  'enamel',
  1024,
  1024,
  (u, v) => {
    const scratch = scratches[floor(u * 1024) + floor(v * 1024) * 1024]
    const fleck = noise(u, v, 256),
      grain = random() - 0.5
    const mottled = noise(u, v, 8) + 0.49 * noise(u, v, 64) + 0.25 * fleck
    const chip = smooth(14 * (mottled + 0.31 * fleck + 0.12 * grain - 0.557))
    const tone = 24 * mottled + grain * 13
    return [
      198 + tone - 101 * chip + 37 * scratch,
      30 + tone + 43 * chip + 128 * scratch,
      19 + tone + 42 * chip + 116 * scratch,
      0.11 * fleck + 0.041 * grain - 0.51 * scratch - 0.67 * chip,
      0.31 + 0.13 * mottled + 0.39 * chip + 0.23 * scratch + 0.05 * grain,
    ]
  },
  true,
)
bake(
  'machined',
  512,
  512,
  (u, v) => {
    const grain = random() - 0.5,
      striation = noise(u, v, 8, 512),
      oil = noise(u, v, 8) + noise(u, v, 32) * 0.54
    const grime = smooth(5 * (oil + 0.36 * grain - 0.33)),
      k = 37 * grain + 39 * striation + oil * 17 - 72 * grime
    return [
      209 + k,
      211 + k - 10 * grime,
      210 + k - 20 * grime,
      0.16 * grain + 0.17 * striation + 0.26 * grime,
      0.39 + 0.18 * striation + 0.18 * grain + 0.24 * grime,
    ]
  },
  true,
)
