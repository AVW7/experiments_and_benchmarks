import { grove, horizon } from './treeline.js'
import { cottageDetail } from './cottage.js'
import { T, PI, box, mesh, geo } from './art.js'

// The detailed house only had its lawn-facing roof slope. Close the gable
// and the street-facing end without repeating the high-detail roof tiles.
export function backOfHouse(h, plaster, trim) {
  box(h, plaster, -5.74, 1.49, 0, 3.8, 3.2, 9.5)
  const ends = []
  for (const z of [-4.75, 4.75])
    ends.push(-7.64, 3.09, z, 0, 3.09, z, -3.82, 5.8, z)
  mesh(
    h,
    geo(ends, [0, 2, 1, 3, 4, 5], [0, 0, 5, 0, 2.5, 2, 0, 0, 5, 0, 2.5, 2]),
    plaster,
  )
  // Continue the existing pitch, with a white fascia and lapped courses.
  const slope = new T.Group()
  h.add(slope)
  slope.position.set(-3.82, 5.68, 0)
  slope.rotation.z = 0.58
  box(slope, trim, -2.45, 0, 0, 4.91, 0.21, 9.76)
  for (let i = 0; i < 12; i++)
    box(
      slope,
      [0xb84c29, 0xbc512b, 0xbd4923][i % 3],
      -0.21 - i * 0.407,
      0.14,
      0,
      0.427,
      0.085,
      9.76,
    ).rotation.z = -0.07
  box(h, 0x9b3921, -3.82, 5.86, 0, 0.29, 0.14, 9.83)
  box(h, 0x99533c, -5.46, 5.2, -2.38, 0.74, 2.17, 0.83)
  box(h, 0x533b31, -5.46, 6.3, -2.38, 0.88, 0.18, 0.96)
  for (const z of [-2.85, 0, 2.85]) {
    box(h, trim, -7.66, 1.58, z, 0.096, 1.43, 1.43)
    box(h, 0x3c5360, -7.72, 1.58, z, 0.04, 1.28, 1.28)
    box(h, trim, -7.75, 1.58, z, 0.052, 1.3, 0.053)
    box(h, trim, -7.75, 1.58, z, 0.052, 0.053, 1.3)
  }
  for (const d of [-1, 1]) {
    for (const x of [-5.87, -1.76, -3.82]) {
      const y = x === -3.82 ? 3.82 : 1.62
      box(h, trim, x, y, 4.775 * d, 1.17, 1.35, 0.08)
      box(h, 0x364856, x, y, 4.83 * d, 1.03, 1.21, 0.04)
      box(h, trim, x, y, 4.86 * d, 0.051, 1.23, 0.052)
      box(h, trim, x, y, 4.86 * d, 1.04, 0.05, 0.052)
      box(h, trim, x, y - 0.7, 4.83 * d, 1.27, 0.1, 0.21)
    }
  }
}

// One instance batch per primitive. Only the original yard casts shadow maps.
// Use a separate seed so edits outside the fence never reshuffle the lawn.
export function neighborhood(parent) {
  let seed = 317
  const rand = (a = 0, b = 1) =>
    a +
    (b - a) *
      ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  const pick = (list) => list[Math.floor(rand(0, list.length))]
  const { sin, cos, abs } = Math
  const bunch = new T.Group()
  bunch.name = 'neighborhood'
  parent.add(bunch)
  const cube = new T.BoxGeometry(),
    crown = new T.IcosahedronGeometry(1),
    cone = new T.ConeGeometry(1, 1, 7),
    wheel = new T.CylinderGeometry(1, 1, 1, 10),
    disk = new T.CircleGeometry(1, 10)
  const gable = new T.BufferGeometry()
  gable.setAttribute(
    'position',
    new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, 1, 0], 3),
  )
  gable.computeVertexNormals()
  const details = new T.Group(),
    trees = grove(),
    materials = new Map()
  details.name = 'treeline'
  parent.add(details)
  const batches = new Map(),
    o = new T.Object3D()
  let neighbor
  let ox = 0,
    oz = 0,
    angle = 0,
    obstacle = null
  function frame(x = 0, z = 0, a = 0) {
    ox = x
    oz = z
    angle = a
  }
  function add(shape, color, x, y, z, w, h, d, rx = 0, rz = 0, turn = 0) {
    o.position.set(
      ox + x * cos(angle) + z * sin(angle),
      y,
      oz + z * cos(angle) - x * sin(angle),
    )
    o.rotation.set(rx, angle + turn, rz, 'YXZ')
    o.scale.set(w, h, d)
    o.updateMatrix()
    if (!batches.has(shape)) batches.set(shape, [])
    batches.get(shape).push([o.matrix.clone(), color, obstacle])
  }
  const block = (...args) => add(cube, ...args)
  const leaf = [0x527a34, 0x7a973a, 0x496829, 0x2c673a, 0x668534, 0x88a647]
  const grass = [0x76954a, 0x73904c, 0x688a40, 0x80a054, 0x7b9542]
  const pavement = 0xb4a387,
    curb = 0xd4cbb8,
    road = 0x53545a,
    wood = 0x7c5132
  function shade(x, z, w, d, level = -0.089) {
    add(disk, 0x405e2b, x, level, z, w, d, 1, -PI / 2)
  }
  function tree(x, z, s, pine = false) {
    obstacle = [x, z, s * 1.14, s * 0.46]
    shade(x - 0.28 * s, z + 0.16 * s, 0.61 * s, 0.39 * s)
    // Preserve the neighbourhood seed as the closest crowns change resolution.
    if (z < 0 && z > -24 && Math.abs(x) < 15) {
      if (!pine) for (let i = 0; i < 4; i++) pick(leaf)
      trees.tree(obstacle, s, pine)
      obstacle = null
      return
    }
    block(wood, x, 0.22 * s - 0.1, z, 0.073 * s, 0.51 * s, 0.073 * s)
    if (pine) {
      for (let j = 0; j < 3; j++)
        add(
          cone,
          [0x204932, 0x2e5b3f, 0x417242][j],
          x,
          s * (0.38 + j * 0.22),
          z,
          s * (0.36 - 0.068 * j),
          s * 0.59,
          s * (0.36 - 0.068 * j),
        )
    } else {
      const c = pick(leaf)
      for (let j = 0; j < 4; j++) {
        const a = 2.1 * j + x
        add(
          crown,
          j === 3 ? c : pick([c, c, 0x4c772d]),
          x + (j === 3 ? 0 : 0.2 * s * cos(a)),
          s * (j === 3 ? 0.8 : 0.57),
          z + (j === 3 ? 0 : 0.18 * s * sin(a)),
          s * 0.34,
          s * 0.37,
          s * 0.34,
          0.24,
          j * 0.94,
          a,
        )
      }
    }
    obstacle = null
  }
  function hedge(x, z, n) {
    for (let i = 0; i < n; i++)
      add(
        crown,
        pick(leaf),
        x,
        0.36,
        z + i * 0.93,
        0.64,
        rand(0.68, 0.95),
        0.84,
        0,
        0.12,
        i,
      )
  }
  function cottage(x, z, face) {
    frame(x, z, face > 0 ? 0 : PI)
    const w = rand(6.1, 8.1),
      h = pick([2.86, 3.2, 3.4, 4.98]),
      d = rand(5.2, 6.8)
    const wall = pick([
      0xecd497, 0xc5d5bf, 0xdfb999, 0xf4e7cc, 0x9eafb0, 0xe0c492,
    ])
    const roof = pick([
      0x9d452d, 0x475057, 0x70443c, 0x475665, 0x995d45, 0x676558,
    ])
    const pitch = rand(0.36, 0.56),
      rise = w * 0.5 * Math.tan(pitch)
    const win = 0x354856,
      ivory = 0xfff3da
    obstacle = [x, z, h + rise + 0.25, 4.4]
    block(
      0x435b2e,
      -face * 1.08,
      -0.087,
      face * 0.52,
      w + 2.42,
      0.009,
      d + 1.32,
    )
    if (x === 0 && z < 0 && z > -25) {
      neighbor = cottageDetail(details, x, z, w, h, d, pitch)
      pick(leaf)
      pick(leaf)
      obstacle = null
      frame()
      return
    }
    block(wall, 0, h * 0.5 - 0.1, 0, w, h, d)
    block(0x988576, 0, 0.04, 0, w + 0.09, 0.27, d + 0.07)
    for (const sign of [-1, 1]) {
      add(
        gable,
        wall,
        0,
        h - 0.1,
        (sign * d) / 2,
        w,
        rise,
        1,
        0,
        0,
        sign > 0 ? 0 : PI,
      )
      block(
        ivory,
        sign * w * 0.25,
        h - 0.1 + rise * 0.5,
        0,
        (w * 0.5) / cos(pitch) + 0.46,
        0.19,
        d + 0.63,
        0,
        -sign * pitch,
      )
      block(
        roof,
        sign * w * 0.25,
        h + 0.04 + rise * 0.5,
        0,
        (w * 0.5) / cos(pitch) + 0.52,
        0.17,
        d + 0.67,
        0,
        -sign * pitch,
      )
      for (let floor = 0; floor < (h > 4 ? 2 : 1); floor++) {
        const y = 1.35 + floor * 2.14
        for (let a of [-1, 1]) {
          block(ivory, sign * w * 0.3, y, a * (d / 2 + 0.02), 1.45, 1.42, 0.1)
          block(win, sign * w * 0.3, y, a * (d / 2 + 0.081), 1.27, 1.24, 0.04)
          block(ivory, sign * w * 0.3, y, a * (d / 2 + 0.11), 0.062, 1.24, 0.03)
          block(win, a * (w / 2 + 0.011), y, sign * d * 0.26, 0.05, 1.2, 1.39)
        }
      }
      add(
        crown,
        pick(leaf),
        sign * w * 0.29,
        0.34,
        d / 2 + 0.49,
        1.14,
        0.68,
        0.71,
      )
    }
    block(wood, 0, 0.98, d * 0.5 + 0.04, 1.08, 2.13, 0.09)
    block(ivory, 0, 2.24, d * 0.5 + 0.38, 1.8, 0.14, 0.94)
    block(pavement, 0, 0.02, d * 0.5 + 0.35, 1.62, 0.21, 0.82)
    block(
      pavement,
      0,
      -0.058,
      (d * 0.5 + 4.65) * 0.5,
      1.11,
      0.064,
      4.82 - d * 0.5,
    )
    block(0x975d46, -w * 0.26, h + rise * 0.5 + 0.53, -1, 0.69, 1.45, 0.78)
    block(0x594942, -w * 0.26, h + rise * 0.5 + 1.29, -1, 0.83, 0.16, 0.92)
    obstacle = null
    frame()
  }
  function car(x, z, heading) {
    frame(x, z, heading)
    const paint = pick([
      0xaf4034, 0x355568, 0xd5c696, 0x658e87, 0xcd8045, 0x7c8894,
    ])
    block(0x323438, 0, -0.162, 0, 3.89, 0.01, 1.75)
    obstacle = [x, z, 1.42, 1.92]
    block(paint, 0, 0.406, 0, 3.84, 0.666, 1.63)
    block(0x2c404f, -0.11, 1, 0, 2.3, 0.64, 1.46)
    block(paint, -0.11, 1.34, 0, 2.41, 0.11, 1.51)
    for (const side of [-1, 1]) {
      block(paint, 0, 1, 0.732 * side, 0.09, 0.65, 0.034)
      block(0xffe1a2, 1.93, 0.56, 0.51 * side, 0.05, 0.19, 0.4)
      block(0x9d2920, -1.93, 0.56, 0.51 * side, 0.05, 0.19, 0.4)
      block(0xaaa89d, 1.93 * side, 0.23, 0, 0.09, 0.14, 1.58)
      for (const end of [-1, 1]) {
        add(
          wheel,
          0x252829,
          end * 1.23,
          0.158,
          0.8 * side,
          0.34,
          0.21,
          0.34,
          PI / 2,
        )
        add(
          wheel,
          0xafa99b,
          end * 1.23,
          0.158,
          0.91 * side,
          0.175,
          0.025,
          0.175,
          PI / 2,
        )
      }
    }
    obstacle = null
    frame()
  }

  // Extend the existing pavement (outer edge z=5.26) into a residential block.
  block(0x698445, 0, -0.41, 0, 260, 0.4, 260)
  for (let i = -1; i <= 1; i++) {
    const center = i * 56
    for (let j = -2; j <= 2; j++) {
      const z = 9.26 + j * 38
      block(road, center, -0.2, z, 56, 0.04, 6.2)
      for (let m = -4; m <= 4; m++)
        block(0xc4ae75, center + m * 5.4, -0.175, z, 2.43, 0.007, 0.078)
      for (const face of [-1, 1]) {
        const streetZ = z - face * 3.1
        block(curb, center, -0.116, streetZ - face * 0.083, 49.8, 0.172, 0.166)
        block(
          0x69893a,
          center,
          -0.087,
          streetZ - face * 0.534,
          49.8,
          0.082,
          0.74,
        )
        const walk = streetZ - face * 1.57
        if (i === 0 && j === 0 && face === 1) {
          // Keep the textured paving stones in front of the playable lot.
          for (const [a, b] of [
            [-24.9, -12.07],
            [10.65, 24.9],
          ])
            block(pavement, (a + b) / 2, -0.104, walk, b - a, 0.15, 1.34)
        } else block(pavement, center, -0.104, walk, 49.8, 0.15, 1.34)
        const front = streetZ - face * 2.24
        const central = i === 0 && j === 0 && face === 1
        // The uneven topsoil under the lawn dips to -11 cm.
        block(
          pick(grass),
          center,
          central ? -0.192 : -0.15,
          front - face * 6.83,
          49.8,
          0.1,
          13.67,
        )
        for (let k = -1; k <= 1; k++) {
          if (central && k === 0) continue
          // The main house extends into the next lot, leaving a narrower parcel.
          const narrow = central && k === -1
          const x = narrow ? -20 : center + k * 16.4
          block(
            pick(grass),
            x,
            -0.104,
            front - face * 6.8,
            narrow ? 9.75 : central ? 13.8 : 16.3,
            0.016,
            13.58,
          )
          cottage(x, front - face * 4.55, face)
          if (!narrow) {
            tree(x + face * 5.94, front - face * 2.39, rand(2.6, 4.5))
            tree(x - face * 6.21, front - face * 6, rand(3.4, 5.6), true)
          }
          for (let n = 0; n < 4; n++)
            tree(
              x + (narrow ? rand(-3, 3) : rand(-7.2, 7.2)),
              front - face * rand(9.8, 12.8),
              rand(3, 6.4),
              rand() < 0.34,
            )
        }
        if (rand() < 0.76 || central)
          car(
            center + (central ? 13.6 : rand(-18, 18)),
            z - face * 1.88,
            face === 1 ? PI : 0,
          )
      }
    }
    // Intersections are flush with the cross streets.
    for (const x of i === -1 ? [-84, -28] : [center + 28]) {
      block(road, x, -0.202, 0, 6.2, 0.04, 186)
      for (let m = -15; m <= 15; m++)
        if (abs(m * 5.42 - 9.26 - 38 * Math.round((m * 5.42 - 9.26) / 38)) > 5)
          block(0xc4ae75, x, -0.175, m * 5.42, 0.078, 0.007, 2.4)
    }
  }
  // Soften the boundaries of the hero lot.
  hedge(9.18, -6.49, 11)
  hedge(-14.81, -7.69, 12)
  for (const [x, z, s] of [
    [-12.6, -8.4, 3.6],
    [-14.8, 2.4, 2.8],
    [9.91, -5.54, 4.08],
    [9.98, 2.23, 3.48],
    [3.23, -9.5, 4.54],
    [-3.3, -9.33, 4.1],
  ])
    tree(x, z, s)
  // Screen the far low-detail block through the gap on the right.
  tree(6.68, -14.35, 5.61)
  tree(8.21, -13.69, 5.9, true)
  tree(-8.8, -14.4, 4.7, true)
  trees.build(batches, materials)
  horizon(details)
  const material = new T.MeshStandardMaterial({
    roughness: 1,
    flatShading: true,
  })
  // Give all parts of a house the same visibility. Fade the entire object
  // before it can obscure the board on a low orbit, leaving the street intact.
  const focus = { value: 0 }
  material.onBeforeCompile = (shader) => {
    shader.uniforms.lawnDistance = focus
    shader.vertexShader =
      'attribute vec4 obstacle; uniform float lawnDistance; varying float coverage;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      coverage=1.;
      if(obstacle.w>0. && lawnDistance>0.){
        vec3 top=(viewMatrix*vec4(obstacle.x,obstacle.z,obstacle.y,1.)).xyz;
        float depth=max(0.,-top.z);
        float height=top.y+abs(viewMatrix[1].z)*obstacle.w;
        float width=obstacle.w+.12*depth;
        float nearSide=smoothstep(1.,5.,lawnDistance-depth);
        float behind=1.-smoothstep(width,width+2.,abs(top.x));
        coverage-=nearSide*behind*smoothstep(-2.3,-.45,height);
        if(coverage<.001)gl_Position=vec4(2.,2.,2.,1.);
      }`,
      )
    shader.fragmentShader =
      'varying float coverage;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `
        #include <clipping_planes_fragment>
        if(coverage<.999 && coverage<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;`,
      )
  }
  // Reuse the obstruction test for the detailed gable's non-instanced meshes.
  const boundMaterials = new Map()
  neighbor.traverse((o) => {
    if (!o.isMesh) return
    const original = o.material
    if (!boundMaterials.has(original)) {
      const clone = original.clone()
      clone.onBeforeCompile = (shader, renderer) => {
        original.onBeforeCompile(shader, renderer)
        material.onBeforeCompile(shader)
        shader.vertexShader = shader.vertexShader.replace(
          'attribute vec4 obstacle;',
          'const vec4 obstacle=vec4(0.,-18.85,6.9,4.4);',
        )
      }
      clone.customProgramCacheKey = () =>
        'cottage:' + original.customProgramCacheKey()
      boundMaterials.set(original, clone)
    }
    o.material = boundMaterials.get(original)
  })
  for (const foliage of materials.values())
    foliage.onBeforeCompile = material.onBeforeCompile
  for (const [shape, instances] of batches) {
    const draw = new T.InstancedMesh(
      shape,
      materials.get(shape) ?? material,
      instances.length,
    )
    const obstacleData = new Float32Array(instances.length * 4)
    shape.setAttribute(
      'obstacle',
      new T.InstancedBufferAttribute(obstacleData, 4),
    )
    instances.forEach(([matrix, color, bounds], i) => {
      if (bounds) obstacleData.set(bounds, i * 4)
      draw.setMatrixAt(i, matrix)
      draw.setColorAt(i, new T.Color(color))
    })
    if (materials.has(shape)) details.add(draw)
    else bunch.add(draw)
  }
  return (distance) => {
    focus.value = distance
  }
}
