export function parkedCarts({ add, footprint, ctx }) {
  const steel = '#9da9b6',
    rubber = '#1a2732',
    blue = '#0056b4'
  // Local forward direction is +z.
  function local(x, z, r) {
    const co = Math.cos(r),
      si = Math.sin(r)
    return function (type, a, h, b, w, H, d, col, roll = 0, side = false) {
      add(
        type,
        x + a * co + b * si,
        h,
        z + b * co - a * si,
        w,
        H,
        d,
        col,
        r + (side ? Math.PI / 2 : 0),
        undefined,
        roll,
      )
    }
  }
  function shadow(x, z, size) {
    const g = ctx.createRadialGradient(x, z, 0, x, z, size)
    g.addColorStop(0, '#1815227d')
    g.addColorStop(1, '#231a1900')
    ctx.fillStyle = g
    ctx.fillRect(x - size, z - size, size * 2, size * 2)
  }
  function cart(x, z, r) {
    const p = local(x, z, r)
    shadow(x, z, 4.6)
    for (let s of [-1, 1]) {
      for (let a of [-1.75, 1.8]) {
        p('round', 1.27 * s, 0.4, a, 0.29, 0.81, 0.81, rubber)
        p('box', 1.27 * s, 0.83, a, 0.14, 0.67, 0.32, steel)
      }
      p('box', 1.27 * s, 1.08, 0, 0.16, 0.2, 4.1, steel)
      p('box', 1.28 * s, 2.88, -1.98, 0.15, 3.9, 0.15, steel, 0.12, true)
      p('box', 1.28 * s, 3.1, 2, 0.12, 2.43, 0.12, steel)
      for (let i = 0; i < 5; i++) {
        p('box', 1.3 * s, 2.04 + i * 0.55, 0, 0.095, 0.105, 4.2, i === 4 ? blue : steel)
        p('box', 0, 2.04 + i * 0.55, 2 * s, 2.65, 0.105, 0.095, i === 4 ? blue : steel)
      }
      for (let i = -4; i <= 4; i++) p('box', 1.3 * s, 3.13, i * 0.45, 0.075, 2.2, 0.075, steel)
      for (let i = -3; i <= 3; i++) p('box', i * 0.37, 3.13, 2 * s, 0.075, 2.2, 0.075, steel)
    }
    p('box', 0, 2, 0, 2.65, 0.16, 4.1, steel)
    p('box', 0, 4.81, -2.23, 2.96, 0.26, 0.26, blue)
  }
  for (let x of [332, 701, 715, 729]) {
    footprint(x, 1034, 9, 15)
    for (let s of [-2, 2]) for (let j = 0; j < 5; j++) cart(x + s, 1029 + j * 2.65, Math.PI)
  }
}
