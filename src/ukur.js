// npm run ukur -> mengukur hasil terhadap contoh/soal-uji*.json
import { readFile, readdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { periksa, URUTAN } from './periksa.js';

export async function ukur(folder = new URL('../contoh/', import.meta.url)) {
  const hasil = [];
  for (const f of (await readdir(folder)).filter((n) => /^soal-uji.*\.json$/.test(n)).sort()) {
    const s = JSON.parse(await readFile(new URL(f, folder)));
    const st = (t) => URUTAN[Math.min(...periksa(t).baris.map((b) => URUTAN.indexOf(b.status)))];
    const pilih = (daftar, ...status) => daftar.filter((t) => status.includes(st(t)));
    hasil.push({ berkas: f, harus: s.harus.length, tertanda: pilih(s.harus, 'b3', 'tanya').length, asing: pilih(s.harus, 'asing'), lolos: pilih(s.harus, 'tanpa'),
      biasa: s.biasa.length, salahB3: pilih(s.biasa, 'b3'), biasaTanya: pilih(s.biasa, 'tanya'), biasaAsing: pilih(s.biasa, 'asing') });
  }
  return hasil;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  for (const h of await ukur()) {
    console.log(`\n${h.berkas}`);
    console.log(`  Wajib ditandai : ${h.tertanda} dari ${h.harus} ditandai`);
    console.log(`  Belum dikenal  : ${h.asing.length} (tetap diminta dicek) ${h.asing.join(' | ')}`);
    console.log(`  LOLOS          : ${h.lolos.length} ${h.lolos.join(' | ')}`);
    console.log(`  Barang biasa   : ${h.biasa}, salah ditandai B3 ${h.salahB3.length} ${h.salahB3.join(' | ')}`);
    console.log(`                   ditanya ${h.biasaTanya.length}: ${h.biasaTanya.join(' | ')}`);
    console.log(`                   belum dikenal ${h.biasaAsing.length}: ${h.biasaAsing.join(' | ')}`);
  }
}
