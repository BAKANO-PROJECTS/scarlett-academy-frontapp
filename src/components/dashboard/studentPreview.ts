import { inject, reactive, type InjectionKey } from 'vue'
import type { MyCoaching } from '@/services/coachingService'
import type { LoggedSet, PlanDay, ProgressData, TrainingData } from '@/services/trainingService'

// La vista de alumna vive en la memoria del panel. No usa otra cuenta ni envía sesiones.
export const previewKey: InjectionKey<ReturnType<typeof createStudentPreview>> = Symbol('studentPreview')
export const useStudentPreview = () => inject(previewKey, null)

export function createStudentPreview() {
  const today = new Date()
  const accessUntil = new Date(+today + 30 * 86400000).toISOString()
  const account: MyCoaching = {
    name: 'Valentina', accessUntil,
    intake: {
      status: 'paid', plan: 'Mensual', suggestedPlan: 'Mensual', reviewed: true,
      createdAt: today.toISOString(), paidAt: today.toISOString(),
      answers: { goal: 'muscle', place: 'gym', days: '2-3' },
    },
  }
  const days: PlanDay[] = [
    { key: 'A', label: 'Piernas y glúteos', exercises: [] },
    { key: 'B', label: 'Espalda y hombros', exercises: [] },
    { key: 'C', label: 'Cuerpo completo', exercises: [] },
  ]
  const names = [
    ['Prensa de piernas', 'Hip thrust con barra', 'Peso muerto rumano'],
    ['Jalón al pecho', 'Remo con mancuernas', 'Press de hombros'],
    ['Sentadilla con mancuerna', 'Press de pecho', 'Remo en polea'],
  ]
  for (const [index, day] of days.entries()) {
    day.exercises = names[index]!.map((name, i) => ({
      id: day.key + i, name, dose: { sets: 3, min: 10, max: 12, unit: 'reps', perSide: false, each: false },
      doseLabel: '3 × 10–12', big: i === 0, restSeconds: i === 0 ? 120 : 60, note: null,
    }))
  }
  const training = reactive<TrainingData>({
    plan: {
      id: 'vista-alumna', status: 'active', title: 'Fuerza · 3 días por semana', place: 'gym', days,
      reason: 'Registra tus cargas en cada sesión para ver cómo progresas durante las cuatro semanas.',
      schedule: Array.from({ length: 4 }, () => days.map(day => day.key)),
    },
    weeks: ['Técnica', 'Repeticiones', 'Progresión', 'Consolidación'].map((focus, i) => ({
      week: i + 1, target: i < 2 ? 3 : 2, rir: i < 2 ? '3' : '2', focus,
    })),
    completed: [], next: { week: 1, session: 0, dayKey: 'A' }, suggestions: {},
  })
  const progress = reactive<ProgressData>({ sessions: 0, exercises: [] })
  function save(week: number, session: number, entries: { exerciseId: string; sets: LoggedSet[] }[]) {
    const date = new Date().toISOString()
    const day = days[session]!
    const done = training.completed!
    if (!done.some(s => s.week === week && s.session === session)) {
      done.push({ week, session, dayKey: day.key, completedAt: date })
    }
    for (const entry of entries) {
      const name = day.exercises.find(ex => ex.id === entry.exerciseId)?.name
      const best = [...entry.sets].sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0))[0]
      if (!name || !best) continue
      let item = progress.exercises.find(ex => ex.name === name)
      if (!item) {
        item = { name, history: [] }
        progress.exercises.push(item)
      }
      item.history.push({ date, week, weight: best.weight, reps: best.reps })
      training.suggestions![entry.exerciseId] = { weight: best.weight, last: entry.sets, text: 'Revisa tu última carga antes de empezar.' }
    }
    progress.sessions = done.length
    training.next = null
    for (let w = 1; w <= 4; w++) {
      const next = days.findIndex((_, s) => !done.some(d => d.week === w && d.session === s))
      if (next < 0) continue
      training.next = { week: w, session: next, dayKey: days[next]!.key }
      break
    }
    return training
  }
  return { account, training, progress, save }
}
