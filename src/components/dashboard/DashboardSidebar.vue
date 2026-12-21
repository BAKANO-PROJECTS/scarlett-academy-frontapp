<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import PayFirstModal from '@/components/ui/PayFirstModal/index.vue'
import SidebarNav from './sidebar/SidebarNav.vue'
import SidebarFooter from './sidebar/SidebarFooter.vue'
import SidebarToasts from './sidebar/SidebarToasts.vue'
import { useLockedToasts } from './sidebar/useLockedToasts'

interface Props {
  open?: boolean
}

withDefaults(defineProps<Props>(), {
  open: false,
})

const emit = defineEmits<{
  (e: 'close'): void
}>()

const router = useRouter()
const userStore = useUserStore()

const launchDeadline = (import.meta.env.VITE_LAUNCH_DEADLINE as string) || '2026-07-16T00:00:00-05:00'
const isBeforeLaunch = computed(() => new Date().getTime() < new Date(launchDeadline).getTime())

const activeModal = ref<'logout' | null>(null)
const showPayFirstModal = ref(false)
const pendingNavTarget = ref<string | null>(null)
const { toasts, triggerToast, dismissToast } = useLockedToasts()

function onLinkClick() {
  emit('close')
}

function handleNavClick(name: string) {
  if (name === 'payments' || name === 'top-up') {
    router.push({ name })
    emit('close')
    return
  }
  if (isBeforeLaunch.value) {
    triggerToast(name)
    return
  }
  if (userStore.role === 'admin') {
    router.push({ name })
    emit('close')
    return
  }
  if (userStore.hasActiveAccess) {
    router.push({ name })
    emit('close')
    return
  }
  pendingNavTarget.value = name
  showPayFirstModal.value = true
}

function goToPayments() {
  showPayFirstModal.value = false
  pendingNavTarget.value = null
  router.push({ name: 'payments' })
  emit('close')
}

function closePayFirstModal() {
  showPayFirstModal.value = false
  pendingNavTarget.value = null
}

function openModal(modal: 'logout') {
  activeModal.value = modal
}

function closeModal() {
  activeModal.value = null
}

function goToSettings() {
  router.push({ name: 'settings' })
  emit('close')
}

function logout() {
  closeModal()
  userStore.logout()
  router.push({ name: 'home' })
}
</script>

<template>
  <aside class="sidebar" :class="{ 'sidebar--open': open }">
    <div class="sidebar__header">
      <RouterLink :to="{ name: 'dashboard' }" class="sidebar__brand" @click="onLinkClick">
        <BrandWordmark size="sm" />
      </RouterLink>
      <button class="sidebar__close" type="button" aria-label="Cerrar menú" @click="$emit('close')">
        <span /><span />
      </button>
    </div>

    <SidebarNav @navigate="handleNavClick" />

    <SidebarFooter @settings="goToSettings" @logout="openModal('logout')" />
  </aside>

  <SidebarToasts :toasts="toasts" @dismiss="dismissToast" />

  <transition name="fade">
    <div v-if="open" class="sidebar__backdrop" @click="$emit('close')" />
  </transition>

  <ConfirmModal
    :open="activeModal === 'logout'"
    title="Cerrar sesión"
    message="Vas a cerrar tu sesión en Scarlett Cordova. Deberás volver a iniciar sesión para acceder a tu cuenta."
    action-label="Cerrar sesión"
    danger
    @confirm="logout"
    @cancel="closeModal"
  />

  <PayFirstModal
    :open="showPayFirstModal"
    @confirm="goToPayments"
    @cancel="closePayFirstModal"
  />
</template>

<style lang="scss" scoped>
.sidebar { --wordmark-accent: #{$lpb-amber}; }
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: 260px;
  height: 100dvh;
  background: $lpb-paper;
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  z-index: 900;
  transition: transform 0.45s cubic-bezier(0.2, 0.7, 0, 1);
}

.sidebar__header {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  background: $lpb-paper;
  border-bottom: 1px solid var(--border);
}

.sidebar__brand {
  color: $lpb-black;
}

.sidebar__close {
  display: none;
  flex-direction: column;
  gap: 5px;
  width: 24px;
  height: 24px;
  justify-content: center;
  cursor: pointer;

  span {
    display: block;
    width: 20px;
    height: 2px;
    background: $lpb-black;
    border-radius: 1px;
  }

  span:nth-child(1) { transform: translateY(3.5px) rotate(45deg); }
  span:nth-child(2) { transform: translateY(-3.5px) rotate(-45deg); }
}

.sidebar__backdrop {
  position: fixed;
  inset: 0;
  z-index: 890;
  background: rgba($lpb-black, 0.35);
  backdrop-filter: blur(4px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.35s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 960px) {
  .sidebar {
    transform: translateX(-100%);

    &--open {
      transform: translateX(0);
    }
  }

  .sidebar__close {
    display: flex;
  }
}
</style>
