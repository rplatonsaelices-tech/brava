"""Build GoHighLevel-ready pages, one per language: paste ghl/*.html into a Custom HTML element.

Each bilingual source page (index.html, auditoria.html, privacidad.html) becomes a Spanish
page and an English page with only its own text, so search engines and AI crawlers read one
language per URL. Paths and the SEO head come from tools/seo.py; ghl/seo-*.html says what to
put in each GHL page's SEO settings and head code.
Assets (CSS, JS, images) are served from this public GitHub repo through jsDelivr,
pinned to one commit so the live page never changes by surprise.
Usage: python3 tools/ghl_build.py css            (writes assets/css/styles.ghl.css; commit and push it)
       python3 tools/ghl_build.py <commit-sha>
"""
import json, re, subprocess, sys, pathlib

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import seo

root = pathlib.Path(__file__).resolve().parent.parent
sha = sys.argv[1]
cdn = f'https://cdn.jsdelivr.net/gh/rplatonsaelices-tech/brava@{sha}/'

def block_end(css, i):
    """Index just past the '}' that closes the '{' at css[i]."""
    depth = 0
    for j in range(i, len(css)):
        if css[j] == '{': depth += 1
        elif css[j] == '}':
            depth -= 1
            if depth == 0: return j + 1
    raise ValueError('unbalanced')

def ghl_css():
    """styles.css without cascade layers, margins forced.

    GHL's own (unlayered) CSS always beats Tailwind's @layer rules, so its
    margin resets erased our spacing. Unlayered, our class rules win on
    specificity; margins in utilities/components also get !important
    (nothing sets margins inline, so that is safe)."""
    css = (root / 'assets/css/styles.css').read_text()
    css = re.sub(r'@layer [a-z, ]+;', '', css)
    out, i = '', 0
    for m in re.finditer(r'@layer ([a-z]+)\{', css):
        if m.start() < i: continue
        end = block_end(css, m.end() - 1)
        inner = css[m.end():end - 1]
        if m.group(1) in ('utilities', 'components'):
            inner = re.sub(r'((?:^|[;{])\s*(?:margin|margin-(?:top|right|bottom|left|inline|block|inline-start|inline-end|block-start|block-end))\s*:[^;}!]+)(?=[;}])', r'\1!important', inner)
        out += css[i:m.start()] + inner
        i = end
    out += css[i:]
    assert '@layer' not in out
    (root / 'assets/css/styles.ghl.css').write_text(out)

def strings():
    out = subprocess.run(['node', str(root / 'tools/i18n_strings.mjs')], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def apply_i18n_keys(html, table):
    """Bake the data-i18n texts into the HTML (the JS switch does it at runtime otherwise)."""
    for m in reversed(list(re.finditer(r'<(\w+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>', html))):
        if m.group(2) not in table:
            continue
        end = seo.element_end(html, m.start(), m.group(1))
        close = html.rindex('</', m.start(), end)
        html = html[:m.end()] + table[m.group(2)] + html[close:]
    return html


def build(src, lang, out, title, table):
    paths = seo.PATHS[lang]
    s = (root / src).read_text()
    head = re.search(r'<head>(.*?)</head>', s, re.S).group(1)
    body = re.search(r'<body[^>]*>(.*)</body>', s, re.S).group(1)
    keep = [l for l in head.splitlines() if 'fonts.g' in l or 'stylesheet' in l]
    # window.BRAVA_LANG survives a host page (GHL) that rewrites <html lang> after load
    fix = (f'<script>window.BRAVA_LANG="{lang}";document.documentElement.lang="{lang}";'
           f'document.documentElement.dataset.langFixed="{lang}"</script>')
    html = fix + '\n' + '\n'.join(keep) + '\n' + body.strip() + '\n'
    html = seo.strip_other_lang(html, lang)
    html = apply_i18n_keys(html, table[lang])
    # one language left: drop the i-xx classes so the text never depends on <html lang>
    html = html.replace(f' class="i-{lang}"', '')
    # no language switch inside the running audit: it would restart the test
    i = html.find('data-audit-flow')
    if i != -1:
        j = html.find('<div class="lang-switch"', i)
        if j != -1:
            html = html[:j] + html[seo.element_end(html, j, 'div'):]
    # the ES / EN switch becomes a link to this page in the other language
    html = re.sub(r'<button type="button" data-lang="(es|en)" aria-pressed="false">(ES|EN)</button>',
                  lambda m: f'<a href="{seo.SITE}{seo.PATHS[m.group(1)][src]}" hreflang="{m.group(1)}" lang="{m.group(1)}" data-lang="{m.group(1)}"'
                            + (' aria-current="true"' if m.group(1) == lang else '') + f'>{m.group(2)}</a>', html)
    html = html.replace('assets/css/styles.css', 'assets/css/styles.ghl.css')
    html = re.sub(r'((?:src|href|srcset|poster)=")assets/', r'\1' + cdn + 'assets/', html)
    for page, path in paths.items():
        # absolute links: they also work from GHL's preview domain
        html = html.replace(f'href="{page}"', f'href="{seo.SITE}{path}"')
    assert 'src="assets/' not in html and 'href="assets/' not in html
    assert 'class="i-' not in html
    note = (f'<!-- BRAVA · {title} · versión para GoHighLevel · ruta {paths[src]}\n'
            f'     Pega TODO este código en un elemento "Custom HTML" a ancho completo, en una sección sin márgenes.\n'
            f'     Estilos, scripts e imágenes se cargan desde el repositorio (commit {sha[:7]}). -->\n')
    (root / out).write_text(note + html)
    print(out, len(note + html), 'bytes')


if sha == 'css':
    ghl_css(); sys.exit()

seo.configure(sha)
table = strings()
for f in root.glob('ghl/*.html'):
    f.unlink()
for src, name, es_title, en_title in [('index.html', 'landing', 'Landing', 'Landing (English)'),
                                       ('auditoria.html', 'auditoria', 'Auditoría', 'Audit (English)'),
                                       ('privacidad.html', 'privacidad', 'Política de privacidad', 'Privacy Policy (English)')]:
    for lang, suffix, title in [('es', '', es_title), ('en', '-en', en_title)]:
        build(src, lang, f'ghl/{name}{suffix}.html', title, table)
        seo.ghl_seo_file(src, lang, f'ghl/seo-{name}{suffix}.html')
