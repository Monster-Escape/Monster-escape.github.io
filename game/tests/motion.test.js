import test from 'node:test'
import assert from 'node:assert/strict'
import { Player } from '../src/player.js'
import { runner } from '../src/runner.js'
import { cycle } from '../src/sculpt.js'

test('lane travel accelerates and brakes, while camera settles without overshoot', () => {
  const p = new Player()
  p.input('right')
  const steps = []
  for (let i = 0; i < 100; i++) {
    const prev = p.x
    p.step(1 / 120)
    assert.ok(p.x >= prev && p.x <= 3 && p.followX <= 3)
    steps.push(p.x - prev)
  }
  assert.ok(steps[0] < steps[6] * 0.2 && steps[12] < steps[6] * 0.2)
  assert.ok(Math.abs(p.followX - 3) < 0.001 && Math.abs(p.bank) < 0.001)
})
test('chaining two lanes carries momentum and reaches the destination', () => {
  const p = new Player()
  p.lane = -1
  p.x = -3
  p.input('right')
  for (let i = 0; i < 8; i++) p.step(1 / 120)
  const v = p.move.v
  p.input('right')
  p.step(1 / 120)
  assert.ok(Math.abs(p.move.v - v) < 3)
  for (let i = 0; i < 40; i++) p.step(1 / 120)
  assert.equal(p.x, 3)
})
test('stride wraps without a discontinuity in position or slope', () => {
  const keys = [0.31, -0.08, -0.489, -0.665, -0.526, -0.16, 0.244, 0.467]
  const e = 0.000001
  assert.equal(cycle(keys, 0), cycle(keys, 1))
  assert.ok(
    Math.abs(
      cycle(keys, e) - cycle(keys, 0) - (cycle(keys, 1) - cycle(keys, 1 - e)),
    ) < 1e-8,
  )
})
test('animated rig stays finite over jumps, lane transitions and slides', () => {
  const body = runner(),
    p = new Player()
  for (let i = 0; i < 180; i++) {
    if (i === 1) p.input('right')
    if (i === 37) p.input('up')
    if (i === 101) p.input('down')
    p.step(1 / 120)
    body.pose(i * 0.11, p)
    body.updateMatrixWorld(true)
    body.traverse((n) =>
      assert.ok(n.matrixWorld.elements.every(Number.isFinite)),
    )
  }
})

for (const hz of [30, 60, 90, 120, 144]) {
  test('lane controls stay responsive at ' + hz + ' Hz', () => {
    const p = new Player()
    function frame() {
      const parts = Math.ceil(120 / hz)
      for (let j = 0; j < parts; j++) p.step(1 / (parts * hz))
    }
    p.input('right')
    frame()
    assert.ok(p.x > 0)
    const pos = p.x
    p.input('left')
    frame()
    assert.ok(p.x < pos)
    p.input('left')
    for (let i = 0; i < Math.ceil(0.13 * hz); i++) frame()
    assert.equal(p.x, -3)
    p.input('right')
    frame()
    const x = p.x
    p.input('right')
    for (let i = 0; i < Math.ceil(0.25 * hz); i++) {
      frame()
      assert.ok(p.x <= 3 && p.x > x)
    }
    assert.equal(p.x, 3)
  })
}
