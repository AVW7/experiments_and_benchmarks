import * as T from 'three'
import { canvas, texture } from './graphics.js'
import { banks, groceryRuns } from './aisles.js'
import { byCode, departments } from './departments.js'

// Directory copy describes the two facing shelves. The app labels odd fixture
// numbers. The intervening faces follow the pairing in the interior photo.
const legends = {
  A1: ['Fresh Vegetables', 'Fresh Herbs', 'Cut Fruit', 'Chilled Juice'],
  A3: ['Chicken', 'Ice Cream', 'Frozen Bread', 'Frozen Breakfast'],
  A5: ['Frozen Meals', 'French Fries', 'Frozen Vegetables', 'Frozen Pizza'],
  A7: ['Vegetables', 'Pasta', 'Rice', 'Mac & Cheese'],
  A9: ['Pasta', 'Rotini', 'Canned Beans', 'Tuna'],
  A11: ['Soup', 'Chicken Broth', 'Olive Oil', 'Pasta Sauce'],
  A13: ['Baking', 'Flour', 'Sugar', 'Pancake Mix'],
  A15: ['Pancake Mix', 'Cereal', 'Oatmeal', 'Breakfast'],
  A17: ['Cereal', 'Cookies', 'Crackers', 'Pretzels'],
  A19: ['Crackers', 'Chips', 'Popcorn', 'Nuts'],
  A21: ['Soda', 'Juice', 'Water', 'Sparkling Water'],
  A23: ['Water', 'Paper Towels', 'Napkins'],
  A25: ['Paper Towels', 'Toilet Paper', 'Tissues'],
  A27: ['Beer', 'Wine', 'Hard Seltzer'],
}
export const grocerySigns = groceryRuns.map(({ code, z, kind }, i) => ({
  codes: i ? ['A' + (Number(code.slice(1)) - 1), code] : [code],
  lines: legends[code],
  z: i ? (groceryRuns[i - 1].z + z) / 2 : z + 6,
  offset: kind === 'cold' ? 55 : 58,
}))

// Pair neighboring, numbered merchandise banks only within a department.
// The entrance end is the one used when walking to that bank from search.
function merchandiseSigns() {
  const signs = []
  for (let i = 0; i < banks.length; i++) {
    const a = banks[i],
      b = banks[i + 1]
    if (a.code === '-') continue
    const pair =
      b &&
      b.department === a.department &&
      b.vertical === a.vertical &&
      b.code !== '-' &&
      Math.abs(+a.code.slice(1) - b.code.slice(1)) === 2
    const group = pair ? [a, b] : [a]
    if (pair) i++
    const end = byCode.get(a.code)
    const x = a.vertical && pair ? (a.x + b.x) / 2 : end.x
    const z = !a.vertical && pair ? (a.z + b.z) / 2 : end.z
    const items = departments.find((d) => d.name === a.department).items
    const yaw = (end.angle * Math.PI) / 180 + Math.PI
    // Keep each number above its own rack on both sides of the board.
    if (pair && (b.x - a.x) * Math.cos(yaw) - (b.z - a.z) * Math.sin(yaw) < 0) group.reverse()
    signs.push({
      x,
      z,
      yaw,
      codes: group.map((v) => v.code),
      lines: items.length
        ? items.slice(0, 4).map((s) => s.replace(/\b[a-z]/g, (l) => l.toUpperCase()))
        : [a.department],
    })
  }
  return signs
}

const width = 256,
  height = 416
function vinyl(c, h) {
  const blue = c.createLinearGradient(0, 0, width, h)
  blue.addColorStop(0, '#0036b6')
  blue.addColorStop(0.49, '#095be0')
  blue.addColorStop(1, '#0040b8')
  c.fillStyle = blue
  c.fillRect(0, 0, width, h)
}
function directory(c, { codes, lines }) {
  const white = c.createLinearGradient(0, 176, width, height)
  white.addColorStop(0, '#fcfcfb')
  white.addColorStop(1, '#eeece6')
  c.fillStyle = white
  c.fillRect(0, 0, width, height)
  vinyl(c, 176)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#fff'
  c.font = '500 44px Arial, sans-serif'
  if (codes.length === 2) c.fillRect(127, 85, 2, 91)
  codes.forEach((code, i) => c.fillText(code, ((i + 0.5) * width) / codes.length, 136, 111))
  c.fillStyle = '#19202a'
  c.font = '500 27px Arial, sans-serif'
  lines.forEach((s, i) => c.fillText(s, 128, 296 + (i - (lines.length - 1) / 2) * 58, 232))
}

function banner(c, lines, direction) {
  vinyl(c, height)
  c.lineWidth = 2.4
  c.strokeStyle = '#00399c'
  c.beginPath()
  // Oversized, cropped line art like the garment motif in the photograph.
  c.moveTo(-12, 73)
  c.quadraticCurveTo(22, 122, 59, 73)
  c.lineTo(125, 93)
  c.lineTo(179, 145)
  c.lineTo(137, 183)
  c.lineTo(111, 157)
  c.lineTo(111, 339)
  c.lineTo(-5, 339)
  c.moveTo(125, 93)
  c.quadraticCurveTo(85, 126, 111, 157)
  c.moveTo(-5, 329)
  c.lineTo(111, 329)
  c.stroke()
  c.textAlign = 'left'
  c.fillStyle = '#fff'
  c.font = '500 38px Arial, sans-serif'
  lines.forEach((s, i) => c.fillText(s, 21, 230 + i * 43, 222))
  c.translate(direction > 0 ? 229 : 27, 384)
  c.scale(direction, 1)
  c.strokeStyle = '#fff'
  c.lineWidth = 3.5
  c.beginPath()
  c.moveTo(-44, -44)
  c.lineTo(0, 0)
  c.lineTo(0, -38)
  c.moveTo(0, 0)
  c.lineTo(-38, 0)
  c.stroke()
}

export function hangSigns(scene, box) {
  const entries = merchandiseSigns()
  const banners = [
    [853, ['Women’s', 'Apparel']],
    [773, ['Men’s', 'Apparel']],
    [705, ['Baby', 'Apparel']],
  ]
  // Share one print atlas and one draw call across all two-sided boards.
  const slots = entries.reduce((n, sign) => n + sign.codes.length, 0) + grocerySigns.length + 2 * banners.length
  const cols = Math.ceil(Math.sqrt((slots * height) / width)),
    rows = Math.ceil(slots / cols)
  const pad = 5,
    dx = width + 2 * pad,
    dy = height + 2 * pad
  const W = cols * dx,
    H = rows * dy,
    c = canvas(W, H)
  const points = [],
    uv = [],
    indices = [],
    wires = []
  let slot = 0
  function print(draw) {
    const x = (slot % cols) * dx + pad,
      y = Math.floor(slot / cols) * dy + pad
    slot++
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, width, height)
    c.clip()
    draw(c)
    c.restore()
    return [x, y]
  }
  function hang(x, z, yaw, w, art, reverse = art) {
    const h = (w * height) / width,
      top = 25,
      bottom = top - h
    const cos = Math.cos(yaw),
      sin = Math.sin(yaw)
    box(x, top - h / 2, z, w + 0.04, h, 0.13, '#d3d7dd', yaw)
    for (const y of [top, bottom]) box(x, y, z, w + 0.14, 0.11, 0.19, '#98a4b0', yaw)
    for (const side of [1, -1]) {
      const [u, v] = side === 1 ? art : reverse
      const k = points.length / 3
      for (const [a, b] of [
        [0, 1],
        [1, 1],
        [1, 0],
        [0, 0],
      ]) {
        const along = side * (a - 0.5) * w
        points.push(x + along * cos + side * 0.105 * sin, top - b * h, z - along * sin + side * 0.105 * cos)
        uv.push((u + a * width) / W, 1 - (v + b * height) / H)
      }
      indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
      wires.push([x + side * 0.38 * w * cos, z - side * 0.38 * w * sin])
    }
  }
  for (const sign of grocerySigns) {
    const art = print((c) => directory(c, sign))
    for (const s of [-1, 1])
      hang(719 + s * sign.offset, sign.z, sign.codes.length === 1 ? 0 : s * 0.44, 7.35, art)
  }
  for (const sign of entries) {
    const front = print((c) => directory(c, sign))
    const back =
      sign.codes.length === 1
        ? front
        : print((c) => directory(c, { ...sign, codes: [...sign.codes].reverse() }))
    hang(sign.x, sign.z, sign.yaw, 6.85, front, back)
  }
  for (const [z, lines] of banners) {
    hang(
      636,
      z,
      0.28,
      9,
      print((c) => banner(c, lines, -1)),
      print((c) => banner(c, lines, 1)),
    )
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ map: texture(c) }))
  mesh.name = 'aisle-directories'
  scene.add(mesh)
  // The cutaway view removes the cables with the rest of the roof.
  return () => {
    for (const [x, z] of wires) box(x, 29.75, z, 0.062, 9.5, 0.062, '#536170')
  }
}
