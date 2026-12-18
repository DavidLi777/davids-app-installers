#!/usr/bin/env python3
# Hides "Developers" tabs, links and sections from everyone but the site's admin (public/kit/shell.js devhide block).
import re, sys
p = "public/kit/shell.js"; s = open(p).read(); o = s
extra = ['a[href="#developers"]', 'a[href="#developer"]', '[data-go="developers"]', '[data-tab="dev"]', '[data-tab="developers"]', '[data-view="developers"]', '[data-v="developers"]', '#developers', '#v-developers', '[data-panel="dev"]', '#panel-dev', '#tab-dev']
css_old = "html:not(.kit-admin) [data-devhide]{display:none!important}"
if css_old in s and "#v-developers" not in s:
    s = s.replace(css_old, "html:not(.kit-admin) [data-devhide]," + ",".join("html:not(.kit-admin) " + x for x in extra) + "{display:none!important}")
rx_old = "(developer|developer dashboard|developer page|developer tools|developer settings|developer mode|developer panel|dev tools|dev mode|dev panel|dev)$/i"
if rx_old in s:
    s = s.replace(rx_old, "(developers?|developer dashboard|developer page|developer tools|developer settings|developer mode|developer panel|developers? (&|and) (brand )?icons|developers and brand|developers and brand icons|dev tools|dev mode|dev panel|dev)$/i")
if s != o: open(p, "w").write(s); print("DEVHIDE2 patched")
else: print("DEVHIDE2 nothing to do")
