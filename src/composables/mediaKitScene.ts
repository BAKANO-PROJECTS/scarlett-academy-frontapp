import * as THREE from 'three'

/**
 * Escena 3D del media kit: túnel de paneles → sala cilíndrica con Scarlett
 * bajo un foco → los reels destacados pasan al frente uno a uno.
 * Todo depende de `progress` (unidades de scroll): 0–1 túnel, 1–2 llegada a
 * la sala, 2+i reel i, y una unidad final de salida.
 */

export interface SceneReel { code: string; cover: string; video: string }

interface Options {
  canvas: HTMLCanvasElement
  reels: SceneReel[]
  photos: string[]
  cutout: string
  mobile: boolean
}

const AQUA = new THREE.Color('#86CDCB')
const CELESTE = new THREE.Color('#C0D6FF')

const TUNNEL_START = 2
const RING_GAP = 3.2
const ROOM_Z = -84
const WALL_R = 10

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t) }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Recorta la textura como `object-fit: cover` para un plano de aspecto `aspect`. */
function cover(src: THREE.Texture, aspect: number) {
  const tex = src.clone()
  const img = src.image as { width: number; height: number }
  const ia = img.width / img.height
  if (ia > aspect) { tex.repeat.set(aspect / ia, 1); tex.offset.set((1 - aspect / ia) / 2, 0) }
  else { tex.repeat.set(1, ia / aspect); tex.offset.set(0, (1 - ia / aspect) / 2) }
  tex.needsUpdate = true
  return tex
}

function glowTexture(inner: string, outer: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  grad.addColorStop(0, inner)
  grad.addColorStop(0.45, outer)
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

export async function createMediaKitScene({ canvas, reels, photos, cutout, mobile }: Options) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setClearColor('#05070a')

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog('#05070a', 18, 70)
  const camera = new THREE.PerspectiveCamera(mobile ? 72 : 58, 1, 0.1, 400)

  const loader = new THREE.TextureLoader()
  const load = (url: string) => loader.loadAsync(url).then((t) => { t.colorSpace = THREE.SRGBColorSpace; return t })
  const [coverTex, photoTex, cutTex] = await Promise.all([
    Promise.all(reels.map((r) => load(r.cover))),
    Promise.all(photos.map(load)),
    load(cutout),
  ])
  const pool = [...coverTex, ...photoTex]

  // Estrellas
  const starCount = mobile ? 700 : 1600
  const starPos = new Float32Array(starCount * 3)
  for (let i = 0; i < starCount; i++) {
    const r = 60 + Math.random() * 120
    const th = Math.random() * Math.PI * 2
    const ph = Math.acos(2 * Math.random() - 1)
    starPos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), ROOM_Z / 2 + r * Math.sin(ph) * Math.sin(th)], i * 3)
  }
  const starGeo = new THREE.BufferGeometry()
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: CELESTE, size: mobile ? 0.35 : 0.28, sizeAttenuation: true, transparent: true, opacity: 0.85, fog: false }))
  scene.add(stars)

  // Túnel: anillos de paneles mirando al centro, con la "parte de arriba" hacia la cámara
  const tunnel = new THREE.Group()
  const rings = mobile ? 16 : 22
  const segs = mobile ? 9 : 12
  const tunnelR = 4.6
  const panelW = ((2 * Math.PI * tunnelR) / segs) * 0.9
  const panelH = RING_GAP * 0.88
  const tunnelGeo = new THREE.PlaneGeometry(panelW, panelH)
  const tunnelMats = pool.map((t) => new THREE.MeshBasicMaterial({ map: cover(t, panelW / panelH), transparent: true, side: THREE.DoubleSide }))
  const ringGroups: THREE.Group[] = []
  for (let k = 0; k < rings; k++) {
    const ring = new THREE.Group()
    ring.position.z = TUNNEL_START - 8 - k * RING_GAP
    for (let s = 0; s < segs; s++) {
      const pivot = new THREE.Object3D()
      pivot.rotation.z = (s / segs) * Math.PI * 2 + (k % 2) * (Math.PI / segs)
      const mesh = new THREE.Mesh(tunnelGeo, tunnelMats[(k * segs + s * 7) % tunnelMats.length])
      mesh.position.x = tunnelR
      mesh.rotateY(-Math.PI / 2)
      mesh.rotateZ(-Math.PI / 2)
      pivot.add(mesh)
      ring.add(pivot)
    }
    ringGroups.push(ring)
    tunnel.add(ring)
  }
  scene.add(tunnel)
  const tunnelEnd = TUNNEL_START - 8 - rings * RING_GAP

  // Luz al final del túnel
  const holeGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(192,214,255,1)', 'rgba(134,205,203,0.35)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
  holeGlow.scale.set(9, 9, 1)
  holeGlow.position.set(0, 0, tunnelEnd - 4)
  scene.add(holeGlow)

  // Sala: pared cilíndrica de paneles alrededor del foco
  const room = new THREE.Group()
  room.position.set(0, 0, ROOM_Z)
  const cols = mobile ? 14 : 20
  const rows = [-0.4, 2.3, 5]
  const wallW = 2.1
  const wallH = 1.35
  const wallGeo = new THREE.PlaneGeometry(wallW, wallH)
  const wallMats = pool.map((t) => new THREE.MeshBasicMaterial({ map: cover(t, wallW / wallH), transparent: true, opacity: 0, side: THREE.DoubleSide }))
  const wallPanels: THREE.Mesh[] = []
  // Solo gira la pared: Scarlett y el foco quedan siempre de frente
  const wall = new THREE.Group()
  room.add(wall)
  rows.forEach((y, ri) => {
    for (let c = 0; c < cols; c++) {
      const a = (c / cols) * Math.PI * 2 + ri * 0.17
      const m = new THREE.Mesh(wallGeo, wallMats[(c * 3 + ri * 5) % wallMats.length])
      m.position.set(Math.sin(a) * WALL_R, y + Math.sin(c * 1.7) * 0.25, -Math.cos(a) * WALL_R)
      m.lookAt(0, m.position.y, 0)
      wall.add(m)
      wallPanels.push(m)
    }
  })

  const floor = new THREE.Mesh(new THREE.CircleGeometry(7.5, 64), new THREE.MeshBasicMaterial({ map: glowTexture('rgba(150,220,218,0.95)', 'rgba(70,130,190,0.35)'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, -2.3, -2.5)
  room.add(floor)

  const beam = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(192,214,255,0.55)', 'rgba(134,205,203,0.12)'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
  beam.scale.set(7, 12, 1)
  beam.position.set(0, 2.5, -3)
  room.add(beam)

  const cutImg = cutTex.image as { width: number; height: number }
  const cutH = 3.4
  const scarlett = new THREE.Mesh(new THREE.PlaneGeometry((cutH * cutImg.width) / cutImg.height, cutH), new THREE.MeshBasicMaterial({ map: cutTex, transparent: true, opacity: 0, depthWrite: false }))
  scarlett.position.set(0, -2.3 + cutH / 2, -2.5)
  room.add(scarlett)
  scene.add(room)

  // Reel al frente (video del reel activo)
  const heroH = mobile ? 3.0 : 3.6
  const heroGeo = new THREE.PlaneGeometry(heroH * (9 / 16), heroH)
  const heroCovers = coverTex.map((t) => cover(t, 9 / 16))
  const heroMat = new THREE.MeshBasicMaterial({ map: heroCovers[0], transparent: true, opacity: 0, side: THREE.DoubleSide, fog: false })
  const hero = new THREE.Mesh(heroGeo, heroMat)
  const frame = new THREE.Mesh(new THREE.PlaneGeometry(heroH * (9 / 16) + 0.08, heroH + 0.08), new THREE.MeshBasicMaterial({ color: AQUA, transparent: true, opacity: 0, fog: false }))
  frame.position.z = -0.01
  hero.add(frame)
  scene.add(hero)

  const video = document.createElement('video')
  video.muted = true
  video.loop = true
  video.playsInline = true
  video.crossOrigin = 'anonymous'
  video.setAttribute('playsinline', '')
  const videoTex = new THREE.VideoTexture(video)
  videoTex.colorSpace = THREE.SRGBColorSpace
  let active = -1
  let videoReady = false
  video.addEventListener('loadeddata', () => { videoReady = true; heroMat.map = videoTex; heroMat.needsUpdate = true })

  function setActive(i: number) {
    if (i === active) return
    active = i
    videoReady = false
    if (i < 0) { video.pause(); video.removeAttribute('src'); video.load(); return }
    heroMat.map = heroCovers[i] ?? heroCovers[0]!
    heroMat.needsUpdate = true
    video.src = reels[i]!.video
    video.play().catch(() => {})
  }

  let progress = 0
  let paused = false
  let w = 0
  let h = 0
  const tmp = new THREE.Vector3()
  const clock = new THREE.Clock()
  let idle = 0

  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = w < h ? 72 : 58
    camera.updateProjectionMatrix()
  }

  function render() {
    const dt = Math.min(clock.getDelta(), 0.05)
    if (!paused) idle += dt
    const p = progress
    const portrait = w < h

    // Cámara: atraviesa el túnel y entra a la sala
    const fly = smooth(p)
    const arrive = smooth(p - 1)
    const camStart = TUNNEL_START
    const camTunnelEnd = tunnelEnd - 2
    const camRoom = ROOM_Z + (portrait ? 7.5 : 6.5)
    const z = p < 1 ? lerp(camStart, camTunnelEnd, fly) : lerp(camTunnelEnd, camRoom, arrive)
    camera.position.set(Math.sin(idle * 0.3) * 0.15 * arrive, lerp(0, 0.6, arrive), z)
    camera.rotation.set(lerp(0, -0.04, arrive), 0, (1 - arrive) * (fly * 0.9 + idle * 0.04))

    // El túnel gira y se apaga al llegar
    tunnel.visible = p < 2
    ringGroups.forEach((r, k) => { r.rotation.z = (k % 2 ? 1 : -1) * (fly * 0.6 + idle * 0.03) })
    tunnelMats.forEach((m) => { m.opacity = 1 - arrive })
    holeGlow.material.opacity = 1 - arrive

    // Sala
    const roomIn = smooth((p - 1.2) / 0.8)
    const exit = smooth(p - (2 + reels.length))
    const roomO = roomIn * (1 - exit * 0.85)
    room.visible = roomIn > 0
    wall.rotation.y = (p - 2) * 0.16 + idle * 0.01
    wallMats.forEach((m) => { m.opacity = roomO * 0.92 })
    ;(floor.material as THREE.MeshBasicMaterial).opacity = roomO
    beam.material.opacity = roomO * 0.8
    ;(scarlett.material as THREE.MeshBasicMaterial).opacity = roomO

    // Reel activo
    const step = p - 2
    const i = Math.floor(step)
    const t = step - i
    if (i >= 0 && i < reels.length) {
      setActive(i)
      const inK = smooth(t / 0.22)
      const outK = smooth((t - 0.8) / 0.2)
      const k = inK * (1 - outK)
      const slot = wallPanels[(i * 5) % cols + cols]!
      slot.getWorldPosition(tmp)
      const front = new THREE.Vector3(portrait ? 0 : 1.7, portrait ? 1.8 : 0.75, camera.position.z - (portrait ? 6.2 : 5.4))
      hero.position.lerpVectors(tmp, front, k)
      hero.rotation.set(0, lerp(0.6, Math.sin(idle * 0.6) * 0.06, k), 0)
      hero.scale.setScalar(lerp(0.4, 1, k))
      heroMat.opacity = k
      ;(frame.material as THREE.MeshBasicMaterial).opacity = k * 0.9
    } else {
      setActive(-1)
      heroMat.opacity = 0
      ;(frame.material as THREE.MeshBasicMaterial).opacity = 0
    }
    if (videoReady && !paused && video.paused) video.play().catch(() => {})

    stars.rotation.y = idle * 0.004
    renderer.render(scene, camera)
  }

  resize()
  renderer.setAnimationLoop(render)

  return {
    setProgress: (v: number) => { progress = v },
    setPaused: (v: boolean) => { paused = v; if (v) video.pause(); else video.play().catch(() => {}) },
    setRunning: (v: boolean) => { renderer.setAnimationLoop(v ? render : null); if (!v) video.pause() },
    resize,
    dispose() {
      renderer.setAnimationLoop(null)
      video.pause()
      video.removeAttribute('src')
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const mat = m.material as THREE.Material | THREE.Material[] | undefined
        ;(Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose())
      })
      ;[...pool, cutTex, videoTex, ...heroCovers].forEach((t) => t.dispose())
      renderer.dispose()
    },
  }
}
