<script setup>
// Foto del perfil: cámara o archivo, pincel y pegatinas ganadas. No sale del dispositivo.
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { messages } from '../game/i18n'
import { profile, saveProfiles } from '../game/profiles'
import { progress } from '../game/progress'
import { shareCanvas } from '../game/share'
import { BACKGROUND, SHEETS, tinted } from '../game/sprites'
import { findSticker } from '../game/stickers'
import Sprite from './Sprite.vue'

const emit = defineEmits(['back'])

const SIZE = 600
const COLORS = ['#ff3860', '#ff8a3d', '#ffd54a', '#5ac861', '#5ab4e0', '#c99bff', '#ff8fc7', '#ffffff', '#2b1650']
const BRUSHES = [8, 22]

const canvas = ref(null)
const video = ref(null)
const stream = shallowRef(null)
const color = ref(COLORS[0])
const brush = ref(BRUSHES[0])
const selected = ref(null)
const notice = ref('')
// Trazos y pegatinas puestas; history guarda cómo deshacer cada cosa.
let strokes = []
let items = []
const history = ref([])
let base = null
const sheets = {}
const cuts = new Map()
let drag = null
let stroke = null

const owned = computed(() => progress.stickers.map(findSticker).filter(Boolean))

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })

const box = (item) => {
  const [, , w, h] = item.sprite.box
  const zoom = item.size / Math.max(w, h)
  return [item.x - (w * zoom) / 2, item.y - (h * zoom) / 2, w * zoom, h * zoom]
}

// outline: marco de la pegatina elegida (no sale en la foto guardada).
function draw(outline = true) {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx || !base) return
  // Recorte cuadrado y centrado.
  const side = Math.min(base.width, base.height)
  ctx.drawImage(base, (base.width - side) / 2, (base.height - side) / 2, side, side, 0, 0, SIZE, SIZE)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const s of strokes) {
    ctx.strokeStyle = s.color
    ctx.lineWidth = s.width
    ctx.beginPath()
    ctx.moveTo(...s.points[0])
    for (const point of s.points) ctx.lineTo(...point)
    ctx.stroke()
  }
  for (const item of items) {
    if (!cuts.has(item.sprite)) cuts.set(item.sprite, tinted(sheets[item.sprite.sheet], item.sprite))
    ctx.drawImage(cuts.get(item.sprite), ...box(item))
  }
  if (outline && selected.value) {
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 3
    ctx.setLineDash([10, 8])
    ctx.strokeRect(...box(selected.value))
    ctx.setLineDash([])
  }
}

async function setBase(src) {
  try {
    base = await loadImage(src)
  } catch {
    notice.value = messages().photoError
    return
  }
  strokes = []
  items = []
  history.value = []
  selected.value = null
  draw()
}

const point = (event) => [
  (event.offsetX * SIZE) / canvas.value.clientWidth,
  (event.offsetY * SIZE) / canvas.value.clientHeight,
]

function down(event) {
  canvas.value.setPointerCapture(event.pointerId)
  notice.value = ''
  const [x, y] = point(event)
  const item = items.findLast((i) => {
    const [bx, by, bw, bh] = box(i)
    return x >= bx && x <= bx + bw && y >= by && y <= by + bh
  })
  selected.value = item ?? null
  if (item) {
    const from = { x: item.x, y: item.y }
    drag = { item, dx: item.x - x, dy: item.y - y, from, moved: false }
  } else {
    stroke = { color: color.value, width: brush.value, points: [[x, y]] }
    strokes.push(stroke)
    history.value.push(() => strokes.pop())
  }
  draw()
}

function move(event) {
  const [x, y] = point(event)
  if (drag) {
    const { item, from } = drag
    if (!drag.moved) history.value.push(() => Object.assign(item, from))
    drag.moved = true
    Object.assign(item, { x: x + drag.dx, y: y + drag.dy })
  } else if (stroke) stroke.points.push([x, y])
  else return
  draw()
}

const up = () => (drag = stroke = null)

function add({ sprite }) {
  const item = { sprite, x: SIZE / 2, y: SIZE / 2, size: 180 }
  items.push(item)
  history.value.push(() => items.splice(items.indexOf(item), 1))
  selected.value = item
  draw()
}

function resize(factor) {
  const item = selected.value
  const { size } = item
  item.size = Math.min(480, Math.max(60, size * factor))
  history.value.push(() => (item.size = size))
  draw()
}

function remove() {
  const item = selected.value
  const index = items.indexOf(item)
  items.splice(index, 1)
  history.value.push(() => items.splice(index, 0, item))
  selected.value = null
  draw()
}

function undo() {
  history.value.pop()?.()
  selected.value = null
  draw()
}

function stopCamera() {
  stream.value?.getTracks().forEach((track) => track.stop())
  stream.value = null
}

let alive = true
let opening = false

async function startCamera() {
  // Un segundo toque mientras pide permiso dejaría una cámara abierta.
  if (opening) return
  opening = true
  notice.value = ''
  try {
    const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
    // Se salió mientras se pedía permiso.
    if (!alive) return media.getTracks().forEach((track) => track.stop())
    stream.value = media
  } catch {
    notice.value = messages().cameraError
  } finally {
    opening = false
  }
}

// En espejo, como se ve al posar.
function snap() {
  const { videoWidth: w, videoHeight: h } = video.value
  if (!w) return
  const side = Math.min(w, h)
  const shot = document.createElement('canvas')
  shot.width = shot.height = SIZE
  const ctx = shot.getContext('2d')
  ctx.translate(SIZE, 0)
  ctx.scale(-1, 1)
  ctx.drawImage(video.value, (w - side) / 2, (h - side) / 2, side, side, 0, 0, SIZE, SIZE)
  stopCamera()
  setBase(shot.toDataURL('image/jpeg', 0.9))
}

function upload(event) {
  const [file] = event.target.files
  event.target.value = ''
  if (!file) return
  stopCamera()
  const url = URL.createObjectURL(file)
  setBase(url).finally(() => URL.revokeObjectURL(url))
}

function keep() {
  // Sin imagen cargada se guardaría un lienzo en blanco.
  if (!base) return
  draw(false)
  const before = profile.value.photo
  profile.value.photo = canvas.value.toDataURL('image/jpeg', 0.85)
  if (saveProfiles()) return emit('back')
  profile.value.photo = before
  notice.value = messages().storageFull
  draw()
}

function share() {
  draw(false)
  shareCanvas(canvas.value, 'witchers-foto.png')
  // toBlob copia el lienzo al llamarlo: ya se puede volver a marcar.
  draw()
}

onMounted(async () => {
  // Cada pegatina sale de su hoja; si falta una, las demás siguen.
  await Promise.all(
    ['stickers', 'nature', 'english'].map(async (id) => (sheets[id] = await loadImage(SHEETS[id]).catch(() => null))),
  )
  await setBase(profile.value.photo || BACKGROUND)
})
onBeforeUnmount(() => {
  alive = false
  stopCamera()
})
</script>

<template>
  <section class="screen editor">
    <div class="bar">
      <button class="ribbon" type="button" :aria-label="messages().close" @click="$emit('back')">↩</button>
      <h1 class="title">{{ messages().photo }}</h1>
    </div>

    <div class="stage">
      <canvas
        v-show="!stream"
        ref="canvas"
        :width="SIZE"
        :height="SIZE"
        :aria-label="messages().photo"
        @pointerdown="down"
        @pointermove="move"
        @pointerup="up"
        @pointercancel="up"
      ></canvas>
      <video v-if="stream" ref="video" :srcObject.prop="stream" autoplay muted playsinline></video>
    </div>

    <div class="tools">
      <p v-if="notice" class="note" role="alert">{{ notice }}</p>

      <div class="row">
        <template v-if="stream">
          <button class="book" type="button" @click="snap">📸 {{ messages().snap }}</button>
          <button class="book" type="button" @click="stopCamera">{{ messages().cancel }}</button>
        </template>
        <template v-else>
          <button class="book" type="button" @click="startCamera">📷 {{ messages().camera }}</button>
          <label class="book">
            🖼️ {{ messages().upload }}
            <input type="file" accept="image/*" @change="upload" />
          </label>
        </template>
      </div>

      <template v-if="!stream">
        <div class="row">
          <button
            v-for="value in COLORS"
            :key="value"
            type="button"
            class="swatch"
            :style="{ background: value }"
            :aria-label="value"
            :aria-pressed="color === value"
            @click="color = value"
          ></button>
          <button
            v-for="value in BRUSHES"
            :key="value"
            type="button"
            class="tool"
            :aria-label="`${messages().brush} ${value}`"
            :aria-pressed="brush === value"
            @click="brush = value"
          >
            <i :style="{ width: `${value}px`, height: `${value}px` }"></i>
          </button>
          <button type="button" class="tool" :aria-label="messages().undo" :disabled="!history.length" @click="undo">↶</button>
        </div>

        <div class="row">
          <button v-for="item in owned" :key="item.id" type="button" class="tool big" :aria-label="messages().stickers[item.name ?? item.id]" @click="add(item)">
            <Sprite :sprite="item.sprite" />
          </button>
          <p v-if="!owned.length">{{ messages().noStickers }}</p>
        </div>

        <div v-if="selected" class="row">
          <button type="button" class="tool" :aria-label="messages().smaller" @click="resize(0.8)">－</button>
          <button type="button" class="tool" :aria-label="messages().bigger" @click="resize(1.25)">＋</button>
          <button type="button" class="tool" :aria-label="messages().remove" @click="remove">🗑️</button>
        </div>

        <div class="row">
          <button class="book" type="button" @click="keep">💾 {{ messages().savePhoto }}</button>
          <button class="book" type="button" @click="share">{{ messages().share }}</button>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.editor {
  gap: 14px;
  width: min(600px, 100%);
}

.stage {
  width: min(100%, 440px);
  border: 4px solid #a9772f;
}

canvas,
video {
  display: block;
  width: 100%;
  aspect-ratio: 1;
}

canvas {
  touch-action: none;
  cursor: crosshair;
}

video {
  object-fit: cover;
  transform: scaleX(-1);
}

.tools {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: 100%;
}

.row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.row .book {
  flex: 1 1 140px;
  min-height: 52px;
  font-size: 11px;
}

label.book {
  display: grid;
  place-items: center;
}

label input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}

label:focus-within {
  outline: 3px solid #2b6fb0;
}

.swatch,
.tool {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 2px solid #4a2c17;
  border-radius: 50%;
  font: inherit;
  cursor: pointer;
}

.tool {
  border-radius: 8px;
  background: #fbeacb;
}

.tool:disabled {
  opacity: 0.4;
}

.tool i {
  border-radius: 50%;
  background: #2b1650;
}

[aria-pressed='true'] {
  outline: 3px solid #2b6fb0;
  outline-offset: 2px;
}

.big {
  width: 56px;
  height: 56px;
}

.big .sprite {
  width: min(48px, calc(44px * var(--ratio)));
}

p {
  margin: 0;
  font-size: 10px;
  line-height: 1.8;
}
</style>
