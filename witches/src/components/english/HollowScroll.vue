<script setup>
// Pergamino hueco: completar el hueco u ordenar la frase.
import { computed, shallowRef, watch } from 'vue'
import { useFlash } from '../../composables/useFlash'
import { bag, useQuiz } from '../../composables/useQuiz'
import { pick, shuffle } from '../../game/questions'
import { SENTENCES } from '../../game/vocab'
import EnglishShell from './EnglishShell.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const { tier, options, kinds } = props.level
const nextSentence = bag(SENTENCES.filter((s) => s.tier === tier || s.tier === tier - 1))
const nextKind = bag(kinds)

function make() {
  const sentence = nextSentence()
  const kind = nextKind()
  const full = sentence.text.replace('___', sentence.answer)
  const words = full.split(' ')
  let choices
  if (kind === 'gap') {
    const others = shuffle([...sentence.wrong]).slice(0, options - 1)
    choices = shuffle([sentence.answer, ...others]).map((text, id) => ({ id, text }))
  } else {
    choices = shuffle(words.map((text, id) => ({ id, text })))
  }
  return { sentence, kind, words, choices }
}

const quiz = useQuiz(props, emit, make)
const { round, turn, fails, locked, blocked, win, lose, after } = quiz
const { wrong, flash } = useFlash(after)
const placed = shallowRef([])
watch(turn, () => (placed.value = []))

const line = computed(() => {
  const { kind, sentence } = round.value
  if (kind === 'order') return placed.value.map((c) => c.text).join(' ') || '…'
  return locked.value ? sentence.text.replace('___', sentence.answer) : sentence.text
})
const isNext = (choice) =>
  choice.text === (round.value.kind === 'gap' ? round.value.sentence.answer : round.value.words[placed.value.length])

function choose(choice) {
  if (blocked() || placed.value.includes(choice)) return
  if (!isNext(choice)) {
    flash(choice.id)
    return lose(round.value.sentence.answer)
  }
  if (round.value.kind === 'gap') return win(choice.text, 1800)
  placed.value = [...placed.value, choice]
  if (placed.value.length === round.value.words.length) win(round.value.sentence.answer, 1800)
}
</script>

<template>
  <EnglishShell
    mode="hollow"
    :level="level"
    :quiz="quiz"
    :say="round.kind === 'gap' ? 'Fill in the gap.' : 'Put the words in order.'"
    :es="`${round.kind === 'gap' ? 'Completa el hueco' : 'Ordena las palabras'}: «${round.sentence.es}»`"
    @menu="emit('menu')"
  >
    <p class="banner parchment" lang="en">{{ line }}</p>
    <template #controls>
      <button
        v-for="choice in round.choices"
        :key="`${turn}-${choice.id}`"
        type="button"
        class="book dealt"
        :class="{ wrong: wrong === choice.id, beacon: fails > 1 && !placed.includes(choice) && isNext(choice) }"
        :style="{ '--cover': '#9a6418', visibility: placed.includes(choice) ? 'hidden' : 'visible' }"
        lang="en"
        @click="choose(choice)"
      >
        {{ choice.text }}
      </button>
    </template>
  </EnglishShell>
</template>

<style scoped>
.parchment {
  width: min(360px, 100%);
  padding-block: 28px;
  font-size: 15px;
}
</style>
