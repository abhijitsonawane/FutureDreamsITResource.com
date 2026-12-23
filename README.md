# Future Dreams IT Resource — Premium 3D Website

Plain **HTML5 + CSS3 + Vanilla JavaScript**. Three.js (hero 3D), GSAP + ScrollTrigger (animation) and Lenis (smooth scroll) are bundled locally in `js/vendor/` — **no CDN, no build step, works offline**. Fonts (Manrope, Inter, Instrument Serif) are self-hosted in `assets/fonts/`.

## Run it
Open `index.html` in a browser, or serve the folder (recommended):
```
python3 -m http.server 8000      # then visit http://localhost:8000
```
Deploy by uploading the whole folder to any static host (cPanel, Netlify, GitHub Pages, Vercel…).

## Structure
```
index.html
css/style.css          design tokens, components, 3D styles
css/responsive.css     tablet / mobile layouts, touch rules, reduced-motion, print
js/main.js             smooth scroll, header/nav, cursor, enquiry form → WhatsApp
js/hero3d.js           Three.js hero scene (falls back to a CSS orb without WebGL)
js/portfolio.js        PROJECT DATA, grid, filters, featured stage, detail view, lightbox
js/animations.js       preloader, reveals, tilt, magnetic buttons, tech ring, process timeline
js/vendor/             three, gsap, ScrollTrigger, lenis (local copies)
assets/projects/       your 12 real screenshots as WebP (-sm 720w, -md 1280w, -lg 1905w)
assets/icons/          logo.svg, favicon.svg
assets/images/         og-cover.webp (share image), founder-sm/lg.webp (founder photo)
```

## Your screenshots
All 12 uploaded screenshots are used as-is. Only the browser tabs/address bar and Windows taskbar were cropped off, so each shows just the project's page. Nothing was generated or redrawn.

## Edit / add a project
Open `js/portfolio.js` and edit the `PROJECTS` array. To add one, save its screenshot as `name-sm.webp` (720px wide), `name-md.webp` (1280px) and `name-lg.webp` (full size) in `assets/projects/`, then add an entry. Fields: `title`, `category`, `cats` (filters: `software`, `websites`, `education`, `platforms`), `description`, `highlights`, `service`, `images`, and optional `liveUrl` (adds a "Visit website" button — left empty because live addresses were not supplied).

## Contact details
- Phone / WhatsApp: **+91 96898 27518** (change `FD.WA_NUMBER` in `js/main.js`, and the `tel:` / `wa.me` links in `index.html`).
- The enquiry form opens WhatsApp with a pre-formatted message; nothing is sent until the visitor presses send.
- **Email and social links are intentionally not shown** (none were supplied). Add them in the Contact section and footer of `index.html` when ready.
- Location is shown as "Amalner, Maharashtra, India". Add your full street address in the contact list if you want it public.

## Accessibility & performance
Semantic landmarks, skip link, keyboard-operable modal/lightbox (Esc, arrow keys, focus trap), `aria-pressed` filters, `prefers-reduced-motion` respected (no preloader, no smooth-scroll, static tech grid, no auto-rotation), lazy-loaded WebP images with width/height set, WebGL pauses when the hero is off-screen.


## Premium upgrade notes
- **Office address & map:** the Location section (`#location`) shows "Office No. 17, Hasim Premji Complex, Amalner" and embeds Google Maps (search-based embed, no API key). Please open the map once on the live site and confirm the pin is exact; for a precise pin, replace the iframe `src` with Google Maps → Share → Embed a map.
- **3D story** (`js/story3d.js`): a second Three.js scene driven by scroll. Falls back to a plain list with reduced-motion or no WebGL.
- **3D showcase ring** (`initShowcase` in `js/portfolio.js`): built from the `PROJECTS` array — drag, click to open.
- **Hero 3D panels** are drawn in code (canvas textures: dashboard, website and app UIs) — no images, works from file:// too. Real project screenshots are used only in the portfolio.
- **AI & Automation playground** (`#ai`, `js/automation.js`): three example workflows (fee reminders, clinic appointments, donation receipts) that run step by step, plus a pointer-reactive canvas network. Edit the `SCN` object to change the flows.
- Email and social links are intentionally omitted until supplied.
- **Reviews** (`#reviews`): the four quotes and the "5.0 · 6 Google reviews" badge are real Google Business Profile reviews supplied by the owner. Update the text/badge in `index.html` when new reviews arrive.
- **Founder section**, **"Problems we solve"** (`#problems`) and **FAQ** (`#faq`) were added; the footer uses bracketed labels and a large wordmark. The marquee skews slightly with scroll speed (smooth-scroll only).
