// Runs after `next build`: writes out/sw.js that pre-caches every exported file so the wheel works offline.
import { readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';
const OUT = 'out';
const files = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(p); });
walk(OUT);
const hash = createHash('sha1');
const urls = files
  .filter((f) => !f.endsWith('sw.js') && !f.endsWith('.txt') && !f.endsWith('404.html'))
  .map((f) => { hash.update(readFileSync(f)); return '/' + relative(OUT, f).split('\\').join('/'); })
  .map((u) => u.replace(/index\.html$/, ''));
const version = hash.digest('hex').slice(0, 10);
const sw = `const CACHE = 'pepsi-wheel-${version}';
const URLS = ${JSON.stringify(urls)};
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(URLS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const url = new URL(req.url);
  // pages: network first (fresh when online), cache when offline
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match(url.pathname.startsWith('/admin') ? '/admin/' : '/'))));
    return;
  }
  // assets: cache first
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })));
});
`;
writeFileSync(join(OUT, 'sw.js'), sw);
console.log(`sw.js: ${urls.length} files, cache ${version}`);
