# Packs an app's public site for its Claude artifact copy. Usage: python3 artpack.py <root-dir>
import os, re, sys, shutil, subprocess, hashlib
root = sys.argv[1]
out = '/tmp/art'; shutil.rmtree(out, ignore_errors=True)
SKIP_DIRS = {'kit', 'brand', '_src', '_kitsrc', 'music', '_qa'}
SKIP_FILES = {'sw.js', 'offline.html', 'manifest.webmanifest', 'robots.txt', 'sitemap.xml', 'llms.txt'}
for d, ds, fs in os.walk(root):
    rel = os.path.relpath(d, root)
    ds[:] = [x for x in ds if not (rel == '.' and x in SKIP_DIRS) and not x.startswith('.')]
    for f in fs:
        if rel == '.' and f in SKIP_FILES: continue
        if f.startswith('.'): continue
        src = os.path.join(d, f); dst = os.path.join(out, rel, f)
        os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy(src, dst)
files = set()
for d, ds, fs in os.walk(out):
    for f in fs: files.add(os.path.relpath(os.path.join(d, f), out))
def fix(html):
    html = re.sub(r'<script>window\.KIT_SITE=.*?</script>\s*', '', html, flags=re.S)
    html = re.sub(r'<script src="/kit/shell\.js[^"]*"></script>\s*', '', html)
    html = re.sub(r'<link rel="manifest"[^>]*>', '', html)
    def rel(m):
        q, path = m.group(1), m.group(2)
        p = path.split('?')[0].split('#')[0]
        return q + (path[1:] if p[1:] in files else path)
    html = re.sub(r'((?:src|href)=["\'])(/[^/"\'][^"\']*)', rel, html)
    return html
for f in files:
    if f.endswith('.html'):
        p = os.path.join(out, f); s = open(p, encoding='utf8', errors='surrogateescape').read()
        open(p, 'w', encoding='utf8', errors='surrogateescape').write(fix(s))
if not os.path.exists(os.path.join(out, 'index.html')): print('NO INDEX'); sys.exit(1)
subprocess.run(f"cd {out} && tar cf - . | xz -9 | base64 -w0 > /tmp/art.b64 && rm -f /tmp/artpart_* && split -b 990000 -d -a 3 /tmp/art.b64 /tmp/artpart_", shell=True, check=True)
n = len([x for x in os.listdir('/tmp') if x.startswith('artpart_')])
print('files', len(files), 'bytes', sum(os.path.getsize(os.path.join(out, f)) for f in files), 'parts', n, 'md5', hashlib.md5(open('/tmp/art.b64', 'rb').read()).hexdigest())
