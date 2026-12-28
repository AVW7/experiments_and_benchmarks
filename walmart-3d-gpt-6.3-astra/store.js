import { hangSigns } from './signage.js'
import { backWall, banks, groceryRuns, pins } from './aisles.js'
import { checkouts } from './checkout.js'
import { chilledProduce } from './chilled.js'
import { freshGoods } from './fresh.js'
import { nursery } from './garden.js'
import { clothing } from './apparel.js'
import { polishedFloor } from './polish.js'
import { parkedCarts } from './shoppers.js'
import * as T from 'three'
import { canvas, texture, sign, pick, random, screen } from './graphics.js'
import { merchandiser } from './merchandise.js'
import { outline, departments } from './departments.js'

// Match the tapered neck and broad, rounded shoulders of the Simply bottle.
// UVs project the front of the supplied card onto the curved silhouette.
function punchBottle() {
  const outline = [
    [0, 0.9],
    [0.04, 1],
    [0.56, 1],
    [0.6, 0.97],
    [0.68, 0.67],
    [0.78, 0.52],
    [0.9, 0.52],
    [0.91, 0.65],
    [1, 0.65],
  ]
  const g = new T.LatheGeometry(
    outline.map(([h, w]) => new T.Vector2(w / 2, h - 0.5)),
    24,
  )
  const { position: p, uv } = g.attributes
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + 0.5
    const a = Math.atan2(p.getX(i), p.getZ(i))
    const [_, diameter] = outline[i % outline.length]
    const round = (v) => Math.sign(v) * Math.pow(Math.abs(v), y < 0.6 ? 0.6 : 1)
    const x = round(Math.sin(a)) * diameter * 0.5
    p.setXYZ(i, x, y - 0.5, round(Math.cos(a)) * diameter * 0.5)
    uv.setXY(i, 0.5 + x * 0.95, 0.02 + y * 0.965)
  }
  g.computeVertexNormals()
  return g
}

export function makeStore(scene, images, fronts = {}) {
  const obstacles = [],
    batches = new Map(),
    materials = {},
    roof = new T.Group(),
    mini = canvas(820, 536)
  const blue = '#0755ab',
    navy = '#123766',
    white = '#f6f7f9',
    black = '#273543',
    metal = '#98a7b1'
  const shapes = {
    round: new T.SphereGeometry(0.5, 10, 8),
    box: new T.BoxGeometry(),
    orb: new T.IcosahedronGeometry(0.54, 0),
    post: new T.CylinderGeometry(0.5, 0.5, 1, 10),
    plane: new T.PlaneGeometry(),
    lid: new T.PlaneGeometry().rotateX(-Math.PI / 2),
  }
  const mat = new T.MeshLambertMaterial(),
    light = new T.MeshBasicMaterial()
  let overhead = false
  const temp = new T.Object3D()
  function add(shape, x, y, z, w, h, d, color, rotation = 0, material = mat, roll = 0, pitch = 0) {
    let group = overhead ? 'roof' : Math.floor(x / 200) + '-' + Math.floor(z / 200)
    if (shape === 'plane' || shape === 'lid') group = overhead ? 'roof' : 'print'
    const key = shape + group + material.id
    if (!batches.has(key)) batches.set(key, { shape, material, overhead, parts: [] })
    temp.position.set(x, y, z)
    temp.scale.set(w, h, d)
    temp.rotation.set(pitch, rotation, roll, 'YXZ')
    temp.updateMatrix()
    batches.get(key).parts.push([temp.matrix.clone(), color])
  }
  const box = (...args) => add('box', ...args),
    post = (...args) => add('post', ...args)
  function face(id, fn, x, y, z, w, h, r = 0) {
    const m = (materials[id] ??= new T.MeshBasicMaterial({ map: texture(fn()) }))
    m.name = id
    add('plane', x, y, z, w, h, 1, 0xffffff, r, m)
  }
  function label(str, x, y, z, w, h, r = 0, bg = blue, fg = 'white') {
    face(str + bg + fg, () => sign(str, bg, fg, w / h), x, y, z, w, h, r)
  }
  const floor = canvas(3240, 2080)
  floor.scale(4, 4)
  floor.translate(-45, -550)
  floor.fillStyle = '#d9d3ce'
  floor.fillRect(45, 550, 810, 520)
  for (let i = 0; i < 810; i += 8)
    for (let j = 0; j < 520; j += 8) {
      floor.fillStyle = 'rgba(95,78,69,' + random() * 0.06 + ')'
      floor.fillRect(45 + i, 550 + j, 8, 8)
      floor.strokeStyle = '#615d5317'
      floor.lineWidth = 0.075
      floor.strokeRect(45 + i, 550 + j, 8, 8)
    }
  for (let x = 80; x < 840; x += 44) {
    const g = floor.createLinearGradient(x - 6, 0, x + 6, 0)
    g.addColorStop(0, '#ffffff00')
    g.addColorStop(0.5, '#ffffff55')
    g.addColorStop(1, '#ffffff00')
    floor.fillStyle = g
    floor.fillRect(x - 6, 550, 12, 520)
  }
  for (let i = 1; i < groceryRuns.length; i++) {
    const z = (groceryRuns[i - 1].z + groceryRuns[i].z) / 2
    const g = floor.createLinearGradient(0, z - 4, 0, z + 4)
    g.addColorStop(0, '#ffffff00')
    g.addColorStop(0.5, '#fffefaad')
    g.addColorStop(1, '#ffffff00')
    floor.fillStyle = g
    floor.fillRect(649, z - 4, 154, 8)
  }
  mini.translate(-40, -544)
  mini.beginPath()
  for (const [x, z] of outline) mini.lineTo(x, z)
  mini.closePath()
  mini.fillStyle = '#fff'
  mini.fill()
  mini.lineWidth = 4
  mini.strokeStyle = '#506987'
  mini.stroke()
  function footprint(x, z, w, d, r = 0, color = '#b2c3d2') {
    const c = Math.cos(r),
      s = Math.sin(r)
    obstacles.push({ x, z, w: w / 2, d: d / 2, c, s })
    mini.save()
    mini.translate(x, z)
    mini.rotate(-r)
    mini.fillStyle = color
    mini.fillRect(-w / 2, -d / 2, w, d)
    mini.restore()
    floor.save()
    floor.translate(x, z)
    floor.rotate(-r)
    for (let a of [4, 3.4, 2.95, 2.55, 2.18, 1.87, 1.6, 1.3, 1.06, 0.83, 0.62, 0.45, 0.32, 0.18]) {
      floor.fillStyle = a > 2 ? '#201b1906' : '#241e1c11'
      floor.fillRect(-w / 2 - a, -d / 2 - a, w + 2 * a, d + 2 * a)
    }
    floor.restore()
  }
  const shape = new T.Shape(outline.map(([x, z]) => new T.Vector2(x, -z)))
  const geo = new T.ShapeGeometry(shape),
    pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++)
    geo.attributes.uv.setXY(i, (pos.getX(i) - 45) / 810, 1 - (-pos.getY(i) - 550) / 520)
  geo.rotateX(-Math.PI / 2)
  const slab = new T.ExtrudeGeometry(shape, { depth: 5, bevelEnabled: false })
  slab.rotateX(-Math.PI / 2)
  const foundation = new T.Mesh(slab, new T.MeshLambertMaterial({ color: '#a2afc1' }))
  foundation.position.y = -5.45
  scene.add(foundation)
  // A cutaway parapet in map mode becomes the exterior wall at eye level.
  for (let i = 0; i < outline.length; i++) {
    const [x, z] = outline[i],
      [x2, z2] = outline[(i + 1) % outline.length],
      w = Math.abs(x2 - x) + 2,
      d = Math.abs(z2 - z) + 2,
      mx = (x + x2) / 2,
      mz = (z + z2) / 2
    let h = z === 564 && z2 === 564 ? 22 : z === 1059 && z2 === 1059 ? 0 : 7
    if (h) {
      box(mx, h / 2, mz, w, h, d, white)
      box(mx, h - 0.6, mz, w + 0.3, 1.35, d + 0.3, blue)
      box(mx, 0.85, mz, w + 0.2, 1.7, d + 0.2, '#63758e')
      overhead = true
      box(mx, 17, mz, w, 34, d, white)
      box(mx, 22, mz, w + 0.25, 6, d + 0.25, blue)
      overhead = false
    }
  }
  const { rack, flush } = merchandiser({ scene, box, add, footprint, label, images })
  for (const { x, z, length, vertical, kind, h, department, code } of banks) {
    const options = { h, title: department, bankCode: code === '-' ? null : code }
    if (kind === 'tech') {
      rack(x, 600, 30, true, kind, options)
      rack(x, 642, 30, true, kind, options)
    } else rack(x, z, length, vertical, kind, options)
  }
  // Stock the back wall below the fascia. The electronics wall has low
  // cabinets with TV demos above them. Leave the two wall breaks clear.
  for (const { left, right, kind, code, x } of backWall) {
    const length = right - left,
      center = (left + right) / 2,
      tv = kind === 'tech'
    rack(center, 565.4, length, false, kind, { backed: true, width: 7.6, h: tv ? 4 : 10.35 })
    if (tv) {
      const count = Math.round(length / 11),
        bay = length / count
      box(center, 9.3, 565.7, length, 6.9, 0.7, black)
      for (let i = 0; i < count; i++) {
        const cx = left + (i + 0.5) * bay
        box(cx, 9.3, 566.3, bay - 0.18, 6.37, 0.61, '#101925')
        face('screen', screen, cx, 9.37, 566.65, bay - 0.55, 5.9)
        box(cx, 6.19, 566.66, 1, 0.06, 0.06, '#dae2f2')
        box(cx + bay * 0.33, 6.32, 566.71, 1.65, 0.65, 0.07, '#fff8d6')
        box(cx + bay * 0.27, 6.32, 566.76, 0.41, 0.65, 0.03, '#ffbd17')
      }
    }
    if (code) {
      const y = tv ? 14.65 : 11.25,
        z = tv ? 565.84 : 569.45
      box(x, y, z, 6.6, 2.75, tv ? 1.16 : 0.24, blue)
      label(code, x, y, z + (tv ? 0.65 : 0.17), 6.57, 2.7)
    }
  }
  // The sports section turns the corner on the left of L27.
  rack(124.4, 629, 117, true, 'sports', { backed: true, width: 6.5, h: 10.35 })
  for (const [x, str, w] of [
    [171, 'Sports', 65],
    [262, 'Toys', 58],
    [370, 'Electronics', 90],
    [442, 'Crafts', 24],
    [479.5, 'Clearance', 19],
    [520, 'Shoes', 53],
    [571, 'Pets', 37],
    [616, 'Cleaning', 43],
  ]) {
    box(x, 17.05, 565.76, w, 7.9, 1.18, blue)
    label(str === 'Clearance' ? str : '✳ ' + str, x, 17.05, 566.43, w, 7.86, 0, blue)
  }
  // Recessed rear restroom entrance between crafts and clearance.
  box(462, 6.5, 565.3, 14, 13, 0.36, '#28394b')
  box(462, 5.85, 565.57, 11.75, 11.7, 0.19, '#465971')
  for (const s of [-1, 1]) {
    box(462 + 6.5 * s, 6.4, 566.95, 1.15, 12.8, 3.7, '#abb4c0')
    footprint(462 + 6.5 * s, 566.95, 1.15, 3.7)
    box(462 + 5.86 * s, 6.3, 568.75, 0.15, 12.6, 0.18, metal)
  }
  box(462, 12.18, 566.99, 14.1, 1.45, 3.87, navy)
  box(462, 11.43, 567, 10, 0.09, 0.68, white, 0, light)
  label('Restrooms', 462, 12.18, 568.98, 13.9, 1.44, 0, navy)
  box(462, 16.47, 565.84, 7.8, 6.5, 0.48, blue)
  for (const s of [-1, 1]) {
    const x = 462 + s * 1.7
    add('round', x, 18.33, 566.17, 1.13, 1.13, 0.19, white)
    box(x, 16.73, 566.17, 1.48, 1.78, 0.19, white)
    if (s === 1) box(x, 15.98, 566.17, 2.07, 0.71, 0.19, white)
    for (const side of [-1, 1]) box(x + side * 0.41, 15.09, 566.17, 0.52, 1.69, 0.19, white)
  }
  // Smaller cross-aisle signs make adjacent runs distinguishable at walking height.
  for (const name of [
    'Auto',
    'Paint',
    'Laundry',
    'Furniture',
    'Bath & Shower',
    'Bedding',
    'Kitchen',
    'Office Supplies',
    'Party Supplies',
    'Personal Care',
    'Beauty',
    'Baby',
    'Jewelry',
  ]) {
    const { x, z } = departments.find((d) => d.name === name)
    const w = Math.min(32, 10 + 1.48 * name.length)
    box(x, 15.1, z, w, 5, 0.43, blue)
    for (const s of [-1, 1]) {
      label(name, x, 15.1, z + s * 0.23, w, 4.97, s < 0 ? Math.PI : 0)
      box(x + s * w * 0.41, 12.5, z, 0.16, 5.2, 0.16, metal)
    }
  }
  for (const run of groceryRuns) {
    const cold = run.kind === 'cold'
    rack(719, run.z, cold ? 110 : 116, false, run.kind, {
      ...run,
      openProduce: run.code === 'A1',
      h: cold ? 10.8 : 10.7,
      width: cold ? 9 : 6.4,
    })
  }
  const suspension = hangSigns(scene, box)
  // AC labels in the app are freestanding cases inside the perimeter.
  rack(788, 831, 37, true, 'meat', { width: 5, h: 6.3, island: true, title: 'AC1' })
  rack(788, 690, 27, true, 'deli', { width: 5, h: 6.3, island: true, title: 'AC3' })
  rack(768, 585, 22, false, 'dairy', { width: 5, h: 6.3, island: true, title: 'AC5' })
  // The back-wall run faces the entrance. Its return meets the second deli on the east wall.
  const cooler = { width: 10, h: 13 }
  rack(725, 570, 168, false, 'dairy', { ...cooler, code: 'A29' })
  box(725, 13.7, 564.5, 168, 27.4, 2, '#eee9e4')
  box(725, 20.6, 566.5, 167, 12.8, 2, blue)
  box(725, 27.1, 566.5, 167, 0.23, 2.2, '#7fa6d4')
  label('✳ Dairy', 725, 20.6, 567.55, 75, 12.8)
  rack(804, 594, 38, true, 'dairy', cooler)
  rack(804, 660, 94, true, 'deli', cooler)
  rack(804, 778, 142, true, 'meat', cooler)
  for (const [code, x, z, rot] of [
    ['A29', 657, 576, 0],
    ['A31', 798, 792, -Math.PI / 2],
    ['AC1', 788, 831, -Math.PI / 2],
    ['AC3', 788, 690, -Math.PI / 2],
    ['AC5', 768, 585, 0],
  ]) {
    const wall = code[1] !== 'C',
      y = wall ? 16.1 : 9
    box(x, y, z, 6.4, 2.8, 0.3, blue, rot)
    if (!wall) box(x, y - 1.9, z, 0.21, 2.8, 0.21, metal)
    for (const direction of [1, -1])
      label(
        code,
        x + direction * 0.21 * Math.sin(rot),
        y,
        z + direction * 0.21 * Math.cos(rot),
        6.39,
        2.79,
        rot + (direction === 1 ? 0 : Math.PI),
      )
  }
  // Seal the service void against the perimeter, including the turn at the back.
  footprint(816, 706.5, 14, 285, 0, '#79b8d6')
  box(816, 13.7, 706.5, 14, 27.4, 285, '#eee9e4')
  box(816, 27.4, 706.5, 14, 0.5, 285, '#cccbd0')
  for (const [z, str, width] of [
    [594, 'Dairy', 37],
    [660, 'Deli', 93],
    [778, 'Meat & Seafood', 141],
  ]) {
    box(809, 20.6, z, 2.2, 12.8, width, blue)
    box(809, 27.1, z, 2.3, 0.23, width, '#7fa6d4')
    label('✳ ' + str, 807.87, 20.6, z, width, 12.8, -Math.PI / 2, blue)
  }
  box(817, 11.2, 887, 1.5, 22.4, 61, '#e2ddd7')
  box(816, 17, 887, 1, 10.4, 59, blue)
  label('✳ Produce', 815.46, 17, 887, 59, 10.4, -Math.PI / 2)
  const finishes = freshGoods({ shapes, images, add, box, post, face, label, footprint })
  for (let x of [715, 794]) {
    const fascia = x === 794 ? 936 : 940
    box(x, 18, fascia, 61, 9, 2, '#57331f')
    for (let j = -30; j <= 30; j++) add('oak', x + j, 18, fascia, 0.69, 9, 2.3, '#ccaa8c', 0, finishes.surface)
    for (let s of [-1, 1])
      label(x === 715 ? '✳ Deli' : '✳ Bakery', x, 18, fascia + s * 1.18, 45, 8, s > 0 ? 0 : Math.PI, '#804f2b')
  }
  box(721, 16, 827.5, 54, 7.4, 1.2, blue)
  for (let s of [-1, 1]) {
    label('✳ Frozen', 721, 16, 827.5 + s * 0.63, 54, 7.4, s > 0 ? 0 : Math.PI)
    box(721 + s * 22, 11.5, 827.5, 0.35, 3, 0.35, metal)
  }
  shapes.punchBottle = punchBottle()
  chilledProduce({add, box, label, shapes, finishes, fronts})
  const punchMap = new T.Texture(fronts.A29)
  punchMap.colorSpace = T.SRGBColorSpace
  punchMap.anisotropy = 4
  punchMap.needsUpdate = true
  const juice = new T.MeshPhongMaterial({ map: punchMap, shininess: 36 })
  // The A10 pin points to the back of the shelf labelled A9, across
  // from A11. The cereal pin is on the front of A15.
  for (const [code, pin] of Object.entries(pins)) {
    if (code === 'A1') continue // Stocked in the open case.
    const body = 'pin-' + code
    shapes[body] = code === 'A10' ? shapes.post : shapes.box
    const soup = code === 'A10',
      side = soup ? -1 : 1,
      yaw = soup ? Math.PI : 0
    const { x, z, count: n, width } = pin,
      dairy = code === 'A29',
      frozen = code === 'A5'
    const rows = soup ? 7 : 5,
      pitch = ((dairy ? 13 : frozen ? 10.8 : 10.7) - 0.86) / rows
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < n; i++) {
        const u = x + (i - (n - 1) / 2) * width,
          v = 0.91 + pitch * j
        if (soup) {
          add(body, u, v + 0.612, z - side * 0.58, 0.84, 1.21, 0.84, '#e2e0d4')
          add(body, u, v + 0.87, z - side * 0.58, 0.86, 0.55, 0.86, '#c7161e')
          add(body, u, v + 0.4, z - side * 0.58, 0.86, 0.42, 0.86, '#f4efda')
          add(body, u, v + 1.2, z - side * 0.58, 0.88, 0.07, 0.88, '#b6b9bd')
          label('Campbell’s', u, v + 0.87, z - side * 0.14, 0.7, 0.26, yaw, '#c7161e')
          label('Mushroom', u, v + 0.4, z - side * 0.14, 0.66, 0.18, yaw, '#f4efda', '#8c2019')
        } else if (dairy) {
          add('punchBottle', u, v + 1.095, z - 0.71, 0.86, 2.18, 0.87, white, 0, juice)
          post(u, v + 2.14, z - 0.71, 0.56, 0.115, 0.56, '#006557')
        } else {
          const w = width - 0.038,
            h = pitch - 0.23,
            depth = frozen ? 0.57 : 0.78
          add(body, u, v + h / 2, z - 0.16 - depth / 2, w, h, depth, pin.color)
          face('carton' + code, () => ({ canvas: fronts[code] }), u, v + h / 2, z - 0.142, w - 0.014, h - 0.014)
        }
      }
  }

  const updateApparel = clothing({ scene, footprint, add, box, label, floor, art: images?.[4] })
  function stand(x, z, w, d, name, col, rotation = 0) {
    footprint(x, z, w, d, rotation)
    const dir = (a, b) => [
      x + a * Math.cos(rotation) + b * Math.sin(rotation),
      z - a * Math.sin(rotation) + b * Math.cos(rotation),
    ]
    function piece(a, y, b, W, H, D, c) {
      let [u, v] = dir(a, b)
      box(u, y, v, W, H, D, c, rotation)
    }
    piece(0, 4, -d * 0.43, w, 8, 1.1, col)
    piece(0, 11, -d * 0.43, w, 6, 1.2, col)
    let [u, v] = dir(0, -d * 0.43 + 0.63)
    label(name, u, 11, v, w * 0.94, 5.85, rotation, col)
    const [rearX, rearZ] = dir(0, -d * 0.43 - 0.62)
    label(name, rearX, 10.62, rearZ, w, 6.7, rotation + Math.PI, col)
    if (name === 'Deli') {
      for (let a = 1 - w / 2; a < w / 2; a += 1.25) piece(a, 3.6, -d * 0.43 - 0.68, 0.82, 7.2, 0.3, '#b07842')
      for (let j = 0; j < 4; j++) {
        piece(0, 1 + j * 1.5, -d * 0.43 - 1.95, w, 0.22, 2.7, '#47392b')
        for (let k = -w / 2 + 1; k < w / 2; k += 1.7) {
          let [xx, zz] = dir(k, -d * 0.43 - 2)
          add(
            'bread9',
            xx,
            1.65 + j * 1.5,
            zz,
            1.45,
            1,
            2.2,
            pick(['#eda04b', '#c98137', '#efa758', '#f4c479']),
            rotation + Math.PI / 2,
            finishes.crust,
          )
        }
      }
    }
    piece(0, 2, 0, w, 4, d, '#d6dde2')
    piece(0, 2, d * 0.49, w, 3.7, 0.35, col)
    piece(0, 4, 0, w + 0.2, 0.4, d + 0.5, '#e6ecef')
    for (let a = -w / 2 + 4; a < w / 2 - 1; a += 9) {
      piece(a, 5.2, -1, 6, 2.3, 3, '#829eab')
      piece(a, 6.43, -1, 6.25, 0.18, 3.1, metal)
      piece(a, 4.45, 2.3, 6, 0.5, 2.6, '#b5a487')
    }
  }
  stand(307, 948, 68, 13, '✚   Pharmacy', blue)
  stand(321, 998, 40, 20, 'Vision Center', navy, Math.PI / 2)
  stand(715, 935, 61, 13, 'Deli', '#a36132', Math.PI)
  stand(534, 1016, 40, 11, 'Customer Service', blue, Math.PI)
  stand(481, 1017, 38, 10, 'Restrooms', navy, Math.PI)
  const canopy = nursery({ box, post, add, label, face, footprint, floor, images, shapes })
  const updateKiosks = checkouts({ scene, images, shapes, add, box, label, face, footprint, finishes })
  // Entry glazing, automatic doors, bollards and logo on the front fascia
  for (let x of [362, 669]) {
    box(x, 12.4, 1051, 45, 2, 17, blue)
    box(x, 13, 1059, 45, 7, 1.8, blue)
    label('Walmart', x, 13, 1059.93, 32, 6.8, 0, blue)
    for (let s of [-1, 1]) box(x + s * 22, 6, 1056, 1.65, 12, 7, white)
    for (let i of [-1, 1]) {
      const px = x + i * 16
      footprint(px, 1056, 13, 2)
      box(px, 5.2, 1056, 13, 10.4, 1.3, '#7ba4b9')
      for (let k of [-6, 0, 6]) box(px + k, 5.2, 1057, 0.5, 10.4, 0.5, black)
      for (let k of [1, 4, 9]) box(px, k, 1057, 13, 0.4, 0.4, black)
      for (let k of [10, 20]) post(x + k * i, 2.1, 1064, 1.8, 4.2, 1.8, '#ffc220')
    }
    box(x, 0.08, 1043, 18, 0.16, 10, '#354455')
  }
  box(515, 8, 1044, 254, 16, 2, blue)
  box(515, 16, 1044, 255, 0.6, 2.4, white)
  box(515, 11, 1046, 103, 22, 2, blue)
  box(515, 22, 1046, 103, 0.6, 2, white)
  label('Walmart', 515, 11, 1047.05, 99, 21)
  label('Walmart', 515, 8, 1042.96, 74, 16, Math.PI)
  for (let [a, b] of [
    [298, 339],
    [692, 775],
  ]) {
    box((a + b) / 2, 5, 1059, b - a, 10, 1.8, '#89acbe')
    for (let j = a; j <= b; j += 7) box(j, 5, 1060, 0.7, 10, 0.7, black)
  }
  parkedCarts({ add, footprint, ctx: floor })
  // The ceiling and suspended wayfinding only appear inside the store.
  overhead = true
  canopy()
  box(450, 35, 812, 808, 1, 520, '#e0e4e8', 0, light)
  for (let x = 60; x < 850; x += 13) box(x, 34, 812, 0.45, 1.4, 518, '#a2afb9')
  for (let z = 573; z < 1060; z += 49) {
    box(450, 29, z, 802, 0.6, 0.8, white)
    box(450, 33, z, 802, 0.6, 0.8, white)
    for (let j = 0; j < 133; j++)
      box(55 + j * 6, 31, z, 7.15, 0.42, 0.4, white, 0, mat, (j % 2 ? 1 : -1) * 0.59)
  }
  for (let x = 72; x < 845; x += 22)
    for (let z = 575; z < 1060; z += 41) {
      box(x, 27.5, z, 1.65, 0.95, 36, '#d2d9de')
      box(x, 26.92, z, 1.64, 0.4, 35.9, '#ffffff', 0, light)
    }
  for (let d of departments.slice(0, 44)) {
    if (
      [
        4, 5, 8, 11, 12, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24, 27, 30, 31, 32, 33, 34, 35, 37, 38, 39, 40, 41,
        42, 43,
      ].includes(d.id)
    )
      continue
    const w = Math.min(56, 14 + 2.1 * d.name.length)
    box(d.x, 21, d.z, w, 6.8, 0.6, blue)
    for (let s of [-1, 1]) {
      label(d.name, d.x, 21, d.z + s * 0.31, w, 6.8, s === 1 ? 0 : Math.PI)
      box(d.x + s * (w * 0.4), 29, d.z, 0.13, 10, 0.13, metal)
    }
  }
  suspension()
  for (let { shape, material, overhead, parts } of batches.values()) {
    let mesh = new T.InstancedMesh(shapes[shape], material, parts.length)
    mesh.name = shape
    parts.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, new T.Color(c))
    })
    ;(overhead ? roof : scene).add(mesh)
  }
  scene.add(roof)
  roof.visible = false
  const productCount = flush()
  const ground = polishedFloor(geo, floor)
  scene.add(ground)
  return { roof, obstacles, mini: mini.canvas, ground, productCount, updateApparel, updateKiosks }
}
