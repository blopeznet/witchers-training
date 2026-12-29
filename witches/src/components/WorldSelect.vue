<script setup>
// Selector de asignaturas: se puede volver a cualquiera cuando se quiera.
import { COVERS } from '../game/covers'
import { messages } from '../game/i18n'
import { LEVEL_COUNT, SUBJECTS, WORLDS } from '../game/levels'
import { progress } from '../game/progress'
import { stickersOf } from '../game/stickers'

defineEmits(['select', 'cover'])

const stars = (id) =>
  SUBJECTS[id].reduce((sum, mode) => sum + progress.modes[mode].records.reduce((n, r) => n + (r?.stars ?? 0), 0), 0)
const stickers = (id) => stickersOf(id).filter((s) => progress.stickers.includes(s.id)).length
</script>

<template>
  <section class="screen select">
    <div class="bar">
      <button class="ribbon" type="button" :aria-label="messages().cover" @click="$emit('cover')">↩</button>
      <h1 class="title">{{ messages().worldsTitle }}</h1>
    </div>
    <button
      v-for="(modes, id, i) in SUBJECTS"
      :key="id"
      type="button"
      class="book realm"
      :style="{ '--cover': COVERS[i + 1] }"
      @click="$emit('select', id)"
    >
      <span class="plate art" :style="{ backgroundImage: `url(${WORLDS[id][0].background})` }"></span>
      <span>{{ messages().subjects[id] }}</span>
      <small>★ {{ stars(id) }}/{{ modes.length * LEVEL_COUNT * 3 }} · 📖 {{ stickers(id) }}/{{ stickersOf(id).length }}</small>
    </button>
  </section>
</template>

<style scoped>
.select {
  gap: 24px;
  width: min(520px, 100%);
}

.realm {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.art {
  width: 90%;
  height: clamp(90px, 22dvh, 170px);
}

small {
  font-size: 9px;
  color: #ffe680;
}
</style>
