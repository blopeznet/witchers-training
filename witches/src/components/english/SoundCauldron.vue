<script setup>
// Caldero de sonidos: reconocer un sonido, completar o formar la palabra. Los fallos vuelven.
import { shallowRef, watch } from 'vue'
import { useFlash } from '../../composables/useFlash'
import { bag, reviewing, useQuiz } from '../../composables/useQuiz'
import { shuffle } from '../../game/questions'
import { PHONICS } from '../../game/vocab'
import EnglishShell from './EnglishShell.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const { sounds, kinds } = props.level
const all = sounds.flatMap((s) => PHONICS[s])
const nextWord = reviewing(all)
const nextKind = bag(kinds)

// Trozos de la palabra, con el sonido entero en una sola pieza.
function split(word, sound) {
  const [head, ...rest] = word.split(sound)
  return [...head, sound, ...rest.join(sound)]
}

function make() {
  const word = nextWord()
  const sound = sounds.find((s) => word.en.includes(s))
  const kind = nextKind()
  if (kind === 'find') {
    const others = shuffle(all.filter((w) => !w.en.includes(sound))).slice(0, 3)
    return { kind, word, sound, choices: shuffle([word, ...others]).map((w) => ({ id: w.en, text: w.en, icon: w.icon })) }
  }
  const parts = split(word.en, sound)
  const pieces = kind === 'build' ? parts : [sound, ...shuffle(Object.keys(PHONICS).filter((s) => s !== sound)).slice(0, 2)]
  return { kind, word, sound, parts, choices: shuffle(pieces.map((text, id) => ({ id, text }))) }
}

const quiz = useQuiz(props, emit, make)
const { round, turn, fails, locked, blocked, win, lose, after } = quiz
const { wrong, flash } = useFlash(after)
const used = shallowRef([])
watch(turn, () => (used.value = []))

const isNext = (choice) => {
  const { kind, word, sound, parts } = round.value
  if (kind === 'find') return choice.text === word.en
  return choice.text === (kind === 'build' ? parts[used.value.length] : sound)
}

function add(choice) {
  if (blocked() || used.value.includes(choice)) return
  if (!isNext(choice)) {
    flash(choice.id)
    return lose(round.value.word.en)
  }
  used.value = [...used.value, choice]
  if (round.value.kind !== 'build' || used.value.length === round.value.parts.length) win(round.value.word.en, 1700)
}

function blank() {
  const { kind, word, sound, parts } = round.value
  if (locked.value) return word.en
  if (kind === 'missing') return word.en.replace(sound, '__')
  return parts.map((p, i) => (i < used.value.length ? p : '_')).join(' ')
}

const SAY = {
  find: (r) => [`Which word has "${r.sound}"?`, `¿Qué palabra tiene «${r.sound}»?`],
  missing: () => ['Which sound is missing?', '¿Qué sonido falta?'],
  build: () => ['Build the word in the cauldron.', 'Forma la palabra en el caldero.'],
}
</script>

<template>
  <EnglishShell mode="sounds" :level="level" :quiz="quiz" :say="SAY[round.kind](round)[0]" :es="SAY[round.kind](round)[1]" @menu="emit('menu')">
    <template v-if="round.kind !== 'find' || locked">
      <span class="picture" aria-hidden="true">{{ round.word.icon }}</span>
      <p class="banner" lang="en">{{ blank() }}</p>
    </template>
    <span class="picture" :class="{ cheer: locked }" aria-hidden="true">🫕</span>
    <template #controls>
      <button
        v-for="choice in round.choices"
        :key="`${turn}-${choice.id}`"
        type="button"
        class="book tile dealt piece"
        :class="{ wrong: wrong === choice.id, beacon: fails > 1 && !used.includes(choice) && isNext(choice) }"
        :style="{ '--cover': '#3f7d4e', visibility: used.includes(choice) ? 'hidden' : 'visible' }"
        @click="add(choice)"
      >
        <i v-if="choice.icon" aria-hidden="true">{{ choice.icon }}</i>
        <span lang="en">{{ choice.text }}</span>
      </button>
    </template>
  </EnglishShell>
</template>

<style scoped>
.picture {
  font-size: 48px;
}

.book.piece {
  min-width: 68px;
  font-size: 13px;
}
</style>
