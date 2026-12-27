import vue from '@vitejs/plugin-vue'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Genera sw.js con todo lo publicado, para poder jugar sin conexión.
function serviceWorker() {
  return {
    name: 'service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const statics = readdirSync('public', { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && !f.name.startsWith('.'))
        .map((f) => `${f.parentPath}/${f.name}`)
      const files = ['./', ...Object.keys(bundle), ...statics.map((f) => f.replace(/^public\//, ''))]

      // La versión cambia si cambia cualquier archivo: así se renueva la caché.
      const hash = createHash('sha256').update(files.join())
      for (const file of statics) hash.update(readFileSync(file))

      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `const CACHE = 'witchers-${hash.digest('hex').slice(0, 8)}'
const FILES = ${JSON.stringify(files)}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('witchers-') && k !== CACHE).map((k) => caches.delete(k))),
    ),
  )
})

// Primero la caché; lo de fuera (las fuentes) se guarda al pedirlo.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  event.respondWith(
    caches.match(event.request, { ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(event.request).then((response) => {
          if (new URL(event.request.url).hostname.startsWith('fonts.')) {
            const copy = response.clone()
            caches.open(CACHE).then((cache) => cache.put(event.request, copy))
          }
          return response
        }),
    ),
  )
})
`,
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // Rutas relativas: funciona igual en la raíz de un dominio o en una subcarpeta.
  base: './',
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [vue(), serviceWorker()],
})
