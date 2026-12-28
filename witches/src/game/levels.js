// 5 niveles de dificultad por modo. El mundo (fondo y ambiente) se sortea aparte en cada partida.
import { shuffle } from './questions'

const world = (id, file) => ({ id, background: `${import.meta.env.BASE_URL}assets/backgrounds/${file}.jpeg` })

export const WORLDS = [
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
]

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
}

export const MODES = Object.keys(LEVELS)

// Un mundo distinto para cada nivel.
export const dealWorlds = () => shuffle([...WORLDS]).slice(0, LEVEL_COUNT)

export function buildLevel(mode, number, world) {
  const level = LEVELS[mode][number - 1]
  return { ...level, ...world, number, label: level.label ?? level.tables?.join(', ') }
}

export const ROMAN = ['I', 'II', 'III', 'IV', 'V']
