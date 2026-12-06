<script setup lang="ts">
/**
 * "No te vayas": aparece una sola vez por visita cuando el mouse sale por arriba
 * de la ventana (escritorio). En el celular no hay forma fiable de detectarlo
 * sin trucos con el botón atrás, así que no se intenta.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { usePresale } from '@/composables/usePresale'
import { COACHING_START } from '@/config/coaching'

const props = defineProps<{ to?: string }>()
const { prices, regular, deadlineLabel, saveVsAnnual, presaleOnly, money } = usePresale()
const dialog = ref<HTMLDialogElement | null>(null)
const KEY = 'exit-intent-seen'

function onLeave(e: MouseEvent) {
  if (e.clientY > 0 || e.relatedTarget) return
  try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, '1') } catch { /* sin storage: se muestra igual una vez */ }
  if (!presaleOnly.value || dialog.value?.open) return
  dialog.value?.showModal()
}

onMounted(() => {
  if (window.matchMedia('(pointer: fine)').matches) document.documentElement.addEventListener('mouseleave', onLeave)
})
onBeforeUnmount(() => document.documentElement.removeEventListener('mouseleave', onLeave))

// Firefox y Safari no animan la salida del top layer (display/overlay), así que ahí
// se marca data-closing, se espera la transición y recién entonces se cierra.
function canAnimateExit() {
  if (!CSS.supports('overlay', 'auto')) return false
  const probe = document.createElement('div')
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;'
  document.body.appendChild(probe)
  getComputedStyle(probe).display
  probe.style.display = 'none'
  const ok = getComputedStyle(probe).display === 'block'
  probe.remove()
  return ok
}

async function close() {
  const el = dialog.value
  if (!el?.open) return
  if (!canAnimateExit()) {
    el.setAttribute('data-closing', '')
    const anims = el.getAnimations({ subtree: true })
    await Promise.race([Promise.allSettled(anims.map((a) => a.finished)), new Promise((r) => setTimeout(r, 600))])
    el.removeAttribute('data-closing')
  }
  el.close()
}
</script>

<template>
  <dialog ref="dialog" class="exit" aria-labelledby="exit-title" @click.self="close" @cancel.prevent="close">
    <div class="exit__card">
      <p class="exit__tag">Preventa limitada</p>
      <h2 id="exit-title">¡Espera! <span>No te vayas todavía.</span></h2>
      <p>El Anual VIP está a <strong>{{ money(prices.annual) }}</strong> solo hasta el {{ deadlineLabel }}. Después vuelve a {{ money(regular.annual) }}: si esperas, pagas <strong>{{ money(saveVsAnnual) }} más</strong>. Arrancamos el {{ COACHING_START }}.</p>
      <p>Tus respuestas quedan guardadas en este dispositivo.</p>
      <RouterLink :to="props.to ?? '/asesorias'" class="exit__cta" @click="close">Seguir con mi preventa →</RouterLink>
      <button type="button" class="exit__close" @click="close">Salir igual</button>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
.exit {
  // El reset global quita el margin:auto con el que el navegador centra el <dialog>.
  position: fixed; inset: 0; margin: auto; height: fit-content;
  border: 0; padding: 0; background: transparent; width: min(460px, calc(100% - 32px)); max-width: none;
  // Salida: vuelve a este estado. Entrada: @starting-style en [open].
  opacity: 0;
  transition-property: opacity, transform, display, overlay;
  transition-duration: $dur-exit;
  transition-timing-function: $ease-exit;
  transition-behavior: allow-discrete;
  @media (prefers-reduced-motion: no-preference) { transform: translateY(2.5rem) scale(.98); }
  &::backdrop {
    background: rgba($lpb-vino, 0);
    transition-property: background-color, display, overlay;
    transition-duration: $dur-exit;
    transition-behavior: allow-discrete;
  }
  &__card { background: $lpb-paper; color: $lpb-vino; border-radius: 28px; padding: 2rem 1.5rem; display: flex; flex-direction: column; gap: .9rem; text-align: center; p { margin: 0; line-height: 1.6; } }
  &__tag { font-family: 'Montserrat', $font-sans; font-weight: 800; font-size: .7rem; text-transform: uppercase; letter-spacing: .12em; color: $lpb-green; }
  h2 { margin: 0; font-family: 'Montserrat', $font-sans; font-weight: 900; text-transform: uppercase; letter-spacing: -.03em; line-height: 1; font-size: 2rem; span { display: block; color: $lpb-amber; } }
  &__cta { display: inline-flex; justify-content: center; min-height: 54px; align-items: center; border-radius: 999px; background: $lpb-green; color: $lpb-white; text-decoration: none;
    font-family: 'Montserrat', $font-sans; font-weight: 800; font-size: .88rem; text-transform: uppercase; letter-spacing: .04em; }
  &__close { background: none; border: 0; min-height: 44px; font: inherit; color: rgba($lpb-vino, .6); text-decoration: underline; cursor: pointer; }
  &__cta:focus-visible, &__close:focus-visible { outline: 3px solid rgba($lpb-green, .45); outline-offset: 3px; }
  &__cta:focus:not(:focus-visible) { outline: none; }
}
.exit[open]:where(:not([data-closing])) {
  opacity: 1;
  transition-duration: $dur-enter;
  transition-timing-function: $ease-soft;
  @starting-style { opacity: 0; }
  @media (prefers-reduced-motion: no-preference) {
    transform: none;
    @starting-style { transform: translateY(2.5rem) scale(.98); }
  }
  &::backdrop {
    background: rgba($lpb-vino, .75);
    transition-duration: $dur-enter;
    @starting-style { background: rgba($lpb-vino, 0); }
  }
}
</style>
