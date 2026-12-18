// Builds the app's offline web bundle.
//   web/            the app shell (Today, Guide, Calendar, Budget, Planner)
//   ../index.html   the website: its chapters become the offline guide (reader.html) and the search index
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

const html = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
fs.copyFileSync(path.join(site, 'style.css'), path.join(out, 'guide/site.css'));
fs.copyFileSync(path.join(site, 'script.js'), path.join(out, 'guide/site.js'));
// Design service and supplier links (website's shop.js). In the app, "Book" opens spaceverseltd.com in the browser.
const hasShop = fs.existsSync(path.join(site, 'shop.js'));
if (hasShop) fs.copyFileSync(path.join(site, 'shop.js'), path.join(out, 'guide/shop.js'));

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
body.insertAdjacentHTML('beforeend', '<script src="site.js"></script>\n' + (hasShop ? '<script src="shop.js"></script>\n' : '') + '<script src="reader.js"></script>');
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
const meta = { checklist: {}, shop: hasShop };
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
