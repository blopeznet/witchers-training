<script setup>
import { computed, ref } from 'vue'
import { formatTime, useSession } from '../../composables/useSession'
import { messages } from '../../game/i18n'
import { ROMAN } from '../../game/levels'
import { missOp } from '../../game/progress'
import { getBalancePair } from '../../game/questions'
import { settings } from '../../game/settings'
import { SPRITES } from '../../game/sprites'
import GameHeader from '../GameHeader.vue'
import HintBox from '../HintBox.vue'
import SceneLayer from '../SceneLayer.vue'
import Sprite from '../Sprite.vue'

const props = defineProps({ level: { type: Object, required: true } })
const emit = defineEmits(['clear', 'menu'])

const GOAL = props.level.goal

const { paused, seconds, score, popup, after, hit, miss, finish } = useSession()
const used = new Set()
const round = ref(getBalancePair(used, props.level.tables))
const made = ref(0)
const picked = ref(null)
const fails = ref(0)
const asked = ref(0)
const scene = ref(null)

const solved = computed(() => picked.value?.value === round.value.value)
// Con el plato derecho vacío gana el izquierdo.
const tilt = computed(() => {
  if (solved.value) return 'even'
  return picked.value && picked.value.value > round.value.value ? 'right' : 'left'
})

function choose(option) {
  if (paused.value || picked.value) return
  picked.value = option
  if (!solved.value) {
    miss()
    fails.value++
    missOp(round.value.a, round.value.b)
    after(1100, () => (picked.value = null))
    return
  }
  hit()
  made.value++
  scene.value.burst(0.5, 0.5, { count: 60, colors: ['#fff', '#ffe680', '#ffd54a'], speed: 260 })
  if (made.value === GOAL) return finish(emit)
  after(1400, () => {
    round.value = getBalancePair(used, props.level.tables)
    picked.value = null
    fails.value = 0
    asked.value = 0
  })
}
</script>

<template>
  <section class="screen minigame">
    <GameHeader v-model:paused="paused" :popup="popup" :title="`${messages().modes.balance} · ${ROMAN[level.number - 1]}`" @menu="emit('menu')">
      <span>{{ messages().score }} <b>{{ score }}</b></span>
      <span>{{ messages().round }} <b>{{ made }}/{{ GOAL }}</b></span>
      <span v-if="!settings.story"><b>{{ formatTime(seconds) }}</b></span>
    </GameHeader>

    <p class="task">{{ messages().balance }}</p>

    <div class="plate stage" :style="{ backgroundImage: `url(${level.background})` }">
      <div class="weigh" :class="[tilt, { gold: solved }]">
        <Sprite class="scale" :sprite="SPRITES.scale[tilt]" />
        <b class="pan a">{{ round.a }}×{{ round.b }}</b>
        <b class="pan b">{{ picked ? `${picked.a}×${picked.b}` : '?' }}</b>
      </div>
      <SceneLayer ref="scene" :world="level.id" />
    </div>

    <div class="shelf">
      <button
        v-for="(option, i) in round.options"
        :key="`${made}-${option.a}-${option.b}`"
        type="button"
        class="book potion dealt"
        :class="{ beacon: asked > 1 && option.value === round.value }"
        :style="{ '--cover': ['#3f7d4e', '#9a6418', '#356a9c'][i], animationDelay: `${i * 80}ms` }"
        @click="choose(option)"
      >
        <Sprite :sprite="SPRITES.potions[i]" />
        {{ option.a }}×{{ option.b }}
      </button>
    </div>

    <HintBox v-model:asked="asked" :times="round.a" :addend="round.b" :fails="solved ? 0 : fails" />
  </section>
</template>

<style scoped>
.stage {
  display: flex;
  align-items: center;
  justify-content: center;
}

.weigh {
  position: relative;
  z-index: 1;
  width: min(330px, 92%);
}

.scale {
  display: block;
  width: 100%;
}

.gold .scale {
  filter: drop-shadow(0 0 14px #ffd54a) brightness(1.2);
}

/* Etiquetas colgadas de los platillos; suben y bajan con la balanza. */
.pan {
  position: absolute;
  top: 66%;
  width: 34%;
  padding: 5px 0;
  border: 2px solid #4a2c17;
  background: #fbeacb;
  font-size: 14px;
  transition: top 0.3s;
}

.a {
  left: 0;
}

.b {
  right: 0;
}

.left .a,
.right .b {
  top: 76%;
}

.left .b,
.right .a {
  top: 56%;
}

.shelf {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  width: 100%;
  padding-right: 6px;
}

.potion {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: 8px 4px 8px 12px;
  font-size: 13px;
}

.potion .sprite {
  width: 34px;
}

.beacon {
  outline: 4px dashed #2b6fb0;
}
</style>
