import * as T from 'three'
import { canvas, texture } from './graphics.js'

const { PI, cos, sin, sqrt } = Math

// A fuller blossom end, a slightly curved neck and a shallow stem socket.
// Local Y runs along the fruit. Local X faces up when it lies on its side.
function surface(t, angle, lift = 0) {
  const width = 0.96 - 0.25 * t - 0.085 * t * t
  const radius = 0.5 * sqrt(Math.max(0, 1 - t * t)) * width * (1 + 0.016 * sin(3 * angle + t)) + lift
  return [radius * cos(angle) + 0.044 * t * t, 0.5 * t - 0.035 * Math.max(0, t) ** 85, radius * sin(angle)]
}

function hass() {
  const g = new T.SphereGeometry(0.5, 24, 24)
  const { position, uv } = g.attributes
  const colors = []
  for (let i = 0; i < position.count; i++) {
    const t = position.getY(i) * 2
    const p = surface(t, (0.5 - uv.getX(i)) * 2 * PI)
    position.setXYZ(i, ...p)
    const ao = T.MathUtils.smoothstep(p[0], -0.36, 0.32)
    const v = (0.28 + 0.72 * ao) * (1 - 0.42 * Math.max(0, t) ** 42)
    colors.push(v, v, v)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

// Small, irregular raised pebbles with scattered lighter lenticels.
// The height field uses the same layout as the color variation.
function peel() {
  const w = 256,
    h = 128,
    data = new Uint8Array(w * h * 4)
  let seed = 921
  const random = () => (seed = Math.imul(16807, seed) >>> 0) / 4294967296
  const grid = Array.from({ length: 64 * 32 }, () => [random(), random(), random()])
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / 4,
        v = y / 4
      let dist = 2,
        shade = 0
      for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 1; i++)
        for (let j = Math.floor(v) - 1; j <= Math.floor(v) + 1; j++) {
          const [a, b, c] = grid[(i & 63) + 64 * (j & 31)]
          const d = (i + a - u) ** 2 + (j + b - v) ** 2
          if (d < dist) {
            dist = d
            shade = c
          }
        }
      const grain = 1 - T.MathUtils.smoothstep(dist, 0, 0.54)
      const speck = shade > 0.93 && dist < 0.045
      const mottling =
        0.5 + 0.25 * sin((6 * PI * x) / w + 2 * sin(y * 0.13)) + 0.25 * cos((10 * PI * x) / w - y * 0.17)
      const value = 75 + grain * 55 + shade * 35 + mottling * 43 + random() * 24
      data.set(speck ? [255, 241, 154, 255] : [value, value, value, 255], (y * w + x) * 4)
    }
  const map = new T.DataTexture(data, w, h)
  map.wrapS = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return new T.MeshPhongMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.022,
    shininess: 27,
    specular: 0x34342e,
    vertexColors: true,
  })
}

function sticker() {
  const ctx = canvas(144, 96)
  ctx.fillStyle = '#fffae8'
  ctx.fillRect(0, 0, 144, 96)
  ctx.fillStyle = '#14529c'
  ctx.fillRect(0, 0, 144, 46)
  ctx.textAlign = 'center'
  ctx.font = 'bold 28px Arial'
  ctx.fillStyle = 'white'
  ctx.fillText('HASS', 72, 39)
  ctx.fillStyle = '#132831'
  ctx.font = 'bold 24px Arial'
  ctx.fillText('4046', 72, 69)
  for (let j = 0; j < 26; j++) ctx.fillRect(34 + j * 3, 73, 1 + (j % 2), 9)
  const geo = new T.CircleGeometry(1, 24)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++)
    p.setXYZ(i, ...surface(-0.15 + p.getX(i) * 0.216, -0.35 + p.getY(i) * 0.21, 0.006))
  geo.computeVertexNormals()
  return { geo, material: new T.MeshLambertMaterial({ map: texture(ctx), side: T.DoubleSide }) }
}

export function avocadoDisplay(shapes, add) {
  const label = sticker()
  shapes.fruit4 = hass()
  shapes.avocadoSticker = label.geo
  shapes.avocadoStem = new T.CylinderGeometry(0.42, 0.5, 1, 10)
  const skin = peel()
  const cork = new T.MeshLambertMaterial()
  const colors = ['#57692d', '#627633', '#445924', '#394721', '#303821', '#373329', '#2d2729', '#41492b']
  return (x, z, rand) => {
    const c = Math.SQRT1_2
    for (let layer = 0; layer < 3; layer++) {
      const nx = 10 - layer,
        nz = 11 - layer
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) {
          const a = (i - (nx - 1) / 2) * 1.17,
            b = (j - (nz - 1) / 2) * 0.84
          const edge = (a / 5.8) ** 2 + (b / 4.6) ** 2
          if (layer === 2 && edge > 0.47 + rand() * 0.3) continue
          if (layer === 1 && edge > 1.05 + rand() * 0.4) continue
          const px = x + (a + b) * c + (rand() - 0.5) * 0.13
          const pz = z + (b - a) * c + (rand() - 0.5) * 0.13
          const diameter = 0.77 + rand() * 0.11,
            length = diameter * (1.37 + rand() * 0.2)
          const y = 3.6 + diameter * 0.5 + layer * 0.61 + rand() * 0.05
          const yaw = PI / 4 + (rand() < 0.5 ? 0 : PI) + (rand() - 0.5) * (layer === 2 ? 1.9 : 1.22)
          const roll = PI / 2 + 0.14 + (rand() - 0.5) * (0.46 + layer * 0.22)
          const tint = new T.Color(colors[Math.floor(rand() * colors.length)]).multiplyScalar(
            [0.64, 0.88, 1.06][layer],
          )
          add('fruit4', px, y, pz, diameter, length, diameter * 0.96, tint, yaw, skin, roll)
          const dx = 0.044 * diameter * cos(roll) - 0.48 * length * sin(roll)
          const dy = 0.044 * diameter * sin(roll) + 0.48 * length * cos(roll)
          add(
            'avocadoStem',
            px + dx * cos(yaw),
            y + dy,
            pz - dx * sin(yaw),
            diameter * 0.144,
            0.049,
            diameter * 0.144,
            '#92734a',
            yaw,
            cork,
            roll,
          )
          if (layer && rand() < 0.18)
            add(
              'avocadoSticker',
              px,
              y,
              pz,
              diameter,
              length,
              diameter * 0.96,
              '#ffffff',
              yaw,
              label.material,
              roll,
            )
        }
    }
  }
}
