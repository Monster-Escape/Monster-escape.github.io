import * as T from 'three'
import { kit, white } from './art.js'
export const powers = {
  magnet: ['Magnet', 0xf72e54, 10],
  shield: ['Shield', 0x077cff, 15],
  double: ['2× score', 0xa642fe, 12],
  spring: ['Super jump', 0x00bf75, 10],
}
function icon(k) {
  const { box: B, disc: D, mesh } = kit()
  D(powers[k][1], 0, 0, 0, 0.62, 0.28, Math.PI / 2)
  D(white, 0, 0, 0, 0.66, 0.22, Math.PI / 2)
  for (const s of [-1, 1]) {
    const bar = (x, y, w, h, a = 0) =>
      B(white, s * x, y, 0.165, w, h, 0.073, 0, 0, 0, s * a)
    if (k === 'magnet') {
      bar(0.23, 0.05, 0.15, 0.54)
      bar(0.12, -0.23, 0.28, 0.14)
    }
    if (k === 'shield') {
      bar(0.22, 0.14, 0.11, 0.33)
      bar(0.12, -0.13, 0.11, 0.4, -0.71)
      bar(0.11, 0.27, 0.24, 0.1)
    }
    if (k === 'double') bar(0, 0, 0.15, 0.79, 0.78)
    if (k === 'spring')
      for (const y of [-0.17, 0.13]) bar(0.14, y, 0.42, 0.12, -0.6)
  }
  const marker = mesh()
  marker.material = marker.material.clone()
  marker.material.emissive.set(powers[k][1]).multiplyScalar(0.45)
  return marker
}
export function power(scene) {
  const names = Object.keys(powers),
    models = names.map(icon)
  models.forEach((m) => scene.add(m))
  let active, key
  return {
    reset(i, row, menu) {
      models.forEach((m) => (m.visible = false))
      active = null
      if (menu || (i >= 0 && i % 2)) return
      const n = i < 0 ? 0 : (i / 2) % 4
      key = names[n]
      active = models[n]
      active.visible = true
      active.position.x = i < 0 ? 0 : (row.indexOf(null) - 1) * 3
    },
    step(p, d, event) {
      if (
        active &&
        Math.abs(d + 14) < 0.95 &&
        Math.abs(p.x - active.position.x) < 1 &&
        p.y < 1.6
      ) {
        p.powers[key] = powers[key][2]
        event(key)
        active.visible = false
        active = null
      }
    },
    draw(d, t) {
      if (active) {
        active.position.setY(1.22 + 0.13 * Math.sin(t * 4))
        active.position.z = -d - 14
        active.rotation.y = Math.sin(t * 3) * 0.46
      }
    },
  }
}
