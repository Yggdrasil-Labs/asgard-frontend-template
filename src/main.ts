import i18n, { getCurrentLocale, initI18n } from '@locales/i18n'
import App from '@/App.vue'
import StartupError from '@/app/shell/StartupError.vue'
import router from '@/router'
import { createAppPinia } from '@/stores/pinia'
import { initAppSettings, updateLanguageAttribute } from '@/utils/initApp'
import '@scss/main.scss'

async function bootstrap() {
  // 初始化应用设置
  initAppSettings()

  if (!(await initI18n())) {
    const locale = getCurrentLocale()
    updateLanguageAttribute(locale)
    createApp(StartupError, { locale }).mount('#app')
    return
  }

  const app = createApp(App)
  app.use(createAppPinia())
  app.use(router)
  app.use(i18n)

  app.mount('#app')
}

void bootstrap()
