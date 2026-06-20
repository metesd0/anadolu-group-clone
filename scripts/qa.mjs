// Screenshot the local clone for visual QA.
import { chromium } from 'playwright';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const url = pathToFileURL(path.resolve('index.html')).href;
const browser = await chromium.launch();

async function triggerReveal(page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto"; // defeat smooth-scroll for instant jumps
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y <= h; y += 300) {
      window.scrollTo(0, y);
      window.dispatchEvent(new Event("scroll"));
      await new Promise(r => setTimeout(r, 50));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(500);
}

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(2000);
await triggerReveal(page);
await page.screenshot({ path: 'docs/design-references/clone-desktop-1440.png', fullPage: true });
console.log('desktop done');

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(1000);
await triggerReveal(page);
await page.screenshot({ path: 'docs/design-references/clone-mobile-390.png', fullPage: true });
console.log('mobile done');

await browser.close();
console.log('QA SHOTS DONE');
