import { createApp } from 'vue'
import { createPinia } from 'pinia'

import '@fontsource-variable/bricolage-grotesque'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import './styles/main.css'

import App from './App.vue'
import router from './router'
import i18n, { initLocale } from './i18n'
import { setupHttp } from './api/http'
import { useAuthStore } from './stores/auth'

async function bootstrap() {
  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia)
  app.use(i18n)

  // Connect the HTTP layer to the auth store, router and i18n without circular imports.
  const auth = useAuthStore(pinia)
  setupHttp({
    getAccessToken: () => auth.accessToken,
    getLocale: () => i18n.global.locale.value,
    onAuthFailure: () => {
      auth.clear()
      router.replace({ name: 'login' })
    },
  })

  await initLocale() // load the saved / browser language before first paint
  app.use(router)
  app.mount('#app')
}

bootstrap()
