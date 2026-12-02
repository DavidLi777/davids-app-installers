'use strict';
/* ===== Lumina v3: HDR, panorama, long exposure, Live Photo, cinematic video ===== */
Object.assign(MODEHINT,{hdr:'Brackets and merges exposures',pano:'Tap, pan slowly, tap again',longexp:'Keep the camera still',live:'Photo + 3 s clip'});
$('#vidCine').onchange=()=>{C.aiFail=false;startLive()};
function avgFrames(fr){const W=fr[0].width,H=fr[0].height,acc=new Float32Array(W*H*4);for(const f of fr){const d=ctx2(f.width===W?f:resizeTo(f,W,H)).getImageData(0,0,W,H).data;for(let i=0;i<d.length;i++)acc[i]+=d[i]}
 const c=mk(W,H),x=ctx2(c),o=x.createImageData(W,H);for(let i=0;i<acc.length;i++)o.data[i]=acc[i]/fr.length;x.putImageData(o,0,0);return c}
async function takeHDR(){const tr=C.stream.getVideoTracks()[0];let caps={},set={};try{caps=tr.getCapabilities?.()||{};set=tr.getSettings?.()||{}}catch(e){}const n=+$('#hdrN').value,str=+$('#hdrStr').value/100,ec=caps.exposureCompensation,fr=[],badge=$('#camBadge');badge.style.display='block';
 try{if(ec&&ec.max>ec.min){const lo=Math.max(ec.min,-2),hi=Math.min(ec.max,2),vals=n===5?[lo,lo/2,0,hi/2,hi]:[lo,0,hi];
   for(let i=0;i<vals.length;i++){badge.textContent=`● HDR ${i+1}/${vals.length}`;await tr.applyConstraints({advanced:[{exposureCompensation:vals[i]}]}).catch(()=>{});await sleep(500);const c=grabFrame();if(c)fr.push(c)}
   await tr.applyConstraints({advanced:[{exposureCompensation:set.exposureCompensation||0}]}).catch(()=>{});shutterSound();if($('#hdrKeep').checked)for(const f of fr)await finalizeShot(f,false);badge.textContent='Merging…';await sleep(30);await finalizeShot(mergeHDR(fr,str),$('#autoEdit').checked);toast(`HDR: ${fr.length} exposures merged`)}
  else{for(let i=0;i<4;i++){badge.textContent=`● HDR ${i+1}/4`;const c=grabFrame();if(c)fr.push(c);await sleep(70)}shutterSound();badge.textContent='Tone mapping…';await sleep(30);
   const r=processImage(avgFrames(fr),{...DEF,shadows:Math.round(60*str),highlights:-Math.round(65*str),clarity:Math.round(40*str),vibrance:Math.round(20*str),whites:-Math.round(10*str),noise:15},null,null);await finalizeShot(r,$('#autoEdit').checked);toast('HDR (single-exposure tone mapping — this camera can’t bracket from the browser)')}}
 finally{badge.style.display='none'}}
async function togglePano(){if(C.pano){clearInterval(C.pano.t);const fr=C.pano.frames;C.pano=null;$('#shutter').classList.remove('rec');$('#camBadge').textContent='Stitching…';
  try{await sleep(30);const r=stitchPanorama(fr);shutterSound();await finalizeShot(r,$('#autoEdit').checked);toast(`Panorama saved (${r.width} × ${r.height})`)}catch(e){toast(e.message||'Panorama failed')}$('#camBadge').style.display='none';return}
 C.pano={frames:[],t:0};const grab=()=>{const c=grabFrame();if(!c||!C.pano)return;C.pano.frames.push(scaled(c,1600));$('#camBadge').style.display='block';$('#camBadge').textContent=`● Panorama · ${C.pano.frames.length} frames — pan slowly →`;if(C.pano.frames.length>=60)togglePano()};
 grab();C.pano.t=setInterval(grab,Math.max(150,+$('#panoI').value));$('#shutter').classList.add('rec')}
async function takeLongExp(){const dur=clamp(+$('#leDur').value,.5,30)*1000,trails=$('#leType').value==='trails',badge=$('#camBadge');badge.style.display='block';let acc=null,mx=null,n=0,W=0,H=0;const t0=performance.now();
 try{while(performance.now()-t0<dur){let c=grabFrame();if(!c)break;c=scaled(c,1920);W=c.width;H=c.height;const d=ctx2(c).getImageData(0,0,W,H).data;
   if(trails){if(!mx)mx=new Uint8ClampedArray(d);else for(let i=0;i<d.length;i++)if(d[i]>mx[i])mx[i]=d[i]}else{if(!acc)acc=new Float32Array(d.length);for(let i=0;i<d.length;i++)acc[i]+=d[i]}n++;
   badge.textContent=`● Long exposure ${((performance.now()-t0)/1000).toFixed(1)} s`;await new Promise(r=>requestAnimationFrame(r))}
  shutterSound();if(!n)return;const c=mk(W,H),x=ctx2(c),o=x.createImageData(W,H);if(trails)o.data.set(mx);else for(let i=0;i<acc.length;i++)o.data[i]=acc[i]/n;x.putImageData(o,0,0);await finalizeShot(c,$('#autoEdit').checked);toast(`Long exposure: ${n} frames blended`)}
 finally{badge.style.display='none'}}
let ringT=0;const RING=[];
function ringOn(on){clearInterval(ringT);RING.length=0;if(!on)return;ringT=setInterval(()=>{if(!C.on||C.mode!=='live')return;const c=grabFrame();if(!c)return;RING.push(scaled(c,960));while(RING.length>23)RING.shift()},66)}
async function takeLive(){const before=RING.slice(),done=await flashFx(),still=grabFrame();done();shutterSound();if(!still)return;const after=[],badge=$('#camBadge');badge.style.display='block';badge.textContent='● Live';
 const t0=performance.now();while(performance.now()-t0<1500){const c=grabFrame();if(c)after.push(withPreset(scaled(c,960)));await sleep(66)}badge.style.display='none';
 await finalizeShot(still,$('#autoEdit').checked);const fr=before.map(withPreset).concat(after);if(fr.length>4){try{const v=await framesToVideo(fr,15);await addShot(v,'video');toast('Live Photo saved: still + motion clip')}catch(e){toast('Saved the still; this browser can’t encode the motion clip')}}}
{const prevMode=window.setCamMode;window.setCamMode=function(v){if(C.pano&&v!=='pano'){clearInterval(C.pano.t);C.pano=null;$('#shutter').classList.remove('rec');$('#camBadge').style.display='none'}ringOn(v==='live');prevMode(v);$('#shutter').classList.toggle('video',['video','timelapse','pano'].includes(v))}}
{const prevShoot=window.shoot;window.shoot=async function(){if(!C.on){await camStart();if(!C.on)return}const m=C.mode;if(m==='pano'){togglePano();return}
 if(!['hdr','longexp','live'].includes(m))return prevShoot();if(C.busy)return;C.busy=true;
 try{const t=+$('#camTimer').value;if(t)await countdown(t);if(m==='hdr')await takeHDR();else if(m==='longexp')await takeLongExp();else await takeLive()}catch(e){toast('Capture failed: '+(e.message||e))}finally{C.busy=false}}}
