/* ================= gallery + storage ================= */
const DB={db:null,open(){return new Promise(res=>{try{const r=indexedDB.open('lumina',1);r.onupgradeneeded=()=>r.result.createObjectStore('shots',{keyPath:'id'});r.onsuccess=()=>{this.db=r.result;res()};r.onerror=()=>res()}catch(e){res()}})},
 put(o){try{this.db&&this.db.transaction('shots','readwrite').objectStore('shots').put(o)}catch(e){}},del(id){try{this.db&&this.db.transaction('shots','readwrite').objectStore('shots').delete(id)}catch(e){}},
 all(){return new Promise(res=>{if(!this.db)return res([]);try{const q=this.db.transaction('shots').objectStore('shots').getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])}catch(e){res([])}})}};
const G={items:[],sel:new Set()};
async function addShot(blob,type){const it={id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),blob,type,date:Date.now()};it.url=URL.createObjectURL(blob);G.items.unshift(it);DB.put({id:it.id,blob,type,date:it.date});setLastThumb();if(VIEW==='gal')renderGallery();else updCount();return it}
function updCount(){$('#galCount').textContent=`${G.items.length} item${G.items.length===1?'':'s'}`}
function setLastThumb(){const it=G.items.find(i=>i.type==='image');if(it)$('#lastThumb').src=it.url}
function delShot(id){const i=G.items.findIndex(x=>x.id===id);if(i<0)return;URL.revokeObjectURL(G.items[i].url);G.items.splice(i,1);G.sel.delete(id);DB.del(id);renderGallery();setLastThumb()}
function renderGallery(){const g=$('#galGrid');g.innerHTML='';updCount();if(!G.items.length){g.innerHTML='<p class="muted">No photos yet. Take some with the camera, import photos, or save edits here.</p>';return}
 G.items.forEach(it=>{const c=document.createElement('div');c.className='card'+(G.sel.has(it.id)?' sel':'');const d=new Date(it.date);
  c.innerHTML=(it.type==='video'?`<video src="${it.url}" controls playsinline preload="metadata"></video><span class="tag">VIDEO</span>`:`<img src="${it.url}" loading="lazy" alt=""><input type="checkbox" class="ck" ${G.sel.has(it.id)?'checked':''}>`)+
  `<div class="acts">${it.type==='image'?'<button data-a="edit">Edit</button>':''}<button data-a="dl">Download</button><button data-a="del" class="dan">Delete</button></div><div class="muted" style="padding:0 8px 6px;font-size:11px">${d.toLocaleString()}</div>`;
  c.querySelector('[data-a=dl]').onclick=()=>download(it.blob,`lumina-${d.toISOString().slice(0,19).replace(/[:T]/g,'-')}.${extOf(it.blob.type)}`);
  c.querySelector('[data-a=del]').onclick=()=>delShot(it.id);
  if(it.type==='image'){c.querySelector('[data-a=edit]').onclick=()=>loadSource(it.url,'photo-'+d.toISOString().slice(0,10));c.querySelector('img').onclick=()=>loadSource(it.url,'photo');
   c.querySelector('.ck').onchange=e=>{e.target.checked?G.sel.add(it.id):G.sel.delete(it.id);c.classList.toggle('sel',e.target.checked)}}
  g.appendChild(c)})}
$('#lastThumb').onclick=()=>setView('gal');
$('#galImport').onclick=()=>$('#galFile').click();
async function importFiles(fs){for(const f of fs){if(f.type.startsWith('image/'))await addShot(f,'image');else if(f.type.startsWith('video/'))await addShot(f,'video')}renderGallery();toast(`Imported ${fs.length} file(s)`)}
$('#galFile').onchange=e=>{importFiles([...e.target.files]);e.target.value=''};
$('#galSelAll').onclick=()=>{const imgs=G.items.filter(i=>i.type==='image');if(G.sel.size===imgs.length)G.sel.clear();else imgs.forEach(i=>G.sel.add(i.id));renderGallery()};
$('#galDelSel').onclick=e=>{const b=e.target;if(!G.sel.size){toast('Select photos first');return}
 if(!b.dataset.arm){b.dataset.arm=1;b.textContent=`Click again to delete ${G.sel.size}`;clearTimeout(b._t);b._t=setTimeout(()=>{delete b.dataset.arm;b.textContent='Delete selected'},3500);return}
 delete b.dataset.arm;b.textContent='Delete selected';[...G.sel].forEach(id=>delShot(id));toast('Deleted')};
const LAYOUTS={'2h':[[0,0,.5,1],[.5,0,.5,1]],'2v':[[0,0,1,.5],[0,.5,1,.5]],'3a':[[0,0,.5,1],[.5,0,.5,.5],[.5,.5,.5,.5]],'3h':[[0,0,1/3,1],[1/3,0,1/3,1],[2/3,0,1/3,1]],
 '4':[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]],'5':[[0,0,.6,.6],[.6,0,.4,.3],[.6,.3,.4,.3],[0,.6,.3,.4],[.3,.6,.7,.4]],
 '6':[0,1,2].flatMap(c=>[0,1].map(r=>[c/3,r/2,1/3,.5])),'9':[0,1,2].flatMap(c=>[0,1,2].map(r=>[c/3,r/3,1/3,1/3]))};
$('#colMake').onclick=async()=>{const ids=G.items.filter(i=>G.sel.has(i.id)&&i.type==='image');if(ids.length<2){toast('Tick at least 2 photos to make a collage');return}
 const L=LAYOUTS[$('#colLayout').value],ar=+$('#colRatio').value,W=ar>=1?2400:Math.round(2400*ar),H=ar>=1?Math.round(2400/ar):2400,gap=+$('#colGap').value/1000*W*1.5,rad=+$('#colRad').value/100;
 const imgs=await Promise.all(ids.map(i=>loadImg(i.url)));const c=mk(W,H),x=c.getContext('2d');x.fillStyle=$('#colBg').value;x.fillRect(0,0,W,H);
 L.forEach((cell,i)=>{const im=imgs[i%imgs.length],cx=gap+cell[0]*(W-gap),cy=gap+cell[1]*(H-gap),cw=cell[2]*(W-gap)-gap,ch=cell[3]*(H-gap)-gap;if(cw<=0||ch<=0)return;
  const s=Math.max(cw/im.naturalWidth,ch/im.naturalHeight),dw=im.naturalWidth*s,dh=im.naturalHeight*s;x.save();rrPath(x,cx,cy,cw,ch,rad*Math.min(cw,ch)/2);x.clip();x.drawImage(im,cx+(cw-dw)/2,cy+(ch-dh)/2,dw,dh);x.restore()});
 const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.94));await addShot(b,'image');loadSource(URL.createObjectURL(b),'collage');toast('Collage created and saved to Gallery')};

