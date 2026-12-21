<script setup lang="ts">
import { ref } from 'vue'

const dialog = ref<HTMLDialogElement>()
const title = ref('')
const message = ref('')
let resolve: ((answer: boolean) => void) | undefined

function ask(action: string, explanation: string): Promise<boolean> {
  if (!dialog.value || dialog.value.open) return Promise.resolve(false)
  title.value = action
  message.value = explanation
  dialog.value.showModal()
  return new Promise((accept) => { resolve = accept })
}

function answer(accepted: boolean) {
  dialog.value?.close()
  resolve?.(accepted)
  resolve = undefined
}

defineExpose({ ask })
</script>

<template>
  <dialog ref="dialog" aria-labelledby="question" aria-describedby="impact" @cancel.prevent="answer(false)" @click.self="answer(false)">
    <div class="stack">
      <h3 id="question">{{ title }}</h3>
      <p id="impact">{{ message }}</p>
      <div class="spread">
        <button type="button" autofocus @click="answer(false)">Cancelar</button>
        <button type="button" class="primary" @click="answer(true)">{{ title }}</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
dialog {
  position: fixed;
  margin: auto auto 0;
  border: 0;
  width: min(100%, 28rem);
  max-width: 100%;
  color: $lpb-cafe;
  background: $lpb-paper;
  border-radius: $r-md $r-md 0 0;
  > div { padding: 1.5rem 1.25rem calc(1.5rem + env(safe-area-inset-bottom)); }
  &::backdrop { background: rgba($lpb-cafe, .5); }
  @media (min-width: $bp-md) { margin: auto; border-radius: $r-md; }
  @media (prefers-reduced-motion: no-preference) { &[open] { animation: enter .2s $ease-out; } }
}
@keyframes enter { from { opacity: 0; transform: translateY(12px); } }
</style>
