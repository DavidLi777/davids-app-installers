'use strict';
/* ===== Lumina v2: on-device AI (MediaPipe selfie segmentation + face mesh), models served from memory ===== */
window.__vfs=window.__vfs||{};window.__vfsAdd=(n,b64)=>{window.__vfs[n]=b64};
function vfsKey(u){const n=String(u).split('?')[0].split('#')[0].split('/').pop();return Object.prototype.hasOwnProperty.call(window.__vfs,n)?n:null}
function vfsBytes(n){let v=window.__vfs[n];if(typeof v==='string'){const b=atob(v),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);window.__vfs[n]=v=a}return v}
(()=>{const of=window.fetch.bind(window);window.fetch=function(u,o){const k=vfsKey(typeof u==='string'?u:(u&&u.url)||'');if(k){const b=vfsBytes(k);return Promise.resolve(new Response(b.slice(0),{status:200,headers:{'Content-Type':'application/octet-stream'}}))}return of(u,o)};
 const OX=window.XMLHttpRequest;class VX extends OX{open(m,u,...r){this.__k=vfsKey(u);if(!this.__k)return super.open(m,u,...r)}
  send(b){if(!this.__k)return super.send(b);const data=vfsBytes(this.__k).slice(0).buffer,def=(k,v)=>Object.defineProperty(this,k,{value:v,configurable:true});def('status',200);def('readyState',4);def('response',data);def('statusText','OK');
   setTimeout(()=>{this.dispatchEvent(new ProgressEvent('progress',{lengthComputable:true,loaded:data.byteLength,total:data.byteLength}));this.dispatchEvent(new Event('readystatechange'));this.dispatchEvent(new ProgressEvent('load',{lengthComputable:true,loaded:data.byteLength,total:data.byteLength}));this.dispatchEvent(new ProgressEvent('loadend'))},0)}}
 window.XMLHttpRequest=VX})();
const AI={q:Promise.resolve(),seg:null,segP:null,face:null,faceP:null,faceStatic:null};
AI.run=fn=>{const p=AI.q.then(fn);AI.q=p.catch(()=>{});return p};
function aiStatus(t){const a=$('#aiStatus');if(a)a.textContent=t;const b=$('#aiBusy');if(b){b.textContent=t;b.style.display=t?'block':'none'}}
function ensureSeg(){if(AI.seg)return Promise.resolve(AI.seg);return AI.segP||(AI.segP=(async()=>{aiStatus('Loading AI segmentation model…');
 await loadScript('mp/seg/seg-assets.js');await loadScript('mp/seg/selfie_segmentation.js');const s=new SelfieSegmentation({locateFile:f=>'mp/seg/'+f});s.setOptions({modelSelection:0,selfieMode:false});await s.initialize();AI.seg=s;aiStatus('');return s})().catch(e=>{AI.segP=null;aiStatus('');throw e}))}
function ensureFace(){if(AI.face)return Promise.resolve(AI.face);return AI.faceP||(AI.faceP=(async()=>{aiStatus('Loading AI face model…');
 await loadScript('mp/face/face-assets.js');await loadScript('mp/face/face_mesh.js');const f=new FaceMesh({locateFile:n=>'mp/face/'+n});f.setOptions({maxNumFaces:4,refineLandmarks:true,staticImageMode:true,minDetectionConfidence:.5,minTrackingConfidence:.5});AI.faceStatic=true;await f.initialize();AI.face=f;aiStatus('');return f})().catch(e=>{AI.faceP=null;aiStatus('');throw e}))}
async function segment(src){const s=await ensureSeg();return AI.run(()=>new Promise((res,rej)=>{s.onResults(r=>{try{const mm=r.segmentationMask,ms=Math.min(1,640/Math.max(mm.width,mm.height)),c=mk(mm.width*ms,mm.height*ms),x=ctx2(c);x.drawImage(mm,0,0,c.width,c.height);const id=x.getImageData(0,0,c.width,c.height),d=id.data;let opaque=true;
  for(let i=3;i<d.length;i+=28)if(d[i]<250){opaque=false;break}if(opaque)for(let i=0;i<d.length;i+=4){d[i+3]=d[i];d[i]=d[i+1]=d[i+2]=255}x.putImageData(id,0,0);res(c)}catch(e){rej(e)}});s.send({image:src}).catch(rej)}))}
async function detectFacesRaw(src,still=true){const f=await ensureFace();if(AI.faceStatic!==still){f.setOptions({maxNumFaces:4,refineLandmarks:true,staticImageMode:still,minDetectionConfidence:.5,minTrackingConfidence:.5});AI.faceStatic=still}
 return AI.run(()=>new Promise((res,rej)=>{f.onResults(r=>res((r.multiFaceLandmarks||[]).map(l=>l.map(p=>({x:p.x,y:p.y})))));f.send({image:src}).catch(rej)}))}
function refineMask(small,W,H,featherPx,lo=.3,hi=.7){const c=mk(W,H),x=ctx2(c);x.imageSmoothingQuality='high';x.drawImage(small,0,0,W,H);const id=x.getImageData(0,0,W,H),d=id.data;for(let i=3;i<d.length;i+=4)d[i]=255*smooth(lo,hi,d[i]/255);x.putImageData(id,0,0);
 return featherPx>1?cheapBlur(c,Math.round(featherPx)):c}
async function personMask(){const W=E.base.width,H=E.base.height;aiStatus('Finding people…');try{const sm=await segment(E.base);aiStatus('');return refineMask(sm,W,H,+$('#aiFeather').value/1000*maxDim())}catch(e){aiStatus('');toast('AI unavailable: '+(e.message||e));throw e}}
function personOver(bg,mask){const p=cloneC(E.base),x=p.getContext('2d');x.globalCompositeOperation='destination-in';x.drawImage(mask,0,0);bg.getContext('2d').drawImage(p,0,0);return bg}
async function aiOp(name,makeBg){if(!E.base)return;prep(false);try{const m=await personMask(),W=E.base.width,H=E.base.height,bg=mk(W,H);const r=await makeBg(bg,m);setBase(personOver(r||bg,m),false);pushHist(name);toast(name+' done')}catch(e){}}
$('#aiCut').onclick=()=>aiOp('Remove background',bg=>null);
$('#aiPortrait').onclick=()=>aiOp('Portrait blur',(bg,m)=>{const b=cheapBlur(E.base,Math.round(+$('#aiBlur').value/1000*maxDim())),x=bg.getContext('2d');x.drawImage(b,0,0);x.save();x.globalCompositeOperation='screen';x.globalAlpha=.08;x.drawImage(b,0,0);x.restore();return bg});
$('#aiPop').onclick=()=>aiOp('Color pop',bg=>{bg.getContext('2d').drawImage(processImage(E.base,{...DEF,saturation:-100,contrast:10},null,null),0,0)});
$('#aiStudio').onclick=()=>aiOp('Studio backdrop',bg=>{const x=bg.getContext('2d'),W=bg.width,H=bg.height,g=x.createRadialGradient(W/2,H*.45,0,W/2,H*.45,Math.hypot(W,H)*.6);g.addColorStop(0,$('#aiColor').value);g.addColorStop(1,$('#aiColor2').value);x.fillStyle=g;x.fillRect(0,0,W,H)});
$('#aiBgColor').onclick=()=>aiOp('New background',bg=>{const x=bg.getContext('2d');x.fillStyle=$('#aiColor').value;x.fillRect(0,0,bg.width,bg.height)});
$('#aiBgGrad').onclick=()=>aiOp('Gradient background',bg=>{const x=bg.getContext('2d'),g=x.createLinearGradient(0,0,0,bg.height);g.addColorStop(0,$('#aiColor').value);g.addColorStop(1,$('#aiColor2').value);x.fillStyle=g;x.fillRect(0,0,bg.width,bg.height)});
$('#aiBgBlurFill').onclick=()=>aiOp('Blurred background',bg=>{const x=bg.getContext('2d');x.drawImage(cheapBlur(E.base,Math.round(maxDim()*.06)),0,0);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,0,bg.width,bg.height)});
$('#aiBgImg').onclick=()=>$('#aiBgIn').click();
$('#aiBgIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const b=await toDecodable(f),im=await loadImg(URL.createObjectURL(b));
 aiOp('Photo background',bg=>{const x=bg.getContext('2d'),s=Math.max(bg.width/im.naturalWidth,bg.height/im.naturalHeight);x.drawImage(im,(bg.width-im.naturalWidth*s)/2,(bg.height-im.naturalHeight*s)/2,im.naturalWidth*s,im.naturalHeight*s)})};
/* ---------- face retouch ---------- */
const OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
const LEYE=[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246],REYE=[362,382,381,380,374,373,390,249,263,466,388,387,386,385,384,398];
const LBROW=[70,63,105,66,107,55,65,52,53,46],RBROW=[300,293,334,296,336,285,295,282,283,276];
const LIPO=[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185],LIPI=[78,95,88,178,87,14,317,402,318,324,308,415,310,311,312,13,82,81,80,191];
const FSL=[['smooth','Skin smoothing'],['bright','Skin brightness'],['eyes','Bigger eyes'],['eyeBright','Brighten eyes'],['teeth','Whiten teeth'],['slim','Slim face'],['nose','Slim nose'],['lips','Lip color'],['blush','Blush']];
function applyFace(src,faces,F,beauty){const c=cloneC(src),W=c.width,H=c.height,x=ctx2(c);let id=x.getImageData(0,0,W,H);const amt=k=>(F[k]||0)/100;
 for(const lm of faces){const P=lm.map(p=>[p.x*W,p.y*H]),ctr=i=>{const a=i.map(j=>P[j]);return[a.reduce((s,p)=>s+p[0],0)/a.length,a.reduce((s,p)=>s+p[1],0)/a.length]};
  const fw=Math.hypot(P[234][0]-P[454][0],P[234][1]-P[454][1]),ops=[];
  if(amt('eyes'))[[LEYE,468],[REYE,473]].forEach(([e,ir])=>{const c0=P[ir]&&lm.length>473?P[ir]:ctr(e),ew=Math.hypot(P[e[0]][0]-P[e[8]][0],P[e[0]][1]-P[e[8]][1]);ops.push({t:'bloat',cx:c0[0],cy:c0[1],r:ew*1.25,s:amt('eyes')*.22})});
  if(amt('slim')){const nx=P[1][0],ny=P[1][1];[132,58,172,136,150,361,288,397,365,379].forEach(i=>{const[px,py]=P[i];ops.push({t:'move',cx:px,cy:py,r:fw*.2,mx:(nx-px)*amt('slim')*.1,my:(ny-py)*amt('slim')*.03})})}
  if(amt('nose')){const nw=Math.hypot(P[49][0]-P[279][0],P[49][1]-P[279][1]);[49,279,64,294].forEach(i=>{const[px,py]=P[i];ops.push({t:'move',cx:px,cy:py,r:nw*.45,mx:(P[1][0]-px)*amt('nose')*.28,my:0})})}
  ops.forEach(o=>warpOp(id,o));
  // tone work inside face bounding box
  const xs=OVAL.map(i=>P[i][0]),ys=OVAL.map(i=>P[i][1]),pad=fw*.15,x0=Math.max(0,Math.floor(Math.min(...xs)-pad)),y0=Math.max(0,Math.floor(Math.min(...ys)-pad)),x1=Math.min(W,Math.ceil(Math.max(...xs)+pad)),y1=Math.min(H,Math.ceil(Math.max(...ys)+pad)),rw=x1-x0,rh=y1-y0;
  if(rw<4||rh<4)continue;
  const poly=(cx,pts)=>{cx.beginPath();pts.forEach((i,k)=>{const X=P[i][0]-x0,Y=P[i][1]-y0;k?cx.lineTo(X,Y):cx.moveTo(X,Y)});cx.closePath()};
  const mask=(fill,cut,blur)=>{const m=mk(rw,rh),mx=m.getContext('2d');mx.fillStyle='#000';fill.forEach(p=>{poly(mx,p);mx.fill()});mx.globalCompositeOperation='destination-out';mx.lineWidth=fw*.02;mx.lineJoin='round';cut.forEach(p=>{poly(mx,p);mx.fill();mx.stroke()});
   const b=blur>1?cheapBlur(m,Math.round(blur)):m,d=ctx2(b).getImageData(0,0,rw,rh).data,a=new Float32Array(rw*rh);for(let i=0;i<a.length;i++)a[i]=d[i*4+3]/255;return a};
  const R=new ImageData(rw,rh);for(let y=0;y<rh;y++)R.data.set(id.data.subarray(((y0+y)*W+x0)*4,((y0+y)*W+x1)*4),y*rw*4);const d=R.data;
  if(amt('smooth')||amt('bright')){const sk=mask([OVAL],[LEYE,REYE,LBROW,RBROW,LIPO],fw*.03),rr=Math.max(1,Math.round(fw*.014)),bl=boxBlur(boxBlur(d,rw,rh,rr),rw,rh,rr),a=amt('smooth'),sig=10+a*14,b=amt('bright');
   for(let p=0,i=0;p<sk.length;p++,i+=4){const m=sk[p];if(m<.01)continue;if(a){const df=Math.abs((d[i]+d[i+1]+d[i+2])-(bl[i]+bl[i+1]+bl[i+2]))/3,w=m*a*.92*Math.exp(-(df*df)/(2*sig*sig));for(let k=0;k<3;k++)d[i+k]+=(bl[i+k]-d[i+k])*w}
    if(b){const w=m*b*.2;d[i]+=(255-d[i])*w;d[i+1]+=(255-d[i+1])*w*.97;d[i+2]+=(255-d[i+2])*w*.95}}}
  if(amt('eyeBright')){const em=mask([LEYE,REYE],[],fw*.01),a=amt('eyeBright');for(let p=0,i=0;p<em.length;p++,i+=4){const m=em[p]*a;if(m<.01)continue;for(let k=0;k<3;k++){const v=d[i+k];d[i+k]=v+((v-128)*.25+(255-v)*.18)*m}}}
  if(amt('teeth')){const tm=mask([LIPI],[],fw*.006),a=amt('teeth');for(let p=0,i=0;p<tm.length;p++,i+=4){const m=tm[p]*a;if(m<.01)continue;const L=(d[i]+d[i+1]+d[i+2])/3;if(L<70)continue;const t=m*.75;for(let k=0;k<3;k++)d[i+k]+=(L-d[i+k])*t;for(let k=0;k<3;k++)d[i+k]+=(255-d[i+k])*m*.15}}
  if(amt('lips')){const lmk=mask([LIPO],[LIPI],fw*.008),a=amt('lips'),lc=hex2rgb(F.lipC||'#c2185b');for(let p=0,i=0;p<lmk.length;p++,i+=4){const m=lmk[p]*a*.75;if(m<.01)continue;const L=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255;for(let k=0;k<3;k++)d[i+k]+=(lc[k]*Math.min(1.25,L*1.6)-d[i+k])*m}}
  const rc=mk(rw,rh),rx=rc.getContext('2d');rx.putImageData(R,0,0);
  if(amt('blush')){rx.globalCompositeOperation='multiply';const bc=hex2rgb(F.blushC||'#f06292');[205,425].forEach(i=>{const X=P[i][0]-x0,Y=P[i][1]-y0,g=rx.createRadialGradient(X,Y,0,X,Y,fw*.14);g.addColorStop(0,`rgba(${bc},${amt('blush')*.45})`);g.addColorStop(1,`rgba(${bc},0)`);rx.fillStyle=g;rx.fillRect(0,0,rw,rh)})}
  const back=ctx2(rc).getImageData(0,0,rw,rh).data;for(let y=0;y<rh;y++)id.data.set(back.subarray(y*rw*4,(y+1)*rw*4),((y0+y)*W+x0)*4)}
 x.putImageData(id,0,0);return c}
const FUP={};
FSL.forEach(([k,l])=>{const el=document.createElement('label');el.className='sl';el.innerHTML=`<div class="top"><span>${l}</span><span></span></div><input type="range" min="0" max="100" value="0">`;const i=el.querySelector('input'),o=el.querySelector('.top span:last-child');i.dataset.b=1;
 FUP[k]=()=>{i.value=E.face[k]||0;o.textContent=E.face[k]||0};i.oninput=()=>{E.face[k]=+i.value;o.textContent=i.value;if(!E.faces)faceOpen();scheduleRender()};i.onchange=()=>pushHist('Face retouch');$('#g_face').appendChild(el)});
$('#fcLipC').oninput=e=>{E.face.lipC=e.target.value;scheduleRender()};$('#fcBlushC').oninput=e=>{E.face.blushC=e.target.value;scheduleRender()};
function refreshFaceUI(){for(const k in FUP)FUP[k]();if(E.face.lipC)$('#fcLipC').value=E.face.lipC;if(E.face.blushC)$('#fcBlushC').value=E.face.blushC}
let faceBusy=false;
async function faceOpen(force){if(!E.base||faceBusy||(E.faces&&!force))return;faceBusy=true;$('#faceStatus').textContent='Detecting faces…';
 try{const f=await detectFaces(E.base,true);E.faces=f;E.preCache=null;$('#faceStatus').textContent=f.length?`Found ${f.length} face${f.length>1?'s':''}. Move a slider; everything applies to every face.`:'No faces found in this photo.';scheduleRender()}
 catch(e){$('#faceStatus').textContent='Face AI unavailable here: '+(e.message||e)}faceBusy=false}
$('#faceDetect').onclick=()=>faceOpen(true);
$('#faceApply').onclick=()=>{if(!faceActive()){toast('Move a slider first');return}prep(false);pushHist('Face retouch');refreshFaceUI();toast('Face retouch applied')};
$('#faceReset').onclick=()=>{E.face={};refreshFaceUI();scheduleRender();pushHist('Face reset')};
/* ---------- sky replacement ---------- */
function drawSky(type,W,H){const c=mk(W,H),x=c.getContext('2d'),R=rng(42),G={blue:['#1d5fd1','#5f97e6','#b9d4f5'],clouds:['#2463cf','#6aa0e8','#c6dcf7'],sunset:['#2b1a5c','#c2416b','#f7a14c'],golden:['#f19a4f','#f8c77e','#fff1cf'],dusk:['#0b1d4f','#41498c','#e3967b'],night:['#01040f','#0a1638','#1c2c5c'],storm:['#262b35','#4b5262','#7c8494'],pastel:['#9fb2fb','#d9c4f5','#fbcfe8']}[type];
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,G[0]);g.addColorStop(.55,G[1]);g.addColorStop(1,G[2]);x.fillStyle=g;x.fillRect(0,0,W,H);const m=Math.max(W,H);
 if(type==='clouds'||type==='storm'||type==='sunset'){for(let i=0;i<70;i++){const cx=R()*W,cy=R()*H*.7,r=m*(.03+R()*.08),gg=x.createRadialGradient(cx,cy,0,cx,cy,r);const col=type==='storm'?'60,64,74':type==='sunset'?'255,190,160':'255,255,255';gg.addColorStop(0,`rgba(${col},${type==='storm'?.5:.45})`);gg.addColorStop(1,`rgba(${col},0)`);x.fillStyle=gg;x.beginPath();x.ellipse(cx,cy,r*1.8,r*.7,0,0,7);x.fill()}}
 if(type==='night'){for(let i=0;i<Math.round(W*H/2500);i++){x.fillStyle=`rgba(255,255,255,${.3+R()*.7})`;x.fillRect(R()*W,R()*H*.85,R()<.95?1:2,R()<.95?1:2)}const mx=W*.78,my=H*.18,mr=m*.03;x.fillStyle='#f8f4e3';x.shadowColor='#f8f4e3';x.shadowBlur=mr;x.beginPath();x.arc(mx,my,mr,0,7);x.fill();x.shadowBlur=0}
 if(type==='golden'||type==='sunset'){const sx=W*.3,sy=H*.92,gg=x.createRadialGradient(sx,sy,0,sx,sy,m*.5);gg.addColorStop(0,'rgba(255,240,200,.9)');gg.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=gg;x.fillRect(0,0,W,H)}
 return c}
async function skyReplace(){if(!E.base)return;prep(false);const W=E.base.width,H=E.base.height,s=Math.min(1,420/Math.max(W,H)),sw=Math.max(2,Math.round(W*s)),sh=Math.max(2,Math.round(H*s)),sm=mk(sw,sh);sm.getContext('2d').drawImage(E.base,0,0,sw,sh);
 const d=ctx2(sm).getImageData(0,0,sw,sh).data,tol=+$('#skyTol').value/100,like=new Uint8Array(sw*sh);
 for(let p=0;p<sw*sh;p++){const r=d[p*4],g=d[p*4+1],b=d[p*4+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),L=(r+g+b)/765,sat=mx?(mx-mn)/mx:0;like[p]=((b>=r*(.9-tol*.2)&&b>=g*(.85-tol*.2)&&L>.25-tol*.1)||(L>.78-tol*.15&&sat<.2+tol*.15))?1:0}
 const m=new Uint8Array(sw*sh),st=[];for(let x=0;x<sw;x++)if(like[x]){m[x]=1;st.push(x)}const lim=18+tol*50;
 while(st.length){const q=st.pop(),qx=q%sw,qy=(q/sw)|0;for(const n of[qx>0?q-1:-1,qx<sw-1?q+1:-1,qy>0?q-sw:-1,qy<sh-1?q+sw:-1]){if(n<0||m[n]||!like[n])continue;const df=Math.abs(d[n*4]-d[q*4])+Math.abs(d[n*4+1]-d[q*4+1])+Math.abs(d[n*4+2]-d[q*4+2]);if(df>lim)continue;m[n]=1;st.push(n)}}
 let cnt=0;const mc=mk(sw,sh),mx=ctx2(mc),mi=mx.createImageData(sw,sh);for(let p=0;p<sw*sh;p++){mi.data[p*4+3]=m[p]?255:0;cnt+=m[p]}if(cnt<sw*sh*.02){toast('No sky detected — try a higher sensitivity');return}
 mx.putImageData(mi,0,0);const full=refineMask(mc,W,H,maxDim()*.004,.35,.65),sky=drawSky($('#skyType').value,W,H),sl=cloneC(sky),sx=sl.getContext('2d');sx.globalCompositeOperation='destination-in';sx.drawImage(full,0,0);
 const out=cloneC(E.base),ox=out.getContext('2d'),harm=+$('#skyHarm').value/100;if(harm){const t=mk(1,1),tx=t.getContext('2d');tx.drawImage(sky,0,0,1,1);const c=tx.getImageData(0,0,1,1).data;ox.globalCompositeOperation='soft-light';ox.globalAlpha=harm*.55;ox.fillStyle=`rgb(${c[0]},${c[1]},${c[2]})`;ox.fillRect(0,0,W,H);ox.globalAlpha=1;ox.globalCompositeOperation='source-over'}
 ox.drawImage(sl,0,0);setBase(out,false);pushHist('Sky replacement');toast('Sky replaced')}
$('#skyGo').onclick=skyReplace;

async function detectFaces(src,still=true){const found=await detectFacesRaw(src,still);if(!still)return found;const W=src.width||src.videoWidth,H=src.height||src.videoHeight;if(!W||!H)return found;
 const tiles=[],ar=W/H;if(ar>1.25||ar<.8||Math.max(W,H)>1600){const s=Math.min(W,H)*(Math.max(W,H)>1600&&ar<1.25&&ar>.8?.6:1),st=s*.5;for(let y=0;y+s<=H+1;y+=st)for(let x=0;x+s<=W+1;x+=st)tiles.push([x,y,s]);
  if(!tiles.some(t=>t[0]+t[2]>=W-1))tiles.push([W-s,0,s]);if(!tiles.some(t=>t[1]+t[2]>=H-1))tiles.push([0,H-s,s])}
 const out=found.slice(),near=(a,b)=>Math.hypot((a[1].x-b[1].x)*W,(a[1].y-b[1].y)*H)<Math.min(W,H)*.06;
 for(const[x,y,s]of tiles){const t=mk(Math.min(640,s),Math.min(640,s));t.getContext('2d').drawImage(src,x,y,s,s,0,0,t.width,t.height);let r=[];try{r=await detectFacesRaw(t,true)}catch(e){}
  for(const lm of r){const m=lm.map(p=>({x:(x+p.x*s)/W,y:(y+p.y*s)/H}));if(!out.some(o=>near(o,m)))out.push(m)}}
 return out}
