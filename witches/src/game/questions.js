const REPEAT_AFTER = 3

const randomInt = (n) => Math.floor(Math.random() * n)

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

function buildOptions(a, b, tricky) {
  const answer = a * b
  // Las difíciles son resultados de las multiplicaciones vecinas.
  const near = [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, answer + 1, answer - 1, answer + 10, answer - 10]
  const candidates = shuffle(
    tricky ? near : [a + b, a, b, answer + 1, answer - 1, answer + 2, answer + 10, answer - 10, answer * 2],
  )
  const options = new Set([answer])
  for (const c of candidates) {
    if (options.size === 4) break
    if (c >= 0) options.add(c)
  }
  return shuffle([...options])
}

// Genera preguntas de las tablas indicadas y repite cada fallo 3 preguntas después.
export function createQuestionDeck({ tables, min = 0, tricky = false }) {
  const pending = []
  let asked = 0
  let last = ''

  function randomPair() {
    let a, b
    do {
      a = tables[randomInt(tables.length)]
      b = min + randomInt(11 - min)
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
