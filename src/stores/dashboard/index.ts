import { defineStore } from 'pinia'
import type { LiveClass, Recipe } from './types'
import { coursesData } from './courses'
import { recipesData } from './recipes'
import {
  achievementsData,
  commentsData,
  liveClassesData,
  scheduleData,
  subscriptionData,
} from './community'

export type {
  Lesson,
  Course,
  Comment,
  Achievement,
  LiveClass,
  ScheduleItem,
  Recipe,
  Subscription,
} from './types'

export const useDashboardStore = defineStore('dashboard', {
  state: () => ({
    courses: coursesData,
    comments: commentsData,
    achievements: achievementsData,
    liveClasses: liveClassesData,
    schedule: scheduleData,
    recipes: recipesData,
    subscription: subscriptionData,
  }),

  getters: {
    courseById: (state) => {
      return (id: string) => state.courses.find((c) => c.id === id)
    },
    lessonById: (state) => {
      return (courseId: string, lessonId: string) => {
        const course = state.courses.find((c) => c.id === courseId)
        return course?.lessons.find((l) => l.id === lessonId)
      }
    },
    nextLiveClass: (state): LiveClass | null => {
      const now = new Date()
      const upcoming = state.liveClasses
        .map((live) => ({ ...live, dateObj: new Date(`${live.date}T${live.time}`) }))
        .filter((live) => live.dateObj > now)
        .sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime())
      return upcoming[0] ?? null
    },
    completedAchievements: (state) => state.achievements.filter((a) => !a.isLocked),
    recipeById: (state) => {
      return (id: string) => state.recipes.find((r) => r.id === id)
    },
    recipesByCategory: (state) => {
      return (category: Recipe['category'] | 'todas') => {
        if (category === 'todas') return state.recipes
        return state.recipes.filter((r) => r.category === category)
      }
    },
    totalProgress: (state) => {
      const totalLessons = state.courses.reduce((acc, c) => acc + c.totalLessons, 0)
      const completedLessons = state.courses.reduce((acc, c) => acc + c.completedLessons, 0)
      return totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100)
    },
  },

  actions: {
    completeLesson(courseId: string, lessonId: string) {
      const course = this.courses.find((c) => c.id === courseId)
      const lesson = course?.lessons.find((l) => l.id === lessonId)
      if (course && lesson && !lesson.isCompleted) {
        lesson.isCompleted = true
        course.completedLessons += 1
        course.progress = Math.round((course.completedLessons / course.totalLessons) * 100)
      }
    },

    addComment(content: string, authorName: string, authorPicture: string | null = null) {
      const initials = authorName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
      this.comments.unshift({
        id: `c-${Date.now()}`,
        author: authorName,
        avatar: initials || 'YO',
        authorPicture,
        content,
        date: new Date().toISOString(),
        likes: 0,
      })
    },
  },
})
