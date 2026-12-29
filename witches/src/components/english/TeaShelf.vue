<script setup>
// Estante del té: servir lo que pide cada cliente.
import { computed, ref, watch } from 'vue'
import { useFlash } from '../../composables/useFlash'
import { bag, reviewing, useQuiz, withExtras } from '../../composables/useQuiz'
import { between, pick, shuffle } from '../../game/questions'
import { COLOURS, FOOD, NUMBERS } from '../../game/vocab'
import EnglishShell from './EnglishShell.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const nextFood = reviewing(FOOD)
const customer = bag(['🧙‍♀️', '🧝', '🧚', '🐰', '🦊', '🐻', '🦉'])
const plural = (word, n) => (n === 1 ? word : word === 'strawberry' ? 'strawberries' : word === 'sandwich' ? 'sandwiches' : `${word}s`)
const list = (parts, and) => (parts.length > 1 ? `${parts.slice(0, -1).join(', ')} ${and} ${parts.at(-1)}` : parts[0])

// Variantes: cantidades, o colores del estante.
function make() {
  const { slots, items, number } = props.level
  const colours = number > 1 && Math.random() < 0.4
  const wanted = []
  while (wanted.length < items) {
    const food = nextFood()
    if (!wanted.includes(food)) wanted.push(food)
  }
  let shelf
  let order
  if (colours) {
    // El mismo alimento en varios colores: hay que leer los dos.
    const inks = shuffle([...COLOURS])
    order = wanted.map((food, i) => ({ key: `${inks[i].en} ${food.en}`, food, colour: inks[i], n: 1 }))
    const decoys = wanted.map((food, i) => ({ key: `${inks[i + items].en} ${food.en}`, food, colour: inks[i + items] }))
    const others = withExtras([], FOOD.filter((f) => !wanted.includes(f)), slots).map((food) => {
      const colour = pick(COLOURS)
      return { key: `${colour.en} ${food.en}`, food, colour }
    })
    shelf = shuffle([...order, ...decoys, ...others].slice(0, slots))
  } else {
    order = wanted.map((food) => ({ key: food.en, food, n: number > 1 ? between(1, 3) : 1 }))
    shelf = withExtras(wanted, FOOD, slots).map((food) => ({ key: food.en, food }))
  }
  const en = order.map((o) => (o.colour ? `the ${o.colour.en} ${o.food.en}` : `${NUMBERS[o.n - 1]} ${plural(o.food.en, o.n)}`))
  const es = order.map((o) => (o.colour ? `${o.food.es} en ${o.colour.es}` : `${o.n} × ${o.food.es}`))
  return { shelf, order, who: customer(), say: `${list(en, 'and')}, please!`, es: `${list(es, 'y')}, por favor.` }
}

const quiz = useQuiz(props, emit, make)
const { round, turn, fails, locked, blocked, win, lose, after } = quiz
const { wrong, flash } = useFlash(after)
const tray = ref({})
watch(turn, () => (tray.value = {}))

const missing = computed(() => round.value.order.filter((o) => (tray.value[o.key] ?? 0) < o.n))

function take(slot) {
  if (blocked()) return
  const line = missing.value.find((o) => o.key === slot.key)
  if (!line) {
    flash(slot.key)
    return lose(missing.value[0].food.en)
  }
  tray.value = { ...tray.value, [slot.key]: (tray.value[slot.key] ?? 0) + 1 }
  if (!missing.value.length) win(line.food.en)
}
</script>

<template>
  <EnglishShell mode="shelf" :level="level" :quiz="quiz" :say="round.say" :es="round.es" @menu="emit('menu')">
    <p class="banner">
      {{ round.who }} {{ locked ? 'Thank you!' : '…' }}
      <template v-for="o in round.order" :key="o.key">{{ o.food.icon.repeat(tray[o.key] ?? 0) }}</template>
    </p>
    <div class="tiles">
      <button
        v-for="slot in round.shelf"
        :key="`${turn}-${slot.key}`"
        type="button"
        class="book tile dealt"
        :class="{ wrong: wrong === slot.key, beacon: fails > 1 && missing.some((o) => o.key === slot.key) }"
        :style="{ '--cover': slot.colour?.hex ?? '#6b4423' }"
        @click="take(slot)"
      >
        <i aria-hidden="true">{{ slot.food.icon }}</i>
        <span lang="en">{{ slot.colour ? `${slot.colour.en} ` : '' }}{{ slot.food.en }}</span>
      </button>
    </div>
  </EnglishShell>
</template>
