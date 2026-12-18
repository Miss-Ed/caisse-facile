// Garde l'appli dans le téléphone pour qu'elle marche sans Internet.
const VERSION = "caisse-facile-v6";
const FICHIERS = ["./", "index.html", "manifest.json", "icone.svg", "icone-192.png", "icone-512.png", "icone-maskable.png", "polices/bricolage.woff2", "polices/figtree.woff2"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // Réseau d'abord (pour recevoir les mises à jour), sinon la copie gardée.
  e.respondWith(
    fetch(e.request).then(r => {
      const copie = r.clone();
      caches.open(VERSION).then(c => c.put(e.request, copie));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
