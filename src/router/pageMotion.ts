import { nextTick } from 'vue'
import type { Router } from 'vue-router'

// Captura la vista anterior una vez cargado el módulo de destino. El cambio de
// cabecera y la restauración del scroll quedan dentro de la misma transición.
export function installPageMotion(router: Router) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const root = document.documentElement
  let active: ViewTransition | undefined

  router.beforeResolve((to, from) => {
    active?.skipTransition()
    if (!from.matched.length || reduced.matches || document.hidden) return
    if (from.path === to.path && (to.name !== 'coaching' || from.query.comprar === to.query.comprar)) return

    const rendered = new Promise<boolean>(resolve => {
      const remove = router.afterEach(async (target, _, failure) => {
        if (target !== to) return
        remove()
        await nextTick()
        resolve(!failure)
      })
    })
    const isPrivate = from.meta.requiresAuth || to.meta.requiresAuth || from.meta.requiresAdmin || to.meta.requiresAdmin
    if (!document.startViewTransition || isPrivate) {
      void rendered.then(success => {
        if (!success) return
        document.querySelector('.app__main')?.animate?.([{ opacity: .7 }, { opacity: 1 }], {
          duration: 220, easing: 'ease-out',
        })
      })
      return
    }

    return new Promise<void>(proceed => {
      root.dataset.pageMotion = from.query.comprar || to.name === 'presale' ? 'back' : 'forward'
      const transition = document.startViewTransition(async () => {
        proceed()
        if (!await rendered) transition.skipTransition()
      })
      active = transition
      void transition.finished.then(() => {
        if (active !== transition) return
        delete root.dataset.pageMotion
        active = undefined
      })
    })
  })
}
