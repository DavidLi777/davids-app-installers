import re,sys,os
p='src/lib/commerce-fns.js'
if not os.path.exists(p): print('NO_KIT'); sys.exit(0)
s=open(p).read()
if 'stripe-catalog.server' in s: print('ALREADY'); sys.exit(0)
lines=s.split('\n'); out=[]; n={'m':0,'g':0,'d':0,'t':0}
for L in lines:
  st=L.strip()
  if st.startswith('body.line_items = [') and 'recurring:' in st:
    ind=L[:len(L)-len(L.lstrip())]; out.append(ind+'body.line_items = [{ quantity: 1, price: await membershipPrice(data.plan, data.term, p.amount_cents, p.currency || "usd") }];'); n['m']+=1; continue
  if st.startswith('body.line_items = [') and 'gift' in st and 'price_data' in st:
    ind=L[:len(L)-len(L.lstrip())]; out.append(ind+'body.line_items = [{ quantity: 1, price: await giftPrice(g.plan, g.term, p.amount_cents, p.currency || "usd") }];'); n['g']+=1; continue
  if st.startswith('body.line_items = [') and 'data.amountCents' in st:
    ind=L[:len(L)-len(L.lstrip())]; out.append(ind+'body.line_items = [await donationLine(data.amountCents)];'); n['d']+=1; continue
  if st.startswith('const session = await stripe("/checkout/sessions"'):
    ind=L[:len(L)-len(L.lstrip())]; out.append(ind+'if (await taxOn()) body.automatic_tax = { enabled: "true" };'); n['t']+=1
  out.append(L)
s='\n'.join(out)
s=s.replace('import { stripe, stripeConfigured, stripeMode } from "@/lib/stripe.server";','import { stripe, stripeConfigured, stripeMode } from "@/lib/stripe.server";\nimport { membershipPrice, giftPrice, donationLine, taxOn } from "@/lib/stripe-catalog.server";',1)
if 'stripe-catalog.server' not in s or n['m']!=1 or n['d']!=1 or n['t']<1: print('FAIL',n); sys.exit(1)
open(p,'w').write(s); print('PATCHED',n)
