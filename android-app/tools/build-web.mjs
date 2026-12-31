// Builds the app's offline web bundle.
//   web/            the app shell (Today, Guide, Calendar, Budget, Planner)
//   ../src/index.html  the website's full guide in all three languages (../index.html on older layouts):
//                      its chapters become the offline guide (reader.html) and the search index
// Output: app/src/main/assets/www
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const site = path.resolve(root, process.env.SITE_DIR || '..');
const web = path.join(root, 'web');
const out = path.join(root, 'app/src/main/assets/www');

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(web, out, { recursive: true });
fs.mkdirSync(path.join(out, 'guide'), { recursive: true });
fs.mkdirSync(path.join(out, 'data'), { recursive: true });

// Since v31 the root index.html is a generated English-only page; src/index.html holds all three languages.
// Links that start with "@" point to the short web pages: open them on the live site.
const SITE_URL = 'https://spaceverseltd.com/greenhouse-guide/';
const srcPage = fs.existsSync(path.join(site, 'src/index.html')) ? 'src/index.html' : 'index.html';
const html = fs.readFileSync(path.join(site, srcPage), 'utf8').replace(/(href=")@/g, '$1' + SITE_URL);
fs.copyFileSync(path.join(site, 'style.css'), path.join(out, 'guide/site.css'));
fs.copyFileSync(path.join(site, 'script.js'), path.join(out, 'guide/site.js'));
// The website's other local scripts (shop.js: design service, plan.js: "Get my plan", …) run in the reader too,
// in the page's own order. The 3D scene and the service worker are left out. In the app, booking on
// spaceverseltd.com and WhatsApp open in the phone's browser / apps.
const SKIP = new Set(['script.js', 'scene.js', 'gfx.js', 'sw.js']);
const extras = [...html.matchAll(/<script[^>]*\ssrc="([^"?#]+)(?:\?[^"]*)?"/g)].map((m) => m[1])
  .filter((src) => !/^(https?:)?\/\//.test(src) && !SKIP.has(src) && fs.existsSync(path.join(site, src)));
extras.forEach((src) => fs.copyFileSync(path.join(site, src), path.join(out, 'guide', path.basename(src))));
const hasShop = extras.includes('shop.js'), hasPlan = extras.includes('plan.js');

// ---- reader.html: the website page without the 3D scene and without anything loaded from the internet
const doc = parse(html, { comment: false });
doc.querySelectorAll('script').forEach((s) => s.remove());
doc.querySelectorAll('link').forEach((l) => l.remove());
doc.querySelector('#scene')?.remove();
const head = doc.querySelector('head');
head.querySelector('title')?.set_content('Greenhouse Guide');
head.insertAdjacentHTML('beforeend', `
<meta http-equiv="Content-Security-Policy" content="default-src 'self' data: 'unsafe-inline'">
<link rel="stylesheet" href="../fonts.css">
<link rel="stylesheet" href="site.css">
<link rel="stylesheet" href="reader.css">
<script src="reader-pre.js"></script>`);
const body = doc.querySelector('body');
body.setAttribute('class', (body.getAttribute('class') || '') + ' no-webgl app-reader');
body.insertAdjacentHTML('beforeend', '<script src="site.js"></script>\n' + extras.map((src) => '<script src="' + path.basename(src) + '"></script>\n').join('') + '<script src="reader.js"></script>');
fs.writeFileSync(path.join(out, 'guide/reader.html'), '<!DOCTYPE html>\n' + doc.querySelector('html').toString());

// ---- chapters.js: titles, one-line summaries and plain text for search, per language
const LANGS = ['en', 'bn', 'de'];
const clean = (s) => s.replace(/\s+/g, ' ').trim();
function textFor(sectionHtml, lang) {
  const sec = parse(sectionHtml);
  // The website shows the Germany guide in German and the Bangladesh guide in English and Bangla.
  sec.querySelectorAll('[lang]').forEach((el) => { if (el.getAttribute('lang') !== lang) el.remove(); });
  if (lang === 'de') sec.querySelectorAll('.not-de').forEach((el) => el.remove());
  sec.querySelectorAll('svg, script, style, select, input, .kicker').forEach((el) => el.remove());
  return sec;
}
const chapters = [];
const meta = { checklist: {}, shop: hasShop, plan: hasPlan };
for (const sec of parse(html).querySelectorAll('section.chapter')) {
  const id = sec.getAttribute('id');
  const ch = { id, title: {}, sum: {}, text: {} };
  for (const lang of LANGS) {
    const s = textFor(sec.toString(), lang);
    const h = s.querySelector('h1, h2');
    let title = h ? clean(h.text) : '';
    title = title.replace(/^(Step|Schritt|ধাপ)\s*[0-9০-৯]+\s*:\s*/u, '');
    if (title) ch.title[lang] = title;
    h?.remove();
    const p = s.querySelectorAll('p, li').map((x) => clean(x.text)).find((x) => x.length > 40) || '';
    ch.sum[lang] = p.length > 110 ? p.slice(0, 108).replace(/\s\S*$/, '') + '…' : p;
    ch.text[lang] = clean(s.text);
  }
  if (id === 'checklist') {
    const count = (sel) => sec.querySelectorAll(sel).length;
    meta.checklist = { rural: count('#checkList input'), city: count('#checkListCity input'), de: count('#checkListDe input') };
  }
  chapters.push(ch);
}
fs.writeFileSync(path.join(out, 'data/chapters.js'),
  '/* Generated from the website by tools/build-web.mjs. Do not edit. */\nwindow.CHAPTERS = ' + JSON.stringify(chapters) + ';\nwindow.GUIDE_META = ' + JSON.stringify(meta) + ';\n');
console.log('web bundle:', out, '| chapters:', chapters.map((c) => c.id).join(', '), '| checklist:', JSON.stringify(meta.checklist));
