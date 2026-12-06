<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { coachingService, type CoachingIntake } from '@/services/coachingService'
import { trainingService, dayTitle, type AdminPlanData } from '@/services/trainingService'
import { ALERT_LABELS, ARCHETYPE_LABELS, PLAN_COPY, QUESTIONS, optionLabel, type PlanId, type Question } from '@/config/coaching'
import { TEMPLATES, TEMPLATE_RULES } from '@/config/coachingTemplates'
import AdminModal from '@/components/admin/AdminModal.vue'

const intakes = ref<CoachingIntake[]>([])
const loading = ref(false)
const error = ref('')
const success = ref('')
const filters = reactive({ status: '', alerts: false })
const prices = reactive<Record<PlanId, number>>({ monthly: 37, semester: 246, annual: 397 })
const presalePrices = reactive<Record<PlanId, number | ''>>({ monthly: '', semester: '', annual: 297 })
const presaleUntil = ref('2027-01-11')
const presaleActive = ref(false)
const onlyPresale = ref(true)
const savingPrices = ref(false)
const selected = ref<CoachingIntake | null>(null)

const STATUS_LABELS: Record<CoachingIntake['status'], string> = { submitted: 'Solo formulario', checkout: 'En pago', paid: 'Pagado' }
const planName = (id: PlanId | null) => PLAN_COPY.find((p) => p.id === id)?.name ?? '—'
const formatDate = (v: string | null) => v ? new Date(v).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

const pendingReview = computed(() => intakes.value.filter((i) => i.status === 'paid' && i.alerts.length && !i.reviewedAt).length)

const template = computed(() => selected.value?.archetype ? TEMPLATES[selected.value.archetype] : null)
/** Primero la variante que coincide con donde entrena la clienta. */
const variants = computed(() => {
  if (!template.value || !selected.value) return []
  const place = selected.value.answers.place === 'gym' ? 'gym' : 'home'
  return [...template.value.variants].sort((a, b) => Number(b.place === place) - Number(a.place === place))
})

const answerRows = computed(() => {
  const s = selected.value
  if (!s) return []
  return QUESTIONS.flat().map((q: Question) => {
    const v = (s.answers as unknown as Record<string, string | string[]>)[q.key]
    return { title: q.title, value: Array.isArray(v) ? v.map((id) => optionLabel(q.key, id)).join(', ') : optionLabel(q.key, v ?? '') }
  })
})

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [list, plans] = await Promise.all([
      coachingService.adminList({ status: filters.status || undefined, alerts: filters.alerts ? 'true' : undefined }),
      coachingService.plans(),
    ])
    intakes.value = list.data.data.intakes
    const res = plans.data.data
    for (const p of res.plans) {
      prices[p.id] = p.regularPrice
      presalePrices[p.id] = res.presale.prices[p.id] ?? ''
    }
    presaleActive.value = res.presale.active
    onlyPresale.value = res.presale.active ? Boolean(res.presale.onlyPresale) : true
    // La preventa cierra a las 23:59 de Ecuador del día elegido.
    presaleUntil.value = new Date(new Date(res.presale.deadline).getTime() - 5 * 3600_000).toISOString().slice(0, 10)
  } catch (err: unknown) {
    error.value = (err as { message?: string }).message || 'Error al cargar los formularios'
  } finally {
    loading.value = false
  }
}

async function savePrices() {
  savingPrices.value = true
  error.value = ''
  success.value = ''
  try {
    const { data } = await coachingService.adminUpdatePrices({
      regular: { ...prices },
      presale: { deadline: `${presaleUntil.value}T23:59:59-05:00`, prices: { ...presalePrices }, onlyPresale: onlyPresale.value },
    })
    presaleActive.value = data.data.presale.active
    success.value = 'Precios guardados. Se aplican desde el próximo pago y ya se ven en la página.'
  } catch (err: unknown) {
    error.value = (err as { message?: string }).message || 'No se pudieron guardar los precios'
  } finally {
    savingPrices.value = false
  }
}

async function toggleReviewed(intake: CoachingIntake) {
  try {
    const { data } = await coachingService.adminReview(intake._id, !intake.reviewedAt)
    Object.assign(intake, data.data.intake)
  } catch (err: unknown) {
    error.value = (err as { message?: string }).message || 'No se pudo actualizar'
  }
}

function followUpLabel(i: CoachingIntake) {
  if (i.status === 'paid') return i.couponUsed ? `Pagó con cupón ${i.couponUsed}` : 'Pagó sin cupón'
  if (i.followUp?.unsubscribedAt) return 'Se dio de baja de los correos'
  const day = i.followUp?.lastDay ?? 0
  return day ? `Seguimiento: correo ${day} de 15` : 'Seguimiento: empieza mañana'
}

// ---------- Plan de la clienta: Scarlett edita ejercicios y deja comentarios ----------
const planData = ref<AdminPlanData | null>(null)
const planLoading = ref(false)
const planSaving = ref(false)
const planMsg = ref('')
watch(selected, async (i) => {
  planData.value = null
  planMsg.value = ''
  if (!i || i.status !== 'paid') return
  planLoading.value = true
  try { planData.value = (await trainingService.adminPlan(i._id)).data.data } catch { planMsg.value = 'No se pudo cargar el plan.' }
  finally { planLoading.value = false }
})
async function savePlan() {
  const i = selected.value, p = planData.value?.plan
  if (!i || !p || planSaving.value) return
  planSaving.value = true
  planMsg.value = ''
  try {
    const res = await trainingService.adminSavePlan(i._id, {
      coachNote: p.coachNote,
      days: p.days.map((d) => ({ key: d.key, exercises: d.exercises.map(({ id, name, doseLabel, note, coachNote }) => ({ id, name, doseLabel, note, coachNote })) })),
    })
    planData.value = res.data.data
    planMsg.value = 'Plan guardado. La clienta ya ve los cambios.'
  } catch (err: unknown) {
    planMsg.value = (err as { message?: string }).message || 'No se pudo guardar el plan.'
  } finally {
    planSaving.value = false
  }
}

const whatsappLink = (n: string) => `https://wa.me/${n.replace(/\D/g, '')}`

onMounted(load)
</script>

<template>
  <div class="coach">
    <header>
      <h1 class="coach__title">Asesorías</h1>
      <p class="coach__lede">Formularios de ingreso, alertas para revisar y plantilla de la Fase 1 según el arquetipo.</p>
    </header>

    <p v-if="error" class="coach__alert coach__alert--error" role="alert">{{ error }}</p>
    <p v-if="success" class="coach__alert coach__alert--success" role="status">{{ success }}</p>

    <section class="coach__card">
      <h2 class="coach__card-title">Precios (USD)</h2>
      <form class="coach__prices" @submit.prevent="savePrices">
        <div v-for="p in PLAN_COPY" :key="p.id" class="coach__plan">
          <p class="coach__plan-name">{{ p.name }} <small>{{ p.period }}</small></p>
          <div class="coach__field">
            <label :for="`price-${p.id}`">Precio normal</label>
            <input :id="`price-${p.id}`" v-model.number="prices[p.id]" type="number" inputmode="decimal" min="1" max="10000" step="0.01" required />
          </div>
          <div class="coach__field">
            <label :for="`presale-${p.id}`">Preventa (vacío = sin preventa)</label>
            <input :id="`presale-${p.id}`" v-model.number="presalePrices[p.id]" type="number" inputmode="decimal" min="1" max="10000" step="0.01" />
          </div>
        </div>
        <div class="coach__field coach__field--date">
          <label for="presale-until">La preventa termina el (23:59, hora Ecuador)</label>
          <input id="presale-until" v-model="presaleUntil" type="date" required />
          <small>{{ presaleActive ? 'Preventa activa ahora.' : 'Preventa terminada: se cobran los precios normales.' }}</small>
        </div>
        <label class="coach__check coach__field--date"><input v-model="onlyPresale" type="checkbox" /> Mientras dure la preventa, solo se pueden comprar los planes con precio de preventa</label>
        <button type="submit" class="coach__btn" :disabled="savingPrices">{{ savingPrices ? 'Guardando…' : 'Guardar precios' }}</button>
      </form>
    </section>

    <section class="coach__card">
      <div class="coach__toolbar">
        <h2 class="coach__card-title">Formularios <span v-if="pendingReview" class="coach__badge">{{ pendingReview }} por revisar</span></h2>
        <div class="coach__filters">
          <label for="f-status" class="visually-hidden">Estado</label>
          <select id="f-status" v-model="filters.status" @change="load">
            <option value="">Todos</option>
            <option value="paid">Pagados</option>
            <option value="checkout">En pago</option>
            <option value="submitted">Solo formulario</option>
          </select>
          <label class="coach__check"><input v-model="filters.alerts" type="checkbox" @change="load" /> Solo con alertas</label>
        </div>
      </div>

      <p v-if="loading" class="coach__muted">Cargando…</p>
      <p v-else-if="!intakes.length" class="coach__muted">Todavía no hay formularios.</p>
      <div v-else class="coach__table-wrap">
        <table class="coach__table">
          <thead>
            <tr><th>Clienta</th><th>Estado</th><th>Plan</th><th>Arquetipo</th><th>Alertas</th><th>Fecha</th><th /></tr>
          </thead>
          <tbody>
            <tr v-for="i in intakes" :key="i._id">
              <td><strong>{{ i.basics.name }}</strong><br /><small>{{ i.basics.email }}</small></td>
              <td><span class="coach__status" :class="`coach__status--${i.status}`">{{ STATUS_LABELS[i.status] }}</span><br /><small>{{ followUpLabel(i) }}</small></td>
              <td>{{ planName(i.chosenPlan) }}<br /><small>Sugerido: {{ planName(i.suggestedPlan) }}</small></td>
              <td>{{ i.archetype ? ARCHETYPE_LABELS[i.archetype] : 'Sin arquetipo claro' }}</td>
              <td>
                <span v-if="!i.alerts.length" class="coach__muted">—</span>
                <span v-else class="coach__alerts-count" :class="{ 'is-reviewed': i.reviewedAt }">
                  {{ i.reviewedAt ? '✓ Revisada' : `⚠ ${i.alerts.length}` }}
                </span>
              </td>
              <td>{{ formatDate(i.createdAt) }}</td>
              <td><button type="button" class="coach__link" @click="selected = i">Ver</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <AdminModal :open="!!selected" :title="selected?.basics.name ?? ''" @close="selected = null">
      <div v-if="selected" class="detail">
        <p class="detail__meta">
          {{ selected.basics.age }} años · {{ selected.basics.heightCm }} cm · {{ selected.basics.weightKg }} kg ·
          {{ selected.basics.city }}, {{ selected.basics.country }}<br />
          <a :href="whatsappLink(selected.basics.whatsapp)" target="_blank" rel="noopener">WhatsApp {{ selected.basics.whatsapp }}</a> ·
          <a :href="`mailto:${selected.basics.email}`">{{ selected.basics.email }}</a>
        </p>

        <div v-if="selected.alerts.length" class="detail__alerts">
          <h3>Revisar antes de enviar el plan</h3>
          <ul><li v-for="a in selected.alerts" :key="a">{{ ALERT_LABELS[a] ?? a }}</li></ul>
          <p v-if="selected.answers.injuryDescription"><strong>Lesión:</strong> {{ selected.answers.injuryDescription }}</p>
          <p v-if="selected.answers.otherCondition"><strong>Otra condición:</strong> {{ selected.answers.otherCondition }}</p>
          <p v-if="selected.answers.hasMedicalAuthorization !== undefined">
            <strong>Autorización médica:</strong> {{ selected.answers.hasMedicalAuthorization ? 'Dice que ya la tiene' : 'No la tiene todavía' }}
          </p>
          <button type="button" class="coach__btn" @click="toggleReviewed(selected)">
            {{ selected.reviewedAt ? 'Marcar como no revisada' : 'Marcar como revisada' }}
          </button>
        </div>

        <div v-if="selected.status === 'paid'" class="detail__plan">
          <h3>Su plan en la app</h3>
          <p v-if="planLoading">Cargando el plan…</p>
          <template v-else-if="planData?.plan">
            <p><strong>{{ planData.plan.title }}</strong> · {{ planData.sessions ?? 0 }} sesiones registradas. Sale automático del algoritmo; aquí puedes editar ejercicios y dejarle comentarios.</p>
            <label class="pe__field pe__field--wide">Comentario general para la clienta
              <textarea v-model="planData.plan.coachNote" rows="3" maxlength="1000" placeholder="Ej.: Esta semana prioriza la técnica en el hip thrust." />
            </label>
            <details v-for="d in planData.plan.days" :key="d.key" class="pe__day">
              <summary>{{ dayTitle(d) }} · {{ d.exercises.length }} ejercicios</summary>
              <div v-for="e in d.exercises" :key="e.id" class="pe__ex">
                <label class="pe__field">Ejercicio<input v-model="e.name" maxlength="120" /></label>
                <label class="pe__field pe__field--short">Series × reps<input v-model="e.doseLabel" maxlength="40" placeholder="3 × 10–12" /></label>
                <label class="pe__field pe__field--wide">Nota de técnica<input v-model="e.note" maxlength="300" /></label>
                <label class="pe__field pe__field--wide">Comentario para ella<input v-model="e.coachNote" maxlength="500" placeholder="Opcional" /></label>
              </div>
            </details>
            <button type="button" class="coach__btn" :disabled="planSaving" @click="savePlan">{{ planSaving ? 'Guardando…' : 'Guardar cambios del plan' }}</button>
          </template>
          <p v-else>La clienta todavía no tiene cuenta: el plan se arma cuando se confirma su pago.</p>
          <p v-if="planMsg" role="status" class="pe__msg">{{ planMsg }}</p>
        </div>

        <h3>Respuestas</h3>
        <dl class="detail__answers">
          <div v-for="r in answerRows" :key="r.title"><dt>{{ r.title }}</dt><dd>{{ r.value }}</dd></div>
        </dl>

        <h3>Fase 1 · {{ template ? template.title : 'Sin arquetipo claro' }}</h3>
        <p v-if="!template" class="coach__muted">Las respuestas no coinciden con ningún arquetipo: arma el plan desde cero.</p>
        <template v-else>
          <p>{{ template.summary }}</p>
          <p v-if="template.extra">{{ template.extra }}</p>
          <details v-for="(v, vi) in variants" :key="v.label" :open="vi === 0" class="detail__variant">
            <summary>{{ v.label }}</summary>
            <div class="coach__table-wrap">
              <table class="coach__table">
                <thead><tr><th>Día</th><th>Ejercicio</th><th>Series × reps</th><th>Nota</th></tr></thead>
                <tbody><tr v-for="(row, ri) in v.rows" :key="ri"><td>{{ row[0] }}</td><td>{{ row[1] }}</td><td>{{ row[2] }}</td><td>{{ row[3] ?? '' }}</td></tr></tbody>
              </table>
            </div>
          </details>
          <p><strong>Por qué así:</strong> {{ template.why }}</p>
          <details class="detail__variant">
            <summary>Cómo usar la plantilla (RIR, progresión, descansos)</summary>
            <ul><li v-for="w in TEMPLATE_RULES.weeks" :key="w[0]">Semana {{ w[0] }}: {{ w[1] }} · {{ w[2] }}</li></ul>
            <ul><li v-for="n in TEMPLATE_RULES.notes" :key="n">{{ n }}</li></ul>
          </details>
        </template>
      </div>
    </AdminModal>
  </div>
</template>

<style lang="scss" scoped>
.pe__day { width: 100%; background: $lpb-paper; border-radius: .75rem; padding: .6rem .85rem;
  summary { cursor: pointer; font-weight: 700; min-height: 36px; display: flex; align-items: center; } }
.pe__ex { display: flex; flex-wrap: wrap; gap: .5rem; padding: .75rem 0; & + & { border-top: 1px dashed rgba($lpb-black, .12); } }
.pe__field { flex: 1 1 200px; display: flex; flex-direction: column; gap: .25rem; font-size: .75rem; font-weight: 700; color: $lpb-graphite;
  input, textarea { font: inherit; font-size: max(1rem, 1em); font-weight: 400; padding: .55rem .7rem; min-height: 44px; border: 1px solid $lpb-taupe; border-radius: .5rem; background: $lpb-white; color: $lpb-black; width: 100%; box-sizing: border-box; }
  &--short { flex: 0 1 140px; } &--wide { flex-basis: 100%; } }
.pe__msg { font-weight: 600; }
.coach {
  display: flex; flex-direction: column; gap: 1.5rem; font-family: $font-sans; color: $lpb-graphite;
  &__title { font-family: 'Montserrat', $font-sans; font-weight: 900; text-transform: uppercase; letter-spacing: -.03em; line-height: 1; font-size: clamp(1.8rem, 7vw, 2.4rem); color: $lpb-black; margin: 0; }
  &__lede, &__muted { color: $lpb-muted; font-size: .9rem; }
  &__alert { padding: .75rem 1rem; border-radius: .5rem; font-size: .9rem;
    &--error { background: $alert-error-bg; color: $alert-error; }
    &--success { background: $alert-success-bg; color: $alert-success; } }
  &__card { background: $lpb-white; border-radius: 1rem; padding: 1.5rem; box-shadow: 0 1px 3px rgba($lpb-black, .06); }
  &__card-title { font-size: 1.05rem; color: $lpb-black; margin: 0 0 1rem; display: flex; align-items: center; gap: .75rem; }
  &__badge { background: $lpb-green; color: $lpb-white; font-size: .75rem; padding: .2rem .6rem; border-radius: 999px; }
  &__prices { display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-end; }
  &__plan { flex: 1 1 220px; display: flex; flex-direction: column; gap: .6rem; > .coach__field { flex: none; } background: $lpb-cream; border-radius: .75rem; padding: 1rem; }
  &__plan-name { font-weight: 600; color: $lpb-black; margin: 0; small { color: $lpb-muted; font-weight: 400; } }
  &__field--date { flex-basis: 100%; small { color: $lpb-muted; font-size: .78rem; } }
  &__field { display: flex; flex-direction: column; gap: .3rem; flex: 1 1 160px;
    label { font-size: .8rem; font-weight: 600; }
    input { font: inherit; font-size: max(1rem, 1em); padding: .6rem .75rem; min-height: 44px; border: 1px solid $lpb-taupe; border-radius: .5rem; } }
  &__btn { background: $lpb-black; color: $lpb-white; border: 0; border-radius: 999px; padding: .7rem 1.25rem; min-height: 44px; font: inherit; font-size: .85rem; cursor: pointer;
    &:hover:not(:disabled) { background: $lpb-green; } &:disabled { opacity: .6; } }
  &__toolbar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1rem; .coach__card-title { margin: 0; } }
  &__filters { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; select { font: inherit; padding: .5rem .75rem; min-height: 40px; border-radius: .5rem; border: 1px solid $lpb-taupe; } }
  &__check { display: inline-flex; align-items: center; gap: .4rem; font-size: .85rem; }
  &__table-wrap { overflow-x: auto; }
  &__table { width: 100%; border-collapse: collapse; font-size: .85rem;
    th { text-align: left; font-size: .72rem; text-transform: uppercase; letter-spacing: .06em; color: $lpb-muted; padding: .5rem .75rem; }
    td { padding: .75rem; vertical-align: top; }
    tbody tr:nth-child(odd) { background: $lpb-cream; }
    small { color: $lpb-muted; } }
  &__status { font-size: .75rem; padding: .2rem .55rem; border-radius: 999px; background: $lpb-cream; white-space: nowrap;
    &--paid { background: $alert-success-bg; color: $alert-success; } }
  &__alerts-count { color: $alert-error; font-weight: 600; white-space: nowrap; &.is-reviewed { color: $alert-success; } }
  &__link { background: none; border: 0; color: $lpb-black; font: inherit; font-weight: 600; text-decoration: underline; cursor: pointer; min-height: 44px; }
}

.detail {
  display: flex; flex-direction: column; gap: .9rem; font-size: .9rem; color: $lpb-graphite;
  h3 { font-size: 1rem; color: $lpb-black; margin: .75rem 0 0; }
  a { color: $lpb-black; }
  &__meta { line-height: 1.7; }
  &__alerts { background: $alert-error-bg; padding: 1rem; border-radius: .75rem; display: flex; flex-direction: column; gap: .5rem; align-items: flex-start;
    h3 { margin: 0; color: $alert-error; } ul { margin: 0; padding-left: 1.2rem; } p { margin: 0; } }
  &__plan { width: 100%; box-sizing: border-box; background: $lpb-cream; border-radius: .75rem; padding: 1rem; display: flex; flex-direction: column; gap: .5rem; align-items: flex-start; h3 { margin: 0; } p { margin: 0; } }
  &__answers { margin: 0; display: flex; flex-direction: column; gap: .6rem;
    dt { font-size: .78rem; color: $lpb-muted; } dd { margin: 0; color: $lpb-black; } }
  &__variant { background: $lpb-cream; border-radius: .75rem; padding: .75rem 1rem;
    summary { cursor: pointer; font-weight: 600; color: $lpb-black; min-height: 32px; }
    ul { padding-left: 1.2rem; } .coach__table tbody tr:nth-child(odd) { background: $lpb-white; } }
}

.visually-hidden { position: absolute; clip-path: inset(50%); overflow: hidden; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; white-space: nowrap; }
</style>
