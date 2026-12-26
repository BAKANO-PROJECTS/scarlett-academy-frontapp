<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import PlanChoices from './Presale/PlanChoices.vue'
import type { PlanId } from '@/config/coaching'
import { COACHING_START } from '@/config/coaching'
import { useConversion } from '@/composables/useConversion'
import { useOffers } from './Presale/useOffers'
import { useRoute } from 'vue-router'
import PlanSample from './Presale/PlanSample.vue'
import CoachPortrait from './Presale/CoachPortrait.vue'
import { campaignMessage, getAngle } from './Presale/angles'
import './Presale/landing.scss'

const { presale, status, reload, plans, checkout, track, prices, regular, bonusDays, sale: live, isPresale, deadlineLabel, afterLabel, money } = useOffers()
const route = useRoute()
const selection = ref<PlanId>()
const angle = computed(() => getAngle(route.query.enfoque))
const campaign = computed(() => {
  if (!isPresale('monthly') || bonusDays.value.monthly !== 7 || route.query.plan !== 'monthly' ||
      selected.value?.id !== 'monthly') return
  return campaignMessage(route.query.utm_source, route.query.utm_content)
})
const pitch = computed(() => campaign.value ?? angle.value)
const selected = computed(() => {
  const preferred = selection.value ?? route.query.plan ?? angle.value?.plan
  return plans.value.find(p => p.id === preferred) ?? plans.value[0]
})
const benefits: Record<PlanId, string> = {
  monthly: 'Rutina personalizada y acceso progresivo a la academia.',
  quarterly: 'Rutina personalizada, ajustes mensuales y comunidad.',
  semester: 'Todo el contenido y una reunión grupal cada mes.',
  annual: 'Todo lo del semestral y una sesión individual cada dos meses.',
}
const { label, lockLabel } = useConversion(presale, status)
const closing = ref<HTMLElement>()
const showBar = ref(false)
let observer: IntersectionObserver | undefined
const offers = ref<HTMLElement>()

onMounted(() => {
  if (!window.IntersectionObserver) return
  observer = new IntersectionObserver(() => {
    showBar.value = Boolean(offers.value && offers.value.getBoundingClientRect().bottom <= 1 &&
      closing.value && closing.value.getBoundingClientRect().top > window.innerHeight)
  })
  observer.observe(offers.value!)
  observer.observe(closing.value!)
})
onBeforeUnmount(() => {
  observer?.disconnect()
})
</script>

<template>
  <div class="vip">
    <a class="skip" href="#oferta">Saltar a la oferta</a>
    <div class="cover">
      <CoachPortrait :key="pitch?.photo" :photo="pitch?.photo" />
      <header class="mast wrap">
        <RouterLink class="brand" to="/">Scarlett <em>Academy</em></RouterLink>
        <nav aria-label="Asesorías online">
          <a href="#precios">Planes</a>
          <a href="#plan">Tu entrenamiento</a>
          <a href="#scarlett">Sobre mí</a>
          <a href="#preguntas">Preguntas</a>
        </nav>
        <RouterLink class="access" to="/login"><i class="fa-regular fa-user" aria-hidden="true"></i> Mi cuenta</RouterLink>
      </header>
      <section id="oferta" class="hero wrap" aria-labelledby="vip-title">
        <div class="pitch">
          <p class="eyeline"><span v-if="live && status === 'ready'">Preventa abierta</span><template v-else>Asesoría online</template></p>
          <h1 id="vip-title">{{ pitch?.headline ?? 'Entrena con' }}<br /><em>{{ pitch?.emphasis ?? 'Scarlett.' }}</em></h1>
          <p class="intro">{{ pitch?.intro ?? 'Te preparo una rutina con pesas para ganar masa muscular. Entrena en casa con mancuernas o en el gimnasio.' }}</p>
        </div>
        <div class="purchase">
          <template v-if="status === 'ready' && selected">
            <div v-if="!campaign" class="picker-heading">
              <span id="choose-duration">Duración del plan</span>
              <a class="compare" href="#precios" @pointerenter="lockLabel" @pointerdown="lockLabel" @focus="lockLabel" @click="lockLabel">
                {{ label }} <i class="fa-solid fa-arrow-down" aria-hidden="true"></i>
              </a>
            </div>
            <div v-if="!campaign" class="durations" role="radiogroup" aria-labelledby="choose-duration" :class="{ four: plans.length === 4 }">
              <label v-for="p in plans" :key="p.id" :class="{ chosen: selected.id === p.id }">
                <input type="radio" name="duracion" :value="p.id" :checked="selected.id === p.id" @change="selection = p.id" />
                <span>{{ p.duration }}{{ p.id === 'annual' ? ' VIP' : '' }}</span>
                <strong>{{ money(prices[p.id]) }}<s v-if="isPresale(p.id) && !bonusDays[p.id]">{{ money(regular[p.id]) }}</s></strong>
              </label>
            </div>
            <p class="included" aria-live="polite">
              <i class="fa-solid fa-check" aria-hidden="true"></i>
              <span v-if="bonusDays[selected.id]"><strong>1 mes + 1 semana de regalo.</strong> Pagas hoy y tu tiempo cuenta desde el 11 de enero.</span>
              <span v-else>{{ benefits[selected.id] }}</span>
            </p>
            <RouterLink :to="checkout(selected.id)" class="action buy" @click="track(selected.id)">
              {{ campaign ? 'Reservar mi mes' : 'Comprar ahora' }} · {{ money(prices[selected.id]) }} USD <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </RouterLink>
            <p class="hint"><i class="fa-solid fa-lock" aria-hidden="true"></i> Pago hoy con PayPhone · <span>Renovación automática cancelable</span></p>
            <div :class="{ 'campaign-links': campaign }">
              <a v-if="angle" class="textlink" href="#plan">Ver mi ejemplo de rutina <i class="fa-solid fa-arrow-down" aria-hidden="true"></i></a>
              <a v-if="campaign" class="compare" href="#precios" @pointerenter="lockLabel" @focus="lockLabel" @click="lockLabel">{{ label }}</a>
            </div>
          </template>
          <div v-else-if="status === 'loading'" class="skeleton" role="status" aria-label="Consultando precios de los planes"></div>
          <div v-else class="retry" role="alert">
            <p>{{ status === 'error' ? 'No pudimos verificar los precios.' : 'Por ahora no hay planes disponibles.' }}</p>
            <button class="action" @click="reload">Volver a consultar</button>
          </div>
        </div>
      </section>
      <p v-if="live && status === 'ready' && !campaign" class="start-date">
        <i class="fa-regular fa-calendar" aria-hidden="true"></i>
        <span>Tu plan empieza el <strong>{{ COACHING_START }} de 2027</strong><template v-if="bonusDays.monthly"> · El mensual incluye 7 días extra</template></span>
      </p>
    </div>
    <ul class="perks" aria-label="Cómo funciona la asesoría">
      <li><i class="fa-solid fa-dumbbell" aria-hidden="true"></i><span>Tu rutina con pesas<small>Mancuernas en casa o gimnasio</small></span></li>
      <li><i class="fa-solid fa-chart-line" aria-hidden="true"></i><span>Ajustes mensuales<small>Según tu progreso</small></span></li>
      <li><i class="fa-solid fa-people-group" aria-hidden="true"></i><span>Comunidad de alumnas<small>Entrenamos juntas</small></span></li>
    </ul>

    <PlanSample v-if="angle" :key="route.fullPath" :angle="angle">
      <template v-if="route.query.utm_source === 'meta' && selected && status === 'ready'" #intro>
        <div class="sample-offer">
          <p v-if="bonusDays[selected.id]">1 mes + 1 semana de regalo · Empiezas el 11 de enero</p>
          <RouterLink :to="checkout(selected.id)" class="action" @click="track(selected.id)">
            Reservar {{ selected.duration }} · {{ money(prices[selected.id]) }} USD
          </RouterLink>
          <small>Pago hoy con PayPhone · Renovación automática cancelable</small>
        </div>
      </template>
      <RouterLink v-if="selected && status === 'ready'" class="action" :to="checkout(selected.id)" @click="track(selected.id)">
        Comprar {{ selected.duration }} · {{ money(prices[selected.id]) }} USD
      </RouterLink>
    </PlanSample>
    <div ref="offers"><PlanChoices /></div>
    <PlanSample v-if="!angle" />
    <section id="scarlett" class="proof" aria-labelledby="coach">
      <div class="wrap split">
        <div>
          <p class="eyeline">Tu entrenadora</p>
          <h2 id="coach">Soy Scarlett <em>Córdova.</em></h2>
          <p>Quiero que sepas qué hacer cuando llega la hora de entrenar. Por eso empiezo por escucharte. Después del pago, respondes 7 preguntas en tu cuenta. Con eso preparo tus primeras cuatro semanas.</p>
          <p>Con el Anual VIP, en nuestras reuniones individuales revisamos cómo te fue, qué te costó y qué podemos ajustar. También tendrás un canal directo conmigo entre reuniones.</p>
          <a class="textlink" href="/certificaciones/issa.webp" target="_blank" rel="noopener">Ver mi certificado ISSA <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
        </div>
        <figure>
          <img src="/certificaciones/issa.webp" alt="Certificado de entrenadora personal de Scarlett Córdova Ortiz emitido por ISSA" loading="lazy" />
          <figcaption>Certified Personal Trainer · ISSA · 2026</figcaption>
        </figure>
      </div>
    </section>
    <section id="preguntas" class="questions wrap split" aria-labelledby="faq">
      <h2 id="faq">Antes de <em>empezar.</em></h2>
      <div class="answers">
        <details>
          <summary>¿Y si nunca he entrenado con pesas?</summary>
          <p>Puedes empezar desde cero. En la primera semana trabajamos la técnica y buscamos un peso que puedas manejar con control.</p>
        </details>
        <details>
          <summary>¿Qué necesito para entrenar en casa?</summary>
          <p>Necesitas mancuernas. Si son ajustables, podrás subir el peso a medida que progreses. También puedes entrenar en un gimnasio con pesas y máquinas.</p>
        </details>
        <details>
          <summary>¿Qué más incluye el Anual VIP?</summary>
          <p>Desde el primer día tienes acceso a todo el contenido, incluidos videos de entrenamiento. También tienes descuentos en marcas aliadas y entrada gratuita a los eventos que organizo.</p>
        </details>
        <details>
          <summary>¿Incluye una dieta personalizada?</summary>
          <p>El foco es el entrenamiento. Hablamos de tus hábitos y recibes orientación general sobre alimentación. Para una dieta clínica o individual, consulta con un profesional de nutrición.</p>
        </details>
        <details>
          <summary>¿Cuándo pago y cuándo empieza mi plan?</summary>
          <p v-if="live">Pagas hoy el plan completo por PayPhone. Si compras antes del {{ COACHING_START }}, tus meses cuentan desde ese día. La preventa cierra el {{ deadlineLabel }} a las 23:59, hora de Ecuador continental.</p>
          <p v-if="bonusDays.monthly">El mensual incluye una semana extra en tu primer período. Si compras antes del 11 de enero, tu primera renovación será el 18 de febrero por {{ money(prices.monthly) }}. Luego se renueva cada mes.</p>
          <p v-if="!live">El período empieza al confirmar el pago de tu plan por PayPhone.</p>
          <p>Una vez confirmado el pago, entra con el correo de tu compra y responde las 7 preguntas para personalizar tu rutina.</p>
        </details>
        <details>
          <summary>¿Cómo cancelo la renovación?</summary>
          <p>El plan se renueva automáticamente al terminar cada período por el importe que aceptas al pagar. Antes del siguiente cobro puedes cancelar en Mi cuenta → Pagos o escribir a <a href="mailto:team@scarlettcordova.com">team@scarlettcordova.com</a>. Conservas el acceso del período pagado.</p>
        </details>
      </div>
    </section>
    <section ref="closing" class="closing" aria-labelledby="closing-title">
      <h2 id="closing-title">¿Entrenamos <em>juntas?</em></h2>
      <p v-if="live">Preventa hasta el {{ deadlineLabel }}. Desde el {{ afterLabel }} rigen los precios normales.</p>
      <template v-if="status === 'ready' && selected">
        <RouterLink :to="checkout(selected.id)" class="action" @click="track(selected.id)">
          Comprar {{ selected.duration }} · {{ money(prices[selected.id]) }} USD <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </RouterLink>
        <a class="textlink" href="#precios">Comparar los planes</a>
      </template>
      <button v-else-if="status === 'error'" class="action" @click="reload">Volver a consultar precio</button>
    </section>
    <footer class="wrap">
      <RouterLink class="brand" to="/inicio">Scarlett <em>Academy</em></RouterLink>
      <RouterLink to="/inicio">Todos los programas</RouterLink>
      <RouterLink to="/terminos">Términos</RouterLink>
      <RouterLink to="/politicas-privacidad">Privacidad</RouterLink>
      <RouterLink to="/aviso-legal">Aviso legal</RouterLink>
    </footer>
    <div v-if="selected && status === 'ready' && showBar" class="quick">
      <strong>{{ selected.duration }} · {{ money(prices[selected.id]) }}</strong>
      <RouterLink class="action" :to="checkout(selected.id)" @click="track(selected.id)">Comprar <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></RouterLink>
    </div>
  </div>
</template>
