// Memeriksa teks muatan baris per baris. Hasilnya pertanyaan untuk petugas, tidak pernah pernyataan "aman".
import { KAMUS, FRASA_BIASA, KATA_BIASA, KATA_BANTU, KATA_FORMULIR, DAFTAR_UN, KELAS, PANGAN } from './kamus.js';

export const BATAS_BARIS = 3000;
export const URUTAN = ['b3', 'tanya', 'asing', 'tanpa'];

const ISTILAH = new Map();
for (const e of KAMUS) for (const i of e.istilah) {
  if (!ISTILAH.has(i) || e.status === 'b3') ISTILAH.set(i, e); // kalau ganda, pilih yang lebih hati-hati
}
for (const f of FRASA_BIASA) if (!ISTILAH.has(f)) ISTILAH.set(f, null);
const PANJANG_MAKS = Math.max(...[...ISTILAH.keys()].map((i) => i.split(' ').length));
const RAPAT = new Map(); // "korekapi" -> "korek api"
for (const [i, e] of ISTILAH) if (e && i.length >= 6) RAPAT.set(i.replaceAll(' ', ''), i);
const TUNGGAL = [...ISTILAH].filter(([i, e]) => e && !i.includes(' ') && i.length >= 5).map(([i]) => i);
const BIASA = [...KATA_BIASA].filter((k) => k.length >= 6);
const ANGKA_HURUF = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's' };

// Beda satu huruf: salah ketik, kurang, lebih, atau tertukar.
export function mirip(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return a === b;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  const [p, q] = a.length > b.length ? [a, b] : [b, a];
  return p.slice(i + 1) === q.slice(i);
}

function pecahKata(teks) {
  const kata = [...teks.matchAll(/[\p{L}\p{N}]+/gu)].map((m) => ({ k: m[0].normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase(), dari: m.index, sampai: m.index + m[0].length }));
  // "p e t a s a n" -> satu kata
  const hasil = [];
  for (let i = 0; i < kata.length; i++) {
    const ulang = kata[i].k.match(/^(\p{L}{4,})2$/u); // "barang2" = "barang barang"
    if (ulang) { hasil.push({ ...kata[i], k: ulang[1] }, { ...kata[i], k: ulang[1] }); continue; }
    let j = i;
    while (j < kata.length && /^\p{L}$/u.test(kata[j].k)) j++;
    if (j - i >= 4) { hasil.push({ k: kata.slice(i, j).map((x) => x.k).join(''), dari: kata[i].dari, sampai: kata[j - 1].sampai }); i = j - 1; } else hasil.push(kata[i]);
  }
  return hasil;
}

const angka = (k) => /^\d+(x\d+)*$/.test(k) || /^\d+(kg|gr|g|l|lt|ltr|liter|ml|kl|ton|m|cm|mm|x|bh|pcs|unit|dus)$/.test(k);

// "Vixal, Rinso, WD-40" -> tiga barang, supaya masing-masing bisa dijawab sendiri.
// Potongan yang hanya berisi jumlah, wadah, sifat, atau nomor UN tetap menempel ke barang di dekatnya.
const PELENGKAP = /^(b3|dg|goods|dangerous|hazardous|berbahaya|bahan|mudah|terbakar|menyala|flammable|korosif|corrosive|beracun|toxic|un|uno|un\d+|class|kelas|klas|imo|imdg|kosong|baru|bekas|segel|jerigen|jirigen|jrg|drum|kaleng|botol|tabung|tangki|ibc|galon|besar|kecil|kering|basah|cair|padat)$/;
export function pecahBarang(teks) {
  const potong = teks.split(/((?<!\d),|,(?!\d)|;|\+|&|(?<!\d)\/(?!\d)|\s+dan\s+(?!\/))/i);
  const berdiri = (t) => {
    const kata = pecahKata(t).map((x) => x.k);
    // Kata dua huruf dihitung kalau membentuk istilah kamus, misalnya "WD 40".
    return kata.some((k, i) => !angka(k) && !KATA_BANTU.has(k) && !PELENGKAP.test(k)
      && (k.length >= 3 || ISTILAH.has(k) || ISTILAH.has(`${k} ${kata[i + 1]}`) || ISTILAH.has(`${kata[i - 1]} ${k}`)));
  };
  const hasil = [];
  let tunda = '';
  for (let i = 0; i < potong.length; i += 2) {
    const pisah = potong[i - 1] ?? '';
    if (berdiri(potong[i])) { hasil.push(tunda + potong[i]); tunda = ''; }
    else if (hasil.length) hasil[hasil.length - 1] += pisah + potong[i];
    else tunda += potong[i] + (potong[i + 1] ?? '');
  }
  return hasil.length ? hasil.map((t) => t.trim()) : [teks];
}

function periksaBaris(asli, nomor) {
  const teks = asli.normalize('NFKC').replace(/[\u200B-\u200F\u2060\uFEFF\u00AD]/g, '').trim();
  const temuan = [];
  const tambah = (t) => {
    const sama = temuan.find((x) => x.nama === t.nama && x.status === t.status);
    if (!sama) temuan.push(t);
    else if (t.dari !== undefined) (sama.lain ??= []).push({ dari: t.dari, sampai: t.sampai });
  };
  const kata = pecahKata(teks);
  const dipakai = new Array(kata.length).fill(false);

  // 1. Nomor UN yang ditulis di manifes
  const un = [];
  for (let i = 0; i < kata.length; i++) {
    const satu = kata[i].k.match(/^un(?:no)?(\d+)$/);
    const dua = /^un(no)?$/.test(kata[i].k) ? kata.slice(i + 1, i + 3).findIndex((x) => /^\d+$/.test(x.k)) : -1;
    if (!satu && dua < 0) continue;
    const akhir = satu ? i : i + 1 + dua;
    const no = satu ? satu[1] : kata[akhir].k;
    const [kelas, nama] = DAFTAR_UN[no] ?? [];
    un.push({ no, kelas });
    const sah = no.length === 4;
    tambah({ status: sah ? 'b3' : 'tanya', kelas, un: sah ? no : null, nama: kelas ? `UN ${no}: ${nama}` : `UN ${no}`, dari: kata[i].dari, sampai: kata[akhir].sampai,
      tanya: kelas ? 'Cocokkan nomor UN dengan label kemasan dan SDS.' : sah ? 'Nomor ini belum ada di daftar aplikasi. Cek kelasnya di IMDG Code.' : 'Nomor UN harus 4 angka. Minta nomor yang benar.' });
    dipakai.fill(true, i, akhir + 1);
  }

  // Kelas bahaya yang ditulis di manifes, misalnya "class 8" atau "IMO 3"
  for (let i = 0; i + 1 < kata.length; i++) if (/^(class|kelas|klas|cls|imo|imdg)$/.test(kata[i].k) && /^[1-9]$/.test(kata[i + 1].k)) {
    tambah({ status: 'tanya', nama: `Tertulis kelas ${kata[i + 1].k}`, tanya: 'Ini kelas barang berbahaya? Minta nama barang, nomor UN, dan SDS-nya.', dari: kata[i].dari, sampai: kata[i + 1].sampai });
    dipakai[i] = dipakai[i + 1] = true;
  }

  // Tulisan "bukan B3" tidak membebaskan barangnya, tetapi kata "B3"-nya juga jangan ditandai.
  const klaim = kata.findIndex((x, i) => /^(b3|berbahaya|dg|dangerous|hazardous)$/.test(x.k) && kata.slice(Math.max(0, i - 3), i).some((y) => /^(non|bukan|tanpa|tidak|not)$/.test(y.k)));
  if (klaim >= 0) for (let i = klaim; i >= 0 && !/^(non|bukan|tanpa|tidak|not)$/.test(kata[i + 1]?.k ?? ''); i--) if (/^(b3|berbahaya|dg|dangerous|hazardous|goods|bahan|barang|limbah|non|bukan|tanpa|tidak|not)$/.test(kata[i].k)) dipakai[i] = true;

  // 2. Istilah kamus, dari frasa terpanjang
  for (let n = PANJANG_MAKS; n > 0; n--) for (let i = 0; i + n <= kata.length; i++) {
    if (dipakai.slice(i, i + n).some(Boolean)) continue;
    const frasa = kata.slice(i, i + n).map((x) => x.k).join(' ');
    // Bentuk jamak bahasa Inggris: "fire extinguishers" -> "fire extinguisher"
    const tunggal = frasa.length > 4 && frasa.endsWith('s') ? frasa.slice(0, -1) : '';
    const kunci = ISTILAH.has(frasa) ? frasa : ISTILAH.has(tunggal) ? tunggal : n === 1 && frasa.endsWith('nya') && ISTILAH.has(frasa.slice(0, -3)) ? frasa.slice(0, -3) : null;
    if (kunci === null) continue;
    const e = ISTILAH.get(kunci);
    dipakai.fill(true, i, i + n);
    if (e) tambah({ status: e.status, kelas: e.kelas, un: e.un, nama: e.nama, tanya: e.tanya, dari: kata[i].dari, sampai: kata[i + n - 1].sampai });
  }

  // 3. Salah ketik, kata yang menempel, dan huruf yang diganti angka
  const asing = [];
  const dibaca = [];
  for (let i = 0; i < kata.length; i++) {
    const { k, dari } = kata[i];
    if (dipakai[i] || angka(k) || KATA_BANTU.has(k) || KATA_BIASA.has(k) || (k.length > 3 && k.endsWith('s') && KATA_BIASA.has(k.slice(0, -1)))) continue;
    if (KATA_FORMULIR.has(k)) { asing.push(k); continue; }
    const ubah = /\d/.test(k) && /\p{L}/u.test(k) ? k.replace(/[01345]/g, (d) => ANGKA_HURUF[d]) : k;
    const tepat = RAPAT.get(ubah);
    let cocok = tepat ?? (ubah.length >= 5 ? TUNGGAL.find((t) => (ubah.length > 6 || t[0] === ubah[0]) && mirip(ubah, t)) : undefined);
    let akhir = i;
    if (!cocok && i + 1 < kata.length && !dipakai[i + 1]) {
      const dua = ubah + kata[i + 1].k;
      cocok = [...RAPAT].find(([r, frasa]) => frasa.includes(' ') && r.length >= 8 && mirip(dua, r))?.[1];
      if (cocok) akhir = i + 1;
    }
    if (cocok) {
      const e = ISTILAH.get(cocok);
      dipakai.fill(true, i, akhir + 1);
      const letak = { dari, sampai: kata[akhir].sampai };
      if (tepat) tambah({ status: e.status, kelas: e.kelas, un: e.un, nama: e.nama, tanya: e.tanya, ...letak });
      else tambah({ status: 'tanya', kelas: e.kelas, un: e.un, nama: `Mungkin maksudnya "${cocok}"`, tanya: `Benar ${cocok}? ${e.tanya}`, ...letak });
      continue;
    }
    // Salah ketik barang biasa ("brocoli"), hanya setelah dipastikan tidak mirip istilah B3 mana pun.
    const biasa = k.length >= 6 && /^\p{L}+$/u.test(k) && !TUNGGAL.some((t) => mirip(k, t)) ? BIASA.find((t) => t[0] === k[0] && mirip(k, t)) : undefined;
    if (biasa) dibaca.push(`${k} dibaca ${biasa}`);
    else if (k.length > 1) asing.push(k);
  }

  // 4. Nomor UN tidak sesuai dengan nama barangnya
  const kelasNama = temuan.filter((t) => t.status === 'b3' && t.kelas && !t.nama.startsWith('UN ')).map((t) => t.kelas);
  for (const u of un) if (u.kelas && kelasNama.length && !kelasNama.includes(u.kelas)) {
    tambah({ status: 'b3', nama: 'Nomor UN dan nama barang tidak cocok', tanya: `UN ${u.no} masuk kelas ${u.kelas}, sedangkan nama barangnya mengarah ke kelas ${[...new Set(kelasNama)].join(', ')}. Mana yang benar?` });
  }

  // Jenis wadah tidak perlu ditanyakan lagi kalau isinya sudah punya tanda sendiri.
  if (temuan.length > 1) { const i = temuan.findIndex((t) => t.nama === 'Wadah yang belum jelas isinya'); if (i >= 0) temuan.splice(i, 1); }

  const berisi = kata.some((x) => !angka(x.k) && !KATA_BANTU.has(x.k));
  if (!temuan.length && !berisi) temuan.push({ status: 'tanya', nama: 'Nama barang kosong', tanya: 'Barang apa ini? Baris ini hanya berisi angka atau satuan.' });
  const formulir = !temuan.length && kata.every((x) => angka(x.k) || KATA_BANTU.has(x.k) || KATA_FORMULIR.has(x.k));
  if (formulir) asing.length = 0;
  const status = temuan.some((t) => t.status === 'b3') ? 'b3' : temuan.length ? 'tanya' : asing.length ? 'asing' : 'tanpa';
  temuan.sort((a, b) => URUTAN.indexOf(a.status) - URUTAN.indexOf(b.status));
  return { nomor, teks, status, temuan, asing: [...new Set(asing)], dibaca, klaim: klaim >= 0, pangan: kata.some((x) => PANGAN.has(x.k)) };
}

// Pasangan yang bahayanya paling dikenal. Ini bukan pengganti tabel segregasi IMDG Code.
function periksaGabungan(baris) {
  const peringatan = [];
  const ada = (uji) => baris.filter((b) => b.temuan.some((t) => t.status === 'b3' && t.kelas && uji(t))).flatMap((b) => b.semuaNomor);
  const kelas = (...k) => ada((t) => k.includes(t.kelas));
  const nama = (r) => ada((t) => r.test(t.nama));
  const pasang = (a, b, pesan) => { if (a.length && b.length) peringatan.push({ pesan, baris: [...new Set([...a, ...b])].sort((x, y) => x - y) }); };
  pasang(kelas('5.1', '5.2'), kelas('2.1', '3', '4.1', '4.2'), 'Pengoksidasi bersama bahan mudah terbakar: api bisa jauh lebih besar.');
  pasang(nama(/Kaporit|Pemutih|TCCA/), nama(/[Aa]sam|^Aki|^Air aki/), 'Kaporit atau pemutih bersama asam: bisa menghasilkan gas klorin beracun.');
  pasang(kelas('4.3'), nama(/^Aki|^Air aki|[Aa]sam|Pemutih|Hidrogen peroksida/), 'Bahan yang bereaksi dengan air bersama cairan: tumpahan bisa memicu gas mudah terbakar.');
  pasang(nama(/^Soda api/), nama(/^Asam kuat|^Aki|^Air aki/), 'Soda api bersama asam: bercampur bisa menghasilkan panas tinggi.');
  const semua = ada(() => true);
  const satu = kelas('1');
  pasang(satu, semua.filter((n) => !satu.includes(n)), 'Bahan peledak bersama B3 lain: harus dipisahkan.');
  pasang(kelas('6.1', '6.2', '2.3', '8'), baris.filter((b) => b.pangan).flatMap((b) => b.semuaNomor), 'Bahan beracun, menular, atau korosif satu truk dengan pangan: risiko pencemaran.');
  return peringatan;
}

export function periksa(teks) {
  const mentah = String(teks ?? '').split(/\r\n|\r|\n|\u2028/);
  const isi = mentah.map((t, i) => [t, i + 1]).filter(([t]) => t.replace(/[\s\u200B-\u200F\uFEFF]/g, ''));
  if (isi.length > BATAS_BARIS) throw new Error(`Ada ${isi.length} baris, batasnya ${BATAS_BARIS}. Bagi menjadi beberapa bagian supaya tidak ada baris yang terlewat.`);
  // Baris yang sama persis digabung supaya petugas tidak menjawab hal yang sama berkali-kali.
  const barang = isi.flatMap(([t, n]) => pecahBarang(t).map((x) => [x, n]));
  if (barang.length > BATAS_BARIS) throw new Error(`Ada ${barang.length} barang, batasnya ${BATAS_BARIS}. Bagi menjadi beberapa bagian supaya tidak ada yang terlewat.`);
  const baris = [];
  const lihat = new Map();
  for (const [t, n] of barang) {
    const kunci = t.trim().toLowerCase().replace(/\s+/g, ' ');
    if (lihat.has(kunci)) { const s = lihat.get(kunci).semuaNomor; if (!s.includes(n)) s.push(n); continue; }
    const b = { ...periksaBaris(t, n), kunci, semuaNomor: [n] };
    lihat.set(kunci, b);
    baris.push(b);
  }
  const jumlah = Object.fromEntries(URUTAN.map((u) => [u, baris.filter((b) => b.status === u).length]));
  return { total: isi.length, baris, jumlah, gabungan: periksaGabungan(baris) };
}

export const namaKelas = (k) => KELAS[k] ?? '';
