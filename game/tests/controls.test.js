import test from 'node:test'
import assert from 'node:assert/strict'
import { Player } from '../src/player.js'
function advance(player, frames) {
  for (let i = 0; i < frames; i++) player.step(1 / 120)
}
test('lane change starts in the next physics tick and finishes within 96 ms', () => {
  const p = new Player()
  p.input('right')
  advance(p, 1)
  assert.ok(p.x > 0)
  advance(p, 10)
  p.step(0.096 - 11 / 120)
  assert.equal(p.x, 3)
})
test('jump can be buffered just before landing', () => {
  const p = new Player()
  p.input('up')
  advance(p, 69)
  assert.ok(!p.ground)
  p.input('up')
  advance(p, 12)
  assert.ok(p.vy > 0)
})
test('down cancels a jump, then up cancels a slide', () => {
  const p = new Player()
  p.input('up')
  advance(p, 33)
  p.input('down')
  advance(p, 10)
  assert.ok(p.ground && p.slide > 0)
  p.input('up')
  assert.ok(!p.slide && p.vy > 0)
})
test('rapid left and right commands reverse movement immediately in the air', () => {
  const p = new Player()
  p.input('up')
  p.input('left')
  advance(p, 4)
  const x = p.x
  p.input('right')
  advance(p, 1)
  assert.ok(p.x > x && p.y > 0)
})
