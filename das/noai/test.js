// node test.js URL [cfgJSON] [shotPrefix]  -> reports visible AI mentions after noai.js
const {chromium}=require('/tmp/pw/node_modules/playwright');
const fs=require('fs');
const [url,cfg='{}',shot='']=process.argv.slice(2);
const SRC=fs.readFileSync(process.env.NOAI||'/tmp/noai.js','utf8');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 if(!process.env.RAW) await p.addInitScript(`window.NOAI_CFG=${cfg};`+SRC);
 const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000}).catch(e=>errs.push('goto '+e.message.slice(0,80)));
 await p.waitForTimeout(3500);
 const routes=await p.evaluate(()=>{const s=new Set();document.querySelectorAll('a[href^="#"],[data-go],[data-v],[data-tab]').forEach(a=>{let h=a.getAttribute('href')||('#'+(a.dataset.go||a.dataset.v||a.dataset.tab));if(h&&h.length>1&&h.length<40)s.add(h)});return [...s].slice(0,45)});
 const seen=new Map(),HL=new Set(); let hidden=0;
 const probe=async(r)=>{const res=await p.evaluate(()=>{const RX=/\bAI\b|\bClaude\b|artificial intelligence/;const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const e=n.parentElement;if(!e||/SCRIPT|STYLE/.test(e.tagName))continue;if(!RX.test(n.nodeValue))continue;const r=e.getBoundingClientRect();const st=getComputedStyle(e);if(e.closest('[data-noai]'))continue;const vis=r.width&&st.visibility!='hidden'&&!e.closest('[hidden]')&&(e.offsetParent||st.position=='fixed');out.push((vis?'':'(h) ')+e.tagName+': '+n.nodeValue.trim().slice(0,110))}
  document.querySelectorAll('button,a,[title],[placeholder]').forEach(e=>{const v=(e.getAttribute('title')||'')+' '+(e.getAttribute('placeholder')||'')+' '+(e.getAttribute('aria-label')||'');if(RX.test(v)&&e.offsetParent&&!e.closest('[data-noai]'))out.push('ATTR '+e.tagName+': '+v.trim().slice(0,80))});
  return {out,hl:[...document.querySelectorAll('[data-noai]')].map(e=>e.tagName+(e.id?'#'+e.id:'')+'.'+String(e.className).slice(0,25)+' ['+(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,70)+'] len'+(e.textContent||'').length),h:document.querySelectorAll('[data-noai]').length,err:window.__noaiErr||''}});
  hidden=Math.max(hidden,res.h); if(res.err)errs.push('noai '+res.err); (res.hl||[]).forEach(t=>HL.add(t));res.out.forEach(t=>{if(!seen.has(t))seen.set(t,r)})};
 await probe('home');
 if(shot) await p.screenshot({path:shot+'-home.jpg',type:'jpeg',quality:45});
 for(const r of routes){try{await p.evaluate(h=>{location.hash=h},r);await p.waitForTimeout(450);await probe(r)}catch(e){}}
 console.log(JSON.stringify({url,routes:routes.length,hidden,errs:errs.slice(0,5),hl:[...HL].slice(0,40),left:[...seen].map(([t,r])=>r+' | '+t).slice(0,60)},null,1));
 await b.close();
})();
