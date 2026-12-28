<script setup>
import { watch } from 'vue'
import { backInGame } from '../game/backButton'
import { messages } from '../game/i18n'

defineProps({
  title: { type: String, required: true },
  popup: { type: Object, default: null },
})
// Con la confirmación abierta, la partida queda en pausa.
const paused = defineModel('paused', { type: Boolean, required: true })
defineEmits(['menu'])
watch(backInGame, () => (paused.value = !paused.value))
</script>

<template>
  <header class="hud">
    <div class="bar">
      <button class="ribbon" type="button" :aria-label="messages().menu" @click="paused = true">🏠</button>
      <p class="title">{{ title }}</p>
    </div>
    <div class="stats"><slot /></div>
    <span v-if="popup" :key="popup.id" class="pop" aria-hidden="true">{{ popup.text }}</span>
  </header>

  <div v-if="paused" class="confirm" role="alertdialog" :aria-label="messages().backToMap">
    <div class="note">
      <p>{{ messages().backToMap }}</p>
      <button class="book" type="button" @click="$emit('menu')">{{ messages().yes }}</button>
      <button class="book" type="button" @click="paused = false">{{ messages().no }}</button>
    </div>
  </div>
</template>

<style scoped>
.hud {
  position: relative;
  width: 100%;
  padding: 0 6px 6px;
  border-bottom: 3px double #a9772f;
  color: #4a2c17;
}

.stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: clamp(9px, 2.6vw, 12px);
}

.pop {
  position: absolute;
  top: 100%;
  left: 50%;
  z-index: 3;
  white-space: nowrap;
  font-size: 16px;
  color: #ffd84a;
  text-shadow: 2px 2px 0 #4a2a7a, -2px -2px 0 #4a2a7a;
  pointer-events: none;
  animation: pop-up 1s ease-out forwards;
}

.confirm {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: grid;
  place-items: center;
  background: #170c28aa;
}

.title {
  font-size: clamp(10px, 2.8vw, 14px);
}

.confirm .note {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 18px;
  max-width: 90%;
}

.confirm .book {
  min-width: 100px;
}

.confirm p {
  width: 100%;
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
}
</style>
