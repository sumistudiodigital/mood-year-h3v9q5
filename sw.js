const CACHE = "mood-year-h3v9q5-v6";
const FILES = ["./", "./app-v6.js", "./content.js", "./corm-i.woff2", "./corm.woff2", "./hand2.woff2", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./m-apr.webp", "./m-aug.webp", "./m-dec.webp", "./m-dec26.webp", "./m-feb.webp", "./m-jan.webp", "./m-jul.webp", "./m-jun.webp", "./m-mar.webp", "./m-may.webp", "./m-nov.webp", "./m-oct.webp", "./m-sep.webp", "./mood-0.png", "./mood-1.png", "./mood-2.png", "./mood-3.png", "./mood-4.png", "./mood-5.png", "./mood-6.png", "./mood-7.png", "./mood-8.png", "./paper.jpg", "./index.html", "./logo.svg", "./manifest.webmanifest", "./style-v6.css"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("mood-year-h3v9q5") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// The page itself: try the network first (so updates arrive), but fall back to the saved copy
// quickly when there is no signal. Everything else: saved copy first.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const saved = await cache.match("./index.html");
      try {
        const net = fetch(req, {cache: "no-store"}).then(r => { if (r.ok) cache.put("./index.html", r.clone()); return r; });
        const timeout = new Promise((_, no) => setTimeout(() => no("slow"), saved ? 2500 : 15000));
        return await Promise.race([net, timeout]);
      } catch (err) {
        return saved || fetch(req);
      }
    })());
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch: true}).then(r => r || fetch(req).then(resp => {
    if (resp.ok && new URL(req.url).origin === location.origin) { const copy = resp.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return resp;
  })));
});
