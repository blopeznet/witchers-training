<script setup>
// Paradas del autobús: cada ronda cambia la ruta y la forma de preguntar.
import { ref, watch } from 'vue'
import { useFlash } from '../../composables/useFlash'
import { bag, reviewing, useQuiz, withExtras } from '../../composables/useQuiz'
import { between, pick } from '../../game/questions'
import { PLACES } from '../../game/vocab'
import EnglishShell from './EnglishShell.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const ORDINALS = [['first', 'primera'], ['second', 'segunda'], ['third', 'tercera'], ['fourth', 'cuarta'], ['fifth', 'quinta'], ['sixth', 'sexta']]
const nextPlace = reviewing(PLACES)
const nextKind = bag(props.level.kinds)

function make() {
  const target = nextPlace()
  const route = withExtras([target], PLACES, props.level.stops)
  const at = route.indexOf(target)
  let kind = nextKind()
  if (kind === 'between' && (at === 0 || at === route.length - 1)) kind = 'next'
  const base = { route, at, kind }

  if (kind === 'name') return { ...base, say: `Get off at the ${target.en}.`, es: `Bájate en: ${target.es}.` }
  if (kind === 'clue') return { ...base, say: target.clue, es: `Busca: ${target.es}.` }
  if (kind === 'order') {
    const [en, es] = ORDINALS[at]
    return { ...base, say: `Stop at the ${en} stop.`, es: `Para en la ${es} parada.` }
  }
  if (kind === 'between') {
    const [a, b] = [route[at - 1], route[at + 1]]
    return { ...base, say: `It is between the ${a.en} and the ${b.en}.`, es: `Está entre ${a.es} y ${b.es}.` }
  }
  const before = at === 0 || (at < route.length - 1 && between(0, 1) === 1)
  const other = route[before ? at + 1 : at - 1]
  return {
    ...base,
    say: `Go to the stop ${before ? 'before' : 'after'} the ${other.en}.`,
    es: `Ve a la parada ${before ? 'anterior a' : 'posterior a'}: ${other.es}.`,
  }
}

const quiz = useQuiz(props, emit, make)
const { round, turn, fails, blocked, win, lose, after } = quiz
const { wrong, flash } = useFlash(after)
const bus = ref(null)
const driver = ref(pick(['🚌', '🚍', '🚎']))
watch(turn, () => (bus.value = null))

function stop(i) {
  if (blocked()) return
  if (i !== round.value.at) {
    flash(i)
    return lose(round.value.route[round.value.at].en)
  }
  bus.value = i
  win(round.value.route[i].en)
}
</script>

<template>
  <EnglishShell mode="bus" :level="level" :quiz="quiz" :say="round.say" :es="round.es" @menu="emit('menu')">
    <ol class="route">
      <li v-for="(place, i) in round.route" :key="`${turn}-${place.en}`">
        <span class="bus" aria-hidden="true">{{ (bus ?? 0) === i && (bus !== null || i === 0) ? driver : '⚫' }}</span>
        <button
          type="button"
          class="book tile dealt"
          :class="{ right: bus === i, wrong: wrong === i, beacon: fails > 1 && i === round.at }"
          :style="{ '--cover': '#8b2f45', animationDelay: `${i * 70}ms` }"
          @click="stop(i)"
        >
          <i aria-hidden="true">{{ place.icon }}</i>
          <span lang="en">{{ place.en }}</span>
        </button>
      </li>
    </ol>
  </EnglishShell>
</template>

<style scoped>
.route {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(320px, 100%);
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  gap: 10px;
}

.bus {
  width: 34px;
  font-size: 26px;
}

.route .book {
  flex: 1;
  flex-direction: row;
  gap: 12px;
  min-height: 50px;
  font-size: 11px;
}

@media (orientation: landscape) and (max-height: 600px) {
  .route {
    gap: 6px;
  }

  .route .book {
    min-height: 36px;
    padding-block: 2px;
  }

  .route i {
    font-size: 20px;
  }
}
</style>
