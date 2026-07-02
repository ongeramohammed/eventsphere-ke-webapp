const CACHE='eventsphere-ke-v5-functional-buttons';
const ASSETS=['./','./index.html','./styles.css','./app.js','./mvp.html','./mvp.css','./api-client.js','./mvp.js','./staff-app.html','./staff-app.js','./ticket.html','./ticket.js','./qr-tools.js','./assets/vendor/qrcode-generator.js','./assets/vendor/jsQR.js','./manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).catch(()=>caches.match(e.request).then(r=>r||caches.match('./mvp.html')))));
