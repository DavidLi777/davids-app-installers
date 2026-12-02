'use strict';
/* ===== Lumina v2: tool switching, pointer handling, overlay, brushes, frames ===== */
['masks','liquify','layers','geo'].forEach(t=>OVT.add(t));
let spaceDown=false;
const OBJT=new Set(['layers','text','stickers','shapes']);
const uid=()=>Math.random().toString(36).slice(2,9);
function brushPx(){const t=E.tool,v=t==='draw'?+$('#drSize').value:t==='retouch'?+$('#rtSize').value:t==='bg'?+$('#bgSize').value:t==='masks'?+$('#mkSize').value:t==='liquify'?+$('#lqSize').value:20;return Math.max(1,v/1000*maxDim())}
function isStrokeTool(){const t=E.tool;return t==='draw'||(t==='retouch'&&['clone','blur','pixelate','dodge','burn','remove','sharpenb','desat','sat'].includes(getRt()))||(t==='bg'&&['restore','erase'].includes(getBg()))||(t==='masks'&&curMask()?.type==='brush')}
function setTool(t){if(E.tool==='crop'&&t!=='crop'){O.straighten=0;$('#straighten').value=0;$('#strV').textContent='0°';disp.style.transform=''}
 E.tool=t;$$('#rail button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));$$('[data-p]').forEach(p=>p.classList.toggle('on',p.dataset.p===t));
 ov.style.cursor=OVT.has(t)?(t==='crop'||t==='layers'?'move':'crosshair'):'grab';
 if(t==='filters'){buildThumbs();renderUserPresets();refreshLutUI()}if(t==='crop')initCrop();if(t==='resize')initResize();if(t==='curves')drawCurves();
 if(t==='face'&&typeof faceOpen==='function')faceOpen();if(t==='geo')refreshGeoUI();if(t==='layers')renderLayers();if(t==='masks')renderMasks();if(t==='history')updHist();if(t==='info')renderExif();
 if(t==='liquify')liqInitRef(true);drawOverlay()}
function overlayActive(){const t=E.tool;return OVT.has(t)&&!(t==='geo'&&!$('#quadOn').checked)}
ov.addEventListener('pointerdown',e=>{if(!E.base)return;const p=imgPt(e),t=E.tool;
 if(!overlayActive()||e.button===1||spaceDown){O.pan={x:e.clientX,y:e.clientY,sl:area.scrollLeft,st:area.scrollTop};ov.setPointerCapture(e.pointerId);return}
 ov.setPointerCapture(e.pointerId);O.down=true;O.start=p;O.shift=e.shiftKey;
 if(OBJT.has(t)){const h=objHit(p);if(h){O.od=h;drawOverlay();return}if(t==='layers'){E.sel=null;renderLayers();O.down=false;drawOverlay();return}}
 if(t==='crop'){O.drag=cropHit(p);O.crop0={...O.crop}}
 else if(t==='geo')O.qi=quadHit(p);
 else if(t==='masks'&&curMask()&&curMask().type!=='brush'){O.mh=maskHit(p);O.m0=JSON.parse(JSON.stringify(curMask()))}
 else if(t==='masks'&&!curMask()){toast('Add a mask first');O.down=false}
 else if(t==='liquify')liqStart(p);
 else if(isStrokeTool()){if(t==='retouch'&&getRt()==='clone'){if(e.altKey||O.setSrc){O.cloneSrc=p;O.setSrc=false;$('#cloneSrcBtn').classList.remove('on');O.down=false;toast('Clone source set — now paint');drawOverlay();return}if(!O.cloneSrc){toast('Set a clone source first (Alt+click or the button)');O.down=false;return}}O.pts=[p]}
 else if(t==='shapes')O.cur=p;
 else if(t==='text'){addTextObj(p);O.down=false}
 else if(t==='stickers'){addStickerObj(p);O.down=false}
 else if(t==='retouch'){getRt()==='heal'?spotHeal(p):redEye(p);O.down=false}
 else if(t==='bg'){const m=getBg();m==='pick'?pickColor(p):removeColor(p,m==='global');O.down=false}
 else O.down=false;
 drawOverlay()});
ov.addEventListener('pointermove',e=>{if(!E.base)return;if(O.pan){area.scrollLeft=O.pan.sl-(e.clientX-O.pan.x);area.scrollTop=O.pan.st-(e.clientY-O.pan.y);return}
 const p=imgPt(e),t=E.tool;O.hover=p;O.shift=e.shiftKey;
 if(O.down){if(O.od)objDragMove(p);else if(t==='crop')cropDrag(p);else if(t==='geo')quadMove(p);else if(t==='masks'&&O.mh)maskMove(p);else if(t==='liquify')liqMove(p);
  else if(isStrokeTool()&&O.pts.length){const l=O.pts[O.pts.length-1];if(Math.hypot(p.x-l.x,p.y-l.y)>maxDim()/1500)O.pts.push(p)}else if(t==='shapes')O.cur=p}
 drawOverlay()});
ov.addEventListener('pointerup',()=>{if(O.pan){O.pan=null;return}if(!O.down)return;O.down=false;const t=E.tool;
 if(O.od){O.od=null;pushHist(TOOLNAME[t]);renderLayers()}
 else if(t==='liquify')liqEnd();
 else if(t==='geo'){O.qi=-1}
 else if(t==='masks'&&O.mh){O.mh=null;pushHist('Mask')}
 else if(isStrokeTool()&&O.pts.length){if(t==='masks')addMaskStroke();else commitStroke()}
 else if(t==='shapes'&&O.start&&O.cur)addShapeObj(O.start,O.cur);
 O.pts=[];O.start=null;O.cur=null;drawOverlay()});
ov.addEventListener('pointerleave',()=>{O.hover=null;drawOverlay()});

function drawOverlay(){const x=ov.getContext('2d');x.clearRect(0,0,ov.width,ov.height);if(!E.base)return;const k=ov.width/E.base.width,rc=ov.getBoundingClientRect(),css=rc.width?ov.width/rc.width:1,t=E.tool,H=O.hover;
 x.save();
 if(t==='masks'&&$('#mkShow').checked&&curMask()){const w=maskWeights(curMask(),ov.width,ov.height),id=x.createImageData(ov.width,ov.height);for(let p=0;p<w.length;p++){id.data[p*4]=239;id.data[p*4+1]=68;id.data[p*4+2]=68;id.data[p*4+3]=w[p]*140}x.putImageData(id,0,0)}
 if(t==='crop'&&O.crop){const r={x:O.crop.x*k,y:O.crop.y*k,w:O.crop.w*k,h:O.crop.h*k};x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,0,ov.width,ov.height);x.clearRect(r.x,r.y,r.w,r.h);
  x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=css;x.beginPath();for(let i=1;i<3;i++){x.moveTo(r.x+r.w*i/3,r.y);x.lineTo(r.x+r.w*i/3,r.y+r.h);x.moveTo(r.x,r.y+r.h*i/3);x.lineTo(r.x+r.w,r.y+r.h*i/3)}x.stroke();
  x.strokeStyle='#fff';x.lineWidth=1.5*css;x.strokeRect(r.x,r.y,r.w,r.h);x.lineWidth=4*css;const L=18*css;
  [[r.x,r.y,1,1],[r.x+r.w,r.y,-1,1],[r.x,r.y+r.h,1,-1],[r.x+r.w,r.y+r.h,-1,-1]].forEach(([a,b,sx,sy])=>{x.beginPath();x.moveTo(a+sx*L,b);x.lineTo(a,b);x.lineTo(a,b+sy*L);x.stroke()});
  x.fillStyle='#fff';x.font=`${12*css}px system-ui`;x.fillText(`${Math.round(O.crop.w)} × ${Math.round(O.crop.h)}`,r.x+6*css,r.y+r.h-6*css)}
 if(t==='geo'&&$('#quadOn').checked&&E.quad){const P=E.quad.map(q=>[q.x*ov.width,q.y*ov.height]);x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.rect(0,0,ov.width,ov.height);x.moveTo(...P[0]);P.slice(1).forEach(q=>x.lineTo(...q));x.closePath();x.fill('evenodd');
  x.strokeStyle='#22d3ee';x.lineWidth=2*css;x.beginPath();x.moveTo(...P[0]);P.slice(1).forEach(q=>x.lineTo(...q));x.closePath();x.stroke();P.forEach(q=>{x.fillStyle='#fff';x.beginPath();x.arc(q[0],q[1],9*css,0,7);x.fill();x.stroke()})}
 if(t==='masks'&&curMask())drawMaskUI(x,curMask(),css);
 if(O.down&&O.pts.length&&isStrokeTool()){const sz=brushPx()*k;x.lineCap=x.lineJoin='round';x.lineWidth=sz;
  if(t==='draw'){const ty=getDr();x.globalAlpha=(+$('#drOp').value/100)*(ty==='highlighter'?.5:1);x.strokeStyle=ty==='eraser'?'rgba(255,255,255,.6)':$('#drColor').value;if(ty==='neon'){x.shadowColor=$('#drColor').value;x.shadowBlur=sz*1.5}}
  else{x.globalAlpha=.4;x.strokeStyle=t==='bg'?'#22c55e':t==='masks'?($('#mkErase').checked?'#94a3b8':'#ef4444'):'#3b82f6'}
  strokePath(x,O.pts.map(p=>({x:p.x*k,y:p.y*k})));x.globalAlpha=1;x.shadowBlur=0}
 if(H&&(t==='draw'||t==='retouch'||t==='liquify'||(t==='bg'&&['restore','erase'].includes(getBg()))||(t==='masks'&&curMask()?.type==='brush'))){const r=brushPx()*k/2;x.strokeStyle='#fff';x.lineWidth=1.5*css;x.beginPath();x.arc(H.x*k,H.y*k,Math.max(r,2),0,7);x.stroke();x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=css;x.beginPath();x.arc(H.x*k,H.y*k,Math.max(r,2)+1.5*css,0,7);x.stroke()}
 if(t==='retouch'&&getRt()==='clone'&&O.cloneSrc){let s=O.cloneSrc;if(O.down&&O.pts.length&&H)s={x:H.x+(O.cloneSrc.x-O.pts[0].x),y:H.y+(O.cloneSrc.y-O.pts[0].y)};const cx=s.x*k,cy=s.y*k,L=10*css;x.strokeStyle='#fff';x.lineWidth=2*css;x.beginPath();x.moveTo(cx-L,cy);x.lineTo(cx+L,cy);x.moveTo(cx,cy-L);x.lineTo(cx,cy+L);x.stroke()}
 if(t==='shapes'&&O.down&&O.start&&O.cur&&!O.od)drawShape(x,O.start,O.cur,shapeOpts(),k);
 if(OBJT.has(t)){if(H&&!O.down&&(t==='text'||t==='stickers')&&!objAt(H)){x.globalAlpha=.6;drawObj(x,t==='text'?newTextObj(H):newStickerObj(H),k);x.globalAlpha=1}drawSelection(x,k,css)}
 x.restore()}

/* extended brush commits */
function commitStroke(){prep(false);const pts=O.pts,size=brushPx(),t=E.tool;
 if(t==='draw'){const ty=getDr(),col=$('#drColor').value,op=+$('#drOp').value/100,soft=+$('#drSoft').value/100;const nb=cloneC(E.base),x=nb.getContext('2d');x.lineCap=x.lineJoin='round';x.lineWidth=size;x.strokeStyle=col;x.globalAlpha=op;
  if(soft)x.filter=`blur(${size*soft*.35}px)`;
  if(ty==='spray'){const R=rng(pts.length*7+1);x.fillStyle=col;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[Math.max(0,i-1)],n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/(size*.15)));for(let j=0;j<n;j++){const cx=b.x+(a.x-b.x)*j/n,cy=b.y+(a.y-b.y)*j/n;for(let q=0;q<Math.round(size*.6)+6;q++){const an=R()*6.283,rr=Math.sqrt(R())*size/2;x.fillRect(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr,Math.max(1,size/60),Math.max(1,size/60))}}}setBase(nb);return}
  if(ty==='eraser')x.globalCompositeOperation='destination-out';if(ty==='marker'){x.lineCap='square';x.globalAlpha=op*.85}
  if(ty==='highlighter'){x.globalCompositeOperation='multiply';x.globalAlpha=op*.5;x.lineCap='butt'}
  if(ty==='neon'){x.shadowColor=col;x.shadowBlur=size*2;strokePath(x,pts);x.shadowBlur=0;x.lineWidth=size*.4;x.strokeStyle='#fff'}
  strokePath(x,pts);setBase(nb);return}
 if(t==='bg'){if(getBg()==='erase'){const nb=cloneC(E.base),x=nb.getContext('2d');x.globalCompositeOperation='destination-out';x.lineCap=x.lineJoin='round';x.lineWidth=size;strokePath(x,pts);setBase(nb);return}
  const eff=cloneC(E.orig.width===E.base.width&&E.orig.height===E.base.height?E.orig:E.base);applyMasked(eff,maskFromStroke(pts,size));return}
 const m=getRt(),st=+$('#rtStr').value/100,mask=maskFromStroke(pts,size);let eff;
 if(m==='remove'){objectRemove(mask,size);return}
 if(m==='blur')eff=cheapBlur(E.base,Math.round(2+st*maxDim()*.02));
 else if(m==='pixelate')eff=pixelCanvas(E.base,Math.max(3,Math.round(3+st*maxDim()*.03)));
 else if(m==='clone'){eff=mk(E.base.width,E.base.height);eff.getContext('2d').drawImage(E.base,-(O.cloneSrc.x-pts[0].x),-(O.cloneSrc.y-pts[0].y))}
 else if(m==='sharpenb')eff=cloneC(processImage(E.base,{...DEF,sharpen:Math.round(100*st),clarity:Math.round(40*st)},null,null));
 else if(m==='desat'||m==='sat')eff=cloneC(processImage(E.base,{...DEF,saturation:m==='desat'?-Math.round(100*st):Math.round(80*st)},null,null));
 else if(m==='dodge'||m==='burn'){eff=cloneC(E.base);const x=eff.getContext('2d');x.globalCompositeOperation=m==='dodge'?'screen':'multiply';x.globalAlpha=st*.6;x.fillStyle=m==='dodge'?'#fff':'#555';x.fillRect(0,0,eff.width,eff.height);x.globalCompositeOperation='destination-in';x.globalAlpha=1;x.drawImage(E.base,0,0)}
 if(eff){if(m!=='clone')applyMasked(eff,cheapBlur(mask,Math.max(2,Math.round(size*.15))));else applyMasked(eff,mask)}}
function objectRemove(mask,size){const W=E.base.width,H=E.base.height,md=ctx2(mask).getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(md[(y*W+x)*4+3]>10){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)return;
 const pad=Math.round(size*1.5);x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(W-1,x1+pad);y1=Math.min(H-1,y1+pad);const rw=x1-x0+1,rh=y1-y0+1;
 const nb=cloneC(E.base),c=ctx2(nb),id=c.getImageData(x0,y0,rw,rh),hole=new Uint8Array(rw*rh);for(let y=0;y<rh;y++)for(let x=0;x<rw;x++)hole[y*rw+x]=md[((y+y0)*W+x+x0)*4+3]>10?1:0;
 inpaint(id,hole);c.putImageData(id,x0,y0);setBase(nb);toast('Object removed')}
/* insert prep() into v1 geometry ops */
$('#frStyle').onchange=()=>{$('#frRatioRow').style.display=/fill/.test($('#frStyle').value)?'flex':'none'};$('#frStyle').onchange();
$('#frApply').onclick=()=>{if(!E.base)return;prep(true);const st=$('#frStyle').value,m=maxDim(),col=$('#frColor').value,W=E.base.width,H=E.base.height;let b=Math.round(m*+$('#frSize').value/100);
 if(st==='blurfill'||st==='padfill'){const ar=+$('#frRatio').value;let nw=W,nh=Math.round(W/ar);if(nh<H){nh=H;nw=Math.round(H*ar)}nw+=2*b;nh+=2*b;const nb=mk(nw,nh),x=nb.getContext('2d');
  if(st==='blurfill'){const s=Math.max(nw/W,nh/H),bl=cheapBlur(E.base,Math.round(m*.04));x.drawImage(bl,(nw-W*s)/2,(nh-H*s)/2,W*s,H*s);x.fillStyle='rgba(0,0,0,.15)';x.fillRect(0,0,nw,nh)}else{x.fillStyle=col;x.fillRect(0,0,nw,nh)}
  x.drawImage(E.base,Math.round((nw-W)/2),Math.round((nh-H)/2));setBase(nb);toast('Fitted to ratio without cropping');return}
 let t=b,l=b,r=b,bo=b;if(st==='polaroid'){b=Math.max(b,Math.round(m*.035));t=l=r=b;bo=b*4}if(st==='film'){b=Math.max(b,Math.round(m*.03));t=bo=Math.round(b*2.2);l=r=Math.round(b*.6)}if(st==='none')t=l=r=bo=0;
 const nw=W+l+r,nh=H+t+bo,nb=mk(nw,nh),x=nb.getContext('2d'),rad=+$('#frRad').value/100*Math.min(nw,nh)/2;if(rad){rrPath(x,0,0,nw,nh,rad);x.clip()}
 if(st==='shadow'){x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=b*.6;x.shadowOffsetY=b*.25;x.fillStyle='#000';x.fillRect(l,t,W,H);x.shadowColor='transparent';x.drawImage(E.base,l,t)}
 else{if(st!=='none'){x.fillStyle=st==='film'?'#111':col;x.fillRect(0,0,nw,nh)}x.drawImage(E.base,l,t);
  if(st==='line'){const lum=hex2rgb(col).reduce((a,v)=>a+v,0)/3;x.strokeStyle=lum>128?'#222':'#eee';x.lineWidth=Math.max(1,b*.06);x.strokeRect(l-b*.45,t-b*.45,W+b*.9,H+b*.9)}
  if(st==='film'){x.fillStyle='#eee';const hw=b*.55,hh=b*.75,gap=b*1.1;for(let X=gap/2;X<nw-hw;X+=hw+gap){rrPath(x,X,(t-hh)/2,hw,hh,hw*.2);x.fill();rrPath(x,X,nh-bo+(bo-hh)/2,hw,hh,hw*.2);x.fill()}}}
 setBase(nb);toast('Frame applied')};
function updRtHint(){const m=getRt?getRt():'heal';$('#cloneSrcBtn').style.display=m==='clone'?'block':'none';
 $('#rtHint').textContent={heal:'Click on a blemish, dust spot or small object to remove it.',remove:'Paint over an object, person or wire. It is filled in from its surroundings.',clone:'Alt/Option+click (or the button) to set the source, then paint.',blur:'Paint to blur (backgrounds, faces, plates).',sharpenb:'Paint to sharpen detail (eyes, texture).',pixelate:'Paint to censor.',redeye:'Click on each red eye.',dodge:'Paint to lighten.',burn:'Paint to darken.',desat:'Paint to remove color.',sat:'Paint to boost color.'}[m]}
function updBgHint(){const m=getBg?getBg():'magic';$('#bgHint').textContent={magic:'Click the background: connected similar pixels become transparent.',global:'Click a color: every similar pixel becomes transparent.',restore:'Paint to bring back pixels from the original photo.',erase:'Paint to erase to transparency.',pick:'Click to sample a color for your brush, text and shapes.'}[m]}
updRtHint();updBgHint();
