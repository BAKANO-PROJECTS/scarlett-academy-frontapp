<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { authService } from '@/services/authService'
import { afterLogin } from '@/router/guards'
import AuthLayout from '@/components/auth/AuthLayout.vue'
import AuthInput from '@/components/auth/AuthInput.vue'
import AuthSubmit from '@/components/auth/AuthSubmit.vue'
import AuthError from '@/components/auth/AuthError.vue'
import AuthToggle from '@/components/auth/AuthToggle.vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const changed = computed(() => route.query.sesion === 'actualizada')
const expired = computed(() => route.query.sesion === 'vencida')
const compact = computed(() => expired.value || changed.value)
const title = computed(() => {
  if (changed.value) return 'Contraseña actualizada'
  return expired.value ? 'Tu sesión venció' : 'Bienvenida de nuevo'
})
const subtitle = computed(() => {
  if (changed.value) return 'Cerramos las sesiones anteriores. Entra con tu nueva contraseña.'
  if (route.query.siguiente === 'cuestionario') return 'Usa el correo de tu compra para continuar con el cuestionario.'
  if (expired.value) return route.query.siguiente?.toString().startsWith('admin-')
    ? 'Vuelve a iniciar sesión para continuar en el panel.'
    : 'Entra de nuevo con el correo de tu compra.'
  return 'Ingresa para continuar con tu proceso.'
})

const onSubmit = async () => {
  error.value = ''
  loading.value = true
  try {
    const { data } = await authService.login({
      email: email.value.trim(),
      password: password.value,
    })
    userStore.setToken(data.data.token)
    userStore.setUser({
      id: data.data.user.id,
      name: data.data.user.name,
      lastName: data.data.user.lastName,
      email: data.data.user.email,
      profilePicture: data.data.user.profilePicture,
      role: data.data.user.role,
      isVerified: data.data.user.isVerified,
      subscriptionStatus: data.data.user.subscriptionStatus,
      accessUntil: data.data.user.accessUntil,
      foundingMember: data.data.user.foundingMember,
    })

    const name = afterLogin(route.query.siguiente, data.data.user.role === 'admin')
    await router.replace({ name })
  } catch (err: unknown) {
    const e = err as { status?: number }
    error.value = e.status === 401
      ? 'Revisa tu correo y contraseña. Si no recuerdas tu contraseña, puedes recuperarla abajo.'
      : 'No pudimos iniciar sesión. Inténtalo de nuevo en un momento.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout :title="title" :subtitle="subtitle" :compact="compact">
    <form class="auth-form" @submit.prevent="onSubmit">
      <AuthError :message="error" />
      <AuthInput
        id="email"
        label="Correo electrónico"
        type="email"
        v-model="email"
        placeholder="tu@email.com"
        autocomplete="email"
      />
      <AuthInput
        id="password"
        label="Contraseña"
        type="password"
        v-model="password"
        placeholder="••••••••"
        autocomplete="current-password"
      />
      <AuthSubmit :loading="loading">Iniciar sesión</AuthSubmit>
      <RouterLink to="/recuperar-contrasena" class="auth-form__link">
        ¿Olvidaste tu contraseña?
      </RouterLink>
    </form>
    <AuthToggle v-if="!compact" to="/registro" prompt="¿No tienes cuenta?" action="Regístrate" />
  </AuthLayout>
</template>

<style lang="scss" scoped>
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.auth-form__link {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  font-family: $font-sans;
  font-size: 0.85rem;
  color: $lpb-muted;
  text-align: center;
  text-decoration: underline;
  text-underline-offset: .2em;

  &:hover {
    color: $lpb-green-deep;
    text-decoration: underline;
  }
}
</style>
