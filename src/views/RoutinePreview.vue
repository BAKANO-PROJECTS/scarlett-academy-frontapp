<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'
import { PLAN_COPY, type PlanId } from '@/config/coaching'
import { examples, glutes } from './Presale/examples'
import CoachPortrait from './Presale/CoachPortrait.vue'
import PlanChoices from './Presale/PlanChoices.vue'

// La vista de aprobación funciona en memoria. No crea contactos ni inicia pagos.
const places = [
  { id: 'home_equipment', label: 'En casa con mancuernas u objetos con peso' },
  { id: 'gym', label: 'En el gym' },
]
const place = ref('')
const name = ref('')
const email = ref('')
const focus = ref('')
const experience = ref('')
const page = ref<'place' | 'profile' | 'session' | 'plans' | 'review'>('place')
const heading = ref<HTMLElement>()
const chosen = ref<PlanId>()
const plan = computed(() => PLAN_COPY.find(item => item.id === chosen.value))
const home = computed(() => place.value === 'home_equipment')
const session = computed(() => {
  const rows = (focus.value === 'glutes' ? glutes : examples)[home.value ? 0 : 1]!.rows
  return rows.map(([exercise, sets]) => ({
    exercise: home.value ? exercise!.replace(/con mancuernas?/, 'con peso') : exercise,
    sets: experience.value === 'beginner' ? '1 × 8' : sets,
  }))
})

async function show(next: typeof page.value) {
  page.value = next
  await nextTick()
  window.scrollTo({ top: 0, behavior: 'instant' })
  heading.value?.focus({ preventScroll: true })
}

function choose(id: PlanId) {
  chosen.value = id
  show('review')
}
</script>

<template>
  <div class="routine">
    <header>
      <BrandWordmark size="sm" dark />
      <span>Vista de prueba</span>
    </header>
    <section v-if="page === 'place'" class="intro">
      <form @submit.prevent="show('profile')">
        <h1 ref="heading" tabindex="-1">¿Dónde quieres <em>entrenar?</em></h1>
        <fieldset class="places" aria-label="Lugar de entrenamiento">
          <label v-for="option in places" :key="option.id">
            <input v-model="place" type="radio" name="place" :value="option.id" required />
            <img :src="option.id === 'gym' ? '/media-kit/scarlett-13.webp' : '/media-kit/scarlett-08.webp'"
              alt="" width="1600" height="2400" />
            <span>{{ option.label }}</span>
          </label>
        </fieldset>
        <div class="contact">
          <label>Nombre<input v-model.trim="name" autocomplete="given-name" required maxlength="70" pattern=".*\S.*" /></label>
          <label>Correo<input v-model.trim="email" type="email" autocomplete="email" required maxlength="150" /></label>
        </div>
        <button class="next" type="submit">Continuar <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
        <small>Usa datos de prueba. Esta vista no guarda ni envía tus respuestas.</small>
      </form>
      <div class="portrait-panel"><CoachPortrait /></div>
    </section>
    <form v-else-if="page === 'profile'" class="step" @submit.prevent="show('session')">
      <h1 ref="heading" tabindex="-1">Tu primera sesión</h1>
      <fieldset>
        <legend>¿Qué quieres trabajar?</legend>
        <label class="option"><input v-model="focus" type="radio" name="focus" value="glutes" required />Glúteos y piernas</label>
        <label class="option"><input v-model="focus" type="radio" name="focus" value="full" />Cuerpo completo</label>
      </fieldset>
      <fieldset>
        <legend>¿Qué experiencia tienes con pesas?</legend>
        <label class="option"><input v-model="experience" type="radio" name="experience" value="beginner" required />Estoy empezando o retomando</label>
        <label class="option"><input v-model="experience" type="radio" name="experience" value="regular" />Ya entreno con pesas</label>
      </fieldset>
      <button type="submit" class="next">Ver mi sesión</button>
      <button type="button" class="back" @click="show('place')">Volver</button>
    </form>
    <section v-else-if="page === 'session'" class="step">
      <h1 ref="heading" tabindex="-1">{{ name }}, esta es tu sesión de ejemplo</h1>
      <p>{{ focus === 'glutes' ? 'Glúteos y piernas' : 'Cuerpo completo' }} · {{ home ? 'En casa' : 'En el gym' }}</p>
      <p v-if="home">Puedes usar mancuernas u objetos con peso que puedas sujetar con seguridad.</p>
      <ul>
        <li v-for="row in session" :key="row.exercise"><span>{{ row.exercise }}</span><strong>{{ row.sets }}</strong></li>
      </ul>
      <button class="next" @click="show('plans')">Ver planes y precios</button>
      <button class="back" @click="show('profile')">Cambiar mis respuestas</button>
    </section>
    <section v-else-if="page === 'plans'">
      <button ref="heading" class="back" @click="show('session')">Volver a mi sesión</button>
      <PlanChoices preview @choose="choose" />
    </section>
    <section v-else class="step">
      <h1 ref="heading" tabindex="-1">{{ plan?.brand }}</h1>
      <p>Elegiste {{ plan?.brand }}. Esta vista termina antes del pago.</p>
      <button class="next" @click="show('plans')">Volver a los planes</button>
      <button class="back" @click="show('place')">Cambiar dónde entreno</button>
    </section>
  </div>
</template>

<style scoped lang="scss">
.routine {
  min-height: 100svh;
  color: $letts-cacao;
  background: #fff9f6;
  padding: 1.25rem clamp(1rem, 5vw, 5rem) 2.5rem;
  font-family: $font-sans;
}
header, .intro { max-width: 1160px; margin-inline: auto; }
header {
  display: flex; align-items: center; justify-content: space-between;
  padding-bottom: 1rem; border-bottom: 1px solid rgba($letts-cacao, .16);
  span:last-child { font-size: .82rem; color: $letts-canela; }
}
.intro, .step { margin-top: clamp(1.4rem, 4vw, 3.5rem); }
.step { max-width: 620px; margin-inline: auto; }
h1 {
  font: 800 clamp(2.1rem, 4.6vw, 4.1rem)/1.04 $font-sans;
  letter-spacing: -.055em; text-wrap: balance; margin-bottom: 1.5rem;
  overflow-wrap: anywhere;
  em { color: $letts-canela; font-style: normal; }
}
fieldset { border: none; min-width: 0; }
.places {
  display: flex; gap: .85rem;
  label {
    flex: 1; min-width: 0; display: flex; flex-direction: column; position: relative;
    background: $letts-piel; border: 2px solid transparent; border-radius: 1.1rem;
    cursor: pointer; overflow: hidden; font-size: clamp(.91rem, 1.5vw, 1.06rem); font-weight: 700;
    transition: border-color .18s, background-color .18s;
  }
  img { width: 100%; height: clamp(130px, 38vw, 220px); object-fit: cover; object-position: 50% 9%; }
  label:first-child img { object-position: 50% 42%; }
  span { padding: .85rem; line-height: 1.35; }
  input { position: absolute; top: .8rem; right: .8rem; width: 23px; height: 23px; accent-color: $letts-cacao; }
  label:has(:checked) { border-color: $letts-cacao; background: $letts-cacao; color: #fff9f6; }
  label:focus-within { outline: 3px solid $letts-canela; outline-offset: 3px; }
}
.contact {
  display: flex; flex-wrap: wrap; gap: .8rem; margin: 1.2rem 0;
  label { flex: 1 1 13rem; min-width: 0; font-size: .92rem; font-weight: 700; }
  input { width: 100%; padding: .8rem; margin-top: .35rem; font: 500 1rem $font-sans;
    border: 1px solid $letts-rubor; border-radius: .8rem; color: $letts-cacao; background: white; }
}
.next, .back { min-height: 48px; font-weight: 750; }
.next { width: 100%; padding: .95rem; background: $letts-cacao; color: white; border-radius: 3rem; }
.back { display: block; margin: .6rem auto; text-decoration: underline; }
small { display: block; margin-top: .8rem; font-size: .8rem; color: $letts-canela; }
legend { font-weight: 750; font-size: 1.1rem; margin: .8rem 0; }
.option { display: flex; gap: .75rem; align-items: center; padding: .75rem; cursor: pointer; }
.option input { width: 21px; height: 21px; accent-color: $letts-cacao; }
.step .next { margin-top: 1.25rem; }
.step p { margin: 1rem 0; }
li { display: flex; justify-content: space-between; gap: 1rem; padding: 1rem 0; border-top: 1px solid $letts-rubor; }
li strong { flex-shrink: 0; }
.portrait-panel { display: none; }
@media (min-width: 900px) {
  .intro { display: flex; align-items: stretch; gap: clamp(2rem, 5vw, 5rem); }
  .intro form { flex: 1 1 60%; min-width: 0; }
  .portrait-panel { position: relative; display: block; flex: 1 1 40%; overflow: hidden; background: $letts-cacao; border-radius: 2rem; }
  .portrait-panel :deep(.photo) { width: 100%; right: 0; top: -6%; height: 106%; mask-image: none; }
  .portrait-panel :deep(.photo img) { mask-image: none; }
  .portrait-panel :deep(.controls) { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .places label { transition: none; }
}
</style>
