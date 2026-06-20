# Anadolu Group /en — Page Topology

Brand red `#EA0029` · dark text `#212529` · fonts: Aeonik (headings, fallback Inter) + Inter (body).
Layout: fixed transparent `header.main-header` over `main.main-content > .homepage` (6 sections) + red `footer.main-footer`. Mega-menu in `.navigation-overlay`.

## Header (fixed, transparent → solid white on scroll)
- Left: MENU hamburger (opens full mega-menu overlay)
- Center: logo (white version on transparent, colorful on solid)
- Right: lang switch TR / RU / EN, search icon

## Sections (top→bottom)
1. **Hero** `.hero` (100vh) — full-bleed autoplay/muted video slider, 4 slides, dark overlay. Titles: "We operate in 20 countries" / "We create shared value" / "We build a better tomorrow" / "Together under a star making a global impact". Dots 1-4. Bottom strip: "GROUP COMPANIES & SOCIAL ORGANIZATIONS" marquee of brand logos.
2. **At a glance** `.aghol-display#icerik` — eyebrow "ANADOLU GROUP AT A GLANCE", H2 "The star that links Anatolia to the world and the world to Anatolia", intro paragraph, DETAILS button, 8-cell stats grid (20 countries / 80+ companies / 100,000+ employees / 8 industries / ~100 production facilities / 2.5M m² / 6 R&D centers / 100+ export countries). Background video.
3. **Our companies** `.brands` (dark) — eyebrow "OUR COMPANIES AT A GLANCE", carousel of company slides (Migros, CCI, Anadolu Efes, Anadolu Isuzu, Çelik Motor …) each: name, one-line desc, WEB SITE link, full-bleed bg image.
4. **75 Years** `.aghol-ad` — H2 "75 Years of Anadolu Group!", paragraph, "WATCH OUR 75TH ANNIVERSARY FILM" → Vimeo 1143093643.
5. **News** `.aghol-news` — eyebrow "NEWS FROM ANADOLU GROUP", 3 cards (image, title, excerpt, date) + SEE ALL.
6. **Image banner** `.image-banner-container` — two image cards (Investor Relations, Sustainability) + family banner "By getting strength from the synergy created through diversity, we operate in 20 countries with over 100,000 employees" + DETAILS (career).

## Footer (red #EA0029)
Logo + link columns: Overview / Group Companies / Investor Relations / Sustainability / Anadolu Foundation + lang + Career/News/Contact. Copyright "2024 © Anadolu Group", legal links.

## Behaviors
- Header transparent at top → white bg + colorful logo after scroll (~80px). animate.css fade-in on load.
- Hero: slick slider, video per slide, muted autoplay loop, dot pagination, auto-advance.
- Brand logo strip: continuous marquee.
- Companies: slick carousel.
- Cards: hover lift / image zoom.
- Mega-menu overlay: hamburger toggles full-screen dark overlay with grouped links.
