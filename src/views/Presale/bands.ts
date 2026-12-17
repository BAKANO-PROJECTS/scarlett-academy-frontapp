import {
  AmbientLight, DirectionalLight, Group, Mesh, MeshStandardMaterial,
  PerspectiveCamera, Scene, TorusGeometry, WebGLRenderer,
} from 'three'

// Bandas alrededor del retrato. Solo se dibuja al cambiar el scroll o el tamaño.
export function createBands(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1 : 1.5))
  const camera = new PerspectiveCamera(40, 1, .1, 20)
  const scene = new Scene()
  const group = new Group()
  const light = new DirectionalLight(0xffffff, 2.4)
  light.position.set(-2, 4, 3)
  scene.add(group, light, new AmbientLight(0xffffff, 1.7))
  const geometry = new TorusGeometry(1.22, .018, 10, 112)
  const material = new MeshStandardMaterial({ color: 0xddf1ef, roughness: .28 })
  for (let i = 0; i < 2; i++) {
    const band = new Mesh(geometry, material)
    band.rotation.x = .94 + i * .12
    band.scale.setScalar(1 + i * .046)
    group.add(band)
  }
  let width = 0
  let height = 0
  return {
    draw(progress: number) {
      if (!canvas.clientWidth || !canvas.clientHeight) return
      if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
        width = canvas.clientWidth
        height = canvas.clientHeight
        renderer.setSize(width, height, false)
        camera.aspect = width / height
        camera.updateProjectionMatrix()
      }
      group.rotation.z = .55 + progress * .62
      camera.position.set(.2 * progress, .35 * progress, 4.23 + progress * .45)
      camera.lookAt(0, 0, 0)
      renderer.render(scene, camera)
    },
    dispose() {
      material.dispose()
      geometry.dispose()
      renderer.dispose()
      context.clear(context.COLOR_BUFFER_BIT)
    },
  }
}
