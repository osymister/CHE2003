"""Regenerate sw.js: lists every student-facing file for offline use and stamps a version
from their contents, so installed apps pick up changes. Run after editing any page:
    python3 tools/make-sw.py"""
import hashlib, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP_DIRS = {'.git', 'tools', 'instructor', 'vendor'}
EXT = {'.html', '.js', '.css', '.png', '.webmanifest', '.svg'}
files = []
for d, dirs, fs in os.walk(ROOT):
    dirs[:] = sorted(x for x in dirs if x not in SKIP_DIRS)
    for f in sorted(fs):
        if os.path.splitext(f)[1] in EXT and f != 'sw.js':
            files.append(os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, '/'))
h = hashlib.sha256()
for f in files:
    h.update(f.encode()); h.update(open(os.path.join(ROOT, f), 'rb').read())
urls = ['./' if f == 'index.html' else './' + (f[:-len('index.html')] if f.endswith('/index.html') else f) for f in files]
tpl = open(os.path.join(ROOT, 'tools', 'sw.template.js')).read()
out = tpl.replace('%%VERSION%%', h.hexdigest()[:12]).replace('%%FILES%%', ',\n  '.join("'" + u + "'" for u in urls))
open(os.path.join(ROOT, 'sw.js'), 'w').write(out)
print(len(urls), 'files, version', h.hexdigest()[:12])
