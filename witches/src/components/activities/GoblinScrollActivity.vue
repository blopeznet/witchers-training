<script setup>
import { computed, ref } from 'vue'
import { formatTime, useSession } from '../../composables/useSession'
import { messages } from '../../game/i18n'
import { ROMAN } from '../../game/levels'
import { missOp } from '../../game/progress'
import { getFakeEquation } from '../../game/questions'
import { settings } from '../../game/settings'
import { SPRITES } from '../../game/sprites'
import GameHeader from '../GameHeader.vue'
import HintBox from '../HintBox.vue'
import SceneLayer from '../SceneLayer.vue'
import Sprite from '../Sprite.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const GOAL = props.level.goal
const REPEAT_AFTER = 3

const { paused, seconds, score, popup, after, hit, miss, finish } = useSession()
// Fallos que vuelven tres pergaminos después.
const pending = []
const round = ref(getFakeEquation(props.level.tables))
const solved = ref(0)
let turn = 1
// find | fix | sealed
const step = ref('find')
const fails = ref(0)
const asked = ref(0)
const checked = ref(null)
const wrong = ref(null)
const scene = ref(null)

const isFake = (row) => row.b === round.value.b
const task = computed(() => messages().goblin[step.value])

function fail(value) {
  miss()
  fails.value++
  const { a, b } = round.value
  missOp(a, b)
  if (!pending.some((p) => p.a === a && p.b === b)) pending.push({ a, b, due: turn + REPEAT_AFTER })
  wrong.value = value
  after(500, () => (wrong.value = null))
}

function inspect(row) {
  if (paused.value || step.value !== 'find') return
  if (!isFake(row)) {
    checked.value = row
    return fail(row.b)
  }
  step.value = 'fix'
  fails.value = 0
  asked.value = 0
  checked.value = null
}

function fix(option) {
  if (paused.value || step.value !== 'fix') return
  if (option !== round.value.answer) return fail(option)
  hit()
  step.value = 'sealed'
  solved.value++
  scene.value.burst(0.5, 0.2, { count: 60, speed: 260 })
  if (solved.value === GOAL) return finish(emit)
  after(1600, () => {
    turn++
    const due = pending.findIndex((p) => p.due <= turn)
    round.value = getFakeEquation(props.level.tables, due >= 0 ? pending.splice(due, 1)[0] : undefined)
    step.value = 'find'
    fails.value = 0
    asked.value = 0
  })
}
</script>

<template>
  <section class="screen minigame">
    <GameHeader v-model:paused="paused" :popup="popup" :title="`${messages().modes.scroll} · ${ROMAN[level.number - 1]}`" @menu="emit('menu')">
      <span>{{ messages().score }} <b>{{ score }}</b></span>
      <span>{{ messages().round }} <b>{{ solved }}/{{ GOAL }}</b></span>
      <span v-if="!settings.story"><b>{{ formatTime(seconds) }}</b></span>
    </GameHeader>

    <p class="task">{{ task }}</p>

    <div class="plate stage" :style="{ backgroundImage: `url(${level.background})` }">
      <ul class="parchment">
        <li v-for="row in round.rows" :key="`${turn}-${row.b}`">
          <button
            type="button"
            :class="{
              found: step !== 'find' && isFake(row),
              tremble: step === 'find' && wrong === row.b,
              beacon: step === 'find' && asked > 0 && isFake(row),
            }"
            @click="inspect(row)"
          >
            <Sprite v-if="step === 'find'" class="lens" :sprite="SPRITES.magnifier" />
            {{ row.a }} × {{ row.b }} = {{ step === 'sealed' && isFake(row) ? round.answer : row.shown }}
          </button>
        </li>
      </ul>
      <Sprite v-if="step !== 'sealed'" class="goblin idle" :sprite="SPRITES.sprout" />
      <Sprite v-else class="goblin puff" :sprite="SPRITES.smoke" />
      <span v-if="step === 'sealed'" class="seal" aria-hidden="true">★</span>
      <SceneLayer ref="scene" :world="level.id" />
    </div>

    <div class="options">
      <template v-if="step === 'fix'">
        <button
          v-for="(option, i) in round.options"
          :key="option"
          type="button"
          class="book dealt"
          :class="{ tremble: wrong === option, beacon: asked > 1 && option === round.answer }"
          :style="{ '--cover': ['#3f7d4e', '#9a6418', '#356a9c'][i] }"
          @click="fix(option)"
        >
          {{ option }}
        </button>
      </template>
    </div>

    <HintBox v-if="step === 'fix'" v-model:asked="asked" :times="round.a" :addend="round.b" :fails="fails" />
    <div v-else class="check" aria-live="polite">
      <p v-if="step === 'find' && checked">{{ messages().isRight(`${checked.a} × ${checked.b} = ${checked.shown}`) }}</p>
    </div>
  </section>
</template>

<style scoped>
.stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 10px;
}

/* Por encima del ambiente del mundo, para que se lea. */
.parchment {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: min(300px, 94%);
  margin: 0;
  padding: 14px 12px;
  border-block: 10px solid #9a6418;
  border-radius: 10px;
  background: #fbeacb;
  box-shadow: 0 6px 12px #0007;
  list-style: none;
}

.parchment button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 44px;
  border: 2px dashed #a9772f;
  border-radius: 6px;
  background: none;
  font: inherit;
  font-size: 14px;
  color: #2b1650;
  touch-action: manipulation;
  cursor: pointer;
}

.parchment .found {
  border-style: solid;
  background: #ffe68099;
}

.lens {
  width: 22px;
}

.goblin {
  width: 52px;
}

.puff {
  width: 90px;
  animation: puff 1s ease-out both;
}

.seal {
  position: absolute;
  top: 8%;
  right: 8%;
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ffe680, #c8922a);
  box-shadow: 0 0 0 5px #b07d22, 0 4px 8px #0008;
  font-size: 24px;
  color: #fff;
}

.options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  width: 100%;
  min-height: 64px;
  padding-right: 6px;
}

.options .book {
  min-width: 0;
  font-size: 22px;
}

.tremble {
  animation: shake 0.4s;
}

.beacon {
  outline: 4px dashed #2b6fb0;
}

.check {
  display: grid;
  flex: none;
  place-items: center;
  height: 140px;
  font-size: 10px;
  line-height: 1.8;
}

@keyframes puff {
  from {
    opacity: 1;
    transform: scale(0.4);
  }
  to {
    opacity: 0;
    transform: scale(1.8);
  }
}
</style>
