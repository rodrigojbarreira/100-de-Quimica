/* Service worker mínimo: permite instalar a app e abre o ecrã rapidamente.
   As partes em tempo real (/api) vão sempre à rede. */
const CACHE = 'q100-v8';
const SHELL = ['/jogar', '/play.html', '/css/app.css', '/css/phone.css', '/css/games.css', '/js/core.js', '/js/sound.js', '/js/draw.js', '/js/phone.js',
  '/js/games/quiz.js', '/js/games/dupla.js', '/js/games/mimica.js', '/js/games/pictionary.js', '/js/games/gartic.js',
  '/js/games/tabu.js', '/js/games/categorias.js', '/js/games/mestre.js', '/js/games/nostalgia.js',
  '/themes/natal/theme.css', '/themes/natal/theme.js', '/fonts/Anton.woff', '/fonts/DMSans.woff', '/icons/icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  // rede primeiro (para receber sempre a versão mais recente), cache se não houver rede
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('/play.html')))
  );
});
