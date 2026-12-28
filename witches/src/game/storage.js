// localStorage puede estar bloqueado (modo privado) o tener datos rotos: entonces no se recuerda.
export function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    // Sin almacenamiento, vale solo para esta visita.
    return false
  }
}
