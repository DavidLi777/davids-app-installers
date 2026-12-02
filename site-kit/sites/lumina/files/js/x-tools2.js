'use strict';
/* ===== Lumina v2: local masks, geometry, 4-point transform, liquify ===== */
const curMask=()=>E.masks.find(m=>m.id===E.mSel);
const MNAME={radial:'Radial',linear:'Linear gradient',brush:'Brush'};
function newMask(type){const m={id:uid(),type,inv:false,feather:type==='brush'?20:55,adj:Object.fromEntries(MADJ.map(([k])=>[k,0]))};m.adj.exposure=25;
 if(type==='radial')Object.assign(m,{cx:.5,cy:.5,rx:.25,ry:.25});if(type==='linear')Object.assign(m,{x1:.5,y1:0,x2:.5,y2:.5});if(type==='brush')m.strokes=[];
 E.masks.push(m);E.mSel=m.id;renderMasks();scheduleRender();pushHist('Add mask')}
$('#mkRadial').onclick=()=>E.base&&newMask('radial');$('#mkLinear').onclick=()=>E.base&&newMask('linear');$('#mkBrush').onclick=()=>E.base&&newMask('brush');
const MSL={};
MADJ.forEach(([k,l])=>{const el=document.createElement('label');el.className='sl';el.innerHTML=`<div class="top"><span>${l}</span><span></span></div><input type="range" min="${k==='blur'?0:-100}" max="100" value="0">`;
 const i=el.querySelector('input'),o=el.querySelector('.top span:last-child');i.dataset.b=1;MSL[k]=()=>{const m=curMask();if(!m)return;i.value=m.adj[k];o.textContent=m.adj[k]};
 i.oninput=()=>{const m=curMask();if(!m)return;m.adj[k]=+i.value;o.textContent=i.value;scheduleRender()};i.onchange=()=>pushHist('Mask');el.ondblclick=()=>{const m=curMask();if(!m)return;m.adj[k]=0;MSL[k]();scheduleRender();pushHist('Mask')};$('#g_mask').appendChild(el)});
$('#mkFeather').oninput=e=>{const m=curMask();if(!m)return;m.feather=+e.target.value;scheduleRender();drawOverlay()};$('#mkFeather').onchange=()=>pushHist('Mask');
$('#mkInv').onchange=e=>{const m=curMask();if(!m)return;m.inv=e.target.checked;scheduleRender();pushHist('Mask')};
$('#mkDel').onclick=()=>{E.masks=E.masks.filter(m=>m.id!==E.mSel);E.mSel=E.masks.length?E.masks[E.masks.length-1].id:null;renderMasks();scheduleRender();pushHist('Delete mask')};
$('#mkShow').onchange=drawOverlay;
function renderMasks(){const L=$('#maskList');L.innerHTML='';if(!E.masks.length)L.innerHTML='<div class="hint">No masks yet. Add one to brighten a face, darken a sky, warm a corner…</div>';
 E.masks.forEach((m,i)=>{const d=document.createElement('div');d.className='li'+(m.id===E.mSel?' on':'');d.innerHTML=`<span class="nm">${MNAME[m.type]} ${i+1}</span>`;d.onclick=()=>{E.mSel=m.id;renderMasks();drawOverlay()};L.appendChild(d)});
 const m=curMask();$('#maskProps').style.display=m?'block':'none';if(!m)return;for(const k in MSL)MSL[k]();$('#mkFeather').value=m.feather;$('#mkInv').checked=m.inv;$('#mkBrushRow').style.display=m.type==='brush'?'block':'none';
 $('#mkHint').textContent={radial:'Drag the center to move; drag the side handles to resize.',linear:'Drag the two end points: full effect at the first, none at the second.',brush:'Paint where the adjustment should apply.'}[m.type]}
function maskHit(p){const m=curMask(),W=E.base.width,H=E.base.height,rc=ov.getBoundingClientRect(),tol=16*W/rc.width,d=(x,y)=>Math.hypot(p.x-x,p.y-y);
 if(m.type==='radial'){if(d((m.cx+m.rx)*W,m.cy*H)<tol)return'rx';if(d(m.cx*W,(m.cy-m.ry)*H)<tol)return'ry';return'c'}
 if(d(m.x1*W,m.y1*H)<tol)return'p1';if(d(m.x2*W,m.y2*H)<tol)return'p2';return'mv'}
function maskMove(p){const m=curMask(),m0=O.m0,W=E.base.width,H=E.base.height,dx=(p.x-O.start.x)/W,dy=(p.y-O.start.y)/H;
 if(m.type==='radial'){if(O.mh==='c'){m.cx=m0.cx+dx;m.cy=m0.cy+dy}if(O.mh==='rx')m.rx=Math.max(.01,Math.abs(p.x/W-m.cx));if(O.mh==='ry')m.ry=Math.max(.01,Math.abs(p.y/H-m.cy))}
 else{if(O.mh==='p1'||O.mh==='mv'){m.x1=m0.x1+dx;m.y1=m0.y1+dy}if(O.mh==='p2'||O.mh==='mv'){m.x2=m0.x2+dx;m.y2=m0.y2+dy}}scheduleRender()}
function addMaskStroke(){const m=curMask(),W=E.base.width,H=E.base.height;m.strokes.push({pts:O.pts.map(p=>({x:p.x/W,y:p.y/H})),size:brushPx()/W,erase:$('#mkErase').checked});scheduleRender();pushHist('Mask brush')}
function drawMaskUI(x,m,css){const W=ov.width,H=ov.height,dot=(X,Y,c)=>{x.fillStyle=c;x.strokeStyle='#000';x.lineWidth=css;x.beginPath();x.arc(X,Y,7*css,0,7);x.fill();x.stroke()};x.strokeStyle='#fff';x.lineWidth=1.5*css;
 if(m.type==='radial'){x.setLineDash([6*css,4*css]);x.beginPath();x.ellipse(m.cx*W,m.cy*H,m.rx*W,m.ry*H,0,0,7);x.stroke();x.setLineDash([]);x.globalAlpha=.6;const f=1-m.feather/100;x.beginPath();x.ellipse(m.cx*W,m.cy*H,m.rx*W*f,m.ry*H*f,0,0,7);x.stroke();x.globalAlpha=1;
  dot(m.cx*W,m.cy*H,'#ef4444');dot((m.cx+m.rx)*W,m.cy*H,'#fff');dot(m.cx*W,(m.cy-m.ry)*H,'#fff')}
 else if(m.type==='linear'){const ax=m.x1*W,ay=m.y1*H,bx=m.x2*W,by=m.y2*H,dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1,nx=-dy/l*W,ny=dx/l*W;
  [[ax,ay],[bx,by]].forEach(([X,Y],i)=>{x.globalAlpha=i?.5:1;x.beginPath();x.moveTo(X-nx,Y-ny);x.lineTo(X+nx,Y+ny);x.stroke()});x.globalAlpha=1;x.setLineDash([4*css,4*css]);x.beginPath();x.moveTo(ax,ay);x.lineTo(bx,by);x.stroke();x.setLineDash([]);dot(ax,ay,'#ef4444');dot(bx,by,'#fff')}}
/* geometry */
const GEO=[['v','Vertical perspective',-100,100],['h','Horizontal perspective',-100,100],['rot','Rotate',-45,45],['dist','Lens distortion',-100,100],['scale','Scale',-50,100]];const GSL={};
GEO.forEach(([k,l,mn,mx])=>{const el=document.createElement('label');el.className='sl';el.innerHTML=`<div class="top"><span>${l}</span><span></span></div><input type="range" min="${mn}" max="${mx}" step="${k==='rot'?.1:1}" value="0">`;
 const i=el.querySelector('input'),o=el.querySelector('.top span:last-child');i.dataset.b=1;GSL[k]=()=>{i.value=E.geo[k]||0;o.textContent=(E.geo[k]||0)+(k==='rot'?'°':'')};
 i.oninput=()=>{E.geo[k]=+i.value;o.textContent=i.value+(k==='rot'?'°':'');scheduleRender()};i.onchange=()=>pushHist('Geometry');el.ondblclick=()=>{E.geo[k]=0;GSL[k]();scheduleRender();pushHist('Geometry')};$('#g_geo').appendChild(el)});
function refreshGeoUI(){for(const k in GSL)GSL[k]()}
$('#geoApply').onclick=()=>{if(!E.base||!geoActive())return;prep(true);pushHist('Geometry');refreshGeoUI();toast('Perspective applied')};
$('#geoReset').onclick=()=>{E.geo={v:0,h:0,dist:0,rot:0,scale:0};refreshGeoUI();scheduleRender();pushHist('Geometry')};
function resetQuad(){E.quad=[{x:.1,y:.1},{x:.9,y:.1},{x:.9,y:.9},{x:.1,y:.9}];drawOverlay()}
$('#quadOn').onchange=e=>{if(e.target.checked&&!E.quad)resetQuad();ov.style.cursor='crosshair';drawOverlay()};$('#quadReset').onclick=resetQuad;
function quadHit(p){if(!E.quad)return-1;const W=E.base.width,H=E.base.height,rc=ov.getBoundingClientRect(),tol=22*W/rc.width;let bi=-1,bd=1e9;E.quad.forEach((q,i)=>{const d=Math.hypot(q.x*W-p.x,q.y*H-p.y);if(d<bd){bd=d;bi=i}});return bd<tol*2.5?bi:-1}
function quadMove(p){if(O.qi<0||O.qi==null)return;E.quad[O.qi]={x:clamp(p.x/E.base.width,0,1),y:clamp(p.y/E.base.height,0,1)}}
$('#quadApply').onclick=()=>{if(!E.base||!E.quad)return;prep(true);const nb=quadWarp(E.base,E.quad);$('#quadOn').checked=false;E.quad=null;setBase(nb,false);pushHist('4-point transform');toast('Flattened')};
$('#docEnhance').onclick=()=>{if(!E.base)return;Object.assign(E.user,{saturation:-100,contrast:55,exposure:12,whites:45,shadows:35,sharpen:55,clarity:25});E.preset=0;refreshUI();scheduleRender();pushHist('Enhance document')};
/* liquify (preview live, full-resolution replay on release) */
const getLq=seg('#lqMode');let liqRefPrev=null;
function liqInitRef(force){if(!E.base)return;if(force||!E.liqRef||E.liqRef.w!==E.base.width||E.liqRef.h!==E.base.height){E.liqRef={w:E.base.width,h:E.base.height,img:E.base};liqRefPrev=null}}
function liqStart(p){prep(false);liqInitRef();E.liq={ops:[],prev:ctx2(E.prev).getImageData(0,0,E.prev.width,E.prev.height),last:p};liqDab(p,0,0)}
function liqOp(p,dx,dy){const mode=getLq(),r=brushPx()/2,s=+$('#lqStr').value/100;
 return mode==='push'?{t:'move',cx:p.x,cy:p.y,r,mx:dx*s*1.3,my:dy*s*1.3}:mode==='bloat'?{t:'bloat',cx:p.x,cy:p.y,r,s:s*.12}:mode==='pinch'?{t:'pinch',cx:p.x,cy:p.y,r,s:s*.12}:mode==='restore'?{t:'restore',cx:p.x,cy:p.y,r,s:s*.5}:{t:'twirl',cx:p.x,cy:p.y,r,s:(mode==='twirlR'?1:-1)*s*.12}}
function scaleOp(op,k){return{...op,cx:op.cx*k,cy:op.cy*k,r:op.r*k,mx:(op.mx||0)*k,my:(op.my||0)*k}}
function refData(canvas){const c=mk(canvas.width,canvas.height);c.getContext('2d').drawImage(E.liqRef.img,0,0,c.width,c.height);return ctx2(c).getImageData(0,0,c.width,c.height).data}
function liqDab(p,dx,dy){const op=liqOp(p,dx,dy);if(op.t==='move'&&!dx&&!dy)return;E.liq.ops.push(op);const k=E.prev.width/E.base.width;
 if(op.t==='restore'&&(!liqRefPrev||liqRefPrev.len!==E.liq.prev.data.length))liqRefPrev={len:E.liq.prev.data.length,d:refData(E.prev)};
 warpOp(E.liq.prev,scaleOp(op,k),op.t==='restore'?liqRefPrev.d:null);E.prev.getContext('2d').putImageData(E.liq.prev,0,0);E.preCache=null;scheduleRender()}
function liqMove(p){if(!E.liq)return;const l=E.liq.last,dx=p.x-l.x,dy=p.y-l.y,step=brushPx()*.12;if(Math.hypot(dx,dy)<step)return;liqDab(p,dx,dy);E.liq.last=p}
function liqEnd(){if(!E.liq)return;const ops=E.liq.ops;E.liq=null;if(!ops.length)return;toast('Applying liquify…',800);setTimeout(()=>{const nb=cloneC(E.base),c=ctx2(nb),id=c.getImageData(0,0,nb.width,nb.height);
 const ref=ops.some(o=>o.t==='restore')?refData(nb):null;ops.forEach(o=>warpOp(id,o,ref));c.putImageData(id,0,0);const keep=E.liqRef;setBase(nb,true,true);E.liqRef=keep;liqRefPrev=null},20)}
