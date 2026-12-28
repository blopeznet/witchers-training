<script setup>
import { ref } from 'vue'
import { LANGUAGES, locale, messages, setLocale } from '../game/i18n'
import { resetProgress } from '../game/progress'
import { settings } from '../game/settings'
import { VERSION } from '../game/version'

defineEmits(['menu', 'story'])

const TOGGLES = ['sound', 'story', 'timer', 'effects']
const confirming = ref(false)
const erased = ref(false)

function erase() {
  resetProgress()
  confirming.value = false
  erased.value = true
}
</script>

<template>
  <section class="screen settings">
    <div class="bar">
      <button class="ribbon" type="button" :aria-label="messages().menu" @click="$emit('menu')">🏠</button>
      <h1 class="title">{{ messages().settings }}</h1>
    </div>

    <fieldset>
      <legend>{{ messages().language }}</legend>
      <button
        v-for="(label, code) in LANGUAGES"
        :key="code"
        type="button"
        class="book option"
        :lang="code"
        :aria-pressed="locale === code"
        @click="setLocale(code)"
      >
        {{ label }}
      </button>
    </fieldset>

    <fieldset v-for="name in TOGGLES" :key="name">
      <legend>{{ messages().toggles[name] }}</legend>
      <button
        v-for="value in [true, false]"
        :key="String(value)"
        type="button"
        class="book option"
        :aria-pressed="settings[name] === value"
        @click="settings[name] = value"
      >
        {{ value ? messages().yes : messages().no }}
      </button>
    </fieldset>

    <button class="book wide" type="button" @click="$emit('story')">{{ messages().replayStory }}</button>

    <template v-if="confirming">
      <p>{{ messages().confirmErase }}</p>
      <div class="row">
        <button class="book" type="button" @click="erase">{{ messages().yes }}</button>
        <button class="book" type="button" @click="confirming = false">{{ messages().no }}</button>
      </div>
    </template>
    <button v-else class="book wide" type="button" @click="confirming = true">{{ messages().erase }}</button>
    <p aria-live="polite">{{ erased ? messages().erased : '' }}</p>
    <p class="version">{{ messages().version }} {{ VERSION }}</p>
  </section>
</template>

<style scoped>
.settings {
  gap: 22px;
  width: min(520px, 100%);
}

.option {
  flex: 1;
  min-width: 0;
  padding-right: 8px;
  font-size: 14px;
}

.row .book {
  min-width: 100px;
}

fieldset {
  min-width: 0;
  display: flex;
  justify-content: center;
  gap: 18px;
  width: 100%;
  margin: 0;
  padding: 12px;
  border: 2px solid #a9772f;
}

legend {
  padding: 0 8px;
  font-size: 10px;
}

p {
  margin: 0;
  font-size: 10px;
  line-height: 1.8;
}

.version {
  color: #6b4423;
  font-size: 8px;
}

.row {
  display: flex;
  gap: 20px;
}
</style>
