<script setup lang="ts">
import { useCloudinary } from '@/composables/useCloudinary'
import { STATIC, c } from './content'
import { useMediaKitData } from './useMediaKitData'

// Barra superior fija: identidad, alcance total, aviso en vivo, "Colaborar" y pausa de la escena.
defineProps<{ motion: boolean; paused: boolean }>()
const emit = defineEmits<{ colaborar: [e: MouseEvent]; pause: [] }>()
const { scarlett } = useCloudinary()
const { data, followers, ago } = useMediaKitData()
</script>

<template>
  <header class="mk__bar">
    <a href="/" class="mk__brand">
      <img class="mk__avatar" :src="scarlett('portrait', { w: 96, h: 96, crop: 'thumb', gravity: 'face', format: 'webp' })" alt="" width="36" height="36" />
      <span class="mk__id">
        <span class="mk__name">Scarlett Córdova<i class="fa-solid fa-circle-check" aria-hidden="true"></i></span>
        <span class="mk__tag"><span v-if="data" class="mk__dot" aria-hidden="true"></span>Media kit 2026</span>
      </span>
    </a>
    <p class="mk__reach"><strong>{{ c(followers + STATIC.tiktokFollowers) }}</strong> seguidores <span><i class="fa-brands fa-instagram" aria-hidden="true"></i> <i class="fa-brands fa-tiktok" aria-hidden="true"></i></span></p>
    <p class="live" :class="{ 'live--on': data }" role="status">
      <span class="live__dot" aria-hidden="true"></span>
      <template v-if="data"><span class="live__txt">En vivo</span><span class="live__more"> · {{ ago }}</span></template>
      <template v-else><span class="live__more">Cifras al </span>6 dic 2026</template>
    </p>
    <a class="mk__cta" href="#colaborar" @click="emit('colaborar', $event)">Colaborar <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
    <button v-if="motion" type="button" class="mk__pause" @click="emit('pause')">
      <i :class="paused ? 'fa-solid fa-play' : 'fa-solid fa-pause'" aria-hidden="true"></i>
      {{ paused ? 'Reanudar' : 'Pausar' }}
    </button>
    <span class="mk__progress"></span>
  </header>
</template>

<style scoped lang="scss">
@use './styles/bar';
</style>
