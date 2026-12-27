<script setup>
import { computed, ref } from 'vue'
import HubSelector from './components/HubSelector.vue'
import LevelSelect from './components/LevelSelect.vue'
import BridgeMode from './components/modes/BridgeMode.vue'
import CauldronMode from './components/modes/CauldronMode.vue'
import ChestMode from './components/modes/ChestMode.vue'
import TowerMode from './components/modes/TowerMode.vue'
import ResultModal from './components/ResultModal.vue'
import SettingsScreen from './components/SettingsScreen.vue'
import SplashScreen from './components/SplashScreen.vue'
import { buildLevel, dealWorlds, WORLDS } from './game/levels'
import { progress, record } from './game/progress'
import { pick } from './game/questions'

const VIEWS = { towers: TowerMode, bridge: BridgeMode, cauldron: CauldronMode, chest: ChestMode }

// splash | hub | levels | settings | play | result
const screen = ref('splash')
// Página de la historia; -1 es la portada.
const page = ref(-1)
const mode = ref('towers')
const number = ref(1)
// Mundo de cada nivel, sorteado al entrar en un modo.
const worlds = ref(dealWorlds())
const result = ref(null)
// Cambia en cada navegación: así cada vista es una hoja nueva del libro.
const visit = ref(0)

const level = computed(() => buildLevel(mode.value, number.value, worlds.value[number.value - 1]))
const leaf = computed(() => (screen.value === 'splash' ? `splash${page.value}` : `${screen.value}${visit.value}`))

function go(name) {
  visit.value++
  screen.value = name
}

function select(id) {
  mode.value = id
  worlds.value = dealWorlds()
  go('levels')
}

function play(n) {
  number.value = n
  go('play')
}

// Repetir estrena mundo; las preguntas ya salen nuevas.
function repeat() {
  const fresh = pick(WORLDS.filter((w) => !worlds.value.some((used) => used.id === w.id)))
  worlds.value = worlds.value.map((w, i) => (i === number.value - 1 ? fresh : w))
  go('play')
}

function onClear(value) {
  result.value = value
  record(mode.value, number.value, value)
  go('result')
}

function enter() {
  progress.storySeen = true
  go('hub')
}

function cover(storyPage = -1) {
  page.value = storyPage
  go('splash')
}
</script>

<template>
  <main>
    <Transition name="leaf">
      <SplashScreen v-if="screen === 'splash'" :key="leaf" v-model:page="page" @start="enter" />
      <HubSelector v-else-if="screen === 'hub'" :key="leaf" @select="select" @settings="go('settings')" @cover="cover()" />
      <SettingsScreen v-else-if="screen === 'settings'" :key="leaf" @menu="go('hub')" @story="cover(0)" />
      <LevelSelect v-else-if="screen === 'levels'" :key="leaf" :mode="mode" :worlds="worlds" @select="play" @menu="go('hub')" />
      <component :is="VIEWS[mode]" v-else-if="screen === 'play'" :key="leaf" :level="level" @clear="onClear" @menu="go('hub')" />
      <ResultModal
        v-else
        :key="leaf"
        :mode="mode"
        :level="level"
        :result="result"
        @repeat="repeat"
        @next="play(number + 1)"
        @menu="go('hub')"
      />
    </Transition>
  </main>
</template>
