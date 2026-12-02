'use strict';
/* ===== Lumina v2: camera modes, live AI preview, AR, assists ===== */
Object.assign(C,{ar:'shades',segMask:null,segBusy:false,faceLm:[],faceBusy:false,aiFail:false,sm:[],tl:null,locked:false});
const MODEHINT={photo:'',portrait:'AI blurs the background',beauty:'Smooth skin, brighter face',ar:'Face effects follow you',burst:'Rapid sequence',night:'Stacks frames to cut noise',booth:'4 shots, 3 s apart',gif:'Short looping clip',timelapse:'Tap to start / stop',stopmotion:'Tap to add a frame',video:'Tap to record',doc:'Then flatten the page'};
function cineOn(){return C.mode==='video'&&$('#vidCine').checked}
function camCssFilter(){let f=PRESETS[C.preset][2];if(C.mode==='beauty'){const b=+$('#btSmooth').value/100;f=(f==='none'?'':f+' ')+`brightness(${(1+b*.07).toFixed(3)}) contrast(${(1-b*.07).toFixed(3)}) saturate(1.04)`}return f||'none'}
function setCamMode(v){if(C.rec){toast('Stop the recording first');return}if(C.tl&&v!=='timelapse')toggleTimelapse();C.mode=v;$('#shutter').classList.toggle('video',v==='video'||v==='timelapse');
 $$('[data-cm]').forEach(s=>s.classList.toggle('show',s.dataset.cm===v));$('#modeHint').textContent=MODEHINT[v]||'';applyVideoTransform();clearCv('arCv');clearCv('liveCv');startLive();smInfo()}
function clearCv(id){const c=$('#'+id);c.getContext('2d').clearRect(0,0,c.width,c.height)}
function camGeom(){const vw=video.videoWidth,vh=video.videoHeight,ar=$('#camAR').value==='full'?vw/vh:stageAR();let sw=vw,sh=vh;if(vw/vh>ar)sw=vh*ar;else sh=vw/ar;sw/=C.dz;sh/=C.dz;return{vw,vh,sx:(vw-sw)/2,sy:(vh-sh)/2,sw,sh,mir:$('#camMirror').checked}}
function sizeCv(c){const r=stage.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1),W=Math.max(2,Math.round(r.width*d)),H=Math.max(2,Math.round(r.height*d));if(c.width!==W||c.height!==H){c.width=W;c.height=H}return[W,H]}
function drawVideoCrop(x,W,H,g){x.save();if(g.mir){x.translate(W,0);x.scale(-1,1)}x.drawImage(video,g.sx,g.sy,g.sw,g.sh,0,0,W,H);x.restore()}
function lmToStage(p,g,W,H){let X=(p.x*g.vw-g.sx)/g.sw*W;const Y=(p.y*g.vh-g.sy)/g.sh*H;if(g.mir)X=W-X;return{x:X,y:Y}}
let liveRAF=0,aidT=0;
const liveNeeded=()=>C.on&&((['portrait','ar','stopmotion'].includes(C.mode)||cineOn())||(typeof proLive==='function'&&proLive())||$('#aidHist').checked||$('#aidZebra').checked||$('#aidPeak').checked);
function startLive(){$('#liveCv').style.display=(C.mode==='portrait'||C.mode==='stopmotion'||cineOn())&&C.on?'block':'none';$('#liveHist').style.display=$('#aidHist').checked&&C.on?'block':'none';if(!$('#aidZebra').checked&&!$('#aidPeak').checked)clearCv('aidCv');
 if(!liveRAF&&liveNeeded())liveRAF=requestAnimationFrame(liveTick)}
function stopLive(){cancelAnimationFrame(liveRAF);liveRAF=0;['liveCv','arCv','aidCv'].forEach(clearCv);$('#liveHist').style.display='none';$('#liveCv').style.display='none'}
['aidHist','aidZebra','aidPeak'].forEach(id=>$('#'+id).onchange=startLive);
function liveTick(ts){liveRAF=0;if(!liveNeeded()){stopLive();return}if(!video.videoWidth){liveRAF=requestAnimationFrame(liveTick);return}const g=camGeom();
 if(C.mode==='portrait'||cineOn()){if(!C.segBusy&&!C.aiFail){C.segBusy=true;segment(video).then(m=>{C.segMask=m}).catch(e=>{C.aiFail=true;toast('AI unavailable: '+(e.message||e))}).finally(()=>{C.segBusy=false})}drawPortraitLive(g)}
 if(C.mode==='ar'){if(!C.faceBusy&&!C.aiFail){C.faceBusy=true;detectFaces(video,false).then(f=>{C.faceLm=f}).catch(e=>{C.aiFail=true;toast('AI unavailable: '+(e.message||e))}).finally(()=>{C.faceBusy=false})}drawARLive(g)}
 if(C.mode==='stopmotion')drawOnion();
 if(ts-aidT>90){aidT=ts;if($('#aidHist').checked||$('#aidZebra').checked||$('#aidPeak').checked||(typeof proLive==='function'&&proLive()))drawAids(g)}
 liveRAF=requestAnimationFrame(liveTick)}
let ptSmall=null,ptTmp=null;
function drawPortraitLive(g){const cv=$('#liveCv'),[W,H]=sizeCv(cv),x=cv.getContext('2d'),bg=$('#ptBg').value;
 if(!C.segMask){drawVideoCrop(x,W,H,g);return}
 if(bg==='color'){x.fillStyle=$('#ptColor').value;x.fillRect(0,0,W,H)}
 else{const f=Math.max(4,Math.round(+$('#ptBlur').value/1.4));ptSmall=ptSmall||mk(2,2);ptSmall.width=Math.max(2,Math.round(W/f));ptSmall.height=Math.max(2,Math.round(H/f));const sx=ptSmall.getContext('2d');if(bg==='bw')sx.filter='grayscale(1)';drawVideoCrop(sx,ptSmall.width,ptSmall.height,g);sx.filter='none';
  x.imageSmoothingQuality='high';x.drawImage(ptSmall,0,0,W,H);if(bg==='bw'&&typeof sx.filter!=='string'){x.globalCompositeOperation='saturation';x.fillStyle='#888';x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over'}}
 ptTmp=ptTmp||mk(2,2);if(ptTmp.width!==W||ptTmp.height!==H){ptTmp.width=W;ptTmp.height=H}const t=ptTmp.getContext('2d');t.clearRect(0,0,W,H);const m=C.segMask,mx=m.width/g.vw,my=m.height/g.vh;
 t.save();if(g.mir){t.translate(W,0);t.scale(-1,1)}t.drawImage(m,g.sx*mx,g.sy*my,g.sw*mx,g.sh*my,0,0,W,H);t.restore();t.globalCompositeOperation='source-in';drawVideoCrop(t,W,H,g);t.globalCompositeOperation='source-over';x.drawImage(ptTmp,0,0)}
function drawARLive(g){const cv=$('#arCv'),[W,H]=sizeCv(cv),x=cv.getContext('2d');x.clearRect(0,0,W,H);(C.faceLm||[]).forEach(lm=>drawAR(x,i=>lmToStage(lm[i],g,W,H),C.ar))}
function drawOnion(){const cv=$('#liveCv'),[W,H]=sizeCv(cv),x=cv.getContext('2d');x.clearRect(0,0,W,H);if($('#smOnion').checked&&C.sm.length){x.globalAlpha=.38;x.drawImage(C.sm[C.sm.length-1],0,0,W,H);x.globalAlpha=1}}
let aidSmall=null;
function drawAids(g){const z=$('#aidZebra').checked,pk=$('#aidPeak').checked,hs=$('#aidHist').checked;if(!z&&!pk&&!hs)return;const w=320,h=Math.max(2,Math.round(w*g.sh/g.sw));aidSmall=aidSmall||mk(2,2);aidSmall.width=w;aidSmall.height=h;
 const sx=ctx2(aidSmall);drawVideoCrop(sx,w,h,g);const d=sx.getImageData(0,0,w,h).data,L=new Float32Array(w*h);for(let p=0;p<w*h;p++)L[p]=.299*d[p*4]+.587*d[p*4+1]+.114*d[p*4+2];
 if(hs){const c=$('#liveHist'),x=c.getContext('2d'),bins=new Uint32Array(64);for(let p=0;p<L.length;p++)bins[Math.min(63,L[p]>>2)]++;const mx=Math.max(...bins.slice(1,63))||1;x.clearRect(0,0,c.width,c.height);x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<64;i++){const bh=Math.min(1,bins[i]/mx)*c.height*.92;x.fillRect(i*c.width/64,c.height-bh,c.width/64-1,bh)}}
 const cv=$('#aidCv'),[W,H]=sizeCv(cv),x=cv.getContext('2d');x.clearRect(0,0,W,H);if(!z&&!pk)return;const o=sx.createImageData(w,h),od=o.data,ph=Math.floor(performance.now()/120);
 for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++){const p=y*w+X,i=p*4;if(z&&L[p]>242&&((X+y+ph)&7)<3){od[i]=od[i+1]=od[i+2]=255;od[i+3]=220;continue}
  if(pk){const gx=L[p+1]-L[p-1],gy=L[p+w]-L[p-w];if(gx*gx+gy*gy>1800){od[i]=255;od[i+1]=40;od[i+2]=210;od[i+3]=255}}}
 sx.putImageData(o,0,0);x.imageSmoothingEnabled=false;x.drawImage(aidSmall,0,0,W,H)}
/* AR effects */
const ARFX=[['none','🚫'],['shades','🕶️'],['glasses','👓'],['crown','👑'],['cat','🐱'],['bunny','🐰'],['dog','🐶'],['hearts','😍'],['clown','🤡'],['flowers','🌸'],['devil','😈'],['halo','😇'],['mustache','🥸'],['party','🥳'],['stars','✨']];
ARFX.forEach(([k,ic],i)=>{const b=document.createElement('button');b.textContent=ic;b.title=k;if(k===C.ar)b.classList.add('on');b.onclick=()=>{C.ar=k;$$('#arGrid button').forEach(x=>x.classList.toggle('on',x===b))};$('#arGrid').appendChild(b)});
function drawAR(x,P,type){if(type==='none')return;const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);let le=mid(P(33),P(133)),re=mid(P(362),P(263));if(re.x<le.x)[le,re]=[re,le];
 const ed=dist(le,re),an=Math.atan2(re.y-le.y,re.x-le.x),em=mid(le,re),fw=dist(P(234),P(454)),top=P(10),nose=P(1),up={x:Math.sin(an),y:-Math.cos(an)},at=(p,k)=>({x:p.x+up.x*k,y:p.y+up.y*k});
 const emo=(ch,p,size,rot=an)=>{x.save();x.translate(p.x,p.y);x.rotate(rot);x.font=`${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(ch,0,0);x.restore()};
 const loc=(fn)=>{x.save();x.translate(em.x,em.y);x.rotate(an);fn(ed);x.restore()};
 switch(type){
 case'shades':emo('🕶️',{x:em.x+up.x*-ed*.05,y:em.y+up.y*-ed*.05},ed*2.3);break;
 case'glasses':emo('👓',em,ed*2.2);break;
 case'crown':emo('👑',at(top,fw*.32),fw*.85);break;
 case'hearts':emo('❤️',le,ed*.75);emo('❤️',re,ed*.75);break;
 case'clown':x.fillStyle='#e11d48';x.beginPath();x.arc(nose.x,nose.y,ed*.28,0,7);x.fill();x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.arc(nose.x-ed*.08,nose.y-ed*.09,ed*.07,0,7);x.fill();break;
 case'flowers':for(let i=0;i<7;i++){const t=(i/6-.5)*1.9,p={x:top.x+Math.sin(an+t)*fw*.55-up.x*fw*.02,y:top.y-Math.cos(t)*fw*.12+Math.sin(an)*Math.sin(t)*fw*.55-up.y*0};emo(i%2?'🌸':'🌼',{x:p.x+up.x*fw*.08,y:p.y+up.y*fw*.08},fw*.22)}break;
 case'halo':{const p=at(top,fw*.4);x.save();x.translate(p.x,p.y);x.rotate(an);x.strokeStyle='#fde047';x.shadowColor='#fde047';x.shadowBlur=ed*.4;x.lineWidth=ed*.12;x.beginPath();x.ellipse(0,0,fw*.32,fw*.08,0,0,7);x.stroke();x.restore();break}
 case'mustache':{const p=mid(nose,mid(P(13),P(0)));x.save();x.translate(p.x,p.y);x.rotate(an);x.fillStyle='#3b2416';const s=ed*.55;x.beginPath();x.moveTo(0,-s*.1);x.bezierCurveTo(s*.4,-s*.45,s*1.1,-s*.2,s*1.2,s*.25);x.bezierCurveTo(s*.8,0,s*.4,s*.2,0,s*.12);x.bezierCurveTo(-s*.4,s*.2,-s*.8,0,-s*1.2,s*.25);x.bezierCurveTo(-s*1.1,-s*.2,-s*.4,-s*.45,0,-s*.1);x.fill();x.restore();break}
 case'cat':case'bunny':case'devil':case'dog':{const base=at(top,fw*.05);x.save();x.translate(base.x,base.y);x.rotate(an);
  if(type==='cat'||type==='devil'){[-1,1].forEach(sd=>{x.fillStyle=type==='devil'?'#dc2626':'#1f2937';x.beginPath();x.moveTo(sd*fw*.42,0);x.lineTo(sd*fw*.3,-fw*.42);x.lineTo(sd*fw*.12,-fw*.05);x.closePath();x.fill();if(type==='cat'){x.fillStyle='#f9a8d4';x.beginPath();x.moveTo(sd*fw*.36,-fw*.04);x.lineTo(sd*fw*.3,-fw*.3);x.lineTo(sd*fw*.19,-fw*.07);x.closePath();x.fill()}})}
  if(type==='bunny'){[-1,1].forEach(sd=>{x.save();x.translate(sd*fw*.18,-fw*.35);x.rotate(sd*.15);x.fillStyle='#f8fafc';x.beginPath();x.ellipse(0,0,fw*.1,fw*.36,0,0,7);x.fill();x.fillStyle='#fbcfe8';x.beginPath();x.ellipse(0,fw*.02,fw*.05,fw*.27,0,0,7);x.fill();x.restore()})}
  if(type==='dog'){[-1,1].forEach(sd=>{x.save();x.translate(sd*fw*.48,fw*.12);x.rotate(sd*.35);x.fillStyle='#92400e';x.beginPath();x.ellipse(0,0,fw*.13,fw*.3,0,0,7);x.fill();x.restore()})}
  x.restore();
  if(type==='cat'||type==='dog'){x.save();x.translate(nose.x,nose.y);x.rotate(an);x.fillStyle=type==='dog'?'#111':'#f472b6';x.beginPath();x.ellipse(0,0,ed*.2,ed*.13,0,0,7);x.fill();
   if(type==='cat'){x.strokeStyle='#111';x.lineWidth=Math.max(1,ed*.025);[-1,1].forEach(sd=>[-.12,0,.12].forEach(o=>{x.beginPath();x.moveTo(sd*ed*.25,o*ed);x.lineTo(sd*ed*.85,o*ed*1.8);x.stroke()}))}x.restore()}
  if(type==='dog'){const mo=P(17);x.save();x.translate(mo.x,mo.y);x.rotate(an);x.fillStyle='#f472b6';x.beginPath();x.ellipse(0,ed*.25,ed*.17,ed*.3,0,0,7);x.fill();x.restore()}break}
 case'party':{const p=at(top,fw*.05);x.save();x.translate(p.x,p.y);x.rotate(an-.25);const h=fw*.75,w=fw*.32;x.fillStyle='#8b5cf6';x.beginPath();x.moveTo(-w,0);x.lineTo(0,-h);x.lineTo(w,0);x.closePath();x.fill();x.fillStyle='#fde047';for(let i=1;i<4;i++){const y=-h*i/4,hw=w*(1-i/4);x.fillRect(-hw,y-h*.03,hw*2,h*.06)}x.fillStyle='#f472b6';x.beginPath();x.arc(0,-h,fw*.06,0,7);x.fill();x.restore();break}
 case'stars':{const t=performance.now()/600;for(let i=0;i<6;i++){const a=t+i*Math.PI/3;emo(i%2?'✨':'⭐',{x:top.x+Math.cos(a)*fw*.55,y:top.y+fw*.05+Math.sin(a)*fw*.14},fw*.14,0)}break}
 }}
/* tap to focus/expose & lock */
stage.addEventListener('pointerdown',e=>{if(!C.on||e.target.closest('button,a,#camMsg'))return;const r=stage.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height,ring=$('#focusRing');
 ring.style.left=px*100+'%';ring.style.top=py*100+'%';ring.classList.remove('on');void ring.offsetWidth;ring.classList.add('on');setTimeout(()=>ring.classList.remove('on'),900);
 const tr=C.stream?.getVideoTracks()[0],caps=tr?.getCapabilities?.()||{};if(!video.videoWidth)return;const g=camGeom(),nx=(g.sx+(g.mir?1-px:px)*g.sw)/g.vw,ny=(g.sy+py*g.sh)/g.vh;
 if('pointsOfInterest' in caps||(tr&&tr.getSupportedConstraints&&0)){const adv={pointsOfInterest:[{x:nx,y:ny}]};if((caps.focusMode||[]).includes('single-shot'))adv.focusMode='single-shot';tr.applyConstraints({advanced:[adv]}).catch(()=>{})}});
$('#lockBtn').onclick=async()=>{const tr=C.stream?.getVideoTracks()[0];if(!tr){toast('Start the camera first');return}const caps=tr.getCapabilities?.()||{},adv={},want=C.locked?'continuous':'manual';
 ['focusMode','exposureMode','whiteBalanceMode'].forEach(k=>{if((caps[k]||[]).includes(want))adv[k]=want});if(!Object.keys(adv).length){toast('This camera doesn’t allow focus/exposure lock from the browser');return}
 try{await tr.applyConstraints({advanced:[adv]});C.locked=!C.locked;$('#lockBtn').classList.toggle('on',C.locked);toast(C.locked?'Focus & exposure locked':'Auto focus & exposure')}catch(e){toast('Lock not supported here')}};
/* shutter by mode */
async function shoot(){if(!C.on){await camStart();if(!C.on)return}const m=C.mode;
 if(m==='video'){toggleRec();return}if(m==='timelapse'){toggleTimelapse();return}if(m==='stopmotion'){smAdd();return}
 if(C.busy)return;C.busy=true;
 try{const t=+$('#camTimer').value;if(t&&m!=='booth')await countdown(t);
  if(m==='burst'){const n=clamp(+$('#burstN').value,2,60),iv=Math.max(0,+$('#burstI').value);for(let i=0;i<n;i++){await takeOne(false);if(i<n-1)await sleep(iv)}toast(`${n} shots saved to Gallery`)}
  else if(m==='night')await takeNight();else if(m==='booth')await takeBooth();else if(m==='gif')await takeGif();
  else if(m==='portrait'||m==='beauty'||m==='ar')await takeAI(m);else if(m==='doc')await takeDoc();else await takeOne($('#autoEdit').checked)}
 catch(e){toast('Capture failed: '+(e.message||e));aiStatus('')}finally{C.busy=false}}
async function takeAI(m){const done=await flashFx();let c=grabFrame();done();shutterSound();if(!c)return;const W=c.width,H=c.height,mx=Math.max(W,H);aiStatus('Processing…');
 if(m==='portrait'){const sm=await segment(c),mask=refineMask(sm,W,H,mx*.004),bgm=$('#ptBg').value,bg=mk(W,H),bx=bg.getContext('2d');
  if(bgm==='blur')bx.drawImage(cheapBlur(c,Math.round(+$('#ptBlur').value/1000*mx*1.5)),0,0);else if(bgm==='bw')bx.drawImage(processImage(c,{...DEF,saturation:-100},null,null),0,0);else{bx.fillStyle=$('#ptColor').value;bx.fillRect(0,0,W,H)}
  const p=cloneC(c),px=p.getContext('2d');px.globalCompositeOperation='destination-in';px.drawImage(mask,0,0);bx.drawImage(p,0,0);c=bg}
 else{const faces=await detectFaces(c,true);if(!faces.length)toast('No face found — saved without effect');
  else if(m==='beauty')c=applyFace(c,faces,{smooth:+$('#btSmooth').value,bright:+$('#btBright').value,eyes:+$('#btEyes').value,slim:+$('#btSlim').value,eyeBright:+$('#btBright').value*.6});
  else{const x=c.getContext('2d');faces.forEach(lm=>drawAR(x,i=>({x:lm[i].x*W,y:lm[i].y*H}),C.ar))}}
 aiStatus('');await finalizeShot(c,$('#autoEdit').checked)}
async function takeDoc(){const done=await flashFx();const c=grabFrame();done();shutterSound();if(!c)return;const it=await finalizeShot(c,false);await loadSource(it.url,'document');setTool('geo');$('#quadOn').checked=true;resetQuad();toast('Drag the corners onto the page, then Flatten')}
setCamMode('photo');
