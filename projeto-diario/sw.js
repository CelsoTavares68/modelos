// Service worker do Meu Diário Livro: guarda os arquivos para abrir offline.
const CACHE = 'meu-diario-v2';
const ARQUIVOS = [
  'index.html', 'style.css', 'script.js', 'funcoes-editor.js', 'manifest.json',
  'icon.png', 'icon-512.png', 'libs/html2pdf.bundle.min.js'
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
