import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { publicRoutes } from './routes/public'
import { dashboardRoutes } from './routes/dashboard'
import { adminRoutes } from './routes/admin'
import { accessGuard, seoAfterEach } from './guards'

const routes: RouteRecordRaw[] = [
  ...publicRoutes,
  ...dashboardRoutes,
  ...adminRoutes,
  // 404 → home
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (to, _from, savedPosition) => {
    if (savedPosition) return savedPosition
    if (to.hash) {
      const offset = 96 // altura del header (--header-h)
      return {
        el: to.hash,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        top: offset,
      }
    }
    return { top: 0, behavior: 'instant' }
  },
})

router.beforeEach(accessGuard)
router.afterEach(seoAfterEach)
router.afterEach((to, from, failure) => {
  if (failure || typeof fbq === 'undefined' || !['home', 'coaching', 'presale', 'media-kit'].includes(String(to.name))) return
  if (from.matched.length && from.path !== to.path) fbq('track', 'PageView')
  if (from.path === to.path && from.matched.length) return
  if (to.name === 'presale') {
    fbq('track', 'ViewContent', { content_name: 'Planes de entrenamiento online' })
  } else if (to.name === 'coaching' && !(from.name === 'presale' && (to.query.empezar || to.query.comprar))) {
    fbq('track', 'ViewContent', { content_name: 'Asesorías online' })
  }
})

export default router
