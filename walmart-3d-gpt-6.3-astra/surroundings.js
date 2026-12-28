import * as T from 'three'
import { canvas, texture } from './graphics.js'
import { outline } from './departments.js'

// A simplified aerial backdrop in the same coordinates as the store map.
// Bake paint and contact shadows into one surface. Only the silhouettes are 3D.
export function shoppingCenter() {
  const site = new T.Group()
  site.name = 'Shopping center'
  site.position.y = -0.65
  let seed = 137
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const pick = (colors) => colors[Math.floor(rand() * colors.length)]
  const c = canvas(3072, 3072)
  c.scale(1.5, 1.5)
  c.translate(574, 174)
  function rect(x, z, w, d, color, r = 0) {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x - w / 2, z - d / 2, w, d, r)
    c.fill()
  }
  function oval(x, z, w, d, color) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, z, w, d, 0, 0, Math.PI * 2)
    c.fill()
  }
  function cast(x, z, w, d, r = 1, angle = 0) {
    c.save()
    c.translate(x + 1.3, z - 1)
    c.rotate(-angle)
    rect(0, 0, w + 3, d + 3, '#24314124', r + 1)
    rect(0, 0, w, d, '#23334759', r)
    c.restore()
  }
  const box = new T.BoxGeometry()
  const leaf = new T.IcosahedronGeometry(0.56)
  const cab = new T.BoxGeometry()
  const p = cab.attributes.position
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * 0.64, 0.5, p.getZ(i) * 0.86)
  cab.computeVertexNormals()
  const batches = new Map(),
    temp = new T.Object3D()
  function part(x, y, z, w, h, d, color, angle = 0, geo = box) {
    if (!batches.has(geo)) batches.set(geo, [])
    temp.position.set(x, y, z)
    temp.scale.set(w, h, d)
    temp.rotation.set(0, angle, 0)
    temp.updateMatrix()
    batches.get(geo).push([temp.matrix.clone(), color])
  }
  // Grassy drainage areas, rear service apron and divided road beyond the trees.
  rect(450, 850, 2048, 2048, '#b1bf93')
  for (let i = 0; i < 2300; i++)
    oval(
      rand() * 2048 - 574,
      rand() * 2048 - 174,
      10 + rand() * 65,
      8 + rand() * 28,
      pick(['#53724e09', '#f3e6ab12']),
    )
  for (const [x, z, w, d] of [
    [-122, 636, 127, 88],
    [450, 290, 287, 96],
    [1325, 900, 95, 370],
  ]) {
    oval(x, z, w + 14, d + 12, '#96ad80')
    oval(x, z, w, d, '#81a9ac')
    oval(x - 4, z + 4, w - 9, d - 9, '#739fa6')
  }
  const lane = '#f3efe0'
  for (const x of [1160, 1220]) {
    rect(x, 850, 38, 2048, '#dedbcd')
    rect(x, 850, 34, 2048, '#93999d')
    for (let z = -170; z < 1870; z += 24) rect(x, z, 0.8, 11, lane)
  }
  rect(475, 770, 932, 568, '#c4c4bd', 55)
  rect(470, 792, 890, 578, '#d4d2c9', 44)
  rect(460, 1206, 1160, 826, '#b0b3b5', 55)
  rect(468, 1243, 1046, 655, '#a1a6ab', 20)
  rect(454, 1260, 956, 615, '#92999f', 28)
  rect(450, 1594, 1500, 40, '#93989f')
  for (let x = -280; x < 1200; x += 26) rect(x, 1594, 12, 0.9, lane)
  rect(450, 1028, 843, 98, '#dad7ce', 9)
  rect(131, 939, 207, 115, '#dad7ce')
  rect(508, 1077, 562, 1.6, '#efc465')
  rect(451, 1095, 961, 34, '#a3a8ac')
  for (const x of [362, 669]) {
    for (let z = 1079; z < 1113; z += 4) rect(x, z, 22, 2, lane)
    for (const side of [-1, 1]) rect(x + side * 12, 1095, 1, 35, lane)
    rect(x - 17, 1104, 1.8, 15, lane)
    rect(x + 17, 1086, 1.8, 15, lane)
  }
  // Subtle aggregate on the concrete and asphalt.
  for (let i = 0; i < 25000; i++) {
    c.fillStyle = i % 2 ? '#3c48520a' : '#fffbee12'
    c.fillRect(rand() * 1120 - 100, rand() * 1070 + 504, 1 + rand() * 2, 1 + rand() * 2)
  }
  c.save()
  c.beginPath()
  for (const [x, z] of outline) c.lineTo(x, z)
  c.closePath()
  c.shadowBlur = 16
  c.shadowOffsetX = 8
  c.shadowOffsetY = -5
  c.shadowColor = '#1d304b80'
  c.fillStyle = '#737b82'
  c.fill()
  c.restore()

  const greens = ['#638353', '#779654', '#688e62', '#597d57', '#89a363', '#517863']
  function tree(x, z, s) {
    oval(x + s * 0.25, z - s * 0.18, s * 0.6, s * 0.51, '#22393125')
    oval(x + s * 0.18, z - s * 0.13, s * 0.49, s * 0.43, '#233c343d')
    part(x, s * 0.34, z, s * 0.108, s * 0.68, s * 0.108, '#726652')
    part(x, s * 0.67, z, s, s * 0.86, s, pick(greens), rand() * 6, leaf)
    part(
      x - s * 0.19,
      s * 0.89,
      z + s * 0.09,
      s * 0.71,
      s * 0.63,
      s * 0.76,
      pick(greens.slice(1, 5)),
      rand() * 6,
      leaf,
    )
  }
  for (let z = 416; z > 0; z -= 30)
    for (let x = -370; x < 1120; x += 26 + rand() * 13) {
      if ((Math.abs(x - 450) < 330 && z > 182 && z < 375) || rand() < 0.13) continue
      tree(x, z + rand() * 28, 25 + rand() * 30)
    }
  for (let z = 448; z < 1550; z += 25) {
    for (const x of [1070, 1105, -174, -212])
      if (x > 0 || z > 770 || z < 530) tree(x + rand() * 16, z, 24 + rand() * 24)
    if (z % 2 === 0) tree(1190, z, 17)
  }
  for (let x = -134; x < 20; x += 25) tree(x, 771 + rand() * 10, 23)
  // Low strip malls flank the lot. Local +Z faces the storefront sidewalk.
  function shops(x, z, w, d, yaw, bays) {
    const cos = Math.cos(yaw),
      sin = Math.sin(yaw)
    function unit(u, y, v, width, h, depth, color) {
      part(x + u * cos + v * sin, y, z - u * sin + v * cos, width, h, depth, color, yaw)
    }
    cast(x + 5, z - 4, w + 9, d + 11, 2, yaw)
    unit(0, 0.28, 4, w + 3, 0.55, d + 14, '#e1dacf')
    unit(0, 10, 0, w, 19, d, '#c8b69c')
    unit(0, 20, 0, w + 1, 2, d + 1, '#eee7d8')
    unit(0, 21, 0, w - 3, 0.25, d - 3, '#aaa9a3')
    const width = w / bays
    for (let i = 0; i < bays; i++) {
      const u = (i + 0.5) * width - w / 2
      const accent = pick(['#6b8d91', '#aa6151', '#426480', '#61775b', '#bb835a'])
      unit(u, 6, d / 2, width - 2, 10, 1, '#475d6b')
      for (let j = -2; j <= 2; j++) unit(u + (j * width) / 6, 6, d / 2 + 0.6, 0.54, 10, 0.42, '#a6b3af')
      unit(u, 11.5, d / 2 + 2, width - 2, 1.6, 5, accent)
      unit(u, 16, d / 2 + 0.5, width * 0.55, 4, 1, accent)
      const vent = rand() * 16 - 8
      unit(u, 22.5, vent, 10, 3, 7, '#d8d8d0')
      unit(u, 24.1, vent, 5, 0.35, 5, '#868889')
    }
  }
  shops(-71, 1240, 510, 68, Math.PI / 2, 9)
  shops(912, 965, 103, 58, -Math.PI / 4, 2)
  shops(958, 1245, 478, 68, -Math.PI / 2, 9)
  // Loading trailers at each end of the rear service drive.
  for (const x of [77, 94, 851, 868]) {
    cast(x, 587, 13, 78)
    part(x, 9, 587, 12, 15, 76, '#ebebe6')
    part(x, 9, 625, 10, 13, 1, '#a3aab1')
  }
  const paint = [
    '#f5f4ee',
    '#e8e8e7',
    '#dadede',
    '#c3ccd2',
    '#abb6c0',
    '#5b6b77',
    '#3b4856',
    '#293645',
    '#9b4845',
    '#496b90',
    '#ebeeef',
  ]
  function car(x, z, yaw = 0) {
    const color = pick(paint),
      a = yaw + (rand() < 0.5 ? Math.PI : 0),
      high = rand() < 0.38
    const len = high ? 22 : 19 + rand() * 2
    cast(x, z, len, 9, 2, a)
    for (const side of [-1, 1]) {
      const axle = side * len * 0.31
      part(x + axle * Math.cos(a), 1.3, z - axle * Math.sin(a), 3.1, 2.6, 8.9, '#313e49', a)
    }
    part(x, 3.1, z, len, 3.2, 8.6, color, a)
    part(x, high ? 6.3 : 6, z, len * 0.7, high ? 3.3 : 2.8, 8, '#425462', a, cab)
    part(x, high ? 7.95 : 7.45, z, len * 0.46, 0.55, 7.1, color, a)
    for (const side of [-1, 1]) {
      const off = side * len * 0.5
      part(x + off * Math.cos(a), 3.6, z - off * Math.sin(a), 0.36, 1, 6.9, side > 0 ? '#f4efdd' : '#9e4942', a)
    }
  }
  // Separate frontage stalls from the double rows across the access lanes.
  for (const x of [-11, 890]) {
    for (let z = 1112; z < 1490; z += 14) {
      rect(x, z, 23, 0.8, lane)
      if (rand() < (x < 0 ? 0.44 : 0.7)) car(x, z + 7)
    }
    rect(x, 1490, 23, 0.8, lane)
  }
  function island(x, z, lamp) {
    rect(x, z, 49, 13, '#deddd3', 6)
    rect(x, z, 46, 10, '#899962', 5)
    tree(x - 14, z, 10 + rand() * 6)
    tree(x + 14, z, 9 + rand() * 5)
    if (lamp) {
      part(x, 16, z, 0.88, 32, 0.88, '#4b5762')
      part(x, 32, z, 10, 0.75, 0.8, '#4b5762')
      for (const s of [-4, 4]) part(x + s, 32, z, 3, 1, 2, '#46525a')
    }
  }
  for (let row = 1; row < 11; row++) {
    const x = 15 + row * 77
    island(x, 1119, false)
    island(x, 1307, row % 2 === 0)
    island(x, 1515, false)
    for (const start of [1126, 1335]) {
      rect(x, start + 87, 0.85, 174, lane)
      for (let i = 0; i <= 13; i++) {
        const z = start + i * 13.3
        rect(x, z, 47, 0.76, lane)
        if (i === 13) continue
        for (const side of [-1, 1]) {
          const px = x + side * 11.8
          if (start === 1126 && i < 2 && [4, 5, 8, 9].includes(row)) {
            rect(px, z + 6.65, 22, 12, '#557da7')
            c.fillStyle = lane
            c.font = '9px Arial'
            c.textAlign = 'center'
            c.fillText('♿︎', px, z + 10)
          }
          if (rand() < (row < 2 ? 0.26 : start === 1126 ? 0.76 : 0.49))
            car(px, z + 6.65 + rand() - 0.5, rand() * 0.07 - 0.035)
        }
      }
    }
  }
  for (let x = 805; x < 903; x += 14) {
    rect(x - 7, 1046, 0.8, 24, lane)
    car(x, 1046, Math.PI / 2)
  }
  rect(896, 1046, 0.8, 24, lane)
  for (const x of [30, 844]) {
    for (const z of [1120, 1307, 1515]) {
      rect(x, z, 20, 16, '#dcd9d1', 7)
      rect(x, z, 17, 13, '#909d74', 6)
      tree(x, z, 19)
    }
  }
  for (let z = 548; z < 1530; z += 46) if (rand() < 0.54) car(pick([1152, 1168, 1212, 1228]), z, Math.PI / 2)

  const ground = new T.Mesh(
    new T.PlaneGeometry(2048, 2048).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: texture(c) }),
  )
  ground.position.set(450, 0, 850)
  site.add(ground)
  const mat = new T.MeshLambertMaterial()
  for (const [geo, parts] of batches) {
    const mesh = new T.InstancedMesh(geo, mat, parts.length)
    parts.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, new T.Color(color))
    })
    site.add(mesh)
  }
  // Keep the backdrop out of the indoor floor's reflection pass.
  site.traverse((obj) => obj.layers.set(1))
  return site
}
