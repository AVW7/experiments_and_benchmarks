import watermelonArt from './assets/A1.webp?inline'
import mealArt from './assets/A5.webp?inline'
import pastaArt from './assets/A9.webp?inline'
import crackerArt from './assets/A19.webp?inline'
import punchArt from './assets/A29.webp?inline'
import generalArt from './assets/general.webp?inline'
import stockArt from './assets/stock.webp?inline'
import cerealArt from './assets/cereal.webp?inline'
import freshArt from './assets/fresh.webp?inline'
import coolerArt from './assets/coolers.webp?inline'
import gardenArt from './assets/garden.webp?inline'
import soilArt from './assets/soil.webp?inline'
import apparelArt from './assets/apparel.webp?inline'
import '@fontsource-variable/dm-sans/index.css'
import './style.css'
import foodArt from './assets/food.webp?inline'
import meatArt from './assets/meat.webp?inline'
import householdArt from './assets/household.webp?inline'
import drinkArt from './assets/drinks.webp?inline'
import * as T from 'three'
import { aisles, byCode, itemLocation, departments, lookup, nearest } from './departments.js'
import { backWall, chilledBays } from './aisles.js'
import { lowAngle, tilt, orbitPose } from './orbit.js'
import { crowd } from './crowd.js'
import { makeStore } from './store.js'
import { shoppingCenter } from './surroundings.js'
import { productPicker } from './picking.js'
import { inside, walkable, closestFloor } from './navigation.js'
import { canvas, texture } from './graphics.js'
import {
  ShoppingBasket,
  Apple,
  Monitor,
  Shirt,
  Flower2,
  House,
  ScanBarcode,
  Blocks,
  Cross,
  PawPrint,
  Hammer,
  Sparkles,
  Croissant,
  Dumbbell,
  Snowflake,
  SprayCan,
  CupSoda,
  CookingPot,
  CarFront,
  Milk,
  Fish,
  Sandwich,
  Scroll,
  Wine,
  Baby,
  Gift,
  HeartPulse,
  Bath,
  Footprints,
  Palette,
  Pencil,
  PartyPopper,
  Sofa,
  WashingMachine,
  Bed,
  PaintBucket,
  Gem,
  Tags,
  Glasses,
  Accessibility,
  Info,
  DoorOpen,
  Soup,
  Search,
  X,
  ListChecks,
  Scan,
  MapPin,
  Plus,
  Minus,
  Box,
  PersonStanding,
  CircleHelp,
  ChevronUp,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Check,
  Trash2,
} from 'lucide'
const icons = {
  ShoppingBasket,
  Apple,
  Monitor,
  Shirt,
  Flower2,
  House,
  ScanBarcode,
  Blocks,
  Cross,
  PawPrint,
  Hammer,
  Sparkles,
  Croissant,
  Dumbbell,
  Snowflake,
  SprayCan,
  CupSoda,
  CookingPot,
  CarFront,
  Milk,
  Fish,
  Sandwich,
  Scroll,
  Wine,
  Baby,
  Gift,
  HeartPulse,
  Bath,
  Footprints,
  Palette,
  Pencil,
  PartyPopper,
  Sofa,
  WashingMachine,
  Bed,
  PaintBucket,
  Gem,
  Tags,
  Glasses,
  Accessibility,
  Info,
  DoorOpen,
  Soup,
  Search,
  X,
  ListChecks,
  Scan,
  MapPin,
  Plus,
  Minus,
  Box,
  PersonStanding,
  CircleHelp,
  ChevronUp,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Check,
  Trash2,
}
const $ = (id) => document.getElementById(id)
function icon(name) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    icons[name]
      .map(
        ([tag, attrs]) =>
          '<' +
          tag +
          ' ' +
          Object.entries(attrs)
            .map(([a, v]) => a + '="' + v + '"')
            .join(' ') +
          '/>',
      )
      .join('') +
    '</svg>'
  )
}
for (const el of document.querySelectorAll('[data-i]')) el.outerHTML = icon(el.dataset.i)
const world = $('world'),
  panel = $('panel'),
  radar = $('radar'),
  search = $('search'),
  results = $('results')
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(27, 1, 0.42, 6000)
const renderer = new T.WebGLRenderer({
  canvas: world,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
})
renderer.setClearColor(0, 0)
// Cut through foreground stock at grazing angles. The floor's custom
// shader omits clipping so the ground is continuous below the cutaway.
const foreground = new T.Plane(new T.Vector3(0, 0, 1), 10000)
renderer.clippingPlanes = [foreground]
const hemi = new T.HemisphereLight(0xfffdff, 0xccd6e6, 1.94),
  sun = new T.DirectionalLight(0xfff7de, 1.72)
sun.position.set(-250, 440, 170)
scene.add(hemi, sun)
const clamp = T.MathUtils.clamp,
  PI = Math.PI
let walkStart = null,
  hasWalked = false,
  groceryView = false,
  mode = '3d',
  W,
  H,
  selected = null,
  labels = true,
  dirty = true,
  store,
  pickProduct,
  atHome = true
const home = () =>
  W / H < 0.85
    ? { x: 448, z: 852, yaw: -1.49, angle: 0.95, span: Math.max(735, (1060 * W) / H) }
    : {
        x: 450,
        z: 863,
        yaw: -0.044,
        angle: 0.737,
        span: Math.max(1120, (590 * W) / H) * Math.max(1, Math.min(1.46, 760 / H) ** 0.63),
      }
const target = {},
  view = {},
  walk = { x: 669, z: 1032, yaw: 0, pitch: -0.075, fov: 71 },
  keys = new Set()
function resize() {
  W = innerWidth
  H = innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(5500000 / W / H)))
  renderer.setSize(W, H, false)
  if (atHome && mode !== 'walk') reset()
  else if (groceryView) frameGroceries()
  dirty = true
}
let previousLabels = true,
  detailView = null
function groceryFlag(value) {
  if (detailView) {
    detailView = null
    labels = previousLabels
    $('pinswitch').classList.toggle('on', labels)
  }
  if (value !== groceryView) {
    if (value) previousLabels = labels
    labels = previousLabels && (!value || W / H < 0.85)
    $('pinswitch').classList.toggle('on', labels)
  }
  groceryView = value
  $('food').lastElementChild.textContent = value ? 'Whole store' : 'Groceries'
  $('food').classList.toggle('on', value)
}
function frameGroceries() {
  Object.assign(
    target,
    W / H < 0.85
      ? { x: 726, z: 727, yaw: -0.06, angle: 0.96, span: Math.max(195, (369 * W) / H) }
      : { x: 724, z: 728, yaw: -1.32, angle: 0.58, span: Math.max(355, (206 * W) / H) },
  )
}
function groceryFocus() {
  if (groceryView) {
    $('fit').click()
    return
  }
  if (mode !== '3d') setMode('3d')
  selected = null
  hidePanel()
  closeSearch()
  groceryFlag(true)
  atHome = false
  frameGroceries()
  dirty = true
}
$('food').onclick = groceryFocus
function reset() {
  hasWalked = false
  groceryFlag(false)
  atHome = true
  Object.assign(target, home())
  if (!view.x) Object.assign(view, target)
  dirty = true
}
resize()
addEventListener('resize', resize)
function camera() {
  const { yaw, angle } = view
  if (mode === 'walk') {
    foreground.constant = 10000
    cam.near = 0.22
    cam.fov = walk.fov
    cam.aspect = W / H
    cam.position.set(walk.x, 7.7, walk.z)
    cam.rotation.set(walk.pitch, -walk.yaw, 0, 'YXZ')
  } else {
    cam.aspect = W / H
    const pose = orbitPose(view, cam.aspect)
    cam.fov = pose.fov
    cam.near = pose.near
    cam.position.set(pose.x, pose.y, pose.z)
    store.roof.visible = false
    cam.rotation.set(-angle, yaw, 0, 'YXZ')
    cam.getWorldDirection(foreground.normal)
    foreground.constant = pose.foreground > 0 ? -foreground.normal.dot(cam.position) - pose.foreground : 10000
  }
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
}
let people,
  paused = matchMedia('(prefers-reduced-motion: reduce)').matches
const valid = (x, z) => walkable(x, z, store.obstacles) && !people?.blocked(x, z)
const safe = (x, z) => closestFloor(x, z, store.obstacles)

const dot = canvas(256, 256)
const gradient = dot.createLinearGradient(128, 0, 128, 193)
gradient.addColorStop(0, '#109dff08')
gradient.addColorStop(1, '#10bfffdf')
dot.fillStyle = gradient
dot.beginPath()
dot.moveTo(128, 193)
dot.lineTo(42, 0)
dot.lineTo(214, 0)
dot.fill()
dot.shadowBlur = 23
dot.shadowColor = '#0b91ff'
for (const [r, col] of [
  [30, 'white'],
  [22, '#086bff'],
]) {
  dot.beginPath()
  dot.arc(128, 193, r, 0, Math.PI * 2)
  dot.fillStyle = col
  dot.fill()
}
const locator = new T.Mesh(
  new T.PlaneGeometry(1, 1),
  new T.MeshBasicMaterial({ map: texture(dot), transparent: true, depthWrite: false, depthTest: false }),
)
locator.rotation.order = 'YXZ'
locator.rotation.x = -Math.PI / 2
locator.renderOrder = 12
scene.add(locator)
function positionDot() {
  locator.visible = mode !== 'walk' && view.angle > lowAngle
  if (!locator.visible) return
  let p = hasWalked ? walk : { x: 669, z: 998, yaw: 0 }
  if (selected) p = { ...safe(selected.px, selected.pz), yaw: (selected.angle * PI) / 180 }
  else if (groceryView) p = { x: 651, z: 743, yaw: PI / 2 }
  const size = clamp((view.span * (W < 680 ? 125 : 161)) / W, 13, 95)
  // Keep the blue marker clear of the foreground shelf when focused on a product.
  const markerY = selected?.section ? 4.75 : 0.41
  locator.position.set(p.x + Math.sin(p.yaw) * size * 0.254, markerY, p.z - Math.cos(p.yaw) * size * 0.254)
  locator.scale.set(size, size, 1)
  locator.rotation.y = -p.yaw
}
function setMode(next, start) {
  clearTimeout(clickTimeout)
  if (next === mode && document.querySelector('nav [aria-pressed]')) {
    hidePanel()
    if (next !== 'walk') {
      selected = null
      reset()
    }
    return
  }
  const prev = mode,
    wasGrocery = groceryView,
    detail = detailView
  if (next !== '3d') groceryFlag(false)
  hidePanel()
  closeSearch()
  mode = next
  dirty = true
  keys.clear()
  store.roof.visible = mode === 'walk'
  scene.background = mode === 'walk' ? new T.Color('#e4eff8') : null
  scene.fog = mode === 'walk' ? new T.FogExp2('#f5f8ff', 0.0024) : null
  hemi.intensity = mode === 'walk' ? 2.55 : 1.94
  sun.intensity = mode === 'walk' ? 0.96 : 1.72
  $('app').classList.toggle('walk', mode === 'walk')
  $('list').querySelector('span').textContent = mode === 'walk' ? 'Cart' : 'My list'
  $('list').title = mode === 'walk' ? 'View cart' : 'My list'
  $('added').hidden = true
  $('pins').hidden = $('tools').hidden = $('compass').hidden = mode === 'walk'
  radar.hidden = $('pad').hidden = $('browse').hidden = mode !== 'walk'
  for (let b of document.querySelectorAll('[data-mode]')) {
    b.classList.toggle('active', b.dataset.mode === mode)
    b.setAttribute('aria-pressed', String(b.dataset.mode === mode))
  }
  $('hint').textContent =
    mode === '3d' ? 'Drag to orbit · Scroll to zoom' : 'WASD to move · Tap a product to add'
  if (mode === 'walk') {
    const here =
      view.angle <= lowAngle && inside(view.x, view.z)
        ? { px: view.x, pz: view.z, angle: (-view.yaw * 180) / PI }
        : null
    const d = start || selected || detail || here || (wasGrocery ? lookup('Grocery') : null)
    const resume = !d && hasWalked && !atHome && Math.hypot(walk.x - target.x, walk.z - target.z) < 1
    const pos = d ? { x: d.px, z: d.pz } : atHome ? { x: 669, z: 998 } : target
    hasWalked = true
    if (!resume) {
      Object.assign(walk, closestFloor(pos.x, pos.z, store.obstacles, people?.blocked), {
        yaw: ((d?.angle ?? 0) * PI) / 180,
        pitch:
          d?.code && backWall.some((run) => run.code === d.code)
            ? 0.17
            : d?.section
              ? 0.16
              : d?.name === 'Dairy'
                ? 0.14
                : d?.name === 'Fresh Produce'
                  ? -0.108
                  : d?.name === 'Bakery'
                    ? 0.06
                    : -0.065,
        fov: 71,
      })
      if (d?.pitch != null) walk.pitch = d.pitch
      walkStart = d?.name ? { d, x: walk.x, z: walk.z } : null
    }
    if (resume) Object.assign(walk, closestFloor(walk.x, walk.z, store.obstacles, people?.blocked))
    selected = null
  } else if (prev === 'walk') {
    atHome = false
    Object.assign(target, { x: walk.x, z: walk.z, span: Math.max(235, (165 * W) / H), yaw: 0, angle: 1.06 })
    Object.assign(view, target)
  } else if (atHome && mode !== 'walk') reset()
  else {
    target.yaw = 0
    target.angle = 0.96
  }
}
function hidePanel() {
  panel.hidden = true
  panel.innerHTML = ''
  dirty = true
}
function go(d, chosen) {
  if (d.code === 'A1' && chosen && chosen !== d.item) {
    const bay = chilledBays.find((b) => b.item === chosen)
    if (bay) d = { ...d, x: bay.x, px: bay.x }
  }
  clearTimeout(clickTimeout)
  groceryFlag(false)
  closeSearch()
  if (mode === 'walk') setMode('3d')
  selected = d
  atHome = false
  const mobile = W < 681,
    span = Math.max(mobile ? 162 : 248, (183 * W) / H)
  Object.assign(target, {
    x: d.x - (mobile ? 0 : (span * 150) / W),
    z: d.z + (mobile ? span * 0.27 : 0),
    yaw: 0,
    angle: 0.99,
    span,
  })
  if (mode === '3d' && d.id === 0) {
    Object.assign(target, {
      x: mobile ? 735 : 724,
      z: d.z - (mobile ? 0 : (span * 140) / W),
      angle: 0.69,
      yaw: -1.45,
      span: mobile ? 187 : span * 0.89,
    })
  }
  if (['Apparel', 'Men', 'Women', 'Girls', 'Boys', 'Intimates'].includes(d.name)) {
    const width = Math.max(48, (49 * W) / H)
    Object.assign(target, {
      x: d.x - (mobile ? 0 : (width * 130) / W),
      z: d.z + (mobile ? 12 : 0),
      angle: 0.59,
      yaw: -0.47,
      span: width,
    })
  }
  if (d.name === 'Dairy' || d.name === 'Garden') {
    const dairy = d.name === 'Dairy',
      width = Math.max(dairy ? 96 : 56, ((dairy ? 69 : 49) * W) / H)
    Object.assign(target, {
      x: (dairy ? 725 : 92) - (mobile ? 0 : (width * 140) / W),
      z: (dairy ? 572 : 907) + (mobile && !dairy ? 12 : 0),
      yaw: dairy ? -0.14 : -0.35,
      angle: dairy ? 0.88 : 0.52,
      span: width,
    })
  }
  const preview = {
    'Fresh Produce': '#produce',
    Bakery: '#bakery',
    Checkout: '#checkouts',
    'Self checkout': '#self-checkout',
  }[d.name]
  if (preview) {
    const framing = closeups()[preview].view
    const width =
      d.name === 'Checkout' ? framing.span / (mobile ? 1 : Math.max(0.55, 1 - 310 / W)) : framing.span * 1.48
    const offset = mobile ? 0 : (width * 145) / W
    Object.assign(target, framing, {
      x: framing.x - offset * Math.cos(framing.yaw),
      z: framing.z + offset * Math.sin(framing.yaw) + (mobile ? width * 0.15 : 0),
      span: width,
    })
  }
  if (d.code) {
    const framing = aisleView(d)
    const offset = mobile ? 0 : (framing.span * 145) / W
    const lift = mobile ? framing.span * 0.19 : 0
    Object.assign(target, framing, {
      x: framing.x - offset * Math.cos(framing.yaw) + lift * Math.sin(framing.yaw),
      z: framing.z + offset * Math.sin(framing.yaw) + lift * Math.cos(framing.yaw),
    })
  }
  departmentPanel(d, chosen)
  dirty = true
}
function zoom(f, x = W / 2, y = H / 2) {
  if (mode === 'walk') {
    walk.fov = clamp(walk.fov * f, 37, 91)
    dirty = true
    return
  }
  atHome = false
  let prev = target.span
  target.span = clamp(prev * f, Math.max(22, (20 * W) / H), home().span * 1.65)
  pan((x - W / 2) * (target.span / prev - 1), (y - H / 2) * (target.span / prev - 1), prev)
}
function pan(dx, dy, span = target.span) {
  atHome = false
  const c = Math.cos(target.yaw),
    s = Math.sin(target.yaw),
    k = span / W
  dy /= Math.sin(Math.max(0.32, target.angle))
  target.x = clamp(target.x - k * (dx * c + dy * s), 57, 844)
  target.z = clamp(target.z - k * (dy * c - dx * s), 564, 1059)
}
const pickRay = new T.Raycaster(undefined, undefined, 0.22, 65)
const ray = new T.Raycaster(),
  plane = new T.Plane(new T.Vector3(0, 1, 0), 0)
function point(x, y) {
  ray.setFromCamera(new T.Vector2((2 * x) / W - 1, 1 - (2 * y) / H), cam)
  const pt = ray.ray.intersectPlane(plane, new T.Vector3())
  if (pt && pt.distanceTo(cam.position) < cam.near) return null
  return pt
}
const pointers = new Map()
let travel = 0,
  tapped = 0,
  clickTimeout
world.oncontextmenu = (e) => e.preventDefault()
world.onpointerdown = (e) => {
  clearTimeout(clickTimeout)
  closeSearch()
  world.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId, [e.clientX, e.clientY])
  travel = pointers.size > 1 ? 99 : 0
}
world.onpointermove = (e) => {
  const p = pointers.get(e.pointerId)
  if (!p) return
  let dx = e.clientX - p[0],
    dy = e.clientY - p[1]
  travel += Math.hypot(dx, dy)
  if (pointers.size === 2) {
    const q = Array.from(pointers.values()).find((a) => a !== p)
    const dist = (x, y) => Math.hypot(q[0] - x, q[1] - y)
    zoom(dist(...p) / Math.max(1, dist(e.clientX, e.clientY)), (q[0] + e.clientX) / 2, (q[1] + e.clientY) / 2)
    if (mode !== 'walk') pan(dx * 0.5, dy * 0.5)
  } else if (mode === 'walk') {
    walk.yaw -= dx * 0.005
    walk.pitch = clamp(walk.pitch + dy * 0.004, -1.25, 1.27)
    dirty = true
  } else if (e.buttons !== 1 || e.shiftKey) pan(dx, dy)
  else {
    atHome = false
    target.yaw -= dx * 0.006
    target.angle = tilt(target.angle, dy)
  }
  p[0] = e.clientX
  p[1] = e.clientY
}
world.onpointercancel = (e) => pointers.delete(e.pointerId)
world.onpointerup = (e) => {
  pointers.delete(e.pointerId)
  if (travel > 6 || e.button !== 0) return
  if (mode === 'walk') {
    if (!panel.hidden) hidePanel()
    pickRay.setFromCamera(new T.Vector2((2 * e.clientX) / W - 1, 1 - (2 * e.clientY) / H), cam)
    const hit = pickProduct(pickRay)
    if (hit) addFromShelf(hit)
    return
  }
  const pt = point(e.clientX, e.clientY)
  if (view.angle <= lowAngle && !pt) return
  if (performance.now() - tapped < 320 && pt && inside(pt.x, pt.z))
    setMode('walk', { px: pt.x, pz: pt.z, angle: (-view.yaw * 180) / PI })
  else if (!panel.hidden) {
    hidePanel()
    selected = null
  } else if (pt && inside(pt.x, pt.z)) clickTimeout = setTimeout(() => go(nearest(pt.x, pt.z)), 330)
  tapped = performance.now()
}
world.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault()
    zoom(Math.exp(clamp(e.deltaY * (e.ctrlKey ? 0.008 : 0.0015), -0.35, 0.35)), e.clientX, e.clientY)
  },
  { passive: false },
)
for (let b of document.querySelectorAll('[data-mode]')) b.onclick = () => setMode(b.dataset.mode)
$('in').onclick = () => zoom(0.73)
$('out').onclick = () => zoom(1.37)
$('compass').onclick = () => (target.yaw = Math.round(target.yaw / (2 * PI)) * 2 * PI)
$('fit').onclick = () => {
  selected = null
  hidePanel()
  reset()
}
$('pinswitch').onclick = () => {
  $('pinswitch').classList.toggle('on', (labels = !labels))
  dirty = true
}
document.onkeydown = (e) => {
  if (e.key === 'Escape') {
    if (!results.hidden) closeSearch()
    else if (!panel.hidden) {
      hidePanel()
      selected = null
    } else if (mode === 'walk') setMode('3d')
    else $('fit').click()
    return
  }
  if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === '/') {
    e.preventDefault()
    search.focus()
  } else if (e.code === 'KeyR') {
    if (mode === 'walk') setMode('3d')
    $('fit').click()
  } else if (e.code === 'KeyP') toggleCrowd()
  else if (e.code === 'KeyL') $('pinswitch').click()
  else if (e.key === '+' || e.key === '=') zoom(0.8)
  else if (e.key === '-') zoom(1.25)
  else keys.add(e.code)
}
document.onkeyup = (e) => keys.delete(e.code)
window.onblur = () => keys.clear()
for (const b of document.querySelectorAll('[data-key]')) {
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId)
    keys.add(b.dataset.key)
  }
  b.onlostpointercapture = () => keys.delete(b.dataset.key)
  b.onpointerup = () => keys.delete(b.dataset.key)
}
function step(dt) {
  const key = (k) => (keys.has(k) ? 1 : 0)
  const f = key('KeyW') + key('ArrowUp') - key('KeyS') - key('ArrowDown'),
    r = key('KeyD') - key('KeyA'),
    turn = key('ArrowRight') - key('ArrowLeft')
  if (mode !== 'walk') {
    if (f || r || turn) pan(-(r + turn) * dt * W * 0.42, f * dt * W * 0.42)
    for (const k of Object.keys(target)) {
      const diff = target[k] - view[k]
      if (diff) {
        view[k] += Math.abs(diff) < 0.0001 ? diff : diff * (1 - Math.exp(-dt * 12))
        dirty = true
      }
    }
  } else if (f || r || turn) {
    walk.yaw += turn * dt * 1.85
    let v = (dt * (key('ShiftLeft') ? 36 : 18)) / Math.max(1, Math.hypot(r, f)),
      s = Math.sin(walk.yaw),
      c = Math.cos(walk.yaw)
    const x = walk.x + v * (f * s + r * c),
      z = walk.z + v * (r * s - f * c)
    if (valid(x, walk.z)) walk.x = x
    if (valid(walk.x, z)) walk.z = z
    dirty = true
  }
}
const colors = [
  '#085ccd',
  '#13864b',
  '#6855ce',
  '#bc4982',
  '#338535',
  '#af6c27',
  '#0a62c7',
  '#e07025',
  '#008c92',
  '#994cad',
  '#bb652d',
  '#cb4983',
  '#a36536',
  '#087b86',
]
const destinations = [...departments.filter((d) => !d.code), ...aisles]
for (let d of destinations) {
  const b = document.createElement('button')
  b.hidden = true
  b.className = 'pin'
  b.style.setProperty('--accent', colors[d.id % colors.length])
  if (d.code) {
    b.classList.add('aisle')
    b.textContent = d.code
    b.title = d.name + ' · ' + d.title
    b.setAttribute('aria-label', b.title)
  } else b.innerHTML = icon(d.icon) + d.name
  b.onclick = () => go(d)
  $('pins').append(b)
  d.el = b
}
function markers() {
  const mobile = W < 681,
    boxes = [],
    pt = new T.Vector3()
  $('compass').firstElementChild.style.transform = 'rotate(' + -view.yaw + 'rad)'
  const density = view.span * (mobile ? 1.4 : 1)
  let max = density > 770 ? 13 : density > 532 ? 26 : departments.length
  if (groceryView) max = departments.length
  // Portrait looks along the endcap signs, so show the app codes on the shelf ends.
  const portraitBank = groceryView && W / H < 0.85
  $('pins').classList.toggle('portrait-bank', portraitBank)
  const showCodes = (portraitBank || view.span / W < 0.32) && view.angle > 0.39
  for (let d of selected ? [selected, ...destinations.filter((v) => v !== selected)] : destinations) {
    const el = d.el,
      active = selected === d
    if (view.angle <= lowAngle || (portraitBank && !d.code?.startsWith('A'))) {
      el.hidden = true
      continue
    }
    if (!active && (!labels || (d.code ? !showCodes : d.id >= max) || (d.id === 3 && density < 420))) {
      el.hidden = true
      continue
    }
    pt.set(d.x, d.section ? 14 : d.code ? 11 : 13, d.z).project(cam)
    const x = Math.round(((pt.x + 1) * W) / 2),
      y = Math.round(((1 - pt.y) * H) / 2) - (portraitBank ? 2 : 16)
    let w = d.code ? 38 : d.name.length * (mobile ? 5.5 : 6.8) + (mobile ? 33 : 42)
    const reject =
      pt.z > 1 ||
      x < w * 0.45 ||
      x > W - w * 0.45 ||
      y < (mobile ? 121 : 86) ||
      y > H - (portraitBank ? 132 : 82) ||
      boxes.some(
        (b) =>
          Math.abs(b.x - x) < (w + b.w) / 2 + 8 &&
          Math.abs(b.y - y) < (portraitBank ? 20 : d.code ? 29 : mobile ? 36 : 45),
      )
    el.hidden = (reject && !active) || (active && (pt.z > 1 || pt.z < -1 || x < 0 || x > W || y < 0 || y > H))
    if (!el.hidden) {
      boxes.push({ x, y, w })
      el.classList.toggle('selected', active)
      el.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)'
    }
  }
}
function drawRadar() {
  const ctx = radar.querySelector('canvas').getContext('2d')
  ctx.clearRect(0, 0, 410, 268)
  ctx.drawImage(store.mini, 0, 0, 410, 268)
  ctx.save()
  ctx.translate((walk.x - 40) / 2, (walk.z - 544) / 2)
  ctx.rotate(walk.yaw)
  ctx.fillStyle = '#065cdd'
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(0, -17)
  ctx.lineTo(11, 10)
  ctx.lineTo(0, 6)
  ctx.lineTo(-11, 10)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()
  const d = nearby()
  radar.lastElementChild.textContent = d.code ? d.code + ' · ' + d.title : d.name
  $('browse').hidden = !d.items.length
}
function nearby() {
  if (walkStart && Math.hypot(walk.x - walkStart.x, walk.z - walkStart.z) < 10) return walkStart.d

  const dept = nearest(walk.x, walk.z)
  if (dept.code) return dept
  const run = aisles
    .filter(
      (a) =>
        /^A\d+$/.test(a.code) &&
        a.code !== 'A10' &&
        a.parent === dept &&
        Math.abs(walk.z - a.z) < 12 &&
        walk.x >= 656 &&
        walk.x < 782,
    )
    .sort((a, b) => Math.abs(walk.z - a.z) - Math.abs(walk.z - b.z))[0]
  return run || dept
}
$('browse').onclick = () => {
  const d = nearby()
  heading(d.name, d.icon)
  panel.insertAdjacentHTML(
    'beforeend',
    d.section
      ? '<p>' + d.item + ' · Section ' + d.section + '</p>'
      : '<p>Shopping ideas for this department</p>',
  )
  for (let item of d.items) appendItem(item, d)
}
let prev = 0
let perfStart = 0,
  frames = 0
const measure = new URLSearchParams(location.search).has('stats')
function frame(t) {
  requestAnimationFrame(frame)
  const dt = Math.min((t - prev) / 1000, 0.06)
  step(dt)
  let moving = people && !paused && !document.hidden
  if (moving) people.move(dt, mode === 'walk' ? walk : null)
  prev = t
  if (!dirty && !moving) {
    perfStart = 0
    return
  }
  if (measure) {
    if (!perfStart) {
      frames = 0
      perfStart = t
    }
    if (t - perfStart >= 850) {
      $('stats').hidden = false
      $('stats').textContent =
        Math.round((frames * 1000) / (t - perfStart)) + ' FPS · ' + renderer.info.render.calls + ' draws'
      perfStart = t
      frames = 0
    }
    frames++
  }
  camera()
  positionDot()
  store.updateApparel(cam)
  store.updateKiosks(people.blocked, mode === 'walk' ? walk : null)
  renderer.render(scene, cam)
  if (dirty) {
    if (mode === 'walk') drawRadar()
    else markers()
  }
  dirty = false
}
function closeSearch() {
  search.blur()
  search.value = ''
  results.hidden = true
}
function aisleView(d) {
  if (d.code === 'A1') return { x: d.x, z: 844, angle: 0.398, yaw: 0.095, span: Math.max(28, (22 * W) / H) }
  const front = d.code === 'A10' ? Math.PI + 0.19 : d.code === 'A29' ? -0.14 : 0.18
  return {
    x: d.x,
    z: d.z,
    angle: d.section ? (d.code === 'A29' ? 0.69 : 1.13) : 1.03,
    yaw: d.section ? front : 0,
    span: d.section ? Math.max(36, (35 * W) / H) : Math.max(76, (65 * W) / H),
  }
}
function closeups() {
  const frame = (name, x, z, angle, yaw, w, h) => ({
    name,
    view: { x, z, angle, yaw, span: Math.max(w, (h * W) / H) },
  })
  return {
    '#back-wall': frame('K21', 382, 586, 0.63, -0.02, 542, 145),
    '#apparel': frame('Apparel', 552, 780, 0.54, -0.58, 35, 29),
    '#garden': frame('Garden', 92, 908, 0.48, -0.34, 39, 33),
    '#dairy': frame('Dairy', 725, 565, 0.55, -0.17, 88, 65),
    '#produce': frame('Fresh Produce', 717, 881, 0.51, -1.46, 38, 27),
    '#chilled': frame('A1', 719, 853, 0.405, -0.06, 139, 41),
    '#avocados': {
      ...frame('Fresh Produce', 779, 905, 0.72, 0.52, 19, 13),
      approach: { px: 787.7, pz: 914.7, angle: -45, pitch: -0.34 },
    },
    '#bakery': frame('Bakery', 794, 947, 0.36, Math.PI + 0.13, 54, 41),
    '#checkouts': frame('Checkout', 517, 941, 1.08, 0, 285, 133),
    '#checkout': frame('Checkout', 475, 950, 0.43, 0.34, 56, 42),
    '#self-checkout': frame('Self checkout', 517, 950, 0.37, -0.12, 34, 27),
  }
}
const packagePhotos = {
  A1: watermelonArt,
  A5: mealArt,
  A9: pastaArt,
  A15: cerealArt,
  A19: crackerArt,
  A29: punchArt,
}
function packageThumbnail(d, item) {
  const src = packagePhotos[d.code]
  return src && exactItem(d, item) ? '<img class="product-photo" alt="" src="' + src + '">' : ''
}
async function boot() {
  const images = await Promise.all(
    [
      foodArt,
      drinkArt,
      meatArt,
      householdArt,
      apparelArt,
      gardenArt,
      soilArt,
      coolerArt,
      freshArt,
      stockArt,
      cerealArt,
      generalArt,
    ].map(async (src) => {
      const image = new Image()
      image.src = src
      await image.decode()
      return image
    }),
  )
  const fronts = Object.fromEntries(
    await Promise.all(
      Object.entries(packagePhotos).map(async ([code, src]) => {
        if (code === 'A15') return [code, images[10]]
        const img = new Image()
        img.src = src
        await img.decode()
        return [code, img]
      }),
    ),
  )
  store = makeStore(scene, images, fronts)
  pickProduct = productPicker(scene)
  scene.add(shoppingCenter())
  cam.layers.enable(1)
  for (const a of aisles) {
    const point = safe(a.px, a.pz)
    a.px = point.x
    a.pz = point.z
    if (!a.section) a.angle = (Math.atan2(a.x - a.px, a.pz - a.z) * 180) / PI
  }
  people = await crowd(scene, images)
  setMode('3d')
  function openView() {
    if (mode === 'walk') setMode('3d')
    selected = null
    hidePanel()
    reset()
    if (location.hash === '#groceries') groceryFocus()
    else if (location.hash === '#signs') {
      atHome = false
      setMode('walk', { px: 650, pz: W < H ? 889 : 880, angle: 0 })
      walk.pitch = 0.16
      walk.fov = W < H ? 79 : 56
    } else if (byCode.has(location.hash.slice(1).toUpperCase())) {
      atHome = false
      detailView = byCode.get(location.hash.slice(1).toUpperCase())
      previousLabels = labels
      labels = false
      $('pinswitch').classList.remove('on')
      Object.assign(target, aisleView(detailView))
    } else if (closeups()[location.hash]) {
      const { name, view: framing, approach } = closeups()[location.hash]
      atHome = false
      detailView = byCode.get(name) || lookup(name)
      if (approach) detailView = { ...detailView, ...approach }
      previousLabels = labels
      labels = false
      $('pinswitch').classList.remove('on')
      Object.assign(target, framing)
    }
    Object.assign(view, target)
  }
  addEventListener('hashchange', openView)
  openView()
  frame(performance.now())
  $('load').hidden = true
}
requestAnimationFrame(() => requestAnimationFrame(boot))

const verified = aisles.filter((a) => a.section)
const products = departments.flatMap((d) =>
  (d.section ? [d.item] : d.items).map((item) => ({ item, d: itemLocation(item, d) })),
)
const exactItem = (d, item) => d.section && d.item === item
const normalized = (str) =>
  str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]/g, '')
const escaped = (str) =>
  str.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
let list = []
try {
  list = JSON.parse(localStorage.getItem('sanford-list-v1') || '[]')
} catch {}
function save() {
  $('count').textContent = list.reduce((sum, v) => sum + (v.done ? 0 : (v.qty ?? 1)), 0)
  try {
    localStorage.setItem('sanford-list-v1', JSON.stringify(list))
  } catch {}
}
save()
function heading(title, symbol) {
  $('added').hidden = true
  closeSearch()
  panel.hidden = false
  panel.innerHTML =
    '<div class="heading">' +
    icon(symbol) +
    '<span>' +
    title +
    '</span><button title="Close">' +
    icon('X') +
    '</button></div>'
  panel.querySelector('button').onclick = () => {
    hidePanel()
    selected = null
  }
  panel.scrollTop = 0
}
function addItem(item, d) {
  if (!list.some((v) => normalized(v.item) === normalized(item)))
    list.push({ item, id: d?.id ?? -1, done: false })
  save()
}
let addedTimer
function addFromShelf({ item, d }) {
  const previous = list.find((v) => normalized(v.item) === normalized(item))
  const record = { item, id: d.id, done: false, qty: previous && !previous.done ? (previous.qty ?? 1) + 1 : 1 }
  if (previous) list[list.indexOf(previous)] = record
  else list.push(record)
  save()
  const notice = $('added')
  notice.querySelector('span').textContent = item + ' · ' + record.qty + ' in cart'
  notice.querySelector('button').onclick = () => {
    const i = list.indexOf(record)
    if (i !== -1) list.splice(i, 1, ...(previous ? [previous] : []))
    save()
    notice.hidden = true
  }
  notice.hidden = false
  clearTimeout(addedTimer)
  addedTimer = setTimeout(() => (notice.hidden = true), 3500)
}
function appendItem(item, d) {
  const row = document.createElement('div')
  row.className = 'row'
  row.innerHTML =
    packageThumbnail(d, item) +
    '<span>' +
    escaped(item) +
    (exactItem(d, item)
      ? '<small>' + d.code + ' · Section ' + d.section + ' · ' + d.size + '</small>'
      : itemLocation(item, d).code
        ? '<small>' + itemLocation(item, d).code + ' · Estimated</small>'
        : '') +
    '</span><button></button>'
  const b = row.querySelector('button')
  function update() {
    const saved = list.some((v) => normalized(v.item) === normalized(item))
    b.className = saved ? 'saved' : 'add'
    b.innerHTML = icon(saved ? 'Check' : 'Plus')
    b.title = (saved ? 'Remove ' : 'Add ') + item
    b.onclick = () => {
      if (saved) {
        list = list.filter((v) => normalized(v.item) !== normalized(item))
        save()
      } else addItem(item, exactItem(d, item) ? d : itemLocation(item, d.parent || d))
      update()
    }
  }
  update()
  panel.append(row)
}
function departmentPanel(d, chosen) {
  heading(d.name, d.icon)
  panel.insertAdjacentHTML(
    'beforeend',
    '<button class="primary">' + icon('PersonStanding') + 'Walk here</button>',
  )
  panel.querySelector('.primary').onclick = () => setMode('walk', d)
  const focusBay = d.code === 'A1' && chosen && chosen !== d.item
  if (focusBay) panel.insertAdjacentHTML('beforeend', '<p>Chilled produce & juice · Open refrigerated case</p>')
  else if (d.section)
    panel.insertAdjacentHTML(
      'beforeend',
      '<p>Section ' + d.section + ' · Confirmed in the Walmart app for the item below.</p>',
    )
  else if (d.code)
    panel.insertAdjacentHTML(
      'beforeend',
      '<p>' +
        d.department +
        ' · ' +
        (d.title === d.department ? 'Aisle shown in the Walmart app' : d.title) +
        '</p><small>Department suggestions · Item locations estimated</small>',
    )
  else if (d.items.length)
    panel.insertAdjacentHTML('beforeend', '<small>Shopping ideas · Approximate locations</small>')
  if (!d.code) {
    const codes = aisles
      .filter((a) => a.parent === d)
      .sort((a, b) => a.code.localeCompare(b.code, 'en', { numeric: true }))
    if (codes.length) {
      const links = document.createElement('div')
      links.className = 'aisle-links'
      for (const a of codes) {
        const button = document.createElement('button')
        button.textContent = a.code
        button.title = a.title
        button.onclick = () => go(a)
        links.append(button)
      }
      panel.append(links)
    }
    for (const a of verified) if (a.parent === d) resultButton(panel, a, a.item)
  }
  if (d.section && !focusBay) appendItem(d.item, d)
  if (chosen && chosen !== d.item) appendItem(chosen, d)
  if (focusBay) appendItem(d.item, d)
  for (const item of d.items) if (item !== chosen && item !== d.item) appendItem(item, d)
  if (!d.items.length) {
    const related = departments
      .filter((v) => v !== d && v.items.length)
      .sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z))
    panel.insertAdjacentHTML('beforeend', '<h4>Nearby</h4>')
    related.slice(0, 3).forEach((v) => resultButton(panel, v))
  }
}
function showList() {
  const scroll = panel.scrollTop
  heading(mode === 'walk' ? 'Cart' : 'My list', mode === 'walk' ? 'ShoppingBasket' : 'ListChecks')
  panel.insertAdjacentHTML(
    'beforeend',
    '<form id="manual"><input maxlength="82" placeholder="Add an item" aria-label="Add an item" required><button title="Add item">' +
      icon('Plus') +
      '</button></form>',
  )
  $('manual').onsubmit = (e) => {
    e.preventDefault()
    const item = e.target.firstChild.value.trim()
    if (!item) return
    const match = products.find((v) => normalized(v.item) === normalized(item))
    addItem(match?.item || item, match?.d)
    showList()
    $('manual').firstChild.focus()
  }
  if (!list.length)
    panel.insertAdjacentHTML(
      'beforeend',
      '<p>Select a department to browse shopping ideas, or type an item above.</p>',
    )
  for (const id of new Set(list.map((v) => v.id))) {
    const d = typeof id === 'string' ? byCode.get(id.slice(6)) : departments[id]
    panel.insertAdjacentHTML('beforeend', '<h4>' + (d?.name || 'Other items') + '</h4>')
    for (const record of list.filter((v) => v.id === id)) {
      const el = document.createElement('div')
      el.className = 'row' + (record.done ? ' done' : '')
      el.innerHTML =
        '<button title="Mark ' +
        (record.done ? 'needed' : 'done') +
        '" class="' +
        (record.done ? 'saved' : '') +
        '">' +
        icon(record.done ? 'Check' : 'CircleHelp') +
        '</button><button class="jump">' +
        escaped(record.item) +
        (d ? '<small>Show on map</small>' : '') +
        '</button><button title="Remove item">' +
        icon('Trash2') +
        '</button>'
      const [check, jump, remove] = el.children
      if (!record.done) {
        const quantity = document.createElement('div')
        quantity.className = 'quantity'
        quantity.innerHTML =
          '<button title="Decrease quantity">' +
          icon('Minus') +
          '</button><b></b><button title="Increase quantity">' +
          icon('Plus') +
          '</button>'
        const [minus, value, plus] = quantity.children
        value.textContent = record.qty ?? 1
        minus.disabled = (record.qty ?? 1) === 1
        function adjust(delta) {
          record.qty = (record.qty ?? 1) + delta
          save()
          showList()
        }
        minus.onclick = () => adjust(-1)
        plus.onclick = () => adjust(1)
        el.insertBefore(quantity, remove)
      }
      check.setAttribute('aria-label', check.title)
      if (!record.done) check.innerHTML = '○'
      check.onclick = () => {
        record.done = !record.done
        save()
        showList()
      }
      jump.onclick = d ? () => go(d, record.item) : check.onclick
      remove.onclick = () => {
        list.splice(list.indexOf(record), 1)
        save()
        showList()
      }
      panel.append(el)
    }
  }
  panel.scrollTop = scroll
}
$('list').onclick = () => {
  selected = null
  dirty = true
  showList()
}
function resultButton(parent, d, item) {
  const b = document.createElement('button')
  b.className = 'row'
  b.innerHTML =
    (packageThumbnail(d, item) || icon(d.icon)) +
    '<span>' +
    (item
      ? escaped(item) +
        '<small>' +
        d.name +
        (exactItem(d, item) ? ' · Section ' + d.section : ' · Approximate') +
        '</small>'
      : d.name + (d.code ? '<small>' + d.title + '</small>' : '')) +
    '</span>' +
    icon('ChevronRight')
  b.onclick = () => go(d, item)
  parent.append(b)
}
const searchAliases = new Map([
  ['Scallions', ['greenonions', 'cebollines']],
  ['Parsley', ['perejil']],
  ['Radishes', ['rabanos']],
  ['Broccoli', ['brocoli']],
  ['Refrigerated orange juice', ['refrigeratedjuice', 'chilledjuice']],
  ['Refrigerated apple juice', ['refrigeratedjuice', 'chilledjuice']],
  [byCode.get('A1').item, ['cutfruit', 'watermelonpieces', 'sandia']],
  ['Pineapple chunks', ['cutfruit']],
])
function find() {
  hidePanel()
  const q = normalized(search.value)
  results.hidden = false
  results.innerHTML = '<h4>' + (q ? 'Matches' : 'Explore the store') + '</h4>'
  results.scrollTop = 0
  const code = q.replace(/^aisle/, '').toUpperCase()
  const matches = destinations
    .filter((d) =>
      d.code
        ? q && (/\d/.test(code) || q.startsWith('aisle')) && d.code.startsWith(code)
        : normalized(d.name).includes(q),
    )
    .sort((a, b) => Number(b.code === code) - Number(a.code === code))
  const hits = products.filter(
    ({ item }) => normalized(item).includes(q) || searchAliases.get(item)?.some((alias) => alias.includes(q)),
  )
  if (!q) for (const a of verified) resultButton(results, a, a.item)
  else for (const p of hits) if (exactItem(p.d, p.item)) resultButton(results, p.d, p.item)
  for (let d of matches) resultButton(results, d)
  if (q) for (let p of hits) if (!exactItem(p.d, p.item)) resultButton(results, p.d, p.item)
  if (!matches.length && !hits.length) {
    results.innerHTML =
      '<p>No matching location in this model.</p><button class="row">' +
      icon('Plus') +
      'Add to my list</button>'
    results.querySelector('button').onclick = () => {
      addItem(search.value.trim())
      showList()
    }
  }
}
search.onfocus = search.oninput = find
search.onkeydown = (e) => {
  if (e.key === 'Enter') results.querySelector('button')?.click()
}
$('clear').onclick = closeSearch
document.addEventListener('pointerdown', (e) => {
  if (!$('finder').contains(e.target) && !results.hidden) closeSearch()
})
$('location').onclick = () => {
  heading('Supercenter', 'MapPin')
  panel.insertAdjacentHTML(
    'beforeend',
    '<p><b>Walmart #857</b><br>3653 S Orlando Dr, Sanford, FL 32773</p><p>This independent model follows the department map in the Walmart app. The back edge, dimensions, displays, shoppers and lighting are approximations. Aisle codes follow the zoomed map.</p><p>The Walmart app confirmed aisle and section for ' +
      verified.length +
      ' products. Their exact shelf heights and quantities are illustrative. Other product locations are estimates. There is no live inventory or checkout.</p><a href="https://www.walmart.com/store/857-sanford-fl" target="_blank" rel="noopener">Store details on Walmart.com ↗</a>',
  )
}
function toggleCrowd() {
  paused = !paused
  $('motion').textContent = paused ? 'Resume shoppers' : 'Pause shoppers'
}
$('motion').onclick = toggleCrowd
$('motion').textContent = paused ? 'Resume shoppers' : 'Pause shoppers'
$('help').onclick = () => {
  heading('Explore the store', 'CircleHelp')
  panel.insertAdjacentHTML(
    'beforeend',
    '<p><b>3D map</b><br>Drag up to lower the camera to floor level, down to rise, or sideways to rotate. Tilting keeps your zoom fixed. Right-drag or Shift-drag to pan. Scroll, pinch or use + and − to zoom. Press L for labels, P to pause shoppers and R to reset. Select a label or use search to jump to a department.</p><p><b>Walk</b><br>Double-click the floor or choose Walk here. Use WASD or the arrows to move and drag to look. Tap a product to add it to your cart. Tap again for another, or open Cart to adjust quantities. Shift speeds up. Escape returns to the map.</p><p><b>My list</b><br>Add items as you browse. Your list and Walk cart share the same items in this browser.</p>',
  )
}
