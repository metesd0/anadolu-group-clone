/* Anadolu Group clone — interactions */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---- Header transparent -> solid ---- */
  const header = $("#header");
  const onScroll = () => header.classList.toggle("solid", window.scrollY > 80);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Mega menu ---- */
  const overlay = $("#navOverlay");
  const menuToggle = $("#menuToggle");
  menuToggle.addEventListener("click", () => { overlay.classList.add("open"); menuToggle.classList.add("active"); document.body.style.overflow = "hidden"; });
  $("#navClose").addEventListener("click", closeMenu);
  function closeMenu() { overlay.classList.remove("open"); menuToggle.classList.remove("active"); document.body.style.overflow = ""; }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMenu(); closeModal(); } });

  /* ---- Hero slider ---- */
  const slides = $$(".hero-slide");
  const dots = $$("#heroDots button");
  const heroTitle = $("#heroTitle");
  let hi = 0, heroTimer;
  function heroGo(i) {
    hi = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      const on = k === hi;
      s.classList.toggle("active", on);
      const v = s.querySelector("video");
      if (v) { if (on) v.play().catch(() => {}); else v.pause(); }
    });
    dots.forEach((d, k) => d.classList.toggle("active", k === hi));
    heroTitle.classList.add("animating");
    setTimeout(() => {
      heroTitle.textContent = dots[hi].dataset.title;
      heroTitle.classList.remove("animating");
    }, 350);
  }
  dots.forEach((d) => d.addEventListener("click", () => { heroGo(+d.dataset.i); restartHero(); }));
  function restartHero() { clearInterval(heroTimer); heroTimer = setInterval(() => heroGo(hi + 1), 7000); }
  restartHero();

  /* ---- Brand marquee ---- */
  const brandLogos = [
    "migros-14112024-nnx2c5pa", "cci-14112024-tnnzr2im", "anadolu-efes-beyaz-wmlcd22z",
    "anadolu-isuzu-14112024-ssaracyk", "celik-motor-14112024-bnoesrim", "garenta-14112024-145crtcm",
    "anadolu-motor-14112024-1mkvcrv0", "togg-14112024-selhhhp2", "anadoluetap-14112024-zh1ethfc-1-lcktmhxl",
    "paravani-141124-5q5jtqjs", "aes-elektrik-ticaret-14112024-mgpmftn4", "aslancik-enerji-u0na5tl0",
    "adel-14112024-sqhmtxy0", "anadolu-foundation-14112024-w3n5w4lx",
    "anadolu-saglik-merkezi-hastanesi-14112024-bdjb13op", "anadolu-efes-spor-kulubu-141124-zlv4sdjb",
  ];
  const track = $("#marqueeTrack");
  const makeLogo = (n) => `<img src="assets/icons/${n}.svg" alt="" loading="lazy">`;
  track.innerHTML = (brandLogos.map(makeLogo).join("")).repeat(2); // duplicate for seamless loop

  /* ---- Companies carousel ---- */
  const companies = [
    { name: "Migros", logo: "migros-14112024-nnx2c5pa", desc: "Migros shapes the future of retail.", bg: "assets/images/migros-slider-en-qxzean1u-xl.jpg" },
    { name: "CCI", logo: "cci-14112024-tnnzr2im", desc: "CCI offers a wide range of beverages to a population base of 600 million people.", bg: "assets/images/aghol-ad-a1n5mvpp-xl.jpg" },
    { name: "Anadolu Efes", logo: "anadolu-efes-beyaz-wmlcd22z", desc: "Anadolu Efes adds +1 value to every aspect of life.", bg: "assets/images/banner-aghol-family-l0pldsep-md.png" },
    { name: "Anadolu Isuzu", logo: "anadolu-isuzu-14112024-ssaracyk", desc: "Anadolu Isuzu leaves a strong mark on every kilometer in Türkiye and the world for 40 years.", bg: "assets/images/strateji-hp4ffpey-md.png" },
    { name: "Çelik Motor", logo: "celik-motor-14112024-bnoesrim", desc: "Çelik Motor is one of the pioneering companies in the automotive sector in Türkiye.", bg: "assets/images/yatirimci-iliskileri-kategori-gorsel-fcszedr5-md.png" },
  ];
  const cSlides = $("#companySlides");
  cSlides.innerHTML = companies.map((c, i) => `
    <div class="company-slide${i === 0 ? " active" : ""}" data-i="${i}">
      <div class="bg" style="background-image:url('${c.bg}')"></div>
      <div class="container company-inner">
        <span class="eyebrow">Our companies at a glance</span>
        <img class="company-logo" src="assets/icons/${c.logo}.svg" alt="${c.name}">
        <h3>${c.desc}</h3>
        <a href="#" class="btn-line">Web site</a>
      </div>
    </div>`).join("");
  const compSlides = $$(".company-slide", cSlides);
  const compCur = $("#compCur");
  $("#compTotal").textContent = String(companies.length).padStart(2, "0");
  let ci = 0, compTimer;
  function compGo(i) {
    ci = (i + compSlides.length) % compSlides.length;
    compSlides.forEach((s, k) => s.classList.toggle("active", k === ci));
    compCur.textContent = String(ci + 1).padStart(2, "0");
  }
  function restartComp() { clearInterval(compTimer); compTimer = setInterval(() => compGo(ci + 1), 6000); }
  $("#compNext").addEventListener("click", () => { compGo(ci + 1); restartComp(); });
  $("#compPrev").addEventListener("click", () => { compGo(ci - 1); restartComp(); });
  restartComp();

  /* ---- 75th anniversary video modal (Vimeo) ---- */
  const modal = $("#videoModal");
  const modalFrame = $("#modalFrame");
  $("#playAnniversary").addEventListener("click", () => {
    modalFrame.innerHTML = '<iframe src="https://player.vimeo.com/video/1143093643?autoplay=1&title=0&byline=0&portrait=0" allow="autoplay; fullscreen" allowfullscreen></iframe>';
    modal.classList.add("open"); document.body.style.overflow = "hidden";
  });
  $("#modalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  function closeModal() { modal.classList.remove("open"); modalFrame.innerHTML = ""; document.body.style.overflow = ""; }

  /* ---- Number counter for stats ---- */
  const counters = $$(".stat .num");
  function runCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = "true";
    const text = el.textContent;
    const numeric = parseFloat(text.replace(/[^0-9.]/g, ""));
    const suffix = text.replace(/[0-9.,]/g, "");
    if (isNaN(numeric)) return;
    const duration = 1600;
    const start = performance.now();
    function frame(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = numeric * eased;
      if (Number.isInteger(numeric)) {
        el.textContent = Math.round(val).toLocaleString("en-US") + suffix;
      } else {
        el.textContent = val.toFixed(1).replace(/\.0$/, "") + suffix;
      }
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---- Reveal on scroll (scroll-position based, robust) ---- */
  const reveals = $$(".reveal");
  function checkReveal() {
    const trigger = window.innerHeight * 0.88;
    reveals.forEach((el) => {
      if (!el.classList.contains("in") && el.getBoundingClientRect().top < trigger) {
        el.classList.add("in");
        if (el.closest(".stats") || el.classList.contains("stats")) {
          $$(".stat .num", el).forEach(runCounter);
        }
      }
    });
  }
  window.addEventListener("scroll", checkReveal, { passive: true });
  window.addEventListener("resize", checkReveal);
  checkReveal();
})();
