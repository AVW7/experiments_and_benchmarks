import { T, PI, box, group, mat, ring, cyl, mesh, batch } from './art.js'
import { masonry, finish } from './finishes.js'

// The gable facing the player is the back of the house across the fence.
export function cottageDetail(parent, x, z, w, h, d, pitch) {
  const root = group(parent, x, 0, z)
  const front = group(root, 0, 0, d / 2)
  const rise = w * 0.5 * Math.tan(pitch),
    peak = h + rise
  const clapboard = masonry('white_plaster_02', 2.4, 0xf6d6ad, 0.51)
  const trim = masonry('white_plaster_02', 1.42, 0xfff6de, 0.32)
  const wood = finish('oak', 0.9, 0x846651),
    shutters = mat(0x345754)
  const slate = masonry('concrete_wall_008', 0.9, 0x525565, 0.8)
  const seam = mat(0x544c47),
    black = mat(0x25272b)
  const pane = mat(0x5b7988, {
    metalness: 0.66,
    roughness: 0.18,
    envMapIntensity: 2.35,
  })
  // Horizontal siding with overlapping lower edges.
  box(root, clapboard, 0, h * 0.5 - 0.1, 0, w, h, d)
  for (let i = 0; i * 0.156 < peak - 0.15; i++) {
    const y = i * 0.156,
      span = w - (2 * Math.max(0, y - h + 0.12)) / Math.tan(pitch)
    if (span < 0.1) break
    for (const sign of [-1, 1]) {
      box(
        root,
        clapboard,
        0,
        y,
        sign * (d * 0.5 + 0.017),
        span,
        0.159,
        0.045,
      ).rotation.x = -sign * 0.113
      box(
        root,
        wood,
        0,
        y - 0.075,
        sign * (d * 0.5 + 0.046),
        span,
        0.009,
        0.006,
      )
    }
  }
  for (const sign of [-1, 1]) {
    box(front, trim, sign * (w / 2 - 0.05), h / 2, 0, 0.15, h, 0.19)
    const side = group(root, sign * w * 0.25, h - 0.05 + rise * 0.5, 0)
    side.rotation.z = -sign * pitch
    const length = (w * 0.5) / Math.cos(pitch) + 0.37
    box(side, trim, sign * 0.16, 0, 0, length, 0.174, d + 0.65)
    box(side, slate, sign * 0.16, 0.112, 0, length, 0.082, d + 0.72)
    box(side, seam, sign * 0.16, -0.115, d / 2 + 0.112, length, 0.084, 0.145)
    box(side, trim, sign * 0.16, -0.025, d / 2 + 0.341, length, 0.145, 0.046)
    for (let i = 0; i < length - 0.16; i += 0.17)
      box(
        side,
        slate,
        sign * (i - (length / 2 - 0.26)),
        0.159,
        0,
        0.177,
        0.017,
        d + 0.731,
      ).rotation.z = -0.058 * sign
    for (const y of [1.34, 3.47]) {
      const window = group(front, sign * w * 0.3, y, 0.093)
      box(window, seam, 0, 0, 0, 1.55, 1.66, 0.084)
      box(window, trim, 0, 0, 0.045, 1.52, 1.6, 0.073)
      box(window, pane, 0, 0, 0.086, 1.326, 1.413, 0.032)
      for (const k of [-1, 1]) {
        box(window, trim, k * 0.222, 0, 0.118, 0.027, 1.41, 0.032)
        box(window, trim, 0, k * 0.361, 0.119, 1.36, 0.026, 0.026)
        box(window, trim, 0, k * 0.81, 0.087, 1.71, 0.091, 0.207)
        const panel = group(window, 0.961 * k, 0, 0.044)
        box(panel, shutters, 0, 0, 0, 0.347, 1.48, 0.067)
        for (let j = 0; j < 15; j++)
          box(
            panel,
            shutters,
            0,
            j * 0.083 - 0.577,
            0.058,
            0.26,
            0.064,
            0.043,
          ).rotation.x = -0.53
        for (const q of [-1, 1])
          box(panel, black, 0.115 * k, q * 0.54, 0.063, 0.09, 0.036, 0.013)
      }
      box(window, trim, 0, 0, 0.126, 1.36, 0.065, 0.043)
      box(window, trim, 0, 0.882, 0.122, 1.81, 0.058, 0.264)
      box(window, wood, 0, -0.914, 0.099, 1.67, 0.046, 0.212)
    }
    for (const y of [1.36, 3.45])
      box(root, pane, sign * (w / 2 + 0.014), y, 0, 0.043, 1.35, 1.74)
    box(root, trim, sign * (w / 2 + 0.198), h - 0.21, 0, 0.194, 0.125, d + 0.72)
  }
  cyl(root, slate, 0, peak + 0.068, 0, 0.119, d + 0.82, 0.119, 14).rotation.x =
    PI / 2
  // Louvered attic vent, framed with concentric painted trim.
  const vent = group(front, 0, h + 0.35, 0.105)
  cyl(vent, black, 0, 0, 0, 0.349, 0.071, 0.349, 48).rotation.x = PI / 2
  for (let j = -4; j <= 4; j++) {
    const y = j * 0.064
    box(
      vent,
      trim,
      0,
      y,
      0.045,
      2 * Math.sqrt(0.32 ** 2 - y * y),
      0.037,
      0.063,
    ).rotation.x = -0.51
  }
  for (const [r, t] of [
    [0.35, 0.052],
    [0.311, 0.023],
    [0.405, 0.015],
  ])
    ring(vent, trim, 0, 0, 0.055, r, t)
  // Staggered courses and flue caps read above the ridge from ground level.
  const stack = group(root, w * 0.26, peak - 0.88, 1)
  const bricks = [0x8d4434, 0xb05c42, 0xa54d32, 0x954938].map((c) =>
    masonry('concrete_wall_008', 0.76, c, 0.8),
  )
  box(stack, 0x9f8676, 0, 0.59, 0, 0.7, 1.22, 0.72)
  for (let j = 0; j < 13; j++) {
    const n = j % 2 ? 4 : 3
    for (let k = 0; k < n; k++) {
      const width = n === 4 && (k === 0 || k === 3) ? 0.12 : 0.24
      const a = n === 3 ? (k - 1) * 0.24 : [-0.3, -0.12, 0.12, 0.3][k]
      for (let sign of [-1, 1]) {
        const b = bricks[(k + 3 * j + Math.floor(j / 3)) % 4]
        box(stack, b, a, 0.096 * j, sign * 0.365, width - 0.009, 0.086, 0.042)
        box(stack, b, sign * 0.349, 0.096 * j, a, 0.034, 0.086, width - 0.009)
      }
    }
  }
  box(stack, seam, 0, 1.24, 0, 0.87, 0.091, 0.91)
  box(stack, slate, 0, 1.32, 0, 0.915, 0.095, 0.945)
  for (const k of [-1, 1]) {
    cyl(stack, bricks[1], k * 0.19, 1.498, 0, 0.123, 0.27, 0.143)
    cyl(stack, black, k * 0.19, 1.638, 0, 0.151, 0.047)
  }
  box(root, wood, 0, 1.02, -d / 2 - 0.06, 1.05, 2.15, 0.087)
  batch(root)
  root.traverse((o) => {
    o.castShadow = o.receiveShadow = false
  })
  return root
}
