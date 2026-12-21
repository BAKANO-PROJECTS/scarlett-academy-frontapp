// Tipos del panel de la alumna (cursos, comunidad, recetas y suscripción).

export interface Lesson {
  id: string
  title: string
  duration: string
  isLocked: boolean
  isCompleted: boolean
  videoUrl?: string
  description: string
}

export interface Course {
  id: string
  title: string
  subtitle: string
  thumbnail: string
  progress: number
  totalLessons: number
  completedLessons: number
  category: string
  totalDuration: string
  lessons: Lesson[]
}

export interface Comment {
  id: string
  author: string
  avatar: string
  authorPicture: string | null
  content: string
  date: string
  likes: number
}

export interface Achievement {
  id: string
  title: string
  description: string
  iconClass: string
  unlockedAt: string | null
  isLocked: boolean
}

export interface LiveClass {
  id: string
  title: string
  description: string
  type: string
  date: string
  time: string
  duration: string
  coach: string
  isLive: boolean
  zoomUrl?: string
}

export interface ScheduleItem {
  id: string
  day: string
  time: string
  title: string
  type: 'live' | 'qa' | 'workshop' | 'review'
}

export interface Recipe {
  id: string
  title: string
  category: 'desayuno' | 'almuerzo' | 'cena' | 'snack' | 'postre'
  image: string
  calories: number
  protein: number
  carbs: number
  fats: number
  time: string
  servings: number
  ingredients: string[]
  instructions: string[]
  tags: string[]
}

export interface Subscription {
  status: 'none' | 'pending' | 'active'
  plan: 'reto' | 'monthly' | 'quarterly' | 'semester' | 'annual' | null
  startedAt: string | null
  expiresAt: string | null
  amount: number | null
}
