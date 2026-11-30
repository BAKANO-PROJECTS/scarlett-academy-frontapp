<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import gsap from 'gsap'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'
import { useUserStore } from '@/stores/user'
import { useCloudinary } from '@/composables/useCloudinary'
import { getLenis } from '@/composables/useSmoothScroll'

const open = ref(false)
const menu = ref<HTMLElement | null>(null)
const toggleButton = ref<HTMLButtonElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)
const activePhoto = ref(0)
const route = useRoute()
const router = useRouter()
const user = useUserStore()
const { scarlett } = useCloudinary()
const account = computed(() => ({ name: user.isAuthenticated ? (user.role === 'admin' ? 'admin-users' : 'dashboard') : 'login' }))
const links = [
  { label: 'Asesorías', hash: '', photo: 0, to: { name: 'coaching' } as { name: string } | undefined },
  { label: 'Los retos', hash: '#productos', photo: 0, to: undefined },
  { label: 'Qué incluye', hash: '#incluye', photo: 2 },
  { label: 'Nutrición', hash: '#nutricion', photo: 1 },
  { label: 'Sobre Scarlett', hash: '#scarlett', photo: 2 },
  { label: 'Precio', hash: '#precio', photo: 0 },
]
const photos = (['heroine', 'editorial', 'warm'] as const).map(key => scarlett(key, { w: 1200 }))
let animation: gsap.core.Timeline | null = null
let previousOverflow = ''
let background: HTMLElement | null = null
let previousInert = false
let locked = false
let stoppedLenis: ReturnType<typeof getLenis> = null
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const unlock = () => {
  if (!locked) return
  document.body.style.overflow = previousOverflow
  if (background) background.inert = previousInert
  stoppedLenis?.start()
  stoppedLenis = null
  background = null
  locked = false
}
const close = () => { open.value = false }
watch(() => route.fullPath, close)
watch(open, async (visible) => {
  if (visible) {
    activePhoto.value = 0
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    background = document.getElementById('app')
    previousInert = background?.inert ?? false
    if (background) background.inert = true
    const lenis = getLenis()
    if (lenis && !lenis.isStopped) { stoppedLenis = lenis; lenis.stop() }
    locked = true
    await nextTick()
    if (open.value) closeButton.value?.focus({ preventScroll: true })
  } else {
    if (menu.value) menu.value.inert = true
    unlock()
    if (window.innerWidth < 880) toggleButton.value?.focus({ preventScroll: true })
  }
}, { flush: 'sync' })

const enter = (element: Element, done: () => void) => {
  animation?.kill()
  const panel = element as HTMLElement
  panel.inert = false
  if (reducedMotion()) { done(); return }
  animation = gsap.timeline({ onComplete: done })
    .fromTo(panel, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .85, ease: 'power4.inOut' })
    .fromTo(panel.querySelector('.mobile-menu__photos'), { scale: 1.12, y: -35 }, { scale: 1, y: 0, duration: 1.25, ease: 'power3.out' }, .05)
    .fromTo(panel.querySelectorAll('.mobile-menu__link-content'), { yPercent: 115, rotate: 3 }, { yPercent: 0, rotate: 0, duration: .85, stagger: .065, ease: 'power4.out' }, .24)
    .fromTo(panel.querySelector('.mobile-menu__footer'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .5 }, .6)
}
const leave = (element: Element, done: () => void) => {
  animation?.kill()
  if (reducedMotion()) { done(); return }
  animation = gsap.timeline({ onComplete: done })
    .to(element, { clipPath: 'inset(0 0 100% 0)', duration: .55, ease: 'power3.inOut' })
}
const onKey = (event: KeyboardEvent) => {
  if (!open.value) return
  if (event.key === 'Escape') { event.preventDefault(); close(); return }
  if (event.key !== 'Tab' || !menu.value) return
  const items = Array.from(menu.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
  const first = items[0]
  const last = items.at(-1)
  if (event.shiftKey && (document.activeElement === first || !menu.value.contains(document.activeElement))) {
    event.preventDefault(); last?.focus()
  } else if (!event.shiftKey && (document.activeElement === last || !menu.value.contains(document.activeElement))) {
    event.preventDefault(); first?.focus()
  }
}
const onResize = () => { if (window.innerWidth >= 880) close() }
onMounted(() => { document.addEventListener('keydown', onKey); window.addEventListener('resize', onResize) })
onBeforeUnmount(() => {
  animation?.kill()
  unlock()
  document.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', onResize)
})
const logout = () => { user.logout(); close(); router.push({ name: 'home' }) }
</script>

<template>
  <header class="site-nav">
    <div class="site-nav__inner">
      <RouterLink :to="{ name: 'home' }" class="site-nav__brand" aria-label="Scarlett Cordova, inicio" @click="close"><BrandWordmark size="sm" /></RouterLink>
      <button ref="toggleButton" type="button" class="site-nav__toggle" :aria-expanded="open" aria-controls="mobile-navigation" aria-haspopup="dialog" @click="open = true">Menú <span class="site-nav__menu-icon" aria-hidden="true"><i /><i /></span></button>
      <nav class="site-nav__links" aria-label="Navegación principal">
        <RouterLink v-for="link in links" :key="link.label" :to="link.to ?? { name: 'home', hash: link.hash }">{{ link.label }}</RouterLink>
        <RouterLink :to="account" class="site-nav__account">Mi cuenta <span aria-hidden="true">↗</span></RouterLink>
        <button v-if="user.isAuthenticated" type="button" class="site-nav__logout" @click="logout">Salir</button>
      </nav>
    </div>
  </header>

  <Teleport to="body">
    <Transition :css="false" @enter="enter" @leave="leave">
      <div v-if="open" id="mobile-navigation" ref="menu" class="mobile-menu" role="dialog" aria-modal="true" aria-label="Menú principal" data-lenis-prevent>
        <div class="mobile-menu__photos" aria-hidden="true">
          <img v-for="(photo, index) in photos" :key="photo" :src="photo" alt="" width="1200" height="1800" :class="{ 'is-active': activePhoto === index }" decoding="async" />
        </div>
        <div class="mobile-menu__veil" aria-hidden="true" />
        <div class="mobile-menu__header">
          <RouterLink :to="{ name: 'home' }" aria-label="Scarlett Cordova, inicio" @click="close"><BrandWordmark size="sm" /></RouterLink>
          <button ref="closeButton" type="button" class="mobile-menu__close" @click="close">Cerrar <span aria-hidden="true">×</span></button>
        </div>
        <div class="mobile-menu__body">
          <p class="mobile-menu__eyebrow">Tu siguiente capítulo</p>
          <nav class="mobile-menu__links" aria-label="Explora Scarlett Cordova">
            <RouterLink v-for="(link, index) in links" :key="link.label" :to="link.to ?? { name: 'home', hash: link.hash }" @click="close" @mouseenter="activePhoto = link.photo" @focus="activePhoto = link.photo">
              <span class="mobile-menu__link-content"><span class="mobile-menu__number" aria-hidden="true">0{{ index + 1 }}</span><span>{{ link.label }}</span><span class="mobile-menu__arrow" aria-hidden="true">↗</span></span>
            </RouterLink>
          </nav>
          <footer class="mobile-menu__footer">
            <RouterLink :to="account" @click="close">Mi cuenta <span aria-hidden="true">↗</span></RouterLink>
            <button v-if="user.isAuthenticated" type="button" @click="logout">Cerrar sesión</button>
            <p>Entrenamiento + Nutrición<br /><span>Scarlett Cordova</span></p>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.site-nav { position: fixed; inset: 0 0 auto; z-index: 1000; background: $lpb-paper; color: $lpb-black; border-bottom: 1px solid $lpb-line; }
.site-nav__inner { width: min(1440px, 88%); height: 88px; margin: auto; display: flex; align-items: center; justify-content: space-between; gap: 2rem; }
.site-nav__brand { display: inline-flex; align-items: center; }
.site-nav__links { display: flex; align-items: center; gap: clamp(1rem, 1.8vw, 2rem); font-size: .76rem; a:not(.site-nav__account):hover, button:hover { color: $lpb-green-deep; } }
.site-nav__account { border: 1px solid $lpb-black; min-height: 44px; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .6rem 1rem; transition: background .2s, color .2s; white-space: nowrap; &:hover { background: $lpb-black; color: $lpb-paper; } }
.site-nav__toggle { display: none; }
.site-nav a:focus-visible, .site-nav button:focus-visible { outline: 2px solid $lpb-green-deep; outline-offset: 5px; }
.mobile-menu {
  position: fixed; inset: 0; z-index: 2000; height: 100dvh; overflow-y: auto; overscroll-behavior: contain; background: $lpb-black; color: $lpb-paper; isolation: isolate; display: flex; flex-direction: column;
  a { color: inherit; text-decoration: none; }
  button { color: inherit; cursor: pointer; }
  a:focus-visible, button:focus-visible { outline: 2px solid $lpb-paper; outline-offset: -2px; }
  &__photos, &__veil { position: absolute; inset: 0; pointer-events: none; }
  &__photos { z-index: -3; overflow: hidden; img { position: absolute; width: 100%; height: 100%; object-fit: cover; object-position: 58% 15%; opacity: 0; transition: opacity .7s ease, transform 1.1s ease; transform: scale(1.035); &.is-active { opacity: 1; transform: scale(1); } } }
  &__veil { z-index: -2; background: linear-gradient(90deg, rgba($lpb-black,.8), rgba($lpb-black,.35)), linear-gradient(0deg, rgba($lpb-black,.98), rgba($lpb-black,.55) 50%, rgba($lpb-black,.15)); }
  &__header { display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; min-height: 88px; padding: 12px 6%; border-bottom: 1px solid rgba($lpb-paper,.2); }
  &__close { display: inline-flex; align-items: center; gap: 22px; min-height: 44px; font-size: 12px; span { font-size: 32px; font-weight: 300; line-height: 1; } }
  &__body { display: flex; flex-direction: column; justify-content: flex-end; flex: 1; width: 100%; padding: clamp(36px, 8vh, 90px) 6% max(24px, env(safe-area-inset-bottom)); }
  &__eyebrow { margin: 0 0 25px; font-size: 9px; font-weight: 500; letter-spacing: .22em; text-transform: uppercase; color: rgba($lpb-paper,.7); }
  &__links { display: flex; flex-direction: column; gap: 3px; > a { display: block; overflow: hidden; min-height: 48px; } }
  &__link-content { display: flex; align-items: baseline; gap: 15px; padding: 6px 0 10px; font-family: $font-display; font-size: clamp(34px, 7vw, 62px); line-height: 1.08; letter-spacing: -.045em; }
  &__number { flex: 0 0 15px; font-family: $font-sans; font-size: 9px; letter-spacing: .05em; color: rgba($lpb-paper,.5); }
  &__arrow { margin-left: auto; font-family: $font-sans; font-size: 24px; opacity: 0; transform: translate(-10px, 5px); transition: opacity .25s, transform .25s; }
  &__links a:hover &__arrow, &__links a:focus-visible &__arrow { opacity: 1; transform: none; }
  &__footer { display: flex; align-items: center; flex-wrap: wrap; gap: 18px 24px; justify-content: space-between; border-top: 1px solid rgba($lpb-paper,.25); margin-top: 30px; padding-top: 20px; > a, > button { display: inline-flex; gap: 36px; align-items: center; min-height: 44px; font-size: 12px; } > p { margin: 0; font-size: 9px; line-height: 1.8; text-align: right; color: rgba($lpb-paper,.6); > span { color: $lpb-paper; } } }
}
@media (max-width: 879px) {
  .site-nav__toggle { display: flex; gap: 1.5rem; align-items: center; min-height: 44px; font-size: .8rem; }
  .site-nav__menu-icon { width: 22px; display: grid; gap: 6px; i { display: block; height: 1px; width: 22px; background: currentColor; } i:last-child { width: 15px; margin-left: auto; } }
  .site-nav__links { display: none; }
}
@media (max-width: 700px) { .site-nav__inner, .mobile-menu__header { height: 76px; min-height: 76px; } }
@media (max-height: 650px) { .mobile-menu__body { padding-top: 24px; } .mobile-menu__eyebrow { margin-bottom: 12px; } .mobile-menu__link-content { font-size: 32px; padding-block: 4px; } .mobile-menu__footer { margin-top: 18px; padding-top: 10px; } }
@media (prefers-reduced-motion: reduce) { .mobile-menu__photos img, .mobile-menu__arrow { transition: none; } }
</style>
