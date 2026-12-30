import { spacing } from './obstacles.js'

const initial = 22,
  limit = 30,
  growth = 0.006
const capTime = Math.log(limit / initial) / growth
// Integral of speed = min(limit, initial + growth * distance).
export function distanceAt(seconds) {
  return (
    (initial * Math.expm1(growth * Math.min(seconds, capTime))) / growth +
    limit * Math.max(0, seconds - capTime)
  )
}
const first = distanceAt(50)
const firstSpan = Math.round((first - 14) / spacing)
// Offset just the scenery so the first bridge joint reaches the runner at 50s.
export const sceneryOffset = first - (14 + firstSpan * spacing)
const boundaries = [50, 110, 180, 260].map(
  (t) => firstSpan + Math.round((distanceAt(t) - first) / spacing),
)
const repeatLength = Math.round((90 * limit) / spacing)
const types = ['city', 'sky', 'sea']
export function route(i) {
  const section = boundaries.findIndex((boundary) => i < boundary)
  if (section !== -1) return types[section % 3]
  return types[(4 + Math.floor((i - boundaries[3]) / repeatLength)) % 3]
}
export function atmosphere(distance) {
  // Blend the lighting across the joint, independently of obstacle positions.
  const x = (distance - 14 - sceneryOffset) / spacing - 0.5
  const i = Math.floor(x),
    f = x - i,
    u = f * f * (3 - 2 * f)
  const a = route(i),
    b = route(i + 1)
  function weight(type) {
    return (a === type ? 1 - u : 0) + (b === type ? u : 0)
  }
  return { air: weight('sky'), sea: weight('sea') }
}
