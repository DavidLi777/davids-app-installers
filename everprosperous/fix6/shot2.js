// node shot2.js url w h out [inject] [clipH]
const {chromium}=require('playwright');
(async()=>{const [u,w,h,out,inj,ch]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:+h}});
await p.goto(u,{waitUntil:'domcontentloaded',timeout:60000});await p.waitForTimeout(4500);
await p.addStyleTag({content:'[role=dialog],.ux-ov,#ux-ov,.epin-ov,.eppay-ov,[aria-modal=true]{display:none!important}'});
if(inj&&inj!=='-'){await p.addScriptTag({path:inj});await p.waitForTimeout(1800);}
if(process.env.TXT){await p.evaluate(t=>{const e=[...document.querySelectorAll('body *')].reverse().find(x=>x.children.length<3&&(x.textContent||'').includes(t)&&x.offsetWidth);if(e)e.scrollIntoView({block:'center'})},process.env.TXT);await p.waitForTimeout(800);}
await p.screenshot({path:out,...(out.endsWith('.jpg')?{type:'jpeg',quality:70}:{}),clip:{x:0,y:0,width:+w,height:Math.min(+h,+(ch||h))}});
if(process.env.EVAL) console.log(await p.evaluate(process.env.EVAL));
await b.close()})();
