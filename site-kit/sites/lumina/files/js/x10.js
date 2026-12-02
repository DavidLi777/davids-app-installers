'use strict';
/* ===== Lumina v10: editor scopes, point color, expand canvas, before/after export, culling, print & contact-sheet PDF, web gallery ===== */
/* ---------- editor scopes ---------- */
let scType='wave',scPend=0;
$('#scTypeEd').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;scType=b.dataset.val;$$('#scTypeEd button').forEach(x=>x.classList.toggle('on',x===b));
 $('#edScopeHint').textContent={wave:'Waveform: brightness across the frame, left to right. Top = white, bottom = black.',parade:'RGB parade: red, green and blue waveforms side by side. Matching levels in a neutral area = no color cast.',vector:'Vectorscope: hue around the circle, saturation outward. The dashed line is the skin-tone line.'}[scType];drawEdScope()});
function drawEdScope(){const cv=$('#edScope');if(!cv||!disp.width||E.tool!=='grade')return;const x=cv.getContext('2d'),W=cv.width,H=cv.height,s=scaled(disp,scType==='vector'?320:560),d=ctx2(s).getImageData(0,0,s.width,s.height).data,sw=s.width,sh=s.height;
 const acc=new Float32Array(W*H*3),put=(px,py,c,v)=>{if(px<0||py<0||px>=W||py>=H)return;acc[(py*W+px)*3+c]+=v};
 if(scType==='vector'){const cx=W/2,cy=H/2,R=H/2-8;for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],cb=-.1687*r-.3313*g+.5*b,cr=.5*r-.4187*g-.0813*b,px=Math.round(cx+cb/128*R),py=Math.round(cy-cr/128*R);put(px,py,0,r);put(px,py,1,g);put(px,py,2,b)}}
 else{const third=scType==='parade';for(let yy=0;yy<sh;yy++)for(let xx=0;xx<sw;xx++){const i=(yy*sw+xx)*4;if(third){for(let c=0;c<3;c++){const px=Math.round(c*W/3+xx/sw*(W/3-4)),py=Math.round((1-d[i+c]/255)*(H-1));put(px,py,c,255)}}
   else{const l=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2],px=Math.round(xx/sw*(W-1)),py=Math.round((1-l/255)*(H-1));put(px,py,0,180);put(px,py,1,255);put(px,py,2,180)}}}
 let mx=0;for(let i=0;i<acc.length;i++)if(acc[i]>mx)mx=acc[i];const g=Math.max(1,mx/(scType==='vector'?8:20)),img=x.createImageData(W,H),o=img.data;
 for(let p=0;p<W*H;p++){o[p*4]=Math.min(255,acc[p*3]/g*60);o[p*4+1]=Math.min(255,acc[p*3+1]/g*60);o[p*4+2]=Math.min(255,acc[p*3+2]/g*60);o[p*4+3]=255}x.putImageData(img,0,0);
 x.strokeStyle='rgba(255,255,255,.18)';x.fillStyle='rgba(255,255,255,.45)';x.font='10px system-ui';x.lineWidth=1;
 if(scType==='vector'){const cx=W/2,cy=H/2,R=H/2-8;[R,R*.75,R/2,R/4].forEach(r=>{x.beginPath();x.arc(cx,cy,r,0,7);x.stroke()});
  [['R',255,0,0],['Mg',255,0,255],['B',0,0,255],['Cy',0,255,255],['G',0,255,0],['Yl',255,255,0]].forEach(([n,r,g2,b])=>{const cb=-.1687*r-.3313*g2+.5*b,cr=.5*r-.4187*g2-.0813*b,px=cx+cb/128*R*.75,py=cy-cr/128*R*.75;x.strokeRect(px-5,py-5,10,10);x.fillText(n,px+7,py+3)});
  const r=224,g2=172,b=140,cb=-.1687*r-.3313*g2+.5*b,cr=.5*r-.4187*g2-.0813*b,a=Math.atan2(-cr,cb);x.setLineDash([4,4]);x.strokeStyle='rgba(255,200,150,.6)';x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);x.stroke();x.setLineDash([])}
 else{[0,25,50,75,100].forEach(v=>{const y=Math.round((1-v/100)*(H-1))+.5;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke();x.fillText(v,2,Math.max(10,y-2))});if(scType==='parade')[1,2].forEach(k=>{x.beginPath();x.moveTo(k*W/3,0);x.lineTo(k*W/3,H);x.stroke()})}}
{const pRen=window.render;window.render=function(){pRen();if(E.tool==='grade'){cancelAnimationFrame(scPend);scPend=requestAnimationFrame(drawEdScope)}}}
{const pT=window.setTool;window.setTool=function(t){const r=pT(t);if(t==='grade'){refreshPC();setTimeout(drawEdScope,50)}return r}}
/* ---------- point color ---------- */
const PC0=()=>({on:false,h:0,s:0,l:0,dh:0,ds:0,dl:0,r:25});
const pcOf=()=>E.grade.pc||(E.grade.pc=PC0());
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]}
function hsl2rgb(h,s,l){h=((h%360)+360)%360/360;if(!s)return[l*255,l*255,l*255];const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};return[f(h+1/3)*255,f(h)*255,f(h-1/3)*255]}
function applyPC(o,pc,show){const x=ctx2(o),id=x.getImageData(0,0,o.width,o.height),d=id.data;
 for(let i=0;i<d.length;i+=4){const [h,s,l]=rgb2hsl(d[i],d[i+1],d[i+2]);let dh=Math.abs(h-pc.h);if(dh>180)dh=360-dh;const w=Math.exp(-((dh/pc.r)**2)*1.5)*clamp((s-.05)/.15,0,1)*clamp(1-Math.abs(l-pc.l)/.6,0,1);
  if(show){if(w<.5){const y=.3*d[i]+.59*d[i+1]+.11*d[i+2];d[i]=d[i+1]=d[i+2]=y*.6}continue}if(w<.01)continue;
  const n=hsl2rgb(h+pc.dh*w,clamp(s*(1+pc.ds/100*w),0,1),clamp(l+pc.dl/100*.35*w,0,1));d[i]=n[0];d[i+1]=n[1];d[i+2]=n[2]}x.putImageData(id,0,0);return o}
{const pC=window.composite;window.composite=function(src,prev){let o=pC(src,prev);const pc=E.grade&&E.grade.pc;if(pc&&pc.on&&(pc.dh||pc.ds||pc.dl||(prev&&$('#pcShow').checked))){if(o===src||o===E.preCache?.c)o=cloneC(o);applyPC(o,pc,prev&&$('#pcShow').checked)}return o}}
function refreshPC(){const pc=pcOf();[['pcH','dh'],['pcS','ds'],['pcL','dl'],['pcR','r']].forEach(([id,k])=>{$('#'+id).value=pc[k];$('#'+id+'V').textContent=pc[k]});$('#pcSw').style.background=pc.on?`hsl(${pc.h},${pc.s*100}%,${pc.l*100}%)`:'transparent'}
[['pcH','dh'],['pcS','ds'],['pcL','dl'],['pcR','r']].forEach(([id,k])=>{const el=$('#'+id);el.oninput=()=>{pcOf()[k]=+el.value;$('#'+id+'V').textContent=el.value;if(!pcOf().on)toast('Pick a color first');scheduleRender()};el.onchange=()=>pushHist('Point color')});
$('#pcShow').onchange=()=>scheduleRender();$('#pcOff').onclick=()=>{E.grade.pc=PC0();refreshPC();scheduleRender();pushHist('Point color')};
let pcPicking=false;$('#pcPick').onclick=()=>{if(!E.base){toast('Open a photo first');return}pcPicking=true;ov.style.cursor='crosshair';toast('Click the color you want to change',2500)};
ov.addEventListener('pointerdown',e=>{if(!pcPicking)return;e.stopImmediatePropagation();e.preventDefault();pcPicking=false;ov.style.cursor='';const r=ov.getBoundingClientRect(),px=Math.floor((e.clientX-r.left)/r.width*E.prev.width),py=Math.floor((e.clientY-r.top)/r.height*E.prev.height);
 const src=composite(E.prev,true),dd=ctx2(src).getImageData(clamp(px-2,0,src.width-5),clamp(py-2,0,src.height-5),5,5).data;let R=0,G2=0,B=0;for(let i=0;i<dd.length;i+=4){R+=dd[i];G2+=dd[i+1];B+=dd[i+2]}const [h,s,l]=rgb2hsl(R/25,G2/25,B/25);
 if(s<.06){toast('That spot is almost grey — pick a more colorful area');return}Object.assign(pcOf(),{on:true,h,s,l});refreshPC();scheduleRender();pushHist('Point color');toast('Color picked — now adjust hue, saturation or luminance')},true);
{const pR=window.restore;window.restore=function(s){const r=pR(s);refreshPC();return r}}
/* ---------- expand canvas ---------- */
$('#exPct').oninput=()=>$('#exPctV').textContent=$('#exPct').value;$('#exAr').onchange=()=>{$('#exPct').closest('.row').style.display=$('#exAr').value==='pct'?'':'none'};
function expandCanvas(src,mode,arv,pct,col){const w0=src.width,h0=src.height;let W=w0,H=h0;if(arv==='pct'){W=Math.round(w0*(1+2*pct/100));H=Math.round(h0*(1+2*pct/100))}else{const ar=+arv;if(w0/h0<ar)W=Math.round(h0*ar);else H=Math.round(w0/ar)}
 if(W===w0&&H===h0)return null;const ox=Math.round((W-w0)/2),oy=Math.round((H-h0)/2),out=mk(W,H),x=ctx2(out);
 if(mode==='color'){x.fillStyle=col;x.fillRect(0,0,W,H)}
 else if(mode==='blur'){const s=Math.max(W/w0,H/h0);x.filter=`blur(${Math.round(Math.max(W,H)/40)}px) brightness(.9)`;x.drawImage(src,(W-w0*s)/2,(H-h0*s)/2,w0*s,h0*s);x.filter='none'}
 else{const sc=Math.min(1,1100/Math.max(W,H)),w=Math.round(W*sc),h=Math.round(H*sc),sx=Math.round(ox*sc),sy=Math.round(oy*sc),iw=w-2*sx,ih=h-2*sy,sm=mk(w,h),g=ctx2(sm);g.drawImage(src,sx,sy,iw,ih);
  const id=g.getImageData(0,0,w,h),hole=new Uint8Array(w*h);for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++)if(xx<sx||yy<sy||xx>=sx+iw||yy>=sy+ih)hole[yy*w+xx]=1;inpaint(id,hole);g.putImageData(id,0,0);
  if(mode==='smart'){const mir=mk(w,h),m=ctx2(mir);m.drawImage(sm,0,0);const fl=(fx,fy,dx,dy)=>{m.save();m.translate(dx,dy);m.scale(fx,fy);m.drawImage(src,0,0,iw,ih);m.restore()};
   fl(-1,1,sx,sy);fl(-1,1,sx+2*iw,sy);fl(1,-1,sx,sy);fl(1,-1,sx,sy+2*ih);fl(-1,-1,sx,sy);fl(-1,-1,sx+2*iw,sy);fl(-1,-1,sx,sy+2*ih);fl(-1,-1,sx+2*iw,sy+2*ih);
   const md=m.getImageData(0,0,w,h).data,sd=id.data,mg=Math.max(sx,sy,1);for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const q=yy*w+xx;if(!hole[q])continue;const dist=Math.max(sx-xx,xx-(sx+iw-1),sy-yy,yy-(sy+ih-1),0),t=clamp(1-dist/(mg*.7),0,1)**1.3;for(let k=0;k<3;k++)sd[q*4+k]=md[q*4+k]*t+sd[q*4+k]*(1-t)}
   g.putImageData(id,0,0);const bl=mk(w,h),b2=ctx2(bl);b2.filter='blur(1.5px)';b2.drawImage(sm,0,0);b2.filter='none';g.drawImage(bl,0,0)}
  x.imageSmoothingQuality='high';x.drawImage(sm,0,0,W,H);const n=x.getImageData(0,0,W,H),nd=n.data,R=rng(7);for(let i=0;i<nd.length;i+=4){const v=(R()-.5)*6;nd[i]+=v;nd[i+1]+=v;nd[i+2]+=v}x.putImageData(n,0,0)}
 const fe=Math.max(2,Math.round(Math.min(w0,h0)/200));if(mode==='smart'||mode==='smooth'){const m=mk(w0,h0),mx=ctx2(m);mx.drawImage(src,0,0);mx.globalCompositeOperation='destination-in';const gr=mk(w0,h0),gx=ctx2(gr);gx.fillStyle='#000';gx.filter=`blur(${fe}px)`;gx.fillRect(fe*2,fe*2,w0-fe*4,h0-fe*4);gx.filter='none';mx.drawImage(gr,0,0);x.drawImage(m,ox,oy)}else x.drawImage(src,ox,oy);
 return out}
$('#exGo').onclick=async()=>{if(!E.base){toast('Open a photo first');return}toast('Expanding…',1500);await sleep(30);prep(true);const o=expandCanvas(E.base,$('#exFill').value,$('#exAr').value,+$('#exPct').value,$('#exCol').value);if(!o){toast('The photo already has that shape');return}setBase(o,false);pushHist('Expand canvas');toast(`Expanded to ${o.width}×${o.height}`)};
/* ---------- before / after export ---------- */
$('#baGo').onclick=async()=>{if(!E.base){toast('Open a photo first');return}const a=renderFull(),b0=E.orig||E.base,L=$('#baLay').value,W=a.width,H=a.height,fs=Math.max(18,Math.round(Math.max(W,H)/40));let o;
 const lab=(x,t,px,py)=>{x.font=`700 ${fs}px system-ui`;x.textBaseline='top';const tw=x.measureText(t).width;x.fillStyle='rgba(0,0,0,.55)';x.fillRect(px,py,tw+fs,fs*1.6);x.fillStyle='#fff';x.fillText(t,px+fs/2,py+fs*.3)};
 const fit=(x,dx,dy,dw,dh)=>{const s=Math.max(dw/b0.width,dh/b0.height);x.save();x.beginPath();x.rect(dx,dy,dw,dh);x.clip();x.drawImage(b0,dx+(dw-b0.width*s)/2,dy+(dh-b0.height*s)/2,b0.width*s,b0.height*s);x.restore()};
 if(L==='split'){o=mk(W,H);const x=ctx2(o);x.drawImage(a,0,0);fit(x,0,0,Math.round(W/2),H);x.fillStyle='#fff';x.fillRect(Math.round(W/2)-2,0,4,H);lab(x,'Before',fs,fs);x.font=`700 ${fs}px system-ui`;lab(x,'After',W-fs*2-x.measureText('After').width,fs)}
 else{const gap=Math.round(fs/2),hz=L==='h';o=mk(hz?W*2+gap:W,hz?H:H*2+gap);const x=ctx2(o);x.fillStyle='#fff';x.fillRect(0,0,o.width,o.height);fit(x,0,0,W,H);x.drawImage(a,hz?W+gap:0,hz?0:H+gap);lab(x,'Before',fs,fs);lab(x,'After',(hz?W+gap:0)+fs,(hz?0:H+gap)+fs)}
 o.toBlob(b=>download(b,`${E.name||'photo'}_before-after.jpg`),'image/jpeg',.92)};
/* ---------- culling: sharpness, duplicates, exposure ---------- */
async function thumbOf(it,max){try{const bm=await createImageBitmap(it.blob);const s=Math.min(1,max/Math.max(bm.width,bm.height)),c=mk(Math.max(1,Math.round(bm.width*s)),Math.max(1,Math.round(bm.height*s)));ctx2(c).drawImage(bm,0,0,c.width,c.height);bm.close&&bm.close();return c}catch(e){return scaled(await imgToCanvas(it.url),max)}}
function cullScore(c){const W=c.width,H=c.height,d=ctx2(c).getImageData(0,0,W,H).data,L=new Float32Array(W*H);let mean=0,hi=0,lo=0;for(let p=0;p<W*H;p++){const l=.299*d[p*4]+.587*d[p*4+1]+.114*d[p*4+2];L[p]=l;mean+=l;if(l>250)hi++;if(l<5)lo++}mean/=W*H;
 let s=0,s2=0,n=0;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const p=y*W+x,v=4*L[p]-L[p-1]-L[p+1]-L[p-W]-L[p+W];s+=v;s2+=v*v;n++}const sharp=Math.sqrt(Math.max(0,s2/n-(s/n)**2));
 const h=mk(9,8),hx=ctx2(h);hx.drawImage(c,0,0,9,8);const hd=hx.getImageData(0,0,9,8).data;let bits='';for(let y=0;y<8;y++)for(let x=0;x<8;x++){const a=hd[(y*9+x)*4]+hd[(y*9+x)*4+1],b=hd[(y*9+x+1)*4]+hd[(y*9+x+1)*4+1];bits+=a>b?1:0}
 return{sharp:+sharp.toFixed(2),hash:bits,mean:Math.round(mean),hi:hi/(W*H),lo:lo/(W*H)}}
const ham=(a,b)=>{let n=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i])n++;return n};
$('#galCull').onclick=async()=>{const its=G.items.filter(i=>i.type==='image'&&(!G.sel.size||G.sel.has(i.id)));if(its.length<1){toast('No photos to cull');return}const btn=$('#galCull');btn.disabled=true;
 try{const S=[];for(let i=0;i<its.length;i++){btn.textContent=`🧹 ${i+1}/${its.length}`;const it=its[i],c=await thumbOf(it,320);S.push({it,...cullScore(c)});if(i%4===3)await sleep(0)}
  const med=S.map(s=>s.sharp).sort((a,b)=>a-b)[Math.floor(S.length/2)],par=S.map((_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i]));
  for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++)if(ham(S[i].hash,S[j].hash)<=9)par[f(j)]=f(i);
  const groups={};S.forEach((s,i)=>(groups[f(i)]=groups[f(i)]||[]).push(s));let rej=0,dup=0;G.sel.clear();
  S.forEach(s=>{const m=metaOf(s.it.id);m.cull={sharp:s.sharp,mean:s.mean,why:[]};delete m.best});
  Object.values(groups).forEach(g=>{if(g.length<2)return;g.sort((a,b)=>b.sharp-a.sharp);metaOf(g[0].it.id).cull.best=g.length;g.slice(1).forEach(s=>{metaOf(s.it.id).cull.why.push('similar to a sharper shot');dup++})});
  S.forEach(s=>{const c=metaOf(s.it.id).cull;if(S.length>2&&s.sharp<med*.45)c.why.push('blurry');if(s.hi>.25)c.why.push('overexposed');if(s.lo>.35)c.why.push('underexposed');if(c.why.length){G.sel.add(s.it.id);rej++}});
  metaSave();renderGallery();toast(`Checked ${S.length} photos: ${rej} suggested reject${rej===1?'':'s'} selected (${dup} near-duplicates). Review them, then use Delete selected.`,6000)}
 finally{btn.disabled=false;btn.textContent='🧹 Cull'}};
{const pG=window.renderGallery;window.renderGallery=function(...a){const r=pG(...a);const cards=$$('#galGrid .card');G.items.forEach((it,i)=>{const c=cards[i],m=META[it.id];if(!c||!m||!m.cull)return;const t=document.createElement('div');
 t.style.cssText='position:absolute;left:6px;bottom:34px;font-size:11px;padding:2px 6px;border-radius:6px;color:#fff;pointer-events:none;max-width:85%';
 if(m.cull.why.length){t.style.background='rgba(200,40,40,.85)';t.textContent='✕ '+m.cull.why.join(', ')}else if(m.cull.best){t.style.background='rgba(30,140,70,.85)';t.textContent=`★ best of ${m.cull.best}`}else{t.style.background='rgba(0,0,0,.55)';t.textContent='✓ sharp '+Math.round(m.cull.sharp)}
 if(getComputedStyle(c).position==='static')c.style.position='relative';c.appendChild(t)});return r}}
/* ---------- PDF writer (JPEG images + Helvetica text) ---------- */
function pdfMake(pages){const enc=new TextEncoder(),parts=[],offs=[];let len=0;const push=b=>{const u=typeof b==='string'?enc.encode(b):b;parts.push(u);len+=u.length};
 const objs=[];const add=f=>{objs.push(f);return objs.length};const cat=add(),pg=add(),font=add();const kids=[];
 pages.forEach(p=>{const imgIds=p.imgs.map(im=>add({img:im}));const res=`<< /Font << /F1 ${font} 0 R >> /XObject << ${p.imgs.map((im,i)=>`/${im.name} ${imgIds[i]} 0 R`).join(' ')} >> >>`;const ct=add({stream:p.ops});kids.push(add({dict:`<< /Type /Page /Parent ${pg} 0 R /MediaBox [0 0 ${p.w} ${p.h}] /Resources ${res} /Contents ${ct} 0 R >>`}))});
 objs[cat-1]={dict:`<< /Type /Catalog /Pages ${pg} 0 R >>`};objs[pg-1]={dict:`<< /Type /Pages /Kids [${kids.map(k=>k+' 0 R').join(' ')}] /Count ${kids.length} >>`};objs[font-1]={dict:'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'};
 push('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');objs.forEach((o,i)=>{offs.push(len);push(`${i+1} 0 obj\n`);
  if(o.img){push(`<< /Type /XObject /Subtype /Image /Width ${o.img.w} /Height ${o.img.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${o.img.data.length} >>\nstream\n`);push(o.img.data);push('\nendstream')}
  else if(o.stream!==undefined){const b=enc.encode(o.stream);push(`<< /Length ${b.length} >>\nstream\n`);push(b);push('\nendstream')}else push(o.dict);push('\nendobj\n')});
 const xr=len;push(`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+offs.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join(''));push(`trailer\n<< /Size ${objs.length+1} /Root ${cat} 0 R >>\nstartxref\n${xr}\n%%EOF\n`);
 return new Blob(parts,{type:'application/pdf'})}
const pdfStr=t=>'('+String(t).replace(/[^\x20-\x7e]/g,'?').replace(/[\\()]/g,m=>'\\'+m)+')';
const GRIDS={1:[1,1],2:[1,2],4:[2,2],6:[2,3],9:[3,3],12:[3,4],20:[4,5],35:[5,7]};
async function jpegOf(c,maxPx,crop){let s=c;if(crop){const [cw,ch]=crop,ar=cw/ch;let w=c.width,h=w/ar;if(h>c.height){h=c.height;w=h*ar}s=mk(Math.round(w),Math.round(h));ctx2(s).drawImage(c,(c.width-w)/2,(c.height-h)/2,w,h,0,0,s.width,s.height)}
 if(Math.max(s.width,s.height)>maxPx)s=scaled(s,maxPx);const b=await new Promise(r=>s.toBlob(r,'image/jpeg',.9));return{data:new Uint8Array(await b.arrayBuffer()),w:s.width,h:s.height}}
const itemsForOutput=()=>{const sel=G.items.filter(i=>i.type==='image'&&G.sel.has(i.id));return sel.length?sel:G.items.filter(i=>i.type==='image')};
const nameOfIt=it=>it.name||('Photo '+new Date(it.date).toISOString().slice(0,16).replace('T',' '));
$('#galPrint').onclick=()=>{if(!itemsForOutput().length){toast('No photos in the gallery yet');return}$('#prModal').classList.add('on')};$('#prCancel').onclick=()=>$('#prModal').classList.remove('on');
async function buildPrintPDF(its,o){const pages=[];const [pw0,ph0]=o.paper.split('x').map(Number),n=+o.n,mar=+o.mar,cap=o.cap&&n>1?16:0,titleH=o.title?28:0;
 for(let p0=0;p0<its.length;p0+=n){const chunk=its.slice(p0,p0+n),cs=[];for(const it of chunk)cs.push(await thumbOf(it,n===1?4200:n<=4?2400:1400));
  let land=o.ori==='l';if(o.ori==='auto')land=n===1?cs[0].width>cs[0].height:false;const pw=land?Math.max(pw0,ph0):Math.min(pw0,ph0),ph=land?Math.min(pw0,ph0):Math.max(pw0,ph0);
  let [cols,rows]=GRIDS[n];if(land)[cols,rows]=[rows,cols];const gap=n===1?0:8,aw=pw-2*mar,ah=ph-2*mar-titleH,cw=(aw-gap*(cols-1))/cols,chh=(ah-gap*(rows-1))/rows,ih=chh-cap;
  let ops='';const imgs=[];if(o.title)ops+=`BT /F1 14 Tf ${mar+2} ${ph-mar-18} Td ${pdfStr(o.title+(its.length>n?`   -   page ${p0/n+1} of ${Math.ceil(its.length/n)}`:''))} Tj ET\n`;
  for(let k=0;k<cs.length;k++){const c=cs[k],col=k%cols,row=Math.floor(k/cols),x0=mar+col*(cw+gap),y0=ph-mar-titleH-(row+1)*chh-row*gap+cap,dpi=n===1?300:200,maxPx=Math.round(Math.max(cw,ih)/72*dpi);
   const fillC=o.fill;const j=await jpegOf(c,maxPx,fillC?[cw,ih]:null);const name='Im'+k;imgs.push({name,...j});const s=fillC?Math.min(cw/j.w,ih/j.h):Math.min(cw/c.width,ih/c.height),dw=fillC?cw:c.width*s,dh=fillC?ih:c.height*s,dx=x0+(cw-dw)/2,dy=y0+(ih-dh)/2;
   ops+=`q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${dx.toFixed(2)} ${dy.toFixed(2)} cm /${name} Do Q\n`;
   if(cap){const it=chunk[k],m=META[it.id]||{},fz=n>=20?6.5:8,t=nameOfIt(it).slice(0,n>=20?28:48)+(m.rating?'  '+'*'.repeat(m.rating):'')+(m.flag?'  [flag]':'');ops+=`BT /F1 ${fz} Tf 0.3 g ${x0.toFixed(2)} ${(y0-fz-3).toFixed(2)} Td ${pdfStr(t)} Tj ET\n`}}
  pages.push({w:pw,h:ph,ops,imgs})}
 return pdfMake(pages)}
$('#prGo').onclick=async()=>{const b=$('#prGo');b.disabled=true;b.textContent='Making PDF…';try{const its=itemsForOutput();
 const pdf=await buildPrintPDF(its,{paper:$('#prPaper').value,ori:$('#prOri').value,n:$('#prN').value,mar:$('#prMar').value,cap:$('#prCap').checked,fill:$('#prFill').checked,title:$('#prTitle').value.trim()});
 $('#prModal').classList.remove('on');download(pdf,`Lumina_${+$('#prN').value>=12?'contact-sheet':'print'}.pdf`);toast(`PDF ready: ${its.length} photo${its.length>1?'s':''}`)}catch(e){toast('PDF failed: '+(e.message||e))}finally{b.disabled=false;b.textContent='Make PDF'}};
/* ---------- web gallery ---------- */
$('#galWeb').onclick=()=>{if(!itemsForOutput().length){toast('No photos in the gallery yet');return}$('#wgModal').classList.add('on')};$('#wgCancel').onclick=()=>$('#wgModal').classList.remove('on');
const escH=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function webGalleryHTML(title,theme,list,dl){const C={black:['#0b0b0c','#eee','#1c1c1f'],gray:['#3a3c40','#f2f2f2','#4a4d52'],white:['#ffffff','#222','#f0f0f0']}[theme];
 return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escH(title)}</title><style>
*{box-sizing:border-box}body{margin:0;background:${C[0]};color:${C[1]};font:15px/1.4 system-ui,-apple-system,Segoe UI,sans-serif}h1{font-weight:600;margin:28px 20px 6px}p.c{margin:0 20px 18px;opacity:.6}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;padding:0 20px 40px}.g a{display:block;aspect-ratio:1;overflow:hidden;border-radius:6px;background:${C[2]}}.g img{width:100%;height:100%;object-fit:cover;transition:transform .3s}.g a:hover img{transform:scale(1.04)}
#v{position:fixed;inset:0;background:rgba(0,0,0,.94);display:none;align-items:center;justify-content:center;z-index:9}#v.on{display:flex}#v img{max-width:94vw;max-height:86vh;object-fit:contain}
#v button,#v a{position:absolute;background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:50%;width:46px;height:46px;font-size:22px;cursor:pointer;text-decoration:none;display:flex;align-items:center;justify-content:center}
#pv{left:14px;top:50%}#nx{right:14px;top:50%}#x{right:14px;top:14px}#d{right:70px;top:14px}#cap{position:absolute;bottom:14px;left:0;right:0;text-align:center;color:#ccc;font-size:13px}</style></head><body>
<h1>${escH(title)}</h1><p class="c">${list.length} photos</p><div class="g">${list.map((p,i)=>`<a href="images/${p.f}" data-i="${i}"><img loading="lazy" src="thumbs/${p.f}" alt="${escH(p.t)}"></a>`).join('')}</div>
<div id="v"><img id="vi" alt=""><button id="pv" aria-label="Previous">‹</button><button id="nx" aria-label="Next">›</button><button id="x" aria-label="Close">✕</button>${dl?'<a id="d" download aria-label="Download">⤓</a>':''}<div id="cap"></div></div>
<script>const L=${JSON.stringify(list)};let i=0;const v=document.getElementById('v'),vi=document.getElementById('vi'),d=document.getElementById('d');
function show(n){i=(n+L.length)%L.length;vi.src='images/'+L[i].f;vi.alt=L[i].t;document.getElementById('cap').textContent=L[i].t+'  ·  '+(i+1)+' / '+L.length;if(d)d.href='images/'+L[i].f;v.classList.add('on')}
document.querySelectorAll('.g a').forEach(a=>a.onclick=e=>{e.preventDefault();show(+a.dataset.i)});pv.onclick=()=>show(i-1);nx.onclick=()=>show(i+1);x.onclick=()=>v.classList.remove('on');v.onclick=e=>{if(e.target===v)v.classList.remove('on')};
addEventListener('keydown',e=>{if(!v.classList.contains('on'))return;if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1);if(e.key==='Escape')v.classList.remove('on')});
let sx=0;v.addEventListener('touchstart',e=>sx=e.touches[0].clientX);v.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)show(i+(dx<0?1:-1))});<\/script></body></html>`}
$('#wgGo').onclick=async()=>{const b=$('#wgGo');b.disabled=true;try{const its=itemsForOutput(),files=[],list=[],max=+$('#wgSize').value,title=$('#wgTitle').value.trim()||'Photos';
 for(let i=0;i<its.length;i++){b.textContent=`Preparing ${i+1}/${its.length}…`;const c=await thumbOf(its[i],max),f=`photo-${String(i+1).padStart(3,'0')}.jpg`,full=await jpegOf(c,max),th=await jpegOf(c,480);
  files.push({name:'images/'+f,data:full.data},{name:'thumbs/'+f,data:th.data});list.push({f,t:nameOfIt(its[i]),w:full.w,h:full.h})}
 files.unshift({name:'index.html',data:new TextEncoder().encode(webGalleryHTML(title,$('#wgTheme').value,list,$('#wgDl').checked))});
 $('#wgModal').classList.remove('on');download(makeZip(files),title.replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'-web-gallery.zip');toast(`Web gallery ready: ${its.length} photos. Unzip and upload the folder to any web host.`,5000)}
 catch(e){toast('Web gallery failed: '+(e.message||e))}finally{b.disabled=false;b.textContent='Make web gallery'}};
refreshPC();
