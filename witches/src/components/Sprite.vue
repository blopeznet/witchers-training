<script setup>
import { spriteStyle } from '../game/sprites'

defineProps({ sprite: { type: Object, required: true } })
</script>

<template>
  <span class="sprite" :style="spriteStyle(sprite)" aria-hidden="true"></span>
</template>

<style scoped>
.sprite {
  display: inline-block;
  filter: var(--tint, none);
}
</style>
