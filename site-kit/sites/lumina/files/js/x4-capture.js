'use strict';
/* ===== Lumina v4: output formats, EXIF/GPS, date stamp, naming, review, triggers, focus stacking, astro ===== */
const pad2=n=>String(n).padStart(2,'0');
function exifDT(d=new Date()){return`${d.getFullYear()}:${pad2(d.getMonth()+1)}:${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`}
/* EXIF (big-endian TIFF inside APP1) */
function buildExif(m){const ifd0=[[0x010F,2,'Lumina'],[0x0110,2,m.model||'Web camera'],[0x0112,3,[1]],[0x0131,2,'Lumina Camera'],[0x0132,2,m.dt]];
 const ex=[[0x9003,2,m.dt],[0x9004,2,m.dt],[0xA001,3,[1]],[0xA002,4,[m.w]],[0xA003,4,[m.h]]];if(m.et){const den=m.et<1?Math.round(1/m.et):1,num=m.et<1?1:Math.round(m.et);ex.push([0x829A,5,[[num,den]]])}if(m.iso)ex.push([0x8827,3,[Math.round(m.iso)]]);if(m.ev!=null)ex.push([0x9204,10,[[Math.round(m.ev*10),10]]]);
 let gps=null;if(m.gps){const dms=v=>{v=Math.abs(v);const d=Math.floor(v),mi=Math.floor((v-d)*60),s=Math.round(((v-d)*60-mi)*60*100);return[[d,1],[mi,1],[s,100]]};gps=[[0,1,[2,3,0,0]],[1,2,m.gps.lat>=0?'N':'S'],[2,5,dms(m.gps.lat)],[3,2,m.gps.lon>=0?'E':'W'],[4,5,dms(m.gps.lon)]];if(m.gps.alt!=null){gps.push([5,1,[m.gps.alt<0?1:0]]);gps.push([6,5,[[Math.round(Math.abs(m.gps.alt)*100),100]]])}}
 const asc=t=>String(t).replace(/[^\x20-\xff]/g,'?').slice(0,120);if(m.artist)ifd0.push([0x013B,2,asc(m.artist)]);if(m.copy)ifd0.push([0x8298,2,asc(m.copy)]);ifd0.push([0x8769,4,[0]]);if(gps)ifd0.push([0x8825,4,[0]]);const lists=[ifd0,ex].concat(gps?[gps]:[]);lists.forEach(l=>l.sort((a,b)=>a[0]-b[0]));
 const valBytes=(t,v)=>{const o=[];if(t===2){for(const ch of v)o.push(ch.charCodeAt(0)&255);o.push(0);return o}for(const x of v){if(t===1)o.push(x&255);else if(t===3)o.push((x>>8)&255,x&255);else if(t===4)o.push((x>>>24)&255,(x>>16)&255,(x>>8)&255,x&255);else{for(const y of x){const u=y>>>0;o.push((u>>>24)&255,(u>>16)&255,(u>>8)&255,u&255)}}}return o};
 const cnt=(t,v)=>t===2?v.length+1:v.length,size=l=>2+12*l.length+4+l.reduce((s,[t,ty,v])=>{const n=valBytes(ty,v).length;return s+(n>4?n+(n&1):0)},0);
 const offs=[8];for(let i=1;i<lists.length;i++)offs.push(offs[i-1]+size(lists[i-1]));ifd0.find(e=>e[0]===0x8769)[2]=[offs[1]];if(gps)ifd0.find(e=>e[0]===0x8825)[2]=[offs[2]];
 const out=[0x4D,0x4D,0,42,0,0,0,8],u32=v=>[(v>>>24)&255,(v>>16)&255,(v>>8)&255,v&255],u16=v=>[(v>>8)&255,v&255];
 lists.forEach((l,li)=>{let data=[],dOff=offs[li]+2+12*l.length+4;const ent=[];for(const[tag,ty,v]of l){const b=valBytes(ty,v);ent.push(...u16(tag),...u16(ty),...u32(cnt(ty,v)));if(b.length<=4){ent.push(...b,...Array(4-b.length).fill(0))}else{ent.push(...u32(dOff+data.length));data.push(...b);if(b.length&1)data.push(0)}}
  out.push(...u16(l.length),...ent,0,0,0,0,...data)});return new Uint8Array(out)}
async function addExif(blob,w,h){const s=psets(),tr=ptrack(),m={dt:exifDT(),w,h,model:tr&&tr.label?tr.label.slice(0,60):'Web camera',et:s.exposureTime?s.exposureTime/10000:null,iso:s.iso||null,ev:PRO.ev||null,gps:$('#outGps').checked?PRO.gps:null,artist:$('#exArtist').value.trim(),copy:$('#exCopy').value.trim()};
 const t=buildExif(m),buf=new Uint8Array(await blob.arrayBuffer());if(buf[0]!==0xFF||buf[1]!==0xD8)return blob;const L=2+6+t.length;if(L>65535)return blob;const o=new Uint8Array(buf.length+2+L);
 o.set([0xFF,0xD8,0xFF,0xE1,(L>>8)&255,L&255,0x45,0x78,0x69,0x66,0,0]);o.set(t,12);o.set(buf.subarray(2),12+t.length);return new Blob([o],{type:'image/jpeg'})}
$('#outGps').onchange=e=>{if(!e.target.checked){if(PRO.geoW!=null)navigator.geolocation.clearWatch(PRO.geoW);PRO.gps=null;return}
 if(!navigator.geolocation){toast('Location is not available in this browser');e.target.checked=false;return}
 PRO.geoW=navigator.geolocation.watchPosition(p=>{PRO.gps={lat:p.coords.latitude,lon:p.coords.longitude,alt:p.coords.altitude}},err=>{toast('Location unavailable here ('+(err.message||'permission denied')+')');e.target.checked=false},{enableHighAccuracy:true})};
/* uncompressed RGB TIFF */
function encodeTIFF(c){const W=c.width,H=c.height,d=ctx2(c).getImageData(0,0,W,H).data,n=W*H*3,ifdOff=8+n+(n&1),E=15,extra=ifdOff+2+E*12+4,sw='Lumina\0';
 const buf=new ArrayBuffer(extra+6+16+sw.length),v=new DataView(buf),u8=new Uint8Array(buf);v.setUint16(0,0x4949);v.setUint16(2,42,true);v.setUint32(4,ifdOff,true);
 for(let p=0,i=8;p<W*H;p++){u8[i++]=d[p*4];u8[i++]=d[p*4+1];u8[i++]=d[p*4+2]}
 const bpsOff=extra,xrOff=extra+6,yrOff=extra+14,swOff=extra+22;v.setUint16(bpsOff,8,true);v.setUint16(bpsOff+2,8,true);v.setUint16(bpsOff+4,8,true);v.setUint32(xrOff,300,true);v.setUint32(xrOff+4,1,true);v.setUint32(yrOff,300,true);v.setUint32(yrOff+4,1,true);for(let i=0;i<sw.length;i++)u8[swOff+i]=sw.charCodeAt(i);
 const ent=[[256,4,1,W],[257,4,1,H],[258,3,3,bpsOff],[259,3,1,1],[262,3,1,2],[273,4,1,8],[274,3,1,1],[277,3,1,3],[278,4,1,H],[279,4,1,n],[282,5,1,xrOff],[283,5,1,yrOff],[284,3,1,1],[296,3,1,2],[305,2,sw.length,swOff]];
 v.setUint16(ifdOff,E,true);ent.forEach(([t,ty,c2,val],k)=>{const o=ifdOff+2+k*12;v.setUint16(o,t,true);v.setUint16(o+2,ty,true);v.setUint32(o+4,c2,true);if(ty===3&&c2===1)v.setUint16(o+8,val,true);else v.setUint32(o+8,val,true)});v.setUint32(ifdOff+2+E*12,0,true);
 return new Blob([buf],{type:'image/tiff'})}
/* date stamp */
function drawStamp(c){const st=$('#outStamp').value;if(st==='off')return c;const o=cloneC(c),x=o.getContext('2d'),d=new Date(),H=o.height,W=o.width;x.save();x.textAlign='right';x.textBaseline='bottom';
 if(st==='film'){const fs=Math.round(Math.min(W,H)*.045);x.font=`bold ${fs}px "Courier New",ui-monospace,monospace`;x.fillStyle='#ff8a1f';x.shadowColor='rgba(255,120,20,.9)';x.shadowBlur=fs*.35;x.fillText(`'${String(d.getFullYear()).slice(2)} ${pad2(d.getMonth()+1)} ${pad2(d.getDate())}`,W-fs*1.2,H-fs*.9)}
 else{const fs=Math.round(Math.min(W,H)*.03);x.font=`600 ${fs}px system-ui,sans-serif`;x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=fs*.3;x.fillText(d.toLocaleString([], {year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}),W-fs,H-fs*.8)}
 x.restore();return o}
/* naming */
let shotN=store.get('shotN',0);
function nameFor(it,ext){const d=new Date(it.date||Date.now()),t=($('#outName').value||'IMG_{date}_{time}').replace(/[\\/:*?"<>|]/g,'_');
 return t.replace('{date}',`${d.getFullYear()}${pad2(d.getMonth()+1)}${pad2(d.getDate())}`).replace('{time}',`${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`).replace('{n}',String(it.n||'').padStart(4,'0')).replace('{mode}',C.mode)+'.'+(ext||extOf(it.blob?it.blob.type:'image/jpeg'))}
/* review after capture */
let rvIt=null,rvT=0;function review(it){const v=$('#outReview').value;if(v==='0'||C.mode==='burst')return;rvIt=it;$('#reviewImg').src=it.url;$('#reviewBox').style.display='flex';clearTimeout(rvT);if(v!=='hold')rvT=setTimeout(()=>$('#reviewBox').style.display='none',+v)}
$('#rvKeep').onclick=()=>{$('#reviewBox').style.display='none'};$('#rvDel').onclick=()=>{if(rvIt)delShot(rvIt.id);$('#reviewBox').style.display='none';toast('Deleted')};$('#rvEdit').onclick=()=>{$('#reviewBox').style.display='none';if(rvIt)loadSource(rvIt.url,'photo')};
/* the single photo output path for every camera mode */
window.finalizeShot=async function(c,open){const prof=$('#outProf').value;if(prof!=='natural'&&C.preset)c=processImage(c,presetAdj(C.preset),null,null);const pa=proCaptureAdj();if(pa)c=processImage(c,pa,null,null);
 if(prof==='flat')c=processImage(c,{...DEF,contrast:-30,saturation:-15,highlights:-35,shadows:30},null,null);c=drawStamp(c);
 const fmt=$('#outFmt').value,q=+$('#outQ').value/100;let blob;
 if(fmt==='tiff'){const t=encodeTIFF(c);download(t,nameFor({date:Date.now()},'tif'));blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92))}
 else blob=await new Promise(r=>c.toBlob(r,fmt==='png'?'image/png':fmt==='webp'?'image/webp':'image/jpeg',q));
 if((fmt==='jpeg'||fmt==='tiff')&&$('#outExif').checked)try{blob=await addExif(blob,c.width,c.height)}catch(e){}
 const it=await addShot(blob,'image');it.n=++shotN;store.set('shotN',shotN);review(it);if(open)loadSource(it.url,'photo-'+new Date().toISOString().slice(0,10));return it};
/* triggers */
const TR={last:0,rec:null,ac:null,an:null,prevG:null,base:[],smileBusy:false,micStream:null};
function trFire(why){if(Date.now()-TR.last<3000||C.busy||!C.on||C.rec)return;TR.last=Date.now();$('#trInfo').textContent=`Triggered by ${why} at ${new Date().toLocaleTimeString()}`;shoot()}
$('#trVoice').onchange=e=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!e.target.checked){try{TR.rec&&TR.rec.stop()}catch(x){}TR.rec=null;return}
 if(!SR){toast('Voice control isn’t supported in this browser (try Chrome)');e.target.checked=false;return}const r=new SR();r.continuous=true;r.interimResults=true;r.lang=navigator.language||'en-US';
 r.onresult=ev=>{for(let i=ev.resultIndex;i<ev.results.length;i++){const t=ev.results[i][0].transcript.toLowerCase();if(/\b(cheese|capture|shoot|snap|photo|take)\b/.test(t)){trFire('voice');break}}};
 r.onend=()=>{if($('#trVoice').checked&&TR.rec===r)try{r.start()}catch(x){}};r.onerror=ev=>{if(ev.error==='not-allowed'){toast('Microphone permission is needed for voice control');$('#trVoice').checked=false;TR.rec=null}};TR.rec=r;try{r.start();toast('Say “cheese” to take a photo')}catch(x){}};
$('#trClap').onchange=async e=>{if(!e.target.checked){if(TR.micStream){TR.micStream.getTracks().forEach(t=>t.stop());TR.micStream=null}return}
 try{TR.micStream=await navigator.mediaDevices.getUserMedia({audio:true});TR.ac=TR.ac||new(window.AudioContext||window.webkitAudioContext)();const src=TR.ac.createMediaStreamSource(TR.micStream);TR.an=TR.ac.createAnalyser();TR.an.fftSize=1024;src.connect(TR.an);toast('Clap to take a photo')}
 catch(x){toast('Microphone unavailable');e.target.checked=false}};
let clapPrev=0;
function trTick(){if(!C.on)return;const sens=+$('#trSens').value/100;
 if($('#trClap').checked&&TR.an){const a=new Float32Array(TR.an.fftSize);TR.an.getFloatTimeDomainData(a);let s=0;for(const v of a)s+=v*v;const rms=Math.sqrt(s/a.length),th=.45-sens*.38;if(rms>th&&rms>clapPrev*2.2)trFire('sound');clapPrev=rms*.6+clapPrev*.4}
 if($('#trMotion').checked&&video.videoWidth){const g=camGeom(),t=mk(80,Math.max(2,Math.round(80*g.sh/g.sw))),x=ctx2(t);drawVideoCrop(x,t.width,t.height,g);const d=x.getImageData(0,0,t.width,t.height).data,cur=new Uint8Array(t.width*t.height);for(let p=0;p<cur.length;p++)cur[p]=(d[p*4]+d[p*4+1]+d[p*4+2])/3;
  if(TR.prevG&&TR.prevG.length===cur.length){let n=0;for(let p=0;p<cur.length;p++)if(Math.abs(cur[p]-TR.prevG[p])>22)n++;if(n/cur.length>.22-sens*.2)trFire('motion')}TR.prevG=cur}
 if($('#trSmile').checked&&!TR.smileBusy&&video.videoWidth){TR.smileBusy=true;detectFaces(video,false).then(f=>{if(!f.length)return;const P=f[0],fw=Math.hypot(P[234].x-P[454].x,P[234].y-P[454].y)||1,mw=Math.hypot(P[61].x-P[291].x,P[61].y-P[291].y)/fw,lift=((P[13].y+P[14].y)/2-(P[61].y+P[291].y)/2)/fw;
  TR.base.push(mw);if(TR.base.length>20)TR.base.shift();const b=[...TR.base].sort((a,c)=>a-c)[Math.floor(TR.base.length*.25)];$('#trInfo').textContent=`Smile meter ${Math.round(Math.max(0,(mw/b-1)*400))}%`;if(TR.base.length>6&&mw>b*(1.14-sens*.08)&&lift>.005)trFire('smile')}).catch(()=>{}).finally(()=>setTimeout(()=>{TR.smileBusy=false},250))}}
setInterval(trTick,150);
async function waitSteady(){const badge=$('#camBadge');badge.style.display='block';badge.textContent='Hold steady…';let still=0,prev=null;const t0=Date.now();
 while(Date.now()-t0<4000){const g=camGeom(),t=mk(64,36),x=ctx2(t);drawVideoCrop(x,64,36,g);const d=x.getImageData(0,0,64,36).data;let diff=0;if(prev)for(let i=0;i<d.length;i+=4)diff+=Math.abs(d[i]-prev[i]);prev=d;
  if(prev&&diff/(64*36)<4)still++;else still=0;if(still>=4)break;await sleep(80)}badge.style.display='none'}
/* focus stacking */
function focusStack(cs){const cap=3000,s=Math.min(1,cap/Math.max(cs[0].width,cs[0].height)),sc=alignStack(cs.map(c=>s<1?resizeTo(c,Math.round(c.width*s),Math.round(c.height*s)):c)),W=sc[0].width,H=sc[0].height,P=W*H;
 const ds=sc.map(c=>ctx2(c).getImageData(0,0,W,H).data),ws=ds.map(d=>{const g=new Uint8ClampedArray(P*4);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const p=y*W+x,l=k=>(d[k*4]+d[k*4+1]+d[k*4+2])/3,v=Math.abs(4*l(p)-l(p-1)-l(p+1)-l(p-W)-l(p+W));g[p*4]=g[p*4+1]=g[p*4+2]=Math.min(255,v*3);g[p*4+3]=255}
  const b=boxBlur(boxBlur(g,W,H,Math.max(2,Math.round(W/250))),W,H,Math.max(2,Math.round(W/250))),w=new Float32Array(P);for(let p=0;p<P;p++)w[p]=Math.pow(b[p*4]+1,4);return w});
 const c=mk(W,H),x=ctx2(c),o=x.createImageData(W,H);for(let p=0;p<P;p++){let s2=0;for(const w of ws)s2+=w[p];for(let k=0;k<3;k++){let v=0;for(let i=0;i<ds.length;i++)v+=ds[i][p*4+k]*ws[i][p];o.data[p*4+k]=v/s2}o.data[p*4+3]=255}x.putImageData(o,0,0);return c}
async function takeFocusStack(){const tr=ptrack(),c=pcaps();if(!c.focusDistance||!(c.focusDistance.max>c.focusDistance.min)){toast('This camera doesn’t allow manual focus from the browser — shoot at different focus points and use Gallery → Focus stack');return}
 const n=clamp(+$('#fbN').value,3,15),fr=[],badge=$('#camBadge');badge.style.display='block';const mn=c.focusDistance.min,mx=c.focusDistance.max;
 try{for(let i=0;i<n;i++){const fd=mn*Math.pow(mx/Math.max(mn,.01),i/(n-1))||mn+(mx-mn)*i/(n-1);badge.textContent=`● Focus ${i+1}/${n}`;await tr.applyConstraints({advanced:[{focusMode:'manual',focusDistance:clamp(fd,mn,mx)}]}).catch(()=>{});await sleep(450);const f=grabFrame();if(f)fr.push(f)}
  if((c.focusMode||[]).includes('continuous'))tr.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});shutterSound();if($('#fbKeep').checked)for(const f of fr)await finalizeShot(f,false);badge.textContent='Stacking…';await sleep(30);await finalizeShot(focusStack(fr),$('#autoEdit').checked);toast(`Focus stack of ${fr.length} frames saved`)}finally{badge.style.display='none'}}
/* astro: aligned multi-frame stacking */
async function takeAstro(){const dur=clamp(+$('#asDur').value,3,60)*1000,badge=$('#camBadge');badge.style.display='block';const fr=[],t0=performance.now();
 try{while(performance.now()-t0<dur){const c=grabFrame();if(c)fr.push(scaled(c,1920));badge.textContent=`● Astro ${((performance.now()-t0)/1000).toFixed(0)}/${dur/1000} s · ${fr.length} frames`;await sleep(250)}shutterSound();if(fr.length<2)return;badge.textContent='Aligning & stacking…';await sleep(30);
  const W=fr[0].width,H=fr[0].height,acc=new Float32Array(W*H*4);for(const f of fr){let g=f;if(f!==fr[0]){const[dx,dy]=alignPair(fr[0],f,'hdr');if(dx||dy){g=mk(W,H);const x=g.getContext('2d');x.drawImage(f,0,0);x.drawImage(f,dx,dy)}}const d=ctx2(g).getImageData(0,0,W,H).data;for(let i=0;i<d.length;i++)acc[i]+=d[i]}
  const c=mk(W,H),x=ctx2(c),o=x.createImageData(W,H);for(let i=0;i<acc.length;i++)o.data[i]=acc[i]/fr.length;x.putImageData(o,0,0);const b=+$('#asBoost').value/100;
  await finalizeShot(processImage(c,{...DEF,exposure:Math.round(40*b),contrast:Math.round(25*b),blacks:-Math.round(20*b),clarity:Math.round(30*b),noise:30,dehaze:Math.round(25*b)},null,null),$('#autoEdit').checked);toast(`Astro stack of ${fr.length} frames saved`)}finally{badge.style.display='none'}}
Object.assign(MODEHINT,{focus:'Near → far focus, merged',astro:'Tripod: aligned star stacking'});
{const prevShoot=window.shoot;window.shoot=async function(){if(!C.on){await camStart();if(!C.on)return}if($('#trSteady').checked&&!['video','timelapse','stopmotion','pano'].includes(C.mode)&&!C.busy)await waitSteady();
 if(!['focus','astro'].includes(C.mode))return prevShoot();if(C.busy)return;C.busy=true;try{const t=+$('#camTimer').value;if(t)await countdown(t);if(C.mode==='focus')await takeFocusStack();else await takeAstro()}catch(e){toast('Capture failed: '+(e.message||e))}finally{C.busy=false}}}
/* gallery: focus stack */
{const b=document.createElement('button');b.id='galFocus';b.textContent='Focus stack';$('#galPano').after(b);b.onclick=async()=>{const cs=await selCanvases(2,'Tick 2+ photos of the same scene focused at different distances');if(!cs)return;b.disabled=true;toast('Stacking focus…',8000);await sleep(30);
 try{const r=focusStack(cs),bl=await new Promise(res=>r.toBlob(res,'image/jpeg',.95));const it=await addShot(bl,'image');toast('Focus stack saved');loadSource(it.url,'focus-stack')}catch(err){toast('Focus stack failed: '+(err.message||err))}b.disabled=false}}
