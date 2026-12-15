const {chromium}=require('/tmp/pw/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});let i=0;
for(const u of process.argv.slice(2)){const p=await b.newPage({viewport:{width:1000,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,120)));
try{await p.goto(u,{waitUntil:'load',timeout:90000});}catch(e){errs.push('NAV')}
await p.waitForTimeout(10000);await p.screenshot({path:'/tmp/pw/s'+(i++)+'.jpg',type:'jpeg',quality:40});console.log(u,errs.join(' | '));await p.close();}
await b.close();})();
