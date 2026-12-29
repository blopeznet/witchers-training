<script setup>
import { COVERS } from '../game/covers'
import { messages } from '../game/i18n'
import { buildLevel, ROMAN, subjectOf } from '../game/levels'
import { progress } from '../game/progress'

const props = defineProps({
  mode: { type: String, required: true },
  // Un mundo por nivel, sorteado para esta visita.
  worlds: { type: Array, required: true },
})
defineEmits(['select', 'menu'])

const levels = props.worlds.map((world, i) => buildLevel(props.mode, i + 1, world))

function goal(level) {
  if (subjectOf(props.mode) === 'english') return messages().rounds(level.goal)
  if (props.mode === 'cauldron') return messages().upTo(level.max)
  return `${props.mode === 'chest' ? messages().multiples : messages().tables} ${level.label}`
}
</script>

<template>
  <section class="screen levels">
    <div class="bar">
      <button class="ribbon" type="button" :aria-label="messages().menu" @click="$emit('menu')">🏠</button>
      <h1 class="title">{{ messages().modes[mode] }}</h1>
    </div>
    <button
      v-for="(level, i) in levels"
      :key="level.number"
      type="button"
      class="book entry"
      :style="{ '--cover': COVERS[i % COVERS.length] }"
      :disabled="level.number > progress.modes[mode].unlocked"
      @click="$emit('select', level.number)"
    >
      <img :src="level.background" alt="" />
      <span class="name">
        {{ ROMAN[i] }} · {{ messages().worlds[level.id] }}
        <small>{{ goal(level) }}</small>
      </span>
      <span class="stars">
        <template v-if="level.number > progress.modes[mode].unlocked">🔒</template>
        <template v-else>{{ '★'.repeat(progress.modes[mode].records[i]?.stars ?? 0).padEnd(3, '☆') }}</template>
      </span>
    </button>
  </section>
</template>

<style scoped>
.levels {
  gap: 18px;
  width: min(520px, 100%);
}

.entry {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 92px;
  padding-right: 10px;
  font-size: 10px;
  text-align: left;
}

img {
  flex: none;
  width: 62px;
  height: 62px;
  object-fit: cover;
  border: 2px solid #e8c36a;
}

.name {
  flex: 1;
  min-width: 0;
}

small {
  display: block;
  font-size: 8px;
}

.stars {
  white-space: nowrap;
  font-size: 14px;
  color: #ffe680;
}
</style>
