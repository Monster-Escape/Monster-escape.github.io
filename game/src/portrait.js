import * as T from 'three'
import { sculpt, pivot } from './sculpt.js'

// Cross sections from chin to crown. Local relief shapes the nose, orbital
// sockets, cheekbones and lips on one surface under the same lighting.
const skull = [
  [0, 0.026, 0.038, 0.046],
  [0.012, 0.046, 0.049, 0.06],
  [0.033, 0.069, 0.072, 0.038],
  [0.057, 0.089, 0.088, 0.018],
  [0.08, 0.093, 0.104, 0.001],
  [0.103, 0.096, 0.115, -0.008],
  [0.124, 0.103, 0.121, -0.012],
  [0.145, 0.103, 0.119, -0.014],
  [0.166, 0.099, 0.122, -0.014],
  [0.186, 0.101, 0.127, -0.014],
  [0.211, 0.102, 0.122, -0.014],
  [0.235, 0.096, 0.113, -0.015],
  [0.257, 0.079, 0.092, -0.017],
  [0.275, 0.049, 0.061, -0.018],
  [0.281, 0, 0, -0.02],
]
const bell = (x, s) => Math.exp(-(x * x) / (s * s))
const smooth = T.MathUtils.smoothstep
function relief(x, y) {
  const a = Math.abs(x)
  const brow = bell(a - 0.042, 0.036) * bell(y - 0.164 - 0.13 * a, 0.012)
  const orbit = bell(a - 0.041, 0.027) * bell(y - 0.142, 0.014)
  const nose =
    0.025 * bell(x, 0.012) * bell(y - 0.129, 0.043) +
    0.029 * bell(x, 0.016) * bell(y - 0.099, 0.013)
  const cheek = bell(a - 0.061, 0.03) * bell(y - 0.114, 0.019)
  const upper = bell(x, 0.033) * bell(y - 0.066 + 0.12 * a, 0.006)
  const lower = bell(x, 0.029) * bell(y - 0.053, 0.006)
  return (
    nose +
    0.013 * bell(a - 0.018, 0.009) * bell(y - 0.094, 0.009) +
    0.011 * brow -
    0.012 * orbit +
    0.008 * cheek +
    0.006 * (upper + lower) -
    0.007 * bell(y - 0.042, 0.005) * bell(x, 0.024) +
    0.009 * bell(x, 0.041) * bell(y - 0.02, 0.012) -
    0.007 * bell(a - 0.041, 0.013) * bell(y - 0.077, 0.017)
  )
}
export function portrait(torso) {
  const joint = pivot(torso, 0, 0.691, 0.041)
  const profile = new T.CatmullRomCurve3(
    skull.map(([h, w, d]) => new T.Vector3(w, h, d)),
  )
  const points = [],
    colors = [],
    triangles = [],
    n = 84,
    rows = 83
  const skin = new T.Color(0xc88660),
    beard = new T.Color(0x48322a),
    hair = new T.Color(0x201b19)
  const lip = new T.Color(0x8a4438),
    tint = new T.Color()
  for (let j = 0; j <= rows; j++) {
    const v = (j / rows) * (skull.length - 1),
      row = Math.min(skull.length - 2, Math.floor(v))
    const { x: w, y: h, z: d } = profile.getPoint(j / rows)
    const mid = T.MathUtils.lerp(skull[row][3], skull[row + 1][3], v - row)
    for (let i = 0; i < n; i++) {
      const angle = (i * Math.PI * 2) / n,
        b = Math.cos(angle),
        a = Math.sin(angle)
      const x = a * w,
        y = h + 0.024 * (1 - b) * bell(h, 0.052),
        ax = Math.abs(x),
        front = smooth(b, 0.06, 0.84)
      const z = mid + b * d + front * relief(x, h)
      const stubble =
        (1 - smooth(y, 0.024 + 0.42 * ax, 0.061 + 0.54 * ax)) *
        smooth(b, -0.42, 0.19)
      const hairline =
        0.132 +
        0.083 * b +
        0.004 * Math.cos(5 * angle) +
        0.006 * Math.sin(6 * angle)
      const scalp = smooth(y, hairline - 0.006, hairline + 0.008)
      const grain =
        0.86 + 0.25 * ((Math.sin(i * 43.53 + j * 71.27) * 843.56) % 1)
      tint.copy(skin)
      const sockets = bell(ax - 0.04, 0.032) * bell(h - 0.143, 0.019)
      tint.multiplyScalar(
        1 -
          front *
            (0.44 * sockets + 0.18 * bell(h - 0.088, 0.006) * bell(ax, 0.024)),
      )
      const moustache = bell(h - 0.075 + 0.24 * ax, 0.007) * bell(x, 0.039)
      tint.lerp(beard, Math.max(stubble * 0.82, moustache * front * 0.55))
      tint.lerp(lip, front * bell(h - 0.059, 0.008) * bell(x, 0.03))
      tint.lerp(hair, scalp)
      tint.multiplyScalar(
        0.95 + grain * 0.06 + (stubble + scalp) * (grain - 0.82),
      )
      const fuzz =
        scalp * (0.003 + 0.007 * Math.max(0, b) * grain) +
        stubble * 0.003 * grain
      points.push(x + a * fuzz, y + 0.006 * scalp + fuzz * 0.37, z + fuzz * b)
      colors.push(tint.r, tint.g, tint.b)
      const k = j * n + i,
        l = j * n + ((i + 1) % n)
      if (j) triangles.push(k - n, l - n, k, k, l - n, l)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(triangles)
  g.computeVertexNormals()
  const face = new T.Mesh(
    g,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }),
  )
  face.userData.skin = true
  face.userData.region = 'portrait'
  face.castShadow = face.receiveShadow = true
  joint.add(face)
  const { form, oval, cord, finish } = sculpt(joint)
  oval(0x52342b, 0, 0.024, 0.039, 0.063, 0.027, 0.058)
  form(0x975835, [
    [-0.081, 0.106, 0.094, -0.033],
    [-0.015, 0.079, 0.091, -0.024],
    [0.071, 0.071, 0.096, -0.029],
  ])
  for (const s of [-1, 1]) {
    oval(0xb57554, s * 0.101, 0.12, -0.021, 0.015, 0.031, 0.019, -0.15)
    oval(0x784232, s * 0.111, 0.121, -0.013, 0.007, 0.019, 0.009)
    cord(
      0x74432f,
      [
        [s * 0.057, -0.035, 0.021],
        [s * 0.07, 0.031, -0.003],
        [s * 0.08, 0.097, -0.03],
      ],
      [0.009, 0.008, 0.003],
    )
  }
  finish()
  return joint
}
