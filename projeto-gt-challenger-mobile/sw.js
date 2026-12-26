const CACHE_NAME = 'gt-challenge-v41';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
    event.respondWith(
        fetch(event.request)
            .then(response => {
                // Versão e APK nunca ficam em cache: a conferência
                // de atualização precisa enxergar o arquivo novo.
                const endereco = new URL(event.request.url);
                const arquivoAtualizacao =
                    endereco.pathname.endsWith('/versao.json') ||
                    endereco.pathname.endsWith('.apk');
                if (!arquivoAtualizacao) {
                    const resClone = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(event.request, resClone));
                }
                return response;
            })
            .catch(() => caches.match(event.request))
    );
});
