export const spacing = 44
export function pattern(i) {
  if (i === 0) return ['ramp', 'low', null]
  if (i === 1) return [null, 'high', 'moving']
  const safe = Math.floor(Math.random() * 3)
  const types = ['low', 'high', 'train', 'ramp', 'moving']
  const row = Array.from({ length: 3 }, (_, j) =>
    j === safe ? null : types[Math.floor(Math.random() * 5)],
  )
  if (Math.random() < 0.25) row[(safe + 1) % 3] = null
  return row
}
// Moving cars reach the player at the row marker and depart faster.
export function front(type, d) {
  return type === 'moving' ? d * 1.38 : d
}
export function collide(p, item, d) {
  const { type, lane } = item
  if (!type || item.spent) return
  const dx = p.x - lane * 3,
    car = ['ramp', 'moving', 'train'].includes(type)
  if (Math.abs(dx) > (car ? 1.48 : 1.4)) return
  const z = -front(type, d)
  if (type === 'ramp' && z >= 0 && z < 7) {
    const h = (z * 3) / 7
    if (p.y <= h + 0.17 && p.vy <= 0 && p.y >= h - 0.3) p.land(h)
    else if (p.y < h - 0.3) return deflect(p, lane, dx)
    return
  }
  const depth = z - (type === 'ramp' ? 7 : 0)
  if (depth < -0.12 || depth > (car ? 14 : 0.45)) return
  if (car && p.y >= 2.81) {
    if (p.vy <= 0 && p.y <= 3.1) p.land(3)
    return
  }
  if (
    (type === 'low' && p.y > 0.82) ||
    (type === 'high' && ((p.slide && p.y < 0.14) || p.y > 2.65))
  )
    return
  if (Math.abs(dx) > 1.02 || (car && depth > 0.48)) return deflect(p, lane, dx)
  item.spent = true
  return p.hit(false)
}
function deflect(p, lane, dx) {
  const side = Math.sign(dx) || 1
  p.lane = Math.max(-1, Math.min(1, lane + side))
  p.move = null
  p.x = lane * 3 + side * 1.51
  return p.hit(true)
}
