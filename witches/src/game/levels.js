// Los mundos salen en orden aleatorio en cada partida; el del arcoíris es siempre el último.
// La dificultad depende de la posición en la partida, no del mundo.
const world = (id, file) => ({ id, background: `${import.meta.env.BASE_URL}assets/backgrounds/${file}.jpeg` })

const WORLDS = [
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
]

const FINAL = world('rainbow', 'bg_level11_final')

// tables: tablas que se preguntan · min: menor multiplicador · goal: pisos
// limit: segundos por pregunta (0 = sin límite) · tricky: respuestas falsas muy parecidas
const stage = (tables, min, goal, limit, tricky = false) => ({ tables, min, goal, limit, tricky })

const STAGES = [
  stage([0, 1, 2, 10], 0, 5, 0),
  stage([2, 5, 10], 1, 5, 0),
  stage([3, 5], 1, 6, 0),
  stage([3, 4], 2, 6, 15),
  stage([4, 6], 2, 6, 14),
  stage([6, 7], 2, 7, 13, true),
  stage([7, 8], 3, 7, 12, true),
  stage([8, 9], 3, 7, 11, true),
  stage([6, 7, 8, 9], 3, 8, 10, true),
  stage([7, 8, 9], 4, 8, 9, true),
  stage([3, 4, 5, 6, 7, 8, 9], 3, 10, 9, true),
]

export function createRun() {
  const worlds = [...WORLDS]
  for (let i = worlds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[worlds[i], worlds[j]] = [worlds[j], worlds[i]]
  }
  return [...worlds, FINAL].map((w, i) => ({ ...w, ...STAGES[i], number: i + 1 }))
}

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
