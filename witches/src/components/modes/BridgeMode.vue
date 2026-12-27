<script setup>
import { computed, ref } from 'vue'
import { formatTime, useSession } from '../../composables/useSession'
import { COVERS } from '../../game/covers'
import { messages } from '../../game/i18n'
import { missingFactor } from '../../game/questions'
import { SPRITES } from '../../game/sprites'
import { ROMAN } from '../../game/levels'
import SceneLayer from '../SceneLayer.vue'
import GameHeader from '../GameHeader.vue'
import Sprite from '../Sprite.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const GOAL = props.level.goal

const { paused, seconds, score, popup, after, hit, miss, finish } = useSession()
const used = new Set()
const question = ref(missingFactor(used, props.level.tables))
const scene = ref(null)
const jumps = ref(0)
const popped = ref([])
const solved = ref(false)
const scared = ref(false)

// La brujita avanza de la orilla de abajo a la de arriba.
const position = computed(() => ({ bottom: `${4 + (jumps.value / GOAL) * 72}%` }))

function choose(option) {
  if (paused.value || solved.value || popped.value.includes(option)) return
  if (option !== question.value.answer) {
    miss()
    popped.value.push(option)
    scared.value = true
    after(400, () => (scared.value = false))
    return
  }
  hit()
  solved.value = true
  jumps.value++
  scene.value.burst(0.5, 0.96 - (jumps.value / GOAL) * 0.72, { colors: ['#fff', '#9ee8ff', '#ffd54a'], speed: 200 })
  if (jumps.value === GOAL) return finish(emit)
  after(900, () => {
    question.value = missingFactor(used, props.level.tables)
    popped.value = []
    solved.value = false
  })
}
</script>

<template>
  <section class="screen minigame">
    <GameHeader v-model:paused="paused" :popup="popup" :title="`${messages().modes.bridge} · ${ROMAN[level.number - 1]}`" @menu="emit('menu')">
      <span>{{ messages().score }} <b>{{ score }}</b></span>
      <span>{{ messages().jump }} <b>{{ jumps }}/{{ GOAL }}</b></span>
      <span><b>{{ formatTime(seconds) }}</b></span>
    </GameHeader>

    <div class="plate stage" :style="{ backgroundImage: `url(${level.background})` }">
      <div class="river">
        <b v-for="n in 14" :key="n" class="fizz" :style="{ left: `${(n * 37) % 92}%`, '--size': `${6 + (n % 4) * 4}px`, animationDuration: `${3 + (n % 5)}s`, animationDelay: `${n * -0.7}s` }"></b>
        <i v-for="n in GOAL" :key="n" class="stone" :class="{ solid: n <= jumps }" :style="{ bottom: `${(n / GOAL) * 72}%` }"></i>
      </div>
      <span class="goal" aria-hidden="true">🌈</span>
      <div class="hero" :style="position">
        <!-- La clave reinicia el arco en cada salto. -->
        <div :key="jumps" :class="{ leap: jumps > 0 }">
          <Sprite
            :sprite="scared ? SPRITES.hellen.hurt : solved ? SPRITES.hellen.cheering : SPRITES.hellen.idle"
            :class="scared ? 'scared' : solved ? 'cheer' : 'idle'"
          />
        </div>
      </div>
      <div class="bunny" :style="position">
        <Sprite class="bob" :sprite="solved ? SPRITES.bunny.cheering : SPRITES.bunny.idle" />
      </div>
      <SceneLayer ref="scene" :world="level.id" />
    </div>

    <p class="task">{{ question.a }} × {{ solved ? question.answer : '?' }} = {{ question.product }}</p>

    <div class="answers">
      <button
        v-for="(option, i) in question.options"
        :key="`${question.a}-${question.product}-${option}`"
        type="button"
        class="book dealt"
        :class="{ dim: popped.includes(option), right: solved && option === question.answer }"
        :style="{ '--cover': COVERS[i], animationDelay: `${i * 80}ms` }"
        :disabled="popped.includes(option)"
        @click="choose(option)"
      >
        {{ option }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.river {
  position: absolute;
  inset: 0 25%;
  overflow: hidden;
  background:
    repeating-linear-gradient(175deg, #fff0 0 18px, #fff3 22px, #fff0 28px 40px),
    linear-gradient(#4aa8d8aa, #2b6fb0cc);
  background-size: 100% 200px, 100% 100%;
  animation: flow 4s linear infinite;
}

.stone {
  position: absolute;
  left: 50%;
  width: 60px;
  height: 18px;
  margin-left: -30px;
  border: 2px dashed #fff8;
  border-radius: 50%;
}

.stone.solid {
  border: 2px solid #fff;
  background: radial-gradient(circle at 35% 30%, #fff, #9ee8ff 60%, #5ab4e0);
  box-shadow: 0 0 10px #fff;
  animation: solidify 0.5s cubic-bezier(0.3, 1.8, 0.5, 1);
}

/* Onda en el agua alrededor de la piedra nueva. */
.stone.solid::after {
  content: '';
  position: absolute;
  inset: -4px;
  border: 2px solid #fff;
  border-radius: 50%;
  opacity: 0;
  animation: ripple 1.2s ease-out 2;
}

.fizz {
  position: absolute;
  bottom: -20px;
  width: var(--size);
  height: var(--size);
  border: 1px solid #fffa;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff, #fff2 60%);
  animation: rise linear infinite;
}

.goal {
  position: absolute;
  top: 4%;
  left: 50%;
  margin-left: -28px;
  font-size: 48px;
  animation: float 2s ease-in-out infinite;
}

.bunny {
  position: absolute;
  left: 16%;
  width: 48px;
  transition: bottom 0.8s ease-in-out;
}

.bunny .sprite {
  width: 100%;
}

.bob {
  animation: float 1.6s ease-in-out infinite;
}

.leap {
  animation: leap 0.6s ease-out;
}

@keyframes flow {
  to {
    background-position: 0 200px, 0 0;
  }
}

@keyframes rise {
  to {
    transform: translate(10px, -520px);
    opacity: 0;
  }
}

@keyframes solidify {
  from {
    transform: scale(0.2);
  }
}

@keyframes ripple {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: scale(2);
  }
}

@keyframes leap {
  50% {
    transform: translateY(-45px) rotate(-12deg) scale(1.15);
  }
}

.hero {
  position: absolute;
  left: 50%;
  width: 70px;
  margin-left: -35px;
  transition: bottom 0.5s cubic-bezier(0.3, 1.6, 0.5, 1);
}

.hero .sprite {
  width: 100%;
}
</style>
