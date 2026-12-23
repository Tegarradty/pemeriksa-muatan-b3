import { periksa } from './kode/periksa.js';
import { bacaBerkas } from './kode/baca-berkas.js';
import { keadaan, teksRingkasan, PENUTUP } from './kode/ringkasan.js';
import { VERSI_KAMUS, KELAS } from './kode/kamus.js';

const $ = (id) => document.getElementById(id);
const el = (tag, isi = {}, ...anak) => { const e = Object.assign(document.createElement(tag), isi); e.append(...anak); return e; };
const CONTOH = 'Beras 200 karung\nAki 40 dus\nCairan pembersih 12 jerigen\nKaporit 5 drum\nBarang campuran 3 koli\nMinyak goreng 50 dus';
const PER_HALAMAN = 50;
let hasil = null;
let diperiksa = '';
let jawaban = {};
let tampil = PER_HALAMAN;

function pesan(isi, salah = false) {
  const p = $('pesan');
  p.replaceChildren(...[].concat(isi).map((x) => (typeof x === 'string' ? el('p', { textContent: x }) : x)));
  p.classList.toggle('salah', salah);
  p.hidden = !p.childNodes.length;
}

// Kata yang memicu tanda diberi warna, supaya petugas tahu alasannya.
function sorot(b) {
  const p = el('p', { className: 'barang' });
  let i = 0;
  for (const t of b.temuan.flatMap((x) => [x, ...(x.lain ?? [])]).filter((x) => x.dari !== undefined).sort((x, y) => x.dari - y.dari)) {
    if (t.dari < i) continue;
    p.append(b.teks.slice(i, t.dari), el('mark', { textContent: b.teks.slice(t.dari, t.sampai) }));
    i = t.sampai;
  }
  p.append(b.teks.slice(i));
  return p;
}

function kartu(b) {
  const li = el('li', { className: b.status });
  const kelas = b.status === 'b3' ? b.temuan.find((t) => t.kelas)?.kelas : null;
  const daftar = el('ul');
  for (const t of b.temuan) daftar.append(el('li', {}, t.nama + (t.kelas ? `, perkiraan kelas ${t.kelas} (${KELAS[t.kelas]})` : '') + (t.un ? `, UN ${t.un}` : ''), el('span', { textContent: t.tanya })));
  if (b.asing.length) daftar.append(el('li', {}, `Belum ada di kamus: ${b.asing.join(', ')}`, el('span', { textContent: 'Barang apa ini? Ada cairan, gas, baterai, semprotan, atau korek?' })));
  if (b.klaim) daftar.append(el('li', {}, 'Tertulis "bukan B3"', el('span', { textContent: 'Tulisan ini tidak dipakai sebagai bukti. Minta SDS-nya.' })));

  const kurang = el('p', { className: 'kurang', textContent: 'Tulis alasannya dulu, misalnya nama barang dan nomor SDS.', hidden: true });
  const catatan = el('input', { type: 'text', maxLength: 300, autocomplete: 'off', value: jawaban[b.kunci]?.catatan ?? '' });
  catatan.setAttribute('aria-label', `Catatan untuk ${b.teks}`);
  catatan.placeholder = b.status === 'b3' ? 'Alasan atau catatan' : 'Catatan (boleh kosong)';
  const tombol = [['ya', 'Ya, B3'], ['bukan', 'Bukan B3']].map(([putusan, teks]) => {
    const t = el('button', { type: 'button', textContent: teks });
    t.dataset.putusan = putusan;
    t.onclick = () => { const j = jawaban[b.kunci] ?? {}; jawaban[b.kunci] = { ...j, putusan: j.putusan === putusan ? undefined : putusan }; perbarui(); };
    return t;
  });
  const perbarui = () => {
    const j = jawaban[b.kunci] ?? {};
    for (const t of tombol) t.setAttribute('aria-pressed', String(j.putusan === t.dataset.putusan));
    const nilai = keadaan(hasil, jawaban).nilai(b);
    kurang.hidden = !(j.putusan === 'bukan' && nilai === 'belum');
    li.classList.toggle('sudah', nilai !== 'belum');
    gambarPutusan();
  };
  catatan.oninput = () => { jawaban[b.kunci] = { ...jawaban[b.kunci], catatan: catatan.value }; perbarui(); };
  const judul = `Hasil tanya, baris ${b.semuaNomor.slice(0, 8).join(', ')}${b.semuaNomor.length > 8 ? `, dan ${b.semuaNomor.length - 8} lagi` : ''}`;
  li.append(el('div', { className: 'plakat', ariaHidden: 'true' }, el('span', { textContent: kelas ?? '?' })), el('div', { className: 'isi' }, sorot(b), daftar),
    el('fieldset', { className: 'jawab' }, el('legend', { textContent: judul }), el('div', { className: 'pilihan' }, ...tombol), catatan, kurang));
  li.perbarui = perbarui;
  return li;
}

function gambarPutusan() {
  const k = keadaan(hasil, jawaban);
  $('judul').textContent = k.judul;
  $('saran').textContent = k.saran;
  $('hitung').textContent = `${hasil.total} baris berisi ${hasil.baris.length} barang berbeda: ${hasil.jumlah.b3} kemungkinan B3, ${hasil.jumlah.tanya} perlu ditanya, ${hasil.jumlah.asing} belum dikenal, ${hasil.jumlah.tanpa} tanpa tanda.`;
  $('aturan').hidden = !hasil.jumlah.b3 && !k.hitung.ya;
}

function gambarDaftar(dari = 0) {
  const { perlu } = keadaan(hasil, jawaban);
  const urut = ['b3', 'tanya', 'asing'].flatMap((s) => perlu.filter((b) => b.status === s));
  const baru = urut.slice(dari, tampil).map(kartu);
  if (!dari) $('daftar').replaceChildren();
  $('daftar').append(...baru);
  for (const k of baru) k.perbarui();
  $('lagi').hidden = urut.length <= tampil;
  $('lagi').textContent = `Tampilkan ${Math.min(PER_HALAMAN, urut.length - tampil)} lagi (sisa ${urut.length - tampil})`;
}

function cek() {
  const teks = $('muatan').value;
  if (!teks.trim()) { pesan('Tulis daftar muatannya dulu, satu barang per baris.', true); $('muatan').focus(); return; }
  let baru;
  try { baru = periksa(teks); } catch (e) { pesan(e.message, true); $('hasil').hidden = true; hasil = null; return; }
  hasil = baru;
  diperiksa = teks;
  tampil = PER_HALAMAN;
  $('gabungan').hidden = !hasil.gabungan.length;
  $('gabungan').querySelector('ul').replaceChildren(...hasil.gabungan.map((g) => el('li', { textContent: `${g.pesan} Baris ${g.baris.join(', ')}.` })));
  const tanpa = hasil.baris.filter((b) => b.status === 'tanpa');
  $('tanpa').hidden = !tanpa.length;
  $('tanpa').open = false;
  $('tanpa').querySelector('summary').textContent = `${tanpa.length} barang tanpa tanda`;
  $('tanpa').querySelector('ul').replaceChildren(...tanpa.map((b) => el('li', { textContent: b.teks + (b.dibaca.length ? ` (${b.dibaca.join(', ')})` : '') + (b.klaim ? ' (tulisan "bukan B3" tidak dipakai sebagai bukti)' : '') })));
  gambarPutusan();
  gambarDaftar();
  $('basi').hidden = true;
  $('info-salin').textContent = '';
  $('teks-salin').hidden = true;
  $('hasil').hidden = false;
  $('judul').focus({ preventScroll: true });
  $('hasil').scrollIntoView({ block: 'start' });
}

const basi = () => { $('basi').hidden = !hasil || $('muatan').value === diperiksa; };
const adaJawaban = () => Object.values(jawaban).some((j) => j.putusan || j.catatan);
// Laporan hanya boleh dibuat dari daftar yang sudah diperiksa.
const siapLapor = () => { basi(); if ($('basi').hidden) return true; $('info-salin').textContent = 'Daftar muatan berubah. Tekan Periksa lagi sebelum membuat laporan.'; return false; };
const ringkas = () => teksRingkasan(hasil, jawaban, { kendaraan: $('kendaraan').value });

$('cek').onclick = cek;
$('muatan').oninput = basi;
$('lagi').onclick = () => { const dari = tampil; tampil += PER_HALAMAN; gambarDaftar(dari); };
$('contoh').onclick = () => {
  if ($('muatan').value.trim() && $('muatan').value !== CONTOH) return pesan('Kotaknya masih berisi. Tekan Kosongkan dulu supaya daftarmu tidak tertimpa.', true);
  $('muatan').value = CONTOH; pesan([]); cek();
};
$('kosongkan').onclick = () => { $('muatan').value = ''; $('kendaraan').value = ''; jawaban = {}; hasil = null; diperiksa = ''; $('hasil').hidden = true; $('teks-salin').value = ''; $('lembar-cetak').textContent = ''; pesan([]); $('muatan').focus(); };

let urutan = 0;
$('berkas').onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const ini = ++urutan;
  const lama = $('muatan').value.replace(/\s+$/, '');
  pesan(`Membaca ${f.name}...`);
  try {
    if (f.size > 15 * 1024 * 1024) throw Object.assign(new Error('Berkas ini lebih dari 15 MB. Kirim daftar barangnya saja, tanpa foto.'), { untukPengguna: true });
    const h = await bacaBerkas(await f.arrayBuffer(), f.name);
    if (ini !== urutan) return;
    // Isi berkas ditambahkan, bukan menimpa ketikan petugas.
    const isi = (teks) => { $('muatan').value = lama ? `${lama}\n${teks}` : teks; basi(); };
    isi(h.teks);
    const catatan = [`${f.name} sudah dibaca. Cek isinya di kotak, lalu tekan Periksa.`, ...(lama ? ['Isinya ditambahkan di bawah daftar yang sudah ada.'] : []), ...h.catatan];
    if (h.semua !== h.teks) catatan.push(el('button', { type: 'button', textContent: 'Ambil semua kolom', onclick: () => { isi(h.semua); pesan('Semua kolom sudah diambil. Tekan Periksa.'); } }));
    pesan(catatan, h.penting);
  } catch (err) {
    if (ini !== urutan) return;
    if (!err.untukPengguna) console.error(err);
    pesan(err.untukPengguna ? err.message : 'Berkas ini gagal dibaca. Coba simpan ulang, atau ketik daftar barangnya di kotak teks.', true);
  } finally { e.target.value = ''; }
};

$('salin').onclick = async () => {
  if (!siapLapor()) return;
  const teks = ringkas();
  $('teks-salin').hidden = true;
  try { await navigator.clipboard.writeText(teks); $('info-salin').textContent = 'Ringkasan sudah disalin.'; } catch {
    $('teks-salin').value = teks; $('teks-salin').hidden = false; $('teks-salin').select();
    $('info-salin').textContent = 'Browser menolak menyalin otomatis. Salin teks di bawah ini.';
  }
};
$('cetak').onclick = () => { if (siapLapor()) window.print(); };
addEventListener('beforeprint', () => { basi(); $('lembar-cetak').textContent = !hasil ? 'Belum ada muatan yang diperiksa.' : $('basi').hidden ? ringkas() : 'Daftar muatan berubah dan belum diperiksa ulang.'; });
addEventListener('beforeunload', (e) => { if (adaJawaban()) e.preventDefault(); });

$('penutup').textContent = PENUTUP;
$('versi-kamus').textContent = VERSI_KAMUS;
$('mesin').remove();
basi();

// Mode offline hanya untuk versi online. Di localhost, proyek lain yang memakai port sama bisa ikut tertimpa.
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  navigator.serviceWorker?.getRegistrations().then((r) => r.forEach((x) => x.unregister())).catch(() => {});
  globalThis.caches?.keys().then((k) => k.filter((n) => n.startsWith('muatan-b3-')).forEach((n) => caches.delete(n))).catch(() => {});
} else if ('serviceWorker' in navigator && isSecureContext) {
  const awal = navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then((r) => {
    const siap = (w) => { if (w && navigator.serviceWorker.controller) { $('versi').hidden = false; $('perbarui').onclick = () => w.postMessage('ganti'); } };
    siap(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && awal) siap(w); }); });
  }).catch(() => {});
  let sekali = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (awal && !sekali) { sekali = true; location.reload(); } });
}
