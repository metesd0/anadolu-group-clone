// Reconnaissance: screenshots, global extraction, asset enumeration, rendered HTML dump.
// Usage: node scripts/recon.mjs
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const URL = 'https://www.anadolugroup.com/en';
const OUT = path.resolve('docs/research');
const SHOTS = path.resolve('docs/design-references');

async function dismissCookies(page) {
  // CookieSeal banner — try common accept buttons
  const sels = [
    'button:has-text("Accept")', 'button:has-text("Kabul")',
    '#onetrust-accept-btn-handler', '.cookieseal-accept',
    'button:has-text("Allow all")', '[aria-label*="accept" i]',
  ];
  for (const s of sels) {
    try {
      const el = await page.$(s);
      if (el) { await el.click({ timeout: 1500 }).catch(() => {}); await page.waitForTimeout(400); }
    } catch {}
  }
}

async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let total = 0; const step = 400;
      const t = setInterval(() => {
        window.scrollBy(0, step); total += step;
        if (total >= document.body.scrollHeight + 1000) { clearInterval(t); resolve(); }
      }, 120);
    });
  });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
});
const page = await ctx.newPage();
console.log('navigating...');
await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => console.log('nav warn', e.message));
await dismissCookies(page);
await autoScroll(page);

// Full-page desktop screenshot
await page.screenshot({ path: path.join(SHOTS, 'full-desktop-1440.png'), fullPage: true });
console.log('desktop screenshot done');

// Global extraction
const global = await page.evaluate(() => {
  const cs = (el, p) => getComputedStyle(el)[p];
  const sampleFonts = {};
  const tags = ['h1','h2','h3','h4','p','a','span','button','li'];
  tags.forEach(t => { const el = document.querySelector(t); if (el) sampleFonts[t] = { fontFamily: cs(el,'fontFamily'), fontSize: cs(el,'fontSize'), fontWeight: cs(el,'fontWeight'), lineHeight: cs(el,'lineHeight'), color: cs(el,'color') }; });
  // color frequency across many elements
  const colorCount = {}; const bgCount = {};
  [...document.querySelectorAll('*')].slice(0, 1500).forEach(el => {
    const c = getComputedStyle(el).color; const b = getComputedStyle(el).backgroundColor;
    if (c) colorCount[c] = (colorCount[c]||0)+1;
    if (b && b !== 'rgba(0, 0, 0, 0)') bgCount[b] = (bgCount[b]||0)+1;
  });
  const top = o => Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,20);
  return {
    title: document.title,
    lang: document.documentElement.lang,
    sampleFonts,
    topColors: top(colorCount),
    topBackgrounds: top(bgCount),
    fontLinks: [...document.querySelectorAll('link[rel="stylesheet"],link[rel="preload"][as="font"]')].map(l=>l.href),
    fontFaceFamilies: [...new Set([...document.querySelectorAll('*')].slice(0,400).map(el=>getComputedStyle(el).fontFamily))],
    favicons: [...document.querySelectorAll('link[rel*="icon"],link[rel="apple-touch-icon"],link[rel="manifest"]')].map(l=>({rel:l.rel,href:l.href,sizes:l.sizes?.toString()})),
    meta: { description: document.querySelector('meta[name="description"]')?.content, ogImage: document.querySelector('meta[property="og:image"]')?.content },
    stylesheets: [...document.styleSheets].map(s=>s.href).filter(Boolean),
    scripts: [...document.querySelectorAll('script[src]')].map(s=>s.src),
  };
});
await fs.writeFile(path.join(OUT,'GLOBAL.json'), JSON.stringify(global, null, 2));
console.log('global extraction done');

// Asset enumeration
const assets = await page.evaluate(() => {
  const abs = u => { try { return new URL(u, location.href).href; } catch { return u; } };
  return {
    images: [...document.querySelectorAll('img')].map(img => ({
      src: abs(img.currentSrc || img.src), alt: img.alt,
      w: img.naturalWidth, h: img.naturalHeight,
      srcset: img.srcset || null,
      parentClass: img.parentElement?.className?.toString().slice(0,80),
      position: getComputedStyle(img).position, zIndex: getComputedStyle(img).zIndex,
    })),
    videos: [...document.querySelectorAll('video')].map(v=>({ src: abs(v.src || v.querySelector('source')?.src || ''), poster: v.poster?abs(v.poster):null, autoplay:v.autoplay, loop:v.loop, muted:v.muted })),
    iframes: [...document.querySelectorAll('iframe')].map(f=>({src:f.src, title:f.title})),
    backgroundImages: [...new Set([...document.querySelectorAll('*')].map(el=>getComputedStyle(el).backgroundImage).filter(b=>b&&b!=='none'&&b.includes('url(')))].map(b=>{
      const m=b.match(/url\((['"]?)(.*?)\1\)/); return m?abs(m[2]):b;
    }),
    svgCount: document.querySelectorAll('svg').length,
  };
});
await fs.writeFile(path.join(OUT,'ASSETS.json'), JSON.stringify(assets, null, 2));
console.log('assets:', assets.images.length, 'imgs', assets.videos.length, 'videos', assets.backgroundImages.length, 'bg', assets.svgCount, 'svg');

// Rendered HTML
const html = await page.content();
await fs.writeFile(path.join(OUT,'rendered.html'), html);

// Mobile screenshot
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(600);
await autoScroll(page);
await page.screenshot({ path: path.join(SHOTS, 'full-mobile-390.png'), fullPage: true });
console.log('mobile screenshot done');

await browser.close();
console.log('RECON COMPLETE');
