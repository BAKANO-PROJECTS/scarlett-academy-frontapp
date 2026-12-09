import type { Achievement, Comment, LiveClass, ScheduleItem, Subscription } from './types'

export const commentsData: Comment[] = [
  {
    id: 'c1',
    author: 'María G.',
    avatar: 'MG',
    authorPicture: null,
    content: 'Esta clase me cambió la perspectiva. ¡Gracias Scarlett!',
    date: '2026-06-18T10:30:00Z',
    likes: 12,
  },
  {
    id: 'c2',
    author: 'Ana R.',
    avatar: 'AR',
    authorPicture: null,
    content: '¿Alguien más hizo el ejercicio de la clase 2? Me costó un poco pero valió la pena.',
    date: '2026-06-19T14:15:00Z',
    likes: 8,
  },
  {
    id: 'c3',
    author: 'Carla T.',
    avatar: 'CT',
    authorPicture: null,
    content: 'Me encanta la calidad del contenido. Muy claro y aplicable.',
    date: '2026-06-20T09:00:00Z',
    likes: 5,
  },
]

export const achievementsData: Achievement[] = [
  {
    id: 'a1',
    title: 'Primeros pasos',
    description: 'Completaste tu primera clase.',
    iconClass: 'fa-solid fa-shoe-prints',
    unlockedAt: '2026-06-18T10:00:00Z',
    isLocked: false,
  },
  {
    id: 'a2',
    title: 'Constancia',
    description: 'Completaste 5 clases.',
    iconClass: 'fa-solid fa-fire',
    unlockedAt: null,
    isLocked: true,
  },
  {
    id: 'a3',
    title: 'Comunidad',
    description: 'Dejaste tu primer comentario.',
    iconClass: 'fa-solid fa-comments',
    unlockedAt: '2026-06-19T16:00:00Z',
    isLocked: false,
  },
  {
    id: 'a4',
    title: 'En vivo',
    description: 'Asististe a tu primera clase en vivo.',
    iconClass: 'fa-solid fa-video',
    unlockedAt: null,
    isLocked: true,
  },
  {
    id: 'a5',
    title: 'Transformación',
    description: 'Completaste tu primer curso.',
    iconClass: 'fa-solid fa-trophy',
    unlockedAt: null,
    isLocked: true,
  },
]

export const liveClassesData: LiveClass[] = [
  {
    id: 'live-1',
    title: 'Q&A con Scarlett: nutrición sin miedo',
    description: 'Sesión de preguntas y respuestas sobre nutrición sin restricciones.',
    type: 'qa',
    date: '2026-06-23',
    time: '19:00',
    duration: '60 min',
    coach: 'Scarlett Cordova',
    isLive: false,
    zoomUrl: '#',
  },
  {
    id: 'live-2',
    title: 'Entrenamiento funcional grupal',
    description: 'Entrenamiento grupal enfocado en funcionalidad y movimiento.',
    type: 'live',
    date: '2026-06-25',
    time: '07:00',
    duration: '45 min',
    coach: 'Scarlett Cordova',
    isLive: false,
    zoomUrl: '#',
  },
  {
    id: 'live-3',
    title: 'Cierre de mes: celebrar resultados',
    description: 'Celebremos juntos los logros del mes y planifiquemos el siguiente.',
    type: 'workshop',
    date: '2026-06-28',
    time: '18:00',
    duration: '90 min',
    coach: 'Scarlett Cordova',
    isLive: false,
    zoomUrl: '#',
  },
]

export const scheduleData: ScheduleItem[] = [
  { id: 's1', day: 'Lunes', time: '07:00', title: 'Entrenamiento en vivo', type: 'live' },
  { id: 's2', day: 'Martes', time: '12:00', title: 'Preguntas y respuestas', type: 'qa' },
  { id: 's3', day: 'Miércoles', time: '19:00', title: 'Taller de nutrición', type: 'workshop' },
  { id: 's4', day: 'Jueves', time: '07:00', title: 'Entrenamiento en vivo', type: 'live' },
  { id: 's5', day: 'Viernes', time: '18:00', title: 'Revisión de avances', type: 'review' },
  { id: 's6', day: 'Sábado', time: '09:00', title: 'Mentoría grupal', type: 'workshop' },
]

export const subscriptionData: Subscription = {
  status: 'active',
  plan: 'annual',
  startedAt: '2026-06-15T00:00:00Z',
  expiresAt: '2027-06-15T23:59:59Z',
  amount: 297,
}
