<script setup lang="ts">
import type { LockedToast } from './useLockedToasts'

defineProps<{
  toasts: LockedToast[]
}>()

const emit = defineEmits<{
  (e: 'dismiss', id: number): void
}>()
</script>

<template>
  <div class="toast-container">
    <transition-group name="toast">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="toast-item"
      >
        <i class="fa-solid fa-lock toast-item__icon" />
        <div class="toast-item__content">
          <span class="toast-item__title">Contenido bloqueado</span>
          <span class="toast-item__text">Disponible a partir del 16 de julio</span>
        </div>
        <button class="toast-item__close" type="button" aria-label="Cerrar" @click="emit('dismiss', t.id)">
          <i class="fa-solid fa-xmark" />
        </button>
      </div>
    </transition-group>
  </div>
</template>

<style lang="scss" scoped>
.toast-container {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 3000;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-width: 360px;
}

.toast-item {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  padding: 0.75rem 1rem;
  background: $lpb-paper;
  border: 1px solid rgba($lpb-black, 0.1);
  border-radius: 0.75rem;
  box-shadow: 0 8px 32px rgba($lpb-black, 0.12);
  font-family: $font-sans;
  line-height: 1.3;
}

.toast-item__icon {
  flex-shrink: 0;
  font-size: 0.9rem;
  color: $lpb-amber;
  margin-top: 0.1rem;
}

.toast-item__content {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.toast-item__title {
  font-size: 0.85rem;
  font-weight: 600;
  color: $lpb-black;
}

.toast-item__text {
  font-size: 0.8rem;
  color: $lpb-muted;
}

.toast-item__close {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  background: rgba($lpb-black, 0.04);
  border: none;
  color: $lpb-muted;
  cursor: pointer;
  border-radius: 0.35rem;
  transition: background 0.2s ease, color 0.2s ease;

  &:hover {
    background: rgba($lpb-black, 0.08);
    color: $lpb-black;
  }
}

.toast-enter-active {
  transition: all 0.35s cubic-bezier(0.2, 0.7, 0, 1);
}

.toast-leave-active {
  position: absolute;
  transition: all 0.3s ease-in;
}

.toast-move {
  transition: transform 0.35s cubic-bezier(0.2, 0.7, 0, 1);
}

.toast-enter-from {
  opacity: 0;
  transform: translateY(-20px) scale(0.95);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(60px);
}
</style>
