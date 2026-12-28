// Efectos de sonido sintetizados con Web Audio: sin archivos. Se apagan en Ajustes.
import { settings } from './settings'

let ctx = null

function getContext() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (AudioCtx) ctx = new AudioCtx()
  }
  if (ctx?.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

function tone(freq, duration, { type = 'triangle', gain = 0.12, delay = 0, slideTo = null } = {}) {
  if (!settings.sound) return
  const audio = getContext()
  if (!audio) return

  const start = audio.currentTime + delay
  const osc = audio.createOscillator()
  const vol = audio.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration)

  vol.gain.setValueAtTime(0.0001, start)
  vol.gain.exponentialRampToValueAtTime(gain, start + 0.015)
  vol.gain.exponentialRampToValueAtTime(0.0001, start + duration)

  osc.connect(vol)
  vol.connect(audio.destination)
  osc.start(start)
  osc.stop(start + duration + 0.02)
}

export const sfx = {
  click() {
    tone(520, 0.06, { type: 'square', gain: 0.05, slideTo: 660 })
  },
  correct() {
    tone(523.25, 0.11)
    tone(659.25, 0.11, { delay: 0.08 })
    tone(783.99, 0.18, { gain: 0.14, delay: 0.16 })
  },
  error() {
    tone(240, 0.14, { type: 'sawtooth', gain: 0.07, slideTo: 150 })
  },
  blockPlace(delay = 0) {
    tone(190, 0.09, { type: 'sine', gain: 0.14, slideTo: 310, delay })
  },
  sticker(delay = 0) {
    tone(587.33, 0.09, { type: 'sine', gain: 0.11, delay })
    tone(880, 0.12, { type: 'sine', gain: 0.11, delay: delay + 0.07 })
    tone(1174.66, 0.22, { delay: delay + 0.14 })
  },
  levelClear() {
    ;[523.25, 659.25, 783.99, 1046.5].forEach((n, i) => tone(n, 0.16, { gain: 0.13, delay: i * 0.1 }))
  },
}

// Las respuestas ya suenan por acierto o fallo: ahí no hay «clic».
const ANSWERS = '.answers, .options, .shelf, .minigame .grid, .rain, .parchment, .sky'

export function clickSounds() {
  document.addEventListener('click', (event) => {
    const button = event.target.closest('button, label.book')
    if (button && !button.closest(ANSWERS)) sfx.click()
  })
}
