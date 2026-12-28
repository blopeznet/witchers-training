import { createApp } from 'vue'
import './style.css'
import './styles/arcade-fx.css'
import './styles/landscape.css'
import App from './App.vue'

createApp(App).mount('#app')

// Solo en producción: en desarrollo la caché estorbaría.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
}
