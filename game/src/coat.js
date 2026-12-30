import * as T from 'three'

// Each tuft follows a bent guide strand. Colour and shading follow the
// underlying animal so overlapping strands read as a continuous pelt.
// Tapered fine fibers soften the edge of each tuft.
const fibers = new Uint8Array(64 * 128 * 4)
for (let y = 0; y < 128; y++)
  for (let x = 0; x < 64; x++) {
    const t = y / 127,
      u = x / 63
    const strand = Math.sin(
      52 * u + Math.sin(3 * t + 2 * u) * 2 + 1.3 * Math.sin(158 * u),
    )
    const value = 192 + 58 * strand
    const alpha =
      Math.min(1, 7 * (1 - Math.abs(2 * u - 1))) * Math.min(1, (1 - t) * 4)
    fibers.set(
      [
        value,
        value,
        value,
        Math.max(0, Math.min(255, 255 * alpha * (0.8 + 0.49 * strand))),
      ],
      (y * 64 + x) * 4,
    )
  }
const map = new T.DataTexture(fibers, 64, 128)
map.magFilter = T.LinearFilter
map.minFilter = T.LinearMipMapLinearFilter
map.generateMipmaps = true
map.needsUpdate = true
const material = new T.MeshLambertMaterial({
  map,
  alphaTest: 0.36,
  alphaToCoverage: true,
  vertexColors: true,
  side: T.DoubleSide,
})
export function coat(
  parent,
  cx,
  cy,
  cz,
  w,
  h,
  d,
  count,
  length,
  region = 'body',
) {
  let seed = 191 + count
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const uv = [],
    vertices = [],
    normals = [],
    colors = [],
    indices = []
  const normal = new T.Vector3(),
    flow = new T.Vector3(),
    side = new T.Vector3()
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2,
      b = rand() * 2 - 1,
      r = Math.sqrt(1 - b * b)
    const nx = Math.cos(a) * r,
      nz = Math.sin(a) * r
    if (region === 'face' && nz > 0.71 && b < 0.53) continue
    normal.set(nx, b, nz)
    const cluster = Math.sin(a * 13 + 5 * b) + 0.41 * Math.sin(a * 19 + 9 * b)
    const cheek = region === 'face' && Math.abs(nx) > 0.51
    const leg = region === 'leg'
    const l = length * (0.44 + 0.65 * rand() + 0.12 * cluster)
    const x = cx + w * nx,
      y = cy + h * b,
      z = cz + d * nz
    flow.set(
      nx * 0.51 + cluster * 0.11,
      b * 0.49 - (leg ? 0.95 : 0.52),
      leg ? -0.27 : -1.06,
    )
    if (cheek) flow.set(nx * 0.85, -0.73 + cluster * 0.13, -0.54)
    flow.normalize()
    side
      .crossVectors(normal, flow)
      .normalize()
      .applyAxisAngle(flow, (rand() - 0.5) * 1.2)
    const k = 0.012 + 0.026 * l
    const fleck = 0.4 + rand() ** 3 * 1.8
    const frost = region === 'face' ? 1.75 : 1.24
    const value =
      frost *
      fleck *
      (0.09 + 0.054 * Math.sin(a * 7 + b * 9) + 0.026 * cluster) *
      (1 - 0.53 * Math.max(b, 0))
    const base = vertices.length / 3
    for (let j = 0; j < 3; j++) {
      const t = j * 0.5,
        offset = 0.19 * l * Math.sin(t * Math.PI) + 0.034
      const dx = x + normal.x * offset + flow.x * t * l
      const dy = y + normal.y * offset + flow.y * t * l - 0.106 * t * t * l
      const dz = z + normal.z * offset + flow.z * t * l
      for (let s = -1; s <= 1; s += 2) {
        uv.push((s + 1) * 0.5, t)
        const m = k * (1 - 0.991 * t) * s
        vertices.push(dx + m * side.x, dy + m * side.y, dz + m * side.z)
        normals.push(
          nx + side.x * 0.25 * s,
          b + side.y * 0.25 * s,
          nz + side.z * 0.25 * s,
        )
        const tone = Math.max(0.006, value * (0.49 + t * 1.21))
        colors.push(tone * 1.09, tone, tone * 0.935)
      }
    }
    const clockwise = side.clone().cross(flow).dot(normal) > 0
    for (let j = 0; j < 2; j++) {
      const p = base + j * 2
      if (clockwise) indices.push(p, p + 1, p + 2, p + 1, p + 3, p + 2)
      else indices.push(p, p + 2, p + 1, p + 1, p + 2, p + 3)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  const fur = new T.Mesh(geo, material)
  fur.userData.fur = true
  parent.add(fur)
}
