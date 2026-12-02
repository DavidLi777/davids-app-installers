'use strict';
/* ===== Lumina v2: layers — text, stickers, shapes, images (movable, scalable, rotatable, blend modes) ===== */
const MC=mk(2,2).getContext('2d');
const selObj=()=>E.objs.find(o=>o.id===E.sel);
const fontStr=(o,fs)=>`${o.italic?'italic ':''}${o.bold?'bold ':''}${fs}px ${o.font}`;
function textProps(){return{t:$('#txt').value||' ',font:$('#txtFont').value,size:+$('#txtSize').value/1000*maxDim(),color:$('#txtColor').value,stroke:$('#txtStroke').value,sw:+$('#txtSW').value,align:getAl(),bold:$('#txtBold').checked,italic:$('#txtItalic').checked,shadow:$('#txtShadow').checked,bg:$('#txtBg').checked,bgC:$('#txtBgC').value,ls:+$('#txtLs').value,arc:+$('#txtArc').value}}
function textMetrics(o){MC.font=fontStr(o,o.size);try{MC.letterSpacing=(o.ls||0)*o.size/100+'px'}catch(e){}const lines=o.t.split('\n'),ws=lines.map(l=>MC.measureText(l).width),tw=Math.max(1,...ws),lh=o.size*1.2;return{lines,ws,tw,lh,th:lh*lines.length}}
function objSize(o){if(o.type==='text'){const m=textMetrics(o),pd=o.bg?o.size*.5:0,arcH=o.arc?Math.abs(o.arc)/300*m.tw*.35:0;return[m.tw+pd+o.size*o.sw/25,m.th+pd*.6+arcH]}
 if(o.type==='sticker')return[o.size*1.15,o.size*1.15];if(o.type==='shape')return[Math.max(10,Math.abs(o.w)+o.lw),Math.max(10,Math.abs(o.h)+o.lw)];return[o.w,o.h]}
function drawTextLocal(x,o){const m=textMetrics(o),fs=o.size;x.font=fontStr(o,fs);try{x.letterSpacing=(o.ls||0)*fs/100+'px'}catch(e){}x.textBaseline='middle';
 if(o.bg){const pd=fs*.25;x.fillStyle=o.bgC;rrPath(x,-m.tw/2-pd,-m.th/2-pd*.6,m.tw+pd*2,m.th+pd*1.2,fs*.2);x.fill()}
 if(o.shadow){x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=fs*.15;x.shadowOffsetY=fs*.05}
 const paint=(s,X,Y)=>{if(o.sw>0){x.lineJoin='round';x.lineWidth=fs*o.sw/50;x.strokeStyle=o.stroke;x.strokeText(s,X,Y)}x.fillStyle=o.color;x.fillText(s,X,Y)};
 m.lines.forEach((l,i)=>{const y=-m.th/2+m.lh*(i+.5);
  if(!o.arc){x.textAlign=o.align;const X=o.align==='left'?-m.tw/2:o.align==='right'?m.tw/2:0;paint(l,X,y);return}
  const sweep=o.arc/300*Math.PI*1.6,R=m.tw/Math.abs(sweep),sg=Math.sign(o.arc),cy=y+sg*R;x.textAlign='center';let a=-m.ws[i]/R/2;
  for(const ch of l){const cw=MC.measureText(ch).width,an=a+cw/R/2;x.save();x.translate(Math.sin(an)*R,cy-sg*Math.cos(an)*R);x.rotate(an*sg);paint(ch,0,0);x.restore();a+=cw/R}})}
function drawShapeLocal(x,o){const w=Math.abs(o.w),h=Math.abs(o.h),L=-w/2,T=-h/2;x.lineWidth=o.lw;x.strokeStyle=o.stroke;x.fillStyle=o.fill||'transparent';x.lineJoin='round';x.lineCap='round';x.beginPath();
 if(o.shape==='line'||o.shape==='arrow'){const X1=-o.w/2,Y1=-o.h/2,X2=o.w/2,Y2=o.h/2;x.moveTo(X1,Y1);x.lineTo(X2,Y2);if(o.shape==='arrow'){const an=Math.atan2(Y2-Y1,X2-X1),hl=Math.max(o.lw*4,12);x.moveTo(X2,Y2);x.lineTo(X2-hl*Math.cos(an-.45),Y2-hl*Math.sin(an-.45));x.moveTo(X2,Y2);x.lineTo(X2-hl*Math.cos(an+.45),Y2-hl*Math.sin(an+.45))}x.stroke();return}
 if(o.shape==='rect')x.rect(L,T,w,h);else if(o.shape==='round')rrPath(x,L,T,w,h,Math.min(w,h)*.2);else if(o.shape==='ellipse')x.ellipse(0,0,w/2||.1,h/2||.1,0,0,7);
 else if(o.shape==='triangle'){x.moveTo(0,T);x.lineTo(L+w,T+h);x.lineTo(L,T+h);x.closePath()}
 else if(o.shape==='bubble'){rrPath(x,L,T,w,h*.78,Math.min(w,h)*.18);x.moveTo(L+w*.25,T+h*.76);x.lineTo(L+w*.18,T+h);x.lineTo(L+w*.42,T+h*.76)}
 else if(o.shape==='star'){for(let i=0;i<10;i++){const rr=i%2?.42:1,an=-Math.PI/2+i*Math.PI/5;i?x.lineTo(Math.cos(an)*w/2*rr,Math.sin(an)*h/2*rr):x.moveTo(Math.cos(an)*w/2*rr,Math.sin(an)*h/2*rr)}x.closePath()}
 else if(o.shape==='heart'){x.moveTo(0,T+h*.3);x.bezierCurveTo(0,T,L,T,L,T+h*.32);x.bezierCurveTo(L,T+h*.62,0,T+h*.8,0,T+h);x.bezierCurveTo(0,T+h*.8,L+w,T+h*.62,L+w,T+h*.32);x.bezierCurveTo(L+w,T,0,T,0,T+h*.3);x.closePath()}
 if(o.fill)x.fill();if(o.lw>0)x.stroke()}
function drawObj(x,o,k){if(o.hidden)return;x.save();x.translate(o.x*k,o.y*k);x.rotate((o.rot||0)*Math.PI/180);x.scale((o.s||1)*k,(o.s||1)*k);x.globalAlpha*=o.op??1;x.globalCompositeOperation=o.blend||'source-over';
 if(o.type==='text')drawTextLocal(x,o);else if(o.type==='sticker'){x.font=`${o.size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(o.emoji,0,o.size*.05)}
 else if(o.type==='shape')drawShapeLocal(x,o);else if(o.type==='image')x.drawImage(o.img,-o.w/2,-o.h/2,o.w,o.h);x.restore()}
function drawObjs(x,k){E.objs.forEach(o=>drawObj(x,o,k))}
/* hit testing & transform */
function toLocal(o,p){const dx=p.x-o.x,dy=p.y-o.y,a=-(o.rot||0)*Math.PI/180;return[(dx*Math.cos(a)-dy*Math.sin(a))/(o.s||1),(dx*Math.sin(a)+dy*Math.cos(a))/(o.s||1)]}
function toWorld(o,lx,ly){const a=(o.rot||0)*Math.PI/180,s=o.s||1;return{x:o.x+(lx*Math.cos(a)-ly*Math.sin(a))*s,y:o.y+(lx*Math.sin(a)+ly*Math.cos(a))*s}}
const cssToImg=()=>{const r=ov.getBoundingClientRect();return r.width?E.base.width/r.width:1};
function objAt(p){for(let i=E.objs.length-1;i>=0;i--){const o=E.objs[i];if(o.hidden)continue;const[w,h]=objSize(o),[lx,ly]=toLocal(o,p),pad=6*cssToImg()/(o.s||1);if(Math.abs(lx)<=w/2+pad&&Math.abs(ly)<=h/2+pad)return o}return null}
function handles(o){const[w,h]=objSize(o),c=cssToImg(),rot=toWorld(o,0,-h/2-28*c/(o.s||1));return{corners:[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([a,b])=>toWorld(o,a,b)),rot}}
function objHit(p){const tol=14*cssToImg(),o=selObj();
 if(o&&!o.hidden){const H=handles(o);if(Math.hypot(p.x-H.rot.x,p.y-H.rot.y)<tol)return{type:'rot',o,o0:{...o},start:p};if(H.corners.some(c=>Math.hypot(p.x-c.x,p.y-c.y)<tol))return{type:'scale',o,o0:{...o},start:p}}
 const hit=objAt(p);if(!hit)return null;E.sel=hit.id;syncPanels(hit);renderLayers();return{type:'move',o:hit,o0:{...hit},start:p}}
function objDragMove(p){const d=O.od,o=d.o,o0=d.o0;
 if(d.type==='move'){o.x=o0.x+p.x-d.start.x;o.y=o0.y+p.y-d.start.y}
 else if(d.type==='scale'){const a=Math.hypot(d.start.x-o0.x,d.start.y-o0.y)||1;o.s=clamp(o0.s*Math.hypot(p.x-o0.x,p.y-o0.y)/a,.03,30)}
 else{let r=o0.rot+(Math.atan2(p.y-o0.y,p.x-o0.x)-Math.atan2(d.start.y-o0.y,d.start.x-o0.x))*180/Math.PI;r=((r+540)%360)-180;if(!O.shift){const sn=Math.round(r/45)*45;if(Math.abs(r-sn)<3)r=sn}o.rot=r}
 syncLayerProps();scheduleRender()}
function drawSelection(x,k,css){const o=selObj();if(!o||o.hidden)return;const H=handles(o),P=H.corners.map(c=>[c.x*k,c.y*k]);x.strokeStyle='#3b82f6';x.lineWidth=1.5*css;x.setLineDash([5*css,4*css]);x.beginPath();x.moveTo(...P[0]);P.slice(1).forEach(q=>x.lineTo(...q));x.closePath();x.stroke();x.setLineDash([]);
 const top=[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2];x.beginPath();x.moveTo(...top);x.lineTo(H.rot.x*k,H.rot.y*k);x.stroke();
 x.fillStyle='#fff';P.forEach(q=>{x.beginPath();x.rect(q[0]-5*css,q[1]-5*css,10*css,10*css);x.fill();x.stroke()});x.fillStyle='#3b82f6';x.beginPath();x.arc(H.rot.x*k,H.rot.y*k,6*css,0,7);x.fill()}
/* creation */
function newTextObj(p){return{id:uid(),type:'text',name:'Text',x:p.x,y:p.y,s:1,rot:+$('#txtRot').value,op:1,blend:'source-over',...textProps()}}
function newStickerObj(p){return{id:uid(),type:'sticker',name:'Sticker '+O.sticker,emoji:O.sticker,x:p.x,y:p.y,s:1,rot:+$('#stRot').value,op:1,blend:'source-over',size:+$('#stSize').value/1000*maxDim()}}
function addObj(o,label){E.objs.push(o);E.sel=o.id;renderLayers();scheduleRender();pushHist(label)}
function addTextObj(p){const o=newTextObj(p);o.name='“'+o.t.slice(0,18)+'”';addObj(o,'Add text')}
function addStickerObj(p){addObj(newStickerObj(p),'Add sticker')}
function addShapeObj(a,b){let w=b.x-a.x,h=b.y-a.y;const sh=getSh();if(Math.hypot(w,h)<4)return;if(O.shift&&!['line','arrow'].includes(sh)){const s=Math.max(Math.abs(w),Math.abs(h));w=Math.sign(w||1)*s;h=Math.sign(h||1)*s}
 const so=shapeOpts();addObj({id:uid(),type:'shape',name:sh[0].toUpperCase()+sh.slice(1),shape:sh,x:a.x+w/2,y:a.y+h/2,w:['line','arrow'].includes(sh)?w:Math.abs(w),h:['line','arrow'].includes(sh)?h:Math.abs(h),s:1,rot:0,op:so.op,blend:'source-over',lw:so.w,stroke:so.stroke,fill:so.fill},'Add shape')}
$('#txtAdd').onclick=()=>{if(!E.base)return;addTextObj({x:E.base.width/2,y:E.base.height/2})};
function memeText(top){if(!E.base)return;$('#txtFont').value="Impact,'Arial Black',sans-serif";$('#txtColor').value='#ffffff';$('#txtStroke').value='#000000';$('#txtSW').value=8;$('#txtBold').checked=false;$('#txtShadow').checked=false;$('#txtBg').checked=false;$('#txtArc').value=0;$('#txtSize').value=90;
 $('#txt').value=($('#txt').value||'TEXT').toUpperCase();bindRefresh();const o=newTextObj({x:E.base.width/2,y:0});o.rot=0;const[,h]=objSize(o);o.y=top?h*.7:E.base.height-h*.7;o.name='Meme '+(top?'top':'bottom');addObj(o,'Meme text')}
$('#memeTop').onclick=()=>memeText(true);$('#memeBot').onclick=()=>memeText(false);
$('#wmAdd').onclick=()=>{if(!E.base)return;const o=newTextObj({x:0,y:0});Object.assign(o,{t:$('#txt').value&&$('#txt').value!=='Your text'?$('#txt').value:'© '+new Date().getFullYear()+' Lumina',size:maxDim()*.028,color:'#ffffff',sw:0,shadow:true,bg:false,arc:0,rot:0,op:.65,name:'Watermark'});
 const[w,h]=objSize(o);o.x=E.base.width-w/2-maxDim()*.025;o.y=E.base.height-h/2-maxDim()*.02;addObj(o,'Watermark')};
function bindRefresh(){$$('[data-p=text] .sl input').forEach(i=>{const o=i.closest('.sl').querySelector('.top span:last-child');if(o&&!o.id)o.textContent=i.value})}
/* panels <-> selected object */
function syncPanels(o){if(o.type==='text'){$('#txt').value=o.t;$('#txtFont').value=o.font;$('#txtSize').value=Math.round(o.size/maxDim()*1000);$('#txtRot').value=Math.round(o.rot);$('#txtLs').value=o.ls||0;$('#txtArc').value=o.arc||0;$('#txtColor').value=o.color;$('#txtStroke').value=o.stroke;$('#txtSW').value=o.sw;
  $('#txtBold').checked=o.bold;$('#txtItalic').checked=o.italic;$('#txtShadow').checked=o.shadow;$('#txtBg').checked=o.bg;$('#txtBgC').value=o.bgC;$$('#txtAlign button').forEach(b=>b.classList.toggle('on',b.dataset.val===o.align));$('#txtAlign').dataset.val=o.align}
 if(o.type==='sticker'){$('#stSize').value=Math.round(o.size/maxDim()*1000);$('#stRot').value=Math.round(o.rot)}
 if(o.type==='shape'){$('#shW').value=Math.round(o.lw/maxDim()*1000);$('#shOp').value=Math.round(o.op*100);$('#shStroke').value=o.stroke;$('#shFillOn').checked=!!o.fill;if(o.fill)$('#shFill').value=o.fill}
 $$('[data-p] .sl input').forEach(i=>{const out=i.closest('.sl').querySelector('.top span:last-child');if(out&&!out.id&&!i.closest('#g_light,#g_color,#g_detail,#g_effects,#g_hsl,#g_split,#g_levels,#g_mask,#g_geo,#g_face'))out.textContent=i.value})}
const TXT_IDS=['txt','txtFont','txtSize','txtRot','txtLs','txtArc','txtColor','txtStroke','txtSW','txtBold','txtItalic','txtShadow','txtBg','txtBgC'];
TXT_IDS.forEach(id=>{const el=$('#'+id);el.addEventListener('input',()=>{const o=selObj();if(o&&o.type==='text'&&E.tool==='text'){Object.assign(o,textProps());o.rot=+$('#txtRot').value;scheduleRender()}else drawOverlay()});el.addEventListener('change',()=>{const o=selObj();if(o&&o.type==='text'&&E.tool==='text'){pushHist('Edit text');renderLayers()}})});
$('#txtAlign').addEventListener('click',()=>{const o=selObj();if(o&&o.type==='text'){o.align=getAl();scheduleRender();pushHist('Edit text')}});
['stSize','stRot'].forEach(id=>{$('#'+id).addEventListener('input',()=>{const o=selObj();if(o&&o.type==='sticker'&&E.tool==='stickers'){o.size=+$('#stSize').value/1000*maxDim();o.rot=+$('#stRot').value;scheduleRender()}else drawOverlay()});$('#'+id).addEventListener('change',()=>{const o=selObj();if(o&&o.type==='sticker')pushHist('Edit sticker')})});
['shW','shOp','shStroke','shFillOn','shFill'].forEach(id=>{$('#'+id).addEventListener('input',()=>{const o=selObj();if(o&&o.type==='shape'&&E.tool==='shapes'){const so=shapeOpts();o.lw=so.w;o.op=so.op;o.stroke=so.stroke;o.fill=so.fill;scheduleRender()}});$('#'+id).addEventListener('change',()=>{const o=selObj();if(o&&o.type==='shape')pushHist('Edit shape')})});
const STICKERS='⭐ ❤️ 😀 😂 😍 🥳 😎 🤩 😜 🥰 😇 🤔 👍 👏 🙌 🔥 ✨ 💯 🎉 🎂 🎁 🌈 ☀️ 🌙 ⚡ ❄️ 🌸 🌻 🍀 🌴 🐶 🐱 🦋 🐝 🍕 🍔 🍩 ☕ 🍷 🎈 💎 👑 🎵 📍 ✈️ 🚗 ⚽ 🏆 💬 💥 ❗ ❓ ✅ ❌ ➡️ ⬅️ ⬆️ ⬇️ 💡 📷 🌍 🎨 🕶️ 💋 👀 🙈 💪 🤍 💙 💚 💛 🧡 💜 🖤 🦄 🐼 🌊 🏖️ 🎄 🎃 💐 🍓 🥑 🍦'.split(' ');
STICKERS.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s;if(!i)b.classList.add('on');b.onclick=()=>{O.sticker=s;$$('#stickerGrid button').forEach(x=>x.classList.toggle('on',x===b));const o=selObj();if(o&&o.type==='sticker'){o.emoji=s;o.name='Sticker '+s;scheduleRender();pushHist('Edit sticker');renderLayers()}};$('#stickerGrid').appendChild(b)});
/* layers panel */
function renderLayers(){const L=$('#layerList');if(!L)return;L.innerHTML='';if(!E.objs.length)L.innerHTML='<div class="hint">No layers yet. Text, stickers, shapes and image layers appear here and stay editable until you Flatten or Export.</div>';
 E.objs.slice().reverse().forEach(o=>{const d=document.createElement('div');d.className='li'+(o.id===E.sel?' on':'');const ic={text:'T',sticker:o.emoji,shape:'▭',image:'🖼'}[o.type];
  d.innerHTML=`<span>${ic}</span><span class="nm"></span><button title="Show/hide">${o.hidden?'◌':'◉'}</button>`;d.querySelector('.nm').textContent=o.name||o.type;
  d.onclick=e=>{if(e.target.tagName==='BUTTON'){o.hidden=!o.hidden;scheduleRender();pushHist('Layer visibility');renderLayers();return}E.sel=o.id;syncPanels(o);renderLayers();drawOverlay()};L.appendChild(d)});syncLayerProps()}
function syncLayerProps(){const o=selObj();$('#lyProps').style.display=o?'block':'none';if(!o)return;const set=(id,v)=>{$(id).value=v;const s=$(id).closest('.sl');if(s)s.querySelector('.top span:last-child').textContent=Math.round(v)};
 set('#lyOp',(o.op??1)*100);set('#lyScale',(o.s||1)*100);set('#lyRot',o.rot||0);$('#lyBlend').value=o.blend||'source-over'}
$('#lyOp').oninput=e=>{const o=selObj();if(o){o.op=+e.target.value/100;scheduleRender();syncLayerProps()}};
$('#lyScale').oninput=e=>{const o=selObj();if(o){o.s=+e.target.value/100;scheduleRender();syncLayerProps()}};
$('#lyRot').oninput=e=>{const o=selObj();if(o){o.rot=+e.target.value;scheduleRender();syncLayerProps()}};
['#lyOp','#lyScale','#lyRot'].forEach(id=>$(id).onchange=()=>pushHist('Layer'));
$('#lyBlend').onchange=e=>{const o=selObj();if(o){o.blend=e.target.value;scheduleRender();pushHist('Blend mode')}};
function moveLayer(d){const i=E.objs.findIndex(o=>o.id===E.sel),j=i+d;if(i<0||j<0||j>=E.objs.length)return;[E.objs[i],E.objs[j]]=[E.objs[j],E.objs[i]];renderLayers();scheduleRender();pushHist('Reorder layers')}
$('#lyUp').onclick=()=>moveLayer(1);$('#lyDown').onclick=()=>moveLayer(-1);
$('#lyDup').onclick=()=>{const o=selObj();if(!o)return;const c={...o,id:uid(),x:o.x+maxDim()*.03,y:o.y+maxDim()*.03,name:(o.name||'')+' copy'};addObj(c,'Duplicate layer')};
function deleteSel(){const o=selObj();if(!o)return;E.objs=E.objs.filter(x=>x.id!==o.id);E.sel=null;renderLayers();scheduleRender();pushHist('Delete layer')}
$('#lyDel').onclick=deleteSel;
$('#lyFlatten').onclick=()=>{if(!E.objs.length){toast('No layers to flatten');return}const nb=cloneC(E.base);drawObjs(nb.getContext('2d'),1);E.objs=[];E.sel=null;setBase(nb,false,true);pushHist('Flatten');renderLayers();toast('Layers flattened')};
let lyMode='normal';
$('#lyAddImg').onclick=()=>{lyMode='normal';$('#lyImgIn').click()};$('#lyDouble').onclick=()=>{lyMode='double';$('#lyImgIn').click()};
$('#lyImgIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||!E.base)return;try{const b=await toDecodable(f),im=await loadImg(URL.createObjectURL(b)),c=mk(im.naturalWidth,im.naturalHeight);c.getContext('2d').drawImage(im,0,0);
 const W=E.base.width,H=E.base.height;let s=lyMode==='double'?Math.max(W/c.width,H/c.height):Math.min(W/c.width,H/c.height)*.6;
 addObj({id:uid(),type:'image',name:lyMode==='double'?'Double exposure':'Image',img:c,w:c.width*s,h:c.height*s,x:W/2,y:H/2,s:1,rot:0,op:lyMode==='double'?.7:1,blend:lyMode==='double'?'screen':'source-over'},'Add image layer');setTool('layers')}catch(err){toast('Could not open that image')}};
document.addEventListener('keydown',e=>{if(typing(e)||VIEW!=='edit')return;if((e.key==='Delete'||e.key==='Backspace')&&E.sel){e.preventDefault();deleteSel()}
 if(E.sel&&e.key.startsWith('Arrow')){const o=selObj(),st=(e.shiftKey?10:1)*cssToImg();if(e.key==='ArrowLeft')o.x-=st;if(e.key==='ArrowRight')o.x+=st;if(e.key==='ArrowUp')o.y-=st;if(e.key==='ArrowDown')o.y+=st;e.preventDefault();scheduleRender()}
 if(!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='v')setTool('layers')});
