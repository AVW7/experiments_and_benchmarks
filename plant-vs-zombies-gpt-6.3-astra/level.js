// Board coordinates are metres. Row centres are 145 cm apart.
export const prices = [100, 50, 150],
  delays = [4, 5, 17]
// Time from wave start, lane, cone. All arrivals walk through the right hedge.
const edge = 4.5
const arrivals = [
  [0, 0, 0],
  [2, 1, 1],
  [6, 2, 0],
  [10, 0, 0],
  [15, 1, 0],
  [18, 2, 1],
  [21, 0, 1],
  [24, 1, 0],
  [28, 0, 0],
  [30, 2, 0],
  [36, 1, 1],
  [38, 2, 1],
  [40, 0, 1],
  [42, 1, 0],
  [43, 0, 0],
  [44, 2, 0],
  [49, 2, 1],
  [51, 0, 0],
  [52, 1, 1],
]
export const total = arrivals.length
export const zAt = (row) => (row - 1) * 1.45
export class Level {
  constructor(cue = () => {}) {
    this.cue = cue
    this.mode = 'ready'
    this.time = 0
    this.cash = 175
    this.cool = [0, 0, 0]
    this.next = 0
    this.sky = 4
    this.down = 0
    this.plants = []
    this.enemies = []
    this.peas = []
    this.drops = []
    this.effects = []
    this.mowers = [-4.89, -4.89, -4.89]
    for (const pos of [
      [0, 0, 1],
      [1, 0, 0],
      [1, 1, 1],
      [4, 1, 0],
      [0, 2, 1],
      [1, 2, 1],
      [3, 2, 0],
    ])
      this.grow(...pos)
    this.drop(-3.97, 1.67, 1.18)
    this.drop(-1.4, -2.98, 1.8)
  }
  grow(c, r, type) {
    this.plants.push({
      x: c - 4,
      r,
      type,
      hp: 4,
      fire: type ? 6 + this.plants.length : 0,
      kick: 0,
      age: this.mode === 'ready' && type !== 2 ? 1 : 0,
    })
  }
  spawn(r, cone, x = edge + 1.05) {
    if (this.mode === 'run') this.cue('groan', x, r)
    this.enemies.push({
      x,
      r,
      hp: cone ? 16 : 7,
      cone,
      death: 0,
      hit: 0,
      step: r * 2 + 1,
      bite: false,
    })
  }
  drop(x, z, y) {
    this.drops.push({ x, z, y, age: 0 })
  }
  collect(d) {
    if (!this.drops.includes(d)) return
    this.drops.splice(this.drops.indexOf(d), 1)
    this.cash += 25
    this.cue('collect', d.x, d.z / 1.45 + 1)
  }
  buy(c, r, type) {
    if (c < 0 || r < 0 || c > 8 || r > 2) return 'Plant on the grass'
    if (this.cool[type] > 0) return 'Seed recharging'
    if (this.cash < prices[type]) return 'Collect more sun'
    if (this.plants.some((p) => p.r === r && p.x === c - 4))
      return 'Choose an empty square'
    this.cash -= prices[type]
    this.cool[type] = delays[type]
    this.grow(c, r, type)
    this.cue('plant', c - 4, r)
  }
  impact(x, r, big = false) {
    this.cue(big ? 'blast' : 'hit', x, r)
    this.effects.push({ x, r, big, age: 0 })
  }
  landed(e, x, z) {
    if (e.landed || e.hp > 0) return
    e.landed = true
    this.cue('fall', x, z / 1.45 + 1)
    this.effects.push({ x, z, landing: true, age: 0 })
  }
  damage(e, n, source = 'pea', origin) {
    if (e.hp <= 0) return
    e.hp -= n
    e.hit = 1
    if (e.hp <= 0) {
      this.down++
      e.source = source
      e.dx = origin ? e.x - origin.x : 1
      e.dz = origin ? zAt(e.r) - zAt(origin.r) : 0
      e.lifetime = source === 'blast' ? 2.5 : 1.95
    } else if (e.hp <= 7) e.cone = 0
  }
  tick(dt) {
    if (this.mode !== 'run') return
    this.time += dt
    this.sky -= dt
    this.cool = this.cool.map((x) => Math.max(0, x - dt))
    if (this.sky <= 0) {
      this.drop(Math.random() * 7 - 3.5, Math.random() * 3.9 - 1.95, 4.2)
      this.sky = 6
    }
    if (this.next < arrivals.length && this.time >= arrivals[this.next][0]) {
      let [, r, k] = arrivals[this.next++]
      this.spawn(r, k)
    }
    for (let d of this.drops) {
      d.y = Math.max(0.54, d.y - dt * 0.92)
      d.age += dt
    }
    this.drops = this.drops.filter((d) => d.age < 12)
    for (let p of this.plants) {
      p.age += dt
      p.fire -= dt
      p.kick = Math.max(0, p.kick - 4 * dt)
      if (p.type === 2 && p.age > 0.85) {
        this.impact(p.x, p.r, true)
        p.hp = 0
        for (let e of this.enemies)
          if (
            e.x <= edge &&
            Math.abs(e.r - p.r) <= 1 &&
            Math.abs(e.x - p.x) < 1.69
          )
            this.damage(e, 100, 'blast', p)
      } else if (p.type === 1 && p.fire <= 0) {
        this.drop(p.x + 0.32, zAt(p.r) + 0.35, 1.42)
        this.cue('sprout', p.x, p.r)
        p.fire = 14
      } else if (
        p.type === 0 &&
        p.fire <= 0 &&
        this.enemies.some(
          (e) => e.hp > 0 && e.x <= edge && e.r === p.r && e.x > p.x - 0.17,
        )
      ) {
        this.peas.push({ x: p.x + 0.26, r: p.r })
        this.cue('shot', p.x, p.r)
        p.kick = 1
        p.fire = 1.47
      }
    }
    for (let a of this.peas) {
      a.x += dt * 3.42
      let hit = this.enemies.find(
        (e) =>
          e.r === a.r &&
          e.x <= edge &&
          e.hp > 0 &&
          a.x >= e.x - 0.4 &&
          a.x <= e.x + 0.29,
      )
      if (hit) {
        this.damage(hit, 1)
        this.impact(a.x, a.r)
        a.x = 7
      }
    }
    this.peas = this.peas.filter((a) => a.x < 5)
    for (let e of this.enemies) {
      e.hit = Math.max(0, e.hit - 4 * dt)
      if (e.hp <= 0) {
        e.death += dt
        continue
      }
      // Quicker approach off the lawn. Don't let plants, peas or mowers
      // interact with an enemy still concealed by the hedge.
      if (e.x > edge) {
        e.step += dt * 4.4
        e.x = Math.max(edge, e.x - dt * 0.7)
        continue
      }
      const phase = e.step
      e.step += dt * 3.2
      let food = this.plants.find(
        (p) => p.hp > 0 && p.r === e.r && p.x <= e.x + 0.15 && e.x - p.x < 0.57,
      )
      // Match jaw closures and planted feet to the poseZombie oscillators.
      if (food) {
        if (
          !e.bite ||
          Math.floor((phase * 3.8 - 1.57) / (2 * Math.PI)) !==
            Math.floor((e.step * 3.8 - 1.57) / (2 * Math.PI))
        ) {
          this.cue('bite', e.x, e.r)
        }
      } else if (Math.floor(phase / Math.PI) !== Math.floor(e.step / Math.PI)) {
        this.cue('step', e.x, e.r)
      }
      e.bite = !!food
      if (food) food.hp -= dt
      else e.x -= dt * (e.cone ? 0.207 : 0.238)
      let m = this.mowers[e.r]
      if (m === -4.89 && e.x < -4.36) {
        this.mowers[e.r] += 0.01
        this.cue('mower', m, e.r)
      }
      if (m > -4.89 && m < 5.3 && e.x < m + 0.5) this.damage(e, 100, 'mower')
      if (e.x < -5.43 && e.hp > 0) {
        this.mode = 'lost'
        return
      }
    }
    this.mowers = this.mowers.map((x) =>
      x > -4.89 ? Math.min(6, x + dt * 5) : x,
    )
    this.plants = this.plants.filter((p) => p.hp > 0)
    this.enemies = this.enemies.filter((e) => e.hp > 0 || e.death < e.lifetime)
    this.effects = this.effects.filter(
      (a) => (a.age += dt) < (a.big ? 4.2 : a.landing ? 0.85 : 0.24),
    )
    if (this.next === arrivals.length && !this.enemies.length) this.mode = 'won'
  }
}
