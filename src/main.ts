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

function expireSession() {
  if (!userStore.isAuthenticated) return
  userStore.clear()
  const route = router.currentRoute.value
  if (route.meta.requiresAuth) void router.replace(loginFor(route, true))
}

window.addEventListener('auth:token-expired', expireSession)
window.addEventListener('storage', event => {
  if (event.key === 'access_token' && !event.newValue && !localStorage.getItem('access_token')) expireSession()
})

app.use(router)

router.isReady().then(() => {
  app.mount('#app')
})
