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
      <RouterView v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </RouterView>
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

// Cambio de página: la que sale se apaga rápido y la nueva aparece suave. Sin
// transform: crearía un contenedor para los position: fixed (sidebar, barras) y saltarían.
.page-enter-active { transition: opacity .35s ease; }
.page-leave-active { transition: opacity .16s ease; }
.page-enter-from, .page-leave-to { opacity: 0; }

// Fundido genérico (<Transition name="fade">) para quien no define el suyo.
.fade-enter-active, .fade-leave-active { transition: opacity .25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
