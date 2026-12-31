#!/usr/bin/env python3
"""Build the published pages from src/. Needs Python 3 and beautifulsoup4.

  src/index.html   the whole guide, all three languages  ->  /index.html (English), /bn/index.html, /de/index.html
  src/pages/*.html short pages on one question each      ->  /<path>/index.html
  sitemap.xml      every published page with its language versions

Search engines need one address per language, with only that language in the page. Never edit the output by hand.
Run from anywhere:  python3 tools/build.py            (add --check to only compare, for CI)
"""
import copy, html, json, os, re, sys
from bs4 import BeautifulSoup, Comment

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# The address Google should show. The github.io copy points here too, so the two copies do not compete.
SITE = 'https://spaceverseltd.com/greenhouse-guide/'
UPDATED = '2026-12-31'          # change when the text or prices change
LANGS = ['en', 'bn', 'de']
ORG = {'@type': 'Organization', 'name': 'Spaceverse Ltd', 'url': 'https://spaceverseltd.com/'}
LOCALE = {'en': 'en_US', 'bn': 'bn_BD', 'de': 'de_DE'}

GUIDE = {
    'en': dict(path='', title='Low-Cost Greenhouse in Bangladesh: Cost, Plan and Build',
               desc='Build a small bamboo or GI pipe greenhouse in Bangladesh for about ৳70–135 per ft². Free step-by-step guide with price list, crops and cost calculator.',
               image='img/greenhouse-bamboo-bangladesh.jpg', home='Greenhouse guide'),
    'bn': dict(path='bn/', title='কম খরচে গ্রিনহাউস তৈরি: খরচ, নকশা ও চাষ পদ্ধতি',
               desc='বাঁশ বা জিআই পাইপে ছোট গ্রিনহাউস (পলিহাউস) তৈরির বিনামূল্যের গাইড: প্রতি বর্গফুটে আনুমানিক ৭০–১৩৫ টাকা, দামের তালিকা, ফসল ও খরচের হিসাব।',
               image='img/greenhouse-bamboo-bangladesh.jpg', home='গ্রিনহাউস গাইড'),
    'de': dict(path='de/', title='Gewächshaus im Garten: Kosten, Genehmigung, Aufbau',
               desc='Kleines Gewächshaus für 150 bis 2.000 € planen und bauen: Standort, Genehmigung je Bundesland, Bauart, Pflanzkalender und Kostenrechner. Kostenlos.',
               image='img/gewaechshaus-garten.jpg', home='Gewächshaus-Leitfaden'),
}


def ld(data):
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False).replace('</', '<\\/') + '</script>'


def head(lang, path, title, desc, image, alts, kind, data):
    e = lambda s: html.escape(s, quote=True)
    out = ['<title>%s</title>' % e(title), '<meta name="description" content="%s"/>' % e(desc),
           '<link rel="canonical" href="%s"/>' % (SITE + path)]
    out += alt_links(alts)
    og = {'og:type': kind, 'og:site_name': 'Low-Budget Greenhouse Guide', 'og:locale': LOCALE[lang], 'og:title': title,
          'og:description': desc, 'og:url': SITE + path, 'og:image': SITE + image, 'og:image:width': '1200', 'og:image:height': '675'}
    out += ['<meta property="%s" content="%s"/>' % (k, e(v)) for k, v in og.items()]
    out += ['<meta name="twitter:card" content="summary_large_image"/>', '<meta name="robots" content="max-image-preview:large"/>', ld(data)]
    return '\n'.join(out)


def alt_links(alts):
    if len(alts) < 2: return []
    out = ['<link rel="alternate" hreflang="%s" href="%s"/>' % (l, SITE + p) for l, p in alts.items()]
    return out + ['<link rel="alternate" hreflang="x-default" href="%s"/>' % (SITE + alts['en'])]


def text(el): return re.sub(r'\s+', ' ', el.get_text(' ', strip=True))


def guide(src, lang):
    g, up = GUIDE[lang], '' if lang == 'en' else '../'
    s = BeautifulSoup(src, 'html.parser')
    for c in s.find_all(string=lambda x: isinstance(x, Comment) and 'SOURCE FILE' in x): c.extract()
    s.html['lang'] = lang; s.html['data-page-lang'] = lang
    s.body['class'] = ['lang-' + lang]
    # script.js reads season months and days from the English cells; leave them as data once the English text is gone
    for td in s.select('#crops .not-de th, #crops .not-de td'):
        en = td.find(attrs={'lang': 'en'})
        if en and lang == 'bn': td['data-en'] = text(en)
    for el in s.body.find_all(attrs={'lang': True}):
        if not el.decomposed and el['lang'] in LANGS and el['lang'] != lang: el.decompose()   # en-GB notes on the German drawings stay
    if lang == 'de':                       # parts for Bangladesh only; keep those that hold controls the scripts use
        for el in s.select('.not-de, .trk-city, .trk-rural'):
            if not el.decomposed and not el.find(id=True) and not el.get('id'): el.decompose()
    for b in s.select('#langSwitch button'):   # real links, so that crawlers find the other languages
        l = b['data-lang']; b.name = 'a'; b.attrs.pop('type', None)
        b['href'] = (up + GUIDE[l]['path']) or './'; b['hreflang'] = l
        if l == lang: b['aria-current'] = 'true'
    for el in s.select('link[href], script[src]'):
        k = 'href' if el.has_attr('href') else 'src'
        if not re.match(r'(https?:|data:|#)', el[k]): el[k] = up + el[k]
    for a in s.select('a[href^="@"]'): a['href'] = up + a['href'][1:]
    faq = []
    for d in s.select('#faq details'):
        q = d.summary
        faq.append({'@type': 'Question', 'name': text(q), 'acceptedAnswer': {'@type': 'Answer', 'text': ' '.join(text(p) for p in d.find_all('p'))}})
    url = SITE + g['path']
    data = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebSite', '@id': SITE + '#site', 'name': 'Low-Budget Greenhouse Guide', 'url': SITE, 'inLanguage': LANGS, 'publisher': ORG},
        {'@type': 'Article', 'headline': g['title'], 'description': g['desc'], 'inLanguage': lang, 'mainEntityOfPage': url, 'image': SITE + g['image'],
         'datePublished': '2026-12-10', 'dateModified': UPDATED, 'author': ORG, 'publisher': ORG, 'isPartOf': {'@id': SITE + '#site'}},
        {'@type': 'FAQPage', 'inLanguage': lang, 'mainEntity': faq}]}
    out = str(s)
    out = re.sub(r'<title>.*?</title>\s*<meta content="noindex" name="robots"/>\s*<!--HEAD-->',
                 lambda m: head(lang, g['path'], g['title'], g['desc'], g['image'], {l: GUIDE[l]['path'] for l in LANGS}, 'article', data), out.replace('\n\n', '\n'), count=1, flags=re.S)
    out = out.replace("gs.src = 'scene.js", "gs.src = '%sscene.js" % up)
    assert 'noindex' not in out and '<!--HEAD-->' not in out and '"@' not in out.split('</script>', 1)[1]
    return re.sub(r'\n\s*\n+', '\n', out)


def load_pages():
    pages = []
    for f in sorted(os.listdir(os.path.join(ROOT, 'src/pages'))):
        if not f.endswith('.html'): continue
        raw = open(os.path.join(ROOT, 'src/pages', f), encoding='utf-8').read()
        m = re.match(r'<!--(\{.*?\})-->\s*(.*)', raw, re.S)
        p = json.loads(m.group(1)); p['body'] = m.group(2); pages.append(p)
    return pages


UI = {'en': dict(open='Open the full 3D guide', upd='Prices and facts checked December 2026. All prices are rough estimates.', by='By Spaceverse Ltd'),
      'bn': dict(open='পুরো ৩ডি গাইড খুলুন', upd='দাম ও তথ্য যাচাই: ডিসেম্বর ২০২৬। সব দাম আনুমানিক।', by='স্পেসভার্স লিমিটেড'),
      'de': dict(open='Zum ganzen 3D-Leitfaden', upd='Preise und Angaben geprüft im Dezember 2026. Alle Preise sind grobe Schätzungen.', by='Von Spaceverse Ltd')}


def page(p, pages):
    lang, g, ui = p['lang'], GUIDE[p['lang']], UI[p['lang']]
    up = '../' * p['path'].count('/')
    alts = {q['lang']: q['path'] for q in pages if q['group'] == p['group']}
    url = SITE + p['path']
    data = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Article', 'headline': p['title'], 'description': p['desc'], 'inLanguage': lang, 'mainEntityOfPage': url, 'image': SITE + p['image'],
         'datePublished': '2026-12-31', 'dateModified': UPDATED, 'author': ORG, 'publisher': ORG, 'isPartOf': {'@type': 'WebSite', '@id': SITE + '#site'}},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': g['home'], 'item': SITE + g['path']},
            {'@type': 'ListItem', 'position': 2, 'name': p['crumb'], 'item': url}]}]}
    guide_url = up + g['path']
    others = ''.join('<a href="%s" hreflang="%s" lang="%s">%s</a>' % (up + q['path'], q['lang'], q['lang'], {'en': 'English', 'bn': 'বাংলা', 'de': 'Deutsch'}[q['lang']])
                     for q in pages if q['group'] == p['group'] and q is not p)
    body = p['body'].replace('href="@#', 'href="%s#' % guide_url).replace('href="@', 'href="' + up)
    return '''<!DOCTYPE html>
<html lang="%(lang)s">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
%(head)s
<link rel="stylesheet" href="%(up)spage.css?v=1"/>
<link rel="icon" href="%(up)sicon-192.png"/>
<meta name="theme-color" content="#12110f"/>
</head>
<body>
<header><a class="brand" href="%(guide)s">🌱 %(home)s</a><nav>%(others)s</nav></header>
<main>
<nav class="crumb" aria-label="Breadcrumb"><a href="%(guide)s">%(home)s</a> › <span>%(crumb)s</span></nav>
<h1>%(h1)s</h1>
<p class="upd">%(by)s · %(upd)s</p>
<img src="%(up)s%(image)s" width="1200" height="675" alt="%(alt)s" fetchpriority="high"/>
%(body)s
<p class="cta"><a href="%(guide)s">%(open)s →</a></p>
</main>
<footer><p>%(by)s · <a href="https://spaceverseltd.com/">spaceverseltd.com</a></p></footer>
</body>
</html>
''' % dict(lang=lang, up=up, guide=guide_url, home=g['home'], others=others, crumb=html.escape(p['crumb']), h1=html.escape(p['h1']), alt=html.escape(p['alt']),
           image=p['image'], body=body.strip(), open=ui['open'], upd=ui['upd'], by=ui['by'],
           head=head(lang, p['path'], p['title'], p['desc'], p['image'], alts, 'article', data))


def sitemap(pages):
    groups = [{l: GUIDE[l]['path'] for l in LANGS}]
    for name in sorted({p['group'] for p in pages}): groups.append({p['lang']: p['path'] for p in pages if p['group'] == name})
    out = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for g in groups:
        for path in g.values():
            out.append('<url><loc>%s</loc><lastmod>%s</lastmod>%s</url>' % (SITE + path, UPDATED, ''.join(l.replace('<link ', '<xhtml:link ') for l in alt_links(g))))
    return '\n'.join(out + ['</urlset>', ''])


def main():
    src = open(os.path.join(ROOT, 'src/index.html'), encoding='utf-8').read()
    pages = load_pages()
    files = {GUIDE[l]['path'] + 'index.html': guide(src, l) for l in LANGS}
    files.update({p['path'] + 'index.html': page(p, pages) for p in pages})
    files['sitemap.xml'] = sitemap(pages)
    stale = []
    for f, t in files.items():
        full = os.path.join(ROOT, f)
        old = open(full, encoding='utf-8').read() if os.path.exists(full) else None
        if old == t: continue
        stale.append(f)
        if '--check' not in sys.argv:
            os.makedirs(os.path.dirname(full), exist_ok=True); open(full, 'w', encoding='utf-8').write(t)
    print('\n'.join(stale) or 'up to date')
    if '--check' in sys.argv and stale: sys.exit('out of date: run python3 tools/build.py')


if __name__ == '__main__': main()
