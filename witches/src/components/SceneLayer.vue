<script setup>
// Ambiente animado del mundo y chispas sobre la lámina de un minijuego.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createEffects } from '../game/effects'
import { createScenery } from '../game/scenery'
import { calm } from '../game/settings'

const props = defineProps({ world: { type: String, required: true } })

const canvas = ref(null)
const effects = createEffects()
const scenery = createScenery(props.world, (...args) => effects.glow(canvas.value.getContext('2d'), ...args))
let frame = 0

// 30 fps bastan para el ambiente y alivian el móvil.
let drawn = 0

function render(now) {
  if (now - drawn < 32) {
    frame = requestAnimationFrame(render)
    return
  }
  drawn = now
  const { clientWidth: width, clientHeight: height } = canvas.value
  if (canvas.value.width !== width) canvas.value.width = width
  if (canvas.value.height !== height) canvas.value.height = height
  if (width && height) {
    const ctx = canvas.value.getContext('2d')
    ctx.clearRect(0, 0, width, height)
    scenery.back(ctx, now, width, height)
    scenery.front(ctx, now, width, height)
    effects.particles(ctx, now, width, height, false)
  }
  frame = requestAnimationFrame(render)
}

// x e y van de 0 a 1 sobre la lámina.
defineExpose({
  burst(x, y, options) {
    if (!calm.value) effects.burst(x * canvas.value.width, y * canvas.value.height, options)
  },
})

onMounted(() => {
  if (!calm.value) frame = requestAnimationFrame(render)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<template>
  <canvas ref="canvas" aria-hidden="true"></canvas>
</template>

<style scoped>
canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
