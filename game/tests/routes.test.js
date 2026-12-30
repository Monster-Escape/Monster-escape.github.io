import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route, atmosphere, sceneryOffset, distanceAt } from '../src/routes.js'
import { spacing } from '../src/obstacles.js'
function at(t) {
  return route(Math.floor((distanceAt(t) - 14 - sceneryOffset) / spacing))
}
test('the first span of sky meets the player after 50 seconds', () => {
  assert.equal(at(0), 'city')
  assert.equal(at(49.999), 'city')
  assert.equal(at(50), 'sky')
  assert.equal(at(50.001), 'sky')
  assert.equal(at(0), 'city')
})
test('sections grow by about 10s, then alternate at about 90s indefinitely', () => {
  const changes = []
  let current = at(0)
  for (let i = 1; i <= 7500; i++) {
    const next = at(i / 10)
    if (next !== current) {
      changes.push([i / 10, next])
      current = next
    }
  }
  assert.deepEqual(
    changes.map((c) => c[1]),
    ['sky', 'sea', 'city', 'sky', 'sea', 'city', 'sky', 'sea', 'city'],
  )
  let last = 0
  changes.forEach(([t], i) => {
    assert.ok(Math.abs(t - last - Math.min(90, 50 + i * 10)) < 1.5)
    last = t
  })
})
test('lighting follows the scenery with continuous transitions', () => {
  for (let i = 0; i < 500; i++) {
    const center = 14 + sceneryOffset + i * spacing + spacing / 2
    const a = atmosphere(center)
    assert.ok(Math.abs(a.air - Number(route(i) === 'sky')) < 0.001)
    assert.ok(Math.abs(a.sea - Number(route(i) === 'sea')) < 0.001)
  }
  for (let d = 0; d < 16000; d++) {
    const a = atmosphere(d),
      b = atmosphere(d + 1)
    assert.ok(
      a.air + a.sea <= 1.00001 &&
        Math.abs(a.air - b.air) < 0.035 &&
        Math.abs(a.sea - b.sea) < 0.035,
    )
  }
})
