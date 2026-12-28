// Lo común a una partida: reloj, puntos, combo, fallos y esperas que se detienen en pausa.
import { onBeforeUnmount, ref } from 'vue'
import { sfx } from '../game/sfx'

const TICK = 100

export function useSession() {
  const paused = ref(false)
  const seconds = ref(0)
  const score = ref(0)
  const combo = ref(0)
  const bestCombo = ref(0)
  const mistakes = ref(0)
  const done = ref(false)
  // Último rótulo flotante; el id hace que la animación se repita.
  const popup = ref(null)

  const timers = new Set()
  let elapsed = 0

  const interval = setInterval(() => {
    if (paused.value) return
    if (!done.value && (elapsed += TICK) >= 1000) {
      elapsed -= 1000
      seconds.value++
    }
    for (const timer of [...timers]) {
      if ((timer.left -= TICK) <= 0 && timers.delete(timer)) timer.run()
    }
  }, TICK)
  onBeforeUnmount(() => clearInterval(interval))

  // Como setTimeout, pero no avanza en pausa. Devuelve cómo cancelarlo.
  function after(ms, run) {
    const timer = { left: ms, run }
    timers.add(timer)
    return () => timers.delete(timer)
  }

  function hit(label) {
    combo.value++
    bestCombo.value = Math.max(bestCombo.value, combo.value)
    const points = 100 * combo.value
    score.value += points
    popup.value = { id: score.value, text: label ?? `+${points}!` }
    sfx.correct()
  }

  function miss() {
    combo.value = 0
    mistakes.value++
    sfx.error()
  }

  // Para el reloj y, tras la celebración, entrega el resultado.
  function finish(emit, delay = 1800, stars = mistakes.value === 0 ? 3 : mistakes.value <= 2 ? 2 : 1) {
    done.value = true
    // Tras el sonido del último acierto.
    after(500, sfx.levelClear)
    after(delay, () =>
      emit('clear', {
        seconds: seconds.value,
        score: score.value,
        bestCombo: bestCombo.value,
        stars,
      }),
    )
  }

  return { paused, seconds, score, combo, bestCombo, mistakes, done, popup, after, hit, miss, finish }
}

export const formatTime = (total) =>
  `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
