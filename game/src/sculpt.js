import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Each ring describes height, width radius, depth radius and the two offsets.
// Keeping the cross sections continuous gives cloth and skin a single normal field.
export function sculpt(parent, x = 0, y = 0, z = 0) {
  const parts = []
  function paint(g, tint) {
    const c = new T.Color(tint),
      colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) c.toArray(colors, i)
    g.deleteAttribute('uv')
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    parts.push(g)
  }
  function grid(color, rows, n, point) {
    const positions = [],
      ix = []
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < n; i++) {
        const a = j * n + i,
          b = j * n + ((i + 1) % n)
        positions.push(...point(j, (i * 2 * Math.PI) / n))
        if (j) ix.push(a - n, b - n, a, a, b - n, b)
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setIndex(ix)
    g.computeVertexNormals()
    paint(g, color)
  }
  function form(c, shape, n = 20, fold = 0) {
    grid(c, shape.length, n, (i, t) => {
      const [h, w, d, z = 0, x = 0] = shape[i]
      const wrinkle =
        1 + fold * (Math.sin(5 * t + h * 14) + 0.62 * Math.sin(8 * t - h * 51))
      return [x + w * Math.sin(t) * wrinkle, h, z + d * Math.cos(t) * wrinkle]
    })
  }
  function cord(c, path, radii, n = 7) {
    const curve = new T.CatmullRomCurve3(path.map((a) => new T.Vector3(...a)))
    const segments = (path.length - 1) * 3
    const frames = curve.computeFrenetFrames(segments, false)
    const centers = curve.getSpacedPoints(segments)
    grid(c, segments + 1, n, (j, t) => {
      const i = Math.min(path.length - 2, Math.floor(j / 3))
      const r =
        typeof radii === 'number'
          ? radii
          : T.MathUtils.lerp(radii[i], radii[i + 1], j / 3 - i)
      return centers[j]
        .clone()
        .addScaledVector(frames.normals[j], Math.cos(t) * r)
        .addScaledVector(frames.binormals[j], Math.sin(t) * r)
        .toArray()
    })
  }
  function oval(c, x, y, z, w, h, d, a = 0, b = 0, r = 0) {
    const g = new T.SphereGeometry(1, 12, 8)
    g.scale(w, h, d)
    g.rotateX(a)
    g.rotateY(b)
    g.rotateZ(r)
    g.translate(x, y, z)
    paint(g, c)
  }
  function finish() {
    const m = new T.Mesh(
      mergeGeometries(parts),
      new T.MeshPhongMaterial({ vertexColors: true }),
    )
    m.castShadow = m.receiveShadow = true
    parent.add(m)
    m.position.set(x, y, z)
    return m
  }
  return { form, cord, oval, finish }
}

export function pivot(parent, x = 0, y = 0, z = 0) {
  const node = new T.Group()
  node.position.set(x, y, z)
  parent.add(node)
  return node
}

// Periodic cubic interpolation with tangents shared by neighbouring keys.
export function cycle(values, t) {
  const count = values.length,
    u = (t - Math.floor(t)) * count,
    i = Math.floor(u),
    f = u - i
  const a = values[(i + count - 1) % count],
    b = values[i],
    c = values[(i + 1) % count],
    d = values[(i + 2) % count]
  return (
    b +
    0.5 *
      f *
      (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
  )
}
export const mix = T.MathUtils.lerp
