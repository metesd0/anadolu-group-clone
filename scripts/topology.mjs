// Extract page topology: ordered top-level sections with headings, text, boxes.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const URL = 'https://www.anadolugroup.com/en';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
await page.waitForTimeout(1500);

const data = await page.evaluate(() => {
  const txt = el => (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 400);
  // find main content container
  const main = document.querySelector('main') || document.body;
  const out = [];
  const walk = (el, depth) => {
    for (const c of el.children) {
      const r = c.getBoundingClientRect();
      const tag = c.tagName.toLowerCase();
      if (['script','style','noscript','link','svg'].includes(tag)) continue;
      const rec = {
        tag, cls: c.className?.toString().slice(0,100), id: c.id || null,
        y: Math.round(r.top + window.scrollY), h: Math.round(r.height),
        headings: [...c.querySelectorAll(':scope h1,:scope h2,:scope h3,:scope h4')].map(h=>h.innerText.replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,6),
        imgs: [...c.querySelectorAll(':scope img')].length,
        videos: [...c.querySelectorAll(':scope video')].length,
        iframes: [...c.querySelectorAll(':scope iframe')].length,
      };
      // record meaningful blocks (tall enough)
      if (rec.h > 60) out.push({ depth, ...rec });
    }
  };
  // header + main sections + footer
  const top = document.body;
  walk(top, 0);
  // also dump header and footer specifically
  return { url: location.href, blocks: out };
});
await fs.writeFile('docs/research/TOPOLOGY_RAW.json', JSON.stringify(data, null, 2));

// Also grab nav structure and footer text
const nav = await page.evaluate(() => {
  const header = document.querySelector('header, nav, .navbar');
  const footer = document.querySelector('footer');
  const links = el => el ? [...el.querySelectorAll('a')].map(a=>({t:a.innerText.replace(/\s+/g,' ').trim(), href:a.getAttribute('href')})).filter(x=>x.t) : [];
  return { navLinks: links(header).slice(0,40), footerLinks: links(footer).slice(0,60), footerText: footer? footer.innerText.replace(/\s+/g,' ').trim().slice(0,1200):'' };
});
await fs.writeFile('docs/research/NAV_FOOTER.json', JSON.stringify(nav, null, 2));

await browser.close();
console.log('TOPOLOGY DONE — blocks:', data.blocks.length);
