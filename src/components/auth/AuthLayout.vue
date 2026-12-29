<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'
import { useCloudinary } from '@/composables/useCloudinary'

const props = defineProps<{
  title: string
  subtitle?: string
  compact?: boolean
}>()
const heading = ref<HTMLElement>()
onMounted(() => {
  if (props.compact) heading.value?.focus()
})

const { scarlett } = useCloudinary()
const aside = scarlett('editorial', { w: 1100, h: 1500, crop: 'fill', gravity: 'face' })
const asideSm = scarlett('editorial', { w: 700, h: 950, crop: 'fill', gravity: 'face' })
</script>

<template>
  <section class="auth" :class="{ 'auth--compact': compact }">
    <!-- Columna editorial: da contexto de marca a quien llega desde un correo -->
    <aside class="auth__aside" aria-hidden="true">
      <img
        class="auth__aside-img"
        :src="aside"
        :srcset="`${asideSm} 700w, ${aside} 1100w`"
        sizes="45vw"
        alt=""
        loading="lazy"
        decoding="async"
        width="1100"
        height="1500"
      />
      <div class="auth__aside-veil" />
      <blockquote class="auth__quote">
        Fuerza <em>con ciencia.</em>
      </blockquote>
    </aside>

    <div class="auth__main">
      <div class="auth__card">
        <RouterLink :to="{ name: 'home' }" class="auth__brand">
          <BrandWordmark size="sm" />
        </RouterLink>

        <h1 ref="heading" class="auth__title" tabindex="-1">{{ title }}</h1>
        <p v-if="subtitle" class="auth__subtitle">{{ subtitle }}</p>

        <slot />
      </div>

      <RouterLink :to="{ name: 'home' }" class="auth__back">← Volver al sitio</RouterLink>
    </div>
  </section>
</template>

<style lang="scss" scoped>
// Celular primero: foto arriba en franja, tarjeta debajo. Desde 1000px, dos columnas.
$ink: $lpb-vino;
$display: 'Montserrat', $font-sans;

.auth {
  min-height: 100svh; display: flex; flex-direction: column;
  @include aurora; color: $lpb-paper;
}

.auth__aside { position: relative; height: 34svh; min-height: 220px; overflow: hidden; }
.auth__aside-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 18%; }
.auth__aside-veil { position: absolute; inset: 0; background: linear-gradient(180deg, rgba($ink, .1) 0%, rgba($ink, .35) 55%, $ink 100%); }
.auth__quote {
  position: absolute; left: 16px; right: 16px; bottom: 1.25rem; margin: 0;
  font-family: $display; font-weight: 900; text-transform: uppercase; letter-spacing: -.04em; line-height: 1;
  font-size: clamp(1.8rem, 8vw, 3.4rem); color: $lpb-paper; max-width: 12ch;
  em { font-style: normal; color: $lpb-aqua; }
}

.auth__main {
  flex: 1; display: flex; flex-direction: column; align-items: center; gap: 1.25rem;
  padding: 0 16px calc(2rem + env(safe-area-inset-bottom)); margin-top: -1rem; position: relative; z-index: 1;
}
.auth__card {
  width: 100%; max-width: 460px; background: $lpb-paper; color: $ink; border-radius: 28px;
  padding: 1.75rem 1.25rem 2rem; box-shadow: 0 30px 70px -30px rgba(0, 0, 0, .6);
}
.auth__brand { --wordmark-accent: #{$lpb-amber}; display: inline-flex; margin-bottom: 1.5rem; color: $ink; }
.auth__title {
  font-family: $display; font-weight: 900; text-transform: uppercase; letter-spacing: -.03em; line-height: 1;
  font-size: clamp(1.8rem, 7vw, 2.4rem); margin: 0 0 .6rem; color: $ink; text-wrap: balance;
}
.auth__subtitle { margin: 0 0 1.75rem; max-width: 42ch; color: rgba($ink, .72); line-height: 1.6; }
.auth--compact .auth__title {
  font-family: $font-display;
  text-transform: none;
  font-weight: 600;
  outline: none;
  line-height: 1.1;
}
.auth__back {
  min-height: 44px; display: inline-flex; align-items: center;
  font-family: $display; font-weight: 800; font-size: .72rem; letter-spacing: .12em; text-transform: uppercase;
  color: rgba($lpb-paper, .75); text-decoration: none; &:hover { color: $lpb-gold; }
}

@media (max-width: 999px) {
  .auth--compact {
    .auth__aside { height: 19svh; min-height: 110px; max-height: 180px; }
    .auth__quote { display: none; }
    .auth__card { padding-block: 1.25rem; }
    .auth__brand { margin-bottom: 1rem; }
    .auth__subtitle { margin-bottom: 1rem; }
    .auth__main { gap: .5rem; }
  }
}
@media (min-width: 1000px) {
  .auth { flex-direction: row; }
  .auth__aside { flex: 0 0 46%; height: auto; min-height: 100svh; }
  .auth__aside-veil { background: linear-gradient(180deg, rgba($ink, .15) 0%, rgba($ink, .25) 50%, rgba($ink, .9) 100%); }
  .auth__quote { left: clamp(2rem, 4vw, 3.5rem); bottom: clamp(2.5rem, 5vw, 4rem); }
  .auth__main { justify-content: center; margin-top: 0; padding: 3rem; }
  .auth__card { padding: 2.75rem; }
}
</style>
