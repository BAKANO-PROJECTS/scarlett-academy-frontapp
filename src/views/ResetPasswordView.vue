<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authService } from '@/services/authService'
import { useUserStore } from '@/stores/user'
import AuthLayout from '@/components/auth/AuthLayout.vue'
import AuthInput from '@/components/auth/AuthInput.vue'
import AuthSubmit from '@/components/auth/AuthSubmit.vue'
import AuthError from '@/components/auth/AuthError.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const token = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const error = ref('')

onMounted(() => {
  const t = route.query.token
  token.value = typeof t === 'string' ? t : ''
})

const onSubmit = async () => {
  error.value = ''

  if (newPassword.value.length < 6) {
    error.value = 'La contraseña debe tener al menos 6 caracteres.'
    return
  }

  if (newPassword.value !== confirmPassword.value) {
    error.value = 'Las contraseñas no coinciden.'
    return
  }

  loading.value = true
  try {
    await authService.resetPassword(token.value, newPassword.value)
    userStore.logout()
    await router.replace({ name: 'login', query: { sesion: 'actualizada' } })
  } catch (err: unknown) {
    const e = err as { status?: number }
    error.value = e.status === 400
      ? 'Este enlace venció o ya se usó. Solicita uno nuevo.'
      : 'No pudimos actualizar tu contraseña. Inténtalo de nuevo.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout
    title="Nueva contraseña"
    subtitle="Al guardar, cerrarás las sesiones de todos tus dispositivos."
    compact
  >
    <form class="auth-form" @submit.prevent="onSubmit">
      <AuthError :message="error" />
      <AuthInput
        id="new-password"
        label="Nueva contraseña"
        type="password"
        v-model="newPassword"
        placeholder="••••••••"
        autocomplete="new-password"
      />
      <AuthInput
        id="confirm-password"
        label="Confirmar contraseña"
        type="password"
        v-model="confirmPassword"
        placeholder="••••••••"
        autocomplete="new-password"
      />
      <AuthSubmit :loading="loading">Guardar contraseña</AuthSubmit>
      <RouterLink v-if="error" to="/recuperar-contrasena">Solicitar otro enlace</RouterLink>
    </form>
  </AuthLayout>
</template>

<style lang="scss" scoped>
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.auth-form a { color: $lpb-cafe; text-decoration: underline; min-height: 44px; }
</style>
