// Speichert Latein-Schach für den Offline-Betrieb. VERSION setzt schach_bauen.py.
const VERSION = "latein-schach-d3bd0129";
const DATEIEN = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png",
                 "icon-maskable-512.png", "apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
// Nur eigene alte Stände löschen: der Vokabeltrainer liegt unter derselben Adresse
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(namen => Promise.all(
    namen.filter(n => n.startsWith("latein-schach-") && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(antwort => {
      if (antwort.ok) { const kopie = antwort.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(e.request, kopie))); }
      return antwort;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
