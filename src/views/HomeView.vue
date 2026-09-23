<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { usePhotoScrollMotion } from '@/composables/usePhotoScrollMotion'
import { useCloudinary } from '@/composables/useCloudinary'
import { METHOD_SK, METHOD_FAQ, SCARLETT_TRANSFORMATION, buildMethodEnrollmentUrl, INSTAGRAM_URL } from '@/config/site'
import PhotoMotionStory from '@/components/home/PhotoMotionStory.vue'
import TransformationSection from '@/components/home/TransformationSection.vue'

const { scarlett } = useCloudinary()
const root = ref<HTMLElement | null>(null)
usePhotoScrollMotion(root)
let observer: IntersectionObserver | undefined
const photo = (key: Parameters<typeof scarlett>[0], w = 1000) => scarlett(key, { w })
const faqs = METHOD_FAQ
onMounted(() => {
  if (typeof fbq !== 'undefined') fbq('track', 'ViewContent', { content_name: 'Método SK — Home', content_type: 'product_group' })
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible')
      observer?.unobserve(entry.target)
    }
  }), { threshold: 0.08 })
  root.value?.querySelectorAll<HTMLElement>('[data-enter]').forEach(el => {
    el.classList.add('will-enter')
    observer?.observe(el)
  })
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="root" class="editorial-home">
    <PhotoMotionStory />
    <TransformationSection v-if="SCARLETT_TRANSFORMATION.beforeSrc && SCARLETT_TRANSFORMATION.afterSrc"
      :before-src="SCARLETT_TRANSFORMATION.beforeSrc" :after-src="SCARLETT_TRANSFORMATION.afterSrc" />

    <section id="productos" class="section-wrap paths" aria-labelledby="paths-title">
      <header class="section-heading" data-enter>
        <p class="overline">01 / Elige tu reto</p>
        <h2 id="paths-title">Dos caminos.<br />El mismo método.</h2>
        <p>3 meses de entrenamiento y nutrición. Tú eliges el objetivo.</p>
      </header>
      <div class="paths__grid">
        <a v-for="challenge in METHOD_SK.challenges" :key="challenge.id" href="#precio" class="path" data-enter>
          <div class="path__image" data-photo-motion><img :src="photo(challenge.photo)" :alt="challenge.name + ' · Entrenamiento con Scarlett Córdova'" width="1000" height="1200" loading="lazy" /><span class="photo-progress" aria-hidden="true" /></div>
          <div class="path__caption"><div><p class="overline">{{ challenge.goal }}</p><h3>{{ challenge.name }}</h3></div><span class="round-arrow" aria-hidden="true">↗</span></div>
          <p>{{ challenge.description }}</p>
          <p>{{ challenge.forWho }}</p>
        </a>
      </div>
    </section>

    <section id="reto" class="feature" aria-labelledby="reto-title">
      <div class="feature__photo" data-photo-motion><img :src="photo('editorial', 1200)" alt="Scarlett Córdova, entrenamiento del Método SK" loading="lazy" width="1200" height="1800" /><span class="photo-progress" aria-hidden="true" /></div>
      <div class="feature__copy" data-enter>
        <p class="overline">02 / Un plan completo</p>
        <h2 id="reto-title">Tu cuerpo cambia.<br />Con <em>método.</em></h2>
        <p>Entrenamiento y nutrición organizados desde el primer día, con progresión mes a mes y opciones para tu nivel.</p>
        <dl class="facts"><div><dt>Duración</dt><dd>{{ METHOD_SK.accessMonths }} meses</dd></div><div><dt>Tu espacio</dt><dd>Casa o gimnasio</dd></div><div><dt>Tu nivel</dt><dd>Principiante, intermedio o avanzado</dd></div></dl>
        <a href="#incluye" class="text-link">Ver qué incluye <span aria-hidden="true">↓</span></a>
      </div>
    </section>

    <section id="incluye" class="section-wrap includes" aria-labelledby="includes-title">
      <header class="section-heading" data-enter><p class="overline">03 / Todo conectado</p><h2 id="includes-title">El plan.<br />Y las herramientas.</h2></header>
      <div class="includes__grid"><article v-for="(item, index) in METHOD_SK.includes" :key="item.title" data-enter><span class="overline">0{{ index + 1 }}</span><h3>{{ item.title }}</h3><p>{{ item.text }}</p></article></div>
    </section>

    <section id="nutricion" class="nutrition section-wrap" aria-labelledby="nutrition-title">
      <div class="nutrition__copy" data-enter>
        <p class="overline">04 / Nutrición para tu objetivo</p>
        <h2 id="nutrition-title">Aprende a nutrir<br />tu <em>proceso.</em></h2>
        <p>12 semanas de alimentación orientada a tu objetivo: pérdida de grasa o ganancia de masa muscular.</p>
        <p>El plan de nutrición, desarrollado por Karen López, incluye porciones, opciones prácticas, recomendaciones de suplementación y una masterclass cada mes.</p>
        <a href="#precio" class="text-link">Conoce el plan completo <span aria-hidden="true">↗</span></a>
      </div>
      <figure class="nutrition__visual" data-photo-motion><img :src="photo('warm', 900)" alt="Scarlett Córdova, Método SK" width="900" height="1350" loading="lazy" /><span class="photo-progress" aria-hidden="true" /></figure>
    </section>

    <section class="section-wrap stages" aria-labelledby="stages-title">
      <header class="section-heading" data-enter><p class="overline">05 / Paso a paso</p><h2 id="stages-title">Tres meses.<br />Una dirección.</h2></header>
      <div class="stages__grid"><article v-for="stage in METHOD_SK.stages" :key="stage.month" data-enter><p class="overline">Mes {{ stage.month }}</p><h3>{{ stage.title }}</h3><p>{{ stage.text }}</p></article></div>
    </section>

    <section id="scarlett" class="about section-wrap" aria-labelledby="about-title">
      <figure class="about__photo" data-photo-motion><img :src="photo('portrait', 900)" alt="Retrato de Scarlett Córdova" width="900" height="1350" loading="lazy" /><span class="photo-progress" aria-hidden="true" /></figure>
      <div class="about__copy" data-enter>
        <p class="overline">06 / Sobre Scarlett</p>
        <h2 id="about-title">Entrena<br /><em>conmigo.</em></h2>
        <p>Soy <strong>Scarlett Córdova</strong>. En el Método SK organizo tus rutinas, la progresión de cargas y la técnica de cada ejercicio.</p>
        <p>Un plan de tres meses con opciones para casa y gimnasio, pensado para que sepas qué entrenar y cómo avanzar desde tu nivel.</p>
        <a :href="INSTAGRAM_URL" class="text-link" target="_blank" rel="noopener noreferrer">Sígueme en Instagram ↗</a>
      </div>
    </section>

    <section id="tienda" class="store section-wrap" aria-labelledby="store-title">
      <div data-enter><p class="overline">La tienda de Scarlett</p><h2 id="store-title">Lo que usa.<br />En un solo lugar.</h2><p>Equipo para entrenar, accesorios de cocina y favoritos del día a día.</p></div>
      <div class="store__action" data-enter><a :href="METHOD_SK.storeUrl" class="text-link" target="_blank" rel="noopener noreferrer sponsored">Explorar su tienda en Amazon ↗</a><small>Scarlett recibe una comisión por las compras realizadas desde su tienda, sin costo adicional para ti.</small></div>
    </section>

    <section id="precio" class="enrollment section-wrap" aria-labelledby="price-title">
      <div data-enter><p class="overline">07 / Inscripciones abiertas</p><h2 id="price-title">Tu próximo<br /><em>comienzo.</em></h2><p>Elige SK Recomposición o SK Volumen.<br />Los 3 meses completos, con entrenamiento y nutrición.</p></div>
      <div class="enrollment__card" data-enter><p class="overline">Un solo pago · USD</p><p class="enrollment__price">${{ METHOD_SK.price }}</p><p>Por los {{ METHOD_SK.accessMonths }} meses completos.</p><a :href="buildMethodEnrollmentUrl('home-precio')" class="solid-link" target="_blank" rel="noopener noreferrer">Elegir mi reto e inscribirme <span aria-hidden="true">↗</span></a><small>Pago en metodosk.ec con PayPhone.<br />Visa · Mastercard · Diners · Discover</small></div>
    </section>

    <section id="preguntas" class="questions section-wrap" aria-labelledby="questions-title">
      <header data-enter><p class="overline">08 / Resolvamos tus dudas</p><h2 id="questions-title">Antes de empezar.</h2></header>
      <div class="questions__list" data-enter><details v-for="item in faqs" :key="item.q"><summary>{{ item.q }}<span aria-hidden="true">+</span></summary><p>{{ item.a }}</p></details></div>
    </section>
    <section class="closing" data-enter><p class="overline">3 meses. Tu constancia. Un método.</p><h2>Empieza <em>por ti.</em></h2><a href="#precio" class="solid-link">Quiero mi cupo <span aria-hidden="true">↗</span></a></section>
  </div>
</template>

<style scoped lang="scss" src="@/styles/editorial-home.scss"></style>
