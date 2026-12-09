<script setup lang="ts">
import { useUserStore } from '@/stores/user'
import UserAvatar from '@/components/ui/UserAvatar.vue'

const emit = defineEmits<{
  (e: 'settings'): void
  (e: 'logout'): void
}>()

const userStore = useUserStore()
</script>

<template>
  <div class="sidebar__footer">
    <div class="sidebar__profile">
      <UserAvatar
        :name="userStore.name"
        :last-name="userStore.lastName"
        :picture="userStore.profilePicture"
        size="md"
      />
      <div class="sidebar__profile-info">
        <span class="sidebar__profile-name">{{ userStore.fullName }}</span>
        <span class="sidebar__profile-status">
          Miembro {{ userStore.subscriptionStatus === 'active' ? 'VIP' : 'registrado' }}
        </span>
      </div>
    </div>

    <div class="sidebar__actions">
      <button class="sidebar__action" type="button" @click="emit('settings')">
        <span class="sidebar__action-icon" aria-hidden="true">
          <i class="fa-solid fa-gear" />
        </span>
        Configuración
      </button>
      <button class="sidebar__action sidebar__action--danger" type="button" @click="emit('logout')">
        <span class="sidebar__action-icon" aria-hidden="true">
          <i class="fa-solid fa-arrow-right-from-bracket" />
        </span>
        Cerrar sesión
      </button>
    </div>

    <p class="sidebar__copy">© {{ new Date().getFullYear() }} Scarlett Cordova</p>
  </div>
</template>

<style lang="scss" scoped>
.sidebar__footer {
  padding: 1rem 1.25rem;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.sidebar__profile {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  border-radius: 0.75rem;
  background: rgba($lpb-black, 0.03);
  border: 1px solid var(--border);
}

.sidebar__profile-info {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
  min-width: 0;
}

.sidebar__profile-name {
  font-family: $font-sans;
  font-size: 0.85rem;
  font-weight: 600;
  color: $lpb-black;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar__profile-status {
  font-family: $font-mono;
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: $lpb-green-deep;
}

.sidebar__actions {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.sidebar__action {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  width: 100%;
  padding: 0.7rem 0.75rem;
  border-radius: 0.625rem;
  color: $lpb-graphite;
  font-family: $font-sans;
  font-size: 0.9rem;
  font-weight: 500;
  text-align: left;
  transition: background 0.2s ease, color 0.2s ease;

  &:hover {
    background: rgba($lpb-green, 0.08);
    color: $lpb-black;
  }
}

.sidebar__action--danger {
  color: $alert-error;

  &:hover {
    background: $alert-error-bg;
    color: darken($alert-error, 10%);
  }
}

.sidebar__action-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
}

.sidebar__copy {
  font-family: $font-mono;
  font-size: 0.65rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: $lpb-muted;
  margin: 0;
  text-align: center;
}
</style>
