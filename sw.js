// Permite abrir la página de captura aunque no haya internet.
const CACHE = 'ciga-captura-v1';
const ARCHIVOS = [
  './captura.html',
  'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // Página: primero internet (para recibir cambios), si falla usa la copia guardada.
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((r) => { const copia = r.clone(); caches.open(CACHE).then((c) => c.put('./captura.html', copia)); return r; })
        .catch(() => caches.match('./captura.html'))
    );
    return;
  }
  // Librería y demás: primero la copia guardada.
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
