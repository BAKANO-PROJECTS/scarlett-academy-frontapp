import { useCloudinary } from '@/composables/useCloudinary'

/** Fotos de Scarlett recortadas a la cara, con el tamaño exacto de cada sección. */
export function useHomeImage() {
  const { scarlett } = useCloudinary()
  return (key: Parameters<typeof scarlett>[0], w: number, h: number) => scarlett(key, { w, h, crop: 'fill', gravity: 'face' })
}
