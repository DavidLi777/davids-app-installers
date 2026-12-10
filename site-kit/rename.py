# Usage: python3 rename.py 'Old Full=New Full' 'Old=New' ...  (run in app root; changes visible wording only)
import re, subprocess, glob, sys
pairs = [a.split('=', 1) for a in sys.argv[1:]]
files = subprocess.run("grep -rIl -e " + " -e ".join("'%s'" % o for o, _ in pairs) +
    " public src --include=*.html --include=*.js --include=*.jsx --include=*.json --include=*.webmanifest --include=*.txt",
    shell=True, capture_output=True, text=True).stdout.split()
changed = 0
for f in files:
    s = open(f, encoding='utf8').read(); o = s
    for old, new in pairs:
        # skip code identifiers: preceded by . $ or word char, or followed by . ( = or word char
        s = re.sub(r'(?<![\w.$])' + re.escape(old) + r'(?![\w$]|[.(\[](?=[\w$\'\"])|\s*=(?!=)|\s*:\s*[\'\"{\[\w])', new, s)
    if s != o: open(f, 'w', encoding='utf8').write(s); changed += 1
bad = [f for f in glob.glob('public/**/*.js', recursive=True) if subprocess.run(['node', '--check', f], capture_output=True).returncode]
for f in glob.glob('public/**/*.html', recursive=True):
    for i, c in enumerate(re.findall(r'<script(?![^>]*src)(?![^>]*(?:json|module))[^>]*>(.*?)</script>', open(f, encoding='utf8').read(), flags=re.S)):
        open('/tmp/i.js', 'w').write(c)
        if subprocess.run(['node', '--check', '/tmp/i.js'], capture_output=True).returncode: bad.append(f + '#%d' % i)
print('files changed', changed, '| syntax errors', bad)
