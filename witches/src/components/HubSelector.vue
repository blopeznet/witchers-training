<script setup>
import { COVERS } from '../game/covers'
import { messages } from '../game/i18n'
import { LEVEL_COUNT } from '../game/levels'
import { progress } from '../game/progress'

defineEmits(['select', 'settings', 'cover'])

const MODES = [
  { id: 'towers', icon: '🏰' },
  { id: 'bridge', icon: '🫧' },
  { id: 'cauldron', icon: '🧪' },
  { id: 'chest', icon: '🧰' },
]

function summary(id) {
  const stars = progress.modes[id].records.reduce((sum, r) => sum + (r?.stars ?? 0), 0)
  return `★ ${stars}/${LEVEL_COUNT * 3}`
}
</script>

<template>
  <section class="screen hub">
    <div class="bar">
      <button class="ribbon" type="button" :aria-label="messages().cover" @click="$emit('cover')">↩</button>
      <h1 class="title">{{ messages().map }}</h1>
      <button class="ribbon" type="button" :aria-label="messages().settings" @click="$emit('settings')">⚙️</button>
    </div>
    <button
      v-for="(mode, i) in MODES"
      :key="mode.id"
      type="button"
      class="book card"
      :style="{ '--cover': COVERS[i] }"
      @click="$emit('select', mode.id)"
    >
      <span class="icon" aria-hidden="true">{{ mode.icon }}</span>
      <span class="name">{{ messages().modes[mode.id] }}<small>{{ messages().about[mode.id] }}</small></span>
      <span class="stars">{{ summary(mode.id) }}</span>
    </button>
  </section>
</template>

<style scoped>
.card {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  min-height: 96px;
  text-align: left;
}

.hub {
  gap: 20px;
  width: min(520px, 100%);
}

.icon {
  font-size: 40px;
}

.name {
  flex: 1;
  font-size: 13px;
  line-height: 1.6;
}

small {
  display: block;
  margin-top: 6px;
  font-size: 9px;
}

.stars {
  font-size: 11px;
  color: #ffe680;
}
</style>
