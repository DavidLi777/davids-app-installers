/* ================= camera ================= */
const video=$('#video'),stage=$('#stage');
const C={stream:null,facing:'environment',deviceId:'',dz:1,mode:'photo',preset:0,rec:null,chunks:[],audio:null,on:false,busy:false,qr:null,resume:false,recTimer:0};
function camMsg(html){$('#camMsg').style.display='flex';$('#camMsg > div').innerHTML=html}
async function camStart(){if(!navigator.mediaDevices?.getUserMedia){camMsg('<h2>Camera not available</h2><p>This browser or page context does not allow camera access. Open the page in its own tab in Chrome, Safari, Edge or Firefox (HTTPS required).</p>');return}
 camStop();const[w,h]=$('#camRes').value.split('x').map(Number);const v={width:{ideal:w},height:{ideal:h},frameRate:{ideal:+$('#camFps').value}};if(C.deviceId)v.deviceId={exact:C.deviceId};else v.facingMode={ideal:C.facing};
 try{C.stream=await navigator.mediaDevices.getUserMedia({video:v,audio:false})}catch(e){try{C.stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false})}catch(e2){
  camMsg(`<h2>Live camera unavailable here</h2><p>${e2.name==='NotFoundError'?'No camera was found on this device.':'This view doesn’t allow live camera access (embedded pages block it, or permission was denied). You can still shoot with your device’s camera app — on phones it opens the native camera — or open Lumina as a standalone page for the full live viewfinder.'}</p><button class="pri" onclick="nativeCam()">📸 Use device camera</button> <button onclick="camStart()">Try again</button>`);return}}
 video.srcObject=C.stream;try{await video.play()}catch(e){}C.on=true;$('#camMsg').style.display='none';
 const tr=C.stream.getVideoTracks()[0],st=tr.getSettings?.()||{};if(st.facingMode)C.facing=st.facingMode;if(C.facing==='user'&&!$('#camMirror').dataset.touched)$('#camMirror').checked=true;
 $('#camInfo').textContent=`${tr.label||'Camera'} — ${st.width||video.videoWidth}×${st.height||video.videoHeight}${st.frameRate?' @ '+Math.round(st.frameRate)+' fps':''}`;
 listDevices(st.deviceId);buildPro();applyVideoTransform();setTimeout(fitStage,50);startLive()}
function nativeCam(){$('#nativeIn').click()}
$('#nativeIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const u=URL.createObjectURL(f),im=await loadImg(u);const c=mk(im.naturalWidth,im.naturalHeight);c.getContext('2d').drawImage(im,0,0);URL.revokeObjectURL(u);
 shutterSound();await finalizeShot(c,$('#autoEdit').checked);toast(C.preset?`Saved with ${PRESETS[C.preset][0]} filter`:'Photo saved to Gallery')}catch(err){toast('Could not read that photo')}};
function camStop(){stopLive();if(C.stream){C.stream.getTracks().forEach(t=>t.stop());C.stream=null}C.on=false;video.srcObject=null;stopQR()}
video.addEventListener('loadedmetadata',()=>fitStage());
async function listDevices(cur){try{const ds=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');const s=$('#camDev');s.innerHTML='';ds.forEach((d,i)=>{const o=document.createElement('option');o.value=d.deviceId;o.textContent=d.label||`Camera ${i+1}`;if(d.deviceId===cur)o.selected=true;s.appendChild(o)})}catch(e){}}
$('#camDev').onchange=e=>{C.deviceId=e.target.value;camStart()};$('#camRes').onchange=()=>{if(C.on)camStart()};
$('#camStartBtn').onclick=camStart;$('#camStopBtn').onclick=()=>{camStop();camMsg('<h2>Camera stopped</h2><button class="pri" onclick="camStart()">Start camera</button>')};
$('#toEditor').onclick=()=>setView('edit');
$('#flipBtn').onclick=()=>{C.facing=C.facing==='user'?'environment':'user';C.deviceId='';$('#camMirror').checked=C.facing==='user';camStart()};
function stageAR(){const v=$('#camAR').value;if(v==='full')return video.videoWidth?video.videoWidth/video.videoHeight:4/3;const[a,b]=v.split(':').map(Number);return a/b}
function fitStage(){const wr=$('#stageWrap');const W=wr.clientWidth-16,H=wr.clientHeight-16;if(W<=0||H<=0)return;const ar=stageAR();let w=W,h=W/ar;if(h>H){h=H;w=H*ar}stage.style.width=w+'px';stage.style.height=h+'px';drawGrid()}
$('#camAR').onchange=fitStage;
function applyVideoTransform(){const m=$('#camMirror').checked?-1:1;video.style.transform=`scale(${m*C.dz},${C.dz})`;video.style.filter=camCssFilter()}
$('#camMirror').onchange=e=>{e.target.dataset.touched=1;applyVideoTransform()};
$('#dz').oninput=e=>{C.dz=+e.target.value;$('#dzV').textContent=C.dz.toFixed(1)+'×';applyVideoTransform()};
stage.addEventListener('wheel',e=>{if(!C.on)return;e.preventDefault();C.dz=clamp(C.dz*(e.deltaY<0?1.08:1/1.08),1,8);$('#dz').value=C.dz;$('#dzV').textContent=C.dz.toFixed(1)+'×';applyVideoTransform()},{passive:false});
function drawGrid(){const c=$('#gridCv'),r=stage.getBoundingClientRect(),dpr=window.devicePixelRatio||1;c.width=r.width*dpr;c.height=r.height*dpr;const x=c.getContext('2d'),W=c.width,H=c.height,t=$('#camGrid').value;x.clearRect(0,0,W,H);
 x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=dpr;x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=2;x.beginPath();const ln=(a,b,c2,d)=>{x.moveTo(a,b);x.lineTo(c2,d)};
 if(t==='thirds')[1,2].forEach(i=>{ln(W*i/3,0,W*i/3,H);ln(0,H*i/3,W,H*i/3)});
 if(t==='golden')[.382,.618].forEach(f=>{ln(W*f,0,W*f,H);ln(0,H*f,W,H*f)});
 if(t==='square')[1,2,3].forEach(i=>{ln(W*i/4,0,W*i/4,H);ln(0,H*i/4,W,H*i/4)});
 if(t==='diag'){ln(0,0,W,H);ln(W,0,0,H)}
 if(t==='center'){const s=Math.min(W,H)*.05;ln(W/2-s,H/2,W/2+s,H/2);ln(W/2,H/2-s,W/2,H/2+s)}
 if(t==='spiral'){let X=0,Y=0,w=W,h=H;x.rect(0,0,W,H);for(let i=0;i<8;i++){const dir=i%4;if(dir===0){const s=w*.618;x.moveTo(X+s,Y);x.lineTo(X+s,Y+h);x.moveTo(X+s,Y+h);x.ellipse(X+s,Y+h,s,h,0,Math.PI,Math.PI*1.5);X=X+s;w=w-s}
  else if(dir===1){const s=h*.618;x.moveTo(X,Y+s);x.lineTo(X+w,Y+s);x.moveTo(X,Y+s);x.ellipse(X,Y+s,w,s,0,Math.PI*1.5,Math.PI*2);Y=Y+s;h=h-s}
  else if(dir===2){const s=w*.618;x.moveTo(X+w-s,Y);x.lineTo(X+w-s,Y+h);x.moveTo(X+w-s,Y);x.ellipse(X+w-s,Y,s,h,0,0,Math.PI*.5);w=w-s}
  else{const s=h*.618;x.moveTo(X,Y+h-s);x.lineTo(X+w,Y+h-s);x.moveTo(X+w,Y+h-s);x.ellipse(X+w,Y+h-s,w,s,0,Math.PI*.5,Math.PI);h=h-s}}}
 x.stroke()}
$('#camGrid').onchange=drawGrid;
window.addEventListener('deviceorientation',e=>{const el=$('#levelLine');if(!$('#camLevel').checked||e.gamma==null||!C.on){el.style.display='none';return}const portrait=window.innerHeight>=window.innerWidth;const ang=portrait?-(e.gamma||0):((e.beta||0)*(window.orientation===90?-1:1));
 el.style.display='block';el.style.transform=`rotate(${clamp(ang,-45,45)}deg)`;el.classList.toggle('ok',Math.abs(ang)<1.2)});
// live filter strip
PRESETS.forEach((p,i)=>{const b=document.createElement('button');b.textContent=p[0];if(!i)b.classList.add('on');b.onclick=()=>{C.preset=i;$$('#filterStrip button').forEach(x=>x.classList.toggle('on',x===b));applyVideoTransform()};$('#filterStrip').appendChild(b)});
seg('#camModes',v=>setCamMode(v));
function buildPro(){const box=$('#pro');box.innerHTML='';const tr=C.stream?.getVideoTracks()[0];let caps={},set={};try{caps=tr?.getCapabilities?.()||{};set=tr?.getSettings?.()||{}}catch(e){}
 const apply=adv=>tr.applyConstraints({advanced:[adv]}).catch(err=>toast('Camera rejected that setting'));let n=0;
 for(const k of['focusMode','exposureMode','whiteBalanceMode']){const a=caps[k];if(!Array.isArray(a)||a.length<2)continue;n++;const row=document.createElement('div');row.className='row';row.innerHTML=`<label>${{focusMode:'Focus',exposureMode:'Exposure',whiteBalanceMode:'White balance'}[k]}</label><select>${a.map(o=>`<option ${o===set[k]?'selected':''}>${o}</option>`).join('')}</select>`;row.querySelector('select').onchange=e=>apply({[k]:e.target.value});box.appendChild(row)}
 const keys=[['zoom','Hardware zoom'],['exposureCompensation','Exposure compensation'],['exposureTime','Shutter speed'],['iso','ISO'],['colorTemperature','White balance (K)'],['focusDistance','Manual focus'],['brightness','Brightness'],['contrast','Contrast'],['saturation','Saturation'],['sharpness','Sharpness']];
 for(const[k,l]of keys){const c=caps[k];if(!c||typeof c.min!=='number'||c.min===c.max)continue;n++;const el=document.createElement('label');el.className='sl';const step=c.step||((c.max-c.min)/100);
  el.innerHTML=`<div class="top"><span>${l}</span><span>${set[k]??''}</span></div><input type="range" min="${c.min}" max="${c.max}" step="${step}" value="${set[k]??c.min}">`;const i=el.querySelector('input'),o=el.querySelector('.top span:last-child');i.dataset.b=1;
  i.oninput=()=>{o.textContent=(+i.value).toFixed(step<1?2:0);const adv={[k]:+i.value};if(k==='exposureTime'||k==='iso')adv.exposureMode='manual';if(k==='colorTemperature')adv.whiteBalanceMode='manual';if(k==='focusDistance')adv.focusMode='manual';apply(adv)};box.appendChild(el)}
 if(caps.torch){n++;const l=document.createElement('label');l.className='chk';l.innerHTML='<input type="checkbox"> Torch / flashlight';l.querySelector('input').onchange=e=>apply({torch:e.target.checked});box.appendChild(l)}
 if(!n)box.innerHTML='<span class="muted">This camera/browser doesn’t expose manual controls (common on desktop webcams and iPhone Safari). Digital zoom, filters, timers, burst, night and everything else still work.</span>'}
// capture
function grabFrame(){const vw=video.videoWidth,vh=video.videoHeight;if(!vw)return null;const ar=$('#camAR').value==='full'?vw/vh:stageAR();let sw=vw,sh=vh;if(vw/vh>ar)sw=vh*ar;else sh=vw/ar;sw/=C.dz;sh/=C.dz;const sx=(vw-sw)/2,sy=(vh-sh)/2;
 const c=mk(sw,sh),x=c.getContext('2d');if($('#camMirror').checked){x.translate(c.width,0);x.scale(-1,1)}x.drawImage(video,sx,sy,sw,sh,0,0,c.width,c.height);return c}
let actx=null;function shutterSound(){if(!$('#camSound').checked)return;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();const n=actx.sampleRate*.08,b=actx.createBuffer(1,n,actx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const s=actx.createBufferSource();s.buffer=b;const g=actx.createGain();g.gain.value=.35;s.connect(g).connect(actx.destination);s.start()}catch(e){}}
function beep(f=880){if(!$('#camSound').checked)return;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g).connect(actx.destination);o.start();o.stop(actx.currentTime+.08)}catch(e){}}
async function flashFx(){const f=$('#flash');if($('#screenFlash').checked){f.style.transition='none';f.style.opacity=1;await sleep(280)}return()=>{f.style.transition='opacity .35s';f.style.opacity=$('#screenFlash').checked?0:.7;requestAnimationFrame(()=>{f.style.opacity=0})}}
async function countdown(s){const el=$('#cd');el.style.display='flex';for(let i=s;i>0;i--){el.textContent=i;beep(i===1?1320:880);await sleep(1000)}el.style.display='none'}
async function finalizeShot(c,open){if(C.preset)c=processImage(c,presetAdj(C.preset),null,null);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.95));const it=await addShot(b,'image');if(open)loadSource(it.url,'photo-'+new Date().toISOString().slice(0,10));return it}
async function takeOne(open){const done=await flashFx();const c=grabFrame();done();shutterSound();if(!c)return;await finalizeShot(c,open)}
async function takeNight(){const n=clamp(+$('#nightN').value,2,32);toast(`Night mode: hold steady… stacking ${n} frames`,n*120+800);const done=await flashFx();let acc=null,w=0,h=0;
 for(let i=0;i<n;i++){const c=grabFrame();if(!c)break;w=c.width;h=c.height;const d=ctx2(c).getImageData(0,0,w,h).data;if(!acc)acc=new Float32Array(d.length);for(let j=0;j<d.length;j++)acc[j]+=d[j];await sleep(70)}
 done();shutterSound();if(!acc)return;const out=mk(w,h),x=ctx2(out),id=x.createImageData(w,h);for(let j=0;j<acc.length;j++)id.data[j]=acc[j]/n;x.putImageData(id,0,0);
 const lifted=processImage(out,{...DEF,shadows:25,noise:20,sharpen:15},null,null);await finalizeShot(lifted,$('#autoEdit').checked);toast('Night shot saved')}
async function shoot(){if(!C.on){await camStart();if(!C.on)return}if(C.mode==='video'){toggleRec();return}if(C.busy)return;C.busy=true;
 try{const t=+$('#camTimer').value;if(t)await countdown(t);
  if(C.mode==='burst'){const n=clamp(+$('#burstN').value,2,60),iv=Math.max(0,+$('#burstI').value);for(let i=0;i<n;i++){await takeOne(false);if(i<n-1)await sleep(iv)}toast(`${n} shots saved to Gallery`)}
  else if(C.mode==='night')await takeNight();else await takeOne($('#autoEdit').checked)}finally{C.busy=false}}
$('#shutter').onclick=()=>shoot();
async function toggleRec(){if(C.rec){C.rec.stop();return}if(!window.MediaRecorder){toast('Video recording is not supported in this browser');return}
 let st=C.stream;if($('#camMic').checked){try{C.audio=await navigator.mediaDevices.getUserMedia({audio:true});st=new MediaStream([...C.stream.getVideoTracks(),...C.audio.getAudioTracks()])}catch(e){toast('Microphone unavailable — recording without sound')}}
 const types=['video/mp4;codecs=avc1','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'],mt=types.find(t=>MediaRecorder.isTypeSupported(t))||'';
 try{C.rec=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:8e6}:{})}catch(e){toast('Recording failed to start');return}
 C.chunks=[];C.rec.ondataavailable=e=>{if(e.data&&e.data.size)C.chunks.push(e.data)};
 C.rec.onstop=async()=>{const blob=new Blob(C.chunks,{type:(C.rec&&C.rec.mimeType)||mt||'video/webm'});C.rec=null;if(C.audio){C.audio.getTracks().forEach(t=>t.stop());C.audio=null}recUI(false);await addShot(blob,'video');toast('Video saved to Gallery')};
 C.rec.start(1000);const t0=Date.now();recUI(true);C.recTimer=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);$('#recT').textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`},500)}
function recUI(on){$('#shutter').classList.toggle('rec',on);$('#recBadge').style.display=on?'block':'none';if(!on){clearInterval(C.recTimer);$('#recT').textContent='00:00'}}
// QR
function stopQR(){if(C.qr){clearInterval(C.qr);C.qr=null}$('#qrBtn').classList.remove('on');$('#qrOut').style.display='none'}
$('#qrBtn').onclick=async()=>{if(C.qr){stopQR();return}if(!('BarcodeDetector' in window)){toast('QR/barcode scanning isn’t supported in this browser (try Chrome on Android or desktop)');return}if(!C.on)await camStart();if(!C.on)return;
 let det;try{det=new BarcodeDetector()}catch(e){toast('Barcode scanner unavailable');return}$('#qrBtn').classList.add('on');toast('Point the camera at a QR code or barcode');
 C.qr=setInterval(async()=>{try{const r=await det.detect(video);if(r.length){const v=r[0].rawValue,o=$('#qrOut');const safe=v.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  o.innerHTML=`<b>${r[0].format}</b>: ${/^https?:\/\//i.test(v)?`<a href="${safe}" target="_blank" rel="noopener noreferrer">${safe}</a>`:safe} <button id="qrCopy" style="margin-left:6px">Copy</button>`;o.style.display='block';$('#qrCopy').onclick=()=>{navigator.clipboard?.writeText(v);toast('Copied')}}}catch(e){}},400)};

