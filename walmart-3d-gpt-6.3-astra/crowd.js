import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import motion from './assets/people/motion.json'
import { itineraries, registers, trip, advance } from './routes.js'
import { canvas, texture } from './graphics.js'

const modelFiles = import.meta.glob('./assets/people/*.{glb,webp}', {
  eager: true,
  query: '?url&inline',
  import: 'default',
})
const names = [
  'Male_Adult_03',
  'Female_Adult_03',
  'Male_Adult_08',
  'Female_Adult_01',
  'Male_Adult_16',
  'Male_Adult_17',
]
const V = T.Vector3,
  Q = T.Quaternion
function decode(data) {
  const bytes = atob(data),
    out = new Uint8Array(bytes.length)
  for (let i = 0; i < out.length; i++) out[i] = bytes.charCodeAt(i)
  return out.buffer
}
const clips = {}
for (const [name, c] of Object.entries(motion.clips)) {
  const b = decode(c.data),
    root = new Float32Array(b, 0, c.n * 3)
  const q = new Int16Array(b, root.byteLength, c.n * motion.qt.length * 4)
  const t = new Int8Array(b, root.byteLength + q.byteLength)
  clips[name] = { ...c, root, q, t, stride: root.at(-1) }
}
const quat = new Q(),
  blendQ = new Q()
function sample(bones, clip, phase, weight) {
  const f = (phase % 1) * (clip.n - 1),
    k = Math.floor(f),
    t = f - k
  const a = k * motion.qt.length * 4,
    b = a + motion.qt.length * 4
  for (let j = 0; j < motion.qt.length; j++) {
    const bone = bones[motion.qt[j]]
    quat
      .fromArray(clip.q, a + j * 4)
      .normalize()
      .slerp(blendQ.fromArray(clip.q, b + j * 4).normalize(), t)
    if (weight === 1) bone.quaternion.copy(quat)
    else bone.quaternion.slerp(quat, weight)
  }
  const rest = motion.skel[clip.g].t
  for (let j = 0; j < motion.tt.length; j++) {
    const i = motion.tt[j],
      p = bones[i].position
    for (let ax = 0; ax < 3; ax++) {
      const idx = (k * motion.tt.length + j) * 3 + ax
      const v =
        rest[3 * i + ax] + motion.tq * T.MathUtils.lerp(clip.t[idx], clip.t[idx + motion.tt.length * 3], t)
      p.setComponent(ax, T.MathUtils.lerp(p.getComponent(ax), v, weight))
    }
  }
  for (let i = 0; i < 3; i++) {
    const p = bones[0].position
    const v =
      T.MathUtils.lerp(clip.root[k * 3 + i], clip.root[k * 3 + i + 3], t) -
      (i === 2 ? clip.stride * (phase % 1) : 0)
    p.setComponent(i, T.MathUtils.lerp(p.getComponent(i), v, weight))
  }
}
async function model(name) {
  const get = (s) => modelFiles['./assets/people/' + name + s]
  const loader = new T.TextureLoader()
  async function tex(s) {
    if (!get(s)) return
    const map = await loader.loadAsync(get(s))
    map.colorSpace = T.SRGBColorSpace
    map.flipY = false
    map.wrapS = map.wrapT = T.RepeatWrapping
    return map
  }
  const [g, body, head, hair] = await Promise.all([
    new GLTFLoader().loadAsync(get('.glb')),
    tex('_body.webp'),
    tex('_head.webp'),
    tex('_hair.webp'),
  ])
  g.scene.traverse((obj) => {
    if (!obj.isSkinnedMesh) return
    obj.boundingSphere = new T.Sphere(new V(0, 1, 0), 1.25)
    if (obj.name.startsWith('hair')) {
      obj.material = new T.MeshLambertMaterial({ map: hair, alphaTest: 0.4, side: T.DoubleSide })
    } else {
      const m = new T.MeshPhongMaterial({ map: body, specular: 0x111111, shininess: 18 })
      m.onBeforeCompile = (s) => {
        s.uniforms.head = { value: head }
        s.vertexShader =
          'attribute vec4 _aux; varying float vHead;\n' +
          s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHead=_aux.x;')
        s.fragmentShader =
          'uniform sampler2D head; varying float vHead;\n' +
          s.fragmentShader.replace(
            '#include <map_fragment>',
            'diffuseColor*=vec4(mix(texture2D(map,vMapUv).rgb,texture2D(head,vMapUv).rgb,step(.75,vHead)),1.);',
          )
      }
      obj.material = m
    }
  })
  return g.scene
}
// All points in cart-local meters. Mesh parts sharing a surface are batched once.
function trolley() {
  const bucket = [],
    up = new V(0, 1, 0)
  function put(g, c) {
    g = g.index ? g.toNonIndexed() : g
    g.deleteAttribute('uv')
    let colors = new Float32Array(g.attributes.position.count * 3)
    const col = new T.Color(c)
    for (let i = 0; i < colors.length; i += 3) col.toArray(colors, i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    bucket.push(g)
  }
  const steel = '#a0adb9',
    blue = '#1058aa',
    ink = '#323947'
  function rail(a, b, d = 0.006, c = steel) {
    let p = new V(...a),
      v = new V(...b).sub(p)
    const geo = new T.CylinderGeometry(d, d, v.length(), 5, 1, true)
    geo.applyQuaternion(new Q().setFromUnitVectors(up, v.normalize()))
    geo.translate(...p.lerp(new V(...b), 0.5).toArray())
    put(geo, c)
  }
  function block(x, y, z, w, h, d, col) {
    put(new T.BoxGeometry(w, h, d).translate(x, y, z), col)
  }
  const wheels = []
  for (let s of [-1, 1]) {
    const x = 0.276 * s
    rail([x, 0.137, -0.364], [x, 0.137, 0.41], 0.016)
    rail([x, 0.14, -0.37], [x, 0.983, -0.51], 0.017)
    rail([x, 0.14, -0.32], [x, 0.445, 0.23], 0.014)
    rail([x, 0.44, -0.43], [x, 0.44, 0.422], 0.014)
    rail([x, 0.91, -0.46], [x, 0.85, 0.452], 0.017, blue)
    rail([x, 0.45, 0.422], [x, 0.85, 0.45], 0.01)
    for (let i = 0; i <= 15; i++) {
      const t = i / 15
      rail([x, 0.446, -0.41 + t * 0.83], [x, 0.897 - t * 0.05, -0.47 + t * 0.92], 0.0047)
      rail([-0.27, 0.442, -0.41 + t * 0.83], [0.27, 0.442, -0.41 + t * 0.83], 0.0047)
    }
    for (let i = 1; i < 5; i++) {
      const t = i / 5
      rail([x, 0.45 + 0.45 * t, -0.41 - 0.06 * t], [x, 0.45 + 0.4 * t, 0.42 + 0.03 * t])
      rail([-0.276, 0.45 + 0.4 * t, (0.42 + 0.03 * t) * s], [0.276, 0.45 + 0.4 * t, (0.42 + 0.03 * t) * s])
    }
    for (let z of [-0.36, 0.39]) {
      wheels.push([x, 0.066, z])
      block(x, 0.13, z, 0.09, 0.062, 0.06, steel)
    }
    for (let j = -5; j <= 5; j++) rail([0.052 * j, 0.45, 0.42 * s], [0.052 * j, 0.85, 0.45 * s], 0.0045)
    rail([-0.28, 0.85, 0.45 * s], [0.28, 0.85, 0.45 * s], 0.014, blue)
  }
  rail([-0.302, 0.982, -0.51], [0.302, 0.982, -0.51], 0.022, blue)
  block(0, 0.702, -0.327, 0.5, 0.027, 0.2, blue)
  block(0, 0.677, 0.453, 0.24, 0.108, 0.018, blue)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    rail(
      [0.017 * Math.cos(a), 0.676 + 0.017 * Math.sin(a), 0.466],
      [0.042 * Math.cos(a), 0.676 + 0.042 * Math.sin(a), 0.466],
      0.005,
      '#ffbd24',
    )
  }
  const group = new T.Group()
  group.add(
    new T.Mesh(
      mergeGeometries(bucket),
      new T.MeshPhongMaterial({ vertexColors: true, specular: 0x636978, shininess: 36 }),
    ),
  )
  const tire = new T.CylinderGeometry(0.065, 0.065, 0.046, 14).rotateZ(Math.PI / 2)
  const hub = new T.CylinderGeometry(0.033, 0.033, 0.053, 12).rotateZ(Math.PI / 2)
  for (let p of wheels) {
    let wheel = new T.Mesh(tire, new T.MeshLambertMaterial({ color: ink }))
    wheel.name = 'wheel'
    wheel.add(new T.Mesh(hub, new T.MeshLambertMaterial({ color: '#b6c4cf' })))
    const spoke = new T.Mesh(
      new T.BoxGeometry(0.057, 0.013, 0.085),
      new T.MeshLambertMaterial({ color: steel }),
    )
    wheel.add(spoke)
    wheel.position.set(...p)
    group.add(wheel)
  }
  return group
}
const world = new V(),
  tgt = new V(),
  elbow = new V(),
  axis = new V(),
  pole = new V(),
  spare = new V(),
  delta = new Q(),
  parentQ = new Q()
function aim(bone, child, end) {
  bone.getWorldPosition(world)
  child.getWorldPosition(axis).sub(world).normalize()
  pole.copy(end).sub(world).normalize()
  delta.setFromUnitVectors(axis, pole)
  bone.parent.getWorldQuaternion(parentQ)
  bone.quaternion.premultiply(parentQ.clone().invert().multiply(delta).multiply(parentQ))
  bone.updateWorldMatrix(false, true)
}
// Two-link shoulder and elbow solve, with a wrist offset for the palm.
function grip(bones, root, side) {
  const b = side > 0 ? 35 : 54,
    arm = bones[b],
    fore = bones[b + 1],
    hand = bones[b + 2]
  const A = fore.position.length() * root.scale.x,
    B = hand.position.length() * root.scale.x
  tgt.set(0.202 * side, 1.037, -0.57).applyMatrix4(root.matrixWorld)
  arm.getWorldPosition(world)
  const d = axis.copy(tgt).sub(world).length()
  axis.normalize()
  const along = Math.min(A, (d * d + A * A - B * B) / (2 * d)),
    reach = Math.sqrt(Math.max(0, A * A - along * along))
  pole.set(side * 0.39, -1, -0.9).applyQuaternion(root.quaternion)
  pole.addScaledVector(axis, -pole.dot(axis)).normalize()
  elbow.copy(world).addScaledVector(axis, along).addScaledVector(pole, reach)
  aim(arm, fore, elbow)
  aim(fore, hand, tgt)
  spare.set(side * 0.19, 1.004, -0.475).applyMatrix4(root.matrixWorld)
  aim(hand, bones[b + 9], spare)
  // Curl the fingertips just under the crossbar, keeping their lateral spacing.
  for (let k = b + 6; k <= b + 15; k += 3) {
    const mx = root.worldToLocal(bones[k].getWorldPosition(spare)).x
    spare.set(mx, 0.98, -0.477).applyMatrix4(root.matrixWorld)
    aim(bones[k], bones[k + 1], spare)
    spare.set(mx, 0.951, -0.515).applyMatrix4(root.matrixWorld)
    aim(bones[k + 1], bones[k + 2], spare)
  }
}
function contact() {
  const ctx = canvas(96, 96),
    g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  g.addColorStop(0, '#140d0bb3')
  g.addColorStop(0.43, '#17132261')
  g.addColorStop(1, '#15253200')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 96, 96)
  return new T.Mesh(
    new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: texture(ctx), transparent: true, depthWrite: false }),
  )
}
export async function crowd(scene, art) {
  const [models, cart, shade] = await Promise.all([Promise.all(names.map(model)), trolley(), contact()])
  const actors = []
  const maps = art.slice(0, 1).map((image) => {
    const t = new T.Texture(image)
    t.colorSpace = T.SRGBColorSpace
    t.needsUpdate = true
    return t
  })
  function actor(i, x, z, angle, withCart, path = null, start = 0) {
    const root = new T.Group(),
      id = i % models.length,
      person = clone(models[id]),
      g = names[id].startsWith('F') ? 'f' : 'm'
    const scale = 4.72 + 0.14 * Math.sin(i * 79)
    root.scale.setScalar(scale)
    root.position.set(x, 0, z)
    root.rotation.y = angle
    const offset = withCart ? -0.859 : 0
    person.position.z = offset
    let bones
    person.traverse((node) => {
      if (node.isSkinnedMesh) bones = node.skeleton.bones
    })
    root.add(person)
    const shadows = []
    for (let j = 0; j < 3; j++) {
      let shadow = shade.clone()
      root.add(shadow)
      shadows.push(shadow)
      shadow.scale.set(j ? 0.32 : 1.04, 1, j ? 0.49 : 1.15)
      shadow.position.set(0, 0.019, offset)
    }
    let trolley,
      wheels = []
    if (withCart) {
      trolley = cart.clone()
      wheels = trolley.children.filter((o) => o.name === 'wheel')
      root.add(trolley)
      let shadow = shade.clone()
      shadow.scale.set(1.18, 1, 1.7)
      shadow.position.y = 0.018
      root.add(shadow)
      for (let j = 0; j < (i % 5) + 2; j++) {
        let n = (i * 5 + j * 3) % 12,
          t = maps[0].clone()
        t.repeat.set(0.243, 0.242)
        t.offset.set((n % 4) / 4 + 0.003, 0.75 - Math.floor(n / 4) / 4 + 0.003)
        t.needsUpdate = true
        let item = new T.Mesh(
          new T.BoxGeometry(0.145, 0.24 + (j % 3) * 0.056, 0.18),
          new T.MeshLambertMaterial({ map: t }),
        )
        item.position.set(((j % 3) - 1) * 0.16, 0.58 + (j % 3) * 0.028, 0.25 - Math.floor(j / 3) * 0.24)
        item.rotation.x = 0.08 * Math.sin(j * 3 + i)
        trolley.add(item)
      }
    }
    scene.add(root)
    const walk = clips[g + (withCart ? '_walk_slow_01' : '_walk_neutral')],
      idle = clips[g + '_idle_neutral_01']
    actors.push({
      root,
      bones,
      person,
      wheels,
      shadows,
      walk,
      idle,
      path,
      withCart,
      scale,
      offset,
      ...(path ? trip(i, path, start, withCart) : { speed: 0 }),
      clock: i * 2.37,
      phase: 0.06 * i,
      idlePhase: 0.025 * i,
    })
  }
  itineraries.forEach(([path, start, cart], i) => actor(i, 0, 0, 0, cart, path, start))
  for (const x of registers) actor(actors.length, x + 5.6, 958, -Math.PI / 2, false)
  function move(dt, player) {
    for (const a of actors) {
      const { root, bones, shadows, walk, idle, path, withCart, scale } = a
      if (path) {
        const { pose, travel, deltaYaw } = advance(a, dt, player)
        a.phase += travel / (scale * walk.stride)
        root.position.set(pose.x, 0, pose.z)
        root.rotation.y = pose.yaw
        for (let wheel of a.wheels) {
          wheel.rotation.order = 'YXZ'
          const roll = travel / scale - wheel.position.x * deltaYaw
          if (travel > 0)
            wheel.rotation.y += 0.25 * (Math.atan2(wheel.position.z * deltaYaw, roll) - wheel.rotation.y)
          wheel.rotation.x += Math.hypot(roll, wheel.position.z * deltaYaw) / 0.065
        }
      }
      a.idlePhase += (dt * idle.fps) / (idle.n - 1)
      sample(bones, idle, a.idlePhase, 1)
      if (path) sample(bones, walk, a.phase, Math.min(1, a.speed / 2.6))
      a.clock += dt
      // The rig's local X points up and Z points right. Y would tip an ear
      // toward the shoulder instead of turning the face toward a shelf.
      if (path) {
        const idleWeight = 1 - Math.min(1, a.speed / 3)
        const glance = Math.sin(a.clock * 1.28) * (0.12 + 0.35 * idleWeight)
        bones[3].rotateX(glance * 0.32)
        bones[5].rotateX(glance)
        bones[5].rotateZ(0.055 * Math.sin(a.clock * 0.81) + 0.12 * idleWeight)
      } else {
        // Let the idle clip breathe while staff look down at the scanner.
        bones[5].rotateZ(0.16)
      }
      root.updateMatrixWorld(true)
      // Staff stay beside their register and alternate reaching along the belt.
      if (!path) {
        for (const side of [-1, 1]) {
          const b = side > 0 ? 35 : 54
          const phase = a.clock * 2.3 + side * 1.57
          tgt
            .set(
              side * 0.23 + 0.17 * Math.sin(phase),
              1.05 + 0.09 * Math.cos(phase),
              0.48 + 0.09 * Math.sin(phase),
            )
            .applyMatrix4(root.matrixWorld)
          aim(bones[b], bones[b + 1], tgt)
          aim(bones[b + 1], bones[b + 2], tgt)
        }
      }
      if (withCart) {
        grip(bones, root, 1)
        grip(bones, root, -1)
      }
      for (let j = 0; j < 2; j++) {
        const p = root.worldToLocal(bones[j ? 78 : 74].getWorldPosition(spare))
        shadows[j + 1].position.set(p.x, 0.023, p.z + 0.055)
      }
    }
  }
  function blocked(x, z) {
    return actors.some((a) => {
      let { position: p, rotation: r } = a.root
      const dx = x - p.x,
        dz = z - p.z
      if (Math.abs(dx) > 11 || Math.abs(dz) > 11) return false
      const forward = dx * Math.sin(r.y) + dz * Math.cos(r.y)
      return (
        Math.abs(dx * Math.cos(r.y) - dz * Math.sin(r.y)) < 2.35 &&
        forward < (a.withCart ? 3.2 : 2.05) &&
        forward > (a.withCart ? -6.6 : -2.05)
      )
    })
  }
  move(0)
  return { move, blocked, actors }
}
