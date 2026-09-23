<script setup lang="ts">
import { ref, useId } from 'vue'

defineProps<{ beforeSrc: string; afterSrc: string }>()
const position = ref(50)
const sliderId = useId()
</script>

<template>
  <section class="transformation" aria-labelledby="transformation-title">
    <header><p class="transformation__label">Mi proceso</p><h2 id="transformation-title">Mi antes.<br />Mi ahora.</h2><p>Una parte de mi historia, en imágenes.</p></header>
    <div class="transformation__comparison">
      <div class="transformation__photos" :style="{ '--position': `${position}%` }">
        <img :src="afterSrc" alt="Scarlett después de su transformación" width="900" height="1200" loading="lazy" />
        <div class="transformation__before"><img :src="beforeSrc" alt="Scarlett antes de su transformación" width="900" height="1200" loading="lazy" /></div>
        <span class="transformation__tag transformation__tag--before">Antes</span><span class="transformation__tag transformation__tag--after">Ahora</span>
        <span class="transformation__divider" aria-hidden="true"><span>↔</span></span>
        <input :id="sliderId" v-model.number="position" type="range" min="0" max="100" step="1" aria-label="Comparar el antes y el ahora de Scarlett" :aria-valuetext="`${position}% de la foto de antes visible`" />
      </div>
      <label :for="sliderId">Desliza para comparar <span aria-hidden="true">↔</span></label>
      <p class="transformation__note">Mi experiencia personal. Cada proceso es diferente.</p>
    </div>
  </section>
</template>

<style scoped lang="scss">
.transformation { width: min(1280px, 88%); margin-inline: auto; padding-block: clamp(4rem, 8vw, 8rem); display: grid; grid-template-columns: 1fr 1fr; gap: 10%; align-items: center; color: $lpb-black; }
.transformation__label { font-family: $font-mono; font-size: .65rem; text-transform: uppercase; letter-spacing: .16em; margin-bottom: 2rem; }
.transformation h2 { font-family: $font-display; font-size: clamp(2.5rem, 4.6vw, 4.7rem); line-height: 1.08; font-weight: 400; letter-spacing: -.055em; margin-bottom: 1.5rem; }
.transformation header > p:last-child { font-size: .9rem; color: $lpb-muted; }
.transformation__photos { aspect-ratio: 3 / 4; position: relative; overflow: hidden; background: $lpb-cream; > img, .transformation__before img { width: 100%; height: 100%; object-fit: cover; object-position: center top; } }
.transformation__before { position: absolute; inset: 0; clip-path: inset(0 calc(100% - var(--position)) 0 0); }
.transformation__tag { position: absolute; top: 1rem; background: $lpb-paper; color: $lpb-black; padding: .4rem .7rem; font-size: .65rem; &--before { left: 1rem; } &--after { right: 1rem; } }
.transformation__divider { position: absolute; top: 0; bottom: 0; left: var(--position); width: 2px; transform: translateX(-50%); background: $lpb-paper; pointer-events: none; > span { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: $lpb-paper; color: $lpb-black; font-size: 1.1rem; box-shadow: 0 2px 12px #0002; } }
.transformation input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: ew-resize; margin: 0; }
.transformation__photos:focus-within { outline: 3px solid $lpb-green-dark; outline-offset: 4px; }
.transformation label { display: flex; justify-content: space-between; margin-top: 1rem; font-size: .8rem; }
.transformation__note { margin-top: .6rem; font-size: .7rem; color: $lpb-muted; }
@media (max-width: 700px) { .transformation { grid-template-columns: 1fr; gap: 2.5rem; } }
</style>
