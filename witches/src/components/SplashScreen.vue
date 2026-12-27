<script setup>
import { BACKGROUND, SPRITES } from '../game/sprites'
import Sprite from './Sprite.vue'

const emit = defineEmits(['start'])

const STORY = [
  {
    sprites: [SPRITES.hellen.casting, SPRITES.dawn.idle],
    text: 'Hellen, una brujita de 8 años, practicaba un hechizo nuevo junto a su hermanita Dawn...',
  },
  {
    sprites: [SPRITES.lost, SPRITES.smoke, SPRITES.dawn.hurt],
    text: '¡PUF! El hechizo salió mal. Las dos, y su conejo mágico de peluche, aparecieron en un mundo desconocido.',
  },
  {
    sprites: [SPRITES.bunny.casting, SPRITES.duo],
    text: 'Para volver a casa hay que construir una torre mágica en cada reino. ¡Cada multiplicación correcta añade un piso!',
  },
  {
    sprites: [SPRITES.hug, SPRITES.bunny.cheering],
    text: 'Once reinos os esperan, cada vez en un orden distinto y cada vez más difíciles. ¡El último es el Camino del Arcoíris!',
  },
]

// -1 es la portada
const page = defineModel('page', { type: Number, required: true })

function next() {
  if (page.value === STORY.length - 1) emit('start')
  else page.value++
}
</script>

<template>
  <section class="screen splash">
    <template v-if="page < 0">
      <h1>Witchers<br />Training</h1>
      <div class="plate art" :style="{ backgroundImage: `url(${BACKGROUND})` }">
        <Sprite class="hero" :sprite="SPRITES.duo" />
      </div>
      <button class="arcade" type="button" @click="next">Pulsa para empezar</button>
    </template>

    <template v-else>
      <div class="plate art cast" :style="{ backgroundImage: `url(${BACKGROUND})` }">
        <Sprite v-for="(sprite, i) in STORY[page].sprites" :key="`${page}-${i}`" :sprite="sprite" />
      </div>
      <p class="story" aria-live="polite">{{ STORY[page].text }}</p>
      <div class="actions">
        <button class="arcade" type="button" @click="next">
          {{ page === STORY.length - 1 ? '¡Jugar!' : 'Siguiente' }}
        </button>
        <button class="skip" type="button" @click="emit('start')">Saltar historia</button>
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

h1 {
  margin: 0;
  font-size: clamp(28px, 7vw, 56px);
  line-height: 1.3;
  color: #ffd84a;
  text-shadow: 4px 4px 0 #4a2a7a, -2px -2px 0 #4a2a7a, 2px -2px 0 #4a2a7a;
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

.story {
  max-width: 620px;
  margin: 0;
  padding: 20px;
  background: #fbeacb;
  border: 4px solid #4a2a7a;
  font-size: clamp(11px, 2.4vw, 15px);
  line-height: 1.9;
}

.actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

/* Marcapáginas de tela. */
.skip {
  border: 0;
  background: #8b2f45;
  padding: 8px 12px 16px;
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 70%, 0 100%);
  font: inherit;
  font-size: 9px;
  color: #fdf1d3;
  cursor: pointer;
}
</style>
