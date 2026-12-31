# Low-Budget Small-Scale Greenhouse Guide (English + বাংলা for Bangladesh; Deutsch adapted for German backyard gardens)

A static, single-page website with practical steps for preparing a low-cost greenhouse (polyhouse) in Bangladesh: site planning, bamboo/GI structures, cooling, soil and drip irrigation, crops, pest control, a sample budget, a cost estimator and a saved checklist.

All prices are rough estimates; confirm locally.

## Editing the text and the search setup
Edit `src/index.html` (the whole guide in three languages) or `src/pages/*.html` (short pages on one question), then run `python3 tools/build.py` (needs `beautifulsoup4`). It writes the published pages, one language each: `/index.html` (English), `/bn/`, `/de/`, the short pages, and `sitemap.xml`. Do not edit those by hand. Set `UPDATED` in `tools/build.py` when text or prices change.

The main address for Google is `https://spaceverseltd.com/greenhouse-guide/` (`SITE` in `tools/build.py`). The github.io copy names it as canonical, so the two copies do not compete. `src/` and `tools/` do not need to be uploaded to the web host.

Files: `src/index.html`, `style.css`, `script.js` (guide, calculators, tools), `scene.js` + `gfx.js` (3D scene), `shop.js` (Spaceverse services and booking), `plan.js` ("Get my plan" in 3 steps, free offer checker, printable plan, example quote-check reports, About this guide, report-a-price link, WhatsApp button, light-page styles), `sw.js`, `manifest.webmanifest`, icons.

Light page: phones with little memory, Data Saver or a 2G/3G connection get a text-first page without the 3D download. Visitors can switch in the hero or in Search & tools (stored as `gh-lite`). When the budget tables are re-checked, update `PRICES_CHECKED` in `plan.js`; after 60 days the Budget chapter warns that prices are old.

## Publish free on GitHub Pages
1. Create a public repository named `<your-username>.github.io`.
2. Upload all the files above to the main branch.
3. In Settings → Pages, set Source to "Deploy from a branch", branch `main`, folder `/ (root)`.
4. The site appears at `https://<your-username>.github.io` within a few minutes.

Links per language: `?lang=en`, `?lang=bn` or `?lang=de` opens the guide in that language (the Share button adds it). The FAQ is also in the page head as schema.org data for search engines; if the FAQ changes, regenerate that block.
