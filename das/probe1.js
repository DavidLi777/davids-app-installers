const {chromium}=require('/tmp/pw/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});
for(const u of process.argv.slice(2)){const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message.slice(0,200)+' @'+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text().slice(0,200))});
try{await p.goto(u,{waitUntil:'load',timeout:60000});}catch(e){errs.push('NAV '+e.message.slice(0,80))}
await p.waitForTimeout(9000);const t=await p.evaluate(()=>({len:document.body.innerText.length,title:document.title,html:document.body.innerHTML.length,root:(document.querySelector('#root')||{}).innerHTML?.length}));console.log(u,JSON.stringify(t));errs.slice(0,6).forEach(e=>console.log('   ',e));await p.close();}
await b.close();})();
