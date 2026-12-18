// Service worker do Gestor Fiscal Pro: guarda os arquivos para abrir offline.
const CACHE = 'gestor-fiscal-v2';
const ARQUIVOS = [
  'index.html', 'style.css', 'script.js', 'manifest.json',
  'icon.png', 'icon-512.png',
  'libs/jspdf.umd.min.js', 'libs/jspdf.plugin.autotable.min.js'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(
    ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
