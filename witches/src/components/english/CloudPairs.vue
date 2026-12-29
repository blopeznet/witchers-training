<script setup>
// Parejas en las nubes: palabra con dibujo, a la vista o de memoria.
import { shallowRef, watch } from 'vue'
import { bag, useQuiz, withExtras } from '../../composables/useQuiz'
import { shuffle } from '../../game/questions'
import { DECKS } from '../../game/vocab'
import EnglishShell from './EnglishShell.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const nextDeck = bag(DECKS)

function make() {
  const words = withExtras([], nextDeck(), props.level.pairs)
  const cards = shuffle(words.flatMap((w) => [{ id: `w-${w.en}`, word: w }, { id: `p-${w.en}`, word: w, picture: true }]))
  return { cards }
}

const quiz = useQuiz(props, emit, make)
const { round, turn, blocked, win, lose, hit, after } = quiz
const open = shallowRef([])
const found = shallowRef([])
watch(turn, () => {
  open.value = []
  found.value = []
})

const shown = (card) => !props.level.memory || open.value.includes(card) || found.value.includes(card.word)

function flip(card) {
  if (blocked() || open.value.length === 2 || found.value.includes(card.word)) return
  if (open.value.includes(card)) {
    if (!props.level.memory) open.value = []
    return
  }
  open.value = [...open.value, card]
  const [a, b] = open.value
  if (!b) return
  if (a.word !== b.word) {
    // En memoria, girar dos distintas la primera vez es parte del juego.
    if (!props.level.memory) lose(a.word.en)
    return after(1000, () => (open.value = []))
  }
  found.value = [...found.value, a.word]
  open.value = []
  if (found.value.length === props.level.pairs) win(a.word.en)
  else hit()
}
</script>

<template>
  <EnglishShell
    mode="clouds"
    :level="level"
    :quiz="quiz"
    :say="level.memory ? 'Find the pairs. Remember the clouds!' : 'Match each word with its picture.'"
    :es="level.memory ? 'Encuentra las parejas. ¡Recuerda las nubes!' : 'Une cada palabra con su dibujo.'"
    @menu="emit('menu')"
  >
    <div class="tiles">
      <button
        v-for="card in round.cards"
        :key="`${turn}-${card.id}`"
        type="button"
        class="book tile dealt"
        :class="{ right: open.includes(card), done: found.includes(card.word) }"
        :style="{ '--cover': '#356a9c' }"
        :aria-label="shown(card) ? card.word.en : '?'"
        @click="flip(card)"
      >
        <i v-if="!shown(card)" aria-hidden="true">☁️</i>
        <i v-else-if="card.picture" aria-hidden="true">{{ card.word.icon }}</i>
        <span v-else lang="en">{{ card.word.en }}</span>
      </button>
    </div>
  </EnglishShell>
</template>

<style scoped>
.tiles .book.tile {
  min-height: 74px;
}

.done {
  opacity: 0.45;
}
</style>
