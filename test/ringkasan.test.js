import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { periksa } from '../src/periksa.js';
import { keadaan, teksRingkasan } from '../src/ringkasan.js';
const h = periksa('Aki 40 dus\nCairan pembersih\nZorblax\nBeras');
const kunci = h.baris.map((b) => b.kunci);

test('selama ada yang belum dijawab, judulnya tetap meminta bertanya', () => {
  assert.equal(keadaan(h).judul, '3 barang perlu ditanyakan');
  assert.equal(keadaan(h, { [kunci[0]]: { putusan: 'ya' } }).hitung.belum, 2);
});
test('B3 tidak bisa dinyatakan "bukan" tanpa alasan', () => {
  assert.equal(keadaan(h, { [kunci[0]]: { putusan: 'bukan', catatan: '  ' } }).hitung.bukan, 0);
  assert.equal(keadaan(h, { [kunci[0]]: { putusan: 'bukan', catatan: 'aki mainan, SDS 12' } }).hitung.bukan, 1);
});
test('barang yang dijawab B3 selalu berujung pada kewajiban lapor', () => {
  const j = Object.fromEntries(kunci.slice(0, 3).map((k, i) => [k, { putusan: i ? 'bukan' : 'ya' }]));
  assert.match(keadaan(h, j).saran, /Laporkan/);
});
test('tidak ada keadaan yang menyebut muatan aman', () => {
  for (const [t, j] of [['Beras', {}], ['Zorblax', { zorblax: { putusan: 'bukan' } }], ['Aki', { aki: { putusan: 'ya' } }], ['Aki', {}]]) {
    const x = periksa(t); const k = keadaan(x, j);
    assert.doesNotMatch(`${k.judul} ${k.saran}`, /\baman\b/i);
    assert.match(teksRingkasan(x, j), /bukan pernyataan aman/);
  }
});
test('ringkasan memuat semua barang yang belum dijawab dan gabungan berbahaya', () => {
  const t = teksRingkasan(periksa('Kaporit\nHCl'), {}, { kendaraan: ' b 1234 xx ' });
  assert.match(t, /B 1234 XX/); assert.equal(t.match(/BELUM DIJAWAB/g).length, 2); assert.match(t, /klorin/);
});
test('halaman tidak memakai innerHTML dan tidak menyimpan daftar muatan', async () => {
  const kode = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(kode, /innerHTML|insertAdjacentHTML|localStorage|sessionStorage|document\.write/);
});
