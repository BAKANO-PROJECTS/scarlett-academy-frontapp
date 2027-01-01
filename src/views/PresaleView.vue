<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { smoothToggle } from '@/composables/useSmoothDetails'
import { vSoftResize } from '@/composables/softResize'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'
import PlanChoices from './Presale/PlanChoices.vue'
import LettsBenefits from './Presale/LettsBenefits.vue'
import { trainingFormat, type PlanId } from '@/config/coaching'
import { useConversion } from '@/composables/useConversion'
import { useOffers } from './Presale/useOffers'
import { useRoute } from 'vue-router'
import PlanSample from './Presale/PlanSample.vue'
import SessionPreview from './Presale/SessionPreview.vue'
import CoachPortrait from './Presale/CoachPortrait.vue'
import { campaignMessage, getAngle } from './Presale/angles'
import './Presale/landing.scss'

const { presale, status, reload, plans, tags, checkout, track, prices, bonusDays, sale: live, isPresale, deadlineLabel, afterLabel, money, perMonth, launched, startLabel } = useOffers()
const route = useRoute()
const selection = ref<PlanId>()
const angle = computed(() => getAngle(route.query.enfoque))
const campaign = computed(() => {
  if (!isPresale('monthly') || bonusDays.value.monthly !== 7 || route.query.plan !== 'monthly' ||
      selected.value?.id !== 'monthly') return
  return campaignMessage(route.query.utm_source, route.query.utm_content, startLabel.value)
})
const formLink = computed(() => ({
  name: 'routine',
  query: { ...tags.value, plan: selected.value?.id },
}))
const returning = computed(() => campaign.value && route.query.utm_content === 'RT1')
const selected = computed(() => {
  const preferred = selection.value ?? route.query.plan ?? 'quarterly'
  return plans.value.find(p => p.id === preferred) ?? plans.value[0]
})
const offerLine = '1 mes + 1 semana de regalo'
const monthlyOffer = computed(() => selected.value?.id === 'monthly' && bonusDays.value.monthly === 7)
const purchaseLabel = computed(() => {
  if (!selected.value) return ''
  const price = money(prices.value[selected.value.id])
  return `Reservar por ${price} USD hoy`
})
const monthlyRenewal = computed(() => `Renovación automática de ${money(prices.value.monthly)} al mes. ${launched.value ? 'Tu primer mes incluye 7 días extra.' : 'Si reservas antes del 11 de enero, vuelves a pagar el 18 de febrero.'}`)
const { label, lockLabel, layout } = useConversion(presale, status, monthlyOffer)
const entry = route.hash
const heroLayout = computed(() => entry === '#oferta' && monthlyOffer.value ? layout.value : undefined)
const sampleLayout = computed(() => entry === '#plan' && monthlyOffer.value ? layout.value : undefined)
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
      <header class="mast wrap">
        <RouterLink class="brand" to="/"><BrandWordmark size="sm" /></RouterLink>
        <nav aria-label="Asesorías online">
          <a href="#precios">Planes</a>
          <a href="#plan">Tu entrenamiento</a>
          <a href="#scarlett">Sobre mí</a>
          <a href="#preguntas">Preguntas</a>
        </nav>
        <RouterLink class="access" to="/login"><i class="fa-regular fa-user" aria-hidden="true"></i> Mi cuenta</RouterLink>
      </header>
      <section id="oferta" class="hero wrap" aria-labelledby="vip-title">
        <div class="purchase">
          <p v-if="live && status === 'ready'" class="eyeline">Preventa hasta el {{ deadlineLabel }}</p>
          <h1 id="vip-title">Elige tu plan, <em>reina.</em></h1>
          <template v-if="status === 'ready' && selected">
            <div class="durations" role="radiogroup" aria-label="Elige tu plan de entrenamiento">
              <label v-for="p in plans" :key="p.id" :class="{ chosen: selected.id === p.id }">
                <input type="radio" name="duracion" :value="p.id" :checked="selected.id === p.id" @change="selection = p.id" />
                <i class="fa-solid fa-crown crown" aria-hidden="true"></i>
                <span>{{ p.benefit }}</span>
                <strong>{{ money(prices[p.id]) }}</strong>
                <small>{{ p.duration }}</small>
              </label>
            </div>
            <SessionPreview class="letts-change" v-if="heroLayout === 'sample'" :angle="angle" />
            <p v-soft-resize="selected.id" class="included" aria-live="polite" aria-atomic="true">
              <i class="fa-solid fa-check" aria-hidden="true"></i>
              <span v-if="returning" class="letts-change"><strong>Pagas {{ money(prices.monthly) }} hoy.</strong> Empezamos {{ startLabel }}.</span>
              <span v-else-if="bonusDays[selected.id]" class="letts-change"><strong>{{ offerLine }}.</strong> Pagas hoy y empiezas {{ startLabel }}.</span>
              <span v-else :key="selected.id" class="letts-change"><strong>{{ selected.duration }} · {{ perMonth(selected.id) }} al mes.</strong> {{ selected.shortDetail }}</span>
            </p>
            <RouterLink :to="checkout(selected.id)" class="action buy" @click="track(selected.id)">
              <span :key="selected.id" class="letts-change">{{ purchaseLabel }}</span> <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </RouterLink>
            <LettsBenefits :plan="selected.id" />
            <p v-soft-resize="selected.id" class="hint">
              <strong>Puedes cancelar la renovación cuando quieras.</strong>
              <span v-if="returning">Luego {{ money(prices.monthly) }} al mes con renovación automática. Cancela en Mi cuenta → Pagos y conserva tu acceso hasta el final del período pagado.</span>
              <span v-else-if="monthlyOffer" class="letts-change">{{ monthlyRenewal }}</span>
              <span v-else :key="selected.id" class="letts-change">Pago completo hoy · Renovación automática {{ selected.id === 'monthly' ? 'cada mes' : `cada ${selected.duration}` }}.<template v-if="live"> Empezamos {{ startLabel }}.</template></span>
            </p>
            <SessionPreview v-if="heroLayout === 'offer'" class="letts-change" :angle="angle" />
            <div class="campaign-links">
              <a class="textlink" href="#plan">Ver cómo entrenas <i class="fa-solid fa-arrow-down" aria-hidden="true"></i></a>
              <a class="compare" href="#precios" @pointerenter="lockLabel" @focus="lockLabel" @click="lockLabel">{{ label }}</a>
            </div>
          </template>
          <div v-else-if="status === 'loading'" class="skeleton" role="status" aria-label="Consultando precios de los planes"></div>
          <div v-else class="retry" role="alert">
            <p>{{ status === 'error' ? 'No pudimos verificar los precios.' : 'Por ahora no hay planes disponibles.' }}</p>
            <button class="action" @click="reload">Volver a consultar</button>
          </div>
        </div>
        <div class="pitch">
          <CoachPortrait :key="campaign?.photo ?? angle?.photo" :photo="campaign?.photo ?? angle?.photo" />
          <h2 v-if="campaign" class="letts-change campaign-title">{{ campaign.headline }} <em>{{ campaign.emphasis }}</em></h2>
          <h2>¿Qué es <em>Lett’S?</em></h2>
          <p class="intro">Somos una comunidad de mujeres que queremos vernos y sentirnos bien. Juntas perdemos el miedo a las pesas y comemos saludable porque amamos y honramos nuestro cuerpo.</p>
          <p class="intro promise">¡Te preparo tu rutina y tu guía nutricional!</p>
        </div>
      </section>
    </div>
    <ol class="perks" aria-label="Cómo funciona la asesoría">
      <li>
        <i class="fa-regular fa-clipboard" aria-hidden="true"></i>
        <span><RouterLink :to="formLink">Llena este formulario</RouterLink><small>Tu plan personalizado según tus objetivos.</small></span>
      </li>
      <li><i class="fa-solid fa-dumbbell" aria-hidden="true"></i><span>Entrenemos juntas<small>Sesiones en videos pregrabados. Entrena a tu ritmo.</small></span></li>
      <li><i class="fa-solid fa-chart-line" aria-hidden="true"></i><span>Registra tu progreso<small>Mes a mes, ajusta tus cargas para ganar fuerza.</small></span></li>
    </ol>

    <PlanSample :key="route.fullPath" :angle="angle">
      <template v-if="['meta', 'email'].includes(String(route.query.utm_source)) && selected && status === 'ready'" #intro="{ place }">
        <div class="sample-offer">
          <SessionPreview v-if="sampleLayout === 'sample'" :angle="angle" :place="place" />
          <p v-if="bonusDays[selected.id]">Tu rutina personalizada · {{ offerLine }}. Empiezas {{ startLabel }}.</p>
          <RouterLink :to="checkout(selected.id)" class="action" @click="track(selected.id)">
            <span :key="selected.id" class="letts-change">{{ purchaseLabel }}</span>
          </RouterLink>
          <p class="summary"><strong>{{ selected.tagline }}</strong><br>{{ selected.includes.join(" · ") }}. {{ trainingFormat }}</p>
          <small><strong>Puedes cancelar la renovación cuando quieras.</strong>
            <template v-if="monthlyOffer">{{ monthlyRenewal }}</template>
            <template v-else>Pago hoy con PayPhone · Renovación automática</template>
          </small>
          <SessionPreview v-if="sampleLayout === 'offer'" :angle="angle" :place="place" />
        </div>
      </template>
      <RouterLink v-if="selected && status === 'ready'" class="action" :to="checkout(selected.id)" @click="track(selected.id)">
        <span :key="selected.id" class="letts-change">{{ purchaseLabel }}</span>
      </RouterLink>
    </PlanSample>
    <div ref="offers"><PlanChoices /></div>
    <section id="scarlett" class="proof" aria-labelledby="coach">
      <div class="wrap split">
        <div>
          <p class="eyeline">Tu entrenadora</p>
          <h2 id="coach">Soy Scarlett <em>Córdova.</em></h2>
          <p>Después de pagar, entra en Mi asesoría con el correo de tu compra. Cuéntanos tu objetivo, tu experiencia y dónde entrenas. Con tus respuestas se arma tu plan de 4 semanas.</p>
          <p>En cada sesión te guío desde el calentamiento. Ves el ejercicio que sigue, cuántas series hacer y cuánto descansar. Anota los kilos y las repeticiones para saber cómo progresar la próxima vez.</p>
          <p>Con Reina VIP, en nuestras reuniones individuales revisamos cómo te fue, qué te costó y qué podemos ajustar. También tendrás un canal directo conmigo entre reuniones.</p>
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
          <summary @click="smoothToggle">¿Y si nunca he entrenado con pesas?</summary>
          <p>Puedes empezar desde cero. En la primera semana trabajamos la técnica y buscamos un peso que puedas manejar con control.</p>
        </details>
        <details>
          <summary @click="smoothToggle">¿Qué necesito para entrenar en casa?</summary>
          <p>Prepara un par de mancuernas. Si son ajustables, podrás aumentar el peso poco a poco. Según tu rutina, también puedes necesitar bandas y un banco o un sofá firme.</p>
        </details>
        <details>
          <summary @click="smoothToggle">¿Cómo sé qué peso usar?</summary>
          <p>La primera semana, empieza con una carga que te permita terminar cada serie sintiendo que podrías hacer tres repeticiones más con buena técnica. Guarda el peso y las repeticiones. La academia usa ese registro para sugerirte la siguiente carga.</p>
        </details>
        <details>
          <summary @click="smoothToggle">¿Qué es Lett’S y cómo entreno?</summary>
          <p>Lett’S es mi plataforma de entrenamiento personalizado. Tú eliges qué entrenar, cuándo y dónde. {{ trainingFormat }} Te preparo tu rutina y tu guía nutricional. Con Reina y Reina VIP también tienes acceso a mi comunidad privada de mujeres en Telegram.</p>
        </details>
        <details>
          <summary @click="smoothToggle">¿Cómo cambia mi rutina?</summary>
          <p>Al empezar me cuentas tu objetivo, tu nivel, tus horarios y el equipo que tienes. Semana a semana ajustas las cargas y las repeticiones con la guía de tu rutina. Al cerrar cada mes, tus registros nos ayudan a adaptar la siguiente fase.</p>
        </details>
        <details>
          <summary @click="smoothToggle">¿Qué planes incluyen videollamadas?</summary>
          <p>Con Reina VIP nos reunimos por videollamada en grupo una vez al mes para resolver dudas y hablar de tus avances. También tenemos una videollamada individual cada dos meses. Con Reina y Reina VIP puedes compartir tus avances en nuestra comunidad privada en Telegram.</p>
        </details>
        <details>
          <summary @click="smoothToggle">¿Qué más incluye Reina VIP?</summary>
          <p>Desde el primer día tienes acceso a todo el contenido, incluidos videos de entrenamiento. También tienes descuentos en marcas aliadas y entrada gratuita a los eventos que organizo.</p>
        </details>
        <details>
          <summary @click="smoothToggle">¿Qué incluye la guía nutricional?</summary>
          <p>Recibes orientación para mejorar tus hábitos de alimentación y acompañar tu entrenamiento. Para una dieta clínica o individual, consulta con un profesional de nutrición.</p>
        </details>
        <details>
          <summary @click="smoothToggle">¿Cuándo pago y cuándo empieza mi plan?</summary>
          <p v-if="live">Pagas hoy el plan completo por PayPhone. {{ launched ? 'Empezamos hoy. Tu plan cuenta desde la confirmación del pago.' : 'Si compras antes del 11 de enero, tus meses cuentan desde ese día.' }} La preventa cierra el {{ deadlineLabel }} a las 23:59, hora de Ecuador continental.</p>
          <p v-if="bonusDays.monthly">El mensual incluye una semana extra en tu primer período. <template v-if="!launched">Si compras antes del 11 de enero, tu primera renovación será el 18 de febrero por {{ money(prices.monthly) }}. </template>Luego se renueva cada mes.</p>
          <p v-if="!live">El período empieza al confirmar el pago de tu plan por PayPhone.</p>
          <p>Una vez confirmado el pago, entra con el correo de tu compra y completa el cuestionario para personalizar tu rutina.</p>
        </details>
        <details>
          <summary @click="smoothToggle">¿Puedo cancelar cuando quiera?</summary>
          <p>Sí. Puedes cancelar la renovación cuando quieras y seguir entrenando hasta el final del período que pagaste.</p>
          <p>Entra en Mi cuenta → Pagos y elige «Cancelar suscripción» antes del próximo cobro. También puedes escribir a <a href="mailto:team@scarlettcordova.com">team@scarlettcordova.com</a>. El plan se renueva automáticamente por el mismo importe mientras siga activo.</p>
        </details>
      </div>
    </section>
    <section ref="closing" class="closing" aria-labelledby="closing-title">
      <h2 id="closing-title">Mis reinas, <em>¿entrenamos juntas?</em></h2>
      <p v-if="live">Preventa hasta el {{ deadlineLabel }}. Desde el {{ afterLabel }} rigen los precios normales.</p>
      <template v-if="status === 'ready' && selected">
        <RouterLink :to="checkout(selected.id)" class="action" @click="track(selected.id)">
          <span :key="selected.id" class="letts-change">Registrarme · {{ money(prices[selected.id]) }} USD</span> <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </RouterLink>
        <p>Puedes cancelar la renovación cuando quieras y conservar tu acceso hasta el final del período pagado.</p>
        <a class="textlink" href="#preguntas">Preguntas frecuentes</a>
        <a class="textlink" href="#precios">Comparar los planes</a>
      </template>
      <button v-else-if="status === 'error'" class="action" @click="reload">Volver a consultar precio</button>
    </section>
    <footer class="wrap">
      <RouterLink class="brand" to="/"><BrandWordmark dark size="sm" /></RouterLink>
      <RouterLink to="/inicio">Todos los programas</RouterLink>
      <RouterLink to="/terminos">Términos</RouterLink>
      <RouterLink to="/politicas-privacidad">Privacidad</RouterLink>
      <RouterLink to="/aviso-legal">Aviso legal</RouterLink>
    </footer>
    <Transition name="letts-fade">
      <div v-if="selected && status === 'ready' && showBar" class="quick">
        <strong :key="selected.id" class="letts-change">{{ selected.duration }} · {{ money(prices[selected.id]) }}</strong>
        <RouterLink class="action" :to="checkout(selected.id)" @click="track(selected.id)">Reservar <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></RouterLink>
      </div>
    </Transition>
  </div>
</template>
