/** Textos fijos de la home: pilares, pasos, certificaciones y el cuestionario. */

export const PILLARS = [
  { title: 'Lett’S lift', text: 'Entrenamiento de fuerza personalizado en casa o en el gym. Videos pregrabados a tu ritmo. No hay clases en vivo.' },
  { title: 'Lett’S eat', text: 'Guía nutricional para acompañar tu entrenamiento.' },
  { title: 'Lett’S talk', text: 'Comunidad privada de mujeres. Reina VIP incluye una videollamada grupal mensual con Scarlett.' },
  { title: 'Eventos', text: 'Eventos exclusivos solo para alumnas y descuento o entrada gratis a los eventos que organiza Scarlett.' },
  { title: 'Marcas', text: 'Descuentos en las marcas con las que trabaja Scarlett: ropa deportiva, suplementos, implementos.' },
  { title: 'Reina VIP', text: 'Una videollamada individual con Scarlett cada dos meses y un canal directo con ella.' },
]

export const STEPS = [
  { title: 'Eliges tu plan', text: 'Pagas con tarjeta en PayPhone. El correo de tu compra será el de tu cuenta.' },
  { title: 'Completas 5 pasos', text: 'Entra en Mi asesoría y cuéntame tu objetivo, tu experiencia y dónde entrenas.' },
  { title: 'Entrena paso a paso', text: 'Recibe tu plan de 4 semanas. Sigue los ejercicios y descansos, registra el peso y consulta la carga sugerida para tu próxima sesión.' },
]

/** Certificaciones de Scarlett, tal como figuran en los originales (fotos en public/certificaciones, revisadas el 06/12/2026). */
export const CERTS = [
  { file: 'issa', seal: 'ISSA', org: 'International Sports Sciences Association', where: 'Estados Unidos',
    title: 'Certified Personal Trainer', badge: 'Vigente',
    meta: [['Emitido', 'Junio 2026'], ['Vigente hasta', 'Junio 2028'], ['N.º', '6418197']],
    url: 'https://www.issaonline.com/', site: 'issaonline.com' },
  { file: 'ifbb', seal: 'IFBB', org: 'Federación Internacional de Culturismo y Fitness', where: 'Internacional',
    title: 'Instructora especializada en musculación', badge: 'Diploma',
    meta: [['Emitido', 'Febrero 2025'], ['N.º', 'IFBB-C/56373']],
    url: 'https://ifbb.com/', site: 'ifbb.com' },
  { file: 'espe', seal: 'ESPE', org: 'Universidad de las Fuerzas Armadas ESPE · IFBB Academy', where: 'Ecuador',
    title: 'Curso Internacional Entrenador de Musculación', badge: 'Aprobado',
    meta: [['Duración', '80 horas'], ['Emitido', 'Febrero 2025'], ['Registro', 'N.º 187']],
    url: 'https://www.espe.edu.ec/', site: 'espe.edu.ec' },
  { file: 'feficulp', seal: 'FEF', org: 'Federación Ecuatoriana de Fisicoculturismo y Levantamiento de Potencia', where: 'Ecuador',
    title: 'Certificación Nacional de Entrenador de Musculación', badge: 'Aprobado',
    meta: [['Duración', '80 horas'], ['Período', 'Nov 2024 – Feb 2025']],
    url: '', site: '' },
  { file: 'rcp', seal: 'CPR', org: 'International CPR Institute', where: 'Estados Unidos',
    title: 'RCP y DEA: adultos, niños y bebés', badge: 'Vigente',
    meta: [['Emitido', 'Junio 2026'], ['Vigente hasta', 'Junio 2028'], ['N.º', '1159277']],
    url: 'https://app.icpri.com/verify/', site: 'Verificar en icpri.com' },
]
export type Cert = (typeof CERTS)[number]

/** Las preguntas del formulario y lo que cada una decide en el plan. */
export const ANSWERS = [
  { q: 'Tu objetivo', a: 'Bajar grasa, ganar músculo, las dos cosas o ganar fuerza.' },
  { q: 'Cómo responde tu cuerpo', a: 'Si te cuesta subir de peso, si subes en abdomen o en cadera y piernas.' },
  { q: 'Tu experiencia con pesas', a: 'Desde cero hasta más de 2 años entrenando constante.' },
  { q: 'Dónde y cuántos días', a: 'En casa con mancuernas u objetos con peso de 2 a 4 días, o en el gym de 2 a 5 días.' },
  { q: 'Lesiones y salud', a: 'Rodilla, espalda, hombro, embarazo o postparto, condición hormonal. Scarlett lo revisa antes.' },
  { q: 'Tu relación con la comida', a: 'Para que entrenes sin culpa ni castigo por lo que comes.' },
  { q: 'Lo que te ha frenado', a: 'Tiempo, constancia, miedo a las pesas o un estancamiento.' },
]
