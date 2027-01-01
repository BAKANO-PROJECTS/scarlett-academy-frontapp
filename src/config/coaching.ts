// Asesorías online: preguntas del formulario de ingreso y planes.
// Textos tomados de "Formulario de ingreso — Asesorías online" y "Planes de suscripción" (nov 2026).
// Los ids deben coincidir con scarlett-academy-backapp/src/config/coaching.ts.

export type PlanId = 'monthly' | 'quarterly' | 'semester' | 'annual'

/** Día en que arrancan las asesorías (texto fijo; cámbialo aquí si se mueve). */
export const COACHING_START = '11 de enero'
export const COACHING_LAUNCH = '2027-01-11T00:00:00-05:00'

export function accessDate(value: string) {
  return new Date(value).toLocaleDateString('es-EC', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Guayaquil',
  })
}

export interface Option { id: string; label: string }
export interface Question {
  key: 'goal' | 'bodyResponse' | 'experience' | 'place' | 'days' | 'conditions' | 'food' | 'blocker'
  title: string
  hint: string
  multiple?: boolean
  options: Option[]
}

export const TRAINING_PLACES = [
  { id: 'home_equipment', label: 'En casa con mancuernas u objetos con peso' },
  { id: 'gym', label: 'En el gym' },
] satisfies { id: 'home_equipment' | 'gym'; label: string }[]

/** Una pantalla por pregunta; la 4 tiene dos partes (lugar y días). */
export const QUESTIONS: Question[][] = [
  [{ key: 'goal', title: '¿Qué quieres lograr conmigo?', hint: 'Una opción', options: [
    { id: 'fat_loss', label: 'Bajar grasa y verme más definida' },
    { id: 'muscle', label: 'Ganar músculo, sobre todo pierna y glúteo' },
    { id: 'both', label: 'Las dos cosas: bajar grasa y ganar músculo' },
    { id: 'strength', label: 'Ganar fuerza y sentirme mejor, lo estético es secundario' },
  ] }],
  [{ key: 'bodyResponse', title: '¿Cómo sientes que responde tu cuerpo?', hint: 'Una opción', options: [
    { id: 'hard_gainer', label: 'Me cuesta subir de peso y ganar músculo' },
    { id: 'gains_belly', label: 'Subo de peso con facilidad, sobre todo en abdomen' },
    { id: 'gains_hips', label: 'Subo de peso con facilidad, sobre todo en cadera y piernas' },
    { id: 'gains_muscle', label: 'Gano músculo relativamente fácil' },
    { id: 'unknown', label: 'No sé, nunca lo he notado' },
  ] }],
  [{ key: 'experience', title: '¿Qué tanto has entrenado con pesas?', hint: 'Una opción', options: [
    { id: 'never', label: 'Nunca, cero' },
    { id: 'cardio_only', label: 'Hago cardio, baile o clases, pero no pesas' },
    { id: 'under_6m', label: 'Algo, menos de 6 meses' },
    { id: '6m_2y', label: 'Entre 6 meses y 2 años' },
    { id: 'over_2y', label: 'Más de 2 años y soy constante' },
  ] }],
  [
    { key: 'place', title: '¿Dónde quieres entrenar?', hint: 'Una opción', options: TRAINING_PLACES },
    { key: 'days', title: '¿Cuántos días por semana?', hint: 'Una opción', options: [
      { id: '2-3', label: '2–3' },
      { id: '4', label: '4' },
      { id: '5+', label: '5 o más' },
    ] },
  ],
  [{ key: 'conditions', title: '¿Tienes alguna lesión o condición de salud?', hint: 'Puedes marcar varias', multiple: true, options: [
    { id: 'knee', label: 'Rodilla' },
    { id: 'back', label: 'Espalda' },
    { id: 'shoulder', label: 'Hombro' },
    { id: 'pregnancy_postpartum', label: 'Embarazo o postparto (menos de 1 año)' },
    { id: 'hormonal', label: 'SOP, tiroides u otra condición hormonal' },
    { id: 'menopause', label: 'Perimenopausia o menopausia' },
    { id: 'none', label: 'Ninguna' },
    { id: 'other', label: 'Otra' },
  ] }],
  [{ key: 'food', title: '¿Cómo es hoy tu relación con la comida?', hint: 'Una opción', options: [
    { id: 'ok_needs_order', label: 'Como bastante bien, solo necesito orden' },
    { id: 'diet_cycles', label: 'Paso de dieta estricta a «desordenarme» todo el rato' },
    { id: 'guilt', label: 'Siento culpa cuando como algo que me provoca' },
    { id: 'no_idea', label: 'No tengo idea de qué ni cuánto comer' },
    { id: 'skip', label: 'Prefiero no responder' },
  ] }],
  [{ key: 'blocker', title: '¿Qué te ha frenado hasta ahora?', hint: 'Una opción', options: [
    { id: 'gym_lost', label: 'No sé qué hacer en el gym' },
    { id: 'fear_weights', label: 'Le tengo miedo a las pesas' },
    { id: 'consistency', label: 'Me cuesta ser constante' },
    { id: 'food', label: 'La comida' },
    { id: 'time', label: 'Falta de tiempo' },
    { id: 'plateau', label: 'Me estanqué, no veo resultados' },
  ] }],
]

export const INJURY_IDS = ['knee', 'back', 'shoulder', 'other']

export const optionLabel = (key: Question['key'], id: string): string =>
  key === 'place' && id === 'home_none' ? 'Casa sin equipo' :
    QUESTIONS.flat().find((q) => q.key === key)?.options.find((o) => o.id === id)?.label ?? id

export interface PlanCopy {
  id: PlanId
  name: string
  brand: string
  tagline: string
  period: string
  forWho: string
  includes: string[]
  note: string
}

export const EVERY: Record<PlanId, string> = { monthly: 'cada mes', quarterly: 'cada 3 meses', semester: 'cada 6 meses', annual: 'cada año' }
export const MONTHS: Record<PlanId, number> = { monthly: 1, quarterly: 3, semester: 6, annual: 12 }
export const isPlanId = (id: unknown): id is PlanId => typeof id === 'string' && SALE_PLANS.some(plan => plan.id === id)

export const trainingFormat = 'Entrena a tu ritmo con videos pregrabados. No hay clases en vivo.'
export const trainingBenefits = 'Rutina personalizada, guía nutricional y acceso a comunidad privada de mujeres poderosas.'
const essentials = [
  'Entrenamiento de fuerza personalizado para casa o gym',
  trainingFormat,
  'Guía nutricional',
  'Acceso a comunidad privada de mujeres poderosas en Telegram',
]

export const PLAN_COPY: PlanCopy[] = [
  {
    id: 'quarterly', name: 'Trimestral', brand: 'Reina', tagline: 'Empieza a tu ritmo', period: '/ 3 meses',
    forWho: 'Para construir el hábito con un plan que se adapta a ti.',
    includes: [
      ...essentials,
      'Actualización mensual del entrenamiento',
    ],
    note: 'Pago de 3 meses',
  },
  {
    id: 'annual', name: 'Anual VIP', brand: 'Reina VIP', tagline: 'Seguimiento individual', period: '/ año',
    forWho: 'Para quien quiere a Scarlett de cerca.',
    includes: [
      ...essentials,
      'Todo el contenido desbloqueado desde el día 1',
      'Videollamada individual con Scarlett cada 2 meses (6 al año)',
      'Contacto directo con Scarlett',
      'Entrada gratis a los eventos organizados por Scarlett',
      'Videollamada grupal mensual con Scarlett',
      'Eventos exclusivos y descuentos en marcas',
    ],
    note: 'Pago de 12 meses',
  },
  {
    id: 'semester', name: 'Semestral', brand: 'Regia', tagline: 'Todo abierto desde el día 1', period: '/ 6 meses',
    forWho: 'Para quien ya decidió y no quiere esperar.',
    includes: [
      ...essentials,
      'Todo el contenido desbloqueado desde el día 1',
      'Videollamada grupal mensual con Scarlett',
      'Eventos exclusivos de Scarlett',
      'Descuentos en marcas aliadas',
      '50% de descuento en eventos organizados por Scarlett',
    ],
    note: 'Pago de 6 meses',
  },
  {
    id: 'monthly', name: 'Mensual', brand: 'Bella', tagline: 'Premios por quedarse', period: '/ mes',
    forWho: 'Para quien quiere probar sin compromiso.',
    includes: [
      ...essentials,
      'Rutina guiada con pesas, series y descansos',
      'El contenido se desbloquea mes a mes',
      'Un premio por cada etapa que cumple',
      'Eventos exclusivos de Scarlett',
      'Descuentos en marcas aliadas',
      '50% de descuento en eventos organizados por Scarlett',
    ],
    note: 'Pago de 1 mes',
  },
]

// Regia se conserva para identificar las suscripciones anteriores.
export const SALE_PLANS = PLAN_COPY.filter(
  (plan): plan is PlanCopy & { id: Exclude<PlanId, 'semester'> } => plan.id !== 'semester',
)

export const ALERT_LABELS: Record<string, string> = {
  medical_authorization: 'Embarazo o postparto: pedir autorización médica',
  hormonal: 'Condición hormonal o perimenopausia',
  injury: 'Lesión: revisar la descripción',
  food_relationship: 'Relación con la comida: revisión personal',
}

export const ARCHETYPE_LABELS: Record<string, string> = {
  mama_sin_tiempo: 'Mamá sin tiempo',
  flaca_pierna: 'Flaca que quiere pierna',
  estancada: 'Se estancó',
  mas_40_salud: '+40 por salud',
}

/**
 * Un dato por paso del formulario (0 = tus datos, 1..7 = preguntas, 8 = plan):
 * por qué se pregunta, con criterios de los planes de Scarlett.
 */
export const STEP_INSIGHTS: string[] = [
  'Con tu edad, estatura y peso Scarlett define desde qué cargas empiezas. Tu WhatsApp es solo para avisarte cuando tu plan esté listo.',
  'Tu objetivo cambia la estructura del plan: bajar grasa prioriza cuerpo completo y pasos diarios; ganar pierna y glúteo, más volumen en tren inferior.',
  'Si te cuesta subir de peso, entrenar sin comer más rinde poco. Scarlett lo tiene en cuenta al armar tu entrenamiento.',
  'La primera semana siempre es para aprender la técnica y encontrar tus cargas. Si ya entrenas, el avance depende de progresar la carga.',
  'Con 2 o 3 días puedes trabajar todo el cuerpo. En casa, las mancuernas ajustables te permiten aumentar la carga poco a poco.',
  'Si marcas una lesión, Scarlett la revisa antes de enviarte tu plan. La regla del dolor: hasta 3 de 10 durante el ejercicio, siempre que no aumente al día siguiente.',
  'El cardio es salud y gasto diario, nunca un castigo por lo que comiste. Esta respuesta solo la ve Scarlett.',
  'Lo que saca del estancamiento es registrar tus cargas y progresar con un plan, no cambiar de ejercicios cada semana.',
  'Tu plan empieza con la Fase 1: cuatro semanas, de aprender la técnica a la semana más exigente. Después se ajusta con lo que reportes.',
]

export type GuidedPlan = Extract<PlanId, 'semester' | 'annual'>
export interface PaidWelcome {
  plan: GuidedPlan
  expiresAt: number
  home: string
  gym: string
}
