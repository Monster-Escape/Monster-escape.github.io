export class Player {
  constructor() {
    Object.assign(this, {
      x: 0,
      lane: 0,
      move: null,
      bank: 0,
      followX: 0,
      followV: 0,
      crouch: 0,
      airBlend: 0,
      followY: 0,
      y: 0,
      vy: 0,
      slide: 0,
      guard: 0,
      immune: 0,
      ground: true,
      dead: false,
      powers: {},
      jumpBuffer: 0,
      grace: 0,
    })
  }
  input(k) {
    if (k === 'left' || k === 'right')
      this.lane = Math.max(
        -1,
        Math.min(1, this.lane + (k === 'right' ? 1 : -1)),
      )
    if (k === 'up' && !this.ground && !this.grace) this.jumpBuffer = 0.126
    if (k === 'up' && (this.ground || this.grace > 0)) {
      this.jumpBuffer = 0
      this.grace = 0
      this.vy = this.powers.spring ? 17.4 : 12.4
      this.ground = false
      this.slide = 0
      return 'jump'
    }
    if (k === 'down') {
      this.jumpBuffer = 0
      this.slide = 0.61
      if (!this.ground) this.vy = -29
      return 'slide'
    }
  }
  step(dt) {
    for (const k of ['slide', 'guard', 'immune', 'grace', 'jumpBuffer'])
      this[k] = Math.max(0, this[k] - dt)
    for (const k in this.powers)
      this.powers[k] = Math.max(0, this.powers[k] - dt)
    if (this.jumpBuffer > 0 && this.ground) this.input('up')
    this.travel(dt)
    this.vy -= 38 * dt
    this.y += this.vy * dt
    this.ground = false
    if (this.y <= 0) this.land(0)
  }
  travel(dt) {
    const dest = this.lane * 3
    if (this.move?.dest !== dest && dest !== this.x) {
      const delta = dest - this.x
      // Preserve velocity when a second tap extends the same lane change.
      const v = this.move?.v || 0
      this.move = {
        dest,
        delta,
        start: this.x,
        elapsed: 0,
        v,
        initial:
          Math.sign(delta) === Math.sign(v)
            ? Math.sign(v) * Math.min(Math.abs(v), 49)
            : 0,
        duration: Math.max(0.058, 0.096 * Math.sqrt(Math.abs(delta) / 3)),
      }
    }
    if (this.x === dest) this.move = null
    const m = this.move
    const old = this.x
    if (m) {
      m.elapsed += dt
      const u = Math.min(1, m.elapsed / m.duration)
      this.x =
        m.start +
        m.delta * u * u * (3 - 2 * u) +
        m.initial * m.duration * u * (1 - u) ** 2
      m.v = (this.x - old) / dt
      if (u >= 1 - 1e-8) {
        this.x = m.dest
        this.move = null
      }
    }
    const lean = Math.max(-1, Math.min(1, (this.x - old) / dt / 32))
    this.bank += (lean - this.bank) * (1 - Math.exp(-dt * 35))
    // Damped camera tracking prevents a hard stop at the lane centre.
    // Exact critically damped spring step, stable under irregular frame times.
    const rate = 39,
      decay = Math.exp(-rate * dt),
      error = this.followX - this.x
    const impulse = this.followV + rate * error
    this.followX = this.x + (error + impulse * dt) * decay
    this.followV = (this.followV - rate * impulse * dt) * decay
    this.followY += (this.y - this.followY) * (1 - Math.exp(-dt * 15))
    this.crouch +=
      ((this.slide > 0 ? 1 : 0) - this.crouch) * (1 - Math.exp(-dt * 34))
    this.airBlend +=
      ((this.ground ? 0 : 1) - this.airBlend) * (1 - Math.exp(-dt * 20))
  }
  land(y) {
    this.y = y
    this.vy = 0
    this.grace = 0.065
    this.ground = true
  }
  hit(side) {
    if (this.immune) return
    if (this.powers.shield) {
      this.powers.shield = 0
      this.immune = 1.6
      return 'shield'
    }
    if (side && !this.guard) {
      this.guard = 7
      this.immune = 0.65
      return 'bump'
    }
    this.dead = true
    return 'crash'
  }
}
