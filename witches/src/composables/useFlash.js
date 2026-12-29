// Marca un momento la ficha fallada.
import { ref } from 'vue'

export function useFlash(after) {
  const wrong = ref(null)
  let cancel
  function flash(value) {
    cancel?.()
    wrong.value = value
    cancel = after(500, () => (wrong.value = null))
  }
  return { wrong, flash }
}
