// Menyimpan aplikasi supaya tetap bisa dibuka tanpa internet. Isi manifes tidak pernah disimpan di sini.
const VERSI = 'b402b4373106';
const INTI = ["./","aplikasi.webmanifest","app.js","gaya.css","ikon.svg","index.html","kode/baca-berkas.js","kode/kamus.js","kode/periksa.js","kode/ringkasan.js","pustaka/fflate/browser.js"];
const TAMBAHAN = ["pustaka/unpdf/index.mjs","pustaka/unpdf/pdfjs-decoders-workerd.mjs","pustaka/unpdf/pdfjs-decoders.mjs","pustaka/unpdf/pdfjs-jbig2.mjs","pustaka/unpdf/pdfjs-jbig2_nowasm_fallback.mjs","pustaka/unpdf/pdfjs-loader.mjs","pustaka/unpdf/pdfjs-openjpeg.mjs","pustaka/unpdf/pdfjs-openjpeg_nowasm_fallback.mjs","pustaka/unpdf/pdfjs-rolldown-runtime.mjs","pustaka/unpdf/pdfjs.mjs"];
const NAMA = `muatan-b3-${VERSI}`;
const segar = (daftar) => daftar.map((u) => new Request(u, { cache: 'reload' }));

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(NAMA);
  await c.addAll(segar(INTI));
  await c.addAll(segar(TAMBAHAN)).catch(() => {}); // pembaca PDF boleh menyusul
  if (!self.registration.active) await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('muatan-b3-') && n !== NAMA) await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener('message', (e) => { if (e.data === 'ganti') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(NAMA);
    const ada = await c.match(e.request, { ignoreSearch: true });
    if (ada) return ada;
    const r = await fetch(e.request);
    if (r.ok) await c.put(e.request, r.clone()).catch(() => {});
    return r;
  })());
});
