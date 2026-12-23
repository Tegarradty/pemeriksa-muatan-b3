// npm start -> http://localhost:3000
// Server ini hanya membagikan file dari folder docs. Daftar muatan tidak pernah dikirim ke sini.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { bangun } from './bangun.js';

const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

export const buatServer = (folder = new URL('../docs/', import.meta.url)) => createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://x');
    const tujuan = new URL(`.${pathname === '/' ? '/index.html' : pathname}`, folder);
    if (!tujuan.href.startsWith(folder.href) || /%2f|%5c/i.test(pathname)) throw new Error('di luar folder');
    const isi = await readFile(tujuan);
    res.writeHead(200, { 'content-type': `${JENIS[extname(tujuan.pathname)] ?? 'text/plain'}; charset=utf-8`, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' }).end(isi);
  } catch { res.writeHead(404).end('Tidak ditemukan'); }
});

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await bangun();
  const port = Number(process.env.PORT ?? 3000);
  const s = buatServer().listen(port, '127.0.0.1', () => console.log(`Buka http://localhost:${port} (Ctrl+C untuk berhenti)`));
  s.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} sedang dipakai program lain. Tutup dulu, lalu coba lagi.` : e.message); process.exitCode = 1; });
}
