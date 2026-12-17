<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { COACHING_START } from '@/config/coaching'
import { usePresale } from '@/composables/usePresale'
import PlanSample from './Presale/PlanSample.vue'
import CoachPortrait from './Presale/CoachPortrait.vue'
import './Presale/landing.scss'

const route = useRoute()
const {
  prices, regular, available, status, reload, isPresale, deadlineLabel, deadline, saveVsAnnual, money,
} = usePresale()

const now = ref(Date.now())
const live = computed(() => status.value === 'ready' && available.value.annual &&
  isPresale('annual') && now.value < deadline.value.getTime())
const start = computed(() => {
  if (!live.value) return { name: 'coaching' }
  const tags = Object.fromEntries(Object.entries(route.query).filter(([k, v]) =>
    /^(utm_(source|medium|campaign|term|content|id)|fbclid)$/.test(k) && typeof v === 'string'))
  return { name: 'coaching', query: { comprar: 'annual', ...tags } }
})
const label = computed(() => live.value ? 'Comprar el Anual VIP' : 'Ver planes disponibles')
const hero = ref<HTMLElement>()
const closing = ref<HTMLElement>()
const showBar = ref(false)
let observer: IntersectionObserver | undefined
let timer: number | undefined

function checkTime() {
  now.value = Date.now()
}
onMounted(() => {
  timer = window.setInterval(checkTime, 15000)
  document.addEventListener('visibilitychange', checkTime)
  if (!window.IntersectionObserver) return
  observer = new IntersectionObserver(() => {
    showBar.value = Boolean(hero.value && hero.value.getBoundingClientRect().bottom < 1 &&
      closing.value && closing.value.getBoundingClientRect().top > window.innerHeight)
  })
  observer.observe(hero.value!)
  observer.observe(closing.value!)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  window.clearInterval(timer)
  document.removeEventListener('visibilitychange', checkTime)
})
</script>

<template>
  <div class="vip">
    <a class="skip" href="#oferta">Saltar a la oferta</a>
    <div class="cover">
      <header class="mast wrap">
        <RouterLink class="brand" to="/inicio">Scarlett <em>Córdova</em></RouterLink>
        <nav aria-label="Asesoría Anual VIP">
          <a href="#plan">El plan</a>
          <a href="#scarlett">Sobre mí</a>
          <a href="#preguntas">Preguntas</a>
        </nav>
        <RouterLink class="access" to="/login"><i class="fa-regular fa-user" aria-hidden="true"></i> Mi cuenta</RouterLink>
      </header>
      <section id="oferta" ref="hero" class="hero wrap" aria-labelledby="vip-title">
        <div class="pitch">
          <p class="eyeline"><span v-if="live">Preventa</span>Asesoría online · Anual VIP</p>
          <h1 id="vip-title">Tu rutina,<br /><em>a tu medida.</em></h1>
          <p class="intro">Entrena conmigo <strong>en casa o en el gimnasio.</strong> Armo tu plan según tu nivel, tu objetivo y tus horarios.</p>
          <div class="offer" aria-live="polite">
            <template v-if="live">
              <p class="price"><strong>{{ money(prices.annual) }}</strong> USD / año <s :aria-label="`Precio regular ${money(regular.annual)}`">{{ money(regular.annual) }}</s>
                <span>Ahorras {{ money(saveVsAnnual) }}</span>
              </p>
              <p class="terms">Hasta el {{ deadlineLabel }} · Renovación anual automática</p>
            </template>
            <div v-else-if="status === 'loading'" class="skeleton" role="status" aria-label="Consultando precio"></div>
            <p v-else-if="status === 'error'">No pudimos verificar el precio. <button @click="reload">Reintentar</button></p>
            <p v-else>La preventa del Anual VIP está cerrada. Consulta los planes vigentes.</p>
          </div>
          <RouterLink v-if="status === 'ready'" class="action" :to="start">{{ label }} <i aria-hidden="true" class="fa-solid fa-arrow-right"></i></RouterLink>
          <div v-else-if="status === 'loading'" class="skeleton button" aria-hidden="true"></div>
          <a v-else class="action" href="#plan">Ver un ejemplo del plan</a>
          <p v-if="live" class="hint">Tu correo de pago será el de tu cuenta.</p>
        </div>
        <CoachPortrait :start="live ? COACHING_START : ''" />
      </section>
    </div>

    <ul class="perks" aria-label="Qué incluye el plan Anual VIP">
      <li><i class="fa-solid fa-dumbbell" aria-hidden="true"></i><span>12 meses de asesoría<small>Entrenamiento personalizado</small></span></li>
      <li><i class="fa-regular fa-comments" aria-hidden="true"></i><span>6 sesiones individuales<small>Una conmigo cada dos meses</small></span></li>
      <li><i class="fa-solid fa-people-group" aria-hidden="true"></i><span>Comunidad de alumnas<small>Una reunión grupal al mes</small></span></li>
    </ul>

    <PlanSample />
    <section id="scarlett" class="proof" aria-labelledby="coach">
      <div class="wrap split">
        <div>
          <p class="eyeline">Tu entrenadora</p>
          <h2 id="coach">Soy Scarlett <em>Córdova.</em></h2>
          <p>Quiero que sepas qué hacer cuando llega la hora de entrenar. Por eso empiezo por escucharte. Después del pago, respondes 7 preguntas en tu cuenta. Con eso preparo tus primeras cuatro semanas.</p>
          <p>En nuestras reuniones individuales revisamos cómo te fue, qué te costó y qué podemos ajustar. También tendrás un canal directo conmigo entre reuniones.</p>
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
          <summary>¿Cuándo empieza el cobro?</summary>
          <p>Puedes pagar el año con tarjeta por PayPhone o activar la prueba de 7 días si aún no la has usado. Después de la confirmación, entra con el correo del pago y responde las 7 preguntas para personalizar tu rutina.</p>
          <p>La prueba empieza al activarla. PayPhone cobra USD 1 para verificar la tarjeta y se solicita su anulación ese día. Al terminar los 7 días se cobra el año completo si no cancelas antes, incluso si la fecha de inicio del grupo es posterior.</p>
        </details>
        <details>
          <summary>¿Cómo cancelo la renovación?</summary>
          <p>El plan se renueva automáticamente cada año por el importe que aceptas al pagar. Antes del siguiente cobro puedes cancelar en Mi cuenta → Pagos o escribir a <a href="mailto:team@scarlettcordova.com">team@scarlettcordova.com</a>. Conservas el acceso del período pagado.</p>
        </details>
      </div>
    </section>
    <section ref="closing" class="closing" aria-labelledby="closing-title">
      <h2 id="closing-title">¿Entrenamos <em>juntas?</em></h2>
      <p v-if="live">Anual VIP · {{ money(prices.annual) }} USD por 12 meses · Renovación automática anual</p>
      <RouterLink v-if="status === 'ready'" class="action" :to="start">{{ label }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></RouterLink>
      <button v-else-if="status === 'error'" class="action" @click="reload">Volver a consultar precio</button>
    </section>
    <footer class="wrap">
      <RouterLink class="brand" to="/inicio">Scarlett <em>Córdova</em></RouterLink>
      <RouterLink to="/inicio">Todos los programas</RouterLink>
      <RouterLink to="/terminos">Términos</RouterLink>
      <RouterLink to="/politicas-privacidad">Privacidad</RouterLink>
      <RouterLink to="/aviso-legal">Aviso legal</RouterLink>
    </footer>
    <div v-if="live && showBar" class="quick">
      <strong>{{ money(prices.annual) }} / año</strong>
      <RouterLink class="action" :to="start">Comprar <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></RouterLink>
    </div>
  </div>
</template>
