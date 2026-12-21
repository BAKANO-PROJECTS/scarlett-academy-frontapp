<script setup lang="ts">
import wallet from '@/services/walletService'
import { computed, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'

const emit = defineEmits<{
  (e: 'navigate', name: string): void
}>()

const route = useRoute()
const userStore = useUserStore()

const credits = ref(false)
onMounted(async () => {
  try { credits.value = (await wallet.read()).enabled } catch { credits.value = false }
})

const menuItems = computed(() => {
  const items = [
    { name: 'dashboard', label: 'Mi asesoría', icon: 'home' },
    { name: 'training-session', label: 'Entrenar', icon: 'dumbbell' },
    { name: 'training-plan', label: 'Mi plan', icon: 'calendar' },
    { name: 'training-progress', label: 'Mi progreso', icon: 'chart' },
    { name: 'payments', label: 'Pagos', icon: 'credit-card' },
  ]

  if (credits.value) items.push({ name: 'top-up', label: 'Recargas', icon: 'wallet' })
  if (userStore.role === 'admin') {
    items.push({ name: 'admin-coaching', label: 'Panel admin', icon: 'user-shield' })
  }

  return items
})

function isActive(name: string): boolean {
  if (name === 'dashboard') return route.name === 'dashboard'
  return route.name === name || route.path.startsWith(`/app/${name.replace('-', '-')}`)
}
</script>

<template>
  <nav class="sidebar__nav">
    <button
      v-for="item in menuItems"
      :key="item.name"
      type="button"
      class="sidebar__link"
      :class="{ 'sidebar__link--active': isActive(item.name) }"
      @click="emit('navigate', item.name)"
    >
      <span class="sidebar__icon" aria-hidden="true">
        <i
          class="fa-solid"
          :class="{
            'fa-house': item.icon === 'home',
            'fa-book-open': item.icon === 'book-open',
            'fa-video': item.icon === 'video',
            'fa-calendar-days': item.icon === 'calendar',
            'fa-utensils': item.icon === 'utensils',
            'fa-trophy': item.icon === 'trophy',
            'fa-wallet': item.icon === 'wallet',
            'fa-credit-card': item.icon === 'credit-card',
            'fa-dumbbell': item.icon === 'dumbbell',
            'fa-chart-line': item.icon === 'chart',
            'fa-user-shield': item.icon === 'user-shield',
          }"
        />
      </span>
      <span class="sidebar__label">{{ item.label }}</span>
    </button>
  </nav>
</template>

<style lang="scss" scoped>
.sidebar__nav {
  flex: 1 1 auto;
  padding: 1rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  overflow-y: auto;
}

.sidebar__link {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.85rem 1rem;
  border-radius: 0.75rem;
  color: $lpb-graphite;
  font-family: $font-sans;
  font-size: 0.95rem;
  font-weight: 500;
  transition: background 0.2s ease, color 0.2s ease;

  &:hover {
    background: rgba($lpb-green, 0.08);
    color: $lpb-black;
  }

  &--active {
    position: relative;
    background: rgba($lpb-green, 0.14);
    color: $lpb-green-deep;
    font-weight: 600;

    // Marca de posición: indica la sección activa sin depender solo del color.
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 3px;
      height: 55%;
      border-radius: 0 3px 3px 0;
      background: $lpb-green;
    }

    .sidebar__icon {
      color: $lpb-green-deep;
    }
  }
}

.sidebar__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  color: $lpb-muted;
  transition: color 0.2s ease;
}
</style>
