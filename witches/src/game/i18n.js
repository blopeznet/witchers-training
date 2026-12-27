// Textos en español e inglés. El idioma elegido se recuerda en el navegador.
import { ref, watchEffect } from 'vue'

const MESSAGES = {
  es: {
    start: 'Pulsa para empezar',
    next: 'Siguiente',
    play: '¡Jugar!',
    skip: 'Saltar historia',
    story: [
      'Hellen, una brujita de 8 años, practicaba un hechizo nuevo junto a su hermanita Dawn...',
      '¡PUF! El hechizo salió mal. Las dos, y su conejo mágico de peluche, aparecieron en un mundo desconocido.',
      'Para volver a casa hay que construir una torre mágica en cada reino. ¡Cada multiplicación correcta añade un piso!',
      'Once reinos os esperan, cada vez en un orden distinto y cada vez más difíciles. ¡El último es el Camino del Arcoíris!',
    ],
    chapter: 'Capítulo',
    tables: 'Tablas del',
    plate: 'Lámina',
    hearts: 'corazones',
    score: 'Puntos',
    floor: 'Piso',
    tower: (floors, goal) => `Torre mágica: ${floors} de ${goal} pisos`,
    timeUp: '¡Tiempo!',
    poof: '¡Puf!',
    wrong: (what, answer) => `${what} Era ${answer}. ¡Tú puedes!`,
    great: '¡Genial!',
    combo: (n) => `¡Combo x${n}!`,
    cleared: '¡Nivel superado!',
    home: '¡De vuelta a casa!',
    time: 'Tiempo',
    bestCombo: 'Mejor combo',
    nextWorld: 'Siguiente reino',
    newRun: 'Nueva aventura',
    cover: 'Portada',
    worlds: {
      forest: 'El Bosque de las Hadas',
      candy: 'La Pradera de los Dulces',
      sea: 'El Mar de Sirenas',
      crystal: 'Las Montañas de Cristal',
      clouds: 'El Castillo de las Nubes',
      swamp: 'El Pantano de las Luciérnagas',
      desert: 'El Desierto Estrellado',
      library: 'La Biblioteca Encantada',
      volcano: 'El Templo del Volcán',
      clocks: 'La Ciudad de los Relojes',
      rainbow: 'El Camino del Arcoíris',
    },
  },
  en: {
    start: 'Tap to start',
    next: 'Next',
    play: 'Play!',
    skip: 'Skip story',
    story: [
      'Hellen, an 8-year-old witch, was practising a new spell with her little sister Dawn...',
      'POOF! The spell went wrong. The two of them, and their magic plush bunny, landed in an unknown world.',
      'To get home they must build a magic tower in every realm. Each right answer adds a floor!',
      'Eleven realms await, in a new order every time and harder as you go. The last one is the Rainbow Road!',
    ],
    chapter: 'Chapter',
    tables: 'Times tables',
    plate: 'Plate',
    hearts: 'hearts',
    score: 'Score',
    floor: 'Floor',
    tower: (floors, goal) => `Magic tower: ${floors} of ${goal} floors`,
    timeUp: "Time's up!",
    poof: 'Poof!',
    wrong: (what, answer) => `${what} It was ${answer}. You can do it!`,
    great: 'Great!',
    combo: (n) => `Combo x${n}!`,
    cleared: 'Level cleared!',
    home: 'Back home!',
    time: 'Time',
    bestCombo: 'Best combo',
    nextWorld: 'Next realm',
    newRun: 'New adventure',
    cover: 'Cover',
    worlds: {
      forest: 'The Fairy Forest',
      candy: 'The Candy Meadow',
      sea: 'The Mermaid Sea',
      crystal: 'The Crystal Mountains',
      clouds: 'The Cloud Castle',
      swamp: 'The Firefly Swamp',
      desert: 'The Starry Desert',
      library: 'The Enchanted Library',
      volcano: 'The Volcano Temple',
      clocks: 'The Clock City',
      rainbow: 'The Rainbow Road',
    },
  },
}

export const LANGUAGES = { es: 'Español', en: 'English' }

const STORAGE_KEY = 'witchers-language'

// El almacenamiento puede estar bloqueado (modo privado): entonces no se recuerda.
function savedLanguage() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

const initial = savedLanguage() ?? (navigator.language.startsWith('es') ? 'es' : 'en')
export const locale = ref(initial in MESSAGES ? initial : 'es')

export function setLocale(language) {
  locale.value = language
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // Sin almacenamiento el cambio vale solo para esta visita.
  }
}

// Texto del idioma actual; al usarlo en una plantilla se actualiza solo.
export const messages = () => MESSAGES[locale.value]

watchEffect(() => (document.documentElement.lang = locale.value))
