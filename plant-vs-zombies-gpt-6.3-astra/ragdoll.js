import {
  World,
  Vec3,
  Body,
  Plane,
  Sphere,
  Box,
  ConeTwistConstraint,
} from 'cannon-es'
import { v, T } from './art.js'

const vector = ({ x, y, z }) => new Vec3(x, y, z)
// Snapshot the animated rig in world space. Keep the ragdoll separate from
// gameplay so falling bodies can't push a live enemy into another lane.
export function collapse(root, enemy, land) {
  const world = new World({ gravity: new Vec3(0, -9.81, 0) })
  world.solver.iterations = 14
  world.defaultContactMaterial.friction = 0.64
  world.defaultContactMaterial.restitution = 0.14
  const ground = new Body({
    shape: new Plane(),
    position: new Vec3(0, 0.035, 0),
  })
  ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0)
  world.addBody(ground)
  const parts = [],
    clock = 1 / 120,
    origin = root.position.clone()
  root.updateMatrixWorld(true)
  const blast = enemy.source === 'blast',
    mower = enemy.source === 'mower'
  const d = Math.hypot(enemy.dx, enemy.dz),
    a = Math.atan2(enemy.dz, enemy.dx || 0.01)
  const dirX = Math.cos(a),
    dirZ = Math.sin(a)
  const side = Math.sin(enemy.step * 2.5 + enemy.r) * 0.45
  const speed = blast ? 3.65 - 0.85 * d : mower ? 3.25 : 0.63
  const lift = blast ? 4.95 - 1.05 * d : mower ? 2.3 : 0
  const box = (x, y, z) => new Box(new Vec3(x, y, z))
  function part(node, mass, shape, center, boost = 1) {
    const position = vector(node.localToWorld(center.clone()))
    const body = new Body({
      mass,
      position,
      shape,
      angularDamping: 0.62,
      linearDamping: 0.21,
      collisionFilterGroup: 2,
      collisionFilterMask: 1,
    })
    body.quaternion.copy(node.getWorldQuaternion(new T.Quaternion()))
    body.velocity.set(
      dirX * speed * boost,
      lift * boost,
      dirZ * speed * boost + side,
    )
    body.angularVelocity.set(
      dirZ * 2 + side,
      side * 3,
      -dirX * boost * (blast ? 4 : 1.7),
    )
    world.addBody(body)
    parts.push({ body, node, center })
    return body
  }
  function joint(parent, child, node, angle, twist, local = v()) {
    const p = vector(node.localToWorld(local))
    world.addConstraint(
      new ConeTwistConstraint(parent, child, {
        pivotA: parent.pointToLocalFrame(p),
        pivotB: child.pointToLocalFrame(p),
        axisA: new Vec3(0, 1, 0),
        axisB: new Vec3(0, 1, 0),
        angle,
        twistAngle: twist,
        collideConnected: false,
      }),
    )
  }
  const torso = part(root.torso, 24, box(0.19, 0.29, 0.145), v())
  const head = part(
    root.head,
    8,
    new Sphere(0.307),
    v(0, 0.018, 0.012),
    mower ? 0.4 : 1.45,
  )
  joint(torso, head, root.head, 1.02, 0.65, v(0, -0.225, -0.082))
  const cone = root.head.getObjectByName('cone')
  if (cone) {
    const hat = part(cone, 0.55, box(0.25, 0.034, 0.25), v(), 1.66)
    hat.addShape(new Sphere(0.116), new Vec3(0, 0.36, 0))
    hat.angularVelocity.set(5, 3, 9)
  }
  for (let j = 0; j < 2; j++) {
    const sign = j ? 1 : -1,
      arm = root.arms[j],
      fore = arm.getObjectByName('elbow')
    const upper = part(arm, 2.5, box(0.077, 0.146, 0.079), v(0, -0.145, 0))
    const hand = part(fore, 1.9, box(0.063, 0.23, 0.067), v(0, -0.23, 0), 0.68)
    hand.velocity.z += sign * (blast ? 2.6 : 1.3)
    joint(torso, upper, arm, 1.84, 1.28)
    joint(upper, hand, fore, 1.24, 0.51)
    const leg = root.legs[j],
      knee = leg.getObjectByName('knee')
    const thigh = part(
      leg,
      6,
      box(0.093, 0.15, 0.095),
      v(0, -0.15, 0),
      mower ? 1.6 : 0.71,
    )
    const shin = part(
      knee,
      4,
      box(0.083, 0.141, 0.08),
      v(0, -0.15, 0),
      mower ? 1.9 : 0.32,
    )
    shin.addShape(box(0.11, 0.077, 0.194), new Vec3(0, -0.169, 0.061))
    shin.velocity.z += sign * 0.45
    joint(torso, thigh, leg, 1.34, 0.54)
    joint(thigh, shin, knee, 0.96, 0.24)
  }
  for (const b of [torso, head])
    b.addEventListener('collide', ({ body }) => {
      if (body === ground) land(enemy, b.position.x, b.position.z)
    })
  // Flatten only after recording all joint frames. The old contact shadow
  // stays behind at the feet if kept, so replace it with real cast shadows.
  for (const { node } of parts) root.attach(node)
  for (const child of [...root.children])
    if (!parts.some((p) => p.node === child)) root.remove(child)
  let ticks = 0
  const offset = v()
  return () => {
    const target = Math.floor(enemy.death / clock)
    while (ticks < target) {
      world.step(clock)
      ticks++
    }
    const sink =
      0.83 *
      T.MathUtils.smoothstep(enemy.death, enemy.lifetime - 0.48, enemy.lifetime)
    for (const { body, node, center } of parts) {
      node.quaternion.copy(body.quaternion)
      node.position
        .copy(body.position)
        .sub(origin)
        .sub(offset.copy(center).applyQuaternion(node.quaternion))
      node.position.y -= sink
    }
  }
}
