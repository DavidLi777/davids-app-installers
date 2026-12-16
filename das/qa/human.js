// node human.js URL outPrefix  — simulated visitor: closes the welcome, clicks through every in-app control, reports errors
const {chromium}=require('/tmp/pw/node_modules/playwright');
const [url,out='/tmp/h']=process.argv.slice(2);
(async()=>{
 const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1280,height:860},geolocation:{latitude:37.7599,longitude:-122.4148},permissions:['geolocation']});
 const p=await ctx.newPage(); const errs=[],net=[];
 p.on('pageerror',e=>errs.push('JS '+String(e).slice(0,180)));
 p.on('console',m=>{if(m.type()==='error'&&!/favicon|ERR_BLOCKED|net::ERR_ABORTED/.test(m.text()))errs.push('console '+m.text().slice(0,180))});
 p.on('requestfailed',r=>{const u=r.url();if(!/google-analytics|doubleclick|fonts\./.test(u))net.push('FAIL '+u.slice(0,120)+' '+(r.failure()||{}).errorText)});
 p.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))net.push(r.status()+' '+r.url().slice(0,120))});
 p.on('dialog',d=>d.dismiss().catch(()=>{}));
 p.on('popup',pp=>pp.close().catch(()=>{}));
 await p.goto(url,{waitUntil:'load',timeout:60000}).catch(e=>errs.push('goto '+e.message.slice(0,100)));
 await p.waitForTimeout(6000);
 const closeModals=async()=>{await p.evaluate(()=>{document.querySelectorAll('.kit-modal .kit-x,.kit-close,[aria-label="Close"],[aria-label=Close],button.close').forEach(b=>{try{if(b.offsetParent)b.click()}catch(e){}})});await p.keyboard.press('Escape').catch(()=>{});await p.waitForTimeout(300)};
 const welcome=await p.evaluate(()=>!!document.querySelector('.kit-modal,.kit-overlay,[role=dialog]'));
 await closeModals();
 await p.screenshot({path:out+'-0.jpg',type:'jpeg',quality:45});
 const sel='button,[role=tab],a[href^="#"],[data-tab],[data-go],[data-v],summary';
 const n=await p.evaluate(s=>{let i=0;document.querySelectorAll(s).forEach(e=>{if(e.offsetParent&&!e.closest('.kit-modal,[data-noai]')&&!/sign in|sign out|log ?out|delete|erase|reset|remove|clear all|buy|pay|subscribe|checkout|donate|upgrade|install|download|share|print|copy|email|report|send/i.test(e.textContent+' '+(e.getAttribute('aria-label')||''))){e.setAttribute('data-qa',i++)}});return i},sel);
 let clicked=0,dead=[];
 for(let i=0;i<Math.min(n,140);i++){
  const h=p.locator(`[data-qa="${i}"]`); if(!(await h.isVisible().catch(()=>false)))continue;
  const label=(await h.innerText().catch(()=>'')).trim().replace(/\s+/g,' ').slice(0,40)||(await h.getAttribute('aria-label'))||'?';
  const before=await p.evaluate(()=>document.body.innerText.length+':'+location.hash+':'+document.querySelectorAll('[role=dialog],.modal.on,.kit-modal').length);
  const e0=errs.length;
  await h.click({timeout:2500}).catch(()=>{}); clicked++; await p.waitForTimeout(500);
  const after=await p.evaluate(()=>document.body.innerText.length+':'+location.hash+':'+document.querySelectorAll('[role=dialog],.modal.on,.kit-modal').length);
  if(errs.length>e0) dead.push('ERR after "'+label+'": '+errs[errs.length-1].slice(0,120));
  else if(before===after) dead.push('no visible change: "'+label+'"');
  await closeModals();
 }
 await p.screenshot({path:out+'-1.jpg',type:'jpeg',quality:45});
 console.log(JSON.stringify({url,welcome,controls:n,clicked,errors:[...new Set(errs)].slice(0,15),network:[...new Set(net)].slice(0,15),noChange:dead.filter(d=>d.startsWith('no')).length,errAfter:dead.filter(d=>d.startsWith('ERR')).slice(0,10),sampleNoChange:dead.filter(d=>d.startsWith('no')).slice(0,25)},null,1));
 await b.close();
})();
