'use strict';
/* ===== Lumina v5: gestures, macro, AE-L/AF-L, Kelvin & grey-card WB, face AF/AE, bubble level, shadow clipping, presets, slate, remote keys, pulls, scene suggestions ===== */
const META=JSON.parse(localStorage.getItem('galMeta')||'{}');const metaOf=id=>META[id]||(META[id]={});const metaSave=()=>{try{localStorage.setItem('galMeta',JSON.stringify(META))}catch(e){}};
/* gestures: pinch zoom, vertical swipe = EV, horizontal swipe = focus, double-tap = flip */
stage.style.touchAction='none';const GS={pts:new Map(),start:null,lastTap:0};
stage.addEventListener('pointerdown',e=>{if(!C.on||e.target.closest('button,#reviewBox,#camMsg,#sceneChip'))return;GS.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(GS.pts.size===1){const now=Date.now();if(now-GS.lastTap<300){GS.lastTap=0;dblTapAction();return}GS.lastTap=now;GS.start={x:e.clientX,y:e.clientY,ev:PRO.ev,fd:psets().focusDistance,mode:null}}
 if(GS.pts.size===2){const[a,b]=[...GS.pts.values()];GS.pinch={d:Math.hypot(a.x-b.x,a.y-b.y),dz:C.dz,hz:psets().zoom}}});
stage.addEventListener('pointermove',e=>{if(!GS.pts.has(e.pointerId))return;GS.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(GS.pts.size===2&&GS.pinch){const[a,b]=[...GS.pts.values()],f=Math.hypot(a.x-b.x,a.y-b.y)/GS.pinch.d,c=pcaps();
  if(c.zoom&&GS.pinch.hz){ptrack().applyConstraints({advanced:[{zoom:clamp(GS.pinch.hz*f,c.zoom.min,c.zoom.max)}]}).catch(()=>{})}else{C.dz=clamp(GS.pinch.dz*f,1,8);$('#dz').value=C.dz;$('#dzV').textContent=C.dz.toFixed(1)+'×';applyVideoTransform()}return}
 const s=GS.start;if(!s||GS.pts.size!==1)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(!s.mode&&Math.hypot(dx,dy)>18)s.mode=Math.abs(dy)>Math.abs(dx)?'ev':'focus';
 if(s.mode==='ev'){$('#swEv').value=clamp(+(s.ev-dy/120).toFixed(1),-3,3);$('#swEv').dispatchEvent(new Event('input'))}
 if(s.mode==='focus'){const c=pcaps();if(c.focusDistance&&c.focusDistance.max>c.focusDistance.min){const r=c.focusDistance.max-c.focusDistance.min,v=clamp((s.fd??c.focusDistance.min)+dx/stage.clientWidth*r,c.focusDistance.min,c.focusDistance.max);ptrack().applyConstraints({advanced:[{focusMode:'manual',focusDistance:v}]}).catch(()=>{});if($('#loupeOn').checked===false)$('#loupeCv').style.display='block'}}});
const gsEnd=e=>{GS.pts.delete(e.pointerId);if(GS.pts.size<2)GS.pinch=null;if(!GS.pts.size){if(GS.start&&GS.start.mode==='focus'&&!$('#loupeOn').checked)$('#loupeCv').style.display='none';GS.start=null}};
['pointerup','pointercancel','pointerleave'].forEach(t=>stage.addEventListener(t,gsEnd));
/* macro */
let macroOn=false,macroPrev=null;$('#macroBtn').onclick=async()=>{const tr=ptrack();if(!tr){toast('Start the camera first');return}macroOn=!macroOn;$('#macroBtn').classList.toggle('on',macroOn);
 if(macroOn){macroPrev={dev:C.deviceId,dz:C.dz};const ds=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput'&&/ultra|0[.,]5/i.test(d.label));if(ds.length&&ds[0].deviceId!==C.deviceId){C.deviceId=ds[0].deviceId;await camStart()}
  C.dz=2;$('#dz').value=2;$('#dzV').textContent='2.0×';applyVideoTransform();const c=pcaps();if(c.focusDistance)ptrack().applyConstraints({advanced:[{focusMode:'manual',focusDistance:c.focusDistance.min}]}).catch(()=>{});$('#loupeOn').checked=true;$('#loupeOn').dispatchEvent(new Event('change'));toast('Macro: closest focus'+(ds.length?' on the ultra-wide lens':'')+' + 2× crop')}
 else{if(macroPrev&&macroPrev.dev!==C.deviceId){C.deviceId=macroPrev.dev;await camStart()}C.dz=macroPrev?macroPrev.dz:1;$('#dz').value=C.dz;applyVideoTransform();const c=pcaps();if((c.focusMode||[]).includes('continuous'))ptrack().applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});toast('Macro off')}};
/* separate AE-L / AF-L */
async function lockOne(btn,key){const tr=ptrack();if(!tr){toast('Start the camera first');return}const c=pcaps(),on=!btn.classList.contains('on'),want=on?'manual':'continuous';
 if(!(c[key]||[]).includes(want)){toast(`This camera doesn’t allow ${key==='focusMode'?'focus':'exposure'} lock from the browser`);return}try{await tr.applyConstraints({advanced:[{[key]:want}]});btn.classList.toggle('on',on);toast((key==='focusMode'?'Focus':'Exposure')+(on?' locked':' unlocked'))}catch(e){toast('Lock not supported here')}}
$('#aeBtn').onclick=e=>lockOne(e.currentTarget,'exposureMode');$('#afBtn').onclick=e=>lockOne(e.currentTarget,'focusMode');
/* Kelvin slider & grey-card custom WB */
function applyWBK(K,fromSlider){const c=pcaps();PRO.wbK=K;PRO.hwWB=false;$('#wbKV').textContent=K?K+' K':'auto';if(K&&c.colorTemperature&&c.colorTemperature.max>c.colorTemperature.min&&ptrack()){PRO.hwWB=true;ptrack().applyConstraints({advanced:[{whiteBalanceMode:'manual',colorTemperature:clamp(K,c.colorTemperature.min,c.colorTemperature.max)}]}).catch(()=>{PRO.hwWB=false;updWBMatrix();applyVideoTransform()})}updWBMatrix();applyVideoTransform()}
$('#wbK').oninput=e=>{$('#wbPreset').value='auto';applyWBK(+e.target.value,true)};$('#wbPreset').addEventListener('change',e=>{if(e.target.value!=='auto')$('#wbK').value=e.target.value;$('#wbKV').textContent=e.target.value==='auto'?'auto':e.target.value+' K'});
let wbPicking=false;$('#wbPick').onclick=()=>{if(!C.on){toast('Start the camera first');return}wbPicking=true;toast('Tap a white or grey area in the preview')};
stage.addEventListener('pointerdown',e=>{if(!wbPicking||!video.videoWidth)return;wbPicking=false;e.stopImmediatePropagation();const r=stage.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height,g=camGeom(),t=mk(64,64),x=ctx2(t);
 x.drawImage(video,g.sx+(g.mir?1-px:px)*g.sw-g.sw*.02,g.sy+py*g.sh-g.sh*.02,g.sw*.04,g.sh*.04,0,0,64,64);const d=x.getImageData(0,0,64,64).data;let R=0,G2=0,B=0;for(let i=0;i<d.length;i+=4){R+=d[i];G2+=d[i+1];B+=d[i+2]}
 const tt=clamp((B-R)/(.18*(B+R)||1),-1,1),K=Math.round(5600+tt*3000);PRO.tint=clamp(Math.round((1-((R*(1+tt*.18)+B*(1-tt*.18))/2)/(G2||1))/.12*100),-50,50);$('#wbTint').value=PRO.tint;$('#wbPreset').value='auto';$('#wbK').value=K;
 PRO.wbK=K;PRO.hwWB=false;$('#wbKV').textContent=K+' K (custom)';updWBMatrix();applyVideoTransform();toast(`Custom white balance: ${K} K, tint ${PRO.tint}`)},true);
/* face-priority AF/AE */
let faceBusy2=false,lastFaceAE=0,lastFaceSeen=0;
setInterval(()=>{if(!$('#faceAF').checked||!C.on||faceBusy2||!video.videoWidth||C.busy)return;faceBusy2=true;detectFaces(video,false).then(f=>{if(!f.length)return;lastFaceSeen=Date.now();const g=camGeom(),p=lmToStage(f[0][1],g,1,1),ring=$('#focusRing');
 ring.style.left=p.x*100+'%';ring.style.top=p.y*100+'%';ring.classList.add('on');setTimeout(()=>ring.classList.remove('on'),500);PRO.metPt={x:p.x,y:p.y};const c=pcaps();if('pointsOfInterest' in c)ptrack().applyConstraints({advanced:[{pointsOfInterest:[{x:f[0][1].x,y:f[0][1].y}]}]}).catch(()=>{});
 if(Date.now()-lastFaceAE>2500){lastFaceAE=Date.now();$('#meterMode').value='spot';setTimeout(exposeAtPoint,150)}}).catch(()=>{}).finally(()=>{faceBusy2=false})},700);
/* bubble level (roll & pitch) */
window.addEventListener('deviceorientation',e=>{if(e.gamma==null)return;const portrait=window.innerHeight>=window.innerWidth;PRO.roll=portrait?e.gamma:(e.beta||0);PRO.pitch=portrait?(e.beta||0)-90:(e.gamma||0);
 const b=$('#bubble');if(!$('#bubbleOn').checked||!C.on){b.style.display='none';return}b.style.display='block';const dot=$('#bubbleDot');dot.style.transform=`translate(${clamp(PRO.roll,-25,25)}px,${clamp(PRO.pitch,-25,25)}px)`;dot.style.background=Math.abs(PRO.roll)<1&&Math.abs(PRO.pitch)<1?'#22c55e':'#fde047'});
$('#bubbleOn').onchange=e=>{if(e.target.checked&&PRO.roll==null)toast('The bubble level needs a phone or tablet with motion sensors')};
/* shadow clipping overlay (added on top of the monitoring renderer) */
{const prevAids=window.drawAids;window.drawAids=function(g){prevAids(g);if(!$('#shadowClip').checked)return;const w=160,h=Math.max(2,Math.round(w*g.sh/g.sw)),t=mk(w,h),x=ctx2(t);drawVideoCrop(x,w,h,g);const id=x.getImageData(0,0,w,h),d=id.data;
 for(let i=0;i<d.length;i+=4){const l=.299*d[i]+.587*d[i+1]+.114*d[i+2];if(l<8){d[i]=40;d[i+1]=110;d[i+2]=255;d[i+3]=255}else d[i+3]=0}x.putImageData(id,0,0);const cv=$('#aidCv'),[W,H]=sizeCv(cv),cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;cx.drawImage(t,0,0,W,H)}}
$('#shadowClip').addEventListener('change',startLive);
/* camera presets (every setting in the camera panel) */
function camInputs(){return[...document.querySelectorAll('.camSide input,.camSide select')].filter(el=>el.id&&!['presetName','presetSel','ghostIn','camLutIn'].includes(el.id)&&el.type!=='file')}
function renderCamPresets(){const P=store.get('camPresets',{}),s=$('#presetSel');s.innerHTML='<option value="">Saved presets…</option>';Object.keys(P).forEach(n=>{const o=document.createElement('option');o.value=n;o.textContent=n;s.appendChild(o)})}
$('#presetSave').onclick=()=>{const n=$('#presetName').value.trim()||('Preset '+(Object.keys(store.get('camPresets',{})).length+1)),P=store.get('camPresets',{}),v={};camInputs().forEach(el=>v[el.id]=el.type==='checkbox'?el.checked:el.value);
 v.__filter=C.preset;v.__mode=C.mode;v.__exp=getExpMode();P[n]=v;store.set('camPresets',P);renderCamPresets();$('#presetSel').value=n;toast('Saved camera preset “'+n+'”')};
$('#presetLoad').onclick=()=>{const n=$('#presetSel').value,v=store.get('camPresets',{})[n];if(!v){toast('Pick a preset');return}camInputs().forEach(el=>{if(!(el.id in v))return;if(el.type==='checkbox'){if(el.checked!==v[el.id]){el.checked=v[el.id];el.dispatchEvent(new Event('change'))}}else if(el.value!==String(v[el.id])){el.value=v[el.id];el.dispatchEvent(new Event('input'));el.dispatchEvent(new Event('change'))}});
 const fb=$$('#filterStrip button')[v.__filter||0];if(fb)fb.click();const mb=$(`#camModes [data-val="${v.__mode}"]`);if(mb)mb.click();const eb=$(`#expMode [data-val="${v.__exp}"]`);if(eb)eb.click();toast('Loaded “'+n+'”')};
$('#presetDel').onclick=()=>{const n=$('#presetSel').value,P=store.get('camPresets',{});if(!P[n])return;delete P[n];store.set('camPresets',P);renderCamPresets();toast('Deleted preset')};renderCamPresets();
/* slate burn-in + clip naming + take counter */
const slateInfo=()=>({proj:$('#slProj').value||'Lumina',cam:$('#slCam').value||'A',reel:$('#slReel').value,scene:$('#slScene').value,shot:$('#slShot').value,take:$('#slTake').value});
function vidOverlay(x,W,H){if(!$('#slBurn').checked)return;const ms=recElapsed();if(ms>2000)return;const s=slateInfo(),fs=Math.round(H*.07);x.save();x.fillStyle='#0b0b0c';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
 x.font=`700 ${fs}px system-ui`;x.fillText(s.proj.toUpperCase(),W/2,H*.2);x.font=`600 ${fs*.8}px ui-monospace,Menlo,monospace`;x.fillText(`ROLL ${s.reel}   SCENE ${s.scene}   SHOT ${s.shot}`,W/2,H*.42);x.font=`800 ${fs*1.5}px system-ui`;x.fillText('TAKE '+s.take,W/2,H*.62);
 x.font=`500 ${fs*.55}px ui-monospace,Menlo,monospace`;x.fillText(`CAM ${s.cam}  ·  ${new Date().toLocaleString()}  ·  ${tcString(ms,+$('#camFps').value||30)}`,W/2,H*.83);x.restore()}
{const prevName=window.nameFor;window.nameFor=function(it,ext){const m=META[it.id];if(m&&m.clip)return m.clip+'.'+(ext||extOf(it.blob?it.blob.type:'video/mp4'));return prevName(it,ext)}}
{const prevAdd=window.addShot;window.addShot=async function(blob,type){const it=await prevAdd(blob,type);if(type==='video'&&VID.clipName){metaOf(it.id).clip=VID.clipName;metaSave()}return it}}
/* Bluetooth remote / selfie-stick / volume keys */
document.addEventListener('keydown',e=>{if(!$('#trRemote').checked||VIEW!=='cam'||typing(e))return;if(['AudioVolumeUp','AudioVolumeDown','VolumeUp','VolumeDown','MediaPlayPause','MediaPlay','MediaTrackNext','MediaTrackPrevious','Camera','F13'].includes(e.key)||e.keyCode===24||e.keyCode===25){e.preventDefault();shoot()}});
/* focus / exposure / zoom pull */
const PULL={A:null,B:null,raf:0};const pullState=()=>({fd:psets().focusDistance,ev:PRO.ev,dz:C.dz,hz:psets().zoom});
const pullTxt=()=>{const f=s=>s?`focus ${s.fd!=null?s.fd.toFixed(2)+' m':'auto'}, EV ${s.ev>0?'+':''}${s.ev.toFixed(1)}, zoom ${(s.hz||s.dz).toFixed(1)}×`:'—';$('#pullInfo').textContent=`A: ${f(PULL.A)}  ·  B: ${f(PULL.B)}`};
$('#pullSetA').onclick=()=>{if(!C.on)return toast('Start the camera first');PULL.A=pullState();pullTxt()};$('#pullSetB').onclick=()=>{if(!C.on)return toast('Start the camera first');PULL.B=pullState();pullTxt()};
$('#pullGo').onclick=()=>{if(!PULL.A||!PULL.B){toast('Set A and B first');return}cancelAnimationFrame(PULL.raf);const dur=clamp(+$('#pullDur').value,.5,30)*1000,t0=performance.now(),c=pcaps(),tr=ptrack(),A=PULL.A,B=PULL.B;let lastHw=0;
 const hasF=$('#pullFocus').checked&&c.focusDistance&&A.fd!=null&&B.fd!=null;if($('#pullFocus').checked&&!hasF)toast('Focus pull needs a camera with manual focus — pulling exposure/zoom only');
 const step=now=>{let t=clamp((now-t0)/dur,0,1);if($('#pullEase').value==='ease')t=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;const L=(a,b)=>a+(b-a)*t;
  if($('#pullExp').checked){$('#swEv').value=L(A.ev,B.ev).toFixed(2);$('#swEv').dispatchEvent(new Event('input'))}
  if($('#pullZoom').checked){if(c.zoom&&A.hz&&B.hz){if(now-lastHw>60)tr.applyConstraints({advanced:[{zoom:L(A.hz,B.hz)}]}).catch(()=>{})}else{C.dz=L(A.dz,B.dz);applyVideoTransform()}}
  if(hasF&&now-lastHw>60){tr.applyConstraints({advanced:[{focusMode:'manual',focusDistance:L(A.fd,B.fd)}]}).catch(()=>{});lastHw=now}
  $('#pullInfo').textContent=`Pulling… ${Math.round(t*100)}%`;if(t<1)PULL.raf=requestAnimationFrame(step);else pullTxt()};PULL.raf=requestAnimationFrame(step)};
/* scene suggestions + time-lapse calculator */
setInterval(()=>{const chip=$('#sceneChip');if(!$('#sceneOn').checked||!C.on||!['photo','burst'].includes(C.mode)||!video.videoWidth){chip.style.display='none';return}
 const g=camGeom(),t=mk(80,45),x=ctx2(t);drawVideoCrop(x,80,45,g);const d=x.getImageData(0,0,80,45).data;let lo=0,hi=0,s=0;for(let i=0;i<d.length;i+=4){const l=(d[i]+d[i+1]+d[i+2])/3;s+=l;if(l<12)lo++;if(l>243)hi++}const n=d.length/4,m=s/n/255;
 let sug=null;if(m<.16)sug=['night','🌙 Low light — try Night'];else if(lo/n>.08&&hi/n>.05)sug=['hdr','◐ High contrast — try HDR'];else if(Date.now()-lastFaceSeen<3000)sug=['portrait','🙂 Face — try Portrait'];
 if(sug){chip.textContent=sug[1];chip.dataset.m=sug[0];chip.style.display='block'}else chip.style.display='none'},1500);
$('#sceneChip').onclick=e=>{e.stopPropagation();const b=$(`#camModes [data-val="${e.currentTarget.dataset.m}"]`);if(b)b.click();$('#sceneChip').style.display='none'};
function tlCalc(){const iv=Math.max(.2,+$('#tlI').value),fps=+$('#tlF').value,mins=+$('#tlMin').value||10,frames=Math.floor(mins*60/iv);$('#tlCalc').textContent=`${mins} min at 1 frame / ${iv}s = ${frames} frames → ${(frames/fps).toFixed(1)} s clip at ${fps} fps (${Math.round(iv*fps)}× speed)`}
['tlI','tlF','tlMin'].forEach(id=>$('#'+id).addEventListener('input',tlCalc));['tlF'].forEach(id=>$('#'+id).addEventListener('change',tlCalc));tlCalc();
