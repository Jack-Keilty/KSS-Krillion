// Offline helper for slow Wi-Fi (the gym). After a device has opened the game once, its files are
// kept here, so a reload never waits on the network:
//   - each file is fetched fresh if the network answers within a couple of seconds,
//     and the saved copy is used if it doesn't (or there's no connection at all)
//   - fresh copies replace the saved ones, so the next load is up to date
// Only the game's own files and its libraries are handled; the live Firebase connection is not.
const CACHE = "kss-krillion-v1";
const WAIT_MS = 2500;   // how long to wait for the network before using the saved copy

const FILES = [
  "./", "index.html", "css/style.css", "css/fonts/VT323.woff2",
  "js/config.js", "js/ui.js", "js/db.js", "js/questions.js", "js/match.js", "js/lane.js",
  "js/rubberband.js", "js/peerhub.js", "js/audnet.js",
  "js/views/host.js", "js/views/projector.js", "js/views/player.js", "js/views/audience.js", "js/views/audhost.js",
  "assets/ocean.png", "assets/frame.png", "assets/minimap.png", "assets/krill-p1.png", "assets/krill-p2.png",
  "assets/arm-p1.png", "assets/arm-p2.png", "assets/claw-p1.png", "assets/claw-p2.png",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js",
];
// outside libraries we're happy to keep (Firebase SDK, QR code)
const LIBS = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|cdn\.jsdelivr\.net\/npm\/qrcode-generator|unpkg\.com\/qrcode-generator)/;

self.addEventListener("install", (e) => {
  // save everything once; a file that fails is just fetched later
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const mine = url.origin === location.origin;
  if (!mine && !LIBS.test(req.url)) return;   // Firebase's live connection and anything else: untouched

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // saved copies are stored without ?v=... so any version of the address finds them
    const key = mine ? url.origin + url.pathname : req.url;
    const saved = await cache.match(key, { ignoreSearch: true });
    // libraries have their version in the address and never change: the saved copy is always right
    if (!mine && saved) return saved;

    const net = fetch(req).then((res) => {
      if (res && res.ok) cache.put(key, res.clone()).catch(() => {});
      return res;
    });
    if (!saved) return net;   // nothing saved yet: wait for the network
    // race the network against a short timer; keep the fresh copy coming in the background either way
    const timer = new Promise((r) => setTimeout(() => r(null), WAIT_MS));
    const first = await Promise.race([net.catch(() => null), timer]);
    if (first && first.ok) return first;
    e.waitUntil(net.catch(() => {}));
    return saved;
  })());
});
