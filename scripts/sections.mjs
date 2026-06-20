// Drill into .page to enumerate top-level sections in order.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('https://www.anadolugroup.com/en', { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
await page.waitForTimeout(1500);

const res = await page.evaluate(() => {
  const clean = s => (s||'').replace(/\s+/g,' ').trim();
  const sections = [];
  const root = document.querySelector('.homepage');
  // recursively flatten until we hit "section-like" blocks
  const collect = (el) => {
    for (const c of el.children) {
      const tag = c.tagName.toLowerCase();
      if (['script','style','noscript'].includes(tag)) continue;
      const r = c.getBoundingClientRect();
      if (r.height < 80) continue;
      sections.push({
        tag, cls: clean(c.className?.toString()).slice(0,120), id: c.id||null,
        y: Math.round(r.top+scrollY), h: Math.round(r.height), w: Math.round(r.width),
        bg: getComputedStyle(c).backgroundColor,
        h2: [...c.querySelectorAll(':scope h1,:scope h2,:scope h3')].map(h=>clean(h.innerText)).filter(Boolean).slice(0,4),
        text: clean(c.innerText).slice(0,160),
        imgs: c.querySelectorAll(':scope img').length,
        vids: c.querySelectorAll(':scope video').length,
        ifr: c.querySelectorAll(':scope iframe').length,
      });
    }
  };
  collect(root);
  // header separately
  const header = document.querySelector('header');
  const headerInfo = header ? { cls: clean(header.className), h: Math.round(header.getBoundingClientRect().height), pos: getComputedStyle(header).position } : null;
  return { header: headerInfo, sections };
});
await fs.writeFile('docs/research/SECTIONS.json', JSON.stringify(res, null, 2));
await browser.close();
console.log('SECTIONS:', res.sections.length);
