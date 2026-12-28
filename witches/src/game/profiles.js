// Perfiles locales: nombre y foto. Cada uno tiene su propio progreso. Nada sale del dispositivo.
import { computed, reactive } from 'vue'
import { load, save } from './storage'

const KEY = 'witchers-profiles'
export const MAX_PROFILES = 6
export const NAME_LENGTH = 12

const clean = (data) => {
  const list = (Array.isArray(data?.list) ? data.list : [])
    .filter((p) => /^p\d+$/.test(p?.id))
    .slice(0, MAX_PROFILES)
    .map((p) => ({
      id: p.id,
      name: typeof p.name === 'string' ? p.name.slice(0, NAME_LENGTH) : '',
      photo: typeof p.photo === 'string' && p.photo.startsWith('data:image/') ? p.photo : '',
    }))
  if (!list.length) list.push({ id: 'p1', name: '', photo: '' })
  return { active: list.some((p) => p.id === data?.active) ? data.active : list[0].id, list }
}

export const profiles = reactive(clean(load(KEY)))
export const profile = computed(() => profiles.list.find((p) => p.id === profiles.active))

// false si el navegador no deja guardar (lleno o bloqueado).
export const saveProfiles = () => save(KEY, profiles)

// El primer perfil hereda el progreso que ya hubiera.
export const progressKey = (id) => (id === 'p1' ? 'witchers-progress' : `witchers-progress-${id}`)

export function addProfile() {
  if (profiles.list.length >= MAX_PROFILES) return null
  const next = 1 + Math.max(...profiles.list.map((p) => Number(p.id.slice(1))))
  const id = `p${next}`
  profiles.list.push({ id, name: '', photo: '' })
  return id
}
