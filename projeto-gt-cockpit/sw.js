const CACHE = 'f1-cockpit-v59';
const ARQUIVOS = ['./', 'index.html', 'style.css', 'script.js', 'manifest.json', 'icon.png', 'icon-512.png', 'logo.png'];

self.addEventListener('install', (evento) => {
    evento.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (evento) => {
    evento.waitUntil(
        caches.keys()
            .then((nomes) => Promise.all(nomes.filter((nome) => nome !== CACHE).map((nome) => caches.delete(nome))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (evento) => {
    /* versao.json e o APK nunca ficam em cache: a conferencia
       de atualizacao precisa enxergar o arquivo novo */
    const endereco = new URL(evento.request.url);
    if (endereco.pathname.endsWith('/versao.json') ||
            endereco.pathname.endsWith('.apk')) {
        evento.respondWith(fetch(evento.request));
        return;
    }
    evento.respondWith(
        caches.match(evento.request).then((guardado) => guardado || fetch(evento.request))
    );
});
