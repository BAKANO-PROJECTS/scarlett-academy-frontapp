<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const mobileMenuOpen = ref(false)
const showLogoutConfirm = ref(false)

const menuItems = [
  { name: 'admin-coaching', label: 'Asesorías', icon: 'clipboard-list' },
  { name: 'admin-courses', label: 'Cursos', icon: 'book-open' },
  { name: 'admin-users', label: 'Usuarios', icon: 'users' },
  { name: 'admin-vips', label: 'VIPs', icon: 'crown' },
  { name: 'admin-payments', label: 'Pagos manuales', icon: 'money-bill' },
]

function isActive(name: string): boolean {
  return route.name === name
}

function toggleMobileMenu() {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

function promptLogout() {
  showLogoutConfirm.value = true
}

function logout() {
  showLogoutConfirm.value = false
  userStore.logout()
  router.push({ name: 'home' })
}
</script>

<template>
  <div class="admin">
    <aside class="admin__sidebar" :class="{ 'admin__sidebar--open': mobileMenuOpen }">
      <div class="admin__sidebar-header">
        <RouterLink :to="{ name: 'dashboard' }" class="admin__brand">
          <BrandWordmark size="sm" />
        </RouterLink>
        <button
          class="admin__close"
          type="button"
          aria-label="Cerrar menú"
          @click="mobileMenuOpen = false"
        >
          <span /><span />
        </button>
      </div>

      <nav class="admin__nav">
        <RouterLink
          v-for="item in menuItems"
          :key="item.name"
          :to="{ name: item.name }"
          class="admin__link"
          :class="{ 'admin__link--active': isActive(item.name) }"
          @click="mobileMenuOpen = false"
        >
          <span class="admin__icon" aria-hidden="true">
            <i
              class="fa-solid"
              :class="{
                'fa-users': item.icon === 'users',
                'fa-money-bill': item.icon === 'money-bill',
              }"
            />
          </span>
          <span class="admin__label">{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="admin__sidebar-footer">
        <button class="admin__logout" type="button" @click="promptLogout">
          <span class="admin__icon" aria-hidden="true">
            <i class="fa-solid fa-arrow-right-from-bracket" />
          </span>
          Cerrar sesión
        </button>
        <p class="admin__copy">Panel de administración</p>
      </div>
    </aside>

    <ConfirmModal
      :open="showLogoutConfirm"
      title="Cerrar sesión"
      message="¿Estás segura de cerrar sesión? Deberás volver a iniciar sesión para acceder al panel de administración."
      action-label="Cerrar sesión"
      confirm-text="cerrar"
      danger
      @confirm="logout"
      @cancel="showLogoutConfirm = false"
    />

    <div class="admin__main">
      <button
        class="admin__menu"
        type="button"
        :aria-label="mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'"
        @click="toggleMobileMenu"
      >
        <span class="admin__menu-text">{{ mobileMenuOpen ? 'Cerrar' : 'Menú' }}</span>
        <span class="admin__menu-burger" :class="{ 'admin__menu-burger--open': mobileMenuOpen }">
          <span />
          <span />
        </span>
      </button>

      <header class="admin__header">
        <h1 class="admin__title">Panel de administración</h1>
        <RouterLink :to="{ name: 'dashboard' }" class="admin__back">
          Volver a la app
        </RouterLink>
      </header>

      <main class="admin__content">
        <RouterView />
      </main>
    </div>

    <transition name="fade">
      <div v-if="mobileMenuOpen" class="admin__backdrop" @click="mobileMenuOpen = false" />
    </transition>
  </div>
</template>

<style lang="scss" scoped>
@use './_admin-layout.scss';
</style>
