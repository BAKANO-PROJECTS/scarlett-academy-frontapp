import { ref, reactive, onMounted, computed } from 'vue'
import { adminService, type AdminUser, type CreateUserPayload } from '@/services/adminService'
import { useUserStore } from '@/stores/user'

// Estado y acciones de la vista de usuarios del admin (listar, crear, extender, revocar, eliminar, fundador).
export function useAdminUsers() {
  const userStore = useUserStore()

  const users = ref<AdminUser[]>([])
  const loading = ref(false)
  const skeletonLoading = ref(true)
  const error = ref('')
  const success = ref('')

  const filters = reactive({
    role: '',
    subscriptionStatus: '',
  })

  const showCreateModal = ref(false)
  const showExtendModal = ref(false)
  const selectedUser = ref<AdminUser | null>(null)
  const deleteTarget = ref<AdminUser | null>(null)
  const revokeTarget = ref<AdminUser | null>(null)
  const founderTarget = ref<AdminUser | null>(null)
  const founderLoading = ref(false)

  const releaseDate = (import.meta.env.VITE_PRESALE_DEADLINE as string) || '2026-07-16T23:59:59-05:00'

  const hasFilters = computed(() => filters.role !== '' || filters.subscriptionStatus !== '')

  function formatDate(iso: string | null) {
    if (!iso) return 'Sin fecha'
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return 'Fecha inválida'
    return date.toLocaleDateString('es-EC', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  async function loadUsers(showSkeleton = true) {
    if (showSkeleton) skeletonLoading.value = true
    loading.value = true
    error.value = ''
    try {
      const { data } = await adminService.listUsers({
        role: filters.role || undefined,
        subscriptionStatus: filters.subscriptionStatus || undefined,
      })
      users.value = data.data.users
    } catch (err: unknown) {
      const e = err as { message?: string }
      error.value = e.message || 'Error al cargar usuarios'
    } finally {
      loading.value = false
      skeletonLoading.value = false
    }
  }

  function resetFilters() {
    filters.role = ''
    filters.subscriptionStatus = ''
    loadUsers(true)
  }

  async function createUser(payload: CreateUserPayload) {
    loading.value = true
    error.value = ''
    success.value = ''
    try {
      await adminService.createUser(payload)
      success.value = 'Usuario creado correctamente. Se envió un email de invitación.'
      showCreateModal.value = false
      await loadUsers(false)
    } catch (err: unknown) {
      const e = err as { message?: string }
      error.value = e.message || 'Error al crear usuario'
    } finally {
      loading.value = false
    }
  }

  function openExtendModal(user: AdminUser) {
    selectedUser.value = user
    showExtendModal.value = true
  }

  async function extendAccess(months: number) {
    if (!selectedUser.value) return
    loading.value = true
    error.value = ''
    success.value = ''
    try {
      await adminService.updateAccess(selectedUser.value.id, {
        action: 'extend',
        months,
      })
      success.value = `Acceso extendido hasta ${formatDate(selectedUser.value.accessUntil)}`
      showExtendModal.value = false
      await loadUsers(false)
    } catch (err: unknown) {
      const e = err as { message?: string }
      error.value = e.message || 'Error al extender acceso'
    } finally {
      loading.value = false
    }
  }

  function confirmDelete(user: AdminUser) {
    if (user.id === userStore.id) {
      error.value = 'No puedes eliminar tu propia cuenta'
      return
    }
    deleteTarget.value = user
  }

  async function deleteUser() {
    if (!deleteTarget.value) return
    loading.value = true
    error.value = ''
    success.value = ''
    try {
      await adminService.deleteUser(deleteTarget.value.id)
      success.value = 'Usuario eliminado correctamente'
      deleteTarget.value = null
      await loadUsers(false)
    } catch (err: unknown) {
      const e = err as { message?: string }
      error.value = e.message || 'Error al eliminar usuario'
    } finally {
      loading.value = false
    }
  }

  function confirmRevoke(user: AdminUser) {
    revokeTarget.value = user
  }

  async function revokeAccessConfirmed() {
    if (!revokeTarget.value) return
    loading.value = true
    error.value = ''
    success.value = ''
    try {
      await adminService.updateAccess(revokeTarget.value.id, { action: 'revoke' })
      success.value = 'Acceso revocado correctamente'
      revokeTarget.value = null
      await loadUsers(false)
    } catch (err: unknown) {
      const e = err as { message?: string }
      error.value = e.message || 'Error al revocar acceso'
    } finally {
      loading.value = false
    }
  }

  async function toggleFoundingMember() {
    if (!founderTarget.value) return
    founderLoading.value = true
    error.value = ''
    success.value = ''
    try {
      const nextValue = !founderTarget.value.foundingMember
      await adminService.setFoundingMember(founderTarget.value.id, nextValue)
      success.value = `${founderTarget.value.name} ${nextValue ? 'ahora es' : 'ya no es'} miembro fundador`
      founderTarget.value = null
      await loadUsers(false)
    } catch (err: unknown) {
      const e = err as { message?: string }
      error.value = e.message || 'Error al actualizar miembro fundador'
    } finally {
      founderLoading.value = false
    }
  }

  onMounted(loadUsers)

  return {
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
  }
}
