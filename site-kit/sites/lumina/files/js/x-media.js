'use strict';
/* ===== Lumina v2: GIF encoder, frames→video, time-lapse, stop-motion, photo booth, filtered recording ===== */
class Bytes{constructor(n=1<<20){this.a=new Uint8Array(n);this.n=0}b(v){if(this.n>=this.a.length){const t=new Uint8Array(this.a.length*2);t.set(this.a);this.a=t}this.a[this.n++]=v&255}w16(v){this.b(v);this.b(v>>8)}s(t){for(const c of t)this.b(c.charCodeAt(0))}arr(x){for(let i=0;i<x.length;i++)this.b(x[i])}out(){return this.a.slice(0,this.n)}}
function lzw(idx,minCode,o){o.b(minCode);const clear=1<<minCode,eoi=clear+1;let next=eoi+1,size=minCode+1,cur=0,shift=0,buf=[];const table=new Map();
 const flushBlock=()=>{if(buf.length){o.b(buf.length);o.arr(buf);buf=[]}};
 const emit=c=>{cur|=c<<shift;shift+=size;while(shift>=8){buf.push(cur&255);cur>>>=8;shift-=8;if(buf.length===255)flushBlock()}};
 emit(clear);let code=idx[0];
 for(let i=1;i<idx.length;i++){const k=idx[i],key=code<<8|k,v=table.get(key);if(v!==undefined){code=v;continue}emit(code);
  if(next===4096){emit(clear);next=eoi+1;size=minCode+1;table.clear()}else{if(next>=(1<<size))size++;table.set(key,next++)}code=k}
 emit(code);emit(eoi);while(shift>0){buf.push(cur&255);cur>>>=8;shift-=8;if(buf.length===255)flushBlock()}flushBlock();o.b(0)}
function gifEncode(frames,w,h,delayMs){const o=new Bytes(w*h*frames.length/2+4096);o.s('GIF89a');o.w16(w);o.w16(h);o.b(0xF7);o.b(0);o.b(0);
 for(let r=0;r<6;r++)for(let g=0;g<7;g++)for(let b=0;b<6;b++){o.b(Math.round(r*51));o.b(Math.round(g*42.5));o.b(Math.round(b*51))}for(let i=252;i<256;i++){o.b(0);o.b(0);o.b(0)}
 o.b(0x21);o.b(0xFF);o.b(11);o.s('NETSCAPE2.0');o.b(3);o.b(1);o.w16(0);o.b(0);
 const bay=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],dl=Math.max(2,Math.round(delayMs/10));
 for(const f of frames){const p=f.data,idx=new Uint8Array(w*h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const t=bay[(y&3)*4+(x&3)]/16-.5;
   idx[i]=clamp(Math.round(p[i*4]/255*5+t),0,5)*42+clamp(Math.round(p[i*4+1]/255*6+t),0,6)*6+clamp(Math.round(p[i*4+2]/255*5+t),0,5)}
  o.b(0x21);o.b(0xF9);o.b(4);o.b(0x04);o.w16(dl);o.b(0);o.b(0);o.b(0x2C);o.w16(0);o.w16(0);o.w16(w);o.w16(h);o.b(0);lzw(idx,8,o)}
 o.b(0x3B);return new Blob([o.out()],{type:'image/gif'})}
function canvasesToGif(cs,delay,maxSide=480){const s=Math.min(1,maxSide/Math.max(cs[0].width,cs[0].height)),w=Math.max(2,Math.round(cs[0].width*s)),h=Math.max(2,Math.round(cs[0].height*s)),t=mk(w,h),x=ctx2(t);
 const fr=cs.map(c=>{x.clearRect(0,0,w,h);x.drawImage(c,0,0,w,h);return x.getImageData(0,0,w,h)});return gifEncode(fr,w,h,delay)}
function pickMime(){const T=['video/mp4;codecs=avc1','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'];return window.MediaRecorder?T.find(t=>MediaRecorder.isTypeSupported(t))||'':''}
async function recordCanvas(cv,n,fps,draw){if(!window.MediaRecorder||!cv.captureStream)throw new Error('Video encoding is not supported in this browser');const st=cv.captureStream(fps),mt=pickMime(),rec=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:8e6}:{}),ch=[];
 rec.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};const done=new Promise(r=>rec.onstop=r);draw(0);rec.start(250);const t0=performance.now();
 for(let i=1;i<n;i++){const due=t0+i*1000/fps;await sleep(Math.max(0,due-performance.now()));draw(i)}await sleep(1000/fps+150);rec.stop();await done;st.getTracks().forEach(t=>t.stop());return new Blob(ch,{type:(rec.mimeType||mt||'video/webm').split(';')[0]})}
async function framesToVideo(fr,fps,loops=1){const w=fr[0].width-fr[0].width%2,h=fr[0].height-fr[0].height%2,cv=mk(w,h),x=cv.getContext('2d'),n=fr.length*loops;toast(`Encoding video… (${(n/fps).toFixed(1)} s)`,n/fps*1000+1500);
 return recordCanvas(cv,n,fps,i=>{x.drawImage(fr[i%fr.length],0,0,w,h)})}
function scaled(c,max){const s=Math.min(1,max/Math.max(c.width,c.height));if(s===1)return c;const o=mk(c.width*s,c.height*s),x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,o.width,o.height);return o}
const withPreset=c=>C.preset?processImage(c,presetAdj(C.preset),null,null):c;
/* GIF / boomerang */
async function takeGif(){const n=clamp(+$('#gifN').value,4,60),dl=clamp(+$('#gifD').value,20,1000),S=+$('#gifS').value,out=$('#gifOut').value,fr=[];$('#camBadge').style.display='block';
 for(let i=0;i<n;i++){$('#camBadge').textContent=`● ${i+1}/${n}`;const c=grabFrame();if(c)fr.push(withPreset(scaled(c,S)));await sleep(dl)}$('#camBadge').style.display='none';shutterSound();if(fr.length<2)return;
 const seq=out==='gif'?fr:fr.concat(fr.slice(1,-1).reverse());
 if(out==='boomvid'){const b=await framesToVideo(seq,Math.round(1000/dl),3);await addShot(b,'video');toast('Boomerang video saved')}
 else{toast('Encoding GIF…',1500);await sleep(30);const b=canvasesToGif(seq,dl,S);await addShot(b,'image');toast(`GIF saved (${(b.size/1024).toFixed(0)} KB)`)}}
/* time-lapse */
async function toggleTimelapse(){if(C.tl){clearInterval(C.tl.t);const fr=C.tl.frames;C.tl=null;$('#shutter').classList.remove('rec');$('#camBadge').style.display='none';
  if(fr.length<2){toast('Need at least 2 frames');return}try{const b=await framesToVideo(fr,+$('#tlF').value);await addShot(b,'video');toast(`Time-lapse saved (${fr.length} frames)`)}catch(e){toast(e.message)}return}
 const iv=Math.max(200,+$('#tlI').value*1000);C.tl={frames:[],t:0};const grab=()=>{const c=grabFrame();if(!c||!C.tl)return;C.tl.frames.push(withPreset(scaled(c,1280)));$('#camBadge').style.display='block';$('#camBadge').textContent=`● Time-lapse · ${C.tl.frames.length} frames`};
 grab();C.tl.t=setInterval(grab,iv);$('#shutter').classList.add('rec');toast('Time-lapse started — tap again to finish')}
/* stop-motion */
function smInfo(){const e=$('#smInfo');if(e)e.textContent=`${C.sm.length} frame${C.sm.length===1?'':'s'}${C.sm.length?` · ${(C.sm.length/+$('#smF').value).toFixed(1)} s`:''}`}
async function smAdd(){const done=await flashFx();const c=grabFrame();done();shutterSound();if(!c)return;C.sm.push(withPreset(scaled(c,1280)));smInfo()}
$('#smUndo').onclick=()=>{C.sm.pop();smInfo()};$('#smClear').onclick=()=>{C.sm=[];smInfo()};$('#smF').onchange=smInfo;
$('#smVid').onclick=async()=>{if(C.sm.length<2){toast('Add at least 2 frames');return}try{const b=await framesToVideo(C.sm,+$('#smF').value);await addShot(b,'video');toast('Stop-motion video saved')}catch(e){toast(e.message)}};
$('#smGif').onclick=async()=>{if(C.sm.length<2){toast('Add at least 2 frames');return}toast('Encoding GIF…');await sleep(30);const b=canvasesToGif(C.sm,1000/+$('#smF').value,480);await addShot(b,'image');toast('Stop-motion GIF saved')};
/* photo booth */
async function takeBooth(){const fr=[];for(let i=0;i<4;i++){await countdown(3);const done=await flashFx();const c=grabFrame();done();shutterSound();if(c)fr.push(c);await sleep(400)}if(fr.length<4)return;
 const grid=$('#boothLayout').value==='grid',cw=600,ch=Math.round(cw*fr[0].height/fr[0].width),b=28,foot=110,W=grid?cw*2+b*3:cw+b*2,H=grid?ch*2+b*3+foot:ch*4+b*5+foot,s=mk(W,H),x=s.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,W,H);fr.forEach((c,i)=>{const X=grid?b+(i%2)*(cw+b):b,Y=grid?b+Math.floor(i/2)*(ch+b):b+i*(ch+b);x.drawImage(c,X,Y,cw,ch)});
 x.fillStyle='#111';x.textAlign='center';x.font='600 34px Georgia,serif';x.fillText($('#boothCap').value||'',W/2,H-foot/2);x.font='20px system-ui';x.fillStyle='#666';x.fillText(new Date().toLocaleDateString(),W/2,H-foot/2+34);
 await finalizeShot(s,$('#autoEdit').checked);toast('Photo booth strip saved')}
/* video recording: records what you see (crop, zoom, mirror, live filter) */
async function toggleRec(){if(C.rec){C.rec.stop();return}if(!window.MediaRecorder){toast('Video recording is not supported in this browser');return}
 const g=camGeom(),f=camCssFilter(),probe=mk(1,1).getContext('2d'),canF=typeof probe.filter==='string',wantCanvas=($('#vidFilter').checked&&f!=='none'&&canF)||C.dz>1||$('#camAR').value!=='full'||g.mir||cineOn();
 let vt=C.stream.getVideoTracks(),cv=null;const fps=+$('#camFps').value||30;
 if(wantCanvas&&HTMLCanvasElement.prototype.captureStream){const s=Math.min(1,1920/Math.max(g.sw,g.sh));cv=mk(g.sw*s-(g.sw*s)%2,g.sh*s-(g.sh*s)%2);const x=cv.getContext('2d');
  const tick=()=>{if(!C.rec&&C.recRAF===-1)return;x.filter=$('#vidFilter').checked&&canF?camCssFilter():'none';if(cineOn())x.drawImage($('#liveCv'),0,0,cv.width,cv.height);else drawVideoCrop(x,cv.width,cv.height,camGeom());C.recRAF=requestAnimationFrame(tick)};C.recRAF=0;tick();vt=cv.captureStream(fps).getVideoTracks()}
 let at=[];if($('#camMic').checked){try{C.audio=await navigator.mediaDevices.getUserMedia({audio:true});at=C.audio.getAudioTracks()}catch(e){toast('Microphone unavailable — recording without sound')}}
 const mt=pickMime();try{C.rec=new MediaRecorder(new MediaStream([...vt,...at]),mt?{mimeType:mt,videoBitsPerSecond:10e6}:{})}catch(e){toast('Recording failed to start');return}
 C.chunks=[];C.rec.ondataavailable=e=>{if(e.data&&e.data.size)C.chunks.push(e.data)};
 C.rec.onstop=async()=>{const type=((C.rec&&C.rec.mimeType)||mt||'video/webm').split(';')[0],blob=new Blob(C.chunks,{type});C.rec=null;cancelAnimationFrame(C.recRAF);C.recRAF=-1;if(cv)vt.forEach(t=>t.stop());
  if(C.audio){C.audio.getTracks().forEach(t=>t.stop());C.audio=null}recUI(false);await addShot(blob,'video');toast('Video saved to Gallery')};
 C.rec.start(1000);const t0=Date.now();recUI(true);C.recTimer=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);$('#recT').textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`},500)}
