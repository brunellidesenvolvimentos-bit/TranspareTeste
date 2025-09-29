const CACHE_NAME = 'transpare-cache-v1';
const urlsToCache = [
  './',
  './index.html',
  './style.css',
  './database.js',
  './auth.js',
  './script.js',
  './logo.png',
  './logohorizontal2.png',
  './LogoTransparente.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cache aberto');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        return response || fetch(event.request);
      })
  );
});