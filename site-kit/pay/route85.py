#!/usr/bin/env python3
# EP-ROUTE85 (sites 51-74): partner buttons open the real hub-backed Partner Portal instead of the
# old local "Partner & VIP Rewards" panel (which counted referrals in the browser and promised 30% at 5 stores).
import re
p = "public/index.html"; s = open(p, encoding="utf-8").read()
s = re.sub(r'<script id="ep-partner-route">.*?</script>', "", s, flags=re.S)
JS = r'''<script id="ep-partner-route">(function(){var SEL='[data-act^="partner"],[data-go^="partner"],[data-open^="partner"],[data-tab="partner"],[data-act="vip"],[data-act="partnerGen"],[data-act="partnerOpen"],a[href="#partner"],a[href="#partners"]';function go(e){var t=e.target&&e.target.closest?e.target.closest(SEL):null;if(!t){var b=e.target&&e.target.closest?e.target.closest('button,a,[role=button]'):null;if(b&&/^\s*(?:★\s*)?(?:Partner\s*(?:&|&amp;|and)\s*VIP\s*Rewards|Partner Program|Partners?\s*&\s*VIP|Become a partner|Join (?:the )?Partner Program)/i.test(b.textContent||''))t=b}if(!t||t.closest('#ep-pitch,#ep-pitch-more,.eps,.eps-ov,[data-eps]'))return;e.preventDefault();e.stopImmediatePropagation();location.href='/ep-partner.html'+location.search}document.addEventListener('click',go,true);if(/^#partners?$/.test(location.hash))location.replace('/ep-partner.html'+location.search)})();</script>'''
i = s.rfind("</body>")
s = s[:i] + JS + "\n" + s[i:]
open(p, "w", encoding="utf-8").write(s)
print("EP-ROUTE85 added")
