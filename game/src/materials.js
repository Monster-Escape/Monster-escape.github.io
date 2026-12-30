import * as T from 'three'
import atlasURL from './atlas.webp?inline'

// All four original swatches are in a single embedded atlas. Coordinates
// here are expressed in atlas pixels, measured down from the top left.
const texture = new T.TextureLoader().load(atlasURL)
texture.colorSpace = T.SRGBColorSpace
texture.anisotropy = 4
const smooth = T.MathUtils.smoothstep
const clamp = T.MathUtils.clamp
function remap(x, keys) {
  for (let i = 1; i < keys.length; i++) {
    const [a, b] = keys[i - 1],
      [c, d] = keys[i]
    if (x < c) return T.MathUtils.lerp(b, d, clamp((x - a) / (c - a), 0, 1))
  }
  return keys.at(-1)[1]
}
const faceY = [
  [0, 581],
  [0.057, 421],
  [0.097, 313],
  [0.143, 171],
  [0.165, 126],
  [0.21, 16],
]
const wolfY = [
  [-0.31, 420],
  [-0.235, 394],
  [-0.112, 340],
  [-0.02, 224],
  [0.085, 114],
  [0.19, 46],
  [0.44, 19],
]

function coordinates(region, x, y, z, back, color) {
  const a = Math.abs(x)
  if (region === 'portrait') {
    const w = smooth(z, -0.01, 0.051) * (1 - smooth(y, 0.183, 0.216))
    return [326 + x * (2725 - 320 * smooth(a, 0.041, 0.1)), remap(y, faceY), w]
  }
  if (region === 'muzzle') {
    if (color.r > 0.39 || y < -0.287) return [911, 71, 0]
    const near = smooth(z, 0.76, 1.07)
    const u = 952 + x * (581 - 64 * near)
    const v = remap(y, wolfY)
    return [
      clamp(u, 643, 1236),
      v,
      smooth(z, 0.01, 0.34) * (1 - smooth(y, 0.35, 0.51)) * 0.97,
    ]
  }
  if (region === 'jacket') {
    const v = clamp(1240 - 924 * y, 685, 1228)
    const u = x / (0.204 + 0.046 * smooth(y, 0.23, 0.49))
    if (back) return [940 - 271 * clamp(u, -1, 1), v, 0.92]
    return [324 + 265 * clamp(u, -1, 1), v, 0.98]
  }
  if (region === 'sleeve' || region === 'cuff') {
    return [
      clamp(162 + x * 380, 100, 223),
      clamp(1082 - 373 * y, 1018, 1230),
      region === 'cuff' ? 0.73 * smooth(y, -0.21, -0.16) : 0.76,
    ]
  }
  return [668 + 38 * Math.sin(x * 9 + z), 390 + y * 71 + z * 25, 0.7]
}
// Blend the textured zone into the original vertex colours at the temples,
// cuffs and horn roots. Shading still follows the animated surface normals.
export function dress(root) {
  root.traverse((m) => {
    const region = m.userData.region
    if (!region) return
    if (region === 'jacket' && m.geometry.index)
      m.geometry = m.geometry.toNonIndexed()
    const g = m.geometry,
      points = g.attributes.position,
      colors = g.attributes.color
    const uv = [],
      mix = []
    let back = false
    for (let i = 0; i < points.count; i++) {
      if (region === 'jacket' && i % 3 === 0)
        back = points.getZ(i) + points.getZ(i + 1) + points.getZ(i + 2) < 0
      const [u, v, f] = coordinates(
        region,
        points.getX(i),
        points.getY(i),
        points.getZ(i),
        back,
        { r: colors.getX(i) },
      )
      uv.push(u / 1254, 1 - v / 1254)
      mix.push(f)
    }
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('coverage', new T.Float32BufferAttribute(mix, 1))
    const mat = new T.MeshStandardMaterial({
      vertexColors: true,
      map: texture,
      roughness: region === 'muzzle' ? 0.61 : 0.84,
    })
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'attribute float coverage; varying float blendAmount;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n blendAmount=coverage;',
        )
      shader.fragmentShader =
        'varying float blendAmount;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          'diffuseColor.rgb=mix(vColor.rgb,diffuseColor.rgb,blendAmount);',
        )
    }
    m.material = mat
  })
}
