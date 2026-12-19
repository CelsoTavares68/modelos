// SCC - Gestão Clínica Master — funcionamento sem internet.
// Troque o nome do cache a cada versão nova para o aparelho atualizar.
const CACHE = 'agendamento-v2';
const ARQUIVOS = [
    '.',
    'index.html',
    'style.css',
    'script.js',
    'manifest.json',
    'icon.png',
    'icon-512.png',
    'libs/jspdf.umd.min.js',
    'libs/jspdf.plugin.autotable.min.js'
];

self.addEventListener('install', (evento) => {
    evento.waitUntil(
        caches.open(CACHE)
            .then((cache) => cache.addAll(ARQUIVOS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (evento) => {
    evento.waitUntil(
        caches.keys()
            .then((nomes) => Promise.all(
                nomes.filter((nome) => nome !== CACHE)
                     .map((nome) => caches.delete(nome))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (evento) => {
    if (evento.request.method !== 'GET') return;
    evento.respondWith(
        caches.match(evento.request, { ignoreSearch: true }).then((guardado) => {
            const rede = fetch(evento.request).then((resposta) => {
                if (resposta && resposta.ok) {
                    const copia = resposta.clone();
                    caches.open(CACHE).then((cache) => cache.put(evento.request, copia));
                }
                return resposta;
            }).catch(() => guardado);
            return guardado || rede;
        })
    );
});
