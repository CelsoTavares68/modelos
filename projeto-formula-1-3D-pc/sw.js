// GT Challenge 3D PC — guarda os arquivos do jogo para abrir sem internet.
const CACHE = 'gt-challenge-3d-pc-v1';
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
            // Apaga só os caches antigos desta versão PC, sem
            // mexer no cache da versão de celular/tablet.
            return Promise.all(nomes.map(function (nome) {
                const antigoPc = nome.indexOf('gt-challenge-3d-pc-') === 0 &&
                    nome !== CACHE;
                return antigoPc ? caches.delete(nome) : null;
            }));
        }).then(function () {
            return self.clients.claim();
        })
    );
});

self.addEventListener('fetch', function (evento) {
    // O versao.json nunca fica em cache: a conferência de
    // atualização precisa enxergar o arquivo novo.
    const endereco = new URL(evento.request.url);
    if (endereco.pathname.endsWith('/versao.json')) {
        evento.respondWith(fetch(evento.request));
        return;
    }
    // Procura só no cache desta versão PC (o endereço é o
    // mesmo do site, então não pode pegar arquivo da outra).
    evento.respondWith(
        caches.open(CACHE).then(function (cache) {
            return cache.match(evento.request);
        }).then(function (guardado) {
            return guardado || fetch(evento.request);
        })
    );
});
