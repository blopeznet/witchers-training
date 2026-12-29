<script setup>
import { computed, ref } from 'vue'
import ConstellationsActivity from './components/activities/ConstellationsActivity.vue'
import ExpressCauldronActivity from './components/activities/ExpressCauldronActivity.vue'
import GoblinScrollActivity from './components/activities/GoblinScrollActivity.vue'
import PotionBalanceActivity from './components/activities/PotionBalanceActivity.vue'
import ScienceGame from './components/science/ScienceGame.vue'
import HubSelector from './components/HubSelector.vue'
import LevelSelect from './components/LevelSelect.vue'
import BridgeMode from './components/modes/BridgeMode.vue'
import CauldronMode from './components/modes/CauldronMode.vue'
import ChestMode from './components/modes/ChestMode.vue'
import TowerMode from './components/modes/TowerMode.vue'
import BusStops from './components/english/BusStops.vue'
import CloudPairs from './components/english/CloudPairs.vue'
import FamilyTower from './components/english/FamilyTower.vue'
import HollowScroll from './components/english/HollowScroll.vue'
import SimonEcho from './components/english/SimonEcho.vue'
import SoundCauldron from './components/english/SoundCauldron.vue'
import TeaShelf from './components/english/TeaShelf.vue'
import WeatherSpell from './components/english/WeatherSpell.vue'
import WorldSelect from './components/WorldSelect.vue'
import PhotoEditor from './components/PhotoEditor.vue'
import ProfileScreen from './components/ProfileScreen.vue'
import ResultModal from './components/ResultModal.vue'
import ScrollHint from './components/ScrollHint.vue'
import SettingsScreen from './components/SettingsScreen.vue'
import SplashScreen from './components/SplashScreen.vue'
import StickerBookModal from './components/StickerBookModal.vue'
import { backInGame, useBackButton } from './game/backButton'
import { buildLevel, dealWorlds, SUBJECTS, subjectOf, WORLDS } from './game/levels'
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
  shelf: TeaShelf,
  bus: BusStops,
  clouds: CloudPairs,
  weather: WeatherSpell,
  hollow: HollowScroll,
  sounds: SoundCauldron,
  family: FamilyTower,
  simon: SimonEcho,
  ...Object.fromEntries(SUBJECTS.science.map((id) => [id, ScienceGame])),
}

// splash | worlds | hub | levels | settings | profile | photo | play | result
const screen = ref('splash')
// Página de la historia; -1 es la portada.
const page = ref(-1)
// Historia que se cuenta: la de llegada o la de una asignatura.
const tale = ref('intro')
const subject = ref('math')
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
const DEPTH = { worlds: 1, hub: 2, levels: 3, settings: 3, profile: 3, photo: 4, play: 4, result: 4 }
const depth = computed(() => (screen.value === 'splash' ? page.value + (tale.value === 'intro' ? 1 : 2) : DEPTH[screen.value]) + (album.value ? 1 : 0))

useBackButton(depth, () => {
  if (album.value) album.value = false
  else if (screen.value === 'splash') {
    if (tale.value !== 'intro' && page.value === 0) go('worlds')
    else page.value--
  } else if (screen.value === 'worlds') cover()
  else if (screen.value === 'hub') go('worlds')
  else if (screen.value === 'photo') go('profile')
  else if (screen.value === 'play') backInGame.value++
  else go('hub')
})

function select(id) {
  mode.value = id
  worlds.value = dealWorlds(subject.value)
  go('levels')
}

function play(n) {
  number.value = n
  go('play')
}

// Repetir estrena mundo; las preguntas ya salen nuevas.
function repeat() {
  // En Inglés solo hay cinco láminas: entonces el nivel conserva la suya.
  const fresh = pick(WORLDS[subjectOf(mode.value)].filter((w) => !worlds.value.some((used) => used.id === w.id)))
  if (fresh) worlds.value = worlds.value.map((w, i) => (i === number.value - 1 ? fresh : w))
  go('play')
}

function onClear(value) {
  // Antes de guardar la marca: las reglas miran si el nivel es nuevo.
  result.value = { ...value, stickers: rewards(mode.value, level.value, value) }
  record(mode.value, number.value, value)
  go('result')
}

function enter() {
  if (tale.value !== 'intro') return go('hub')
  progress.storySeen = true
  go('worlds')
}

function cover(storyPage = -1) {
  tale.value = 'intro'
  page.value = storyPage
  go('splash')
}

function story() {
  tale.value = subject.value
  page.value = 0
  go('splash')
}

// La primera vez, cada asignatura cuenta su historia.
function visitSubject(id) {
  subject.value = id
  if (progress.tales.includes(id)) return go('hub')
  progress.tales.push(id)
  story()
}
</script>

<template>
  <main>
    <Transition name="leaf">
      <SplashScreen v-if="screen === 'splash'" :key="leaf" v-model:page="page" :tale="tale" @start="enter" />
      <WorldSelect v-else-if="screen === 'worlds'" :key="leaf" @select="visitSubject" @cover="cover()" />
      <HubSelector v-else-if="screen === 'hub'" :key="leaf" @select="select" :subject="subject" @worlds="go('worlds')" @story="story" @settings="go('settings')" @album="album = true" @profile="go('profile')" />
      <ProfileScreen v-else-if="screen === 'profile'" :key="leaf" @menu="go('hub')" @photo="go('photo')" @album="album = true" />
      <PhotoEditor v-else-if="screen === 'photo'" :key="leaf" @back="go('profile')" />
      <SettingsScreen v-else-if="screen === 'settings'" :key="leaf" @menu="go('hub')" @story="cover(0)" />
      <LevelSelect v-else-if="screen === 'levels'" :key="leaf" :mode="mode" :worlds="worlds" @select="play" @menu="go('hub')" />
      <component :is="VIEWS[mode]" v-else-if="screen === 'play'" :key="leaf" :mode="mode" :level="level" @clear="onClear" @menu="go('hub')" />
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
