import { chromium } from 'playwright';
import path from 'node:path'; import { pathToFileURL } from 'node:url';
const url = pathToFileURL(path.resolve('index.html')).href;
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1440,height:900} });
await p.goto(url,{waitUntil:'load'}); await p.waitForTimeout(1000);
// scroll using mouse wheel-like real scroll
await p.evaluate(()=>window.scrollTo(0,3000));
await p.waitForTimeout(300);
const r = await p.evaluate(()=>({
  scrollY: window.scrollY,
  bodyScrollH: document.body.scrollHeight,
  docScrollH: document.documentElement.scrollHeight,
  annTop: document.querySelector('.anniversary').getBoundingClientRect().top,
  annIn: document.querySelector('.anniversary').classList.contains('in'),
  innerH: window.innerHeight,
}));
console.log(JSON.stringify(r,null,1));
await b.close();
