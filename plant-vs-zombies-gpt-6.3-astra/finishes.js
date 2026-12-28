import { T, mat, tile } from './art.js'
const loader = new T.TextureLoader(),
  textures = new Map()
function load(name) {
  if (!textures.has(name)) {
    const t = loader.load('assets/' + name + '.png')
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.anisotropy = 8
    textures.set(name, t)
  }
  return textures.get(name)
}
export function finish(
  name,
  width,
  tint = 0xffffff,
  metalness = 0,
  roughness = 1,
  strength = 1,
) {
  const map = load(name),
    normalMap = load(name + '-relief')
  map.colorSpace = T.SRGBColorSpace
  const m = mat(tint, {
    map,
    normalMap,
    normalScale: new T.Vector2(strength, strength),
    metalness,
    roughness,
  })
  m.metres = width
  m.projectBox = true
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      'float roughnessFactor=clamp(roughness*texture2D(normalMap,vNormalMapUv).a,.15,1.);',
    )
  }
  return m
}
export function masonry(name, width, color, strength) {
  const m = mat(color, { ...tile(name, 1, 1, strength), roughness: 0.87 })
  m.metres = width
  m.projectBox = true
  return m
}
export const steel = finish('machined', 0.22, 0xc1c4c4, 0.78),
  iron = finish('machined', 0.24, 0x484846, 0.48, 1.22),
  brass = finish('machined', 0.165, 0xffbe61, 0.73, 0.92, 0.76),
  rubber = finish('machined', 0.162, 0x292829, 0.02, 1.96, 1.14),
  enamel = finish('enamel', 0.375, 0xfff9eb, 0.26),
  oak = finish('oak', 0.87),
  walnut = finish('oak', 0.74, 0xaf967d),
  clay = finish('terracotta', 0.62)
