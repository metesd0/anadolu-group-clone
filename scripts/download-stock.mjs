import fs from 'node:fs/promises';
// Free stock photos from picsum.photos (no attribution required), saved locally.
const items = [
  ['hero1', 1920, 1080], ['hero2', 1920, 1080], ['hero3', 1920, 1080], ['hero4', 1920, 1080],
  ['glance', 1920, 1080], ['anniversary', 1920, 1080],
  ['migros', 1600, 900], ['cci', 1600, 900], ['efes', 1600, 900], ['isuzu', 1600, 900], ['celik', 1600, 900],
  ['news1', 900, 560], ['news2', 900, 560], ['news3', 900, 560],
  ['investor', 1000, 700], ['sustainability', 1000, 700], ['family', 1600, 800],
];
async function dl([seed, w, h]) {
  const url = `https://picsum.photos/seed/ag-${seed}/${w}/${h}`;
  try {
    const res = await fetch(url, { redirect: 'follow' });
    if (!res.ok) { console.log('FAIL', res.status, seed); return; }
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(`assets/images/stock/${seed}.jpg`, buf);
    console.log('ok', (buf.length/1024|0)+'KB', seed);
  } catch (e) { console.log('ERR', seed, e.message); }
}
for (let i = 0; i < items.length; i += 3) await Promise.all(items.slice(i, i+3).map(dl));
console.log('STOCK DONE');
