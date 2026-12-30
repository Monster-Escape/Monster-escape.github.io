import { audio } from './audio.js'
import { powers } from './powers.js'
const el = (id) => document.getElementById(id)
function fullscreenControl() {
  const button = el('fullscreen'),
    root = document.documentElement
  const enter = root.requestFullscreen || root.webkitRequestFullscreen
  const exit = document.exitFullscreen || document.webkitExitFullscreen
  if (
    !enter ||
    !exit ||
    !(document.fullscreenEnabled || document.webkitFullscreenEnabled)
  )
    return
  const active = () =>
    Boolean(document.fullscreenElement || document.webkitFullscreenElement)
  function sync() {
    const on = active()
    button.title = on ? 'Exit fullscreen' : 'Enter fullscreen'
    button.setAttribute('aria-label', button.title)
    el('corners').setAttribute(
      'd',
      on
        ? 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5'
        : 'M9 4H4v5m16 0V4h-5M4 15v5h5m6 0h5v-5',
    )
  }
  button.hidden = false
  sync()
  document.addEventListener('fullscreenchange', sync)
  document.addEventListener('webkitfullscreenchange', sync)
  button.onclick = async () => {
    button.blur()
    try {
      if (active()) await exit.call(document)
      else await enter.call(root)
    } catch {
      sync()
    }
  }
}
export function controls(action) {
  fullscreenControl()
  for (const id of ['play', 'again', 'pause', 'home'])
    el(id).onclick = (e) => {
      e.target.blur()
      action(id)
    }
  el('sound').onclick = () => {
    audio.unlock()
    audio.muted = !audio.muted
    el('waves').setAttribute(
      'd',
      audio.muted ? 'M16 9l6 6m0-6-6 6' : 'M15 8q4 4 0 8M18 5q7 7 0 14',
    )
    el('sound').setAttribute('aria-label', audio.muted ? 'Unmute' : 'Mute')
    audio.play('coin')
  }
  const keys = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    KeyA: 'left',
    KeyD: 'right',
    KeyW: 'up',
    KeyS: 'down',
    Escape: 'pause',
    KeyP: 'pause',
    Space: 'enter',
    Enter: 'enter',
  }
  window.addEventListener('keydown', (e) => {
    if (!keys[e.code] || e.ctrlKey || e.altKey) return
    e.preventDefault()
    if (!e.repeat) action(keys[e.code])
  })
  let start
  window.addEventListener('pointerdown', (e) => {
    start = e.target.closest('button') ? null : e
  })
  function swipe(e) {
    if (!start || e.pointerId !== start.pointerId) return
    const dx = e.clientX - start.clientX,
      dy = e.clientY - start.clientY
    // A cross-axis swipe or reversal can start before finger lift.
    if (Math.max(Math.abs(dx), Math.abs(dy)) < (start.direction ? 18 : 9))
      return
    const direction =
      Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * 2
    const repeated = start.direction === direction
    start = {
      pointerId: e.pointerId,
      clientX: e.clientX,
      clientY: e.clientY,
      direction,
    }
    if (repeated) return
    action(
      Math.abs(dx) > Math.abs(dy)
        ? dx > 0
          ? 'right'
          : 'left'
        : dy > 0
          ? 'down'
          : 'up',
    )
  }
  window.addEventListener('pointermove', swipe, { passive: true })
  window.addEventListener('pointerup', (e) => {
    swipe(e)
    start = null
  })
  window.addEventListener('pointercancel', () => (start = null))
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) action('hide')
  })
  window.addEventListener('blur', () => action('hide'))
}
let previous = ''
export function hud(mode, p, score, coins, best, bank) {
  const state = [
    mode,
    score,
    coins,
    best,
    bank,
    Math.ceil(p.guard),
    ...Object.values(p.powers).map(Math.ceil),
  ].join()
  if (previous === state) return
  previous = state
  document.body.dataset.mode = mode
  const menu = mode === 'menu'
  el('score').textContent = menu ? best : score
  el('money').textContent = menu ? bank : coins
  el('label').textContent = menu ? 'BEST' : 'SCORE'
  el('timers').innerHTML = menu
    ? ''
    : Object.entries({ ...p.powers, guard: p.guard })
        .filter(([, v]) => v > 0)
        .map(([k, v]) => {
          const [name, c] = powers[k] || ['Stalker', 0xff4343]
          return (
            '<div style="border-color:#' +
            c.toString(16).padStart(6, '0') +
            '">' +
            name +
            ' · ' +
            Math.ceil(v) +
            's</div>'
          )
        })
        .join('')
  if (mode === 'over' || mode === 'paused') {
    const over = mode === 'over'
    document.querySelector('h2').textContent = over ? 'GAME OVER' : 'PAUSED'
    el('results').innerHTML =
      'Score ' + score + ' &nbsp; · &nbsp; Coins ' + coins + '<br>Best ' + best
    el('again').textContent = over ? 'RESTART' : 'RESUME'
  }
}
