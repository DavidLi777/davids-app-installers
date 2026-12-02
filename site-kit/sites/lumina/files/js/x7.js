'use strict';
/* ===== Lumina v7: analog needle meter, dolly zoom, auto perspective (APC), private lightbox (AES-GCM), intervalometer (photos), export zip, save to folder ===== */
/* analog exposure meter */
let needleV=0;setInterval(()=>{const c=$('#needleCv');if(!$('#needleOn').checked||!C.on||VIEW!=='cam'){c.style.display='none';return}c.style.display='block';const t=clamp(PRO.evOff||0,-3,3);needleV+=(t-needleV)*.25;
 const x=c.getContext('2d'),W=c.width,H=c.height,cx=W/2,cy=H-14,R=H-30;x.clearRect(0,0,W,H);x.fillStyle='rgba(0,0,0,.55)';x.beginPath();x.arc(cx,cy,R+18,Math.PI,0);x.lineTo(cx+R+18,cy+8);x.lineTo(cx-R-18,cy+8);x.fill();
 x.strokeStyle='#e5e7eb';x.fillStyle='#e5e7eb';x.font='600 15px system-ui';x.textAlign='center';for(let e=-3;e<=3;e+=.5){const a=Math.PI+(e+3)/6*Math.PI,r1=R,r2=R-(e%1===0?14:7);x.lineWidth=e===0?3:1.5;x.beginPath();x.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);x.lineTo(cx+Math.cos(a)*r2,cy+Math.sin(a)*r2);x.stroke();
  if(e%1===0)x.fillText(e>0?'+'+e:String(e),cx+Math.cos(a)*(R-28),cy+Math.sin(a)*(R-28)+5)}
 const a=Math.PI+(needleV+3)/6*Math.PI;x.strokeStyle=Math.abs(needleV)<.35?'#22c55e':'#f97316';x.lineWidth=3;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*(R+6),cy+Math.sin(a)*(R+6));x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(cx,cy,5,0,7);x.fill()},80);
/* dolly zoom: smooth zoom ramp to pair with moving the camera */
$('#dollyGo').onclick=()=>{if(!C.on){toast('Start the camera first');return}const c=pcaps(),tr=ptrack(),hw=c.zoom&&psets().zoom,z0=hw?psets().zoom:C.dz,z1=hw?Math.min(c.zoom.max,z0*2):Math.min(8,z0*2),dur=clamp(+$('#pullDur').value,.5,30)*1000,t0=performance.now();let last=0;
 if(!C.rec)toast('Tip: start recording, then walk toward the subject while the zoom pulls back');
 const step=now=>{let t=clamp((now-t0)/dur,0,1);t=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;const z=z1+(z0-z1)*t;if(hw){if(now-last>50){tr.applyConstraints({advanced:[{zoom:z}]}).catch(()=>{});last=now}}else{C.dz=z;applyVideoTransform()}$('#pullInfo').textContent=`Dolly zoom ${z.toFixed(2)}×`;if(t<1)requestAnimationFrame(step)};
 if(hw)tr.applyConstraints({advanced:[{zoom:z1}]}).catch(()=>{});else{C.dz=z1;applyVideoTransform()}requestAnimationFrame(step)};
/* auto perspective correction */
function detectUpright(c){const s=scaled(c,640),W=s.width,H=s.height,d=ctx2(s).getImageData(0,0,W,H).data,g=new Float32Array(W*H);for(let p=0;p<W*H;p++)g[p]=.299*d[p*4]+.587*d[p*4+1]+.114*d[p*4+2];
 let Sw=0,Sx=0,Sy=0,Sxx=0,Sxy=0,n=0;for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const p=y*W+x,gx=(g[p-W+1]+2*g[p+1]+g[p+W+1])-(g[p-W-1]+2*g[p-1]+g[p+W-1]),gy=(g[p+W-1]+2*g[p+W]+g[p+W+1])-(g[p-W-1]+2*g[p-W]+g[p-W+1]),m=Math.hypot(gx,gy);
  if(m<90||Math.abs(gx)<Math.abs(gy)*2.75)continue;const a=Math.atan(gy/gx),xn=x/W-.5,w=m;Sw+=w;Sx+=w*xn;Sy+=w*a;Sxx+=w*xn*xn;Sxy+=w*xn*a;n++}
 if(n<W*1.5)return null;const den=Sw*Sxx-Sx*Sx;const b=den?(Sw*Sxy-Sx*Sy)/den:0,a=(Sy-b*Sx)/Sw;return{v:clamp(Math.round(-b*100/(.35*W/H)),-100,100),rot:clamp(+(-a*180/Math.PI).toFixed(1),-15,15),n}}
$('#autoUpright').onclick=()=>{if(!E.base){toast('Open a photo first');return}const r=detectUpright(E.base);if(!r){$('#uprightInfo').textContent='Not enough straight vertical lines found.';return}
 E.geo.v=r.v;E.geo.rot=r.rot;refreshGeoUI();scheduleRender();pushHist('Auto perspective');$('#uprightInfo').textContent=`Vertical ${r.v}, rotate ${r.rot}° — fine-tune with the sliders, then Apply.`};
{const prevFin=window.finalizeShot;window.finalizeShot=async function(c,open){if($('#outAPC').checked){const r=detectUpright(c);if(r&&(Math.abs(r.v)>2||Math.abs(r.rot)>.3))c=geoWarp(c,{v:r.v,h:0,dist:0,rot:r.rot,scale:0})}return prevFin(c,open)}}
/* save copies to a folder on this device (File System Access API) */
const FS={dir:null};$('#fsPick').onclick=async()=>{if(!window.showDirectoryPicker){toast('Saving to a folder needs Chrome or Edge on a computer (or a self-hosted copy)');return}try{FS.dir=await showDirectoryPicker({mode:'readwrite'});$('#fsName').textContent='→ '+FS.dir.name;toast('New photos and videos will also be saved to “'+FS.dir.name+'”')}catch(e){if(e.name!=='AbortError')toast('Folder access is not available here')}};
async function writeToFolder(blob,name){if(!FS.dir)return false;try{const fh=await FS.dir.getFileHandle(name,{create:true}),w=await fh.createWritable();await w.write(blob);await w.close();return true}catch(e){toast('Could not write to the folder: '+(e.message||e));FS.dir=null;$('#fsName').textContent='';return false}}
{const prevAdd=window.addShot;window.addShot=async function(blob,type){const it=await prevAdd(blob,type);if(FS.dir&&!it.priv)writeToFolder(blob,nameFor(it));return it}}
/* intervalometer: photos, up to 50,000 */
const IV={t:0,n:0,total:0};
async function ivShot(){if(!C.on){ivStop();return}const c=grabFrame();if(!c)return;IV.n++;$('#camBadge').textContent=`● Interval ${IV.n}/${IV.total}`;
 if($('#ivFolderOnly').checked&&FS.dir){const b=await new Promise(r=>c.toBlob(r,'image/jpeg',+$('#outQ').value/100));await writeToFolder(b,nameFor({date:Date.now(),n:IV.n},'jpg'))}else await finalizeShot(c,false);shutterSound();if(IV.n>=IV.total)ivStop()}
function ivStop(){clearInterval(IV.t);IV.t=0;$('#shutter').classList.remove('rec');$('#camBadge').style.display='none';toast(`Intervalometer finished: ${IV.n} photos`)}
{const prevShoot=window.shoot;window.shoot=async function(){if(C.mode!=='interval')return prevShoot();if(!C.on){await camStart();if(!C.on)return}if(IV.t){ivStop();return}
 IV.n=0;IV.total=clamp(+$('#ivCount').value,1,50000);if($('#ivFolderOnly').checked&&!FS.dir){toast('Choose a folder first (Output → Save copies to a folder)');return}$('#camBadge').style.display='block';$('#shutter').classList.add('rec');ivShot();IV.t=setInterval(ivShot,Math.max(500,+$('#ivSec').value*1000));toast('Intervalometer started — tap again to stop')}}
Object.assign(MODEHINT,{interval:'Photo every N seconds'});
/* export selected as a ZIP: resize, convert, strip metadata/geotags */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function makeZip(files){const parts=[],cen=[];let off=0;const enc=new TextEncoder();
 for(const f of files){const nm=enc.encode(f.name),crc=crc32(f.data),h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(8,0,true);h.setUint32(14,crc,true);h.setUint32(18,f.data.length,true);h.setUint32(22,f.data.length,true);h.setUint16(26,nm.length,true);
  parts.push(new Uint8Array(h.buffer),nm,f.data);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint32(16,crc,true);c.setUint32(20,f.data.length,true);c.setUint32(24,f.data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);cen.push(new Uint8Array(c.buffer),nm);off+=30+nm.length+f.data.length}
 const cs=cen.reduce((s,a)=>s+a.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:'application/zip'})}
$('#exSel').onclick=async e=>{const its=G.items.filter(i=>G.sel.has(i.id));if(!its.length){toast('Tick photos or videos to export');return}const b=e.target;b.disabled=true;const fmt=$('#exSelFmt').value,mx=+$('#exSelMax').value,files=[],used=new Set();
 try{for(const it of its){let blob=it.blob,ext=extOf(blob.type);if(it.type==='image'&&blob.type!=='image/gif'){const im=await loadImg(it.url);let c=mk(im.naturalWidth,im.naturalHeight);c.getContext('2d').drawImage(im,0,0);if(mx&&Math.max(c.width,c.height)>mx){const s=mx/Math.max(c.width,c.height);c=resizeTo(c,Math.round(c.width*s),Math.round(c.height*s))}
   if(fmt==='image/jpeg'){const w=mk(c.width,c.height),x=w.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w.width,w.height);x.drawImage(c,0,0);c=w}blob=await new Promise(r=>c.toBlob(r,fmt,.92));ext=extOf(fmt)}
  let name=nameFor(it,ext),k=1;while(used.has(name))name=name.replace(/(\.\w+)$/,`_${k++}$1`);used.add(name);files.push({name,data:new Uint8Array(await blob.arrayBuffer())});toast(`Preparing ${files.length}/${its.length}…`)}
  await download(makeZip(files),`lumina-export-${new Date().toISOString().slice(0,10)}.zip`);toast(`Exported ${files.length} file(s) — metadata and location removed`)}catch(err){toast('Export failed: '+(err.message||err))}b.disabled=false};
/* private lightbox: PIN-protected, AES-GCM encrypted on this device */
const PRIV={key:null};const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function pinKey(pin){let salt=localStorage.getItem('privSalt');if(!salt){salt=b64(crypto.getRandomValues(new Uint8Array(16)));localStorage.setItem('privSalt',salt)}
 const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:ub64(salt),iterations:250000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function unlockKey(){const pin=$('#pinIn').value;if(!crypto.subtle){toast('Private Lightbox needs a secure (https) page');return null}if(pin.length<4){toast('Enter a PIN of at least 4 characters');return null}
 const key=await pinKey(pin),chk=localStorage.getItem('privCheck');if(!chk){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode('lumina-ok'));localStorage.setItem('privCheck',b64(iv)+'.'+b64(ct));toast('Private Lightbox PIN set — don’t forget it: it can’t be recovered');return key}
 try{const[iv,ct]=chk.split('.');await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(iv)},key,ub64(ct));return key}catch(e){toast('Wrong PIN');return null}}
$('#privMove').onclick=async()=>{const its=G.items.filter(i=>G.sel.has(i.id)&&!i.priv);if(!its.length){toast('Tick items to move into Private');return}const key=await unlockKey();if(!key)return;$('#pinIn').value='';
 for(const it of its){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,await it.blob.arrayBuffer()),row={id:it.id,enc:true,iv:b64(iv),ct,mime:it.blob.type,type:it.type,date:it.date};delShot(it.id);await sleep(30);DB.put(row)}
 G.sel.clear();renderGallery();toast(`${its.length} item(s) encrypted into the Private Lightbox`)};
$('#privUnlock').onclick=async()=>{const key=await unlockKey();if(!key)return;$('#pinIn').value='';PRIV.key=key;const rows=(await DB.all()).filter(r=>r.enc);let n=0;
 for(const r of rows){if(G.items.some(i=>i.id===r.id))continue;try{const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(r.iv)},key,r.ct),blob=new Blob([pt],{type:r.mime});G.items.push({id:r.id,blob,type:r.type,date:r.date,url:URL.createObjectURL(blob),priv:true});n++}catch(e){}}
 G.items.sort((a,b)=>b.date-a.date);$('#privLock').style.display='';renderGallery();toast(`Private Lightbox unlocked: ${n} item(s)`)};
$('#privLock').onclick=()=>{G.items=G.items.filter(i=>{if(i.priv){URL.revokeObjectURL(i.url);return false}return true});PRIV.key=null;$('#privLock').style.display='none';renderGallery();toast('Private Lightbox locked')};
{const prevR=window.renderGallery;window.renderGallery=function(){prevR();const cards=$$('#galGrid .card');if(cards.length!==G.items.length)return;G.items.forEach((it,i)=>{if(!it.priv)return;const t=document.createElement('span');t.className='tag';t.style.cssText='top:34px;background:#7c3aed';t.textContent='🔒 PRIVATE';cards[i].appendChild(t)})}}
