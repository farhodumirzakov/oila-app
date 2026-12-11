
const scope = self.registration.scope;
const prefix = 'oila-shell:' + new URL(scope).pathname + ':';
const cacheName = prefix + "7f43cf037e5c396a";
const core = ["index.html","assets/index-64F4wVuh.css","assets/index-CPoSwseU.js"].map(path => new URL(path, scope).href);
const extras = ["manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png","assets/manrope-cyrillic-wght-normal-DfGDO6bq.woff2","assets/manrope-greek-wght-normal-DYTlBpHj.woff2","assets/manrope-latin-ext-wght-normal-C-cYlMBm.woff2","assets/manrope-latin-wght-normal-B6Sd7_ZV.woff2","assets/manrope-vietnamese-wght-normal-CYN2vEce.woff2"].map(path => new URL(path, scope).href);
const cacheable = new Set([...core, ...extras]);
const index = core[0];
const reload = url => new Request(url, { cache: 'reload' });

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(async cache => {
    await cache.addAll(core.map(reload));
    await Promise.allSettled(extras.map(url => cache.add(reload(url))));
  }));
});
self.addEventListener('message', event => {
  if (event.data === 'activate-update') event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  if (request.mode === 'navigate' && (url.href === scope || url.href === index)) {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(index)).then(response => response || fetch(request)));
  } else if (cacheable.has(url.href)) {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(url.href)).then(response => response || fetch(request)));
  }
});
