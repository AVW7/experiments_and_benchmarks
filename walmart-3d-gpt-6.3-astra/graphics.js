import * as T from 'three'
let seed = 32943
export function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
export const pick = (a) => a[Math.floor(random() * a.length)]
export function canvas(w, h) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  return el.getContext('2d')
}
export function texture(ctx) {
  const t = new T.CanvasTexture(ctx.canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
function print(c, str, x, y, w, h, color = '#fff', bold = 800) {
  c.fillStyle = color
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = bold + ' ' + h + 'px Arial'
  c.fillText(str, x, y, w)
}
export function sign(label, bg, fg, aspect = 4) {
  const h = 156,
    w = Math.round(h * aspect),
    c = canvas(w, h)
  c.fillStyle = bg
  c.fillRect(0, 0, w, h)
  if (label === 'SKU') {
    c.fillStyle = '#ffb400'
    c.fillRect(0, 0, w * 0.24, h)
    c.fillStyle = '#13171e'
    for (let i = 0; i < 48; i++) c.fillRect(w * 0.58 + i * 5, 29, 1 + (i % 4), 86)
    print(c, 'VALUE', w * 0.12, h * 0.52, w * 0.21, 37, '#18160b')
    print(c, 'SHELF', w * 0.405, h * 0.38, w * 0.25, 36, '#13171e')
    c.fillRect(w * 0.28, 96, w * 0.22, 10)
  } else if (label === 'Walmart') {
    print(c, label, w * 0.427, h * 0.52, w * 0.7, h * 0.79, fg, 900)
    c.translate(w * 0.871, h * 0.48)
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3)
      c.fillStyle = '#ffbf11'
      c.beginPath()
      c.roundRect(-7, 14, 14, 41, 6)
      c.fill()
    }
  } else if (label.startsWith('✳ ')) {
    print(c, label.slice(2), w * 0.55, h * 0.52, w * 0.71, h * 0.59, fg, 800)
    const offset = Math.min(w * 0.37, c.measureText(label.slice(2)).width / 2)
    c.translate(Math.max(52, w * 0.55 - offset - 64), h * 0.5)
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3)
      c.fillStyle = '#ffc220'
      c.beginPath()
      c.roundRect(-6, 13, 12, 36, 5)
      c.fill()
    }
  } else if (label.includes('|')) {
    const [a, b] = label.split('|')
    c.fillStyle = '#ffc321'
    c.fillRect(0, 0, w * 0.3, h)
    print(c, a, w * 0.15, h * 0.52, w * 0.25, h * 0.53, '#102e5a')
    print(c, b, w * 0.645, h * 0.51, w * 0.62, h * 0.39, fg)
  } else print(c, label, w * 0.5, h * 0.52, w * 0.88, h * 0.62, fg)
  return c
}
export function screen() {
  const c = canvas(512, 280),
    g = c.createLinearGradient(0, 0, 430, 280)
  g.addColorStop(0, '#212462')
  g.addColorStop(0.4, '#da396b')
  g.addColorStop(0.69, '#ff9849')
  g.addColorStop(1, '#fde78b')
  c.fillStyle = g
  c.fillRect(0, 0, 512, 280)
  c.fillStyle = '#fff1b1'
  c.beginPath()
  c.arc(339, 144, 56, 0, 7)
  c.fill()
  for (let i = 0; i < 4; i++) {
    c.fillStyle = ['#d96059', '#8f3965', '#49376a', '#1f2355'][i]
    c.beginPath()
    c.moveTo(0, 280)
    for (let x = 0; x <= 512; x += 8) c.lineTo(x, 146 + 29 * i + Math.sin(x / 56 + i * 3) * 30 + random() * 8)
    c.lineTo(512, 280)
    c.fill()
  }
  return c
}
