// Ajustes del jugador, guardados en el navegador. El idioma se guarda aparte, en i18n.js.
import { computed, reactive, watch, watchEffect } from 'vue'
import { load, save } from './storage'

const KEY = 'witchers-settings'
const saved = load(KEY)
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const settings = reactive({
  // Límite de tiempo por pregunta en las torres.
  timer: saved?.timer !== false,
  // Modo Cuento: las actividades no enseñan reloj.
  story: saved?.story !== false,
  sound: saved?.sound !== false,
  // Temblores, destellos y animaciones decorativas.
  effects: typeof saved?.effects === 'boolean' ? saved.effects : !reduced,
})

export const calm = computed(() => !settings.effects)

watch(settings, () => save(KEY, settings))
watchEffect(() => document.documentElement.classList.toggle('calm', calm.value))
