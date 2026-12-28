import { pins } from './aisles.js'
import * as T from 'three'
import { canvas, texture, random } from './graphics.js'

// Product fronts and sleeves. Each mesh addresses its own tile in a shared atlas.
export const columns = 8,
  rows = 16
const cells = columns,
  tw = 256,
  th = 256
// Artwork IDs are stable across the grocery, hardlines and refrigerated sheets.
const stockByKind = {
  sports: [92, 93],
  tools: [32, 108, 109, 110],
  auto: [33, 111],
  toys: [36, 37],
  home: [40, 41, 116],
  tech: [44, 45],
  pets: [48, 49],
  beauty: [102, 52],
  personal: [52, 53, 56],
  health: [124, 125, 57],
  paint: [100],
  crafts: [94, 120, 123],
  clearance: [36, 37, 44, 45, 94],
  shoes: [95, 121, 122],
  laundry: [101, 119],
  furniture: [103, 118],
  bath: [98, 117],
  kitchen: [99, 104, 105, 106, 107],
  office: [96, 112, 113, 123],
  party: [97, 114, 115],
  seasonal: [126, 127, 97],
  detergent: [30, 31],
  baby: [88, 89, 90, 91],
  dairy: [64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75],
  deli: [76, 77, 78, 79],
  meat: [60, 61, 62, 63],
}
const householdPairs = [0, 4, 6, 2, 8, 10, 12]
function artwork(images) {
  const c = canvas(tw * cells, th * rows)
  function tile(i) {
    c.setTransform(1, 0, 0, 1, (i % cells) * tw, Math.floor(i / cells) * th)
  }
  for (let i = 0; i < cells * rows; i++) {
    if (i >= 104) {
      const image = images[11]
      if (!image) continue
      tile(i)
      c.drawImage(image, (i % 4) * 256 + 4, Math.floor((i - 104) / 4) * 256 + 4, 248, 248, 0, 0, tw, th)
      continue
    }
    if (i >= 80) {
      const image = images[9]
      if (!image) continue
      const k = i - 80,
        edges = [0, 260, 520, 786, 1045, 1285, 1536],
        row = Math.floor(k / 4)
      tile(i)
      c.drawImage(image, (k % 4) * 256 + 4, edges[row] + 5, 248, edges[row + 1] - edges[row] - 10, 0, 0, tw, th)
      continue
    }
    const sheet = i >= 64 ? 7 : i < 32 ? i >> 4 : i < 60 ? 3 : 2
    const image = images[sheet]
    if (!image) continue
    const columns = i < 60 || i >= 64 ? 4 : 2
    const ix = i >= 64 ? i - 64 : i < 32 ? i % 16 : i < 60 ? householdPairs[(i - 32) >> 2] + (i % 2) : i - 60
    const w = image.width / columns,
      h = image.height / columns
    tile(i)
    c.drawImage(image, (ix % columns) * w + 4, Math.floor(ix / columns) * h + 5, w - 8, h - 10, 0, 0, tw, th)
  }
  return texture(c)
}
// Rounded or pinched cross-sections instead of boxes for sacks, cans, and bottles.
function profile(levels, sides = 10, power = 1) {
  const positions = [],
    uv = [],
    index = [],
    N = sides + 1
  const signed = (v) => Math.sign(v) * Math.pow(Math.abs(v), power)
  for (let i = 0; i < levels.length; i++) {
    const [h, w, d = w, t = h] = levels[i]
    for (let j = 0; j < N; j++) {
      let a = (j / sides - 0.5) * Math.PI * 2,
        x = signed(Math.sin(a)),
        z = signed(Math.cos(a))
      positions.push(0.5 * x * w, h - 0.5, 0.5 * z * d)
      uv.push(0.5 + 0.5 * x, t)
      if (i && j) {
        let b = N * i + j
        index.push(b - N - 1, b - N, b, b - N - 1, b, b - 1)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
function shapes() {
  const box = new T.BoxGeometry()
  return {
    box,
    bag: profile(
      [
        [0, 0, 0],
        [0.008, 1, 0.08],
        [0.05, 0.99, 0.16],
        [0.19, 0.89, 0.88],
        [0.5, 0.94, 1],
        [0.8, 0.91, 0.8],
        [0.95, 1, 0.14],
        [1, 1, 0.08],
        [1, 0, 0],
      ],
      8,
      0.64,
    ),
    can: profile(
      [
        [0, 0],
        [0, 0.96],
        [0.045, 1],
        [0.955, 1],
        [1, 0.97],
        [1, 0],
      ],
      10,
    ),
    bottle: profile(
      [
        [0, 0],
        [0, 0.82],
        [0.09, 1],
        [0.63, 1],
        [0.72, 0.9],
        [0.81, 0.39],
        [0.94, 0.34],
        [1, 0.37],
        [1, 0],
      ],
      8,
    ),
    jug: profile(
      [
        [0, 0],
        [0, 0.96],
        [0.07, 1],
        [0.73, 1],
        [0.9, 0.41],
        [0.92, 0.33],
        [1, 0.33],
        [1, 0],
      ],
      8,
      0.43,
    ),
    tray: profile(
      [
        [0, 0],
        [0, 0.94],
        [0.04, 1],
        [0.96, 1],
        [1, 0.94],
        [1, 0],
      ],
      8,
      0.22,
    ),
  }
}
const type = (i) =>
  i === 125 || i === 123
    ? 'bottle'
    : i >= 80
      ? [80, 83, 84, 85, 86, 97].includes(i)
        ? 'bag'
        : [81, 87, 90, 100].includes(i)
          ? 'can'
          : 'box'
      : i >= 76
        ? 'tray'
        : i >= 72
          ? 'can'
          : i >= 64
            ? 'jug'
            : [4, 5, 6, 7, 27, 48, 49, 50, 51].includes(i)
              ? 'bag'
              : [10, 14, 24, 25, 26].includes(i)
                ? 'can'
                : i === 11 || (i >= 16 && i < 24) || (i >= 52 && i <= 55) || i === 57 || i === 59
                  ? 'bottle'
                  : i >= 60
                    ? 'tray'
                    : [12, 13, 30, 31].includes(i)
                      ? 'jug'
                      : 'box'
const dark = '#28303a',
  steel = '#abb3b9',
  white = '#ecebe4'
export function merchandiser({ scene, box, add, footprint, label, images = [] }) {
  const pending = new Map(),
    geo = shapes()
  const map = artwork(images)
  const material = new T.MeshPhongMaterial({
    map,
    shininess: 28,
    specular: 0x202020,
    emissiveMap: map,
    emissive: 0x777777,
  })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec2 vPack; attribute vec2 cell;\n' +
      shader.vertexShader.replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
   vPack=uv;vMapUv=(cell+vec2(.025)+.95*uv)/vec2(${cells}.,${rows}.);
   vEmissiveMapUv=vMapUv;`,
      )
    shader.fragmentShader =
      'varying vec2 vPack;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    float edge=smoothstep(0.,.13,min(vPack.x,1.-vPack.x));
    diffuseColor.rgb*=(.72+.28*edge)*(.64+.36*smoothstep(0.,.27,vPack.y));`,
      )
  }
  const glass = new T.MeshPhongMaterial({
    color: 0xb2daef,
    transparent: true,
    opacity: 0.085,
    depthWrite: false,
    shininess: 65,
  })
  const transform = new T.Object3D()
  function flush() {
    let count = 0
    for (const { model, items } of pending.values()) {
      let g = geo[model].clone(),
        offsets = new Float32Array(items.length * 2)
      const mesh = new T.InstancedMesh(g, material, items.length)
      mesh.userData.aisles = items.map((entry) => entry[3])
      items.forEach(([m, id, lum], j) => {
        mesh.setMatrixAt(j, m)
        mesh.setColorAt(j, new T.Color(lum, lum, lum))
        offsets.set([id % cells, rows - 1 - Math.floor(id / cells)], j * 2)
      })
      g.setAttribute('cell', new T.InstancedBufferAttribute(offsets, 2))
      scene.add(mesh)
      count += items.length
    }
    pending.clear()
    return count
  }
  function rack(x, z, L, vertical, kind, opts = {}) {
    const code = opts.openProduce
      ? undefined
      : opts.code || opts.bankCode || (opts.island ? opts.title : undefined)
    function unit(id, model, x, y, z, w, h, d, yaw, tilt = 0, lum = 1) {
      const key = model + '-' + Math.floor(x / 140) + '-' + Math.floor(z / 150)
      let list = pending.get(key)
      if (!list) pending.set(key, (list = { model, items: [] }))
      transform.position.set(x, y, z)
      transform.rotation.set(tilt, yaw, 0, 'YXZ')
      transform.scale.set(w, h, d)
      transform.updateMatrix()
      const face = code === 'A9' && z < opts.z ? 'A10' : code
      list.items.push([transform.matrix.clone(), id, lum, face])
    }
    const r = vertical ? Math.PI / 2 : 0,
      w = opts.width || 6.4,
      h = opts.h || 10.7
    const wall = !opts.island && ['dairy', 'meat', 'deli'].includes(kind),
      cold = wall || opts.island || kind === 'cold',
      main = !!opts.code && !cold
    const ids = opts.stock || stockByKind[kind]
    if (!ids?.length) throw new Error('No stock for ' + kind)
    const point = (a, b) => [x + (vertical ? b : a), z + (vertical ? -a : b)]
    const part = (a, y, b, l, H, d, col, mat) => {
      const [u, v] = point(a, b)
      box(u, y, v, l, H, d, col, r, mat)
    }
    // Perimeter shelves start at the spine and face into the store.
    const backed = opts.backed
    const [fx, fz] = point(0, backed ? w / 4 : 0)
    footprint(fx, fz, L, backed ? w / 2 : w, r, cold ? '#79b8d6' : main ? '#6596ce' : '#a1b1c4')
    const end = opts.openProduce || backed || (cold && kind !== 'cold') ? 0 : 1.48,
      len = L - 2 * end
    part(0, 0.35, backed ? w / 4 : 0, L - 0.28, 0.7, (backed ? w / 2 : w) - 0.48, '#141a20')
    part(0, 0.71, backed ? w / 4 : 0, L, 0.22, backed ? w / 2 : w, dark)
    part(0, h / 2, 0, len, h, 0.46, cold ? '#1c2632' : '#666b6b')
    const levels =
      backed && kind === 'tech'
        ? 2
        : opts.island
          ? 3
          : kind === 'meat'
            ? 4
            : kind === 'dairy'
              ? 5
              : kind === 'soup'
                ? 7
                : kind === 'paper' || kind === 'pets'
                  ? 4
                  : h < 9
                    ? 4
                    : 5

    const width = main || cold ? 11 : 14,
      n = Math.ceil(len / width)
    const tag = (a, y, b, side) => {
      part(a, y, b, 1.16, 0.194, 0.05, '#fffcdd')
      part(a - 0.41, y, b + 0.035 * side, 0.28, 0.19, 0.035, '#fcb92b')
      part(a + 0.17, y, b + 0.035 * side, 0.46, 0.084, 0.035, '#413733')
    }
    for (const s of opts.openProduce ? [-1] : backed ? [1] : wall ? [vertical ? -1 : 1] : [-1, 1]) {
      const tiers = opts.code === 'A9' && s === 1 ? 5 : levels
      const pitch = (h - 0.86) / tiers
      const pin = opts.code === 'A9' && s === -1 ? pins.A10 : s === 1 ? pins[opts.code] : null
      let rot = r + (s === 1 ? 0 : Math.PI)
      if (wall) part(0, h / 2, -s * w * 0.2, len, h, w * 0.55, dark)
      for (let j = 0; j < tiers + (cold ? 0 : 1); j++) {
        const top = j === tiers,
          y = 0.82 + j * pitch
        const deep = w / 2 - (j === 0 ? 0 : 0.08)
        part(0, y, s * deep * 0.5, len, 0.148, deep, cold ? steel : '#bcbdb9')
        part(0, y, s * deep, len, 0.23, 0.16, dark)
        if (cold || backed) part(0, y + 0.119, s * (deep - 0.13), len, 0.043, 0.09, '#f8ffff')
        for (let b = 0; b < n; b++) {
          const a0 = (b / n - 0.5) * len,
            bay = len / n
          if (backed) {
            for (const f of [0.2, 0.5, 0.8]) tag(a0 + bay * f, y, deep + 0.09, s)
          } else if (!top) tag(a0 + bay * 0.48, y, s * (deep + 0.09), s)
          let id = backed
            ? ids[(b + Math.floor(j / 2)) % ids.length]
            : ids[(b + Math.floor(j / 2) + Math.floor(random() * ids.length)) % ids.length]
          // The rotini is on the opposite side from the confirmed soup bay.
          if (opts.code === 'A9') id = s === 1 && b < 5 ? 8 + ((b + j) % 2) : [24, 25, 26, 87][(b + j) % 4]
          if (kind === 'dairy' && !opts.island) {
            const section = Math.floor(((b + 0.5) * 4) / n)
            const choices = [
              [64, 65, 66, 67],
              [68, 69, 70],
              [71, 13],
              [72, 73, 74, 75],
            ][section]
            id = opts.code === 'A29' && b === n - 2 ? 71 : choices[(b + Math.floor(j / 2)) % choices.length]
          }
          if (kind === 'deli') id = ids[Math.floor((b / n) * 4)]
          if (kind === 'meat') id = 60 + Math.min(3, Math.floor((b / n) * 4))
          let model = type(id)
          const similar = ids.filter((v) => type(v) === model)
          const broad = kind === 'paper' || id === 28 || id === 29
          const width =
            model === 'tray'
              ? 2.28
              : broad
                ? 2.28
                : model === 'bottle'
                  ? 0.77
                  : model === 'can'
                    ? kind === 'dairy'
                      ? 1.47
                      : 0.84
                    : model === 'jug'
                      ? 1.16
                      : model === 'bag'
                        ? 1.28
                        : main
                          ? 1.18
                          : 1.54
          const num = Math.max(1, Math.floor(bay / width)),
            stride = bay / num
          const H = (top ? Math.min(2.12, pitch) : pitch - 0.23) * (0.84 + random() * 0.13)
          const back =
            top && !broad && (main || backed || kind === 'detergent')
              ? model === 'can' || model === 'bottle'
                ? 3
                : 2
              : 1
          const D = Math.min(
            (deep - 0.44) / back - 0.06,
            model === 'box'
              ? broad
                ? 2.52
                : top
                  ? 1.31
                  : 0.93
              : model === 'bag'
                ? top
                  ? 1.19
                  : 0.86
                : stride * 0.96,
          )
          for (let k = 0; k < num; k++) {
            const a = a0 + (k + 0.5) * stride
            const sku = top && main && k >= num * 0.55 ? similar[(b + 1) % similar.length] : id
            if (!top && pin && Math.abs(a + x - pin.x) < (pin.count * pin.width + stride * 0.91) / 2) continue
            for (let layer = 0; layer < back; layer++) {
              if (top && random() < 0.046) continue
              let b = s * (deep - D * 0.5 - 0.15 - random() * 0.07 - layer * (D + 0.06))
              if (b * s < D * 0.5) b = s * (D * 0.5 + 0.18)
              const [u, v] = point(a, b)
              const ht = H * (1 - random() * 0.035)
              unit(
                sku,
                model,
                u,
                y + 0.077 + ht / 2,
                v,
                stride * 0.91,
                ht,
                D,
                rot + (random() - 0.5) * 0.074,
                kind === 'meat' ? -0.29 : 0,
                top ? 1.05 : 0.82 + j * 0.035,
              )
              if ((model === 'bottle' || model === 'jug' || model === 'can') && (main || cold || backed)) {
                const cap = model === 'can' ? 0.92 : 0.35
                add(
                  'post',
                  u,
                  y + ht + 0.067,
                  v,
                  stride * cap * 0.93,
                  cap > 0.5 ? 0.054 : 0.16,
                  D * cap,
                  model === 'can'
                    ? steel
                    : kind === 'dairy'
                      ? ['#b21e18', '#1478c8', '#489133', '#6e341d'][sku % 4]
                      : sku === 12
                        ? '#2149bd'
                        : sku % 2
                          ? '#f0ebda'
                          : '#b81710',
                )
              }
            }
          }
        }
      }
      for (let i = 0; i <= n; i++) {
        let a = len * (i / n - 0.5)
        part(a, h / 2, s * 0.36, 0.22, h, 0.42, steel)
        if (cold) {
          part(a, h / 2, s * (w / 2 + 0.08), 0.21, h, 0.42, '#24313c')
          if (i < n && kind !== 'meat') {
            const gap = len / n
            for (let k = 0; k < 2; k++) {
              let q = a + (k * gap) / 2
              part(q, h / 2, s * (w / 2 + 0.1), 0.22, h, 0.41, dark)
              part(q + 0.38, h * 0.49, s * (w / 2 + 0.38), 0.108, 2.72, 0.16, steel)
              part(q + gap / 4, h / 2, s * (w / 2 + 0.08), gap * 0.49, h - 0.78, 0.05, '#f5feff', glass)
            }
          }
        }
      }
      if (cold) {
        const deep = w / 2
        part(0, h - 0.23, 0, len, 0.6, w + 0.21, '#45515f')
        part(0, h - 0.57, s * deep, len, 0.16, 0.12, '#f3fbff')
        part(0, h + 0.05, 0, len, 0.18, w * 0.77, '#86959e')
        if (!wall && (s === 1 || opts.openProduce)) {
          for (let b = 0; b < n; b++) {
            const pos = len * ((b + 0.5) / n - 0.5)
            part(pos, h + 0.16, 0, len / n - 0.21, 0.12, w * 0.69, '#aebbc4')
            for (const side of [-1, 1])
              part(pos, h + 0.22, side * w * 0.24, len / n - 0.21, 0.06, 0.14, '#717e89')
          }
        }
        if (wall) {
          const words =
            kind === 'meat'
              ? ['Beef', 'Poultry', 'Ground beef', 'Seafood']
              : kind === 'deli'
                ? ['Ham', 'Turkey', 'Roast beef', 'Chicken']
                : ['Milk', 'Specialty milk', 'Juice', 'Yogurt & spreads']
          for (let i = 0; i < 4; i++) {
            const center = ((i - 1.5) * len) / 4
            const drinks = opts.code === 'A29' && i === 3
            const [u, v] = point(center - (drinks ? 10 : 0), s * (deep + 0.13))
            if (drinks) label('Juice & punch', pins.A29.x, h + 0.55, v, 10, 1.75, rot, '#1e2228')
            part(((i - 1.5) * len) / 4, h + 0.52, s * deep, len / 4, 1.9, 0.22, '#1e2228')
            label(words[i], u, h + 0.55, v, Math.min(len / 4 - 0.2, 10), 1.75, rot, '#1e2228')
          }
        }
      }
    }
    if (opts.openProduce) {
      for (const edge of [-1, 1]) part(edge * (len / 2 - 0.08), h / 2, 0, 0.16, h, w, dark)
      return
    }
    if (backed) {
      for (const end of [-1, 1]) part(end * (len / 2 - 0.08), h / 2, w / 4, 0.16, h, w / 2, steel)
      return
    }
    // End displays are open-sided shelf units with their own stock, rails and uprights.
    for (const s of [-1, 1]) {
      const yaw = r + (s * Math.PI) / 2
      // The frozen aisle has glass end doors and a narrow dark header
      // under the suspended directory, just like the main door bank.
      if (kind === 'cold') {
        const edge = (s * L) / 2
        part((s * len) / 2, h / 2, 0, 0.16, h, w, dark)
        part(edge - (s * end) / 2, h - 0.56, 0, end, 1.12, w, dark)
        const [u, v] = point(edge + s * 0.04, 0)
        label(opts.title, u, h - 0.56, v, w - 0.3, 1.06, yaw, '#182435')
        const step = (h - 1.99) / 5
        for (let row = 0; row < 5; row++) {
          const y = 0.82 + row * step
          part(edge - s * 0.75, y, 0, 1.46, 0.15, w, steel)
          part(edge - s * 0.04, y + 0.09, 0, 0.08, 0.055, w, '#f0faff')
          for (let k = 0; k < 6; k++) {
            const id = ids[(row + Math.floor(k / 3)) % ids.length]
            const [x, z] = point(edge - s * 0.73, ((k - 2.5) * (w - 0.38)) / 6)
            unit(id, type(id), x, y + step * 0.5, z, (w - 0.91) / 6, step - 0.26, 1.03, yaw)
          }
        }
        for (const f of [-1, 0, 1]) part(edge, (h - 1.12) / 2, f * (w / 2 - 0.09), 0.28, h - 1.12, 0.21, dark)
        for (const f of [-1, 1]) {
          part(edge, h * 0.48, (f * w) / 4, 0.06, h - 2, w / 2 - 0.2, '#eefaff', glass)
          part(edge + s * 0.22, h * 0.47, f * 0.38, 0.17, 2.75, 0.125, steel)
        }
        continue
      }
      if (cold) {
        part(s * len * 0.5, h / 2, 0, 0.2, h, w, dark)
        const [u, v] = point(s * (len / 2 + 0.12), 0)
        label(opts.title || (wall ? kind.toUpperCase() : 'Frozen'), u, h * 0.8, v, w, 2, yaw)
        continue
      }
      part(s * len * 0.5, h * 0.47, 0, 0.24, h * 0.94, w, metalColor(kind))
      for (let k of [-1, 1])
        part(s * (len / 2 + 0.1), h * 0.48, k * (w / 2 - 0.12), 0.26, h * 0.96, 0.24, steel)
      const rows = h < 9 ? 3 : 4,
        delta = (h - 1.24) / rows
      for (let j = 0; j < rows; j++) {
        const id = ids[(j + (opts.code?.length || 0) + (s > 0 ? 1 : 0)) % ids.length],
          model = type(id),
          y = 0.86 + delta * j
        part((s * (L - end)) / 2, y, 0, end, 0.16, w, steel)
        part(s * (L / 2), y, 0, 0.16, 0.28, w, dark)
        const count = model === 'bottle' ? 7 : model === 'can' ? 6 : kind === 'paper' ? 3 : 4
        for (let k = 0; k < count; k++) {
          const [u, v] = point(s * (L / 2 - 0.73), ((k + 0.5) / count - 0.5) * (w - 0.24))
          const H = (delta - 0.26) * (0.91 + 0.06 * random()),
            D = model === 'bottle' ? 0.78 : 1.04
          unit(id, model, u, y + H / 2 + 0.09, v, ((w - 0.31) / count) * 0.93, H, D, yaw, 0, 1.01)
          if (model === 'bottle') add('post', u, y + H + 0.08, v, 0.32, 0.14, 0.32, white)
        }
        for (const k of [-1, 1]) {
          const [u, v] = point(s * (L / 2 + 0.09), k * 1.66)
          label('SKU', u, y, v, 1.03, 0.23, yaw, '#fffcdf')
        }
      }
      part((s * (L - end)) / 2, h - 0.43, 0, end, 0.18, w, dark)
      const [u, v] = point(s * (L / 2 + 0.14), 0)
      label(
        opts.bankCode ? opts.bankCode + '|' + opts.title : opts.title || 'Everyday Low Price',
        u,
        h - 0.16,
        v,
        w,
        opts.bankCode ? 1.32 : 0.91,
        yaw,
        main ? '#203448' : '#0755ab',
      )
    }
  }
  return { rack, flush }
}
function metalColor(kind) {
  return kind === 'tech' ? '#314357' : '#34424a'
}
