<script setup lang="ts">
/** /preventa: la única forma de comprar ahora, con la fecha y el ahorro claros. */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useCloudinary } from '@/composables/useCloudinary'
import { usePresale } from '@/composables/usePresale'
import { PLAN_COPY, COACHING_START } from '@/config/coaching'
import ExitIntent from '@/components/ui/ExitIntent.vue'

const { scarlett } = useCloudinary()
const { prices, regular, deadline, deadlineLabel, afterLabel, saveVsAnnual, saveVsMonthly, presaleOnly, money } = usePresale()
const annualIncludes = PLAN_COPY.find((p) => p.id === 'annual')!.includes

const now = ref(Date.now())
let timer: number | undefined
onMounted(() => { timer = window.setInterval(() => (now.value = Date.now()), 1000) })
onBeforeUnmount(() => window.clearInterval(timer))
const left = computed(() => {
  const ms = Math.max(0, deadline.value.getTime() - now.value)
  const pad = (n: number) => String(n).padStart(2, '0')
  return [
    { n: Math.floor(ms / 86_400_000), l: 'días' },
    { n: pad(Math.floor(ms / 3_600_000) % 24), l: 'horas' },
    { n: pad(Math.floor(ms / 60_000) % 60), l: 'min' },
    { n: pad(Math.floor(ms / 1000) % 60), l: 'seg' },
  ]
})
const start = { name: 'coaching', query: { empezar: '1' } }
</script>

<template>
  <div class="presale">
    <section class="hero" aria-labelledby="pv-title">
      <div class="hero__copy">
        <p class="kicker">Preventa · hasta el {{ deadlineLabel }}</p>
        <h1 id="pv-title" class="display">Anual VIP.<br /><span>{{ money(prices.annual) }}.</span></h1>
        <p class="hero__lead"><strong>Arrancamos el {{ COACHING_START }}.</strong> Precio normal <s>{{ money(regular.annual) }}</s>. Si entras ahora, <strong>ahorras {{ money(saveVsAnnual) }}</strong>.</p>
        <div class="clock" role="timer" aria-label="Tiempo que queda de preventa">
          <div v-for="u in left" :key="u.l"><strong>{{ u.n }}</strong><span>{{ u.l }}</span></div>
        </div>
        <RouterLink :to="start" class="pill">Asegurar mi preventa <span aria-hidden="true">↘</span></RouterLink>
        <p v-if="presaleOnly" class="hero__note">Por ahora solo se puede comprar la preventa del Anual VIP. Los demás planes se abren después.</p>
      </div>
      <figure class="hero__photo"><img :src="scarlett('warm', { w: 900, h: 1125, crop: 'fill', gravity: 'face' })" alt="Scarlett Córdova" width="900" height="1125" fetchpriority="high" /></figure>
    </section>

    <section class="band band--light" aria-labelledby="pv-cuenta">
      <div class="wrap">
        <h2 id="pv-cuenta" class="display display--md">Haz<br /><span>la cuenta.</span></h2>
        <div class="compare">
          <article class="compare__now">
            <p class="kicker">Ahora, en preventa</p>
            <p class="compare__price">{{ money(prices.annual) }} <small>todo el año</small></p>
            <p>Sale a {{ money(Math.round(prices.annual / 12 * 100) / 100) }} al mes.</p>
          </article>
          <article class="compare__later">
            <p class="kicker">Desde el {{ afterLabel }}</p>
            <ul>
              <li><span>Anual VIP</span><strong>{{ money(regular.annual) }}</strong></li>
              <li><span>Semestral × 2</span><strong>{{ money(regular.semester * 2) }}</strong></li>
              <li><span>Mensual × 12</span><strong>{{ money(regular.monthly * 12) }}</strong></li>
            </ul>
          </article>
        </div>
        <p class="save">Comprando hoy ahorras <strong>{{ money(saveVsAnnual) }}</strong> frente al anual normal y <strong>{{ money(saveVsMonthly) }}</strong> frente a pagar mes a mes.</p>
      </div>
    </section>

    <section class="band" aria-labelledby="pv-incluye">
      <div class="wrap">
        <h2 id="pv-incluye" class="display display--md">Lo que<br /><span>incluye tu año.</span></h2>
        <ul class="includes">
          <li v-for="item in annualIncludes" :key="item">{{ item }}</li>
        </ul>
        <p class="band__lead">Y tu plan se arma según tus respuestas al formulario: nada es igual para todas.</p>
        <RouterLink :to="start" class="pill">Responder mis 7 preguntas <span aria-hidden="true">↘</span></RouterLink>
      </div>
    </section>

    <div class="bar">
      <p><span>Preventa hasta el {{ deadlineLabel }}</span><strong>{{ money(prices.annual) }} <s>{{ money(regular.annual) }}</s></strong></p>
      <RouterLink :to="start" class="pill pill--sm">Asegurar</RouterLink>
    </div>
    <ExitIntent :to="'/asesorias?empezar=1'" />
  </div>
</template>

<style scoped lang="scss">
$ink: $lpb-vino; $orange: $lpb-green; $lime: $lpb-gold; $paper: $lpb-paper; $display: 'Montserrat', $font-sans;
.presale { background: $ink; color: $paper; font-family: $font-sans; padding-top: var(--header-h); p { margin: 0; line-height: 1.6; } }
.wrap { width: min(1100px, 100% - 32px); margin-inline: auto; }
.kicker { font-family: $display; font-weight: 800; font-size: .72rem; letter-spacing: .16em; text-transform: uppercase; color: $lime; }
.display { font-family: $display; font-weight: 900; text-transform: uppercase; letter-spacing: -.045em; line-height: 1; margin: 0; font-size: clamp(3rem, 13vw, 6rem); span { @include aurora-text; } }
.display--md { font-size: clamp(2.3rem, 9vw, 4rem); margin-bottom: 1.75rem; }
.pill { display: inline-flex; align-items: center; justify-content: center; gap: .75rem; min-height: 56px; padding: 1rem 1.75rem; border-radius: 999px; background: $lpb-aqua; color: $ink;
  font-family: $display; font-weight: 800; font-size: .88rem; letter-spacing: .04em; text-transform: uppercase; text-decoration: none; box-shadow: 0 14px 34px -14px rgba($lpb-aqua, .55);
  &:hover { background: $lpb-white; } &:focus-visible { outline: 3px solid $lime; outline-offset: 3px; } }
.pill--sm { min-height: 48px; padding: .7rem 1.25rem; font-size: .78rem; white-space: nowrap; }

.hero { display: flex; flex-direction: column; gap: 2rem; padding: 2.5rem 16px 3.5rem; @include hero-celeste;
  &__copy { display: flex; flex-direction: column; gap: 1.1rem; .pill { align-self: stretch; } }
  &__lead { font-size: 1.15rem; font-weight: 600; s { opacity: .6; } strong { color: $lpb-cafe-medio; } }
  &__note { font-size: .88rem; color: rgba($ink, .75); }
  &__photo { margin: 0; align-self: center; width: min(100%, 420px); img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 999px 999px 28px 28px; } } }
.clock { display: flex; gap: .5rem;
  div { flex: 1; background: rgba($lpb-white, .45); border-radius: 18px; padding: .75rem .25rem; display: flex; flex-direction: column; align-items: center; }
  strong { font-family: $display; font-weight: 900; font-size: 1.9rem; line-height: 1; font-variant-numeric: tabular-nums; } span { font-size: .7rem; text-transform: uppercase; letter-spacing: .08em; color: rgba($ink, .7); } }

.band--light .display span { background: none; -webkit-text-fill-color: currentColor; color: $lpb-amber; }
.band { padding-block: clamp(3.5rem, 9vw, 6rem); &--light { background: $lpb-aqua; color: $ink; .kicker { color: $orange; } } &__lead { margin: 1.5rem 0; color: rgba($paper, .8); } }
.compare { display: flex; flex-direction: column; gap: 1rem;
  article { border-radius: 24px; padding: 1.5rem; display: flex; flex-direction: column; gap: .5rem; }
  &__now { background: $ink; color: $paper; .kicker { color: $lime !important; } }
  &__price { font-family: $display; font-weight: 900; font-size: 3rem; line-height: 1; small { font-family: $font-sans; font-weight: 500; font-size: .9rem; } }
  &__later { background: $lpb-celeste; ul { list-style: none; padding: 0; margin: .25rem 0 0; display: flex; flex-direction: column; gap: .5rem; }
    li { display: flex; justify-content: space-between; gap: 1rem; font-size: 1rem; } strong { font-family: $display; font-weight: 900; color: $orange; } } }
.save { margin-top: 1.5rem !important; font-size: 1.05rem; strong { color: $orange; } }
.includes { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: .65rem;
  li { background: rgba($paper, .06); border-radius: 18px; padding: 1rem 1.1rem 1rem 2.6rem; position: relative; &::before { content: '✓'; position: absolute; left: 1.1rem; color: $lime; font-weight: 900; } } }
.bar { position: sticky; bottom: 0; z-index: 900; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .75rem 16px calc(.75rem + env(safe-area-inset-bottom)); background: rgba($ink, .97);
  p { display: flex; flex-direction: column; line-height: 1.2; } span { font-family: $display; font-weight: 800; font-size: .62rem; text-transform: uppercase; letter-spacing: .08em; color: $lime; }
  strong { font-family: $display; font-weight: 900; font-size: 1.5rem; s { font-size: .55em; opacity: .5; } } }
@media (min-width: 760px) { .compare { flex-direction: row; > * { flex: 1 1 0; } } .includes { display: grid; grid-template-columns: 1fr 1fr; } .bar { padding-inline: max(16px, calc((100% - 1100px) / 2)); } }
@media (min-width: 1000px) { .hero { flex-direction: row; align-items: center; justify-content: space-between; min-height: calc(100svh - var(--header-h)); padding: 3rem max(16px, calc((100% - 1100px) / 2)); &__copy { flex: 1 1 55%; .pill { align-self: flex-start; } } &__photo { flex: 0 1 400px; } } }
</style>
