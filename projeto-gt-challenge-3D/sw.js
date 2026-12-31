// GT Challenge 3D — guarda os arquivos do jogo para abrir sem internet.
const CACHE = 'gt-challenge-3d-v7';
const ARQUIVOS = [
    './',
    './index.html',
    './style.css',
    './script.js',
    './manifest.json',
    './logo.png',
    './icon.png',
    './icon-512.png',
    './libs/three.min.js'
];

self.addEventListener('install', function (evento) {
    evento.waitUntil(
        caches.open(CACHE).then(function (cache) {
            return cache.addAll(ARQUIVOS);
        }).then(function () {
            return self.skipWaiting();
        })
    );
});

self.addEventListener('activate', function (evento) {
    evento.waitUntil(
        caches.keys().then(function (nomes) {
            return Promise.all(nomes.map(function (nome) {
                return nome === CACHE ? null : caches.delete(nome);
            }));
        }).then(function () {
            return self.clients.claim();
        })
    );
});

self.addEventListener('fetch', function (evento) {
    evento.respondWith(
        caches.match(evento.request).then(function (guardado) {
            return guardado || fetch(evento.request);
        })
    );
});
