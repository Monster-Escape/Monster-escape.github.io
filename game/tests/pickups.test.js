import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { Player } from '../src/player.js'
import { coins } from '../src/coins.js'
import { power, powers } from '../src/powers.js'
import { collide } from '../src/obstacles.js'

test('each rotating pickup activates and expires', () => {
  const pool = power(new Scene()),
    p = new Player()
  Object.keys(powers).forEach((key, i) => {
    pool.reset(i * 2, ['train', null, 'low'], false)
    pool.step(p, -14, (name) => assert.equal(name, key))
    assert.equal(p.powers[key], powers[key][2])
    for (let j = 0; j < 2000; j++) p.step(1 / 120)
    assert.equal(p.powers[key], 0)
  })
})
test('magnet pulls coins from another lane exactly once per spawn', () => {
  const pool = coins(new Scene()),
    p = new Player()
  let total = 0
  for (let i = 0; i < 2; i++) {
    pool.reset([null, 'train', 'train'], 2, false)
    p.powers.magnet = 0
    pool.step(p, 1, () => total++)
    assert.equal(total, i * 8)
    p.powers.magnet = 3
    for (let d = 15; d > -15; d -= 0.1) pool.step(p, d, () => total++)
    assert.equal(total, (i + 1) * 8)
  }
})
test('shield absorbs one frontal hit', () => {
  const p = new Player()
  p.powers.shield = 8
  assert.equal(collide(p, { lane: 0, type: 'moving' }, 0), 'shield')
  assert.equal(p.powers.shield, 0)
  assert.equal(p.dead, false)
  p.step(2)
  assert.equal(collide(p, { lane: 0, type: 'low' }, 0), 'crash')
})
test('super jump lands on train and drops back to track', () => {
  const p = new Player(),
    train = { lane: 0, type: 'train' }
  p.powers.spring = 3
  p.input('up')
  let landed = false
  for (let d = 6; d > -26; d -= 20 / 120) {
    p.step(1 / 120)
    collide(p, train, d)
    if (p.ground && p.y === 3) landed = true
  }
  assert.ok(landed && !p.dead)
  assert.equal(p.y, 0)
})
