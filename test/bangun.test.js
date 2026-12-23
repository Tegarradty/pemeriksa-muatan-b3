import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { bangun } from '../src/bangun.js';
import { buatServer } from '../src/server.js';

test('versi online lengkap, walaupun nama foldernya memakai spasi', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'folder baru '));
  try {
    const url = pathToFileURL(folder + '/');
    await bangun(url);
    const sw = await readFile(new URL('sw.js', url), 'utf8');
    assert.doesNotMatch(sw, /%[A-Z]+%/);
    for (const m of sw.matchAll(/"([^"]+)"/g)) if (m[1] !== './') await access(new URL(m[1], url));
    assert.ok(sw.includes('"kode/periksa.js"') && sw.includes('"pustaka/unpdf/pdfjs.mjs"'));
    const html = await readFile(new URL('index.html', url), 'utf8');
    assert.match(html, /connect-src 'self'/); assert.doesNotMatch(html, /%[A-Z]+%|unsafe-/);
    const s = buatServer(url).listen(0, '127.0.0.1');
    await new Promise((r) => s.once('listening', r));
    const u = `http://127.0.0.1:${s.address().port}`;
    assert.equal((await fetch(u + '/')).status, 200);
    for (const p of ['/..%2f..%2fetc/passwd', '/tidak-ada', '/%E0%A4%A']) assert.equal((await fetch(u + p)).status, 404, p);
    s.close(); s.closeAllConnections();
  } finally { await rm(folder, { recursive: true, force: true }); }
});
