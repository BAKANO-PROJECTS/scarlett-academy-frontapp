<script setup lang="ts">
import { useMediaKitData } from './useMediaKitData'

// "Quién la ve": género, edad, países y ciudades de su audiencia.
const { audience } = useMediaKitData()
</script>

<template>
  <section v-if="audience" class="band">
    <p class="eyebrow mk-reveal">Quién la ve</p>
    <h2 class="mk-reveal">Su audiencia</h2>
    <div class="aud">
      <div v-for="(list, title) in { 'Género': audience.gender, 'Edad': audience.age, 'Países': audience.country, 'Ciudades': audience.city }" :key="title" class="aud__col mk-reveal">
        <h3>{{ title }}</h3>
        <ul>
          <li v-for="x in list" :key="x.key">
            <span>{{ x.key }}</span>
            <span class="aud__bar"><span :style="{ inlineSize: `${x.pct}%` }"></span></span>
            <b>{{ x.pct }} %</b>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use './styles/eyebrow';
@use './styles/band';
@use './styles/audience';
</style>
