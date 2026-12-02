'use strict';
/* ===== Lumina v2: gallery — slow-motion playback, slideshow video, GIF maker, batch edits ===== */
function extOf(t){return t.includes('png')?'png':t.includes('webp')?'webp':t.includes('gif')?'gif':t.includes('mp4')?'mp4':t.includes('webm')?'webm':'jpg'}
function renderGallery(){const g=$('#galGrid');g.innerHTML='';updCount();if(!G.items.length){g.innerHTML='<p class="muted">No photos yet. Take some with the camera, import photos, or save edits here.</p>';return}
 G.items.forEach(it=>{const c=document.createElement('div');c.className='card'+(G.sel.has(it.id)?' sel':'');const d=new Date(it.date),gif=it.blob.type==='image/gif';
  c.innerHTML=(it.type==='video'?`<video src="${it.url}" controls playsinline preload="metadata" loop></video><span class="tag">VIDEO</span>`:`<img src="${it.url}" loading="lazy" alt="">${gif?'<span class="tag">GIF</span>':''}`)+
  `<input type="checkbox" class="ck" ${G.sel.has(it.id)?'checked':''}><div class="acts">${it.type==='image'?'<button data-a="edit">Edit</button>':'<select data-a="speed" title="Playback speed"><option value="0.25">0.25× slow-mo</option><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>'}<button data-a="dl">Download</button><button data-a="del" class="dan">Delete</button></div><div class="muted" style="padding:0 8px 6px;font-size:11px">${d.toLocaleString()} · ${(it.blob.size/1048576).toFixed(1)} MB</div>`;
  c.querySelector('[data-a=dl]').onclick=()=>download(it.blob,nameFor(it));
  c.querySelector('[data-a=del]').onclick=()=>delShot(it.id);
  c.querySelector('.ck').onchange=e=>{e.target.checked?G.sel.add(it.id):G.sel.delete(it.id);c.classList.toggle('sel',e.target.checked)};
  if(it.type==='image'){c.querySelector('[data-a=edit]').onclick=()=>loadSource(it.url,'photo-'+d.toISOString().slice(0,10));c.querySelector('img').onclick=()=>loadSource(it.url,'photo')}
  else{const v=c.querySelector('video');c.querySelector('[data-a=speed]').onchange=e=>{v.playbackRate=+e.target.value;v.play().catch(()=>{})}}
  g.appendChild(c)})}
async function importFiles(fs){let n=0;for(const f of fs){try{if(f.type.startsWith('video/')){await addShot(f,'video');n++}else if(f.type.startsWith('image/')||/\.(heic|heif)$/i.test(f.name)){await addShot(await toDecodable(f),'image');n++}}catch(e){}}renderGallery();toast(`Imported ${n} file(s)`)}
const selImages=()=>G.items.filter(i=>G.sel.has(i.id)&&i.type==='image');
function fitInto(x,im,W,H,blurBg){const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(blurBg){const s=Math.max(W/iw,H/ih);x.save();x.filter='blur(24px) brightness(.7)';x.drawImage(im,(W-iw*s)/2,(H-ih*s)/2,iw*s,ih*s);x.restore()}
 const s=Math.min(W/iw,H/ih);x.drawImage(im,(W-iw*s)/2,(H-ih*s)/2,iw*s,ih*s)}
$('#galSlide').onclick=async e=>{const its=selImages();if(its.length<2){toast('Tick at least 2 photos for a slideshow');return}const b=e.target;b.disabled=true;
 try{const ar=+$('#colRatio').value,W=ar>=1?1920:Math.round(1920*ar),H=ar>=1?Math.round(1920/ar):1920,ims=await Promise.all(its.map(i=>loadImg(i.url))),fps=30,hold=2.4,fade=.6,per=Math.round((hold+fade)*fps);
  const slides=ims.map(im=>{const c=mk(W,H),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W,H);fitInto(x,im,W,H,true);return c});const cv=mk(W,H),x=cv.getContext('2d');
  toast(`Rendering slideshow… (${(slides.length*per/fps).toFixed(0)} s)`,slides.length*per/fps*1000);
  const blob=await recordCanvas(cv,slides.length*per,fps,i=>{const k=Math.floor(i/per),t=(i%per)/fps,a=slides[k],nb=slides[(k+1)%slides.length],z=1+.06*(i%per)/per;
   x.save();x.translate(W/2,H/2);x.scale(z,z);x.drawImage(a,-W/2,-H/2);x.restore();if(t>hold&&k<slides.length-1){x.globalAlpha=(t-hold)/fade;x.drawImage(nb,0,0);x.globalAlpha=1}});
  await addShot(blob,'video');toast('Slideshow video saved to Gallery')}catch(err){toast(err.message||'Could not create video')}b.disabled=false};
$('#galGif').onclick=async()=>{const its=selImages();if(its.length<2){toast('Tick at least 2 photos for a GIF');return}toast('Encoding GIF…');const ar=+$('#colRatio').value,W=ar>=1?720:Math.round(720*ar),H=ar>=1?Math.round(720/ar):720;
 const ims=await Promise.all(its.map(i=>loadImg(i.url))),fr=ims.map(im=>{const c=mk(W,H),x=c.getContext('2d');x.fillStyle=$('#colBg').value;x.fillRect(0,0,W,H);fitInto(x,im,W,H,false);return c});
 const b=canvasesToGif(fr,900,720);await addShot(b,'image');toast('Animated GIF saved')};
$('#galBatch').onclick=async e=>{const its=selImages();if(!its.length){toast('Tick photos to apply your current editor settings to');return}const S=E.base?settings():(E.clip||store.get('clipSettings',null));if(!S){toast('Edit a photo first (or Copy edits)');return}
 const b=e.target;b.disabled=true;let n=0;for(const it of its){try{const im=await loadImg(it.url),c=mk(im.naturalWidth,im.naturalHeight);c.getContext('2d').drawImage(im,0,0);
  let o=withSettings(S,()=>processImage(c,combined(),buildLUT(),E.fx));if(E.lut3&&E.lut3Amt){o=o===c?cloneC(o):o;apply3D(o,E.lut3,E.lut3Amt/100)}const bl=await new Promise(r=>o.toBlob(r,'image/jpeg',.94));await addShot(bl,'image');n++;toast(`Batch: ${n}/${its.length}`)}catch(err){}}
 b.disabled=false;toast(`Applied your edits to ${n} photo(s) — saved as new copies`)};
