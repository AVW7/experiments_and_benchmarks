import * as T from 'three'
import { canvas, texture } from './graphics.js'

const { PI, sin, cos } = Math
const black = '#222729',
  steel = '#b1baba',
  white = '#f8f8ef',
  green = '#496825'
export const names = [
  'Philodendron',
  'Hosta',
  'Monstera',
  'Boxwood',
  'Ferns',
  'Palms',
  'Snake plants',
  'Ivy',
  'Petunias',
  'Geraniums',
  'Marigolds',
  'Petunias',
  'Gerberas',
  'Daisies',
  'Pansies',
  'Impatiens',
]
const prices = [998, 598, 1498, 784, 998, 1797, 998, 398, 398, 598, 298, 398, 498, 398, 298, 398]
function atlas(matArt, alpha) {
  const map = new T.Texture(matArt)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  map.needsUpdate = true
  return new T.MeshPhongMaterial({
    map,
    side: T.DoubleSide,
    alphaTest: alpha ? 0.49 : 0,
    shininess: 12,
    specular: 0x191e16,
    emissiveMap: map,
    emissive: alpha ? 0x686868 : 0x303030,
  })
}
function tile(g, id, count = 4) {
  const uv = g.attributes.uv
  for (let k = 0; k < uv.count; k++)
    uv.setXY(
      k,
      ((id % count) + 0.024 + 0.952 * uv.getX(k)) / count,
      (count - 1 - Math.floor(id / count) + 0.024 + 0.952 * uv.getY(k)) / count,
    )
  return g
}
function blade(id) {
  const g = new T.PlaneGeometry(1, 1, 2, 4)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i) + 0.5
    // A leaf rises from the stem and droops at the tip. The center vein is recessed.
    const bow = id === 6 ? 0.04 : id === 7 ? 0.58 : id === 4 || id === 5 ? 0.34 : 0.19
    p.setXYZ(i, x, y * bow * (1.45 - 1.8 * y) + 0.11 * x * x, y)
  }
  g.computeVertexNormals()
  return tile(g, id)
}
function bloom(id) {
  const g = new T.PlaneGeometry(1, 1, 4, 4)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      r = Math.hypot(x, y)
    p.setXYZ(i, x, (id === 9 || id === 10 || id === 15 ? -0.38 : 0.31) * r + 0.033 * sin(i * 13), -y)
  }
  g.computeVertexNormals()
  return tile(g, id)
}
function bag(id) {
  const g = new T.BoxGeometry(1, 1, 1, 6, 2, 6)
  const { position: p, uv } = g.attributes
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const edge = 1 - 0.27 * (x * x * 4 + z * z * 4)
    p.setXYZ(i, x * (1 - 0.18 * z * z), y * edge + 0.04 * sin(x * 12 + z * 13), z * (1 - 0.09 * x * x))
    uv.setXY(i, 0.5 + x, 0.5 - z)
  }
  g.computeVertexNormals()
  return tile(g, id, 2)
}
function placard(name, cents) {
  const c = canvas(384, 248)
  c.fillStyle = '#18191b'
  c.fillRect(0, 0, 384, 248)
  c.fillStyle = '#0752a0'
  c.fillRect(0, 0, 384, 62)
  c.textAlign = 'center'
  c.fillStyle = '#fff'
  c.font = 'bold 39px Arial'
  c.fillText(name, 192, 45, 356)
  const dollars = Math.floor(cents / 100)
  c.font = 'bold 164px Arial'
  c.fillText(String(dollars), 176, 218, 190)
  c.font = 'bold 73px Arial'
  c.fillText(String(cents % 100).padStart(2, '0'), dollars > 9 ? 316 : 269, 152)
  c.font = 'bold 62px Arial'
  c.fillText('$', dollars > 9 ? 57 : 98, 140)
  return c
}
function tag(id, art) {
  const c = canvas(160, 236)
  c.fillStyle = '#f9f7ec'
  c.fillRect(0, 0, 160, 236)
  c.fillStyle = '#57842e'
  c.fillRect(0, 0, 160, 42)
  c.fillStyle = '#fff'
  c.font = 'bold 23px Arial'
  c.textAlign = 'center'
  c.fillText('GROW', 80, 29)
  if (art) {
    const w = art.width / 4,
      h = art.height / 4
    c.drawImage(art, (id % 4) * w, (id >> 2) * h, w, h, 25, 47, 110, 110)
  }
  c.fillStyle = '#25351d'
  c.font = 'bold 21px Arial'
  c.fillText(names[id], 80, 181, 148)
  for (let i = 0; i < 44; i++) c.fillRect(14 + i * 3, 194, 1 + (i % 3), 26)
  return c
}
function grating() {
  const c = canvas(64, 64)
  c.fillStyle = '#2d3233'
  c.fillRect(0, 0, 64, 9)
  c.fillRect(0, 0, 7, 64)
  c.fillRect(32, 0, 7, 64)
  const map = texture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(11, 18)
  return new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: 0.23 })
}
export function nursery({ box, post, add, label, face, footprint, floor, images, shapes }) {
  let seed = 9327
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const plant = atlas(images?.[5], true),
    supply = atlas(images?.[6], false),
    grid = grating()
  const material = new T.MeshPhongMaterial({ shininess: 16, specular: 0x292827 })
  const sky = new T.MeshBasicMaterial({ color: '#f7fbff' })
  for (let i = 0; i < 16; i++) shapes['flora' + i] = i < 8 ? blade(i) : bloom(i)
  for (let i = 0; i < 4; i++) shapes['mix' + i] = bag(i)
  shapes.planter = new T.CylinderGeometry(0.5, 0.378, 1, 14)
  shapes.rim = new T.TorusGeometry(0.48, 0.035, 5, 16).rotateX(PI / 2)
  // Slabs with expansion joints, dappled shadow from overhead shade cloth.
  floor.save()
  floor.beginPath()
  floor.rect(57, 788, 68, 267)
  floor.rect(125, 975, 111, 80)
  floor.clip()
  floor.fillStyle = '#cbbfad'
  floor.fillRect(57, 788, 180, 267)
  for (let i = 0; i < 30500; i++) {
    floor.fillStyle = rand() < 0.5 ? '#603e2117' : '#fffff624'
    floor.fillRect(57 + rand() * 180, 788 + rand() * 267, rand() * 0.63, 0.28)
  }
  for (let x = 57; x < 237; x += 15)
    for (let z = 788; z < 1055; z += 15) {
      floor.strokeStyle = '#70594050'
      floor.lineWidth = 0.088
      floor.strokeRect(x, z, 15, 15)
    }
  for (let z = 790; z < 1060; z += 22) {
    floor.fillStyle = '#4138291c'
    floor.beginPath()
    floor.moveTo(57, z)
    floor.lineTo(148, z + 10)
    floor.lineTo(148, z + 11.2)
    floor.lineTo(57, z + 1.2)
    floor.fill()
  }
  floor.restore()
  function leaf(id, x, y, z, yaw, pitch, w, len, lum) {
    add('flora' + id, x, y, z, w, len, len, new T.Color(lum, lum, lum), yaw, plant, 0, pitch)
  }
  function pot(x, y, z, d, id, suspended = false) {
    const h = d * (suspended ? 0.61 : 0.81)
    const col = suspended
      ? white
      : id === 1 || id === 6
        ? '#e2d9c8'
        : id === 8 || id === 15
          ? '#ac395e'
          : id === 10
            ? '#a14b2e'
            : '#303436'
    add('planter', x, y + h / 2, z, d, h, d, col, 0, material)
    add('rim', x, y + h, z, d, d, d, col, 0, material)
    post(x, y + h * 0.94, z, d * 1.036, h * 0.1, d * 1.036, col)
    post(x, y + h + 0.005, z, d * 0.907, 0.03, d * 0.907, '#39291c')
    const a = rand() * 6.28
    for (let j = 0; j < 2; j++) {
      const r = a + j * PI
      face(
        'nursery' + id,
        () => tag(id, images?.[5]),
        x + sin(r) * d * 0.49,
        y + h * 0.59,
        z + cos(r) * d * 0.49,
        d * 0.32,
        h * 0.67,
        r,
      )
    }
    return y + h
  }
  function grow(x, y, z, d, id, suspended = false) {
    const base = pot(x, y, z, d, id, suspended)
    const s = d * (0.83 + 0.33 * rand()),
      rotation = rand() * PI * 2
    const large = id === 2 || id === 5,
      spiky = id === 6
    const count = large ? 15 : spiky ? 14 : id === 3 ? 36 : id >= 8 ? 19 : 15
    const height = large ? s * (1.1 + rand() * 0.97) : id === 3 ? s * 0.92 : s * 0.18
    post(x, base + height * 0.48, z, s * 0.069, height, s * 0.069, large ? '#725334' : green)
    for (let j = 0; j < count; j++) {
      const a = j * 2.4 + rotation,
        t = j / count
      let length = (0.64 + rand() * 0.45) * s,
        width = length * 0.68
      let pitch = t * 1.17 - 0.98,
        level = base + 0.04
      if (large) {
        level += height * (0.42 + t * 0.55)
        length *= 1.78
        width = length * (id === 5 ? 0.62 : 0.87)
      } else if (spiky) {
        pitch = -0.91 - rand() * 0.61
        length *= 1.84
        width = length * 0.34
      } else if (id === 3) {
        length *= 0.7
        width *= 0.61
        level += height * t
        pitch = 0.09 - t * 0.98
      } else if (id >= 8) {
        length *= 0.83
        width *= 0.73
        level += s * t * 0.24
      } else if (id === 4 || id === 7) {
        length *= 1.39
        width = length * 0.52
        pitch += 0.1
      }
      const offset = d * (spiky ? 0.34 * rand() : 0.07)
      leaf(
        id >= 8 ? (id % 2 === 0 ? 3 : 0) : id,
        x + sin(a) * offset,
        level,
        z + cos(a) * offset,
        a,
        pitch,
        width,
        length,
        0.65 + 0.46 * rand() + (1 - t) * 0.24,
      )
    }
    if (id >= 8) {
      const n = suspended ? 15 : 7
      const tall = id === 9 || id === 12
      for (let j = 0; j < n; j++) {
        const a = j * 2.4 + rotation,
          t = Math.sqrt(j / n)
        const l = s * (0.78 + 0.36 * rand() + (tall ? 0.42 : 0) - 0.33 * t)
        const radius = s * t * (suspended ? 0.99 : 0.65)
        const u = x + sin(a) * radius,
          v = z + cos(a) * radius
        const angle = Math.atan2(radius, l)
        add(
          'post',
          (x + u) / 2,
          base + l / 2,
          (z + v) / 2,
          0.038,
          Math.hypot(l, radius),
          0.038,
          green,
          a,
          undefined,
          0,
          angle,
        )
        if (tall) leaf(3, (x + u) / 2, base + l * 0.5, (z + v) / 2, a, -0.37, s * 0.28, s * 0.54, 0.93)
        const dia = s * (0.375 + 0.205 * rand())
        leaf(id, u, base + l, v, a, t * 1.02 + rand() * 0.24, dia, dia, 1.22)
      }
    }
    if (suspended) {
      for (let j = 0; j < 3; j++) {
        const r = (j * PI * 2) / 3
        add(
          'post',
          x + sin(r) * d * 0.24,
          base + 1.63,
          z + cos(r) * d * 0.24,
          0.037,
          Math.hypot(3.26, d * 0.48),
          0.037,
          white,
          r,
          undefined,
          0,
          -Math.atan((d * 0.48) / 3.26),
        )
      }
      for (let j = 0; j < 7; j++)
        leaf(7, x, base + 0.24, z, j * 2.4, 0.19 + rand() * 0.3, s * 0.56, s * 1.49, 0.9)
    }
    if (large || id === 3) {
      const top = base + height * 0.86
      post(x + 0.1, (top + base) / 2, z + 0.19, 0.058, top - base, 0.058, '#b19053')
      face('nursery' + id, () => tag(id, images?.[5]), x + 0.11, top - 0.18, z + 0.205, 0.52, 0.79, 0.18)
    }
  }

  const benches = [
    [65, 861, 123],
    [83, 843, 75],
    [101, 843, 75],
    [119, 843, 75],
    [83, 915, 39],
    [101, 915, 39],
    [119, 915, 39],
    [72, 1006, 68],
    [92, 1006, 68],
    [112, 1006, 68],
    [144, 1013, 49],
    [163, 1013, 49],
    [207, 1012, 49],
    [187, 1013, 49],
  ]
  const stock = [
    [5, 2, 3, 5],
    [6, 4, 7, 0],
    [11, 15, 10, 9],
    [2, 1, 3, 5],
    [11, 10, 8, 9],
    [9, 12, 14, 10],
    [6, 7, 4, 2],
    [3, 5, 2, 3],
    [8, 11, 15, 13],
    [1, 6, 0, 4],
  ]
  function price(x, z, y, name, cents) {
    post(x, y / 2, z, 0.14, y, 0.14, black)
    box(x, y, z, 4.44, 2.92, 0.17, black)
    for (const s of [-1, 1])
      face('price' + name, () => placard(name, cents), x, y, z + s * 0.092, 4.29, 2.78, s > 0 ? 0 : PI)
  }
  function pallets(x, z, L, row) {
    const blue = '#1455a1'
    for (let j = 0; j < 6; j++) {
      const p = z + ((j - 2.5) * L) / 6,
        id = (row + (j % 2)) % 4
      for (let side of [-1, 0, 1]) box(x + side * 3.7, 0.39, p, 0.62, 0.64, 7.79, blue)
      for (let k = -4; k <= 4; k++) box(x, 0.77, p + k * 0.875, 8.4, 0.17, 0.71, blue)
      const layers = 4 + Math.floor(rand() * 6)
      for (let i = 0; i < layers; i++)
        for (let side of [-1, 1])
          for (let k = -1; k <= 1; k++)
            add(
              'mix' + id,
              x + 2.71 * k + rand() * 0.16,
              0.86 + 0.61 * (i + 0.5),
              p + side * 1.93,
              2.72,
              0.76,
              3.83,
              'white',
              (rand() - 0.5) * 0.09,
              supply,
            )
      if (j === 0 || j === 5)
        price(
          x,
          p + (j === 0 ? -3.9 : 3.9),
          8.09,
          ['Potting Mix', 'Garden Soil', 'Red Mulch', 'Cactus & Citrus'][id],
          [798, 598, 398, 697][id],
        )
    }
  }
  benches.forEach(([x, z, L], row) => {
    footprint(x, z, 9, L, 0, row < 10 ? '#66974e' : '#63809d')
    if (row >= 10) return pallets(x, z, L, row - 10)
    const trees = [0, 3, 7].includes(row),
      flowers = stock[row][0] >= 8
    const columns = trees ? 2 : flowers ? 4 : 3
    const n = Math.floor(L / (trees ? 4.22 : flowers ? 1.92 : 2.74))
    const deck = trees ? 0.62 : 2.84,
      raised = flowers ? 1.29 : 0
    const segments = Math.ceil(L / 10)
    for (let i = 0; i <= segments; i++) {
      const v = z + (0.5 - i / segments) * (L - 0.42)
      for (let s of [-1, 1]) box(x + 3.96 * s, deck / 2, v, 0.23, deck, 0.23, black)
      box(x, deck - 0.2, v, 8.28, 0.24, 0.18, black)
      if (i < segments)
        add('lid', x, deck, v - ((L - 0.42) / segments) * 0.5, 8.34, 1, L / segments, 'white', 0, grid)
    }
    for (let s of [-1, 1]) {
      box(x + s * 4.15, deck - 0.13, z, 0.16, 0.45, L, black)
      box(x + s * 4.244, deck + 0.04, z, 0.04, 0.046, L, steel)
      if (raised) box(x + s * 2, deck + raised / 2, z, 0.14, raised, L, black)
    }
    if (raised) box(x, deck + raised - 0.08, z, 4.17, 0.16, L, black)
    for (let i = 0; i < n; i++) {
      const id = stock[row][Math.floor((4 * i) / n)]
      for (let j = 0; j < columns; j++) {
        const xPos = x + ((j + 0.5) / columns - 0.5) * 8.05 + (rand() - 0.5) * 0.16
        const zPos = z + ((i + 0.5) / n - 0.5) * L + (rand() - 0.5) * 0.18
        const size = (trees ? 2.78 : flowers ? 1.38 : 1.91) * (0.93 + rand() * 0.125)
        grow(xPos, deck + (j > 0 && j < columns - 1 ? raised : 0), zPos, size, id)
      }
      if (i === 0 || i === n - 1)
        price(x, z + (i === 0 ? -1 : 1) * (L / 2 - 0.14), trees ? 10.7 : 8.17, names[id], prices[id])
    }
    if ([1, 2, 4, 5, 8, 9].includes(row)) {
      const h = 14,
        count = Math.floor(L / 6.6)
      for (let s of [-1, 1]) post(x, h * 0.5, z + s * (L / 2 - 0.54), 0.18, h, 0.18, black)
      box(x, h, z, 0.22, 0.23, L, black)
      for (let j = 0; j < count; j++)
        grow(x, h - 3.26 - 2.26 * 0.61, z + L * ((j + 0.5) / count - 0.5), 2.26, 8 + ((j + row * 3) % 8), true)
    }
  })
  // The rear Garden supply runs turn across the top of the lower bay.
  for (const [code, x, z, len] of [
    ['Y15', 98, 951, 24],
    ['Y17', 133, 980, 26],
    ['Y21', 193, 980, 72],
  ]) {
    footprint(x, z, len, 5, 0, '#66974e')
    box(x, 1.4, z, len, 2.8, 5, '#384939')
    for (let j = 0; j < Math.floor(len / 4); j++) {
      const u = x - len / 2 + 2 + j * 4
      for (let i = 0; i < 3; i++)
        add('mix' + (j % 4), u, 3.21 + i * 0.82, z, 3.87, 0.86, 4.8, 'white', 0, supply)
    }
    for (const sign of [-1, 1]) label(code, x, 1.5, z + sign * 2.58, 5.8, 1.84, sign === 1 ? 0 : Math.PI)
  }
  // Black steel nursery fence, with an open side facing the sales floor.
  function fence(x, z, len, rotation) {
    const p = (dx, y, w, h, d) =>
      box(x + dx * cos(rotation), y, z - dx * sin(rotation), w, h, d, black, rotation)
    for (let j = -len / 2; j < len / 2; j += 0.72) p(j, 10.8, 0.085, 9.6, 0.11)
    for (let j = -len / 2; j <= len / 2; j += 11) p(j, 8, 0.31, 16, 0.35)
    for (const y of [7.5, 14.8, 15.4]) p(0, y, len, 0.18, 0.19)
  }
  fence(58.22, 921.5, 265, PI / 2)
  fence(90, 789.3, 65, 0)
  fence(146, 1053.7, 176, 0)
  box(91, 14, 790, 48, 7.8, 0.9, '#0755ab')
  label('✳ Garden Center', 91, 14, 790.48, 47.8, 7.7)
  return function canopy() {
    box(91, 23.3, 921, 67, 0.36, 266, white, 0, sky)
    box(180, 23.3, 1015, 111, 0.36, 80, white, 0, sky)
    for (let z = 791; z < 1055; z += 20) {
      const width = z < 975 ? 66 : 176
      const x = 58 + width / 2
      for (let h of [20, 22.85]) box(x, h, z, width, 0.24, 0.32, steel)
      for (let k = 0; k < width / 5.5; k++)
        box(60.75 + 5.5 * k, 21.43, z, 6.21, 0.17, 0.22, steel, 0, undefined, (k % 2 ? 1 : -1) * 0.48)
      for (const side of [-1, 1]) box(x + side * (width / 2 - 0.84), 17.95, z, 0.48, 10, 0.48, steel)
    }
    for (let x = 59; x < 235; x += 8) box(x, 22.98, x < 125 ? 921 : 1015, 0.31, 0.31, x < 125 ? 266 : 80, steel)
  }
}
