'use strict';
/* ===== Lumina v13: pro export (presets, long-edge sizing, output sharpening, TIFF, embedded EXIF/XMP metadata), title/caption/keywords/credits,
   re-editable gallery photos, custom & installed fonts, touch pinch-zoom in the editor ===== */
/* ---------- metadata (title, caption, keywords, credits, rating) ---------- */
const META0=()=>({title:'',caption:'',kw:'',by:store.get('mdBy',''),copy:store.get('mdCopy',''),rating:0});
E.meta=META0();
function refreshMeta(){const m=E.meta;$('#mdTitle').value=m.title;$('#mdCaption').value=m.caption;$('#mdKw').value=m.kw;$('#mdBy').value=m.by;$('#mdCopy').value=m.copy;$$('#mdRate button').forEach(b=>b.classList.toggle('on',+b.dataset.r===m.rating))}
[['mdTitle','title'],['mdCaption','caption'],['mdKw','kw'],['mdBy','by'],['mdCopy','copy']].forEach(([id,k])=>{const el=$('#'+id);el.addEventListener('input',()=>{E.meta[k]=el.value;if(k==='by'||k==='copy')store.set(k==='by'?'mdBy':'mdCopy',el.value)});el.addEventListener('change',()=>pushHist('Metadata'))});
$('#mdRate').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;E.meta.rating=+b.dataset.r;refreshMeta();pushHist('Rating')});
{const pS=window.snap;window.snap=function(){const s=pS();s.meta={...E.meta};return s}}
{const pR=window.restore;window.restore=function(s){E.meta=s.meta?{...META0(),...s.meta}:E.meta;refreshMeta();return pR(s)}}
{const pL=window.loadCanvas;window.loadCanvas=function(...a){E.meta=META0();refreshMeta();return pL(...a)}}
refreshMeta();
const metaHas=m=>!!(m&&(m.title||m.caption||m.kw||m.by||m.copy||m.rating));
/* EXIF (little-endian) + XMP builders */
const u8cat=a=>{const n=a.reduce((s,x)=>s+x.length,0),o=new Uint8Array(n);let p=0;a.forEach(x=>{o.set(x,p);p+=x.length});return o};
const utf8=s=>new TextEncoder().encode(s);
function exifTIFF(m){const ent=[],z=s=>u8cat([utf8(s),new Uint8Array([0])]),ucs=s=>{const a=new Uint8Array(s.length*2+2);for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a[i*2]=c&255;a[i*2+1]=c>>8}return a};
 const desc=m.caption||m.title;if(desc)ent.push([0x010E,2,z(desc)]);ent.push([0x0131,2,z('Lumina')]);if(m.by)ent.push([0x013B,2,z(m.by)]);if(m.rating)ent.push([0x4746,3,m.rating]);if(m.copy)ent.push([0x8298,2,z(m.copy)]);
 if(m.title)ent.push([0x9C9B,1,ucs(m.title)]);if(m.caption)ent.push([0x9C9C,1,ucs(m.caption)]);const kws=kwList(m.kw);if(kws.length)ent.push([0x9C9E,1,ucs(kws.join('; '))]);if(m.by)ent.push([0x9C9D,1,ucs(m.by)]);
 ent.sort((a,b)=>a[0]-b[0]);const n=ent.length,head=8,ifdLen=2+n*12+4;let dOff=head+ifdLen;const blobs=[],ifd=new DataView(new ArrayBuffer(ifdLen));ifd.setUint16(0,n,true);
 ent.forEach(([tag,type,val],i)=>{const o=2+i*12;ifd.setUint16(o,tag,true);ifd.setUint16(o+2,type,true);if(type===3){ifd.setUint32(o+4,1,true);ifd.setUint16(o+8,val,true);return}
  ifd.setUint32(o+4,val.length,true);if(val.length<=4){for(let k=0;k<val.length;k++)ifd.setUint8(o+8+k,val[k])}else{ifd.setUint32(o+8,dOff,true);blobs.push(val);dOff+=val.length;if(val.length&1){blobs.push(new Uint8Array(1));dOff++}}});
 const hd=new Uint8Array([0x49,0x49,0x2A,0,8,0,0,0]);return u8cat([hd,new Uint8Array(ifd.buffer),...blobs])}
const kwList=s=>String(s||'').split(/[,;]+/).map(t=>t.trim()).filter(Boolean);
const xesc=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
function xmpPacket(m){const alt=v=>`<rdf:Alt><rdf:li xml:lang="x-default">${xesc(v)}</rdf:li></rdf:Alt>`;
 return `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmp:CreatorTool="Lumina"${m.rating?` xmp:Rating="${m.rating}"`:''}>`+
 (m.title?`<dc:title>${alt(m.title)}</dc:title>`:'')+(m.caption?`<dc:description>${alt(m.caption)}</dc:description>`:'')+(m.by?`<dc:creator><rdf:Seq><rdf:li>${xesc(m.by)}</rdf:li></rdf:Seq></dc:creator>`:'')+(m.copy?`<dc:rights>${alt(m.copy)}</dc:rights>`:'')+
 (kwList(m.kw).length?`<dc:subject><rdf:Bag>${kwList(m.kw).map(k=>`<rdf:li>${xesc(k)}</rdf:li>`).join('')}</rdf:Bag></dc:subject>`:'')+`</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`}
const jseg=(marker,body)=>{const h=new Uint8Array(4);h[0]=0xFF;h[1]=marker;h[2]=(body.length+2)>>8;h[3]=(body.length+2)&255;return u8cat([h,body])};
async function jpegWithMeta(blob,m){const b=new Uint8Array(await blob.arrayBuffer());if(b[0]!==0xFF||b[1]!==0xD8)return blob;let p=2;if(b[2]===0xFF&&b[3]===0xE0)p=4+(b[4]<<8|b[5]);
 const ex=jseg(0xE1,u8cat([utf8('Exif'),new Uint8Array([0,0]),exifTIFF(m)])),xm=jseg(0xE1,u8cat([utf8('http://ns.adobe.com/xap/1.0/\0'),utf8(xmpPacket(m))]));
 return new Blob([b.subarray(0,p),ex,xm,b.subarray(p)],{type:'image/jpeg'})}
async function pngWithMeta(blob,m){const b=new Uint8Array(await blob.arrayBuffer()),iend=b.length-12;if(iend<8)return blob;const data=u8cat([utf8('XML:com.adobe.xmp'),new Uint8Array([0,0,0,0,0]),utf8(xmpPacket(m))]),ty=utf8('iTXt');
 const len=new Uint8Array(4);new DataView(len.buffer).setUint32(0,data.length);const crc=new Uint8Array(4);new DataView(crc.buffer).setUint32(0,crc32(u8cat([ty,data]))>>>0);
 return new Blob([b.subarray(0,iend),len,ty,data,crc,b.subarray(iend)],{type:'image/png'})}
/* ---------- export: presets, sizing, output sharpening, TIFF, metadata ---------- */
function hqResize(c,w,h){if(w>=c.width||h>=c.height)return resizeTo(c,w,h);let s=c;while(s.width/2>=w&&s.height/2>=h){const t=mk(Math.round(s.width/2),Math.round(s.height/2)),x=ctx2(t);x.imageSmoothingQuality='high';x.drawImage(s,0,0,t.width,t.height);s=t}
 const o=mk(w,h),x=ctx2(o);x.imageSmoothingQuality='high';x.drawImage(s,0,0,w,h);return o}
function outSharpen(c,mode){if(mode==='none')return c;const P={screen:[.6,.55],matte:[1.3,1.0],glossy:[1.0,.7]}[mode],r=P[0]*Math.max(.6,Math.max(c.width,c.height)/2400),a=P[1];
 const b=mk(c.width,c.height),bx=ctx2(b);bx.filter=`blur(${r}px)`;bx.drawImage(c,0,0);bx.filter='none';const o=cloneC(c),ox=ctx2(o),id=ox.getImageData(0,0,o.width,o.height),d=id.data,bd=bx.getImageData(0,0,o.width,o.height).data;
 for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++){const diff=d[i+k]-bd[i+k];if(Math.abs(diff)>2)d[i+k]=d[i+k]+a*diff}ox.putImageData(id,0,0);return o}
function outDims(){if(!E.base)return[0,0];const W=E.base.width,H=E.base.height,m=$('#exSizeMode').value,L=Math.max(16,+$('#exLong').value||2048);
 if(m==='long'){const s=L/Math.max(W,H);return[Math.round(W*s),Math.round(H*s)]}if(m==='short'){const s=L/Math.min(W,H);return[Math.round(W*s),Math.round(H*s)]}const s=+$('#exScale').value;return[Math.round(W*s),Math.round(H*s)]}
window.exportBlob=async function(){const fmt=$('#exFmt').value,q=+$('#exQ').value/100,[w,h]=outDims();let c=renderFull();if(w!==c.width||h!==c.height)c=hqResize(c,w,h);c=outSharpen(c,$('#exSharp').value);
 if(fmt==='image/tiff')return encodeTIFF(c);
 if(fmt==='image/jpeg'){const t=mk(c.width,c.height),x=t.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,t.width,t.height);x.drawImage(c,0,0);c=t}
 let b=await new Promise(r=>c.toBlob(r,fmt,q));const m=E.meta;if($('#exMeta').checked&&metaHas(m)){if(b.type==='image/jpeg')b=await jpegWithMeta(b,m);else if(b.type==='image/png')b=await pngWithMeta(b,m)}return b};
{const pX=window.extOf;window.extOf=t=>t.includes('tif')?'tif':pX(t)}
window.updExInfo=function(){if(!E.base)return;const [w,h]=outDims(),f=$('#exFmt').value;$('#exInfo').textContent=`Output: ${w} × ${h}px · ${(w*h/1e6).toFixed(1)} MP`+(f==='image/tiff'?` · about ${(w*h*3/1048576).toFixed(0)} MB`:'');
 $('#exQRow').style.display=f==='image/png'||f==='image/tiff'?'none':'block';$('#exLong').style.display=$('#exSizeMode').value==='scale'?'none':'';$('#exScale').closest('.row').style.opacity=$('#exSizeMode').value==='scale'?1:.45};
['exFmt','exScale','exSizeMode','exLong','exSharp'].forEach(id=>$('#'+id).addEventListener('input',()=>{updExInfo();if(id!=='exPreset')$('#exPreset').value='custom'}));
const EXP_BUILTIN={'Web (2048 px, sharpened)':{fmt:'image/jpeg',q:85,mode:'long',long:2048,sharp:'screen'},'Instagram (1080 px)':{fmt:'image/jpeg',q:90,mode:'short',long:1080,sharp:'screen'},'Email (1280 px, small)':{fmt:'image/jpeg',q:75,mode:'long',long:1280,sharp:'screen'},
 '4K screen (3840 px)':{fmt:'image/jpeg',q:92,mode:'long',long:3840,sharp:'screen'},'Print, glossy (full size)':{fmt:'image/jpeg',q:97,mode:'scale',scale:'1',sharp:'glossy'},'Print, matte (TIFF)':{fmt:'image/tiff',q:100,mode:'scale',scale:'1',sharp:'matte'},'Archive (PNG, lossless)':{fmt:'image/png',q:100,mode:'scale',scale:'1',sharp:'none'}};
const expAll=()=>({...EXP_BUILTIN,...store.get('exPresets',{})});
function fillExPresets(sel){const s=$('#exPreset');s.innerHTML='<option value="custom">Custom</option>'+Object.keys(expAll()).map(n=>`<option>${escH(n)}</option>`).join('');s.value=sel||store.get('exPresetLast','custom');if(!s.value)s.value='custom'}
function applyExPreset(n){const p=expAll()[n];if(!p)return;$('#exFmt').value=p.fmt;$('#exQ').value=p.q;$('#exQ').dispatchEvent(new Event('input'));$('#exSizeMode').value=p.mode;if(p.long)$('#exLong').value=p.long;if(p.scale)$('#exScale').value=p.scale;$('#exSharp').value=p.sharp;$('#exPreset').value=n;store.set('exPresetLast',n);updExInfo()}
$('#exPreset').onchange=()=>{const n=$('#exPreset').value;if(n==='custom'){store.set('exPresetLast','custom');return}applyExPreset(n)};
$('#exPresetSave').onclick=()=>{const f=$('#exFmt').selectedOptions[0].textContent.split(' ')[0],md=$('#exSizeMode').value,name=`${f} ${md==='scale'?Math.round(+$('#exScale').value*100)+'%':(md==='long'?'long ':'short ')+$('#exLong').value+'px'}${f==='JPEG'||f==='WebP'?' q'+$('#exQ').value:''}${$('#exSharp').value!=='none'?' + sharpen':''}`;const P=store.get('exPresets',{});P[name]={fmt:$('#exFmt').value,q:+$('#exQ').value,mode:$('#exSizeMode').value,long:+$('#exLong').value,scale:$('#exScale').value,sharp:$('#exSharp').value};store.set('exPresets',P);fillExPresets(name);store.set('exPresetLast',name);toast(`Saved preset “${name}”`)};
$('#exPresetDel').onclick=()=>{const n=$('#exPreset').value,P=store.get('exPresets',{});if(!P[n]){toast(EXP_BUILTIN[n]?'Built-in presets can’t be deleted':'Pick one of your presets first');return}delete P[n];store.set('exPresets',P);fillExPresets('custom');toast('Preset deleted')};
fillExPresets();{const last=store.get('exPresetLast','custom');if(last!=='custom'&&expAll()[last])applyExPreset(last)}
$('#exportBtn').addEventListener('click',()=>setTimeout(()=>{updExInfo();$('#exMeta').closest('label').style.opacity=metaHas(E.meta)?1:.55},0));
/* ---------- re-editable gallery photos ---------- */
const REED=new Set();SDB.open().then(d=>{const q=d.transaction('s').objectStore('s').getAllKeys();q.onsuccess=()=>{q.result.forEach(k=>{if(String(k).startsWith('proj:'))REED.add(String(k).slice(5))});renderGallery()}}).catch(()=>{});
$('#exGal').onclick=e=>withBusy(e.target,async()=>{const b=await exportBlob();const it=await addShot(b,'image');if(it){const m=metaOf(it.id),md=E.meta;if(md.title)m.title=md.title;if(md.caption)m.caption=md.caption;if(md.kw)m.kw=md.kw;if(md.rating)m.rating=md.rating;metaSave();
 if($('#exReedit').checked){try{const z=await buildProject();await SDB.put('proj:'+it.id,z);REED.add(String(it.id))}catch(err){}}}renderGallery();toast($('#exReedit').checked?'Saved to Gallery — re-editable any time':'Saved to Gallery')});
{const pG=window.renderGallery;window.renderGallery=function(...a){const r=pG(...a);const cards=$$('#galGrid .card');G.items.forEach((it,i)=>{const c=cards[i];if(!c||!REED.has(String(it.id)))return;const eb=c.querySelector('[data-a=edit]');if(!eb)return;eb.textContent='Re-edit';eb.title='Opens with all edits, layers and masks still adjustable';
 eb.onclick=async()=>{try{const z=await SDB.get('proj:'+it.id);if(!z)throw new Error('missing');await openProject(await z.arrayBuffer())}catch(err){loadSource(it.url,'photo')}};const t=document.createElement('span');t.textContent='✎';t.title='Re-editable';t.style.cssText='position:absolute;right:6px;top:6px;background:rgba(0,0,0,.6);color:#fff;border-radius:6px;padding:1px 6px;font-size:12px;pointer-events:none';if(getComputedStyle(c).position==='static')c.style.position='relative';c.appendChild(t)});return r}}
/* ---------- fonts: add font files, or use fonts installed on this computer ---------- */
async function addFontBytes(name,buf,save){const ff=new FontFace(name,buf);await ff.load();document.fonts.add(ff);const v=`'${name}'`;const s=$('#txtFont');if(![...s.options].some(o=>o.value===v)){const o=document.createElement('option');o.value=v;o.textContent=name+' (added)';s.appendChild(o)}if(save)await SDB.put('font:'+name,buf).catch(()=>{});return v}
$('#fontUp').onclick=()=>$('#fontIn').click();
$('#fontIn').onchange=async e=>{const fs=[...e.target.files];e.target.value='';let last=null;for(const f of fs){try{last=await addFontBytes(f.name.replace(/\.[^.]+$/,'').replace(/['"]/g,''),await f.arrayBuffer(),true)}catch(err){toast(`Couldn’t read ${f.name}`)}}
 if(last){const s=$('#txtFont');s.value=last;s.dispatchEvent(new Event('change'));s.dispatchEvent(new Event('input'));toast(fs.length>1?`${fs.length} fonts added`:'Font added')}};
SDB.open().then(d=>{const q=d.transaction('s').objectStore('s').getAllKeys();q.onsuccess=async()=>{for(const k of q.result)if(String(k).startsWith('font:')){try{await addFontBytes(String(k).slice(5),await SDB.get(k),false)}catch(e){}}}}).catch(()=>{});
$('#fontLocal').onclick=async()=>{if(!window.queryLocalFonts){toast('This browser can’t list installed fonts (Chrome and Edge on desktop can). Use “Add font file” instead.',4500);return}
 try{const fonts=await queryLocalFonts(),fams=[...new Set(fonts.map(f=>f.family))].sort(),s=$('#txtFont');let g=s.querySelector('optgroup[data-local]');if(!g){g=document.createElement('optgroup');g.label='Installed on this computer';g.dataset.local=1;s.appendChild(g)}
  g.innerHTML=fams.map(f=>`<option value="'${escH(f.replace(/'/g,''))}'">${escH(f)}</option>`).join('');toast(`${fams.length} installed fonts added to the Font list`)}catch(e){toast('Font access was not allowed')}};
/* ---------- touch: pinch to zoom, two fingers to pan ---------- */
(()=>{const P=new Map();let pin=null;const mid=()=>{const v=[...P.values()];return{x:(v[0].x+v[1].x)/2,y:(v[0].y+v[1].y)/2,d:Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y)}};
 area.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!E.base)return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===2){const m=mid(),r=area.getBoundingClientRect();pin={z0:E.scale||1,d0:Math.max(10,m.d),mx:m.x-r.left,my:m.y-r.top,sl:area.scrollLeft,st:area.scrollTop};e.stopPropagation()}},true);
 area.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!pin||P.size<2)return;e.stopPropagation();e.preventDefault();const m=mid(),r=area.getBoundingClientRect(),z=clamp(pin.z0*m.d/pin.d0,.05,8),k=z/pin.z0;
  E.zoom=z;layoutCanvas();drawOverlay();area.scrollLeft=(pin.sl+pin.mx)*k-(m.x-r.left);area.scrollTop=(pin.st+pin.my)*k-(m.y-r.top)},true);
 const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(pin){e.stopPropagation();if(P.size===0)pin=null}};['pointerup','pointercancel'].forEach(t=>area.addEventListener(t,up,true))})();
