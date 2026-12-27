<script setup>
import { computed, ref } from 'vue'
import { formatTime, useSession } from '../../composables/useSession'
import { fly } from '../../game/fly'
import { COVERS } from '../../game/covers'
import { messages } from '../../game/i18n'
import { createSeal } from '../../game/questions'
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
const seal = ref(createSeal(used, props.level.tables))
const scene = ref(null)
const chest = ref(null)
const opened = ref(0)
const found = ref([])
const wrong = ref(null)

const open = computed(() => found.value.length === seal.value.hits)

function touch(gem, event) {
  if (paused.value || open.value || found.value.includes(gem)) return
  if (gem % seal.value.n !== 0) {
    miss()
    wrong.value = gem
    after(500, () => (wrong.value = null))
    return
  }
  hit()
  fly(event.currentTarget, chest.value)
  found.value.push(gem)
  if (!open.value) return
  opened.value++
  scene.value.burst(0.5, 0.95, { count: 90, speed: 420 })
  if (opened.value === GOAL) return finish(emit)
  after(1100, () => {
    seal.value = createSeal(used, props.level.tables)
    found.value = []
  })
}
</script>

<template>
  <section class="screen minigame">
    <GameHeader v-model:paused="paused" :popup="popup" :title="`${messages().modes.chest} · ${ROMAN[level.number - 1]}`" @menu="emit('menu')">
      <span>{{ messages().score }} <b>{{ score }}</b></span>
      <span>{{ messages().chestCount }} <b>{{ opened }}/{{ GOAL }}</b></span>
      <span><b>{{ formatTime(seconds) }}</b></span>
    </GameHeader>

    <p class="task">{{ messages().seal(seal.n, opened % 2) }}</p>

    <div class="plate stage" :style="{ backgroundImage: `url(${level.background})` }">
      <div class="grid">
        <button
          v-for="(gem, i) in seal.gems"
          :key="`${opened}-${seal.n}-${gem}`"
          type="button"
          class="book gem dealt"
          :class="{ found: found.includes(gem), scared: wrong === gem }"
          :style="{ '--cover': COVERS[i % COVERS.length], animationDelay: `${i * 60}ms` }"
          @click="touch(gem, $event)"
        >
          {{ gem }}
        </button>
      </div>
      <SceneLayer ref="scene" :world="level.id" />
    </div>

    <div class="guardians">
      <Sprite :class="open ? 'cheer' : 'idle'" :sprite="open ? SPRITES.hellen.cheering : SPRITES.hellen.idle" />
      <div ref="chest" class="treasure" :class="{ opened: open, denied: wrong !== null }">
        <span class="rays" aria-hidden="true"></span>
        <!-- La clave repite el brinco con cada acierto. -->
        <svg :key="found.length" viewBox="0 0 100 80" :class="{ bump: found.length && !open }" aria-hidden="true">
          <g class="lid">
            <path d="M8 38 Q8 8 50 8 Q92 8 92 38 Z" fill="#9a5a24" stroke="#2b1208" stroke-width="3" />
            <path d="M28 11 V38 M72 11 V38" stroke="#e8c36a" stroke-width="6" />
          </g>
          <rect x="8" y="38" width="84" height="38" rx="3" fill="#7a4418" stroke="#2b1208" stroke-width="3" />
          <path d="M28 40 V74 M72 40 V74" stroke="#e8c36a" stroke-width="6" />
          <circle cx="50" cy="48" r="8" fill="#ffd54a" stroke="#2b1208" stroke-width="3" />
        </svg>
        <p aria-live="polite">{{ open ? messages().unsealed : `${found.length}/${seal.hits}` }}</p>
      </div>
      <Sprite :class="open ? 'cheer' : 'idle'" :sprite="open ? SPRITES.dawn.cheering : SPRITES.dawn.idle" />
    </div>
  </section>
</template>

<style scoped>
.stage {
  display: flex;
  align-items: center;
  justify-content: center;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  width: min(360px, 90%);
}

.gem {
  min-width: 0;
  min-height: 88px;
  padding: 8px 4px 8px 12px;
  font-size: clamp(22px, 7vw, 30px);
}

.gem.found {
  box-shadow: 0 0 20px 8px #ffd54a;
  transform: rotate(360deg) scale(0);
  opacity: 0;
  transition:
    transform 0.6s 0.2s,
    opacity 0.6s 0.2s,
    box-shadow 0.2s;
}

.guardians {
  display: flex;
  align-items: flex-end;
  gap: 20px;
}

.guardians .sprite {
  width: 60px;
}

.treasure {
  position: relative;
  width: 110px;
}

.treasure svg {
  position: relative;
  display: block;
  width: 100%;
  overflow: visible;
}

.treasure p {
  margin: 4px 0 0;
  font-size: 10px;
}

.lid {
  transform-origin: 8px 38px;
  transition: transform 0.45s cubic-bezier(0.3, 1.8, 0.5, 1);
}

.opened .lid {
  transform: rotate(-42deg);
}

.rays {
  position: absolute;
  top: -40px;
  left: -15px;
  width: 140px;
  height: 140px;
  border-radius: 50%;
  background: repeating-conic-gradient(#ffd54acc 0 12deg, #0000 0 30deg);
  mask-image: radial-gradient(#000 20%, #0000 70%);
  opacity: 0;
  transition: opacity 0.3s;
}

.opened .rays {
  opacity: 1;
  animation: spin 4s linear infinite;
}

.bump {
  animation: bump 0.4s 0.5s;
}

.denied {
  animation: shake 0.4s;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes bump {
  40% {
    transform: translateY(-14px) scale(1.1, 0.9);
  }
}
</style>
