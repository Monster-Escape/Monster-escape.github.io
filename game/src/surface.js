import * as T from 'three'
import { canvasMap } from './environment.js'

// Fine-scale fabric and mottled skin. The texture stays attached to each limb.
export function surface(root, creature) {
  const map = canvasMap(256, 256, (c) => {
    const pixels = c.createImageData(256, 256)
    for (let i = 0; i < 256 * 256; i++) {
      const value = creature
        ? 160 + Math.random() * 93
        : 200 + Math.random() * 54
      pixels.data.set([value, value, value, 255], i * 4)
    }
    c.putImageData(pixels, 0, 0)
    if (creature) {
      for (let i = 0; i < 620; i++) {
        c.strokeStyle = i % 2 ? '#16121744' : '#ece3dc2f'
        const x = Math.random() * 256,
          y = Math.random() * 256
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x - 7, y + 9, x + 2, y + Math.random() * 34)
        c.stroke()
      }
    } else {
      c.strokeStyle = '#22283b30'
      for (let i = -256; i < 256; i += 4) {
        c.beginPath()
        c.moveTo(i, 0)
        c.lineTo(i + 256, 256)
        c.stroke()
      }
    }
  })
  map.wrapT = map.wrapS = T.RepeatWrapping
  const material = new T.MeshPhongMaterial({
    vertexColors: true,
    map,
    bumpMap: map,
    bumpScale: creature ? 0.034 : 0.009,
    specular: creature ? 0x413934 : 0x262729,
    shininess: creature ? 16 : 9,
  })
  root.traverse((m) => {
    if (
      m.userData.fur ||
      m.userData.skin ||
      !m.isMesh ||
      !m.geometry.attributes.color
    )
      return
    const g = m.geometry,
      points = g.attributes.position,
      uv = []
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i),
        y = points.getY(i),
        z = points.getZ(i)
      uv.push(x + z * 0.47, y + z * 0.34)
      if (!creature) {
        const col = g.attributes.color
        const weave =
          Math.sin(114 * y + Math.sin(x * 16) * 3 + Math.cos(z * 26)) * 0.075 +
          Math.sin(63 * y + x * 18 - z * 32) * 0.07
        const ao = 0.91 + weave + 0.12 * Math.sin(13 * y - z * 7 + x * 3)
        col.setXYZ(i, col.getX(i) * ao, col.getY(i) * ao, col.getZ(i) * ao)
      }
      if (creature) {
        // Flowing ridges break up smooth silhouettes without splitting seams.
        const ripple =
          Math.sin(x * 17 + y * 8 + Math.cos(z * 16)) *
          Math.cos(z * 21 + y * 11)
        const f = 0.003 * ripple
        points.setXYZ(
          i,
          x + f,
          y + f * 0.56,
          z + Math.sin(x * 34 + y * 14 + z * 8) * 0.002,
        )
        const col = g.attributes.color
        const patina =
          0.93 + 0.33 * ripple + 0.18 * Math.sin(x * 52 - y * 29 + z * 13)
        col.setXYZ(
          i,
          col.getX(i) * patina,
          col.getY(i) * patina,
          col.getZ(i) * patina,
        )
      }
    }
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    m.material = material
  })
}
