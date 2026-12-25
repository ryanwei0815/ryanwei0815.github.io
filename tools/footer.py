#!/usr/bin/env python3
"""Rewrite the shared site footer (<footer class="ftr">) on every page.
Edit EMAIL / SOCIAL / COLUMNS here and rerun: python3 tools/footer.py"""
import re, glob, os
EMAIL = '18818081015wy@gmail.com'
# (label, url). Leave a url empty to hide that account until it exists.
SOCIAL = [('X', ''), ('小红书 Xiaohongshu', ''), ('Dribbble', 'https://dribbble.com/ryanwei'), ('Behance', 'https://www.behance.net/ryansstudio')]
def bi(en, zh): return f'<span class="en">{en}</span><span class="zh" lang="zh-CN">{zh}</span>'
COLUMNS = [
 (bi('Products', '产品'), [
   ('products/noslop.html', 'noslop'),
   ('products/case-factory-pro.html', 'Case Factory Pro'),
   ('products/ds-studio.html', 'DS Studio'),
   ('products/ui-master.html', 'UI Master'),
   ('products/brand-studio.html', 'Brand Studio'),
   ('products.html', bi('All products', '全部产品'))]),
 (bi('Studio', '工作室'), [
   ('showcase.html', bi('Showcase', '作品')),
   ('learn.html', bi('Learn', '学习')),
   ('freebies.html', bi('Freebies', '免费资源')),
   ('about.html', bi('About', '关于'))]),
 (bi('Ryan', 'Ryan'), [
   ('portfolio/', bi('Portfolio', '作品集')),
   ('resume.html', bi('Résumé', '简历'))] + [(u, l) for l, u in SOCIAL if u and l in ('Behance', 'Dribbble')]),
 (bi('Help', '帮助'), [
   ('learn/install-a-skill.html', bi('Install a skill', '安装技能')),
   ('license.html', bi('License &amp; privacy', '授权与隐私')),
   ('https://ryansstudio.gumroad.com', bi('Gumroad store', 'Gumroad 店铺'))]),
]
def footer(prefix):
    def href(u): return u if u.startswith('http') else prefix + u
    def a(u, t):
        ext = ' target="_blank" rel="noopener"' if u.startswith('http') else ''
        return f'<li><a href="{href(u)}"{ext}>{t}</a></li>'
    soc = ''.join(f'<li><a href="{u}" target="_blank" rel="noopener me">{l}</a></li>' for l, u in SOCIAL if u and l not in ('Behance', 'Dribbble'))
    out = ['<footer class="ftr"><div class="wrap ftr-in">',
      '<div class="ftr-brand"><p>' + bi('Ryan’s Studio. Digital products made by a designer, for designers and makers.', 'Ryan’s Studio。设计师做的数字产品，给设计师和创作者用。') + '</p>',
      f'<p class="ftr-mail">{bi("Questions or custom work", "咨询或定制合作")}<br/><a href="mailto:{EMAIL}">{EMAIL}</a></p>',
      (f'<ul class="ftr-social" aria-label="Social">{soc}</ul>' if soc else '') + '</div>']
    for h, links in COLUMNS:
        out.append(f'<nav class="ftr-col" aria-label="{re.sub("<[^>]+>","",h.split("</span>")[0])}"><h2>{h}</h2><ul>' + ''.join(a(u, t) for u, t in links) + '</ul></nav>')
    out.append('<p class="ftr-note">© 2026 Ryan’s Studio. ' + bi('Purchases are handled by Gumroad; this site takes no payments and stores no data.', '购买由 Gumroad 处理，本站不收款，也不保存任何数据。') + '</p></div></footer>')
    return ''.join(out)
n = 0
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for f in glob.glob(os.path.join(root, '**/*.html'), recursive=True):
    s = open(f).read()
    if '<footer class="ftr">' not in s: continue
    depth = os.path.relpath(f, root).count(os.sep)
    t = re.sub(r'<footer class="ftr">.*?</footer>', lambda m: footer('../' * depth), s, count=1, flags=re.S)
    if t != s: open(f, 'w').write(t); n += 1
print('updated', n)
