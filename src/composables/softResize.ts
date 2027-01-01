import type { Directive } from 'vue'

// Solo se mide al cambiar de opción. El tamaño vuelve a ser natural al terminar.
const sizes = new WeakMap<HTMLElement, number>()
const animations = new WeakMap<HTMLElement, Animation>()
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

export const vSoftResize: Directive<HTMLElement, string | number | boolean> = {
  beforeUpdate(el, { value, oldValue }) {
    if (value === oldValue || reduced.matches || !el.animate) return
    sizes.set(el, el.getBoundingClientRect().height)
    animations.get(el)?.cancel()
  },
  updated(el) {
    const from = sizes.get(el)
    if (from === undefined) return
    sizes.delete(el)
    const to = el.getBoundingClientRect().height
    if (Math.abs(from - to) < 1) return
    const animation = el.animate(
      { height: [from + 'px', to + 'px'], overflow: ['clip', 'clip'] },
      { duration: 320, easing: 'cubic-bezier(.22, 1, .36, 1)' },
    )
    animations.set(el, animation)
    animation.onfinish = () => animations.delete(el)
  },
  beforeUnmount(el) {
    animations.get(el)?.cancel()
  },
}
