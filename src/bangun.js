// npm run bangun -> menyiapkan folder docs untuk GitHub Pages.
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const MODUL = ['periksa.js', 'kamus.js', 'baca-berkas.js', 'ringkasan.js'];
const PETA = JSON.stringify({ imports: { unpdf: './pustaka/unpdf/index.mjs', 'unpdf/pdfjs': './pustaka/unpdf/pdfjs.mjs', fflate: './pustaka/fflate/browser.js' } });

export async function bangun(tujuan = new URL('../docs/', import.meta.url)) {
  const dari = (p) => new URL(`../${p}`, import.meta.url);
  await rm(tujuan, { recursive: true, force: true });
  await mkdir(tujuan, { recursive: true });
  await cp(dari('public/'), tujuan, { recursive: true });
  for (const m of MODUL) await cp(dari(`src/${m}`), new URL(`kode/${m}`, tujuan));
  for (const f of await readdir(dari('node_modules/unpdf/dist/'))) if (f.endsWith('.mjs')) await cp(dari(`node_modules/unpdf/dist/${f}`), new URL(`pustaka/unpdf/${f}`, tujuan));
  await cp(dari('node_modules/unpdf/dist/licenses/'), new URL('pustaka/unpdf/licenses/', tujuan), { recursive: true });
  await cp(dari('node_modules/unpdf/LICENSE'), new URL('pustaka/unpdf/LICENSE', tujuan));
  await cp(dari('node_modules/fflate/esm/browser.js'), new URL('pustaka/fflate/browser.js', tujuan));
  await cp(dari('node_modules/fflate/LICENSE'), new URL('pustaka/fflate/LICENSE', tujuan));
  await writeFile(new URL('.nojekyll', tujuan), '');

  const sidik = `sha256-${createHash('sha256').update(PETA).digest('base64')}`;
  const html = (await readFile(dari('public/index.html'), 'utf8')).replace('%SIDIK%', sidik).replace('%PETA%', PETA);
  await writeFile(new URL('index.html', tujuan), html);

  // Versi dihitung dari isi file, jadi pengguna selalu mendapat kumpulan file yang cocok satu sama lain.
  const telusuri = async (folder, awalan = '') => (await Promise.all((await readdir(folder, { withFileTypes: true }))
    .map((f) => (f.isDirectory() ? telusuri(new URL(`${f.name}/`, folder), `${awalan}${f.name}/`) : [`${awalan}${f.name}`])))).flat();
  const berkas = (await telusuri(tujuan)).filter((n) => !/LICENSE|licenses|\.nojekyll|sw\.js/.test(n)).sort();
  const h = createHash('sha256');
  for (const n of berkas) h.update(n).update(await readFile(new URL(n, tujuan)));
  const pdf = (n) => n.startsWith('pustaka/unpdf/');
  const sw = (await readFile(dari('public/sw.js'), 'utf8')).replace('%VERSI%', h.digest('hex').slice(0, 12))
    .replace('%INTI%', JSON.stringify(['./', ...berkas.filter((n) => !pdf(n))])).replace('%TAMBAHAN%', JSON.stringify(berkas.filter(pdf)));
  await writeFile(new URL('sw.js', tujuan), sw);
  return berkas;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await bangun();
  console.log('Folder docs siap. Commit dan push supaya versi online ikut berubah.');
}
