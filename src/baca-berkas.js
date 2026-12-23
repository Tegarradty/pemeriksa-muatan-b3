// Membaca berkas manifes menjadi teks, satu barang per baris. Berjalan di browser dan di Node.
// Semua yang tidak terbaca harus dilaporkan di "catatan", jangan pernah dilewati diam-diam.
import { unzipSync, strFromU8 } from 'fflate';

export const BATAS_BERKAS = 15 * 1024 * 1024;
const BATAS_ISI = 80 * 1024 * 1024;
const gagal = (pesan) => { throw Object.assign(new Error(pesan), { untukPengguna: true }); };

const KOLOM_BARANG = /barang|uraian|deskripsi|description|commodity|komoditas|komoditi|muatan|produk|product|goods|\bitem\b|\bisi\b|cargo/i;
const KOLOM_TAMBAHAN = /keterangan|^ket\.?$|catatan|remark|note|\bun\b|\bun ?(no|number)|nomor un|kelas|class|imdg|spesifikasi|merk|merek/i;
const BUKAN_BARANG = /kode|jumlah|jml|qty|berat|kemasan|satuan|harga|nilai|pemilik|pengirim|penerima|^no\.?$|nomor barang|volume/i;

export function dariTabel(baris, sumber = 'Tabel') {
  const isi = baris.map((r) => r.map((c) => String(c ?? '').replace(/\s+/g, ' ').trim())).filter((r) => r.some(Boolean));
  const gabung = (sel) => sel.filter(Boolean).join(', ');
  const semua = isi.map(gabung);
  let kepala = -1;
  let kolom = [];
  for (let i = 0; i < Math.min(isi.length, 25); i++) {
    if (isi[i].filter(Boolean).length < 2) continue;
    const utama = isi[i].flatMap((c, j) => (c.length <= 40 && KOLOM_BARANG.test(c) && !BUKAN_BARANG.test(c) ? [j] : []));
    if (!utama.length) continue;
    kepala = i;
    kolom = isi[i].flatMap((c, j) => (utama.includes(j) || (KOLOM_TAMBAHAN.test(c) && !/kendaraan/i.test(c)) ? [j] : []));
    break;
  }
  if (kepala < 0) return { teks: semua.join('\n'), semua: semua.join('\n'), catatan: [`${sumber}: kolom nama barang tidak ditemukan, jadi semua kolom diambil.`] };
  const nama = (j) => isi[kepala][j] || `Kolom ${j + 1}`;
  let total = 0;
  const teks = [];
  for (const r of isi.slice(kepala + 1)) {
    const g = gabung(kolom.map((j) => r[j]));
    if (r.some((c) => /^(grand |sub ?)?total\b|^jumlah\b/i.test(c)) && (!g || /^(grand |sub ?)?total\W*$|^jumlah\W*$/i.test(g))) { total++; continue; }
    teks.push(g || `(tanpa nama) ${gabung(r)}`);
  }
  const lebar = Math.max(...isi.map((r) => r.length));
  const tidak = Array.from({ length: lebar }, (_, j) => j).filter((j) => !kolom.includes(j) && isi.some((r) => r[j])).map(nama);
  const catatan = [`${sumber}: ${teks.length} baris diambil dari kolom ${kolom.map(nama).join(', ')}.`];
  if (tidak.length) catatan.push(`Kolom yang tidak diperiksa: ${tidak.join(', ')}.`);
  if (kepala) catatan.push(`${kepala} baris di atas judul kolom tidak ikut diperiksa.`);
  if (total) catatan.push(`${total} baris total dilewati.`);
  return { teks: teks.join('\n'), semua: semua.join('\n'), catatan };
}

export function pecahCsv(teks) {
  const contoh = teks.split(/\r?\n/).slice(0, 10).join('\n').replace(/"[^"]*"/g, '');
  const pemisah = ['\t', ';', ','].map((p) => [p, contoh.split(p).length]).sort((a, b) => b[1] - a[1])[0][0];
  const hasil = [[]];
  let sel = '';
  let kutip = false;
  for (let i = 0; i < teks.length; i++) {
    const h = teks[i];
    if (kutip) { if (h === '"' && teks[i + 1] === '"') { sel += '"'; i++; } else if (h === '"') kutip = false; else sel += h; }
    else if (h === '"' && !sel.trim()) { kutip = true; sel = ''; }
    else if (h === pemisah) { hasil.at(-1).push(sel); sel = ''; }
    else if (h === '\n') { hasil.at(-1).push(sel); sel = ''; hasil.push([]); }
    else if (h !== '\r') sel += h;
  }
  hasil.at(-1).push(sel);
  if (kutip) gagal('CSV ini punya tanda kutip yang tidak ditutup, jadi barisnya bisa tertukar. Simpan ulang dari Excel, lalu coba lagi.');
  return hasil;
}

function keTeks(b) {
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b);
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); }
}

const lepas = (s) => s.replace(/<[^>]+>/g, '').replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

function bukaZip(b, pola) {
  let besar = 0;
  try {
    return unzipSync(b, { filter: (f) => {
      if (!pola.test(f.name)) return false;
      if ((besar += f.originalSize) > BATAS_ISI) gagal('Isi berkas ini terlalu besar. Bagi menjadi beberapa berkas.');
      return true;
    } });
  } catch (e) {
    if (e.untukPengguna) throw e;
    gagal('Berkas ini rusak atau tidak lengkap. Unduh atau simpan ulang, lalu coba lagi.');
  }
}

function bacaXlsx(b) {
  const z = bukaZip(b, /^xl\/(workbook\.xml|sharedStrings\.xml|_rels\/workbook\.xml\.rels|worksheets\/[^/]+\.xml)$/);
  const ambil = (n) => (z[n] ? strFromU8(z[n]) : '');
  const huruf = (x) => [...x.matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)].map((m) => lepas(m[1])).join('');
  const kamus = [...ambil('xl/sharedStrings.xml').matchAll(/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g)].map((m) => huruf(m[1].replace(/<(\w+:)?rPh[\s\S]*?<\/(\w+:)?rPh>/g, '')));
  const alamat = Object.fromEntries([...ambil('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\s[^>]*>/g)].map(([t]) => [t.match(/\sId="([^"]+)"/)?.[1], t.match(/\sTarget="([^"]+)"/)?.[1]]));
  const lembar = [...ambil('xl/workbook.xml').matchAll(/<(?:\w+:)?sheet\s[^>]*>/g)].map(([t]) => {
    const target = alamat[t.match(/\w+:id="([^"]+)"/)?.[1]] ?? '';
    return { nama: lepas(t.match(/\sname="([^"]*)"/)?.[1] ?? 'Lembar'), sembunyi: /state="(hidden|veryHidden)"/.test(t), xml: ambil(target.startsWith('/') ? target.slice(1) : `xl/${target}`) };
  });
  if (!lembar.length) gagal('Berkas Excel ini tidak bisa dibaca. Simpan ulang sebagai .xlsx, lalu coba lagi.');
  return lembar.map(({ nama, sembunyi, xml }) => {
    const baris = [...xml.matchAll(/<(?:\w+:)?row(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?row>/g)].map((m) => {
      const sel = [];
      for (const c of m[1].matchAll(/<(?:\w+:)?c(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
        const atribut = c[1] ?? '';
        const kol = atribut.match(/\sr="([A-Z]+)\d+"/)?.[1];
        const j = kol ? [...kol].reduce((n, h) => n * 26 + h.charCodeAt(0) - 64, 0) - 1 : sel.length;
        const jenis = atribut.match(/\st="(\w+)"/)?.[1];
        const v = c[2]?.match(/<(?:\w+:)?v(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?v>/)?.[1];
        sel[j] = jenis === 'inlineStr' ? huruf(c[2] ?? '') : v === undefined ? '' : jenis === 's' ? kamus[+v] ?? '' : lepas(v);
      }
      return Array.from(sel, (x) => x ?? '');
    });
    return { nama, sembunyi, baris };
  });
}

function bacaDocx(b) {
  const xml = strFromU8(bukaZip(b, /^word\/document\.xml$/)['word/document.xml'] ?? new Uint8Array());
  if (!xml) gagal('Berkas Word ini tidak bisa dibaca. Simpan ulang sebagai .docx, lalu coba lagi.');
  const huruf = (x) => lepas([...x.replace(/<w:(tab|br)\b[^>]*>/g, '<w:t> </w:t>').matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)].map((m) => m[1]).join(''));
  const tabel = [];
  const sisa = xml.replace(/<w:tbl>[\s\S]*?<\/w:tbl>/g, (t) => {
    tabel.push([...t.matchAll(/<w:tr[\s>][\s\S]*?<\/w:tr>/g)].map(([r]) => [...r.matchAll(/<w:tc>[\s\S]*?<\/w:tc>/g)].map(([c]) => [...c.matchAll(/<w:p[\s>][\s\S]*?<\/w:p>/g)].map(([p]) => huruf(p)).join(' '))));
    return '';
  });
  return { tabel, paragraf: [...sisa.matchAll(/<w:p[\s>][\s\S]*?<\/w:p>/g)].map(([p]) => huruf(p).trim()).filter(Boolean) };
}

async function bacaPdf(b) {
  const { getDocumentProxy } = await import('unpdf');
  let pdf;
  try { pdf = await getDocumentProxy(b); } catch (e) {
    gagal(/password/i.test(`${e?.name} ${e?.message}`) ? 'PDF ini memakai kata sandi. Buka kuncinya dulu, lalu coba lagi.' : 'PDF ini rusak atau tidak lengkap. Unduh ulang, lalu coba lagi.');
  }
  const baris = [];
  const kosong = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const { items } = await (await pdf.getPage(n)).getTextContent();
    const grup = [];
    for (const it of items) {
      if (!it.str?.trim()) continue;
      const [, , , , x, y] = it.transform;
      let g = grup.find((q) => Math.abs(q.y - y) < 3);
      if (!g) grup.push(g = { y, isi: [] });
      g.isi.push([x, it.str.trim()]);
    }
    if (!grup.length) kosong.push(n);
    for (const g of grup.sort((p, q) => q.y - p.y)) baris.push(g.isi.sort((p, q) => p[0] - q[0]).map((q) => q[1]).join(' '));
  }
  if (!baris.length) gagal('PDF ini tidak punya teks, mungkin hasil scan. Ketik daftar barangnya di kotak teks.');
  const catatan = ['Semua baris PDF diambil, termasuk kepala surat. Hapus baris yang bukan barang.'];
  if (kosong.length) catatan.unshift(`Halaman ${kosong.join(', ')} tidak punya teks, mungkin hasil scan. Isinya BELUM diperiksa, jadi ketik manual.`);
  return { teks: baris.join('\n'), semua: baris.join('\n'), catatan, penting: kosong.length > 0 };
}

export async function bacaBerkas(data, nama = '') {
  const b = new Uint8Array(data);
  if (!b.length) gagal('Berkas ini kosong.');
  if (b.length > BATAS_BERKAS) gagal('Berkas ini lebih dari 15 MB. Kirim daftar barangnya saja, tanpa foto.');
  const awal = (...x) => x.every((v, i) => b[i] === v);
  let hasil;
  if (awal(0x25, 0x50, 0x44, 0x46)) hasil = await bacaPdf(b);
  else if (awal(0x50, 0x4b)) {
    if (/\.docx$/i.test(nama)) {
      const { tabel, paragraf } = bacaDocx(b);
      const t = tabel.map((x, i) => dariTabel(x, `Tabel ${i + 1}`));
      hasil = { teks: [...paragraf, ...t.map((x) => x.teks)].join('\n'), semua: [...paragraf, ...t.map((x) => x.semua)].join('\n'), catatan: t.flatMap((x) => x.catatan) };
    } else if (/\.(xlsx|xlsm)$/i.test(nama)) {
      const l = bacaXlsx(b).filter((x) => x.baris.some((r) => r.some(Boolean))).map((x) => ({ ...dariTabel(x.baris, `Lembar "${x.nama}"${x.sembunyi ? ' (tersembunyi)' : ''}`) }));
      hasil = { teks: l.map((x) => x.teks).join('\n'), semua: l.map((x) => x.semua).join('\n'), catatan: l.flatMap((x) => x.catatan) };
    } else gagal('Jenis berkas ini belum bisa dibaca. Pakai Excel (.xlsx), CSV, Word (.docx), PDF, atau ketik langsung.');
  } else if (awal(0xd0, 0xcf, 0x11, 0xe0)) gagal('Ini format Office lama atau berkas berkata sandi. Simpan ulang sebagai .xlsx atau .docx tanpa kata sandi.');
  else if (awal(0xff, 0xd8) || awal(0x89, 0x50, 0x4e, 0x47) || /\.(jpe?g|png|heic|webp|gif)$/i.test(nama)) gagal('Foto belum bisa dibaca. Ketik daftar barangnya di kotak teks.');
  else {
    const teks = keTeks(b).replace(/^\uFEFF/, '');
    if ((teks.match(/[\u0000-\u0008\uFFFD]/g) ?? []).length > teks.length / 100) gagal('Berkas ini bukan teks. Pakai Excel (.xlsx), CSV, Word (.docx), PDF, atau ketik langsung.');
    hasil = /\.(csv|tsv)$/i.test(nama) ? dariTabel(pecahCsv(teks), 'CSV') : { teks, semua: teks, catatan: [] };
  }
  if (!hasil.teks.trim()) gagal('Tidak ada baris barang di berkas ini. Ketik daftarnya di kotak teks.');
  return hasil;
}
