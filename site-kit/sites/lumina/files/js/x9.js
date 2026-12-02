'use strict';
/* ===== Lumina v9: color grading wheels, texture, lens fringe & CA fix, clipping warnings, match color, face redaction,
   smart social crops, palette extraction, snapshots, layered PSD export, command palette, shortcut sheet, offline install ===== */
const GR0=()=>({sh:{h:0,s:0,l:0},mid:{h:0,s:0,l:0},hi:{h:0,s:0,l:0},glob:{h:0,s:0,l:0},blend:50,bal:0,tex:0,ca:0,dfp:0,dfg:0});
E.grade=GR0();E.snaps=[];
const grActive=g=>['sh','mid','hi','glob'].some(k=>g[k].s||g[k].l)||g.tex||g.ca||g.dfp||g.dfg;
const grHueRGB=h=>{const f=n=>{const k=(n+h/30)%12;return .5-.5*Math.max(-1,Math.min(k-3,9-k,1))};return[f(0),f(8),f(4)]};
const grSmooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function blurCv(c,r){const o=mk(c.width,c.height),x=ctx2(o);x.filter=`blur(${r}px)`;x.drawImage(c,0,0);x.filter='none';return o}
function applyGrade(o,g){const W=o.width,H=o.height,sc=Math.max(W,H)/1400,x=ctx2(o);
 if(g.ca){const k=g.ca/100*.004,src=x.getImageData(0,0,W,H),d=src.data,out=new Uint8ClampedArray(d),cx=W/2,cy=H/2;
  const samp=(ch,f,X,Y)=>{const sx=clamp(cx+(X-cx)*f,0,W-1),sy=clamp(cy+(Y-cy)*f,0,H-1),x0=sx|0,y0=sy|0,x1=Math.min(W-1,x0+1),y1=Math.min(H-1,y0+1),fx=sx-x0,fy=sy-y0;
   return (d[(y0*W+x0)*4+ch]*(1-fx)+d[(y0*W+x1)*4+ch]*fx)*(1-fy)+(d[(y1*W+x0)*4+ch]*(1-fx)+d[(y1*W+x1)*4+ch]*fx)*fy};
  for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const i=(Y*W+X)*4;out[i]=samp(0,1+k,X,Y);out[i+2]=samp(2,1-k,X,Y)}src.data.set(out);x.putImageData(src,0,0)}
 let id=x.getImageData(0,0,W,H),d=id.data;
 if(g.tex){const a=ctx2(blurCv(o,1.2*sc)).getImageData(0,0,W,H).data,b=ctx2(blurCv(o,5*sc)).getImageData(0,0,W,H).data,k=g.tex/100*1.6;for(let i=0;i<d.length;i+=4)for(let c=0;c<3;c++)d[i+c]=d[i+c]+k*(a[i+c]-b[i+c])}
 if(g.dfp||g.dfg){const L=new Float32Array(W*H);for(let p=0;p<W*H;p++)L[p]=.299*d[p*4]+.587*d[p*4+1]+.114*d[p*4+2];
  for(let Y=1;Y<H-1;Y++)for(let X=1;X<W-1;X++){const p=Y*W+X,e=Math.abs(L[p+1]-L[p-1])+Math.abs(L[p+W]-L[p-W]);if(e<24)continue;const i=p*4,r=d[i],gg=d[i+1],b=d[i+2],mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);if(mx-mn<18)continue;
   let h;if(mx===r)h=((gg-b)/(mx-mn)+6)%6;else if(mx===gg)h=(b-r)/(mx-mn)+2;else h=(r-gg)/(mx-mn)+4;h*=60;
   const w=(h>=255&&h<=335?g.dfp:h>=75&&h<=165?g.dfg:0)/100*Math.min(1,(e-24)/40);if(w){const l=L[p];d[i]=r+(l-r)*w;d[i+1]=gg+(l-gg)*w;d[i+2]=b+(l-b)*w}}}
 if(['sh','mid','hi','glob'].some(k=>g[k].s||g[k].l)){const T={};['sh','mid','hi','glob'].forEach(k=>{const v=grHueRGB(g[k].h),y=.2126*v[0]+.7152*v[1]+.0722*v[2];T[k]=v.map(c=>(c-y)*g[k].s/100*90)});
  const bw=.1+g.blend/100*.4,piv=.5+g.bal/100*.25;
  for(let i=0;i<d.length;i+=4){const l=(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])/255,ws=1-grSmooth(piv-bw,piv+bw*.2,l),wh=grSmooth(piv-bw*.2,piv+bw,l),wm=Math.max(0,1-ws-wh),W4={sh:ws,mid:wm,hi:wh,glob:1};
   for(const k in W4){const w=W4[k];if(!w)continue;const t=T[k],lo=g[k].l/100*60*w;d[i]+=t[0]*w+lo;d[i+1]+=t[1]*w+lo;d[i+2]+=t[2]*w+lo}}}
 x.putImageData(id,0,0);return o}
{const prevComp=window.composite;window.composite=function(src,prev){let o=prevComp(src,prev);if(E.grade&&grActive(E.grade)){if(o===src||o===E.preCache?.c)o=cloneC(o);applyGrade(o,E.grade)}return o}}
{const pS=window.snap;window.snap=function(){const s=pS();s.grade=JSON.parse(JSON.stringify(E.grade));return s}}
{const pR=window.restore;window.restore=function(s){E.grade=s.grade?JSON.parse(JSON.stringify(s.grade)):GR0();refreshGrade();return pR(s)}}
{const pL=window.loadCanvas;window.loadCanvas=function(...a){E.grade=GR0();E.snaps=[];refreshGrade();renderSnaps();return pL(...a)}}
/* clipping overlay */
{const pRen=window.render;window.render=function(){pRen();if(!$('#clipWarn').checked||!E.prev||E.comparing)return;const x=disp.getContext('2d'),id=x.getImageData(0,0,disp.width,disp.height),d=id.data;let hi=0,lo=0;
 for(let i=0;i<d.length;i+=4){if(d[i]>=254||d[i+1]>=254||d[i+2]>=254){d[i]=255;d[i+1]=0;d[i+2]=0;hi++}else if(d[i]<=1&&d[i+1]<=1&&d[i+2]<=1){d[i]=0;d[i+1]=90;d[i+2]=255;lo++}}x.putImageData(id,0,0);E.clipStat=[hi,lo]}}
$('#clipWarn').onchange=()=>scheduleRender();
/* grading UI */
const GW=[['sh','Shadows'],['mid','Midtones'],['hi','Highlights'],['glob','Global']];
GW.forEach(([k,n])=>{const w=document.createElement('div');w.className='grW';w.innerHTML=`<b>${n}</b><canvas width="220" height="220" data-k="${k}"></canvas><input type="range" min="-100" max="100" value="0" data-l="${k}" title="${n} luminance">`;$('#grWheels').appendChild(w)});
function drawWheel(cv){const x=cv.getContext('2d'),R=110,g=E.grade[cv.dataset.k];x.clearRect(0,0,220,220);
 if(x.createConicGradient){const cg=x.createConicGradient(-Math.PI/2,R,R);for(let i=0;i<=12;i++)cg.addColorStop(i/12,`hsl(${i*30},90%,55%)`);x.fillStyle=cg}else x.fillStyle='#888';x.beginPath();x.arc(R,R,R-2,0,7);x.fill();
 const rg=x.createRadialGradient(R,R,0,R,R,R);rg.addColorStop(0,'rgba(128,128,128,1)');rg.addColorStop(1,'rgba(128,128,128,0)');x.fillStyle=rg;x.fill();
 const a=(g.h-90)*Math.PI/180,r=g.s/100*(R-10);x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(R+Math.cos(a)*r,R+Math.sin(a)*r,9,0,7);x.stroke();x.strokeStyle='#000';x.lineWidth=1;x.stroke()}
function refreshGrade(){const g=E.grade;$$('#grWheels canvas').forEach(drawWheel);$$('#grWheels input').forEach(i=>i.value=g[i.dataset.l].l);
 [['grBlend','blend'],['grBal','bal'],['grTex','tex'],['grCA','ca'],['grDfP','dfp'],['grDfG','dfg']].forEach(([id,k])=>{$('#'+id).value=g[k];$('#'+id+'V').textContent=g[k]})}
$$('#grWheels canvas').forEach(cv=>{let down=false;const set=e=>{const r=cv.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,g=E.grade[cv.dataset.k];
  g.h=Math.round((Math.atan2(dy,dx)*180/Math.PI+90+360)%360);g.s=Math.round(clamp(Math.hypot(dx,dy)/(r.width/2-5),0,1)*100);drawWheel(cv);scheduleRender()};
 cv.onpointerdown=e=>{down=true;cv.setPointerCapture(e.pointerId);set(e)};cv.onpointermove=e=>{if(down)set(e)};cv.onpointerup=()=>{if(down){down=false;pushHist('Color grading')}};
 cv.ondblclick=()=>{E.grade[cv.dataset.k].s=0;drawWheel(cv);scheduleRender();pushHist('Color grading')}});
$$('#grWheels input').forEach(i=>{i.oninput=()=>{E.grade[i.dataset.l].l=+i.value;scheduleRender()};i.onchange=()=>pushHist('Color grading')});
[['grBlend','blend'],['grBal','bal'],['grTex','tex'],['grCA','ca'],['grDfP','dfp'],['grDfG','dfg']].forEach(([id,k])=>{const el=$('#'+id);el.oninput=()=>{E.grade[k]=+el.value;$('#'+id+'V').textContent=el.value;scheduleRender()};el.onchange=()=>pushHist(k==='tex'?'Texture':k==='ca'||k[0]==='d'?'Lens correction':'Color grading');el.ondblclick=()=>{el.value=k==='blend'?50:0;el.oninput();el.onchange()}});
$('#grReset').onclick=()=>{E.grade=GR0();refreshGrade();scheduleRender();pushHist('Reset grading')};
refreshGrade();
const needImg=()=>{if(!E.base){toast('Open a photo in the Editor first');return false}return true};
/* ---- match color (Lab statistics transfer) ---- */
function toLab(r,g,b){const f=v=>(v/=255)<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);r=f(r);g=f(g);b=f(b);let X=(r*.4124+g*.3576+b*.1805)/.95047,Y=r*.2126+g*.7152+b*.0722,Z=(r*.0193+g*.1192+b*.9505)/1.08883;
 const h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;X=h(X);Y=h(Y);Z=h(Z);return[116*Y-16,500*(X-Y),200*(Y-Z)]}
function fromLab(L,a,b){let Y=(L+16)/116,X=a/500+Y,Z=Y-b/200;const h=t=>t*t*t>.008856?t*t*t:(t-16/116)/7.787;X=h(X)*.95047;Y=h(Y);Z=h(Z)*1.08883;
 const g=v=>255*(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055);return[g(X*3.2406-Y*1.5372-Z*.4986),g(-X*.9689+Y*1.8758+Z*.0415),g(X*.0557-Y*.204+Z*1.057)]}
function labStats(c){const s=scaled(c,400),d=ctx2(s).getImageData(0,0,s.width,s.height).data,m=[0,0,0],q=[0,0,0];let n=0;for(let i=0;i<d.length;i+=4){const l=toLab(d[i],d[i+1],d[i+2]);for(let k=0;k<3;k++){m[k]+=l[k];q[k]+=l[k]*l[k]}n++}
 return m.map((v,k)=>[v/n,Math.sqrt(Math.max(1e-6,q[k]/n-(v/n)**2))])}
function matchColor(src,ref,amt,lum){const A=labStats(src),B=labStats(ref),o=cloneC(src),x=ctx2(o),id=x.getImageData(0,0,o.width,o.height),d=id.data,cache=new Map();
 for(let i=0;i<d.length;i+=4){const key=(d[i]>>2)<<12|(d[i+1]>>2)<<6|(d[i+2]>>2);let v=cache.get(key);
  if(!v){const l=toLab(d[i]&252|2,d[i+1]&252|2,d[i+2]&252|2);const t=l.map((c,k)=>k===0&&!lum?c:(c-A[k][0])*clamp(B[k][1]/A[k][1],.4,2.5)+B[k][0]);v=fromLab(...t).map((c,k)=>c-(d[i+k]&252|2));cache.set(key,v)}
  for(let k=0;k<3;k++)d[i+k]+=v[k]*amt}x.putImageData(id,0,0);return o}
let mcRef=null;function fillMcSrc(){const s=$('#mcSrc');s.innerHTML='<option value="">Reference: choose a gallery photo…</option>'+(mcRef?'<option value="file" selected>Chosen file</option>':'');
 G.items.filter(i=>i.type==='image').slice(0,60).forEach((it,i)=>{const o=document.createElement('option');o.value=it.id;o.textContent=(it.name||new Date(it.date).toLocaleString());s.appendChild(o)})}
$('#mcFile').onclick=()=>$('#mcIn').click();$('#mcIn').onchange=async e=>{const f=e.target.files[0];if(!f)return;mcRef=await imgToCanvas(URL.createObjectURL(f));fillMcSrc();toast('Reference loaded')};
$('#mcAmt').oninput=()=>$('#mcAmtV').textContent=$('#mcAmt').value;
async function imgToCanvas(url){const im=new Image();im.src=url;await im.decode();const c=mk(im.naturalWidth,im.naturalHeight);ctx2(c).drawImage(im,0,0);return c}
$('#mcGo').onclick=async()=>{if(!needImg())return;const v=$('#mcSrc').value;let ref=v==='file'?mcRef:null;if(v&&v!=='file'){const it=G.items.find(i=>String(i.id)===v);if(it)ref=await imgToCanvas(it.url)}
 if(!ref){toast('Choose a reference photo first');return}toast('Matching colors…',900);await sleep(30);prep(false);setBase(matchColor(E.base,ref,+$('#mcAmt').value/100,$('#mcLum').checked),false);pushHist('Match color');toast('Colors matched to reference')};
/* ---- redact faces ---- */
$('#rdGo').onclick=async()=>{if(!needImg())return;toast('Looking for faces…',1500);let fs=[];try{fs=await detectFaces(E.base)}catch(e){}
 if(!fs||!fs.length){toast('No faces found');return}prep(true);const b=cloneC(E.base),x=ctx2(b),W=b.width,H=b.height,st=$('#rdStyle').value;
 fs.forEach(f=>{let x0=1,y0=1,x1=0,y1=0;f.forEach(p=>{x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y)});const cx=(x0+x1)/2*W,cy=(y0+y1)/2*H,w=(x1-x0)*W*1.35,h=(y1-y0)*H*1.45,L=Math.max(0,cx-w/2),T=Math.max(0,cy-h/2),R=Math.min(W,cx+w/2),B=Math.min(H,cy+h/2);
  x.save();x.beginPath();x.ellipse(cx,cy,w/2,h/2,0,0,7);if(st==='bar'){x.fillStyle='#000';x.fillRect(L,T,R-L,B-T)}else{x.clip();
   if(st==='blur'){x.filter=`blur(${Math.max(8,w/8)}px)`;x.drawImage(b,L,T,R-L,B-T,L,T,R-L,B-T);x.filter='none'}else{const n=Math.max(6,Math.round(w/14)),t=mk(Math.max(1,Math.round((R-L)/n)),Math.max(1,Math.round((B-T)/n)));ctx2(t).drawImage(b,L,T,R-L,B-T,0,0,t.width,t.height);x.imageSmoothingEnabled=false;x.drawImage(t,L,T,R-L,B-T)}}x.restore()});
 setBase(b,false);pushHist('Redact faces');toast(`${fs.length} face${fs.length>1?'s':''} redacted`)};
/* ---- smart social crops ---- */
const SOC=[['Instagram square',1080,1080],['Instagram portrait',1080,1350],['Story / Reel / TikTok',1080,1920],['YouTube thumbnail',1280,720],['X / Twitter post',1600,900],['Facebook post',1200,630],['Facebook cover',820,312],['LinkedIn post',1200,627],['Pinterest pin',1000,1500],['Desktop wallpaper 4K',3840,2160],['Phone wallpaper',1290,2796],['Print 4×6 @300dpi',1800,1200]];
SOC.forEach((s,i)=>{const l=document.createElement('label');l.className='chk';l.innerHTML=`<input type="checkbox" data-i="${i}" ${i<3?'checked':''}> ${s[0]} <span class="muted">${s[1]}×${s[2]}</span>`;$('#scList').appendChild(l)});
async function focusPoint(c){try{const fs=await detectFaces(c);if(fs&&fs.length){let sx=0,sy=0,n=0;fs.forEach(f=>f.forEach(p=>{sx+=p.x;sy+=p.y;n++}));return{x:sx/n,y:sy/n,faces:fs.length}}}catch(e){}
 const s=scaled(c,160),W=s.width,H=s.height,d=ctx2(s).getImageData(0,0,W,H).data;let sx=0,sy=0,sw=0;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=(y*W+x)*4,e=Math.abs(d[i+1]-d[i+5])+Math.abs(d[i+1]-d[i+1+W*4]),sat=Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2]),cw=1-.6*Math.hypot(x/W-.5,y/H-.5),w=(e+sat*.5)*cw;sx+=x*w;sy+=y*w;sw+=w}
 return sw?{x:sx/sw/W,y:sy/sw/H}:{x:.5,y:.5}}
function cropTo(c,fp,tw,th){const ar=tw/th;let w=c.width,h=w/ar;if(h>c.height){h=c.height;w=h*ar}const x=clamp(fp.x*c.width-w/2,0,c.width-w),y=clamp(fp.y*c.height-h/2.4,0,c.height-h);
 const o=mk(tw,th),g=ctx2(o);g.imageSmoothingQuality='high';g.drawImage(c,x,y,w,h,0,0,tw,th);return{o,rect:[x,y,w,h]}}
const scChecked=()=>$$('#scList input:checked').map(i=>SOC[+i.dataset.i]);
$('#scZip').onclick=async()=>{if(!needImg())return;const L=scChecked();if(!L.length){toast('Tick at least one size');return}toast('Making crops…',1500);const full=renderFull(),fp=await focusPoint(full),files=[];
 for(const [n,w,h] of L){const {o}=cropTo(full,fp,w,h),b=await new Promise(r=>o.toBlob(r,'image/jpeg',.92));files.push({name:`${E.name||'photo'}_${n.replace(/[^a-z0-9]+/gi,'-')}_${w}x${h}.jpg`,data:new Uint8Array(await b.arrayBuffer())})}
 download(makeZip(files),`${E.name||'photo'}_social.zip`);toast(`${files.length} crops ready${fp.faces?' (centred on faces)':''}`)};
$('#scApply').onclick=async()=>{if(!needImg())return;const L=scChecked();if(!L.length){toast('Tick a size first');return}prep(true);const [n,w,h]=L[0],fp=await focusPoint(E.base),{rect}=cropTo(E.base,fp,w,h),o=mk(Math.round(rect[2]),Math.round(rect[3]));ctx2(o).drawImage(E.base,rect[0],rect[1],rect[2],rect[3],0,0,o.width,o.height);setBase(o,false);pushHist('Smart crop: '+n)};
/* ---- palette ---- */
let PAL=[];function kmeans(c,k){const s=scaled(c,120),d=ctx2(s).getImageData(0,0,s.width,s.height).data,P=[];for(let i=0;i<d.length;i+=4)P.push([d[i],d[i+1],d[i+2]]);
 let C=[];for(let i=0;i<k;i++)C.push(P[Math.floor((i+.5)/k*P.length)].slice());const A=new Int32Array(P.length);
 for(let it=0;it<12;it++){const S=C.map(()=>[0,0,0,0]);P.forEach((p,j)=>{let b=0,bd=1e9;C.forEach((c,i)=>{const dd=(p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2;if(dd<bd){bd=dd;b=i}});A[j]=b;S[b][0]+=p[0];S[b][1]+=p[1];S[b][2]+=p[2];S[b][3]++});C=S.map((s,i)=>s[3]?[s[0]/s[3],s[1]/s[3],s[2]/s[3],s[3]]:[...C[i].slice(0,3),0])}
 return C.filter(c=>c[3]).sort((a,b)=>b[3]-a[3]).map(c=>'#'+c.slice(0,3).map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''))}
$('#palGo').onclick=()=>{if(!needImg())return;PAL=kmeans(renderFull(),6);$('#palOut').innerHTML=PAL.map(h=>`<div style="background:${h}" title="Click to copy"><span>${h}</span></div>`).join('');
 $$('#palOut div').forEach((el,i)=>el.onclick=()=>copyText(PAL[i]))};
function copyText(t){const show=()=>{const a=$('#palTxt');a.style.display='block';a.value=t;a.select();toast('Select and copy the text below')};try{navigator.clipboard.writeText(t).then(()=>toast('Copied '+(t.length<12?t:'')),show)}catch(e){show()}}
$('#palCss').onclick=()=>{if(!PAL.length)$('#palGo').click();if(PAL.length)copyText(':root{\n'+PAL.map((h,i)=>`  --color-${i+1}: ${h};`).join('\n')+'\n}')};
$('#palPng').onclick=()=>{if(!PAL.length)$('#palGo').click();if(!PAL.length)return;const o=mk(1200,400),x=ctx2(o),w=1200/PAL.length;PAL.forEach((h,i)=>{x.fillStyle=h;x.fillRect(i*w,0,w+1,320);x.fillStyle='#fff';x.fillRect(i*w,320,w+1,80);x.fillStyle='#222';x.font='600 26px system-ui';x.textAlign='center';x.fillText(h.toUpperCase(),i*w+w/2,370)});o.toBlob(b=>download(b,`${E.name||'photo'}_palette.png`),'image/png')};
/* ---- snapshots ---- */
function renderSnaps(){const L=$('#snList');if(!L)return;L.innerHTML=E.snaps.length?'':'<div class="hint">No snapshots yet.</div>';E.snaps.forEach((s,i)=>{const d=document.createElement('div');d.className='li';d.innerHTML='<span class="nm"></span><button>Restore</button><button>✕</button>';d.querySelector('.nm').textContent=s.name;
 const [r,x]=d.querySelectorAll('button');r.onclick=()=>{restore(s.s);pushHist('Snapshot: '+s.name);toast('Restored “'+s.name+'”')};x.onclick=()=>{E.snaps.splice(i,1);renderSnaps()};L.appendChild(d)})}
$('#snAdd').onclick=()=>{if(!needImg())return;const n=$('#snName').value.trim()||'Snapshot '+(E.snaps.length+1);E.snaps.push({name:n,s:snap()});$('#snName').value='';renderSnaps();toast('Snapshot saved')};renderSnaps();
/* ---- layered PSD ---- */
function bboxAlpha(c){const d=ctx2(c).getImageData(0,0,c.width,c.height).data,W=c.width;let x0=W,y0=c.height,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return x1<0?null:[x0,y0,x1+1,y1+1]}
function makePSD(W,H,layers,merged){const parts=[];let len=0;const u8=n=>{const a=new Uint8Array(n);parts.push(a);len+=n;return a},dv=n=>new DataView(u8(n).buffer),str=s=>{const a=u8(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i)};
 str('8BPS');let v=dv(22);v.setUint16(0,1);v.setUint16(8,3);v.setUint32(10,H);v.setUint32(14,W);v.setUint16(18,8);v.setUint16(20,3);dv(4);dv(4);
 const recs=[],chans=[];layers.forEach(L=>{const [x0,y0,x1,y1]=L.box,w=x1-x0,h=y1-y0,d=ctx2(L.c).getImageData(x0,y0,w,h).data,n=w*h,pl=[-1,0,1,2].map(id=>{const a=new Uint8Array(n),o=id<0?3:id;for(let p=0;p<n;p++)a[p]=d[p*4+o];return[id,a]});
  const un=L.name.slice(0,250),nm=un.replace(/[^\x20-\x7e]/g,'_'),nl=Math.ceil((nm.length+1)/4)*4,ul=Math.ceil((4+2*un.length)/4)*4,r=new DataView(new ArrayBuffer(18+4*6+16+8+nl+12+ul));let o=0;
  [y0,x0,y1,x1].forEach(q=>{r.setInt32(o,q);o+=4});r.setUint16(o,4);o+=2;pl.forEach(([id])=>{r.setInt16(o,id);r.setUint32(o+2,2+n);o+=6});
  [56,66,73,77].forEach(c=>r.setUint8(o++,c));[110,111,114,109].forEach(c=>r.setUint8(o++,c));r.setUint8(o++,255);r.setUint8(o++,0);r.setUint8(o++,L.hidden?2:0);r.setUint8(o++,0);r.setUint32(o,8+nl+12+ul);o+=4;r.setUint32(o,0);o+=4;r.setUint32(o,0);o+=4;r.setUint8(o,nm.length);for(let i=0;i<nm.length;i++)r.setUint8(o+1+i,nm.charCodeAt(i));o+=nl;
  [56,66,73,77,108,117,110,105].forEach(c=>r.setUint8(o++,c));r.setUint32(o,ul);o+=4;r.setUint32(o,un.length);o+=4;for(let i=0;i<un.length;i++){r.setUint16(o,un.charCodeAt(i));o+=2}
  recs.push(new Uint8Array(r.buffer));pl.forEach(([,a])=>chans.push(new Uint8Array([0,0]),a))});
 let li=2+recs.reduce((s,a)=>s+a.length,0)+chans.reduce((s,a)=>s+a.length,0);const pad=li%2;li+=pad;v=dv(8);v.setUint32(0,li+8);v.setUint32(4,li);v=dv(2);v.setInt16(0,layers.length);recs.forEach(a=>{parts.push(a);len+=a.length});chans.forEach(a=>{parts.push(a);len+=a.length});if(pad)u8(1);dv(4);
 dv(2);const md=ctx2(merged).getImageData(0,0,W,H).data,N=W*H;for(let c=0;c<3;c++){const a=u8(N);for(let p=0;p<N;p++)a[p]=md[p*4+c]}return new Blob(parts,{type:'image/vnd.adobe.photoshop'})}
$('#psdGo').onclick=async()=>{if(!needImg())return;toast('Building layered PSD…',1500);await sleep(30);const objs=E.objs,W=E.base.width,H=E.base.height;
 try{E.objs=[];const bg=composite(E.base,false),layers=[{name:'Background (edited photo)',c:bg,box:[0,0,W,H]}];
  objs.forEach((o,i)=>{const c=mk(W,H);E.objs=[o];drawObjs(ctx2(c),1);const box=bboxAlpha(c);if(box)layers.push({name:String(o.name||o.t||o.type||'Layer '+(i+1)).slice(0,60),c,box,hidden:o.hidden})});
  E.objs=objs;const merged=composite(E.base,false);download(makePSD(W,H,layers,merged),`${E.name||'photo'}.psd`);toast(`PSD with ${layers.length} layer${layers.length>1?'s':''}`)}finally{E.objs=objs}};
/* ---- command palette ---- */
const VNAME={cam:'Camera',edit:'Editor',gal:'Gallery'};let CMDS=[],cSel=0;
function labelOf(el){const sl=el.closest('label.sl');if(sl)return sl.querySelector('.top span').textContent.trim();if(el.matches('input[type=range],select,input[type=number],input[type=color]')){const r=el.closest('.row');const l=r&&r.querySelector('label');return(l?l.textContent:el.title||el.id||'').trim()}
 if(el.type==='checkbox'){return(el.closest('label')||{}).textContent?.trim()||el.title}return(el.title&&el.textContent.trim().length<2?el.title:el.textContent||el.title||'').replace(/\s+/g,' ').trim()}
function where(el){const v=el.closest('.view');const p=el.closest('[data-p]');const m=el.closest('[data-cm]');const sec=el.closest('.sec');const h=sec&&sec.querySelector('h4');
 return{view:v?v.id.replace('View',''):null,tool:p?p.dataset.p:null,cm:m?m.dataset.cm:null,ctx:[v?VNAME[v.id.replace('View','')]:'',p?($(`#rail button[data-t="${p.dataset.p}"]`)?.textContent.replace(/^\W+/,'')||p.dataset.p):'',h?h.childNodes[0].textContent.trim():''].filter(Boolean).join(' › ')}}
function goTo(w){const nav=(w.view&&VIEW!==w.view)||(w.tool&&E.tool!==w.tool);if(w.view&&VIEW!==w.view)setView(w.view);if(w.tool&&E.tool!==w.tool)setTool(w.tool);if(w.cm&&C.mode!==w.cm.split(' ')[0]){const b=$(`#camModes button[data-val="${w.cm.split(' ')[0]}"]`);if(b)b.click()}return nav}
function flash(el){const t=el.closest('.row,.chk')||el;t.scrollIntoView({block:'center',behavior:'smooth'});t.classList.add('flash');setTimeout(()=>t.classList.remove('flash'),1400)}
function buildCmds(){const L=[],seen=new Set(),add=(name,ctx,run,kind)=>{const k=name+'|'+ctx;if(!name||name.length<2||seen.has(k))return;seen.add(k);L.push({name,ctx,run,kind,lc:(name+' '+ctx).toLowerCase().replace(/[-‐]/g,'')})};
 Object.entries(VNAME).forEach(([v,n])=>add('Go to '+n,'View',()=>setView(v),'⇢'));['white','gray','black'].forEach(t=>add(t[0].toUpperCase()+t.slice(1)+' background','Theme',()=>setTheme(t),'◑'));
 $$('#rail button').forEach(b=>add(b.textContent.replace(/^\W+/,'').trim()+' tool','Editor',()=>{setView('edit');setTool(b.dataset.t)},'▣'));
 $$('#camModes button[data-val]').forEach(b=>{const m=b.dataset.val;if(m)add(b.textContent.trim()+' mode','Camera',()=>{setView('cam');b.click()},'◉')});
 PRESETS.forEach((p,i)=>add(p[0],'Look / preset',()=>{if(!needImg())return;setView('edit');setTool('filters');const b=$('#presetGrid').children[i];if(b)b.click()},'✿'));
 $$('.view button, header button').forEach(b=>{if(b.closest('#rail,#cmdk,#galGrid,#camModes,#presetGrid,#histList,#layerList,#maskList,#snList')||b.hidden)return;const n=labelOf(b),w=where(b);if(!n)return;const risky=/delete|remove|clear|reset|erase|wipe/i.test(n);
  add(n,w.ctx,()=>{const nav=goTo(w);flash(b);if(!risky)nav?setTimeout(()=>b.click(),250):b.click()},risky?'⚠':'▸')});
 $$('.view input[type=range], .view select, .view input[type=checkbox], .view input[type=color]').forEach(el=>{if(el.closest('#cmdk'))return;const n=labelOf(el),w=where(el);add(n,w.ctx,()=>{goTo(w);flash(el);if(el.type==='checkbox')setTimeout(()=>{el.click()},250);else setTimeout(()=>el.focus(),300)},el.type==='checkbox'?'☐':'⇆')});
 add('Keyboard shortcuts','Help',showKeys,'⌨');add('Toggle clipping warnings','Editor',()=>{$('#clipWarn').checked=!$('#clipWarn').checked;scheduleRender()},'◧');
 return L}
function score(c,q){if(!q)return 1;let s=0;for(const w of q.split(/\s+/)){const i=c.lc.indexOf(w);if(i<0)return 0;s+=i===0?3:c.lc[i-1]===' '?2:1}return s+(c.name.toLowerCase().startsWith(q)?3:0)}
function cmdRender(){const q=$('#cmdIn').value.trim().toLowerCase().replace(/[-‐]/g,''),R=CMDS.map(c=>[score(c,q),c]).filter(r=>r[0]).sort((a,b)=>b[0]-a[0]).slice(0,60).map(r=>r[1]);cSel=Math.min(cSel,Math.max(0,R.length-1));
 const L=$('#cmdList');L.innerHTML='';R.forEach((c,i)=>{const d=document.createElement('div');d.className=i===cSel?'on':'';d.innerHTML='<span></span><span class="n"></span><small></small>';d.children[0].textContent=c.kind;d.children[1].textContent=c.name;d.children[2].textContent=c.ctx;d.onclick=()=>cmdRun(c);L.appendChild(d)});
 if(!R.length)L.innerHTML='<div class="hint">Nothing matches.</div>';L._r=R}
function cmdOpen(){CMDS=buildCmds();cSel=0;$('#cmdk').classList.add('on');$('#cmdIn').value='';$('#cmdIn').focus();cmdRender();setTimeout(()=>$('#cmdIn').focus(),20)}
function cmdClose(){$('#cmdk').classList.remove('on')}
function cmdRun(c){cmdClose();try{c.run()}catch(e){toast('Couldn’t run that: '+(e.message||e))}}
$('#cmdIn').addEventListener('input',()=>{cSel=0;cmdRender()});
$('#cmdIn').addEventListener('keydown',e=>{const R=$('#cmdList')._r||[];if(e.key==='ArrowDown'){cSel=Math.min(R.length-1,cSel+1);cmdRender();e.preventDefault()}else if(e.key==='ArrowUp'){cSel=Math.max(0,cSel-1);cmdRender();e.preventDefault()}else if(e.key==='Enter'&&R[cSel]){cmdRun(R[cSel])}else if(e.key==='Escape')cmdClose();$('#cmdList .on')?.scrollIntoView({block:'nearest'})});
$('#cmdk').addEventListener('click',e=>{if(e.target.id==='cmdk')cmdClose()});
const KEYS=[['Ctrl/⌘ K  or  /','Command palette: search every tool and setting'],['?','This list'],['Space / Enter','Take a photo (Camera)'],['Ctrl/⌘ Z, Shift+Z, Y','Undo / redo'],['Ctrl/⌘ S','Export'],['Ctrl/⌘ O','Open a photo'],['\\ (hold)','Show the original'],['J','Clipping warnings'],['A F C H B T U','Adjust, Filters, Crop, Retouch, Draw, Text, Shapes'],['G','Color grading'],['+  −  0','Zoom in, out, fit'],['Space + drag','Pan the photo'],['Ctrl/⌘ + wheel','Zoom'],['Delete','Delete selected layer'],['Esc','Close dialogs']];
function showKeys(){$('#keysList').innerHTML=KEYS.map(k=>`<b>${k[0]}</b><span>${k[1]}</span>`).join('');$('#keysModal').classList.add('on')}
$('#keysClose').onclick=()=>$('#keysModal').classList.remove('on');
document.addEventListener('keydown',e=>{const mod=e.ctrlKey||e.metaKey;if(mod&&e.key.toLowerCase()==='k'){e.preventDefault();$('#cmdk').classList.contains('on')?cmdClose():cmdOpen();return}
 if(typing(e))return;if(e.key==='Escape'){cmdClose();$('#keysModal').classList.remove('on')}if(mod||e.altKey)return;
 if(e.key==='/'){e.preventDefault();cmdOpen()}else if(e.key==='?'){showKeys()}else if(VIEW==='edit'&&e.key.toLowerCase()==='j'){$('#clipWarn').checked=!$('#clipWarn').checked;scheduleRender();toast('Clipping warnings '+($('#clipWarn').checked?'on':'off'),1000)}else if(VIEW==='edit'&&e.key.toLowerCase()==='g')setTool('grade')});
{const b=document.createElement('button');b.id='cmdBtn';b.title='Search every tool (Ctrl/⌘ K)';b.textContent='⌕ Search';b.onclick=cmdOpen;$('header .tabs').after(b)}
/* tool switch hooks */
{const pT=window.setTool;window.setTool=function(t){const r=pT(t);if(t==='grade')refreshGrade();if(t==='studio'){fillMcSrc();renderSnaps()}return r}}
$$('#rail button[data-t=grade],#rail button[data-t=studio]').forEach(b=>b.onclick=()=>setTool(b.dataset.t));
/* offline install (works when Lumina is hosted on your own site) */
if('serviceWorker' in navigator&&window.isSecureContext)try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
