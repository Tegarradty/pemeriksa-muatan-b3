import { KAMUS, KATA_BIASA } from '../src/kamus.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { periksa, mirip, pecahBarang, URUTAN, BATAS_BARIS } from '../src/periksa.js';
const satu = (t) => periksa(t).baris[0];
const status = (t) => URUTAN[Math.min(...periksa(t).baris.map((b) => URUTAN.indexOf(b.status)))]; // tanda paling serius

test('istilah sehari-hari dan bahasa Inggris dikenali', () => {
  for (const t of ['Aki 40 dus', 'gas melon', 'LPG', 'petasannya', 'PERTALITE', 'fireworks', 'h2so4 98%', 'Bénsin']) assert.equal(status(t), 'b3', t);
});
test('salah ketik, kata menempel, dan huruf yang disamarkan tetap ketahuan', () => {
  for (const t of ['bensn', 'kemabng api', 'kaporrit', 'thiner', 'elpijii']) assert.equal(status(t), 'tanya', t);
  for (const t of ['korekapi', 'b3nsin', 'p e t a s a n', 'ben\u200Bsin', 'ＢＥＮＳＩＮ', 'b.e.n.s.i.n']) assert.equal(status(t), 'b3', t);
  assert.ok(mirip('kemabng', 'kembang') && mirip('bensn', 'bensin') && !mirip('beras', 'bensin'));
});
test('barang biasa yang namanya mirip B3 tidak ditandai', () => {
  for (const t of ['minyak goreng', 'kaki meja', 'bakso mercon', 'kaos kaki', 'gelas', 'kertas karbon', 'asam jawa', 'karang', 'parang']) assert.notEqual(status(t), 'b3', t);
});
test('kata biasa tidak menutupi B3 di baris yang sama', () => {
  for (const t of ['minyak goreng dan bensin', 'beras 10 karung, petasan 1 dus', 'sembako (isi bensin)', 'kaos kaki + korek gas', 'air mineral / aseton']) assert.equal(status(t), 'b3', t);
});
test('tulisan "bukan B3" tidak membebaskan barang', () => {
  for (const t of ['thinner (non B3)', 'bukan bahan berbahaya - aki', 'aki, tidak berbahaya', 'bensin non-DG']) { assert.equal(status(t), 'b3', t); assert.equal(satu(t).klaim, true, t); }
  assert.equal(status('beras (bukan B3)'), 'tanpa');
});
test('barang yang tidak dikenal diminta dicek, bukan dianggap bebas', () => {
  assert.equal(status('Zorblax 500'), 'asing');
  assert.equal(status('beras zorblax'), 'asing');
  assert.equal(status('化学品'), 'asing');
  for (const t of ['5 koli', '123', 'barang 2 dus', '---', '1x40']) assert.equal(status(t), 'tanya', t);
});
test('nomor UN: dikenal, tidak dikenal, salah, dan tidak cocok', () => {
  for (const t of ['UN1203', 'un 1203', 'UN No. 1203', 'UN-1203']) assert.equal(satu(t).temuan[0].kelas, '3', t);
  assert.equal(status('UN 9999'), 'b3');
  assert.match(satu('UN 12').temuan[0].tanya, /4 angka/);
  assert.ok(satu('kaporit UN 1203').temuan.some((x) => /tidak cocok/.test(x.nama)));
  assert.ok(!satu('kaporit UN 1748').temuan.some((x) => /tidak cocok/.test(x.nama)));
  assert.notEqual(status('beras 1203 karung'), 'b3');
});
test('kelas bahaya yang tertulis ikut ditanyakan', () => { for (const t of ['IMO class 8', 'kelas 3', 'class 2.1']) assert.equal(status(t), 'tanya', t); });
test('gabungan berbahaya ditandai beserta nomor barisnya', () => {
  const g = periksa('Kaporit\nberas\nHCl 32%').gabungan;
  assert.ok(g.some((x) => /klorin/.test(x.pesan) && x.baris.join() === '1,3'));
  assert.ok(g.some((x) => /pangan/.test(x.pesan)));
  assert.equal(periksa('beras\nkaos').gabungan.length, 0);
});
test('gabungan juga menyebut baris yang isinya kembar', () => {
  assert.ok(periksa('Kaporit\nHCl\nkaporit').gabungan[0].baris.includes(3));
});
test('baris kembar digabung tanpa menghilangkan nomornya', () => {
  const h = periksa('Aki 2\nberas\naki  2');
  assert.deepEqual([h.total, h.baris.length, h.baris[0].semuaNomor], [3, 2, [1, 3]]);
});
test('kepala surat jalan tidak dianggap barang, tapi isinya tetap diperiksa', () => {
  assert.equal(status('Surat Jalan No 12'), 'tanpa');
  assert.equal(status('Keterangan: aki'), 'b3');
});
test('daftar terlalu panjang ditolak, bukan dipotong diam-diam', () => {
  assert.throws(() => periksa('aki\n'.repeat(BATAS_BARIS + 1)), /terlewat/);
  assert.equal(periksa('').baris.length, 0);
});
test('tetap cepat dan tidak macet dengan masukan aneh', () => {
  const t0 = performance.now();
  periksa(Array.from({ length: BATAS_BARIS }, (_, i) => `Barang kirimanx ${i} qwerty zxcvbn tersembunyi`).join('\n'));
  periksa('a '.repeat(50000)); periksa('un '.repeat(20000)); periksa('x'.repeat(200000)); periksa('non '.repeat(20000) + 'b3');
  assert.ok(performance.now() - t0 < 8000, `${performance.now() - t0} ms`);
});
test('masukan acak tidak membuat aplikasi rusak dan sorotan selalu menunjuk teks yang benar', () => {
  const huruf = 'aki bensin UN1203 un kaporit\u200B\t,;()<>&"\'é中😀0123 non b3 2 petasan barang2 K';
  let acak = 7;
  const r = (n) => (acak = (acak * 48271) % 2147483647) % n;
  for (let i = 0; i < 4000; i++) {
    const t = Array.from({ length: r(40) }, () => [...huruf][r([...huruf].length)]).join('');
    for (const b of periksa(t).baris) for (const f of b.temuan) if (f.dari !== undefined) assert.ok(f.dari >= 0 && f.sampai <= b.teks.length && f.dari < f.sampai);
  }
});
test('satuan umum tidak dianggap barang yang belum dikenal', () => {
  for (const u of 'kg ton liter ltr dus karton karung koli pcs unit drum_ sak bal pack box meter kwintal'.replace('drum_ ', '').split(' ')) assert.equal(status(`beras 25 ${u}`), 'tanpa', u);
});
test('wadah hanya ditanyakan kalau isinya belum jelas', () => {
  assert.deepEqual(satu('Kaporit 5 drum').temuan.map((t) => t.nama), ['Kaporit']);
  assert.equal(status('5 drum'), 'tanya');
});
test('salah ketik barang biasa dibaca dan diberitahukan', () => {
  const b = satu('brocoli 5 kg');
  assert.equal(b.status, 'tanpa');
  assert.deepEqual(b.dibaca, ['brocoli dibaca brokoli']);
});
test('semua salah ketik satu huruf pada istilah B3 tidak pernah lolos sebagai barang biasa', () => {
  const huruf = [...'abcdefghijklmnopqrstuvwxyz'];
  const lolos = [];
  let n = 0;
  for (const t of new Set(KAMUS.filter((e) => e.status === 'b3').flatMap((e) => e.istilah).filter((i) => /^[a-z]{5,}$/.test(i)))) {
    const v = new Set();
    for (let i = 0; i <= t.length; i++) {
      for (const h of huruf) { v.add(t.slice(0, i) + h + t.slice(i)); if (i < t.length) v.add(t.slice(0, i) + h + t.slice(i + 1)); }
      if (i < t.length) v.add(t.slice(0, i) + t.slice(i + 1));
      if (i + 1 < t.length) v.add(t.slice(0, i) + t[i + 1] + t[i] + t.slice(i + 2));
    }
    for (const x of v) { n++; if (!KATA_BIASA.has(x) && satu(x).dibaca.length) lolos.push(`${t} -> ${x}`); }
  }
  assert.ok(n > 30000, String(n));
  assert.deepEqual(lolos, []);
});
test('beberapa barang dalam satu baris dipisah supaya bisa dijawab sendiri-sendiri', () => {
  const b = periksa('Vixal, Autan, Rinso, Kispray, WD-40').baris;
  assert.deepEqual(b.map((x) => [x.teks, x.status]), [['Vixal', 'b3'], ['Autan', 'tanya'], ['Rinso', 'tanpa'], ['Kispray', 'tanya'], ['WD-40', 'b3']]);
  assert.deepEqual(pecahBarang('sayur + gas melon'), ['sayur', 'gas melon']);
  assert.deepEqual(pecahBarang('HP/laptop dan charger; aki'), ['HP', 'laptop', 'charger', 'aki']);
});
test('keterangan barang tidak ikut terpisah dari barangnya', () => {
  for (const t of ['Kaporit, UN 1748', 'aki, tidak berbahaya', 'Beras 1,5 ton', 'Bensin, 2 jerigen', '10 dus, aki', 'Solar, mudah terbakar', 'aki 12/24 volt', 'AC']) assert.equal(pecahBarang(t).length, 1, t);
  assert.ok(satu('kaporit, UN 1203').temuan.some((x) => /tidak cocok/.test(x.nama)));
});
test('memisah baris tidak menghilangkan satu kata pun', () => {
  const kata = (t) => (t.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((k) => k !== 'dan').join(' ');
  for (const t of ['a, b, bensin', ', , aki', 'dan aki', '5, 6; 7 + x', 'beras & gula/kopi dan teh, 3 dus', '/', 'aki /']) assert.equal(kata(pecahBarang(t).join(' ')), kata(t), t);
});
test('gabungan berbahaya tetap ketahuan walaupun ditulis dalam satu baris', () => assert.match(periksa('Vixal, Bayclin').gabungan[0].pesan, /klorin/));
