// Utilidades compartidas por los datos de ejemplo del panel.

// Sesión vigente (`metodosk/`), la misma de metodosk.ec. La anterior
// (`scarlett/quema-grasa-*`) mostraba a Scarlett pelirroja y quedó obsoleta.
export const cloudinaryPhoto = (publicId: string, size: 'course' | 'recipe' = 'course') => {
  const transform = size === 'course'
    ? 'w_800,h_450,c_fill,g_auto,q_auto,f_auto'
    : 'w_800,h_600,c_fill,g_auto,q_auto,f_auto'
  return `https://res.cloudinary.com/kyt3rjjz/image/upload/${transform}/metodosk/${publicId}`
}
