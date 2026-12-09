import { CanvasTexture } from 'three'
import type { Texture } from 'three'

// Utilidades puras de la escena del media kit: interpolaciones y texturas.

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t) }
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Recorta la textura como `object-fit: cover` para un plano de aspecto `aspect`. */
export function cover(src: Texture, aspect: number) {
  const tex = src.clone()
  const img = src.image as { width: number; height: number }
  const ia = img.width / img.height
  if (ia > aspect) { tex.repeat.set(aspect / ia, 1); tex.offset.set((1 - aspect / ia) / 2, 0) }
  else { tex.repeat.set(1, ia / aspect); tex.offset.set(0, (1 - ia / aspect) / 2) }
  tex.needsUpdate = true
  return tex
}

export function glowTexture(inner: string, outer: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  grad.addColorStop(0, inner)
  grad.addColorStop(0.45, outer)
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 256)
  return new CanvasTexture(c)
}
