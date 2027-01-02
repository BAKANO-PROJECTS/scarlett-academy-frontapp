<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { conversionService, LABELS, type ConversionReport, type Variant } from '@/services/conversionService'
import { PLAN_COPY } from '@/config/coaching'

const stages = { baseline: 'Medición inicial', testing: 'Prueba en curso', winner: 'Ganador elegido', hold: 'En espera' }
const report = ref<ConversionReport>()
const loading = ref(false)
const failed = ref(false)
const variants = computed(() => {
  const data = report.value
  if (!data) return []
  return (Object.keys(LABELS) as Variant[]).filter(id =>
    data.stats[id].views || id === data.decision.active || id === data.decision.challenger)
})
const dates = new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Guayaquil' })
const day = (value: string) => dates.format(new Date(value + 'T12:00:00-05:00'))
const percentage = new Intl.NumberFormat('es-EC', { style: 'percent', maximumFractionDigits: 2 })
const money = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })
const time = new Intl.DateTimeFormat('es-EC', {
  dateStyle: 'medium', timeStyle: 'medium', hourCycle: 'h23', timeZone: 'America/Guayaquil',
})
const states = { pending: 'Pendiente de confirmación', approved: 'Aprobado', failed: 'Fallido', canceled: 'Cancelado' }
const layouts = { sample: 'Rutina primero', offer: 'Precio y beneficios primero' }

async function refresh() {
  if (loading.value) return
  failed.value = false
  loading.value = true
  try {
    report.value = (await conversionService.report()).data.data
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}
onMounted(refresh)
</script>

<template>
  <section class="conversion" aria-labelledby="conversion-title" :aria-busy="loading">
    <div class="heading">
      <h2 id="conversion-title">Conversión y pagos</h2>
      <button type="button" :disabled="loading" @click="refresh">
        <i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
        {{ failed ? 'Reintentar' : 'Actualizar' }}
      </button>
    </div>
    <p v-if="failed" role="alert">No se pudo consultar la medición. {{ report ? 'Se mantienen las últimas cifras disponibles.' : '' }}</p>
    <div v-if="loading && !report" class="placeholder" role="status" aria-label="Consultando resultados"></div>
    <template v-if="report">
      <section v-if="report.checkouts !== undefined" aria-labelledby="attempts-title">
        <h3 id="attempts-title">Intentos de pago</h3>
        <p class="scope">Últimos 50 intentos de los últimos 30 días · Hora de Ecuador. Un intento pendiente requiere confirmación de PayPhone.</p>
        <p v-if="report.checkouts === null" role="alert">No se pudieron consultar los intentos. Vuelve a actualizar.</p>
        <p v-else-if="!report.checkouts.length">Todavía no hay intentos registrados en este período.</p>
        <div v-for="(payment, index) in report.checkouts" :key="index" class="row">
          <h3>{{ payment.payerName || 'Nombre no registrado' }}
            <time :datetime="payment.createdAt">{{ time.format(new Date(payment.createdAt)) }}</time>
            <small>{{ payment.channel && payment.creative ? payment.channel + ' · ' + payment.creative : 'Sin atribución' }}</small>
          </h3>
          <dl>
            <div><dt>Plan</dt><dd>{{ PLAN_COPY.find(p => p.id === payment.plan)?.brand ?? payment.plan }}</dd></div>
            <div><dt>Importe</dt><dd>{{ money.format(payment.amount) }}</dd></div>
            <div><dt>Estado</dt><dd>{{ states[payment.status] }}</dd></div>
          </dl>
        </div>
      </section>
      <p class="scope">{{ report.offer === 'presale' ? 'Preventa' : 'Precio regular' }} · {{ day(report.decision.since) }} al {{ day(report.today) }} · Ecuador</p>
      <section v-if="report.layouts" aria-labelledby="offer-test">
        <h3 id="offer-test">Prueba de la oferta mensual</h3>
        <p class="scope">Solo incluye las visitas asignadas a la prueba de los seis anuncios de Meta. Cada sesión cuenta una vez por versión.</p>
        <div v-for="(counts, id) in report.layouts" :key="id" class="row">
          <h3>{{ layouts[id] }}</h3>
          <dl>
            <div><dt>Visitas</dt><dd>{{ counts.views }}</dd></div>
            <div><dt>Selecciones de plan</dt><dd>{{ counts.selections }}</dd></div>
            <div><dt>Selección por visita</dt><dd>{{ counts.views ? percentage.format(counts.selections / counts.views) : '—' }}</dd></div>
            <div><dt>Inicios de pago</dt><dd>{{ counts.checkouts }}</dd></div>
            <div><dt>Inicio por visita</dt><dd>{{ counts.views ? percentage.format(counts.checkouts / counts.views) : '—' }}</dd></div>
            <div><dt>Compras</dt><dd>{{ counts.purchases }}</dd></div>
          </dl>
        </div>
      </section>
      <section v-if="report.links" aria-labelledby="link-results">
        <h3 id="link-results">Resultados por enlace</h3>
        <p class="scope">Últimos 30 días de la oferta actual. Se cuenta una visita por sesión y período. Los clics de compra y las ventas se asignan al primer enlace registrado.</p>
        <p v-if="!report.links.length">Aún no hay visitas medidas en las páginas de campaña.</p>
        <div v-for="link in report.links" :key="link.focus + link.channel + link.creative" class="row">
          <h3>{{ link.focus === 'gluteos' ? 'Glúteos' : link.focus }} · {{ link.creative }}
            <small>{{ link.channel }}</small>
          </h3>
          <dl>
            <div><dt>Visitas</dt><dd>{{ link.views }}</dd></div>
            <div v-if="link.guideOpened !== undefined"><dt>Guía abierta</dt><dd>{{ link.guideOpened }}</dd></div>
            <div v-if="link.guideStarted !== undefined"><dt>Correo iniciado</dt><dd>{{ link.guideStarted }}</dd></div>
            <div v-if="link.guideSubmitted !== undefined"><dt>Guía solicitada</dt><dd>{{ link.guideSubmitted }}</dd></div>
            <div><dt>Clics para comprar</dt><dd>{{ link.selections }}</dd></div>
            <div><dt>Inicios de pago</dt><dd>{{ link.checkouts }}</dd></div>
            <div><dt>Compras</dt><dd>{{ link.purchases }}</dd></div>
            <div><dt>Compra por visita</dt><dd>{{ percentage.format(link.purchases / link.views) }}</dd></div>
          </dl>
        </div>
      </section>
      <h3>Prueba de texto del botón</h3>
      <p class="stage"><strong>{{ stages[report.decision.stage] }}</strong> {{ report.decision.reason }}</p>
      <div v-for="id in variants" :key="id" class="row">
        <h3>{{ LABELS[id] }}
          <small v-if="id === report.decision.active">Principal</small>
          <small v-else-if="id === report.decision.challenger">En prueba</small>
        </h3>
        <dl v-if="report.stats[id].views">
          <div><dt>Visitas</dt><dd>{{ report.stats[id].views }}</dd></div>
          <div><dt>Clics para comprar</dt><dd>{{ report.stats[id].selections }}</dd></div>
          <div><dt>Inicios de pago</dt><dd>{{ report.stats[id].checkouts }}</dd></div>
          <div><dt>Compras</dt><dd>{{ report.stats[id].purchases }}</dd></div>
          <div><dt>Compra por visita</dt><dd>{{ percentage.format(report.stats[id].purchases / report.stats[id].views) }}</dd></div>
        </dl>
        <p v-else>Sin visitas registradas en este período.</p>
      </div>
      <p class="scope">Solo incluye visitas medidas en la portada. La prueba cambia el texto del botón que lleva a los planes.</p>
      <section v-if="report.reminders" class="row" aria-labelledby="reminders-title">
          <h3 id="reminders-title">Seguimiento por correo <small>Solicitudes de guía y preventa</small></h3>
        <dl>
          <div><dt>Solicitudes únicas</dt><dd>{{ report.reminders.requested }}</dd></div>
            <div v-if="report.reminders.confirmed !== undefined"><dt>Guías autorizadas</dt><dd>{{ report.reminders.confirmed }}</dd></div>
            <div v-if="report.reminders.replies !== undefined"><dt>Respuestas</dt><dd>{{ report.reminders.replies }}</dd></div>
          <div><dt>Avisos aceptados</dt><dd>{{ report.reminders.sent }}</dd></div>
            <div><dt>Con envíos pendientes</dt><dd>{{ report.reminders.active }}</dd></div>
          <div><dt>Bajas</dt><dd>{{ report.reminders.unsubscribed }}</dd></div>
          <div><dt>Detenidas por error</dt><dd>{{ report.reminders.failed }}</dd></div>
          <div><dt>Compras posteriores</dt><dd>{{ report.reminders.purchased }}</dd></div>
        </dl>
        <p class="scope">Contamos una solicitud por dirección y cada aviso que el proveedor acepta enviar. Las compras posteriores usan el mismo correo de la solicitud. La coincidencia por sí sola no demuestra que los avisos generaron la venta.</p>
      </section>
    </template>
  </section>
</template>

<style scoped lang="scss">
.conversion {
  background: $lpb-white; border-radius: 1rem; padding: clamp(1rem, 3vw, 1.5rem);
  font-size: .9rem; color: $lpb-cafe; min-width: 0; overflow-wrap: anywhere;
  display: flex; flex-direction: column; gap: .7rem;
}
.heading, .row, dl { display: flex; align-items: center; gap: .6rem 1rem; flex-wrap: wrap; }
.heading { justify-content: space-between; }
h2 { font-size: 1.1rem; font-weight: 800; }
button {
  min-height: 44px; padding-inline: .9rem; background: $lpb-aqua-soft; border-radius: 2rem; font-weight: 700;
  i { margin-right: .4rem; }
  &:focus-visible { outline: 2px solid $lpb-cafe; outline-offset: 3px; }
  &:disabled { opacity: .6; }
}
.scope, dt { font-size: .8rem; color: $lpb-muted; }
.stage { line-height: 1.5; }
.stage strong { display: inline-block; margin-right: .4rem; }
.row { border-top: 1px solid rgba($lpb-cafe, .15); padding-top: .75rem; }
h3 { flex: 1 1 13rem; font-size: .94rem; }
time { display: block; margin-top: .2rem; font-size: .83rem; color: $lpb-muted; font-weight: 500; }
small { display: block; width: fit-content; padding: .1rem .55rem; margin-top: .25rem; background: $lpb-aqua-soft; border-radius: 1rem; }
dl { flex: 4 1 36rem; align-items: flex-start; }
dl div { flex: 1 1 6.25rem; }
dd { font-weight: 750; font-size: 1rem; font-variant-numeric: tabular-nums; margin: .2rem 0 0; }
.placeholder { height: 8rem; background: $lpb-paper; border-radius: .6rem; }
[role=alert] { color: $alert-error; }
</style>
