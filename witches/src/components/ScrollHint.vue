<script setup>
// Flecha que avisa de que la página (o el álbum) sigue por abajo; al tocarla, baja.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { messages } from '../game/i18n'

const MARGIN = 24

const more = ref(false)
let timer = 0

const scroller = () => document.querySelector('.album') ?? document.scrollingElement

function check() {
  const el = scroller()
  more.value = el.scrollHeight - el.scrollTop - el.clientHeight > MARGIN
}

const down = () => scroller().scrollBy({ top: window.innerHeight * 0.7, behavior: 'smooth' })

onMounted(() => {
  // El contenido cambia sin avisar (pistas, pegatinas, giro): se mira cada poco.
  timer = setInterval(check, 300)
  window.addEventListener('scroll', check, { capture: true, passive: true })
})
onBeforeUnmount(() => {
  clearInterval(timer)
  window.removeEventListener('scroll', check, { capture: true })
})
</script>

<template>
  <button v-show="more" type="button" class="more" :aria-label="messages().scrollDown" @click="down">▼</button>
</template>

<style scoped>
.more {
  position: fixed;
  bottom: max(10px, env(safe-area-inset-bottom));
  left: 50%;
  z-index: 40;
  width: 48px;
  height: 48px;
  margin-left: -24px;
  border: 3px solid #e8c36a;
  border-radius: 50%;
  background: #8b2f45;
  box-shadow: 0 4px 10px #000a;
  font: inherit;
  font-size: 18px;
  color: #fdf1d3;
  cursor: pointer;
  animation: nudge 1.2s ease-in-out infinite;
}

@keyframes nudge {
  50% {
    transform: translateY(-8px);
  }
}
</style>
