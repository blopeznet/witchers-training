<script setup>
import { computed, ref } from 'vue'
import LevelScreen from './components/LevelScreen.vue'
import SplashScreen from './components/SplashScreen.vue'
import VictoryScreen from './components/VictoryScreen.vue'
import { createRun } from './game/levels'

// splash | level | victory
const screen = ref('splash')
// Página de la historia; -1 es la portada.
const page = ref(-1)
// Partida: los mundos en orden, el actual y las marcas acumuladas.
const run = ref([])
const index = ref(0)
const stats = ref(null)
const level = computed(() => run.value[index.value])

// Cada vista y cada página de la historia es una hoja distinta: al cambiar, se pasa.
const leaf = computed(() =>
  screen.value === 'splash' ? `splash${page.value}` : `${screen.value}${index.value}`,
)

function newRun() {
  run.value = createRun()
  index.value = 0
  stats.value = { seconds: 0, score: 0, bestCombo: 0 }
  screen.value = 'level'
}

function nextLevel() {
  index.value++
  screen.value = 'level'
}

function onClear(result) {
  stats.value = {
    seconds: stats.value.seconds + result.seconds,
    score: stats.value.score + result.score,
    bestCombo: Math.max(stats.value.bestCombo, result.bestCombo),
  }
  screen.value = 'victory'
}

function goHome() {
  page.value = -1
  screen.value = 'splash'
}
</script>

<template>
  <main>
    <Transition name="leaf">
      <SplashScreen v-if="screen === 'splash'" :key="leaf" v-model:page="page" @start="newRun" />
      <LevelScreen v-else-if="screen === 'level'" :key="leaf" :level="level" @clear="onClear" />
      <VictoryScreen
        v-else
        :key="leaf"
        :level="level"
        :total="run.length"
        :stats="stats"
        @next="nextLevel"
        @again="newRun"
        @home="goHome"
      />
    </Transition>
  </main>
</template>
