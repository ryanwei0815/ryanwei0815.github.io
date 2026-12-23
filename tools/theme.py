#!/usr/bin/env python3
"""Light/dark support for the main site pages (idempotent).
- removes the hard-coded data-theme="dark" so the system setting applies
- adds an early head script that restores a saved choice (no flash)
- adds the sun/moon toggle before the language switch"""
import glob, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HEAD = '<script>try{var t=localStorage.getItem("rs-theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>'
BTN = ('<button class="tool tool-theme" id="theme" type="button" aria-label="Switch light or dark mode / 切换浅色或深色">'
       '<svg class="i-sun" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/></svg>'
       '<svg class="i-moon" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 9.6A5.5 5.5 0 0 1 6.4 2.5a5.5 5.5 0 1 0 7.1 7.1Z"/></svg></button>')
n = 0
for f in glob.glob(os.path.join(root, '**/*.html'), recursive=True):
    if '/v2/' in f: continue
    s = open(f).read()
    if 'styles.css' not in s or 'class="hdr-tools"' not in s: continue
    t = s.replace(' data-theme="dark"', '', 1)
    if 'rs-theme' not in t:
        t = t.replace('<meta charSet="utf-8"/>', '<meta charSet="utf-8"/>' + HEAD, 1)
    if 'id="theme"' not in t:
        t = t.replace('<div class="hdr-tools">', '<div class="hdr-tools">' + BTN, 1)
    if t != s: open(f, 'w').write(t); n += 1
print('updated', n)
