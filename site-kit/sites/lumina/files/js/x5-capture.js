'use strict';
/* ===== Lumina v5: WB bracketing, bulb & live long exposure, time-lapse deflicker/stabilize, burst best-shot, film effects, DRO/NR, auto-level, audio chain, proxy, SRT, take counter, night auto, bokeh studio ===== */
Object.assign(MODEHINT,{wbb:'Warm, neutral and cool versions'});
const sharpness=c=>{const s=scaled(c,400),d=ctx2(s).getImageData(0,0,s.width,s.height).data,W=s.width,H=s.height;let sum=0,sq=0,n=0;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const p=y*W+x,l=k=>d[k*4]+d[k*4+1]+d[k*4+2],v=4*l(p)-l(p-1)-l(p+1)-l(p-W)-l(p+W);sum+=v;sq+=v*v;n++}return sq/n-(sum/n)**2};
/* film effects & processing applied before the shared output path */
function halation(c,amt){const W=c.width,H=c.height,m=mk(W,H),x=m.getContext('2d');x.drawImage(c,0,0);const id=ctx2(m).getImageData(0,0,W,H),d=id.data;for(let i=0;i<d.length;i+=4){const l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255,k=smooth(.72,.95,l);d[i]=255*k;d[i+1]=70*k;d[i+2]=30*k;d[i+3]=255}ctx2(m).putImageData(id,0,0);
 const b=cheapBlur(m,Math.max(3,Math.round(Math.max(W,H)*.012))),o=cloneC(c),ox=o.getContext('2d');ox.globalCompositeOperation='screen';ox.globalAlpha=amt*.9;ox.drawImage(b,0,0);return o}
function filmGrain(c,amt,size){const W=c.width,H=c.height,sc=Math.max(1,Math.round(Math.max(W,H)/1200*size)),gw=Math.ceil(W/sc),gh=Math.ceil(H/sc),g=mk(gw,gh),gx=ctx2(g),id=gx.createImageData(gw,gh),R=rng(Date.now()&65535);
 for(let i=0;i<id.data.length;i+=4){const v=128+(R()+R()+R()-1.5)*90;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}gx.putImageData(id,0,0);const o=cloneC(c),ox=o.getContext('2d');ox.globalCompositeOperation='overlay';ox.globalAlpha=amt*.55;ox.imageSmoothingEnabled=sc>1;ox.drawImage(g,0,0,W,H);return o}
function vignetteC(c,amt){const o=cloneC(c),x=o.getContext('2d'),W=o.width,H=o.height,g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)/2);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${amt*.8})`);x.fillStyle=g;x.fillRect(0,0,W,H);return o}
{const prevFin=window.finalizeShot;window.finalizeShot=async function(c,open){
 if(GL.lut&&$('#camLutPhoto').checked){c=cloneC(c);apply3D(c,GL.lut,GL.amt)}
 const proc=$('#outProc').value;if((proc==='nr'||proc==='both')&&['photo','doc','beauty','ar','portrait','wbb'].includes(C.mode)&&C.on){const fr=[c];for(let i=0;i<3;i++){await sleep(40);const f=grabFrame();if(f&&f.width===c.width&&f.height===c.height)fr.push(f)}if(fr.length>1){const W=c.width,H=c.height,ref=fr[0];c=avgFrames(fr.map((f,i)=>{if(!i)return f;const[dx,dy]=alignPair(ref,f,'hdr');if(!dx&&!dy)return f;const o=mk(W,H),x=o.getContext('2d');x.drawImage(f,0,0);x.drawImage(f,dx,dy);return o}))}}
 if(proc==='dro'||proc==='both')c=processImage(c,{...DEF,shadows:35,highlights:-35,clarity:12,vibrance:6},null,null);
 if($('#outLevel').checked&&PRO.roll!=null&&Math.abs(PRO.roll)>.3&&Math.abs(PRO.roll)<15)c=rotateCover(c,-PRO.roll);
 const fv=+$('#fgVig').value/100,fh=+$('#fgHal').value/100,fg=+$('#fgAmt').value/100;if(fh)c=halation(c,fh);if(fv)c=vignetteC(c,fv);if(fg)c=filmGrain(c,fg,+$('#fgSize').value);
 return prevFin(c,open)}}
/* white-balance bracketing */
async function takeWBB(){const done=await flashFx();const c=grabFrame();done();shutterSound();if(!c)return;const st=+$('#wbbStep').value,base=PRO.wbK||5600,keep={k:PRO.wbK,hw:PRO.hwWB};
 for(const K of[base-st,base,base+st]){PRO.wbK=K;PRO.hwWB=false;await finalizeShot(c,false)}PRO.wbK=keep.k;PRO.hwWB=keep.hw;toast(`White balance bracket saved: ${base-st} K, ${base} K, ${base+st} K`)}
/* long exposure: bulb, low light and live preview (replaces the earlier version) */
let bulbDown=false;const isBulb=()=>C.mode==='longexp'&&$('#leBulb').checked;$('#shutter').addEventListener('pointerdown',()=>{bulbDown=true;if(isBulb())shoot()});$('#shutter').onclick=()=>{if(!isBulb())shoot()};['pointerup','pointerleave','pointercancel'].forEach(t=>$('#shutter').addEventListener(t,()=>{bulbDown=false}));
window.takeLongExp=async function(){const bulb=$('#leBulb').checked,dur=clamp(+$('#leDur').value,.5,30)*1000,type=$('#leType').value,prev=$('#lePreview').checked,badge=$('#camBadge'),lc=$('#liveCv');badge.style.display='block';let acc=null,mx=null,n=0,W=0,H=0,LEref=null;const t0=performance.now();
 if(prev){lc.style.display='block'}
 try{while(bulb?(bulbDown||performance.now()-t0<300)&&performance.now()-t0<120000:performance.now()-t0<dur){let c=grabFrame();if(!c)break;c=scaled(c,1920);if($('#leAlign').checked){if(!LEref)LEref=c;else{const[dx,dy]=alignPair(LEref,c,'hdr');if(dx||dy){const o=mk(c.width,c.height),ox=o.getContext('2d');ox.drawImage(c,0,0);ox.drawImage(c,dx,dy);c=o}}}W=c.width;H=c.height;const d=ctx2(c).getImageData(0,0,W,H).data;
   if(type==='trails'){if(!mx)mx=new Uint8ClampedArray(d);else for(let i=0;i<d.length;i++)if(d[i]>mx[i])mx[i]=d[i]}else{if(!acc)acc=new Float32Array(d.length);for(let i=0;i<d.length;i++)acc[i]+=d[i]}n++;
   badge.textContent=`● ${bulb?'BULB':'Long exposure'} ${((performance.now()-t0)/1000).toFixed(1)} s`;
   if(prev&&n%3===0){const p=mk(W,H),px=ctx2(p),o=px.createImageData(W,H);if(type==='trails')o.data.set(mx);else{const k=type==='lowlight'?Math.min(4,1+n/10):1;for(let i=0;i<acc.length;i++)o.data[i]=i%4===3?255:acc[i]/n*k}px.putImageData(o,0,0);const[sw,sh]=sizeCv(lc),lx=lc.getContext('2d');lx.drawImage(p,0,0,sw,sh)}
   await new Promise(r=>requestAnimationFrame(r))}
  shutterSound();if(!n)return;const c=mk(W,H),x=ctx2(c),o=x.createImageData(W,H);if(type==='trails')o.data.set(mx);else for(let i=0;i<acc.length;i++)o.data[i]=acc[i]/n;x.putImageData(o,0,0);
  const out=type==='lowlight'?processImage(c,{...DEF,exposure:Math.round(clamp(Math.log2(.45/Math.max(.02,PRO.lastL))*40,0,100)),shadows:30,noise:25},null,null):c;await finalizeShot(out,$('#autoEdit').checked);toast(`${bulb?'Bulb':'Long'} exposure: ${n} frames, ${((performance.now()-t0)/1000).toFixed(1)} s`)}
 finally{badge.style.display='none';if(prev){lc.getContext('2d').clearRect(0,0,lc.width,lc.height);startLive()}}};
/* time-lapse: deflicker + stabilization before encoding */
{const prevTL=window.toggleTimelapse;window.toggleTimelapse=async function(){if(C.tl&&C.tl.frames.length>1){clearInterval(C.tl.t);let fr=C.tl.frames;$('#camBadge').textContent='Processing time-lapse…';await sleep(30);
  if($('#tlStab').checked){const ref=fr[0],W=ref.width,H=ref.height;let ox=0,oy=0;fr=fr.map((f,i)=>{if(!i)return f;const[dx,dy]=alignPair(fr[i-1],f,'hdr');ox+=dx;oy+=dy;const o=mk(W,H),x=o.getContext('2d'),z=1.08;x.translate(W/2,H/2);x.scale(z,z);x.translate(-W/2,-H/2);x.drawImage(f,ox,oy);return o})}
  if($('#tlDeflicker').checked){const L=fr.map(f=>lumMean(f,0,0,f.width,f.height)),sm=L.map((_,i)=>{let s=0,n=0;for(let k=Math.max(0,i-5);k<=Math.min(L.length-1,i+5);k++){s+=L[k];n++}return s/n});
   fr=fr.map((f,i)=>{const r=sm[i]/(L[i]||1);return Math.abs(r-1)<.01?f:processImage(f,{...DEF,exposure:Math.round(clamp(Math.log2(r)*40,-40,40))},null,null)})}
  C.tl.frames=fr}return prevTL()}}
/* shutter routing for WB bracket, burst best-shot and night auto-frames */
{const prevShoot=window.shoot;window.shoot=async function(){if(!C.on){await camStart();if(!C.on)return}const m=C.mode;
 if(m==='night'&&$('#nightAuto').checked){const L=PRO.lastL||.3;$('#nightN').value=L<.08?16:L<.15?12:L<.25?8:4}
 if(m==='wbb'){if(C.busy)return;C.busy=true;try{const t=+$('#camTimer').value;if(t)await countdown(t);await takeWBB()}finally{C.busy=false}return}
 if(m==='burst'&&$('#burstBest').checked){const before=new Set(G.items.map(i=>i.id));await prevShoot();const nw=G.items.filter(i=>!before.has(i.id)&&i.type==='image');if(nw.length<2)return;toast('Picking the sharpest frame…');
  const scores=await Promise.all(nw.map(async it=>{const im=await loadImg(it.url),c=mk(im.naturalWidth,im.naturalHeight);c.getContext('2d').drawImage(im,0,0);return sharpness(c)}));const bi=scores.indexOf(Math.max(...scores)),best=nw[bi];
  metaOf(best.id).rating=5;metaOf(best.id).best=true;metaSave();if($('#burstOnly').checked)nw.forEach((it,i)=>{if(i!==bi)delShot(it.id)});renderGallery();toast(`Best of ${nw.length} marked ★${$('#burstOnly').checked?' — others removed':''}`);return}
 return prevShoot()}}
/* audio chain used by the recorder: low-cut, gain, limiter, stereo meters, headphone monitoring */
function audioChain(ac,src,gn,dst,an){let node=src;if($('#audLowcut').checked){const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=80;node.connect(hp);node=hp}node.connect(gn);node=gn;
 if($('#audLimit').checked){const cp=ac.createDynamicsCompressor();cp.threshold.value=-6;cp.knee.value=0;cp.ratio.value=20;cp.attack.value=.002;cp.release.value=.1;node.connect(cp);node=cp}
 node.connect(dst);node.connect(an);stereoMeters(ac,node);if($('#audMon').checked){node.connect(ac.destination);toast('Monitoring audio — use headphones to avoid feedback')}}
/* recorder wrapper: clip naming & take counter, proxy, subtitles */
const RX={proxy:null,proxyRaf:0,srt:[],srtT:0};
{const prevRec=window.toggleRec;window.toggleRec=async function(){const starting=!C.rec;
 if(starting){const s=slateInfo();VID.clipName=$('#slName').checked?`${s.proj}_S${s.scene}-${s.shot}-T${s.take}`.replace(/[^\w.-]+/g,'_'):null}
 else{if(RX.proxy&&RX.proxy.state!=='inactive')RX.proxy.stop();clearInterval(RX.srtT);if($('#vidSrt').checked&&RX.srt.length)saveSrt();$('#slTake').value=(+$('#slTake').value||1)+1}
 await prevRec();if(!starting||!C.rec)return;
 if($('#vidProxy').checked&&HTMLCanvasElement.prototype.captureStream){const pc=mk(854,480),px=pc.getContext('2d'),loop=()=>{if(!C.rec)return;vidFrame(px,854,480);RX.proxyRaf=requestAnimationFrame(loop)};loop();const st=new MediaStream([...pc.captureStream(24).getVideoTracks(),...C.rec.stream.getAudioTracks()]),mt=pickMime(),ch=[];
  RX.proxy=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:1.2e6}:{});RX.proxy.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};RX.proxy.onstop=async()=>{cancelAnimationFrame(RX.proxyRaf);const b=new Blob(ch,{type:(RX.proxy.mimeType||mt||'video/webm').split(';')[0]}),keep=VID.clipName;VID.clipName=keep?keep+'_proxy':null;await addShot(b,'video');VID.clipName=keep;toast('Proxy clip saved')};RX.proxy.start(1000)}
 if($('#vidSrt').checked){RX.srt=[];const log=()=>{const t=recElapsed();RX.srt.push({t,txt:`${new Date().toLocaleString()}${PRO.gps?`  ${PRO.gps.lat.toFixed(5)}, ${PRO.gps.lon.toFixed(5)}`:''}`})};log();RX.srtT=setInterval(log,1000)}}}
function saveSrt(){const f=ms=>{const h=Math.floor(ms/3600000),m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60,r=Math.floor(ms%1000);return`${pad2(h)}:${pad2(m)}:${pad2(s)},${String(r).padStart(3,'0')}`};
 const txt=RX.srt.map((e,i)=>`${i+1}\n${f(e.t)} --> ${f(RX.srt[i+1]?RX.srt[i+1].t:e.t+1000)}\n${e.txt}\n`).join('\n');download(new Blob([txt],{type:'text/plain'}),(VID.clipName||'clip-'+Date.now())+'.srt')}
/* editor: lens blur & bokeh studio (post-capture refocus) */
let bkPicking=false;$('#bkPick').onclick=()=>{if(!E.base){toast('Open a photo first');return}bkPicking=true;toast('Click where the focus should be');ov.style.cursor='crosshair'};
ov.addEventListener('pointerdown',async e=>{if(!bkPicking)return;bkPicking=false;e.stopImmediatePropagation();const p=imgPt(e);try{await bokehStudio(p)}catch(err){toast('Lens blur failed: '+(err.message||err))}},true);
function bokehSprite(shape,r,col){const s=Math.ceil(r*2+2),c=mk(s,s),x=c.getContext('2d'),cx=s/2,cy=s/2;x.fillStyle=col;x.beginPath();
 if(shape==='circle'||shape==='cateye')x.arc(cx,cy,r,0,7);else if(shape==='hex'||shape==='oct'){const n=shape==='hex'?6:8;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.PI/n;i?x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r):x.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.closePath()}
 else if(shape==='star'){for(let i=0;i<10;i++){const rr=i%2?r*.45:r,a=-Math.PI/2+i*Math.PI/5;i?x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):x.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath()}
 else{x.moveTo(cx,cy+r*.8);x.bezierCurveTo(cx-r*1.3,cy-r*.2,cx-r*.5,cy-r*1.1,cx,cy-r*.45);x.bezierCurveTo(cx+r*.5,cy-r*1.1,cx+r*1.3,cy-r*.2,cx,cy+r*.8)}x.fill();return c}
async function bokehStudio(fp){prep(false);const W=E.base.width,H=E.base.height,m=maxDim(),amt=+$('#bkAmt').value,shape=$('#bkShape').value,lens=$('#bkLens').value,bloom=+$('#bkBloom').value/100;toast('Rendering lens blur…',6000);await sleep(30);
 let person=null;if($('#bkAI').checked){try{person=refineMask(await segment(E.base),W,H,m*.004)}catch(e){}}
 const levels=[.25,.5,.75,1].map(f=>cheapBlur(E.base,Math.max(2,Math.round(amt/1000*m*f*1.4)))),out=cloneC(E.base),ox=out.getContext('2d');
 // depth proxy: distance from focus point (normalized), people kept at focus depth
 const maxD=Math.hypot(Math.max(fp.x,W-fp.x),Math.max(fp.y,H-fp.y));levels.forEach((lv,i)=>{const lo=.12+i*.18,mk2=mk(W,H),mx=mk2.getContext('2d'),g=mx.createRadialGradient(fp.x,fp.y,maxD*lo,fp.x,fp.y,maxD*(lo+.2));g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');mx.fillStyle=g;mx.fillRect(0,0,W,H);
  if(person){mx.globalCompositeOperation='destination-out';mx.drawImage(person,0,0)}const t=cloneC(lv),tx=t.getContext('2d');tx.globalCompositeOperation='destination-in';tx.drawImage(mk2,0,0);ox.drawImage(t,0,0)});
 // shaped bokeh highlights in the blurred zone
 if(bloom>0){const sm=scaled(E.base,400),sd=ctx2(sm).getImageData(0,0,sm.width,sm.height).data,k=W/sm.width,R=amt/1000*m*.7;ox.save();ox.globalCompositeOperation='screen';const R2=rng(9);let cnt=0;
  for(let y=0;y<sm.height;y+=3)for(let x=0;x<sm.width;x+=3){const i=(y*sm.width+x)*4,l=(sd[i]+sd[i+1]+sd[i+2])/3;if(l<225||R2()>.5)continue;const X=x*k,Y=y*k,dd=Math.hypot(X-fp.x,Y-fp.y)/maxD;if(dd<.25)continue;
   let r=R*clamp((dd-.2)*1.6,0,1);if(r<2)continue;const col=`rgba(${sd[i]},${sd[i+1]},${sd[i+2]},${(.25+.35*bloom).toFixed(2)})`,sp=bokehSprite(shape,r,col);ox.save();ox.translate(X,Y);
   if(lens==='swirl'||shape==='cateye'){const a=Math.atan2(Y-H/2,X-W/2);ox.rotate(a+(lens==='swirl'?Math.PI/2:0));ox.scale(1,1-.45*dd)}if(lens==='soap'){const rg=sp.getContext('2d'),inner=bokehSprite(shape,r*.72,'#000');rg.globalCompositeOperation='destination-out';rg.globalAlpha=.75;rg.drawImage(inner,(sp.width-inner.width)/2,(sp.height-inner.height)/2);ox.drawImage(sp,-sp.width/2,-sp.height/2)}else ox.drawImage(sp,-sp.width/2,-sp.height/2);ox.restore();if(++cnt>900)break}ox.restore()}
 if(person){const p=cloneC(E.base),px=p.getContext('2d');px.globalCompositeOperation='destination-in';px.drawImage(person,0,0);ox.drawImage(p,0,0)}
 setBase(out,false);pushHist('Lens blur');toast('Lens blur applied — Ctrl+Z to undo')}
