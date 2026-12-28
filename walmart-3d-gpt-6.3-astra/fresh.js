import { avocadoDisplay } from './avocado.js'
import * as T from 'three'
import { canvas } from './graphics.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const { sin, cos, PI, pow, abs, exp } = Math
const white = '#ffffff',
  ink = '#212428',
  honey = '#fdcf87'
export const fruit = [
  'Oranges',
  'Gala apples',
  'Pears',
  'Lemons',
  'Avocados',
  'Tomatoes',
  'Watermelon',
  'Bananas',
  'Gala apples',
  'Pumpkins',
]
const prices = ['1.28', '1.67', '1.48', '0.58', '0.84', '1.24', '5.98', '0.58', '0.98', '2.48']
export const breads = ['Sourdough', 'Honey wheat', 'Croissants', 'Sesame bagels', 'Baguettes']
function swatch(g, id) {
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, ((id % 4) + 0.026 + uv.getX(i) * 0.948) / 4, (3 - (id >> 2) + 0.026 + uv.getY(i) * 0.948) / 4)
  return g
}
function sculpt(id) {
  const bread = id >= 8,
    banana = id === 7,
    pastry = id === 10
  const geo = new T.SphereGeometry(0.5, bread ? 18 : 12, bread ? 32 : banana ? 14 : 10)
  const p = geo.attributes.position,
    colors = []
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const t = y * 2,
      a = Math.atan2(z, x)
    let ao = 1
    if (bread || banana) {
      // Shape each cross section along the length, then orient the long axis horizontally.
      const u = t * t
      const radius = banana
        ? pow(1 - u + 0.02, -0.31)
        : pastry
          ? (1 - 0.84 * u) * (0.93 + 0.075 * cos(19 * t))
          : pow(1 - u + 0.013, -0.245)
      let h = -x * radius,
        side = z * radius
      if (banana) {
        h += 0.88 * u
        if (abs(t) > 0.97) ao = 0.26
      } else if (pastry) {
        side += u * 0.72
        ao = 0.88 + 0.12 * cos(19 * t)
      } else {
        const groove = sin(PI * ((id === 12 ? 6 : 4) * (y + 0.5) + z * 0.67))
        const slash = exp(-30 * groove * groove) * Math.max(0, h * 2) * (1 - u)
        h -= 0.115 * slash
        h = Math.max(-0.36, h + 0.013 * sin(z * 28 + y * 13))
        ao = 1 - 0.48 * slash
      }
      p.setXYZ(i, y, h, side)
      ao *= 0.68 + 0.32 * Math.min(1, Math.max(0, h + 0.55))
    } else {
      const lobes = 1 + ([1, 5].includes(id) ? 0.038 * cos(5 * a) : 0.009 * sin(6 * a + t * 5))
      let radius = lobes
      if (id === 1) radius *= 1 + 0.09 * t
      if (id === 2) radius *= 1 - 0.36 * t - 0.12 * t * t
      if (id === 3) radius *= 1 - 0.18 * t * t
      if (id === 1 || id === 5) y -= 0.135 * pow(Math.max(0, t), 13)
      p.setXYZ(i, x * radius, y, z * radius)
      ao = 0.53 + 0.47 * Math.min(1, 0.57 + t)
    }
    colors.push(ao, ao, ao)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return swatch(geo, id === 12 ? 8 : id)
}
// Squash have a compressed crown and a fluted rind. Tint the same dimpled
// skin for both the honey-orange and the ivory varieties on the table.
function pumpkinGeometry() {
  const g = new T.SphereGeometry(0.5, 48, 16),
    p = g.attributes.position,
    colors = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      t = p.getY(i) * 2
    const a = Math.atan2(z, x)
    const fold = pow(0.5 + 0.5 * cos(10 * a + 0.6 * t), 2)
    const r = (1 - 0.095 * fold) * (1 + 0.15 * t * t)
    const shade = (1 - 0.33 * fold) * (0.74 + 0.24 * t) * (1 - 0.55 * pow(abs(t), 18))
    colors.push(shade, shade, shade)
    p.setXYZ(i, x * r, 0.5 * t - 0.17 * pow(t, 15), z * r)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}
function appleBagGeometry() {
  const g = new T.CylinderGeometry(0.51, 0.47, 1, 32, 10, true),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + 0.5,
      a = Math.atan2(p.getZ(i), p.getX(i))
    const ripple = 0.021 * sin(15 * a + 4 * y) + 0.015 * sin(23 * a - y * 2)
    const fullness = 0.97 + 0.13 * sin(y * PI) - 0.25 * pow(y, 4) + ripple
    const sq = (v) => Math.sign(v) * pow(abs(v), 0.64)
    p.setXYZ(i, 0.5 * sq(cos(a)) * fullness, y - 0.5 + ripple * pow(y, 6), 0.5 * sq(sin(a)) * fullness)
  }
  g.computeVertexNormals()
  return g
}
function handleGeometry() {
  const arch = new T.Shape()
  arch.moveTo(-0.47, 0)
  arch.lineTo(-0.44, 0.58)
  arch.quadraticCurveTo(-0.44, 0.95, -0.17, 0.95)
  arch.lineTo(0.17, 0.95)
  arch.quadraticCurveTo(0.44, 0.95, 0.44, 0.58)
  arch.lineTo(0.47, 0)
  arch.lineTo(0.27, 0)
  arch.lineTo(0.25, 0.53)
  arch.quadraticCurveTo(0.25, 0.71, 0.13, 0.71)
  arch.lineTo(-0.13, 0.71)
  arch.quadraticCurveTo(-0.25, 0.71, -0.25, 0.53)
  arch.lineTo(-0.27, 0)
  arch.closePath()
  return new T.ExtrudeGeometry(arch, { depth: 0.029, bevelEnabled: false, curveSegments: 5 })
}
function producePrice(id) {
  const c = canvas(512, 200)
  c.fillStyle = '#181516'
  c.fillRect(0, 0, 512, 200)
  c.strokeStyle = '#393536'
  for (let x = 2; x < 410; x += 99) c.strokeRect(x, 5, 97, 191)
  const [d, v] = prices[id].split('.')
  const each = [3, 4, 6, 9].includes(id)
  c.fillStyle = '#f7f5ea'
  c.textAlign = 'center'
  function text(s, x, y, size, width) {
    c.font = '900 ' + size + 'px Arial'
    c.fillText(s, x, y, width)
  }
  if (d === '0') {
    text(v, 166, 175, 209, 218)
    text('¢', 302, 97, 113, 80)
  } else {
    text('$', 47, 100, 108, 68)
    text(d, 148, 176, 210, 127)
    text(v, 283, 104, 121, 132)
  }
  text(each ? 'ea.' : 'lb.', 376, 82, 42, 48)
  c.fillStyle = '#fbf9eb'
  c.fillRect(409, 7, 96, 186)
  c.fillStyle = '#58822c'
  text('Freshness', 457, 33, 17, 88)
  text('Guaranteed', 457, 51, 16, 88)
  c.fillStyle = '#312b25'
  text(fruit[id], 457, 94, 16, 89)
  c.fillStyle = '#789a1d'
  text('MONEY', 457, 143, 23, 87)
  text('BACK', 457, 166, 24, 80)
  c.fillStyle = '#efa932'
  c.fillRect(421, 174, 72, 6)
  return c
}
function appleTag() {
  const c = canvas(192, 90)
  c.fillStyle = '#fffef6'
  c.fillRect(0, 0, 192, 90)
  c.fillStyle = '#8e2220'
  c.font = 'bold 21px Arial'
  c.fillText('GALA APPLES', 15, 26)
  c.fillStyle = '#212121'
  for (let i = 0; i < 39; i++) c.fillRect(14 + i * 4, 34, 1 + ((i * 7) % 3), 32)
  c.font = '13px monospace'
  c.fillText('0  00000  04133  0', 16, 82)
  return c
}
export function freshGoods({ shapes, images, add, box, post, face, label, footprint }) {
  const map = new T.Texture(images?.[8])
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  map.needsUpdate = true
  const finish = (shininess, specular, bumpScale, vertexColors = false) =>
    new T.MeshPhongMaterial({ map, bumpMap: map, bumpScale, shininess, specular, vertexColors })
  const skin = finish(29, 0x3f3528, 0.035, true),
    crust = finish(12, 0x17130f, 0.075, true)
  const surface = finish(15, 0x1e1a16, 0.034),
    steel = finish(51, 0x999999, 0.008)
  const glow = new T.MeshBasicMaterial()
  for (let [name, id] of [
    ['oak', 12],
    ['steel', 13],
    ['belt', 14],
    ['wicker', 15],
  ])
    shapes[name] = swatch(new T.BoxGeometry(), id)
  shapes.binLiner = shapes.belt
  shapes.rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.092)
  for (let i = 0; i < 8; i++) if (i !== 4) shapes['fruit' + i] = sculpt(i)
  const avocados = avocadoDisplay(shapes, add)
  for (let i of [8, 9, 10, 12]) shapes['bread' + i] = sculpt(i)
  shapes.bread11 = swatch(new T.TorusGeometry(0.326, 0.171, 9, 20).rotateX(PI / 2), 11)
  let seed = 7722
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  shapes.pumpkin = pumpkinGeometry()
  shapes.appleBag = appleBagGeometry()
  shapes.bagHandle = handleGeometry()
  const rind = new T.MeshPhongMaterial({ vertexColors: true, shininess: 19, specular: 0x493020 })
  const film = new T.MeshPhongMaterial({
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    shininess: 74,
    specular: 0xffffff,
  })
  function bin(x, z, id) {
    const yaw = PI / 4,
      c = cos(yaw)
    footprint(x, z, 12.6, 10, yaw, '#7fa567')
    function piece(shape, a, y, b, w, h, d, col = white, mat = surface, rot = 0) {
      add(shape, x + (a + b) * c, y, z + (b - a) * c, w, h, d, col, yaw + rot, mat)
    }
    const pumpkin = id === 9,
      bagged = id === 8
    piece('box', 0, 2, 0, 11.98, 3.06, 9.31, '#402f22', frameMaterial)
    const count = pumpkin ? 1 : 7
    for (let j = 0; j < count; j++) {
      const step = 3.1 / count
      piece('oak', 0, 0.5 + step * (j + 0.5), 0, 12.21, step - 0.07, 9.63, j % 2 ? '#f9e2c6' : '#fff3dc')
    }
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) {
        piece('rounded', s * 5.74, 0.36, t * 4.4, 0.68, 0.72, 0.64, ink, frameMaterial)
        piece('oak', s * 5.98, 2.11, t * 4.66, 0.37, 3.37, 0.39, '#eac9a2')
      }
      piece('box', 0, 3.76, s * 4.86, 12.56, 0.62, 0.31, ink, frameMaterial)
      piece('box', s * 6.14, 3.76, 0, 0.29, 0.62, 9.68, ink, frameMaterial)
      piece('steel', 0, 4.06, s * 4.86, 12.56, 0.045, 0.29, '#b3a896', steel)
      for (const lateral of [false, true]) {
        const rot = lateral ? PI / 2 : 0,
          width = lateral ? 6.4 : 7.2
        const a = lateral ? s * 6.21 : 0,
          b = lateral ? 0 : s * 4.94
        piece('rounded', a, 2.01, b, width + 0.25, 2.76, 0.19, ink, frameMaterial, rot)
        piece('steel', a, 3.43, b, width + 0.42, 0.13, 0.21, '#635b53', steel, rot)
        const r = yaw + rot + (s < 0 ? PI : 0)
        face(
          'marketPrice' + id,
          () => producePrice(id),
          x + (a + b) * c + 0.11 * sin(r),
          2.01,
          z + (b - a) * c + 0.11 * cos(r),
          width,
          2.55,
          r,
        )
      }
    }
    piece('binLiner', 0, 3.48, 0, 12, 0.24, 9.5)
    if (id === 4) return avocados(x, z, rand)
    if (pumpkin) {
      for (let layer = 0; layer < 3; layer++) {
        for (let i = 0; i < 6 - layer; i++)
          for (let j = 0; j < 5 - layer; j++) {
            if (layer === 2 && rand() < 0.3) continue
            const a = (i - (5 - layer) / 2) * 1.95 + (rand() - 0.5) * 0.24,
              b = (j - (4 - layer) / 2) * 1.82 + (rand() - 0.5) * 0.19
            const size = 1.75 + rand() * 0.36,
              ht = size * (0.72 + rand() * 0.18),
              y = 3.62 + 0.405 * ht + layer * 1.09
            const r = rand() * 2 * PI,
              tilt = (rand() - 0.5) * 1.09
            const col =
              i > 3 - layer * 0.52 ? ['#fff0c4', '#ffebac'] : ['#ff8c0c', '#ffb32a', '#eb6806', '#fa790b']
            const u = x + (a + b) * c,
              v = z + (b - a) * c
            add('pumpkin', u, y, v, size, ht, size * 0.94, col[Math.floor(rand() * col.length)], r, rind, tilt)
            post(
              u - cos(r) * sin(tilt) * ht * 0.42,
              y + 0.43 * ht,
              v + sin(r) * sin(tilt) * ht * 0.42,
              0.21,
              0.29 + rand() * 0.26,
              0.22,
              '#6b5b32',
              r,
              frameMaterial,
              tilt + 0.17,
            )
          }
      }
      return
    }
    if (bagged) {
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 5; j++) {
          const a = (i - 2.5) * 1.94,
            b = (j - 2) * 1.78
          const u = x + (a + b) * c,
            v = z + (b - a) * c
          const r = yaw + (rand() - 0.5) * 0.48 + (j < 2 ? PI : 0)
          const ht = 2.24 + 0.24 * rand()
          for (let k = 0; k < 10; k++) {
            const angle = k * PI * 0.5 + r + Math.floor(k / 4) * 0.72
            const size = 0.73 + rand() * 0.12,
              rad = k < 8 ? 0.52 : 0.34
            const yy = 4.02 + Math.floor(k / 4) * 0.69
            add(
              'fruit1',
              u + cos(angle) * rad,
              yy,
              v + sin(angle) * rad,
              size,
              size,
              size,
              rand() < 0.25 ? '#ffce6d' : '#fff7de',
              angle,
              skin,
              rand() * 0.59,
            )
          }
          add('appleBag', u, 3.61 + ht / 2, v, 1.88, ht, 1.7, '#fffdf5', r, film)
          for (const side of [-1, 1]) {
            add(
              'bagHandle',
              u + side * 0.36 * sin(r),
              3.54 + ht,
              v + side * 0.36 * cos(r),
              1.34,
              1.05,
              1,
              '#fffdf5',
              r,
              frameMaterial,
              0,
              side * -0.18,
            )
            face(
              'galaTag',
              appleTag,
              u + side * 0.887 * sin(r),
              5.1,
              v + side * 0.887 * cos(r),
              0.68,
              0.32,
              r + (side < 0 ? PI : 0),
            )
          }
        }
      return
    }
    const melon = id === 6,
      banana = id === 7
    const nx = melon ? 6 : banana ? 5 : 14,
      nz = melon ? 5 : banana ? 5 : 11
    const sx = 11.78 / nx,
      sz = 9.25 / nz
    for (let level = 0; level < 2; level++) {
      for (let i = 0; i < nx - level; i++)
        for (let j = 0; j < nz - level; j++) {
          const a = (i - (nx - 1 - level) / 2) * sx,
            b = (j - (nz - 1 - level) / 2) * sz
          const edge = Math.max(abs(a) / 5.9, abs(b) / 4.6)
          if (level && edge > 0.56 + rand() * 0.48) continue
          const xx = x + (a + b) * c + 0.094 * (rand() - 0.5),
            zz = z + (b - a) * c + 0.094 * (rand() - 0.5)
          const size = (melon ? 1.79 : 0.79) * (0.89 + rand() * 0.15)
          const col = new T.Color(white).multiplyScalar((level || banana ? 1 : 0.76) * (0.74 + 0.37 * rand()))
          if (banana) {
            const r = yaw + (rand() - 0.5) * 1.08 + (rand() < 0.5 ? PI : 0)
            const rise = 3.795 + level * 0.54 + rand() * 0.079
            const reach = 1.84 + rand() * 0.27
            const shade = new T.Color('#fff794').multiplyScalar(level ? 1.09 : 0.78)
            post(
              xx + cos(r) * reach * 0.51,
              rise + 0.39,
              zz - sin(r) * reach * 0.51,
              0.16,
              0.29,
              0.17,
              '#74622c',
              r,
              frameMaterial,
              -0.79,
            )
            for (let k = -2; k <= 2; k++) {
              const shift = k * 0.258
              add(
                'fruit7',
                xx + shift * sin(r),
                rise + 0.077 * (2 - abs(k)),
                zz + shift * cos(r),
                reach + rand() * 0.083,
                0.43,
                0.352,
                shade,
                r + k * 0.228,
                skin,
                0.08 * k,
              )
            }
            continue
          }
          const height = size * [1, 1.04, 1.3, 1.16, 1.26, 0.9, 0.9][id]
          const yy = 3.61 + height * 0.49 + level * height * 0.74 + rand() * 0.05
          const r = rand() * PI * 2,
            angle = (rand() - 0.5) * 0.48
          add('fruit' + id, xx, yy, zz, size, height, size, col, r, skin, angle)
          if (!melon) {
            const top = height * ([1, 5].includes(id) ? 0.365 : 0.475)
            const u = xx - sin(angle) * cos(r) * top,
              v = zz + sin(angle) * sin(r) * top
            if (id === 1 || id === 2)
              post(u, yy + top + 0.072, v, 0.049, 0.19, 0.049, '#543423', r, frameMaterial, angle + 0.28)
            if (id === 5 || rand() < 0.19)
              for (let t = 0; t < (id === 5 ? 5 : 1); t++) {
                const dir = r + t * 1.257
                add(
                  'orb',
                  u + 0.101 * cos(dir),
                  yy + top + 0.05,
                  v - 0.101 * sin(dir),
                  id === 5 ? 0.285 : 0.41,
                  0.066,
                  id === 5 ? 0.093 : 0.21,
                  '#496e21',
                  dir,
                  frameMaterial,
                  0.19,
                )
              }
          }
        }
    }
  }
  const frameMaterial = new T.MeshLambertMaterial()
  const bins = [
    [2, 4, 8, 1, 0, 8, 6],
    [3, 1, 9, 0, 5, 9],
    [5, 7, 0, 1, 3, 4, 7],
  ]
  bins.forEach((row, j) => row.forEach((id, i) => bin(666 + i * 23 + (j % 2) * 10, 872 + j * 18, id)))
  // Open produce case on the east wall, with stepped decks and a lit canopy.
  const left = -PI / 2
  footprint(816.6, 887, 5.8, 61, 0, '#719748')
  box(815.9, 5.72, 887, 0.54, 11.45, 60.5, ink)
  box(814.87, 0.72, 887, 2.3, 1.44, 60.5, '#303431')
  box(814.87, 10.45, 887, 2.6, 2.15, 60.6, ink)
  box(814.87, 9.33, 887, 2.55, 0.105, 60.3, '#fff9de', 0, glow)
  for (let i = 0; i < 5; i++) {
    const z = 863 + i * 12
    label(
      ['Bell Peppers', 'Mushrooms', 'Organic', 'Salad Kits', 'Fresh Greens'][i],
      813.51,
      10.45,
      z,
      11.96,
      2.11,
      left,
      i === 2 ? '#a34167' : '#302b26',
    )
    for (let j = 0; j < 4; j++) {
      const y = 1.5 + j * 1.98,
        u = 813.73 + 0.13 * j
      box((u + 815.84) / 2, y, z, 815.84 - u, 0.18, 12, '#333831')
      box(u, y, z, 0.12, 0.32, 12, ink)
      box(u + 0.16, y - 0.09, z, 0.13, 0.06, 11.94, '#fffae9', 0, glow)
      for (let k = 0; k < 3; k++) {
        box(u - 0.075, y, z + (k - 1) * 4, 0.04, 0.27, 1.12, '#fffae6')
        box(u - 0.1, y, z + (k - 1) * 4 - 0.42, 0.03, 0.25, 0.23, '#f9bd2e')
      }
      if (i === 0) {
        for (let k = 0; k < 14; k++)
          for (let l = 0; l < 2; l++) {
            const b = z + (k - 6.5) * 0.84,
              a = u + 0.56 + l * 0.59
            add(
              'round',
              a,
              y + 0.6 + l * 0.48,
              b,
              0.82,
              1.01,
              0.83,
              ['#58831f', '#e1a124', '#bd3820', '#569130'][j],
              rand(),
              frameMaterial,
            )
            post(a, y + 1.1 + l * 0.48, b, 0.115, 0.26, 0.116, '#638034')
          }
      } else if (i === 1) {
        for (let k = 0; k < 6; k++) {
          const b = z + (k - 2.5) * 1.96
          add('rounded', u + 0.75, y + 0.42, b, 1.13, 0.59, 1.86, '#2f3844', 0, frameMaterial)
          for (let l = 0; l < 3; l++)
            for (const s of [-1, 1])
              add(
                'round',
                u + 0.78 + s * 0.29,
                y + 0.75 + s * 0.11,
                b + (l - 1) * 0.56,
                0.58,
                0.51,
                0.6,
                j % 2 ? '#eed8b7' : '#fff4df',
                rand(),
                frameMaterial,
              )
          add('rounded', u + 0.75, y + 0.85, b, 1.2, 0.65, 1.89, '#fff', 0, film)
          box(u + 0.119, y + 0.74, b, 0.05, 0.61, 0.76, '#e3efd2')
        }
      } else {
        for (let k = 0; k < 8; k++) {
          const b = z + (k - 3.5) * 1.48
          add('appleBag', u + 0.75, y + 0.94, b, 1.41, 1.65, 1.14, '#f6ffec', left, film)
          for (let l = 0; l < 9; l++) {
            const cy = y + 0.44 + Math.floor(l / 3) * 0.47
            add(
              'orb',
              u + 0.62 + rand() * 0.17,
              cy,
              b + ((l % 3) - 1) * 0.42,
              0.84,
              0.71,
              0.59,
              ['#578433', '#9cbb44', '#335d2b', '#739242'][Math.floor(rand() * 4)],
              rand() * PI,
              frameMaterial,
            )
          }
          box(u + 0.21, y + 1.7, b, 0.35, 0.16, 1.36, ['#86bb39', '#71324a', '#26703a'][i - 2])
          box(u + 0.12, y + 1.02, b, 0.05, 0.77, 0.85, '#fffde4')
          box(u + 0.08, y + 1.2, b, 0.03, 0.24, 0.75, '#387337')
          box(u + 0.08, y + 0.91, b, 0.03, 0.13, 0.58, '#9cbc3c')
        }
      }
    }
  }
  // Customer scale beside the end of the produce aisle.
  const scaleX = 790,
    scaleZ = 874
  footprint(scaleX, scaleZ, 2.6, 3)
  box(scaleX, 0.18, scaleZ, 2.62, 0.36, 3.02, ink)
  post(scaleX, 2.28, scaleZ, 0.58, 4.5, 0.58, ink)
  add('steel', scaleX, 4.51, scaleZ, 2.75, 0.29, 3.02, white, 0, steel)
  post(scaleX + 1.22, 7.75, scaleZ, 0.15, 15.5, 0.15, '#acb1ae')
  add('rounded', scaleX + 0.98, 6.41, scaleZ, 0.56, 1.95, 2.61, ink, 0, frameMaterial)
  label('0.00 lb', scaleX + 0.68, 6.43, scaleZ, 2.33, 1.52, left, '#345b64')
  box(scaleX + 1.22, 13.11, scaleZ, 0.28, 1.92, 5.69, ink)
  label('Produce Scale', scaleX + 1.04, 13.11, scaleZ, 5.65, 1.84, left, '#30281d')
  post(scaleX + 1.22, 16.36, scaleZ, 4.58, 0.24, 4.58, '#8dbd2e', 0, frameMaterial, PI / 2)
  label('Scan & Go', scaleX + 1.06, 16.36, scaleZ, 3.92, 1.55, left, '#8dbd2e')
  // Both faces are stocked. The aisle side opens toward Produce, the reverse toward the entrance.
  function bakery() {
    footprint(794, 936, 65, 12)
    add('oak', 794, 6.65, 936, 65, 13.3, 1.1, '#8e6147', 0, surface)
    add('oak', 794, 0.72, 936, 65, 1.44, 11.8, '#99613e', 0, surface)
    for (let i = 0; i <= 5; i++)
      add('oak', 761.7 + i * 12.92, 6.55, 936, 0.34, 13, 11.42, '#b98d6d', 0, surface)
    add('oak', 794, 13.11, 936, 65.2, 0.64, 12, white, 0, surface)
    for (let s of [-1, 1]) {
      const yaw = s > 0 ? 0 : PI
      for (let bay = 0; bay < 5; bay++) {
        const x = 794 + (bay - 2) * 12.92,
          id = 8 + bay
        const name = breads[bay]
        box(x, 11.9, 936 + s * 5.4, 12.56, 1.84, 0.37, '#37251d')
        label(name, x, 11.9, 936 + s * 5.602, 12.42, 1.77, yaw, '#35231a', '#fff4d9')
        for (let k = 0; k < 4; k++) {
          const y = 1.45 + 2.38 * k
          const z = 936 + s * (3.22 - k * 0.145)
          add('oak', x, y, z, 12.57, 0.23, 5.04, white, 0, surface)
          add('wicker', x, y + 0.21, z, 12.26, 0.2, 4.78, white, 0, surface)
          for (const side of [-1, 1])
            add('wicker', x + side * 6.08, y + 0.42, z, 0.15, 0.42, 4.72, white, 0, surface)
          add('wicker', x, y + 0.415, z + s * 2.35, 12.32, 0.39, 0.15, '#f3cba3', 0, surface)
          box(x, y - 0.008, z + s * 2.54, 12.54, 0.35, 0.08, '#302017')
          for (const u of [-4, 0, 4])
            label(
              ['$3.98', '$2.87', '$4.48', '$3.28', '$1.47'][bay],
              x + u,
              y,
              z + s * 2.591,
              1.19,
              0.33,
              yaw,
              '#ffedb5',
              '#3e291b',
            )
          box(x, y + 2.04, z + s * 2.11, 12.13, 0.065, 0.11, honey, 0, glow)
          const [w, h, d, n, m] = [
            [2.12, 1.37, 2.02, 5, 2],
            [2.59, 1.31, 1.44, 4, 3],
            [1.65, 1.27, 1.13, 7, 3],
            [1.28, 1.39, 1.28, 9, 3],
            [4.24, 1.01, 0.95, 10, 1],
          ][bay]
          for (let j = 0; j < n; j++)
            for (let l = 0; l < m; l++) {
              const u = x + ((j + 0.5) / n - 0.5) * 12,
                v = z + ((l + 0.5) / m - 0.5) * 4.45
              const tint = new T.Color('#fff4dd').multiplyScalar(
                (0.72 + 0.35 * rand()) * (s * (v - z) < 0 ? 0.78 : 1),
              )
              const rot = (id === 12 ? PI / 2 : yaw) + (rand() - 0.5) * (id === 12 ? 0.11 : 0.28)
              for (let stack = 0; stack < (id === 11 ? 2 : 1); stack++) {
                add(
                  'bread' + id,
                  u + (rand() - 0.5) * 0.09,
                  y + 0.31 + h * ((id === 11 ? 0.19 : 0.37) + stack * 0.4),
                  v,
                  w * (0.92 + 0.09 * rand()),
                  h,
                  d,
                  tint,
                  rot,
                  id === 11 ? surface : crust,
                  0,
                  (rand() - 0.5) * 0.12,
                )
              }
            }
        }
      }
    }
  }
  bakery()
  return { surface, steel, glow, crust }
}
