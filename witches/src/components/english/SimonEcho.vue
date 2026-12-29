<script setup>
// Eco de Simón: la secuencia se ve y se lee; no hace falta sonido.
import { computed, ref, watch } from 'vue'
import { useFlash } from '../../composables/useFlash'
import { bag, useQuiz } from '../../composables/useQuiz'
import { pick, shuffle } from '../../game/questions'
import { ACTIONS, COLOURS } from '../../game/vocab'
import EnglishShell from './EnglishShell.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const { length, pads, kinds, hide } = props.level
const nextKind = bag(kinds)

// La mitad colores y la mitad acciones, en sitios nuevos cada ronda.
function make(turn) {
  const set = shuffle([
    ...shuffle([...COLOURS]).slice(0, pads / 2),
    ...shuffle([...ACTIONS]).slice(0, pads / 2),
  ])
  // Crece un paso cada dos rondas, sin dos iguales seguidas.
  const sequence = []
  while (sequence.length < length + Math.floor(turn / 2)) {
    sequence.push(pick(set.filter((p) => p !== sequence.at(-1))))
  }
  return { set, sequence, back: nextKind() === 'back' }
}

const quiz = useQuiz(props, emit, make)
const { round, turn, fails, blocked, win, lose, after } = quiz
const { wrong, flash } = useFlash(after)
// -1: toca repetir · si no, paso que se está enseñando.
const step = ref(-1)
const typed = ref(0)
let cancel

function show() {
  cancel?.()
  typed.value = 0
  const run = (i) => {
    step.value = i < round.value.sequence.length ? i : -1
    if (step.value >= 0) cancel = after(1100, () => run(i + 1))
  }
  run(0)
}
show()
watch(turn, show)

const expected = computed(() => (round.value.back ? [...round.value.sequence].reverse() : round.value.sequence))

function tap(pad) {
  if (blocked() || step.value >= 0 || typed.value === expected.value.length) return
  if (pad !== expected.value[typed.value]) {
    flash(pad.en)
    lose(pad.en)
    return after(700, show)
  }
  if (++typed.value === expected.value.length) win(pad.en)
}
</script>

<template>
  <EnglishShell
    mode="simon"
    :level="level"
    :quiz="quiz"
    :say="round.back ? 'Simon says: repeat it BACKWARDS!' : 'Simon says: repeat it!'"
    :es="round.back ? 'Repite la secuencia AL REVÉS.' : 'Repite la secuencia.'"
    @menu="emit('menu')"
  >
    <div v-if="step >= 0" :key="`${turn}-${step}`" class="banner cue dealt" :style="{ color: round.sequence[step].hex }">
      <span aria-hidden="true">{{ round.sequence[step].icon }}</span>
      <b lang="en">{{ round.sequence[step].en }}</b>
      <small>{{ step + 1 }}/{{ round.sequence.length }}</small>
    </div>
    <template v-else>
      <p class="banner">{{ '●'.repeat(typed) + '○'.repeat(round.sequence.length - typed) }}</p>
      <div class="tiles" :style="{ '--columns': pads > 4 ? 3 : 2 }">
        <button
          v-for="pad in round.set"
          :key="`${turn}-${pad.en}`"
          type="button"
          class="book tile"
          :class="{ wrong: wrong === pad.en, beacon: fails > 1 && pad === expected[typed] }"
          :style="{ '--cover': pad.hex ?? '#4a2a5e' }"
          @click="tap(pad)"
        >
          <i v-if="!hide" aria-hidden="true">{{ pad.icon }}</i>
          <span lang="en">{{ pad.en }}</span>
        </button>
      </div>
      <button type="button" class="book" :style="{ '--cover': '#356a9c' }" @click="blocked() || show()">👀 Again</button>
    </template>
  </EnglishShell>
</template>

<style scoped>
.cue {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  min-width: 200px;
  font-size: 22px;
}

.cue span {
  font-size: 64px;
}

small {
  font-size: 9px;
  color: #4a2c17;
}

.tiles .book.tile {
  min-height: 76px;
}
</style>
