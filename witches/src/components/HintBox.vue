<script setup>
// Pistas de una multiplicación: tras un fallo, la suma; tras dos, se pueden pedir más.
import { messages } from '../game/i18n'

defineProps({
  times: { type: Number, required: true },
  addend: { type: Number, required: true },
  fails: { type: Number, required: true },
})
// 0: suma · 1: puntos agrupados · 2: la actividad señala la respuesta
const asked = defineModel('asked', { type: Number, required: true })
</script>

<template>
  <div class="help" aria-live="polite">
    <template v-if="fails">
      <p>{{ Array(times).fill(addend).join(' + ') }} = ?</p>
      <div v-if="asked" class="groups" aria-hidden="true">
        <span v-for="g in times" :key="g"><i v-for="d in addend" :key="d"></i></span>
      </div>
      <button v-if="fails >= 2 && asked < 2" type="button" class="book" @click="asked++">
        {{ messages().nextHint }}
      </button>
    </template>
  </div>
</template>

<style scoped>
/* Alto fijo: el escenario no cambia de tamaño al salir las pistas. */
.help {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 140px;
}

p {
  margin: 0;
  font-size: 11px;
  line-height: 1.6;
}

.groups {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
}

.groups span {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
  width: 36px;
  padding: 2px;
  border: 2px solid #a9772f;
  border-radius: 4px;
}

.groups i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #8b2f45;
}

.book {
  min-height: 44px;
  padding-block: 6px;
  font-size: 10px;
}
</style>
