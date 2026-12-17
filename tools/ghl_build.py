"""Build GoHighLevel-ready copies of the pages: paste ghl/*.html into a Custom HTML element.

Assets (CSS, JS, images) are served from this public GitHub repo through jsDelivr,
pinned to one commit so the live page never changes by surprise.
Usage: python3 tools/ghl_build.py css            (writes assets/css/styles.ghl.css; commit and push it)
       python3 tools/ghl_build.py <commit-sha> [landing-url] [audit-url] [privacy-url]
"""
import re, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
sha = sys.argv[1]
home_url = sys.argv[2] if len(sys.argv) > 2 else '/'
audit_url = sys.argv[3] if len(sys.argv) > 3 else 'PEGA-AQUI-EL-ENLACE-DE-LA-AUDITORIA'
privacy_url = sys.argv[4] if len(sys.argv) > 4 else '/privacidad'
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

def build(src, out, title):
    s = (root / src).read_text()
    head = re.search(r'<head>(.*?)</head>', s, re.S).group(1)
    body = re.search(r'<body[^>]*>(.*)</body>', s, re.S).group(1)
    keep = [l for l in head.splitlines() if l.startswith('<script>') or 'fonts.g' in l or 'stylesheet' in l]
    html = '\n'.join(keep) + '\n' + body.strip() + '\n'
    html = html.replace('assets/css/styles.css', 'assets/css/styles.ghl.css')
    html = re.sub(r'((?:src|href|srcset|poster)=")assets/', r'\1' + cdn + 'assets/', html)
    html = html.replace('href="auditoria.html"', f'href="{audit_url}"').replace('href="index.html"', f'href="{home_url}"').replace('href="privacidad.html"', f'href="{privacy_url}"')
    assert 'src="assets/' not in html and 'href="assets/' not in html
    note = (f'<!-- BRAVA · {title} · versión para GoHighLevel.\n'
            f'     Pega TODO este código en un elemento "Custom HTML" a ancho completo, en una sección sin márgenes.\n'
            f'     Estilos, scripts e imágenes se cargan desde el repositorio (commit {sha[:7]}). -->\n')
    (root / out).write_text(note + html)
    print(out, len(note + html), 'bytes')

if sha == 'css':
    ghl_css(); sys.exit()

build('index.html', 'ghl/landing.html', 'Landing')
build('auditoria.html', 'ghl/auditoria.html', 'Auditoría')
build('privacidad.html', 'ghl/privacidad.html', 'Política de privacidad')
