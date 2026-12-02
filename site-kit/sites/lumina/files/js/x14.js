'use strict';
/* ===== Lumina v14: organization & polish — grouped tool rail, tools where you expect them, one-row editor toolbar with an Edit menu,
   clearer labels and icons, collapsible-section cues, scrollable strips, undo for deletes, toasts that never cover the shutter ===== */
/* ---------- editor rail: logical order, groups, distinct icons, plain names ---------- */
(()=>{const rail=$('#rail');if(!rail)return;const B=t=>rail.querySelector(`button[data-t="${t}"]`);
 const RN={ai:['✧','AI tools'],assist:['💬','Ask AI'],fx:['✺','Effects'],grade:['❂','Grade'],studio:['⤴','Share'],bg:['✂','Cutout'],hsl:['◉','Color mix'],filters:['▦','Looks'],frame:['▢','Frames'],info:['ⓘ','Info']};
 Object.entries(RN).forEach(([t,[ic,nm]])=>{const b=B(t);if(b){b.innerHTML=`<b>${ic}</b>${nm}`;b.setAttribute('aria-label',nm+' tool')}});
 const G=[['Light & color',['adjust','grade','curves','hsl','filters','fx']],['Fix & retouch',['retouch','face','masks','liquify']],['AI',['ai','bg','assist']],['Shape',['crop','geo','resize']],['Add',['text','draw','shapes','stickers','frame','layers']],['Finish',['studio','history','info']]];
 const all={};[...rail.querySelectorAll('button[data-t]')].forEach(b=>all[b.dataset.t]=b);rail.innerHTML='';G.forEach(([lab,ts])=>{const h=document.createElement('div');h.className='railLbl';h.textContent=lab;rail.appendChild(h);ts.forEach(t=>{if(all[t]){rail.appendChild(all[t]);delete all[t]}})});Object.values(all).forEach(b=>rail.appendChild(b));})();
/* ---------- move tools into the panels where people look for them ---------- */
(()=>{const secOf=title=>[...document.querySelectorAll('[data-p] .sec')].find(s=>{const h=s.querySelector('h4');return h&&h.textContent.trim().startsWith(title)});const P=t=>document.querySelector(`[data-p="${t}"]`);
 const mv=(title,to,first)=>{const s=secOf(title),p=P(to);if(s&&p){first?p.prepend(s):p.appendChild(s)}};
 mv('Match color','grade');mv('Dust','retouch');mv('Privacy redaction','retouch');mv('Expand canvas','crop');mv('Snapshots','history',true);
 const g=P('grade');['Color grading','Match color','Point color','Detail','Scopes','Proof'].forEach(t=>{const s=secOf(t);if(s&&s.parentElement===g)g.appendChild(s)});
 const st=P('studio');['Smart crop','Before / after','Mockup','Color palette','Layered export'].forEach(t=>{const s=secOf(t);if(s&&s.parentElement===st)st.appendChild(s)});
 const sc=secOf('Smart crop');if(sc)sc.querySelector('h4').textContent='Export for social media';})();
/* ---------- editor toolbar: one row, with an Edit menu ---------- */
(()=>{const tb=$('.topbar');if(!tb)return;const bake=$('#bakeBtn');if(bake){bake.textContent='Merge edits into photo';bake.title='Flatten all adjustments, masks and layers into the pixels (can be undone)'}
 const rs=$('#resetBtn');if(rs)rs.textContent='Reset adjustments';const rv=$('#revertBtn');if(rv)rv.textContent='Revert to original';const cp=$('#copyBtn');if(cp)cp.textContent='Copy edits';const ps=$('#pasteBtn');if(ps)ps.textContent='Paste edits';
 const wrap=document.createElement('span');wrap.className='menuWrap';wrap.innerHTML='<button id="edMenuBtn" aria-haspopup="true" aria-expanded="false">Edit ▾</button><div class="menu" id="edMenu" role="menu"></div>';
 const autoB=$('#autoBtn');autoB.after(wrap);const menu=$('#edMenu');
 const addSep=()=>{const s=document.createElement('div');s.className='menuSep';menu.appendChild(s)};
 [['copyBtn','pasteBtn'],['resetBtn','revertBtn','bakeBtn'],['projSave']].forEach((grp,i)=>{if(i)addSep();grp.forEach(id=>{const b=$('#'+id);if(b){b.classList.remove('mMore');b.setAttribute('role','menuitem');menu.appendChild(b)}})});
 const op=document.createElement('button');op.textContent='📁 Open project…';op.setAttribute('role','menuitem');op.onclick=()=>$('#projIn').click();menu.appendChild(op);
 const close=()=>{menu.classList.remove('on');$('#edMenuBtn').setAttribute('aria-expanded','false')};
 $('#edMenuBtn').onclick=e=>{e.stopPropagation();const on=menu.classList.toggle('on');$('#edMenuBtn').setAttribute('aria-expanded',String(on))};
 menu.addEventListener('click',e=>{if(e.target.closest('button'))setTimeout(close,0)});document.addEventListener('click',e=>{if(!e.target.closest('.menuWrap'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 const ps2=$('#projSave');if(ps2)ps2.textContent='💾 Save project…';})();
/* ---------- camera: labelled icon buttons, clearer panel controls ---------- */
(()=>{const lab=(sel,txt)=>{const b=$(sel);if(b){b.innerHTML=txt}};lab('#macroBtn','🌼 Macro');lab('#camStopBtn','■ Stop');const nb=document.querySelector('.camRight button[onclick="nativeCam()"]');if(nb)nb.innerHTML='📸 Phone camera';
 const ex=$('#uiExpand'),co=$('#uiCollapse');if(ex){ex.textContent='Expand';ex.title='Show every section'}if(co){co.textContent='Collapse';co.title='Collapse every section'}})();
/* strips: scroll with the mouse wheel, keep the active choice visible */
$$('.modeStrip,#filterStrip').forEach(s=>{s.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&s.scrollWidth>s.clientWidth){s.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
 const fade=()=>{s.classList.toggle('fadeR',s.scrollLeft+s.clientWidth<s.scrollWidth-4);s.classList.toggle('fadeL',s.scrollLeft>4)};s.addEventListener('scroll',fade);new ResizeObserver(fade).observe(s);fade();
 s.addEventListener('click',e=>{const b=e.target.closest('button');if(b)b.scrollIntoView({inline:'nearest',block:'nearest',behavior:'smooth'})})});
/* ---------- view tag for CSS (keeps toasts clear of the shutter) ---------- */
{const pV=window.setView;window.setView=function(v){const r=pV(v);document.body.dataset.view=v;return r}}document.body.dataset.view=VIEW;
/* ---------- undo for deleting a gallery photo ---------- */
const undoBar=document.createElement('div');undoBar.id='undoBar';undoBar.innerHTML='<span></span><button>Undo</button>';document.body.appendChild(undoBar);let undoT=0,undoFn=null;
function offerUndo(msg,fn){undoBar.querySelector('span').textContent=msg;undoFn=fn;undoBar.classList.add('on');clearTimeout(undoT);undoT=setTimeout(()=>{undoBar.classList.remove('on');undoFn=null},7000)}
undoBar.querySelector('button').onclick=()=>{const f=undoFn;undoFn=null;undoBar.classList.remove('on');if(f)f()};
{const pD=window.delShot;window.delShot=function(id){const i=G.items.findIndex(x=>x.id===id);if(i<0)return pD(id);const it=G.items[i],keep={id:it.id,blob:it.blob,type:it.type,date:it.date};const r=pD(id);
 offerUndo('Photo deleted',()=>{const back={...keep,url:URL.createObjectURL(keep.blob)};G.items.splice(Math.min(i,G.items.length),0,back);DB.put(keep);setLastThumb();renderGallery();updCount&&updCount();toast('Photo restored')});return r}}
/* ---------- small consistency fixes ---------- */
(()=>{const kb=$('#galKb');if(kb)kb.textContent='🎬 Slideshow video';const pr=$('#galPrint');if(pr)pr.textContent='🖨 Print & contact sheet';
 $$('#galGrid').forEach(()=>{});document.title='Lumina — Camera & Photo Editor'})();
