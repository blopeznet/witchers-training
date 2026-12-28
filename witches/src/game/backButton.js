// El botón «atrás» del móvil retrocede dentro de la app. El historial del navegador
// tiene tantas entradas propias como niveles de profundidad; en la portada, ninguna y se sale.
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

// Atrás durante una partida: GameHeader abre o cierra la pregunta de volver al mapa.
export const backInGame = ref(0)

export function useBackButton(depth, back) {
  let pushed = 0
  // Hay un history.go propio en camino: su popstate no es del jugador.
  let rewinding = false

  function sync() {
    if (rewinding) return
    while (pushed < depth.value) history.pushState({ depth: ++pushed }, '')
    if (pushed > depth.value) {
      rewinding = true
      history.go(depth.value - pushed)
      pushed = depth.value
    }
  }

  function onPop() {
    if (rewinding) {
      rewinding = false
      return sync()
    }
    if (!pushed) return
    pushed--
    back()
    nextTick(sync)
  }

  // Tras recargar quedan entradas de antes: se deshacen.
  if (history.state?.depth) {
    rewinding = true
    history.go(-history.state.depth)
  }
  window.addEventListener('popstate', onPop)
  onBeforeUnmount(() => window.removeEventListener('popstate', onPop))
  watch(depth, sync)
}
