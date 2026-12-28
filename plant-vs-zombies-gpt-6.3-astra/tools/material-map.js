// Offline texture baker. Node 22+, no browser or image libraries required.
// RGB stores sRGB pigment. The second PNG holds a tangent normal and roughness in alpha.
import { writeFileSync } from 'node:fs'
import { deflateSync, crc32 } from 'node:zlib'
const { abs, min, max, floor, cos, sin, exp, hypot, PI } = Math
const tau = PI * 2,
  clamp = (x) => min(1, max(0, x)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  bell = (x) => exp(-x * x)
const byte = (x) => min(255, max(0, Math.round(x)))
function word(v) {
  let b = Buffer.alloc(4)
  b.writeUInt32BE(v)
  return b
}
function block(type, data) {
  let bytes = Buffer.concat([Buffer.from(type), data])
  return Buffer.concat([word(data.length), bytes, word(crc32(bytes))])
}
function save(name, w, h, b, channels) {
  const stride = w * channels,
    rows = Buffer.alloc(h * (stride + 1))
  for (let y = 0; y < h; y++) {
    let j = (h - y - 1) * stride,
      k = y * (stride + 1)
    rows[k] = 1
    for (let i = 0; i < stride; i++)
      rows[k + 1 + i] = b[j + i] - (i >= channels ? b[j + i - channels] : 0)
  }
  writeFileSync(
    new URL('../assets/' + name + '.png', import.meta.url),
    Buffer.concat([
      Buffer.from('89504e470d0a1a0a', 'hex'),
      block(
        'IHDR',
        Buffer.concat([
          word(w),
          word(h),
          Buffer.from([8, channels === 4 ? 6 : 2, 0, 0, 0]),
        ]),
      ),
      block('IDAT', deflateSync(rows, { level: 5 })),
      block('IEND', Buffer.alloc(0)),
    ]),
  )
}
let state = 95117
const random = () =>
  (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
const lut = Float32Array.from({ length: 512 * 512 }, () => random())
const at = (i, j) => lut[(i & 511) + ((j & 511) << 9)]
function noise(x, y, n, k = n) {
  x *= n
  y *= k
  let a = floor(x),
    b = floor(y),
    u = smooth(x - a),
    v = smooth(y - b)
  return (
    (at(a, b) * (1 - u) + at(a + 1, b) * u) * (1 - v) +
    (at(a, b + 1) * (1 - u) + at(a + 1, b + 1) * u) * v -
    0.5
  )
}
// Distances to the closest two wandering cell centres.
function cell(x, y) {
  let u = floor(x),
    v = floor(y),
    first = 9,
    second = 9,
    id = 0
  for (let i = u - 1; i <= u + 1; i++)
    for (let j = v - 1; j <= v + 1; j++) {
      let r =
        (x - i - 0.1 - 0.8 * at(i, j)) ** 2 +
        (y - j - 0.1 - 0.8 * at(j + 79, i + 114)) ** 2
      if (r < first) {
        second = first
        first = r
        id = at(i + 51, j)
      } else if (r < second) second = r
    }
  return [Math.sqrt(first), Math.sqrt(second) - Math.sqrt(first), id]
}
function bake(name, w, h, fn, wrap = false) {
  let rgb = Buffer.alloc(w * h * 3),
    normal = Buffer.alloc(w * h * 4),
    height = new Float32Array(w * h)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x,
        [r, g, b, z, rough] = fn((x + 0.5) / w, (y + 0.5) / h)
      rgb[i * 3] = byte(r)
      rgb[i * 3 + 1] = byte(g)
      rgb[i * 3 + 2] = byte(b)
      height[i] = z
      normal[i * 4 + 3] = byte(rough * 255)
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let i = x + w * y
      let a =
        (height[i - (x ? 1 : wrap ? 1 - w : 0)] -
          height[i + (x < w - 1 ? 1 : wrap ? 1 - w : 0)]) *
        0.5
      let b = (height[i - (y ? w : 0)] - height[i + (y < h - 1 ? w : 0)]) * 0.5
      let v = 127 / hypot(a, b, 1)
      normal[4 * i] = byte(128 + a * v)
      normal[4 * i + 1] = byte(128 + b * v)
      normal[4 * i + 2] = byte(128 + v)
    }
  save(name, w, h, rgb, 3)
  save(name + '-relief', w, h, normal, 4)
  console.log(name, w, h)
}
export { bake, noise, cell, random, bell, smooth, tau, clamp }
