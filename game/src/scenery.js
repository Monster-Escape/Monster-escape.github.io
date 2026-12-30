import * as T from 'three'
import { kit } from './art.js'
import { deck } from './street.js'
import { route } from './routes.js'

function bridge() {
  const k = kit(),
    B = k.box
  for (const s of [-1, 1]) {
    const x = s * 5.14
    B(0x394b61, x, -0.18, 0, 0.49, 0.75, 44)
    B(0xffba44, x, 0.22, 0, 0.42, 0.06, 44)
    for (const h of [0.58, 1.04]) B(0xb4ccdf, x, h, 0, 0.075, 0.07, 44)
    B(0xa93c22, x, 4.85, 0, 0.55, 12, 0.91)
    B(0xffac45, x, 10.51, 0, 0.64, 0.24, 1)
    // Parabolic suspension cables, with vertical hangers.
    for (let i = -11; i < 11; i++) {
      const y = 2 + 8.4 * (1 - Math.abs(i) / 11) ** 2
      const dy = 2 + 8.4 * (1 - Math.abs(i + 1) / 11) ** 2 - y
      B(
        0xb44828,
        x,
        y + dy / 2,
        2 * i + 1,
        0.147,
        0.14,
        Math.hypot(2, dy) + 0.04,
        0,
        -Math.atan2(dy, 2),
      )
      B(0x404d60, x, y / 2, 2 * i, 0.047, y, 0.047)
    }
  }
  return k.mesh()
}
function balloon() {
  const g = new T.Group(),
    k = kit()
  const profile = [
    [0.55, -3],
    [0.76, -2.56],
    [1.8, -1.4],
    [2.4, -0.4],
    [2.6, 0.56],
    [2.42, 1.63],
    [1.84, 2.42],
    [0.98, 2.94],
    [0, 3.1],
  ].map(([x, y]) => new T.Vector2(x, y))
  const geo = new T.LatheGeometry(profile, 48).toNonIndexed(),
    colors = []
  for (let i = 0; i < 48; i++) {
    const color = new T.Color(
      [0xd73718, 0xf05a22, 0xffb933, 0xfff2ca, 0xfff2ca, 0xffb933][i % 6],
    )
    for (let j = 0; j < 48; j++) colors.push(color.r, color.g, color.b)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  k.box(0x774323, 0, -4.15, 0, 0.97, 0.79, 0.87)
  for (const s of [-1, 1]) k.box(0x453328, s * 0.42, -3.32, 0, 0.05, 1, 0.045)
  g.add(
    new T.Mesh(
      geo,
      new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide }),
    ),
    k.mesh(),
  )
  return g
}
function aquarium() {
  const g = new T.Group(),
    k = kit(),
    B = k.box
  const glass = new T.Mesh(
    new T.CylinderGeometry(7.7, 7.7, 44, 56, 1, true),
    new T.MeshBasicMaterial({
      side: T.BackSide,
      color: 0x8aedff,
      transparent: true,
      opacity: 0.075,
      depthWrite: false,
    }),
  )
  glass.rotation.x = Math.PI / 2
  g.add(glass)
  const arch = new T.Mesh(
    new T.TorusGeometry(7.59, 0.16, 8, 56),
    new T.MeshPhongMaterial({ color: 0x35495b, specular: 0x98ebff }),
  )
  const strip = new T.Mesh(
    new T.TorusGeometry(7.445, 0.035, 5, 56),
    new T.MeshBasicMaterial({ color: 0x78faff }),
  )
  for (let i = 0; i < 4; i++) {
    const ring = arch.clone(),
      led = strip.clone()
    ring.position.z = led.position.z = 11 * i - 21.9
    g.add(ring, led)
  }
  for (const s of [-1, 1]) {
    B(0x263b54, s * 6.35, -0.25, 0, 2.69, 0.52, 44)
    B(0x3a5363, s * 5.28, 0.35, 0, 0.42, 0.83, 44)
    B(0x74f9ff, s * 5.28, 0.79, 0, 0.44, 0.06, 44)
    for (const a of [0.14, 0.65, 1.14])
      B(
        0x366079,
        s * 7.63 * Math.cos(a),
        7.63 * Math.sin(a),
        0,
        0.069,
        0.069,
        44,
      )
    for (let i = 0; i < 29; i++) {
      const x = s * (9 + 2 * Math.sin(i * 3.8)),
        z = i * 1.46 - 21
      k.leaf(0x224857, x, -2.4, z, 1.45 + 0.72 * Math.cos(i * 14))
      for (let j = -1; j <= 1; j++)
        k.spike(
          i % 5 ? 0x239688 : 0xff6754,
          x + j * 0.29,
          -0.45,
          z,
          0.19,
          2.8 + 1.7 * Math.sin(i * 17 + j),
          0,
          0,
          j * 0.27,
        )
    }
  }
  const points = []
  for (let n = 0; n < 350; n++)
    points.push(
      (n % 2 ? -1 : 1) * (8 + T.MathUtils.seededRandom() * 8),
      T.MathUtils.seededRandom() * 13 - 2,
      T.MathUtils.seededRandom() * 44 - 22,
    )
  g.add(
    k.mesh(),
    new T.Points(
      new T.BufferGeometry().setAttribute(
        'position',
        new T.Float32BufferAttribute(points, 3),
      ),
      new T.PointsMaterial({
        color: 0xbbfaff,
        size: 0.056,
        transparent: true,
        opacity: 0.59,
        depthWrite: false,
      }),
    ),
  )
  return g
}
function shoal() {
  const k = kit(),
    skin = 0x214660
  k.ball(skin, 0, 0, 0, 2.52, 0.59, 0.65)
  k.ball(0xbad8cc, 0.2, -0.22, 0, 2.14, 0.42, 0.58)
  k.spike(skin, -2.07, 0, 0, 0.46, 2.55, 0, 0, Math.PI / 2)
  k.spike(skin, -0.35, 0.81, 0, 0.42, 1.64, 0, 0, 0.38)
  for (const s of [-1, 1]) {
    k.spike(skin, -3.3, 0.42 * s, 0, 0.37, 1.64, 0, 0, s > 0 ? 0.55 : 2.53)
    k.spike(skin, 0.23, -0.29, s * 0.91, 0.36, 2.06, s * 1.81, 0, 0.43)
    k.ball(0x071623, 1.77, 0.06, 0.46 * s, 0.074, 0.074, 0.05)
    for (let n = 0; n < 4; n++)
      k.box(
        0x102938,
        0.92 + n * 0.116,
        0.006,
        s * (0.6 - n * 0.014),
        0.033,
        0.36,
        0.032,
      )
  }
  for (let i = 0; i < 12; i++) {
    const x = Math.sin(13 * i) * 2.6,
      y = Math.sin(7 * i) * 0.73 - 1.96,
      z = Math.cos(i) * 1.4
    k.ball(0xffc761, x, y, z, 0.33, 0.14, 0.086)
    k.spike(0xffac30, x - 0.35, y, z, 0.16, 0.26, 0, 0, -Math.PI / 2)
  }
  return k.mesh()
}

// Shared geometry, one set of transforms per recyclable track span.
export function scenery(scene) {
  const base = deck(),
    sky = bridge(),
    sea = aquarium(),
    fish = shoal(),
    canopy = balloon()
  return () => {
    const root = base.clone(),
      span = sky.clone(),
      tube = sea.clone(),
      ball = canopy.clone(),
      swimmers = [fish.clone(), fish.clone()]
    tube.add(...swimmers)
    root.add(span, tube, ball)
    scene.add(root)
    return (index, z, t, menu) => {
      const kind = menu ? 'city' : route(index)
      root.visible = kind !== 'city' && z > -116
      if (!root.visible) return kind
      root.position.z = z
      tube.visible = kind === 'sea'
      span.visible = ball.visible = !tube.visible
      const sign = index % 2 ? 1 : -1
      if (span.visible) {
        ball.position.set(
          sign * (12 + (index % 4) * 1.9),
          4 + 3 * Math.sin(index * 5) + Math.sin(t),
          -6,
        )
      } else
        swimmers.forEach((m, j) => {
          const s = j ? sign : -sign,
            phase = t * 1.26 + index + j
          m.position.set(
            s * (10.6 + Math.sin(phase)),
            (j ? 2.7 : 5.36) + 0.7 * Math.sin(phase),
            j ? 10 : -10,
          )
          m.rotation.set(
            0.05,
            s * (j ? 1.06 : -0.96) + 0.13 * Math.cos(phase),
            0.08 * Math.sin(phase),
          )
        })
      return kind
    }
  }
}
