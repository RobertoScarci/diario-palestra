// parte sempre dalla copia salvata, anche se il Mac è spento o non risponde
const CACHE = "palestra-1";
const FILES = ["./", "libera.html", "manifest.webmanifest", "icon-180.png",
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js"];
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const save = r => { if (r.ok || r.type === "opaque") { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; };
  const cached = () => caches.match(e.request, {ignoreSearch: true});
  if (e.request.mode === "navigate") {
    // subito la copia salvata; intanto si scarica quella nuova per la volta dopo
    const net = fetch(e.request).then(save);
    e.waitUntil(net.catch(() => {}));
    e.respondWith(cached().then(hit => hit || net));
  }
  else e.respondWith(cached().then(hit => hit || fetch(e.request).then(save)));
});
