import * as T from 'three'
import { chilledBays, pins } from './aisles.js'
import { canvas, texture } from './graphics.js'

// A narrow base, curled center rib and scalloped edge for the bunch greens.
function leafGeometry() {
  const leaf = new T.PlaneGeometry(1, 1, 4, 12)
  const p = leaf.attributes.position
  const colors = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      t = p.getY(i) + 0.5
    const width = Math.sin(Math.PI * t) ** 0.62 * (0.36 + t) * (i % 2 ? 1 : 0.73)
    p.setXYZ(i, x * width, t - 0.5, 0.25 * t * t - 0.32 * Math.abs(x) * width + 0.03 * Math.sin(25 * t + x * 6))
    const c = 0.45 + t * 0.56
    colors.push(c, c + (x === 0 ? 0.22 : 0), c * 0.82)
  }
  leaf.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  leaf.computeVertexNormals()
  return leaf
}
function bottleArt(apple) {
  const c = canvas(192, 360)
  c.fillStyle = apple ? '#a74408' : '#ffa807'
  c.fillRect(0, 0, 192, 360)
  c.fillStyle = '#fffbec'
  c.fillRect(8, 164, 176, 175)
  c.fillStyle = '#204c2f'
  c.textAlign = 'center'
  c.font = 'italic bold 36px Georgia'
  c.fillText(apple ? 'Apple' : 'Orange', 96, 205)
  c.font = 'bold 16px Arial'
  c.fillText('100% JUICE', 96, 228)
  for (const x of [72, 117]) {
    const g = c.createRadialGradient(x - 15, 262, 3, x, 284, 42)
    g.addColorStop(0, apple ? '#ff9974' : '#ffea61')
    g.addColorStop(1, apple ? '#a31618' : '#f27000')
    c.fillStyle = g
    c.beginPath()
    c.arc(x, 284, 38, 0, Math.PI * 2)
    c.fill()
  }
  c.fillStyle = '#508430'
  c.beginPath()
  c.ellipse(92, 249, 23, 9, -0.48, 0, Math.PI * 2)
  c.fill()
  return texture(c)
}

export function chilledProduce({ add, box, label, shapes, finishes, fronts }) {
  const { steel, glow } = finishes
  const ink = '#1e2528'
  let seed = 851
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  // A bumpy crown with dark crevices, shared by every broccoli floret.
  const bud = new T.SphereGeometry(0.5, 15, 11)
  const points = bud.attributes.position
  const shade = []
  for (let i = 0; i < points.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(points, i)
    const t = 0.5 + 0.5 * Math.sin(37 * v.x + 56 * v.y - 17 * v.z)
    v.multiplyScalar(0.9 + t * 0.2)
    points.setXYZ(i, v.x, v.y, v.z)
    shade.push(0.45 + t * 0.6, 0.55 + t * 0.55, 0.45 + t * 0.5)
  }
  bud.setAttribute('color', new T.Float32BufferAttribute(shade, 3))
  bud.computeVertexNormals()
  shapes.floret = bud
  shapes.chilledJuice = shapes.punchBottle
  shapes.chilledLeaf = leafGeometry()
  const pin = pins.A1
  // No mullions, glazing or handles between the shopper and the open deck.
  box(719, 11.26, 855.25, 110, 1.66, 0.48, ink)
  box(719, 10.35, 855.3, 110, 0.09, 0.35, '#f4ffff', 0, glow)
  for (let i = 0; i < 4; i++) box(719, 0.18 + i * 0.12, 855.31, 109.7, 0.046, 0.12, '#607076', 0, steel)
  for (const [title, x, w] of [
    ['Fresh Herbs', 678, 28],
    ['Radishes', 698.5, 13],
    ['Broccoli', 714.5, 19],
    ['Chilled Juice', 735.5, 23],
    ['Fresh Cut Fruit', 760.5, 27],
  ]) {
    label(title, x, 11.26, 855.51, Math.min(w - 0.2, 14), 1.54, 0, ink)
    box(x - w / 2 + 0.06, 11.26, 855.51, 0.08, 1.46, 0.04, '#768079')
  }

  for (const { left, right, item, x } of chilledBays) {
    // Material metadata lets taps on a stem, lid or bottle select the same item.
    function stock(material) {
      material.userData.chilled = item
      return material
    }
    const body = stock(new T.MeshPhongMaterial({ shininess: 19, specular: 0x161616 }))
    const leaves = stock(new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true }))
    const juice = item.includes('juice'),
      melon = item === pin.item,
      fruit = melon || item === 'Pineapple chunks'
    const apple = item.includes('apple')
    const print = juice
      ? stock(new T.MeshPhongMaterial({ map: bottleArt(apple), shininess: 52 }))
      : melon
        ? stock(new T.MeshBasicMaterial({ map: texture({ canvas: fronts.A1 }) }))
        : null
    if (melon) print.name = 'cartonA1'
    const w = right - left
    const tiers = fruit ? 5 : juice ? 4 : 3
    const pitch = 9.45 / tiers
    const spacing = juice
      ? 1.07
      : fruit
        ? 1.67
        : item === 'Broccoli'
          ? 1.45
          : item === 'Scallions'
            ? 0.83
            : 1.14
    // Center one facing on the Walk landing point.
    const capacity = Math.floor((w - 0.16) / spacing)
    const count = melon ? pin.count : capacity % 2 ? capacity : capacity - 1
    const step = melon ? pin.width : (w - 0.24) / count
    for (let row = 0; row < tiers; row++) {
      const y = 0.84 + pitch * row
      const edge = 855.46 - row * 0.08
      box(x, y, (851.2 + edge) / 2, w - 0.02, 0.14, edge - 851.2, ink)
      box(x, y + 0.03, edge, w - 0.02, 0.25, 0.12, '#374149', 0, steel)
      box(x, y - 0.078, edge + 0.065, w - 0.05, 0.028, 0.025, '#cedde3', 0, glow)
      for (let s of [-1, 1]) label('SKU', x + (s * w) / 4, y + 0.04, edge + 0.07, 1.09, 0.21)
      if (!fruit && !juice) {
        box(x, y + 0.21, edge - 0.15, w, 0.2, 0.12, ink)
        add('box', x, y + 1.13, edge - 2.14, w, 0.18, 4.08, '#19221d', 0, undefined, 0, 0.57)
        box(x, y + 0.34, edge - 0.12, w, 0.06, 0.09, '#596066', 0, steel)
      }
      for (let i = 0; i < count; i++) {
        const u = x + (i - (count - 1) / 2) * step + (juice || fruit ? 0 : (rand() - 0.5) * 0.18)
        if (juice) {
          for (let depth = 0; depth < 3; depth++) {
            const z = edge - 0.66 - depth * 1.13
            add('chilledJuice', u, y + 1.125, z, 1.02, 2.1, 1.02, depth ? '#dfd4c5' : '#ffffff', 0, print)
            add('post', u, y + 2.102, z, 0.74, 0.23, 0.74, apple ? '#a82d21' : '#166342', 0, body)
          }
        } else if (fruit) {
          // Lean the sealed trays back on stepped shelves, with reserve stock behind.
          const v = y + 0.975,
            z = edge - 0.65,
            tilt = -0.31
          for (let depth = 0; depth < 3; depth++) {
            const back = z - 0.86 * depth
            add('rounded', u, v, back, 1.49, 1.64, 0.54, melon ? '#c7352e' : '#edb333', 0, body, 0, tilt)
            add('rounded', u, v + 0.07, back + 0.24, 1.58, 1.69, 0.1, '#e5ebeb', 0, body, 0, tilt)
          }
          if (melon) add('plane', u, v + 0.098, z + 0.31, 1.54, 1.65, 1, 'white', 0, print, 0, tilt)
          else {
            for (let a = -1; a <= 1; a++)
              for (let b = -1; b <= 1; b++) {
                add(
                  'rounded',
                  u + 0.46 * a,
                  v + 0.09 + 0.47 * b,
                  z + 0.34 - 0.15 * b,
                  0.46,
                  0.49,
                  0.16,
                  rand() > 0.5 ? '#ffcd4e' : '#ffe58b',
                  0,
                  body,
                  rand() * 0.22,
                  tilt,
                )
              }
            add('box', u, v + 0.15, z + 0.45, 0.62, 0.66, 0.025, '#fff6d8', 0, body, 0, tilt)
            label('Pineapple', u, v + 0.16, z + 0.51, 0.59, 0.15, 0, '#fff6d8', ink)
          }
        } else {
          const z = edge - 0.48 - rand() * 0.22
          const jitter = () => rand() - 0.5
          const greens = ['#388038', '#589e35', '#246532', '#7aad39', '#325e25']
          const green = () => greens[Math.floor(rand() * greens.length)]
          if (item === 'Scallions') {
            for (let j = -2; j <= 2; j++) {
              const a = j * 0.129 + jitter() * 0.09
              add(
                'round',
                u + a,
                y + 0.56 + jitter() * 0.16,
                z + jitter() * 0.18,
                0.2,
                0.62,
                0.22,
                '#faf8d8',
                0,
                body,
                0,
                -0.6,
              )
              add('post', u + a, y + 0.93, z - 0.29, 0.16, 1, 0.16, '#c8e7a3', 0, body, 0, -0.6)
              for (let k = 0; k < 2; k++)
                add(
                  'post',
                  u + a * 1.76,
                  y + 1.97 + jitter() * 0.23,
                  z - 1.05 + 0.18 * k,
                  0.1,
                  2.05,
                  0.1,
                  green(),
                  0,
                  body,
                  -a * 0.8,
                  -0.61,
                )
            }
            add('post', u, y + 1.27, z - 0.54, 0.8, 0.12, 0.42, '#594391', 0, body, 0, -0.6)
          } else if (item === 'Broccoli') {
            // Stack a second staggered row behind the front crowns.
            for (let layer = 0; layer < 2; layer++) {
              const cx = u + (layer && i < count - 1 ? 0.46 : 0) + jitter() * 0.26
              const cy = y + 0.97 + layer * 1.19 + jitter() * 0.18
              const cz = z - 0.52 - layer * 1.08
              for (let j = -1; j <= 1; j++) {
                add(
                  'post',
                  cx + j * 0.12,
                  cy - 0.32,
                  cz + 0.04,
                  0.22,
                  0.85,
                  0.21,
                  '#81aa54',
                  0,
                  body,
                  -j * 0.4,
                  -0.75,
                )
                add(
                  'chilledLeaf',
                  cx + j * 0.49,
                  cy - 0.26,
                  cz + 0.13,
                  0.44,
                  1.04,
                  1,
                  '#416d39',
                  0,
                  leaves,
                  -j * 0.75,
                  -0.6,
                )
              }
              for (let k = 0; k < 18; k++) {
                const a = k * 2.4,
                  r = Math.sqrt(k / 18)
                const bx = cx + Math.sin(a) * r * 0.59,
                  by = cy + Math.cos(a) * r * 0.52
                const bz = cz + 0.56 - r * r * 0.39 + jitter() * 0.15
                const size = 0.33 + rand() * 0.23
                add(
                  'floret',
                  bx,
                  by,
                  bz,
                  size,
                  size,
                  size,
                  rand() > 0.5 ? '#256442' : '#497d31',
                  rand() * 6,
                  leaves,
                )
              }
            }
          } else {
            const radish = item === 'Radishes'
            for (let j = 0; j < 7; j++) {
              const dx = jitter() * 0.95
              add(
                'post',
                u + dx * 0.63,
                y + 1.27,
                z - 0.85,
                0.09,
                2.1,
                0.09,
                '#8fbd54',
                0,
                body,
                -dx * 0.32,
                -0.78,
              )
              if (radish) {
                const rx = u + ((j % 3) - 1) * 0.44 + jitter() * 0.17,
                  ry = y + 0.62 + Math.floor(j / 3) * 0.4
                const rz = z - (ry - y) * 0.63
                add('round', rx, ry, rz, 0.49, 0.54, 0.48, rand() > 0.4 ? '#d11a44' : '#a81130', 0, body)
                add('round', rx, ry - 0.25, rz + 0.11, 0.075, 0.22, 0.07, '#fff1de', 0, body, dx, -0.51)
              }
            }
            if (!radish) add('post', u, y + 0.85, z - 0.45, 0.41, 0.08, 0.35, '#4c63b3', 0, body, 0, -0.78)
            for (let j = 0; j < (radish ? 13 : 31); j++) {
              const a = jitter(),
                t = rand()
              add(
                'chilledLeaf',
                u + a * 1.36,
                y + (radish ? 1.73 : 0.99) + t * (radish ? 0.76 : 1.56),
                z - 0.74 - t + 0.67 * jitter(),
                radish ? 0.69 : 0.6,
                radish ? 1.31 : 0.95,
                1,
                green(),
                jitter() * 1.3,
                leaves,
                -a * 1.6,
                -0.68 + jitter(),
              )
            }
          }
        }
      }
    }
  }
}
