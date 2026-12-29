<script setup lang="ts">
import { reactive } from 'vue'

defineProps<{
  error: string
  loading: boolean
}>()

const emit = defineEmits<{
  (e: 'change', data: { current: string; new: string }): void
}>()

const form = reactive({
  current: '',
  new: '',
  confirm: '',
})

function submit() {
  if (form.new !== form.confirm) return
  emit('change', { current: form.current, new: form.new })
}
</script>

<template>
  <section class="card">
    <h2 class="card__title">Cambiar contraseña</h2>
    <p class="form__hint">Al cambiarla, cerrarás la sesión en todos tus dispositivos. Vuelve a entrar con tu nueva contraseña.</p>
    <form class="form" @submit.prevent="submit">
      <div class="form__field">
        <label for="pw-current" class="form__label">Contraseña actual</label>
        <input id="pw-current" v-model="form.current" type="password" class="form__input" autocomplete="current-password" required />
      </div>
      <div class="form__field">
        <label for="pw-new" class="form__label">Nueva contraseña</label>
        <input id="pw-new" v-model="form.new" type="password" class="form__input" autocomplete="new-password" required minlength="6" />
      </div>
      <div class="form__field">
        <label for="pw-confirm" class="form__label">Confirmar nueva contraseña</label>
        <input id="pw-confirm" v-model="form.confirm" type="password" class="form__input" autocomplete="new-password" required />
      </div>
      <p v-if="form.confirm && form.new !== form.confirm" class="form__error" role="alert">Las contraseñas no coinciden.</p>
      <p v-else-if="error" class="form__error" role="alert">{{ error }}</p>
      <button type="submit" :disabled="loading" class="form__submit">{{ loading ? 'Actualizando…' : 'Actualizar contraseña' }}</button>
    </form>
  </section>
</template>

<style lang="scss" scoped>
.card {
  background: $lpb-white;
  border: 1px solid var(--border);
  border-radius: 1rem;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;

  &__title {
    font-family: $font-display;
    font-size: 1.25rem;
    font-weight: 400;
    color: $lpb-black;
    margin: 0;
  }
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;

  &__field {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  &__label {
    font-family: $font-mono;
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: $lpb-graphite;
  }

  &__input {
    font-family: $font-sans;
    font-size: 1rem;
    color: $lpb-black;
    background: $lpb-cream;
    border: 1px solid var(--border);
    border-radius: 0.75rem;
    padding: 0.85rem 1rem;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;

    &:focus {
      outline: none;
      border-color: $lpb-green;
      box-shadow: 0 0 0 3px rgba($lpb-green, 0.15);
    }
  }

  &__error {
    font-family: $font-sans;
    font-size: 0.85rem;
    color: $lpb-cafe-medio;
    margin: 0;
  }

  &__hint {
    font-family: $font-sans;
    font-size: .92rem;
    line-height: 1.5;
    color: $lpb-muted;
    margin: 0;
  }

  &__submit {
    min-height: 48px;
    max-width: 100%;
    align-self: flex-start;
    background: $lpb-black;
    color: $lpb-white;
    font-family: $font-mono;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.85rem 1.5rem;
    border-radius: 999px;
    transition: background 0.2s ease;

    &:hover { background: $lpb-green-dark; }
    &:disabled { opacity: .7; }
    &:focus-visible { outline: 3px solid $lpb-cafe; outline-offset: 3px; }
  }
}
</style>
