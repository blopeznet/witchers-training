const REPEAT_AFTER = 3

export const randomInt = (n) => Math.floor(Math.random() * n)
export const between = (min, max) => min + randomInt(max - min + 1)
export const pick = (list) => list[randomInt(list.length)]

export function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

// La respuesta y tres falsas sacadas de los candidatos, sin repetir ni negativos.
function fourOptions(answer, candidates) {
  const options = new Set([answer])
  for (const c of shuffle(candidates)) {
    if (options.size === 4) break
    if (c >= 0) options.add(c)
  }
  return shuffle([...options])
}

function buildOptions(a, b, tricky) {
  const answer = a * b
  // Las difíciles son resultados de las multiplicaciones vecinas.
  const near = [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, answer + 1, answer - 1, answer + 10, answer - 10]
  return fourOptions(
    answer,
    tricky ? near : [a + b, a, b, answer + 1, answer - 1, answer + 2, answer + 10, answer - 10, answer * 2],
  )
}

// Genera preguntas de las tablas indicadas y repite cada fallo 3 preguntas después.
export function createQuestionDeck({ tables, min = 0, tricky = false }) {
  const pending = []
  let asked = 0
  let last = ''

  function randomPair() {
    let a, b
    do {
      a = pick(tables)
      b = between(min, 10)
      if (Math.random() < 0.5) [a, b] = [b, a]
    } while (`${a}x${b}` === last || pending.some((p) => p.a === a && p.b === b))
    return { a, b }
  }

  return {
    next() {
      asked++
      const index = pending.findIndex((p) => p.due <= asked)
      const { a, b } = index >= 0 ? pending.splice(index, 1)[0] : randomPair()
      last = `${a}x${b}`
      return { a, b, answer: a * b, options: buildOptions(a, b, tricky) }
    },
    fail({ a, b }) {
      pending.push({ a, b, due: asked + REPEAT_AFTER })
    },
  }
}

// Puente: a × ? = product. Sin el 0, que admitiría cualquier respuesta.
// used: retos ya salidos en la partida, para no repetirlos.
export function missingFactor(used, tables) {
  let a, b
  do {
    a = pick(tables)
    b = between(1, 10)
  } while (used.has(`${a}x${b}`))
  used.add(`${a}x${b}`)
  return { a, product: a * b, answer: b, options: fourOptions(b, [b - 2, b - 1, b + 1, b + 2, a, b + 3]) }
}

export const MAX_DROPS = 3
const POTION_ITEMS = 7

// "+5", "-10" o "×2".
const ingredient = (label) => {
  const n = Number(label.slice(1))
  const ops = { '+': (v) => v + n, '-': (v) => v - n, '×': (v) => v * n }
  return { label, apply: ops[label[0]] }
}

// Caldero: primero se elige la solución y de ella sale el objetivo.
export function createPotion(used, { ingredients, drops, max }) {
  const pool = ingredients.map(ingredient)
  for (;;) {
    const solution = []
    let value = 0
    const size = between(2, drops)
    while (solution.length < size) {
      const item = pick(pool)
      const next = item.apply(value)
      // Sin negativos ni ingredientes inútiles (× sobre cero).
      if (next < 0 || next === value) continue
      value = next
      solution.push(item)
    }
    if (value < 10 || value > max || used.has(value)) continue
    used.add(value)
    const extra = Array.from({ length: POTION_ITEMS - size }, () => pick(pool))
    return { target: value, items: shuffle([...solution, ...extra]).map((item, id) => ({ ...item, id })) }
  }
}

// Cofre: 9 cristales, de 3 a 5 son múltiplos de n.
export function createSeal(used, tables) {
  let n
  do n = pick(tables)
  while (used.has(n))
  used.add(n)
  const all = Array.from({ length: n * 10 }, (_, i) => i + 1)
  const hits = between(3, 5)
  const good = shuffle(all.filter((v) => v % n === 0)).slice(0, hits)
  const bad = shuffle(all.filter((v) => v % n !== 0)).slice(0, 9 - hits)
  return { n, hits, gems: shuffle([...good, ...bad]) }
}
