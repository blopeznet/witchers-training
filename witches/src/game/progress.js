// Progreso del jugador: niveles abiertos y mejores marcas de cada modo. Se guarda en el navegador.
import { reactive, watch } from 'vue'
import { LEVEL_COUNT, MODES } from './levels'
import { load, save } from './storage'

const KEY = 'witchers-progress'

const number = (value) => (Number.isFinite(value) && value >= 0 ? value : 0)

// Cada marca: { stars, score, combo, seconds, plays }
function cleanRecord(r) {
  if (!r || typeof r !== 'object') return null
  return {
    stars: Math.min(3, number(r.stars)),
    score: number(r.score),
    combo: number(r.combo),
    seconds: number(r.seconds),
    plays: number(r.plays),
  }
}

const cleanMode = (data) => ({
  unlocked: Math.min(LEVEL_COUNT, Math.max(1, Math.floor(number(data?.unlocked)))),
  records: Array.from({ length: LEVEL_COUNT }, (_, i) => cleanRecord(data?.records?.[i])),
})

const clean = (data) => ({
  storySeen: data?.storySeen === true,
  modes: Object.fromEntries(MODES.map((mode) => [mode, cleanMode(data?.modes?.[mode])])),
})

export const progress = reactive(clean(load(KEY)))

watch(progress, () => save(KEY, progress), { deep: true })

// Conserva lo mejor de cada marca, aunque venga de partidas distintas.
function best(old, result) {
  return {
    stars: Math.max(old?.stars ?? 0, result.stars),
    score: Math.max(old?.score ?? 0, result.score),
    combo: Math.max(old?.combo ?? 0, result.bestCombo),
    seconds: old ? Math.min(old.seconds, result.seconds) : result.seconds,
    plays: (old?.plays ?? 0) + 1,
  }
}

export function record(mode, level, result) {
  const saved = progress.modes[mode]
  saved.records[level - 1] = best(saved.records[level - 1], result)
  saved.unlocked = Math.min(LEVEL_COUNT, Math.max(saved.unlocked, level + 1))
}

export const resetProgress = () => Object.assign(progress, clean(null))
