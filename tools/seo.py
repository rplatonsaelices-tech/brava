"""SEO / GEO head for every page and language: title, description, canonical, hreflang,
social cards and schema.org JSON-LD.

Run directly to refresh the <!-- seo:start --> … <!-- seo:end --> block of the bilingual
source pages (index.html, auditoria.html, privacidad.html). tools/ghl_build.py imports
this module to write the per-language GoHighLevel pages and their ghl/seo-*.html.
Usage: python3 tools/seo.py <commit-sha>   (a commit that holds assets/img/og-brava.jpg)
Edit SITE and PATHS when the final domain or page paths change.
"""
import html, json, re, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent

SITE = 'https://estrategia.consultoriabrava.es'
PATHS = {
    'es': {'index.html': '/hello-es', 'auditoria.html': '/brand-audit-es', 'privacidad.html': '/privacy-es'},
    'en': {'index.html': '/hello-en', 'auditoria.html': '/brand-audit-en', 'privacidad.html': '/privacy-en'},
}
LOCALE = {'es': 'es_ES', 'en': 'en_GB'}
ORG_ID, PERSON_ID, SITE_ID = SITE + '/#brava', SITE + '/#radha', SITE + '/#website'
CDN = ''


def configure(sha):
    global CDN
    CDN = f'https://cdn.jsdelivr.net/gh/rplatonsaelices-tech/brava@{sha}/'


def url(lang, page):
    return SITE + PATHS[lang][page]


T = {
    'es': {
        'job': 'Fundadora y consultora estratégica de marca y negocio',
        'person': 'Fundadora de BRAVA. Empezó en banca, se formó en marketing estratégico, growth y ventas, y fue responsable comercial de Europa en una multinacional. Ayuda a fundadores y dueños de negocio que ya facturan a ordenar su oferta, sus procesos y su equipo, y a construir una marca que se elija sola.',
        'knows': ['Estrategia de marca', 'Posicionamiento', 'Marca personal', 'Consultoría estratégica para fundadores',
                  'Captación de clientes', 'Sistemas de venta', 'Procesos y delegación', 'Lanzamientos digitales'],
        'org': 'Consultoría estratégica y aceleradora de negocios para fundadores, profesionales y marcas personales que ya facturan: oferta, procesos, equipo y marca para convertirse en una Marca Referente™.',
        'offer': 'Membresía BRAVA',
        'offer_desc': 'Acompañamiento de 12 meses: sistema completo, sesiones en directo semanales, canal privado con la fundadora y el equipo, auditorías trimestrales, plataforma BRAVA y asesor de IA.',
        'month': 'mes', 'year': 'año', 'spain': 'España', 'europe': 'Europa',
        'og_alt': 'BRAVA · Convierte tu negocio en una Marca Referente™ · Radha Platón',
        'audit_name': 'Auditoría BRAVA de negocio y marca',
        'audit_desc': 'Autodiagnóstico gratuito de 28 preguntas sobre claridad, control, sistemas e impacto. Devuelve una puntuación sobre 100, la fase del negocio y los tres principales frenos.',
        'pages': {
            'index.html': ('BRAVA · Consultoría de marca y negocio para fundadores',
                           'Consultoría estratégica para fundadores y dueños de negocio que ya facturan: oferta, procesos, equipo y marca para convertirte en una Marca Referente™.'),
            'auditoria.html': ('Auditoría gratuita de negocio y marca · BRAVA',
                               'Test gratuito de 28 preguntas (7 minutos): tu Puntuación BRAVA sobre 100, la fase de tu negocio y los tres frenos que más te están costando.'),
            'privacidad.html': ('Política de privacidad · BRAVA',
                                'Cómo trata BRAVA (Radharani Platón Saelices) sus datos personales: responsable, finalidades, bases legales, destinatarios, plazos y derechos.'),
        },
    },
    'en': {
        'job': 'Founder and strategic brand and business consultant',
        'person': 'Founder of BRAVA. She started in banking, trained in strategic marketing, growth and sales, and was Head of Sales for Europe at a multinational. She helps founders and business owners who already have revenue to sort out their offer, processes and team, and to build a brand that gets chosen on its own.',
        'knows': ['Brand strategy', 'Positioning', 'Personal branding', 'Strategic consulting for founders',
                  'Client acquisition', 'Sales systems', 'Processes and delegation', 'Digital launches'],
        'org': 'Strategic consultancy and business accelerator for founders, professionals and personal brands that already have revenue: offer, processes, team and brand to become a Benchmark Brand™.',
        'offer': 'BRAVA Membership',
        'offer_desc': '12-month programme: the full system, weekly live sessions, a private channel with the founder and the team, quarterly audits, the BRAVA platform and an AI advisor.',
        'month': 'month', 'year': 'year', 'spain': 'Spain', 'europe': 'Europe',
        'og_alt': 'BRAVA · Turn your business into a Benchmark Brand™ · Radha Platón',
        'audit_name': 'BRAVA business and brand audit',
        'audit_desc': 'Free 28-question self-assessment on clarity, control, systems and impact. It returns a score out of 100, the phase of the business and the three biggest gaps.',
        'pages': {
            'index.html': ('BRAVA · Brand and business consulting for founders',
                           'Strategic consulting for founders and business owners who already have revenue: offer, processes, team and brand to become a Benchmark Brand™.'),
            'auditoria.html': ('Free business and brand audit · BRAVA',
                               'Free 28-question test (7 minutes): your BRAVA Score out of 100, the phase your business is in and the three gaps costing you the most.'),
            'privacidad.html': ('Privacy Policy · BRAVA',
                                'How BRAVA (Radharani Platón Saelices) processes your personal data: controller, purposes, legal bases, recipients, retention and your rights.'),
        },
    },
}


def strip_other_lang(s, lang):
    """Remove every <x class="i-OTHER">…</x> element (nested tags handled)."""
    other = 'en' if lang == 'es' else 'es'
    return remove_elements(s, re.compile(r'<(\w+) class="i-' + other + r'">'))


def element_end(s, start, tag):
    """Index just past the closing tag of the element whose start tag begins at s[start]."""
    depth = 0
    for m in re.finditer(r'<(/?)' + tag + r'\b[^>]*?(/?)>', s[start:]):
        if m.group(2):
            continue
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return start + m.end()
    raise ValueError('unclosed <%s> at %d' % (tag, start))


def remove_elements(s, pattern):
    for m in reversed(list(pattern.finditer(s))):
        s = s[:m.start()] + s[element_end(s, m.start(), m.group(1)):]
    return s


def faq_from_page(lang):
    """The FAQ exactly as the landing shows it in that language."""
    s = (root / 'index.html').read_text()
    sec = re.search(r'<section[^>]*id="faq".*?</section>', s, re.S).group(0)
    sec = strip_other_lang(sec, lang)
    lines = [html.unescape(l.strip()) for l in re.sub(r'<[^>]+>', '\n', sec).split('\n') if l.strip()]
    out, i = [], 0
    while i < len(lines):
        if re.fullmatch(r'\d\d', lines[i]) and i + 2 < len(lines) and lines[i + 1].endswith('?'):
            out.append({'@type': 'Question', 'name': lines[i + 1], 'acceptedAnswer': {'@type': 'Answer', 'text': lines[i + 2]}})
            i += 3
        else:
            i += 1
    assert len(out) >= 6, (lang, out)
    return out


def graph(page, lang):
    t = T[lang]
    og_image, photo, logo = CDN + 'assets/img/og-brava.jpg', CDN + 'assets/img/radha.webp', CDN + 'assets/img/brava-symbol.webp'
    home = url(lang, 'index.html')
    person = {
        '@type': 'Person', '@id': PERSON_ID, 'name': 'Radharani Platón Saelices', 'alternateName': ['Radha Platón', 'Radha'],
        'jobTitle': t['job'], 'description': t['person'], 'image': photo, 'worksFor': {'@id': ORG_ID},
        'email': 'hola@consultoriabrava.es', 'knowsAbout': t['knows'], 'knowsLanguage': ['es', 'en'],
        'sameAs': ['https://www.instagram.com/radhaplaton__/', 'https://www.linkedin.com/in/radha-platon/'],
    }
    org = {
        '@type': 'ProfessionalService', '@id': ORG_ID, 'name': 'BRAVA', 'alternateName': ['BRAVA™', 'Consultoría BRAVA'],
        'description': t['org'], 'url': home, 'logo': logo, 'image': og_image,
        'email': 'hola@consultoriabrava.es', 'telephone': '+34 647 619 037', 'founder': {'@id': PERSON_ID},
        'address': {'@type': 'PostalAddress', 'streetAddress': 'Calle Escultor Beltrán, 15', 'postalCode': '46410',
                    'addressLocality': 'Sueca', 'addressRegion': 'Valencia', 'addressCountry': 'ES'},
        'areaServed': [{'@type': 'Country', 'name': t['spain']}, {'@type': 'Place', 'name': t['europe']}],
        'availableLanguage': ['es', 'en'], 'knowsAbout': t['knows'],
        'sameAs': ['https://www.youtube.com/@marcasbrava', 'https://www.instagram.com/radhaplaton__/'],
        'makesOffer': {
            '@type': 'Offer', 'name': t['offer'], 'description': t['offer_desc'], 'url': home + ('#join' if home.endswith('/') else '/#join'),
            'priceCurrency': 'EUR',
            'priceSpecification': [
                {'@type': 'UnitPriceSpecification', 'price': 1667, 'priceCurrency': 'EUR', 'unitText': t['month'], 'unitCode': 'MON'},
                {'@type': 'UnitPriceSpecification', 'price': 17000, 'priceCurrency': 'EUR', 'unitText': t['year'], 'unitCode': 'ANN'},
            ],
        },
    }
    website = {'@type': 'WebSite', '@id': SITE_ID, 'url': SITE + '/', 'name': 'BRAVA', 'inLanguage': ['es', 'en'], 'publisher': {'@id': ORG_ID}}
    u = url(lang, page)
    if page == 'index.html':
        return [website, org, person,
                {'@type': 'WebPage', '@id': u + '#webpage', 'url': u, 'name': t['pages'][page][0], 'inLanguage': lang,
                 'isPartOf': {'@id': SITE_ID}, 'about': {'@id': ORG_ID}, 'primaryImageOfPage': og_image},
                {'@type': 'FAQPage', '@id': u + '#faq', 'inLanguage': lang, 'mainEntity': faq_from_page(lang)}]
    if page == 'auditoria.html':
        return [website, org,
                {'@type': 'WebPage', '@id': u + '#webpage', 'url': u, 'name': t['audit_name'], 'inLanguage': lang,
                 'isPartOf': {'@id': SITE_ID}, 'about': {'@id': ORG_ID}, 'author': {'@id': PERSON_ID}, 'description': t['audit_desc']}]
    return None


def head_block(page, lang, with_title=True):
    e = html.escape
    title, desc = T[lang]['pages'][page]
    noindex = page == 'privacidad.html'
    lines = [f'<title>{e(title)}</title>', f'<meta name="description" content="{e(desc)}">'] if with_title else []
    lines += [
        f'<meta name="robots" content="{"noindex, follow" if noindex else "index, follow, max-image-preview:large, max-snippet:-1"}">',
        f'<link rel="canonical" href="{url(lang, page)}">',
        f'<link rel="alternate" hreflang="es" href="{url("es", page)}">',
        f'<link rel="alternate" hreflang="en" href="{url("en", page)}">',
        f'<link rel="alternate" hreflang="x-default" href="{url("es", page)}">',
        '<meta name="author" content="Radharani Platón Saelices">',
        '<meta property="og:site_name" content="BRAVA">', '<meta property="og:type" content="website">',
        f'<meta property="og:locale" content="{LOCALE[lang]}">',
        f'<meta property="og:locale:alternate" content="{LOCALE["en" if lang == "es" else "es"]}">',
        f'<meta property="og:url" content="{url(lang, page)}">', f'<meta property="og:title" content="{e(title)}">',
        f'<meta property="og:description" content="{e(desc)}">', f'<meta property="og:image" content="{CDN}assets/img/og-brava.jpg">',
        '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
        f'<meta property="og:image:alt" content="{e(T[lang]["og_alt"])}">',
        '<meta name="twitter:card" content="summary_large_image">', f'<meta name="twitter:title" content="{e(title)}">',
        f'<meta name="twitter:description" content="{e(desc)}">', f'<meta name="twitter:image" content="{CDN}assets/img/og-brava.jpg">',
    ]
    g = graph(page, lang)
    if g:
        data = json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False, indent=1)
        lines.append(f'<script type="application/ld+json">\n{data}\n</script>')
    return '\n'.join(lines)


def ghl_seo_file(page, lang, out):
    title, desc = T[lang]['pages'][page]
    (root / out).write_text(
        f'<!-- BRAVA · SEO para GoHighLevel · página {PATHS[lang][page]} ({"castellano" if lang == "es" else "inglés"}).\n'
        f'     1) En los ajustes SEO de la página («SEO Meta Data») escribe:\n'
        f'        Título: {title}\n'
        f'        Descripción: {desc}\n'
        f'        Imagen social: {CDN}assets/img/og-brava.jpg\n'
        f'     2) Pega TODO lo que hay debajo de este comentario en el código del <head> de la página\n'
        f'        («Tracking Code» → «Head Tracking Code»). -->\n' + head_block(page, lang, with_title=False) + '\n')


def update_sources():
    """The bilingual source pages (previews) carry the Spanish head."""
    for page in PATHS['es']:
        p = root / page
        s = p.read_text()
        s = re.sub(r'<html lang="en"', '<html lang="es"', s, count=1)
        block = '<!-- seo:start -->\n' + head_block(page, 'es') + '\n<!-- seo:end -->'
        s = re.sub(r'<!-- seo:start -->.*?<!-- seo:end -->', lambda m: block, s, flags=re.S)
        assert s.count('<title>') == 1, page
        p.write_text(s)
        print(page, 'ok')


if __name__ == '__main__':
    configure(sys.argv[1])
    update_sources()
