<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { adminLinks, studentLinks, accountLink, creditLink } from '@/config/admin'
import DashboardSidebar from './DashboardSidebar.vue'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'
import DashboardPageHeader from './DashboardPageHeader.vue'
import DashboardSkeleton from './DashboardSkeleton.vue'
import { createStudentPreview, previewKey } from './studentPreview'

const props = defineProps<{ admin?: boolean }>()
const user = useUserStore()
const router = useRouter()
const route = useRoute()
const previewData = !props.admin && user.role === 'admin' ? createStudentPreview() : null
const preview = computed(() => !!previewData && route.name !== 'settings')
if (previewData) provide(previewKey, previewData)

const narrow = window.matchMedia('(max-width: 960px)')
const mobile = ref(narrow.matches)
const open = ref(false)
const menuButton = ref<HTMLButtonElement>()
const loading = ref(false)
const title = computed(() => [...adminLinks, ...studentLinks, accountLink, creditLink]
  .find(item => item.name === route.name)?.label ?? 'Mi asesoría')
const collapsed = ref(false)
try { collapsed.value = localStorage.getItem('academy-sidebar') === 'collapsed' } catch { /* almacenamiento desactivado */ }
function toggleWidth() {
  collapsed.value = !collapsed.value
  try { localStorage.setItem('academy-sidebar', collapsed.value ? 'collapsed' : 'expanded') } catch { /* opcional */ }
}

const modal = computed(() => open.value && mobile.value)
function close() {
  if (!open.value) return
  open.value = false
  void nextTick(() => menuButton.value?.focus({ preventScroll: true }))
}
function resize() {
  mobile.value = narrow.matches
  open.value = false
}
watch(modal, (active, _, cleanup) => {
  if (!active) return
  const style = document.documentElement.style
  const previous = style.overflow
  style.overflow = 'hidden'
  cleanup(() => { style.overflow = previous })
})

const before = router.beforeEach(() => { loading.value = true })
const after = router.afterEach(() => { loading.value = false; close() })
const failed = router.onError(() => { loading.value = false; close() })
onMounted(() => narrow.addEventListener('change', resize))
onBeforeUnmount(() => {
  narrow.removeEventListener('change', resize)
  before()
  after()
  failed()
})
</script>

<template>
  <div class="workspace" :class="{ 'is-collapsed': collapsed && !mobile }">
    <DashboardSidebar :admin="admin" :preview="preview" :mobile="mobile" :open="modal"
      :collapsed="collapsed && !mobile" @close="close" @collapse="toggleWidth" />
    <div class="workspace__main" :inert="modal">
      <header class="toolbar">
        <button ref="menuButton" type="button" aria-label="Abrir menú" aria-controls="academy-sidebar"
          :aria-expanded="modal" class="menu-toggle" @click="open = true">
          <i class="fa-solid fa-bars" aria-hidden="true"></i>
        </button>
        <span class="toolbar__title">{{ route.name === 'paid-intake' ? 'Tu rutina' : title }}</span>
        <RouterLink v-if="mobile && !admin && user.role !== 'admin'" class="mobile-brand" to="/app" aria-label="Lett’s · Mi asesoría">
          <BrandWordmark variant="mono" />
        </RouterLink>
        <RouterLink v-if="admin" class="switch" :to="{ name: 'dashboard' }">
          <i class="fa-solid fa-eye" aria-hidden="true"></i>Ver como alumna
        </RouterLink>
        <RouterLink v-else-if="user.role === 'admin'" class="switch" :to="{ name: 'admin-coaching' }">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>Administración
        </RouterLink>
      </header>
      <div class="workspace__content">
        <p v-if="preview" class="preview-note">
          <i class="fa-solid fa-eye" aria-hidden="true"></i>
          <span><strong>Vista de alumna</strong> · Datos de ejemplo. Los cambios se descartan al salir.</span>
        </p>
        <DashboardPageHeader v-if="!admin && route.name !== 'dashboard' && route.name !== 'paid-intake'" :loading="loading" :preview="preview" />
        <RouterView v-slot="{ Component }">
          <DashboardSkeleton v-if="loading" />
          <section v-else-if="previewData && route.name === 'payments'" class="preview-payment">
            <h2>Plan Mensual</h2>
            <p>Acceso de ejemplo hasta el {{ new Date(previewData.account.accessUntil!).toLocaleDateString('es-EC', { dateStyle: 'long' }) }}</p>
            <p>En esta vista puedes consultar el plan y probar las sesiones de entrenamiento.</p>
            <RouterLink :to="{ name: 'training-plan' }">Ver mi plan</RouterLink>
          </section>
          <component :is="Component" v-else />
        </RouterView>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.workspace {
  --rail-width: 264px;
  --bar-height: 64px;
  min-height: 100dvh;
  background: $lpb-cream;
  color: $lpb-cafe;
  &.is-collapsed { --rail-width: 80px; }
}
.workspace__main { min-width: 0; }
.toolbar {
  position: sticky; top: 0; z-index: 110; min-height: var(--bar-height);
  display: flex; align-items: center; gap: .55rem; padding: .45rem 1rem;
  background: $lpb-crema; border-bottom: 1px solid var(--border);
  .menu-toggle { width: 44px; height: 44px; flex: none; font-size: 1.15rem; }
  &__title { font-weight: 750; font-size: .96rem; line-height: 1.15; overflow-wrap: anywhere; }
}
.mobile-brand { margin-left: auto; display: flex; align-items: center; min-height: 44px; }
.switch {
  margin-left: auto; display: flex; gap: .45rem; align-items: center; justify-content: center;
  min-height: 44px; font-size: .8rem; font-weight: 700; text-align: center; line-height: 1.22;
  border-radius: 1.5rem; padding-inline: .75rem; background: $lpb-cafe; color: $lpb-crema;
  &:hover { background: $lpb-vino-light; }
}
.workspace__content { padding: 1rem 1rem 2rem; overflow-x: clip; }
.preview-payment {
  padding: 1.5rem; border-radius: 1.25rem; background: $lpb-crema;
  p { margin-top: .7rem; }
  a { display: inline-block; margin-top: 1rem; text-decoration: underline; font-weight: 700; }
}
.preview-note {
  display: flex; align-items: baseline; gap: .65rem; font-size: .86rem; line-height: 1.5;
  margin-bottom: 1rem; padding: .75rem 1rem; border-radius: .8rem; background: $lpb-celeste;
}
:focus-visible { outline: 3px solid $lpb-cafe-medio; outline-offset: 3px; }
@media (min-width: 961px) {
  .workspace__main { margin-left: var(--rail-width); }
  .toolbar { padding-inline: 2rem; }
  .toolbar__title { font-size: 1.15rem; }
  .toolbar .menu-toggle { display: none; }
  .switch { font-size: .9rem; padding-inline: 1.2rem; }
  .workspace__content { padding: 1.75rem 2rem 3rem; }
}
@media (prefers-reduced-motion: no-preference) {
  .workspace__main { transition: margin-left .22s ease; }
}
</style>
