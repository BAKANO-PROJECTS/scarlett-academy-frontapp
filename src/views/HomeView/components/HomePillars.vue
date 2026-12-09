<script setup lang="ts">
/** Qué incluye la asesoría: cuatro pilares. */
import { PILLARS } from '../content'
</script>

<template>
  <section class="band" aria-labelledby="incluye-title">
    <div class="wrap">
      <p class="kicker kicker--lime">Asesorías online</p>
      <h2 id="incluye-title" class="display display--md">Cuatro cosas que<br /><span>solo da Scarlett.</span></h2>
      <div class="pillars">
        <article v-for="(p, i) in PILLARS" :key="p.title" class="pillar reveal">
          <span class="pillar__n" aria-hidden="true">0{{ i + 1 }}</span>
          <h3>{{ p.title }}</h3>
          <p>{{ p.text }}</p>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../styles/tokens' as *;
@use '../styles/base';
@use '../styles/band';
@use '../styles/reveal';

.pillars { display: flex; flex-direction: column; gap: 1rem; }
.pillar {
  background: rgba($paper, .05); border-radius: 24px; padding: 1.5rem;
  &__n { font-family: $display; font-weight: 900; color: $lpb-aqua; font-size: 1rem; }
  h3 { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.35rem; margin: .5rem 0; }
  p { color: rgba($paper, .75); }
}

@media (min-width: 760px) {
  .pillars { flex-direction: row; flex-wrap: wrap; > * { flex: 1 1 calc(50% - 1rem); } }
}
@media (min-width: 1000px) {
  .pillars > * { flex-basis: calc(25% - 1rem); }
}
</style>
