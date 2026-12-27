<script setup>
import { messages } from '../game/i18n'
import { SPRITES } from '../game/sprites'
import Sprite from './Sprite.vue'

defineProps({
  level: { type: Object, required: true },
  total: { type: Number, required: true },
  // Acumulado de la partida: seconds, score, bestCombo
  stats: { type: Object, required: true },
})
defineEmits(['next', 'again', 'home'])

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}
</script>

<template>
  <section class="screen victory">
    <h1>{{ level.number === total ? messages().home : messages().cleared }}</h1>
    <p>{{ level.number }}/{{ total }} · {{ messages().worlds[level.id] }}</p>
    <div class="plate cast" :style="{ backgroundImage: `url(${level.background})` }">
      <Sprite :sprite="SPRITES.hellen.cheering" />
      <Sprite :sprite="SPRITES.dawn.cheering" />
      <Sprite :sprite="SPRITES.bunny.cheering" />
    </div>
    <dl>
      <dt>{{ messages().time }}</dt>
      <dd>{{ formatTime(stats.seconds) }}</dd>
      <dt>{{ messages().score }}</dt>
      <dd>{{ stats.score }}</dd>
      <dt>{{ messages().bestCombo }}</dt>
      <dd>x{{ stats.bestCombo }}</dd>
    </dl>
    <button v-if="level.number < total" class="arcade" type="button" @click="$emit('next')">
      {{ messages().nextWorld }}
    </button>
    <button v-else class="arcade" type="button" @click="$emit('again')">{{ messages().newRun }}</button>
    <button class="arcade" type="button" @click="$emit('home')">{{ messages().cover }}</button>
  </section>
</template>

<style scoped>
.victory {
  justify-content: center;
  gap: 20px;
}

p {
  margin: 0;
  font-size: 10px;
}

h1 {
  margin: 0;
  font-size: clamp(20px, 5vw, 38px);
  color: #ffd84a;
  text-shadow: 3px 3px 0 #4a2a7a, -2px -2px 0 #4a2a7a, 2px -2px 0 #4a2a7a;
}

.cast {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: min(620px, 100%);
  padding: 30px 12px 16px;
  gap: 12px;
}

.cast .sprite {
  width: clamp(80px, 20vw, 150px);
}

dl {
  display: grid;
  grid-template-columns: auto auto;
  gap: 10px 24px;
  margin: 0;
  padding: 18px 24px;
  background: #fbeacb;
  border: 4px solid #4a2a7a;
  text-align: left;
  font-size: 13px;
}

dd {
  margin: 0;
  text-align: right;
}
</style>
