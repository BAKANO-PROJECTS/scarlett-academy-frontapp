<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { isPlanId } from '@/config/coaching'
// import { useUserStore } from '@/stores/user'
import TheNav from '@/components/layout/TheNav.vue'
import TheFooter from '@/components/layout/TheFooter.vue'
// import AppPreloader from '@/components/ui/AppPreloader.vue'


const route = useRoute()
// const userStore = useUserStore()
// const preloaded = ref(false)

// const showPreloader = computed(
//   () => !userStore.isAuthenticated && route.name === 'home' && !preloaded.value,
// )

const isDashboard = computed(() => route.path.startsWith('/app') || route.path.startsWith('/admin'))

/**
 * Las pantallas de autenticación son de pantalla completa: traen su propia
 * marca, su foto de fondo y su enlace de vuelta. Con el nav y el footer
 * alrededor, la tarjeta quedaba descentrada y la página scrolleaba sin motivo.
 */
const AUTH_ROUTES = new Set([
  'login',
  'register',
  'verify-email',
  'forgot-password',
  'reset-password',
  'payment-result',
  'pay-response',
  'media-kit',
  'presale',
  'scripts',
])
const isStandalone = computed(
  () => isDashboard.value || (route.name === 'coaching' && isPlanId(route.query.comprar)) || AUTH_ROUTES.has(String(route.name ?? '')),
)
</script>

<template>
  <div class="app">
    <!-- <AppPreloader v-if="showPreloader" @done="preloaded = true" /> -->
    <TheNav v-if="!isStandalone" />
    <main class="app__main" :class="{ 'app__main--dashboard': isDashboard }">
      <RouterView />
    </main>
    <TheFooter v-if="!isStandalone" />
  </div>
</template>

<style lang="scss">
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg);
  color: var(--text);
}

.app__main {
  flex: 1 1 auto;
}

// Solo se mueven las capturas. La página real conserva sus barras fijas.
@media (prefers-reduced-motion: no-preference) {
  html[data-page-motion] {
    &::view-transition-old(root), &::view-transition-new(root) {
      mix-blend-mode: normal;
      animation: page-depth .38s cubic-bezier(.32, 0, .18, 1) both;
    }
    &[data-page-motion="forward"]::view-transition-new(root),
    &[data-page-motion="back"]::view-transition-old(root) {
      z-index: 1;
      overflow: clip;
      animation-name: page-reveal;
      box-shadow: 0 -10px 44px rgba($lpb-cafe, .12);
    }
    &[data-page-motion="back"]::view-transition-old(root),
    &[data-page-motion="back"]::view-transition-new(root) {
      animation-direction: reverse;
      animation-duration: .32s;
    }
  }
}
@keyframes page-depth {
  to { transform: scale(1.025); filter: brightness(.9); }
}
@keyframes page-reveal {
  from { transform: translateY(100%); border-radius: 32px 32px 0 0; }
  to { transform: translateY(0); border-radius: 0; }
}

// Fundido genérico (<Transition name="fade">) para quien no define el suyo.
.fade-enter-active, .fade-leave-active { transition: opacity .25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
