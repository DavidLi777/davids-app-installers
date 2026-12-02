'use strict';
/* ===== Lumina v4: professional camera — HUD, scopes, false color, loupe, metering, exposure modes, WB, flash, zoom presets, guides, anamorphic, ghost ===== */
const PRO={ev:0,wbK:null,tint:0,ana:1,metPt:null,lastL:.45,hwWB:false,hwEV:false};
const ptrack=()=>C.stream&&C.stream.getVideoTracks()[0];
const pcaps=()=>{try{return ptrack()?.getCapabilities?.()||{}}catch(e){return{}}};
const psets=()=>{try{return ptrack()?.getSettings?.()||{}}catch(e){return{}}};
const getExpMode=seg('#expMode',()=>applyExpMode()),getTap=seg('#tapMode');
const fmtShutter=s=>!s?'auto':s>=.5?s.toFixed(s>=10?0:1)+'s':'1/'+Math.round(1/s);
/* software WB as an SVG colour matrix for the live preview */
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute"><filter id="lumWB" color-interpolation-filters="sRGB"><feColorMatrix id="lumWBm" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0"/></filter></svg>');
function swTemp(){return PRO.wbK&&!PRO.hwWB?clamp(Math.round((PRO.wbK-5600)/30),-100,100):0}
function updWBMatrix(){const t=swTemp()/100,u=PRO.tint/100,r=1+t*.18+u*.05,g=1-u*.12,b=1-t*.18+u*.05;$('#lumWBm').setAttribute('values',`${r} 0 0 0 0 0 ${g} 0 0 0 0 0 ${b} 0 0 0 0 0 1 0`)}
{const prevCss=window.camCssFilter;window.camCssFilter=function(){let f=prevCss();const add=[];if(PRO.ev&&!PRO.hwEV)add.push(`brightness(${Math.pow(2,PRO.ev).toFixed(3)})`);if(swTemp()||PRO.tint)add.push('url(#lumWB)');
 if(C.mode==='video'&&!$('#vidAssist').checked){const p=$('#vidProf').value;if(p==='flat')add.push('contrast(.8) saturate(.85) brightness(1.05)');if(p==='log')add.push('contrast(.6) saturate(.7) brightness(1.15)')}
 return add.length?((f==='none'?'':f+' ')+add.join(' ')):f}}
function proCaptureAdj(){const A={...DEF};let any=false;if(PRO.ev&&!PRO.hwEV){A.exposure=Math.round(PRO.ev*40);any=true}const t=swTemp();if(t){A.temperature=t;any=true}if(PRO.tint){A.tint=PRO.tint;any=true}return any?A:null}
$('#swEv').oninput=e=>{PRO.ev=+e.target.value;$('#swEvV').textContent=(PRO.ev>0?'+':'')+PRO.ev.toFixed(1);const c=pcaps();if(c.exposureCompensation&&['auto','P'].includes(getExpMode())){PRO.hwEV=true;ptrack().applyConstraints({advanced:[{exposureCompensation:clamp(PRO.ev,c.exposureCompensation.min,c.exposureCompensation.max)}]}).catch(()=>{PRO.hwEV=false})}else PRO.hwEV=false;applyVideoTransform()};
$('#wbPreset').onchange=e=>{const v=e.target.value,c=pcaps();PRO.wbK=v==='auto'?null:+v;PRO.hwWB=false;
 if(ptrack()){if(v==='auto'){if((c.whiteBalanceMode||[]).includes('continuous'))ptrack().applyConstraints({advanced:[{whiteBalanceMode:'continuous'}]}).catch(()=>{})}
  else if(c.colorTemperature&&c.colorTemperature.max>c.colorTemperature.min){PRO.hwWB=true;ptrack().applyConstraints({advanced:[{whiteBalanceMode:'manual',colorTemperature:clamp(PRO.wbK,c.colorTemperature.min,c.colorTemperature.max)}]}).catch(()=>{PRO.hwWB=false;updWBMatrix();applyVideoTransform()})}}
 updWBMatrix();applyVideoTransform()};
$('#wbTint').oninput=e=>{PRO.tint=+e.target.value;updWBMatrix();applyVideoTransform()};
/* exposure modes */
function applyExpMode(){const m=getExpMode(),c=pcaps(),tr=ptrack(),box=$('#expHw');box.innerHTML='';if(!tr){box.textContent='Start the camera to use exposure modes.';return}
 const hasT=c.exposureTime&&c.exposureTime.max>c.exposureTime.min,hasI=c.iso&&c.iso.max>c.iso.min,s=psets();
 if(m==='auto'||m==='P'){if((c.exposureMode||[]).includes('continuous'))tr.applyConstraints({advanced:[{exposureMode:'continuous'}]}).catch(()=>{});box.textContent=m==='P'?'Program: the camera picks shutter and ISO; use EV to bias it.':'Fully automatic exposure.';return}
 const need=m==='S'?[hasT]:m==='ISO'?[hasI]:[hasT,hasI];if(need.some(x=>!x)){box.textContent='This camera/browser doesn’t allow manual '+(m==='ISO'?'ISO':m==='S'?'shutter speed':'shutter and ISO')+' — using software exposure (EV) instead.';return}
 const mkS=(label,min,max,val,fmt,apply)=>{const el=document.createElement('label');el.className='sl';el.innerHTML=`<div class="top"><span>${label}</span><span></span></div><input type="range" min="0" max="1000" value="0">`;const i=el.querySelector('input'),o=el.querySelector('.top span:last-child');i.dataset.b=1;
  const toV=p=>min*Math.pow(max/min,p/1000),toP=v=>Math.round(Math.log(v/min)/Math.log(max/min)*1000);i.value=toP(clamp(val||min,min,max));o.textContent=fmt(toV(+i.value));i.oninput=()=>{const v=toV(+i.value);o.textContent=fmt(v);apply(v)};box.appendChild(el);apply(toV(+i.value))};
 const adv={exposureMode:'manual'};const push=()=>tr.applyConstraints({advanced:[{...adv}]}).catch(()=>toast('Camera rejected that exposure'));
 if(m==='S'||m==='M')mkS('Shutter speed',Math.max(1,c.exposureTime.min),c.exposureTime.max,s.exposureTime||333,v=>shutterLabel(v),v=>{adv.exposureTime=v;push()});
 if(m==='ISO'||m==='M')mkS('ISO',Math.max(1,c.iso.min),c.iso.max,s.iso||100,v=>Math.round(v),v=>{adv.iso=Math.round(v);push()})}
/* flash */
async function setTorch(on){const tr=ptrack();if(tr&&pcaps().torch)try{await tr.applyConstraints({advanced:[{torch:on}]});return true}catch(e){}return false}
$('#flashMode').onchange=e=>{setTorch(e.target.value==='torch').then(ok=>{if(e.target.value==='torch'&&!ok)toast('No controllable torch on this camera')})};
{const prevFlash=window.flashFx;window.flashFx=async function(){const fm=$('#flashMode').value;if(fm==='on'||(fm==='auto'&&PRO.lastL<.22)){if(await setTorch(true)){await sleep(500);return()=>{setTorch(false)}}const sf=$('#screenFlash'),was=sf.checked;sf.checked=true;const done=await prevFlash();sf.checked=was;return done}return prevFlash()}}
/* zoom presets & lens switching */
[.5,1,2,3,5].forEach(z=>{const b=document.createElement('button');b.textContent=(z<1?'.5':z)+'×';b.style.cssText='padding:3px 8px;border-radius:999px;background:rgba(0,0,0,.55);color:#fff;border:1px solid rgba(255,255,255,.3);font-size:12px';
 b.onclick=async e=>{e.stopPropagation();const c=pcaps(),tr=ptrack();if(!tr)return;if(c.zoom&&z>=c.zoom.min&&z<=c.zoom.max){await tr.applyConstraints({advanced:[{zoom:z}]}).catch(()=>{});C.dz=1}
  else if(z<1){const ds=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput'&&/ultra|0[.,]5|wide angle/i.test(d.label));if(ds.length){C.deviceId=ds[0].deviceId;camStart();toast('Switched to ultra-wide lens')}else{toast('No ultra-wide lens available to the browser');return}}
  else C.dz=z;$('#dz').value=C.dz;$('#dzV').textContent=C.dz.toFixed(1)+'×';applyVideoTransform();$$('#zoomPresets button').forEach(x=>x.classList.toggle('on',x===b))};$('#zoomPresets').appendChild(b)});
/* ghost overlay */
$('#ghostBtn').onclick=()=>$('#ghostIn').click();$('#ghostIn').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;$('#ghostImg').src=URL.createObjectURL(f);$('#ghostImg').style.display='block'};
$('#ghostLast').onclick=()=>{const it=G.items.find(i=>i.type==='image');if(!it){toast('No photos yet');return}$('#ghostImg').src=it.url;$('#ghostImg').style.display='block'};
$('#ghostOff').onclick=()=>{$('#ghostImg').style.display='none'};$('#ghostOp').oninput=e=>{$('#ghostImg').style.opacity=e.target.value/100};
/* anamorphic desqueeze */
{const prevAR=window.stageAR;window.stageAR=function(){if(PRO.ana!==1&&video.videoWidth)return video.videoWidth/video.videoHeight*PRO.ana;return prevAR()}}
$('#anaF').onchange=e=>{PRO.ana=+e.target.value;if(PRO.ana!==1)$('#camAR').value='full';video.style.objectFit=PRO.ana!==1?'fill':'cover';fitStage();toast(PRO.ana!==1?`Desqueezing ${PRO.ana}× (preview, photos and video)`:'Desqueeze off')};
{const prevGrab=window.grabFrame;window.grabFrame=function(){const c=prevGrab();if(!c||PRO.ana===1)return c;const o=mk(Math.round(c.width*PRO.ana),c.height);o.getContext('2d').drawImage(c,0,0,o.width,o.height);return o}}
/* frame guides & safe areas */
{const prevGrid=window.drawGrid;window.drawGrid=function(){prevGrid();const c=$('#gridCv'),x=c.getContext('2d'),W=c.width,H=c.height,g=$('#guide').value;x.save();x.shadowBlur=0;
 if(g!=='none'){const ar=g==='custom'?(+$('#guideCustom').value||2):+g;let w=W,h=W/ar;if(h>H){h=H;w=H*ar}const X=(W-w)/2,Y=(H-h)/2;x.fillStyle=`rgba(0,0,0,${(+($('#guideOp')||{value:50}).value/100).toFixed(2)})`;x.fillRect(0,0,W,Y);x.fillRect(0,Y+h,W,H-Y-h);x.fillRect(0,Y,X,h);x.fillRect(X+w,Y,W-X-w,h);x.strokeStyle=($('#guideColor')||{value:'#fff'}).value;x.lineWidth=1.5;x.strokeRect(X,Y,w,h)}
 if($('#safeOn').checked){x.setLineDash([6,5]);x.strokeStyle='rgba(255,255,255,.7)';[[.93,'Action'],[.9,'Title']].forEach(([f])=>{x.strokeRect(W*(1-f)/2,H*(1-f)/2,W*f,H*f)});x.setLineDash([])}x.restore()};
 $('#camGrid').onchange=drawGrid;$('#guide').onchange=drawGrid;$('#guideCustom').oninput=drawGrid;$('#safeOn').onchange=drawGrid}
/* metering & split exposure point */
stage.addEventListener('pointerdown',e=>{if(!C.on||e.target.closest('button,a,#camMsg,#reviewBox'))return;const tm=getTap();if(tm==='focus')return;const r=stage.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
 PRO.metPt={x:px,y:py};const ret=$('#meterRet');ret.style.left=px*100+'%';ret.style.top=py*100+'%';ret.style.display='block';$('#meterMode').value='spot';setTimeout(()=>exposeAtPoint(),120);if(tm==='expose')e.stopImmediatePropagation()},true);
function exposeAtPoint(){const L=PRO.spotL;if(L==null)return;const ev=clamp(Math.log2(.46/Math.max(.02,L)),-2,2),c=pcaps();
 if(c.exposureCompensation&&['auto','P'].includes(getExpMode())){const v=clamp((psets().exposureCompensation||0)+ev,c.exposureCompensation.min,c.exposureCompensation.max);ptrack().applyConstraints({advanced:[{exposureCompensation:v}]}).catch(()=>{});PRO.hwEV=true;PRO.ev=+v.toFixed(1)}
 else{PRO.hwEV=false;PRO.ev=clamp(+(PRO.ev+ev).toFixed(1),-3,3)}$('#swEv').value=PRO.ev;$('#swEvV').textContent=(PRO.ev>0?'+':'')+PRO.ev.toFixed(1);applyVideoTransform()}
/* monitoring: replaces the live assist renderer */
const proLive=()=>$('#scope').value!=='none'||$('#falseColor').checked||$('#loupeOn').checked||$('#hudOn').checked;
['scope','falseColor','loupeOn','hudOn','meterMode'].forEach(id=>$('#'+id).addEventListener('change',()=>{$('#monCv').style.display=$('#scope').value!=='none'?'block':'none';$('#loupeCv').style.display=$('#loupeOn').checked?'block':'none';startLive();hud()}));
let aidSmall2=null;
window.drawAids=function(g){const z=$('#aidZebra').checked,pk=$('#aidPeak').checked,hs=$('#aidHist').checked,fc=$('#falseColor').checked,sc=$('#scope').value,lp=$('#loupeOn').checked||!!PRO.loupePt;
 const w=320,h=Math.max(2,Math.round(w*g.sh/g.sw*(PRO.ana===1?1:1/PRO.ana)));aidSmall2=aidSmall2||mk(2,2);aidSmall2.width=w;aidSmall2.height=h;const sx=ctx2(aidSmall2);drawVideoCrop(sx,w,h,g);const d=sx.getImageData(0,0,w,h).data,L=new Float32Array(w*h);
 for(let p=0;p<w*h;p++)L[p]=.299*d[p*4]+.587*d[p*4+1]+.114*d[p*4+2];
 // metering
 let s=0,ws=0;const mm=$('#meterMode').value;for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){let wt=1;const nx=x/w,ny=y/h;if(mm==='center')wt=Math.exp(-((nx-.5)**2+(ny-.5)**2)/.045);else if(mm==='spot'&&PRO.metPt){const dd=(nx-PRO.metPt.x)**2+(ny-PRO.metPt.y)**2;wt=dd<.0025?1:0}s+=L[y*w+x]*wt;ws+=wt}
 const mL=ws?s/ws/255:.45;PRO.lastL=mL;if(PRO.metPt){let a=0,n=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if((x/w-PRO.metPt.x)**2+(y/h-PRO.metPt.y)**2<.0025){a+=L[y*w+x];n++}PRO.spotL=n?a/n/255:null}
 const evOff=Math.log2(Math.max(.01,mL)/.46);PRO.evOff=evOff;$('#meterOut').textContent=`Meter (${mm}): ${Math.round(mL*100)}% · ${evOff>=0?'+':''}${evOff.toFixed(1)} EV vs mid-grey${Math.abs(evOff)>.4?` · try ${evOff>0?'−':'+'}${Math.abs(evOff).toFixed(1)} EV`:' · well exposed'}`;
 if(hs){const c=$('#liveHist'),x=c.getContext('2d'),bins=new Uint32Array(64);for(let p=0;p<L.length;p++)bins[Math.min(63,L[p]>>2)]++;const mx=Math.max(...bins.slice(1,63))||1;x.clearRect(0,0,c.width,c.height);x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<64;i++){const bh=Math.min(1,bins[i]/mx)*c.height*.92;x.fillRect(i*c.width/64,c.height-bh,c.width/64-1,bh)}}
 if(sc!=='none')drawScope(sc,d,L,w,h);
 const cv=$('#aidCv'),[W,H]=sizeCv(cv),x=cv.getContext('2d');x.clearRect(0,0,W,H);
 if(z||pk||fc){const o=sx.createImageData(w,h),od=o.data,ph=Math.floor(performance.now()/120),zt=+$('#zebraT').value/100*255,[pr,pg,pb]=$('#peakC').value.split(',').map(Number),pth=4000-+$('#peakS').value*36;
  for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++){const p=y*w+X,i=p*4,l=L[p];
   if(fc){const ire=l/2.55;const c=ire<3?[110,40,160]:ire<12?[40,80,220]:ire<38?[95,95,95]:ire<52?[40,180,70]:ire<62?[150,150,150]:ire<78?[235,140,170]:ire<95?[205,205,205]:ire<99?[240,220,40]:[230,40,40];od[i]=c[0];od[i+1]=c[1];od[i+2]=c[2];od[i+3]=255}
   if(z&&l>=zt&&((X+y+ph)&7)<3){od[i]=od[i+1]=od[i+2]=255;od[i+3]=230;continue}
   if(pk){const gx=L[p+1]-L[p-1],gy=L[p+w]-L[p-w];if(gx*gx+gy*gy>pth){od[i]=pr;od[i+1]=pg;od[i+2]=pb;od[i+3]=255}}}
  sx.putImageData(o,0,0);x.imageSmoothingEnabled=false;x.drawImage(aidSmall2,0,0,W,H)}
 if(lp){const c=$('#loupeCv'),lx=c.getContext('2d'),fp=PRO.loupePt||PRO.metPt||{x:.5,y:.5},cw=g.sw/6,ch=cw;let cx=g.sx+(g.mir?1-fp.x:fp.x)*g.sw,cy=g.sy+fp.y*g.sh;lx.save();if(g.mir){lx.translate(c.width,0);lx.scale(-1,1)}lx.drawImage(video,clamp(cx-cw/2,0,g.vw-cw),clamp(cy-ch/2,0,g.vh-ch),cw,ch,0,0,c.width,c.height);lx.restore();
  lx.strokeStyle='rgba(253,224,71,.8)';lx.beginPath();lx.moveTo(c.width/2-12,c.height/2);lx.lineTo(c.width/2+12,c.height/2);lx.moveTo(c.width/2,c.height/2-12);lx.lineTo(c.width/2,c.height/2+12);lx.stroke()}};
function drawScope(type,d,L,w,h){const c=$('#monCv'),x=c.getContext('2d'),W=c.width,H=c.height;x.clearRect(0,0,W,H);const img=x.createImageData(W,H),o=img.data;
 const plot=(px,py,r,g,b)=>{if(px<0||py<0||px>=W||py>=H)return;const i=((py|0)*W+(px|0))*4;o[i]=Math.min(255,o[i]+r);o[i+1]=Math.min(255,o[i+1]+g);o[i+2]=Math.min(255,o[i+2]+b);o[i+3]=255};
 if(type==='rgb'){const B=[new Uint32Array(256),new Uint32Array(256),new Uint32Array(256)];for(let p=0;p<w*h;p++)for(let k=0;k<3;k++)B[k][d[p*4+k]]++;const mx=Math.max(...B.map(b=>Math.max(...b.slice(2,254))))||1;
  x.globalCompositeOperation='lighter';['rgba(239,68,68,.8)','rgba(34,197,94,.8)','rgba(59,130,246,.8)'].forEach((col,k)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,H);for(let i=0;i<256;i++)x.lineTo(i/255*W,H-Math.min(1,B[k][i]/mx)*H*.95);x.lineTo(W,H);x.fill()});x.globalCompositeOperation='source-over';return}
 if(type==='wave'||type==='parade'){const cols=type==='parade'?3:1,pw=W/cols;for(let y=0;y<h;y+=1)for(let X=0;X<w;X+=1){const p=y*w+X;
   if(cols===1)plot(X/w*W,H-1-L[p]/255*(H-1),18,40,18);else for(let k=0;k<3;k++)plot(k*pw+X/w*pw,H-1-d[p*4+k]/255*(H-1),k===0?40:6,k===1?40:6,k===2?50:6)}
  x.putImageData(img,0,0);x.strokeStyle='rgba(255,255,255,.25)';[0,.25,.5,.75,1].forEach(f=>{x.beginPath();x.moveTo(0,H*f);x.lineTo(W,H*f);x.stroke()});return}
 if(type==='vector'){const cx=W/2,cy=H/2,R=H/2-6;for(let p=0;p<w*h;p+=1){const r=d[p*4],g=d[p*4+1],b=d[p*4+2],cb=-.1687*r-.3313*g+.5*b,cr=.5*r-.4187*g-.0813*b;plot(cx+cb/128*R,cy-cr/128*R,24,40,24)}
  x.putImageData(img,0,0);x.strokeStyle='rgba(255,255,255,.35)';x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(-2.2)*R,cy+Math.sin(-2.2)*R);x.stroke();
  x.fillStyle='rgba(255,255,255,.6)';x.font='10px system-ui';[['R',-1.97],['G',-4.1],['B',.33]].forEach(([t,a])=>x.fillText(t,cx+Math.cos(a)*(R-8)-3,cy+Math.sin(a)*(R-8)+3))}}
/* HUD */
let hudT=0;function hud(){const el=$('#proHud');if(!$('#hudOn').checked||!C.on){el.style.display='none';return}const s=psets(),c=pcaps(),parts=[];
 const et=s.exposureTime?s.exposureTime/10000:null,fps=s.frameRate||0;parts.push('ISO '+(s.iso?Math.round(s.iso):'auto'));parts.push(fmtShutter(et));
 if(et&&fps)parts.push(Math.round(360*fps*et)+'°');parts.push('EV '+(PRO.ev>0?'+':'')+PRO.ev.toFixed(1));parts.push(s.colorTemperature?Math.round(s.colorTemperature)+'K':PRO.wbK?PRO.wbK+'K':'AWB');
 parts.push((s.focusMode||'AF').toUpperCase().replace('CONTINUOUS','AF-C').replace('SINGLE-SHOT','AF-S').replace('MANUAL','MF'));if(s.width)parts.push(`${s.width}×${s.height}`+(fps?'@'+Math.round(fps):''));
 parts.push(getExpMode()==='auto'?'AUTO':getExpMode());if(PRO.ana!==1)parts.push('ANA '+PRO.ana+'×');if(PRO.batt)parts.push('🔋'+PRO.batt);if(PRO.left)parts.push(PRO.left);el.textContent=parts.join('  ·  ');el.style.display='block'}
setInterval(hud,700);
(async()=>{try{if(navigator.getBattery){const b=await navigator.getBattery(),u=()=>{PRO.batt=Math.round(b.level*100)+'%'+(b.charging?'⚡':'')};u();b.addEventListener('levelchange',u);b.addEventListener('chargingchange',u)}}catch(e){}
 try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();PRO.left='~'+Math.max(0,Math.floor((e.quota-e.usage)/3.5e6)).toLocaleString()+' photos left'}}catch(e){}})();
{const prevStart=window.camStart;window.camStart=async function(){await prevStart();if(C.on){applyExpMode();if($('#flashMode').value==='torch')setTorch(true);if($('#wbPreset').value!=='auto')$('#wbPreset').onchange({target:$('#wbPreset')});hud()}}}
$('#camStartBtn').onclick=()=>camStart();
updWBMatrix();
