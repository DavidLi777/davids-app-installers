import re,sys,os
K=sys.argv[1]; out=[]
def rd(p): return open(p,encoding='utf-8').read()
def wr(p,s): open(p,'w',encoding='utf-8').write(s)
# 1) every sign-in method on the sign-in and create-account pages
p='src/components/auth/parts.jsx'; s=rd(p)
if 'EP-SOCIAL' not in s:
    assert 'GoogleIcon' in s and 'signInWithProvider' in s and 'Button' in s
    s=s.rstrip()+'\n'+rd(K+'/social.jsx'); wr(p,s); out.append('social')
for p in ['src/components/auth/LoginPage.jsx','src/components/auth/RegisterPage.jsx']:
    s=rd(p)
    if 'SocialButtons' not in s:
        a='<GoogleButton returnTo={returnTo} onError={setError} />'
        assert a in s, p
        s=s.replace(a,'<SocialButtons returnTo={returnTo} onError={setError} />').replace('GoogleButton, OrDivider','GoogleButton, OrDivider, SocialButtons',1)
        assert 'SocialButtons }' in s or 'SocialButtons,' in s or ', SocialButtons' in s, p+' import'
        wr(p,s); out.append(os.path.basename(p))
# 2) promo codes typed on the site: applied on the Stripe page, and credited to the VIP partner who owns them
p='src/lib/ep-aff.server.js'; s=rd(p)
if 'EP-PROMO' not in s:
    a='export async function refInfoForCheckout(ref, buyerEmail, context = null) {'
    assert a in s; s=s.replace(a,'export async function refInfoForCheckout(ref, buyerEmail, context = null, promo = "") { // EP-PROMO')
    a='const r = await hubCall({ action: "resolve_ref", code, email, site: EP.slug,'
    assert a in s; s=s.replace(a,'const r = await hubCall({ action: "resolve_ref", code, email, promo: String(promo || "").slice(0, 40), site: EP.slug,')
    wr(p,s); out.append('aff-promo')
p='src/lib/ep-stripe.server.js'; s=rd(p)
if 'EP-PROMO-TYPED' not in s:
    a='await refInfoForCheckout(body.ref, user.email, context);'
    assert a in s; s=s.replace(a,'await refInfoForCheckout(body.ref, user.email, context, body.promo);')
    a='    if (await taxOn()) params["automatic_tax[enabled]"] = "true";'
    assert s.count(a)==1
    s=s.replace(a,'''    // EP-PROMO-TYPED: a coupon / promo code typed on the site is applied on the Stripe page (a VIP link discount wins).
    const typed = String(body.promo || "").trim().replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40);
    if (typed && !it.donation && !params["discounts[0][promotion_code]"]) {
      let pid = "";
      for (const c of [typed, typed.toUpperCase()]) { if (pid) break; const pc = await stripe("/promotion_codes", { params: { code: c, active: "true", limit: "1" } }).catch(() => null); pid = (pc && pc.ok && pc.j?.data?.[0]?.id) || ""; }
      if (pid) { delete params.allow_promotion_codes; params["discounts[0][promotion_code]"] = pid; params["metadata[ep_typed_promo]"] = typed; }
    }
'''+a); wr(p,s); out.append('stripe-promo')
# 3) page: Partner Program tracker before the suite, suite v4
p='public/index.html'; s=rd(p)
if '/ep-aff.js' not in s:
    m=re.search(r'<script src="/ep-suite\.js\?v=\d+"></script>',s); assert m
    s=s[:m.start()]+'<script src="/ep-aff.js?v=1"></script>'+s[m.start():]
s=re.sub(r'/ep-suite\.js\?v=\d+','/ep-suite.js?v=5',s)
wr(p,s); out.append('index')
print('patched:',' '.join(out))
