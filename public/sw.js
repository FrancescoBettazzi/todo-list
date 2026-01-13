// public/sw.js
self.addEventListener('install', (e) => {
  console.log('[Service Worker] Install');
});

self.addEventListener('fetch', (e) => {
  // Risponde normalmente alle richieste
  e.respondWith(fetch(e.request));
});