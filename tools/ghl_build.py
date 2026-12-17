"""Build GoHighLevel-ready copies of the pages: paste ghl/*.html into a Custom HTML element.

Assets (CSS, JS, images) are served from this public GitHub repo through jsDelivr,
pinned to one commit so the live page never changes by surprise.
Usage: python3 tools/ghl_build.py <commit-sha> [landing-url] [audit-url]
"""
import re, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
sha = sys.argv[1]
home_url = sys.argv[2] if len(sys.argv) > 2 else '/'
audit_url = sys.argv[3] if len(sys.argv) > 3 else '/auditoria'
cdn = f'https://cdn.jsdelivr.net/gh/rplatonsaelices-tech/brava@{sha}/'

def build(src, out, title):
    s = (root / src).read_text()
    head = re.search(r'<head>(.*?)</head>', s, re.S).group(1)
    body = re.search(r'<body[^>]*>(.*)</body>', s, re.S).group(1)
    keep = [l for l in head.splitlines() if l.startswith('<script>') or 'fonts.g' in l or 'stylesheet' in l]
    html = '\n'.join(keep) + '\n' + body.strip() + '\n'
    html = re.sub(r'((?:src|href|srcset|poster)=")assets/', r'\1' + cdn + 'assets/', html)
    html = html.replace('href="auditoria.html"', f'href="{audit_url}"').replace('href="index.html"', f'href="{home_url}"')
    assert 'src="assets/' not in html and 'href="assets/' not in html
    note = (f'<!-- BRAVA · {title} · versión para GoHighLevel.\n'
            f'     Pega TODO este código en un elemento "Custom HTML" a ancho completo, en una sección sin márgenes.\n'
            f'     Estilos, scripts e imágenes se cargan desde el repositorio (commit {sha[:7]}). -->\n')
    (root / out).write_text(note + html)
    print(out, len(note + html), 'bytes')

build('index.html', 'ghl/landing.html', 'Landing')
build('auditoria.html', 'ghl/auditoria.html', 'Auditoría')
