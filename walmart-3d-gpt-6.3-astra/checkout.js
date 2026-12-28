import * as T from 'three'
import { canvas, texture } from './graphics.js'

const { sin, cos, PI } = Math
const blue = '#075cb7',
  navy = '#083c80',
  black = '#191e24',
  rubber = '#303439',
  white = '#ffffff',
  silver = '#e4e8eb'
export const lanes = [452, 464, 476, 488, 546, 558, 570, 582]
export const registers = lanes.filter((_, i) => i % 2 === 1)
export const staffedZ = 957
// Groups traced from the expanded phone map. Positive z faces the exits.
export const kiosks = []
for (const side of [-1, 1]) {
  for (let i = 0; i < 3; i++) {
    kiosks.push([517 + side * (31 + i * 18), 920, -side * 0.34])
    kiosks.push([517 + side * 5.3, 936 + i * 12, -side * 0.48])
  }
  for (let i = 0; i < 4; i++)
    kiosks.push([517 + side * 92, 929 + i * 10.4, (-side * PI) / 2 + (i % 2 ? -0.15 : 0.15)])
}
// Simulated service holds stay red even between customers.
const onHold = new Set([2, 5, 8, 21, 24, 27])
const kioskNumber = (i) => (i < 12 ? i + 1 : i + 9)
function kioskLights(scene, shapes, glow) {
  const panels = new T.InstancedMesh(shapes.box, glow, kiosks.length)
  const beacons = new T.InstancedMesh(shapes.post, glow, kiosks.length)
  panels.name = 'kiosk-panels'
  beacons.name = 'kiosk-beacons'
  scene.add(panels, beacons)
  const temp = new T.Object3D()
  const stations = kiosks.map(([x, z, r], i) => {
    temp.rotation.y = r
    temp.position.set(x - 1.2 * cos(r) - 1.67 * sin(r), 11.86, z + 1.2 * sin(r) - 1.67 * cos(r))
    temp.scale.set(2.12, 2.01, 0.282)
    temp.updateMatrix()
    panels.setMatrixAt(i, temp.matrix)
    temp.position.y = 13.22
    temp.scale.set(0.44, 0.55, 0.44)
    temp.updateMatrix()
    beacons.setMatrixAt(i, temp.matrix)
    // Check only the standing space directly in front of this scanner.
    return { x: x + 4.8 * sin(r), z: z + 4.8 * cos(r), held: onHold.has(kioskNumber(i)) }
  })
  const red = new T.Color('#ff2637'),
    green = new T.Color('#23eb74')
  function updateKiosks(blocked, player) {
    for (const [i, station] of stations.entries()) {
      const { x, z, held } = station
      const busy = held || !!blocked?.(x, z) || !!(player && (player.x - x) ** 2 + (player.z - z) ** 2 < 4)
      if (busy === station.busy) continue
      station.busy = busy
      for (const mesh of [panels, beacons]) {
        mesh.setColorAt(i, busy ? red : green)
        mesh.instanceColor.needsUpdate = true
      }
    }
  }
  updateKiosks()
  return updateKiosks
}
function panel(kind) {
  const c = canvas(512, 354)
  const text = (str, x, y, h, col = white) => {
    c.fillStyle = col
    c.font = 'bold ' + h + 'px Arial'
    c.fillText(str, x, y)
  }
  const rect = (x, y, w, h, col) => {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  rect(0, 0, 512, 354, '#f3f7ff')
  rect(0, 0, 512, 53, blue)
  text('Walmart', 20, 37, 33)
  text('English    |    Español', 309, 34, 18)
  if (kind === 'hold') {
    rect(24, 96, 10, 124, '#e6253c')
    text('Checkout paused', 55, 149, 44, navy)
    text('Please use another register', 55, 201, 28, '#50637a')
  } else if (kind === 'touch') {
    text('Start scanning', 24, 133, 49, navy)
    text('Scan a barcode to begin', 25, 175, 24, '#50637a')
    rect(24, 229, 282, 64, blue)
    text('Look up an item', 57, 270, 28)
    rect(330, 83, 156, 210, '#d9e8ff')
    for (let i = 0; i < 36; i++) rect(353 + i * 3, 142, 1 + (i % 3), 65, '#111828')
    rect(335, 175, 148, 3, '#ff4451')
    text('Need help?', 356, 337, 21, blue)
  } else {
    text('Your items', 20, 95, 28, navy)
    ;['Honey wheat', 'Gala apples', 'Whole milk'].forEach((v, i) => {
      text(v, 22, 140 + i * 41, 21, '#304761')
      text(['$2.87', '$1.67', '$3.48'][i], 263, 140 + i * 41, 20, navy)
    })
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 3; i++) rect(346 + i * 50, 74 + j * 40, 45, 35, i === 2 ? '#7cafde' : '#a5cbfa')
    rect(0, 259, 512, 95, blue)
    text('Total', 22, 317, 37)
    text('$8.02', 360, 318, 44)
  }
  return c
}
function spark() {
  const c = canvas(192, 192)
  c.fillStyle = blue
  c.fillRect(0, 0, 192, 192)
  c.translate(96, 96)
  c.fillStyle = '#ffc220'
  for (let i = 0; i < 6; i++) {
    c.rotate(PI / 3)
    c.beginPath()
    c.roundRect(-9, 25, 18, 52, 8)
    c.fill()
  }
  return c
}
function sack() {
  const g = new T.CylinderGeometry(0.45, 0.48, 1, 20, 4, true)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i))
    const fold = 1 + 0.078 * sin(9 * a + p.getY(i)) + 0.04 * cos(15 * a)
    p.setXYZ(i, p.getX(i) * fold, p.getY(i) + 0.034 * cos(6 * a), p.getZ(i) * fold)
  }
  g.computeVertexNormals()
  return g
}
export function checkouts({ scene, images, shapes, add, box, label, face, footprint, finishes }) {
  const { surface, steel, glow } = finishes
  const plastic = new T.MeshPhongMaterial({ shininess: 39, specular: 0x393939, side: T.DoubleSide })
  const glass = new T.MeshPhongMaterial({
    shininess: 88,
    specular: 0xaaaaaa,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
  })
  const display = (kind) => new T.MeshBasicMaterial({ map: texture(panel(kind)) })
  const touch = display('touch'),
    hold = display('hold'),
    total = display('total')
  shapes.sack = sack()
  shapes.loop = new T.TorusGeometry(0.5, 0.043, 5, 14)
  shapes.carousel = new T.CylinderGeometry(0.5, 0.5, 1, 8).rotateY(PI / 8)
  shapes.canLabel = new T.CylinderGeometry(0.5, 0.5, 1, 12, 1, true, -PI / 2, PI)
  const drinks = [0, 1, 2, 3].map((id) => {
    const map = new T.Texture(images?.[1])
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    map.needsUpdate = true
    map.repeat.set(0.24, 0.238)
    map.offset.set((id % 4) / 4 + 0.005, 0.756)
    const material = new T.MeshBasicMaterial({ map })
    material.userData.stockId = id + 16
    return material
  })
  const packaging = []
  for (let i = 0; i < 8; i++) {
    const map = new T.Texture(images?.[0])
    map.colorSpace = T.SRGBColorSpace
    map.needsUpdate = true
    map.anisotropy = 4
    map.repeat.set(0.238, 0.236)
    map.offset.set((i % 4) / 4 + 0.006, 0.757 - (i >> 2) * 0.25)
    const material = new T.MeshPhongMaterial({ map, shininess: 26 })
    material.userData.stockId = i
    packaging.push(material)
  }
  function station(x, z, r, kiosk, num) {
    const pos = (a, b) => [x + a * cos(r) + b * sin(r), z + b * cos(r) - a * sin(r)]
    function piece(shape, a, y, b, w, h, d, col, mat, rot = 0, pitch = 0) {
      const [u, v] = pos(a, b)
      add(shape, u, y, v, w, h, d, col, r + rot, mat, 0, pitch)
    }
    function block(a, y, b, w, h, d, col, mat, rot = 0, pitch = 0) {
      piece('box', a, y, b, w, h, d, col, mat, rot, pitch)
    }
    function cap(a, y, b, w, h, d, col, rot = 0, pitch = 0) {
      piece('rounded', a, y, b, w, h, d, col, plastic, rot, pitch)
    }
    function trim(a, y, b, w, h, d, col = white) {
      piece('steel', a, y, b, w, h, d, col, steel)
    }
    function print(str, a, y, b, w, h, rot = 0, bg = blue, fg = white) {
      const [u, v] = pos(a, b)
      label(str, u, y, v, w, h, r + rot, bg, fg)
    }
    function monitor(a, y, b, rot) {
      const tilt = -0.19
      cap(a, y, b, 3.14, 2.29, 0.34, black, rot, tilt)
      piece(
        'plane',
        a + 0.185 * sin(rot),
        y + 0.035,
        b + 0.185 * cos(rot),
        2.88,
        1.995,
        1,
        white,
        kiosk ? (onHold.has(num) ? hold : touch) : total,
        rot,
        tilt,
      )
      block(a + 0.202 * sin(rot), y - 1.03, b + 0.202 * cos(rot), 0.07, 0.044, 0.042, '#9bff5c', glow, rot)
    }
    function terminal(a, y, b, rot) {
      block(a, y - 0.56, b, 0.17, 0.92, 0.16, black)
      cap(a, y, b, 0.91, 1.43, 0.38, rubber, rot, -0.47)
      const part = (u, v, w, h, col) => {
        const dz = 0.21 * cos(0.47) - v * sin(0.47)
        block(
          a + u * cos(rot) + dz * sin(rot),
          y + v * cos(0.47) + 0.099,
          b + dz * cos(rot) - u * sin(rot),
          w,
          h,
          0.025,
          col,
          glow,
          rot,
          -0.47,
        )
      }
      part(0, 0.33, 0.7, 0.43, '#a8e0f5')
      for (let j = 0; j < 4; j++)
        for (let k = -1; k <= 1; k++)
          part(
            k * 0.22,
            -0.03 - j * 0.155,
            0.155,
            0.093,
            j < 3 ? '#acb3ba' : ['#d93522', '#ffbf20', '#48cd4e'][k + 1],
          )
    }
    function bags(a, y, b, dark) {
      const col = dark ? '#3c4148' : '#efefdf'
      for (const side of [-1, 1]) {
        trim(a + side * 0.65, y + 0.86, b - 0.43, 0.064, 1.76, 0.065)
        trim(a + side * 0.65, y + 1.73, b, 0.074, 0.077, 1.19)
        piece('loop', a + side * 0.58, y + 1.51, b, 0.48, 0.6, 0.84, col, plastic, PI / 2)
      }
      for (let j = 0; j < 3; j++)
        piece(
          'sack',
          a,
          y + 0.71,
          b + j * 0.13,
          1.59 - j * 0.05,
          1.38 - j * 0.032,
          1.34 - j * 0.12,
          col,
          plastic,
          0.085 * j,
        )
      for (let i = 0; i < 6; i++)
        block(a - 0.56 + i * 0.22, y + 0.68, b + 0.57, 0.023, 1.18, 0.023, dark ? '#272d33' : '#cfcfc9')
      if (!dark)
        for (let j = 0; j < 2; j++) block(a, y + 0.36 + j * 0.151, b + 0.77, 1.16, 0.128, 0.018, '#9fc259')
    }
    function scanner(a, b) {
      trim(a, 4.29, b, 3.14, 0.19, 2.03)
      cap(a, 4.395, b, 1.99, 0.068, 1.22, '#101d25')
      block(a, 4.437, b, 1.76, 0.018, 0.033, '#ff3d25', glow)
      cap(a, 4.98, b - 0.87, 2.32, 1.26, 0.47, rubber)
      block(a, 5, b - 0.626, 1.55, 0.91, 0.027, '#142533')
      block(a, 5, b - 0.603, 1.36, 0.028, 0.025, '#ff4632', glow)
      for (const s of [-1, 1]) block(a + s * 0.91, 5, b - 0.6, 0.13, 0.62, 0.049, '#f3ffff', glow)
    }
    if (kiosk) {
      footprint(x, z, 9.12, 4.6, r, '#7896ac')
      block(0, 0.23, 0, 8.85, 0.46, 4.12, black)
      cap(0, 2.26, 0, 3.54, 3.96, 4.13, '#a6abb0')
      trim(0, 0.63, 2.06, 3.53, 0.52, 0.095)
      cap(0, 3.39, 2.08, 3.28, 1.29, 0.15, rubber)
      for (let j = 0; j < 2; j++) {
        cap(-0.54 + j, 3.69 - j * 0.63, 2.17, 1.2, 0.24, 0.11, black)
        trim(-0.54 + j, 3.66 - j * 0.63, 2.23, 0.84, 0.052, 0.03)
      }
      cap(0.02, 1.78, 2.087, 1.79, 1.56, 0.052, '#888c94')
      cap(0.02, 1.78, 2.12, 1.69, 1.49, 0.056, '#b9bcc0')
      cap(0, 5.25, -1.01, 3.54, 2.25, 1.96, '#90959d')
      scanner(-0.06, 1.07)
      monitor(-0.11, 6.86, -0.29, 0)
      terminal(1.98, 6.21, 0.14, -0.16)
      // Recessed bagging scale and adjacent illuminated drinks cabinet.
      cap(-3.13, 1.39, 0, 2.67, 2.06, 4.03, '#a3a6aa')
      trim(-3.13, 2.46, 0, 2.71, 0.15, 4.06)
      bags(-3.13, 2.54, -0.25, false)
      block(3.12, 2.24, -0.42, 2.75, 4.03, 3.2, black)
      block(3.12, 2.06, 1.2, 2.5, 3.34, 0.04, '#5698cc', glow)
      for (const side of [-1, 1]) block(3.12 + side * 1.31, 2.24, 1.61, 0.13, 4.03, 0.83, black)
      block(3.12, 0.38, 1.61, 2.6, 0.38, 0.84, black)
      block(3.12, 3.94, 1.61, 2.6, 0.55, 0.84, black)
      trim(3.12, 4.28, 0, 2.76, 0.12, 4.05)
      print('Cold drinks', 3.12, 3.89, 2.064, 2.44, 0.51)
      for (let j = 0; j < 3; j++) {
        const y = 0.62 + j * 0.99
        trim(3.12, y, 1.61, 2.53, 0.076, 0.81)
        for (let k = 0; k < 5; k++) {
          const flavor = (j + num + (k >> 1)) % 4,
            col = ['#ba161a', '#34a13d', '#ff971b', '#9accec'][flavor],
            u = 2.22 + k * 0.45
          piece('post', u, y + 0.44, 1.65, 0.381, 0.81, 0.38, col, plastic)
          piece('post', u, y + 0.85, 1.65, 0.346, 0.045, 0.345, silver)
          piece('canLabel', u, y + 0.45, 1.65, 0.403, 0.688, 0.403, white, drinks[flavor])
        }
      }
      for (let side of [-1, 1]) block(3.12 + side * 1.227, 2.05, 2.04, 0.051, 3.14, 0.076, '#bcf2ff', glow)
      block(3.12, 2, 2.05, 2.44, 3.17, 0.05, '#85ccff', glass)
      trim(-1.2, 8.64, -1.67, 0.14, 8.94, 0.14)
      cap(-1.2, 11.45, -1.67, 2.29, 3.03, 0.22, '#adbac0')
      for (let s of [-1, 1]) {
        print(String(num), -1.2, 10.38, -1.67 + s * 0.135, 2.07, 0.84, s === 1 ? 0 : PI, '#f5f7f8', '#1a2b39')
      }
      return
    }
    footprint(x, z, 7, 19, 0, '#4189d7')
    block(0, 0.41, -2.39, 6.46, 0.82, 13.12, navy)
    piece('carousel', 0, 0.32, 6.02, 6.28, 0.64, 6.28, navy)
    cap(0, 2.32, -2.66, 6.78, 3.53, 12.98, blue)
    trim(0, 4.09, -3.22, 6.99, 0.23, 12.21)
    piece('belt', 0, 4.24, -4.6, 5.72, 0.114, 8.92, '#c3c3c3', surface)
    for (let side of [-1, 1]) {
      trim(side * 3.07, 4.32, -4.66, 0.34, 0.22, 9.25)
      block(side * 3.39, 2.21, -3, 0.068, 0.19, 11.43, navy)
    }
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 2; k++) {
        if ((j * 3 + k + num) % 5 === 0) continue
        const h = 1.03 + ((k + j + num) % 3) * 0.21
        piece(
          'rounded',
          -1.6 + 2.18 * k + 0.34 * sin(j + num),
          4.31 + h / 2,
          -7.7 + 1.85 * j + 0.24 * cos(num + k + j),
          1.02,
          h,
          0.67,
          white,
          packaging[(k + j + num) % 8],
          (j % 2 ? 1 : -1) * 0.32,
        )
      }
    scanner(1.48, 1.25)
    terminal(-2.82, 5.54, 1.32, -PI / 2)
    block(0.42, 5.65, -0.37, 0.27, 3.16, 0.27, black)
    monitor(0.43, 7.14, -0.35, PI * 0.36)
    cap(-1.35, 4.98, 1.26, 1.43, 1.22, 1.54, black)
    block(-1.35, 5.62, 1.26, 1.03, 0.079, 0.68, white)
    // Shelves facing the queue with individually wrapped snacks.
    block(2.76, 5.74, -6, 0.22, 3.01, 5.94, navy)
    for (let j = 0; j < 3; j++) {
      block(2.47, 4.38 + 1.04 * j, -6, 1.2, 0.12, 6.07, black)
      for (let k = 0; k < 8; k++)
        piece(
          'rounded',
          2.22,
          4.91 + 1.04 * j,
          -8.5 + 0.715 * k,
          0.64,
          0.91,
          0.39,
          white,
          packaging[4 + ((j + Math.floor(k / 3)) % 4)],
          -PI / 2,
        )
      block(1.86, 4.42 + 1.04 * j, -6, 0.06, 0.14, 6.02, '#ffe8a3')
    }
    piece('carousel', 0, 1.87, 6.02, 6.84, 3.17, 6.82, blue)
    piece('carousel', 0, 3.51, 6.02, 7.02, 0.26, 7.04, black)
    piece('post', 0, 4.53, 6.02, 0.24, 1.63, 0.24, silver, steel)
    piece('post', 0, 3.76, 6.02, 5.78, 0.24, 5.78, '#42444a', plastic)
    for (let j = 0; j < 3; j++)
      bags(1.76 * sin((j * 2 * PI) / 3), 3.9, 6.02 + 1.76 * cos((j * 2 * PI) / 3), true)
    face('checkoutSpark', spark, x, 1.92, z + 9.19, 2.72, 2.72)
    trim(-2.19, 9.31, -8.39, 0.175, 10.33, 0.18)
    cap(-2.19, 13.31, -8.39, 4.21, 3.96, 0.55, blue)
    for (let s of [-1, 1]) {
      const rot = s < 0 ? PI : 0
      print(String(num), -2.19 - s * 0.64, 13.31, -8.39 + s * 0.292, 2.51, 3.63, rot)
      face('checkoutSpark', spark, x - 2.19 + s * 1.16, 13.31, z - 8.39 + s * 0.299, 1.44, 1.44, rot)
    }
  }
  kiosks.forEach(([x, z, r], i) => station(x, z, r, true, kioskNumber(i)))
  lanes.forEach((x, i) => station(x, staffedZ, 0, false, i + 13))
  for (const side of [-1, 1]) {
    const x = 517 + side * 96
    // Outside queue dividers flank the two banks.
    const rail = side < 0 ? 398 : 632
    footprint(rail, 945, 1.2, 48)
    add('steel', rail, 2.18, 945, 1.2, 4.36, 48, silver, 0, steel)
    box(rail, 4.52, 945, 1.32, 0.39, 48, black)
    for (let j = 0; j < 7; j++) box(rail, 2.21, 921 + j * 8, 1.34, 4.41, 0.22, navy)
    for (let j = 0; j < 2; j++) {
      const u = rail + side * (3 + j * 4)
      footprint(u, 921, 4, 5)
      box(u, 2.36, 921, 4, 4.72, 5, blue)
      add('steel', u, 4.86, 921, 4.07, 0.27, 5, white, 0, steel)
      face('checkoutSpark', spark, u, 2.55, 923.52, 2.45, 2.45)
    }
    for (const [a, b, w, d] of [
      [x, 943, 1, 55],
      [x - side * 37, 915, 75, 1],
    ]) {
      footprint(a, b, w, d)
      box(a, 3.69, b, w, 7.38, d, '#b2b3b4')
      box(a, 7.38, b, w + 0.15, 1.59, d + 0.15, rubber)
      for (let j = -2; j <= 2; j++)
        box(a + w * j * 0.193, 3.69, b + d * j * 0.193, w > 1 ? 0.12 : 1.11, 7.43, d > 1 ? 0.12 : 1.11, silver)
    }
    for (const s of [-1, 1])
      label('✳ Self checkout', x - side * 37, 9, 915 + s * 0.65, 24, 4.31, s > 0 ? 0 : PI)
    box(x - side * 37, 9, 915, 24, 4.31, 1.19, blue)
  }
  return kioskLights(scene, shapes, glow)
}
