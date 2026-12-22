<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import type { PlanId } from '@/config/coaching'
import { recordSelection } from '@/composables/useConversion'
import PresaleReminder from '@/components/presale/PresaleReminder.vue'
import { usePresale } from '@/composables/usePresale'

const route = useRoute()
const { status, reload, prices, regular, available, isPresale, money, perMonth, deadlineLabel, afterLabel, deadline } = usePresale()
const choices: { id: PlanId; duration: string; benefit: string; detail: string }[] = [
  { id: 'monthly', duration: '1 mes', benefit: 'Mes a mes', detail: 'Tu rutina y acceso progresivo al contenido de la academia.' },
  { id: 'quarterly', duration: '3 meses', benefit: 'Para empezar', detail: 'Una rutina a tu medida, ajustes cada mes y comunidad de alumnas.' },
  { id: 'semester', duration: '6 meses', benefit: 'Recomendado', detail: 'Todo el contenido desde el primer día y una reunión grupal conmigo cada mes.' },
  { id: 'annual', duration: '12 meses', benefit: 'Anual VIP', detail: 'Todo lo del semestral y una reunión individual conmigo cada dos meses.' },
]
const plans = computed(() => choices.filter(p => available.value[p.id]))
const sale = computed(() => plans.value.some(p => isPresale(p.id)))
const year = computed(() => deadline.value.toLocaleDateString('es-EC', { year: 'numeric', timeZone: 'America/Guayaquil' }))
const tags = computed(() => Object.fromEntries(Object.entries(route.query).filter(([k, v]) =>
  /^(utm_(source|medium|campaign|term|content|id)|fbclid)$/.test(k) && typeof v === 'string')))
function track(id: PlanId) {
  void recordSelection(id)
  if (typeof fbq === 'undefined') return
  fbq('trackCustom', 'PlanSelected_' + id, { content_ids: [id], value: prices.value[id], currency: 'USD' })
}
</script>

<template>
  <section id="precios" class="choices" aria-labelledby="compare-title" tabindex="-1">
    <h2 id="compare-title">Elige tu <em>plan.</em></h2>
    <template v-if="status === 'ready' && plans.length">
      <p v-if="sale" class="cutoff">
        <strong>La preventa termina el {{ deadlineLabel }} de {{ year }} a las 23:59</strong> (hora de Ecuador continental).
        Desde el {{ afterLabel }} se aplican los precios normales a las nuevas compras.
      </p>
      <p v-else class="cutoff">Precios regulares. Elige cuánto tiempo quieres entrenar conmigo.</p>
      <div class="options">
        <article v-for="plan in plans" :key="plan.id" :class="{ best: plan.id === 'semester' }">
          <p class="category">{{ plan.benefit }}</p>
          <h3>{{ plan.duration }}</h3>
          <p class="total">{{ money(prices[plan.id]) }} <small>USD</small></p>
          <p v-if="isPresale(plan.id)" class="next">Desde el {{ afterLabel }} <strong>{{ money(regular[plan.id]) }}</strong></p>
          <p v-else class="next">Precio regular</p>
          <p class="monthly">Equivale a {{ perMonth(plan.id) }} al mes</p>
          <p class="benefit">{{ plan.detail }}</p>
          <RouterLink :to="{ name: 'coaching', query: { ...tags, comprar: plan.id } }"
            class="choose" :data-plan="plan.id" @click="track(plan.id)">
            Elegir {{ plan.duration }} <i aria-hidden="true" class="fa-solid fa-arrow-right"></i>
          </RouterLink>
        </article>
      </div>
      <p class="fine">Pagas el período completo hoy con PayPhone. La renovación automática mantiene el importe que aceptas al pagar. Puedes cancelarla en Mi cuenta → Pagos.</p>
      <PresaleReminder v-if="sale" />
    </template>
    <div v-else-if="status === 'loading'" class="options" role="status" aria-label="Consultando los planes">
      <div v-for="n in 3" :key="n" class="placeholder"></div>
    </div>
    <p v-else class="cutoff" role="alert">No pudimos consultar los planes. <button @click="reload">Reintentar</button></p>
  </section>
</template>

<style scoped lang="scss">
.choices {
  --deep: #285d5b;
  width: min(1080px, 100% - 2.5rem);
  margin-inline: auto;
  padding: clamp(2rem, 5vw, 4rem) 0;
  color: $lpb-cafe;
  font-family: $font-sans;
  text-align: center;
  scroll-margin-top: .5rem;
  h2 { font: 550 clamp(2.15rem, 4.1vw, 3.7rem)/1.08 $font-display; letter-spacing: -.045em; }
  em { color: var(--deep); }
  button { min-height: 44px; text-decoration: underline; }
}
.cutoff, .fine { max-width: 70ch; margin: 1rem auto 0; line-height: 1.55; text-wrap: pretty; }
.cutoff { font-size: clamp(.95rem, 1.3vw, 1.06rem); }
.fine { font-size: .88rem; }
.options { display: flex; flex-wrap: wrap; gap: 1rem; margin-top: 1.6rem; }
article, .placeholder {
  flex: 1 1 14.5rem;
  border-radius: 1.6rem;
  background: white;
  border: 1px solid rgba($lpb-cafe,.18);
}
.placeholder { min-height: 22rem; opacity: .65; }
article {
  padding: clamp(1.15rem, 2vw, 1.8rem);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  h3 { font: 520 2rem/1.1 $font-display; letter-spacing: -.04em; margin-block: .85rem; }
}
.category { font: 700 .78rem/1.2 $font-mono; text-transform: uppercase; letter-spacing: .09em; color: var(--deep); }
.total { font: 700 clamp(2.75rem, 4vw, 3.5rem)/1 $font-mono; letter-spacing: -.065em; }
.total small { font-size: .9rem; letter-spacing: 0; }
.next, .monthly { font-size: .9rem; line-height: 1.5; }
.next { margin-top: .5rem; }
.benefit { border-top: 1px solid rgba($lpb-cafe,.16); margin: 1rem 0 1.2rem; padding-top: 1rem; line-height: 1.55; font-size: .95rem; }
.choose {
  margin-top: auto; width: 100%; min-height: 50px; border-radius: 2rem; border: 1px solid currentColor;
  display: flex; align-items: center; justify-content: center; gap: .8rem; font-weight: 750;
  @media (prefers-reduced-motion: no-preference) {
    transition: scale .14s, background-color .18s, color .18s;
    i { transition: translate .2s ease-out; }
    &:active { scale: .97; }
    &:is(:hover, :focus-visible) i { translate: 4px; }
  }
  &:focus-visible { outline: 3px solid var(--deep); outline-offset: 4px; }
}
.best {
  background: $lpb-aqua-soft;
  border: 2px solid var(--deep);
  .category { color: $lpb-cafe; background: $lpb-aqua; padding: .38rem .65rem; border-radius: 2rem; margin-block: -.38rem; }
  .choose { background: $lpb-cafe; color: white; border-color: $lpb-cafe; }
}
@media (hover:hover) { article .choose:hover { background: var(--deep); color: white; } }
@media (min-width: 540px) and (max-width: 1010px) {
  .options:has(article:nth-child(4)) article { flex-basis: 45%; }
}
</style>
