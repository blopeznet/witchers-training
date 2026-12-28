<script setup>
import { computed, ref } from 'vue'
import { formatTime, useSession } from '../../composables/useSession'
import { fly } from '../../game/fly'
import { COVERS } from '../../game/covers'
import { messages } from '../../game/i18n'
import { between, createPotion, MAX_DROPS, shuffle } from '../../game/questions'
import { sfx } from '../../game/sfx'
import { SPRITES } from '../../game/sprites'
import { ROMAN } from '../../game/levels'
import SceneLayer from '../SceneLayer.vue'
import GameHeader from '../GameHeader.vue'
import Sprite from '../Sprite.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const GOAL = props.level.goal
const LANES = 3
const ICONS = ['🍄', '🌿', '🍓', '⭐', '🔮', '🌸', '🍯']

const { paused, seconds, score, popup, after, hit, miss, finish } = useSession()
// Reparte los ingredientes en carriles al azar. Cada carril tiene su ritmo,
// y dentro de él van separados para no pisarse.
function scatter(count) {
  const lanes = shuffle([0, 1, 2])
  const icons = shuffle([...ICONS])
  const pace = lanes.map(() => ({ seconds: props.level.fall + between(-10, 15) / 10, offset: Math.random() }))
  return Array.from({ length: count }, (_, i) => {
    const lane = lanes[i % LANES]
    const row = Math.floor(i / LANES)
    const inLane = Math.ceil((count - (i % LANES)) / LANES)
    const { seconds, offset } = pace[lane]
    return {
      icon: icons[i],
      style: {
        '--lane': lane / LANES,
        '--row': row,
        animationDuration: `${seconds}s`,
        animationDelay: `${-((row / inLane + offset) % 1) * seconds}s`,
      },
    }
  })
}

const targets = new Set()
const potion = ref(createPotion(targets, props.level))
const scene = ref(null)
const pot = ref(null)
const places = ref(scatter(potion.value.items.length))
const round = ref(0)
const made = ref(0)
const value = ref(0)
const used = ref([])
// '' | brewed | spoiled
const state = ref('')

const color = computed(() => {
  if (state.value === 'brewed') return '#ffd54a'
  return value.value > potion.value.target ? '#e8483b' : '#5ac861'
})

const message = computed(() => {
  if (state.value === 'brewed') return messages().brewed
  return state.value === 'spoiled' ? messages().spoiled : messages().drops(MAX_DROPS - used.value.length)
})

function restart(next) {
  if (next) potion.value = createPotion(targets, props.level)
  places.value = scatter(potion.value.items.length)
  round.value++
  value.value = 0
  used.value = []
  state.value = ''
}

function add(item, event) {
  if (paused.value || state.value || used.value.includes(item.id)) return
  fly(event.currentTarget, pot.value)
  sfx.blockPlace()
  scene.value.burst(0.5, 1, { colors: ['#7df9a6', '#fff', '#ffd54a'], speed: 260 })
  used.value.push(item.id)
  value.value = item.apply(value.value)
  const { target, items } = potion.value
  if (value.value === target) {
    state.value = 'brewed'
    hit()
    made.value++
    if (made.value === GOAL) return finish(emit)
    after(1200, () => restart(true))
    return
  }
  // Pasarse solo tiene arreglo si queda un ingrediente que reste.
  const fixable = items.some((i) => !used.value.includes(i.id) && i.apply(value.value) < value.value)
  if (used.value.length === MAX_DROPS || (value.value > target && !fixable)) {
    state.value = 'spoiled'
    miss()
    after(1400, () => restart(false))
  }
}
</script>

<template>
  <section class="screen minigame">
    <GameHeader v-model:paused="paused" :popup="popup" :title="`${messages().modes.cauldron} · ${ROMAN[level.number - 1]}`" @menu="emit('menu')">
      <span>{{ messages().score }} <b>{{ score }}</b></span>
      <span>{{ messages().potion }} <b>{{ made }}/{{ GOAL }}</b></span>
      <span><b>{{ formatTime(seconds) }}</b></span>
    </GameHeader>

    <p class="task">{{ messages().brew(potion.target) }}</p>

    <div class="plate stage" :style="{ backgroundImage: `url(${level.background})` }">
      <div class="rain" :class="{ paused }">
        <button
          v-for="(item, i) in potion.items"
          v-show="!used.includes(item.id)"
          :key="`${round}-${item.id}`"
          type="button"
          class="book drop"
          :style="[places[i].style, { '--cover': COVERS[i % COVERS.length] }]"
          @pointerdown.prevent="add(item, $event)"
          @keydown.enter="add(item, $event)"
        >
          <span aria-hidden="true">{{ places[i].icon }}</span>{{ item.label }}
        </button>
      </div>
      <SceneLayer ref="scene" :world="level.id" />
    </div>

    <div class="brewery" :style="{ '--potion-color': color }">
      <Sprite class="idle" :sprite="state === 'spoiled' ? SPRITES.dawn.hurt : SPRITES.dawn.idle" />
      <div ref="pot" :key="used.length" class="pot" :class="{ plop: used.length, spoil: state === 'spoiled', glow: state === 'brewed' }">
        <span v-for="n in 5" :key="n" class="steam" :style="{ left: `${10 + n * 14}%`, animationDelay: `${n * -0.55}s` }"></span>
        <svg viewBox="0 0 120 112" role="img" :aria-label="String(value)">
          <g class="fire">
            <path v-for="n in 5" :key="n" :d="`M${8 + n * 18} 110 q-10 -10 0 -24 q10 14 0 24`" :fill="n % 2 ? '#ff8a3d' : '#ffd54a'" :style="{ animationDelay: `${n * -0.17}s` }" />
          </g>
          <path d="M14 30 Q4 92 60 94 Q116 92 106 30 Z" fill="#33243f" stroke="#120a1c" stroke-width="3" />
          <ellipse cx="60" cy="30" rx="50" ry="13" fill="var(--potion-color)" stroke="#120a1c" stroke-width="4" />
          <circle v-for="n in 6" :key="n" class="boil" :cx="20 + n * 12" cy="29" :r="2 + (n % 3) * 2" fill="var(--potion-color)" :style="{ animationDelay: `${n * -0.33}s` }" />
          <text x="60" y="68" text-anchor="middle" fill="#fff" font-size="20">{{ value }}</text>
        </svg>
      </div>
      <Sprite class="idle" :sprite="state === 'brewed' ? SPRITES.bunny.cheering : SPRITES.bunny.idle" />
    </div>
    <p class="hint" aria-live="polite">{{ message }}</p>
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
  top: -88px;
  left: calc(var(--lane) * 100% + 2.5%);
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 28%;
  height: 84px;
  padding: 4px 4px 4px 12px;
  font-size: 20px;
  animation: fall linear infinite;
}

/* Cayendo no cambia de sitio al pulsarlo. */
.drop:active {
  transform: none;
}

.drop span {
  animation: swing 1.4s ease-in-out infinite alternate;
  font-size: 28px;
}

.paused .drop {
  animation-play-state: paused;
}

@keyframes swing {
  from {
    transform: rotate(-18deg);
  }
  to {
    transform: rotate(18deg);
  }
}

@keyframes fall {
  to {
    transform: translateY(calc(100cqh + 96px));
  }
}

/* Sin efectos no caen: quedan en una rejilla. */
.calm .drop {
  top: calc(var(--row) * 90px + 10px);
}

.brewery {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 8px;
}

.brewery .sprite {
  width: 64px;
}

.pot {
  position: relative;
  width: 140px;
}

svg {
  display: block;
  width: 100%;
  overflow: visible;
}

.plop {
  animation: plop 0.5s 0.45s;
}

.spoil {
  animation: shake 0.3s 3;
}

.glow {
  animation: shine 0.6s ease-in-out infinite alternate;
}

.fire path {
  transform-origin: center bottom;
  transform-box: fill-box;
  animation: flicker 0.5s ease-in-out infinite alternate;
}

.steam {
  position: absolute;
  top: 8px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--potion-color);
  filter: blur(4px);
  opacity: 0;
  pointer-events: none;
  animation: steam 2.8s ease-out infinite;
}

@keyframes plop {
  40% {
    transform: scale(1.15, 0.85);
  }
  70% {
    transform: scale(0.92, 1.08);
  }
}

@keyframes shine {
  to {
    filter: drop-shadow(0 0 16px #ffd54a) brightness(1.25);
    transform: scale(1.08);
  }
}

@keyframes flicker {
  to {
    transform: scaleY(0.55);
  }
}

@keyframes steam {
  20% {
    opacity: 0.8;
  }
  to {
    transform: translate(12px, -70px) scale(2.2);
    opacity: 0;
  }
}

.boil {
  animation: float 1.2s ease-in-out infinite;
}

.hint {
  margin: 0;
  font-size: 10px;
}
</style>
