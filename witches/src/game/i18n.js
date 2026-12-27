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
      'Para volver a casa hay que recorrer el mapa mágico. En las Torres Mágicas, ¡cada multiplicación correcta añade un piso!',
      'En el Puente de Burbujas, el número que falta os lleva a la otra orilla. En el Caldero de Pociones, mezclad ingredientes hasta lograr la cifra exacta.',
      'Y el Cofre del Guardián solo se abre tocando los múltiplos correctos. Cada lugar tiene cinco niveles, con reinos y retos nuevos en cada partida. ¡A jugar!',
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
    doubleFloor: '¡Piso doble mágico!',
    cleared: '¡Superado!',
    home: '¡De vuelta a casa!',
    time: 'Tiempo',
    bestCombo: 'Mejor racha',
    share: 'Compartir',
    shareTitle: 'Mi resultado en Witchers Training',
    repeat: 'Repetir',
    menu: 'Menú',
    cover: 'Portada',
    map: 'Mapa mágico',
    backToMap: '¿Volver al mapa?',
    yes: 'Sí',
    no: 'No',
    settings: 'Ajustes',
    language: 'Idioma',
    toggles: { timer: 'Tiempo límite en torres', effects: 'Efectos y animaciones' },
    replayStory: 'Ver la historia',
    erase: 'Borrar progreso',
    confirmErase: '¿Borrar estrellas, marcas y torres abiertas? No se puede deshacer.',
    erased: 'Progreso borrado.',
    jump: 'Salto',
    potion: 'Poción',
    chestCount: 'Cofre',
    brew: (n) => `Prepara una poción de ${n}`,
    drops: (n) => `Te quedan ${n} ingredientes`,
    brewed: '¡Poción perfecta!',
    spoiled: '¡Puf! Inténtalo otra vez',
    seal: (n, alt) => (alt ? `¡Solo los resultados de la tabla del ${n}!` : `¡Toca todos los múltiplos de ${n}!`),
    unsealed: '¡Sello roto!',
    upTo: (n) => `Objetivos hasta ${n}`,
    multiples: 'Múltiplos de',
    modes: {
      towers: 'Torres Mágicas',
      bridge: 'Puente de Burbujas',
      cauldron: 'Caldero de Pociones',
      chest: 'Cofre del Guardián',
    },
    about: {
      towers: 'Tablas de multiplicar',
      bridge: 'El factor que falta',
      cauldron: 'Cálculo mental',
      chest: 'Múltiplos y patrones',
    },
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
      'To get home they must travel the magic map. In the Magic Towers, each right answer adds a floor!',
      'On the Bubble Bridge, the missing number takes you across. In the Potion Cauldron, mix ingredients until you hit the exact total.',
      "And the Guardian's Chest only opens if you tap the right multiples. Every place has five levels, with new realms and challenges every time. Let's play!",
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
    doubleFloor: 'Magic double floor!',
    cleared: 'Cleared!',
    home: 'Back home!',
    time: 'Time',
    bestCombo: 'Best streak',
    share: 'Share',
    shareTitle: 'My Witchers Training result',
    repeat: 'Repeat',
    menu: 'Menu',
    cover: 'Cover',
    map: 'Magic map',
    backToMap: 'Back to the map?',
    yes: 'Yes',
    no: 'No',
    settings: 'Settings',
    language: 'Language',
    toggles: { timer: 'Time limit in towers', effects: 'Effects and animations' },
    replayStory: 'Watch the story',
    erase: 'Erase progress',
    confirmErase: 'Erase stars, records and unlocked towers? This cannot be undone.',
    erased: 'Progress erased.',
    jump: 'Jump',
    potion: 'Potion',
    chestCount: 'Chest',
    brew: (n) => `Brew a potion worth ${n}`,
    drops: (n) => `${n} ingredients left`,
    brewed: 'Perfect potion!',
    spoiled: 'Poof! Try again',
    seal: (n, alt) => (alt ? `Only results from the ${n} times table!` : `Tap every multiple of ${n}!`),
    unsealed: 'Seal broken!',
    upTo: (n) => `Targets up to ${n}`,
    multiples: 'Multiples of',
    modes: {
      towers: 'Magic Towers',
      bridge: 'Bubble Bridge',
      cauldron: 'Potion Cauldron',
      chest: "Guardian's Chest",
    },
    about: {
      towers: 'Times tables',
      bridge: 'The missing factor',
      cauldron: 'Mental maths',
      chest: 'Multiples and patterns',
    },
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
