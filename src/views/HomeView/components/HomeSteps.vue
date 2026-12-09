<script setup lang="ts">
/** Cómo empiezas: los tres pasos. */
import { RouterLink } from 'vue-router'
import { STEPS } from '../content'
</script>

<template>
  <section id="como-funciona" class="band" aria-labelledby="pasos-title">
    <div class="wrap">
      <h2 id="pasos-title" class="display display--md">Así<br /><span>empiezas.</span></h2>
      <ol class="steps">
        <li v-for="(s, i) in STEPS" :key="s.title" class="step reveal">
          <span class="step__n" aria-hidden="true">{{ i + 1 }}</span>
          <div><h3>{{ s.title }}</h3><p>{{ s.text }}</p></div>
        </li>
      </ol>
      <RouterLink :to="{ name: 'coaching' }" class="pill">Responder las 7 preguntas <span aria-hidden="true">↘</span></RouterLink>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../styles/tokens' as *;
@use '../styles/base';
@use '../styles/pill';
@use '../styles/band';
@use '../styles/reveal';

.steps { list-style: none; padding: 0; margin: 0 0 2.5rem; display: flex; flex-direction: column; gap: 1.5rem; }
.step {
  display: flex; gap: 1rem; align-items: flex-start;
  &__n { flex-shrink: 0; width: 3rem; height: 3rem; border-radius: 50%; background: $lime; color: $ink; font-family: $display; font-weight: 900; font-size: 1.3rem; display: grid; place-items: center; }
  h3 { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.2rem; margin-bottom: .25rem; }
  p { color: rgba($paper, .75); }
}

@media (min-width: 1000px) {
  .steps { flex-direction: row; > * { flex: 1 1 0; } }
}
</style>
