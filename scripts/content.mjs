// Deep per-section content extraction -> docs/research/CONTENT.json
import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('https://www.anadolugroup.com/en', { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
await page.waitForTimeout(2000);
// scroll to trigger lazy content
await page.evaluate(async()=>{ for(let y=0;y<7000;y+=500){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,150));} window.scrollTo(0,0); });
await page.waitForTimeout(800);

const data = await page.evaluate(() => {
  const c = s => (s||'').replace(/\s+/g,' ').trim();
  const abs = u => { try { return new URL(u, location.href).href; } catch { return u; } };
  const q = (root, sel) => root ? root.querySelector(sel) : null;
  const qa = (root, sel) => root ? [...root.querySelectorAll(sel)] : [];

  // HERO
  const hero = document.querySelector('.hero');
  const heroSlides = qa(hero, '.swiper-slide, .hero-slide, [class*="slide"]').map(s => ({
    cls: s.className,
    title: c(q(s,'h1,h2,h3,.title')?.innerText),
    text: c(s.innerText).slice(0,120),
    video: q(s,'video') ? abs(q(s,'video').src || q(s,'video source')?.src) : null,
    img: q(s,'img') ? abs(q(s,'img').src) : null,
  })).filter(x=>x.title||x.video||x.img);
  const heroVideos = qa(hero,'video').map(v=>abs(v.src||v.querySelector('source')?.src||''));
  const heroTitles = qa(hero,'h1,h2,h3').map(h=>c(h.innerText)).filter(Boolean);

  // AGHOL-DISPLAY (at a glance)
  const disp = document.querySelector('.aghol-display');
  const display = disp ? {
    eyebrow: c(qa(disp,'*').find(e=>/AT A GLANCE/i.test(e.childNodes[0]?.textContent||''))?.innerText)?.slice(0,40),
    fullText: c(disp.innerText).slice(0,1500),
    video: q(disp,'video')?abs(q(disp,'video').src||q(disp,'video source')?.src):null,
    bgImages: qa(disp,'*').map(e=>getComputedStyle(e).backgroundImage).filter(b=>b&&b!=='none'&&b.includes('url')).map(b=>{const m=b.match(/url\(['"]?(.*?)['"]?\)/);return m?abs(m[1]):null;}).filter(Boolean),
    links: qa(disp,'a').map(a=>({t:c(a.innerText),href:a.href})).filter(x=>x.t),
    imgs: qa(disp,'img').map(i=>({src:abs(i.src),alt:i.alt})),
  } : null;

  // BRANDS
  const brands = document.querySelector('.brands');
  const brandItems = qa(brands,'.swiper-slide, [class*="slide-item"], .brand-item').map(s=>({
    name: q(s,'img')?.alt || c(q(s,'.brand-name,h3,h2')?.innerText),
    logo: q(s,'img')?abs(q(s,'img').src):null,
    desc: c(s.innerText).slice(0,200),
    link: q(s,'a')?.href,
    bg: (()=>{const e=qa(s,'*').find(x=>getComputedStyle(x).backgroundImage.includes('url'));if(!e)return null;const m=getComputedStyle(e).backgroundImage.match(/url\(['"]?(.*?)['"]?\)/);return m?abs(m[1]):null;})(),
  })).filter(x=>x.name||x.logo);
  const brandsText = c(brands?.innerText).slice(0,300);

  // 75 YEARS (aghol-ad)
  const ad = document.querySelector('.aghol-ad');
  const years = ad ? {
    title: c(q(ad,'h1,h2,h3')?.innerText),
    text: c(ad.innerText).slice(0,1200),
    iframe: q(ad,'iframe')?.src || null,
    bg: (()=>{const e=qa(ad,'*').find(x=>getComputedStyle(x).backgroundImage.includes('url'));if(!e)return null;const m=getComputedStyle(e).backgroundImage.match(/url\(['"]?(.*?)['"]?\)/);return m?abs(m[1]):null;})(),
  } : null;

  // NEWS
  const news = document.querySelector('.aghol-news');
  const newsCards = qa(news,'.card, [class*="card"], a').map(card=>({
    img: q(card,'img')?abs(q(card,'img').src):null,
    alt: q(card,'img')?.alt,
    title: c(q(card,'h2,h3,h4,.card-title,.title')?.innerText) || q(card,'img')?.alt,
    text: c(card.innerText).slice(0,260),
    link: card.tagName==='A'?card.href:q(card,'a')?.href,
  })).filter(x=>x.img);
  const newsHead = c(qa(news,'h1,h2,h3,span,div').map(e=>e.innerText).find(t=>/NEWS FROM/i.test(t))||'');

  // IMAGE BANNER
  const ban = document.querySelector('.image-banner-container');
  const bannerImgs = qa(ban,'img').map(i=>({src:abs(i.src),alt:i.alt}));
  const bannerLinks = qa(ban,'a').map(a=>({t:c(a.innerText),href:a.href,img:q(a,'img')?abs(q(a,'img').src):null})).filter(x=>x.t||x.img);
  const bannerText = c(ban?.innerText).slice(0,400);

  // HEADER (mega menu groups)
  const header = document.querySelector('header.main-header');
  const logoColor = qa(header,'img').map(i=>({src:abs(i.src),alt:i.alt,cls:i.className}));

  return { heroSlides, heroVideos, heroTitles, display, brandItems, brandsText, years, newsCards, newsHead, bannerImgs, bannerLinks, bannerText, logoColor };
});
await fs.writeFile('docs/research/CONTENT.json', JSON.stringify(data, null, 2));
await browser.close();
console.log('CONTENT done. hero slides:', data.heroSlides.length, 'brands:', data.brandItems.length, 'news:', data.newsCards.length);
