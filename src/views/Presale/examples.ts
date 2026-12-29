// Ejemplos públicos. Las cargas se adaptan a cada alumna.
export const examples = [
  { place: 'En casa', icon: 'house', rows: [
    ['Sentadilla con mancuerna', '3 × 10–12'],
    ['Remo con mancuernas', '3 × 10–12'],
    ['Press de hombros con mancuernas', '3 × 8–12'],
  ] },
  { place: 'En el gym', icon: 'dumbbell', rows: [
    ['Prensa de piernas', '3 × 10–12'],
    ['Hip thrust en máquina o barra', '3 × 10–12'],
    ['Jalón al pecho', '3 × 10–12'],
  ] },
]
export const glutes = [
  { ...examples[0]!, rows: [
    ['Hip thrust con mancuerna', '4 × 10–15'],
    ['Búlgara con mancuernas', '3 × 8–12 por lado'],
    ['Peso muerto rumano con mancuernas', '3 × 10–12'],
  ] },
  { ...examples[1]!, rows: [
    ['Hip thrust con barra', '4 × 8–10'],
    ['Sentadilla búlgara con mancuernas', '3 × 8–10 por lado'],
    ['Peso muerto rumano con barra', '3 × 8–10'],
  ] },
]
