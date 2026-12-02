/* ---------- tools ---------- */
const OVT=new Set(['crop','draw','shapes','text','stickers','retouch','bg']);
const getDr=seg('#drType'),getSh=seg('#shType'),getAl=seg('#txtAlign'),getRt=seg('#rtMode',()=>updRtHint()),getBg=seg('#bgMode',()=>updBgHint());
seg('#cropAR',v=>setCropAR(v));
function setTool(t){if(E.tool==='crop'&&t!=='crop'){O.straighten=0;$('#straighten').value=0;$('#strV').textContent='0°';disp.style.transform=''}
 E.tool=t;$$('#rail button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));$$('[data-p]').forEach(p=>p.classList.toggle('on',p.dataset.p===t));
 ov.style.cursor=OVT.has(t)?(t==='crop'?'move':'crosshair'):'grab';
 if(t==='filters')buildThumbs();if(t==='crop')initCrop();if(t==='resize')initResize();if(t==='curves')drawCurves();drawOverlay()}
$$('#rail button').forEach(b=>b.onclick=()=>setTool(b.dataset.t));
function updRtHint(){const m=getRt?getRt():'heal';$('#cloneSrcBtn').style.display=m==='clone'?'block':'none';
 $('#rtHint').textContent={heal:'Click on a blemish, dust spot or small object to remove it.',clone:'Alt/Option+click (or the button) to set the source, then paint.',blur:'Paint over areas to blur them (backgrounds, faces, plates).',pixelate:'Paint over areas to censor them.',redeye:'Click on each red eye.',dodge:'Paint to lighten areas.',burn:'Paint to darken areas.'}[m]}
function updBgHint(){const m=getBg?getBg():'magic';$('#bgHint').textContent={magic:'Click the background: connected pixels of a similar color become transparent. Repeat for other areas.',global:'Click a color: every similar pixel in the photo becomes transparent.',restore:'Paint to bring back pixels from the original photo.',pick:'Click to sample a color; it becomes your brush and text color.'}[m]}
updRtHint();updBgHint();bindLabels();
const O={down:false,pts:[],start:null,cur:null,hover:null,drag:null,crop:null,crop0:null,cropAR:null,straighten:0,cloneSrc:null,setSrc:false,sticker:'⭐',pan:null};
const maxDim=()=>Math.max(E.base.width,E.base.height);
function brushPx(){const t=E.tool;const v=t==='draw'?+$('#drSize').value:t==='retouch'?+$('#rtSize').value:t==='bg'?+$('#bgSize').value:20;return Math.max(1,v/1000*maxDim())}
function imgPt(e){const r=ov.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*E.base.width,y:(e.clientY-r.top)/r.height*E.base.height}}
function strokePath(x,pts){x.beginPath();x.moveTo(pts[0].x,pts[0].y);if(pts.length===1)x.lineTo(pts[0].x+.01,pts[0].y);for(let i=1;i<pts.length;i++)x.lineTo(pts[i].x,pts[i].y);x.stroke()}
/* crop */
function initCrop(){if(!E.base)return;O.crop={x:0,y:0,w:E.base.width,h:E.base.height};const v=$('#cropAR').dataset.val;if(v&&v!=='free')setCropAR(v);drawOverlay()}
function setCropAR(v){if(!E.base)return;const W=E.base.width,H=E.base.height;O.cropAR=v==='free'?null:v==='orig'?W/H:+v;if(O.cropAR){let w=W,h=W/O.cropAR;if(h>H){h=H;w=H*O.cropAR}O.crop={x:(W-w)/2,y:(H-h)/2,w,h}}else O.crop={x:0,y:0,w:W,h:H};drawOverlay()}
function cropHit(p){const c=O.crop,rc=ov.getBoundingClientRect(),tol=16*E.base.width/rc.width;const nx=Math.abs(p.x-c.x)<tol,fx=Math.abs(p.x-c.x-c.w)<tol,ny=Math.abs(p.y-c.y)<tol,fy=Math.abs(p.y-c.y-c.h)<tol;
 if(ny&&nx)return'nw';if(ny&&fx)return'ne';if(fy&&nx)return'sw';if(fy&&fx)return'se';const inX=p.x>c.x&&p.x<c.x+c.w,inY=p.y>c.y&&p.y<c.y+c.h;
 if(!O.cropAR){if(ny&&inX)return'n';if(fy&&inX)return's';if(nx&&inY)return'w';if(fx&&inY)return'e'}return inX&&inY?'move':null}
function cropDrag(p){const c0=O.crop0,W=E.base.width,H=E.base.height,ar=O.cropAR,dx=p.x-O.start.x,dy=p.y-O.start.y,d=O.drag;if(!d)return;const c={...c0},mn=10;
 if(d==='move'){c.x=clamp(c0.x+dx,0,W-c0.w);c.y=clamp(c0.y+dy,0,H-c0.h)}
 else if(d.length===2){const ax=d.includes('w')?c0.x+c0.w:c0.x,ay=d.includes('n')?c0.y+c0.h:c0.y;const px=clamp(p.x,0,W),py=clamp(p.y,0,H);let w=Math.max(mn,Math.abs(px-ax)),h=Math.max(mn,Math.abs(py-ay));
  if(ar){if(w/h>ar)w=h*ar;else h=w/ar}c.x=px<ax?ax-w:ax;c.y=py<ay?ay-h:ay;c.w=w;c.h=h;c.x=clamp(c.x,0,W-c.w);c.y=clamp(c.y,0,H-c.h)}
 else{if(d==='n'){const ny=clamp(c0.y+dy,0,c0.y+c0.h-mn);c.h=c0.y+c0.h-ny;c.y=ny}if(d==='s')c.h=clamp(c0.h+dy,mn,H-c0.y);if(d==='w'){const nx=clamp(c0.x+dx,0,c0.x+c0.w-mn);c.w=c0.x+c0.w-nx;c.x=nx}if(d==='e')c.w=clamp(c0.w+dx,mn,W-c0.x)}
 O.crop=c}
function coverScale(w,h,deg){const a=Math.abs(deg*Math.PI/180),co=Math.cos(a),si=Math.sin(a);return Math.max((w*co+h*si)/w,(w*si+h*co)/h)}
function rotateCover(src,deg){const w=src.width,h=src.height,c=mk(w,h),x=c.getContext('2d');x.imageSmoothingQuality='high';x.translate(w/2,h/2);x.rotate(deg*Math.PI/180);const s=coverScale(w,h,deg);x.scale(s,s);x.drawImage(src,-w/2,-h/2);return c}
$('#straighten').oninput=e=>{O.straighten=+e.target.value;$('#strV').textContent=O.straighten.toFixed(1)+'°';disp.style.transform=O.straighten?`rotate(${O.straighten}deg) scale(${coverScale(E.base?.width||1,E.base?.height||1,O.straighten)})`:''};
function applyCrop(){if(!E.base||!O.crop)return;prep(true);let src=E.base;if(O.straighten)src=rotateCover(src,O.straighten);const c=O.crop;
 if(!O.straighten&&Math.round(c.x)===0&&Math.round(c.y)===0&&Math.round(c.w)===src.width&&Math.round(c.h)===src.height){toast('Nothing to crop');return}
 const nb=mk(c.w,c.h);nb.getContext('2d').drawImage(src,Math.round(c.x),Math.round(c.y),nb.width,nb.height,0,0,nb.width,nb.height);O.straighten=0;$('#straighten').value=0;$('#strV').textContent='0°';disp.style.transform='';setBase(nb);toast('Cropped')}
$('#cropApply').onclick=applyCrop;$('#cropReset').onclick=()=>{O.straighten=0;$('#straighten').value=0;$('#strV').textContent='0°';disp.style.transform='';initCrop()};
function rot90(dir){if(!E.base)return;prep(true);const s=E.base,c=mk(s.height,s.width),x=c.getContext('2d');x.translate(c.width/2,c.height/2);x.rotate(dir*Math.PI/2);x.drawImage(s,-s.width/2,-s.height/2);setBase(c)}
function flip(hz){if(!E.base)return;prep(true);const s=E.base,c=mk(s.width,s.height),x=c.getContext('2d');if(hz){x.translate(s.width,0);x.scale(-1,1)}else{x.translate(0,s.height);x.scale(1,-1)}x.drawImage(s,0,0);setBase(c)}
$('#rotL').onclick=()=>rot90(-1);$('#rotR').onclick=()=>rot90(1);$('#flipH').onclick=()=>flip(true);$('#flipV').onclick=()=>flip(false);

/* resize */
function initResize(){if(!E.base)return;$('#rsW').value=E.base.width;$('#rsH').value=E.base.height}
$('#rsW').oninput=()=>{if($('#rsLock').checked&&E.base)$('#rsH').value=Math.round(+$('#rsW').value*E.base.height/E.base.width)};
$('#rsH').oninput=()=>{if($('#rsLock').checked&&E.base)$('#rsW').value=Math.round(+$('#rsH').value*E.base.width/E.base.height)};
$$('[data-p=resize] [data-pct]').forEach(b=>b.onclick=()=>{if(!E.base)return;const p=+b.dataset.pct/100;$('#rsW').value=Math.round(E.base.width*p);$('#rsH').value=Math.round(E.base.height*p)});
$$('[data-p=resize] [data-long]').forEach(b=>b.onclick=()=>{if(!E.base)return;const s=+b.dataset.long/maxDim();$('#rsW').value=Math.round(E.base.width*s);$('#rsH').value=Math.round(E.base.height*s)});
function resizeTo(src,w,h){let c=src;while(c.width/2>=w&&c.height/2>=h){const t=mk(c.width/2,c.height/2),x=t.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,t.width,t.height);c=t}const o=mk(w,h),x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,o.width,o.height);return o}
$('#rsApply').onclick=()=>{if(!E.base)return;prep(true);const w=clamp(Math.round(+$('#rsW').value),1,12000),h=clamp(Math.round(+$('#rsH').value),1,12000);if(w===E.base.width&&h===E.base.height)return;setBase(resizeTo(E.base,w,h));toast(`Resized to ${w} × ${h}`)};

/* draw / retouch strokes */
function maskFromStroke(pts,size){const m=mk(E.base.width,E.base.height),x=m.getContext('2d');x.lineCap=x.lineJoin='round';x.lineWidth=size;x.strokeStyle='#000';strokePath(x,pts);return m}
function applyMasked(eff,mask){const ex=eff.getContext('2d');ex.globalCompositeOperation='destination-in';ex.drawImage(mask,0,0);const nb=cloneC(E.base);nb.getContext('2d').drawImage(eff,0,0);setBase(nb)}
function cheapBlur(src,r){const s=Math.max(2,r);const sm=mk(src.width/s,src.height/s),a=sm.getContext('2d');a.imageSmoothingQuality='high';a.drawImage(src,0,0,sm.width,sm.height);
 const md=mk(src.width/Math.max(1,s/3),src.height/Math.max(1,s/3)),b=md.getContext('2d');b.imageSmoothingQuality='high';b.drawImage(sm,0,0,md.width,md.height);
 const o=mk(src.width,src.height),c=o.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(md,0,0,o.width,o.height);return o}
function pixelCanvas(src,bs){const sm=mk(src.width/bs,src.height/bs),a=sm.getContext('2d');a.drawImage(src,0,0,sm.width,sm.height);const o=mk(src.width,src.height),c=o.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(sm,0,0,o.width,o.height);return o}
function commitStroke(){const pts=O.pts,size=brushPx(),t=E.tool;
 if(t==='draw'){const ty=getDr(),col=$('#drColor').value,op=+$('#drOp').value/100,soft=+$('#drSoft').value/100;const nb=cloneC(E.base),x=nb.getContext('2d');x.lineCap=x.lineJoin='round';x.lineWidth=size;x.strokeStyle=col;x.globalAlpha=op;
  if(soft)x.filter=`blur(${size*soft*.35}px)`;if(ty==='eraser')x.globalCompositeOperation='destination-out';if(ty==='marker'){x.lineCap='square';x.globalAlpha=op*.85}
  if(ty==='highlighter'){x.globalCompositeOperation='multiply';x.globalAlpha=op*.5;x.lineCap='butt'}
  if(ty==='neon'){x.shadowColor=col;x.shadowBlur=size*2;strokePath(x,pts);x.shadowBlur=0;x.lineWidth=size*.4;x.strokeStyle='#fff'}
  strokePath(x,pts);setBase(nb);return}
 if(t==='bg'){const eff=cloneC(E.orig.width===E.base.width&&E.orig.height===E.base.height?E.orig:E.base);applyMasked(eff,maskFromStroke(pts,size));return}
 const m=getRt(),st=+$('#rtStr').value/100,mask=maskFromStroke(pts,size);let eff;
 if(m==='blur')eff=cheapBlur(E.base,Math.round(2+st*maxDim()*.02));
 else if(m==='pixelate')eff=pixelCanvas(E.base,Math.max(3,Math.round(3+st*maxDim()*.03)));
 else if(m==='clone'){eff=mk(E.base.width,E.base.height);eff.getContext('2d').drawImage(E.base,-(O.cloneSrc.x-pts[0].x),-(O.cloneSrc.y-pts[0].y));}
 else if(m==='dodge'||m==='burn'){eff=cloneC(E.base);const x=eff.getContext('2d');x.globalCompositeOperation=m==='dodge'?'screen':'multiply';x.globalAlpha=st*.6;x.fillStyle=m==='dodge'?'#fff':'#000';if(m==='burn')x.fillStyle='#555';x.fillRect(0,0,eff.width,eff.height);x.globalCompositeOperation='destination-in';x.globalAlpha=1;x.drawImage(E.base,0,0)}
 if(eff){const mx=mask.getContext('2d');if(m!=='clone'){const fm=cheapBlur(mask,Math.max(2,Math.round(size*.15)));applyMasked(eff,fm)}else applyMasked(eff,mask)}}
$('#cloneSrcBtn').onclick=()=>{O.setSrc=true;$('#cloneSrcBtn').classList.add('on');toast('Click on the photo to set the clone source')};
function spotHeal(p){prep(false);const r=brushPx()/2,W=E.base.width,H=E.base.height,R=Math.ceil(r*1.35);const box={x:Math.max(0,Math.floor(p.x-R*5)),y:Math.max(0,Math.floor(p.y-R*5))};box.w=Math.min(W,Math.ceil(p.x+R*5))-box.x;box.h=Math.min(H,Math.ceil(p.y+R*5))-box.y;
 const d=ctx2(E.base).getImageData(box.x,box.y,box.w,box.h).data;const at=(X,Y)=>{X=Math.round(X)-box.x;Y=Math.round(Y)-box.y;if(X<0||Y<0||X>=box.w||Y>=box.h)return null;const i=(Y*box.w+X)*4;return[d[i],d[i+1],d[i+2]]};
 const ring=[];for(let k=0;k<48;k++){const a=k/48*Math.PI*2;ring.push([Math.cos(a)*r*1.15,Math.sin(a)*r*1.15])}const T=ring.map(o=>at(p.x+o[0],p.y+o[1]));
 let best=null,bs=1e18;for(let k=0;k<16;k++){const a=k/16*Math.PI*2;for(const dist of[2.2,3,3.8]){const c={x:p.x+Math.cos(a)*r*dist,y:p.y+Math.sin(a)*r*dist};if(c.x-R<0||c.y-R<0||c.x+R>W||c.y+R>H)continue;let s=0,ok=true;
  for(let j=0;j<ring.length;j++){const q=at(c.x+ring[j][0],c.y+ring[j][1]);if(!q||!T[j]){ok=false;break}s+=(q[0]-T[j][0])**2+(q[1]-T[j][1])**2+(q[2]-T[j][2])**2}if(ok&&s<bs){bs=s;best=c}}}
 const S=R*2;const tmp=mk(S,S),tx=ctx2(tmp);
 if(best){tx.drawImage(E.base,best.x-R,best.y-R,S,S,0,0,S,S);let dr=0,dg=0,db=0,n=0;for(let j=0;j<ring.length;j++){const q=at(best.x+ring[j][0],best.y+ring[j][1]);if(q&&T[j]){dr+=T[j][0]-q[0];dg+=T[j][1]-q[1];db+=T[j][2]-q[2];n++}}
  if(n){dr/=n;dg/=n;db/=n;const id=tx.getImageData(0,0,tmp.width,tmp.height);for(let i=0;i<id.data.length;i+=4){id.data[i]+=dr;id.data[i+1]+=dg;id.data[i+2]+=db}tx.putImageData(id,0,0)}}
 else{const bl=cheapBlur(E.base,Math.round(r));tx.drawImage(bl,p.x-R,p.y-R,S,S,0,0,S,S)}
 tx.globalCompositeOperation='destination-in';const g=tx.createRadialGradient(R,R,r*.55,R,R,R);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');tx.fillStyle=g;tx.fillRect(0,0,S,S);
 const nb=cloneC(E.base);nb.getContext('2d').drawImage(tmp,p.x-R,p.y-R);setBase(nb)}
function redEye(p){prep(false);const r=brushPx()/2,x0=Math.max(0,Math.floor(p.x-r)),y0=Math.max(0,Math.floor(p.y-r)),w=Math.min(E.base.width-x0,Math.ceil(r*2)),h=Math.min(E.base.height-y0,Math.ceil(r*2));if(w<1||h<1)return;
 const nb=cloneC(E.base),x=ctx2(nb),id=x.getImageData(x0,y0,w,h),d=id.data;let n=0;for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){if((x0+xx-p.x)**2+(y0+yy-p.y)**2>r*r)continue;const i=(yy*w+xx)*4,R=d[i],G=d[i+1],B=d[i+2];if(R>60&&R>1.4*((G+B)/2)){d[i]=(G+B)/2*.9;n++}}
 x.putImageData(id,x0,y0);if(!n){toast('No red detected there — try a bigger brush');return}setBase(nb)}

/* shapes */
function shapeOpts(){return{type:getSh(),w:+$('#shW').value/1000*maxDim(),op:+$('#shOp').value/100,stroke:$('#shStroke').value,fill:$('#shFillOn').checked?$('#shFill').value:null}}
function drawShape(x,a,b,o,k){let X1=a.x*k,Y1=a.y*k,X2=b.x*k,Y2=b.y*k;if(O.shift&&!['line','arrow'].includes(o.type)){const s=Math.max(Math.abs(X2-X1),Math.abs(Y2-Y1));X2=X1+Math.sign(X2-X1||1)*s;Y2=Y1+Math.sign(Y2-Y1||1)*s}
 const L=Math.min(X1,X2),T=Math.min(Y1,Y2),W=Math.abs(X2-X1),H=Math.abs(Y2-Y1);x.save();x.globalAlpha=o.op;x.lineWidth=o.w*k;x.strokeStyle=o.stroke;x.fillStyle=o.fill||'transparent';x.lineJoin='round';x.lineCap='round';x.beginPath();
 if(o.type==='rect')x.rect(L,T,W,H);else if(o.type==='round')rrPath(x,L,T,W,H,Math.min(W,H)*.2);else if(o.type==='ellipse')x.ellipse(L+W/2,T+H/2,W/2||.1,H/2||.1,0,0,7);
 else if(o.type==='line'||o.type==='arrow'){x.moveTo(X1,Y1);x.lineTo(X2,Y2);if(o.type==='arrow'){const an=Math.atan2(Y2-Y1,X2-X1),hl=Math.max(o.w*k*4,10*k);x.moveTo(X2,Y2);x.lineTo(X2-hl*Math.cos(an-.45),Y2-hl*Math.sin(an-.45));x.moveTo(X2,Y2);x.lineTo(X2-hl*Math.cos(an+.45),Y2-hl*Math.sin(an+.45))}x.stroke();x.restore();return}
 else if(o.type==='star'){const cx=L+W/2,cy=T+H/2;for(let i=0;i<10;i++){const rr=i%2?.42:1,an=-Math.PI/2+i*Math.PI/5;const px=cx+Math.cos(an)*W/2*rr,py=cy+Math.sin(an)*H/2*rr;i?x.lineTo(px,py):x.moveTo(px,py)}x.closePath()}
 else if(o.type==='heart'){x.moveTo(L+W/2,T+H*.3);x.bezierCurveTo(L+W/2,T,L,T,L,T+H*.32);x.bezierCurveTo(L,T+H*.62,L+W/2,T+H*.8,L+W/2,T+H);x.bezierCurveTo(L+W/2,T+H*.8,L+W,T+H*.62,L+W,T+H*.32);x.bezierCurveTo(L+W,T,L+W/2,T,L+W/2,T+H*.3);x.closePath()}
 if(o.fill)x.fill();if(o.w>0)x.stroke();x.restore()}
function commitShape(){if(!O.cur||Math.hypot(O.cur.x-O.start.x,O.cur.y-O.start.y)<3)return;const nb=cloneC(E.base);drawShape(nb.getContext('2d'),O.start,O.cur,shapeOpts(),1);setBase(nb)}

/* background removal */
function removeColor(p,global){prep(false);const W=E.base.width,H=E.base.height,px=clamp(Math.floor(p.x),0,W-1),py=clamp(Math.floor(p.y),0,H-1);const nb=cloneC(E.base),x=ctx2(nb),id=x.getImageData(0,0,W,H),d=id.data;
 const i0=(py*W+px)*4;if(!d[i0+3]){toast('Already transparent there');return}const r0=d[i0],g0=d[i0+1],b0=d[i0+2],t=+$('#bgTol').value*4.41,t2=t*t,soft=(t*1.3)**2;
 const dist=i=>(d[i]-r0)**2+(d[i+1]-g0)**2+(d[i+2]-b0)**2;let n=0;
 if(global){for(let i=0;i<d.length;i+=4){const q=dist(i);if(q<=t2){d[i+3]=0;n++}else if(q<soft)d[i+3]=Math.min(d[i+3],255*(Math.sqrt(q)-t)/(t*.3))}}
 else{const vis=new Uint8Array(W*H),st=new Int32Array(W*H);let sp=0;st[sp++]=py*W+px;vis[py*W+px]=1;
  while(sp){const q=st[--sp],i=q*4;if(!d[i+3]||dist(i)>t2)continue;d[i+3]=0;n++;const qx=q%W,qy=(q/W)|0;
   if(qx>0&&!vis[q-1]){vis[q-1]=1;st[sp++]=q-1}if(qx<W-1&&!vis[q+1]){vis[q+1]=1;st[sp++]=q+1}if(qy>0&&!vis[q-W]){vis[q-W]=1;st[sp++]=q-W}if(qy<H-1&&!vis[q+W]){vis[q+W]=1;st[sp++]=q+W}}}
 x.putImageData(id,0,0);setBase(nb);toast(`Removed ${(n/(W*H)*100).toFixed(1)}% of pixels`)}
function chroma(kind){if(!E.base)return;prep(false);const nb=cloneC(E.base),x=ctx2(nb),id=x.getImageData(0,0,nb.width,nb.height),d=id.data;
 for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2];if(kind==='white'){const m=Math.min(r,g,b);if(m>235)d[i+3]=0;else if(m>205)d[i+3]=Math.min(d[i+3],(235-m)/30*255);continue}
  const k=kind==='green'?g-Math.max(r,b):b-Math.max(r,g);if(k>40)d[i+3]=0;else if(k>15){d[i+3]=Math.min(d[i+3],255*(40-k)/25);if(kind==='green')d[i+1]=Math.max(r,b);else d[i+2]=Math.max(r,g)}}
 x.putImageData(id,0,0);setBase(nb)}
$('#keyGreen').onclick=()=>chroma('green');$('#keyBlue').onclick=()=>chroma('blue');$('#keyWhite').onclick=()=>chroma('white');
$('#bgFill').onclick=()=>{if(!E.base)return;prep(false);const nb=mk(E.base.width,E.base.height),x=nb.getContext('2d');x.fillStyle=$('#bgFillC').value;x.fillRect(0,0,nb.width,nb.height);x.drawImage(E.base,0,0);setBase(nb)};
function pickColor(p){const k=disp.width/E.base.width,d=ctx2(disp).getImageData(clamp(Math.floor(p.x*k),0,disp.width-1),clamp(Math.floor(p.y*k),0,disp.height-1),1,1).data,hx=rgb2hex(d[0],d[1],d[2]);
 $('#drColor').value=hx;$('#txtColor').value=hx;$('#shStroke').value=hx;$('#pickOut').innerHTML=`<span style="display:inline-block;width:28px;height:28px;border-radius:6px;background:${hx};border:1px solid var(--border)"></span> <b>${hx}</b> <span class="muted">rgb(${d[0]}, ${d[1]}, ${d[2]})</span>`;try{navigator.clipboard?.writeText(hx)}catch(e){}toast(hx+' sampled')}

/* frames */
$('#frApply').onclick=()=>{if(!E.base)return;const st=$('#frStyle').value,m=maxDim(),col=$('#frColor').value,W=E.base.width,H=E.base.height;let b=Math.round(m*+$('#frSize').value/100);
 let t=b,l=b,r=b,bo=b;if(st==='polaroid'){b=Math.max(b,Math.round(m*.035));t=l=r=b;bo=b*4}if(st==='film'){b=Math.max(b,Math.round(m*.03));t=bo=Math.round(b*2.2);l=r=Math.round(b*.6)}if(st==='none')t=l=r=bo=0;
 const nw=W+l+r,nh=H+t+bo,nb=mk(nw,nh),x=nb.getContext('2d'),rad=+$('#frRad').value/100*Math.min(nw,nh)/2;
 if(rad){rrPath(x,0,0,nw,nh,rad);x.clip()}
 if(st==='shadow'){x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=b*.6;x.shadowOffsetY=b*.25;x.fillStyle='#000';x.fillRect(l,t,W,H);x.shadowColor='transparent';x.drawImage(E.base,l,t)}
 else{if(st!=='none'){x.fillStyle=st==='film'?'#111':col;x.fillRect(0,0,nw,nh)}x.drawImage(E.base,l,t);
  if(st==='line'){const lum=hex2rgb(col).reduce((a,v)=>a+v,0)/3;x.strokeStyle=lum>128?'#222':'#eee';x.lineWidth=Math.max(1,b*.06);x.strokeRect(l-b*.45,t-b*.45,W+b*.9,H+b*.9)}
  if(st==='film'){x.fillStyle='#eee';const hw=b*.55,hh=b*.75,gap=b*1.1;for(let X=gap/2;X<nw-hw;X+=hw+gap){rrPath(x,X,(t-hh)/2,hw,hh,hw*.2);x.fill();rrPath(x,X,nh-bo+(bo-hh)/2,hw,hh,hw*.2);x.fill()}}}
 setBase(nb);toast('Frame applied')};

/* export */
function renderFull(){return processImage(E.base,combined(),buildLUT(),E.fx)}
async function exportBlob(){const fmt=$('#exFmt').value,q=+$('#exQ').value/100,s=+$('#exScale').value;let c=renderFull();if(s!==1)c=resizeTo(c,Math.round(c.width*s),Math.round(c.height*s));
 if(fmt==='image/jpeg'){const w=mk(c.width,c.height),x=w.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w.width,w.height);x.drawImage(c,0,0);c=w}
 return new Promise(r=>c.toBlob(b=>r(b),fmt,q))}
function extOf(t){return t.includes('png')?'png':t.includes('webp')?'webp':t.includes('mp4')?'mp4':t.includes('webm')?'webm':'jpg'}
let DLAPI=null;try{window.claude?.use?.('downloads').then(d=>{DLAPI=d}).catch(()=>{})}catch(e){}
async function download(blob,name){if(DLAPI){try{await DLAPI.save({filename:name,data:blob});toast('Saved')}catch(e){const c=e&&e.code;toast(c==='declined'?'Download cancelled':c==='rate_limited'?'One moment — a save prompt is already open':c==='host_unavailable'?'This app can’t save files — open the page in a browser':'Download unavailable here')}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$('#exportBtn').onclick=()=>{if(!E.base){toast('Open a photo first');return}$('#exName').value=E.name+'-edit';updExInfo();$('#exportModal').classList.add('on')};
function updExInfo(){if(!E.base)return;const s=+$('#exScale').value;$('#exInfo').textContent=`Output: ${Math.round(E.base.width*s)} × ${Math.round(E.base.height*s)}px`;$('#exQRow').style.display=$('#exFmt').value==='image/png'?'none':'block'}
$('#exScale').onchange=$('#exFmt').onchange=updExInfo;$('#exClose').onclick=()=>$('#exportModal').classList.remove('on');
$('#exportModal').onclick=e=>{if(e.target.id==='exportModal')$('#exportModal').classList.remove('on')};
async function withBusy(btn,fn){const t=btn.textContent;btn.disabled=true;btn.textContent='…';await sleep(30);try{await fn()}catch(e){toast('Something went wrong: '+(e.message||e))}btn.disabled=false;btn.textContent=t}
$('#exDl').onclick=e=>withBusy(e.target,async()=>{const b=await exportBlob();await download(b,`${$('#exName').value||'lumina'}.${extOf(b.type)}`);if(!DLAPI)toast('Downloaded')});
$('#exCopyImg').onclick=e=>withBusy(e.target,async()=>{let c=renderFull();const b=await new Promise(r=>c.toBlob(r,'image/png'));try{await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);toast('Copied to clipboard')}catch(err){toast('Clipboard not available here — use Download')}});
$('#exShare').onclick=e=>withBusy(e.target,async()=>{const b=await exportBlob(),f=new File([b],`${$('#exName').value||'lumina'}.${extOf(b.type)}`,{type:b.type});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Lumina photo'})}catch(err){}}else toast('Sharing is not supported in this browser — use Download')});
$('#exGal').onclick=e=>withBusy(e.target,async()=>{const b=await exportBlob();await addShot(b,'image');toast('Saved to Gallery')});

