import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(fileURLToPath(new URL('../dist/', import.meta.url)));
async function list(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const groups = await Promise.all(entries.map(x => x.isDirectory() ? list(resolve(dir, x.name)) : [resolve(dir, x.name)]));
  return groups.flat();
}
const files = (await list(root)).filter(f => !['sw.js', 'offline-assets.json'].includes(relative(root, f))).sort();
const hash = createHash('sha256');
let bytes = 0;
const paths = [];
for (const f of files) {
  const path = '/' + relative(root, f).split(sep).join('/');
  const content = await readFile(f);
  hash.update(path).update(content);
  bytes += content.length;
  paths.push(path);
}
const version = hash.digest('hex').slice(0, 12);
const manifest = { version, bytes, paths };
await writeFile(resolve(root, 'offline-assets.json'), JSON.stringify(manifest, null, 2));
const source = `
const CACHE = 'anatomylab-static-${version}';
const PATHS = ${JSON.stringify(paths)};
const KNOWN = new Set(PATHS);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      // Cache only the static build files, never login/session endpoints.
      await Promise.all(PATHS.map(async path => {
        const response = await fetch(path, { cache: 'reload', credentials: 'same-origin' });
        if (!response.ok || new URL(response.url).pathname !== path) throw Error('Offline file unavailable: ' + path);
        const type = response.headers.get('content-type') || '';
        if (path !== '/index.html' && type.includes('text/html')) throw Error('Unexpected HTML: ' + path);
        await cache.put(path, response);
      }));
      await self.skipWaiting();
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('anatomylab-static-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try { return await fetch(request); }
      catch { return (await (await caches.open(CACHE)).match('/index.html')) || Response.error(); }
    })());
    return;
  }
  if (!KNOWN.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(url.pathname);
    return cached || fetch(request);
  })());
});
`;
await writeFile(resolve(root, 'sw.js'), source);
console.log(`Offline bundle: ${paths.length} files, ${(bytes / 1024 / 1024).toFixed(1)} MB, version ${version}`);
