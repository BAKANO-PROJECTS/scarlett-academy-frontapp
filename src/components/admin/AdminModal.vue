<script setup lang="ts">
withDefaults(
  defineProps<{
    open: boolean
    title: string
    description?: string
    size?: 'default' | 'small'
  }>(),
  {
    description: '',
    size: 'default',
  },
)

const emit = defineEmits<{
  (e: 'close'): void
}>()

function onOverlayClick(event: MouseEvent) {
  if (event.target === event.currentTarget) {
    emit('close')
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="admin-modal" @click="onOverlayClick">
        <div class="admin-modal__panel" :class="{ 'admin-modal__panel--small': size === 'small' }">
          <div class="admin-modal__header">
            <h2 class="admin-modal__title">{{ title }}</h2>
            <button class="admin-modal__close" type="button" @click="emit('close')">
              <i class="fa-solid fa-xmark" />
            </button>
          </div>
          <p v-if="description" class="admin-modal__description">
            {{ description }}
          </p>
          <slot />
          <div v-if="$slots.footer" class="admin-modal__actions">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style lang="scss" scoped>
.admin-modal {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 2rem 1rem;
  overflow-y: auto;
  background: rgba($lpb-black, 0.5);
  backdrop-filter: blur(6px);
  -webkit-overflow-scrolling: touch;
}

.admin-modal__panel {
  width: 100%;
  max-width: 520px;
  margin: auto 0;
  background: $lpb-white;
  border: 1px solid var(--border);
  border-radius: 1.25rem;
  padding: 1.5rem;
  box-shadow: 0 24px 80px rgba($lpb-black, 0.25);

  &--small {
    max-width: 400px;
  }
}

.admin-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.admin-modal__title {
  font-family: $font-display;
  font-size: 1.5rem;
  font-weight: 400;
  color: $lpb-black;
  margin: 0;
}

.admin-modal__close {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $lpb-muted;
  transition: background 0.2s ease, color 0.2s ease;

  &:hover {
    background: $lpb-cream;
    color: $lpb-black;
  }
}

.admin-modal__description {
  font-family: $font-sans;
  font-size: 0.9rem;
  color: $lpb-graphite;
  margin: 0 0 1.5rem;
  line-height: 1.5;
}

.admin-modal__actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  margin-top: 0.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border);
}

:deep(.admin-modal__form) {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

:deep(.admin-modal__grid) {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

:deep(.admin-modal__field) {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

:deep(.admin-modal__label) {
  font-family: $font-sans;
  font-size: 0.85rem;
  font-weight: 500;
  color: $lpb-graphite;
}

:deep(.admin-modal__optional) {
  font-weight: 400;
  color: $lpb-muted;
  font-size: 0.8rem;
}

:deep(.admin-modal__input) {
  font-family: $font-sans;
  font-size: 0.95rem;
  color: $lpb-black;
  background: $lpb-cream;
  border: 1px solid var(--border);
  border-radius: 0.85rem;
  padding: 0.8rem 1rem;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:focus {
    outline: none;
    border-color: $lpb-green;
    box-shadow: 0 0 0 3px rgba($lpb-green, 0.12);
  }

  &::placeholder {
    color: $lpb-muted;
  }
}

@media (max-width: 720px) {
  :deep(.admin-modal__grid) {
    grid-template-columns: 1fr;
  }
}

@include modal-motion('modal', '.admin-modal__panel');
</style>
