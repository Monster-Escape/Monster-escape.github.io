import * as T from 'three'
import { kit } from './art.js'
export function coins(scene) {
  const { disc: D, box: B, mesh } = kit(),
    a = Math.PI / 2
  D(0xf88b00, 0, 0, 0, 0.36, 0.13, a)
  D(0xffe54a, 0, 0, 0, 0.343, 0.15, a)
  D(0xffa300, 0, 0, 0, 0.269, 0.159, a)
  B(0xffef66, 0, 0, 0, 0.244, 0.244, 0.18, 0.02, 0, 0, 0.785)
  const base = mesh(),
    batch = new T.InstancedMesh(base.geometry, base.material, 16),
    temp = new T.Object3D()
  batch.material = base.material.clone()
  batch.material.specular.set(0xffd290)
  batch.material.shininess = 11
  batch.material.emissive.set(0xbb7108)
  batch.frustumCulled = false
  scene.add(batch)
  let items = []
  return {
    reset(row, index, menu) {
      items = []
      if (menu) {
        for (let j = 0; j < 8; j++)
          items.push({ x: 0, y: 0.86, z: 3 + j * 1.65 })
        return
      }
      if (index < 0) {
        for (let j = 0; j < 7; j++)
          for (const side of [-1, 1]) {
            items.push({
              x: 3 * side,
              y: 1 + j * 0.09,
              z: 19 + 2.1 * j + side * 0.45,
            })
          }
        return
      }
      const lane = index === 0 ? 1 : row.indexOf(null)
      for (let j = 0; j < 8; j++)
        items.push({
          x: (lane - 1) * 3,
          y:
            0.86 +
            (row[lane] === 'low' ? 1.76 * Math.sin((j * Math.PI) / 7) : 0),
          z: (j - 3.5) * 2.1,
        })
      const ramp = row.indexOf('ramp'),
        low = row.indexOf('low')
      if (ramp >= 0)
        for (let j = 0; j < 7; j++)
          items.push({
            x: (ramp - 1) * 3,
            y: Math.min(3, ((2 + j * 2.7) * 3) / 7) + 0.86,
            z: 2 + j * 2.7,
          })
      else if (low >= 0 && low !== lane)
        for (let j = 0; j < 7; j++)
          items.push({
            x: (low - 1) * 3,
            y: 0.86 + 1.7 * Math.sin((j * Math.PI) / 6),
            z: (j - 3) * 1.85,
          })
    },
    step(p, d, event, dt = 1 / 120) {
      for (const c of items) {
        if (c.taken) continue
        const z = d + c.z
        if (p.powers.magnet && z <= 14 && z >= -1.5 && !c.flight) {
          c.flight = { progress: 0, start: z, x: c.x, y: c.y, z }
        }
        if (c.flight) {
          // Keep homing even if the runner jumps or changes lane.
          const f = c.flight
          f.progress = Math.min(1, f.progress + dt / 0.47)
          const u = f.progress,
            v = u * u * (3 - 2 * u)
          f.x = c.x + (p.x - c.x) * v
          f.y =
            c.y +
            (p.y + (p.slide ? 0.52 : 1.25) - c.y) * v +
            Math.sin(Math.PI * u) * 1.44
          f.z = f.start * (1 - u) - 0.38 * u
          if (u < 1) continue
        } else if (
          Math.abs(z) >= 0.8 ||
          Math.abs(c.x - p.x) >= 0.85 ||
          Math.abs(c.y - p.y - 0.86) >= 1.25
        )
          continue
        c.taken = true
        event('coin')
      }
    },
    draw(d, t) {
      let n = 0
      for (const c of items)
        if (!c.taken && (c.flight || (d + c.z < 105 && d + c.z > -6))) {
          if (c.flight) temp.position.set(c.flight.x, c.flight.y, -c.flight.z)
          else temp.position.set(c.x, c.y, -d - c.z)
          temp.scale.setScalar(
            c.flight
              ? 1 - 0.84 * T.MathUtils.smoothstep(c.flight.progress, 0.57, 1)
              : 1,
          )
          temp.rotation.y = 0.66 * Math.sin(t * 3 + c.z * 0.19)
          temp.updateMatrix()
          batch.setMatrixAt(n++, temp.matrix)
        }
      batch.count = n
      batch.visible = n > 0
      batch.instanceMatrix.needsUpdate = true
    },
  }
}
