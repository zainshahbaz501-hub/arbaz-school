// App: internet ho to hamesha naya version (network-first, 4 s tak), internet na ho to phone mein save version.
const CACHE = "aps-fees-v127";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./firebase-config.js", "./icons/icon-192.png", "./icons/icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
const STATIC_HOSTS = ["www.gstatic.com", "fonts.googleapis.com", "fonts.gstatic.com", "cdnjs.cloudflare.com"];
self.addEventListener("fetch", e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== "GET") return;
  // Firebase SDK, fonts, libraries: versioned files, cache-first
  if (STATIC_HOSTS.includes(u.hostname)){
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }))));
    return;
  }
  if (u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => {
    const net = fetch(req, {cache: "no-store"}).then(r => { if (r.ok) c.put(req, r.clone()); return r; });
    const fallback = () => c.match(req).then(hit => hit || c.match("./index.html"));
    const slow = new Promise(res => setTimeout(res, 4000)).then(fallback);   /* bohat dheema internet: purana version dikha do */
    return Promise.race([net.catch(fallback), slow.then(h => h || net)]);
  }));
});
// Notification par click: app khol kar Parent Portal (complaints) par le jao
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./#plinks";
  e.waitUntil(self.clients.matchAll({type: "window", includeUncontrolled: true}).then(list => {
    for (const c of list){ if ("focus" in c){ c.navigate ? c.navigate(url).catch(() => {}) : 0; return c.focus(); } }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
