// 5 niveles de dificultad por modo. El mundo (fondo y ambiente) se sortea aparte en cada partida.
import { shuffle } from './questions'

const background = (file) => `${import.meta.env.BASE_URL}assets/backgrounds/${file}.jpeg`
// Lámina de reserva, por si falta el archivo de algún mundo.
const FALLBACK = background('bg_level1_forest')

function world(id, file, spare) {
  const entry = { id, background: background(file) }
  const probe = new Image()
  const reserve = spare ? background(spare) : FALLBACK
  probe.onerror = () => {
    // Primero la lámina de reserva del mundo; si tampoco está, la común.
    probe.onerror = () => (entry.background = FALLBACK)
    entry.background = probe.src = reserve
  }
  probe.src = entry.background
  return entry
}

export const WORLDS = {
  math: [
    world('forest', 'bg_level1_forest'),
    world('candy', 'bg_level2_gummies'),
    world('sea', 'bg_level3_sea'),
    world('crystal', 'bg_level4_mountains'),
    world('clouds', 'bg_level5_cloud'),
    world('swamp', 'bg_level6_swap'),
    world('desert', 'bg_level7_desert'),
    world('library', 'bg_level8_library'),
    world('volcano', 'bg_level9_volcano'),
    world('clocks', 'bg_level10_stars'),
    world('rainbow', 'bg_level11_final'),
    world('redrocks', 'bg_level12_forest'),
    world('aqueduct', 'bg_level13_aqueduct'),
    world('canyon', 'bg_level14_canyon'),
    world('river', 'bg_level15_river'),
    world('castle', 'bg_level20_castle'),
  ],
  english: [
    world('village', 'bg_level16_village'),
    world('bigben', 'bg_level17_bigben'),
    world('london', 'bg_level18_london'),
    world('garden', 'bg_level19_garden'),
    world('cloudshire', 'bg_level21_cloudshire'),
  ],
  // Si se añade una lámina bg_science_*.jpeg se usa; si no, la de reserva.
  science: [
    world('gorge', 'bg_science_river', 'bg_level15_river'),
    world('meadow', 'bg_science_meadow', 'bg_level13_aqueduct'),
    world('cliffs', 'bg_science_cliffs', 'bg_level14_canyon'),
    world('oakwood', 'bg_science_oakwood', 'bg_level12_forest'),
    world('pond', 'bg_science_pond', 'bg_level6_swap'),
    world('peaks', 'bg_science_peaks', 'bg_level4_mountains'),
    world('keep', 'bg_science_keep', 'bg_level20_castle'),
    world('shore', 'bg_science_shore', 'bg_level3_sea'),
  ],
}

export const LEVEL_COUNT = 5
const ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

export const LEVELS = {
  // tables: tablas que se preguntan · min: menor multiplicador · goal: pisos
  // limit: segundos por pregunta (0 = sin límite) · tricky: respuestas falsas muy parecidas
  // combos: rótulos de combo · double: cada 5 aciertos seguidos, piso doble
  towers: [
    { tables: [0, 1, 2, 10], min: 0, goal: 6, limit: 0 },
    { tables: [3, 5], min: 1, goal: 7, limit: 15, combos: true },
    { tables: [4, 6], min: 2, goal: 8, limit: 13, combos: true },
    { tables: [7, 8], min: 2, goal: 8, limit: 12, tricky: true, combos: true, double: true },
    // El 9 va repetido para que salga más que el resto de la mezcla.
    { tables: [9, 9, 9, 9, ...ALL], label: '9 + 0–10', min: 0, goal: 10, limit: 11, tricky: true, combos: true },
  ],
  // goal: saltos
  bridge: [
    { tables: [2, 5, 10], goal: 6 },
    { tables: [2, 3, 4, 5], goal: 7 },
    { tables: [3, 4, 6], goal: 8 },
    { tables: [6, 7, 8], goal: 8 },
    { tables: [3, 4, 5, 6, 7, 8, 9], label: '3–9', goal: 10 },
  ],
  // goal: pociones · max: objetivo más alto · drops: ingredientes por poción · fall: segundos de caída
  cauldron: [
    { goal: 3, max: 40, drops: 2, fall: 13, ingredients: ['+5', '+10', '+20'] },
    { goal: 4, max: 50, drops: 3, fall: 12, ingredients: ['+5', '+10', '+15'] },
    { goal: 4, max: 60, drops: 3, fall: 11, ingredients: ['+5', '+10', '+15', '+20', '-5'] },
    { goal: 5, max: 100, drops: 3, fall: 10, ingredients: ['+5', '+10', '+15', '+20', '+25', '-5', '×2'] },
    { goal: 5, max: 150, drops: 3, fall: 9, ingredients: ['+15', '+25', '+30', '-5', '-10', '×2', '×3'] },
  ],
  // tables: tablas de las que salen los sellos · goal: cofres
  chest: [
    { tables: [2, 5, 10], goal: 3 },
    { tables: [2, 3, 5, 10], goal: 3 },
    { tables: [3, 4, 6], goal: 3 },
    { tables: [6, 7, 8, 9], goal: 4 },
    { tables: [3, 4, 5, 6, 7, 8, 9], label: '3–9', goal: 5 },
  ],
  // count: estrellas · match: se pide «tabla × n» salteado en vez de ir de menor a mayor
  constellations: [
    { tables: [2, 5, 10], count: 6 },
    { tables: [3, 4], count: 6, match: true },
    { tables: [4, 6], count: 7 },
    { tables: [7, 8], count: 8, match: true },
    { tables: [3, 4, 5, 6, 7, 8, 9], label: '3–9', count: 8, match: true },
  ],
  // goal: rondas
  balance: [
    { tables: [2, 5, 10], goal: 5 },
    { tables: [2, 3, 4], goal: 5 },
    { tables: [3, 4, 6], goal: 5 },
    { tables: [6, 7, 8], goal: 5 },
    { tables: [3, 4, 5, 6, 7, 8, 9], label: '3–9', goal: 5 },
  ],
  // goal: pergaminos
  scroll: [
    { tables: [2, 5, 10], goal: 4 },
    { tables: [3, 4], goal: 4 },
    { tables: [4, 6], goal: 5 },
    { tables: [7, 8], goal: 5 },
    { tables: [3, 4, 5, 6, 7, 8, 9], label: '3–9', goal: 5 },
  ],
  // goal: aciertos en Modo Cuento · fall: segundos de caída
  express: [
    { tables: [2, 5, 10], goal: 6, fall: 9 },
    { tables: [3, 4], goal: 6, fall: 8 },
    { tables: [4, 6], goal: 7, fall: 8 },
    { tables: [7, 8], goal: 7, fall: 7 },
    { tables: [3, 4, 5, 6, 7, 8, 9], label: '3–9', goal: 8, fall: 7 },
  ],
  // Mundo del Inglés. goal: rondas
  // slots: objetos en el estante · items: cosas por pedido
  shelf: [
    { goal: 4, slots: 6, items: 1 },
    { goal: 4, slots: 6, items: 2 },
    { goal: 5, slots: 9, items: 2 },
    { goal: 5, slots: 9, items: 3 },
    { goal: 6, slots: 12, items: 3 },
  ],
  // stops: paradas · kinds: tipos de consigna
  bus: [
    { goal: 4, stops: 3, kinds: ['name'] },
    { goal: 5, stops: 4, kinds: ['name', 'clue'] },
    { goal: 5, stops: 4, kinds: ['clue', 'order'] },
    { goal: 6, stops: 5, kinds: ['clue', 'order', 'next'] },
    { goal: 6, stops: 6, kinds: ['clue', 'order', 'next', 'between'] },
  ],
  // goal: tableros · pairs: parejas · memory: boca abajo
  clouds: [
    { goal: 2, pairs: 3, memory: false },
    { goal: 2, pairs: 4, memory: false },
    { goal: 2, pairs: 4, memory: true },
    { goal: 2, pairs: 5, memory: true },
    { goal: 3, pairs: 6, memory: true },
  ],
  // conditions: cuántos tiempos a la vez · slots: prendas
  weather: [
    { goal: 4, conditions: 1, slots: 4, kinds: ['need'] },
    { goal: 4, conditions: 1, slots: 6, kinds: ['need', 'named'] },
    { goal: 5, conditions: 2, slots: 6, kinds: ['need', 'named'] },
    { goal: 5, conditions: 2, slots: 8, kinds: ['need', 'named', 'odd'] },
    { goal: 6, conditions: 2, slots: 9, kinds: ['need', 'named', 'odd'] },
  ],
  // tier: dificultad de las frases · options: palabras a elegir
  hollow: [
    { goal: 4, tier: 1, options: 3, kinds: ['gap'] },
    { goal: 5, tier: 1, options: 4, kinds: ['gap'] },
    { goal: 5, tier: 2, options: 4, kinds: ['gap', 'order'] },
    { goal: 6, tier: 2, options: 5, kinds: ['gap', 'order'] },
    { goal: 6, tier: 3, options: 5, kinds: ['gap', 'order'] },
  ],
  sounds: [
    { goal: 4, sounds: ['sh', 'ch'], kinds: ['find', 'missing'] },
    { goal: 5, sounds: ['sh', 'ch', 'th'], kinds: ['find', 'missing'] },
    { goal: 5, sounds: ['sh', 'ch', 'th', 'ee'], kinds: ['find', 'missing', 'build'] },
    { goal: 6, sounds: ['th', 'ee', 'oo'], kinds: ['find', 'missing', 'build'] },
    { goal: 6, sounds: ['sh', 'ch', 'th', 'ee', 'oo', 'ai'], kinds: ['find', 'missing', 'build'] },
  ],
  // people: candidatos
  family: [
    { goal: 5, people: 4, kinds: ['who'] },
    { goal: 5, people: 6, kinds: ['who', 'height'] },
    { goal: 6, people: 6, kinds: ['who', 'height', 'riddle'] },
    { goal: 7, people: 8, kinds: ['height', 'riddle'] },
    { goal: 8, people: 8, kinds: ['who', 'height', 'riddle'] },
  ],
  // length: pasos de la primera secuencia · pads: botones · hide: botones sin dibujo
  simon: [
    { goal: 4, length: 2, pads: 4, kinds: ['same'] },
    { goal: 4, length: 3, pads: 4, kinds: ['same'] },
    { goal: 5, length: 3, pads: 6, kinds: ['same', 'back'] },
    { goal: 5, length: 3, pads: 6, kinds: ['same', 'back'], hide: true },
    { goal: 5, length: 4, pads: 8, kinds: ['same', 'back'], hide: true },
  ],
  // Mundo de Conocimiento del Medio. goal: rondas · kinds: variantes que se alternan
  // options: respuestas · items: fichas a repartir · steps: pasos a ordenar · size: símbolos en el mapa
  route: [
    { goal: 4, options: 3, steps: 3, kinds: ['clue', 'life'] },
    { goal: 4, options: 3, steps: 3, kinds: ['clue', 'life', 'course'] },
    { goal: 5, options: 4, steps: 4, kinds: ['clue', 'life', 'course'] },
    { goal: 5, options: 4, steps: 5, kinds: ['clue', 'life', 'course'] },
    { goal: 6, options: 6, steps: 5, kinds: ['clue', 'life', 'course'] },
  ],
  atlas: [
    { goal: 4, options: 3, size: 3, kinds: ['symbol', 'find'] },
    { goal: 5, options: 3, size: 4, kinds: ['symbol', 'find', 'land'] },
    { goal: 5, options: 4, size: 4, kinds: ['find', 'put', 'land'] },
    { goal: 6, options: 4, size: 5, kinds: ['symbol', 'find', 'put', 'land'] },
    { goal: 6, options: 6, size: 6, kinds: ['find', 'put', 'land'] },
  ],
  fauna: [
    { goal: 3, items: 4, kinds: ['spine', 'born'] },
    { goal: 3, items: 5, kinds: ['born', 'group'] },
    { goal: 3, items: 6, kinds: ['group', 'diet'] },
    { goal: 4, items: 6, kinds: ['group', 'diet', 'spine'] },
    { goal: 4, items: 8, kinds: ['group', 'diet', 'spine', 'born'] },
  ],
  herbarium: [
    { goal: 4, options: 3, items: 4, kinds: ['crop', 'size'] },
    { goal: 4, options: 3, items: 5, kinds: ['crop', 'part', 'size'] },
    { goal: 5, options: 4, items: 5, kinds: ['part', 'size', 'leaf'] },
    { goal: 5, options: 4, items: 6, kinds: ['crop', 'part', 'size', 'leaf'] },
    { goal: 6, options: 6, items: 7, kinds: ['crop', 'part', 'size', 'leaf'] },
  ],
  water: [
    { goal: 3, options: 3, items: 4, kinds: ['state', 'cycle'] },
    { goal: 4, options: 3, items: 5, kinds: ['state', 'cycle', 'change'] },
    { goal: 4, options: 4, items: 5, kinds: ['state', 'cycle', 'change'] },
    { goal: 5, options: 4, items: 6, kinds: ['state', 'cycle', 'change'] },
    { goal: 6, options: 4, items: 7, kinds: ['state', 'cycle', 'change'] },
  ],
  chains: [
    { goal: 3, options: 3, items: 4, kinds: ['chain', 'eats'] },
    { goal: 4, options: 3, items: 5, kinds: ['chain', 'eats'] },
    { goal: 4, options: 4, items: 5, kinds: ['chain', 'eats', 'role'] },
    { goal: 5, options: 4, items: 6, kinds: ['chain', 'eats', 'role'] },
    { goal: 6, options: 4, items: 8, kinds: ['chain', 'eats', 'role'] },
  ],
  time: [
    { goal: 4, options: 3, items: 4, steps: 3, kinds: ['when', 'line'] },
    { goal: 4, options: 3, items: 5, steps: 3, kinds: ['when', 'line', 'sort'] },
    { goal: 5, options: 4, items: 5, steps: 4, kinds: ['when', 'line', 'sort'] },
    { goal: 5, options: 4, items: 6, steps: 5, kinds: ['when', 'line', 'sort'] },
    { goal: 6, options: 5, items: 7, steps: 5, kinds: ['when', 'line', 'sort'] },
  ],
  seasons: [
    { goal: 4, options: 2, items: 4, kinds: ['which', 'now'] },
    { goal: 4, options: 3, items: 5, kinds: ['which', 'now', 'sort'] },
    { goal: 5, options: 4, items: 5, kinds: ['which', 'now', 'sort'] },
    { goal: 5, options: 4, items: 6, kinds: ['which', 'now', 'sort'] },
    { goal: 6, options: 4, items: 8, kinds: ['which', 'now', 'sort'] },
  ],
}

export const MODES = Object.keys(LEVELS)

// Las tres asignaturas. El progreso va por modo, así que cada una lleva el suyo.
export const SUBJECTS = {
  math: ['towers', 'bridge', 'cauldron', 'chest', 'constellations', 'balance', 'scroll', 'express'],
  english: ['shelf', 'bus', 'clouds', 'weather', 'hollow', 'sounds', 'family', 'simon'],
  science: ['route', 'atlas', 'fauna', 'herbarium', 'water', 'chains', 'time', 'seasons'],
}

export const subjectOf = (mode) => Object.keys(SUBJECTS).find((id) => SUBJECTS[id].includes(mode)) ?? 'math'

// Un mundo distinto para cada nivel.
export const dealWorlds = (subject = 'math') => shuffle([...WORLDS[subject]]).slice(0, LEVEL_COUNT)

export function buildLevel(mode, number, world) {
  const level = LEVELS[mode][number - 1]
  return { ...level, ...world, number, label: level.label ?? level.tables?.join(', ') }
}

export const ROMAN = ['I', 'II', 'III', 'IV', 'V']
