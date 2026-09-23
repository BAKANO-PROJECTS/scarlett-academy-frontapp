<script setup lang="ts">
import { ref } from 'vue'

const paused = ref(false)
const rhythmHeights = [12, 20, 32, 46, 30, 18, 38, 54, 36, 22, 14]
</script>

<template>
  <div class="training-motion" :class="{ 'is-paused': paused }">
    <div class="training-motion__heading">
      <span class="training-motion__eyebrow">Movimiento que transforma</span>
      <button
        class="training-motion__toggle"
        type="button"
        :aria-label="paused ? 'Reanudar animación' : 'Pausar animación'"
        :aria-pressed="paused"
        @click="paused = !paused"
      >
        <svg v-if="paused" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M5 3.5 12 8l-7 4.5Z" fill="currentColor" />
        </svg>
        <svg v-else viewBox="0 0 16 16" aria-hidden="true">
          <path d="M5.5 4v8M10.5 4v8" stroke="currentColor" stroke-width="2" />
        </svg>
      </button>
    </div>

    <svg class="training-motion__art" viewBox="0 0 400 340" aria-hidden="true">
      <circle class="training-motion__guide" cx="200" cy="170" r="130" />
      <circle class="training-motion__guide" cx="200" cy="170" r="105" />
      <circle class="training-motion__guide" cx="200" cy="170" r="80" />
      <g class="training-motion__orbit training-motion__orbit--outer">
        <circle cx="200" cy="170" r="130" stroke-dasharray="480 337" />
        <circle class="training-motion__point" cx="200" cy="40" r="5" />
      </g>
      <g class="training-motion__orbit training-motion__orbit--middle">
        <circle cx="200" cy="170" r="105" stroke-dasharray="380 280" />
      </g>
      <g class="training-motion__orbit training-motion__orbit--inner">
        <circle cx="200" cy="170" r="80" stroke-dasharray="310 193" />
      </g>
      <g class="training-motion__rhythm">
        <rect
          v-for="(height, index) in rhythmHeights"
          :key="index"
          class="training-motion__bar"
          :x="147 + index * 10"
          :y="170 - height / 2"
          width="5"
          :height="height"
          rx="2.5"
          :style="{ animationDelay: `${index * -0.17}s` }"
        />
      </g>
      <path class="training-motion__tick" d="M200 20v8M200 312v8M50 170h8M342 170h8" />
    </svg>

    <div class="training-motion__caption">
      <p>A tu ritmo.<br /><span>Más fuerte.</span></p>
      <span class="training-motion__footnote">Un día a la vez.</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.training-motion {
  width: 100%;
  overflow: hidden;
  padding: clamp(24px, 4vw, 42px);
  background: $lpb-cream;
  color: $lpb-black;

  &__heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  &__eyebrow {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.13em;
    line-height: 1.6;
    text-transform: uppercase;
  }

  &__toggle {
    display: grid;
    flex: 0 0 44px;
    width: 44px;
    height: 44px;
    place-items: center;
    border: 1px solid $lpb-line;
    border-radius: 50%;
    background: transparent;
    color: inherit;
    cursor: pointer;

    svg { width: 16px; height: 16px; }
    &:hover { background: $lpb-paper; }
    &:focus-visible { outline: 2px solid $lpb-black; outline-offset: 4px; }
  }

  &__art {
    display: block;
    width: min(100%, 440px);
    height: auto;
    margin: 12px auto 20px;
    overflow: visible;
  }

  &__guide {
    fill: none;
    stroke: $lpb-line;
    stroke-width: 1;
  }

  &__orbit {
    fill: none;
    stroke-width: 3;
    stroke-linecap: round;
    transform-origin: 200px 170px;
    animation: training-orbit 28s linear infinite;

    &--outer { stroke: $lpb-green; }
    &--middle { stroke: $lpb-black; animation-duration: 38s; animation-direction: reverse; }
    &--inner { stroke: $lpb-green; animation-duration: 32s; }
  }

  &__point { fill: $lpb-green; stroke: $lpb-cream; stroke-width: 3; }
  &__tick { fill: none; stroke: $lpb-muted; stroke-width: 1; }
  &__bar {
    fill: $lpb-black;
    transform-box: fill-box;
    transform-origin: center;
    animation: training-rhythm 3.8s ease-in-out infinite;
  }

  &__caption {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 20px;

    p {
      margin: 0;
      font-size: clamp(26px, 3vw, 38px);
      font-weight: 500;
      line-height: 1.12;
      letter-spacing: -0.045em;
    }

    p span { color: $lpb-green-dark; }
  }

  &__footnote { font-size: 11px; line-height: 1.5; color: $lpb-graphite; }

  &.is-paused &__orbit,
  &.is-paused &__bar { animation-play-state: paused; }
}

@keyframes training-orbit {
  from { transform: rotate(-90deg); }
  to { transform: rotate(270deg); }
}

@keyframes training-rhythm {
  0%, 100% { transform: scaleY(0.65); }
  50% { transform: scaleY(1); }
}

@media (prefers-reduced-motion: reduce) {
  .training-motion__orbit,
  .training-motion__bar { animation: none; }
  .training-motion__orbit--outer { transform: rotate(-90deg); }
  .training-motion__orbit--middle { transform: rotate(30deg); }
  .training-motion__orbit--inner { transform: rotate(150deg); }
  .training-motion__toggle { display: none; }
}
</style>
