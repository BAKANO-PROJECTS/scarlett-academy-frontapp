<script setup lang="ts">
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import CountdownTimer from '@/components/ui/CountdownTimer.vue'
import UserFilters from './UserFilters.vue'
import UsersTable from './UsersTable.vue'
import CreateUserModal from './CreateUserModal.vue'
import ExtendAccessModal from './ExtendAccessModal.vue'
import { useAdminUsers } from './useAdminUsers'

const {
  users,
  loading,
  skeletonLoading,
  error,
  success,
  filters,
  showCreateModal,
  showExtendModal,
  selectedUser,
  deleteTarget,
  revokeTarget,
  founderTarget,
  founderLoading,
  releaseDate,
  hasFilters,
  loadUsers,
  resetFilters,
  createUser,
  openExtendModal,
  extendAccess,
  confirmDelete,
  deleteUser,
  confirmRevoke,
  revokeAccessConfirmed,
  toggleFoundingMember,
} = useAdminUsers()
</script>

<template>
  <div class="admin-users">
    <section class="admin-users__timer-banner">
      <div class="admin-users__timer-info">
        <span class="admin-users__timer-eyebrow">Lanzamiento de la comunidad</span>
        <h2 class="admin-users__timer-title">Acceso se libera el 16 de julio</h2>
        <p class="admin-users__timer-text">
          Los miembros fundadores obtendrán acceso prioritario y beneficios exclusivos.
        </p>
      </div>
      <CountdownTimer :target="releaseDate" label="Tiempo restante para la apertura" />
    </section>

    <header class="admin-users__top">
      <div class="admin-users__titles">
        <h1 class="admin-users__page-title">Usuarios</h1>
        <p class="admin-users__page-subtitle">
          Gestiona alumnos y administradores de la academia.
        </p>
      </div>
      <button class="admin-users__btn admin-users__btn--primary" @click="showCreateModal = true">
        <i class="fa-solid fa-plus" />
        Crear usuario
      </button>
    </header>

    <Transition name="slide-down" appear>
      <div v-if="error || success" class="admin-users__alerts">
        <div v-if="error" class="admin-users__alert admin-users__alert--error">
          <i class="fa-solid fa-circle-exclamation" />
          {{ error }}
        </div>
        <div v-if="success" class="admin-users__alert admin-users__alert--success">
          <i class="fa-solid fa-circle-check" />
          {{ success }}
        </div>
      </div>
    </Transition>

    <UserFilters
      v-model:role="filters.role"
      v-model:subscription-status="filters.subscriptionStatus"
      @change="loadUsers"
      @reset="resetFilters"
    >
      <template #count>
        <span class="admin-users__count">
          {{ users.length }} {{ users.length === 1 ? 'usuario' : 'usuarios' }}
        </span>
      </template>
    </UserFilters>

    <UsersTable
      :users="users"
      :skeleton-loading="skeletonLoading"
      :has-filters="hasFilters"
      @extend="openExtendModal"
      @revoke="confirmRevoke"
      @delete="confirmDelete"
      @founding-member="founderTarget = $event"
      @reset-filters="resetFilters"
    />

    <CreateUserModal
      :open="showCreateModal"
      :loading="loading"
      @close="showCreateModal = false"
      @submit="createUser"
    />

    <ExtendAccessModal
      :open="showExtendModal"
      :user="selectedUser"
      :loading="loading"
      @close="showExtendModal = false"
      @submit="extendAccess"
    />

    <ConfirmModal
      :open="!!deleteTarget"
      title="Eliminar usuario"
      :message="`¿Estás segura de eliminar a ${deleteTarget?.name} ${deleteTarget?.lastName}? Se eliminarán también sus pagos manuales. Esta acción es irreversible y el alumno perderá todo acceso a la academia.`"
      action-label="Eliminar"
      confirm-text="eliminar"
      danger
      @confirm="deleteUser"
      @cancel="deleteTarget = null"
    />

    <ConfirmModal
      :open="!!revokeTarget"
      title="Revocar acceso"
      :message="`¿Estás segura de revocar el acceso de ${revokeTarget?.name} ${revokeTarget?.lastName}? Esta acción es irreversible: el alumno perderá el acceso inmediatamente y su suscripción pasará a inactiva.`"
      action-label="Revocar acceso"
      confirm-text="revocar"
      danger
      @confirm="revokeAccessConfirmed"
      @cancel="revokeTarget = null"
    />

    <ConfirmModal
      :open="!!founderTarget"
      :title="founderTarget?.foundingMember ? 'Quitar miembro fundador' : 'Marcar como miembro fundador'"
      :message="founderTarget?.foundingMember
        ? `¿Quitar a ${founderTarget?.name} ${founderTarget?.lastName} como miembro fundador?`
        : `¿Marcar a ${founderTarget?.name} ${founderTarget?.lastName} como miembro fundador? Obtendrá acceso prioritario y beneficios exclusivos.`"
      :action-label="founderTarget?.foundingMember ? 'Quitar' : 'Marcar fundador'"
      :confirm-text="founderTarget?.foundingMember ? 'quitar' : 'marcar'"
      :danger="!!founderTarget?.foundingMember"
      :loading="founderLoading"
      @confirm="toggleFoundingMember"
      @cancel="founderTarget = null"
    />
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/admin-shared.scss';
@use './_users-view.scss';
</style>
