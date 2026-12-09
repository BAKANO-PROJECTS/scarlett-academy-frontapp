<script setup lang="ts">
/** Cierre con la foto a pantalla completa. */
import { RouterLink } from 'vue-router'
import { useHomeImage } from '../useHomeImage'

const img = useHomeImage()
</script>

<template>
  <section class="closing" aria-labelledby="closing-title">
    <img :src="img('heroine', 1600, 1000)" alt="" width="1600" height="1000" loading="lazy" />
    <div class="closing__copy">
      <h2 id="closing-title" class="display">Empieza<br /><span>por ti.</span></h2>
      <RouterLink :to="{ name: 'coaching' }" class="pill">Quiero mi asesoría <span aria-hidden="true">↘</span></RouterLink>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../styles/tokens' as *;
@use '../styles/base';
@use '../styles/pill';

.closing {
  position: relative; isolation: isolate; overflow: hidden; min-height: 70svh; display: flex; align-items: flex-end;
  img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 25%; z-index: -2; }
  &::after { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(0deg, rgba($ink, .95) 15%, rgba($ink, .2) 70%); }
  &__copy { padding: 3rem 16px calc(3rem + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 1.5rem; align-items: flex-start; }
}

@media (min-width: 1000px) {
  .closing__copy { padding-inline: max(16px, calc((100% - 1200px) / 2)); padding-bottom: 5rem; }
}
</style>
