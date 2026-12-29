<script setup>
// Página común de Inglés y Medio: marcador, consigna escrita (con traducción) y escenario.
import { computed, ref, watch } from 'vue'
import { formatTime } from '../../composables/useSession'
import { locale, messages } from '../../game/i18n'
import { ROMAN } from '../../game/levels'
import { settings } from '../../game/settings'
import GameHeader from '../GameHeader.vue'
import SceneLayer from '../SceneLayer.vue'

const props = defineProps({
  mode: { type: String, required: true },
  level: { type: Object, required: true },
  quiz: { type: Object, required: true },
  // Consigna, su idioma y, en Inglés, su traducción.
  lang: { type: String, default: 'en' },
  say: { type: String, required: true },
  es: { type: String, default: '' },
})
const emit = defineEmits(['menu'])

const { paused, popup, score, solved, seconds, fails, turn } = props.quiz
const scene = ref(null)
const asked = ref(false)
// La traducción sale al pedirla o tras un fallo.
const translated = computed(() => locale.value === 'es' && (asked.value || fails.value > 0))

watch(turn, () => (asked.value = false))
watch(solved, () => scene.value?.burst(0.5, 0.4, { count: 60, speed: 260 }))
</script>

<template>
  <section class="screen minigame">
    <GameHeader v-model:paused="paused" :popup="popup" :title="`${messages().modes[mode]} · ${ROMAN[level.number - 1]}`" @menu="emit('menu')">
      <span>{{ messages().score }} <b>{{ score }}</b></span>
      <span>{{ messages().round }} <b>{{ solved }}/{{ level.goal }}</b></span>
      <span v-if="!settings.story"><b>{{ formatTime(seconds) }}</b></span>
    </GameHeader>

    <div aria-live="polite">
      <p class="task" :lang="lang">{{ say }}</p>
      <p v-if="translated && es" class="translation" lang="es">{{ es }}</p>
      <button v-else-if="locale === 'es' && es" type="button" class="ask" @click="asked = true">{{ messages().translate }}</button>
    </div>

    <div class="plate stage" :style="{ backgroundImage: `url(${level.background})` }">
      <div class="board"><slot /></div>
      <SceneLayer ref="scene" :world="level.id" />
    </div>

    <div class="controls"><slot name="controls" /></div>
  </section>
</template>

<style scoped>
.translation {
  margin: 6px 0 0;
  font-size: 10px;
  line-height: 1.6;
  color: #6b4423;
}

.ask {
  min-height: 32px;
  margin-top: 4px;
  border: 2px dashed #a9772f;
  border-radius: 6px;
  background: none;
  font: inherit;
  font-size: 9px;
  color: #6b4423;
  cursor: pointer;
}

.stage {
  display: flex;
}

/* Por encima del ambiente; si no cabe, se desplaza. */
.board {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: safe center;
  gap: 10px;
  overflow: auto;
  padding: 12px 6px;
}

.controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
  width: 100%;
  padding-bottom: 6px;
}
</style>
