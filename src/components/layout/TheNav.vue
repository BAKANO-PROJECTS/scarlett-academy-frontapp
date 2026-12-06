<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import gsap from 'gsap'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'
import { coachingService } from '@/services/coachingService'
import { useUserStore } from '@/stores/user'
import { useCloudinary } from '@/composables/useCloudinary'

const open = ref(false)
const menu = ref<HTMLElement | null>(null)
const toggleButton = ref<HTMLButtonElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)
const activePhoto = ref(0)
const route = useRoute()
const router = useRouter()
const user = useUserStore()
const { scarlett } = useCloudinary()

// Franja de anuncio: la preventa vigente, o el mensaje de siempre si ya terminó.
const announcement = ref('Asesorías online 100% personalizadas')
const sentinel = ref<HTMLElement | null>(null)
const scrolled = ref(false)
let scrollObserver: IntersectionObserver | undefined
onMounted(async () => {
  // Sin escuchar el scroll: un marcador arriba de la página dice si ya se bajó.
  if (sentinel.value) {
    scrollObserver = new IntersectionObserver(([e]) => { scrolled.value = !e?.isIntersecting })
    scrollObserver.observe(sentinel.value)
  }
  try {
    const { data } = await coachingService.plans()
    const annual = data.data.plans.find((p) => p.id === 'annual')
    if (data.data.presale.active && annual?.isPresale) {
      const until = new Date(data.data.presale.deadline).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', timeZone: 'America/Guayaquil' })
      announcement.value = `Preventa: Anual VIP $${annual.price} hasta el ${until}`
    }
  } catch { /* queda el mensaje de siempre */ }
})
onBeforeUnmount(() => scrollObserver?.disconnect())
const account = computed(() => ({ name: user.isAuthenticated ? (user.role === 'admin' ? 'admin-users' : 'dashboard') : 'login' }))
const links = [
  { label: 'Preventa', hash: '', photo: 0, to: { name: 'presale' } as { name: string } | undefined },
  { label: 'Asesorías', hash: '', photo: 1, to: { name: 'coaching' } as { name: string } | undefined },
  { label: 'Tu plan', hash: '#programas', photo: 2, to: undefined },
  { label: 'Planes', hash: '#planes', photo: 1, to: undefined },
  { label: 'Sobre Scarlett', hash: '#scarlett', photo: 2, to: undefined },
  { label: 'Preguntas', hash: '#preguntas', photo: 0, to: undefined },
]
/** Vue Router ignora el #hash al marcar links activos: en la home se encendían todos a la vez. */
const isActive = (link: (typeof links)[number]) =>
  link.to ? route.name === link.to.name : route.name === 'home' && route.hash === link.hash
const photos = (['heroine', 'editorial', 'warm'] as const).map(key => scarlett(key, { w: 1200 }))
let animation: gsap.core.Timeline | null = null
let previousOverflow = ''
let background: HTMLElement | null = null
let previousInert = false
let locked = false
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const unlock = () => {
  if (!locked) return
  document.body.style.overflow = previousOverflow
  if (background) background.inert = previousInert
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
  <div ref="sentinel" class="site-nav__sentinel" aria-hidden="true" />
  <header class="site-nav" :class="{ 'is-scrolled': scrolled }">
    <RouterLink :to="{ name: 'presale' }" class="site-nav__bar">
      <span>{{ announcement }}</span><strong>Empezar <span aria-hidden="true">→</span></strong>
    </RouterLink>
    <div class="site-nav__inner">
      <RouterLink :to="{ name: 'home' }" class="site-nav__brand" aria-label="Scarlett Cordova, inicio" @click="close"><BrandWordmark size="sm" /></RouterLink>
      <nav class="site-nav__links" aria-label="Navegación principal">
        <RouterLink v-for="link in links" :key="link.label" :to="link.to ?? { name: 'home', hash: link.hash }" class="site-nav__link" active-class="" exact-active-class="" :class="{ 'is-active': isActive(link) }" :aria-current="isActive(link) ? 'page' : undefined">{{ link.label }}</RouterLink>
      </nav>
      <div class="site-nav__actions">
        <RouterLink :to="account" class="site-nav__account">Mi cuenta</RouterLink>
        <button v-if="user.isAuthenticated" type="button" class="site-nav__logout" @click="logout">Salir</button>
        <RouterLink :to="{ name: 'coaching', query: { empezar: '1' } }" class="site-nav__cta">Empezar <span aria-hidden="true">↘</span></RouterLink>
        <button ref="toggleButton" type="button" class="site-nav__toggle" :aria-expanded="open" aria-controls="mobile-navigation" aria-haspopup="dialog" aria-label="Abrir menú" @click="open = true"><span class="site-nav__menu-icon" aria-hidden="true"><i /><i /></span></button>
      </div>
    </div>
  </header>

  <Teleport to="body">
    <Transition :css="false" @enter="enter" @leave="leave">
      <div v-if="open" id="mobile-navigation" ref="menu" class="mobile-menu" role="dialog" aria-modal="true" aria-label="Menú principal">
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
            <p>Entrenamiento<br /><span>Scarlett Cordova</span></p>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
$nav-ink: $lpb-vino;
$nav-display: 'Montserrat', $font-sans;
.site-nav__sentinel { position: absolute; top: 0; left: 0; width: 1px; height: 8px; pointer-events: none; }
.site-nav { position: fixed; inset: 0 0 auto; z-index: 1000; color: $lpb-paper; background: rgba($nav-ink, .97); transition: box-shadow .25s ease, background .25s ease;
  &.is-scrolled { background: $nav-ink; box-shadow: 0 10px 30px -12px rgba(0, 0, 0, .7); } }
.site-nav__bar {
  display: flex; align-items: center; justify-content: center; gap: .6rem; height: 32px; padding-inline: 16px;
  background: $lpb-naranja; color: $lpb-ink; text-decoration: none; overflow: hidden;
  font-family: $nav-display; font-weight: 700; font-size: .7rem; letter-spacing: .06em; text-transform: uppercase; white-space: nowrap;
  > span { overflow: hidden; text-overflow: ellipsis; }
  strong { flex-shrink: 0; font-weight: 900; color: $lpb-ink; text-decoration: underline; }
  &:hover strong { text-decoration: underline; }
}
.site-nav__inner { width: min(1320px, 100% - 32px); height: 64px; margin: auto; display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; }
.site-nav__brand { display: inline-flex; align-items: center; color: $lpb-paper; text-decoration: none; }
.site-nav__links { display: flex; align-items: center; gap: clamp(1rem, 2vw, 2rem); }
.site-nav__link {
  position: relative; padding-block: .5rem; color: rgba($lpb-paper, .78); text-decoration: none;
  font-family: $nav-display; font-weight: 700; font-size: .74rem; letter-spacing: .08em; text-transform: uppercase; transition: color .2s;
  &::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; border-radius: 2px; background: $lpb-rosa; transform: scaleX(0); transform-origin: left; transition: transform .25s ease; }
  &:hover, &.is-active { color: $lpb-paper; &::after { transform: scaleX(1); } }
}
.site-nav__actions { display: flex; align-items: center; gap: .75rem; }
.site-nav__account, .site-nav__logout { background: none; border: 0; padding: .5rem .25rem; min-height: 44px; display: inline-flex; align-items: center; cursor: pointer;
  color: rgba($lpb-paper, .78); text-decoration: none; font-family: $nav-display; font-weight: 700; font-size: .74rem; letter-spacing: .08em; text-transform: uppercase; &:hover { color: $lpb-gold; } }
.site-nav__cta {
  display: inline-flex; align-items: center; gap: .5rem; min-height: 44px; padding: .6rem 1.15rem; border-radius: 999px;
  background: $lpb-rosa; color: $lpb-vino; text-decoration: none; white-space: nowrap;
  font-family: $nav-display; font-weight: 800; font-size: .76rem; letter-spacing: .05em; text-transform: uppercase;
  box-shadow: 0 10px 24px -12px rgba($lpb-rosa, .6); transition: background .2s, transform .2s;
  &:hover { background: $lpb-white; transform: translateY(-1px); }
}
.site-nav__toggle { display: none; }
.site-nav a:focus-visible, .site-nav button:focus-visible { outline: 2px solid $lpb-gold; outline-offset: 4px; }
@media (prefers-reduced-motion: reduce) { .site-nav, .site-nav__link::after, .site-nav__cta { transition: none; } }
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
@media (max-width: 979px) {
  .site-nav__toggle { display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: rgba($lpb-paper, .08); border: 0; color: $lpb-paper; cursor: pointer; }
  .site-nav__menu-icon { width: 20px; display: grid; gap: 5px; i { display: block; height: 2px; border-radius: 2px; width: 20px; background: currentColor; } i:last-child { width: 13px; margin-left: auto; } }
  .site-nav__links, .site-nav__account, .site-nav__logout { display: none; }
}
@media (max-width: 600px) {
  .site-nav__inner { gap: .75rem; }
  .site-nav__actions { gap: .5rem; }
  .site-nav__brand :deep(.wordmark__name) { font-size: .95rem; }
  .site-nav__cta { padding: .55rem .9rem; font-size: .7rem; }
  .site-nav__bar { font-size: .62rem; letter-spacing: .03em; gap: .4rem; }
}
@media (max-width: 360px) { .site-nav__cta span { display: none; } }
@media (max-height: 650px) { .mobile-menu__body { padding-top: 24px; } .mobile-menu__eyebrow { margin-bottom: 12px; } .mobile-menu__link-content { font-size: 32px; padding-block: 4px; } .mobile-menu__footer { margin-top: 18px; padding-top: 10px; } }
@media (prefers-reduced-motion: reduce) { .mobile-menu__photos img, .mobile-menu__arrow { transition: none; } }
</style>
