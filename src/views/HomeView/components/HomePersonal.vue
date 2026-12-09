<script setup lang="ts">
/** Las 7 cosas que Scarlett conoce de ti antes de armar tu plan. */
import { RouterLink } from 'vue-router'
import { ANSWERS } from '../content'
</script>

<template>
  <section id="programas" class="band band--light" aria-labelledby="personal-title">
    <div class="wrap">
      <p class="kicker kicker--lime">Nada es igual para todas</p>
      <h2 id="personal-title" class="display display--md">Tu plan sale de<br /><span>tus respuestas.</span></h2>
      <p class="band__lead">Antes de armar tu entrenamiento, Scarlett conoce estas 7 cosas de ti. Con eso decide tus ejercicios, tus días, tus cargas y cómo avanzas.</p>
      <ol class="answers">
        <li v-for="(x, i) in ANSWERS" :key="x.q" class="answer reveal">
          <span class="answer__n" aria-hidden="true">{{ i + 1 }}</span>
          <div><h3>{{ x.q }}</h3><p>{{ x.a }}</p></div>
        </li>
      </ol>
      <RouterLink :to="{ name: 'coaching' }" class="pill pill--wine">Responder mis 7 preguntas <span aria-hidden="true">↘</span></RouterLink>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../styles/tokens' as *;
@use '../styles/base';
@use '../styles/pill';
@use '../styles/band';
@use '../styles/reveal';

.answers { list-style: none; padding: 0; margin: 0 0 2.5rem; display: flex; flex-direction: column; gap: .75rem; }
.answer {
  display: flex; gap: 1rem; align-items: flex-start; background: $lpb-crema; border-radius: 22px; padding: 1.25rem;
  &__n { flex-shrink: 0; width: 2.5rem; height: 2.5rem; border-radius: 50%; background: $ink; color: $lime; font-family: $display; font-weight: 900; display: grid; place-items: center; }
  h3 { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.05rem; margin-bottom: .2rem; }
  p { color: rgba($ink, .72); font-size: .95rem; }
}

@media (min-width: 760px) {
  .answers { flex-direction: row; flex-wrap: wrap; > * { flex: 1 1 calc(50% - .75rem); } }
}
</style>
