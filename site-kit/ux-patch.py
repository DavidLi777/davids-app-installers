"""Usability patch for the shared Site Kit shell (public/kit/shell.js).
Safe to run more than once. Prints what it changed.
- Welcome window: one clear "Get started" button (was a long "Start using <name>"
  plus a second "Continue" button that did the same thing)."""
import re, sys, os
p = 'public/kit/shell.js'
if not os.path.exists(p):
    print('no shell.js'); sys.exit(0)
s = open(p).read(); o = s; done = []
if 'text: "Start using " + NAME' in s:
    s = s.replace('text: "Start using " + NAME', 'text: "Get started"'); done.append('get-started')
s2 = re.sub(r',\s*h\("button", \{ class: "kit-btn dark", text: "Continue", onclick: done \}\)', '', s)
if s2 != s: s = s2; done.append('no-duplicate-continue')
s = s.replace('h("div", { class: "kit-row", style: "justify-content:space-between" }, [\n        h("label", { class: "kit-muted"',
              'h("div", { class: "kit-row", style: "justify-content:flex-start" }, [\n        h("label", { class: "kit-muted"')
rule = '".kit-modal input[type=checkbox],.kit-sheet input[type=checkbox]{width:18px!important;height:18px!important;min-width:0!important;min-height:0!important;padding:0!important;margin:0!important;flex:none!important;appearance:auto!important}",'
if 'kit-modal input[type=checkbox]' not in s and '".kit-fab img{' in s:
    s = s.replace('".kit-fab img{', rule + '\n    ".kit-fab img{', 1); done.append('checkbox-size')
if s != o:
    open(p, 'w').write(s)
print('shell.js:', ', '.join(done) or 'already patched')
