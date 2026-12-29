import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { loginFor } from './router/guards'
import { useUserStore } from '@/stores/user'
import AppSelect from '@/components/ui/AppSelect.vue'
import '@/styles/global.scss'

const app = createApp(App)
app.component('AppSelect', AppSelect)

const pinia = createPinia()
app.use(pinia)

const userStore = useUserStore()
userStore.hydrate()

window.addEventListener('auth:token-expired', () => {
  if (!userStore.isAuthenticated) return
  userStore.clear()
  const route = router.currentRoute.value
  if (route.meta.requiresAuth) void router.replace(loginFor(route, true))
})

app.use(router)

router.isReady().then(() => {
  app.mount('#app')
})
