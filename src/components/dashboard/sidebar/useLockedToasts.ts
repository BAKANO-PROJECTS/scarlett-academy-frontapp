import { ref } from 'vue'

// Avisos de "contenido bloqueado" que se muestran antes del lanzamiento.
export interface LockedToast {
  id: number
  itemName: string
  timer: ReturnType<typeof setTimeout>
}

export function useLockedToasts() {
  const toasts = ref<LockedToast[]>([])
  let toastIdCounter = 0

  function triggerToast(itemName: string) {
    const id = ++toastIdCounter
    const timer = setTimeout(() => dismissToast(id), 4000)
    toasts.value.push({ id, itemName, timer })
  }

  function dismissToast(id: number) {
    const toast = toasts.value.find(t => t.id === id)
    if (toast) clearTimeout(toast.timer)
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  return { toasts, triggerToast, dismissToast }
}
