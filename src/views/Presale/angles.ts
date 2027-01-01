interface Angle {
  example: string
  gym?: boolean
  glutes?: boolean
  photo: number
}

const angles: Record<string, Angle> = {
  gluteos: {
    example: 'En el hip thrust con barra, anota los kilos de cada serie. La academia te indica cuándo subir el peso.',
    gym: true,
    glutes: true,
    photo: 1,
  },
  casa: {
    photo: 0,
    example: 'Te guío en cada serie de piernas, espalda y hombros, desde el calentamiento hasta el último descanso.',
  },
  gym: {
    photo: 1,
    example: 'Empieza por la prensa. La academia te indica las series, los descansos y cómo elegir el peso.',
    gym: true,
  },
  progreso: {
    photo: 1,
    example: 'Si ya completas las repeticiones con buena técnica, revisamos si conviene ajustar la carga. Estas son dos versiones de una sesión.',
  },
  seguimiento: {
    photo: 0,
    example: 'En tu sesión individual podemos revisar un ejercicio que te cuesta y decidir cómo adaptarlo a tu equipo.',
  },
}

export function getAngle(value: unknown) {
  if (typeof value === 'string' && Object.hasOwn(angles, value)) return angles[value]
}

// Los enlaces de Meta comparten la oferta, pero cada pieza promete algo distinto.
const campaignMessages: Record<string, { headline: string; emphasis: string; photo: number }> = {
  SC1: {
    headline: 'Tu rutina',
    emphasis: 'según tu nivel.',
    photo: 0,
  },
  SC20: {
    headline: 'Una semana',
    emphasis: 'de regalo.',
    photo: 0,
  },
  RT1: {
    headline: 'Tu primer mes',
    emphasis: '+ 7 días gratis.',
    photo: 0,
  },
  SC21: {
    headline: 'Empezamos',
    emphasis: 'el 11 de enero.',
    photo: 0,
  },
}
export function campaignMessage(source: unknown, content: unknown, startLabel: string) {
  if (source !== 'meta' || typeof content !== 'string') return
  const code = content.toUpperCase()
  if (code === 'SC21' || code === 'SC22') return { ...campaignMessages.SC21!, emphasis: startLabel + '.' }
  if (Object.hasOwn(campaignMessages, code)) return campaignMessages[code]
}
