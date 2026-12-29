<script setup>
import { COVERS } from '../game/covers'
import { messages } from '../game/i18n'
import { LEVEL_COUNT, SUBJECTS } from '../game/levels'
import { profile } from '../game/profiles'
import { progress, saveFailed } from '../game/progress'
import { stickersOf } from '../game/stickers'

const props = defineProps({ subject: { type: String, required: true } })
defineEmits(['select', 'settings', 'worlds', 'story', 'album', 'profile'])

const ICONS = {
  towers: '🏰', bridge: '🫧', cauldron: '🧪', chest: '🧰', constellations: '✨', balance: '⚖️', scroll: '📜', express: '🍄',
  shelf: '🫖', bus: '🚌', clouds: '☁️', weather: '🌦️', hollow: '🪶', sounds: '🔤', family: '👪', simon: '🪄',
  route: '🛶', atlas: '🗺️', fauna: '🦔', herbarium: '🌿', water: '💧', chains: '🔗', time: '⏳', seasons: '🍂',
}
const modes = SUBJECTS[props.subject]
const stickers = stickersOf(props.subject)

function summary(id) {
  const stars = progress.modes[id].records.reduce((sum, r) => sum + (r?.stars ?? 0), 0)
  return `★ ${stars}/${LEVEL_COUNT * 3}`
}
</script>

<template>
  <section class="screen hub">
    <div class="bar">
      <button class="ribbon" type="button" :aria-label="messages().worldsTitle" @click="$emit('worlds')">↩</button>
      <h1 class="title">{{ messages().subjects[subject] }}</h1>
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
        📖 {{ stickers.filter((s) => progress.stickers.includes(s.id)).length }}/{{ stickers.length }}
      </button>
    </div>
    <button
      v-for="(id, i) in modes"
      :key="id"
      type="button"
      class="book card"
      :style="{ '--cover': COVERS[i % COVERS.length] }"
      @click="$emit('select', id)"
    >
      <span class="icon" aria-hidden="true">{{ ICONS[id] }}</span>
      <span class="name">{{ messages().modes[id] }}<small>{{ messages().about[id] }}</small></span>
      <span class="stars">{{ summary(id) }}</span>
    </button>
    <button type="button" class="book again" @click="$emit('story')">{{ messages().replayStory }}</button>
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
.mine,
.again {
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
