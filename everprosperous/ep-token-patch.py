# EP-TOKEN-CAPTURE: the static home page keeps the sign-in that Google/Microsoft/Apple/Facebook
# (and the platform's login gate) hand back in the address as ?access_token=...
import re
p='public/index.html'; s=open(p).read()
if 'EP-TOKEN-CAPTURE' in s: print('already'); raise SystemExit
js=("<script>/* EP-TOKEN-CAPTURE */(function(){try{var u=new URL(location.href),q=u.searchParams,t=q.get('access_token');"
    "if(q.get('clear_access_token')==='true'){localStorage.removeItem('base44_access_token');localStorage.removeItem('token')}"
    "if(t&&/^[A-Za-z0-9._-]{20,4096}$/.test(t)){localStorage.setItem('base44_access_token',t);localStorage.setItem('token',t)}"
    "if(q.has('access_token')||q.has('clear_access_token')){['access_token','clear_access_token','from_url','app_id','app_base_url','functions_version'].forEach(function(k){q.delete(k)});"
    "history.replaceState(history.state,'',u.pathname+(q.toString()?'?'+q.toString():'')+u.hash)}}catch(e){}})();</script>")
m=re.search(r'<head[^>]*>',s); assert m
s=s[:m.end()]+js+s[m.end():]
open(p,'w').write(s); print('ok')
