<script setup lang="ts">
/** Certificaciones de Scarlett y el visor del original. */
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { CERTS, type Cert } from '../content'

// Visor del certificado original. Mismo cierre animado que ExitIntent (Safari/Firefox no animan la salida del top layer).
const viewer = ref<HTMLDialogElement>()
const current = ref<Cert>(CERTS[0]!)
function openCert(c: Cert) { current.value = c; viewer.value?.showModal() }
async function closeViewer() {
  const el = viewer.value
  if (!el?.open) return
  if (!CSS.supports('overlay', 'auto')) {
    el.setAttribute('data-closing', '')
    await Promise.race([Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)), new Promise((r) => setTimeout(r, 400))])
    el.removeAttribute('data-closing')
  }
  el.close()
}
</script>

<template>
  <section id="certificaciones" class="band certs" aria-labelledby="certs-title">
    <div class="wrap">
      <p class="kicker kicker--lime">Formación con aval</p>
      <h2 id="certs-title" class="display display--md">Totalmente<br /><span>certificada.</span></h2>
      <p class="band__lead">Tu plan lo arma una entrenadora que estudió para hacerlo. Estas son sus certificaciones: puedes ver cada original y visitar la entidad que la emitió.</p>
      <ul class="certs__stats" aria-label="Resumen de formación">
        <li><strong>5</strong> certificaciones</li>
        <li><strong>+160 h</strong> de formación</li>
        <li><strong>3</strong> entidades internacionales</li>
      </ul>
      <ul class="certs__list">
        <li v-for="c in CERTS" :key="c.file" class="reveal">
          <article class="cred" :aria-labelledby="`cred-${c.file}`">
            <header class="cred__head">
              <span class="cred__seal" aria-hidden="true">{{ c.seal }}</span>
              <p class="cred__org">{{ c.org }}<span>{{ c.where }}</span></p>
              <span class="cred__badge"><i class="fa-solid fa-circle-check" aria-hidden="true" /> {{ c.badge }}</span>
            </header>
            <h3 :id="`cred-${c.file}`" class="cred__title">{{ c.title }}</h3>
            <p class="cred__to">Otorgado a <strong>Scarlett Córdova Ortiz</strong></p>
            <dl class="cred__meta">
              <div v-for="[k, v] in c.meta" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></div>
            </dl>
            <footer class="cred__actions">
              <button type="button" class="cred__view" @click="openCert(c)">
                <img :src="`/certificaciones/${c.file}.webp`" alt="" width="1280" height="960" loading="lazy" />
                Ver certificado
              </button>
              <a v-if="c.url" :href="c.url" class="cred__link" target="_blank" rel="noopener noreferrer">{{ c.site }} <span aria-hidden="true">↗</span></a>
            </footer>
          </article>
        </li>
      </ul>
      <RouterLink :to="{ name: 'coaching' }" class="pill pill--wine">Entrenar con Scarlett <span aria-hidden="true">↘</span></RouterLink>
    </div>
    <dialog ref="viewer" v-bind="{ closedby: 'any' }" class="viewer" aria-labelledby="viewer-title" @click.self="closeViewer" @cancel.prevent="closeViewer">
      <figure class="viewer__card">
        <img :src="`/certificaciones/${current.file}.webp`" :alt="`Certificado original: ${current.title}, emitido por ${current.org}`" width="1280" height="960" />
        <figcaption>
          <p class="cred__org">{{ current.org }}<span>{{ current.where }}</span></p>
          <h3 id="viewer-title">{{ current.title }}</h3>
          <div class="viewer__actions">
            <a :href="`/certificaciones/${current.file}.webp`" class="cred__link" target="_blank" rel="noopener">Tamaño completo <span aria-hidden="true">↗</span></a>
            <a v-if="current.url" :href="current.url" class="cred__link" target="_blank" rel="noopener noreferrer">{{ current.site }} <span aria-hidden="true">↗</span></a>
            <button type="button" class="viewer__close" autofocus @click="closeViewer">Cerrar</button>
          </div>
        </figcaption>
      </figure>
    </dialog>
  </section>
</template>

<style scoped lang="scss">
@use '../styles/tokens' as *;
@use '../styles/base';
@use '../styles/pill';
@use '../styles/band';
@use '../styles/reveal';

/* Certificaciones: crema, entre la noche de "Soy Scarlett" y el aqua de preguntas. */
.certs { background: $lpb-crema; color: $ink;
  .kicker { color: rgba($ink, .6); } .kicker--lime { color: $orange; }
  .display span { background: none; -webkit-text-fill-color: currentColor; color: $lpb-amber; }
  &__stats { list-style: none; padding: 0; margin: 0 0 2rem; display: flex; flex-wrap: wrap; gap: .5rem;
    li { padding: .55rem 1rem; border-radius: 999px; background: $lpb-white; box-shadow: inset 0 0 0 1px rgba($ink, .08); font-size: .88rem; color: rgba($ink, .8); }
    strong { font-family: $display; font-weight: 900; color: $ink; } }
  &__list { list-style: none; padding: 0; margin: 0 0 2.5rem; display: flex; flex-direction: column; gap: 1rem;
    li { min-width: 0; } }
}
.cred {
  position: relative; height: 100%; display: flex; flex-direction: column; gap: .9rem;
  padding: 1.4rem 1.25rem 1.25rem; border-radius: 24px; overflow: hidden;
  background:
    radial-gradient(120% 60% at 100% 0%, rgba($lpb-aqua, .16), transparent 60%),
    radial-gradient(90% 50% at 0% 0%, rgba($lpb-celeste, .22), transparent 60%),
    $lpb-white;
  box-shadow: inset 0 0 0 1px rgba($ink, .07), 0 24px 44px -30px rgba($ink, .5);
  transition: transform .4s $ease-soft, box-shadow .3s ease;
  // Filete doble, como el borde de un diploma.
  &::before { content: ''; position: absolute; inset: 6px; border-radius: 19px; border: 1px solid rgba($lpb-cafe-medio, .18); pointer-events: none; }
  &__head { display: flex; align-items: center; gap: .8rem; }
  &__seal {
    flex-shrink: 0; width: 3.4rem; height: 3.4rem; border-radius: 50%; display: grid; place-items: center;
    font-family: $display; font-weight: 900; font-size: .78rem; letter-spacing: .02em; color: $lpb-aqua;
    background: radial-gradient(circle at 30% 25%, $lpb-cafe-medio, $lpb-cafe 70%);
    box-shadow: 0 0 0 3px $lpb-white, 0 0 0 5px rgba($lpb-aqua, .9), 0 10px 18px -8px rgba($ink, .6);
  }
  &__org { margin: 0; flex: 1; min-width: 0; font-size: .74rem; font-weight: 700; line-height: 1.3; color: rgba($ink, .78);
    span { display: block; margin-top: .15rem; font-weight: 800; font-size: .66rem; letter-spacing: .14em; text-transform: uppercase; color: $lpb-cafe-medio; } }
  &__badge { flex-shrink: 0; align-self: flex-start; display: inline-flex; align-items: center; gap: .35rem; padding: .3rem .6rem; border-radius: 999px;
    font-size: .7rem; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; color: $ink; background: rgba($lpb-aqua, .35); }
  &__title { font-family: $display; font-weight: 900; font-size: 1.3rem; line-height: 1.1; letter-spacing: -.02em; text-wrap: balance; }
  &__to { font-size: .86rem; color: rgba($ink, .72); strong { color: $ink; } }
  &__meta { margin: 0; display: flex; flex-wrap: wrap; gap: .5rem 1.4rem; padding-top: .9rem; border-top: 1px dashed rgba($ink, .18);
    dt { font-size: .64rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: rgba($ink, .55); }
    dd { margin: .15rem 0 0; font-family: $display; font-weight: 800; font-size: .92rem; font-variant-numeric: tabular-nums; } }
  &__actions { margin-top: auto; display: flex; flex-wrap: wrap; align-items: center; gap: .6rem 1rem; }
  &__view {
    display: inline-flex; align-items: center; gap: .65rem; min-height: 48px; padding: .3rem 1rem .3rem .3rem; border: 0; border-radius: 999px; cursor: pointer;
    font: inherit; font-family: $display; font-weight: 800; font-size: .8rem; text-transform: uppercase; letter-spacing: .04em;
    color: $lpb-crema; background: $lpb-cafe; transition: background .3s ease, transform .3s $ease-soft;
    img { width: 52px; height: 40px; object-fit: cover; border-radius: 999px; }
    &:hover { background: $lpb-vino-light; }
    &:active { transform: scale(.97); }
  }
  &__link { display: inline-flex; align-items: center; gap: .3rem; min-height: 44px; font-size: .86rem; font-weight: 700; color: $ink;
    text-decoration: underline; text-decoration-color: rgba($lpb-aqua, .9); text-decoration-thickness: 2px; text-underline-offset: 4px;
    &:hover { text-decoration-color: $ink; } }
  &__view:focus-visible, &__link:focus-visible { outline: 3px solid $ink; outline-offset: 3px; }
}
@media (hover: hover) { .cred:hover { transform: translateY(-4px); box-shadow: inset 0 0 0 1px rgba($ink, .07), 0 32px 54px -30px rgba($ink, .6); } }
@media (min-width: 720px) { .certs__list { flex-direction: row; flex-wrap: wrap; justify-content: center; li { flex: 0 0 calc((100% - 1rem) / 2); } } }
@media (min-width: 1100px) { .certs__list li { flex-basis: calc((100% - 2rem) / 3); } }

/* Visor del original */
.viewer {
  position: fixed; inset: 0; margin: auto; height: fit-content; max-height: calc(100dvh - 32px);
  width: min(960px, calc(100% - 24px)); max-width: none; border: 0; padding: 0; background: transparent; overflow: auto; overscroll-behavior: contain;
  opacity: 0;
  transition-property: opacity, transform, display, overlay; transition-duration: $dur-exit; transition-timing-function: $ease-exit; transition-behavior: allow-discrete;
  @media (prefers-reduced-motion: no-preference) { transform: translateY(2rem) scale(.98); }
  &::backdrop { background: rgba($lpb-cafe, 0); overflow: hidden; overscroll-behavior: contain;
    transition-property: background-color, display, overlay; transition-duration: $dur-exit; transition-behavior: allow-discrete; }
  &__card { margin: 0; border-radius: 24px; overflow: hidden; background: $lpb-crema; color: $ink;
    img { display: block; width: 100%; height: auto; max-height: 70dvh; object-fit: contain; background: $lpb-cafe; }
    figcaption { padding: 1.1rem 1.25rem 1.25rem; display: flex; flex-direction: column; gap: .4rem; }
    h3 { font-family: $display; font-weight: 900; font-size: 1.2rem; line-height: 1.15; } }
  &__actions { display: flex; flex-wrap: wrap; align-items: center; gap: .25rem 1.2rem; }
  &__close { margin-left: auto; min-height: 44px; padding: 0 1.3rem; border: 0; border-radius: 999px; cursor: pointer;
    font: inherit; font-weight: 800; color: $lpb-crema; background: $lpb-cafe;
    &:focus-visible { outline: 3px solid $ink; outline-offset: 3px; } }
}
.viewer[open]:where(:not([data-closing])) {
  opacity: 1; transition-duration: $dur-enter; transition-timing-function: $ease-soft;
  @starting-style { opacity: 0; }
  @media (prefers-reduced-motion: no-preference) { transform: none; @starting-style { transform: translateY(2rem) scale(.98); } }
  &::backdrop { background: rgba($lpb-cafe, .82); transition-duration: $dur-enter; @starting-style { background: rgba($lpb-cafe, 0); } }
}
@media (prefers-reduced-motion: reduce) { .cred, .cred__view { transition: none; } .cred:hover { transform: none; } }
</style>
