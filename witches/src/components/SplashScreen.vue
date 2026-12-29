<script setup>
import { computed } from 'vue'
import { LANGUAGES, locale, messages, setLocale } from '../game/i18n'
import { progress } from '../game/progress'
import { BACKGROUND, SPRITES } from '../game/sprites'
import Sprite from './Sprite.vue'

const props = defineProps({ tale: { type: String, default: 'intro' } })
const emit = defineEmits(['start'])

// Los dibujos de cada página; el texto está en game/i18n.js.
const STORIES = {
  intro: [
    [SPRITES.hellen.casting, SPRITES.dawn.idle],
    [SPRITES.lost, SPRITES.smoke, SPRITES.dawn.hurt],
    [SPRITES.bunny.casting, SPRITES.duo],
  ],
  math: [
    [SPRITES.hellen.casting, SPRITES.bunny.idle, SPRITES.dawn.cheering],
    [SPRITES.bunny.casting, SPRITES.duo],
    [SPRITES.hug, SPRITES.bunny.cheering],
  ],
  science: [
    [SPRITES.bunny.casting, SPRITES.hellen.idle],
    [SPRITES.dawn.cheering, SPRITES.bunny.idle],
    [SPRITES.duo, SPRITES.bunny.cheering],
  ],
  english: [
    [SPRITES.lost, SPRITES.bunny.idle],
    [SPRITES.hellen.casting, SPRITES.dawn.idle],
    [SPRITES.duo, SPRITES.bunny.cheering],
  ],
}
const pages = computed(() => STORIES[props.tale])

// -1 es la portada
const page = defineModel('page', { type: Number, required: true })

function next() {
  // La historia solo sale sola la primera vez; luego se repite desde los ajustes.
  if (page.value < 0 && progress.storySeen) emit('start')
  else if (page.value === pages.value.length - 1) emit('start')
  else page.value++
}
</script>

<template>
  <section class="screen splash">
    <template v-if="page < 0">
      <div class="languages">
        <button
          v-for="(label, code) in LANGUAGES"
          :key="code"
          type="button"
          class="book"
          :lang="code"
          :aria-pressed="locale === code"
          @click="setLocale(code)"
        >
          {{ label }}
        </button>
      </div>
      <h1 class="title">Witchers<br />Training</h1>
      <div class="plate art" :style="{ backgroundImage: `url(${BACKGROUND})` }">
        <Sprite class="hero" :sprite="SPRITES.duo" />
      </div>
      <button class="book wide" type="button" @click="next">
        {{ messages().start }}
      </button>
    </template>

    <template v-else>
      <div class="plate art cast" :style="{ backgroundImage: `url(${BACKGROUND})` }">
        <Sprite v-for="(sprite, i) in pages[page]" :key="`${page}-${i}`" :sprite="sprite" />
      </div>
      <p class="note story" aria-live="polite">{{ messages().tales[tale][page] }}</p>
      <div class="actions">
        <button class="book wide" type="button" @click="next">
          {{ page === pages.length - 1 ? messages().play : messages().next }}
        </button>
        <button class="book wide" aria-pressed="false" type="button" @click="emit('start')">{{ messages().skip }}</button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.splash {
  justify-content: space-evenly;
  gap: 16px;
}

.art {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: min(620px, 100%);
  min-height: 240px;
  padding: 20px 12px;
}

h1.title {
  flex: none;
  font-size: clamp(28px, 7vw, 56px);
}

.story {
  max-width: 620px;
}

.languages {
  display: flex;
  gap: 18px;
}

.hero {
  width: min(280px, 60%);
}

.cast {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 12px;
}

.cast .sprite {
  width: clamp(80px, 22vw, 170px);
}

.actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  width: 100%;
}
</style>
