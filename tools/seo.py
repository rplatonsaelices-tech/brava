"""SEO / GEO head for every page: title, description, canonical, social cards and schema.org JSON-LD.

Writes the block between <!-- seo:start --> and <!-- seo:end --> in each page's <head>,
and ghl/seo-*.html: what to fill in GoHighLevel's SEO fields and paste in its head code.
Usage: python3 tools/seo.py <commit-sha>   (the commit that holds assets/img/og-brava.jpg)
Edit SITE when the final domain or page paths change.
"""
import html, json, re, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
sha = sys.argv[1]
CDN = f'https://cdn.jsdelivr.net/gh/rplatonsaelices-tech/brava@{sha}/'

SITE = 'https://www.estrategia.consultoriabrava.es'
URLS = {'index.html': SITE + '/', 'auditoria.html': SITE + '/auditoria', 'privacidad.html': SITE + '/privacidad'}
OG_IMAGE = CDN + 'assets/img/og-brava.jpg'
PHOTO = CDN + 'assets/img/radha.webp'
LOGO = CDN + 'assets/img/brava-symbol.webp'

ORG_ID, PERSON_ID, SITE_ID = SITE + '/#brava', SITE + '/#radha', SITE + '/#website'

PERSON = {
    '@type': 'Person', '@id': PERSON_ID,
    'name': 'Radharani Platón Saelices', 'alternateName': ['Radha Platón', 'Radha'],
    'jobTitle': 'Fundadora y consultora estratégica de marca y negocio',
    'description': 'Fundadora de BRAVA. Empezó en banca, se formó en marketing estratégico, growth y ventas, y fue responsable comercial de Europa en una multinacional. Ayuda a fundadores y dueños de negocio que ya facturan a ordenar su oferta, sus procesos y su equipo, y a construir una marca que se elija sola.',
    'image': PHOTO, 'worksFor': {'@id': ORG_ID}, 'email': 'hola@consultoriabrava.es',
    'knowsAbout': ['Estrategia de marca', 'Posicionamiento', 'Marca personal', 'Consultoría estratégica para fundadores',
                   'Captación de clientes', 'Sistemas de venta', 'Procesos y delegación', 'Lanzamientos digitales'],
    'sameAs': ['https://www.instagram.com/radhaplaton__/', 'https://www.linkedin.com/in/radha-platon/'],
}
ORG = {
    '@type': 'ProfessionalService', '@id': ORG_ID,
    'name': 'BRAVA', 'alternateName': ['BRAVA™', 'Consultoría BRAVA'],
    'description': 'Consultoría estratégica y aceleradora de negocios para fundadores, profesionales y marcas personales que ya facturan: oferta, procesos, equipo y marca para convertirse en una Marca Referente™.',
    'url': SITE + '/', 'logo': LOGO, 'image': OG_IMAGE,
    'email': 'hola@consultoriabrava.es', 'telephone': '+34 647 619 037',
    'founder': {'@id': PERSON_ID},
    'address': {'@type': 'PostalAddress', 'streetAddress': 'Calle Escultor Beltrán, 15', 'postalCode': '46410',
                'addressLocality': 'Sueca', 'addressRegion': 'Valencia', 'addressCountry': 'ES'},
    'areaServed': [{'@type': 'Country', 'name': 'España'}, {'@type': 'Place', 'name': 'Europa'}],
    'availableLanguage': ['es', 'en'],
    'knowsAbout': PERSON['knowsAbout'],
    'sameAs': ['https://www.youtube.com/@marcasbrava', 'https://www.instagram.com/radhaplaton__/'],
    'makesOffer': {
        '@type': 'Offer', 'name': 'Membresía BRAVA', 'url': SITE + '/#join', 'priceCurrency': 'EUR',
        'description': 'Acompañamiento de 12 meses: sistema completo, sesiones en directo semanales, canal privado con la fundadora y el equipo, auditorías trimestrales, plataforma BRAVA y asesor de IA.',
        'priceSpecification': [
            {'@type': 'UnitPriceSpecification', 'price': 1667, 'priceCurrency': 'EUR', 'unitText': 'mes', 'unitCode': 'MON'},
            {'@type': 'UnitPriceSpecification', 'price': 17000, 'priceCurrency': 'EUR', 'unitText': 'año', 'unitCode': 'ANN'},
        ],
    },
}
WEBSITE = {'@type': 'WebSite', '@id': SITE_ID, 'url': SITE + '/', 'name': 'BRAVA', 'inLanguage': ['es', 'en'], 'publisher': {'@id': ORG_ID}}


def faq_from_page():
    """The FAQ answers exactly as the landing shows them in Spanish."""
    s = (root / 'index.html').read_text()
    sec = re.search(r'<section[^>]*id="faq".*?</section>', s, re.S).group(0)
    sec = re.sub(r'<span class="i-en">.*?</span>', '', sec)
    out = []
    text = re.sub(r'<[^>]+>', '\n', sec)
    lines = [html.unescape(l.strip()) for l in text.split('\n') if l.strip()]
    i = 0
    while i < len(lines):
        if re.fullmatch(r'\d\d', lines[i]) and i + 2 < len(lines) and lines[i + 1].endswith('?'):
            out.append({'@type': 'Question', 'name': lines[i + 1],
                        'acceptedAnswer': {'@type': 'Answer', 'text': lines[i + 2]}})
            i += 3
        else:
            i += 1
    assert len(out) >= 6, out
    return out


PAGES = {
    'index.html': {
        'title': 'BRAVA · Consultoría de marca y negocio para fundadores',
        'description': 'Consultoría estratégica para fundadores y dueños de negocio que ya facturan: oferta, procesos, equipo y marca para convertirte en una Marca Referente™.',
        'graph': lambda: [WEBSITE, ORG, PERSON,
                          {'@type': 'WebPage', '@id': URLS['index.html'] + '#webpage', 'url': URLS['index.html'],
                           'name': 'BRAVA · Consultoría de marca y negocio para fundadores', 'inLanguage': 'es',
                           'isPartOf': {'@id': SITE_ID}, 'about': {'@id': ORG_ID}, 'primaryImageOfPage': OG_IMAGE},
                          {'@type': 'FAQPage', '@id': URLS['index.html'] + '#faq', 'inLanguage': 'es', 'mainEntity': faq_from_page()}],
    },
    'auditoria.html': {
        'title': 'Auditoría gratuita de negocio y marca · BRAVA',
        'description': 'Test gratuito de 28 preguntas (7 minutos): tu Puntuación BRAVA sobre 100, la fase de tu negocio y los tres frenos que más te están costando.',
        'graph': lambda: [WEBSITE, ORG,
                          {'@type': 'WebPage', '@id': URLS['auditoria.html'] + '#webpage', 'url': URLS['auditoria.html'],
                           'name': 'Auditoría BRAVA de negocio y marca', 'inLanguage': 'es', 'isPartOf': {'@id': SITE_ID},
                           'about': {'@id': ORG_ID}, 'author': {'@id': PERSON_ID},
                           'description': 'Autodiagnóstico gratuito de 28 preguntas sobre claridad, control, sistemas e impacto. Devuelve una puntuación sobre 100, la fase del negocio y los tres principales frenos.'}],
    },
    'privacidad.html': {
        'title': 'Política de privacidad · BRAVA',
        'description': 'Cómo trata BRAVA (Radharani Platón Saelices) sus datos personales: responsable, finalidades, bases legales, destinatarios, plazos y derechos.',
        'robots': 'noindex, follow',
        'graph': None,
    },
}


def head_block(page, cfg, with_title=True):
    url, e = URLS[page], html.escape
    t, d = cfg['title'], cfg['description']
    lines = []
    if with_title:
        lines += [f'<title>{e(t)}</title>', f'<meta name="description" content="{e(d)}">']
    lines += [f'<meta name="robots" content="{cfg.get("robots", "index, follow, max-image-preview:large, max-snippet:-1")}">',
              f'<link rel="canonical" href="{url}">',
              '<meta name="author" content="Radharani Platón Saelices">',
              '<meta property="og:site_name" content="BRAVA">', '<meta property="og:type" content="website">',
              '<meta property="og:locale" content="es_ES">', '<meta property="og:locale:alternate" content="en_GB">',
              f'<meta property="og:url" content="{url}">', f'<meta property="og:title" content="{e(t)}">',
              f'<meta property="og:description" content="{e(d)}">', f'<meta property="og:image" content="{OG_IMAGE}">',
              '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
              '<meta property="og:image:alt" content="BRAVA · Convierte tu negocio en una Marca Referente™ · Radha Platón">',
              '<meta name="twitter:card" content="summary_large_image">', f'<meta name="twitter:title" content="{e(t)}">',
              f'<meta name="twitter:description" content="{e(d)}">', f'<meta name="twitter:image" content="{OG_IMAGE}">']
    if cfg['graph']:
        data = json.dumps({'@context': 'https://schema.org', '@graph': cfg['graph']()}, ensure_ascii=False, indent=1)
        lines.append(f'<script type="application/ld+json">\n{data}\n</script>')
    return '\n'.join(lines)


for page, cfg in PAGES.items():
    p = root / page
    s = p.read_text()
    s = re.sub(r'<html lang="en"', '<html lang="es"', s, count=1)
    block = '<!-- seo:start -->\n' + head_block(page, cfg) + '\n<!-- seo:end -->'
    if '<!-- seo:start -->' in s:
        s = re.sub(r'<!-- seo:start -->.*?<!-- seo:end -->', lambda m: block, s, flags=re.S)
    else:
        for pat in [r'<title>.*?</title>\n', r'<meta name="description"[^>]*>\n', r'<meta name="robots"[^>]*>\n', r'<meta property="og:[^>]*>\n']:
            s = re.sub(pat, '', s)
        s = s.replace('<meta name="viewport" content="width=device-width, initial-scale=1">\n',
                      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' + block + '\n', 1)
    assert s.count('<title>') == 1 and '<!-- seo:start -->' in s, page
    p.write_text(s)

    name = {'index.html': 'landing', 'auditoria.html': 'auditoria', 'privacidad.html': 'privacidad'}[page]
    (root / 'ghl' / f'seo-{name}.html').write_text(
        f'<!-- BRAVA · SEO de la página «{name}» para GoHighLevel.\n'
        f'     1) En los ajustes SEO de la página («SEO Meta Data») escribe:\n'
        f'        Título: {cfg["title"]}\n'
        f'        Descripción: {cfg["description"]}\n'
        f'        Imagen social: {OG_IMAGE}\n'
        f'     2) Pega TODO lo que hay debajo de este comentario en el código del <head> de la página\n'
        f'        («Tracking Code» → «Head Tracking Code»). -->\n'
        + head_block(page, cfg, with_title=False) + '\n')
    print(page, 'ok')
