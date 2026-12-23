// Menggabungkan hasil pemeriksaan dengan jawaban petugas. Tidak ada jalur yang menghasilkan kata "aman".
import { VERSI_KAMUS } from './kamus.js';

export const PENUTUP = 'Alat bantu bertanya, bukan pernyataan aman. Keputusan tetap pada petugas dan IMDG Code.';

// jawaban: { [kunci]: { putusan: 'ya' | 'bukan', catatan } }
export function keadaan(hasil, jawaban = {}) {
  const perlu = hasil.baris.filter((b) => b.status !== 'tanpa');
  // B3 hanya boleh dinyatakan "bukan" kalau alasannya ditulis.
  const nilai = (b) => {
    const j = jawaban[b.kunci];
    if (j?.putusan === 'ya') return 'ya';
    return j?.putusan === 'bukan' && (b.status !== 'b3' || (j.catatan ?? '').trim().length >= 3) ? 'bukan' : 'belum';
  };
  const hitung = { ya: 0, bukan: 0, belum: 0 };
  for (const b of perlu) hitung[nilai(b)]++;
  let judul;
  if (!perlu.length) judul = 'Tidak ada tanda di kamus';
  else if (hitung.belum) judul = `${hitung.belum} barang perlu ditanyakan`;
  else if (hitung.ya) judul = `${hitung.ya} barang dinyatakan B3`;
  else judul = 'Semua pertanyaan sudah dijawab';
  const saran = !perlu.length ? 'Tetap cocokkan daftar ini dengan isi truk.'
    : hitung.belum ? 'Tanyakan ke sopir atau pengirim sebelum truk naik kapal.'
    : hitung.ya ? 'Laporkan ke Operator Pelabuhan sebelum truk naik kapal.'
    : 'Tidak ada yang dinyatakan B3. Tetap cocokkan jawaban dengan isi truk.';
  return { nilai, hitung, judul, saran, perlu };
}

export function teksRingkasan(hasil, jawaban, { kendaraan = '', waktu = new Date() } = {}) {
  const k = keadaan(hasil, jawaban);
  const label = { ya: 'B3', bukan: 'Bukan B3', belum: 'BELUM DIJAWAB' };
  const tgl = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(waktu);
  const isi = k.perlu.map((b) => {
    const c = (jawaban[b.kunci]?.catatan ?? '').trim();
    const nama = b.temuan.map((t) => t.nama + (t.kelas ? ` (perkiraan kelas ${t.kelas})` : '')).join('; ') || 'Belum dikenal';
    return `[${label[k.nilai(b)]}] baris ${b.semuaNomor.join(', ')}: ${b.teks}\n   ${nama}${c ? `\n   Catatan: ${c}` : ''}`;
  });
  return [`PEMERIKSAAN MUATAN${kendaraan.trim() ? ` ${kendaraan.trim().toUpperCase()}` : ''}`, tgl, `${k.judul}. ${k.saran}`, `Diperiksa ${hasil.total} baris, ${hasil.baris.length} barang berbeda.`, '', ...isi,
    ...(hasil.gabungan.length ? ['', 'Jangan satu ruang sebelum dicek:', ...hasil.gabungan.map((g) => `- ${g.pesan} (baris ${g.baris.join(', ')})`)] : []),
    '', PENUTUP, `Versi kamus ${VERSI_KAMUS}`].join('\n');
}
