import { outline } from './departments.js'
export function inside(x, z) {
  let ok = false
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [a, b] = outline[i],
      [c, d] = outline[j]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) ok = !ok
  }
  return ok
}
export function walkable(x, z, obstacles) {
  for (let a of [-2.6, 2.6]) for (let b of [-2.6, 2.6]) if (!inside(x + a, z + b)) return false
  if ((z > 1040 && x > 386 && x < 645) || (z > 1055 && Math.min(Math.abs(x - 362), Math.abs(x - 669)) > 9))
    return false
  for (let o of obstacles) {
    const dx = x - o.x,
      dz = z - o.z
    if (Math.abs(dx * o.c - dz * o.s) < o.w + 1.62 && Math.abs(dx * o.s + dz * o.c) < o.d + 1.62) return false
  }
  return true
}
export function closestFloor(x, z, obstacles, blocked = () => false) {
  const valid = (a, b) => walkable(a, b, obstacles) && !blocked(a, b)
  if (valid(x, z)) return { x, z }
  for (let r = 1; r < 80; r++)
    for (let i = 0; i < 32; i++) {
      let a = x + r * Math.cos((i * Math.PI) / 16),
        b = z + r * Math.sin((i * Math.PI) / 16)
      if (valid(a, b)) return { x: a, z: b }
    }
  return { x: 669, z: 1032 }
}
