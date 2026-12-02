/* All Zoom page tools — the reading and visibility tools that website accessibility toolbars offer
   (UserWay, accessiBe, EqualWeb, Recite Me): text size and spacing, readable fonts, colours, highlights,
   big pointer, reading guide and mask, stop animations, hide images, mute sounds, text magnifier,
   hover typing, reading mode, virtual keyboard, click-to-read, tooltips, page structure, useful links, profiles.
   Used on the All Zoom page and injected into every website by the All Zoom browser extension. */
(function(){
if(window.AZTools)return;
const D={textScale:100,lineHeight:'',letter:'',word:'',font:'',align:'',filter:'',cursor:'',textColor:'',titleColor:'',bgColor:'',
  links:false,headings:false,bold:false,hover:false,guide:false,mask:false,still:false,noImages:false,muteMedia:false,
  speak:false,tips:false,textMag:false,hoverTyping:false,focus:false,readMode:false,vkb:false};
const PROFILES={
  'Low vision':{textScale:130,links:true,headings:true,cursor:'black',focus:true,filter:'contrast',tips:true,textMag:true},
  'Dyslexia':{font:'lexend',lineHeight:'1.8',letter:'0.05',word:'0.16',align:'left',still:true,bgColor:'#fbf5e1'},
  'ADHD / focus':{mask:true,still:true,muteMedia:true},
  'Seizure safe':{still:true,filter:'lowsat'},
  'Reading help':{guide:true,links:true,headings:true,speak:true,tips:true,lineHeight:'1.8'},
  'Motor / mouse only':{vkb:true,cursor:'black',hover:true,focus:true},
  'Keyboard user':{focus:true,links:true,headings:true},
  'Blind / listening':{speak:true,focus:true,tips:true}};
const FONTS={atkinson:'"Atkinson Hyperlegible",Verdana,sans-serif',lexend:'Lexend,Verdana,sans-serif',verdana:'Verdana,Tahoma,sans-serif',comic:'"Comic Sans MS","Comic Neue",Verdana,sans-serif',arial:'Arial,Helvetica,sans-serif'};
const GF={atkinson:'Atkinson+Hyperlegible:wght@400;700',lexend:'Lexend:wght@400;700'};
const FILTERS={invert:'invert(1) hue-rotate(180deg)',mono:'grayscale(1)',lowsat:'saturate(.45)',highsat:'saturate(2)',contrast:'contrast(1.6)',dark:'invert(.9) hue-rotate(180deg) contrast(1.1)'};
const CUR={black:['#000','#fff'],white:['#fff','#000'],yellow:['#ffeb00','#000'],red:['#e00000','#fff']};
const curSvg=c=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'><path d='M4 2l0 38 10-10 7 16 7-3-7-15h14z' fill='${CUR[c][0]}' stroke='${CUR[c][1]}' stroke-width='2.5' stroke-linejoin='round'/></svg>`)}") 4 2, auto`;
let S=Object.assign({},D),styleEl=null,guideEl=null,maskT=null,maskB=null,tipEl=null,magEl=null,typeEl=null,readEl=null,kbEl=null,lastY=200,scaleObs=null,muteT=0,hovEl=null,kbTarget=null;
const el=(tag,css,id)=>{const e=document.createElement(tag);e.id=id;e.className='az-pt-ui';e.style.cssText=css;e.setAttribute('aria-hidden','true');(document.body||document.documentElement).appendChild(e);return e};
const Z='2147483646',BUB='background:#000;color:#ffeb00;border:3px solid #ffeb00;border-radius:12px;font-family:system-ui,sans-serif;font-weight:700;';
/* --- text size: scale every element's own font size, as text-zoom extensions do --- */
function scaleText(root){const k=S.textScale/100;const walk=root.querySelectorAll?[root,...root.querySelectorAll('*')]:[];
  for(const e of walk){if(!(e instanceof HTMLElement)||e.closest('.az-pt-ui'))continue;
    if(k===1){if(e.dataset.azFs){e.style.fontSize=e.dataset.azFsInline||'';delete e.dataset.azFs;delete e.dataset.azFsInline}continue}
    if(!e.dataset.azFs){const fs=parseFloat(getComputedStyle(e).fontSize);if(!fs)continue;e.dataset.azFs=fs;e.dataset.azFsInline=e.style.fontSize||''}}
  if(k!==1)for(const e of walk){if(e instanceof HTMLElement&&e.dataset.azFs)e.style.setProperty('font-size',(e.dataset.azFs*k)+'px','important')}}
function css(){const r=[];const B='body *:not(svg):not(svg *):not(canvas):not(.az-pt-ui):not(.az-pt-ui *)';const H='h1,h2,h3,h4,h5,h6,[role=heading]';
  if(S.lineHeight)r.push(`${B}{line-height:${S.lineHeight}!important}`);
  if(S.letter)r.push(`${B}{letter-spacing:${S.letter}em!important}`);
  if(S.word)r.push(`${B}{word-spacing:${S.word}em!important}`);
  if(S.font&&FONTS[S.font])r.push(`${B}:not(code):not(pre):not(kbd):not(i):not([class*="icon"]):not([class*="Icon"]){font-family:${FONTS[S.font]}!important}`);
  if(S.align)r.push(`${B}{text-align:${S.align}!important}`);
  if(S.bold)r.push(`${B}{font-weight:700!important}`);
  if(S.textColor)r.push(`${B}{color:${S.textColor}!important}`);
  if(S.titleColor)r.push(`${H}{color:${S.titleColor}!important}`);
  if(S.bgColor)r.push(`html,body,${B}:not(img):not(video):not(button):not(input){background-color:${S.bgColor}!important}`);
  if(S.links)r.push(`a[href]{background:#ffeb00!important;color:#000!important;text-decoration:underline 3px!important;outline:2px solid #000!important}button,[role=button],input[type=submit],input[type=button]{outline:3px solid #ff6a00!important;outline-offset:2px!important}`);
  if(S.headings)r.push(`${H}{outline:3px solid #0a5cff!important;outline-offset:4px!important}`);
  if(S.hover)r.push(`.az-pt-hov{outline:3px dashed #ff6a00!important;outline-offset:2px!important}`);
  if(S.cursor&&CUR[S.cursor])r.push(`html,body,body *{cursor:${curSvg(S.cursor)}!important}`);
  if(S.still)r.push(`*,*::before,*::after{animation-duration:0s!important;animation-iteration-count:1!important;transition:none!important;scroll-behavior:auto!important}`);
  if(S.noImages)r.push(`img,picture,video,svg image,[role=img],figure img{opacity:0!important}*:not(.az-pt-ui){background-image:none!important}`);
  if(S.filter&&FILTERS[S.filter]){r.push(`html{filter:${FILTERS[S.filter]}!important}`);if(S.filter==='invert'||S.filter==='dark')r.push(`img,video,picture,canvas,[style*="background-image"]{filter:${FILTERS[S.filter]}!important}`)}
  if(S.focus)r.push(`*:focus,*:focus-visible{outline:4px solid #0a5cff!important;outline-offset:3px!important;box-shadow:0 0 0 7px #ffeb00!important}`);
  if(S.vkb)r.push(`body{padding-bottom:300px!important}`);
  return r.join('\n')}
function loadFont(){const g=GF[S.font];if(!g||document.getElementById('az-pt-font-'+S.font))return;try{const l=document.createElement('link');l.id='az-pt-font-'+S.font;l.rel='stylesheet';l.href=`https://fonts.googleapis.com/css2?family=${g}&display=swap`;document.head.appendChild(l)}catch(e){}}
function place(){if(guideEl)guideEl.style.top=(lastY-8)+'px';if(maskT){maskT.style.height=Math.max(0,lastY-70)+'px';maskB.style.top=(lastY+70)+'px'}}
const BLOCK='p,li,a,button,h1,h2,h3,h4,h5,h6,td,th,label,img,input,select,textarea,summary,blockquote,figcaption,dd,dt,[role=button],[role=link]';
function onMove(e){lastY=e.clientY;place();if(S.tips)tip(e);if(S.textMag)mag(e);
  if(S.hover){const t=e.target.closest&&e.target.closest(BLOCK);if(t!==hovEl){if(hovEl)hovEl.classList.remove('az-pt-hov');hovEl=t&&!t.closest('.az-pt-ui')?t:null;if(hovEl)hovEl.classList.add('az-pt-hov')}}}
function bubble(b,e,txt){b.textContent=txt;b.style.display='block';const w=b.offsetWidth,h=b.offsetHeight;
  b.style.left=Math.max(6,Math.min(innerWidth-w-6,e.clientX-w/2))+'px';b.style.top=(e.clientY+h+40<innerHeight?e.clientY+28:Math.max(6,e.clientY-h-28))+'px'}
function tip(e){const t=e.target&&e.target.closest&&e.target.closest('[title],[alt],[aria-label]');
  const txt=t&&!t.closest('.az-pt-ui')&&(t.getAttribute('aria-label')||t.getAttribute('alt')||t.getAttribute('title'));
  if(!txt){if(tipEl)tipEl.style.display='none';return}
  if(!tipEl)tipEl=el('div',`position:fixed;z-index:${Z};max-width:420px;${BUB}padding:8px 12px;font-size:22px;line-height:1.3;pointer-events:none;display:none`,'az-pt-tip');bubble(tipEl,e,txt)}
function mag(e){const t=e.target&&e.target.closest&&e.target.closest('p,li,a,button,h1,h2,h3,h4,h5,h6,td,th,label,span,dd,dt,summary,blockquote,figcaption,div');
  const txt=t&&!t.closest('.az-pt-ui')&&(t.innerText||'').trim().replace(/\s+/g,' ').slice(0,220);
  if(!txt||txt.length<2||(t.tagName==='DIV'&&t.children.length>2)){if(magEl)magEl.style.display='none';return}
  if(!magEl)magEl=el('div',`position:fixed;z-index:${Z};max-width:min(900px,92vw);${BUB}padding:10px 16px;font-size:34px;line-height:1.25;pointer-events:none;display:none`,'az-pt-mag');bubble(magEl,e,txt)}
/* --- hover typing: show what you type in large print --- */
function onInput(e){if(!S.hoverTyping)return;const t=e.target;if(!t||t.closest('.az-pt-ui'))return;
  let v=t.isContentEditable?t.innerText:t.value;if(v==null)return;if(t.type==='password')v='•'.repeat(v.length);
  if(!typeEl)typeEl=el('div',`position:fixed;left:50%;transform:translateX(-50%);bottom:${S.vkb?310:16}px;z-index:${Z};max-width:94vw;${BUB}padding:10px 18px;font-size:40px;line-height:1.2;pointer-events:none;white-space:pre-wrap;overflow-wrap:anywhere`,'az-pt-type');
  typeEl.style.bottom=(S.vkb&&kbEl&&kbEl.style.display!=='none'?310:16)+'px';typeEl.textContent=String(v).slice(-140)||' ';typeEl.style.display='block'}
/* --- click to read --- */
const synth=window.speechSynthesis;
function speak(t){if(!synth||!t)return;synth.cancel();const u=new SpeechSynthesisUtterance(t.replace(/\s+/g,' ').trim().slice(0,4000));synth.speak(u)}
function textOf(n){const b=n.closest('p,li,h1,h2,h3,h4,h5,h6,td,th,blockquote,figcaption,label,button,a,[role=button],dd,dt,summary')||n;
  return b.getAttribute&&(b.getAttribute('aria-label')||b.getAttribute('alt'))||b.innerText||b.textContent||''}
function onClick(e){if(!S.speak||e.target.closest('.az-pt-ui'))return;const sel=String(getSelection()||'');speak(sel.trim()?sel:textOf(e.target))}
function onFocus(e){const t=e.target;if(S.speak&&!t.closest('.az-pt-ui'))speak(textOf(t));
  if(S.vkb&&t.matches&&t.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=color]),textarea,[contenteditable=""],[contenteditable=true]')&&!t.closest('.az-pt-ui')){kbTarget=t;showKb()}}
function onKey(e){if(e.key==='Escape'){if(synth)synth.cancel();if(readEl&&readEl.style.display!=='none')closeRead()}}
/* --- mute sounds on the page --- */
function muteAll(){document.querySelectorAll('audio,video').forEach(m=>{try{m.muted=true}catch(e){}})}
/* --- reading mode: the main text only, in large print --- */
function mainContent(){let best=document.querySelector('article,main,[role=main]');if(best&&(best.innerText||'').length>300)return best;
  let bestLen=0;document.querySelectorAll('div,section').forEach(d=>{const n=d.querySelectorAll(':scope > p').length;const l=n*100+(d.innerText||'').length/50;if(n>=2&&l>bestLen){bestLen=l;best=d}});return best||document.body}
function openRead(){const root=mainContent(),title=(document.querySelector('h1')||{}).innerText||document.title;
  if(!readEl){readEl=el('div',`position:fixed;inset:0;z-index:${Z};overflow:auto;background:#fffdf5;color:#111;padding:28px max(5vw,16px);font:22px/1.7 Verdana,sans-serif`,'az-pt-read');readEl.removeAttribute('aria-hidden');readEl.setAttribute('role','dialog');readEl.setAttribute('aria-label','Reading mode')}
  const blocks=[...root.querySelectorAll('h1,h2,h3,h4,p,li,blockquote,figcaption,pre')].filter(n=>!n.closest('nav,footer,aside,.az-pt-ui')&&(n.innerText||'').trim());
  readEl.innerHTML='<div style="max-width:70ch;margin:0 auto"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center;position:sticky;top:-28px;background:#fffdf5;padding:8px 0"><b style="font-size:16px">Reading mode — Esc to close</b><span><button data-r="read" style="font:inherit;font-size:16px;font-weight:700;padding:6px 12px;border-radius:8px;border:2px solid #111;background:#fff;cursor:pointer">Read aloud</button> <button data-r="close" style="font:inherit;font-size:16px;font-weight:700;padding:6px 12px;border-radius:8px;border:0;background:#ffd400;cursor:pointer">Close</button></span></div><div id="az-pt-read-body"></div></div>';
  const body=readEl.querySelector('#az-pt-read-body'),h=document.createElement('h1');h.textContent=title;h.style.cssText='font-size:36px;line-height:1.2';body.appendChild(h);
  blocks.forEach(n=>{const t=n.tagName.toLowerCase(),x=document.createElement(/^h\d$/.test(t)?'h2':t==='li'?'p':t==='pre'?'pre':'p');x.textContent=(t==='li'?'• ':'')+n.innerText.trim();if(x.textContent!==title)body.appendChild(x)});
  readEl.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.r==='close')closeRead();else speak(body.innerText)};readEl.style.display='block'}
function closeRead(){const was=readEl&&readEl.style.display!=='none';if(readEl)readEl.style.display='none';if(synth)synth.cancel();if(was)dispatchEvent(new CustomEvent('az-pt-readclose'))}
/* --- virtual keyboard --- */
const ROWS={abc:['q w e r t y u i o p','a s d f g h j k l','⇧ z x c v b n m ⌫','123 @ space . ↵ ✕'],num:['1 2 3 4 5 6 7 8 9 0','- / : ; ( ) € & " \'','#+= . , ? ! _ % ⌫','abc @ space . ↵ ✕'],sym:['[ ] { } # % ^ * + =','_ \\ | ~ < > $ £ ¥ •','123 . , ? ! \' " ⌫','abc @ space . ↵ ✕']};
let kbMode='abc',kbShift=false;
function insert(txt){const t=kbTarget;if(!t)return;t.focus();
  if(t.isContentEditable){document.execCommand('insertText',false,txt);return}
  const s=t.selectionStart??t.value.length,en=t.selectionEnd??s;try{t.setRangeText(txt,s,en,'end')}catch(e){t.value+=txt}t.dispatchEvent(new Event('input',{bubbles:true}))}
function backspace(){const t=kbTarget;if(!t)return;t.focus();if(t.isContentEditable){document.execCommand('delete');return}
  let s=t.selectionStart??t.value.length,en=t.selectionEnd??s;if(s===en&&s>0)s--;try{t.setRangeText('',s,en,'end')}catch(e){t.value=t.value.slice(0,-1)}t.dispatchEvent(new Event('input',{bubbles:true}))}
function drawKb(){kbEl.innerHTML=ROWS[kbMode].map(r=>`<div style="display:flex;gap:6px;justify-content:center;margin:4px 0">${r.split(' ').map(k=>{const lab=k==='space'?'space':kbMode==='abc'&&kbShift&&k.length===1?k.toUpperCase():k;
  return `<button data-k="${k.replace(/"/g,'&quot;')}" style="flex:${k==='space'?6:k.length>1?1.6:1};min-width:0;min-height:56px;font:700 24px system-ui,sans-serif;border-radius:10px;border:2px solid #ffeb00;background:${k==='⇧'&&kbShift?'#ffeb00':'#111'};color:${k==='⇧'&&kbShift?'#000':'#ffeb00'};cursor:pointer">${lab.replace(/</g,'&lt;')}</button>`}).join('')}</div>`).join('')}
function showKb(){if(!kbEl){kbEl=el('div',`position:fixed;left:0;right:0;bottom:0;z-index:${Z};background:#000;border-top:4px solid #ffeb00;padding:8px max(2vw,8px)`,'az-pt-kb');
    kbEl.addEventListener('mousedown',e=>e.preventDefault());
    kbEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;
      if(k==='⌫')backspace();else if(k==='space')insert(' ');else if(k==='↵'){if(kbTarget&&kbTarget.tagName==='TEXTAREA')insert('\n');else if(kbTarget&&kbTarget.form){kbTarget.form.requestSubmit?kbTarget.form.requestSubmit():kbTarget.form.submit()}}
      else if(k==='✕'){kbEl.style.display='none';if(typeEl)typeEl.style.bottom='16px'}else if(k==='⇧'){kbShift=!kbShift;drawKb()}
      else if(k==='123'){kbMode='num';drawKb()}else if(k==='abc'){kbMode='abc';drawKb()}else if(k==='#+='){kbMode='sym';drawKb()}
      else{insert(kbMode==='abc'&&kbShift?k.toUpperCase():k);if(kbShift){kbShift=false;drawKb()}}})}
  drawKb();kbEl.style.display='block'}
function apply(next){S=Object.assign({},D,next||{});
  if(!styleEl){styleEl=document.createElement('style');styleEl.id='az-pt-style';(document.head||document.documentElement).appendChild(styleEl)}
  styleEl.textContent=css();if(S.font)loadFont();
  if(S.guide&&!guideEl)guideEl=el('div',`position:fixed;left:0;right:0;height:14px;z-index:${Z};background:#ffeb00;border-top:3px solid #000;border-bottom:3px solid #000;pointer-events:none;mix-blend-mode:multiply`,'az-pt-guide');
  if(!S.guide&&guideEl){guideEl.remove();guideEl=null}
  if(S.mask&&!maskT){const c=`position:fixed;left:0;right:0;z-index:${Z};background:rgba(0,0,0,.62);pointer-events:none`;maskT=el('div',c+';top:0','az-pt-maskt');maskB=el('div',c+';bottom:0','az-pt-maskb')}
  if(!S.mask&&maskT){maskT.remove();maskB.remove();maskT=maskB=null}
  if(!S.tips&&tipEl)tipEl.style.display='none';if(!S.textMag&&magEl)magEl.style.display='none';if(!S.hoverTyping&&typeEl)typeEl.style.display='none';
  if(!S.hover&&hovEl){hovEl.classList.remove('az-pt-hov');hovEl=null}
  if(!S.vkb&&kbEl)kbEl.style.display='none';
  if(S.readMode)openRead();else if(readEl)closeRead();
  clearInterval(muteT);if(S.muteMedia){muteAll();muteT=setInterval(muteAll,1000)}
  if(S.still)document.querySelectorAll('video').forEach(v=>{try{if(!v.paused&&!v.closest('.az-keep'))v.pause()}catch(e){}});
  if(!S.speak&&synth)synth.cancel();
  scaleText(document.body||document.documentElement);
  if(S.textScale!==100&&!scaleObs){scaleObs=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)scaleText(n)});scaleObs.observe(document.body,{childList:true,subtree:true})}
  if(S.textScale===100&&scaleObs){scaleObs.disconnect();scaleObs=null}
  place()}
addEventListener('mousemove',onMove,{passive:true});addEventListener('click',onClick,true);addEventListener('focusin',onFocus,true);addEventListener('keydown',onKey,true);addEventListener('input',onInput,true);
/* --- page structure and useful links --- */
function structure(){let p=document.getElementById('az-pt-struct');if(p){p.remove();return}
  const items=[];document.querySelectorAll('h1,h2,h3,h4,h5,h6,main,nav,header,footer,aside,[role=main],[role=navigation],[role=banner],[role=contentinfo],[role=search],form').forEach(n=>{
    if(n.closest('.az-pt-ui')||!n.getClientRects().length)return;const tag=n.tagName.toLowerCase(),h=/^h\d$/.test(tag);
    const name=h?(n.innerText||'').trim():({main:'Main content',nav:'Navigation',header:'Page top',footer:'Page bottom',aside:'Side content',form:'Form'}[tag]||n.getAttribute('role'));
    if(name)items.push({n,label:(h?'Heading '+tag[1]+': ':'Area: ')+name.slice(0,90),lvl:h?+tag[1]:0})});
  const seen=new Set(),links=[];document.querySelectorAll('a[href]').forEach(a=>{const t=(a.innerText||a.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ');if(!t||seen.has(t)||a.closest('.az-pt-ui')||!a.getClientRects().length)return;seen.add(t);links.push({n:a,label:t.slice(0,90)})});
  p=document.createElement('div');p.id='az-pt-struct';p.className='az-pt-ui';p.setAttribute('role','dialog');p.setAttribute('aria-label','Page structure');
  p.style.cssText=`position:fixed;top:12px;right:12px;width:min(460px,94vw);max-height:84vh;overflow:auto;z-index:${Z};${BUB}font-weight:400;padding:14px;font-size:18px;line-height:1.4`;
  const hd=(t)=>`<div style="font-weight:700;font-size:19px;margin:12px 0 4px">${t}</div>`;
  p.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:20px">Page structure</b><button data-x style="font:inherit;font-weight:700;background:#ffeb00;color:#000;border:0;border-radius:8px;padding:6px 12px;cursor:pointer">Close</button></div>`;
  p.querySelector('[data-x]').onclick=()=>p.remove();
  const add=(it,link)=>{const b=document.createElement('button');b.textContent=it.label;b.style.cssText=`display:block;width:100%;text-align:left;font:inherit;background:none;color:#ffeb00;border:0;border-top:1px solid #554;padding:8px 6px 8px ${6+Math.max(0,(it.lvl||1)-1)*14}px;cursor:pointer`;
    b.onclick=()=>{if(link){it.n.click();return}it.n.scrollIntoView({block:'center'});if(!it.n.hasAttribute('tabindex'))it.n.setAttribute('tabindex','-1');it.n.focus({preventScroll:true})};p.appendChild(b)};
  p.insertAdjacentHTML('beforeend',hd(`Headings and areas (${items.length})`));items.forEach(it=>add(it));
  p.insertAdjacentHTML('beforeend',hd(`Useful links (${links.length})`));links.slice(0,150).forEach(it=>add(it,true));
  document.body.appendChild(p);p.querySelector('[data-x]').focus()}
/* --- shared settings form (page panel and extension popup) --- */
const opt=(v,l,cur)=>`<option value="${v}"${String(cur)===String(v)?' selected':''}>${l}</option>`;
function form(s){s=Object.assign({},D,s);const sel=(k,label,o)=>`<label class="pt-f"><span>${label}</span><select data-k="${k}">${o.map(([v,l])=>opt(v,l,s[k])).join('')}</select></label>`;
  const chk=(k,label)=>`<label class="pt-c"><input type="checkbox" data-k="${k}"${s[k]?' checked':''}> ${label}</label>`;
  const COLS=[['','Normal'],['#000000','Black'],['#ffffff','White'],['#ffeb00','Yellow'],['#0a2a8a','Dark blue'],['#00602a','Dark green'],['#8a0000','Dark red']];
  return `<div class="pt-prof">${Object.keys(PROFILES).map(p=>`<button type="button" data-prof="${p}">${p}</button>`).join('')}</div>
  <div class="pt-grid">
   <label class="pt-f"><span>Text size <output>${s.textScale}%</output></span><input type="range" data-k="textScale" min="80" max="250" step="10" value="${s.textScale}"></label>
   ${sel('lineHeight','Line spacing',[['','Normal'],['1.5','Wider'],['1.8','Wide'],['2.2','Widest']])}
   ${sel('letter','Letter spacing',[['','Normal'],['0.05','Wider'],['0.1','Wide'],['0.16','Widest']])}
   ${sel('word','Word spacing',[['','Normal'],['0.16','Wider'],['0.3','Wide'],['0.5','Widest']])}
   ${sel('font','Font',[['','Normal'],['atkinson','Atkinson Hyperlegible (low vision)'],['lexend','Lexend (easier reading, dyslexia)'],['comic','Comic Sans (dyslexia)'],['verdana','Verdana'],['arial','Arial']])}
   ${sel('align','Text alignment',[['','Normal'],['left','All left'],['center','All centred'],['justify','Justified']])}
   ${sel('filter','Page colours',[['','Normal'],['contrast','More contrast'],['invert','Inverted'],['dark','Dark'],['mono','Grayscale'],['lowsat','Softer colours'],['highsat','Stronger colours']])}
   ${sel('textColor','Text colour',COLS)}
   ${sel('titleColor','Heading colour',COLS)}
   ${sel('bgColor','Background colour',[['','Normal'],['#ffffff','White'],['#fbf5e1','Cream'],['#fff9c4','Light yellow'],['#e3f0ff','Light blue'],['#000000','Black'],['#222222','Dark grey']])}
   ${sel('cursor','Pointer',[['','Normal'],['black','Big black pointer'],['white','Big white pointer'],['yellow','Big yellow pointer'],['red','Big red pointer']])}
  </div>
  <div class="pt-checks">${chk('links','Highlight links and buttons')}${chk('headings','Highlight headings')}${chk('hover','Highlight what the pointer is on')}${chk('bold','Bold text')}${chk('textMag','Text magnifier (hover)')}${chk('hoverTyping','Show what I type in large print')}${chk('guide','Reading guide line')}${chk('mask','Reading mask')}${chk('readMode','Reading mode (text only)')}${chk('still','Stop animations')}${chk('noImages','Hide images')}${chk('muteMedia','Mute sounds')}${chk('speak','Read aloud what I click or select')}${chk('tips','Large tooltips')}${chk('focus','Strong keyboard focus')}${chk('vkb','On-screen keyboard')}</div>
  <div class="pt-act"><button type="button" data-act="structure">Page structure and links</button><button type="button" data-act="reset">Reset all</button></div>`}
function bind(box,get,set){const render=()=>{box.innerHTML=form(get())};render();
  addEventListener('az-pt-readclose',()=>{const s=Object.assign({},D,get());if(s.readMode){s.readMode=false;set(s);render()}});
  box.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;const s=Object.assign({},D,get());s[k]=e.target.type==='checkbox'?e.target.checked:e.target.type==='range'?+e.target.value:e.target.value;
    if(e.target.type==='range')e.target.previousElementSibling.querySelector('output').textContent=s[k]+'%';set(s)});
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.prof){set(Object.assign({},D,get(),PROFILES[b.dataset.prof]));render()}
    else if(b.dataset.act==='reset'){set(Object.assign({},D));render()}
    else if(b.dataset.act==='structure')(box.onStructure||structure)()})}
window.AZTools={apply,structure,form,bind,defaults:D,profiles:PROFILES,speak,closeRead};
})();
