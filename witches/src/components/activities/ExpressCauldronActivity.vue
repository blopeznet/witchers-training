<script setup>
import { computed, ref, watch } from 'vue'
import { useSession } from '../../composables/useSession'
import { fly } from '../../game/fly'
import { messages } from '../../game/i18n'
import { ROMAN } from '../../game/levels'
import { between, pick, shuffle } from '../../game/questions'
import { settings } from '../../game/settings'
import { SPRITES } from '../../game/sprites'
import GameHeader from '../GameHeader.vue'
import SceneLayer from '../SceneLayer.vue'
import Sprite from '../Sprite.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const TIME = 25
const SLOTS = 6
const GOAL = props.level.goal
const table = pick(props.level.tables)
// Modo Cuento: sin reloj, hasta juntar los aciertos.
const story = settings.story

const { paused, seconds, score, popup, done, hit, miss, finish } = useSession()
const caught = ref(0)
const fails = ref(0)
const scene = ref(null)
const pot = ref(null)

function number(multiple) {
  if (multiple) return table * between(1, 10)
  let n
  do n = between(2, table * 10)
  while (n % table === 0)
  return n
}

const roll = (multiple = Math.random() < 0.5) => ({ value: number(multiple), sprite: pick(SPRITES.treats), gone: false })

// Tres carriles, dos objetos por carril separados media caída.
const lanes = shuffle([0, 1, 2, 0, 1, 2])
const slots = ref(
  Array.from({ length: SLOTS }, (_, i) => ({
    ...roll(i % 2 === 0),
    style: {
      '--lane': lanes[i] / 3,
      '--row': i < 3 ? 0 : 1,
      animationDuration: `${props.level.fall}s`,
      animationDelay: `${-((i < 3 ? 0 : 0.5) + lanes[i] * 0.17) * props.level.fall}s`,
    },
  })),
)

const sequence = computed(() => [1, 2, 3, 4, 5].map((k) => k * table).join(', '))

function catchIt(slot, event) {
  if (paused.value || done.value || slot.gone) return
  if (slot.value % table !== 0) {
    miss()
    fails.value++
    slot.gone = true
    scene.value.burst(0.5, 0.9, { count: 20, colors: ['#bbb', '#888', '#ddd'], speed: 90 })
  } else {
    hit('+100')
    score.value = ++caught.value * 100
    fly(event.currentTarget, pot.value)
    scene.value.burst(0.5, 1, { colors: ['#7df9a6', '#fff', '#ffd54a'], speed: 240 })
    slot.gone = true
    if (story && caught.value === GOAL) return finish(emit)
  }
  // Sin efectos no caen: se repone en el sitio.
  if (!settings.effects) Object.assign(slot, roll())
}

watch(seconds, (s) => {
  if (story || s < TIME || done.value) return
  finish(emit, 1500, caught.value >= GOAL ? 3 : caught.value >= GOAL / 2 ? 2 : 1)
})
</script>

<template>
  <section class="screen minigame">
    <GameHeader v-model:paused="paused" :popup="popup" :title="`${messages().modes.express} · ${ROMAN[level.number - 1]}`" @menu="emit('menu')">
      <span>{{ messages().score }} <b>{{ score }}</b></span>
      <span>{{ messages().catches }} <b>{{ story ? `${caught}/${GOAL}` : caught }}</b></span>
      <span v-if="!story"><b>{{ Math.max(0, TIME - seconds) }}s</b></span>
    </GameHeader>

    <p class="task">{{ messages().multiplesOf(table) }}</p>

    <div class="plate stage" :style="{ backgroundImage: `url(${level.background})` }">
      <div class="rain" :class="{ paused: paused || done }">
        <button
          v-for="(slot, i) in slots"
          :key="i"
          type="button"
          class="drop"
          :class="{ gone: slot.gone }"
          :style="slot.style"
          @animationiteration="Object.assign(slot, roll())"
          @pointerdown.prevent="catchIt(slot, $event)"
          @keydown.enter="catchIt(slot, $event)"
        >
          <Sprite :sprite="slot.sprite" />
          <b>{{ slot.value }}</b>
        </button>
      </div>
      <SceneLayer ref="scene" :world="level.id" />
    </div>

    <div class="brewery">
      <Sprite class="idle" :sprite="SPRITES.dawn.idle" />
      <svg ref="pot" viewBox="0 0 120 80" aria-hidden="true">
        <path d="M14 18 Q4 78 60 79 Q116 78 106 18 Z" fill="#33243f" stroke="#120a1c" stroke-width="3" />
        <ellipse cx="60" cy="18" rx="50" ry="13" fill="#5ac861" stroke="#120a1c" stroke-width="4" />
      </svg>
      <Sprite class="idle" :sprite="SPRITES.bunny.idle" />
    </div>
    <p class="hint" aria-live="polite">{{ fails ? `${sequence}…` : '' }}</p>
  </section>
</template>

<style scoped>
.rain {
  position: absolute;
  inset: 0;
  container-type: size;
}

.drop {
  position: absolute;
  top: -92px;
  left: calc(var(--lane) * 100% + 3%);
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 27%;
  height: 88px;
  padding: 4px 0;
  border: 0;
  background: none;
  font: inherit;
  font-size: 16px;
  color: #fff;
  text-shadow:
    2px 2px 0 #2b1208,
    -2px -2px 0 #2b1208,
    2px -2px 0 #2b1208,
    -2px 2px 0 #2b1208;
  touch-action: manipulation;
  cursor: pointer;
  animation: drop linear infinite;
}

.drop .sprite {
  height: 56px;
  margin-bottom: 4px;
}

.gone {
  visibility: hidden;
}

.paused .drop {
  animation-play-state: paused;
}

@keyframes drop {
  to {
    transform: translateY(calc(100cqh + 100px));
  }
}

.calm .drop {
  top: calc(var(--row) * 100px + 16px);
}

.brewery {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 10px;
}

.brewery .sprite {
  width: 56px;
}

svg {
  width: 110px;
  overflow: visible;
}

.hint {
  min-height: 1.6em;
  margin: 0;
  font-size: 11px;
}
</style>
