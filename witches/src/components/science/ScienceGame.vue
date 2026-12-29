<script setup>
// Los ocho juegos de Conocimiento del Medio: cambian las rondas (game/science.js), no el tablero.
import { computed, ref, shallowRef, watch } from 'vue'
import { useFlash } from '../../composables/useFlash'
import { useQuiz } from '../../composables/useQuiz'
import { locale } from '../../game/i18n'
import { variant } from '../../game/science'
import EnglishShell from '../english/EnglishShell.vue'

const props = defineProps({
  mode: { type: String, required: true },
  level: { type: Object, required: true },
})
const emit = defineEmits(['clear', 'menu'])

const quiz = useQuiz(props, emit, variant(props.level, props.mode))
const { round, turn, fails, blocked, win, lose, hit, after } = quiz
const { wrong, flash } = useFlash(after)

// Aciertos de la ronda en curso (multi, order, sort).
const done = shallowRef([])
// Casilla acertada del mapa.
const marked = ref(null)
watch(turn, () => {
  done.value = []
  marked.value = null
})

const text = (value) => value?.[locale.value]
const pending = computed(() => (round.value.type === 'sort' ? round.value.options[done.value.length] : null))
// Tras dos fallos se señala la respuesta.
const clue = (id) => {
  if (fails.value < 2) return false
  const { type, answer } = round.value
  if (type === 'order') return answer[done.value.length] === id
  if (type === 'multi') return answer.includes(id) && !done.value.includes(id)
  if (type === 'sort') return pending.value?.bin === id
  return answer === id
}

function miss(id) {
  flash(id)
  lose()
}

function tap(id) {
  if (blocked()) return
  const { type, answer, options } = round.value
  if (type === 'grid') {
    if (id !== answer) return miss(id)
    marked.value = id
    return win()
  }
  if (type === 'choose') {
    if (id !== answer) return miss(id)
    done.value = [id]
    return win()
  }
  if (type === 'sort') {
    if (!pending.value) return
    if (id !== pending.value.bin) return miss(id)
    done.value = [...done.value, pending.value.id]
    return done.value.length === options.length ? win() : hit()
  }
  if (done.value.includes(id)) return
  if (type === 'order' ? id !== answer[done.value.length] : !answer.includes(id)) return miss(id)
  done.value = [...done.value, id]
  done.value.length === answer.length ? win() : hit()
}
</script>

<template>
  <EnglishShell :mode="mode" :level="level" :quiz="quiz" :say="text(round.say)" :lang="locale" @menu="emit('menu')">
    <p v-if="round.scene" class="scene" aria-hidden="true">{{ round.scene }}</p>

    <div v-if="round.type === 'grid'" :key="turn" class="map">
      <span class="north" aria-hidden="true">⬆ N</span>
      <button
        v-for="(icon, i) in round.cells"
        :key="i"
        type="button"
        class="cell"
        :class="{ right: marked === i, wrong: wrong === i, beacon: clue(i) }"
        :aria-label="`${i + 1}`"
        @click="tap(i)"
      >
        {{ marked === i && !icon ? '📍' : icon }}
      </button>
    </div>

    <template v-else-if="round.type === 'sort'">
      <p v-if="pending" :key="pending.id" class="banner dealt">
        <span class="big" aria-hidden="true">{{ pending.icon }}</span><br />
        {{ text(pending.label) }} ({{ done.length + 1 }}/{{ round.options.length }})
      </p>
      <div class="tiles" :style="{ '--columns': round.bins.length }">
        <button
          v-for="box in round.bins"
          :key="`${turn}-${box.id}`"
          type="button"
          class="book tile dealt"
          :class="{ wrong: wrong === box.id, beacon: clue(box.id) }"
          :style="{ '--cover': '#3f7d4e' }"
          @click="tap(box.id)"
        >
          <i aria-hidden="true">{{ box.icon }}</i>
          <span>{{ text(box.label) }}</span>
          <small aria-hidden="true">{{ round.options.filter((o) => o.bin === box.id && done.includes(o.id)).map((o) => o.icon).join('') }}</small>
        </button>
      </div>
    </template>

    <div v-else class="tiles" :style="{ '--columns': round.options.length === 4 ? 2 : 3 }">
      <button
        v-for="(item, i) in round.options"
        :key="`${turn}-${item.id}`"
        type="button"
        class="book tile dealt"
        :class="{ right: done.includes(item.id), wrong: wrong === item.id, beacon: clue(item.id) }"
        :style="{ '--cover': '#9a6418', animationDelay: `${i * 60}ms` }"
        :aria-label="item.label ? undefined : item.icon"
        @click="tap(item.id)"
      >
        <b v-if="round.type === 'order' && done.includes(item.id)">{{ done.indexOf(item.id) + 1 }}</b>
        <i aria-hidden="true">{{ item.icon }}</i>
        <span v-if="item.label">{{ text(item.label) }}</span>
      </button>
    </div>
  </EnglishShell>
</template>

<style scoped>
.scene {
  margin: 0;
  padding: 6px 10px;
  border-radius: 6px;
  background: #fbeacbdd;
  font-size: 22px;
}

.big {
  font-size: 34px;
}

.map {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  width: min(280px, 100%, 44dvh);
  padding-top: 18px;
}

.north {
  position: absolute;
  top: 0;
  left: 50%;
  translate: -50%;
  padding: 0 6px;
  background: #fbeacb;
  font-size: 10px;
}

.cell {
  aspect-ratio: 1;
  border: 2px dashed #a9772f;
  border-radius: 8px;
  background: #fbeacbee;
  font-size: 30px;
  cursor: pointer;
}

.cell.right {
  outline: 4px solid #ffd54a;
}

.cell.wrong {
  animation: shake 0.4s;
}

.cell.beacon {
  outline: 4px dashed #2b6fb0;
}
</style>
