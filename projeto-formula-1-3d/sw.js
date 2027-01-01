// Fórmula 1-3D - guarda os arquivos para abrir sem internet.
const CACHE = 'formula-1-3d-v30';
const ARQUIVOS = [
    'index.html',
    'style.css',
    'script.js',
    'manifest.json',
    'icon.png',
    'icon-512.png',
    'logo.png',
    'libs/three.min.js'
];

self.addEventListener('install', (evento) => {
    evento.waitUntil(
        caches.open(CACHE).then((cache) => cache.addAll(ARQUIVOS))
    );
    self.skipWaiting();
});

self.addEventListener('activate', (evento) => {
    evento.waitUntil(
        caches.keys().then((nomes) => Promise.all(
            nomes.filter((nome) => nome !== CACHE).map((nome) => caches.delete(nome))
        ))
    );
    self.clients.claim();
});

self.addEventListener('fetch', (evento) => {
    evento.respondWith(
        caches.match(evento.request).then((guardado) => guardado || fetch(evento.request))
    );
});
