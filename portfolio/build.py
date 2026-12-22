"""Gera public/portfolio.html a partir de portfolio/src.html.

Uso (na raiz do repositório):  python3 portfolio/build.py
O logo e as imagens do ZOB entram embutidos na página; os vídeos ficam em public/media.
"""
import base64, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
here = root / 'portfolio'

def uri(path, mime):
    return f'data:{mime};base64,' + base64.b64encode(pathlib.Path(path).read_bytes()).decode()

body = (here / 'src.html').read_text()
body = body.replace('{{LOGO}}', uri(root / 'public' / 'logo.svg', 'image/svg+xml'))
for k in ('frente', 'feliz', 'perfil'):
    body = body.replace('{{ZOB_%s}}' % k.upper(), uri(here / 'assets' / f'zob-{k}.webp', 'image/webp'))
# linhas só da prévia (viewport duplicado e miniatura da galeria)
body = re.sub(r'^<meta name="viewport"[^\n]*\n', '', body, flags=re.M)
body = re.sub(r'^<link rel="artifact-thumbnail"[^\n]*\n', '', body, flags=re.M)
body = re.sub(r'^<title>[^\n]*\n', '', body, flags=re.M)
body = re.sub(r'^<meta name="claude:[^\n]*\n', '', body, flags=re.M)
# links de fontes vão para o <head>
fonts = ''.join(re.findall(r'^<link[^\n]*fonts\.(?:googleapis|gstatic)[^\n]*\n', body, flags=re.M))
body = re.sub(r'^<link[^\n]*fonts\.(?:googleapis|gstatic)[^\n]*\n', '', body, flags=re.M)
assert '{{' not in body

SITE = 'https://www.azevedoacademy.com.br'
TITLE = 'Azevedo Academy | Filmes, animações e anime criados com IA'
DESC = 'Portfólio de Gabriel Azevedo: filmes, animação 3D, anime, clipes e vídeos verticais criados com inteligência artificial. Aulas gratuitas no YouTube.'
head = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{TITLE}</title>
<meta name="description" content="{DESC}">
<link rel="canonical" href="{SITE}/">
<meta name="theme-color" content="#0b0614">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Azevedo Academy">
<meta property="og:url" content="{SITE}/">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{DESC}">
<meta property="og:image" content="{SITE}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Logo da Azevedo Academy em 3D, dourado e branco, sobre fundo roxo">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{TITLE}">
<meta name="twitter:description" content="{DESC}">
<meta name="twitter:image" content="{SITE}/og.jpg">
{fonts}</head>
<body>
'''
(root / 'public' / 'portfolio.html').write_text(head + body + '\n</body>\n</html>\n')
print('ok', len(head + body))
