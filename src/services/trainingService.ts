import APIBase from './httpBase'
import type { ApiResponse } from './authService'

export interface Dose { sets: number; min: number; max: number; unit: 'reps' | 's' | 'm' | 'pasos'; perSide: boolean; each: boolean }
export interface PlanExercise { id: string; name: string; dose: Dose; doseLabel: string; note: string | null; big: boolean; restSeconds: number; coachNote?: string | null }
export interface PlanDay { key: string; label: string; exercises: PlanExercise[] }
export interface LoggedSet { weight: number | null; reps: number | null; rir: number | null }
export interface WeekInfo { week: number; rir: string; target: number; focus: string }

export interface TrainingData {
  plan: {
    id: string
    status: 'review' | 'active'
    title: string
    reason: string
    coachNote?: string | null
    place: 'gym' | 'home'
    days: PlanDay[]
    schedule: string[][]
  } | null
  weeks?: WeekInfo[]
  videos?: Record<string, string>
  mobility?: string[]
  firstLesson?: { key: string; exercise: string } | null
  completed?: { week: number; session: number; dayKey: string; completedAt: string }[]
  next?: { week: number; session: number; dayKey: string } | null
  suggestions?: Record<string, { weight: number | null; text: string; last: LoggedSet[] | null }>
}

export interface ProgressData {
  sessions: number
  exercises: { name: string; history: { date: string; week: number; weight: number | null; reps: number | null }[] }[]
}

class TrainingService extends APIBase {
  video(key: string) {
    return this.get<ApiResponse<{ url: string; expiresAt: number }>>(`training/video/${encodeURIComponent(key)}`)
  }

  plan() {
    return this.get<ApiResponse<TrainingData>>('training/plan')
  }

  saveSession(payload: { week: number; session: number; entries: { exerciseId: string; sets: LoggedSet[] }[] }) {
    return this.post<ApiResponse<TrainingData>>('training/sessions', payload)
  }

  progress() {
    return this.get<ApiResponse<ProgressData>>('training/progress')
  }

  adminPlan(intakeId: string) {
    return this.get<ApiResponse<AdminPlanData>>(`admin/coaching/intakes/${intakeId}/plan`)
  }

  adminSavePlan(intakeId: string, payload: { coachNote: string | null; days: { key: string; exercises: Pick<PlanExercise, 'id' | 'name' | 'doseLabel' | 'note' | 'coachNote'>[] }[] }) {
    return this.put<ApiResponse<AdminPlanData>>(`admin/coaching/intakes/${intakeId}/plan`, payload)
  }

  approvePlan(intakeId: string) {
    return this.put<ApiResponse<{ status: string }>>(`admin/coaching/intakes/${intakeId}/approve-plan`, {})
  }
}

export interface AdminPlanData {
  plan: { status: 'active' | 'review'; title: string; place: 'gym' | 'home'; coachNote: string | null; days: PlanDay[]; schedule: string[][]; editedAt: string | null } | null
  sessions?: number
}

export const trainingService = new TrainingService()

/** Nombre del día para mostrar: "Día A" o "Día 1 · Inferior (glúteo)". */
export const dayTitle = (d: PlanDay) => (d.label.startsWith('Día') ? d.label : `Día ${d.key} · ${d.label}`)
