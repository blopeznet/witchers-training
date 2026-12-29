<script setup>
import { computed, ref } from 'vue'
import { messages } from '../game/i18n'
import { progress } from '../game/progress'
import { CATEGORIES, STICKERS } from '../game/stickers'
import Sprite from './Sprite.vue'

defineEmits(['close'])

const selected = ref(null)
const has = (id) => progress.stickers.includes(id)
const count = computed(() => STICKERS.filter((s) => has(s.id)).length)
</script>

<template>
  <div class="album" role="dialog" aria-modal="true" :aria-label="messages().album" @keydown.esc="$emit('close')">
    <section class="screen page">
      <div class="bar">
        <button class="ribbon" type="button" :aria-label="messages().close" autofocus @click="$emit('close')">↩</button>
        <h2 class="title">{{ messages().album }} {{ count }}/{{ STICKERS.length }}</h2>
      </div>

      <p class="note info" aria-live="polite">
        <template v-if="!selected">{{ messages().albumHelp }}</template>
        <template v-else-if="has(selected.id)">{{ messages().stickers[selected.name ?? selected.id] }}</template>
        <template v-else>🔒 {{ messages().hintsFor[selected.id] ?? messages().hints[selected.category] }}</template>
      </p>

      <template v-for="(categories, subject) in CATEGORIES" :key="subject">
      <h2 class="title">{{ messages().subjects[subject] }}</h2>
      <template v-for="category in categories" :key="category">
        <h3>{{ messages().categories[category] }}</h3>
        <div class="grid">
          <button
            v-for="item in STICKERS.filter((s) => s.category === category)"
            :key="item.id"
            type="button"
            :class="{ locked: !has(item.id), chosen: selected?.id === item.id }"
            :aria-label="has(item.id) ? messages().stickers[item.name ?? item.id] : messages().locked"
            @click="selected = item"
          >
            <Sprite :sprite="item.sprite" />
          </button>
        </div>
      </template>
      </template>
    </section>
  </div>
</template>

<style scoped>
.album {
  position: fixed;
  inset: 0;
  z-index: 30;
  overflow: auto;
  padding: 14px;
  background: #170c28ee;
}

.page {
  gap: 12px;
  width: min(600px, 100%);
  margin: 0 auto;
}

.info {
  display: grid;
  place-items: center;
  width: 100%;
  min-height: 74px;
  padding: 10px;
}

h3 {
  margin: 0;
  font-size: 11px;
  color: #8b2f45;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(64px, 1fr));
  gap: 8px;
  width: 100%;
}

.grid button {
  display: grid;
  place-items: center;
  height: 84px;
  padding: 6px;
  border: 2px dashed #a9772f;
  border-radius: 8px;
  background: #fbeacb;
  cursor: pointer;
}

.grid .chosen {
  border-style: solid;
  background: #ffe68099;
}

/* Cabe en el hueco sin deformarse, sea ancha o alta. */
.sprite {
  width: min(100%, calc(68px * var(--ratio)));
}

.locked .sprite {
  filter: brightness(0) opacity(0.35);
}
</style>
