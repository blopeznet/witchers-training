<script setup>
import { COVERS } from '../game/covers'
import { messages } from '../game/i18n'
import { LEVEL_COUNT } from '../game/levels'
import { profile } from '../game/profiles'
import { progress, saveFailed } from '../game/progress'
import { STICKERS } from '../game/stickers'

defineEmits(['select', 'settings', 'cover', 'album', 'profile'])

const MODES = [
  { id: 'towers', icon: '🏰' },
  { id: 'bridge', icon: '🫧' },
  { id: 'cauldron', icon: '🧪' },
  { id: 'chest', icon: '🧰' },
  { id: 'constellations', icon: '✨' },
  { id: 'balance', icon: '⚖️' },
  { id: 'scroll', icon: '📜' },
  { id: 'express', icon: '🍄' },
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
    <p v-if="saveFailed" class="note warning" role="alert">{{ messages().notSaved }}</p>
    <div class="mine">
      <button type="button" class="book" @click="$emit('profile')">
        <img v-if="profile.photo" :src="profile.photo" alt="" />
        <span v-else aria-hidden="true">🧙</span>
        {{ profile.name || messages().profile }}
      </button>
      <button type="button" class="book" :aria-label="messages().album" @click="$emit('album')">
        📖 {{ STICKERS.filter((s) => progress.stickers.includes(s.id)).length }}/{{ STICKERS.length }}
      </button>
    </div>
    <button
      v-for="(mode, i) in MODES"
      :key="mode.id"
      type="button"
      class="book card"
      :style="{ '--cover': COVERS[i % COVERS.length] }"
      @click="$emit('select', mode.id)"
    >
      <span class="icon" aria-hidden="true">{{ mode.icon }}</span>
      <span class="name">{{ messages().modes[mode.id] }}<small>{{ messages().about[mode.id] }}</small></span>
      <span class="stars">{{ summary(mode.id) }}</span>
    </button>
  </section>
</template>

<style scoped>
.hub {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-content: start;
  gap: 18px 14px;
  width: min(560px, 100%);
}

.bar,
.warning,
.mine {
  grid-column: 1 / -1;
}

.mine {
  display: flex;
  gap: 14px;
}

.mine .book {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 0;
  min-height: 52px;
  padding-block: 8px;
  font-size: 11px;
}

.mine img {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 12px 8px 12px 16px;
  text-align: center;
}

.icon {
  font-size: 30px;
}

.name {
  flex: 1;
  font-size: 10px;
  line-height: 1.6;
}

small {
  display: block;
  margin-top: 6px;
  font-size: 8px;
}

.stars {
  font-size: 10px;
  color: #ffe680;
}
</style>
