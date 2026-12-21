<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import PlanChoices from './Presale/PlanChoices.vue'
import type { PlanId } from '@/config/coaching'
import { COACHING_START } from '@/config/coaching'
import { useConversion } from '@/composables/useConversion'
import { usePresale } from '@/composables/usePresale'
import PlanSample from './Presale/PlanSample.vue'
import CoachPortrait from './Presale/CoachPortrait.vue'
import './Presale/landing.scss'

const { presale, prices, regular, available, status, reload, isPresale, deadlineLabel, afterLabel, money } = usePresale()
const first = computed(() => (['monthly', 'quarterly', 'semester', 'annual'] as PlanId[]).find(id => available.value[id]))
const live = computed(() => status.value === 'ready' && first.value && isPresale(first.value))
const period = { monthly: '1 mes', quarterly: '3 meses', semester: '6 meses', annual: '12 meses' }
const { label, lockLabel } = useConversion(presale, status)
const closing = ref<HTMLElement>()
const showBar = ref(false)
let observer: IntersectionObserver | undefined
const offers = ref<HTMLElement>()

onMounted(() => {
  if (!window.IntersectionObserver) return
  observer = new IntersectionObserver(() => {
    showBar.value = Boolean(offers.value && offers.value.getBoundingClientRect().bottom < 1 &&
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
      <header class="mast wrap">
        <RouterLink class="brand" to="/inicio">Scarlett <em>Córdova</em></RouterLink>
        <nav aria-label="Asesorías online">
          <a href="#precios">Planes y precios</a>
          <a href="#scarlett">Sobre mí</a>
          <a href="#preguntas">Preguntas</a>
        </nav>
        <RouterLink class="access" to="/login"><i class="fa-regular fa-user" aria-hidden="true"></i> Mi cuenta</RouterLink>
      </header>
      <section id="oferta" class="hero wrap" aria-labelledby="vip-title">
        <div class="pitch">
          <p class="eyeline"><span v-if="live">Preventa</span>Asesoría online</p>
          <h1 id="vip-title">Tu rutina,<br /><em>a tu medida.</em></h1>
          <p class="intro">Entrena conmigo <strong>en casa o en el gimnasio.</strong> Armo tu plan según tu nivel, tu objetivo y tus horarios.</p>
          <div class="offer" aria-live="polite">
            <template v-if="status === 'ready' && first">
              <p class="price">Desde <strong>{{ money(prices[first]) }}</strong> USD por {{ period[first] }}
                <span v-if="live">Ahorras {{ money(regular[first] - prices[first]) }}</span>
              </p>
              <p v-if="live" class="terms"><strong>Preventa hasta el {{ deadlineLabel }}.</strong><br />Precios normales desde el {{ afterLabel }}.</p>
            </template>
            <div v-else-if="status === 'loading'" class="skeleton" role="status" aria-label="Consultando precio"></div>
            <p v-else-if="status === 'error'">No pudimos verificar el precio. <button @click="reload">Reintentar</button></p>
            <p v-else>Por ahora no hay planes disponibles.</p>
          </div>
          <a v-if="status === 'ready' && first" class="action" href="#precios" @pointerenter="lockLabel" @pointerdown="lockLabel" @focus="lockLabel" @click="lockLabel">{{ label }} <i aria-hidden="true" class="fa-solid fa-arrow-right"></i></a>
          <div v-else-if="status === 'loading'" class="skeleton button" aria-hidden="true"></div>
          <a v-else class="action" href="#plan">Ver un ejemplo del plan</a>
          <p v-if="status === 'ready'" class="hint">Pago completo · Renovación automática cancelable</p>
        </div>
        <CoachPortrait :start="live ? COACHING_START : ''" />
      </section>
    </div>

    <div ref="offers"><PlanChoices /></div>
    <ul class="perks" aria-label="Cómo funciona la asesoría">
      <li><i class="fa-solid fa-dumbbell" aria-hidden="true"></i><span>Tu rutina personal<small>Para casa o gimnasio</small></span></li>
      <li><i class="fa-regular fa-comments" aria-hidden="true"></i><span>7 preguntas<small>Para conocer tus objetivos</small></span></li>
      <li><i class="fa-solid fa-people-group" aria-hidden="true"></i><span>Comunidad de alumnas<small>Entrenamos juntas</small></span></li>
    </ul>

    <PlanSample />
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
          <p>Puedes empezar desde cero. En la primera semana trabajamos la técnica y buscamos tus cargas. En el formulario puedes indicar si entrenas sin equipo, con bandas o mancuernas, o en un gimnasio.</p>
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
          <p v-else>El período empieza al confirmar el pago de tu plan por PayPhone.</p>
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
      <a v-if="status === 'ready' && first" class="action" href="#precios" @pointerenter="lockLabel" @pointerdown="lockLabel" @focus="lockLabel" @click="lockLabel">{{ label }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
      <button v-else-if="status === 'error'" class="action" @click="reload">Volver a consultar precio</button>
    </section>
    <footer class="wrap">
      <RouterLink class="brand" to="/inicio">Scarlett <em>Córdova</em></RouterLink>
      <RouterLink to="/inicio">Todos los programas</RouterLink>
      <RouterLink to="/terminos">Términos</RouterLink>
      <RouterLink to="/politicas-privacidad">Privacidad</RouterLink>
      <RouterLink to="/aviso-legal">Aviso legal</RouterLink>
    </footer>
    <div v-if="first && status === 'ready' && showBar" class="quick">
      <strong>Desde {{ money(prices[first]) }}</strong>
      <a class="action" href="#precios">Ver planes <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
    </div>
  </div>
</template>
