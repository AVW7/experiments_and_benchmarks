import { groceryRuns } from './aisles.js'
import { registers, staffedZ } from './checkout.js'
export { registers }
// A cart follows the tangent of a rounded path. The handle and shopper trail its center.
export function circuit(x0, x1, z0, z1) {
  const r = (z1 - z0) / 2,
    mid = z0 + r,
    line = x1 - x0,
    bend = Math.PI * r,
    length = 2 * (line + bend)
  function pose(s, reverse = false) {
    let u = (((reverse ? -s : s) % length) + length) % length
    let x, z, yaw
    if (u < line) {
      x = x0 + u
      z = z0
      yaw = Math.PI / 2
    } else if (u < line + bend) {
      const a = (u - line) / r
      x = x1 + r * Math.sin(a)
      z = mid - r * Math.cos(a)
      yaw = Math.PI / 2 - a
    } else if (u < 2 * line + bend) {
      x = x1 - (u - line - bend)
      z = z1
      yaw = -Math.PI / 2
    } else {
      const a = (u - 2 * line - bend) / r
      x = x0 - r * Math.sin(a)
      z = mid + r * Math.cos(a)
      yaw = -Math.PI / 2 - a
    }
    if (reverse) yaw += Math.PI
    const distanceToTurn = Math.min(u % (line + bend), line - (u % (line + bend)))
    return { x, z, yaw, curve: Math.min(1, Math.max(0, 1 - distanceToTurn / 9)) }
  }
  return { pose, length }
}
// Transpose the same rounded path to follow long north/south aisles.
function vertical(x0, x1, z0, z1) {
  const run = circuit(z0, z1, x0, x1)
  return {
    length: run.length,
    pose(s, reverse) {
      const { x, z, yaw, curve } = run.pose(s, reverse)
      return { x: z, z: x, yaw: Math.PI / 2 - yaw, curve }
    },
  }
}
function checkout(x) {
  const outer = registers.indexOf(x) % 2 === 1
  const lane = outer
    ? vertical(x - 6, x + 11, staffedZ - 16, staffedZ + 14.5)
    : vertical(x - 18, x - 6, staffedZ - 16, staffedZ + 15)
  return { ...lane, registerStop: outer ? 14 : lane.length / 2 + 12 }
}
// One route per shopper. Keep the broad turns for carts, and let pedestrians
// use the smaller loops alongside service counters and between clothing racks.
const shelves = groceryRuns.map((r) => r.z).reverse()
const lanes = [595, ...shelves.map((z, i) => (z + shelves[i + 1]) / 2).slice(0, -1)]
export const itineraries = [
  ...[65, 202, 32, 153, 265, 108].map((start, i) => [
    circuit(665, i === 2 ? 773 : 774, lanes[i * 2], lanes[i * 2 + 1]),
    start,
    ![1, 5].includes(i),
  ]),
  [circuit(665, 771, lanes[12], lanes[13]), 175, true],
  [circuit(430, 636, 984, 1002), 100, true],
  [circuit(212, 329, 865, 877), 43, false],
  [circuit(221, 399, 662, 674), 105, true],
  [circuit(457, 618, 662, 674), 340, false],
  [circuit(690, 751, 965, 993), 154, true],
  [vertical(640, 655, 864, 899), 22, true],
  [vertical(793, 796, 619, 699), 55, false],
  [vertical(793, 796, 716, 834), 64, false],
  [circuit(667, 748, 580, 588), 196, true],
  [circuit(684, 734, 919, 925), 37, false],
  [circuit(752, 802, 919, 925), 82, false],
  [circuit(152, 249, 896, 915), 63, true],
  [vertical(358, 376, 969, 1029), 34, true],
  [circuit(283, 329, 960, 970), 39, false],
  [vertical(347, 357, 696, 849), 96, true],
  [vertical(180, 190, 689, 842), 117, true],
  [vertical(74, 92, 807, 879), 91, false],
  [circuit(412, 474, 743, 748), 28, false],
  [circuit(499, 623, 800, 807), 51, false],
  [circuit(417, 619, 887, 899), 151, false],
  [vertical(82, 102, 970, 1040), 63, true],
  [circuit(278, 333, 918, 934), 16, false],
  [vertical(641, 648, 609, 844), 51, false],
  ...registers.map((x, i) => [checkout(x), [54, 86, 24, 66][i], true]),
]

export function trip(i, path, start, withCart) {
  const stop = path.registerStop
  return {
    path,
    s: start,
    speed: 4,
    cruise: (withCart ? 4.84 : 5.85) * (1 + 0.09 * Math.sin(i * 31)),
    delay: 0,
    stop: stop === undefined ? start + 29 + i * 3.3 : stop + (start >= stop ? path.length : 0),
    reverse: stop === undefined && (i % 3 === 0 || i === 4),
  }
}

// Integrate distance first. Feet and wheels use actual travel, including when yielding.
export function advance(a, dt, player) {
  const { path, reverse } = a
  const now = path.pose(a.s, reverse)
  a.delay = Math.max(0, a.delay - dt)
  if (a.s >= a.stop && now.curve === 0) {
    const checkout = path.registerStop !== undefined
    a.delay = checkout ? 3.6 : 1.3 + (a.stop % 1.3)
    a.stop = checkout ? a.stop + path.length : a.s + 87 + Math.sin(a.s) * 29
  }
  let goal = a.delay > 0 ? 0 : a.cruise * (1 - 0.35 * now.curve)
  if (player) {
    const dx = player.x - now.x,
      dz = player.z - now.z,
      cs = Math.cos(now.yaw),
      sn = Math.sin(now.yaw)
    const ahead = dx * sn + dz * cs
    if (Math.abs(dx * cs - dz * sn) < 2.82 && ahead > 0 && ahead < 9) goal = 0
    for (const q of [1.4, 3.5, 5.4]) {
      const future = path.pose(a.s + q, reverse)
      if (Math.hypot(future.x - player.x, future.z - player.z) < 2.95) goal = 0
    }
  }
  a.speed += Math.max(-dt * 6, Math.min(dt * 3.4, goal - a.speed))
  const travel = a.speed * dt
  a.s += travel
  const pose = path.pose(a.s, reverse)
  const turn = pose.yaw - now.yaw
  return { pose, travel, deltaYaw: Math.atan2(Math.sin(turn), Math.cos(turn)) }
}
