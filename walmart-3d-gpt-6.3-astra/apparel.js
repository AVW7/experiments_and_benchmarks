import * as T from 'three'
import { canvas, texture } from './graphics.js'

const { sin, cos, PI, abs } = Math
const power = (a, e) => Math.sign(a) * Math.pow(abs(a), e)
const dark = '#303339',
  steel = '#c5c9cf'

// Loop a cross-section around the body of each garment. Front, back and
// turned-in edges share a seam but carry their own fabric coordinates.
function surface() {
  const pos = [],
    uv = [],
    color = [],
    index = []
  function loft(rows, sides, sample) {
    let base = pos.length / 3
    for (const [level, row] of rows.entries()) {
      for (let j = 0; j <= sides; j++) {
        const a = (j / sides - 0.5) * 2 * PI
        const [x, y, z, u, v, light] = sample(row, sin(a), cos(a), a)
        pos.push(x, y, z)
        uv.push(u, v)
        color.push(light, light, light)
        if (j && level) {
          const k = base + j,
            i = k - sides - 1
          index.push(i - 1, i, k, i - 1, k, k - 1)
        }
      }
      base += sides + 1
    }
  }
  function finish() {
    const g = new T.BufferGeometry()
    for (const [key, values, n] of [
      ['position', pos, 3],
      ['uv', uv, 2],
      ['color', color, 3],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(values, n))
    g.setIndex(index)
    g.computeVertexNormals()
    return g
  }
  function lapel(side) {
    const start = pos.length / 3
    for (const [x, y, z, shade] of [
      [0.03, -0.21, 0.21, 0.79],
      [0.335, -0.018, 0.097, 1.04],
      [0.57, -0.155, 0.145, 0.82],
      [0.385, -0.532, 0.24, 1.09],
      [0.297, -0.233, 0.252, 1.16],
    ]) {
      pos.push(side * x, y, z)
      uv.push(0.5 + side * x * 0.34, 0.19 + y * 0.21)
      color.push(shade, shade, shade)
    }
    for (let j = 0; j < 4; j++) index.push(start + j, start + ((j + 1) % 4), start + 4)
  }
  return { loft, finish, lapel }
}

function garment(style, phase, detail) {
  const { loft, finish, lapel } = surface()
  const dress = style === 2,
    long = style === 1,
    length = dress ? 4.98 : long ? 3.79 : 3.43
  // Distance from neck, half width, half thickness, ambient occlusion.
  const sections = [
    [length - 0.07, dress ? 1.56 : 1.19, 0.082, 0.28],
    [length, dress ? 1.62 : 1.24, 0.13, 0.73],
    [length - 0.06, dress ? 1.61 : 1.25, 0.14, 1.03],
    [length - 0.42, dress ? 1.52 : 1.22, 0.15, 0.94],
    [length * 0.66, dress ? 1.26 : 1.2, 0.148, 0.96],
    [1.76, dress ? 0.86 : 1.15, 0.142, dress ? 0.71 : 0.96],
    [1.47, dress ? 0.94 : 1.19, 0.148, 0.92],
    [1.08, 1.23, 0.165, 0.79],
    [0.69, 1.21, 0.173, 0.94],
    [0.38, 1.14, 0.16, 1],
    [0.25, 0.94, 0.145, 1],
    [0.118, 0.62, 0.14, 1],
    [0.064, 0.43, 0.13, 0.65],
  ]
  const rings = detail ? sections : sections.filter((_, i) => [1, 4, 5, 8, 10, 12].includes(i))
  const fold = (x, t) => sin(13 * x + phase + 0.9 * sin(4 * t + 3 * x)) + 0.38 * sin(27 * x - phase + 4 * t)
  loft(rings, detail ? 32 : 12, ([h, w, d, light], sx, cz) => {
    const t = h / length,
      x = power(sx, 0.85),
      face = power(cz, 0.58)
    const wave = fold(x, t)
    const y =
      -h - 0.075 * t * t * sin(x * 5 + phase) - 0.14 * Math.max(0, 1 - h / 0.38) * (1 - x * x) * Math.max(0, cz)
    const z = face * (d + (0.018 + 0.037 * t) * wave) + 0.058 * t * sin(phase + x * 6 + t * 2)
    const front = cz >= 0
    const u = front ? 0.5 + x * 0.486 : 0.057 + 0.053 * x
    return [
      w * x + 0.038 * t * sin(phase + t * 3),
      y,
      z,
      u,
      0.99 - 0.98 * t,
      light * (0.89 + 0.105 * wave) * (0.71 + 0.29 * abs(face)),
    ]
  })
  // Separate sleeves turn inward at the cuff, leaving a dark hollow.
  for (const side of [-1, 1]) {
    const tip = long ? 3.48 : dress ? 0.99 : 1.38
    const sleeve = [
      [tip - 0.07, long ? 1.37 : 1.57, 0.17, 0.052, 0.18],
      [tip, long ? 1.37 : 1.57, long ? 0.22 : 0.35, 0.097, 0.66],
      [tip - 0.065, long ? 1.37 : 1.57, long ? 0.22 : 0.35, 0.12, 1],
      [tip - 0.17, long ? 1.37 : 1.55, long ? 0.22 : 0.36, 0.103, 0.73],
      [tip * 0.69 + 0.11, long ? 1.39 : 1.47, long ? 0.27 : 0.37, 0.169, 0.96],
      [tip * 0.43 + 0.15, 1.34, 0.35, 0.177, 0.86],
      [0.57, 1.18, 0.345, 0.148, 0.95],
      [0.32, 1.11, 0.174, 0.099, 1],
      [0.245, 0.99, 0.046, 0.045, 0.79],
    ]
    loft(
      detail ? sleeve : sleeve.filter((_, i) => [1, 4, 6, 8].includes(i)),
      detail ? 12 : 6,
      ([h, offset, w, d, ao], x, c) => {
        const t = h / tip
        const seam = long ? 0.12 * t + 0.032 * sin(h * 6 + phase) : 0
        return [
          side * (offset + seam) + w * x,
          -h + side * x * 0.14 * t,
          (d + 0.016 * sin(h * 14 + x * 4)) * c + 0.055 * sin(phase + t * 4) * t - 0.035,
          0.5 + side * 0.295 + x * 0.164,
          0.378 - 0.355 * t,
          ao * (0.74 + 0.16 * abs(c) + 0.09 * x * side),
        ]
      },
    )
  }
  if (detail) {
    if (long) {
      lapel(-1)
      lapel(1)
    }
    loft(
      [
        [0.37, 0.09, 0.15, 0.22],
        [0.426, 0.15, 0.095, 0.61],
        [0.44, 0.154, 0.018, 1],
        [0.371, 0.109, 0, 0.83],
        [0.345, 0.084, 0.12, 0.18],
      ],
      20,
      ([w, d, h, ao], x, c) => {
        return [x * w, -h - 0.2 * Math.max(0, c), c * d, 0.5 + 0.43 * x, 0.93 - h * 0.38, ao]
      },
    )
  }
  return finish()
}

function folded(detail) {
  const { loft, finish } = surface()
  // A soft folded edge, a second layer and a gently domed top.
  const rows = [
    [0.02, 0, 0.22],
    [0.86, 0.006, 0.4],
    [0.98, 0.043, 0.57],
    [1, 0.115, 0.9],
    [0.965, 0.143, 0.49],
    [0.998, 0.184, 0.77],
    [1, 0.241, 0.92],
    [0.96, 0.294, 1],
    [0.81, 0.328, 1],
    [0.36, 0.351, 1],
    [0, 0.348, 1],
  ]
  loft(
    detail ? rows : rows.filter((_, i) => [1, 3, 6, 7, 10].includes(i)),
    detail ? 24 : 12,
    ([r, h, ao], sx, cz, a) => {
      const x = power(sx, 0.27) * r,
        z = power(cz, 0.27) * r
      return [
        x * 1.11 + 0.015 * sin(a * 4) * r,
        h + r * (0.017 * sin(a * 4 + 0.4) + 0.008 * cos(a * 9)),
        z * 1.32 + 0.018 * sin(a * 5) * r,
        0.5 + 0.48 * x,
        0.5 - 0.48 * z,
        ao,
      ]
    },
  )
  return finish()
}

function clothMaterial(art) {
  const map = new T.Texture(art)
  map.needsUpdate = true
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 6
  const fabric = new T.MeshPhongMaterial({
    map,
    vertexColors: true,
    side: T.DoubleSide,
    shininess: 5,
    specular: 0x11100f,
  })
  fabric.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute vec2 swatch; varying vec2 clothUv;\n' +
      shader.vertexShader.replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
   clothUv=uv;
   vMapUv=(swatch+.042+.916*uv)/4.;`,
      )
    shader.fragmentShader =
      'varying vec2 clothUv;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
   vec2 weave=clothUv*vec2(860.,1100.);
   float closeUp=1.-smoothstep(.5,3.5,length(fwidth(weave)));
   diffuseColor.rgb*=1.+.045*closeUp*(sin(weave.x)*sin(weave.y)+cos(weave.y));`,
      )
  }
  return fabric
}

function oak() {
  const ctx = canvas(512, 512)
  ctx.fillStyle = '#c9996c'
  ctx.fillRect(0, 0, 512, 512)
  for (let j = 0; j < 740; j++) {
    ctx.strokeStyle = j % 3 ? '#5a301019' : '#fff3cc44'
    ctx.lineWidth = 0.25 + (j % 4) * 0.21
    ctx.beginPath()
    for (let x = 0; x <= 512; x += 8)
      ctx.lineTo(x, j * 0.7 + 2 * sin(0.021 * x + j * 0.04) + 0.6 * cos(j * 17 + x * 0.018))
    ctx.stroke()
  }
  for (const x of [141, 371])
    for (const y of [135, 377]) {
      for (let j = 0; j < 14; j++) {
        ctx.fillStyle = '#2b140b13'
        ctx.beginPath()
        ctx.roundRect(x - 76 - j * 1.7, y - 90 - j * 1.6, 152 + j * 3.4, 180 + j * 3.2, 18)
        ctx.fill()
      }
    }
  return new T.MeshPhongMaterial({ map: texture(ctx), shininess: 15, specular: 0x22201d })
}

// A bent steel hook fits over the round bar. The hanger shoulders tuck under the collar.
function hanger() {
  const arc = []
  for (let j = 0; j <= 10; j++) {
    const a = PI * (0.06 + (1.53 * j) / 10)
    arc.push(new T.Vector3(0, 0.54 + 0.155 * sin(a), 0.155 * cos(a)))
  }
  arc.push(new T.Vector3(0, 0.31, 0), new T.Vector3(0, 0.08, 0))
  return new T.TubeGeometry(new T.CatmullRomCurve3(arc), 13, 0.019, 5, false)
}
function paperTag() {
  const c = canvas(144, 224)
  c.fillStyle = '#fcf9ee'
  c.fillRect(0, 0, 144, 224)
  c.fillStyle = '#1b2a39'
  c.fillRect(0, 0, 144, 67)
  c.fillStyle = 'white'
  c.font = 'bold 46px Arial'
  c.textAlign = 'center'
  c.fillText('M', 72, 49)
  c.fillStyle = '#21262d'
  c.font = 'bold 19px Arial'
  c.fillText('REGULAR', 72, 99)
  for (let j = 0; j < 37; j++) c.fillRect(16 + j * 3, 128, 1 + (j % 3), 53)
  c.font = '14px monospace'
  c.fillText('098 372 011', 72, 203)
  return new T.MeshLambertMaterial({ map: texture(c), side: T.DoubleSide })
}

export function clothing({ scene, footprint, add, box, label, art, floor }) {
  let seed = 99003
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const fabric = clothMaterial(art),
    wood = oak(),
    tag = paperTag()
  const chrome = new T.MeshPhongMaterial({ shininess: 40, specular: 0xbfc5ce })
  const groups = new Map(),
    pieces = new Map()
  const tagGeo = new T.PlaneGeometry(0.3, 0.48),
    hook = hanger()
  const transform = new T.Object3D()
  const meshFor = (style, detail) => {
    if (style === 'tag') return tagGeo
    if (style === 'hook') return hook
    const key = style + '-' + detail
    if (!pieces.has(key))
      pieces.set(key, style === 'fold' ? folded(detail) : garment(style % 3, style < 3 ? 1.45 : 4.5, detail))
    return pieces.get(key)
  }
  function place(style, x, y, z, yaw, id, scale = 1, light = 1, roll = 0) {
    const key = style + '-' + Math.floor((z - 682) / 65)
    if (!groups.has(key)) groups.set(key, { style, items: [] })
    transform.position.set(x, y, z)
    transform.rotation.set(0, yaw, roll, 'YXZ')
    transform.scale.setScalar(scale)
    transform.updateMatrix()
    groups.get(key).items.push({ matrix: transform.matrix.clone(), id, light })
  }
  function fixture(x, z, row, col, table) {
    const r = (col + 2 * row) % 5 < 3 ? PI / 2 : 0
    const point = (a, b) => [x + cos(r) * a + sin(r) * b, z - sin(r) * a + cos(r) * b]
    function contact(a, b) {
      const [u, v] = point(a, b)
      const g = floor.createRadialGradient(u, v, 0, u, v, 0.84)
      g.addColorStop(0, '#20180bd9')
      g.addColorStop(0.46, '#271b0f55')
      g.addColorStop(1, '#271b0f00')
      floor.fillStyle = g
      floor.fillRect(u - 0.84, v - 0.84, 1.68, 1.68)
    }
    const part = (a, y, b, w, h, d, color, mat) => {
      const [u, v] = point(a, b)
      box(u, y, v, w, h, d, color, r, mat)
    }
    const tube = (a, y, b, diameter, height, color, roll = 0, material = chrome) => {
      const [u, v] = point(a, b)
      add('post', u, y, v, diameter, height, diameter, color, r, material, roll)
    }
    footprint(x, z, table ? 6.6 : 7, table ? 6.8 : 4.8, r, '#c4a993')
    const women = z >= 811 || (x < 490 && z < 750),
      kids = (x < 490 && z < 810) || z < 740
    const assortment = women
      ? [8, 11, 9, 10, 5, 3, 8, 11]
      : kids
        ? [4, 6, 5, 9, 7, 3]
        : [0, 1, 2, 3, 4, 5, 6, 7, 10]
    const idx = Math.floor(rand() * assortment.length)
    const pick = (n) => assortment[(idx + n) % assortment.length]
    if (table) {
      const jeans = (col + row) % 2 === 0
      for (const a of [-2.83, 2.83])
        for (const b of [-2.99, 2.99]) {
          part(a, 1.85, b, 0.145, 3.64, 0.145, dark)
          contact(a, b)
          tube(a, 0.07, b, 0.34, 0.14, dark)
        }
      for (const base of [0.76, 3.82]) {
        part(0, base - 0.215, 0, 5.93, 0.26, 6.22, dark)
        part(0, base, 0, 6.55, 0.235, 6.77, 'white', wood)
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            const n = Number(a > 0) + 2 * Number(b > 0)
            const variant = jeans ? 12 + ((n + idx) % 4) : pick(n)
            const count = 3 + Math.floor(rand() * 3)
            const scale = jeans ? 1 : 0.95
            const top = base === 3.82
            for (let k = 0; k < count; k++) {
              const [u, v] = point(1.475 * a + (rand() - 0.5) * 0.16, 1.59 * b + (rand() - 0.5) * 0.18)
              const yaw = r + (b > 0 ? 0 : PI) + 0.11 * (rand() - 0.5)
              const y = base + 0.122 + k * 0.32 * scale
              place('fold', u, y, v, yaw, variant, scale, (top ? 1 : 0.57) * (k === count - 1 ? 1.12 : 0.84))
              if (top && k === count - 1 && n % 2 === 0) {
                add(
                  'lid',
                  u + cos(yaw) * 0.69,
                  y + 0.364 * scale,
                  v - sin(yaw) * 0.69,
                  0.35,
                  0.65,
                  1,
                  'white',
                  yaw,
                  tag,
                )
              }
            }
          }
      }
      if (col % 4 === 0) {
        tube(0, 4.93, 0, 0.071, 2.17, steel)
        part(0, 6.31, 0, 2.54, 1.02, 0.14, dark)
        for (const s of [-1, 1]) {
          const [u, v] = point(0, s * 0.077)
          label(jeans ? 'Denim' : 'Basics', u, 6.31, v, 2.4, 0.89, r + (s < 0 ? PI : 0), '#223244')
        }
      }
      return
    }
    const height = (kids ? 6.18 : 7.06) + 0.13 * (col % 3)
    for (const s of [-1, 1]) {
      const a = s * 2.52
      part(a, 0.31, 0, 0.22, 0.22, 4.26, dark)
      for (const b of [-1.92, 1.92]) {
        contact(a, b)
        tube(a, 0.1, b, 0.37, 0.2, '#27272a')
        tube(a, 0.24, b, 0.194, 0.128, steel)
      }
      tube(a, height / 2, 0, 0.133, height, steel)
      tube(a, 1.94, 0, 0.193, 3.34, '#899097')
      tube(a, 3.65, 0, 0.227, 0.18, dark)
      tube(a, height, 0, 0.204, 0.24, steel)
      tube(s * 3.21, height, 0, 0.21, 0.108, dark, PI / 2)
    }
    tube(0, height, 0, 0.145, 6.44, steel, PI / 2)
    tube(0, 0.43, 0, 0.13, 5.06, dark, PI / 2)
    const count = kids ? 11 : 10
    const size = kids ? 0.8 : 1
    for (let i = -1; i <= count; i++) {
      const outside = i < 0 || i === count
      const a = outside ? (i < 0 ? -2.924 : 2.924) : ((i + 0.5) / count - 0.5) * 4.9
      const side = a < 0 ? -1 : 1
      const id = pick(i < count * 0.35 ? 0 : i < count * 0.64 ? 1 : 2)
      const style = id <= 3 ? 1 : id === 8 || id === 11 ? 2 : 0
      const [u, v] = point(a, 0)
      const yaw = r + (side * PI) / 2 + (rand() - 0.5) * (outside ? 0.09 : 0.135)
      const y = height - 0.54
      const scale = size * (0.956 + 0.069 * rand())
      place(
        style + 3 * (i % 2 === 0 ? 1 : 0),
        u,
        y,
        v,
        yaw,
        id,
        scale,
        outside ? 1.21 : 0.79 + 0.2 * rand(),
        (rand() - 0.5) * 0.046,
      )
      place('hook', u, y, v, yaw)
      tube(a, height - 0.3, 0, 0.15, 0.116, ['#e6c450', '#eceae1', '#2b81bd', '#ab5955'][(i + 1) % 4])
      for (const s of [-1, 1]) {
        add(
          'post',
          u + s * 0.44 * scale * cos(yaw),
          y - 0.068,
          v - s * 0.44 * scale * sin(yaw),
          0.082,
          1.01 * scale,
          0.082,
          '#313339',
          yaw,
          undefined,
          PI / 2 - s * 0.28,
        )
      }
      if (outside) {
        const offset = scale * 0.29
        place(
          'tag',
          u + sin(yaw) * offset + cos(yaw) * 0.31,
          y - 0.65 * scale,
          v + cos(yaw) * offset - sin(yaw) * 0.31,
          yaw,
          0,
          scale * 0.88,
          1,
          (rand() - 0.5) * 0.32,
        )
        add(
          'post',
          u + sin(yaw) * 0.228 + cos(yaw) * 0.235,
          y - 0.263 * scale,
          v + cos(yaw) * 0.228 - sin(yaw) * 0.235,
          0.016,
          0.49 * scale,
          0.016,
          '#d7d2bc',
          yaw,
          undefined,
          0.37,
        )
      }
    }
  }
  // Glass-topped watch and jewelry cases replace apparel in the C aisles.
  const glass = new T.MeshPhongMaterial({ transparent: true, opacity: 0.16, depthWrite: false, shininess: 88 })
  function jewelry(x, z) {
    footprint(x, z, 7.2, 5.2)
    box(x, 1.86, z, 7.2, 3.72, 5.2, '#243443')
    box(x, 3.76, z, 7.17, 0.15, 5.18, '#182332')
    box(x, 4.56, z, 7.22, 1.52, 5.22, '#c2eeff', 0, glass)
    for (const s of [-1, 1]) {
      box(x, 5.3, z + s * 2.57, 7.24, 0.13, 0.12, '#d5e2e9')
      box(x + s * 3.55, 5.3, z, 0.12, 0.13, 5.18, '#d5e2e9')
      for (const t of [-1, 1]) box(x + s * 3.55, 4.6, z + t * 2.54, 0.12, 1.51, 0.12, '#c1cdd4')
      for (let j = -2; j <= 2; j++) {
        const u = x + j * 1.35,
          v = z + s * 1.17
        box(u, 3.96, v, 1.18, 0.28, 1.96, '#f4ecd9')
        box(u, 4.15, v, 0.34, 0.1, 1.73, j % 2 ? '#443227' : '#262327')
        add('post', u, 4.27, v, 0.68, 0.17, 0.68, j % 2 ? '#efc264' : '#cedbe1')
        add('post', u, 4.37, v, 0.53, 0.05, 0.53, j % 2 ? '#272520' : '#164966')
        box(u, 4.4, v, 0.035, 0.02, 0.37, '#ffffff', 0.8)
      }
    }
  }
  for (const [n, z0, m] of [
    [10, 686, 5],
    [16, 755, 4],
    [16, 815, 3],
    [16, 862, 2],
  ]) {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        if (i === 5 || (i === 10 && j === 2)) continue
        if (z0 === 815 && i >= 10) {
          jewelry(415 + 14.26 * i, z0 + 12.5 * j)
          continue
        }
        fixture(415 + 14.26 * i, z0 + 12.5 * j, j, i, (i + j) % 3 === 0)
      }
  }
  const levels = []
  for (const { style, items } of groups.values()) {
    const trim = style === 'hook' || style === 'tag'
    const mat = style === 'hook' ? chrome : style === 'tag' ? tag : fabric
    function batch(detail) {
      const geo = meshFor(style, detail).clone()
      const mesh = new T.InstancedMesh(geo, mat, items.length)
      mesh.name = 'apparel-' + style
      const tiles = new Float32Array(2 * items.length)
      items.forEach(({ matrix, id, light }, i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, new T.Color(light, light, light))
        if (!trim) tiles.set([id % 4, 3 - (id >> 2)], 2 * i)
      })
      if (!trim) geo.setAttribute('swatch', new T.InstancedBufferAttribute(tiles, 2))
      mesh.computeBoundingBox()
      scene.add(mesh)
      return mesh
    }
    const full = batch(true),
      far = trim ? null : batch(false)
    if (far) far.visible = false
    levels.push({ full, far })
  }
  // Switch complete banks together. Reflections use the same choice as the main camera.
  return (cam) => {
    for (const { full, far } of levels) {
      full.visible = full.boundingBox.distanceToPoint(cam.position) * Math.tan((cam.fov * PI) / 360) < 72
      if (far) far.visible = !full.visible
    }
  }
}
