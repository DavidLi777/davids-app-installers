'use strict';
/* ===== Lumina v4: pro video — codec, bitrate, profiles, timecode, mic select, gain, VU meter, pause/resume ===== */
const VID={pausedAcc:0,pauseT:0,t0:0,vuRaf:0,ac:null,raf:0};
(()=>{const L=[['auto','Auto (best available)'],['video/mp4;codecs=avc1','H.264 / MP4'],['video/mp4;codecs=hvc1','HEVC / MP4'],['video/webm;codecs=vp9,opus','VP9 / WebM'],['video/webm;codecs=av01,opus','AV1 / WebM'],['video/webm;codecs=vp8,opus','VP8 / WebM']],s=$('#vidCodec');
 L.filter(([v])=>v==='auto'||(window.MediaRecorder&&MediaRecorder.isTypeSupported(v))).forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;s.appendChild(o)})})();
async function listMics(){try{const ds=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'),s=$('#micDev'),cur=s.value;s.innerHTML='<option value="">Default</option>';ds.forEach((d,i)=>{const o=document.createElement('option');o.value=d.deviceId;o.textContent=d.label||`Microphone ${i+1}`;if(d.deviceId===cur)o.selected=true;s.appendChild(o)})}catch(e){}}
$('#micDev').addEventListener('focus',listMics);
const PROF_CSS={flat:'contrast(.8) saturate(.85) brightness(1.05)',log:'contrast(.6) saturate(.7) brightness(1.15)'};
function tcString(ms,fps){const f=Math.floor((ms%1000)/1000*fps),s=Math.floor(ms/1000);return`${pad2(Math.floor(s/3600))}:${pad2(Math.floor(s/60)%60)}:${pad2(s%60)}:${pad2(f)}`}
const recElapsed=()=>(VID.pauseT?VID.pauseT:Date.now())-VID.t0-VID.pausedAcc;
window.toggleRec=async function(){if(C.rec){C.rec.stop();return}if(!window.MediaRecorder){toast('Video recording is not supported in this browser');return}
 const g=camGeom(),prof=$('#vidProf').value,probe=mk(1,1).getContext('2d'),canF=typeof probe.filter==='string',fps=+$('#camFps').value||30,tc=$('#vidTC').checked;
 let f=$('#vidFilter').checked?camCssFilter():'none';if(prof!=='std'&&$('#vidAssist').checked)f=(f==='none'?'':f+' ')+PROF_CSS[prof];
 const wantCanvas=(f!=='none'&&canF)||C.dz>1||$('#camAR').value!=='full'||g.mir||cineOn()||PRO.ana!==1||tc||GL.on||$('#vidStab').checked||$('#slBurn').checked;let vt=C.stream.getVideoTracks(),cv=null;
 if(wantCanvas&&HTMLCanvasElement.prototype.captureStream){const ow=g.sw*PRO.ana,s=Math.min(1,1920/Math.max(ow,g.sh)),W=Math.round(ow*s/2)*2,H=Math.round(g.sh*s/2)*2;cv=mk(W,H);const x=cv.getContext('2d');
  const tick=()=>{if(!C.rec&&VID.raf===-1)return;x.filter=canF?f:'none';vidFrame(x,W,H);x.filter='none';if(typeof vidOverlay==='function')vidOverlay(x,W,H);
   if(tc){const t=tcNow(fps),fs=Math.round(H*.04);x.font=`600 ${fs}px ui-monospace,Menlo,monospace`;const tw=x.measureText(t).width;x.fillStyle='rgba(0,0,0,.55)';x.fillRect(fs*.6,H-fs*2.1,tw+fs*.8,fs*1.5);x.fillStyle='#fff';x.textBaseline='middle';x.fillText(t,fs,H-fs*1.35)}
   VID.raf=requestAnimationFrame(tick)};VID.raf=0;VID.t0=Date.now();STB.prev=null;STB.raw=[0,0];STB.smooth=[0,0];tick();vt=cv.captureStream(fps).getVideoTracks()}
 let at=[];if($('#camMic').checked){try{const dev=$('#micDev').value;C.audio=await navigator.mediaDevices.getUserMedia({audio:dev?{deviceId:{exact:dev},echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:{ideal:+$('#audMode').value}}:{echoCancellation:false,autoGainControl:false,channelCount:{ideal:+$('#audMode').value}}});
   VID.ac=new(window.AudioContext||window.webkitAudioContext)();const src=VID.ac.createMediaStreamSource(C.audio),gn=VID.ac.createGain(),an=VID.ac.createAnalyser(),dst=VID.ac.createMediaStreamDestination();gn.gain.value=+$('#micGain').value/100;an.fftSize=1024;audioChain(VID.ac,src,gn,dst,an);at=dst.stream.getAudioTracks();VID.gain=gn;
   if($('#vuOn').checked){$('#vuBar').style.display='block';const buf=new Float32Array(an.fftSize),loop=()=>{an.getFloatTimeDomainData(buf);let pk=0;for(const v of buf)pk=Math.max(pk,Math.abs(v));const db=20*Math.log10(pk||1e-5);$('#vuLvl').style.height=clamp((db+60)/60*100,0,100)+'%';VID.vuRaf=requestAnimationFrame(loop)};loop()}}
  catch(e){toast('Microphone unavailable — recording without sound')}}
 const sel=$('#vidCodec').value,mt=sel&&sel!=='auto'?sel:pickMime(),br=+$('#vidBr').value*1e6;
 try{C.rec=new MediaRecorder(new MediaStream([...vt,...at]),mt?{mimeType:mt,videoBitsPerSecond:br,audioBitsPerSecond:192000}:{videoBitsPerSecond:br})}catch(e){toast('This codec/bitrate isn’t supported — try Auto');return}
 C.chunks=[];C.rec.ondataavailable=e=>{if(e.data&&e.data.size)C.chunks.push(e.data)};
 C.rec.onstop=async()=>{const type=((C.rec&&C.rec.mimeType)||mt||'video/webm').split(';')[0],blob=new Blob(C.chunks,{type});C.rec=null;cancelAnimationFrame(VID.raf);VID.raf=-1;cancelAnimationFrame(VID.vuRaf);$('#vuBar').style.display='none';$('#pauseBtn').style.display='none';
  if(cv)vt.forEach(t=>t.stop());if(C.audio){C.audio.getTracks().forEach(t=>t.stop());C.audio=null}if(VID.ac){VID.ac.close().catch(()=>{});VID.ac=null}recUI(false);await addShot(blob,'video');toast(`Video saved (${(blob.size/1048576).toFixed(1)} MB, ${type.replace('video/','').toUpperCase()})`)};
 VID.t0=Date.now();VID.pausedAcc=0;VID.pauseT=0;C.rec.start(1000);recUI(true);$('#pauseBtn').style.display='';$('#pauseBtn').textContent='❚❚';
 C.recTimer=setInterval(()=>{const s=Math.floor(recElapsed()/1000);$('#recT').textContent=`${pad2(Math.floor(s/60))}:${pad2(s%60)}${VID.pauseT?' ❚❚':''}`},250)};
$('#pauseBtn').onclick=()=>{if(!C.rec)return;if(C.rec.state==='recording'){C.rec.pause();VID.pauseT=Date.now();$('#pauseBtn').textContent='▶';toast('Recording paused')}else if(C.rec.state==='paused'){C.rec.resume();VID.pausedAcc+=Date.now()-VID.pauseT;VID.pauseT=0;$('#pauseBtn').textContent='❚❚'}};
$('#micGain').addEventListener('input',e=>{if(VID.gain)VID.gain.gain.value=+e.target.value/100});
['vidProf','vidAssist'].forEach(id=>$('#'+id).addEventListener('change',()=>applyVideoTransform()));
$('#ptAperture').onchange=e=>{if(e.target.value){$('#ptBlur').value=e.target.value;$('#ptBlur').dispatchEvent(new Event('input'))}};
