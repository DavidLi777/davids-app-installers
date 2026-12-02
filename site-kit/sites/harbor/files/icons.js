/* Harbor icon studio: 20 simple, minimal app icons in three color styles, downloadable as large square PNGs or SVG,
   and the owner can set one as Harbor's app icon. All designs are original. */
{
const {$,esc,B}=H; const ls=H.ls;
const PAL={gold:{n:'Golden',bg:'<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7c948"/><stop offset="1" stop-color="#d4900f"/></linearGradient>',fill:'url(#g)',fg:'#ffffff',a:'#fff3cf'},
 ivory:{n:'Ivory',bg:'<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#f6ead0"/></linearGradient>',fill:'url(#g)',fg:'#c2840f',a:'#f2b632'},
 night:{n:'Midnight',bg:'<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22202c"/><stop offset="1" stop-color="#121119"/></linearGradient>',fill:'url(#g)',fg:'#f4c752',a:'#fff0c4'}};
const S=(f,w=52)=>`fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const ICONS=[
 ['harbor','Sun over waves',(f,a)=>`<circle cx="512" cy="430" r="150" fill="${f}"/><path d="M200 650q78-60 156 0t156 0 156 0 156 0" ${S(f)}/><path d="M200 770q78-60 156 0t156 0 156 0 156 0" ${S(a)}/>`],
 ['lighthouse','Lighthouse',(f,a)=>`<path d="M440 330h144l40 460H400z" fill="${f}"/><rect x="420" y="250" width="184" height="80" rx="18" fill="${a}"/><path d="M512 190v40" ${S(f)}/><path d="M640 280l170-70M640 300l170 70M384 280l-170-70M384 300l-170 70" ${S(a,36)}/><path d="M300 800h424" ${S(f)}/>`],
 ['anchor','Anchor',(f,a)=>`<circle cx="512" cy="260" r="62" ${S(f)}/><path d="M512 322v470M392 420h240" ${S(f)}/><path d="M270 600q0 190 242 190t242-190" ${S(f)}/><path d="M232 640l38-40 40 46M792 640l-38-40-40 46" ${S(a,40)}/>`],
 ['heart','Heart',(f,a)=>`<path d="M512 790S220 610 220 410q0-130 130-130 100 0 162 100 62-100 162-100 130 0 130 130 0 200-292 380z" fill="${f}"/><path d="M360 400q20-50 70-56" ${S(a,36)}/>`],
 ['leaf','Leaf',(f,a)=>`<path d="M250 774Q230 300 774 250 794 724 330 774z" fill="${f}"/><path d="M290 734L640 390" ${S(a,40)}/>`],
 ['lotus','Lotus',(f,a)=>`<path d="M512 270q110 130 0 400-110-270 0-400z" fill="${f}"/><path d="M512 670q-50-200-270-230 10 230 270 230zM512 670q50-200 270-230-10 230-270 230z" fill="${a}"/><path d="M260 760h504" ${S(f)}/>`],
 ['wave','Wave',(f,a)=>`<path d="M180 640q120-330 380-250 160 50 120 190-40 110-150 60" ${S(f,64)}/><path d="M180 780h664" ${S(a)}/>`],
 ['sunrise','Sunrise',(f,a)=>`<path d="M300 660a212 212 0 0 1 424 0z" fill="${f}"/><path d="M200 660h624M512 300v-70M330 380l-50-50M694 380l50-50M232 520h-52M844 520h-52" ${S(a,40)}/><path d="M330 770h364" ${S(f)}/>`],
 ['talk','Kind words',(f,a)=>`<path d="M230 300h564q40 0 40 40v300q0 40-40 40H480l-150 120v-120H230q-40 0-40-40V340q0-40 40-40z" fill="${f}"/><path d="M512 580s-110-64-110-136q0-52 52-52 38 0 58 36 20-36 58-36 52 0 52 52 0 72-110 136z" fill="${a}"/>`],
 ['compass','Compass',(f,a)=>`<circle cx="512" cy="512" r="300" ${S(f)}/><path d="M512 512l110-220-110 110-110-110z" fill="${f}" transform="rotate(25 512 512)"/><path d="M512 512l-110 220 110-110 110 110z" fill="${a}" transform="rotate(25 512 512)"/>`],
 ['sail','Sailboat',(f,a)=>`<path d="M520 220v420H300z" fill="${f}"/><path d="M560 300l190 340H560z" fill="${a}"/><path d="M230 690h564l-70 100H300z" fill="${f}"/>`],
 ['monogram','H monogram',(f,a)=>`<circle cx="512" cy="512" r="310" ${S(a,36)}/><path d="M400 340v344M624 340v344M400 512h224" ${S(f,64)}/>`],
 ['breath','Breath rings',(f,a)=>`<circle cx="512" cy="512" r="110" fill="${f}"/><circle cx="512" cy="512" r="210" ${S(f,36)}/><circle cx="512" cy="512" r="310" ${S(a,28)}/>`],
 ['care','Caring hands',(f,a)=>`<path d="M512 560s-130-76-130-160q0-60 60-60 46 0 70 42 24-42 70-42 60 0 60 60 0 84-130 160z" fill="${f}"/><path d="M230 560q20 190 282 190t282-190" ${S(a)}/>`],
 ['mountain','Mountain sun',(f,a)=>`<circle cx="680" cy="330" r="90" fill="${a}"/><path d="M180 760l230-330 120 170 90-110 224 270z" fill="${f}"/>`],
 ['sprout','Sprout',(f,a)=>`<path d="M512 780V470" ${S(f)}/><path d="M512 500Q500 300 290 300q0 200 222 200z" fill="${f}"/><path d="M512 440q20-170 222-170 0 180-222 170z" fill="${a}"/><path d="M350 780h324" ${S(f)}/>`],
 ['moon','Moon and star',(f,a)=>`<path d="M600 230a290 290 0 1 0 210 470 240 240 0 0 1-210-470z" fill="${f}"/><path d="M700 290l22 52 56 6-42 38 12 54-48-28-48 28 12-54-42-38 56-6z" fill="${a}"/>`],
 ['together','Together',(f,a)=>`<circle cx="420" cy="512" r="190" ${S(f)}/><circle cx="604" cy="512" r="190" ${S(a)}/>`],
 ['shield','Safe place',(f,a)=>`<path d="M512 210l260 90v190q0 200-260 320-260-120-260-320V300z" fill="${f}"/><path d="M512 610s-110-64-110-136q0-52 52-52 38 0 58 36 20-36 58-36 52 0 52 52 0 72-110 136z" fill="${a}"/>`],
 ['spark','Spark of hope',(f,a)=>`<path d="M512 200q30 260 312 312-282 52-312 312-30-260-312-312 282-52 312-312z" fill="${f}"/><circle cx="760" cy="280" r="40" fill="${a}"/><circle cx="280" cy="760" r="28" fill="${a}"/>`]];
H.ICONS=ICONS;
let pal=ls.get('harbor-icon-pal')||'gold';
const svgOf=(id,p=pal)=>{ const ic=ICONS.find(x=>x[0]===id)||ICONS[0], P=PAL[p]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><defs>${P.bg}</defs><rect width="1024" height="1024" fill="${P.fill}"/>${ic[2](P.fg,P.a)}</svg>`; };
H.iconSVG=svgOf;
const png=(svg,size)=>new Promise((res,rej)=>{ const img=new Image(); const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})); img.onload=()=>{ const c=document.createElement('canvas'); c.width=c.height=size; const x=c.getContext('2d'); x.imageSmoothingQuality='high'; x.drawImage(img,0,0,size,size); URL.revokeObjectURL(url); c.toBlob(b=>b?res(b):rej('png'),'image/png'); }; img.onerror=rej; img.src=url; });
H.iconPNG=png;
async function save(filename,data){ const d=window.claude&&claude.use?await claude.use('downloads'):null;
 if(d){ try{ await d.save({filename,data}); H.toast('Saved '+filename); return; }catch(e){ if(e&&e.code==='declined') return; } }
 const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])); const a=document.createElement('a'); a.href=u; a.download=filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); }
H.acts.icPal=el=>{ pal=el.dataset.p; ls.set('harbor-icon-pal',pal); const s=$('#iconStudio'); if(s) s.outerHTML=studio(); };
H.acts.icPng=async el=>{ el.disabled=true; try{ const n=+el.dataset.s; await save(`harbor-icon-${el.dataset.id}-${pal}-${n}.png`,await png(svgOf(el.dataset.id),n)); }catch(e){ H.toast('Couldn’t make that image. Try again.'); } el.disabled=false; };
H.acts.icSvg=el=>save(`harbor-icon-${el.dataset.id}-${pal}.svg`,svgOf(el.dataset.id));
H.acts.icUse=async el=>{ if(!B.owner||!B.db){ H.toast('Only the site owner can set the app icon.'); return; } try{ const next={...B.site,icon:{id:el.dataset.id,pal}}; await B.set('site/config',next); B.site=next; applyIcon(); H.toast('Harbor’s app icon updated'); const s=$('#iconStudio'); if(s) s.outerHTML=studio(); }catch(e){ H.toast('Couldn’t save. Try again.'); } };
const cur=()=>B.cfg('icon',null);
function studio(){ const c=cur();
 return `<section id="iconStudio" class="section"><h2 id="dev-icons">App icons</h2><p class="muted">20 simple, original icons. Pick a color style, preview, and download large square images for app stores, home screens and social profiles.${B.owner?' Choose “Use as app icon” to make it Harbor’s icon.':''}</p>
 <div class="seg" role="group" aria-label="Icon color style" style="margin:10px 0">${Object.entries(PAL).map(([k,v])=>`<button data-act="icPal" data-p="${k}" aria-pressed="${pal===k}">${v.n}</button>`).join('')}</div>
 <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,190px),1fr))">${ICONS.map(([id,n])=>{ const on=c&&c.id===id&&c.pal===pal; return `<div class="card" style="padding:12px${on?';border:2px solid var(--sea)':''}"><div style="aspect-ratio:1;border-radius:22%;overflow:hidden;box-shadow:0 4px 14px #0002">${svgOf(id).replace('width="1024" height="1024"','width="100%" height="100%" role="img" aria-label="'+esc(n)+' icon"').replace(/id="g"/,'id="g-'+id+'"').replace('url(#g)','url(#g-'+id+')')}</div><h3 style="font-size:16px;margin:10px 0 6px">${esc(n)}${on?' <span class="tag">Current</span>':''}</h3><div class="row" style="gap:6px"><button class="btn sm" data-act="icPng" data-id="${id}" data-s="1024">PNG 1024</button><button class="btn ghost sm" data-act="icPng" data-id="${id}" data-s="2048">2048</button><button class="btn ghost sm" data-act="icSvg" data-id="${id}">SVG</button>${B.owner?`<button class="btn ghost sm" data-act="icUse" data-id="${id}" ${on?'disabled':''}>Use as app icon</button>`:''}</div></div>`; }).join('')}</div>
 <p class="small muted" style="margin-top:10px">Square, full-bleed artwork: app stores and phones round the corners for you. 1024 × 1024 suits the Apple App Store and Google Play (Play also takes 512 × 512); 2048 × 2048 gives extra room for print and large displays.</p></section>`; }
H.iconStudio=studio;
function applyIcon(){ const c=cur(); if(!c) return; png(svgOf(c.id,c.pal),180).then(b=>{ const r=new FileReader(); r.onload=()=>{ let l=document.querySelector('link[rel="icon"]'); if(!l){ l=document.createElement('link'); l.rel='icon'; document.head.appendChild(l); } l.href=r.result; H.appIconData=r.result.split(',')[1]; }; r.readAsDataURL(b); }).catch(()=>{}); }
B.on(applyIcon);
const dR=H.views.developer.render; H.views.developer.render=()=>{ const h=dR(); const i=h.indexOf('<h2 class="section" id="dev-designs">'); return i>=0?h.slice(0,i)+studio()+h.slice(i):h+studio(); };
}
