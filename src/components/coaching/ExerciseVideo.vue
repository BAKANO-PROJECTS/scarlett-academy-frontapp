<script setup lang="ts">
import { ref } from 'vue'
import { trainingService } from '@/services/trainingService'

const props = defineProps<{ videoKey: string; label: string }>()
const url = ref('')
const loading = ref(false)
const error = ref(false)

async function play() {
  loading.value = true
  error.value = false
  try {
    url.value = (await trainingService.video(props.videoKey)).data.data.url
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="demo">
    <button v-if="!url" type="button" :disabled="loading" @click="play">
      <i class="fa-solid fa-circle-play" aria-hidden="true"></i>
      {{ loading ? 'Cargando…' : error ? 'Reintentar' : label }}
    </button>
    <p v-if="error" role="alert">No pudimos cargar el video. Inténtalo de nuevo.</p>
    <template v-if="url">
      <iframe :src="url" :title="label" class="letts-change" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen />
      <button type="button" @click="url = ''">Cerrar video</button>
    </template>
  </div>
</template>

<style scoped lang="scss">
.demo { display: grid; gap: .5rem; margin-block: .75rem; }
button { display: flex; align-items: center; justify-content: center; gap: .5rem; font: 700 .95rem $font-sans; min-height: 48px; color: $letts-cacao; background: $letts-piel; border-radius: 14px; }
button:focus-visible { outline: 3px solid $letts-cacao; outline-offset: 3px; }
iframe { width: 100%; aspect-ratio: 16/9; border: 0; border-radius: 14px; background: $letts-cacao; }
</style>
