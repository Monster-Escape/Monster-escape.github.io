let ctx
const effects = {
  magnet: [360, 1420, 0.45],
  spring: [170, 1990, 0.3],
  shield: [1440, 370, 0.48],
  double: [650, 1920, 0.37],
  roar: [128, 29, 1.22],
  coin: [940, 1540, 0.095],
  jump: [270, 710, 0.19],
  slide: [310, 78, 0.16],
  bump: [165, 51, 0.27],
  crash: [240, 32, 0.59],
  play: [420, 840, 0.17],
  boost: [455, 1650, 0.34],
}
export const audio = {
  muted: false,
  unlock() {
    if (!window.AudioContext) return
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume()
  },
  play(key) {
    if (!ctx || this.muted || !key) return
    const [from, to, duration] = effects[key] || effects.boost
    const osc = ctx.createOscillator(),
      volume = ctx.createGain(),
      now = ctx.currentTime
    osc.type = key === 'roar' || key === 'crash' ? 'sawtooth' : 'triangle'
    osc.frequency.setValueAtTime(from, now)
    osc.frequency.exponentialRampToValueAtTime(to, now + duration)
    volume.gain.setValueAtTime(0.0001, now)
    volume.gain.linearRampToValueAtTime(0.115, now + 0.009)
    volume.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    if (key === 'roar') {
      const filter = ctx.createBiquadFilter()
      filter.frequency.setValueAtTime(760, now)
      filter.frequency.exponentialRampToValueAtTime(128, now + duration)
      const mod = ctx.createOscillator(),
        depth = ctx.createGain()
      mod.frequency.value = 31
      depth.gain.value = 24
      mod.connect(depth).connect(osc.frequency)
      mod.start()
      mod.stop(now + duration)
      osc.connect(filter).connect(volume).connect(ctx.destination)
    } else osc.connect(volume).connect(ctx.destination)
    osc.start()
    osc.stop(now + duration)
  },
}
