<script setup lang="ts">
/**
 * Home de scarlettcordova.com. Estilo del funnel del ebook (fondo oscuro cálido,
 * titulares en mayúsculas, naranja + lima). Textos sacados de su material:
 * planes de suscripción y formulario de ingreso. Método SK (otro proyecto) solo como enlace externo.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useCloudinary } from '@/composables/useCloudinary'
import { METHOD_SK, SOCIALS, buildMethodEnrollmentUrl } from '@/config/site'
import { coachingService } from '@/services/coachingService'
import { COACHING_START } from '@/config/coaching'
import { smoothToggle } from '@/composables/useSmoothDetails'

const { scarlett } = useCloudinary()
const img = (key: Parameters<typeof scarlett>[0], w: number, h: number) => scarlett(key, { w, h, crop: 'fill', gravity: 'face' })

// Referencia mientras responde la API; los precios reales los decide el servidor.
const price = ref({ monthly: 37, semester: 246, annual: 297, annualRegular: 397 })
const presale = ref({ active: true, deadline: '2027-01-11T23:59:59-05:00' })
const deadline = computed(() => new Date(presale.value.deadline).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', timeZone: 'America/Guayaquil' }))
const annualIsPresale = computed(() => presale.value.active && price.value.annual < price.value.annualRegular)
const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')}`

const hero = ref<HTMLElement | null>(null)
const finalCta = ref<HTMLElement | null>(null)
const showBar = ref(false)
let observer: IntersectionObserver | undefined

onMounted(async () => {
  if (typeof fbq !== 'undefined') fbq('track', 'ViewContent', { content_name: 'Scarlett Córdova — Home', content_type: 'product_group' })
  // La barra de compra aparece al dejar atrás el hero y se esconde en el cierre, que ya tiene su botón.
  const seen = new Map<Element, boolean>()
  observer = new IntersectionObserver((entries) => {
    for (const e of entries) seen.set(e.target, e.isIntersecting)
    showBar.value = !seen.get(hero.value!) && !seen.get(finalCta.value!)
  })
  if (hero.value) observer.observe(hero.value)
  if (finalCta.value) observer.observe(finalCta.value)
  try {
    const { data } = await coachingService.plans()
    presale.value = data.data.presale
    for (const p of data.data.plans) {
      price.value[p.id] = p.price
      if (p.id === 'annual') price.value.annualRegular = p.regularPrice
    }
  } catch { /* quedan los precios de referencia */ }
})
onBeforeUnmount(() => observer?.disconnect())

const PILLARS = [
  { title: 'Contenido', text: 'Módulos de entrenamiento y estilo de vida de Scarlett, en video, para casa o gimnasio.' },
  { title: 'Eventos', text: 'Eventos exclusivos solo para alumnas y descuento o entrada gratis a los eventos que organiza Scarlett.' },
  { title: 'Marcas', text: 'Descuentos en las marcas con las que trabaja Scarlett: ropa deportiva, suplementos, implementos.' },
  { title: 'Scarlett en vivo', text: 'Reuniones grupales, y en el anual reuniones personales y un canal directo con ella.' },
]

const STEPS = [
  { title: 'Respondes 7 preguntas', text: 'Tu objetivo, tu experiencia, dónde entrenas y cualquier lesión. Te toma 2 minutos.' },
  { title: 'Eliges tu plan', text: 'Según tus respuestas te recomendamos uno. Pagas con tarjeta a través de PayPhone.' },
  { title: 'Scarlett arma tu Fase 1', text: 'Revisa tu formulario y recibes tus primeras 4 semanas, en casa o en el gimnasio.' },
]

/** Certificaciones de Scarlett, tal como figuran en los originales (fotos en public/certificaciones, revisadas el 06/12/2026). */
const CERTS = [
  { file: 'issa', seal: 'ISSA', org: 'International Sports Sciences Association', where: 'Estados Unidos',
    title: 'Certified Personal Trainer', badge: 'Vigente',
    meta: [['Emitido', 'Junio 2026'], ['Vigente hasta', 'Junio 2028'], ['N.º', '6418197']],
    url: 'https://www.issaonline.com/', site: 'issaonline.com' },
  { file: 'ifbb', seal: 'IFBB', org: 'Federación Internacional de Culturismo y Fitness', where: 'Internacional',
    title: 'Instructora especializada en musculación', badge: 'Diploma',
    meta: [['Emitido', 'Febrero 2025'], ['N.º', 'IFBB-C/56373']],
    url: 'https://ifbb.com/', site: 'ifbb.com' },
  { file: 'espe', seal: 'ESPE', org: 'Universidad de las Fuerzas Armadas ESPE · IFBB Academy', where: 'Ecuador',
    title: 'Curso Internacional Entrenador de Musculación', badge: 'Aprobado',
    meta: [['Duración', '80 horas'], ['Emitido', 'Febrero 2025'], ['Registro', 'N.º 187']],
    url: 'https://www.espe.edu.ec/', site: 'espe.edu.ec' },
  { file: 'feficulp', seal: 'FEF', org: 'Federación Ecuatoriana de Fisicoculturismo y Levantamiento de Potencia', where: 'Ecuador',
    title: 'Certificación Nacional de Entrenador de Musculación', badge: 'Aprobado',
    meta: [['Duración', '80 horas'], ['Período', 'Nov 2024 – Feb 2025']],
    url: '', site: '' },
  { file: 'rcp', seal: 'CPR', org: 'International CPR Institute', where: 'Estados Unidos',
    title: 'RCP y DEA: adultos, niños y bebés', badge: 'Vigente',
    meta: [['Emitido', 'Junio 2026'], ['Vigente hasta', 'Junio 2028'], ['N.º', '1159277']],
    url: 'https://app.icpri.com/verify/', site: 'Verificar en icpri.com' },
]
type Cert = (typeof CERTS)[number]

// Visor del certificado original. Mismo cierre animado que ExitIntent (Safari/Firefox no animan la salida del top layer).
const viewer = ref<HTMLDialogElement>()
const current = ref<Cert>(CERTS[0]!)
function openCert(c: Cert) { current.value = c; viewer.value?.showModal() }
async function closeViewer() {
  const el = viewer.value
  if (!el?.open) return
  if (!CSS.supports('overlay', 'auto')) {
    el.setAttribute('data-closing', '')
    await Promise.race([Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)), new Promise((r) => setTimeout(r, 400))])
    el.removeAttribute('data-closing')
  }
  el.close()
}

/** Las 7 preguntas del formulario y lo que cada una decide en el plan. */
const ANSWERS = [
  { q: 'Tu objetivo', a: 'Bajar grasa, ganar músculo, las dos cosas o ganar fuerza.' },
  { q: 'Cómo responde tu cuerpo', a: 'Si te cuesta subir de peso, si subes en abdomen o en cadera y piernas.' },
  { q: 'Tu experiencia con pesas', a: 'Desde cero hasta más de 2 años entrenando constante.' },
  { q: 'Dónde y cuántos días', a: 'Gimnasio, casa con mancuernas o bandas, o casa sin equipo. De 2 a 5 o más días.' },
  { q: 'Lesiones y salud', a: 'Rodilla, espalda, hombro, embarazo o postparto, condición hormonal. Scarlett lo revisa antes.' },
  { q: 'Tu relación con la comida', a: 'Para que entrenes sin culpa ni castigo por lo que comes.' },
  { q: 'Lo que te ha frenado', a: 'Tiempo, constancia, miedo a las pesas o un estancamiento.' },
]

const FAQS = computed(() => [
  { q: '¿Es un plan igual para todas?', a: 'No. Tu plan se arma según lo que respondas en el formulario: tu objetivo, tu experiencia, dónde y cuántos días entrenas, y cualquier lesión o condición de salud.' },
  { q: '¿Cuál plan elijo?', a: 'Al terminar el formulario te recomendamos un plan según tus respuestas. Siempre puedes elegir otro.' },
  { q: '¿Necesito ir al gimnasio?', a: 'No. Tu plan puede ser para gimnasio completo, para casa con mancuernas o bandas, o para casa sin equipo.' },
  { q: '¿Y si tengo una lesión o una condición de salud?', a: 'La marcas en el formulario y Scarlett la revisa antes de enviarte tu plan. En embarazo o postparto se pide la autorización de tu médico.' },
  { q: '¿Cuándo arranca?', a: `El ${COACHING_START}. Si compras en la preventa, tu lugar queda separado para ese día.` },
  { q: '¿Hasta cuándo es la preventa?', a: `Hasta el ${deadline.value}. Después, el Anual VIP vuelve a ${money(price.value.annualRegular)} al año.` },
  { q: '¿Cómo pago?', a: 'Con tarjeta a través de PayPhone: Visa, Mastercard, Diners y Discover.' },

])
</script>

<template>
  <div class="home">
    <!-- Hero -->
    <section ref="hero" class="hero" aria-labelledby="hero-title">
      <div class="hero__copy">
        <p class="kicker">Scarlett Córdova</p>
        <p class="kicker kicker--lime">Así entrena Scarlett</p>
        <h1 id="hero-title" class="display">Entrena<br />con Scarlett.<br /><span>Todo el año.</span></h1>
        <p class="hero__lead">Asesorías online <strong>100% personalizadas</strong>: respondes 7 preguntas y tu plan se arma según tus respuestas.</p>
        <div class="hero__actions">
          <RouterLink :to="{ name: 'coaching' }" class="pill">Quiero mi asesoría <span aria-hidden="true">↘</span></RouterLink>
          <a href="#planes" class="pill pill--ghost">Ver planes</a>
        </div>
        <p v-if="annualIsPresale" class="hero__note">
          Arrancamos el <strong>{{ COACHING_START }}</strong>. Preventa hasta el {{ deadline }}: Anual VIP a <strong>{{ money(price.annual) }}</strong> <s>{{ money(price.annualRegular) }}</s>
        </p>
      </div>
      <figure class="hero__photo">
        <img :src="img('warm', 1000, 1250)" alt="Scarlett Córdova sonriendo" width="1000" height="1250" fetchpriority="high" />
        <p v-if="annualIsPresale" class="blob" aria-hidden="true"><strong>{{ money(price.annual) }}</strong><span>Anual<br />preventa</span></p>
      </figure>
    </section>

    <!-- Personalizado -->
    <section id="programas" class="band band--light" aria-labelledby="personal-title">
      <div class="wrap">
        <p class="kicker kicker--lime">Nada es igual para todas</p>
        <h2 id="personal-title" class="display display--md">Tu plan sale de<br /><span>tus respuestas.</span></h2>
        <p class="band__lead">Antes de armar tu entrenamiento, Scarlett conoce estas 7 cosas de ti. Con eso decide tus ejercicios, tus días, tus cargas y cómo avanzas.</p>
        <ol class="answers">
          <li v-for="(x, i) in ANSWERS" :key="x.q" class="answer reveal">
            <span class="answer__n" aria-hidden="true">{{ i + 1 }}</span>
            <div><h3>{{ x.q }}</h3><p>{{ x.a }}</p></div>
          </li>
        </ol>
        <RouterLink :to="{ name: 'coaching' }" class="pill pill--wine">Responder mis 7 preguntas <span aria-hidden="true">↘</span></RouterLink>
      </div>
    </section>

    <!-- Qué incluye -->
    <section class="band" aria-labelledby="incluye-title">
      <div class="wrap">
        <p class="kicker kicker--lime">Asesorías online</p>
        <h2 id="incluye-title" class="display display--md">Cuatro cosas que<br /><span>solo da Scarlett.</span></h2>
        <div class="pillars">
          <article v-for="(p, i) in PILLARS" :key="p.title" class="pillar reveal">
            <span class="pillar__n" aria-hidden="true">0{{ i + 1 }}</span>
            <h3>{{ p.title }}</h3>
            <p>{{ p.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- Planes -->
    <section id="planes" class="band band--light" aria-labelledby="planes-title">
      <div class="wrap">
        <h2 id="planes-title" class="display display--md">Elige<br /><span>tu plan.</span></h2>
        <p class="band__lead">Mensual para probar, semestral para avanzar, anual para tener a Scarlett cerca.</p>
        <div class="plans">
          <article class="plan reveal">
            <h3>Mensual</h3>
            <p class="plan__price">{{ money(price.monthly) }} <small>/ mes</small></p>
            <p>El contenido se desbloquea mes a mes, con un premio por cada etapa que cumples.</p>
            <p class="plan__locked">Precio normal · se abre después de la preventa</p>
          </article>
          <article class="plan reveal">
            <h3>Semestral</h3>
            <p class="plan__price">{{ money(price.semester) }} <small>/ 6 meses</small></p>
            <p>Todo el contenido desde el día 1 y reunión grupal con Scarlett todos los meses.</p>
            <p class="plan__locked">Precio normal · se abre después de la preventa</p>
          </article>
          <article class="plan plan--vip reveal">
            <p v-if="annualIsPresale" class="plan__badge">Preventa hasta el {{ deadline }}</p>
            <h3>Anual VIP</h3>
            <p class="plan__price"><s v-if="annualIsPresale">{{ money(price.annualRegular) }}</s> {{ money(price.annual) }} <small>/ año</small></p>
            <p>Reunión personal con Scarlett cada 2 meses, acceso directo a ella y entrada gratis a sus eventos.</p>
            <p v-if="annualIsPresale" class="plan__save">Ahorras {{ money(price.annualRegular - price.annual) }} · única opción abierta ahora</p>
            <RouterLink :to="{ name: 'presale' }" class="pill">Asegurar mi preventa <span aria-hidden="true">↘</span></RouterLink>
          </article>
        </div>
        <RouterLink :to="{ name: 'coaching' }" class="text-cta">Comparar los planes completos <span aria-hidden="true">→</span></RouterLink>

        <article class="ebook reveal">
          <img :src="img('editorial', 600, 600)" alt="" width="600" height="600" loading="lazy" />
          <div>
            <p class="kicker kicker--lime">¿Prefieres un programa ya armado?</p>
            <h3>Reto {{ METHOD_SK.name }}</h3>
            <p>{{ METHOD_SK.accessMonths }} meses de entrenamiento y nutrición: SK Recomposición o SK Volumen, en casa o gimnasio. {{ money(METHOD_SK.price) }}, un solo pago.</p>
            <a :href="buildMethodEnrollmentUrl('home-planes')" class="text-cta" target="_blank" rel="noopener noreferrer">Ver el reto en metodosk.ec <span aria-hidden="true">↗</span></a>
          </div>
        </article>
      </div>
    </section>

    <!-- Cómo funciona -->
    <section id="como-funciona" class="band" aria-labelledby="pasos-title">
      <div class="wrap">
        <h2 id="pasos-title" class="display display--md">Así<br /><span>empiezas.</span></h2>
        <ol class="steps">
          <li v-for="(s, i) in STEPS" :key="s.title" class="step reveal">
            <span class="step__n" aria-hidden="true">{{ i + 1 }}</span>
            <div><h3>{{ s.title }}</h3><p>{{ s.text }}</p></div>
          </li>
        </ol>
        <RouterLink :to="{ name: 'coaching' }" class="pill">Responder las 7 preguntas <span aria-hidden="true">↘</span></RouterLink>
      </div>
    </section>

    <!-- Sobre Scarlett -->
    <section id="scarlett" class="about" aria-labelledby="about-title">
      <figure class="about__photo"><img :src="img('editorial', 900, 1100)" alt="Retrato de Scarlett Córdova" width="900" height="1100" loading="lazy" /></figure>
      <div class="about__copy">
        <p class="kicker kicker--lime">Fuerza con ciencia</p>
        <h2 id="about-title" class="display display--md">Soy<br /><span>Scarlett.</span></h2>
        <p>Organizo tus rutinas, la progresión de cargas y la técnica de cada ejercicio, para que sepas qué entrenar y cómo avanzar desde tu nivel.</p>
        <ul class="socials" aria-label="Scarlett en redes">
          <li v-for="s in SOCIALS" :key="s.name">
            <a :href="s.url" class="social" target="_blank" rel="noopener noreferrer">
              <i :class="['fa-brands', s.icon]" aria-hidden="true" />
              <span class="social__text">
                <strong>{{ s.followers }}</strong>
                <span>Seguidores en {{ s.name }}</span>
              </span>
              <span class="social__go" aria-hidden="true">↗</span>
            </a>
          </li>
        </ul>
      </div>
    </section>

    <!-- Certificaciones -->
    <section id="certificaciones" class="band certs" aria-labelledby="certs-title">
      <div class="wrap">
        <p class="kicker kicker--lime">Formación con aval</p>
        <h2 id="certs-title" class="display display--md">Totalmente<br /><span>certificada.</span></h2>
        <p class="band__lead">Tu plan lo arma una entrenadora que estudió para hacerlo. Estas son sus certificaciones: puedes ver cada original y visitar la entidad que la emitió.</p>
        <ul class="certs__stats" aria-label="Resumen de formación">
          <li><strong>5</strong> certificaciones</li>
          <li><strong>+160 h</strong> de formación</li>
          <li><strong>3</strong> entidades internacionales</li>
        </ul>
        <ul class="certs__list">
          <li v-for="c in CERTS" :key="c.file" class="reveal">
            <article class="cred" :aria-labelledby="`cred-${c.file}`">
              <header class="cred__head">
                <span class="cred__seal" aria-hidden="true">{{ c.seal }}</span>
                <p class="cred__org">{{ c.org }}<span>{{ c.where }}</span></p>
                <span class="cred__badge"><i class="fa-solid fa-circle-check" aria-hidden="true" /> {{ c.badge }}</span>
              </header>
              <h3 :id="`cred-${c.file}`" class="cred__title">{{ c.title }}</h3>
              <p class="cred__to">Otorgado a <strong>Scarlett Córdova Ortiz</strong></p>
              <dl class="cred__meta">
                <div v-for="[k, v] in c.meta" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></div>
              </dl>
              <footer class="cred__actions">
                <button type="button" class="cred__view" @click="openCert(c)">
                  <img :src="`/certificaciones/${c.file}.webp`" alt="" width="1280" height="960" loading="lazy" />
                  Ver certificado
                </button>
                <a v-if="c.url" :href="c.url" class="cred__link" target="_blank" rel="noopener noreferrer">{{ c.site }} <span aria-hidden="true">↗</span></a>
              </footer>
            </article>
          </li>
        </ul>
        <RouterLink :to="{ name: 'coaching' }" class="pill pill--wine">Entrenar con Scarlett <span aria-hidden="true">↘</span></RouterLink>
      </div>
      <dialog ref="viewer" v-bind="{ closedby: 'any' }" class="viewer" aria-labelledby="viewer-title" @click.self="closeViewer" @cancel.prevent="closeViewer">
        <figure class="viewer__card">
          <img :src="`/certificaciones/${current.file}.webp`" :alt="`Certificado original: ${current.title}, emitido por ${current.org}`" width="1280" height="960" />
          <figcaption>
            <p class="cred__org">{{ current.org }}<span>{{ current.where }}</span></p>
            <h3 id="viewer-title">{{ current.title }}</h3>
            <div class="viewer__actions">
              <a :href="`/certificaciones/${current.file}.webp`" class="cred__link" target="_blank" rel="noopener">Tamaño completo <span aria-hidden="true">↗</span></a>
              <a v-if="current.url" :href="current.url" class="cred__link" target="_blank" rel="noopener noreferrer">{{ current.site }} <span aria-hidden="true">↗</span></a>
              <button type="button" class="viewer__close" autofocus @click="closeViewer">Cerrar</button>
            </div>
          </figcaption>
        </figure>
      </dialog>
    </section>

    <!-- Preguntas -->
    <section id="preguntas" class="band band--light" aria-labelledby="faq-title">
      <div class="wrap wrap--narrow">
        <h2 id="faq-title" class="display display--md">Preguntas<br /><span>frecuentes.</span></h2>
        <div class="faq">
          <details v-for="f in FAQS" :key="f.q" name="faq">
            <summary @click="smoothToggle">{{ f.q }}<span aria-hidden="true">+</span></summary>
            <p>{{ f.a }}</p>
          </details>
        </div>
      </div>
    </section>

    <!-- Cierre -->
    <section ref="finalCta" class="closing" aria-labelledby="closing-title">
      <img :src="img('heroine', 1600, 1000)" alt="" width="1600" height="1000" loading="lazy" />
      <div class="closing__copy">
        <h2 id="closing-title" class="display">Empieza<br /><span>por ti.</span></h2>
        <RouterLink :to="{ name: 'coaching' }" class="pill">Quiero mi asesoría <span aria-hidden="true">↘</span></RouterLink>
      </div>
    </section>

    <!-- Barra de compra -->
    <div class="bar" :class="{ 'is-visible': showBar }" :inert="!showBar">
      <p class="bar__price">
        <span>{{ annualIsPresale ? 'Anual VIP · preventa' : 'Asesoría desde' }}</span>
        <strong>{{ annualIsPresale ? money(price.annual) : money(price.monthly) }}</strong>
      </p>
      <RouterLink :to="{ name: 'coaching' }" class="pill pill--sm">Empezar <span aria-hidden="true">↘</span></RouterLink>
    </div>
  </div>
</template>

<style scoped lang="scss">
$ink: $lpb-vino;
$orange: $lpb-green; // vino
$lime: $lpb-gold; // aqua
$paper: $lpb-paper;
$display: 'Montserrat', $font-sans;

.home {
  background: $ink;
  color: $paper;
  font-family: $font-sans;
  padding-top: var(--header-h);
  p { line-height: 1.6; margin: 0; }
  h3 { margin: 0; }
}

.wrap { width: min(1200px, 100% - 32px); margin-inline: auto; }
.wrap--narrow { width: min(820px, 100% - 32px); }

.kicker { font-family: $display; font-weight: 800; font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; color: rgba($paper, .75); }
.kicker--lime { color: $lime; }

.display {
  font-family: $display; font-weight: 900; text-transform: uppercase; letter-spacing: -.045em; line-height: 1; margin: 0;
  font-size: clamp(3rem, 12.5vw, 6rem); text-wrap: balance;
  span { @include aurora-text; }
}
.display--md { font-size: clamp(2.3rem, 9vw, 4.4rem); margin-bottom: 2rem; }

.pill {
  display: inline-flex; align-items: center; justify-content: center; gap: .75rem;
  min-height: 56px; padding: 1rem 1.75rem; border-radius: 999px;
  background: $lpb-aqua; color: $ink; font-family: $display; font-weight: 800; font-size: .88rem; letter-spacing: .04em; text-transform: uppercase; text-decoration: none;
  box-shadow: 0 14px 34px -14px rgba($lpb-aqua, .55);
  transition: transform .2s ease, background .2s ease;
  &:hover { background: $lpb-white; transform: translateY(-2px); }
  &:focus-visible { outline: 3px solid $lime; outline-offset: 3px; }
}
.pill--wine { background: $orange; color: $lpb-white; box-shadow: 0 14px 34px -14px rgba($orange, .7); &:hover { background: $lpb-vino-light; } &:focus-visible { outline-color: $orange; } }
.pill--ghost { background: transparent; color: $paper; box-shadow: inset 0 0 0 1.5px rgba($paper, .5); &:hover { background: rgba($paper, .08); } }
.pill--dark { background: $ink; color: $paper; box-shadow: none; &:hover { background: $lpb-green-dark; } }
.pill--sm { min-height: 48px; padding: .75rem 1.25rem; font-size: .78rem; white-space: nowrap; flex-shrink: 0; }
.text-cta { display: inline-flex; gap: .5rem; margin-top: 2rem; font-weight: 700; color: inherit; text-decoration: underline; text-underline-offset: 4px; &:hover { color: $lpb-aqua; } }

/* Hero */
.hero {
  position: relative; overflow: hidden;
  display: flex; flex-direction: column; gap: 2rem;
  padding: 2.5rem 16px 3.5rem;
  @include hero-crema;
  &__copy { display: flex; flex-direction: column; gap: 1rem; .kicker + .kicker { margin-top: -.5rem; } }
  &__lead { font-size: clamp(1.05rem, 3.8vw, 1.35rem); font-weight: 600; max-width: 34ch; }
  &__actions { display: flex; flex-wrap: wrap; gap: .75rem; margin-top: .5rem; > .pill { flex: 1 1 auto; } }
  &__note { font-size: .9rem; color: rgba($ink, .8); strong { color: $ink; } s { opacity: .6; } }
  &__photo {
    position: relative; margin: 0; align-self: center; width: min(100%, 460px);
    img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 999px 999px 28px 28px; }
  }
}
.blob {
  position: absolute; top: 6%; right: -4%;
  width: 7.5rem; height: 7.5rem; border-radius: 58% 42% 55% 45% / 50% 55% 45% 50%;
  background: $lpb-cafe; color: $lpb-aqua; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  transform: rotate(-10deg); box-shadow: 0 12px 30px -12px rgba($lpb-cafe, .6);
  strong { font-family: $display; font-weight: 900; font-size: 1.9rem; line-height: 1; letter-spacing: -.04em; }
  span { font-family: $display; font-weight: 800; font-size: .6rem; text-transform: uppercase; letter-spacing: .08em; line-height: 1.2; margin-top: .2rem; }
}

/* Luz aqua y celeste que se mueve despacio sobre la crema. Solo transform: no repinta. */
.hero { isolation: isolate; }
@media (prefers-reduced-motion: no-preference) {
  .hero::before {
    content: ''; position: absolute; inset: -25%; z-index: -1; pointer-events: none;
    background:
      radial-gradient(35% 28% at 30% 25%, rgba($lpb-aqua, .22), transparent 70%),
      radial-gradient(30% 25% at 72% 35%, rgba($lpb-celeste, .25), transparent 70%);
    animation: aurora-drift 18s ease-in-out infinite alternate;
  }
  @keyframes aurora-drift { to { transform: translate3d(8%, 5%, 0) rotate(8deg) scale(1.1); } }
}

/* Certificaciones: crema, entre la noche de "Soy Scarlett" y el aqua de preguntas. */
.certs { background: $lpb-crema; color: $ink;
  .kicker { color: rgba($ink, .6); } .kicker--lime { color: $orange; }
  .display span { background: none; -webkit-text-fill-color: currentColor; color: $lpb-amber; }
  &__stats { list-style: none; padding: 0; margin: 0 0 2rem; display: flex; flex-wrap: wrap; gap: .5rem;
    li { padding: .55rem 1rem; border-radius: 999px; background: $lpb-white; box-shadow: inset 0 0 0 1px rgba($ink, .08); font-size: .88rem; color: rgba($ink, .8); }
    strong { font-family: $display; font-weight: 900; color: $ink; } }
  &__list { list-style: none; padding: 0; margin: 0 0 2.5rem; display: flex; flex-direction: column; gap: 1rem;
    li { min-width: 0; } }
}
.cred {
  position: relative; height: 100%; display: flex; flex-direction: column; gap: .9rem;
  padding: 1.4rem 1.25rem 1.25rem; border-radius: 24px; overflow: hidden;
  background:
    radial-gradient(120% 60% at 100% 0%, rgba($lpb-aqua, .16), transparent 60%),
    radial-gradient(90% 50% at 0% 0%, rgba($lpb-celeste, .22), transparent 60%),
    $lpb-white;
  box-shadow: inset 0 0 0 1px rgba($ink, .07), 0 24px 44px -30px rgba($ink, .5);
  transition: transform .4s $ease-soft, box-shadow .3s ease;
  // Filete doble, como el borde de un diploma.
  &::before { content: ''; position: absolute; inset: 6px; border-radius: 19px; border: 1px solid rgba($lpb-cafe-medio, .18); pointer-events: none; }
  &__head { display: flex; align-items: center; gap: .8rem; }
  &__seal {
    flex-shrink: 0; width: 3.4rem; height: 3.4rem; border-radius: 50%; display: grid; place-items: center;
    font-family: $display; font-weight: 900; font-size: .78rem; letter-spacing: .02em; color: $lpb-aqua;
    background: radial-gradient(circle at 30% 25%, $lpb-cafe-medio, $lpb-cafe 70%);
    box-shadow: 0 0 0 3px $lpb-white, 0 0 0 5px rgba($lpb-aqua, .9), 0 10px 18px -8px rgba($ink, .6);
  }
  &__org { margin: 0; flex: 1; min-width: 0; font-size: .74rem; font-weight: 700; line-height: 1.3; color: rgba($ink, .78);
    span { display: block; margin-top: .15rem; font-weight: 800; font-size: .66rem; letter-spacing: .14em; text-transform: uppercase; color: $lpb-cafe-medio; } }
  &__badge { flex-shrink: 0; align-self: flex-start; display: inline-flex; align-items: center; gap: .35rem; padding: .3rem .6rem; border-radius: 999px;
    font-size: .7rem; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; color: $ink; background: rgba($lpb-aqua, .35); }
  &__title { font-family: $display; font-weight: 900; font-size: 1.3rem; line-height: 1.1; letter-spacing: -.02em; text-wrap: balance; }
  &__to { font-size: .86rem; color: rgba($ink, .72); strong { color: $ink; } }
  &__meta { margin: 0; display: flex; flex-wrap: wrap; gap: .5rem 1.4rem; padding-top: .9rem; border-top: 1px dashed rgba($ink, .18);
    dt { font-size: .64rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: rgba($ink, .55); }
    dd { margin: .15rem 0 0; font-family: $display; font-weight: 800; font-size: .92rem; font-variant-numeric: tabular-nums; } }
  &__actions { margin-top: auto; display: flex; flex-wrap: wrap; align-items: center; gap: .6rem 1rem; }
  &__view {
    display: inline-flex; align-items: center; gap: .65rem; min-height: 48px; padding: .3rem 1rem .3rem .3rem; border: 0; border-radius: 999px; cursor: pointer;
    font: inherit; font-family: $display; font-weight: 800; font-size: .8rem; text-transform: uppercase; letter-spacing: .04em;
    color: $lpb-crema; background: $lpb-cafe; transition: background .3s ease, transform .3s $ease-soft;
    img { width: 52px; height: 40px; object-fit: cover; border-radius: 999px; }
    &:hover { background: $lpb-vino-light; }
    &:active { transform: scale(.97); }
  }
  &__link { display: inline-flex; align-items: center; gap: .3rem; min-height: 44px; font-size: .86rem; font-weight: 700; color: $ink;
    text-decoration: underline; text-decoration-color: rgba($lpb-aqua, .9); text-decoration-thickness: 2px; text-underline-offset: 4px;
    &:hover { text-decoration-color: $ink; } }
  &__view:focus-visible, &__link:focus-visible { outline: 3px solid $ink; outline-offset: 3px; }
}
@media (hover: hover) { .cred:hover { transform: translateY(-4px); box-shadow: inset 0 0 0 1px rgba($ink, .07), 0 32px 54px -30px rgba($ink, .6); } }
@media (min-width: 720px) { .certs__list { flex-direction: row; flex-wrap: wrap; justify-content: center; li { flex: 0 0 calc((100% - 1rem) / 2); } } }
@media (min-width: 1100px) { .certs__list li { flex-basis: calc((100% - 2rem) / 3); } }

/* Visor del original */
.viewer {
  position: fixed; inset: 0; margin: auto; height: fit-content; max-height: calc(100dvh - 32px);
  width: min(960px, calc(100% - 24px)); max-width: none; border: 0; padding: 0; background: transparent; overflow: auto; overscroll-behavior: contain;
  opacity: 0;
  transition-property: opacity, transform, display, overlay; transition-duration: $dur-exit; transition-timing-function: $ease-exit; transition-behavior: allow-discrete;
  @media (prefers-reduced-motion: no-preference) { transform: translateY(2rem) scale(.98); }
  &::backdrop { background: rgba($lpb-cafe, 0); overflow: hidden; overscroll-behavior: contain;
    transition-property: background-color, display, overlay; transition-duration: $dur-exit; transition-behavior: allow-discrete; }
  &__card { margin: 0; border-radius: 24px; overflow: hidden; background: $lpb-crema; color: $ink;
    img { display: block; width: 100%; height: auto; max-height: 70dvh; object-fit: contain; background: $lpb-cafe; }
    figcaption { padding: 1.1rem 1.25rem 1.25rem; display: flex; flex-direction: column; gap: .4rem; }
    h3 { font-family: $display; font-weight: 900; font-size: 1.2rem; line-height: 1.15; } }
  &__actions { display: flex; flex-wrap: wrap; align-items: center; gap: .25rem 1.2rem; }
  &__close { margin-left: auto; min-height: 44px; padding: 0 1.3rem; border: 0; border-radius: 999px; cursor: pointer;
    font: inherit; font-weight: 800; color: $lpb-crema; background: $lpb-cafe;
    &:focus-visible { outline: 3px solid $ink; outline-offset: 3px; } }
}
.viewer[open]:where(:not([data-closing])) {
  opacity: 1; transition-duration: $dur-enter; transition-timing-function: $ease-soft;
  @starting-style { opacity: 0; }
  @media (prefers-reduced-motion: no-preference) { transform: none; @starting-style { transform: translateY(2rem) scale(.98); } }
  &::backdrop { background: rgba($lpb-cafe, .82); transition-duration: $dur-enter; @starting-style { background: rgba($lpb-cafe, 0); } }
}
@media (prefers-reduced-motion: reduce) { .cred, .cred__view { transition: none; } .cred:hover { transform: none; } }

/* Bandas */
.band { padding-block: clamp(4rem, 10vw, 7rem); }
.band--light .display span { background: none; -webkit-text-fill-color: currentColor; color: $lpb-amber; }
.ebook h3 span { color: $lpb-aqua; }
.band--light { background: $lpb-aqua; color: $ink; .kicker { color: rgba($ink, .6); } .kicker--lime { color: $orange; } }
.band__lead { margin: -1rem 0 2rem; color: rgba($ink, .7); max-width: 50ch; }

.answers { list-style: none; padding: 0; margin: 0 0 2.5rem; display: flex; flex-direction: column; gap: .75rem; }
.answer {
  display: flex; gap: 1rem; align-items: flex-start; background: $lpb-crema; border-radius: 22px; padding: 1.25rem;
  &__n { flex-shrink: 0; width: 2.5rem; height: 2.5rem; border-radius: 50%; background: $ink; color: $lime; font-family: $display; font-weight: 900; display: grid; place-items: center; }
  h3 { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.05rem; margin-bottom: .2rem; }
  p { color: rgba($ink, .72); font-size: .95rem; }
}
.plan__locked { margin-top: auto; font-size: .82rem; font-weight: 700; color: rgba($ink, .72) !important; }
.plan__save { font-weight: 700; color: $lime !important; }
.ebook {
  display: flex; flex-direction: column; gap: 1.25rem; margin-top: 3rem; background: $ink; color: $paper; border-radius: 28px; padding: 1.25rem;
  img { width: 100%; aspect-ratio: 16 / 10; border-radius: 20px; object-fit: cover; object-position: center 25%; }
  h3 { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.1rem; margin: .35rem 0; }
  p:not(.kicker) { color: rgba($paper, .78); font-size: .92rem; }
  .text-cta { margin-top: .5rem; width: fit-content; }
}

.pillars { display: flex; flex-direction: column; gap: 1rem; }
.pillar {
  background: rgba($paper, .05); border-radius: 24px; padding: 1.5rem;
  &__n { font-family: $display; font-weight: 900; color: $lpb-aqua; font-size: 1rem; }
  h3 { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.35rem; margin: .5rem 0; }
  p { color: rgba($paper, .75); }
}

.plans { display: flex; flex-direction: column; gap: 1rem; }
.plan {
  display: flex; flex-direction: column; gap: .75rem; background: $lpb-crema; border-radius: 28px; padding: 1.75rem;
  &:nth-child(2) { background: $lpb-celeste; }
  h3 { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.4rem; }
  p { color: rgba($ink, .75); }
  &__price { font-family: $display; font-weight: 900; font-size: 2.6rem; letter-spacing: -.03em; color: $ink !important; small { font-family: $font-sans; font-weight: 500; font-size: .9rem; } s { font-size: .5em; opacity: .5; } }
  .pill { margin-top: auto; align-self: stretch; }
  &--vip { @include aurora; color: $paper; p { color: rgba($paper, .8); } .plan__price { color: $paper !important; } }
  &__badge { align-self: flex-start; background: $lpb-celeste; color: $lpb-ink !important; font-family: $display; font-weight: 800; font-size: .7rem; text-transform: uppercase; letter-spacing: .08em; padding: .35rem .75rem; border-radius: 999px; }
}

.steps { list-style: none; padding: 0; margin: 0 0 2.5rem; display: flex; flex-direction: column; gap: 1.5rem; }
.step {
  display: flex; gap: 1rem; align-items: flex-start;
  &__n { flex-shrink: 0; width: 3rem; height: 3rem; border-radius: 50%; background: $lime; color: $ink; font-family: $display; font-weight: 900; font-size: 1.3rem; display: grid; place-items: center; }
  h3 { font-family: $display; font-weight: 900; text-transform: uppercase; font-size: 1.2rem; margin-bottom: .25rem; }
  p { color: rgba($paper, .75); }
}

.about {
  display: flex; flex-direction: column; @include aurora;
  &__photo { margin: 0; img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; } }
  &__copy { padding: 3rem 16px 4rem; display: flex; flex-direction: column; gap: 1rem; > p:not(.kicker) { color: rgba($paper, .85); max-width: 46ch; font-size: 1.05rem; } .display--md { margin-bottom: .5rem; } .text-cta { margin-top: .5rem; } }
}
.socials { list-style: none; padding: 0; margin: 1rem 0 0; display: flex; flex-direction: column; gap: .75rem;
  li { flex: 1 1 0; } }
.social {
  display: flex; align-items: center; gap: .9rem; min-height: 76px; padding: .9rem 1.1rem; border-radius: 22px;
  background: rgba($paper, .06); box-shadow: inset 0 0 0 1px rgba($paper, .1); color: $paper; text-decoration: none;
  transition: background .3s ease, box-shadow .3s ease, transform .35s $ease-soft;
  i { flex-shrink: 0; width: 2.9rem; height: 2.9rem; border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 1.45rem; color: $lime; background: rgba($lime, .14); }
  &__text { display: flex; flex-direction: column; gap: .15rem; line-height: 1.1;
    strong { font-family: $display; font-weight: 900; font-size: 1.75rem; letter-spacing: -.02em; color: $lime; }
    span { font-size: .82rem; color: rgba($paper, .75); } }
  &__go { margin-left: auto; font-size: 1.1rem; color: rgba($paper, .6); transition: translate .35s $ease-soft, color .3s ease; }
  &:hover { background: rgba($paper, .1); box-shadow: inset 0 0 0 1px rgba($lime, .45);
    .social__go { color: $lime; translate: 2px -2px; } }
  &:active { transform: scale(.98); }
  &:focus-visible { outline: 3px solid $lime; outline-offset: 3px; }
}
@media (hover: hover) { .social:hover { transform: translateY(-2px); } }
@media (min-width: 480px) { .socials { flex-direction: row; } }
@media (prefers-reduced-motion: reduce) { .social, .social__go { transition: none; } .social:hover, .social:active { transform: none; } }

.faq { display: flex; flex-direction: column; gap: .75rem;
  details { background: $lpb-celeste; border-radius: 20px; padding: 0 1.25rem; }
  summary { cursor: pointer; list-style: none; display: flex; justify-content: space-between; align-items: center; gap: 1rem; min-height: 64px; font-weight: 700; font-size: 1rem;
    &::-webkit-details-marker { display: none; } span { font-size: 1.5rem; color: $orange; transition: rotate .35s $ease-soft; } }
  details[open]:not([data-closing]) summary span { rotate: 45deg; }
  details p { padding-bottom: 1.25rem; color: rgba($ink, .75); } }

.closing {
  position: relative; isolation: isolate; overflow: hidden; min-height: 70svh; display: flex; align-items: flex-end;
  img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 25%; z-index: -2; }
  &::after { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(0deg, rgba($ink, .95) 15%, rgba($ink, .2) 70%); }
  &__copy { padding: 3rem 16px calc(3rem + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 1.5rem; align-items: flex-start; }
}

/* Barra fija de compra */
.bar {
  position: fixed; inset: auto 0 0; z-index: 900;
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: .75rem 16px calc(.75rem + env(safe-area-inset-bottom));
  background: rgba($ink, .96); backdrop-filter: blur(10px);
  translate: 0 110%; transition: translate .3s ease;
  &.is-visible { translate: 0 0; }
  &__price { display: flex; flex-direction: column; line-height: 1.2;
    span { font-family: $display; font-weight: 800; font-size: .65rem; text-transform: uppercase; letter-spacing: .1em; color: $lime; }
    strong { font-family: $display; font-weight: 900; font-size: 1.6rem; } }
}

/* Entrada al hacer scroll: decorativa, solo donde el navegador la soporta. */
@media (prefers-reduced-motion: no-preference) {
  @supports ((animation-timeline: view()) and (animation-range: entry)) {
    @keyframes rise { from { opacity: 0; transform: translateY(28px); } }
    .reveal { animation: rise auto ease-out backwards; animation-timeline: view(); animation-range: entry 0% entry 60%; }
  }
}
@media (prefers-reduced-motion: reduce) { .pill, .bar { transition: none; } }

/* Tablet y escritorio */
@media (min-width: 760px) {
  .plans { flex-direction: row; align-items: stretch; > * { flex: 1 1 0; } }
  .answers { flex-direction: row; flex-wrap: wrap; > * { flex: 1 1 calc(50% - .75rem); } }
  .ebook { flex-direction: row; align-items: center; img { width: 10rem; height: 10rem; aspect-ratio: auto; flex-shrink: 0; } }
  .pillars { flex-direction: row; flex-wrap: wrap; > * { flex: 1 1 calc(50% - 1rem); } }
  .bar { padding-inline: max(16px, calc((100% - 1200px) / 2)); }
}
@media (min-width: 1000px) {
  .hero { flex-direction: row; align-items: center; justify-content: space-between; min-height: calc(100svh - var(--header-h)); padding: 3rem max(16px, calc((100% - 1200px) / 2)); gap: 3rem;
    &__copy { flex: 1 1 55%; } &__photo { flex: 0 1 420px; } &__actions > .pill { flex: 0 0 auto; } }
  .pillars > * { flex-basis: calc(25% - 1rem); }
  .steps { flex-direction: row; > * { flex: 1 1 0; } }
  .about { flex-direction: row; align-items: center;
    &__photo { flex: 0 0 45%; img { aspect-ratio: auto; height: 100svh; max-height: 860px; } } &__copy { flex: 1; padding: 4rem max(16px, 6vw); } }
  .closing__copy { padding-inline: max(16px, calc((100% - 1200px) / 2)); padding-bottom: 5rem; }
}
</style>
