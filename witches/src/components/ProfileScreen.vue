<script setup>
import { ref } from 'vue'
import { messages } from '../game/i18n'
import { addProfile, MAX_PROFILES, NAME_LENGTH, profile, profiles, progressKey, saveProfiles } from '../game/profiles'
import { progress, removeProfile, switchProfile } from '../game/progress'
import { SPRITES } from '../game/sprites'
import { findSticker } from '../game/stickers'
import { load } from '../game/storage'
import Sprite from './Sprite.vue'

defineEmits(['menu', 'photo', 'album'])

const confirming = ref(false)

const stickerCount = (id) =>
  id === profiles.active ? progress.stickers.length : (load(progressKey(id))?.stickers?.length ?? 0)

function choose(id) {
  confirming.value = false
  switchProfile(id)
}

function create() {
  const id = addProfile()
  if (id) choose(id)
}

function erase() {
  confirming.value = false
  removeProfile(profiles.active)
}
</script>

<template>
  <section class="screen profile">
    <div class="bar">
      <button class="ribbon" type="button" :aria-label="messages().menu" @click="$emit('menu')">🏠</button>
      <h1 class="title">{{ messages().profile }}</h1>
    </div>

    <div class="card">
      <img v-if="profile.photo" class="avatar" :src="profile.photo" :alt="messages().photo" />
      <span v-else class="avatar empty"><Sprite :sprite="SPRITES.hellen.idle" /></span>
      <label>
        {{ messages().name }}
        <input
          v-model.trim="profile.name"
          type="text"
          :maxlength="NAME_LENGTH"
          :placeholder="messages().defaultName"
          autocomplete="off"
          @change="saveProfiles"
        />
      </label>
      <button class="book wide" type="button" @click="$emit('photo')">📷 {{ messages().photo }}</button>
    </div>

    <div class="mine">
      <h2>{{ messages().myStickers }}</h2>
      <div v-if="progress.stickers.length" class="strip">
        <Sprite v-for="id in progress.stickers.filter(findSticker)" :key="id" :sprite="findSticker(id).sprite" />
      </div>
      <p v-else>{{ messages().noStickers }}</p>
      <button class="book wide" type="button" @click="$emit('album')">📖 {{ messages().album }}</button>
    </div>

    <div class="players">
      <h2>{{ messages().players }}</h2>
      <button
        v-for="item in profiles.list"
        :key="item.id"
        type="button"
        class="book player"
        :aria-pressed="item.id === profiles.active"
        @click="choose(item.id)"
      >
        <img v-if="item.photo" :src="item.photo" alt="" />
        <span>{{ item.name || messages().defaultName }}</span>
        <small>★ {{ stickerCount(item.id) }}</small>
      </button>
      <button v-if="profiles.list.length < MAX_PROFILES" class="book wide" type="button" @click="create">
        ＋ {{ messages().newProfile }}
      </button>
      <template v-if="profiles.list.length > 1">
        <template v-if="confirming">
          <p>{{ messages().confirmDelete(profile.name || messages().defaultName) }}</p>
          <button class="book" type="button" @click="erase">{{ messages().yes }}</button>
          <button class="book" type="button" @click="confirming = false">{{ messages().no }}</button>
        </template>
        <button v-else class="book wide" type="button" @click="confirming = true">{{ messages().deleteProfile }}</button>
      </template>
    </div>
  </section>
</template>

<style scoped>
.profile {
  gap: 20px;
  width: min(520px, 100%);
}

.card,
.mine,
.players {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  width: 100%;
}

.avatar {
  width: 160px;
  height: 160px;
  border: 4px solid #a9772f;
  border-radius: 12px;
  object-fit: cover;
}

.empty {
  display: grid;
  place-items: center;
  background: #fbeacb;
}

.empty .sprite {
  width: 90px;
}

label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: min(300px, 100%);
  font-size: 10px;
}

input {
  width: 100%;
  padding: 12px;
  border: 3px double #a9772f;
  background: #fbeacb;
  font: inherit;
  font-size: 16px;
  color: #2b1650;
  text-align: center;
}

h2 {
  margin: 0;
  font-size: 11px;
  color: #8b2f45;
}

p {
  margin: 0;
  font-size: 10px;
  line-height: 1.8;
}

.strip {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.strip .sprite {
  height: 48px;
}

.player {
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(420px, 100%);
  font-size: 12px;
  text-align: left;
}

.player img {
  width: 44px;
  height: 44px;
  border-radius: 6px;
  object-fit: cover;
}

.player span {
  flex: 1;
}
</style>
