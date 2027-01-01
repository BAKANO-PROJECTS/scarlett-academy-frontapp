<script setup lang="ts">
import { computed } from 'vue'
import { examples, glutes } from './examples'
import type { getAngle } from './angles'

const props = defineProps<{ angle?: ReturnType<typeof getAngle>; place?: string }>()
const workout = computed(() => {
  const options = props.angle?.glutes ? glutes : examples
  return options.find(item => item.place === props.place) ?? options[props.angle?.gym ? 1 : 0]!
})
</script>

<template>
  <div class="session-preview">
    <strong>Ejemplo de rutina · {{ workout.place }}</strong>
    <ul>
      <li v-for="[exercise, sets] in workout.rows" :key="exercise">
        <span>{{ exercise }}</span><span>{{ sets }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
.session-preview {
  font-size: .84rem;
  line-height: 1.4;
  margin-block: .8rem;
  padding: .85rem 1rem;
  border-radius: 1rem;
  background: $lpb-aqua-soft;
  color: $letts-cacao;
}
strong { color: $letts-canela; }
ul { list-style: none; padding: 0; margin: .4rem 0 0; }
li {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: .6rem;
  padding-block: .28rem;
  border-top: 1px solid rgba($letts-canela, .2);
}
li span:last-child { flex: none; font-variant-numeric: tabular-nums; font-weight: 650; }
</style>
