<script setup>
import { computed } from 'vue'
import { formatTime } from '../composables/useSession'
import { messages } from '../game/i18n'
import { LEVEL_COUNT } from '../game/levels'
import { shareResult } from '../game/share'
import { SPRITES } from '../game/sprites'
import Sprite from './Sprite.vue'

const props = defineProps({
  mode: { type: String, required: true },
  level: { type: Object, required: true },
  // seconds, score, bestCombo, stars
  result: { type: Object, required: true },
})
defineEmits(['repeat', 'next', 'menu'])

const name = computed(() => messages().worlds[props.level.id])
const hasNext = computed(() => props.level.number < LEVEL_COUNT)
const heading = computed(() => (props.mode === 'towers' && !hasNext.value ? messages().home : messages().cleared))

function share() {
  shareResult({
    background: props.level.background,
    title: name.value,
    stars: props.result.stars,
    lines: [
      `${messages().time} ${formatTime(props.result.seconds)}`,
      `${messages().bestCombo} x${props.result.bestCombo}`,
      `${messages().score} ${props.result.score}`,
    ],
  })
}
</script>

<template>
  <section class="screen result">
    <h1 class="title">{{ heading }}</h1>
    <p>{{ name }}</p>
    <p class="stars" :aria-label="`${result.stars}/3`">{{ '★'.repeat(result.stars).padEnd(3, '☆') }}</p>
    <div class="plate cast" :style="{ backgroundImage: `url(${level.background})` }">
      <Sprite class="cheer" :sprite="SPRITES.hellen.cheering" />
      <Sprite class="cheer" :sprite="SPRITES.dawn.cheering" />
      <Sprite class="cheer" :sprite="SPRITES.bunny.cheering" />
    </div>
    <dl class="note">
      <dt>{{ messages().time }}</dt>
      <dd>{{ formatTime(result.seconds) }}</dd>
      <dt>{{ messages().score }}</dt>
      <dd>{{ result.score }}</dd>
      <dt>{{ messages().bestCombo }}</dt>
      <dd>x{{ result.bestCombo }}</dd>
    </dl>
    <button class="book share" type="button" @click="share">{{ messages().share }}</button>
    <div class="actions">
      <button class="book" type="button" @click="$emit('repeat')">{{ messages().repeat }}</button>
      <button v-if="hasNext" class="book" type="button" @click="$emit('next')">{{ messages().next }}</button>
      <button class="book" type="button" @click="$emit('menu')">{{ messages().menu }}</button>
    </div>
  </section>
</template>

<style scoped>
.result {
  justify-content: center;
  gap: 18px;
  width: min(600px, 100%);
}

p {
  margin: 0;
  font-size: 10px;
}

.stars {
  font-size: 40px;
  color: #b7791f;
}

.cast {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 100%;
  padding: 30px 12px 16px;
  gap: 12px;
}

.cast .sprite {
  width: clamp(70px, 20vw, 130px);
}

h1.title {
  flex: none;
}

dl {
  display: grid;
  grid-template-columns: auto auto;
  gap: 6px 24px;
  text-align: left;
}

dd {
  margin: 0;
  text-align: right;
}

.share,
.actions {
  width: min(420px, 100%);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 18px;
}

.actions button {
  flex: 1 1 40%;
}
</style>
