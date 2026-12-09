<script setup lang="ts">
import { useMediaKitData } from './useMediaKitData'

// "Las cifras": seguidores y alcance de los últimos 28 días, en vivo desde la API de Instagram.
const { data, stats } = useMediaKitData()
</script>

<template>
  <section class="band live-band">
    <p class="eyebrow mk-reveal">Las cifras</p>
    <h2 class="mk-reveal">¿Todavía te mandan el media kit en PDF?</h2>
    <p class="lead mk-reveal">
      Acá somos más avanzados. Estas cifras salen directo de la API de Instagram y se actualizan solas.
      Nada de capturas de hace tres meses.
    </p>
    <ul class="stats">
      <li v-for="s in stats" :key="s.label" class="stat mk-reveal">
        <strong>{{ s.value }}</strong>
        <span>{{ s.label }}</span>
        <em v-if="s.live && data" class="stat__live">en vivo</em>
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
@use './styles/eyebrow';
@use './styles/band';
@use './styles/stats';
</style>
