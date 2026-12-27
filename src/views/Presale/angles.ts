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
    intro: 'Entrena glúteos con mancuernas en casa o con barra y pesas en el gimnasio. Tu rutina se adapta a tu nivel y a los días que tienes.',
    plan: 'quarterly',
    example: 'En el hip thrust con barra, anota los kilos de cada serie. La academia te indica cuándo subir el peso.',
    gym: true,
    glutes: true,
    photo: 1,
  },
  casa: {
    headline: 'Pesas',
    emphasis: 'en casa.',
    intro: 'Con tus mancuernas puedes entrenar para ganar masa muscular. Te preparo una rutina según tu nivel y los pesos que tienes.',
    photo: 0,
    plan: 'quarterly',
    example: 'Te guío en cada serie de piernas, espalda y hombros, desde el calentamiento hasta el último descanso.',
  },
  gym: {
    headline: 'Del cardio',
    emphasis: 'a las pesas.',
    intro: 'Empieza con pesas y máquinas en el gimnasio. Si entrenas en casa, prepara tus mancuernas. Tu rutina se adapta a tu experiencia.',
    photo: 1,
    plan: 'quarterly',
    example: 'Empieza por la prensa. La academia te indica las series, los descansos y cómo elegir el peso.',
    gym: true,
  },
  progreso: {
    headline: '¿Qué cambio',
    emphasis: 'este mes?',
    intro: 'Registra tus pesos y repeticiones. En tu próxima sesión verás cuándo mantener la carga y cuándo aumentarla.',
    photo: 1,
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
    intro: 'Entrena para ganar masa muscular. Te guío con mancuernas en casa o con pesas y máquinas en el gimnasio.',
    photo: 0,
  },
  SC20: {
    headline: 'Una semana',
    emphasis: 'de regalo.',
    intro: 'Te guío en cada serie para ganar masa muscular. Entrena con mancuernas en casa o con pesas y máquinas en el gym.',
    photo: 0,
  },
  RT1: {
    headline: 'Tu primer mes',
    emphasis: '+ 7 días gratis.',
    intro: 'Cuéntame qué equipo tienes y cuántos días puedes entrenar. Te preparo una rutina con pesas y te guío en cada serie.',
    photo: 0,
  },
  SC21: {
    headline: 'Empezamos',
    emphasis: 'el 11 de enero.',
    intro: 'Soy Scarlett Córdova. Entrena conmigo con mancuernas en casa o con pesas y máquinas en el gimnasio.',
    photo: 0,
  },
}
export function campaignMessage(source: unknown, content: unknown) {
  if (source !== 'meta' || typeof content !== 'string') return
  const code = content.toUpperCase()
  if (code === 'SC22') return campaignMessages.SC21
  if (Object.hasOwn(campaignMessages, code)) return campaignMessages[code]
}
