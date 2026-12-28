import {
  bake,
  noise,
  cell,
  random,
  bell,
  smooth,
  tau,
  clamp,
} from './material-map.js'
const { abs, min, max, floor, cos, sin, exp, hypot, PI } = Math
bake('lamina', 1024, 1536, (u, t) => {
  let x = abs(u * 2 - 1),
    side = u < 0.5 ? 0 : 1,
    grain = random() - 0.5
  let m = noise(u, t, 8, 14),
    p = noise(u, t, 29, 40),
    fine = noise(u, t, 171, 248)
  let w = 0.014 * (1.2 - 0.88 * t),
    rib = bell(x / w)
  // A branch leaves the midrib, bends toward the apex and divides twice.
  let a =
    t -
    0.162 * x * (1.24 - 0.54 * t) -
    0.033 * x * x +
    0.008 * p +
    0.0015 * fine +
    0.026 * side
  let phase = a * 9.2 + 0.087 * sin(14 * a + side) + 0.074 * sin(22 * a + 5 * x)
  let d = abs(phase - Math.round(phase))
  let vein = bell(d / (0.024 - 0.013 * x)) * (1 - 0.62 * x)
  let fork = bell((d - 0.42 * x) / 0.011) * smooth(x * 8) * (1 - x)
  let twig = bell(
    18 * sin(PI * (5.12 * phase + x * 3.7 + 0.34 * sin(x * 14) + 0.28 * p)),
  )
  let [, gap, shade] = cell(u * 29 + m, t * 52 + 1.3 * p)
  let [, fineGap] = cell(u * 109 + 1.1 * p, t * 160 + 1.1 * fine)
  let cap = bell(gap * 12) + 0.53 * bell(fineGap * 8)
  let chlorophyll =
    1 +
    0.23 * m +
    0.11 * p +
    0.13 * fine +
    0.088 * (shade - 0.5) +
    0.055 * grain
  let spotted = smooth((noise(u, t, 70, 96) + p * 0.52 - 0.46) * 10)
  let edge = smooth((x - 0.93) * 14)
  let light =
    1.09 * rib +
    0.86 * vein +
    0.47 * fork +
    0.228 * twig +
    0.315 * cap +
    0.25 * edge
  let base = chlorophyll * (0.78 + 0.22 * sin(2.35 * t))
  return [
    66 * base + light * 103 + spotted * 41,
    143 * base + light * 70 - spotted * 27,
    24 * base + light * 39,
    3.9 * rib +
      1.13 * vein +
      0.49 * fork +
      0.28 * twig +
      0.34 * cap +
      0.39 * fine +
      0.7 * p +
      0.128 * grain -
      0.18 * spotted,
    0.42 + 0.14 * m + 0.125 * fine + 0.08 * light + 0.13 * spotted,
  ]
})
bake('ray', 640, 1280, (u, t) => {
  let m = noise(u, t, 8, 9),
    n = noise(u, t, 65, 19),
    grain = random() - 0.5
  let x =
    u + 0.014 * sin(6 * t + u * 11) + 0.004 * noise(u, t, 10, 7) + 0.001 * n
  let fold = sin(tau * (x * 8 + 0.13 * sin(12 * x)))
  let fibre = noise(x, t, 185, 14) + 0.53 * noise(x, t, 337, 55)
  let vein = bell(7 * sin(PI * (x * 17 + 0.2 * fold)))
  let flare = smooth((t - 0.15) * 1.6 + 0.2 * n + 0.16 * fold)
  let streak = smooth((1 - t - 0.21 * flare + fibre * 0.21 - 0.21) * 2.4)
  let stripe = noise(x, t, 84, 6) + 0.57 * noise(x, t, 197, 9)
  let bruise = smooth((noise(u, t, 58, 94) + 0.52 * m - 0.49) * 9)
  let tone =
    16 * m +
    4 * fold +
    21 * fibre +
    13 * n +
    15 * grain -
    26 * vein +
    17 * stripe -
    28 * bruise
  return [
    247 + tone * 0.67 - 30 * streak,
    124 + 77 * flare + tone - 48 * streak,
    2 + 19 * flare + tone * 0.45,
    0.42 * fold +
      0.42 * vein +
      0.69 * fibre +
      0.28 * grain +
      0.18 * n +
      0.52 * stripe,
    0.54 + fibre * 0.15 + n * 0.15,
  ]
})
bake(
  'cuticle',
  2048,
  1152,
  (u, t) => {
    // Cylindrical projection across the entire fruit including the rolled rim.
    let x = u * 2 * PI,
      s = sin(x),
      c = cos(x)
    let m = noise(c * 0.41 + t, s * 0.41 + t * 2, 9),
      n = noise(c * 0.5 + t, s * 0.5 - t, 39)
    let grain = random() - 0.5
    let [r, gap, q] = cell(u * 287 + 0.42 * n, t * 171 + 0.37 * m)
    let freckle = bell(r * 5.5) * smooth((q - 0.895) * 16)
    let speck = bell(r * 4.9) * smooth((0.046 - q) * 33)
    let pores = bell(gap * 13)
    let streak = noise(u, t, 138, 14) * smooth((t - 0.45) * 4)
    let [lent, _, id] = cell(99 * u + 0.3 * m, 55 * t + 0.28 * n)
    let dot = bell(lent * 6) * smooth((id - 0.88) * 14)
    let blush =
      bell((u - 0.61) / 0.085) * bell((t - 0.375) / 0.072) +
      bell((u - 0.39) / 0.085) * bell((t - 0.375) / 0.072)
    let v =
      29 * m +
      17 * n +
      17 * grain -
      11 * pores +
      18 * (q - 0.5) +
      23 * streak +
      dot * 42
    return [
      143 + v + freckle * 86 - 61 * speck + 31 * blush,
      204 + 0.72 * v + 34 * freckle - 81 * speck - 14 * blush,
      22 + 0.76 * v + 84 * freckle + 8 * speck + dot * 58,
      0.225 * q -
        0.214 * pores +
        0.51 * n +
        0.38 * m +
        0.197 * grain +
        0.3 * freckle -
        0.36 * speck +
        0.47 * streak +
        0.42 * dot,
      0.324 + m * 0.19 + 0.13 * grain + 0.11 * pores + 0.16 * speck,
    ]
  },
  true,
)
