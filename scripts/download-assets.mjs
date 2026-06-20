// Download all images, logos, videos, favicons referenced by the homepage.
// Reads docs/research/{ASSETS,GLOBAL,CONTENT}.json. Saves to assets/ with a flat,
// readable filename map written to docs/research/ASSET_MAP.json.
import fs from 'node:fs/promises';
import path from 'node:path';

const read = async f => JSON.parse(await fs.readFile(path.resolve('docs/research', f), 'utf8'));
const ASSETS = await read('ASSETS.json');
const GLOBAL = await read('GLOBAL.json');
const CONTENT = await read('CONTENT.json');

// Collect unique URLs by category
const imgs = new Set(), vids = new Set(), icons = new Set();
ASSETS.images.forEach(i => (i.src.endsWith('.svg') ? icons : imgs).add(i.src));
ASSETS.backgroundImages.forEach(u => imgs.add(u));
ASSETS.videos.forEach(v => v.src && vids.add(v.src));
CONTENT.bannerImgs.forEach(i => imgs.add(i.src));
CONTENT.newsCards.forEach(n => n.img && imgs.add(n.img));
if (CONTENT.display?.video) vids.add(CONTENT.display.video);
GLOBAL.favicons.forEach(f => f.href && icons.add(f.href));

const base = name => name.split('/').pop().split('?')[0];
const map = {};

async function dl(url, dir) {
  const fname = base(url);
  const dest = path.resolve('assets', dir, fname);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://www.anadolugroup.com/' } });
    if (!res.ok) { console.log('FAIL', res.status, url); return; }
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(dest, buf);
    map[url] = `assets/${dir}/${fname}`;
    console.log('ok', (buf.length/1024|0)+'KB', `assets/${dir}/${fname}`);
  } catch (e) { console.log('ERR', url, e.message); }
}

async function batch(urls, dir, n = 4) {
  const arr = [...urls];
  for (let i = 0; i < arr.length; i += n) {
    await Promise.all(arr.slice(i, i + n).map(u => dl(u, dir)));
  }
}

console.log(`Downloading ${icons.size} icons, ${imgs.size} images, ${vids.size} videos`);
await batch(icons, 'icons');
await batch(imgs, 'images');
await batch(vids, 'videos', 2);

await fs.writeFile('docs/research/ASSET_MAP.json', JSON.stringify(map, null, 2));
console.log('DONE. mapped', Object.keys(map).length, 'assets');
