import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { zipSync, strToU8 } from 'fflate';
import { bacaBerkas, dariTabel, pecahCsv } from '../src/baca-berkas.js';
import { periksa } from '../src/periksa.js';
const contoh = async (n) => bacaBerkas(await readFile(new URL(`../contoh/${n}`, import.meta.url)), n);

test('Excel, CSV, Word, dan PDF memberi hasil pemeriksaan yang sama', async () => {
  for (const n of ['manifes-simulasi.xlsx', 'manifes-simulasi.csv', 'manifes-simulasi.docx', 'manifes-simulasi.pdf']) {
    const h = periksa((await contoh(n)).teks);
    const tanda = h.baris.filter((b) => ['b3', 'tanya'].includes(b.status)).map((b) => b.teks).join('|');
    for (const x of ['Aki', 'Cairan pembersih', 'Kaporit', 'Barang campuran']) assert.ok(tanda.includes(x), `${n}: ${x}`);
    assert.ok(!/Beras|Minyak goreng/.test(tanda), `${n}: ${tanda}`);
  }
});
test('kolom pengirim tidak ikut diperiksa, tetapi diberitahukan', async () => {
  const h = await contoh('manifes-simulasi.xlsx');
  assert.ok(!h.teks.includes('Toko Aki') && h.semua.includes('Toko Aki'));
  assert.match(h.catatan.join(' '), /tidak diperiksa: .*Pengirim/);
  assert.ok(h.teks.includes('UN 1748') && !/total/i.test(h.teks));
});
test('halaman PDF tanpa teks dilaporkan', async () => { const h = await contoh('manifes-simulasi.pdf'); assert.match(h.catatan[0], /Halaman 2 .*BELUM/); assert.equal(h.penting, true); });
test('baris tanpa nama barang tidak hilang', () => {
  const h = dariTabel([['No', 'Nama Barang', 'Jumlah'], ['1', 'Beras', '2'], ['2', '', '9 drum']]);
  assert.equal(h.teks.split('\n').length, 2);
  assert.equal(periksa(h.teks).baris[1].status, 'tanya');
});
test('tabel tanpa judul kolom diambil semuanya', () => { const h = dariTabel([['1', 'Aki', '3'], ['2', 'Beras', '4']]); assert.ok(h.teks.includes('Aki')); assert.match(h.catatan[0], /semua kolom/); });
test('CSV: pemisah, tanda kutip, dan kutip rusak', () => {
  assert.deepEqual(pecahCsv('a;b\n"x;y";"p ""q"""'), [['a', 'b'], ['x;y', 'p "q"']]);
  assert.deepEqual(pecahCsv('a,b\r\n1,2')[1], ['1', '2']);
  assert.throws(() => pecahCsv('a,b\n"x,2\ny,3'), /tidak ditutup/);
});
test('berkas rusak atau salah jenis memberi pesan yang bisa dipahami', async () => {
  const b = (...x) => new Uint8Array(x);
  for (const [data, nama, pola] of [[b(), 'a.txt', /kosong/], [b(0xff, 0xd8, 1, 2), 'a.jpg', /Foto/], [b(0xd0, 0xcf, 0x11, 0xe0), 'a.xls', /Office lama/], [b(0x50, 0x4b, 3, 4, 9, 9), 'a.xlsx', /rusak/],
    [strToU8('%PDF-1.4 rusak'), 'a.pdf', /rusak/], [new Uint8Array(500), 'a.bin', /bukan teks/], [new Uint8Array(16 * 1024 * 1024), 'a.txt', /15 MB/], [strToU8(' \n '), 'a.txt', /Tidak ada baris/],
    [zipSync({ 'a.txt': strToU8('x') }), 'a.xlsx', /tidak bisa dibaca/], [zipSync({ 'a.txt': strToU8('x') }), 'a.docx', /tidak bisa dibaca/], [zipSync({ 'a.txt': strToU8('x') }), 'a.zip', /belum bisa/]]) {
    await assert.rejects(bacaBerkas(data, nama), (e) => { assert.ok(e.untukPengguna, `${nama}: ${e.message}`); assert.match(e.message, pola); return true; });
  }
});
test('bom zip ditolak', async () => {
  await assert.rejects(bacaBerkas(zipSync({ 'word/document.xml': new Uint8Array(90 * 1024 * 1024) }, { level: 9 }), 'a.docx'), /terlalu besar/);
});
test('teks lama dari Windows dan UTF-16 terbaca', async () => {
  assert.ok((await bacaBerkas(new Uint8Array([0xff, 0xfe, 0x61, 0, 0x6b, 0, 0x69, 0]), 'a.txt')).teks === 'aki');
  assert.ok((await bacaBerkas(new Uint8Array([0x61, 0x6b, 0x69, 0x20, 0xe9]), 'a.txt')).teks.startsWith('aki'));
});
