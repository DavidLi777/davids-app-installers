import sys
OLD="var s=e.target.closest('[data-sub]');if(s){var id=s.dataset.sub;setTimeout(function(){var t=document.getElementById(id);if(t){t.scrollIntoView({behavior:'smooth',block:'start'});if(t.tagName==='DETAILS')t.open=true}},80)}"
NEW="var s=e.target.closest('[data-sub]');if(s){var id=s.dataset.sub;var jump=function(){var t=document.getElementById(id);if(!t)return;if(t.tagName==='DETAILS')t.open=true;var off=0;document.querySelectorAll('header,nav,#tabs,.top').forEach(function(x){var c=getComputedStyle(x);if(c.position==='sticky'||c.position==='fixed')off=Math.max(off,x.getBoundingClientRect().bottom)});window.scrollTo(0,Math.max(0,t.getBoundingClientRect().top+window.scrollY-off-10))};setTimeout(jump,250);setTimeout(jump,800)}"
p='public/ep-partner.html';h=open(p,encoding='utf-8').read()
if NEW not in h:
    assert OLD in h,'old handler missing'; h=h.replace(OLD,NEW)
h=h.replace('/ep-ux3.js?v=2"','/ep-ux3.js?v=3"');open(p,'w',encoding='utf-8').write(h)
q='public/index.html';i=open(q,encoding='utf-8').read().replace('/ep-ux3.js?v=2"','/ep-ux3.js?v=3"');open(q,'w',encoding='utf-8').write(i)
print('u5fix ok')
