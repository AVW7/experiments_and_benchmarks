import { T, v, tau, surface } from './art.js'
const { sin, cos, sqrt, PI } = Math
// Each curved mesh represents one spray of foliage. Paint the individual
// leaves and veins once, so fine silhouettes don't require a mesh per leaf.
function spray(pine, random) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')
  function line(x, y, a, b, w, color) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(a, b)
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
  const leaf = (x, y, a, r) => {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    const light = random(0.6, 1)
    const shade = (f) =>
      'rgb(' +
      [233, 255, 210].map((k) => Math.floor(k * light * f)).join(',') +
      ')'
    const paint = c.createLinearGradient(-r * 0.28, 0, r * 0.28, 0)
    paint.addColorStop(0, shade(0.77))
    paint.addColorStop(0.49, shade(1))
    paint.addColorStop(0.51, shade(0.7))
    paint.addColorStop(1, shade(0.89))
    c.fillStyle = paint
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(-r * 0.47, -r * 0.33, -r * 0.21, -r * 0.81, 0, -r)
    c.bezierCurveTo(r * 0.26, -r * 0.73, r * 0.37, -r * 0.39, 0, 0)
    c.fill()
    line(0, 0, 0, -r * 0.92, 1.5, shade(1.09))
    c.restore()
  }
  line(256, 512, 256, 48, 6, '#81724e')
  for (let i = 0; i < 16; i++) {
    const d = i % 2 ? 1 : -1,
      y = 472 - i * 24
    const reach = (pine ? 150 : 165) * (1 - i / 25) * random(0.73, 1.13)
    const dy = -(pine ? 69 : 91) * random(0.72, 1)
    line(256, y, 256 + d * reach, y + dy, 3, '#958963')
    const n = pine ? 65 : 10
    for (let j = 1; j <= n; j++) {
      const f = j / n,
        x = 256 + reach * d * f,
        b = y + dy * f
      if (pine) {
        const k = Math.floor(random(112, 248))
        line(
          x,
          b,
          x + d * random(14, 52),
          b + random(-56, 26),
          random(2, 5),
          'rgb(' + k + ',' + k + ',' + Math.floor(k * 0.91) + ')',
        )
      } else
        leaf(
          x,
          b,
          d * ((j % 2 ? 0.29 : 1.63) + random(-0.48, 0.48)),
          random(43, 82),
        )
    }
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshBasicMaterial({
    map,
    alphaTest: pine ? 0.29 : 0.39,
    side: T.DoubleSide,
    alphaToCoverage: true,
  })
}
export function grove() {
  let seed = 8052
  const rand = (a, b) =>
    a +
    (b - a) *
      ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296)
  const stems = [],
    oak = [],
    fir = [],
    obj = new T.Object3D()
  const bark = new T.MeshStandardMaterial({ color: 0x523928, roughness: 1 })
  function branch(a, b, w, bounds) {
    const length = b.distanceTo(a)
    obj.position.lerpVectors(a, b, 0.5)
    obj.quaternion.setFromUnitVectors(v(0, 1, 0), b.clone().sub(a).normalize())
    obj.scale.set(w, length, w)
    obj.updateMatrix()
    stems.push([obj.matrix.clone(), 0xffffff, bounds])
  }
  function tree(bounds, s, pine) {
    const [x, z] = bounds
    const root = v(x, -0.16, z)
    branch(root, v(x, s * (pine ? 1.09 : 0.75), z), 0.042 * s, bounds)
    if (pine) {
      for (let i = 0; i < 27; i++) {
        const t = i / 27,
          y = s * (0.24 + t * 0.88)
        for (let j = 0; j < 12; j++) {
          const a = (i * 0.38 + j / 12) * tau + rand(-0.11, 0.11)
          const r = s * (0.38 - 0.33 * t) * rand(0.71, 1.13)
          const dir = v(
            cos(a),
            -0.3 + t * 0.77 + rand(-0.17, 0.17),
            sin(a),
          ).normalize()
          obj.position.set(x, y, z)
          obj.quaternion.setFromUnitVectors(v(0, 1, 0), dir)
          obj.rotateY(rand(-0.86, 0.86) - a)
          obj.scale.set(0.57 * r, 1.13 * r, 0.57 * r)
          obj.updateMatrix()
          const color = new T.Color(0x426645).multiplyScalar(
            (0.69 + 0.9 * t) * rand(0.58, 1.71),
          )
          fir.push([obj.matrix.clone(), color, bounds])
        }
      }
      return
    }
    const hue = rand(0.206, 0.286),
      reach = s * 0.33
    for (let j = 0; j < 17; j++) {
      const t = (j + 0.4) / 17,
        a = j * 2.39996 + rand(-0.24, 0.24)
      const r = reach * (1 - 0.77 * t ** 3) * rand(0.66, 1.05)
      const center = v(x + r * cos(a), s * (0.43 + 0.48 * t), z + r * sin(a))
      const joint = v(x, s * (0.19 + t * 0.42), z)
      branch(joint, center, s * 0.015, bounds)
      const size = s * rand(0.141, 0.222)
      for (let k = 0; k < 35; k++) {
        const az = rand(0, tau),
          y = rand(-0.93, 1),
          q = sqrt(1 - y * y)
        const dir = v(q * cos(az), y, q * sin(az))
        obj.position.copy(center).addScaledVector(dir, rand(-0.21, 0.37) * size)
        obj.quaternion.setFromUnitVectors(v(0, 1, 0), dir)
        obj.rotateY(rand(0, tau))
        const f = size * rand(0.71, 1.06)
        obj.scale.set(f * rand(0.74, 1.22), f, f)
        obj.updateMatrix()
        const light = 0.45 + 0.65 * t + 0.55 * y + 0.25 * dir.x - 0.2 * dir.z
        const color = new T.Color().setHSL(
          hue - 0.032 * y + rand(-0.019, 0.019),
          rand(0.41, 0.64),
          0.346,
          T.SRGBColorSpace,
        )
        color.multiplyScalar(Math.max(0.19, light) * rand(0.65, 1.58))
        oak.push([obj.matrix.clone(), color, bounds])
      }
    }
  }
  function build(batches, materials) {
    const trunk = new T.CylinderGeometry(0.25, 1, 1, 7)
    batches.set(trunk, stems)
    materials.set(trunk, bark)
    for (const pieces of [oak, fir]) {
      const blade = surface(2, 2, (u, t) => [
        (u - 0.5) * (0.82 + 0.18 * t),
        t,
        0.21 * sin(PI * t) - 0.31 * (u - 0.5) ** 2,
      ])
      batches.set(blade, pieces)
      materials.set(blade, spray(pieces === fir, rand))
    }
  }
  return { tree, build }
}

// Continuous overlapping ridges take the place of the large angular shapes
// on the horizon. Farther slopes pick up more of the sky colour.
export function horizon(parent) {
  for (let i = 0; i < 2; i++) {
    const ridge = surface(384, 8, (u, t) => {
      const a = tau * u
      const height =
        8 +
        i * 5 +
        3 * sin(a * 11 + i) +
        2 * sin(a * 19 + i * 2) +
        1.1 * sin(a * 41) +
        0.43 * sin(a * 116)
      const r = 67 + i * 18 + 31 * t + 2 * cos(13 * a + 3 * t)
      return [r * cos(a), -2 + height * sin(PI * 0.74 * t), r * sin(a)]
    })
    const color = new T.Color(),
      colors = []
    const uv = ridge.attributes.uv
    for (let j = 0; j < uv.count; j++) {
      const t = uv.getY(j),
        u = uv.getX(j)
      color
        .setHex(i ? 0x859ca9 : 0x55786d)
        .multiplyScalar(0.58 + 0.4 * t + 0.08 * sin(213 * u))
      colors.push(color.r, color.g, color.b)
    }
    ridge.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    parent.add(
      new T.Mesh(
        ridge,
        new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
      ),
    )
  }
}
