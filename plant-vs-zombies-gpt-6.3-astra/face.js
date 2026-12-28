import {
  T,
  PI,
  tau,
  mat,
  mesh,
  orb,
  path,
  box,
  surface,
  organic,
  skin,
} from './art.js'
const { sin, cos, exp, pow, abs, hypot, sqrt } = Math
const sockets = [
  [-0.175, 0.012, 0.081, 0.219],
  [0.164, 0.054, 0.119, 0.201],
]
const gauss = (x) => exp(-x * x)
function smooth(a, b, x) {
  let u = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
// Cross sections through chin, mandible, cheekbones, temples, and crown.
// Each section gives elevation, half width, the front and the back.
const profile = [
  [-0.336, 0.001, 0.106, 0.105],
  [-0.326, 0.116, 0.202, 0.003],
  [-0.298, 0.177, 0.248, -0.064],
  [-0.259, 0.211, 0.272, -0.109],
  [-0.209, 0.227, 0.267, -0.16],
  [-0.158, 0.246, 0.281, -0.202],
  [-0.115, 0.292, 0.304, -0.247],
  [-0.049, 0.331, 0.302, -0.288],
  [0.057, 0.346, 0.291, -0.318],
  [0.159, 0.324, 0.271, -0.32],
  [0.244, 0.282, 0.238, -0.281],
  [0.317, 0.212, 0.173, -0.213],
  [0.359, 0.13, 0.104, -0.149],
  [0.381, 0.001, -0.024, -0.025],
]
let geo
function sculpt() {
  let shades = [],
    tex = []
  const g = surface(404, 214, (u, t) => {
    const f = t * (profile.length - 1),
      n = Math.min(f | 0, profile.length - 2),
      s = f - n
    function spline(i) {
      let b = profile[n][i],
        c = profile[n + 1][i],
        a = profile[Math.max(0, n - 1)][i],
        d = profile[Math.min(n + 2, profile.length - 1)][i]
      return (
        b +
        0.5 *
          s *
          (c - a + s * (2 * a - 5 * b + 4 * c - d + s * (3 * (b - c) + d - a)))
      )
    }
    let y = spline(0),
      w = spline(1),
      front = spline(2),
      rear = spline(3)
    let theta = tau * (u - 0.5),
      angle = theta - 0.554 * sin(theta),
      x = sin(angle) * w,
      z = cos(angle)
    z = rear + (front - rear) * (1 + z * (1 + 0.219 * sin(angle) ** 2)) * 0.5
    let tone = 1,
      r = 1,
      b = 1,
      green = 1
    if (abs(angle) < 1.57) {
      let relief = 0
      for (const [a, h, radius] of sockets) {
        const dx = x - a,
          dy = y - h,
          d = hypot(dx, dy * 0.954) / radius
        // Hollow eye socket with a raised supraorbital arch and lower lid.
        let depth = 1 - smooth(0.75, 1.135, d)
        relief -= depth * 0.116
        relief +=
          0.017 * gauss((d - 1.127) * 7) +
          0.025 * gauss((d - 1.26) * 4.2) * smooth(0, 0.098, dy)
        relief -= 0.006 * gauss((d - 1.305) * 16) * smooth(0.0, -0.074, dy)
        tone *=
          1 -
          0.79 * (1 - smooth(0.88, 1.15, d)) -
          0.19 * gauss((d - 1.295) * 13)
        if (a < 0) tone *= 1 - 0.44 * (1 - smooth(1.04, 1.31, d))
      }
      // Asymmetric forehead furrows and a sunken cheek under each eye.
      for (let j = 0; j < 3; j++) {
        let dy =
          y -
          (0.193 + j * 0.024 + 0.014 * sin(x * 30 + 1.2) + 0.014 * sin(x * 14))
        let mask = gauss((x + 0.046) / (0.086 - 0.009 * j))
        relief +=
          mask *
          (0.009 * gauss((dy - 0.009) / 0.008) - 0.009 * gauss(dy / 0.006))
        tone -= 0.29 * mask * gauss(dy / 0.007)
      }
      for (let d of [-1, 1]) {
        let dx = x - 0.032 * d + 0.36 * d * (y + 0.05),
          dy = y + 0.055 - 0.007 * d
        let nose = hypot(dx / 0.013, dy / 0.024)
        relief -= 0.053 * (1 - smooth(0.56, 1.21, nose))
        relief += 0.009 * gauss((nose - 1.31) * 2)
        tone *= 0.035 + 0.965 * smooth(0.75, 1.15, nose)
        if (nose < 1) {
          r *= 1.45
          green *= 0.41
          b *= 0.58
        }
        let line = abs(x) - 0.24 - (y + 0.14) * 0.32
        if (x * d > 0)
          relief -= 0.018 * gauss(line / 0.014) * gauss((y + 0.139) / 0.055)
      }
      // Recess a skewed rounded-rectangular oral cavity into the same skin.
      const mx = (x + 0.005) / 0.202,
        my = (y + 0.177 - 0.106 * x + 0.006 * sin(13 * x)) / 0.068
      let mouth = pow(mx ** 4 + my ** 4, 0.25),
        inner = 1 - smooth(0.828, 1.075, mouth)
      relief -= inner * 0.155
      relief += 0.021 * gauss((mouth - 1.125) * 6) * smooth(-0.12, -0.23, y)
      relief -= 0.011 * gauss((mouth - 1.57) * 9) * smooth(-0.12, -0.23, y)
      tone *= 1 - 0.944 * (1 - smooth(0.86, 1.05, mouth))
      let tint = 1 - smooth(0.91, 1.055, mouth)
      green *= 1 - 0.78 * tint
      r *= 1 + 0.66 * tint
      b *= 1 - 0.58 * tint
      relief += 0.011 * gauss((x - 0.04) / 0.14) * gauss((y + 0.294) / 0.029)
      z += relief * (1 - smooth(1.22, 1.57, abs(angle)))
    }
    shades.push(tone * r, tone * green, tone * b)
    tex.push(0.5 + angle * 0.77, (y + 0.34) * 2.59)
    return [x, y, z]
  })
  g.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(tex, 2))
  // Raise the mandible without breaking the skin at the cheeks.
  const jaw = g.attributes.position.clone()
  for (let i = 0; i < jaw.count; i++) {
    const amount =
      smooth(-0.138, -0.227, jaw.getY(i)) * smooth(-0.103, 0.16, jaw.getZ(i))
    jaw.setY(i, jaw.getY(i) + 0.051 * amount)
  }
  g.morphAttributes.position = [jaw]
  return g
}
const skinMat = organic(0x909560)
skinMat.vertexColors = true
skinMat.roughness = 0.49
const tooth = skin(0xffebb3, 0.29),
  gum = organic(0x74342c),
  tongue = organic(0x8e4a48)
const cornea = new T.MeshPhysicalMaterial({
  color: 0xffe7b6,
  roughness: 0.235,
  clearcoat: 1,
  clearcoatRoughness: 0.09,
})
const pupil = mat(0x0b0604, { roughness: 0.115 }),
  light = new T.MeshBasicMaterial({ color: 0xfffcf2 }),
  hair = mat(0x171108)
export function face(h, cone, lower) {
  geo ??= sculpt()
  const head = mesh(h, geo, skinMat)
  head.name = 'mask'
  for (let [x, y, r, z] of sockets) {
    let eyeball = orb(h, cornea, x, y, z, r, r, r * 0.946, 72)
    let dx = x < 0 ? -0.009 : 0.008,
      dy = x < 0 ? 0.011 : 0.008
    let front = z + 0.946 * sqrt(r * r - dx * dx - dy * dy)
    let radius = x < 0 ? 0.009 : 0.013
    orb(h, pupil, x + dx, y + dy, front, radius, radius, 0.004, 32)
    orb(h, light, x + dx + 0.004, y + dy + 0.004, front + 0.004, 0.0025)
    orb(
      h,
      light,
      x + 0.023,
      y + 0.029,
      z + 0.946 * sqrt(r * r - 0.023 ** 2 - 0.029 ** 2),
      0.005,
      0.008,
      0.002,
      20,
    )
  }
  orb(lower, tongue, -0.025, -0.235, 0.184, 0.134, 0.03, 0.047, 44)
  path(
    h,
    gum,
    [
      [-0.168, -0.13, 0.201],
      [-0.108, -0.114, 0.223],
      [0.04, -0.122, 0.24],
      [0.152, -0.124, 0.215],
    ],
    0.019,
  )
  path(
    lower,
    gum,
    [
      [-0.133, -0.233, 0.195],
      [-0.064, -0.244, 0.229],
      [0.059, -0.246, 0.227],
      [0.154, -0.227, 0.19],
    ],
    0.016,
  )
  for (let [x, y, z, w, l, a] of [
    [-0.154, -0.131, 0.211, 0.038, 0.035, 0.13],
    [-0.087, -0.143, 0.24, 0.066, 0.058, -0.09],
    [0.041, -0.146, 0.247, 0.047, 0.067, 0.27],
    [0.136, -0.126, 0.215, 0.042, 0.037, 0.095],
    [-0.121, -0.223, 0.216, 0.036, 0.051, -0.18],
    [0.098, -0.214, 0.222, 0.055, 0.058, -0.22],
  ]) {
    let t = box(y < -0.2 ? lower : h, tooth, x, y, z, w, l, 0.045, 0.011)
    t.rotation.z = a
    t.rotation.y = x * 1.9
  }
  // Wispy hairs taper toward the tips.
  for (let j = 0; j < 14; j++) {
    let a = j * 2.39996,
      top = j < 8,
      b = top ? 0.12 + 0.071 * sin(j * 8) : 0.31
    if (top && cone) continue
    let x = top ? b * sin(a) : Math.sign(sin(a)) * 0.302,
      y = top ? 0.327 : 0.122 + 0.075 * cos(a),
      z = top ? b * cos(a) - 0.022 : 0.041 * sin(j)
    let d = Math.sign(x),
      height = top ? 0.107 + 0.028 * sin(j) : 0.053
    let pts = [
      [x, y, z],
      [x + d * 0.024, y + height * 0.68, z + 0.011],
      [x + d * 0.064, y + height, z + 0.009],
      [x + d * 0.116, y + height + 0.034 * sin(a), z + 0.026],
    ]
    let o = path(h, hair, pts, 0.0034, 16, 6),
      p = o.geometry.attributes.position,
      curve = o.geometry.parameters.path
    for (let k = 0; k < p.count; k++) {
      let t = Math.floor(k / 7) / 16,
        q = curve.getPointAt(t),
        fall = 1 - 0.947 * t * t
      p.setXYZ(
        k,
        q.x + fall * (p.getX(k) - q.x),
        q.y + fall * (p.getY(k) - q.y),
        q.z + fall * (p.getZ(k) - q.z),
      )
    }
  }
}
