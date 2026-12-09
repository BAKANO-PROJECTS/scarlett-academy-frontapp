// Etiqueta legible de la categoría de una receta
const labels: Record<string, string> = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  cena: 'Cena',
  snack: 'Snack',
  postre: 'Postre',
}

export function categoryLabel(category: string) {
  return labels[category] || category
}
