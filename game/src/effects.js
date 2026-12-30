import * as T from 'three'
import { halo } from './environment.js'
import { powers } from './powers.js'

export function powerEffects(scene) {
  const group = new T.Group()
  scene.add(group)
  const pulse = new T.PointLight(0xffffff, 0, 5)
  group.add(pulse)
  const rings = [0, 1, 2].map(() => {
    const m = new T.Mesh(
      new T.TorusGeometry(1, 0.021, 5, 52),
      new T.MeshBasicMaterial({
        color: 0xff4562,
        transparent: true,
        depthWrite: false,
      }),
    )
    group.add(m)
    return m
  })
  const shoes = [-1, 1].map((s) => {
    const glow = halo(0x11ff95, 1.47)
    glow.position.set(s * 0.215, 0.12, 0.21)
    group.add(glow)
    return glow
  })
  const flash = halo(0xffffff, 3)
  group.add(flash)
  const sparks = new T.BufferGeometry()
  const pts = []
  for (let i = 0; i < 54; i++) {
    const dir = new T.Vector3(
      Math.random() - 0.5,
      Math.random() - 0.5,
      Math.random() - 0.5,
    ).normalize()
    pts.push(...dir.toArray(), ...dir.multiplyScalar(1.23).toArray())
  }
  sparks.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  const burst = new T.LineSegments(
    sparks,
    new T.LineBasicMaterial({ transparent: true, depthWrite: false }),
  )
  group.add(burst)
  let start = -10
  return {
    clear() {
      start = -10
    },
    collect(k, t) {
      start = t
      const [, color] = powers[k]
      flash.material.color.set(color)
      burst.material.color.set(color)
      pulse.color.set(color)
    },
    draw(p, t) {
      group.position.set(p.x, p.y + (p.slide ? 0.54 : 1.19), 0)
      const elapsed = t - start
      const fade = Math.max(0, 1 - elapsed * 1.9)
      pulse.intensity = fade * 12
      flash.visible = burst.visible = fade > 0
      burst.scale.setScalar(0.31 + 2.3 * (1 - fade))
      burst.material.opacity = fade
      flash.material.opacity = fade * 0.22
      rings.forEach((m, i) => {
        const f = (t * 1.76 + i / 3) % 1
        m.visible = !!p.powers.magnet
        m.rotation.x = -0.46
        m.position.z = -1.85 * (1 - f) + 0.47
        m.scale.setScalar(1.44 - f)
        m.material.opacity = 0.45 * Math.sin(f * Math.PI)
      })
      shoes.forEach((m) => {
        m.visible = !!p.powers.spring
        m.position.y = p.slide ? -0.42 : -1.04 + Math.cos(t * 15) * 0.05
      })
    },
  }
}
