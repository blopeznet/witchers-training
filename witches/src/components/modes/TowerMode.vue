<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { formatTime, useSession } from '../../composables/useSession'
import { COVERS } from '../../game/covers'
import { messages } from '../../game/i18n'
import { ROMAN } from '../../game/levels'
import { createQuestionDeck } from '../../game/questions'
import { sfx } from '../../game/sfx'
import { settings } from '../../game/settings'
import { SPRITES, spriteStyle } from '../../game/sprites'
import GameCanvas from '../GameCanvas.vue'
import GameHeader from '../GameHeader.vue'
import Sprite from '../Sprite.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const TIMEOUT = -1
const MIN_LIMIT = 6
const MAX_HEARTS = 3
const PENALTY_SECONDS = 5
const FEEDBACK_MS = 1200
const DOUBLE_EVERY = 5

const GOAL = props.level.goal
const timed = props.level.limit > 0 && settings.timer
const { paused, seconds, score, combo, done, popup, after, hit, miss, finish } = useSession()
const deck = createQuestionDeck(props.level)
const question = ref(deck.next())
const floors = ref(0)
const hearts = ref(MAX_HEARTS)
const mood = ref('idle')
const picked = ref(null)
const doubled = ref(false)
const limit = ref(0)
const asked = ref(0)
let cancelDeadline = () => {}

const message = computed(() => {
  if (picked.value === null) return ''
  if (picked.value !== question.value.answer) {
    const what = picked.value === TIMEOUT ? messages().timeUp : messages().poof
    return messages().wrong(what, question.value.answer)
  }
  if (doubled.value) return messages().doubleFloor
  return props.level.combos && combo.value >= 3 ? messages().combo(combo.value) : messages().great
})

// Cuanto más alta la torre, menos segundos: uno menos cada tres pisos.
function startDeadline() {
  asked.value++
  if (!timed) return
  limit.value = Math.max(MIN_LIMIT, props.level.limit - Math.floor(floors.value / 3))
  cancelDeadline = after(limit.value * 1000, () => answer(TIMEOUT))
}

function answer(option) {
  if (picked.value !== null || paused.value) return
  picked.value = option
  cancelDeadline()

  if (option === question.value.answer) {
    const next = combo.value + 1
    doubled.value = props.level.double === true && next % DOUBLE_EVERY === 0
    hit(props.level.combos && next >= 3 ? messages().combo(next) : undefined)
    floors.value = Math.min(GOAL, floors.value + (doubled.value ? 2 : 1))
    // Cuando el bloque toca la torre.
    sfx.blockPlace(0.4)
    // Tres aciertos seguidos devuelven un corazón.
    if (combo.value % 3 === 0) hearts.value = Math.min(MAX_HEARTS, hearts.value + 1)
    mood.value = combo.value >= 3 ? 'cheering' : 'casting'
  } else {
    // Sin game over: se pierde combo, tiempo y como mucho los corazones.
    miss()
    doubled.value = false
    hearts.value = Math.max(0, hearts.value - 1)
    seconds.value += PENALTY_SECONDS
    // Explota el piso de arriba; la base no se pierde.
    floors.value = Math.max(0, floors.value - 1)
    deck.fail(question.value)
    mood.value = 'hurt'
  }

  if (floors.value >= GOAL) {
    mood.value = 'cheering'
    finish(emit, FEEDBACK_MS * 2)
    return
  }

  after(FEEDBACK_MS, () => {
    question.value = deck.next()
    picked.value = null
    mood.value = 'idle'
    startDeadline()
  })
}

function onKey(event) {
  if (done.value) return
  const option = question.value.options[Number(event.key) - 1]
  if (option !== undefined) answer(option)
}

function buttonClass(option) {
  if (picked.value === null) return ''
  if (option === question.value.answer) return 'right'
  return option === picked.value ? 'wrong' : 'dim'
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  startDeadline()
})

onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <section class="screen level">
    <GameHeader
      v-model:paused="paused"
      :popup="popup"
      :title="`${messages().chapter} ${ROMAN[level.number - 1]} · ${messages().tables} ${level.label}`"
      @menu="emit('menu')"
    >
      <span class="hearts" :aria-label="`${hearts} ${messages().hearts}`">
        <Sprite
          v-for="i in MAX_HEARTS"
          :key="i"
          :sprite="i <= hearts ? SPRITES.heart : SPRITES.heartEmpty"
        />
      </span>
      <span>{{ messages().score }} <b>{{ score }}</b></span>
      <span>{{ messages().floor }} <b>{{ floors }}/{{ GOAL }}</b></span>
      <span><b>{{ formatTime(seconds) }}</b></span>
    </GameHeader>

    <GameCanvas :level="level" :floors="floors" :goal="GOAL" :mood="mood" />

    <div class="prompt">
      <p class="scroll" :style="spriteStyle(SPRITES.scroll)">
        {{ question.a }} × {{ question.b }} = ?
      </p>
      <span
        v-if="timed"
        :key="asked"
        class="countdown"
        :style="{ animationDuration: `${limit}s`, animationPlayState: picked === null && !paused ? 'running' : 'paused' }"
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
        :style="{ '--cover': COVERS[i] }"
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
</style>
