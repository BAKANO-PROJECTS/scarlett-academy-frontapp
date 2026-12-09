<script setup lang="ts">
/** Sobre Scarlett y sus redes. */
import { SOCIALS } from '@/config/site'
import { useHomeImage } from '../useHomeImage'

const img = useHomeImage()
</script>

<template>
  <section id="scarlett" class="about" aria-labelledby="about-title">
    <figure class="about__photo"><img :src="img('editorial', 900, 1100)" alt="Retrato de Scarlett Córdova" width="900" height="1100" loading="lazy" /></figure>
    <div class="about__copy">
      <p class="kicker kicker--lime">Fuerza con ciencia</p>
      <h2 id="about-title" class="display display--md">Soy<br /><span>Scarlett.</span></h2>
      <p>Organizo tus rutinas, la progresión de cargas y la técnica de cada ejercicio, para que sepas qué entrenar y cómo avanzar desde tu nivel.</p>
      <ul class="socials" aria-label="Scarlett en redes">
        <li v-for="s in SOCIALS" :key="s.name">
          <a :href="s.url" class="social" target="_blank" rel="noopener noreferrer">
            <i :class="['fa-brands', s.icon]" aria-hidden="true" />
            <span class="social__text">
              <strong>{{ s.followers }}</strong>
              <span>Seguidores en {{ s.name }}</span>
            </span>
            <span class="social__go" aria-hidden="true">↗</span>
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../styles/tokens' as *;
@use '../styles/base';
@use '../styles/pill';

.about {
  display: flex; flex-direction: column; @include aurora;
  &__photo { margin: 0; img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; } }
  &__copy { padding: 3rem 16px 4rem; display: flex; flex-direction: column; gap: 1rem; > p:not(.kicker) { color: rgba($paper, .85); max-width: 46ch; font-size: 1.05rem; } .display--md { margin-bottom: .5rem; } .text-cta { margin-top: .5rem; } }
}
.socials { list-style: none; padding: 0; margin: 1rem 0 0; display: flex; flex-direction: column; gap: .75rem;
  li { flex: 1 1 0; } }
.social {
  display: flex; align-items: center; gap: .9rem; min-height: 76px; padding: .9rem 1.1rem; border-radius: 22px;
  background: rgba($paper, .06); box-shadow: inset 0 0 0 1px rgba($paper, .1); color: $paper; text-decoration: none;
  transition: background .3s ease, box-shadow .3s ease, transform .35s $ease-soft;
  i { flex-shrink: 0; width: 2.9rem; height: 2.9rem; border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 1.45rem; color: $lime; background: rgba($lime, .14); }
  &__text { display: flex; flex-direction: column; gap: .15rem; line-height: 1.1;
    strong { font-family: $display; font-weight: 900; font-size: 1.75rem; letter-spacing: -.02em; color: $lime; }
    span { font-size: .82rem; color: rgba($paper, .75); } }
  &__go { margin-left: auto; font-size: 1.1rem; color: rgba($paper, .6); transition: translate .35s $ease-soft, color .3s ease; }
  &:hover { background: rgba($paper, .1); box-shadow: inset 0 0 0 1px rgba($lime, .45);
    .social__go { color: $lime; translate: 2px -2px; } }
  &:active { transform: scale(.98); }
  &:focus-visible { outline: 3px solid $lime; outline-offset: 3px; }
}
@media (hover: hover) { .social:hover { transform: translateY(-2px); } }
@media (min-width: 480px) { .socials { flex-direction: row; } }
@media (prefers-reduced-motion: reduce) { .social, .social__go { transition: none; } .social:hover, .social:active { transform: none; } }

@media (min-width: 1000px) {
  .about { flex-direction: row; align-items: center;
    &__photo { flex: 0 0 45%; img { aspect-ratio: auto; height: 100svh; max-height: 860px; } } &__copy { flex: 1; padding: 4rem max(16px, 6vw); } }
}
</style>
