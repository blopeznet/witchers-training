<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { messages } from '../game/i18n'
import { ROMAN } from '../game/levels'
import { createQuestionDeck } from '../game/questions'
import { SPRITES, spriteStyle } from '../game/sprites'
import GameCanvas from './GameCanvas.vue'
import Sprite from './Sprite.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear'])

const TIMEOUT = -1
const MIN_LIMIT = 6
const MAX_HEARTS = 3
const PENALTY_SECONDS = 5
const FEEDBACK_MS = 1200
const COVERS = ['#b8416b', '#3f7d4e', '#b7791f', '#356a9c']

const GOAL = props.level.goal
const deck = createQuestionDeck(props.level)
const question = ref(deck.next())
const floors = ref(0)
const hearts = ref(MAX_HEARTS)
const score = ref(0)
const combo = ref(0)
const bestCombo = ref(0)
const seconds = ref(0)
const mood = ref('idle')
const picked = ref(null)
const limit = ref(0)
const asked = ref(0)

const time = computed(() => formatTime(seconds.value))

function formatTime(total) {
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

const message = computed(() => {
  if (picked.value === null) return ''
  if (picked.value !== question.value.answer) {
    const what = picked.value === TIMEOUT ? messages().timeUp : messages().poof
    return messages().wrong(what, question.value.answer)
  }
  return combo.value >= 3 ? messages().combo(combo.value) : messages().great
})

let clock = 0
let pause = 0
let deadline = 0

// Cuanto más alta la torre, menos segundos: uno menos cada tres pisos.
function startDeadline() {
  asked.value++
  if (!props.level.limit) return
  limit.value = Math.max(MIN_LIMIT, props.level.limit - Math.floor(floors.value / 3))
  deadline = setTimeout(() => answer(TIMEOUT), limit.value * 1000)
}

function answer(option) {
  if (picked.value !== null) return
  picked.value = option
  clearTimeout(deadline)

  if (option === question.value.answer) {
    floors.value++
    combo.value++
    bestCombo.value = Math.max(bestCombo.value, combo.value)
    score.value += 100 * combo.value
    // Tres aciertos seguidos devuelven un corazón.
    if (combo.value % 3 === 0) hearts.value = Math.min(MAX_HEARTS, hearts.value + 1)
    mood.value = combo.value >= 3 ? 'cheering' : 'casting'
  } else {
    // Sin game over: se pierde combo, tiempo y como mucho los corazones.
    combo.value = 0
    hearts.value = Math.max(0, hearts.value - 1)
    seconds.value += PENALTY_SECONDS
    // Explota el piso de arriba; la base no se pierde.
    floors.value = Math.max(0, floors.value - 1)
    deck.fail(question.value)
    mood.value = 'hurt'
  }

  const done = floors.value >= GOAL
  if (done) {
    clearInterval(clock)
    mood.value = 'cheering'
  }

  pause = setTimeout(
    () => {
      if (done) {
        emit('clear', { seconds: seconds.value, score: score.value, bestCombo: bestCombo.value })
        return
      }
      question.value = deck.next()
      picked.value = null
      mood.value = 'idle'
      startDeadline()
    },
    done ? FEEDBACK_MS * 2 : FEEDBACK_MS,
  )
}

function onKey(event) {
  const option = question.value.options[Number(event.key) - 1]
  if (option !== undefined) answer(option)
}

function buttonClass(option) {
  if (picked.value === null) return ''
  if (option === question.value.answer) return 'right'
  return option === picked.value ? 'wrong' : 'dim'
}

onMounted(() => {
  clock = setInterval(() => seconds.value++, 1000)
  window.addEventListener('keydown', onKey)
  startDeadline()
})

onBeforeUnmount(() => {
  clearInterval(clock)
  clearTimeout(pause)
  clearTimeout(deadline)
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <section class="screen level">
    <header class="hud">
      <p class="chapter">{{ messages().chapter }} {{ ROMAN[level.number - 1] }} · {{ messages().tables }} {{ level.tables.join(', ') }}</p>
      <div class="stats">
        <span class="hearts" :aria-label="`${hearts} ${messages().hearts}`">
          <Sprite
            v-for="i in MAX_HEARTS"
            :key="i"
            :sprite="i <= hearts ? SPRITES.heart : SPRITES.heartEmpty"
          />
        </span>
        <span>{{ messages().score }} <b>{{ score }}</b></span>
        <span>{{ messages().floor }} <b>{{ floors }}/{{ GOAL }}</b></span>
        <span><b>{{ time }}</b></span>
      </div>
    </header>

    <GameCanvas :level="level" :floors="floors" :goal="GOAL" :mood="mood" />

    <div class="prompt">
      <p class="scroll" :style="spriteStyle(SPRITES.scroll)">
        {{ question.a }} × {{ question.b }} = ?
      </p>
      <span
        v-if="level.limit"
        :key="asked"
        class="countdown"
        :style="{ animationDuration: `${limit}s`, animationPlayState: picked === null ? 'running' : 'paused' }"
      ></span>
      <p class="message" aria-live="polite">{{ message }}</p>
    </div>

    <div class="answers">
      <button
        v-for="(option, i) in question.options"
        :key="`${question.a}-${question.b}-${option}`"
        type="button"
        class="book"
        :class="buttonClass(option)"
        :style="{ '--cover': COVERS[i], animationDelay: `${i * -0.6}s` }"
        @click="answer(option)"
      >
        {{ option }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.level {
  justify-content: flex-start;
  gap: 8px;
  /* Ocupa todo el alto: el lienzo se queda con lo que no usen HUD y respuestas. */
  width: min(600px, 100%);
  height: calc(100dvh - 28px);
}

.hud {
  width: 100%;
  padding: 0 6px 6px;
  border-bottom: 3px double #a9772f;
  font-family: Georgia, 'Times New Roman', serif;
  color: #4a2c17;
}

.chapter {
  margin: 0 0 4px;
  font-size: 13px;
  font-style: italic;
  letter-spacing: 0.08em;
  color: #8a5a24;
}

.stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: clamp(13px, 3.6vw, 17px);
  font-variant: small-caps;
}

.hearts {
  display: flex;
  gap: 4px;
}

.hearts .sprite {
  width: clamp(18px, 4.5vw, 28px);
}

/* Mismo aire arriba y abajo; el mensaje flota en el de abajo sin descentrar la operación. */
.prompt {
  position: relative;
  display: flex;
  justify-content: center;
  width: 100%;
  padding: 14px 0;
}

.scroll {
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(220px, 100%);
  margin: 0;
  font-size: clamp(16px, 4vw, 20px);
}

/* Mecha que se consume mientras queda tiempo. */
.countdown {
  position: absolute;
  top: 3px;
  left: calc(50% - 100px);
  width: 200px;
  height: 6px;
  border: 1px solid #4a2c17;
  background: linear-gradient(90deg, #d9483b, #e8b23a, #5aa861);
  transform-origin: left;
  animation: burn linear forwards;
}

@keyframes burn {
  to {
    transform: scaleX(0);
  }
}

.message {
  position: absolute;
  inset: auto 0 2px;
  margin: 0;
  font-size: 9px;
}

.answers {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  width: min(340px, 100%);
  padding-bottom: 6px;
}

.answers button {
  min-height: 52px;
  padding: 8px 4px 8px 14px;
  font-size: clamp(14px, 3.5vw, 18px);
}

.answers .right {
  animation: none;
  transform: translateY(-8px) scale(1.12);
  filter: drop-shadow(0 0 8px #ffd54a) brightness(1.2);
}

.answers .wrong {
  animation: shake 0.4s;
  filter: grayscale(0.9);
}

.answers .dim {
  opacity: 0.4;
}

@keyframes shake {
  25% {
    transform: translateX(-6px) rotate(-5deg);
  }
  75% {
    transform: translateX(6px) rotate(5deg);
  }
}
</style>
