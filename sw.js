/**
 * CIGA – Prueba sin internet
 * Service Worker: guarda la aplicación en el celular para que abra sin conexión.
 * Para publicar una versión nueva, cambie el número de CACHE (v1 → v2).
 */
const CACHE = 'ciga-prueba-v3';
const ARCHIVOS = ['./', './index.html', './manifest.json', './icono.svg'];

self.addEventListener('install', evento => {
  evento.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ARCHIVOS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', evento => {
  evento.waitUntil(
    caches.keys()
      .then(claves => Promise.all(claves.filter(c => c !== CACHE).map(c => caches.delete(c))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', evento => {
  const solicitud = evento.request;
  if (solicitud.method !== 'GET') return;

  // Las llamadas a Apps Script (otro dominio) van siempre directo a internet.
  if (new URL(solicitud.url).origin !== self.location.origin) return;

  evento.respondWith(
    caches.match(solicitud, { ignoreSearch: true }).then(enCache => {
      const desdeRed = fetch(solicitud)
        .then(respuesta => {
          if (respuesta && respuesta.ok) {
            const copia = respuesta.clone();
            caches.open(CACHE).then(cache => cache.put(solicitud, copia));
          }
          return respuesta;
        })
        .catch(() => {
          if (enCache) return enCache;
          if (solicitud.mode === 'navigate') return caches.match('./index.html');
          return new Response('', { status: 504, statusText: 'Sin conexión' });
        });

      // Primero lo guardado (abre al instante y sin internet); se actualiza en segundo plano.
      return enCache || desdeRed;
    })
  );
});
