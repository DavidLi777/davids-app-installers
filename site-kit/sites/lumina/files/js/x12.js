'use strict';
/* ===== Lumina v12: fast preview while dragging, project files, autosave & resume, tidy gallery toolbar, compact mobile editor bar, welcome & sample photo, accessibility ===== */
/* ---------- fast low-resolution preview while a slider or wheel is being dragged ---------- */
E.dragging=false;let loCache=null;
document.addEventListener('pointerdown',e=>{if(VIEW==='edit'&&e.target.closest('#edPanel input[type=range],#grWheels canvas,#edPanel .sl'))E.dragging=true},true);
const endDrag=()=>{if(E.dragging){E.dragging=false;scheduleRender()}};['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,endDrag,true));
{const pRen=window.render;window.render=function(){const P=E.prev;if(!E.dragging||!P||P.width*P.height<4.5e5)return pRen();
 if(!loCache||loCache.src!==P){const s=Math.sqrt(3.2e5/(P.width*P.height)),c=mk(Math.round(P.width*s),Math.round(P.height*s)),x=ctx2(c);x.imageSmoothingQuality='high';x.drawImage(P,0,0,c.width,c.height);loCache={src:P,c,id:E.prevId+.5,pc:null}}
 const sv={prev:E.prev,id:E.prevId,pc:E.preCache};E.prev=loCache.c;E.prevId=loCache.id;E.preCache=loCache.pc;try{pRen()}finally{loCache.pc=E.preCache;E.prev=sv.prev;E.prevId=sv.id;E.preCache=sv.pc}}}
/* ---------- project files (.lumina = ZIP with full edit state) ---------- */
const canvasPNG=c=>new Promise(r=>c.toBlob(b=>b.arrayBuffer().then(a=>r(new Uint8Array(a))),'image/png'));
const PNGCACHE=new WeakMap();async function pngOf(c){if(!c)return null;let p=PNGCACHE.get(c);if(!p){p=canvasPNG(c);PNGCACHE.set(c,p)}return p}
function toCanvas(img){if(img instanceof HTMLCanvasElement)return img;const c=mk(img.naturalWidth||img.width,img.naturalHeight||img.height);ctx2(c).drawImage(img,0,0);return c}
async function buildProject(){if(!E.base)return null;const s=snap(),files=[],st={v:1,app:'Lumina',name:E.name,saved:Date.now()};
 files.push({name:'base.png',data:await pngOf(E.base)});if(E.orig&&E.orig!==E.base)files.push({name:'original.png',data:await pngOf(E.orig)});
 const objs=[];for(let i=0;i<s.objs.length;i++){const o={...s.objs[i]};if(o.img){const f=`layer-${i}.png`;files.push({name:f,data:await pngOf(toCanvas(o.img))});o.img=f}objs.push(o)}
 Object.assign(st,{user:s.user,preset:s.preset,presetAmt:s.presetAmt,curves:s.curves,levels:s.levels,fx:s.fx,objs,masks:s.masks,face:s.face,geo:s.geo,faces:s.faces,grade:s.grade||null,
  lut3:s.lut3?{n:s.lut3.n,dmin:s.lut3.dmin,dmax:s.lut3.dmax,data:Array.from(s.lut3.data)}:null,lut3Amt:s.lut3Amt,lut3Name:s.lut3Name,meta:s.meta||null});
 files.unshift({name:'project.json',data:new TextEncoder().encode(JSON.stringify(st))});return makeZip(files)}
function readZip(buf){const u=new Uint8Array(buf),dv=new DataView(buf),out={};let p=0;while(p+30<=u.length&&dv.getUint32(p,true)===0x04034b50){const meth=dv.getUint16(p+8,true),size=dv.getUint32(p+18,true),nl=dv.getUint16(p+26,true),xl=dv.getUint16(p+28,true);
 const name=new TextDecoder().decode(u.subarray(p+30,p+30+nl)),st=p+30+nl+xl;if(meth!==0)throw new Error('Compressed project files are not supported');out[name]=u.slice(st,st+size);p=st+size}return out}
async function pngToCanvas(bytes){const bm=await createImageBitmap(new Blob([bytes],{type:'image/png'}));const c=mk(bm.width,bm.height);ctx2(c).drawImage(bm,0,0);return c}
async function openProject(buf){const F=readZip(buf);if(!F['project.json']||!F['base.png'])throw new Error('This is not a Lumina project');const st=JSON.parse(new TextDecoder().decode(F['project.json']));
 const base=await pngToCanvas(F['base.png']),orig=F['original.png']?await pngToCanvas(F['original.png']):base;setView('edit');loadCanvas(orig,st.name||'project');if(base!==orig)setBase(base,false);
 const objs=[];for(const o of st.objs||[]){if(typeof o.img==='string'&&F[o.img])o.img=await pngToCanvas(F[o.img]);objs.push(o)}
 const s={...snap(),user:{...DEF,...st.user},preset:st.preset||0,presetAmt:st.presetAmt??100,curves:st.curves,levels:st.levels,fx:{...E.fx,...st.fx},objs,masks:st.masks||[],face:st.face||{},geo:st.geo||{v:0,h:0,dist:0,rot:0,scale:0},faces:st.faces||null,
  grade:st.grade||undefined,lut3:st.lut3?{...st.lut3,data:new Float32Array(st.lut3.data)}:null,lut3Amt:st.lut3Amt??100,lut3Name:st.lut3Name||'',meta:st.meta||null,base:E.base};
 restore(s);E.hist=[];E.fut=[];pushHist('Opened project');renderLayers&&renderLayers();toast(`Project “${E.name}” opened with all edits and layers`)}
$('#projSave').onclick=async()=>{if(!E.base){toast('Open a photo first');return}toast('Saving project…',1200);const z=await buildProject();download(z,`${E.name||'photo'}.lumina`)};
const pickProject=()=>$('#projIn').click();$('#emptyProj').onclick=pickProject;
$('#projIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{await openProject(await f.arrayBuffer())}catch(err){toast('Couldn’t open project: '+(err.message||err))}};
/* ---------- autosave & resume ---------- */
const SDB={db:null,open(){return this.db||(this.db=new Promise((res,rej)=>{const q=indexedDB.open('lumina-session',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}))},
 async put(k,v){const d=await this.open();return new Promise((r,j)=>{const t=d.transaction('s','readwrite');t.objectStore('s').put(v,k);t.oncomplete=r;t.onerror=()=>j(t.error)})},
 async get(k){const d=await this.open();return new Promise((r,j)=>{const q=d.transaction('s').objectStore('s').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})},
 async del(k){const d=await this.open();return new Promise(r=>{const t=d.transaction('s','readwrite');t.objectStore('s').delete(k);t.oncomplete=r})}};
let svT=0,svBusy=false;function autosaveSoon(){clearTimeout(svT);svT=setTimeout(autosave,2500)}
async function autosave(){if(!E.base||svBusy)return;if(E.base.width*E.base.height>60e6)return;svBusy=true;try{const z=await buildProject(),th=scaled(disp.width?disp:E.base,160),tb=await new Promise(r=>th.toBlob(r,'image/jpeg',.7));await SDB.put('current',{zip:z,thumb:tb,name:E.name,t:Date.now(),steps:E.hist.length})}catch(e){}finally{svBusy=false}}
{const pP=window.pushHist;window.pushHist=function(...a){const r=pP(...a);autosaveSoon();return r}}
window.addEventListener('pagehide',()=>{if(svT){clearTimeout(svT);autosave()}});
async function showResume(){let s=null;try{s=await SDB.get('current')}catch(e){}const box=$('#resumeBox');if(!s||!s.zip||E.base){box.hidden=true;return}
 box.hidden=false;box.innerHTML='<img alt=""><div class="grow"><b>Resume your last edit</b><br><span class="muted"></span></div><button class="pri">Resume</button><button title="Discard">✕</button>';
 box.querySelector('img').src=URL.createObjectURL(s.thumb);box.querySelector('.muted').textContent=`${s.name||'photo'} · ${new Date(s.t).toLocaleString()}`;
 const [go,x]=box.querySelectorAll('button');go.onclick=async()=>{try{await openProject(await s.zip.arrayBuffer());box.hidden=true}catch(e){toast('Couldn’t restore: '+(e.message||e))}};x.onclick=()=>{SDB.del('current');box.hidden=true}}
showResume();
/* ---------- sample photo (drawn here, so it carries no one else's rights) ---------- */
function makeSample(){const W=2400,H=1600,c=mk(W,H),x=ctx2(c),R=rng(11);const sky=x.createLinearGradient(0,0,0,H*.62);sky.addColorStop(0,'#2c4f86');sky.addColorStop(.55,'#d98a5a');sky.addColorStop(1,'#f3c27a');x.fillStyle=sky;x.fillRect(0,0,W,H*.62);
 const sun=x.createRadialGradient(W*.68,H*.5,0,W*.68,H*.5,H*.35);sun.addColorStop(0,'rgba(255,240,200,1)');sun.addColorStop(.12,'rgba(255,220,160,.9)');sun.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=sun;x.fillRect(0,0,W,H*.62);
 for(let k=0;k<6;k++){x.fillStyle=`rgba(255,${200+k*8},${170+k*10},${.18-k*.02})`;x.beginPath();x.ellipse(R()*W,H*(.12+R()*.25),W*(.12+R()*.15),H*.025,0,0,7);x.fill()}
 const ridge=(base,amp,col,seed)=>{const r=rng(seed);x.fillStyle=col;x.beginPath();x.moveTo(0,H);let y=base;for(let X=0;X<=W;X+=20){y+=((r()-.5)*amp);y=clamp(y,base-amp*4,base+amp*2);x.lineTo(X,y)}x.lineTo(W,H);x.fill()};
 ridge(H*.5,18,'#5b4a6b',3);ridge(H*.56,14,'#3d3550',5);ridge(H*.6,10,'#262536',9);
 const lake=x.createLinearGradient(0,H*.62,0,H);lake.addColorStop(0,'#e7a66d');lake.addColorStop(.3,'#6a5a7a');lake.addColorStop(1,'#1b2338');x.fillStyle=lake;x.fillRect(0,H*.62,W,H*.38);
 x.save();x.globalAlpha=.35;x.translate(0,H*1.24);x.scale(1,-1);x.drawImage(c,0,0,W,H*.62,0,0,W,H*.62);x.restore();
 for(let i=0;i<220;i++){x.fillStyle=`rgba(255,${210+R()*40},${150+R()*60},${.15+R()*.3})`;x.fillRect(W*.55+R()*W*.26,H*.63+R()*H*.3,8+R()*60,2)}
 x.fillStyle='#121019';x.beginPath();x.moveTo(0,H);x.lineTo(0,H*.8);for(let X=0;X<W*.3;X+=12)x.lineTo(X,H*.8+Math.sin(X/90)*20+R()*8);x.lineTo(W*.3,H);x.fill();
 for(let i=0;i<14;i++){const tx=R()*W*.28,th=H*(.12+R()*.12),ty=H*.82;x.beginPath();x.moveTo(tx,ty-th);x.lineTo(tx-th*.18,ty);x.lineTo(tx+th*.18,ty);x.fill()}
 const id=x.getImageData(0,0,W,H),d=id.data;for(let i=0;i<d.length;i+=4){const n=(R()-.5)*7;d[i]+=n;d[i+1]+=n;d[i+2]+=n;d[i]=d[i]*.92+8;d[i+2]=d[i+2]*.95}x.putImageData(id,0,0);return c}
const loadSample=()=>{setView('edit');loadCanvas(makeSample(),'Sample — lake at sunset');toast('Sample photo loaded. Try Auto, Looks or Grade on the left.',3500)};
$('#emptySample').onclick=loadSample;
/* ---------- welcome (first visit only) ---------- */
const closeWelcome=()=>{$('#welcome').classList.remove('on');store.set('welcomed',1)};
$('#wClose').onclick=closeWelcome;$('#wSample').onclick=()=>{closeWelcome();loadSample()};$('#wCam').onclick=()=>{closeWelcome();setView('cam');camStart()};
if(!store.get('welcomed',0)&&!navigator.webdriver)setTimeout(()=>$('#welcome').classList.add('on'),400);
/* ---------- tidy gallery toolbar: everyday controls + Create / Organize / Share drawers ---------- */
(()=>{const bar=$('.galBar');if(!bar)return;const all=[...bar.children],byId=id=>$('#'+id);const top=document.createElement('div');top.className='galTop';
 const mkD=(key,label)=>{const d=document.createElement('div');d.className='galDrawer';d.dataset.d=key;d.innerHTML=`<span class="glbl">${label}</span>`;return d};
 const D={create:mkD('create','Create from selected photos'),organize:mkD('organize','Organize & review'),share:mkD('share','Share, export & privacy')};
 const firstText=t=>all.find(e=>e.tagName==='BUTTON'&&e.textContent.trim().startsWith(t));
 const colStart=all.findIndex(e=>e.textContent.trim()==='Collage:'),colEnd=all.indexOf(byId('colMake'));const collage=colStart>=0&&colEnd>colStart?all.slice(colStart,colEnd+1):[byId('colMake')];
 const place={top:['galCount','galImport','galSearch','galFilter','galColor','galSort','albumSel','galSelAll'],create:['galKb','galGif','galHdr','galPano',firstText('Focus stack'),'galBatch','galPrint','galWeb'],
  organize:['galCull','galCompare','albumName','albumAdd'],share:['exSelFmt','exSelMax',firstText('Export selected'),'pinIn','privMove','privUnlock','privLock','galCloud','galDelSel']};
 const used=new Set();const take=v=>{const el=typeof v==='string'?byId(v):v;if(!el||used.has(el))return null;used.add(el);return el};
 place.top.forEach(v=>{const el=take(v);if(el)top.appendChild(el)});
 const btns={};[['create','✚ Create ▾'],['organize','☰ Organize ▾'],['share','⤴ Share & export ▾']].forEach(([k,t])=>{const b=document.createElement('button');b.className='drw';b.textContent=t;b.setAttribute('aria-expanded','false');
  b.onclick=()=>{const on=!D[k].classList.contains('on');Object.entries(D).forEach(([kk,d])=>{d.classList.toggle('on',on&&kk===k);btns[kk].classList.toggle('on',on&&kk===k);btns[kk].setAttribute('aria-expanded',String(on&&kk===k))});store.set('galDrawer',on?k:'')};btns[k]=b;top.appendChild(b)});
 const cg=document.createElement('span');cg.style.cssText='display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap';collage.forEach(el=>{if(take(el))cg.appendChild(el)});D.create.appendChild(cg);
 ['create','organize','share'].forEach(k=>place[k].forEach(v=>{const el=take(v);if(el)D[k].appendChild(el)}));
 const gs=byId('galSlide');if(gs){take(gs);gs.hidden=true;D.create.appendChild(gs)}const kb=byId('galKb');if(kb)kb.textContent='🎬 Slideshow video';
 all.forEach(el=>{if(!used.has(el)&&el.isConnected&&!(el.classList&&el.classList.contains('grow'))){take(el);(el.matches('input[type=file]')?top:D.organize).appendChild(el)}else if(el.classList&&el.classList.contains('grow'))el.remove()});
 bar.innerHTML='';bar.append(top,D.create,D.organize,D.share);const last=store.get('galDrawer','');if(last&&btns[last])btns[last].click()})();
/* ---------- compact editor bar on phones ---------- */
['splitBtn','splitWrap','copyBtn','pasteBtn','bakeBtn','resetBtn','revertBtn','zOut','zoomLbl','zIn','zFit','z100','projSave'].forEach(id=>{const e=$('#'+id);if(e)e.classList.add('mMore')});$$('.topbar .sep').forEach(e=>e.classList.add('mMore'));
$('#moreBtn').onclick=()=>{const tb=$('.topbar'),o=tb.classList.toggle('open');$('#moreBtn').setAttribute('aria-expanded',String(o))};
/* ---------- accessibility: name every icon-only control ---------- */
function a11y(){$$('button,input,select').forEach(el=>{if(el.getAttribute('aria-label'))return;const txt=(el.tagName==='BUTTON'?el.textContent:'').replace(/[^\p{L}\p{N}]+/gu,'');
 if(el.tagName==='BUTTON'&&txt.length>=2)return;const lab=el.title||(el.closest('label')&&el.closest('label').textContent.trim())||(el.closest('.row')&&el.closest('.row').querySelector('label')&&el.closest('.row').querySelector('label').textContent.trim())||el.placeholder||'';if(lab)el.setAttribute('aria-label',lab.slice(0,80))});
 $$('.sw').forEach(s=>s.setAttribute('aria-label',s.title||s.dataset.t));const EM={P:'Program',S:'Shutter priority',M:'Manual',A:'Aperture priority',auto:'Auto'};$$('[data-val]').forEach(x=>{if(x.tagName==='BUTTON'&&!x.getAttribute('aria-label')&&EM[x.dataset.val])x.setAttribute('aria-label',EM[x.dataset.val]+' exposure mode')});$$('button').forEach(x=>{if(x.getAttribute('aria-label')||x.textContent.replace(/[^\p{L}\p{N}]+/gu,'').length>=2)return;const bg=x.style.background||x.style.backgroundColor;if(bg)x.setAttribute('aria-label','Color '+bg);else if(x.dataset.val)x.setAttribute('aria-label',x.dataset.val)});$$('#rail button').forEach(b=>b.setAttribute('aria-label',b.textContent.replace(/^\W+/,'').trim()+' tool'))}
a11y();setTimeout(a11y,1500);
