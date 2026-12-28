import { T, v, PI } from './art.js'
import { reflectYard } from './porch.js'
import { yard, mower } from './yard.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(26, 1, 0.05, 145)
const renderer = new T.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
})
document.body.prepend(renderer.domElement)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.1
scene.background = new T.Color(0x91caff)
scene.fog = new T.FogExp2(0xccddff, 0.0034)
const sky = new HDRLoader().load('./assets/sky.hdr', (tex) => {
  tex.mapping = T.EquirectangularReflectionMapping
  scene.environment = scene.background = tex
  scene.environmentIntensity = 0.35
  reflectYard(renderer, scene)
})
const sun = new T.DirectionalLight(0xffe7c0, 3.45)
sun.position.set(6.4, 8.2, -4.6)
Object.assign(sun.shadow.camera, {
  left: -10,
  right: 10,
  top: 9,
  bottom: -9,
  near: 0.3,
  far: 29,
})
sun.shadow.mapSize.set(4096, 4096)
sun.shadow.normalBias = 0.009
sun.shadow.bias = -0.00015
sun.castShadow = true
scene.add(sun, new T.HemisphereLight(0xfff9ff, 0xedce91, 0.54))
const ctl = new OrbitControls(cam, renderer.domElement)
ctl.maxPolarAngle = PI * 0.493
ctl.minDistance = 0.7
ctl.maxDistance = 92
ctl.enableDamping = true
ctl.zoomToCursor = true
function home() {
  // Flush orbit inertia before snapping back to the planting camera.
  ctl.enableDamping = false
  ctl.update()
  ctl.enableDamping = true
  const tall = cam.aspect < 0.95
  const dist = tall
    ? Math.max(30.5, 13 / cam.aspect)
    : Math.max(20.5, Math.min(29, 36.4 / cam.aspect))
  ctl.target.set(tall ? 0 : -0.17, 0.35, tall ? 0 : -0.63)
  cam.position
    .copy(ctl.target)
    .add(
      (tall ? v(-0.26, 0.966, 0) : v(0.009, 0.735, 0.68))
        .normalize()
        .multiplyScalar(dist),
    )
  ctl.update()
  ctl.startPosition = cam.position.clone()
  ctl.startTarget = ctl.target.clone()
}
function resize() {
  renderer.setSize(innerWidth, innerHeight)
  renderer.setPixelRatio(
    Math.min(
      1.6,
      devicePixelRatio,
      Math.sqrt(3800000 / innerWidth / innerHeight),
    ),
  )
  cam.aspect = innerWidth / innerHeight
  cam.updateProjectionMatrix()
  home()
}
resize()
addEventListener('resize', resize)
const foliage = yard(scene)
const mowers = [-1.45, 0, 1.45].map((z) => {
  let o = mower(scene)
  o.position.set(-4.89, 0, z)
  return o
})
import { game } from './game.js'
const play = game({ scene, cam, renderer, ctl, home, mowers })
import { lighting } from './light.js'
const render = lighting(renderer, scene, cam, ctl)
let last = performance.now()
window.view = { play, cam, ctl, renderer, scene, home }
let fps = 0,
  n = 0,
  then = performance.now()
function draw(now) {
  play.update(Math.min(0.12, (now - last) / 1000))
  last = now
  ctl.update()
  foliage(cam.position.distanceTo(ctl.target))
  render()
  if (++n && now - then > 1000) {
    window.view.fps = fps = (n * 1000) / (now - then)
    then = now
    n = 0
  }
  requestAnimationFrame(draw)
}
document.querySelector('#loading').remove()
requestAnimationFrame(draw)
