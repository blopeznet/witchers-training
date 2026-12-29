<script setup>
// Hechizo del clima: vestir a Hellen según el tiempo.
import { shallowRef, watch } from 'vue'
import { useFlash } from '../../composables/useFlash'
import { bag, useQuiz, withExtras } from '../../composables/useQuiz'
import { pick, shuffle } from '../../game/questions'
import { SPRITES } from '../../game/sprites'
import { CLOTHES, MIXES, WEATHER } from '../../game/vocab'
import Sprite from '../Sprite.vue'
import EnglishShell from './EnglishShell.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const nextSky = bag(props.level.conditions > 1 ? MIXES : Object.keys(WEATHER).map((k) => [k]))
const nextKind = bag(props.level.kinds)
const clothe = (name) => CLOTHES.find((c) => c.en === name)

// need: una prenda por cada tiempo · named: las que se nombran · odd: la que sobra
function make() {
  const sky = nextSky()
  const kind = nextKind()
  const useful = sky.flatMap((k) => WEATHER[k].wear).map(clothe)
  const useless = CLOTHES.filter((c) => !useful.includes(c))
  const weather = `It is ${sky.join(' and ')}.`
  const tiempo = `Hace un día: ${sky.map((k) => WEATHER[k].es).join(' y ')}.`
  const base = { sky, kind, weather }

  if (kind === 'odd') {
    const odd = pick(useless)
    return {
      ...base,
      groups: [[odd]],
      clothes: shuffle([odd, ...shuffle([...useful]).slice(0, 3)]),
      say: `${weather} What do you NOT need?`,
      es: `${tiempo} ¿Qué NO necesitas?`,
    }
  }
  const chosen = sky.map((k) => clothe(pick(WEATHER[k].wear)))
  if (kind === 'named') {
    if (chosen.length === 1) chosen.push(clothe(pick(WEATHER[sky[0]].wear.filter((n) => n !== chosen[0].en))))
    return {
      ...base,
      groups: chosen.map((c) => [c]),
      clothes: withExtras(chosen, CLOTHES, props.level.slots),
      say: `${weather} Put on your ${chosen.map((c) => c.en).join(' and your ')}.`,
      es: `${tiempo} Ponte: ${chosen.map((c) => c.es).join(' y ')}.`,
    }
  }
  // Vale cualquier prenda del tiempo; las de relleno no sirven para ninguno.
  return {
    ...base,
    groups: sky.map((k) => WEATHER[k].wear.map(clothe)),
    clothes: shuffle([...chosen, ...shuffle([...useless]).slice(0, props.level.slots - chosen.length)]),
    say: `${weather} What do you need?`,
    es: `${tiempo} ¿Qué necesitas?`,
  }
}

const quiz = useQuiz(props, emit, make)
const { round, turn, fails, locked, blocked, win, lose, after } = quiz
const { wrong, flash } = useFlash(after)
const worn = shallowRef([])
watch(turn, () => (worn.value = []))

const pending = () => round.value.groups.filter((group) => !group.some((c) => worn.value.includes(c)))

function wear(item) {
  if (blocked() || worn.value.includes(item)) return
  if (!pending().some((group) => group.includes(item))) {
    flash(item.en)
    return lose(round.value.groups[0][0].en.replace('-', ''))
  }
  worn.value = [...worn.value, item]
  if (!pending().length) win(item.en.replace('-', ''))
}
</script>

<template>
  <EnglishShell mode="weather" :level="level" :quiz="quiz" :say="round.say" :es="round.es" @menu="emit('menu')">
    <p class="banner">
      <span v-for="k in round.sky" :key="k">{{ WEATHER[k].icon }} <span lang="en">{{ k }}</span> </span>
    </p>
    <div class="witch">
      <Sprite :class="locked ? 'cheer' : 'idle'" :sprite="locked ? SPRITES.hellen.cheering : SPRITES.hellen.idle" />
      <span>{{ worn.map((c) => c.icon).join(' ') }}</span>
    </div>
    <div class="tiles">
      <button
        v-for="item in round.clothes"
        :key="`${turn}-${item.en}`"
        type="button"
        class="book tile dealt"
        :class="{ right: worn.includes(item), wrong: wrong === item.en, beacon: fails > 1 && pending().some((g) => g.includes(item)) }"
        :style="{ '--cover': '#3f7d4e' }"
        @click="wear(item)"
      >
        <i aria-hidden="true">{{ item.icon }}</i>
        <span lang="en">{{ item.en }}</span>
      </button>
    </div>
  </EnglishShell>
</template>

<style scoped>
.witch {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  font-size: 26px;
}

.witch .sprite {
  width: 64px;
}
</style>
