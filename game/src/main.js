import { distanceAt } from './routes.js'
import * as T from 'three'
import { dress } from './materials.js'
import { powerEffects } from './effects.js'
import { surface } from './surface.js'
import { powers } from './powers.js'
import { Player } from './player.js'
import { beast } from './beast.js'
import { runner } from './runner.js'
import { environment, contact } from './environment.js'
import { track } from './track.js'
import { audio } from './audio.js'
import { controls, hud } from './ui.js'

const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
document.body.prepend(renderer.domElement)
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(50, 1, 0.1, 155)
const weather = environment(scene, renderer)
const road = track(scene),
  hero = runner(),
  guard = beast()
surface(hero, false)
surface(guard, true)
dress(hero)
dress(guard)
const fx = powerEffects(scene)
let worldClock = 0,
  skipIntro = false
const shadow = contact()
const bubble = new T.Mesh(
  new T.SphereGeometry(1.27, 36, 24),
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying float rim;
    void main(){
      vec4 v = modelViewMatrix * vec4(position,1.);
      rim = pow(1.-clamp(dot(normalMatrix*normal,normalize(-v.xyz)),0.,1.),3.);
      gl_Position=projectionMatrix*v;
    }`,
    fragmentShader: `varying float rim;
    void main(){
      gl_FragColor=vec4(.07,.88,1.,.012+.26*rim);
      #include <colorspace_fragment>
    }`,
  }),
)
scene.add(hero, guard, shadow, bubble)
let mode,
  p,
  score,
  points,
  coins,
  distance,
  t,
  bank = 0,
  best = 0,
  lastSave = 0
try {
  const save = JSON.parse(
    localStorage.getItem('monsterEscape') ||
      localStorage.getItem('railZing') ||
      '{}',
  )
  best = +save.best || 0
  bank = +save.bank || 0
} catch {}
function save() {
  if (mode === 'menu') return
  best = Math.max(score, best)
  try {
    localStorage.setItem('monsterEscape', JSON.stringify({ best, bank }))
  } catch {}
}
function reset(next) {
  mode = next
  p = new Player()
  fx.clear()
  skipIntro = false
  score = points = coins = distance = t = lastSave = 0
  road.reset(mode === 'menu')
}
reset('menu')
function action(k) {
  if (k === 'hide') {
    if (mode === 'run') {
      mode = 'paused'
      save()
    }
    return
  }
  audio.unlock()
  if (k === 'home') {
    save()
    reset('menu')
  } else if (mode === 'run') {
    if (['pause', 'enter'].includes(k)) {
      mode = 'paused'
      save()
    } else {
      skipIntro = true
      audio.play(p.input(k))
    }
  } else if (mode === 'paused') {
    if (['again', 'pause', 'enter'].includes(k)) mode = 'run'
  } else if (['again', 'play', 'enter'].includes(k)) {
    reset('run')
    audio.play('roar')
  }
}
controls(action)
window.addEventListener('pagehide', save)
function event(name) {
  audio.play(name)
  if (powers[name]) fx.collect(name, t)
  if (name === 'coin') {
    coins++
    bank++
    points += p.powers.double ? 20 : 10
  }
}
function step(dt) {
  t += dt
  worldClock += dt
  if (mode !== 'run') return
  const next = distanceAt(t)
  const speed = (next - distance) / dt
  distance = next
  points += speed * dt * (p.powers.double ? 2 : 1)
  p.step(dt)
  road.step(dt, p, speed, event)
  score = Math.floor(points)
  if (p.dead) {
    mode = 'over'
    save()
  } else if (t - lastSave > 1) {
    save()
    lastSave = t
  }
}
let quality = 1,
  frames = 0,
  frameTime = 0
function resize() {
  cam.aspect = innerWidth / innerHeight
  renderer.setPixelRatio(
    quality *
      Math.min(
        1.45,
        devicePixelRatio,
        Math.sqrt(1580000 / (innerWidth * innerHeight)),
      ),
  )
  renderer.setSize(innerWidth, innerHeight)
}
window.addEventListener('resize', resize)
resize()
function draw() {
  const menu = mode === 'menu',
    narrow = Math.max(0, 1 - cam.aspect)
  const opening = menu ? 0 : Math.min(1, Math.max(0, (3.15 - t) / 1.16))
  const chase = Math.max(opening, Math.min(1, p.guard / 1.5))
  const frontView = !menu && !skipIntro && t < 0.86
  cam.fov = menu ? 48 : 58 + narrow * 21 + Math.min(5, distance * 0.004)
  cam.updateProjectionMatrix()
  cam.position.set(
    menu ? 0 : p.followX * 0.63,
    menu ? 1.39 : 3.65 + p.followY * 0.47 + 0.39 * chase,
    menu ? 6.21 : 6.25 + narrow * 3.1 + 1.71 * chase,
  )
  cam.rotation.set(menu ? 0.04 : -0.273 + 0.022 * chase, 0, -p.bank * 0.014)
  if (frontView) {
    const pullback = T.MathUtils.smoothstep(t, 0, 0.86)
    cam.fov = 42 + pullback * 9 + narrow * 19
    cam.updateProjectionMatrix()
    cam.position.set(-0.39, 1.39, -3.14 - pullback * 2.16 - narrow * 1.43)
    cam.lookAt(-0.39, 1.59 + 0.037 * pullback, 0)
  }
  hero.position.set(menu ? 0.604 : p.x, p.y, 0)
  const angle = menu ? t * 11.91 : t * 9.28 + distance * 0.157
  hero.pose(angle, p)
  if (menu) hero.rotation.y = -0.176
  hero.visible = true
  guard.visible = menu || chase > 0
  if (guard.visible) {
    guard.scale.setScalar(menu || frontView ? 1.01 : 0.71)
    guard.position.set(
      menu
        ? -0.59
        : frontView
          ? -1.13
          : p.followX * 0.65 - (1.68 - 0.47 * narrow),
      0,
      menu ? -2.61 + 0.27 * Math.sin(t * 2) : 2.79 + 5.95 * (1 - chase) ** 2,
    )
    guard.rotation.y = menu ? 0.075 : Math.PI - 0.25
    guard.pose(menu ? t * 7.64 : t * 7.15 + distance * 0.058)
  }
  weather(worldClock, menu, frontView, menu ? 0 : distance)
  fx.draw(p, t)
  shadow.position.set(hero.position.x, p.ground ? p.y + 0.025 : 0.025, 0)
  shadow.visible = p.ground
  bubble.visible = !!p.powers.shield
  bubble.position.set(p.x, p.y + 1, 0)
  road.draw(t, menu, distance, angle)
  hud(mode, p, score, coins, best, bank)
  renderer.render(scene, cam)
}
let last = performance.now()
function frame(now) {
  // Reduce render resolution when sustained graphics load delays input.
  if ((mode === 'run' || mode === 'menu') && now > last) {
    frames++
    frameTime += now - last
    if (frames >= 36) {
      if (frameTime / frames > 22 && quality > 0.67) {
        quality *= 0.83
        resize()
      }
      frames = frameTime = 0
    }
  }
  if (mode === 'run' || mode === 'menu') {
    // Integrate to the display timestamp rather than rounding poses to a tick.
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000))
    const parts = Math.ceil(dt * 120)
    for (let i = 0; i < parts; i++) step(dt / parts)
  }
  last = now
  draw()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
