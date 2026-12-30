import test from 'node:test'
import assert from 'node:assert/strict'
import { Player } from '../src/player.js'
import { pattern, spacing, collide } from '../src/obstacles.js'
test('clear lane and enough time to cross two lanes at full speed', () => {
  const p = new Player()
  p.x = -3
  p.input('right')
  for (let t = 0; t < (spacing - 21) / 30; t += 1 / 120) p.step(1 / 120)
  assert.equal(p.x, 3)
  for (let i = 0; i < 5000; i++) assert.ok(pattern(i).includes(null))
})
for (const [type, key] of [
  ['low', 'up'],
  ['high', 'down'],
  ['ramp', null],
  ['train', ''],
  ['moving', ''],
]) {
  test(type, () => {
    for (const speed of [22, 30]) {
      const p = new Player(),
        item = { type, lane: 0 }
      p.input(key)
      let top = 0
      for (let d = speed * 0.27; d > -33; d -= speed / 120) {
        p.step(1 / 120)
        collide(p, item, d)
        top = Math.max(top, p.y)
      }
      assert.equal(p.dead, key === '')
      if (type === 'ramp') assert.equal(top, 3)
    }
  })
}
test('guard catches second hit', () => {
  const p = new Player()
  p.x = 1.3
  assert.equal(collide(p, { type: 'train', lane: 0 }, -2), 'bump')
  p.step(0.7)
  p.x = 1.3
  assert.equal(collide(p, { type: 'train', lane: 0 }, -3), 'crash')
})
