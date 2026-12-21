import APIBase from './httpBase'

export interface AcademyLesson {
  id?: string
  title: string
  body: string
  videoUrl: string
}

export interface AcademyDraft {
  title: string
  description: string
  category: string
  published: boolean
  cost?: number
  lessons: AcademyLesson[]
}

export interface AcademyCourse extends AcademyDraft {
  id: string
  version: number
  lessons: (AcademyLesson & { id: string })[]
}

export interface AcademySummary {
  id: string
  title: string
  description: string
  category: string
  published: boolean
  cost?: number
  total: number
  completed: number
}

export interface AcademyPage {
  items: AcademySummary[]
  total: number
}

class AcademyService extends APIBase {
  async list(page = 1, q = '', admin = false) {
    return (await this.get<AcademyPage>(`academy/${admin ? 'admin/' : ''}courses`, undefined, { params: { page, q } })).data
  }

  async read(id: string, admin = false) {
    return (await this.get<AcademyCourse & { completedIds: string[] }>(
      `academy/${admin ? 'admin/' : ''}courses/${encodeURIComponent(id)}`,
    )).data
  }

  async save(draft: AcademyDraft, id?: string, version?: number) {
    if (!id) return (await this.post<AcademyCourse>('academy/admin/courses', draft)).data
    return (await this.put<AcademyCourse>(`academy/admin/courses/${id}`, { ...draft, version })).data
  }

  async complete(id: string, lessonId: string) {
    return (await this.put<{ completedIds: string[] }>(`academy/courses/${id}/lessons/${lessonId}/complete`, {})).data
  }
}

export default new AcademyService()
