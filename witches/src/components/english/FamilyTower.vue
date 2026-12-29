<script setup>
// Torre de la familia: cada acierto añade a alguien a la torre.
import { ref, watch } from 'vue'
import { useFlash } from '../../composables/useFlash'
import { bag, reviewing, useQuiz, withExtras } from '../../composables/useQuiz'
import { shuffle } from '../../game/questions'
import { FAMILY, NAMES } from '../../game/vocab'
import EnglishShell from './EnglishShell.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const nextPerson = reviewing(FAMILY)
const nextKind = bag(props.level.kinds)

// who: quién es · riddle: adivinanza · height: el más alto o bajo
function make() {
  const kind = nextKind()
  const person = nextPerson()
  if (kind === 'height') {
    const tallest = Math.random() < 0.5
    const names = shuffle([...NAMES])
    const heights = shuffle([60, 75, 90, 105, 120, 135]).slice(0, 3)
    const family = [person, ...shuffle(FAMILY.filter((p) => p !== person)).slice(0, 2)]
    const people = family.map((p, i) => ({ ...p, name: names[i], height: heights[i] }))
    const answer = [...people].sort((a, b) => (tallest ? b.height - a.height : a.height - b.height))[0]
    return {
      kind,
      answer,
      people: shuffle(people),
      say: `Who is the ${tallest ? 'tallest' : 'shortest'}?`,
      es: `¿Quién es ${tallest ? 'más alto' : 'más bajo'}?`,
    }
  }
  const people = withExtras([person], FAMILY, props.level.people)
  const say = kind === 'riddle' ? person.clue : `Put your ${person.en} in the tower.`
  const es = kind === 'riddle' ? `Completa: busca «${person.es}».` : `Sube a la torre: ${person.es}.`
  return { kind, answer: people.find((p) => p === person), people, say, es }
}

const quiz = useQuiz(props, emit, make)
const { round, turn, fails, locked, blocked, win, lose, after } = quiz
const { wrong, flash } = useFlash(after)
const tower = ref([])
watch(turn, () => (wrong.value = null))

function choose(person) {
  if (blocked()) return
  if (person !== round.value.answer) {
    flash(person.en)
    return lose(round.value.answer.en)
  }
  tower.value = [person, ...tower.value]
  win(person.en)
}
</script>

<template>
  <EnglishShell mode="family" :level="level" :quiz="quiz" :say="round.say" :es="round.es" @menu="emit('menu')">
    <ul class="tower" aria-hidden="true">
      <li v-for="(person, i) in tower" :key="tower.length - i">{{ person.icon }} {{ person.en }}</li>
    </ul>
    <div class="tiles" :class="{ heights: round.kind === 'height' }">
      <button
        v-for="person in round.people"
        :key="`${turn}-${person.en}`"
        type="button"
        class="book tile dealt"
        :class="{ right: locked && person === round.answer, wrong: wrong === person.en, beacon: fails > 1 && person === round.answer }"
        :style="{ '--cover': '#8b2f45', height: person.height ? `${person.height}px` : undefined }"
        @click="choose(person)"
      >
        <i aria-hidden="true">{{ person.icon }}</i>
        <span lang="en">{{ person.name ?? person.en }}</span>
        <span v-if="person.name" lang="en">{{ person.en }}</span>
      </button>
    </div>
  </EnglishShell>
</template>

<style scoped>
.tower {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tower li {
  width: 150px;
  padding: 3px;
  border: 2px solid #4a2c17;
  background: #e8c36a;
  font-size: 9px;
}

.heights {
  align-items: end;
}
</style>
