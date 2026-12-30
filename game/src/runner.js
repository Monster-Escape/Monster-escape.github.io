import { portrait } from './portrait.js'
import * as T from 'three'
import { sculpt, pivot, cycle, mix } from './sculpt.js'
const rust = 0x975236,
  ember = 0xe88037,
  skin = 0xbc7c53
const pants = 0x273039,
  nylon = 0x171d25,
  trim = 0x535554,
  reflector = 0xd8d6bc

function jacket(parent) {
  const { form, finish } = sculpt(parent)
  form(
    rust,
    [
      [0.006, 0.154, 0.113],
      [0.068, 0.201, 0.141],
      [0.11, 0.194, 0.142],
      [0.13, 0.21, 0.153],
      [0.148, 0.191, 0.143],
      [0.21, 0.183, 0.128],
      [0.3, 0.187, 0.129],
      [0.372, 0.218, 0.148],
      [0.478, 0.255, 0.167, 0.002],
      [0.537, 0.263, 0.157],
      [0.59, 0.245, 0.135, -0.012],
      [0.642, 0.153, 0.121, -0.009],
      [0.669, 0.093, 0.097],
    ],
    28,
    0.048,
  )
  form(nylon, [
    [0.036, 0.201, 0.139],
    [0.093, 0.204, 0.145],
  ])
  form(
    0x493932,
    [
      [0.543, 0.137, 0.129, -0.091],
      [0.603, 0.205, 0.163, -0.076],
      [0.638, 0.211, 0.17, -0.067],
      [0.655, 0.174, 0.168, -0.042],
      [0.672, 0.169, 0.141, -0.061],
      [0.656, 0.099, 0.11],
    ],
    24,
    0.06,
  )
  // Give the vest thickness while keeping the seams in the clothing atlas.
  form(
    nylon,
    [
      [0.095, 0.086, 0.024, -0.136],
      [0.17, 0.157, 0.045, -0.159],
      [0.316, 0.161, 0.067, -0.167],
      [0.481, 0.166, 0.079, -0.17],
      [0.563, 0.149, 0.062, -0.158],
      [0.602, 0.098, 0.048, -0.145],
    ],
    30,
    0.016,
  )
  finish().userData.region = 'jacket'
}
function arm(parent, s) {
  const upper = sculpt(parent, s * 0.218, 0.531, 0)
  upper.form(
    rust,
    [
      [-0.351, 0.068, 0.069],
      [-0.313, 0.081, 0.087],
      [-0.296, 0.074, 0.078],
      [-0.268, 0.082, 0.087],
      [-0.206, 0.086, 0.103],
      [-0.131, 0.097, 0.111],
      [-0.042, 0.104, 0.122],
      [0.021, 0.09, 0.104],
      [0.056, 0.065, 0.075],
      [0.074, 0, 0],
    ],
    18,
    0.046,
  )
  upper.form(ember, [
    [-0.177, 0.098, 0.113],
    [-0.146, 0.101, 0.116],
  ])
  upper.cord(
    reflector,
    [
      [s * 0.1, -0.117, 0],
      [s * 0.108, -0.033, 0.004],
      [s * 0.087, 0.029, 0.021],
    ],
    0.008,
  )
  const shoulder = upper.finish()
  shoulder.userData.region = 'sleeve'
  const lower = sculpt(shoulder, 0, -0.319, 0)
  lower.form(
    rust,
    [
      [-0.204, 0.065, 0.06],
      [-0.179, 0.073, 0.071],
      [-0.152, 0.067, 0.069],
      [-0.124, 0.08, 0.085],
      [-0.079, 0.078, 0.086],
      [-0.053, 0.09, 0.084],
      [0.017, 0.078, 0.077],
      [0.056, 0.049, 0.046],
      [0.067, 0, 0],
    ],
    18,
    0.058,
  )
  lower.form(skin, [
    [-0.349, 0.039, 0.042],
    [-0.288, 0.047, 0.05],
    [-0.215, 0.059, 0.059],
    [-0.17, 0.066, 0.067],
  ])
  lower.form(nylon, [
    [-0.318, 0.049, 0.052],
    [-0.282, 0.052, 0.054],
  ])
  lower.form(skin, [
    [-0.431, 0.033, 0.035, 0.021],
    [-0.405, 0.047, 0.065, 0.016],
    [-0.353, 0.04, 0.061, 0.009],
    [-0.317, 0.041, 0.043],
  ])
  for (let i = 0; i < 4; i++)
    lower.oval(skin, -s * 0.023, -0.41, 0.06 - i * 0.029, 0.035, 0.025, 0.015)
  lower.oval(skin, -s * 0.045, -0.373, 0.048, 0.023, 0.052, 0.025, 0.65)
  const elbow = lower.finish()
  elbow.userData.region = 'cuff'
  return { shoulder, elbow }
}
function leg(parent, s) {
  const upper = sculpt(parent, s * 0.115, 0, 0)
  upper.form(
    pants,
    [
      [-0.499, 0.073, 0.079, 0.012],
      [-0.458, 0.084, 0.085, 0.019],
      [-0.395, 0.088, 0.102, 0.015],
      [-0.318, 0.094, 0.113, 0.012],
      [-0.219, 0.111, 0.14, 0.013],
      [-0.09, 0.118, 0.147, -0.005],
      [0.019, 0.111, 0.139, -0.012],
      [0.082, 0.084, 0.092],
    ],
    20,
    0.024,
  )
  upper.cord(
    trim,
    [
      [s * 0.091, -0.352, 0],
      [s * 0.116, -0.193, 0.003],
      [s * 0.12, -0.059, 0.003],
    ],
    0.006,
  )
  upper.form(nylon, [
    [-0.445, 0.087, 0.097, 0.019],
    [-0.405, 0.091, 0.107, 0.018],
  ])
  const thigh = upper.finish()
  const lower = sculpt(thigh, 0, -0.462, 0)
  lower.form(
    pants,
    [
      [-0.441, 0.051, 0.052],
      [-0.366, 0.055, 0.066, -0.009],
      [-0.256, 0.063, 0.077, -0.017],
      [-0.164, 0.087, 0.098, -0.026],
      [-0.097, 0.085, 0.095, -0.017],
      [-0.04, 0.078, 0.087],
      [0.019, 0.084, 0.097],
      [0.058, 0.066, 0.064],
      [0.078, 0, 0],
    ],
    18,
    0.02,
  )
  lower.form(nylon, [
    [-0.442, 0.054, 0.056],
    [-0.351, 0.058, 0.068, -0.008],
  ])
  lower.form(reflector, [
    [-0.354, 0.059, 0.071, -0.007],
    [-0.337, 0.059, 0.072, -0.008],
  ])
  const shin = lower.finish()
  const boot = sculpt(shin, 0, -0.443, 0)
  boot.form(
    nylon,
    [
      [-0.109, 0.083, 0.184, 0.071],
      [-0.071, 0.084, 0.181, 0.07],
      [-0.042, 0.076, 0.141, 0.038],
      [0.013, 0.063, 0.097, -0.008],
      [0.047, 0.058, 0.07, -0.01],
    ],
    20,
  )
  boot.form(
    0xc9c6b9,
    [
      [-0.145, 0.074, 0.161, 0.067],
      [-0.137, 0.084, 0.179, 0.07],
      [-0.102, 0.087, 0.187, 0.072],
      [-0.086, 0.08, 0.181, 0.07],
    ],
    24,
  )
  boot.form(
    0x2a2725,
    [
      [-0.152, 0, 0, 0.072],
      [-0.15, 0.077, 0.174, 0.069],
      [-0.135, 0.081, 0.177, 0.069],
    ],
    24,
  )
  boot.cord(
    ember,
    [
      [s * 0.08, -0.088, 0.107],
      [s * 0.068, -0.053, -0.017],
      [0, -0.041, -0.11],
      [-s * 0.068, -0.053, -0.017],
    ],
    0.013,
  )
  for (let i = 0; i < 4; i++)
    boot.cord(
      trim,
      [
        [-0.043, -0.004 - i * 0.014, 0.069 + i * 0.027],
        [0, 0.006 - i * 0.014, 0.077 + i * 0.027],
        [0.043, -0.004 - i * 0.014, 0.087 + i * 0.027],
      ],
      0.006,
    )
  return { thigh, shin, foot: boot.finish() }
}

// Ankle path from heel contact through toe-off, recovery and forward reach.
// Contact and recovery sampled separately so the toe can roll off the ground.
const reach = [
  0.3, 0.01, -0.28, -0.54, -0.685, -0.728, -0.672, -0.54, -0.385, -0.222,
  -0.036, 0.192, 0.389, 0.531, 0.565, 0.489,
]
const lift = [
  0.165, 0.154, 0.192, 0.324, 0.508, 0.688, 0.79, 0.852, 0.843, 0.774, 0.675,
  0.541, 0.407, 0.287, 0.213, 0.171,
]
const pitch = [
  -0.072, 0.015, 0.172, 0.64, 1.031, 1.27, 1.318, 1.169, 0.934, 0.745, 0.492,
  0.3, 0.128, -0.021, -0.133, -0.119,
]
const bounce = [0.961, 0.916, 0.927, 0.963, 1.006, 1.024, 1.02, 0.995]
export function runner() {
  const root = new T.Group(),
    pelvis = pivot(root),
    torso = pivot(pelvis)
  const seat = sculpt(pelvis)
  seat.form(pants, [
    [-0.124, 0.132, 0.091],
    [-0.061, 0.214, 0.148, -0.012],
    [0.03, 0.209, 0.141],
    [0.092, 0.19, 0.13],
  ])
  seat.finish()
  jacket(torso)
  torso.scale.set(0.94, 1, 0.95)
  const head = portrait(torso)
  const limbs = [-1, 1].map((s) => ({ s, ...arm(torso, s), ...leg(pelvis, s) }))
  root.pose = (angle, p) => {
    const phase = angle / (2 * Math.PI),
      stride = Math.cos(angle),
      bank = p.bank || 0
    const air = p.airBlend || 0,
      slide = p.crouch || 0
    root.rotation.y = Math.PI - bank * 0.255
    const hipHeight = mix(cycle(bounce, phase * 2), 0.993, air)
    pelvis.position.set(
      -0.028 * Math.cos(angle - 0.567) * (1 - air),
      mix(hipHeight, 0.218, slide),
      0,
    )
    pelvis.rotation.y = -0.128 * stride * (1 - slide)
    pelvis.rotation.z = -0.039 * Math.sin(angle + 0.318) + bank * 0.12
    torso.rotation.set(
      mix(
        0.272 +
          0.032 * Math.sin(angle * 2 - 0.43) +
          0.012 * Math.sin(angle * 0.5),
        -1.08,
        slide,
      ),
      0.284 * Math.cos(angle + 0.252) * (1 - slide) - bank * 0.079,
      bank * 0.095 + 0.052 * Math.sin(angle + 0.26),
    )
    head.rotation.set(
      mix(-0.207 + 0.024 * Math.sin(2 * angle), 0.78, slide),
      -0.138 * Math.cos(angle + 0.48) +
        bank * 0.118 +
        0.05 * Math.sin(angle * 0.23),
      -bank * 0.17,
    )
    for (const { s, shoulder, elbow, thigh, shin, foot } of limbs) {
      const u = phase + (s < 0 ? 0.5 : 0)
      const forward = cycle(reach, u),
        down = hipHeight - cycle(lift, u)
      const bend = Math.acos(
        T.MathUtils.clamp(
          (down * down + forward * forward - 0.462 ** 2 - 0.443 ** 2) /
            (2 * 0.462 * 0.443),
          -0.999,
          0.999,
        ),
      )
      const hip =
        -Math.atan2(forward, down) -
        Math.atan2(0.443 * Math.sin(bend), 0.462 + 0.443 * Math.cos(bend))
      thigh.rotation.x = mix(mix(hip, s < 0 ? -1.46 : 0.19, air), -1.53, slide)
      thigh.rotation.z =
        s * (0.023 + 0.047 * Math.sin(2 * Math.PI * u - 0.44)) +
        bank * (0.156 + 0.152 * s * stride)
      shin.rotation.x = mix(mix(bend, s < 0 ? 1.21 : 1.62, air), 0.17, slide)
      foot.rotation.x = mix(
        mix(cycle(pitch, u) - hip - bend, 0.35, air),
        0.29,
        slide,
      )
      const swing = Math.cos(angle + 0.405) * s
      shoulder.rotation.x = mix(
        0.372 + 0.877 * swing * (1 - air) + s * 0.92 * air,
        1.54,
        slide,
      )
      shoulder.rotation.z =
        s * (0.11 + 0.053 * swing + 0.28 * air + 0.18 * Math.abs(bank))
      shoulder.rotation.y = -s * (0.128 - 0.121 * swing)
      elbow.rotation.x = mix(
        -1.465 +
          0.264 * Math.cos(angle - 0.24) * s -
          0.129 * Math.sin(2 * angle + 0.8),
        -0.41,
        slide,
      )
    }
  }
  return root
}
