// Keeps the whole app on the phone, so it opens without internet. Your progress isn't here, see device.js.
// tools/make-phone.js fills in the two lines below. A new version is downloaded in the background,
// and device.js says when to start using it: never in the middle of a session.
const VERSION = 'hebrew-cc05545e789a';
const FILES = ["./","content/binyanim.json","content/dictionary.json","content/early.json","content/first.json","content/frequency.json","content/grammar.json","content/joined.json","content/merged.json","content/roots.json","content/topics.json","content/version.json","content/words.json","device.js","fonts/Fredoka-LICENSE.txt","fonts/Rubik-LICENSE.txt","fonts/fredoka-hebrew-wght-normal.woff2","fonts/fredoka-latin-ext-wght-normal.woff2","fonts/fredoka-latin-wght-normal.woff2","fonts/rubik-hebrew-wght-normal.woff2","icon-180.png","icon-192.png","icon-512.png","img/clear.svg","img/sound.svg","index.html","js/main.js","manifest.webmanifest","styles.css","vendor/ts-fsrs-LICENSE.txt"];

self.addEventListener('install', (event) => {
  // An iPhone stops this when you close the app. What's already here stays, so the next time it only gets the rest.
  const download = async () => {
    const cache = await caches.open(VERSION);
    const get = async (file) => { if (!await cache.match(file)) await cache.add(new Request(file, { cache: 'reload' })); };
    const results = await Promise.allSettled(FILES.map(get));
    const failed = results.find(({ status }) => status === 'rejected');
    if (failed) throw failed.reason;
  };
  event.waitUntil(download());
});

self.addEventListener('message', ({ data }) => { if (data === 'use-now') self.skipWaiting(); });

self.addEventListener('activate', (event) => {
  const clean = async () => {
    for (const name of await caches.keys()) if (name !== VERSION) await caches.delete(name);
    await self.clients.claim();
  };
  event.waitUntil(clean());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  const answer = async () => {
    const cache = await caches.open(VERSION);
    const saved = await cache.match(event.request, { ignoreSearch: true });
    if (saved) return saved;
    const response = await fetch(event.request);
    // What reads PDFs and pictures is only downloaded when you need it. After that it works without internet too.
    if (response.ok && event.request.url.includes('/vendor/')) event.waitUntil(cache.put(event.request, response.clone()).catch(() => {}));
    return response;
  };
  event.respondWith(answer());
});
