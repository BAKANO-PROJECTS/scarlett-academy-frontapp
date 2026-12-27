<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { gsap } from 'gsap'

const canvas = ref<HTMLCanvasElement>()
const ready = ref(false)
const media = window.matchMedia('(prefers-reduced-motion: reduce)')
let dispose: (() => void) | undefined
let observer: IntersectionObserver | undefined
let alive = true

async function mountMark() {
  if (!canvas.value || media.matches || !window.WebGL2RenderingContext) return
  const target = canvas.value
  const three = await import('three')
  if (!alive || media.matches) return
  const renderer = new three.WebGLRenderer({ canvas: target, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio))
  renderer.setSize(40, 40, false)
  const scene = new three.Scene()
  const camera = new three.OrthographicCamera(-2.3, 2.3, 2.3, -2.3, .1, 10)
  camera.position.z = 5
  const weights = new three.Group()
  const metal = new three.MeshStandardMaterial({ color: 0x2b1b12, roughness: .46 })
  const rubber = new three.MeshStandardMaterial({ color: 0x468986, roughness: .65 })
  const bar = new three.Mesh(new three.CylinderGeometry(.15, .15, 3.65, 16), metal)
  weights.add(bar)
  for (const side of [-1, 1]) {
    for (const [r, center, material] of [[.77, 1.04, metal], [.63, 1.49, rubber]] as const) {
      const plate = new three.Mesh(new three.CylinderGeometry(r, r, .4, 24), material)
      plate.position.y = side * center
      weights.add(plate)
    }
  }
  weights.rotation.set(.35, 0, -.92)
  const light = new three.DirectionalLight(0xffffff, 2.5)
  light.position.set(1, 4, 3)
  scene.add(weights, light, new three.AmbientLight(0xffffff, 1.2))
  const render = () => renderer.render(scene, camera)
  const tween = gsap.from(weights.rotation, { y: -1.25, duration: .8, paused: true, ease: 'power2.out', onUpdate: render })
  render()
  ready.value = true
  observer = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) tween.play()
    else tween.pause()
  })
  observer.observe(target)
  dispose = () => {
    observer?.disconnect()
    tween.kill()
    weights.children.forEach(child => { if (child instanceof three.Mesh) child.geometry.dispose() })
    metal.dispose()
    rubber.dispose()
    renderer.dispose()
    ready.value = false
  }
}

function updateMotion() {
  dispose?.()
  dispose = undefined
  if (!media.matches) void mountMark().catch(() => { ready.value = false })
}
onMounted(() => {
  media.addEventListener('change', updateMotion)
  updateMotion()
})
onBeforeUnmount(() => {
  alive = false
  media.removeEventListener('change', updateMotion)
  dispose?.()
})
</script>

<template>
  <span class="mark" aria-hidden="true">
    <canvas ref="canvas" :hidden="!ready"></canvas>
    <i v-if="!ready" class="fa-solid fa-dumbbell"></i>
  </span>
</template>

<style scoped lang="scss">
.mark { display: flex; justify-content: center; align-items: center; width: 32px; height: 32px; flex: none; }
canvas { width: 40px; height: 40px; }
</style>
