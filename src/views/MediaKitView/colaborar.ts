import { gsap } from 'gsap'
import { isMobile, motionReduced } from './content'
import type { OfferState } from './useOfferForm'

// "Colaborar": viaje suave hasta el formulario (atraviesa la escena 3D) y la sección ya aparece lista al llegar
export function goColaborar(e: MouseEvent, offer: Pick<OfferState, 'offerState' | 'openSheet'>) {
  const sec = document.getElementById('colaborar')
  if (!sec) return
  e.preventDefault()
  if (isMobile() && offer.offerState.value !== 'done') {
    sec.scrollIntoView()
    return offer.openSheet()
  }
  const reveal = sec.querySelectorAll('.mk-reveal')
  const land = () => {
    history.replaceState(null, '', '#colaborar')
    sec.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }
  if (motionReduced()) {
    gsap.set(reveal, { y: 0, opacity: 1 })
    sec.scrollIntoView()
    return land()
  }
  const head = document.querySelector<HTMLElement>('.mk__bar')?.offsetHeight ?? 64
  const anchor = sec.querySelector<HTMLElement>('.offer__wrap') ?? sec
  // Destino en píxeles; +32 por el desplazamiento inicial de la animación de entrada
  const y = Math.max(0, anchor.getBoundingClientRect().top + scrollY - head - 48)
  const far = Math.abs(y - scrollY) > innerHeight * 3
  // Respaldo: si el viaje no llega (en iOS el navegador puede cortar la animación), salta directo
  const ensure = () => {
    gsap.set(reveal, { y: 0, opacity: 1 })
    if (Math.abs(scrollY - y) > 40) window.scrollTo({ top: y })
    land()
  }
  // Sin autoKill: en celular lo dispara la barra del navegador y la animación se corta en el primer cuadro
  gsap.timeline({ onComplete: ensure, onInterrupt: ensure })
    .to(window, { duration: far ? 1.8 : 1.1, ease: 'power3.inOut', scrollTo: { y, autoKill: false } })
    .to(reveal, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.08, overwrite: true, clearProps: 'transform' }, '-=0.45')
}
