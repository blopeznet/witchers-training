<script setup>
import { computed, ref } from 'vue'
import { formatTime, useSession } from '../../composables/useSession'
import { messages } from '../../game/i18n'
import { ROMAN } from '../../game/levels'
import { missOp } from '../../game/progress'
import { pick, shuffle } from '../../game/questions'
import { settings } from '../../game/settings'
import { SPRITES, spriteStyle } from '../../game/sprites'
import SceneLayer from '../SceneLayer.vue'
import GameHeader from '../GameHeader.vue'
import HintBox from '../HintBox.vue'
import Sprite from '../Sprite.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const COUNT = props.level.count
const table = pick(props.level.tables)
const factors = Array.from({ length: COUNT }, (_, i) => i + 1)
// Orden en que hay que tocarlas.
const order = props.level.match ? shuffle([...factors]) : factors

// El cielo se parte en 3×3 casillas para que las estrellas no se pisen.
const cells = shuffle(Array.from({ length: 9 }, (_, i) => i))
const jitter = () => (Math.random() - 0.5) * 0.2
const stars = factors.map((k, i) => ({
  k,
  value: table * k,
  x: (((cells[i] % 3) + 0.5 + jitter()) / 3) * 100,
  y: ((Math.floor(cells[i] / 3) + 0.5 + jitter()) / 3) * 100,
}))

const { paused, seconds, score, popup, after, hit, miss, finish } = useSession()
const scene = ref(null)
const found = ref(0)
const wrong = ref(null)
// Fallos y pistas pedidas en la estrella actual.
const fails = ref(0)
const asked = ref(0)

const current = computed(() => order[found.value])
const complete = computed(() => found.value === COUNT)
const lines = computed(() =>
  order.slice(1, found.value).map((k, i) => ({ from: stars[order[i] - 1], to: stars[k - 1] })),
)

function touch(star) {
  if (paused.value || complete.value || order.indexOf(star.k) < found.value) return
  if (star.k !== current.value) {
    miss()
    fails.value++
    missOp(table, current.value)
    wrong.value = star.k
    after(500, () => (wrong.value = null))
    return
  }
  hit()
  found.value++
  fails.value = 0
  asked.value = 0
  scene.value.burst(star.x / 100, star.y / 100, { count: 20, colors: ['#fff', '#ffe680', '#ffd54a'], speed: 140 })
  if (!complete.value) return
  const colors = ['#ff5d8f', '#ffd54a', '#5ac861', '#5ab4e0', '#c99bff']
  for (const x of [0.2, 0.5, 0.8]) scene.value.burst(x, 0.4, { count: 60, colors, speed: 380 })
  finish(emit, 2500)
}
</script>

<template>
  <section class="screen minigame">
    <GameHeader v-model:paused="paused" :popup="popup" :title="`${messages().modes.constellations} · ${ROMAN[level.number - 1]}`" @menu="emit('menu')">
      <span>{{ messages().score }} <b>{{ score }}</b></span>
      <span>{{ messages().starCount }} <b>{{ found }}/{{ COUNT }}</b></span>
      <span v-if="!settings.story"><b>{{ formatTime(seconds) }}</b></span>
    </GameHeader>

    <p class="task">
      {{ complete ? messages().completed : level.match ? messages().findStar(table, current) : messages().ascending(table) }}
    </p>

    <div class="plate stage sky" :style="{ backgroundImage: `linear-gradient(#0d0a2ecc, #2a1650aa), url(${level.background})` }">
      <!-- Debajo de las estrellas: el ambiente no tapa los números. -->
      <SceneLayer ref="scene" :world="level.id" />
      <svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line v-for="(line, i) in lines" :key="i" :x1="line.from.x" :y1="line.from.y" :x2="line.to.x" :y2="line.to.y" />
      </svg>
      <button
        v-for="star in stars"
        :key="star.k"
        type="button"
        class="star"
        :class="{
          lit: order.indexOf(star.k) < found,
          tremble: wrong === star.k,
          beacon: asked > 1 && star.k === current,
        }"
        :style="{ left: `${star.x}%`, top: `${star.y}%` }"
        @click="touch(star)"
      >
        <span class="shine" :style="spriteStyle(SPRITES.skyStar)" aria-hidden="true"></span>
        <b>{{ star.value }}</b>
      </button>
      <div v-if="complete" class="reward">
        <Sprite v-for="n in 4" :key="n" class="confetti" :class="`at${n}`" :sprite="SPRITES.confetti" />
      </div>
    </div>

    <HintBox v-model:asked="asked" :times="complete ? 1 : current" :addend="table" :fails="complete ? 0 : fails" />
  </section>
</template>

<style scoped>
.lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.lines line {
  stroke: #ffd54a;
  stroke-width: 4;
  stroke-linecap: round;
  vector-effect: non-scaling-stroke;
  filter: drop-shadow(0 0 4px #ffe680);
  animation: trace 0.5s ease-out;
}

.star {
  position: absolute;
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  margin: -34px 0 0 -34px;
  padding: 0;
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
}

.shine,
.star b {
  grid-area: 1 / 1;
}

.shine {
  width: 100%;
  image-rendering: pixelated;
  opacity: 0.8;
  animation: twinkle 1.6s ease-in-out infinite alternate;
}

.star b {
  position: relative;
}

.lit {
  color: #ffe680;
}

.lit .shine {
  opacity: 1;
  filter: drop-shadow(0 0 10px #ffd54a) brightness(1.2);
}

/* Pista final: un aro señala la estrella buscada. */
.beacon {
  outline: 4px dashed #9ee8ff;
  border-radius: 50%;
}

.tremble {
  animation: tremble 0.5s ease-in-out;
}

.reward {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
}

.confetti {
  position: absolute;
  width: 45%;
  animation: burst 1.2s ease-out both;
}

.at1 {
  top: 2%;
  left: 2%;
}

.at2 {
  top: 8%;
  right: 2%;
  animation-delay: 0.3s;
}

.at3 {
  bottom: 6%;
  left: 6%;
  animation-delay: 0.6s;
}

.at4 {
  right: 6%;
  bottom: 2%;
  animation-delay: 0.9s;
}

@keyframes trace {
  from {
    opacity: 0;
    stroke-width: 12;
  }
}

@keyframes twinkle {
  to {
    transform: scale(1.12);
  }
}

@keyframes tremble {
  25% {
    transform: translateX(-4px);
  }
  50% {
    transform: translateX(4px);
  }
  75% {
    transform: translateX(-2px);
  }
}

@keyframes burst {
  from {
    opacity: 0;
    transform: scale(0.2);
  }
}
</style>
