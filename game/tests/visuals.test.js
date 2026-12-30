import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Matrix4, Vector3 } from 'three'
import { climate } from '../src/environment.js'
import { coins } from '../src/coins.js'
import { Player } from '../src/player.js'
test('rainy night cycles through sunrise, clear day and dusk', () => {
  assert.equal(climate(0).storm, 1)
  assert.equal(climate(0).day, 0)
  assert.ok(climate(13).dusk > 0.95)
  assert.equal(climate(26).day, 1)
  assert.equal(climate(26).storm, 0)
  assert.ok(climate(39).dusk > 0.95)
  assert.deepEqual(climate(52), climate(0))
})
test('magnet visibly bends coins toward a moving player before scoring', () => {
  const p = new Player(),
    scene = new Scene(),
    pool = coins(scene)
  pool.reset([null, 'train', 'high'], 2, false)
  p.powers.magnet = 3
  let total = 0
  const position = new Vector3(),
    matrix = new Matrix4()
  function step(n) {
    for (let j = 0; j < n; j++) pool.step(p, 15, () => total++, 1 / 120)
    pool.draw(15, 0)
    scene.children[0].getMatrixAt(0, matrix)
    position.setFromMatrixPosition(matrix)
  }
  step(25)
  assert.equal(total, 0)
  assert.ok(position.x > -3 && position.x < 0 && position.y > 1.5)
  p.x = 3
  p.y = 1.4
  step(29)
  assert.ok(position.x > 2.8 && position.y > 2.5 && position.z > -0.5)
  assert.equal(total, 0)
  step(4)
  assert.ok(total > 0)
})
