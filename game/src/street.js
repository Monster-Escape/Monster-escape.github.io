import * as T from 'three'
import { kit } from './art.js'
import { canvasMap, halo } from './environment.js'
const rnd = T.MathUtils.seededRandom
let ballast
function ground() {
  if (!ballast) {
    const map = canvasMap(1024, 1024, (c, w, h) => {
      c.fillStyle = '#625c59'
      c.fillRect(0, 0, w, h)
      for (let j = 0; j < 57000; j++) {
        const x = rnd() * w,
          y = rnd() * h,
          r = 2 + rnd() * 6,
          k = 45 + Math.floor(rnd() * 85)
        c.fillStyle = 'rgb(' + k + ',' + (k - 3) + ',' + (k - 4) + ')'
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + r, y - r * 0.36)
        c.lineTo(x + r * 1.3, y + r * 0.6)
        c.lineTo(x + 0.54 * r, y + r)
        c.fill()
        c.fillStyle = '#fff3dd3a'
        c.fillRect(x, y, r * 0.69, 1)
      }
      for (const lane of [-1, 0, 1]) {
        const mid = 512 + lane * 300
        for (let j = 0; j < 16; j++) {
          const y = j * 64 + 19
          c.fillStyle = '#221818a0'
          c.fillRect(mid - 135, y - 2, 269, 36)
          c.fillStyle = ['#725748', '#60473d', '#866556', '#715447'][
            Math.floor(rnd() * 4)
          ]
          c.fillRect(mid - 132, y, 264, 28)
          for (let k = 0; k < 110; k++) {
            c.fillStyle = rnd() > 0.5 ? '#160e092f' : '#f4c9992b'
            c.fillRect(
              mid - 132 + rnd() * 210,
              y + rnd() * 27,
              rnd() * 53,
              1 + rnd(),
            )
          }
          c.fillStyle = '#af8e79'
          c.fillRect(mid - 132, y, 264, 1.5)
          for (const s of [-1, 1]) {
            const x = mid + s * 83
            c.fillStyle = '#302a29'
            c.fillRect(x - 16, y + 2, 32, 24)
            for (const i of [-1, 1]) {
              c.fillStyle = '#8f8481'
              c.fillRect(x + i * 12 - 3, y + 5, 6, 15)
              c.fillStyle = '#453633'
              c.fillRect(x + i * 12 - 2, y + 9, 4, 6)
            }
          }
        }
        for (const s of [-1, 1]) {
          const x = mid + s * 83,
            g = c.createLinearGradient(x - 28, 0, x + 28, 0)
          g.addColorStop(0, '#21121600')
          g.addColorStop(0.5, '#160f14dc')
          g.addColorStop(1, '#20151800')
          c.fillStyle = g
          c.fillRect(x - 28, 0, 56, h)
        }
      }
    })
    // Broken reflections in water along the sleepers.
    const ctx = map.image.getContext('2d')
    for (let j = 0; j < 4600; j++) {
      const x = rnd() * 1024,
        y = rnd() * 1024
      ctx.fillStyle = 'rgba(174,212,243,' + rnd() ** 4 * 0.44 + ')'
      ctx.fillRect(x, y, 1 + rnd() * 18, 0.4 + rnd() * 1.4)
    }
    map.wrapT = T.RepeatWrapping
    map.repeat.y = 4
    map.anisotropy = 4
    ballast = new T.Mesh(
      new T.PlaneGeometry(10.24, 44),
      new T.MeshPhongMaterial({
        map,
        specularMap: map,
        specular: 0x99b6d1,
        shininess: 19,
      }),
    )
    ballast.rotation.x = -Math.PI / 2
    ballast.position.y = -0.008
    ballast.receiveShadow = true
  }
  return ballast.clone()
}
// Each stance travels 0.58 metres over one eighth of a stride.
// Align the repeating sleeper texture to that displacement underfoot.
export function syncSleepers(distance, angle, menu, t) {
  const travel = (angle * 4.64) / (2 * Math.PI)
  ballast.material.map.offset.y =
    ((menu ? 13 * t - travel : travel - distance) / 11) % 1
}
let facades
function facade() {
  return canvasMap(512, 512, (c, w, h) => {
    c.fillStyle = '#988882'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 64; j++)
      for (let k = -1; k < 26; k++) {
        const b = 128 + Math.floor(rnd() * 60)
        c.fillStyle =
          'rgb(' +
          b +
          ',' +
          Math.floor(b * 0.61) +
          ',' +
          Math.floor(b * 0.47) +
          ')'
        c.fillRect(k * 21 + (j % 2) * 10, j * 8, 20, 7)
      }
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 4; k++) {
        const x = 24 + k * 128,
          y = 16 + j * 128
        c.fillStyle = '#402d2c'
        c.fillRect(x - 4, y - 3, 87, 99)
        const grad = c.createLinearGradient(x, y, x + 13, y + 91)
        grad.addColorStop(0, rnd() < 0.34 ? '#ffbe66' : '#294561')
        grad.addColorStop(0.52, '#435974')
        grad.addColorStop(1, '#202637')
        c.fillStyle = grad
        c.fillRect(x, y, 79, 91)
        c.fillStyle = '#222739'
        c.fillRect(x + 37, y, 5, 91)
        c.fillRect(x, y + 33, 79, 4)
        c.fillStyle = '#fff6cf3a'
        c.fillRect(x, y, 79, 8)
        c.fillStyle = '#25151866'
        c.fillRect(x - 6, y + 98, 100, 10)
        c.fillStyle = '#e8d7ba'
        c.fillRect(x - 10, y + 92, 98, 7)
      }
  })
}
function walls() {
  if (!facades) {
    const map = facade()
    map.wrapT = T.RepeatWrapping
    map.anisotropy = 4
    facades = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshLambertMaterial({
        map,
        emissive: 0xffdeb0,
        emissiveMap: map,
        emissiveIntensity: 0.24,
      }),
    )
    facades.receiveShadow = true
  }
  return facades.clone()
}
export function city(i) {
  const { box: B, disc: D, leaf: BLeaf, mesh } = kit(),
    group = new T.Group()
  group.add(ground())
  const steel = 0x383f4e,
    cream = 0xefe3cf
  for (const s of [-1, 1]) {
    rails(B, s)
    B(0x8b8590, s * 7, 0.18, 0, 4.16, 0.57, 44)
    B(0xcebdab, s * 7, 0.47, 0, 4.19, 0.1, 44)
    B(0xffb632, s * 5.14, 0.53, 0, 0.27, 0.025, 44)
    B(steel, s * 5.45, 1.41, 0, 0.054, 0.061, 44)
    B(steel, s * 5.45, 0.82, 0, 0.042, 0.042, 44)
    for (let j = -22; j < 22; j += 1)
      B(steel, s * 5.45, 0.96, j, 0.046, 0.94, 0.047)
    for (let j = 0; j < 5; j++) {
      const n = i * 5 + j + (s + 1) * 4,
        z = j * 8.8 - 17.6,
        h = 6 + ((n * 7) % 10)
      const c = [0xbc7358, 0xe5bb8e, 0x8ba9be, 0xc9896d, 0xcfaba4, 0xedd3ae][
        n % 6
      ]
      B(c, s * 12, h / 2, z, 7, h, 8.37)
      B(cream, s * 12, h, z, 7.47, 0.28, 8.62)
      B(steel, s * 12, h + 0.61, z, 3, 1, 3)
      B(0x7f93a6, s * 19, h * 0.84, z, 6, h * 1.68, 7)
      const wall = walls()
      wall.position.set(s * 8.485, (h + 2.5) / 2, z)
      wall.scale.set(8.35, h - 2.5, 1)
      wall.rotation.y = (-s * Math.PI) / 2
      if (n % 3 !== 0) {
        wall.material = wall.material.clone()
        wall.material.color.set(n % 3 === 1 ? 0xffdfac : 0xc3ebff)
      }
      group.add(wall)
      // Rain pipes and metal balcony rails.
      D(0x514e50, s * 8.35, h / 2, z + 4.06, 0.062, h)
      if (n % 3 === 0)
        for (let level = 0; level < 3; level++) {
          const deck = 2.58 + ((h - 2.5) * level) / 4
          B(steel, s * 8.07, deck, z, 0.92, 0.089, 4.16)
          B(steel, s * 7.64, deck + 0.79, z, 0.059, 0.059, 4.16)
          for (let post = -2; post <= 2; post += 0.4)
            B(steel, s * 7.64, deck + 0.4, z + post, 0.042, 0.79, 0.042)
        }
      for (let y = 2; y < h - 0.6; y += 2.1) {
        for (let k = 0; k < 4; k++)
          B(0x36465c, s * (9.37 + k * 1.69), y, z + 4.2, 1.1, 1.17, 0.06)
        B(cream, s * 12, y - 0.63, z + 4.21, 6.97, 0.096, 0.15)
      }
      B(0x273951, s * 8.46, 1.52, z, 0.12, 2, 7.95)
      for (let k = -3; k <= 3; k++)
        B(cream, s * 8.33, 1.52, z + k, 0.12, 2, 0.084)
      B(
        n % 2 ? 0xb53e29 : 0x047e81,
        s * 8.12,
        2.55,
        z,
        1.25,
        0.16,
        7.85,
        0,
        0,
        0,
        s * 0.29,
      )
      if (n % 4 !== 1) continue
      const tx = s * 6.95
      D(0x564136, tx, 2, z, 0.124, 3.8)
      for (let k = 0; k < 6; k++) {
        const a = k * 2.4
        D(
          0x584331,
          tx + Math.sin(a) * 0.37,
          3.18,
          z + Math.cos(a) * 0.37,
          0.051,
          1.73,
          0.55 * Math.cos(a),
          0,
          -0.55 * Math.sin(a),
        )
      }
      for (let k = 0; k < 21; k++) {
        const angle = k * 2.4,
          r = rnd() * 1.32,
          dy = rnd() * 1.62 - r * 0.64
        const color = [0x215539, 0x497529, 0x76932c, 0x99ab35][
          Math.min(3, Math.max(0, Math.floor(dy * 1.55 + 1.13 + rnd())))
        ]
        // Small irregular clusters break up the outer canopy.
        const radius = 0.32 + rnd() * 0.55
        BLeaf(
          color,
          tx + Math.cos(angle) * r,
          4.03 + dy,
          z + Math.sin(angle) * r,
          radius,
        )
      }
    }
    for (const z of [10, -12]) {
      const light = halo(s > 0 ? 0x74cbff : 0xff8135, 3.9)
      light.position.set(s * 4.68, 5.55, z + 0.23)
      group.add(light)
      const bulb = new T.Mesh(
        new T.BoxGeometry(0.79, 0.131, 0.24),
        new T.MeshBasicMaterial({ color: s > 0 ? 0xd5f6ff : 0xffdda8 }),
      )
      bulb.position.set(s * 4.72, 5.55, z)
      group.add(bulb)
      const puddle = new T.Mesh(
        new T.PlaneGeometry(2.8, 17),
        new T.MeshBasicMaterial({
          map: light.material.map,
          color: light.material.color,
          transparent: true,
          opacity: 0.49,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      )
      puddle.rotation.x = -Math.PI / 2
      puddle.position.set(s * 4.32, 0.002, z + 1)
      group.add(puddle)
      B(steel, s * 5.12, 3.56, z, 0.16, 7.12, 0.19)
      B(steel, s * 4.41, 6.38, z, 0.08, 2.15, 0.09, 0, 0, 0, -s * 0.78)
      B(steel, s * 2.56, 7.32, z, 5.13, 0.096, 0.12)
      B(steel, s * 2.56, 7.73, z, 5.13, 0.085, 0.095)
      for (let k = 0; k < 10; k++)
        B(
          steel,
          s * (0.25 + 0.51 * k),
          7.52,
          z,
          0.035,
          0.66,
          0.038,
          0,
          0,
          0,
          k % 2 ? 0.89 : -0.89,
        )
      B(steel, s * 4.81, 3.92, z, 0.55, 1.53, 0.35)
      for (let k = 0; k < 3; k++) {
        D(
          0x101524,
          s * 4.81,
          4.38 - k * 0.46,
          z + 0.19,
          0.199,
          0.086,
          Math.PI / 2,
        )
        D(
          k === 2 ? 0x49ffc5 : 0x483336,
          s * 4.81,
          4.38 - k * 0.46,
          z + 0.24,
          0.146,
          0.04,
          Math.PI / 2,
        )
      }
    }
    B(steel, s * 3, 7.24, 0, 0.032, 0.038, 44)
    B(steel, s * 4.82, 6.08, 0, 0.025, 0.029, 44)
  }
  group.add(mesh())
  return group
}

function rails(B, s) {
  for (let x = -3; x <= 3; x += 3) {
    const tx = x + s * 0.83
    B(0x5c4036, tx, 0.006, 0, 0.173, 0.036, 44)
    B(0x874f36, tx, 0.054, 0, 0.061, 0.089, 44)
    B(0x594f52, tx, 0.093, 0, 0.12, 0.04, 44)
    B(0xc6c7c5, tx, 0.116, 0, 0.104, 0.009, 44)
    B(0xffe8cc, tx - 0.043, 0.121, 0, 0.014, 0.004, 44)
  }
}
export function deck() {
  const g = new T.Group(),
    k = kit()
  for (const s of [-1, 1]) rails(k.box, s)
  g.add(ground(), k.mesh())
  return g
}
