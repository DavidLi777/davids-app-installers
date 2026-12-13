# Upgrades public/ep-partner.html on a newer EverProsperous site to the 74-tool catalog.
# Idempotent: safe to run twice.
import re, sys
P = sys.argv[1] if len(sys.argv) > 1 else "public/ep-partner.html"
h = open(P, encoding="utf-8").read()
if "EP-PORTAL74" in h:
    print("portal74 already applied"); sys.exit(0)
n = {}
def rep(a, b, cnt=None, key=None):
    global h
    c = h.count(a)
    assert c and (cnt is None or c == cnt), ("not found" if not c else "count %d" % c, a[:80])
    h = h.replace(a, b); n[key or a[:30]] = c

# 1. counts in the visible text
rep("our 15 simple business tools", "our 74 simple business tools")
rep("Prices of all 15 apps", "Prices of all 74 apps")
rep("each of the 15 apps", "each of the 74 apps")
rep("(hub — all 15 apps)", "(hub — all 74 apps)", 2)
rep(">15 simple business tools — free to start<", ">74 simple business tools — free to start<")
rep("tag:'Fifteen zero-bloat business tools.", "tag:'74 zero-bloat business tools.")

# 2. tools with a single paid plan
rep("'</td><td>'+c(a.plans[1])+'</td>", "'</td><td>'+(a.plans[1]?c(a.plans[1]):'<span class=\"mute\">One paid plan</span>')+'</td>")
rep("<tr><th>'+esc(a.plans[1].name)+'</th><td>$'+a.plans[1].price+'/mo · $'+a.plans[1].price*10+'/yr</td></tr></table>",
    "'+(a.plans[1]?'<tr><th>'+esc(a.plans[1].name)+'</th><td>$'+a.plans[1].price+'/mo · $'+a.plans[1].price*10+'/yr</td></tr>':'')+'</table>")
rep("/mo · '+esc(a.plans[1].name)+' $'+a.plans[1].price+'/mo</text>", "/mo'+(a.plans[1]?' · '+esc(a.plans[1].name)+' $'+a.plans[1].price+'/mo':'')+'</text>")
rep("<td>'+esc(a.plans[1].name)+' $'+a.plans[1].price+'/mo</td></tr>'}).join('')", "<td>'+(a.plans[1]?esc(a.plans[1].name)+' $'+a.plans[1].price+'/mo':'—')+'</td></tr>'}).join('')")
rep("<tr><th>'+esc(a.plans[1].name)+'</th><td>$'+a.plans[1].price+'/month · $'+a.plans[1].price*10+'/year</td></tr></table>",
    "'+(a.plans[1]?'<tr><th>'+esc(a.plans[1].name)+'</th><td>$'+a.plans[1].price+'/month · $'+a.plans[1].price*10+'/year</td></tr>':'')+'</table>")
rep("function fill(s,app,link){var p1=app.plans[0],p2=app.plans[1];",
    "function fill(s,app,link){var p1=app.plans[0],p2=app.plans[1];if(!p2){s=String(s).replace(/Paid plans are \\{PLAN1\\} at \\$\\{P1\\}\\/month and \\{PLAN2\\} at \\$\\{P2\\}\\/month/g,'The paid plan is {PLAN1} at ${P1}/month').replace(/(?: ·|;|,) \\{PLAN2\\} \\$\\{P2\\}\\/mo/g,'');p2=p1}")

# 3. find "this website" in the catalog (custom domain, Base44 address, or the site's saved name)
OLD1 = "var hereApp=LIB.apps.find(function(a){return location.hostname.indexOf('everprosperous-'+a.slug+'.')===0});"
OLD3 = "var here=LIB.apps.findIndex(function(a){return location.hostname.indexOf('everprosperous-'+a.slug+'.')===0});if(here>=0)['swApp','gApp','flApp'].forEach(function(id){$('#'+id).value=here});"
OLD2 = "['swApp','gApp','flApp'].forEach(function(id){$('#'+id).innerHTML=LIB.apps.map(function(a,i){return '<option value=\"'+i+'\">'+esc(a.name)+'</option>'}).join('')});"
NEW1 = ("/* EP-PORTAL74 */function epHostOf(u){try{return new URL(u).hostname}catch(e){return ''}}"
        "function epHereIdx(){var H=location.hostname,i=LIB.apps.findIndex(function(a){return H.indexOf('everprosperous-'+a.slug+'.')===0||epHostOf(a.url)===H});"
        "if(i<0){var nm='';try{nm=localStorage.getItem('ep_site_name')||''}catch(e){}if(nm){for(var k=LIB.apps.length-1;k>=0;k--)if(LIB.apps[k].name===nm){i=k;break}}}return i}"
        "function epFillSel(){var here=epHereIdx(),o=function(a,i){return '<option value=\"'+i+'\">'+esc(a.name)+'</option>'};"
        "var rest=LIB.apps.map(function(a,i){return [a,i]}).filter(function(x){return x[1]!==here}).sort(function(x,y){return x[0].short.localeCompare(y[0].short)});"
        "var html=(here>=0?'<optgroup label=\"This website\">'+o(LIB.apps[here],here)+'</optgroup>':'')+'<optgroup label=\"All '+LIB.apps.length+' tools (A–Z)\">'+rest.map(function(x){return o(x[0],x[1])}).join('')+'</optgroup>';"
        "['swApp','gApp','flApp'].forEach(function(id){var el=$('#'+id);if(!el)return;var v=el.value;el.innerHTML=html;el.value=(v!==''&&el.querySelector('option[value=\"'+v+'\"]')&&v!=='0')?v:String(here>=0?here:0)});"
        "}"
        "var hereApp=LIB.apps[epHereIdx()];")
rep(OLD1, NEW1, 1)
rep(OLD2, "epFillSel();", 1)
rep(OLD3, "", 1)

rep("$('#cApp').innerHTML=opts;", "$('#cApp').innerHTML=opts;try{var _h=epHereIdx();if(_h>=0)$('#cApp').value=_h+':0'}catch(e){}", 1)
# 4. if the hub sends its own (older) app list, keep every tool from this site's catalog
rep("function merge(lib){if(!lib||typeof lib!=='object')return;Object.keys(lib).forEach(function(k){if(lib[k]!=null)LIB[k]=lib[k]})}",
    "function merge(lib){if(!lib||typeof lib!=='object')return;var mine=(LIB.apps||[]).slice();Object.keys(lib).forEach(function(k){if(lib[k]!=null)LIB[k]=lib[k]});"
    "if(Array.isArray(LIB.apps)&&LIB.apps!==mine){var have={};LIB.apps.forEach(function(a){have[a.slug]=1});mine.forEach(function(a){if(!have[a.slug])LIB.apps.push(a)})}"
    "try{epFillSel();if(typeof renderSwipe==='function'){renderSwipe();renderGfx()}}catch(e){}}", 1)

# 5. a search box over the 74-row price table
rep('<tbody id="priceRows"></tbody>', '<tbody id="priceRows"></tbody>', 1)
rep('<h2 style="margin-bottom:10px">Prices of all 74 apps</h2>',
    '<h2 style="margin-bottom:10px">Prices of all 74 apps</h2><input id="priceFind" type="search" placeholder="Find a tool — e.g. invoice, kitchen, freight" aria-label="Find a tool in the price table" style="width:100%;margin:0 0 10px">', 1)
_k = h.rfind("</body>"); h = h[:_k] + ("<script>/* EP-PORTAL74 find */(function(){var f=document.getElementById('priceFind');if(!f)return;f.addEventListener('input',function(){var q=f.value.trim().toLowerCase();"
              "document.querySelectorAll('#priceRows tr').forEach(function(r){r.hidden=!!q&&r.textContent.toLowerCase().indexOf(q)<0})})})();</script>") + h[_k:]
open(P, "w", encoding="utf-8").write(h)
print("portal74 ok", len(n), "edits")
