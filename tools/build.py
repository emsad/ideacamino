#!/usr/bin/env python3
"""Genera le pagine del sito Idea Camino.

Header, footer e <head> sono condivisi: si modificano qui e valgono per tutte le pagine.
Il contenuto di ogni pagina interna sta in tools/pages/<nome>.html, con un'intestazione:

    <!--
    title: Titolo della pagina | Idea Camino
    description: Descrizione per Google (max ~155 caratteri)
    nav: soluzioni            (voce di menu da evidenziare)
    -->

Uso:  python3 tools/build.py   (dalla cartella del repository)
index.html, privacy.html, grazie.html e 404.html vengono aggiornati solo in header e footer.
"""
import re, os, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://www.ideacamino.it'
PHONE = '030 270 1085'
PHONE_LINK = 'tel:+390302701085'
ADDRESS = 'Via IV Novembre, 276 • 25010 Borgosatollo (BS)'
MAPS = 'https://maps.google.com/?q=Idea+Camino+Via+IV+Novembre+276+Borgosatollo'

NAV = [
    ('home', 'index.html', 'Home'),
    ('soluzioni', 'soluzioni.html', 'Soluzioni'),
    ('servizi', 'servizi.html', 'Servizi'),
    ('realizzazioni', 'realizzazioni.html', 'Realizzazioni'),
    ('chi-siamo', 'chi-siamo.html', 'Chi siamo'),
    ('contatti', 'contatti.html', 'Contatti'),
]

ICONS = {
    'flame': '<path d="M12 22c4 0 7-2.7 7-6.8 0-3.7-2.6-6-4.4-8.6-.6 2-1.6 3.2-2.8 3.8C12 7.6 10.8 4.6 8.5 2c.3 3.4-1.8 5.6-3 7.6A8 8 0 0 0 5 15.2C5 19.3 8 22 12 22z"/><path d="M12 22c-1.8 0-3-1.3-3-3 0-1.9 1.6-3 3-5 1.4 2 3 3.1 3 5 0 1.7-1.2 3-3 3z"/>',
    'leaf': '<path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/><path d="M5 19c3-4 6-7 10-9"/>',
    'euro': '<path d="M17 6.5A7 7 0 1 0 17 17.5"/><path d="M4 10h9M4 14h9"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'home': '<path d="M3 11l9-7 9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>',
    'wrench': '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-2-2 6-6-1.3-1.3a4 4 0 0 1-5-5L13 5z"/><path d="M3 21l6-6"/>',
    'shield': '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    'ruler': '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
    'chat': '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    'doc': '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    'air': '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
    'drop': '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    'eye': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    'phone': '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    'pin': '<path d="M12 21s-7-6.3-7-11.5a7 7 0 0 1 14 0C19 14.7 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    'calendar': '<rect x="3" y="5" width="18" height="16"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    'layers': '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    'remote': '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/><path d="M9.5 7.5a3.5 3.5 0 0 1 5 0"/><path d="M8 5.5a6 6 0 0 1 8 0"/>',
    'brick': '<rect x="3" y="5" width="18" height="14"/><path d="M3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M6 9.7v4.6M12 9.7v4.6M18 9.7v4.6M9 14.3V19M15 14.3V19"/>',
    'chimney': '<path d="M9 21V8h6v13"/><path d="M7 8h10"/><path d="M11 5c0-1.5 2-1.5 2-3"/>',
    'heart': '<path d="M12 20s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.2-8 11-8 11z"/>',
    'star': '<path d="M12 3l2.7 6 6.3.6-4.8 4.2 1.4 6.2L12 16.8 6.4 20l1.4-6.2L3 9.6 9.3 9z"/>',
    'spark': '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
}


def icon(name):
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + '</svg>'


def read(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()


def write(p, s):
    with open(os.path.join(ROOT, p), 'w', encoding='utf-8') as f:
        f.write(s)


INDEX = read('index.html')
LOGO_SVG = re.search(r'<a class="ic-logo"[^>]*>(<svg.*?</svg>)</a>', INDEX, re.S).group(1)
SOCIAL = re.search(r'(<div class="ic-social">.*?</div>)', INDEX, re.S).group(1)
LDJSON = re.search(r'<script type="application/ld\+json">.*?</script>', INDEX, re.S).group(0)


def nav_items(active, home):
    out = []
    for key, href, label in NAV:
        h = '#top' if (home and key == 'home') else href
        cur = ' aria-current="page"' if key == active else ''
        out.append('        <li><a href="%s"%s>%s</a></li>' % (h, cur, label))
    return '\n'.join(out)


def header(active, home=False, solid=False):
    cls = 'ic ic-header' + (' ic-header--solid' if solid else '')
    logo_href = '#top' if home else 'index.html'
    return ('<header class="%s" id="ic-header">\n'
            '  <div class="ic-wrap ic-header__in">\n'
            '    <a class="ic-logo" href="%s" aria-label="Idea Camino — Home">%s</a>\n'
            '    <nav class="ic-nav" aria-label="Menu principale">\n'
            '      <ul>\n%s\n      </ul>\n'
            '      <a class="ic-btn ic-nav__cta" href="contatti.html#form">Prenota una visita</a>\n'
            '      <div class="ic-nav__foot"><a href="%s">%s</a><span>Via IV Novembre, 276 • Borgosatollo (BS)</span></div>\n'
            '    </nav>\n'
            '    <a class="ic-btn ic-btn--desk" href="contatti.html">Contattaci</a>\n'
            '    <button class="ic-burger" type="button" aria-label="Apri menu" aria-expanded="false" aria-controls="ic-header"><span></span></button>\n'
            '  </div>\n'
            '</header>') % (cls, logo_href, LOGO_SVG, nav_items(active, home).replace('        <li>', '        <li>'), PHONE_LINK, PHONE)


def footer(active, home=False):
    items = nav_items(active, home)
    year = datetime.date.today().year
    return ('<footer class="ic ic-footer" style="background-image:url(\'img/hero.webp\')">\n'
            '  <div class="ic-wrap ic-footer__in">\n'
            '    <a class="ic-logo" href="%s" aria-label="Idea Camino — Home">%s</a>\n'
            '    <nav class="ic-footer__nav" aria-label="Menu footer">\n'
            '      <ul>\n%s\n      </ul>\n'
            '    </nav>\n'
            '    %s\n'
            '  </div>\n'
            '  <div class="ic-footer__bar">©<span data-year>%d</span> IdeaCamino P.Iva 00000000000 · <a href="privacy.html">Privacy policy</a></div>\n'
            '</footer>') % ('#top' if home else 'index.html', LOGO_SVG, items, SOCIAL, year)


def head(title, desc, path, extra=''):
    url = SITE + '/' + ('' if path == 'index.html' else path)
    return ('<!doctype html>\n<html lang="it">\n<head>\n'
            '<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
            '<title>%s</title>\n'
            '<meta name="description" content="%s">\n'
            '<link rel="canonical" href="%s">\n'
            '<meta name="theme-color" content="#141414">\n'
            '<meta property="og:type" content="website">\n'
            '<meta property="og:locale" content="it_IT">\n'
            '<meta property="og:site_name" content="Idea Camino">\n'
            '<meta property="og:title" content="%s">\n'
            '<meta property="og:description" content="%s">\n'
            '<meta property="og:url" content="%s">\n'
            '<meta property="og:image" content="%s/img/hero.webp">\n'
            '<link rel="icon" href="img/favicon.svg" type="image/svg+xml">\n'
            '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
            '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
            '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&display=swap">\n'
            '<link rel="stylesheet" href="css/style.css">\n'
            '<script>document.documentElement.classList.add(\'js\')</script>\n'
            '%s%s\n</head>\n') % (title, desc, url, title, desc, url, SITE, LDJSON, extra)


def crumbs_ld(items):
    els = []
    for i, (name, href) in enumerate(items, 1):
        els.append('{"@type":"ListItem","position":%d,"name":"%s","item":"%s/%s"}' % (i, name, SITE, '' if href == 'index.html' else href))
    return '\n<script type="application/ld+json">{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[%s]}</script>' % ','.join(els)


def expand(body):
    body = re.sub(r'\{\{icon:(\w+)\}\}', lambda m: icon(m.group(1)), body)
    body = body.replace('{{phone}}', PHONE).replace('{{phone_link}}', PHONE_LINK)
    body = body.replace('{{address}}', ADDRESS).replace('{{maps}}', MAPS)
    return body


def build_page(fname):
    src = read('tools/pages/' + fname)
    meta = dict(re.findall(r'^(\w+):\s*(.+)$', re.search(r'<!--(.*?)-->', src, re.S).group(1), re.M))
    body = expand(src[src.index('-->') + 3:].strip('\n'))
    crumbs = [('Home', 'index.html')]
    if meta.get('parent'):
        p = meta['parent'].split('|')
        crumbs.append((p[0], p[1]))
    crumbs.append((meta['crumb'], fname))
    html = (head(meta['title'], meta['description'], fname, crumbs_ld(crumbs)) +
            '<body>\n<a class="ic-skip" href="#main">Vai al contenuto</a>\n' +
            header(meta['nav']) + '\n<main id="main">\n' + body + '\n</main>\n' +
            footer(meta['nav']) + '\n<script src="js/main.js" defer></script>\n</body>\n</html>\n')
    write(fname, html)
    return fname


def replace_shell(fname, active, home=False, solid=False):
    s = read(fname)
    s = re.sub(r'<header class="ic ic-header.*?</header>', lambda m: header(active, home, solid), s, count=1, flags=re.S)
    s = re.sub(r'<footer class="ic ic-footer.*?</footer>', lambda m: footer(active, home), s, count=1, flags=re.S)
    write(fname, s)


if __name__ == '__main__':
    built = [build_page(f) for f in sorted(os.listdir(os.path.join(ROOT, 'tools/pages'))) if f.endswith('.html')]
    replace_shell('index.html', 'home', home=True)
    for f in ('privacy.html', 'grazie.html', '404.html'):
        replace_shell(f, None, solid=True)
    urls = ['index.html'] + built + ['privacy.html']
    today = datetime.date.today().isoformat()
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        sm.append('  <url><loc>%s/%s</loc><lastmod>%s</lastmod></url>' % (SITE, '' if u == 'index.html' else u, today))
    sm.append('</urlset>')
    write('sitemap.xml', '\n'.join(sm) + '\n')
    write('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n' % SITE)
    print('ok:', ', '.join(built))
