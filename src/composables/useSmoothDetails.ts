/**
 * Abre y cierra un <details> deslizando su alto en navegadores sin
 * `interpolate-size` (Safari y Firefox: la mayoría de las visitas desde iPhone).
 * Donde sí existe, global.scss lo anima con CSS y esto no hace nada.
 * Uso: <summary @click="smoothToggle">.
 */
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)' // = $ease-soft
const DURATION = 450 // = $dur-enter

const nativeCss = typeof CSS !== 'undefined' && CSS.supports('interpolate-size', 'allow-keywords')

const running = new WeakMap<HTMLDetailsElement, () => void>()

function slide(details: HTMLDetailsElement, opening: boolean) {
  // Un clic a mitad de animación: deja el estado en limpio ya mismo, sin esperar eventos.
  running.get(details)?.()
  const from = details.offsetHeight
  details.open = opening
  const to = details.offsetHeight
  // Al cerrar, el contenido sigue visible hasta que termina de encogerse. Sin name
  // mientras tanto: si no, abrir otro del mismo grupo lo cerraría de golpe.
  const name = details.getAttribute('name')
  if (!opening) { details.removeAttribute('name'); details.open = true; details.dataset.closing = '' }
  details.style.overflow = 'clip'
  const anim = details.animate({ height: [`${from}px`, `${to}px`] }, { duration: DURATION, easing: EASE })
  const settle = () => {
    if (running.get(details) !== settle) return
    running.delete(details)
    anim.onfinish = null
    anim.cancel()
    details.style.overflow = ''
    if (!opening) { details.open = false; delete details.dataset.closing; if (name) details.setAttribute('name', name) }
  }
  running.set(details, settle)
  anim.onfinish = settle
}

export function smoothToggle(event: MouseEvent) {
  if (nativeCss || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const details = (event.currentTarget as HTMLElement).parentElement
  if (!(details instanceof HTMLDetailsElement)) return
  event.preventDefault()
  const opening = !details.open || 'closing' in details.dataset
  // Acordeón exclusivo (name): cierra con la misma animación el que estaba abierto.
  if (opening && details.name) {
    document.querySelectorAll<HTMLDetailsElement>(`details[name="${CSS.escape(details.name)}"][open]`)
      .forEach((other) => { if (other !== details && !('closing' in other.dataset)) slide(other, false) })
  }
  slide(details, opening)
}
