import { T, PI, tau, group, orb, mat, gradient, mesh, geo, v } from './art.js'
import { plant, posePlant, zombie, poseZombie } from './cast.js'
import { collapse } from './ragdoll.js'
import { spray } from './blast.js'
import { lawnSound } from './sound.js'
import { Level, prices, delays, total, zAt } from './level.js'
const $ = (id) => document.getElementById(id)
const iconNames = ['Peashooter', 'Sunflower', 'Cherry Bomb']
function portrait(renderer, i) {
  let obj = plant(i),
    stage = new T.Scene(),
    cam = new T.OrthographicCamera(-0.54, 0.54, 0.54, -0.54, 0.01, 10)
  cam.position.set(0, 1.31, 3)
  cam.lookAt(0, 0.57, 0)
  posePlant(obj, i, 0)
  if (obj.face) obj.face.rotation.x = -0.18
  let l = new T.DirectionalLight(0xfff6cd, 3)
  l.position.set(2, 4, 3)
  stage.add(obj, l, new T.HemisphereLight(0xffffff, 0xffdda5, 1.8))
  let rt = new T.WebGLRenderTarget(160, 160, {
    colorSpace: T.SRGBColorSpace,
    samples: 4,
  })
  renderer.setRenderTarget(rt)
  renderer.setClearAlpha(0)
  renderer.render(stage, cam)
  let data = new Uint8Array(160 * 160 * 4)
  renderer.readRenderTargetPixels(rt, 0, 0, 160, 160, data)
  renderer.setRenderTarget(null)
  rt.dispose()
  let c = document.createElement('canvas')
  c.width = c.height = 160
  let ctx = c.getContext('2d')
  for (let y = 0; y < 160; y++)
    ctx.putImageData(
      new ImageData(
        new Uint8ClampedArray(data.buffer, 640 * (159 - y), 640),
        160,
        1,
      ),
      0,
      y,
    )
  return c.toDataURL()
}
const sunGeo = new T.Shape()
for (let i = 0; i < 28; i++) {
  let r = i % 2 ? 0.173 : 0.292
  sunGeo[i ? 'lineTo' : 'moveTo'](
    r * Math.sin((i * tau) / 28),
    r * Math.cos((i * tau) / 28),
  )
}
const rays = new T.ExtrudeGeometry(sunGeo, {
  depth: 0.018,
  bevelSize: 0.009,
  bevelThickness: 0.007,
  bevelSegments: 2,
})
const halo = new T.SpriteMaterial({
  map: gradient([
    [0, '#fffbdc60'],
    [0.31, '#ffcb1290'],
    [0.62, '#ffbd1248'],
    [1, '#ffb30800'],
  ]),
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
})
const glow = mat(0xffdc0e, { emissive: 0xffbc00, emissiveIntensity: 0.62 })
function sunToken() {
  let o = group()
  mesh(o, rays, glow)
  orb(o, glow, 0, 0, 0.03, 0.172, 0.172, 0.115)
  let s = new T.Sprite(halo)
  o.add(s)
  s.position.z = 0.16
  s.scale.setScalar(1.13)
  return o
}
const peaMat = mat(0x9ee80d, { roughness: 0.23 })
function burst() {
  const g = group()
  for (let i = 0; i < 9; i++) orb(g, peaMat, 0, 0, 0, 0.024, 0.024, 0.024, 10)
  return g
}
export function game({ scene, cam, renderer, ctl, home, mowers }) {
  const flash = (scene.userData.flash = new T.Vector4(0, 0, 0, -1))
  const glow = new T.PointLight(0xffad55, 0, 5, 2)
  scene.add(glow)
  const sound = lawnSound(cam, $('sound'))
  let level,
    speed = 1,
    chosen = -1,
    pause = false,
    visual = 0,
    timer,
    aim,
    down,
    ended = false
  const cards = iconNames.map((name, i) => {
    let b = document.createElement('button')
    b.className = 'card'
    b.title = name + ' (' + (i + 1) + ')'
    b.setAttribute('aria-label', name)
    b.innerHTML =
      '<img draggable="false" alt="" src="' +
      portrait(renderer, i) +
      '"><b>' +
      prices[i] +
      '<span class="sun"></span></b>'
    b.onclick = () => select(i)
    $('tray').append(b)
    return b
  })
  let models = new Map(),
    ray = new T.Raycaster(),
    plane = new T.Plane(v(0, 1, 0), -0.07)
  let high = mesh(
    scene,
    new T.PlaneGeometry(0.988, 1.435),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.32,
      color: 0xeaff93,
      depthWrite: false,
    }),
  )
  high.rotation.x = -PI / 2
  high.castShadow = false
  high.visible = false
  function message(t) {
    clearTimeout(timer)
    $('notice').hidden = !t
    $('notice').textContent = t
    timer = setTimeout(() => ($('notice').hidden = true), 2400)
  }
  function ui() {
    $('cash').textContent = level.cash
    $('bar').style.width = (100 * level.down) / total + '%'
    cards.forEach((b, i) => {
      b.classList.toggle('chosen', chosen === i)
      b.classList.toggle('low', prices[i] > level.cash)
      b.style.setProperty('--fill', (level.cool[i] / delays[i]) * 100 + '%')
    })
    $('start').hidden = level.mode !== 'ready' || pause
    $('speed').textContent = speed + '×'
  }
  function select(i) {
    if (pause) return
    if (i >= 0 && level.cool[i] > 0)
      return message('Recharging · ' + Math.ceil(level.cool[i]) + 's')
    if (i >= 0 && prices[i] > level.cash) return message('Collect more sun')
    if (i >= 0) sound.cue('select')
    chosen = chosen === i ? -1 : i
    message(
      chosen < 0
        ? ''
        : [
            'Peashooter · Pick a square to defend',
            'Sunflower · Pick a square to grow sun',
            'Cherry Bomb · Blast nearby zombies',
          ][chosen],
    )
    high.visible = false
    ui()
  }
  function reset() {
    focus = 0
    sound.wave(false)
    sound.stopAll()
    level = new Level(sound.cue)
    pause = ended = false
    speed = 1
    chosen = -1
    visual = 0
    home()
    $('veil').hidden = true
    high.visible = false
    message('')
    ui()
  }
  function menu(active) {
    $('hud').hidden = false
    pause = active
    if (ended) sound.finish(level.mode === 'won')
    else sound.wave(!active && level.mode === 'run')
    $('veil').hidden = !pause
    $('title').textContent = ended
      ? level.mode === 'won'
        ? 'Lawn defended!'
        : 'The zombies got in!'
      : 'Level 1'
    $('info').innerHTML = ended
      ? level.down + ' of ' + total + ' zombies defeated.'
      : 'Collect glowing sun. Choose a seed, then click an empty patch of grass. Keep zombies away from the house.<br><br>Drag to orbit · Scroll to zoom<br>1–3 to plant · Space to pause · R to reset view<br>M to mute · V to inspect · H to hide interface<br>P Peashooter · F Sunflower · L Leaf · T Petals<br>B House · G Mower · Y Roof'
    $('resume').hidden = ended
    $('again').textContent = ended ? 'Play again' : 'Restart'
    ui()
  }
  function start() {
    if (level.mode === 'ready') {
      level.mode = 'run'
      sound.wave(true)
      sound.cue('drum')
      message('Collect sun and plant your defenses')
      ui()
    }
  }
  $('start').onclick = start
  $('again').onclick = reset
  $('menu').onclick = () => menu(true)
  $('resume').onclick = () => menu(false)
  $('home').onclick = home
  $('speed').onclick = () => {
    speed = speed === 1 ? 2 : 1
    ui()
  }
  let focus = 0
  function inspect(index) {
    const plain = level.enemies.find((e) => e.hp > 0 && !e.cone)
    const cone = level.enemies.find((e) => e.hp > 0 && e.cone)
    const pea = level.plants.find((p) => p.type === 0)
    const flower = level.plants.find((p) => p.type === 1)
    const yard = { x: 0, r: 1 }
    const lane = level.mowers.findIndex((x) => x === -4.89)
    const views = [
      [plain || cone, -0.49, 1.46, 0.194, -1.18, 0.51, 1.79],
      [cone || plain, -0.17, 1.09, 0.09, -2.51, 0.8, 4.59],
      [cone || plain, -0.15, 1.08, 0.08, -0.71, 0.16, 1.49],
      [pea, 0.044, 0.643, 0, 1.29, 0.71, 1.86],
      [flower, 0, 0.676, 0, 0.48, 1.42, 1.81],
      [pea, 0.055, 0.19, 0.258, 0.17, 0.43, 0.75],
      [flower, 0.106, 0.9, -0.138, 0.18, 0.62, 0.62],
      [yard, -5.97, 1.37, 0.08, 7.61, 1.71, -2.31],
      [
        lane < 0 ? null : { x: -4.89, r: level.mowers[1] === -4.89 ? 1 : lane },
        -0.109,
        0.33,
        0,
        1.87,
        1.41,
        1.37,
      ],
      [yard, -6.58, 3.56, 1.44, 1.65, 1.85, 1.52],
    ]
    if (index === undefined) {
      // Skip unavailable views, including both zombies before the wave.
      while (focus < views.length && !views[focus][0]) focus++
      index = focus
      focus = (focus + 1) % (views.length + 1)
    }
    const [o, x, y, z, a, b, c] = views[index] || []
    if (!o) return home()
    ctl.target.set(o.x + x, y, zAt(o.r) + z)
    cam.position
      .copy(ctl.target)
      .add(v(a, b, c).multiplyScalar(Math.max(1, 1.04 / cam.aspect)))
    ctl.update()
  }
  addEventListener('keydown', (e) => {
    if (e.repeat || ended) return
    if (e.key === 'h' && !pause) {
      $('hud').hidden = !$('hud').hidden
      return
    }
    if (e.code === 'Space' || e.key === 'Escape') {
      e.preventDefault()
      if (chosen >= 0 && !pause) select(-1)
      else if (level.mode === 'ready' && e.code === 'Space' && !pause) start()
      else menu(!pause)
    } else if (e.key === 'r') home()
    else if (e.key === 'v') inspect()
    else if ('pfltbgy'.includes(e.key)) inspect(3 + 'pfltbgy'.indexOf(e.key))
    else if ('123'.includes(e.key)) select(+e.key - 1)
  })
  addEventListener('visibilitychange', () => {
    if (document.hidden && level.mode === 'run') menu(true)
  })
  function point(e) {
    let uv = new T.Vector2(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    )
    ray.setFromCamera(uv, cam)
    let q = ray.ray.intersectPlane(plane, v())
    if (!q) return null
    let c = Math.round(q.x) + 4,
      r = Math.round(q.z / 1.45) + 1
    return c >= 0 && c < 9 && r >= 0 && r < 3 ? { c, r } : null
  }
  function token() {
    return level.drops.find((d) => {
      let o = models.get(d)
      return (
        o &&
        ray.ray.distanceToPoint(o.position) < (innerWidth < 600 ? 0.49 : 0.365)
      )
    })
  }
  let canvas = renderer.domElement
  canvas.addEventListener('pointerdown', (e) => {
    down = e.isPrimary ? [e.clientX, e.clientY] : null
  })
  canvas.addEventListener('pointermove', (e) => {
    aim = point(e)
    let d = token()
    high.visible = !!aim && chosen >= 0 && !pause && !d
    if (aim) high.position.set(aim.c - 4, 0.092, zAt(aim.r))
    canvas.style.cursor = d ? 'pointer' : chosen >= 0 ? 'crosshair' : 'grab'
  })
  canvas.addEventListener('pointerup', (e) => {
    if (
      !down ||
      pause ||
      e.button !== 0 ||
      Math.hypot(down[0] - e.clientX, down[1] - e.clientY) > 6
    )
      return
    let q = point(e),
      d = token()
    if (d) {
      level.collect(d)
      ui()
      return
    }
    if (chosen < 0) return message('Choose a seed from the tray first')
    if (!q) return message('Plant on the grass')
    let error = level.buy(q.c, q.r, chosen)
    if (error) return message(error)
    select(-1)
    start()
  })
  function sync() {
    const seen = new Set()
    function node(data, create) {
      seen.add(data)
      if (!models.has(data)) {
        let o = create()
        models.set(data, o)
        scene.add(o)
      }
      return models.get(data)
    }
    const blast = level.effects.find((a) => a.big)
    flash.w = -1
    glow.intensity = 0
    if (blast) {
      const t = blast.age
      flash.set(blast.x, 0, zAt(blast.r), t)
      glow.position.set(flash.x, 0.72 + t, flash.z)
      glow.intensity = 184 * Math.exp(-t * 19) + 19 * Math.exp(-t * 5)
    }
    for (let p of level.plants) {
      let o = node(p, () => plant(p.type))
      o.position.set(p.x, 0, zAt(p.r))
      o.scale.setScalar(
        Math.min(1, p.age * 4 + 0.02) * (0.8 + (0.2 * p.hp) / 4),
      )
      posePlant(o, p.type, visual + p.x + p.r, p.kick)
      o.rotation.set(0, 0, 0)
      if (p.type === 2)
        o.scale.multiplyScalar(
          1 + 0.25 * p.age ** 3 + 0.042 * Math.sin(42 * p.age),
        )
      if (blast) {
        const x = p.x - flash.x,
          z = zAt(p.r) - flash.z,
          d = Math.hypot(x, z)
        const t = blast.age - d / 10
        if (t > 0 && d < 3) {
          const bend = 0.68 * Math.sin(15 * t) * Math.exp(-4 * t) * (1 - d / 3)
          o.rotation.set(z * bend, 0, -x * bend)
        }
      }
    }
    for (let e of level.enemies) {
      let o = node(e, () => zombie(!!e.cone))
      if (o.hat !== undefined && o.hat !== e.cone) {
        scene.remove(o)
        models.delete(e)
        o = node(e, () => zombie(false))
      }
      o.hat = e.cone
      o.position.set(e.x, 0, zAt(e.r))
      if (e.hp <= 0) {
        if (!o.fall) {
          poseZombie(o, e.step, e.bite, 0)
          o.fall = collapse(o, e, (...args) => level.landed(...args))
        }
        o.fall()
        continue
      }
      poseZombie(o, e.step, e.bite, e.hit)
    }
    for (let a of level.peas)
      node(a, () => orb(null, peaMat, 0, 0, 0, 0.094)).position.set(
        a.x,
        0.83,
        zAt(a.r),
      )
    for (let d of level.drops) {
      let o = node(d, sunToken)
      o.position.set(
        d.x,
        d.y + 0.071 * Math.sin(visual * 2.5 + d.x),
        cam.aspect < 0.95 ? Math.max(-2.32, d.z) : d.z,
      )
      o.quaternion.copy(cam.quaternion)
      o.rotateZ(visual * 0.24)
      o.scale.setScalar(1.12 + 0.07 * Math.sin(visual * 4))
    }
    for (let a of level.effects) {
      if (a.big || a.landing) {
        const particles = node(a, () => spray(a.landing))
        particles.position.set(a.x, 0, a.z ?? zAt(a.r))
        particles.advance(a.age)
        continue
      }
      let o = node(a, burst),
        t = a.age / 0.24
      o.position.set(a.x, 0.76, zAt(a.r))
      o.children.forEach((b, i) => {
        let r = 0.29 * t,
          f = i * 2.39
        b.position.set(
          Math.sin(f) * r,
          r * (1.6 * Math.sin(i * 5) + 0.92 - t * 1.94),
          Math.cos(f) * r,
        )
        b.scale.setScalar((1 - t) * 0.031)
      })
    }
    for (let [k, o] of models)
      if (!seen.has(k)) {
        o.dispose?.()
        scene.remove(o)
        models.delete(k)
      }
    level.mowers.forEach((x, i) => {
      mowers[i].position.x = x
      mowers[i].roll(x + 4.89)
      mowers[i].visible = x < 5.3
    })
    $('home').hidden =
      cam.position.distanceTo(ctl.startPosition) < 0.23 &&
      ctl.target.distanceTo(ctl.startTarget) < 0.1
  }
  reset()
  $('hud').hidden = false
  return {
    get state() {
      return level
    },
    update(dt) {
      if (!pause) {
        visual += dt * speed
        for (let left = dt * speed; left > 0; left -= 1 / 60)
          level.tick(Math.min(1 / 60, left))
        if (level.mode === 'won' || level.mode === 'lost') {
          ended = true
          menu(true)
        }
        if (level.mode === 'run') ui()
      }
      sync()
    },
  }
}
