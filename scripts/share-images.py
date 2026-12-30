"""Draws the picture shown when a page is shared (1200 x 630): the page's photo, its name and the logo.

Run it after changing a page's name or photo:  python3 scripts/share-images.py
Needs: pip install playwright pyyaml pillow, and playwright install chromium.
Writes public/share/*.jpg and src/lib/share-images.json. A page that is not in the list uses public/og.jpg.
"""
import base64, hashlib, html, io, json, pathlib, re, yaml
from PIL import Image
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'public/share'
fallback = '/images/scenes/refinery-dusk.jpg'
load = lambda p: yaml.safe_load(p.read_text('utf8'))
paths = {'corporate-risk-management': '/corporate-governance/risk-management', 'solvency': '/corporate-governance/solvency'}

# English cards keep their words on the left, so these photos are enlarged or mirrored to bring the subject to the right.
reframe = {
    'white-airliner.jpg': 'transform:scale(1.55);transform-origin:0 45%',
    'hospital-drip.jpg': 'transform:scale(1.75);transform-origin:0 38%',
    'building-site.jpg': 'transform:scale(1.7);transform-origin:0 22%',
    'oil-and-gas/image.jpg': 'transform:scaleX(-1)',
}

cards = []  # address, language, title, line under it, photo, position
for lang in ('en', 'ar'):
    base = root / 'content' / lang
    pre = '' if lang == 'en' else '/ar'
    for f in sorted((base / 'pages').glob('*.yaml')):
        if f.stem == 'home': continue
        d = load(f)
        cards.append((pre + paths.get(f.stem, '/' + f.stem), lang, d['title'], '', d.get('image') or fallback, d.get('imagePosition') or '50% 50%'))
    for f in sorted((base / 'sectors').glob('*.yaml')):
        d = load(f)
        cards.append((f'{pre}/insurance-solutions/{f.stem}', lang, d['name'], '', d['image'], d.get('imagePosition') or '50% 50%'))
for f in sorted((root / 'content/en/key-facts').glob('*.yaml')):
    d = load(f)
    s = load(root / f'content/en/sectors/{d["sector"]}.yaml')
    cards.append((f'/key-facts/{f.stem}', 'en', d['name'], 'Key Facts', s['image'], s.get('imagePosition') or '50% 50%'))
for lang in ('ar', 'ku'):  # Their homepage words are in src/i18n.
    words = (root / f'src/i18n/{lang}.ts').read_text('utf8')
    cards.append((f'/{lang}', lang, re.search(r"heading: '([^']+)'[^\n]*\n(?:[^\n]*\n){0,3}\s*seoTitle:", words).group(1), '', '/images/sectors/energy/image.jpg', '50% 60%'))

data = lambda p, mime: f'data:{mime};base64,' + base64.b64encode(p.read_bytes()).decode()
fonts = ''.join(f"@font-face{{font-family:{n};src:url({data(root / 'src/fonts' / f, 'font/woff2')});font-weight:100 1000;font-stretch:62% 125%}}" for n, f in (('A', 'archivo.woff2'), ('C', 'cairo-arabic.woff2'), ('L', 'cairo-latin.woff2')))
logo = data(root / 'public/logo-white.svg', 'image/svg+xml')

def page_html(lang, title, sub, photo, pos, frame):
    rtl = lang != 'en'
    side = 'right' if rtl else 'left'
    flip = 'left' if rtl else 'right'
    size = 84 if len(title) < 26 else 74
    return f"""<html dir={'rtl' if rtl else 'ltr'} lang={lang}><style>{fonts}*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;position:relative;overflow:hidden;background:#071a33;color:#fff;font-family:{'C,L' if rtl else 'A'}}}
.p{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:{pos};{frame}}}
.s{{position:absolute;inset:0;background:linear-gradient(to {flip},rgba(7,26,51,.92),rgba(7,26,51,.72) 38%,rgba(7,26,51,0) 74%)}}
img.l{{position:absolute;top:60px;{side}:64px;height:66px}}
.t{{position:absolute;bottom:60px;{side}:64px;width:760px}}
h1{{font-size:{size}px;line-height:{1.35 if rtl else 1.04};font-weight:{700 if rtl else 600};letter-spacing:{0 if rtl else '-.02em'};{'' if rtl else 'font-stretch:112%;'}text-wrap:balance}}
p{{font-size:36px;margin-bottom:14px;color:#a5cc5f;font-weight:600}}</style>
<img class=p src="{photo}"><div class=s></div><img class=l src="{logo}"><div class=t>{f'<p>{sub}</p>' if sub else ''}<h1>{html.escape(title)}</h1></div></html>"""

if __name__ == '__main__':
    out.mkdir(exist_ok=True)
    listed = {}
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
        for addr, lang, title, sub, image, pos in cards:
            photo = root / 'public' / image.lstrip('/')
            frame = next((v for k, v in reframe.items() if lang == 'en' and image.endswith(k)), '')
            pg.set_content(page_html(lang, title, sub, data(photo, 'image/jpeg'), pos, frame)); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(120)
            buf = io.BytesIO(); Image.open(io.BytesIO(pg.screenshot())).convert('RGB').save(buf, 'JPEG', quality=84, optimize=True, progressive=True)
            name = addr.strip('/').replace('/', '-') + '.jpg'
            (out / name).write_bytes(buf.getvalue())
            listed[addr] = f'/share/{name}?v={hashlib.sha1(buf.getvalue()).hexdigest()[:8]}'
        b.close()
    (root / 'src/lib/share-images.json').write_text(json.dumps(listed, indent=2, ensure_ascii=False) + '\n', 'utf8')
    print(len(listed), 'pictures')
