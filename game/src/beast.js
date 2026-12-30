import { coat } from './coat.js'
import * as T from 'three'
import { sculpt, pivot, cycle } from './sculpt.js'
import { halo } from './environment.js'

const hide = 0x4e4847,
  coal = 0x1c1c20,
  flesh = 0x54262a,
  bone = 0xd4ba94,
  iron = 0x857460
const dark = 0x29252a
function skull(parent) {
  const { form, cord, oval, finish } = sculpt(parent, 0, 0.451, 0.578)
  form(
    hide,
    [
      [-0.39, 0.192, 0.226, 0.17],
      [-0.293, 0.412, 0.43, 0.163],
      [-0.152, 0.478, 0.491, 0.114],
      [0.093, 0.524, 0.564, 0.062],
      [0.284, 0.477, 0.495, 0.002],
      [0.47, 0.345, 0.402, -0.053],
      [0.527, 0.158, 0.237, -0.057],
      [0.559, 0, 0],
    ],
    28,
    0.041,
  )
  // Bent nasal bridge, lip, palate and nose pad.
  cord(
    hide,
    [
      [0, 0.133, 0.212],
      [0, 0.033, 0.471],
      [0, -0.075, 0.721],
      [0, -0.098, 0.979],
    ],
    [0.293, 0.259, 0.21, 0.163],
    18,
  )
  oval(coal, 0, -0.109, 1.059, 0.158, 0.085, 0.089)
  oval(0x150e12, 0, -0.286, 0.694, 0.285, 0.088, 0.409, -0.077)
  oval(flesh, 0, -0.383, 0.475, 0.231, 0.151, 0.147)
  for (const s of [-1, 1]) {
    oval(
      0x070608,
      s * 0.079,
      -0.107,
      1.158,
      0.039,
      0.021,
      0.019,
      0,
      s * 0.26,
      s * 0.3,
    )
    oval(
      0x594f47,
      s * 0.152,
      -0.201,
      0.888,
      0.144,
      0.112,
      0.204,
      0.15,
      s * 0.19,
    )
    cord(
      dark,
      [
        [s * 0.428, -0.088, 0.208],
        [s * 0.37, -0.181, 0.467],
        [s * 0.28, -0.227, 0.796],
        [s * 0.156, -0.264, 1.015],
      ],
      [0.164, 0.095, 0.062, 0.048],
    )
    cord(
      hide,
      [
        [s * 0.28, -0.057, 0.415],
        [s * 0.494, 0.051, 0.171],
        [s * 0.57, 0.123, -0.168],
      ],
      [0.109, 0.167, 0.02],
    )
    oval(
      coal,
      s * 0.272,
      0.086,
      0.484,
      0.195,
      0.111,
      0.101,
      0,
      s * 0.497,
      s * 0.35,
    )
    cord(
      iron,
      [
        [s * 0.086, 0.076, 0.629],
        [s * 0.257, 0.194, 0.531],
        [s * 0.433, 0.278, 0.312],
        [s * 0.54, 0.241, 0.025],
      ],
      [0.033, 0.091, 0.106, 0.011],
    )
    for (let j = 0; j < 4; j++) {
      const k = j * 0.059
      cord(
        j % 2 ? dark : hide,
        [
          [s * (0.036 + k), 0.132, 0.582 - k * 0.51],
          [s * (0.098 + k), 0.355, 0.458 - k * 0.58],
          [s * (0.132 + k), 0.5, 0.184 - k * 0.46],
          [s * (0.2 + k), 0.504, -0.186],
        ],
        [0.012, 0.064, 0.06, 0.006],
      )
    }
    // Short guard hairs around the upper lip and along the brow.
    for (let i = 0; i < 28; i++) {
      const f = i / 28,
        x = 0.119 + 0.272 * f,
        y = 0.168 + 0.077 * f,
        z = 0.621 - 0.249 * f
      const shade = i % 3 ? 0x70685d : 0x958571
      cord(
        shade,
        [
          [s * x, y, z],
          [s * (x + 0.045), y + 0.024, z - 0.034],
          [s * (x + 0.104), y + 0.048 + 0.021 * Math.sin(i), z - 0.109],
        ],
        [0.009, 0.007, 0.001],
        4,
      )
      if (i % 2)
        cord(
          0x968070,
          [
            [s * (0.146 + f * 0.092), -0.187, 0.997 - 0.065 * f],
            [s * (0.229 + f * 0.067), -0.198 + 0.041 * f, 0.957 - 0.047 * f],
            [s * (0.332 + f * 0.102), -0.229 + 0.083 * f, 0.88 - 0.11 * f],
          ],
          [0.004, 0.003, 0.0004],
          4,
        )
    }
    // Horns follow an irregular, swept curve. Ridges taper at the tips.
    cord(
      0x3f372e,
      [
        [s * 0.294, 0.303, 0.003],
        [s * 0.532, 0.541, -0.127],
        [s * 0.719, 0.785, -0.356],
        [s * 0.785, 0.858, -0.742],
        [s * 0.719, 1.031, -1.079],
      ],
      [0.14, 0.117, 0.086, 0.043, 0.001],
      13,
    )
    cord(
      coal,
      [
        [s * 0.413, 0.119, -0.199],
        [s * 0.602, 0.417, -0.369],
        [s * 0.764, 0.681, -0.458],
      ],
      [0.149, 0.133, 0.002],
    )
    for (let i = 0; i < 7; i++) {
      const k = i / 6
      const f = i === 1 ? 0.193 : 0.066 + 0.061 * Math.abs(Math.sin(i * 3.8))
      const x = s * (0.203 + 0.087 * k),
        z = 1.009 - 0.489 * k
      cord(
        bone,
        [
          [x, -0.268, z],
          [x * 1.057, -0.286 - 0.56 * f, z],
          [x * 0.96, -0.274 - f, z - f * 0.27],
        ],
        [i === 1 ? 0.062 : 0.034, 0.028, 0.001],
      )
    }
    for (let i = 0; i < 4; i++) {
      cord(
        0x776657,
        [
          [s * 0.192, -0.178 - i * 0.022, 0.97],
          [s * 0.397, -0.203 + i * 0.025, 0.895],
          [s * 0.55, -0.255 + i * 0.067, 0.78],
        ],
        [0.005, 0.003, 0.001],
        4,
      )
    }
  }
  // Recessed ears, dark outer lip, incisors and whisker roots.
  for (const s of [-1, 1]) {
    form(dark, [
      [0.119, 0.194, 0.122, -0.148, s * 0.393],
      [0.269, 0.177, 0.094, -0.121, s * 0.477],
      [0.44, 0.121, 0.071, -0.134, s * 0.541],
      [0.693, 0.016, 0.008, -0.184, s * 0.667],
    ])
    form(0x72544a, [
      [0.221, 0.107, 0.028, -0.031, s * 0.472],
      [0.369, 0.085, 0.021, -0.039, s * 0.54],
      [0.609, 0.003, 0.001, -0.131, s * 0.637],
    ])
    cord(
      0x342624,
      [
        [s * 0.055, -0.225, 1.056],
        [s * 0.227, -0.247, 0.948],
        [s * 0.304, -0.229, 0.701],
        [s * 0.372, -0.147, 0.469],
      ],
      [0.038, 0.047, 0.042, 0.028],
    )
    for (let i = 0; i < 4; i++) {
      const x = s * (0.018 + i * 0.044)
      cord(
        bone,
        [
          [x, -0.239, 1.018],
          [x, -0.281, 1.019],
          [x, -0.324, 1.008],
        ],
        [0.026, 0.019, 0.005],
      )
      oval(
        0x281e1c,
        s * (0.133 + i * 0.023),
        -0.155 - i * 0.017,
        1.04 - i * 0.018,
        0.011,
        0.009,
        0.009,
      )
    }
  }
  oval(hide, 0, 0.383, 0.107, 0.354, 0.169, 0.324)
  const head = finish()
  head.userData.region = 'muzzle'
  for (const s of [-1, 1]) {
    const eye = new T.Mesh(
      new T.SphereGeometry(1, 12, 8),
      new T.MeshBasicMaterial({ color: 0xedac48 }),
    )
    eye.scale.set(0.034, 0.021, 0.025)
    eye.rotation.set(0, s * 0.52, s * 0.323)
    eye.position.set(s * 0.26, 0.085, 0.583)
    const glow = halo(0xff9011, 0.244)
    glow.position.copy(eye.position)
    glow.position.z += 0.065
    const pupil = new T.Mesh(
      new T.SphereGeometry(0.024, 10, 7),
      new T.MeshBasicMaterial({ color: 0x180f08 }),
    )
    pupil.position.set(s * 0.263, 0.082, 0.614)
    const glint = new T.Mesh(
      new T.SphereGeometry(0.008, 7, 5),
      new T.MeshBasicMaterial({ color: 0xfff8e7 }),
    )
    glint.position.set(s * 0.261 - 0.009, 0.097, 0.635)
    head.add(eye, glow, pupil, glint)
  }
  const lower = sculpt(head, 0, -0.298, 0.269)
  lower.oval(dark, 0, -0.111, 0.361, 0.245, 0.124, 0.461)
  lower.oval(0x6b3435, 0, -0.021, 0.406, 0.178, 0.053, 0.35)
  for (const s of [-1, 1]) {
    lower.cord(
      hide,
      [
        [s * 0.297, 0.096, 0],
        [s * 0.29, -0.088, 0.246],
        [s * 0.198, -0.118, 0.662],
        [s * 0.035, -0.117, 0.786],
      ],
      [0.147, 0.088, 0.072, 0.051],
    )
    for (let j = 0; j < 6; j++) {
      const x = s * (0.162 + 0.015 * j),
        z = 0.698 - j * 0.089
      lower.cord(
        bone,
        [
          [x, -0.089, z],
          [x, 0.003, z],
          [x, 0.059 + (j === 0 ? 0.115 : 0), z - 0.024],
        ],
        [0.041, 0.026, 0.001],
      )
    }
  }
  const jaw = lower.finish()
  coat(head, 0, 0.07, -0.041, 0.529, 0.47, 0.511, 3300, 0.236, 'face')
  coat(head, 0, 0.189, 0.039, 0.457, 0.338, 0.452, 1250, 0.131, 'face')
  coat(head, 0, 0.393, 0.023, 0.385, 0.183, 0.376, 725, 0.21, 'face')
  head.scale.set(0.93, 0.95, 1.06)
  return { head, jaw }
}
function limb(parent, s, front) {
  const leg = sculpt(
    parent,
    s * (front ? 0.756 : 0.484),
    front ? 0.139 : -0.058,
    0,
  )
  const width = front ? 1 : 0.9
  leg.form(
    hide,
    [
      [-1.151, 0.169, 0.186, -0.015],
      [-1.011, 0.21, 0.245, -0.059],
      [-0.784, 0.228, 0.28, -0.033],
      [-0.532, 0.317, 0.34, 0.037],
      [-0.326, 0.345, 0.418, 0.056],
      [-0.122, 0.391, 0.43],
      [0.116, 0.39, 0.385],
      [0.296, 0.277, 0.312],
      [0.418, 0.062, 0.073],
    ],
    18,
    0.047,
  )
  for (let i = 0; i < 3; i++) {
    leg.cord(
      i % 2 ? dark : 0x655851,
      [
        [s * 0.166, -0.995, i * 0.079 - 0.09],
        [s * 0.281, -0.544, i * 0.108 - 0.123],
        [s * 0.336, -0.193, i * 0.138 - 0.14],
        [s * 0.21, 0.243, i * 0.1 - 0.05],
      ],
      [0.03, 0.067, 0.083, 0.023],
    )
  }
  const shoulder = leg.finish()
  shoulder.userData.region = 'fur'
  shoulder.scale.x = width
  coat(shoulder, 0, -0.204, 0, 0.378, 0.548, 0.435, 710, 0.245, 'leg')
  coat(shoulder, 0, -0.729, 0, 0.24, 0.336, 0.273, 340, 0.125, 'leg')
  const low = sculpt(shoulder, 0, -1.004, 0)
  low.form(
    hide,
    [
      [-1.051, 0.139, 0.16],
      [-0.93, 0.133, 0.138],
      [-0.654, 0.136, 0.157],
      [-0.399, 0.2, 0.23, -0.046],
      [-0.187, 0.236, 0.274, -0.028],
      [-0.06, 0.226, 0.207],
      [0.092, 0.147, 0.155],
      [0.159, 0, 0],
    ],
    18,
    0.05,
  )
  for (let j = -1; j <= 1; j++)
    low.cord(
      0x706458,
      [
        [s * 0.103, -0.993, j * 0.069],
        [s * 0.145, -0.563, j * 0.084],
        [s * 0.209, -0.162, j * 0.108],
      ],
      [0.017, 0.033, 0.058],
    )
  const shin = low.finish()
  shin.userData.region = 'fur'
  coat(shin, 0, -0.337, -0.019, 0.21, 0.453, 0.248, 485, 0.121, 'leg')
  const hand = sculpt(shin, 0, -0.956, 0)
  hand.oval(hide, 0, -0.073, 0.099, 0.228, 0.168, 0.317)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.137,
      l = 0.399 - 0.063 * Math.abs(i - 1.5)
    hand.oval(dark, x, -0.14, l, 0.094, 0.12, 0.186)
    hand.cord(
      iron,
      [
        [x, -0.124, l + 0.088],
        [x * 1.075, -0.141, l + 0.209],
        [x * 1.13, -0.257, l + 0.298],
      ],
      [0.063, 0.042, 0.001],
    )
  }
  const paw = hand.finish()
  paw.userData.region = 'fur'
  coat(paw, 0, -0.051, 0.141, 0.214, 0.153, 0.287, 227, 0.084, 'leg')
  return { shoulder, shin, paw, s, front }
}
export function beast() {
  const root = new T.Group(),
    chest = pivot(root),
    rear = pivot(root)
  const body = sculpt(chest)
  body.cord(
    dark,
    [
      [0, -0.524, -1.96],
      [0, -0.38, -1.34],
      [0, -0.266, -0.918],
      [0, 0.025, -0.479],
      [0, 0.07, 0.013],
      [0, 0.089, 0.478],
    ],
    [0.419, 0.514, 0.605, 0.809, 0.844, 0.526],
    22,
  )
  body.oval(hide, 0, 0.141, 0.038, 0.851, 0.927, 0.716, 0.329)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const z = -0.287 - i * 0.139,
        w = 0.743 - 0.04 * i
      body.cord(
        i % 2 ? 0x554947 : 0x3c3534,
        [
          [s * 0.177, -0.73, z - 0.11],
          [s * w, -0.343, z],
          [s * w, 0.13 - i * 0.039, z + 0.183],
          [s * 0.162, 0.621 - i * 0.063, z + 0.11],
        ],
        [0.051, 0.093, 0.076, 0.021],
      )
    }
  }
  body.finish().userData.region = 'fur'
  coat(chest, 0, 0.161, -0.138, 0.859, 0.864, 0.806, 5100, 0.416)
  coat(chest, 0, -0.135, -0.699, 0.727, 0.776, 0.791, 1600, 0.357)
  const haunch = sculpt(rear)
  haunch.oval(hide, 0, 0, 0, 0.623, 0.578, 0.627)
  haunch.finish().userData.region = 'fur'
  coat(rear, 0, 0, 0, 0.634, 0.561, 0.627, 1240, 0.314)
  const tail = sculpt(rear, 0, 0.178, -0.377)
  tail.cord(
    dark,
    [
      [0, 0, 0],
      [0, 0.033, -0.618],
      [0.046, -0.343, -1.299],
      [0.1, -0.218, -1.91],
    ],
    [0.168, 0.152, 0.123, 0.007],
  )
  const plume = tail.finish()
  coat(plume, 0.025, -0.135, -0.81, 0.166, 0.214, 0.793, 710, 0.281)
  const { head, jaw } = skull(chest)
  const legs = [-1, 1].flatMap((s) => [
    limb(chest, s, true),
    limb(rear, s, false),
  ])
  root.pose = (angle) => {
    const t = angle / (2 * Math.PI),
      roll = Math.sin(angle)
    chest.position.set(
      0.091 * roll,
      2.122 + 0.145 * Math.sin(angle - 0.85) + 0.057 * Math.cos(2 * angle),
      0,
    )
    chest.rotation.set(
      0.054 + 0.13 * Math.cos(angle),
      0.078 * roll,
      0.057 * roll,
    )
    rear.position.set(
      -0.103 * roll,
      1.826 + 0.186 * Math.sin(angle + 1.47),
      -1.819,
    )
    rear.rotation.y = -0.162 * roll
    plume.rotation.y = 0.445 * Math.sin(angle + 0.753)
    head.rotation.set(
      0.08 - 0.084 * Math.cos(angle) + 0.052 * Math.sin(angle - 0.35),
      -0.123 * roll,
      -0.078 * roll,
    )
    jaw.rotation.x = 0.223 + 0.053 * Math.sin(angle + 0.33)
    for (const { s, front, shoulder, shin, paw } of legs) {
      const phase = t + (s < 0 ? 0.14 : 0) + (front ? 0 : 0.51)
      const reach = cycle(
        [1.14, 0.19, -0.844, -1.24, -0.829, -0.058, 0.896, 1.346],
        phase,
      )
      const lift = cycle(
        [0.501, 0.264, 0.315, 0.729, 0.984, 0.989, 0.843, 0.674],
        phase,
      )
      const down =
        (front ? chest.position.y + 0.139 : rear.position.y - 0.058) - lift
      const bend =
        Math.acos(
          T.MathUtils.clamp(
            (down * down + reach * reach - 1.004 ** 2 - 0.956 ** 2) /
              (2 * 1.004 * 0.956),
            -0.98,
            0.999,
          ),
        ) * (front ? -1 : 1)
      const hip =
        -Math.atan2(reach, down) -
        Math.atan2(0.956 * Math.sin(bend), 1.004 + 0.956 * Math.cos(bend))
      shoulder.rotation.x = hip - (front ? chest.rotation.x : 0)
      shin.rotation.x = bend
      paw.rotation.x = -hip - bend + Math.max(0, lift - 0.34) * 1.42
    }
  }
  return root
}
