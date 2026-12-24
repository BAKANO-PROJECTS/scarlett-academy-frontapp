import type { PlanId } from '@/config/coaching'

interface Angle {
  headline: string
  emphasis: string
  intro: string
  plan: PlanId
  example: string
  gym?: boolean
}

const angles: Record<string, Angle> = {
  casa: {
    headline: 'Tu primera',
    emphasis: 'sentadilla.',
    intro: 'Soy Scarlett Córdova. Te enseño a empezar en casa con una silla y adapto tu rutina al equipo que tienes.',
    plan: 'quarterly',
    example: '¿Solo tienes una silla? Cuéntamelo en el cuestionario. Si tienes una banda, podemos sumar ejercicios como estos.',
  },
  gym: {
    headline: 'Del cardio',
    emphasis: 'a las pesas.',
    intro: 'Soy Scarlett Córdova. Te preparo una rutina de fuerza para que sepas qué hacer al llegar al gym.',
    plan: 'quarterly',
    example: 'Después de la caminadora, ¿qué sigue? Mira cómo puede empezar tu día de fuerza en el gimnasio.',
    gym: true,
  },
  progreso: {
    headline: '¿Qué cambio',
    emphasis: 'este mes?',
    intro: 'Soy Scarlett Córdova. Revisamos cómo te fue y ajustamos tu rutina según tus avances y tu horario.',
    plan: 'semester',
    example: 'Si ya completas las repeticiones con buena técnica, revisamos si conviene ajustar la carga. Estas son dos versiones de una sesión.',
    gym: true,
  },
  seguimiento: {
    headline: 'Tu plan',
    emphasis: 'conmigo.',
    intro: 'Soy Scarlett Córdova. Con el Anual VIP nos reunimos cada dos meses para revisar tu rutina en privado.',
    plan: 'annual',
    example: 'En tu sesión individual podemos revisar un ejercicio que te cuesta y decidir cómo adaptarlo a tu equipo.',
  },
}

export function getAngle(value: unknown) {
  if (typeof value === 'string' && Object.hasOwn(angles, value)) return angles[value]
}
