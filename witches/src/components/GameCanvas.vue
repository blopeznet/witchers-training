<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { createEffects } from '../game/effects'
import { messages } from '../game/i18n'
import { ROMAN } from '../game/levels'
import { createScenery } from '../game/scenery'
import { SHEETS, SPRITES } from '../game/sprites'

const props = defineProps({
  floors: { type: Number, required: true },
  goal: { type: Number, required: true },
  // Mundo actual: ver game/levels.js
  level: { type: Object, required: true },
  // idle | casting | cheering | hurt
  mood: { type: String, default: 'idle' },
})

// Mínimos del lienzo lógico: el otro lado crece según el hueco disponible.
const MIN_W = 440
const MIN_H = 600
const BLOCK_W = 80
const BLOCK_H = 86
const STEP = 43
const GROUND = 100 // del borde inferior al bloque de la planta baja
const DROP_MS = 450
const BLAST_MS = 800

const canvas = ref(null)
const images = {}
let frame = 0
let droppedAt = 0
let moodAt = 0
const effects = createEffects()
const scenery = createScenery(props.level.id, (...args) =>
  effects.glow(canvas.value.getContext('2d'), ...args),
)
// Sin temblores, destellos ni fuegos artificiales si el sistema pide menos movimiento.
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
let landed = true
let cast = false
// Piso que acaba de explotar.
let blown = 0
let blownAt = -Infinity
let boom = false
// Tamaño lógico actual, ajustado en cada fotograma.
let WIDTH = MIN_W
let HEIGHT = MIN_H
let BASE_Y = HEIGHT - GROUND

function resize() {
  const { clientWidth, clientHeight } = canvas.value
  if (!clientWidth || !clientHeight) return
  const ratio = clientWidth / clientHeight
  // Las torres altas necesitan más alto para que no se salgan por arriba.
  const minH = Math.max(MIN_H, GROUND + props.goal * STEP + 150)
  WIDTH = Math.round(Math.max(MIN_W, minH * ratio))
  HEIGHT = Math.round(WIDTH / ratio)
  BASE_Y = HEIGHT - GROUND
  if (canvas.value.width !== WIDTH) canvas.value.width = WIDTH
  if (canvas.value.height !== HEIGHT) canvas.value.height = HEIGHT
}

watch(
  () => props.floors,
  (floors, before) => {
    const now = performance.now()
    if (floors > before) {
      droppedAt = now
      landed = false
      blownAt = -Infinity
    } else {
      blown = before
      blownAt = now
      boom = true
      landed = true
    }
  },
)
watch(
  () => props.mood,
  (mood) => {
    moodAt = performance.now()
    cast = mood === 'casting' || mood === 'cheering'
  },
)

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`No se pudo cargar ${src}`))
    image.src = src
  })
}

// Dibuja un sprite anclado por el centro de su base.
function draw(ctx, { sheet, box: [x, y, w, h] }, cx, bottom, scale) {
  ctx.drawImage(images[sheet], x, y, w, h, cx - (w * scale) / 2, bottom - h * scale, w * scale, h * scale)
}

function drawFloor(ctx, level, offsetY) {
  const block = SPRITES.blocks[level % SPRITES.blocks.length]
  const bottom = BASE_Y - level * STEP + BLOCK_H + offsetY
  for (const side of [-1, 1]) {
    draw(ctx, block, WIDTH / 2 + side * BLOCK_W * 0.4, bottom, BLOCK_W / block.box[2])
  }
}

// El bloque explotado sale disparado en trozos.
function drawDebris(ctx, t) {
  const { sheet, box: [x, y, w, h] } = SPRITES.blocks[blown % SPRITES.blocks.length]
  const scale = BLOCK_W / w
  const top = BASE_Y - blown * STEP + BLOCK_H - h * scale
  const pw = w / 3
  const ph = h / 3
  ctx.globalAlpha = 1 - t * t
  for (const side of [-1, 1]) {
    const left = WIDTH / 2 + side * BLOCK_W * 0.4 - BLOCK_W / 2
    for (let col = 0; col < 3; col++) {
      for (let row = 0; row < 3; row++) {
        const dx = (side * 1.5 + col - 1) * 130 * t
        const dy = (row - 1.6) * 110 * t + 320 * t * t
        ctx.save()
        ctx.translate(left + (col + 0.5) * pw * scale + dx, top + (row + 0.5) * ph * scale + dy)
        ctx.rotate(t * (col - 1 + side) * 4)
        ctx.drawImage(
          images[sheet],
          x + col * pw, y + row * ph, pw, ph,
          (-pw * scale) / 2, (-ph * scale) / 2, pw * scale, ph * scale,
        )
        ctx.restore()
      }
    }
  }
  ctx.globalAlpha = 1
}

function render(now) {
  resize()
  const ctx = canvas.value.getContext('2d')
  ctx.imageSmoothingEnabled = false
  // El fondo se recorta centrado para cubrir el lienzo sin deformarse.
  const { width, height } = images.background
  const zoom = Math.max(WIDTH / width, HEIGHT / height)
  const cropW = WIDTH / zoom
  const cropH = HEIGHT / zoom
  ctx.drawImage(images.background, (width - cropW) / 2, height - cropH, cropW, cropH, 0, 0, WIDTH, HEIGHT)

  scenery.back(ctx, now, WIDTH, HEIGHT)

  const since = (now - moodAt) / 900
  ctx.save()
  if (!calm && props.mood === 'hurt' && since < 0.6) {
    const force = 14 * (1 - since / 0.6)
    ctx.translate((Math.random() - 0.5) * force, (Math.random() - 0.5) * force)
  }

  // La planta 0 es la base; cada acierto añade una encima.
  const drop = Math.max(0, 1 - (now - droppedAt) / DROP_MS)
  for (let level = 0; level <= props.floors; level++) {
    const falling = level === props.floors && level > 0
    drawFloor(ctx, level, falling ? -220 * drop * drop : 0)
  }

  // Tras la explosión, las brujitas caen un piso.
  const fall = Math.min(1, (now - blownAt) / DROP_MS)
  const feet = BASE_Y - props.floors * STEP + 28 - STEP * (1 - fall * fall)
  const mood = props.mood
  const hop = mood === 'cheering' ? -Math.abs(Math.sin(now / 130)) * 18 : 0
  const breathe = Math.sin(now / 400) * 2

  // Aura mágica detrás de las brujitas; más fuerte al lanzar el hechizo.
  const power = mood === 'casting' || mood === 'cheering' ? 1 : 0.45
  const aura = mood === 'hurt' ? '#a06bff' : '#ffd54a'
  effects.glow(ctx, WIDTH / 2, feet - 40, 150, aura, power * (0.7 + Math.sin(now / 250) * 0.15))
  effects.glow(ctx, WIDTH / 2 - 140, feet - 55, 60, '#9ee8ff', 0.6)

  if (props.floors >= props.goal) {
    effects.glow(ctx, WIDTH / 2 + 160, feet - 30, 120, '#c99bff', 0.8 + Math.sin(now / 160) * 0.2)
    draw(ctx, SPRITES.portal, WIDTH / 2 + 160, feet + 40 + breathe, 0.9)
  }
  draw(ctx, SPRITES.hellen[mood], WIDTH / 2 - 34, feet + hop, 0.5)
  draw(ctx, SPRITES.dawn[mood], WIDTH / 2 + 42, feet + 4 + hop * 0.7, 0.45)
  draw(ctx, SPRITES.bunny[mood], WIDTH / 2 - 140, feet - 20 + Math.sin(now / 300) * 8, 0.45)

  if (!landed && now - droppedAt >= DROP_MS) {
    landed = true
    effects.burst(WIDTH / 2, feet + 40, { count: 30, colors: ['#ffffff', '#ffe9a8'], speed: 200 })
  }
  if (cast) {
    cast = false
    effects.burst(WIDTH / 2, feet - 40, { count: mood === 'cheering' ? 90 : 45 })
  }

  if (boom) {
    boom = false
    const y = BASE_Y - blown * STEP + BLOCK_H / 2
    effects.burst(WIDTH / 2, y, { count: 70, colors: ['#ffffff', '#ffd54a', '#ff8a3d', '#ff3860'], speed: 320 })
  }
  const blast = (now - blownAt) / BLAST_MS
  if (blast < 1) {
    effects.glow(ctx, WIDTH / 2, BASE_Y - blown * STEP + BLOCK_H / 2, 70 + blast * 130, '#ff8a3d', 1 - blast)
    drawDebris(ctx, blast)
  }

  const t = since
  if (t < 1 && mood === 'hurt') {
    ctx.globalAlpha = 1 - t
    draw(ctx, SPRITES.smoke, WIDTH / 2, feet + 40 - t * 30, 0.7 + t * 0.5)
  } else if (t < 1 && (mood === 'casting' || mood === 'cheering')) {
    ctx.globalAlpha = 1 - t
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      const radius = 30 + t * 130
      const sprite = i % 2 ? SPRITES.star : SPRITES.sparkle
      draw(ctx, sprite, WIDTH / 2 + Math.cos(angle) * radius, feet - 30 + Math.sin(angle) * radius, 0.5)
    }
  }
  ctx.globalAlpha = 1

  scenery.front(ctx, now, WIDTH, HEIGHT)
  effects.particles(ctx, now, WIDTH, HEIGHT, !calm && props.floors >= props.goal)
  ctx.restore()

  // Destello de color al responder.
  if (!calm && since < 0.35 && props.mood !== 'idle') {
    ctx.globalAlpha = 0.35 * (1 - since / 0.35)
    ctx.fillStyle = props.mood === 'hurt' ? '#ff3860' : '#fff6c2'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    ctx.globalAlpha = 1
  }

  frame = requestAnimationFrame(render)
}

let alive = true

onMounted(async () => {
  const sources = { ...SHEETS, background: props.level.background }
  await Promise.all(
    Object.entries(sources).map(async ([key, src]) => (images[key] = await loadImage(src))),
  )
  if (alive) frame = requestAnimationFrame(render)
})

onBeforeUnmount(() => {
  alive = false
  cancelAnimationFrame(frame)
})
</script>

<template>
  <figure class="illustration">
    <div class="plate">
      <canvas
        ref="canvas"
        :aria-label="messages().tower(floors, goal)"
        role="img"
      ></canvas>
    </div>
    <figcaption>
      {{ messages().plate }} {{ ROMAN[level.number - 1] }} · {{ messages().worlds[level.id] }}
    </figcaption>
  </figure>
</template>

<style scoped>
.illustration {
  display: flex;
  flex-direction: column;
  flex: 1 1 0;
  gap: 10px;
  min-height: 0;
  width: 100%;
  margin: 0;
  padding: 0 4px;
}

.plate {
  flex: 1;
  min-height: 0;
}

canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
  /* Tono de tinta antigua para que parezca un grabado coloreado. */
  filter: sepia(0.3) saturate(1.1) contrast(1.05);
}

figcaption {
  font-size: 8px;
  color: #6b4423;
}
</style>
