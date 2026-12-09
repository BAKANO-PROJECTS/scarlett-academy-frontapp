<script setup lang="ts">
/**
 * Home de scarlettcordova.com. Estilo del funnel del ebook (fondo oscuro cálido,
 * titulares en mayúsculas, naranja + lima). Textos sacados de su material:
 * planes de suscripción y formulario de ingreso. Método SK (otro proyecto) solo como enlace externo.
 * Cada sección vive en components/; los precios se cargan aquí y se comparten (usePricing).
 */
import { onBeforeUnmount, onMounted, ref, type ComponentPublicInstance } from 'vue'
import { RouterLink } from 'vue-router'
import { provideHomePricing } from './usePricing'
import HomeHero from './components/HomeHero.vue'
import HomePersonal from './components/HomePersonal.vue'
import HomePillars from './components/HomePillars.vue'
import HomePlans from './components/HomePlans.vue'
import HomeSteps from './components/HomeSteps.vue'
import HomeAbout from './components/HomeAbout.vue'
import HomeCerts from './components/HomeCerts.vue'
import HomeFaq from './components/HomeFaq.vue'
import HomeClosing from './components/HomeClosing.vue'

const { price, annualIsPresale, money, load } = provideHomePricing()

const hero = ref<ComponentPublicInstance | null>(null)
const finalCta = ref<ComponentPublicInstance | null>(null)
const showBar = ref(false)
let observer: IntersectionObserver | undefined

onMounted(async () => {
  if (typeof fbq !== 'undefined') fbq('track', 'ViewContent', { content_name: 'Scarlett Córdova — Home', content_type: 'product_group' })
  // La barra de compra aparece al dejar atrás el hero y se esconde en el cierre, que ya tiene su botón.
  const heroEl = hero.value?.$el as Element | undefined
  const finalEl = finalCta.value?.$el as Element | undefined
  const seen = new Map<Element, boolean>()
  observer = new IntersectionObserver((entries) => {
    for (const e of entries) seen.set(e.target, e.isIntersecting)
    showBar.value = !seen.get(heroEl!) && !seen.get(finalEl!)
  })
  if (heroEl) observer.observe(heroEl)
  if (finalEl) observer.observe(finalEl)
  await load()
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="home">
    <!-- Hero -->
    <HomeHero ref="hero" />
    <!-- Personalizado -->
    <HomePersonal />
    <!-- Qué incluye -->
    <HomePillars />
    <!-- Planes -->
    <HomePlans />
    <!-- Cómo funciona -->
    <HomeSteps />
    <!-- Sobre Scarlett -->
    <HomeAbout />
    <!-- Certificaciones -->
    <HomeCerts />
    <!-- Preguntas -->
    <HomeFaq />
    <!-- Cierre -->
    <HomeClosing ref="finalCta" />

    <!-- Barra de compra -->
    <div class="bar" :class="{ 'is-visible': showBar }" :inert="!showBar">
      <p class="bar__price">
        <span>{{ annualIsPresale ? 'Anual VIP · preventa' : 'Asesoría desde' }}</span>
        <strong>{{ annualIsPresale ? money(price.annual) : money(price.monthly) }}</strong>
      </p>
      <RouterLink :to="{ name: 'coaching' }" class="pill pill--sm">Empezar <span aria-hidden="true">↘</span></RouterLink>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use './styles/tokens' as *;
@use './styles/pill';

.home {
  background: $ink;
  color: $paper;
  font-family: $font-sans;
  padding-top: var(--header-h);
  p { line-height: 1.6; margin: 0; }
}

/* Barra fija de compra */
.bar {
  position: fixed; inset: auto 0 0; z-index: 900;
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: .75rem 16px calc(.75rem + env(safe-area-inset-bottom));
  background: rgba($ink, .96); backdrop-filter: blur(10px);
  translate: 0 110%; transition: translate .3s ease;
  &.is-visible { translate: 0 0; }
  &__price { display: flex; flex-direction: column; line-height: 1.2;
    span { font-family: $display; font-weight: 800; font-size: .65rem; text-transform: uppercase; letter-spacing: .1em; color: $lime; }
    strong { font-family: $display; font-weight: 900; font-size: 1.6rem; } }
}

@media (prefers-reduced-motion: reduce) { .bar { transition: none; } }

@media (min-width: 760px) {
  .bar { padding-inline: max(16px, calc((100% - 1200px) / 2)); }
}
</style>
