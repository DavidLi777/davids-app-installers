'use strict';
/* ===== Lumina v6: stereo meters, TOD timecode, shutter angle, albums/notes/search, lens profiles, bracketing, film recipes, wake lock, spoken countdown, custom stamp, clip length/auto-split, live look, relight ===== */
/* timecode & shutter angle */
function tcNow(fps){if($('#tcTod').checked){const d=new Date(),ms=((d.getHours()*60+d.getMinutes())*60+d.getSeconds())*1000+d.getMilliseconds();return tcString(ms,fps)}return tcString(Math.max(0,recElapsed()),fps)}
function shutterLabel(v){const s=v/10000,fps=psets().frameRate||+$('#camFps').value||30;return $('#angleMode').checked?Math.round(360*fps*s)+'°':fmtShutter(s)}
$('#angleMode').onchange=()=>applyExpMode();
/* true stereo L/R meters */
function stereoMeters(ac,node){try{const sp=ac.createChannelSplitter(2),aL=ac.createAnalyser(),aR=ac.createAnalyser();aL.fftSize=aR.fftSize=512;node.connect(sp);sp.connect(aL,0);sp.connect(aR,1);
 if(!$('#vuOn').checked)return;$('#vuBar').style.display='none';$('#vuBar2').style.display='flex';const bL=new Float32Array(512),bR=new Float32Array(512),lvl=b=>{let p=0;for(const v of b)p=Math.max(p,Math.abs(v));return clamp((20*Math.log10(p||1e-5)+60)/60*100,0,100)};
 const loop=()=>{if(!VID.ac||VID.ac.state==='closed'){$('#vuBar2').style.display='none';return}aL.getFloatTimeDomainData(bL);aR.getFloatTimeDomainData(bR);$('#vuL').style.height=lvl(bL)+'%';$('#vuR').style.height=lvl(bR)+'%';requestAnimationFrame(loop)};loop()}catch(e){}}
/* gallery: albums, notes, search */
function albums(){return store.get('albums',[])}
function renderAlbumSel(){const s=$('#albumSel'),cur=s.value;s.innerHTML='<option value="">All albums</option>';albums().forEach(a=>{const o=document.createElement('option');o.value=a;o.textContent='📁 '+a;s.appendChild(o)});s.value=cur}
$('#albumAdd').onclick=()=>{const name=($('#albumName').value.trim()||$('#albumSel').value);if(!name){toast('Type an album name or pick one');return}if(!G.sel.size){toast('Tick photos or videos first');return}
 const A=albums();if(!A.includes(name)){A.push(name);store.set('albums',A)}G.sel.forEach(id=>{const m=metaOf(id);m.albums=[...new Set([...(m.albums||[]),name])]});metaSave();$('#albumName').value='';renderAlbumSel();$('#albumSel').value=name;renderGallery();toast(`Added ${G.sel.size} item(s) to “${name}”`)};
$('#albumSel').onchange=()=>renderGallery();$('#galSearch').oninput=()=>renderGallery();
{const prevR=window.renderGallery;window.renderGallery=function(){prevR();const cards=$$('#galGrid .card');if(cards.length!==G.items.length)return;const al=$('#albumSel').value,q=$('#galSearch').value.trim().toLowerCase();
 G.items.forEach((it,i)=>{const c=cards[i],m=META[it.id]||{};if(al&&!(m.albums||[]).includes(al))c.style.display='none';if(q&&!`${m.title||''} ${m.kw||''} ${m.caption||''} ${m.note||''} ${m.clip||''} ${(m.albums||[]).join(' ')} ${new Date(it.date).toLocaleString()}`.toLowerCase().includes(q))c.style.display='none';
  const n=document.createElement('input');n.type='text';n.placeholder='Add a note or keywords…';n.value=m.note||'';n.style.cssText='margin:0 8px 8px;width:calc(100% - 16px);font-size:11px';n.onchange=()=>{metaOf(it.id).note=n.value;metaSave()};c.appendChild(n);
  if(m.albums&&m.albums.length){const t=document.createElement('div');t.className='muted';t.style.cssText='padding:0 8px 6px;font-size:11px';t.textContent='📁 '+m.albums.join(', ');c.appendChild(t)}})}}
renderAlbumSel();
/* lens profiles */
const LENS={none:0,fisheye:85,wide:25,tele:0,macro:0,ana133:0,ana155:0};
$('#lensProf').onchange=e=>{const v=e.target.value,a=$('#anaF');if(v.startsWith('ana')){const f=v==='ana133'?'1.33':'1.55';if(![...a.options].some(o=>o.value===f)){const o=document.createElement('option');o.value=f;o.textContent=f+'×';a.appendChild(o)}a.value=f}else if(+a.value!==1)a.value='1';a.dispatchEvent(new Event('change'));
 if(v==='macro'){toast('Macro add-on: keep 2–4 cm from the subject; use the loupe and focus peaking');$('#loupeOn').checked=true;$('#aidPeak').checked=true;['loupeOn','aidPeak'].forEach(id=>$('#'+id).dispatchEvent(new Event('change')))}
 if(LENS[v])toast(`${e.target.selectedOptions[0].textContent}: distortion corrected in photos`)};
/* film recipes (Fujifilm-style JPEG settings) */
const RC=[['high','Highlight tone',-2,4],['shad','Shadow tone',-2,4],['color','Color',-4,4],['sharp','Sharpness',-4,4],['nr','Noise reduction',-4,4],['clar','Clarity',-5,5],['wbr','WB shift red',-9,9],['wbb','WB shift blue',-9,9]];
RC.forEach(([k,l,mn,mx])=>{const el=document.createElement('label');el.className='sl';el.innerHTML=`<div class="top"><span>${l}</span><span></span></div><input type="range" id="rc_${k}" min="${mn}" max="${mx}" step="${k==='high'||k==='shad'?.5:1}" value="0">`;$('#g_recipe').appendChild(el)});bindLabels($('#g_recipe'));
const BUILTIN={'Kodachrome 64 style':{sim:'Classic Chrome',high:0,shad:1,color:2,sharp:1,nr:-4,clar:3,cce:2,ccb:1,wbr:2,wbb:-5,dr:200},'Portra 400 style':{sim:'Classic Neg',high:-1,shad:-1,color:-1,sharp:-2,nr:-4,clar:-2,cce:1,ccb:0,wbr:2,wbb:-4,dr:400},
 'Cinestill 800T style':{sim:'Eterna (Cinema)',high:1,shad:2,color:2,sharp:-1,nr:-4,clar:-2,cce:2,ccb:2,wbr:-3,wbb:5,dr:400,hal:60},'Tri-X push style':{sim:'Acros (B&W)',high:2,shad:3,color:0,sharp:1,nr:-4,clar:3,cce:0,ccb:0,wbr:0,wbb:0,dr:100,grain:55},'Velvia landscape':{sim:'Velvia (Vivid)',high:0,shad:1,color:2,sharp:1,nr:-2,clar:2,cce:2,ccb:2,wbr:0,wbb:0,dr:200}};
const allRecipes=()=>({...BUILTIN,...store.get('recipes',{})});
function renderRecipes(){const s=$('#rcSel');s.innerHTML='<option value="">Recipes…</option>';Object.keys(allRecipes()).forEach(n=>{const o=document.createElement('option');o.value=n;o.textContent=(BUILTIN[n]?'':'★ ')+n;s.appendChild(o)})}renderRecipes();
function curRecipe(){const r={sim:PRESETS[C.preset][0],cce:+$('#rcCCE').value,ccb:+$('#rcCCB').value,dr:+$('#rcDR').value,grain:+$('#fgAmt').value,hal:+$('#fgHal').value};RC.forEach(([k])=>r[k]=+$('#rc_'+k).value);return r}
function setRecipe(r){RC.forEach(([k])=>{$('#rc_'+k).value=r[k]||0;$('#rc_'+k).dispatchEvent(new Event('input'))});$('#rcCCE').value=r.cce||0;$('#rcCCB').value=r.ccb||0;$('#rcDR').value=r.dr||100;
 if(r.grain!=null)$('#fgAmt').value=r.grain;if(r.hal!=null)$('#fgHal').value=r.hal;const i=PRESETS.findIndex(p=>p[0]===r.sim);if(i>=0){const b=$$('#filterStrip button')[i];if(b)b.click()}$('#rcOn').checked=true;applyVideoTransform()}
$('#rcLoad').onclick=()=>{const r=allRecipes()[$('#rcSel').value];if(!r){toast('Pick a recipe');return}setRecipe(r);toast('Recipe loaded: '+$('#rcSel').value)};
$('#rcOff').onclick=()=>{$('#rcOn').checked=false;applyVideoTransform();toast('Recipe off')};
$('#rcSave').onclick=()=>{const n=$('#rcName').value.trim()||'My recipe '+(Object.keys(store.get('recipes',{})).length+1),R=store.get('recipes',{});R[n]=curRecipe();store.set('recipes',R);renderRecipes();$('#rcSel').value=n;toast('Saved recipe “'+n+'”')};
$('#rcShare').onclick=()=>{const code='LUMINA-RECIPE:'+btoa(unescape(encodeURIComponent(JSON.stringify(curRecipe()))));$('#rcCode').value=code;const fb=()=>toast('Recipe code is in the box — copy and share it');try{navigator.clipboard.writeText(code).then(()=>toast('Recipe code copied — share it with anyone using Lumina'),fb)}catch(e){fb()}};
$('#rcImport').onclick=()=>{try{const t=$('#rcCode').value.trim().replace(/^LUMINA-RECIPE:/,''),r=JSON.parse(decodeURIComponent(escape(atob(t))));if(typeof r!=='object')throw 0;const clean={};['sim'].forEach(k=>{if(typeof r[k]==='string')clean[k]=r[k].slice(0,40)});RC.map(x=>x[0]).concat(['cce','ccb','dr','grain','hal']).forEach(k=>{if(isFinite(r[k]))clean[k]=+r[k]});setRecipe(clean);toast('Recipe imported')}catch(e){toast('That is not a valid recipe code')}};
['rcCCE','rcCCB','rcDR','rcOn'].forEach(id=>$('#'+id).addEventListener('change',()=>applyVideoTransform()));RC.forEach(([k])=>$('#rc_'+k).addEventListener('input',()=>applyVideoTransform()));
function recipeAdj(r){const dr=r.dr||100;return{...DEF,highlights:Math.round(r.high*10-(dr===200?20:dr===400?40:0)),shadows:Math.round(-r.shad*10+(dr>100?10:0)),saturation:Math.round(r.color*8),sharpen:Math.max(0,r.sharp)*15,noise:Math.max(0,r.nr)*12,clarity:r.clar*10,temperature:Math.round((r.wbr-r.wbb)*3.5),tint:Math.round((r.wbr+r.wbb)*1.5)}}
function chromeFx(c,cce,ccb){if(!cce&&!ccb)return c;const o=cloneC(c),x=ctx2(o),id=x.getImageData(0,0,o.width,o.height),d=id.data;
 for(let i=0;i<d.length;i+=4){const[h,s]=rgb2hsv(d[i],d[i+1],d[i+2]);let f=1;if(cce&&s>.55)f*=1-cce*.09*(s-.55)/.45;if(ccb&&h>185&&h<260&&s>.2)f*=1-ccb*.1*s;if(f!==1){d[i]*=f;d[i+1]*=f;d[i+2]*=f}}x.putImageData(id,0,0);return o}
/* preview & recording: recipe + live look */
{const prevCss=window.camCssFilter;window.camCssFilter=function(){let f=prevCss();const add=[];if($('#rcOn')&&$('#rcOn').checked){const r=curRecipe();add.push(`contrast(${(1+(r.high+r.shad)*.03-(r.dr>100?.05:0)).toFixed(3)}) saturate(${(1+r.color*.08).toFixed(3)})`)}
 const lc=+$('#lvCon').value,ls=+$('#lvSat').value;if(lc||ls)add.push(`contrast(${(1+lc/100).toFixed(2)}) saturate(${(1+ls/100).toFixed(2)})`);return add.length?((f==='none'?'':f+' ')+add.join(' ')):f}}
['lvCon','lvSat'].forEach(id=>$('#'+id).addEventListener('input',()=>applyVideoTransform()));
{const prevFin=window.finalizeShot;window.finalizeShot=async function(c,open){const lp=LENS[$('#lensProf').value];if(lp)c=geoWarp(c,{v:0,h:0,dist:lp,rot:0,scale:0});
 if($('#rcOn').checked){const r=curRecipe();c=processImage(c,recipeAdj(r),null,null);c=chromeFx(c,r.cce,r.ccb)}const lc=+$('#lvCon').value,ls=+$('#lvSat').value;if(lc||ls)c=processImage(c,{...DEF,contrast:lc,saturation:ls},null,null);return prevFin(c,open)}}
/* custom stamp */
{const prevStamp=window.drawStamp;window.drawStamp=function(c){if($('#outStamp').value!=='custom')return prevStamp(c);const d=new Date(),t=($('#stampText').value||'').replace('{date}',d.toLocaleDateString()).replace('{time}',d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}))
 .replace('{gps}',PRO.gps?`${PRO.gps.lat.toFixed(5)}, ${PRO.gps.lon.toFixed(5)}`:'').replace('{lens}',$('#lensProf').selectedOptions[0].textContent).replace('{mode}',C.mode).trim();if(!t)return c;
 const o=cloneC(c),x=o.getContext('2d'),fs=Math.round(Math.min(o.width,o.height)*.028);x.font=`600 ${fs}px system-ui,sans-serif`;x.textAlign='right';x.textBaseline='bottom';x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.75)';x.shadowBlur=fs*.3;x.fillText(t,o.width-fs,o.height-fs*.8);return o}}
/* unified bracketing */
async function takeBracket(){const type=$('#brType').value,n=+$('#brN').value,st=+$('#brStep').value,tr=ptrack(),c=pcaps(),s=psets(),ks=Array.from({length:n},(_,i)=>i-(n-1)/2),badge=$('#camBadge');badge.style.display='block';let saved=0;
 const grabSave=async lbl=>{badge.textContent=`● ${lbl}`;const f=grabFrame();if(f){await finalizeShot(f,false);saved++}};
 try{if(type==='ev'){if(c.exposureCompensation&&c.exposureCompensation.max>c.exposureCompensation.min){for(const k of ks){const v=clamp((s.exposureCompensation||0)+k*st,c.exposureCompensation.min,c.exposureCompensation.max);await tr.applyConstraints({advanced:[{exposureCompensation:v}]}).catch(()=>{});await sleep(450);await grabSave(`EV ${v>0?'+':''}${v.toFixed(1)}`)}await tr.applyConstraints({advanced:[{exposureCompensation:s.exposureCompensation||0}]}).catch(()=>{})}
   else{const f=grabFrame(),ev0=PRO.ev,hw=PRO.hwEV;for(const k of ks){PRO.ev=ev0+k*st;PRO.hwEV=false;badge.textContent=`● EV ${PRO.ev>0?'+':''}${PRO.ev.toFixed(1)}`;if(f){await finalizeShot(f,false);saved++}}PRO.ev=ev0;PRO.hwEV=hw}}
  else if(type==='wb'){const f=grabFrame(),k0=PRO.wbK,hw=PRO.hwWB,base=PRO.wbK||5600;for(const k of ks){PRO.wbK=base+k*st*800;PRO.hwWB=false;if(f){await finalizeShot(f,false);saved++}}PRO.wbK=k0;PRO.hwWB=hw}
  else{const key=type==='iso'?'iso':type==='shutter'?'exposureTime':'focusDistance',cap=c[key];if(!cap||!(cap.max>cap.min)){toast(`This camera doesn’t allow manual ${type==='iso'?'ISO':type==='shutter'?'shutter speed':'focus'} from the browser — try EV or WB bracketing`);return}
   const base=s[key]||(type==='focus'?(cap.min+cap.max)/2:cap.min*4);for(const k of ks){const v=type==='focus'?clamp(base+k*st*(cap.max-cap.min)/(n+1),cap.min,cap.max):clamp(base*Math.pow(2,k*st),cap.min,cap.max);
    await tr.applyConstraints({advanced:[type==='focus'?{focusMode:'manual',focusDistance:v}:{exposureMode:'manual',[key]:v}]}).catch(()=>{});await sleep(500);await grabSave(type==='iso'?'ISO '+Math.round(v):type==='shutter'?fmtShutter(v/10000):v.toFixed(2)+' m')}
   tr.applyConstraints({advanced:[type==='focus'?{focusMode:'continuous'}:{exposureMode:'continuous'}]}).catch(()=>{})}
  shutterSound();toast(`${type.toUpperCase()} bracket: ${saved} frames saved`)}finally{badge.style.display='none'}}
Object.assign(MODEHINT,{bracket:'EV · ISO · shutter · focus · WB'});
{const prevShoot=window.shoot;window.shoot=async function(){if(C.mode!=='bracket')return prevShoot();if(!C.on){await camStart();if(!C.on)return}if(C.busy)return;C.busy=true;try{const t=+$('#camTimer').value;if(t)await countdown(t);await takeBracket()}catch(e){toast('Bracket failed: '+(e.message||e))}finally{C.busy=false}}}
/* wake lock & spoken countdown */
let wakeLock=null;async function wake(on){try{if(on&&$('#wakeOn').checked&&navigator.wakeLock&&!wakeLock){wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null})}else if(!on&&wakeLock){await wakeLock.release();wakeLock=null}}catch(e){}}
{const prevStart=window.camStart;window.camStart=async function(){await prevStart();if(C.on)wake(true)}}{const prevStop=window.camStop;window.camStop=function(){wake(false);return prevStop()}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&C.on)wake(true)});$('#wakeOn').onchange=e=>wake(e.target.checked&&C.on);
{const prevCd=window.countdown;window.countdown=async function(s){if($('#voiceCd').checked&&window.speechSynthesis){for(let i=s;i>0;i--)setTimeout(()=>{try{speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(String(i)))}catch(e){}},(s-i)*1000)}return prevCd(s)}}
/* max clip length & auto-split */
setInterval(async()=>{const mx=+$('#vidMax').value;if(!mx||!C.rec||C.rec.state!=='recording'||recElapsed()<mx*60000)return;if($('#vidSplit').checked){await toggleRec();setTimeout(()=>{if(!C.rec&&C.on&&C.stream)toggleRec()},900);toast('Clip limit reached — continuing in a new clip')}else{toggleRec();toast('Clip limit reached — recording stopped')}},1000);
/* relight (editor) */
let rlPicking=false;$('#rlPick').onclick=()=>{if(!E.base){toast('Open a photo first');return}rlPicking=true;toast('Click where the light should shine')};
ov.addEventListener('pointerdown',async e=>{if(!rlPicking)return;rlPicking=false;e.stopImmediatePropagation();const p=imgPt(e);try{await relight(p)}catch(err){toast('Relight failed: '+(err.message||err))}},true);
async function relight(p){prep(false);const W=E.base.width,H=E.base.height,m=maxDim(),int=+$('#rlInt').value/100,R=+$('#rlSize').value/100*m*.8,amb=+$('#rlAmb').value;toast('Relighting…',4000);await sleep(30);
 let mask=null;if($('#rlSubj').checked){try{mask=refineMask(await segment(E.base),W,H,m*.006)}catch(e){toast('AI unavailable — lighting the whole photo')}}
 const base=amb?processImage(E.base,{...DEF,exposure:Math.round(amb*.4)},null,null):E.base,out=cloneC(base),lt=mk(W,H),lx=lt.getContext('2d'),[r,g,b]=hex2rgb($('#rlColor').value),gr=lx.createRadialGradient(p.x,p.y,0,p.x,p.y,R);
 gr.addColorStop(0,`rgba(${r},${g},${b},${int})`);gr.addColorStop(.6,`rgba(${r},${g},${b},${int*.35})`);gr.addColorStop(1,`rgba(${r},${g},${b},0)`);lx.fillStyle=gr;lx.fillRect(0,0,W,H);if(mask){lx.globalCompositeOperation='destination-in';lx.drawImage(mask,0,0)}
 const ox=out.getContext('2d');ox.globalCompositeOperation='soft-light';ox.drawImage(lt,0,0);ox.globalCompositeOperation='screen';ox.globalAlpha=.55;ox.drawImage(lt,0,0);setBase(out,false);pushHist('Relight');toast('Relight applied — Ctrl+Z to undo')}
