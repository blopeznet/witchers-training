// Lo común a los juegos de Inglés: rondas al azar, aciertos, fallos y repaso.
import { ref, shallowRef } from 'vue'
import { learnWord, missWord, progress } from '../game/progress'
import { pick, shuffle } from '../game/questions'
import { useSession } from './useSession'

// Saca elementos barajados sin repetir hasta agotarlos.
export function bag(list) {
  let left = []
  let last
  return () => {
    if (!left.length) {
      left = shuffle([...list])
      if (left.length > 1 && left.at(-1) === last) left.unshift(left.pop())
    }
    return (last = left.pop())
  }
}

// `count` elementos distintos que incluyen los obligatorios, en orden al azar.
export const withExtras = (needed, pool, count) =>
  shuffle([...needed, ...shuffle(pool.filter((item) => !needed.includes(item))).slice(0, count - needed.length)])

// La mitad de las veces vuelve una palabra fallada.
export function reviewing(list) {
  const next = bag(list)
  let last
  return () => {
    const missed = list.filter((w) => progress.missedWords[w.en] && w !== last)
    return (last = missed.length && Math.random() < 0.5 ? pick(missed) : next())
  }
}

export function useQuiz(props, emit, make) {
  const session = useSession()
  const turn = ref(0)
  const round = shallowRef(make(0))
  const solved = ref(0)
  const fails = ref(0)
  // Entre una ronda y la siguiente no se puede tocar.
  const locked = ref(false)

  const blocked = () => locked.value || session.paused.value

  function win(word, delay = 1300) {
    locked.value = true
    session.hit()
    if (word) learnWord(word)
    if (++solved.value === props.level.goal) return session.finish(emit)
    session.after(delay, () => {
      round.value = make(++turn.value)
      fails.value = 0
      locked.value = false
    })
  }

  function lose(word) {
    session.miss()
    fails.value++
    if (word && /^[a-z]+$/.test(word)) missWord(word)
  }

  return { ...session, round, turn, solved, fails, locked, blocked, win, lose }
}
