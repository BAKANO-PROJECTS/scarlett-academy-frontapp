<script setup lang="ts">
import { CREDENTIALS, c } from './content'
import { useMediaKitData } from './useMediaKitData'

// "Recién publicado" y credenciales que la respaldan.
const { data } = useMediaKitData()
</script>

<template>
  <section v-if="data?.recent?.length" class="band">
    <p class="eyebrow mk-reveal">Recién publicado</p>
    <h2 class="mk-reveal">Lo último en su Instagram</h2>
    <ul class="recent">
      <li v-for="m in data.recent.slice(0, 8)" :key="m.id" class="mk-reveal">
        <a :href="m.permalink" target="_blank" rel="noopener">
          <img :src="m.image" alt="Publicación reciente de Scarlett" width="300" height="375" loading="lazy" />
          <span><i class="fa-solid fa-heart" aria-hidden="true"></i> {{ c(m.likes) }}</span>
        </a>
      </li>
    </ul>
  </section>

  <section class="band">
    <p class="eyebrow mk-reveal">Respaldo</p>
    <h2 class="mk-reveal">No es solo contenido: está certificada</h2>
    <ul class="creds">
      <li v-for="[seal, what] in CREDENTIALS" :key="seal" class="mk-reveal"><b>{{ seal }}</b>{{ what }}</li>
    </ul>
    <a class="ghost mk-reveal" href="/#certificaciones">Ver los certificados</a>
  </section>
</template>

<style scoped lang="scss">
@use './styles/eyebrow';
@use './styles/band';
@use './styles/buttons';
@use './styles/proof';
</style>
