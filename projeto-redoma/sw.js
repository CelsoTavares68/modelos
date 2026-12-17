// Agenda Redoma — offline de verdade.
// Antes: o service worker nunca era registrado e, mesmo se fosse,
// apagava todos os caches (inclusive o atual) e nunca guardava nada,
// então a agenda não abria sem internet. Agora os arquivos ficam
// guardados e são atualizados quando há conexão.
const CACHE = 'agenda-redoma-v6';
const ARQUIVOS = ['./', 'index.html', 'style.css', 'script.js', 'manifest.json', 'icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ARQUIVOS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Rede primeiro (para pegar a versão nova), cache como reserva offline.
  e.respondWith(
    fetch(e.request)
      .then(resposta => {
        const copia = resposta.clone();
        caches.open(CACHE).then(cache => cache.put(e.request, copia));
        return resposta;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })
        .then(guardado => guardado || caches.match('index.html')))
  );
});
