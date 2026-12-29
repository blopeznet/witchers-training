// Progreso del jugador: niveles abiertos y mejores marcas de cada modo. Se guarda en el navegador.
import { reactive, ref, watch } from 'vue'
import { LEVEL_COUNT, MODES } from './levels'
import { profiles, progressKey, saveProfiles } from './profiles'
import { load, save } from './storage'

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

// Fallos por operación ({ '4x3': 2 }) o por palabra inglesa ({ ship: 1 }).
const cleanMissed = (data, key = /^\d+x\d+$/) =>
  Object.fromEntries(
    Object.entries(data && typeof data === 'object' ? data : {}).filter(
      ([op, times]) => key.test(op) && number(times) > 0,
    ),
  )

const strings = (list) => (Array.isArray(list) ? [...new Set(list.filter((v) => typeof v === 'string'))] : [])

const clean = (data) => ({
  storySeen: data?.storySeen === true,
  stickers: strings(data?.stickers),
  // Reinos con 3 estrellas y último día del cofre: cuentan para las pegatinas.
  realms: strings(data?.realms),
  chestDay: typeof data?.chestDay === 'string' ? data.chestDay : '',
  missedOps: cleanMissed(data?.missedOps),
  missedWords: cleanMissed(data?.missedWords, /^[a-z]+$/),
  // Asignaturas cuya historia ya se ha visto.
  tales: strings(data?.tales),
  // Último día (AAAA-MM-DD) en que se completó un nivel.
  dailyStamp: typeof data?.dailyStamp === 'string' ? data.dailyStamp : '',
  modes: Object.fromEntries(MODES.map((mode) => [mode, cleanMode(data?.modes?.[mode])])),
})

export const progress = reactive(clean(load(progressKey(profiles.active))))

// El navegador no deja guardar (lleno o bloqueado): el mapa lo avisa.
export const saveFailed = ref(false)

watch(progress, () => (saveFailed.value = !save(progressKey(profiles.active), progress)), { deep: true })

export function switchProfile(id) {
  profiles.active = id
  saveProfiles()
  Object.assign(progress, clean(load(progressKey(id))))
}

export function removeProfile(id) {
  if (profiles.list.length < 2) return
  if (profiles.active === id) switchProfile(profiles.list.find((p) => p.id !== id).id)
  profiles.list = profiles.list.filter((p) => p.id !== id)
  saveProfiles()
  localStorage.removeItem(progressKey(id))
}

// true si la pegatina es nueva.
export function unlockSticker(id) {
  if (progress.stickers.includes(id)) return false
  progress.stickers.push(id)
  return true
}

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
  // en-CA da AAAA-MM-DD en hora local.
  progress.dailyStamp = new Date().toLocaleDateString('en-CA')
}

export function missOp(a, b) {
  const op = `${a}x${b}`
  progress.missedOps[op] = (progress.missedOps[op] ?? 0) + 1
}

export function missWord(word) {
  progress.missedWords[word] = (progress.missedWords[word] ?? 0) + 1
}

// Acertada después: deja de repasarse poco a poco.
export function learnWord(word) {
  if (progress.missedWords[word] > 1) progress.missedWords[word]--
  else delete progress.missedWords[word]
}

export const resetProgress = () => Object.assign(progress, clean(null))
