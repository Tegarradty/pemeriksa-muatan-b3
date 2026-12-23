import test from 'node:test';
import assert from 'node:assert/strict';
import { KAMUS, KELAS, DAFTAR_UN, FRASA_BIASA, KATA_BIASA, KATA_BANTU, KATA_FORMULIR } from '../src/kamus.js';
import { ukur } from '../src/ukur.js';

test('setiap barang di kamus punya kelas dan pertanyaan yang benar', () => {
  for (const e of KAMUS) {
    assert.ok(e.nama && e.tanya && e.istilah.every((i) => i && i === i.trim().toLowerCase() && !/[^\p{L}\p{N} ]/u.test(i)), `${e.nama}: ${e.istilah.find((i) => /[^\p{L}\p{N} ]/u.test(i))}`);
    if (e.status === 'b3') assert.ok(KELAS[e.kelas], e.nama);
    if (e.un) assert.equal(DAFTAR_UN[e.un]?.[0], e.kelas, `${e.nama}: kelas berbeda dengan UN ${e.un}`);
  }
  for (const [n, [k, nama]] of Object.entries(DAFTAR_UN)) assert.ok(/^\d{4}$/.test(n) && KELAS[k] && nama, n);
});

test('tidak ada istilah ganda di kamus', () => {
  const semua = KAMUS.flatMap((e) => e.istilah);
  assert.deepEqual(semua.filter((x, i) => semua.indexOf(x) !== i), []);
});

test('kata B3 tidak boleh ikut masuk daftar kata biasa', () => {
  const tunggal = new Set(KAMUS.flatMap((e) => e.istilah).filter((i) => !i.includes(' ')));
  for (const d of [KATA_BIASA, KATA_BANTU]) assert.deepEqual([...d].filter((k) => tunggal.has(k)), []);
  const b3 = new Set(KAMUS.filter((e) => e.status === 'b3').flatMap((e) => e.istilah));
  assert.deepEqual([...KATA_FORMULIR].filter((k) => b3.has(k)), []);
  assert.deepEqual(FRASA_BIASA.filter((f) => b3.has(f)), []);
});

test('soal uji: tidak ada B3 nyata yang lolos dan barang biasa tidak disebut B3', async () => {
  // Ditinjau manual: barang ini memang bukan B3, walaupun awalnya ditulis di daftar "harus".
  const bukan = ['Kolang kaling', 'Tepung gandum curah', 'Kulit kerang', 'Pasir besi', 'Pakan ternak curah', 'Rokok', 'Tembakau rajangan', 'Kemiri', 'Soda kue', 'Rice cooker'];
  for (const h of await ukur()) {
    assert.deepEqual(h.lolos.filter((t) => !bukan.includes(t)), [], h.berkas);
    assert.deepEqual(h.salahB3, [], h.berkas);
  }
});
