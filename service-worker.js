const CACHE = "circolari-v1";
const CDN = "https://cdnjs.cloudflare.com/ajax/libs/";
const FILE = ["./","index.html","css/style.css","js/cerca-eventi.js","js/lettura-file.js","js/calendario.js","manifest.json","icons/icon-192.png","icons/icon-512.png",
  CDN+"pdf.js/3.11.174/pdf.min.js", CDN+"pdf.js/3.11.174/pdf.worker.min.js", CDN+"mammoth/1.8.0/mammoth.browser.min.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE))));
// Prima la rete (per avere gli aggiornamenti), se manca si usa la cache
self.addEventListener("fetch", e => e.respondWith(fetch(e.request).catch(() => caches.match(e.request))));
