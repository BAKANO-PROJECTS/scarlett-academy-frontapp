<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { PlanId } from '@/config/coaching'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useUserStore } from '@/stores/user'
import { adminLinks, studentLinks, creditLink, accountLink } from '@/config/admin'
import wallet from '@/services/walletService'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import PayFirstModal from '@/components/ui/PayFirstModal/index.vue'
import AcademyMark from './sidebar/AcademyMark.vue'

const props = defineProps<{ admin?: boolean; preview: boolean; mobile: boolean; open: boolean; collapsed: boolean }>()
const emit = defineEmits<{ close: []; collapse: [] }>()
const router = useRouter()
const user = useUserStore()
const nav = ref<HTMLElement>()
const rail = ref<HTMLElement>()
const closeButton = ref<HTMLButtonElement>()
const logoutDialog = ref(false)
const paymentSection = ref('')
const credits = ref(false)
const active = computed(() => props.admin ? adminLinks : studentLinks)
const canSwitch = computed(() => user.role === 'admin')
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
let motion: gsap.Context | undefined

function navigate(event: MouseEvent, name: string) {
  if (props.admin || canSwitch.value || user.hasActiveAccess || name === 'payments') return
  event.preventDefault()
  paymentSection.value = name
}

function choosePlan(plan: PlanId) {
  paymentSection.value = ''
  emit('close')
  void router.push({ name: 'coaching', query: { comprar: plan, desde: 'cuenta' } })
}

function logout() {
  logoutDialog.value = false
  user.logout()
  void router.push({ name: 'home' })
}

function trapFocus(event: KeyboardEvent) {
  if (!props.open) return
  if (event.key === 'Escape') {
    emit('close')
    return
  }
  if (event.key !== 'Tab') return
  const items = rail.value?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
  if (!items?.length) return
  const first = items[0]!
  const last = items[items.length - 1]!
  if (document.activeElement === (event.shiftKey ? first : last)) {
    event.preventDefault()
    const target = event.shiftKey ? last : first
    target.focus()
  }
}

function animate() {
  motion?.revert()
  if (reduced.matches || !nav.value || !rail.value || (props.mobile && !props.open)) return
  gsap.registerPlugin(ScrollTrigger)
  const menu = nav.value
  motion = gsap.context(() => {
    if (props.mobile) gsap.from(menu.querySelectorAll('a'), {
      y: 12, opacity: 0, stagger: .032, duration: .24, ease: 'power2.out', clearProps: 'opacity,transform',
    })
    if (menu.scrollHeight > menu.clientHeight) {
      ScrollTrigger.create({
        scroller: menu, start: 0, end: 'max',
        onUpdate: trigger => menu.classList.toggle('scrolled', trigger.progress > 0),
      })
    }
  }, rail.value)
}
watch(() => [props.open, props.mobile], async () => {
  await nextTick()
  if (props.open) requestAnimationFrame(() => closeButton.value?.focus({ preventScroll: true }))
  animate()
})
onMounted(async () => {
  reduced.addEventListener('change', animate)
  if (!props.admin && !props.preview) {
    try { credits.value = (await wallet.read()).enabled } catch { credits.value = false }
  }
  animate()
})
onBeforeUnmount(() => {
  reduced.removeEventListener('change', animate)
  motion?.revert()
})
</script>

<template>
  <aside id="academy-sidebar" ref="rail" class="sidebar"
    :class="{ opened: open, collapsed, mobile }" :inert="mobile && !open"
    :role="mobile ? 'dialog' : undefined" :aria-modal="open || undefined"
    aria-label="Menú de Lett’s by Scarlett Córdova" @keydown="trapFocus">
    <div class="brand">
      <RouterLink :to="{ name: admin ? 'admin-coaching' : 'dashboard' }" @click="emit('close')">
        <BrandWordmark size="sm" :variant="collapsed ? 'mono' : 'full'" />
      </RouterLink>
      <button v-if="mobile" ref="closeButton" type="button" aria-label="Cerrar menú" @click="emit('close')">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
      <button v-else type="button" :aria-label="collapsed ? 'Expandir menú' : 'Plegar menú'"
        :title="collapsed ? 'Expandir menú' : 'Plegar menú'" @click="emit('collapse')">
        <i class="fa-solid" :class="collapsed ? 'fa-chevron-right' : 'fa-chevron-left'" aria-hidden="true"></i>
      </button>
    </div>
    <nav ref="nav" aria-label="Secciones de la academia">
      <p class="group">{{ admin ? 'Administración' : 'Mi academia' }}</p>
      <RouterLink v-for="item in active" :key="item.name" :to="{ name: item.name }" class="item"
        :title="collapsed ? item.label : undefined" @click.capture="navigate($event, item.name)">
        <i class="fa-solid" :class="'fa-' + item.icon" aria-hidden="true"></i>
        <span>{{ item.label }}</span>
      </RouterLink>
      <RouterLink v-if="credits" :to="{ name: creditLink.name }" class="item" title="Recargas">
        <i class="fa-solid fa-wallet" aria-hidden="true"></i><span>Recargas</span>
      </RouterLink>
      <RouterLink v-if="canSwitch" class="view-switch" :to="{ name: admin ? 'dashboard' : 'admin-coaching' }"
        :title="admin ? 'Ver como alumna' : 'Volver a administración'">
        <AcademyMark v-if="admin && !collapsed && (!mobile || open)" />
        <i v-else class="fa-solid" :class="admin ? 'fa-eye' : 'fa-arrow-left'" aria-hidden="true"></i>
        <span>{{ admin ? 'Ver como alumna' : 'Volver a administración' }}</span>
        <i class="fa-solid fa-arrow-right arrow" aria-hidden="true"></i>
      </RouterLink>
    </nav>
    <footer>
      <div class="profile">
        <UserAvatar :name="preview ? 'Valentina' : user.name" :last-name="preview ? '' : user.lastName"
          :picture="preview ? null : user.profilePicture" size="md" />
        <div class="identity">
          <strong>{{ preview ? 'Valentina' : user.fullName }}</strong>
          <small>{{ preview ? 'Vista de alumna' : canSwitch ? 'Administrador' : user.hasActiveAccess ? 'Acceso activo' : 'Mi cuenta' }}</small>
        </div>
      </div>
      <RouterLink v-if="!preview" :to="{ name: accountLink.name }" class="item" title="Configuración">
        <i class="fa-solid fa-gear" aria-hidden="true"></i><span>Configuración</span>
      </RouterLink>
      <RouterLink v-if="admin" :to="{ name: 'presale' }" class="item" title="Ver sitio">
        <i class="fa-solid fa-globe" aria-hidden="true"></i><span>Ver sitio</span>
      </RouterLink>
      <button class="item" type="button" title="Cerrar sesión" @click="logoutDialog = true">
        <i class="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i><span>Cerrar sesión</span>
      </button>
    </footer>
  </aside>
  <ConfirmModal :open="logoutDialog" title="Cerrar sesión" message="Para volver a tu cuenta tendrás que iniciar sesión."
    action-label="Cerrar sesión" danger @confirm="logout" @cancel="logoutDialog = false" />
  <PayFirstModal v-if="paymentSection" :section="paymentSection" @confirm="choosePlan"
    @cancel="paymentSection = ''" />
</template>

<style scoped lang="scss">
.sidebar {
  position: fixed; inset: 0; height: 100dvh; z-index: 900; display: flex; flex-direction: column;
  padding: max(1rem, env(safe-area-inset-top)) 1.25rem max(.85rem, env(safe-area-inset-bottom));
  color: $lpb-crema; background: $lpb-cafe; overflow-y: auto; overscroll-behavior: contain;
  visibility: hidden; transform: translateX(-100%);
  &.opened { visibility: visible; transform: none; transition-delay: 0s; }
}
.brand, .item, .profile, .view-switch { display: flex; align-items: center; gap: .9rem; }
.brand {
  justify-content: space-between; min-height: 54px;
  button { width: 44px; height: 44px; font-size: 1.25rem; border-radius: 50%; }
}
nav { flex: 1 0 auto; padding: 1rem 0 1.5rem; }
.group { font-size: .76rem; font-weight: 700; color: $lpb-aqua; margin: 0 .85rem .6rem; }
.item {
  padding: .75rem .9rem; min-height: 48px; width: 100%; border-radius: .8rem; font-size: 1rem;
  font-weight: 550; color: inherit; text-align: left; margin-block: .15rem;
  i { width: 1.35rem; text-align: center; }
  &[aria-current=page] { background: $lpb-aqua; color: $lpb-cafe; font-weight: 750; }
}
.item:not([aria-current=page]):hover, .brand button:hover { background: rgba(white,.1); }
.view-switch {
  background: $lpb-celeste; color: $lpb-cafe; border-radius: 1rem; padding: .8rem .9rem;
  margin-top: 1.25rem; min-height: 56px; font-weight: 750; font-size: .92rem;
  .arrow { margin-left: auto; font-size: .8rem; }
  &:hover { background: $lpb-crema; }
}
footer { border-top: 1px solid rgba(white,.17); padding-top: .9rem; }
.profile { margin: 0 .8rem .75rem; }
.profile :deep(.user-avatar) { background: $lpb-aqua; color: $lpb-cafe; }
.identity {
  display: flex; flex-direction: column; min-width: 0; gap: .15rem;
  strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .9rem; }
  small { color: $lpb-aqua; font-size: .78rem; }
}
footer .item { font-size: .9rem; min-height: 44px; }
:focus-visible { outline: 3px solid $lpb-celeste; outline-offset: 3px; }
@media (min-width: 961px) {
  .sidebar { width: var(--rail-width); right: auto; transform: none; visibility: visible; padding-inline: 1rem; }
  .brand { padding-left: .65rem; button { font-size: .9rem; } }
  .item { font-size: .94rem; }
  nav { flex: 1 1 auto; overflow-y: auto; scrollbar-width: thin; }
  nav.scrolled { box-shadow: inset 0 8px 12px -10px #000; }
  .collapsed {
    .brand { padding: 0; flex-direction: column; gap: .4rem; }
    .item, .profile, .view-switch { justify-content: center; padding-inline: 0; margin-inline: 0; }
    .group, .identity, .arrow { display: none; }
    .item span, .view-switch span { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; }
  }
}
@media (prefers-reduced-motion: no-preference) {
  .sidebar { transition: transform .26s ease, visibility 0s .26s, width .22s ease; }
  .item, .view-switch { transition: background .2s, color .2s, translate .25s var(--letts-ease); }
  .item:active, .view-switch:active { translate: 2px 0; }
}
</style>
