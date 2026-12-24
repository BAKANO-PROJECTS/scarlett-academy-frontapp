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
    headline: 'Tu primera',
    emphasis: 'sentadilla.',
    intro: '¿Tienes una silla en casa? Vamos a empezar por ahí. Soy Scarlett Córdova y te preparo tu rutina con lo que tienes.',
    photo: 0,
    plan: 'quarterly',
    example: '¿Solo tienes una silla? Cuéntamelo en el cuestionario. Si tienes una banda, podemos sumar ejercicios como estos.',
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
