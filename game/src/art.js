import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { canvasMap, halo } from './environment.js'
const paint = new T.MeshPhongMaterial({
  vertexColors: true,
  shininess: 28,
  specular: 0x41444c,
})
export const ink = 0x192749,
  white = 0xfff5df,
  gold = 0xffb516,
  red = 0xf53532,
  cyan = 0x00c4ce
// Bake static pieces into one vertex-coloured draw call per model.
export function kit() {
  const pieces = []
  function add(g, c, x, y, z, a = 0, b = 0, r = 0) {
    if (g.index) g = g.toNonIndexed()
    g.deleteAttribute('uv')
    g.rotateX(a)
    g.rotateY(b)
    g.rotateZ(r)
    g.translate(x, y, z)
    const color = new T.Color(c),
      arr = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < arr.length; i += 3) color.toArray(arr, i)
    g.setAttribute('color', new T.BufferAttribute(arr, 3))
    pieces.push(g)
  }
  return {
    box: (c, x, y, z, w, h, d, r = 0, ...rot) =>
      add(
        r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
        c,
        x,
        y,
        z,
        ...rot,
      ),
    spike: (c, x, y, z, r, h, ...rot) =>
      add(new T.ConeGeometry(r, h, 10), c, x, y, z, ...rot),
    leaf: (c, x, y, z, r) =>
      add(new T.IcosahedronGeometry(r, 1), c, x, y, z, x, y, z),
    ball: (c, x, y, z, w, h, d, ...rot) =>
      add(new T.SphereGeometry(1, 18, 12).scale(w, h, d), c, x, y, z, ...rot),
    disc: (c, x, y, z, r, h, ...rot) =>
      add(new T.CylinderGeometry(r, r, h, 16), c, x, y, z, ...rot),
    mesh: () => {
      const m = new T.Mesh(mergeGeometries(pieces), paint)
      m.castShadow = m.receiveShadow = true
      return m
    },
  }
}
export function obstacle(type) {
  const { box: B, disc: D, mesh } = kit()
  if (type === 'low' || type === 'high') {
    const high = type === 'high',
      y = high ? 1.93 : 0.55
    for (const s of [-1, 1]) {
      B(ink, s * 1.11, y * 0.55, 0, 0.16, y * 1.1, 0.24)
      B(gold, s * 1.11, 0.1, 0, 0.38, 0.2, 0.6)
    }
    B(red, 0, y, 0, 2.64, 0.85, 0.35, 0.08)
    for (let i = -2; i <= 2; i++)
      B(white, i * 0.49, y, 0.18, 0.23, 0.78, 0.025, 0, 0, 0, -0.42)
    B(ink, 0, y, 0.22, 0.84, 0.83, 0.07, 0.08)
    for (const s of [-1, 1])
      B(
        gold,
        s * 0.135,
        y,
        0.27,
        0.39,
        0.14,
        0.05,
        0,
        0,
        0,
        s * (high ? 0.75 : -0.75),
      )
    const board = mesh()
    board.material = board.material.clone()
    board.material.emissive.set(0x38180e)
    for (const s of [-1, 1]) {
      const marker = halo(0xff4121, 0.75)
      marker.position.set(s * 1.18, y + 0.32, 0.263)
      board.add(marker)
    }
    return board
  }
  const color =
    type === 'moving' ? 0xa13b28 : type === 'ramp' ? 0x34658a : 0x587484
  B(ink, 0, 0.39, -7, 2.38, 0.67, 13.7, 0.2)
  B(color, 0, 1.65, -7, 2.64, 2.7, 14, 0.32)
  B(white, 0, 2.9, -7, 2.36, 0.21, 13.55, 0.1)
  const dark = 0x10192c
  B(dark, 0, 1.965, -0.08, 2.52, 1.73, 0.33, 0.16)
  B(0xf2e7dc, 0, 0.84, 0, 2.56, 0.4, 0.08, 0.04)
  B(dark, 0, 0.45, 0.02, 2.33, 0.32, 0.24, 0.095)
  B(0x333a49, 0, 0.33, 0.21, 0.56, 0.25, 0.38, 0.065)
  B(0x161b25, 0, 0.34, 0.405, 0.39, 0.13, 0.05)
  B(0x73859b, 0, 1.263, 0.09, 2.22, 0.034, 0.05)
  for (let k = 0; k < 5; k++)
    B(0x444857, 0, 0.68 + k * 0.069, 0.059, 0.86, 0.038, 0.045)
  for (const s of [-1, 1]) {
    B(dark, s * 0.917, 0.879, 0.064, 0.609, 0.33, 0.115, 0.12)
    for (const x of [0.812, 1.036]) {
      D(0xa6b3ba, s * x, 0.88, 0.119, 0.105, 0.069, Math.PI / 2)
      D(0xfffdee, s * x, 0.88, 0.163, 0.077, 0.027, Math.PI / 2)
    }
    B(0xe5f0ff, s * 1.31, 0.94, -7, 0.05, 0.35, 13.52)
    B(0x354253, s * 1.311, 0.65, -7, 0.06, 0.052, 13.46)
    B(0xcbdce1, s * 1.31, 2.67, -7, 0.06, 0.058, 13.48)
    B(dark, s * 0.53, 1.49, 0.156, 0.024, 0.55, 0.026, 0, 0, 0, -0.97)
    B(dark, s * 0.76, 1.637, 0.156, 0.032, 0.54, 0.026, 0, 0, 0, 0.24)
    B(0x1b2636, s * 1.021, 2.93, -7, 0.04, 0.07, 13.22)
    for (let i = 0; i < 8; i++) {
      const z = -1.34 - i * 1.61
      if (i === 1 || i === 6) {
        B(0x9ba8b6, s * 1.321, 1.58, z, 0.052, 2.13, 1.48)
        B(dark, s * 1.355, 1.58, z, 0.03, 2.13, 0.039)
        for (const j of [-1, 1])
          B(0x283e54, s * 1.361, 1.94, z + j * 0.35, 0.035, 1.04, 0.51)
      } else {
        B(dark, s * 1.31, 1.96, z, 0.06, 1.3, 1.37)
        B(0x2d5069, s * 1.35, 2.02, z, 0.025, 1, 1.19)
        B(0x799bb5, s * 1.37, 2.36, z, 0.025, 0.24, 1.2)
        B(0xa5beca, s * 1.37, 2.17, z, 0.025, 0.042, 1.2)
      }
      D(dark, s * 0.93, 0.283, z, 0.302, 0.21, 0, 0, Math.PI / 2)
    }
    for (let k = 0; k < 24; k++)
      B(0x8f9daa, s * 0.71, 3.011, -1 - k * 0.51, 0.18, 0.018, 0.31)
  }
  if (type === 'ramp') {
    const a = Math.atan(3 / 7)
    B(0x324575, 0, 1.4, 3.5, 2.6, 0.22, 7.62, 0, a)
    for (const s of [-1, 1]) {
      B(gold, s * 1.19, 1.53, 3.5, 0.18, 0.08, 7.62, 0, a)
      for (let j = 1; j <= 3; j++)
        B(
          0x62ffda,
          s * 0.38,
          j * 0.8 + 0.06,
          7 - j * 1.87,
          0.92,
          0.08,
          0.24,
          0,
          a,
          -s * 0.52,
        )
    }
  }
  const car = mesh()
  const glass = canvasMap(512, 320, (c, w, h) => {
    const g = c.createLinearGradient(0, 48, 30, h)
    g.addColorStop(0, '#355167')
    g.addColorStop(0.42, '#1d2d3c')
    g.addColorStop(1, '#070e18')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#14233777'
    for (let k = 0; k < 16; k++)
      c.fillRect(k * 34, 159 + ((k * 87) % 80), 34, 180)
    c.fillStyle = '#ffeadd33'
    c.beginPath()
    c.moveTo(0, 95)
    c.lineTo(469, 83)
    c.lineTo(0, 218)
    c.fill()
    c.fillStyle = '#0a1120'
    c.fillRect(0, 0, w, 72)
    c.fillRect(251, 65, 10, h)
    c.font = 'bold 39px monospace'
    c.fillStyle = '#ffb334'
    c.shadowColor = '#ff6e13'
    c.shadowBlur = 9
    c.textAlign = 'center'
    c.fillText(type === 'moving' ? '07  EXPRESS' : '03  CENTRAL', 256, 49)
  })
  const display = new T.Mesh(
    new T.PlaneGeometry(2.19, 1.39),
    new T.MeshBasicMaterial({ map: glass }),
  )
  display.position.set(0, 1.992, 0.101)
  car.add(display)
  if (type !== 'ramp')
    for (const s of [-1, 1]) {
      const light = halo(0xffd08c, 2.65)
      light.position.set(s * 0.92, 0.88, 0.23)
      car.add(light)
    }
  return car
}
