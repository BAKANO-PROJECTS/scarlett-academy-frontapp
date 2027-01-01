<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap } from 'gsap'
import type { RoutineSession } from '@/services/coachingService'

const props = defineProps<{
  goal?: string
  level?: string
  place?: string
  session?: RoutineSession
  mailNotice: string
}>()
const panel = ref<HTMLElement>()
const phase = ref(0)
const room = computed(() => props.place === 'gym' ? 'En el gym' : 'En casa')
const steps = computed(() => [
  { title: 'Elegimos tus ejercicios', value: props.goal + ' · ' + room.value, icon: 'fa-dumbbell' },
  { title: 'Adaptamos las series a tu nivel', value: props.level, icon: 'fa-chart-simple' },
  { title: 'Preparamos tu correo', value: props.mailNotice || 'Tu rutina y el enlace a tu primera clase', icon: 'fa-envelope' },
])
const current = computed(() => props.session ? phase.value : Math.min(phase.value, 1))
let animation: gsap.core.Timeline | undefined
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    phase.value = 2
    return
  }
  animation = gsap.timeline({ defaults: { ease: 'power2.out' } })
    .from(panel.value!.querySelectorAll('li'), { opacity: 0, y: 12, duration: .45, stagger: .18 })
    .call(() => { phase.value = 1 }, [], .85)
    .call(() => { phase.value = 2 }, [], 1.85)
})
onBeforeUnmount(() => animation?.kill())
</script>

<template>
  <section ref="panel" class="preparing" aria-live="polite">
    <div class="movement" aria-hidden="true">
      <i class="fa-solid" :class="steps[current]?.icon"></i>
    </div>
    <h1>{{ session && current === 2 ? 'Tu rutina está lista.' : 'Armamos tu rutina.' }}</h1>
    <ol>
      <li v-for="(item, i) in steps" :key="item.title" :class="{ active: current === i, ready: current > i }">
        <i aria-hidden="true" class="fa-solid" :class="current > i ? 'fa-check' : item.icon"></i>
        <div>
          <strong>{{ item.title }}</strong>
          <span>{{ item.value }}</span>
        </div>
      </li>
    </ol>
  </section>
</template>

<style scoped lang="scss">
.preparing { max-width: 510px; margin-inline: auto; text-align: center; }
.movement {
  position: relative;
  display: grid;
  place-items: center;
  margin: .5rem auto 1.5rem;
  width: 86px;
  height: 86px;
  border-radius: 50%;
  color: $letts-cacao;
  background: $letts-piel;
  font-size: 1.8rem;
  &::before {
    content: '';
    position: absolute;
    inset: -7px;
    border-radius: 50%;
    border: 3px solid $letts-piel;
    border-top-color: $letts-canela;
    border-right-color: $letts-cacao;
  }
}
h1 { font: 800 clamp(2rem, 4.4vw, 3.3rem)/1.06 $font-sans; letter-spacing: -.055em; }
ol { display: grid; gap: .7rem; margin-top: 1.5rem; padding: 0; }
li {
  align-items: center;
  display: flex;
  gap: .85rem;
  text-align: left;
  padding: 1rem;
  border-radius: 1rem;
  border: 1px solid $letts-piel;
  background: #fff;
  i { display: grid; place-items: center; border-radius: 50%; flex: 0 0 2.5rem; height: 2.5rem; background: $letts-piel; color: $letts-cacao; }
  span { display: block; font-size: .88rem; margin-top: .25rem; }
  &.active { background: $letts-cacao; color: white; }
  &.ready { background: $letts-piel; i { background: white; } }
}
@media (prefers-reduced-motion: no-preference) {
  .movement::before { animation: orbit 1.25s linear infinite; }
  li, li i { transition: background-color .28s, color .28s; }
}
@keyframes orbit { to { transform: rotate(360deg); } }
</style>
