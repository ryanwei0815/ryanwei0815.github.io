#!/usr/bin/env python3
"""Publish one skill output to the Showcase.

Usage (from the repo root):
    python3 tools/publish_output.py path/to/output-folder [--push]

The folder holds images plus an `output.json`:
{
  "slug": "tare",                                  # url: showcase/tare.html
  "kind": "RUN",                                   # RUN | PREVIEW | ARCHIVE (card label prefix)
  "title":   {"en": "Tare", "zh": "Tare"},         # card label and page title
  "headline":{"en": "...", "zh": "..."},           # detail page H1 (optional, defaults to title)
  "type": "case-study",                            # case-study | design-system | ui-demo | icon-set
  "products": ["case-factory-pro"],                # noslop | case-factory-pro | ds-studio | ticket-icons-sample | brand-studio | ui-master
  "provenance": "new-sample",                      # new-sample | experience-preview | original-archive | demo-placeholder
  "summary": {"en": "...", "zh": "..."},           # one or two sentences for the card
  "cover": "01-cover.png",                         # card image and page hero
  "gallery": [{"file": "02.png", "caption": {"en": "...", "zh": "..."}}],
  "facts": {
    "source":  {"en": "...", "zh": "..."},
    "input":   {"en": "...", "zh": "..."},
    "scope":   [{"en": "...", "zh": "..."}],
    "formats": [{"en": "...", "zh": "..."}],
    "version": "Case Factory v6.4",
    "limits":  [{"en": "...", "zh": "..."}]
  }
}
Nothing is published unless the person asked for it. Never publish private, client or
real-brand work, and never claim results the output does not show.
"""
import json, re, sys, html, shutil, subprocess, pathlib, datetime
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://ryanwei0815.github.io'
PRODUCTS = {'noslop': 'noslop', 'case-factory-pro': 'Case Factory Pro', 'ds-studio': 'DS Studio', 'ticket-icons-sample': 'Ticket Icons Sample', 'brand-studio': 'Brand Studio', 'ui-master': 'UI Master'}
TYPES = {'case-study': ('Case study', '案例'), 'design-system': ('Design system', '设计系统'), 'ui-demo': ('UI demo', '界面演示'), 'icon-set': ('Icon set', '图标集')}
PROV = {'new-sample': ('New sample', '新生成样例'), 'experience-preview': ('Experience preview', '体验预览'),
        'original-archive': ('Original archive', '原始存档'), 'demo-placeholder': ('Demo placeholder', '演示占位')}

def esc(s): return html.escape(s or '', quote=True)
def T(d):
    if isinstance(d, str): return esc(d)
    en = esc(d.get('en', '')); zh = esc(d.get('zh') or d.get('en', ''))
    return f'<span class="en">{en}</span><span class="zh" lang="zh-CN">{zh}</span>'
def ul(items): return '<ul>' + ''.join(f'<li>{T(i)}</li>' for i in items) + '</ul>'
def prov(p): en, zh = PROV[p]; return f'<span class="prov prov-{p}">{T({"en": en, "zh": zh})}</span>'

def save_img(src, dst, width):
    im = Image.open(src).convert('RGB')
    if im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(dst, quality=82, optimize=True, progressive=True)
    return im.size

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    push = '--push' in sys.argv
    src = pathlib.Path(args[0]).resolve()
    o = json.loads((src / 'output.json').read_text())
    slug = o['slug']; assert re.fullmatch(r'[a-z0-9-]+', slug), 'slug: lowercase letters, digits, hyphens'
    assert o['type'] in TYPES and o['provenance'] in PROV and all(p in PRODUCTS for p in o['products'])
    page = ROOT / 'showcase' / f'{slug}.html'
    sc = (ROOT / 'showcase.html').read_text()
    if f'showcase/{slug}.html' in sc: sys.exit(f'{slug} is already on the Showcase; choose another slug')

    # number: one more than the highest number already used on the Showcase
    nums = [int(n) for n in re.findall(r'(?:RUN|PREVIEW|ARCHIVE) (\d{3})', sc)]
    num = f'{(max(nums) if nums else 0) + 1:03d}'
    label = f"{o.get('kind', 'RUN')} {num} · {o['title']['en'].upper()}"

    # images
    img = ROOT / 'img'
    cw, ch = save_img(src / o['cover'], img / f'{slug}-card.jpg', 1600)
    hw, hh = save_img(src / o['cover'], img / f'{slug}-cover.jpg', 2200)
    figs = ''
    for i, g in enumerate(o.get('gallery', []), 1):
        w, h = save_img(src / g['file'], img / f'{slug}-{i:02d}.jpg', 2000)
        cap = f'<figcaption>{T(g["caption"])}</figcaption>' if g.get('caption') else ''
        figs += f'<figure class="od-fig"><img src="../img/{slug}-{i:02d}.jpg" width="{w}" height="{h}" alt="{esc(g.get("caption", {}).get("en", o["title"]["en"]))}" loading="lazy" decoding="async"/>{cap}</figure>'

    made = ' / '.join(f'<a href="products/{p}.html">{PRODUCTS[p]}</a>' for p in o['products'])
    alt = esc(o.get('alt', o['summary']['en']))
    card = (f'<article class="oc " data-type="{o["type"]}" data-products="{" ".join(o["products"])}">'
            f'<a class="oc-frame" href="showcase/{slug}.html" data-track="open_output" data-id="{slug}">'
            f'<span class="oc-lbl"><span>{esc(label)}</span>{prov(o["provenance"])}</span>'
            f'<span class="oc-media"><img src="img/{slug}-card.jpg" width="{cw}" height="{ch}" alt="{alt}" loading="lazy" decoding="async"/></span></a>'
            f'<p class="oc-sum">{T(o["summary"])}</p>'
            f'<p class="oc-made mono">{T({"en": "MADE WITH", "zh": "使用"})} {made}</p></article>')
    anchor = '<div class="out-grid" data-list="outputs">'
    assert anchor in sc, 'Showcase grid not found'
    sc = sc.replace(anchor, anchor + card, 1)
    (ROOT / 'showcase.html').write_text(sc)

    # detail page from an existing detail page's chrome
    tpl_path = next(p for p in sorted((ROOT / 'showcase').glob('*.html')) if p.name != f'{slug}.html')
    tpl = tpl_path.read_text()
    head, rest = tpl.split('<main', 1); tail = rest.split('</main>', 1)[1]
    f = o.get('facts', {})
    def fact(k, en, zh, v):
        return f'<div><dt>{T({"en": en, "zh": zh})}</dt><dd>{v}</dd></div>' if v else ''
    rel = ''.join(f'<a class="relp" href="../products/{p}.html">{PRODUCTS[p]}</a> ' for p in o['products'])
    ten, tzh = TYPES[o['type']]
    headline = o.get('headline', o['title'])
    main_html = (f'<main id="main"><section class="od-hero"><div class="wrap"><p class="crumb"><a href="../showcase.html">{T({"en": "Showcase", "zh": "作品"})}</a> / {T({"en": ten, "zh": tzh})}</p>'
        f'<div class="od-h"><h1>{T(headline)}</h1>{prov(o["provenance"])}</div><p class="od-sum">{T(o["summary"])}</p></div></section>'
        f'<section class="sec od-media"><div class="wrap"><img class="od-cover" src="../img/{slug}-cover.jpg" width="{hw}" height="{hh}" alt="{alt}"/>{figs}</div></section>'
        f'<section class="sec od-facts"><div class="wrap"><dl class="facts">'
        + fact('source', 'Source', '来源', prov(o['provenance']) + (T(f['source']) if f.get('source') else ''))
        + fact('input', 'Input', '输入', T(f['input']) if f.get('input') else '')
        + fact('scope', 'Scope', '产出范围', ul(f['scope']) if f.get('scope') else '')
        + fact('formats', 'Formats', '格式', ul(f['formats']) if f.get('formats') else '')
        + (f'<div><dt>{T({"en": "Version", "zh": "版本"})}</dt><dd class="mono">{esc(f["version"])}</dd></div>' if f.get('version') else '')
        + fact('limits', 'Limits', '限制', ul(f['limits']) if f.get('limits') else '')
        + fact('rel', 'Related', '关联产品', rel)
        + '</dl></div></section></main>')
    old = tpl_path.stem
    title = f"{o['title']['en']}: {o['summary']['en'][:60].rstrip()}"
    head = re.sub(r'<title>.*?</title>', f'<title>{esc(o["title"]["en"])}, made with {esc(PRODUCTS[o["products"][0]])}</title>', head)
    head = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + esc(o['summary']['en']), head)
    head = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + esc(o['summary']['en']), head)
    head = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + esc(o['title']['en']), head)
    head = re.sub(r'<link rel="preload" as="image" href="[^"]*"/>', f'<link rel="preload" as="image" href="../img/{slug}-cover.jpg"/>', head)
    head = re.sub(r'(og:image" content=")[^"]*', lambda m: m.group(1) + f'{SITE}/img/{slug}-cover.jpg', head)
    head = head.replace(f'showcase/{old}', f'showcase/{slug}')
    page.write_text(head + '<main' + main_html[len('<main'):] + tail)

    # sitemap and registry
    sm = ROOT / 'sitemap.xml'; s = sm.read_text()
    loc = f'{SITE}/showcase/{slug}'
    if loc not in s: sm.write_text(s.replace('</urlset>', f'  <url><loc>{loc}</loc></url>\n</urlset>'))
    reg = ROOT / 'showcase' / 'outputs.json'
    data = json.loads(reg.read_text()) if reg.exists() else []
    data.insert(0, {'slug': slug, 'label': label, 'type': o['type'], 'products': o['products'], 'provenance': o['provenance'],
                    'published': datetime.date.today().isoformat()})
    reg.write_text(json.dumps(data, ensure_ascii=False, indent=2))
    print(f'Added {label} -> showcase/{slug}.html')
    subprocess.run([sys.executable, str(ROOT / 'tools' / 'sync_outputs.py')], check=True)

    if push:
        def git(*a): return subprocess.run(['git', '-C', str(ROOT), *a], check=True, capture_output=True, text=True).stdout
        git('add', '-A'); git('commit', '-m', f'Showcase: add {label}')
        git('fetch', '--depth=20', 'origin', 'main'); git('rebase', 'origin/main')
        git('-c', 'push.negotiate=true', 'push', 'origin', 'HEAD:main')
        print('Pushed. GitHub Pages updates in a minute or two.')

if __name__ == '__main__':
    main()
