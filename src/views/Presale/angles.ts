import type { PlanId } from '@/config/coaching'

interface Angle {
  headline: string
  emphasis: string
  intro: string
  plan: PlanId
  example: string
  gym?: boolean
  glutes?: boolean
  photo: number
}

const angles: Record<string, Angle> = {
  gluteos: {
    headline: 'Piernas y',
    emphasis: 'glúteos.',
    intro: 'Chicas, ¿entrenamos juntas? Soy Scarlett Córdova. Te preparo tu rutina según los días que tienes y el peso que manejas.',
    plan: 'quarterly',
    example: '¿Con cuánto peso hiciste el hip thrust la última vez? Anótalo. Así tenemos un punto de partida para tu próximo entrenamiento.',
    gym: true,
    glutes: true,
    photo: 2,
  },
  casa: {
    headline: 'Pesas',
    emphasis: 'en casa.',
    intro: 'Con tus mancuernas puedes entrenar para ganar masa muscular. Te preparo una rutina según tu nivel y los pesos que tienes.',
    photo: 0,
    plan: 'quarterly',
    example: 'Con un par de mancuernas puedes trabajar piernas, espalda y hombros. Anota el peso y las repeticiones de cada serie para seguir tu progreso.',
  },
  gym: {
    headline: 'Del cardio',
    emphasis: 'a las pesas.',
    intro: 'Te bajas de la caminadora y… ¿ahora qué? Soy Scarlett Córdova. Vamos a armar tu rutina de fuerza para el gym.',
    photo: 1,
    plan: 'quarterly',
    example: 'Después de la caminadora, ¿qué sigue? Mira cómo puede empezar tu día de fuerza en el gimnasio.',
    gym: true,
  },
  progreso: {
    headline: '¿Qué cambio',
    emphasis: 'este mes?',
    intro: 'Cuéntame cómo te fue con el peso. Soy Scarlett Córdova y cada mes ajustamos tu rutina según tus avances.',
    photo: 2,
    plan: 'semester',
    example: 'Si ya completas las repeticiones con buena técnica, revisamos si conviene ajustar la carga. Estas son dos versiones de una sesión.',
    gym: true,
  },
  seguimiento: {
    headline: 'Tu plan',
    emphasis: 'conmigo.',
    intro: 'Soy Scarlett Córdova. Quiero saber cómo te está yendo. Con el Anual VIP conversamos tú y yo cada dos meses.',
    photo: 0,
    plan: 'annual',
    example: 'En tu sesión individual podemos revisar un ejercicio que te cuesta y decidir cómo adaptarlo a tu equipo.',
  },
}

export function getAngle(value: unknown) {
  if (typeof value === 'string' && Object.hasOwn(angles, value)) return angles[value]
}

// Los enlaces de Meta comparten la oferta, pero cada pieza promete algo distinto.
const campaignMessages: Record<string, Pick<Angle, 'headline' | 'emphasis' | 'intro' | 'photo'>> = {
  SC1: {
    headline: 'Tu rutina',
    emphasis: 'según tu nivel.',
    intro: 'Después de pagar, responde 7 preguntas. Te preparo una rutina con pesas para ganar músculo según tu nivel y tus horarios.',
    photo: 0,
  },
  SC20: {
    headline: 'Una semana',
    emphasis: 'de regalo.',
    intro: 'Entrena con pesas para ganar masa muscular. Te preparo una rutina para el gym o para casa con mancuernas.',
    photo: 0,
  },
  SC21: {
    headline: 'Empezamos',
    emphasis: 'el 11 de enero.',
    intro: 'Soy Scarlett Córdova. Te preparo una rutina con pesas para ganar masa muscular, en casa o en el gym.',
    photo: 0,
  },
}
export function campaignMessage(source: unknown, content: unknown) {
  if (source !== 'meta' || typeof content !== 'string') return
  const code = content.toUpperCase()
  if (code === 'SC22') return campaignMessages.SC21
  if (Object.hasOwn(campaignMessages, code)) return campaignMessages[code]
}
