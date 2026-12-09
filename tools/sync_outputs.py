#!/usr/bin/env python3
"""Copy Showcase cards into every page that lists outputs.

showcase.html is the source of truth. This rewrites:
- index.html: the newest output for each skill (Case Factory, Brand Studio, UI Master, DS Studio, noslop)
- products/<id>.html: every output made with that product, newest first
- case-factory/index.html: a "More runs" row with every Case Factory output
Run it after adding or editing a card. publish_output.py calls it automatically.
"""
import re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
CARD = re.compile(r'<article class="oc[^"]*" data-type="[^"]*" data-products="([^"]*)">.*?</article>', re.S)
NUM = re.compile(r'oc-lbl"><span>(?:RUN|PREVIEW|ARCHIVE) (\d{3})')
ROW = re.compile(r'(<div class="out-row">)(?:\s*<article class="oc.*?</article>)*\s*(</div>)', re.S)
HOME_ORDER = ['case-factory-pro', 'brand-studio', 'ui-master', 'ds-studio', 'noslop']

def cards():
    s = (ROOT / 'showcase.html').read_text()
    out = []
    for m in CARD.finditer(s):
        n = NUM.search(m.group(0))
        out.append({'html': m.group(0), 'products': m.group(1).split(), 'num': int(n.group(1)) if n else 0})
    return sorted(out, key=lambda c: -c['num'])

def rel(card_html, prefix):
    if not prefix: return card_html
    return re.sub(r'(href|src)="(?!https?:|#|\.\./)([^"]+)"', lambda m: f'{m.group(1)}="{prefix}{m.group(2)}"', card_html)

def put_row(path, html_cards):
    p = ROOT / path
    if not p.exists(): return False
    s = p.read_text()
    if not ROW.search(s): return False
    s2 = ROW.sub(lambda m: m.group(1) + ''.join(html_cards) + m.group(2), s, count=1)
    if s2 != s: p.write_text(s2)
    return True

def main():
    cs = cards()
    # home: newest card whose first product is each skill
    home = []
    for pid in HOME_ORDER:
        c = next((c for c in cs if c['products'] and c['products'][0] == pid), None)
        if c: home.append(c['html'])
    put_row('index.html', home)
    # product pages
    for p in sorted((ROOT / 'products').glob('*.html')):
        pid = p.stem
        mine = [rel(c['html'], '../') for c in cs if pid in c['products']]
        if mine: put_row(f'products/{p.name}', mine)
    # Case Factory microsite
    cf = ROOT / 'case-factory' / 'index.html'
    if cf.exists():
        s = cf.read_text()
        s = re.sub(r'<!--outputs:cf-->.*?<!--/outputs:cf-->', '', s, flags=re.S)
        mine = [rel(c['html'], '../') for c in cs if 'case-factory-pro' in c['products']]
        block = ('<!--outputs:cf--><section id="more-runs" class="sec-tight"><div class="wrap"><div class="sec-head"><h2>'
                 '<span class="en">More runs</span><span class="zh" lang="zh-CN">更多运行</span></h2></div>'
                 f'<div class="out-row">{"".join(mine)}</div></div></section><!--/outputs:cf-->')
        anchor = '<section id="qc">'
        if mine and anchor in s:
            s = s.replace(anchor, block + anchor, 1)
        cf.write_text(s)
    print(f'Synced {len(cs)} outputs to the home page, product pages and the Case Factory site.')

if __name__ == '__main__':
    main()
