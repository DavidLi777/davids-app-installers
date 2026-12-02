'use strict';
/* ===== Lumina v8: auto-ISO range, two-stage shutter, customizable camera panel, ISO-adaptive grain, hold-to-magnify, preview shots, filename tokens, double-tap action, HDR tone mapping choice, haptics ===== */
/* auto ISO range (keeps exposure by trading ISO for shutter time where the camera allows it) */
let isoManaged=false;setInterval(()=>{if(!C.on||!['auto','P'].includes(getExpMode()))return;const c=pcaps(),s=psets(),tr=ptrack();if(!c.iso||!(c.iso.max>c.iso.min)||!s.iso||!c.exposureTime)return;
 const mn=Math.max(c.iso.min,+$('#isoMin').value||c.iso.min),mx=Math.min(c.iso.max,+$('#isoMax').value||c.iso.max);
 if(!isoManaged&&(s.iso>mx||s.iso<mn)){const iso=clamp(s.iso,mn,mx),et=clamp((s.exposureTime||333)*s.iso/iso,c.exposureTime.min,c.exposureTime.max);tr.applyConstraints({advanced:[{exposureMode:'manual',iso,exposureTime:et}]}).then(()=>{isoManaged=true}).catch(()=>{})}
 else if(isoManaged&&PRO.lastL>.62){tr.applyConstraints({advanced:[{exposureMode:'continuous'}]}).catch(()=>{});isoManaged=false}},1000);
['isoMin','isoMax'].forEach(id=>$('#'+id).addEventListener('change',()=>{const c=pcaps();if(C.on&&!(c.iso&&c.iso.max>c.iso.min))toast('This camera doesn’t report ISO to the browser, so the auto-ISO range can’t be enforced here')}));
/* haptics + two-stage shutter */
const buzz=ms=>{if($('#haptic').checked&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
let halfT=0,halfLocked=false;
$('#shutter').addEventListener('pointerdown',()=>{buzz(12);if(!$('#halfPress').checked||!C.on||(C.mode==='longexp'&&$('#leBulb').checked))return;halfT=setTimeout(async()=>{halfLocked=true;buzz([8,40,8]);const c=pcaps(),tr=ptrack(),adv={};
 ['focusMode','exposureMode'].forEach(k=>{if((c[k]||[]).includes('manual'))adv[k]='manual'});if(Object.keys(adv).length)tr.applyConstraints({advanced:[adv]}).catch(()=>{});const r=$('#focusRing');r.style.left='50%';r.style.top='50%';r.classList.add('on');$('#camBadge').style.display='block';$('#camBadge').textContent='AE/AF LOCK — release to shoot'},350)});
['pointerup','pointerleave','pointercancel'].forEach(t=>$('#shutter').addEventListener(t,()=>{clearTimeout(halfT);if(!halfLocked)return;halfLocked=false;setTimeout(()=>{const c=pcaps(),tr=ptrack(),adv={};['focusMode','exposureMode'].forEach(k=>{if((c[k]||[]).includes('continuous'))adv[k]='continuous'});if(tr&&Object.keys(adv).length)tr.applyConstraints({advanced:[adv]}).catch(()=>{});$('#focusRing').classList.remove('on');if(!C.busy)$('#camBadge').style.display='none'},1200)}));
/* customizable camera panel: collapse any section, Simple / Pro layouts (remembered) */
(()=>{const side=$('.camSide'),secs=[...side.querySelectorAll(':scope > .sec')].filter(s=>!s.dataset.cm),col=new Set(store.get('camCollapsed',[]));
 const bar=document.createElement('div');bar.className='sec';bar.innerHTML='<div class="row" style="margin:0"><b class="grow">Controls</b><div class="seg" id="uiMode"><button data-val="simple">Simple</button><button data-val="pro">Pro</button></div><button id="uiExpand" title="Expand all">⊞</button><button id="uiCollapse" title="Collapse all">⊟</button></div>';side.prepend(bar);
 const set=(sec,c)=>{[...sec.children].forEach(ch=>{if(ch.tagName!=='H4')ch.style.display=c?'none':''});sec.querySelector('h4').style.opacity=c?.6:1};
 secs.forEach(sec=>{const h=sec.querySelector('h4');if(!h)return;h.style.cursor='pointer';h.title='Click to show/hide';const key=h.textContent.trim();set(sec,col.has(key));h.addEventListener('click',e=>{if(e.target.closest('button'))return;col.has(key)?col.delete(key):col.add(key);set(sec,col.has(key));store.set('camCollapsed',[...col])})});
 const SIMPLE=['Camera','Shooting','Composition & assists'];const apply=m=>{secs.forEach(sec=>{const k=(sec.querySelector('h4')||{}).textContent||'';sec.style.display=m==='simple'&&!SIMPLE.some(x=>k.startsWith(x))?'none':''});$$('#uiMode button').forEach(b=>b.classList.toggle('on',b.dataset.val===m));store.set('camUI',m)};
 $('#uiMode').addEventListener('click',e=>{const b=e.target.closest('button');if(b)apply(b.dataset.val)});apply(store.get('camUI','pro'));
 $('#uiExpand').onclick=()=>{col.clear();secs.forEach(s=>s.querySelector('h4')&&set(s,false));store.set('camCollapsed',[])};
 $('#uiCollapse').onclick=()=>{secs.forEach(s=>{const h=s.querySelector('h4');if(h){col.add(h.textContent.trim());set(s,true)}});store.set('camCollapsed',[...col])}})();
/* hold on the preview to magnify */
let holdT=0,holdStart=null;stage.addEventListener('pointerdown',e=>{if(!C.on||e.target.closest('button,#reviewBox,#camMsg,#sceneChip'))return;const r=stage.getBoundingClientRect();holdStart={x:e.clientX,y:e.clientY};
 holdT=setTimeout(()=>{PRO.loupePt={x:(holdStart.x-r.left)/r.width,y:(holdStart.y-r.top)/r.height};$('#loupeCv').style.display='block';buzz(10)},450)});
stage.addEventListener('pointermove',e=>{if(holdStart&&Math.hypot(e.clientX-holdStart.x,e.clientY-holdStart.y)>10)clearTimeout(holdT)});
['pointerup','pointercancel','pointerleave'].forEach(t=>stage.addEventListener(t,()=>{clearTimeout(holdT);holdStart=null;if(PRO.loupePt){PRO.loupePt=null;if(!$('#loupeOn').checked)$('#loupeCv').style.display='none'}}));
/* double-tap action */
function dblTapAction(){const a=$('#dblTap').value;if(a==='flip'){$('#flipBtn').click();return}if(a==='off')return;PRO.metPt=null;$('#meterRet').style.display='none';$('#meterMode').value='matrix';const c=pcaps(),tr=ptrack();
 if(tr){const adv={};if((c.focusMode||[]).includes('continuous'))adv.focusMode='continuous';if((c.exposureMode||[]).includes('continuous'))adv.exposureMode='continuous';if(Object.keys(adv).length)tr.applyConstraints({advanced:[adv]}).catch(()=>{})}toast('Focus & metering area cleared')}
/* filename tokens {ms} and {utc} */
{const prevName=window.nameFor;window.nameFor=function(it,ext){const d=new Date(it.date||Date.now()),u=d.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');return prevName(it,ext).replace('{ms}',String(d.getMilliseconds()).padStart(3,'0')).replace('{utc}',u)}}
$('#outName').title='Tokens: {date} {time} {ms} {utc} {n} {mode}';
/* preview shots: rolling 1.5 s buffer saved as a clip with each photo */
const PS=[];let psT=0;function psRun(){clearInterval(psT);PS.length=0;if(!$('#prevShots').checked)return;psT=setInterval(()=>{if(!C.on||C.rec||['video','timelapse','stopmotion','pano','interval','live'].includes(C.mode))return;const c=grabFrame();if(!c)return;PS.push(scaled(c,720));while(PS.length>15)PS.shift()},100)}
$('#prevShots').onchange=psRun;
/* capture-time wrapper: ISO-adaptive grain + preview shots */
{const prevFin=window.finalizeShot;window.finalizeShot=async function(c,open){const fg=$('#fgAmt'),keep=fg.value;let clip=null;
 if($('#prevShots').checked&&PS.length>4&&!['burst','interval','bracket','wbb','focus'].includes(C.mode))clip=PS.splice(0).map(withPreset);
 if($('#fgAdaptive').checked){const s=psets(),base=+keep||40,f=s.iso?clamp(Math.log2(s.iso/100)/4+.35,.2,1.6):clamp((.5-(PRO.lastL||.45))*2.2+.6,.2,1.6);fg.value=Math.round(clamp(base*f,0,100))}
 try{const it=await prevFin(c,open);if(clip)framesToVideo(clip,10).then(v=>addShot(v,'video')).then(()=>toast('Photo + preview clip saved')).catch(()=>{});return it}finally{fg.value=keep}}}
/* HDR tone mapping choice: radiance merge + Reinhard / filmic */
function mergeRadiance(cs,tone){const W=cs[0].width,H=cs[0].height,P=W*H,lin=new Float32Array(256);for(let i=0;i<256;i++)lin[i]=Math.pow(i/255,2.2);
 const ds=cs.map(c=>ctx2(c).getImageData(0,0,W,H).data),means=ds.map(d=>{let s=0;for(let i=0;i<d.length;i+=32)s+=lin[d[i+1]];return s/(d.length/32)}),ref=means[Math.floor(cs.length/2)]||1e-3,k=means.map(m=>Math.max(1e-3,m/ref));
 const rad=new Float32Array(P*3);let lsum=0;for(let p=0;p<P;p++){let ws=0,r=0,g=0,b=0;for(let i=0;i<ds.length;i++){const d=ds[i],z=(d[p*4]+d[p*4+1]+d[p*4+2])/3,w=Math.max(.02,1-Math.abs(z-127.5)/127.5);ws+=w;r+=w*lin[d[p*4]]/k[i];g+=w*lin[d[p*4+1]]/k[i];b+=w*lin[d[p*4+2]]/k[i]}
  rad[p*3]=r/ws;rad[p*3+1]=g/ws;rad[p*3+2]=b/ws;lsum+=Math.log(1e-4+.2126*rad[p*3]+.7152*rad[p*3+1]+.0722*rad[p*3+2])}
 const key=.18/Math.exp(lsum/P),out=mk(W,H),x=ctx2(out),o=x.createImageData(W,H),aces=v=>clamp(v*(2.51*v+.03)/(v*(2.43*v+.59)+.14),0,1);
 for(let p=0;p<P;p++)for(let c=0;c<3;c++){let v=rad[p*3+c]*key;v=tone==='filmic'?aces(v*1.6):v/(1+v)*1.6;o.data[p*4+c]=clamp(Math.pow(clamp(v,0,1),1/2.2)*255,0,255);o.data[p*4+3]=255}x.putImageData(o,0,0);return out}
{const prevMerge=window.mergeHDR;window.mergeHDR=function(cs,strength){const t=$('#hdrTone').value;if(t==='fusion')return prevMerge(cs,strength);const cap=3000,s=Math.min(1,cap/Math.max(cs[0].width,cs[0].height)),sc=cs.map(c=>s<1?resizeTo(c,Math.round(c.width*s),Math.round(c.height*s)):c);
 const r=mergeRadiance(alignStack(sc),t);return strength>0?processImage(r,{...DEF,clarity:Math.round(25*strength),vibrance:Math.round(15*strength)},null,null):r}}
psRun();
