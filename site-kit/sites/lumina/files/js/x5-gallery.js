'use strict';
/* ===== Lumina v5: Lightbox — ratings, flags, good takes, filters, compare; video trim & slow-motion conform ===== */
{const prevRender=window.renderGallery;window.renderGallery=function(){prevRender();const f=$('#galFilter').value,cards=$$('#galGrid .card');if(cards.length!==G.items.length)return;
 G.items.forEach((it,i)=>{const c=cards[i],m=META[it.id]||{},show=f==='all'||(f==='image'&&it.type==='image')||(f==='video'&&it.type==='video')||(f==='flag'&&m.flag)||(f==='good'&&m.good)||(/^\d$/.test(f)&&(m.rating||0)>=+f);c.style.display=show?'':'none';
  const bar=document.createElement('div');bar.className='row';bar.style.cssText='padding:0 8px 6px;gap:4px;margin:0';
  const stars=document.createElement('span');for(let k=1;k<=5;k++){const s=document.createElement('span');s.textContent=k<=(m.rating||0)?'★':'☆';s.style.cssText='cursor:pointer;color:#f59e0b;font-size:15px';s.title=k+' star'+(k>1?'s':'');s.onclick=()=>{const mm=metaOf(it.id);mm.rating=mm.rating===k?0:k;metaSave();renderGallery()};stars.appendChild(s)}bar.appendChild(stars);
  const fl=document.createElement('button');fl.textContent=m.flag?'⚑ Flagged':'⚐ Flag';fl.style.cssText='font-size:11px;padding:2px 6px';if(m.flag)fl.classList.add('on');fl.onclick=()=>{metaOf(it.id).flag=!m.flag;metaSave();renderGallery()};bar.appendChild(fl);
  if(it.type==='video'){const gd=document.createElement('button');gd.textContent=m.good?'✓ Good take':'Good take?';gd.style.cssText='font-size:11px;padding:2px 6px';if(m.good)gd.classList.add('on');gd.onclick=()=>{metaOf(it.id).good=!m.good;metaSave();renderGallery()};bar.appendChild(gd);
   const tl=document.createElement('button');tl.textContent='✂ Trim / slow-mo';tl.style.cssText='font-size:11px;padding:2px 6px';tl.onclick=()=>openVidTools(it);bar.appendChild(tl)}
  if(m.best){const b=document.createElement('span');b.className='tag';b.style.cssText='left:34px;right:auto;background:#f59e0b';b.textContent='BEST';c.appendChild(b)}
  if(m.clip){const n=document.createElement('div');n.className='muted';n.style.cssText='padding:0 8px 4px;font-size:11px';n.textContent=m.clip;c.appendChild(n)}
  c.appendChild(bar)})}}
$('#galFilter').onchange=()=>renderGallery();
/* compare two */
let cmpIts=[];$('#galCompare').onclick=()=>{cmpIts=G.items.filter(i=>G.sel.has(i.id)&&i.type==='image').slice(0,2);if(cmpIts.length<2){toast('Tick exactly 2 photos to compare');return}$('#cmpA').src=cmpIts[0].url;$('#cmpB').src=cmpIts[1].url;$('#cmpModal').classList.add('on')};
$('#cmpKeepA').onclick=()=>{metaOf(cmpIts[0].id).rating=5;metaSave();toast('Left rated 5★')};$('#cmpKeepB').onclick=()=>{metaOf(cmpIts[1].id).rating=5;metaSave();toast('Right rated 5★')};
$('#cmpClose').onclick=()=>{$('#cmpModal').classList.remove('on');renderGallery()};
/* video tools: trim + speed conform (slow motion from high-fps clips) */
let vmIt=null;const vm=$('#vmVid');
function openVidTools(it){vmIt=it;vm.src=it.url;$('#vmIn').value=0;$('#vmInfo').textContent='';vm.onloadedmetadata=()=>{const d=isFinite(vm.duration)?vm.duration:0;$('#vmOut').value=d?d.toFixed(1):'';$('#vmInfo').textContent=d?`Length ${d.toFixed(1)} s`:''};$('#vidModal').classList.add('on')}
$('#vmSetIn').onclick=()=>{$('#vmIn').value=vm.currentTime.toFixed(1)};$('#vmSetOut').onclick=()=>{$('#vmOut').value=vm.currentTime.toFixed(1)};
$('#vmClose').onclick=()=>{vm.pause();$('#vidModal').classList.remove('on')};
$('#vmGo').onclick=async e=>{if(!vmIt)return;const b=e.target;b.disabled=true;try{const blob=await reencodeVideo(vmIt.url,+$('#vmIn').value||0,+$('#vmOut').value||Infinity,+$('#vmSpeed').value);const keep=VID.clipName;const m=META[vmIt.id];VID.clipName=m&&m.clip?m.clip+'_edit':null;await addShot(blob,'video');VID.clipName=keep;toast('New clip saved to Gallery');$('#vidModal').classList.remove('on')}catch(err){toast('Export failed: '+(err.message||err))}b.disabled=false};
async function reencodeVideo(url,tin,tout,speed){if(!window.MediaRecorder)throw new Error('Video encoding not supported here');const v=document.createElement('video');v.src=url;v.playsInline=true;v.preload='auto';v.crossOrigin='anonymous';
 await new Promise((r,j)=>{v.onloadedmetadata=r;v.onerror=()=>j(new Error('Cannot read this video'))});if(!isFinite(v.duration)){v.currentTime=1e6;await new Promise(r=>v.ontimeupdate=r);}
 const end=Math.min(tout,isFinite(v.duration)?v.duration:tout);if(!(end>tin))throw new Error('Out point must be after in point');
 const W=v.videoWidth-v.videoWidth%2,H=v.videoHeight-v.videoHeight%2,cv=mk(W,H),x=cv.getContext('2d'),ac=new(window.AudioContext||window.webkitAudioContext)(),src=ac.createMediaElementSource(v),dst=ac.createMediaStreamDestination();src.connect(dst);
 v.currentTime=tin;await new Promise(r=>v.onseeked=r);v.playbackRate=speed;v.preservesPitch=speed>=.5;const st=new MediaStream([...cv.captureStream(30).getVideoTracks(),...dst.stream.getAudioTracks()]),mt=pickMime(),ch=[],rec=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:10e6}:{});
 rec.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};const done=new Promise(r=>rec.onstop=r);let raf=0;const draw=()=>{x.drawImage(v,0,0,W,H);$('#vmInfo').textContent=`Exporting… ${Math.round((v.currentTime-tin)/(end-tin)*100)}%`;if(v.currentTime>=end||v.ended){rec.state!=='inactive'&&rec.stop();v.pause();return}raf=requestAnimationFrame(draw)};
 rec.start(500);await v.play();draw();await done;cancelAnimationFrame(raf);st.getTracks().forEach(t=>t.stop());ac.close().catch(()=>{});return new Blob(ch,{type:(rec.mimeType||mt||'video/webm').split(';')[0]})}
