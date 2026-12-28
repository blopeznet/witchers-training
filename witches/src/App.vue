<script setup>
import { computed, ref } from 'vue'
import ConstellationsActivity from './components/activities/ConstellationsActivity.vue'
import ExpressCauldronActivity from './components/activities/ExpressCauldronActivity.vue'
import GoblinScrollActivity from './components/activities/GoblinScrollActivity.vue'
import PotionBalanceActivity from './components/activities/PotionBalanceActivity.vue'
import HubSelector from './components/HubSelector.vue'
import LevelSelect from './components/LevelSelect.vue'
import BridgeMode from './components/modes/BridgeMode.vue'
import CauldronMode from './components/modes/CauldronMode.vue'
import ChestMode from './components/modes/ChestMode.vue'
import TowerMode from './components/modes/TowerMode.vue'
import PhotoEditor from './components/PhotoEditor.vue'
import ProfileScreen from './components/ProfileScreen.vue'
import ResultModal from './components/ResultModal.vue'
import ScrollHint from './components/ScrollHint.vue'
import SettingsScreen from './components/SettingsScreen.vue'
import SplashScreen from './components/SplashScreen.vue'
import StickerBookModal from './components/StickerBookModal.vue'
import { backInGame, useBackButton } from './game/backButton'
import { buildLevel, dealWorlds, WORLDS } from './game/levels'
import { progress, record } from './game/progress'
import { pick } from './game/questions'
import { rewards } from './game/stickers'

const VIEWS = {
  towers: TowerMode,
  bridge: BridgeMode,
  cauldron: CauldronMode,
  chest: ChestMode,
  constellations: ConstellationsActivity,
  balance: PotionBalanceActivity,
  scroll: GoblinScrollActivity,
  express: ExpressCauldronActivity,
}

// splash | hub | levels | settings | profile | photo | play | result
const screen = ref('splash')
// Página de la historia; -1 es la portada.
const page = ref(-1)
const mode = ref('towers')
const number = ref(1)
// Mundo de cada nivel, sorteado al entrar en un modo.
const worlds = ref(dealWorlds())
const result = ref(null)
const album = ref(false)
// Cambia en cada navegación: así cada vista es una hoja nueva del libro.
const visit = ref(0)

const level = computed(() => buildLevel(mode.value, number.value, worlds.value[number.value - 1]))
const leaf = computed(() => (screen.value === 'splash' ? `splash${page.value}` : `${screen.value}${visit.value}`))

function go(name) {
  visit.value++
  screen.value = name
}

// Cuántas veces se puede ir atrás desde aquí.
const DEPTH = { hub: 1, levels: 2, settings: 2, profile: 2, photo: 3, play: 3, result: 3 }
const depth = computed(() => (screen.value === 'splash' ? page.value + 1 : DEPTH[screen.value]) + (album.value ? 1 : 0))

useBackButton(depth, () => {
  if (album.value) album.value = false
  else if (screen.value === 'splash') page.value--
  else if (screen.value === 'hub') cover()
  else if (screen.value === 'photo') go('profile')
  else if (screen.value === 'play') backInGame.value++
  else go('hub')
})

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
  // Antes de guardar la marca: las reglas miran si el nivel es nuevo.
  result.value = { ...value, stickers: rewards(mode.value, level.value, value) }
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
      <HubSelector v-else-if="screen === 'hub'" :key="leaf" @select="select" @settings="go('settings')" @cover="cover()" @album="album = true" @profile="go('profile')" />
      <ProfileScreen v-else-if="screen === 'profile'" :key="leaf" @menu="go('hub')" @photo="go('photo')" @album="album = true" />
      <PhotoEditor v-else-if="screen === 'photo'" :key="leaf" @back="go('profile')" />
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
        @album="album = true"
      />
    </Transition>
  </main>
  <!-- Fuera de main: su perspectiva atraparía lo que va fijo a la pantalla. -->
  <StickerBookModal v-if="album" @close="album = false" />
  <ScrollHint />
</template>
