import { sceneryOffset } from './routes.js'
import { scenery } from './scenery.js'
import { obstacle } from './art.js'
import { spacing, pattern, front, collide } from './obstacles.js'
import { coins } from './coins.js'
import { power } from './powers.js'

import { city, syncSleepers } from './street.js'
export function track(scene) {
  const types = ['train', 'moving', 'ramp', 'high', 'low']
  const models = types.map(obstacle)
  const makeSpan = scenery(scene)
  const chunks = Array.from({ length: 5 }, (_, i) => {
    const ground = city(i)
    scene.add(ground)
    const slots = [-1, 0, 1].map((lane) => {
      const pool = models.map((m) => {
        const copy = m.clone()
        scene.add(copy)
        return copy
      })
      return { pool, lane }
    })
    const money = coins(scene),
      boost = power(scene)
    function reset(index, menu) {
      const row =
        index < 0
          ? [null, null, null]
          : menu && index === 0
            ? ['train', null, 'moving']
            : pattern(index)
      for (const slot of slots) {
        slot.type = row[slot.lane + 1]
        slot.spent = false
        slot.model = slot.pool[types.indexOf(slot.type)]
        slot.pool.forEach((m) => (m.visible = m === slot.model))
      }
      money.reset(row, index, menu)
      boost.reset(index < 0 ? index : index + 2, row, menu)
    }
    return { span: makeSpan(), ground, slots, money, boost, reset }
  })
  return {
    reset(menu) {
      chunks.forEach((c, i) => {
        c.index = menu ? i : i - 1
        c.d = (menu ? 4.3 : 10) + spacing * i
        c.reset(c.index, menu)
      })
    },
    step(dt, p, speed, event) {
      for (const c of chunks) {
        c.d -= dt * speed
        if (c.d < -33) {
          c.d += spacing * chunks.length
          c.index += chunks.length
          c.reset(c.index, false)
        }
        for (const slot of c.slots) {
          const hit = collide(p, slot, c.d)
          if (hit) event(hit)
        }
        c.money.step(p, c.d, event, dt)
        c.boost.step(p, c.d, event)
      }
    },
    draw(t, menu, distance, angle) {
      syncSleepers(distance, angle, menu, t)
      for (const c of chunks) {
        c.ground.visible = c.d < 134
        c.ground.position.z = menu
          ? 30 - ((c.index * 44 + t * 13) % 220)
          : 18 - c.d - sceneryOffset
        if (c.span(c.index, c.ground.position.z, t, menu) !== 'city')
          c.ground.visible = false
        if (menu) c.ground.visible = c.ground.position.z > -100
        for (const s of c.slots)
          if (s.model) {
            s.model.position.set(
              s.lane * 3,
              0,
              -front(s.type, c.d) - (s.type === 'ramp' ? 7 : 0),
            )
            s.model.visible =
              (!menu || c.index === 0) && !s.spent && front(s.type, c.d) < 102
          }
        c.money.draw(menu ? 180 : c.d, t)
        c.boost.draw(c.d, t)
      }
    },
  }
}
