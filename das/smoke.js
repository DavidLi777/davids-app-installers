// smoke.js <sites.tsv> <out.json> : load each site headless, record page errors
const fs=require('fs');const {chromium}=require('/tmp/pw/node_modules/playwright-core');
const rows=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map(l=>l.split('\t'));
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});const out={};
 const work=rows.slice();
 async function one(){ while(work.length){ const [g,name,url]=work.shift();
   const ctx=await b.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();
   const errs=[];p.on('pageerror',e=>errs.push('PE '+String(e.message).slice(0,160)));
   p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text().slice(0,160))});
   let status=0,title='',text=0;
   try{const r=await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000});status=r?r.status():0;await p.waitForTimeout(7000);title=await p.title();text=(await p.evaluate(()=>document.body?document.body.innerText.length:0));}catch(e){errs.push('NAV '+e.message.slice(0,120))}
   out[url]={name,status,title,text,pe:errs.filter(e=>e.startsWith('PE')),ce:errs.filter(e=>e.startsWith('CE')).length,nav:errs.filter(e=>e.startsWith('NAV'))};
   await ctx.close(); } }
 await Promise.all([one(),one(),one(),one()]);
 fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));await b.close();
 console.log('done',Object.keys(out).length);
})();
