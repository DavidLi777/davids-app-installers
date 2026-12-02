/* Harbor feature module. */
{
const {S,$,esc,today,addDays,daysBetween,fmtDate,uid} = H;
const T=H.TOOLS;

/* ---------- animated relaxation scenes ---------- */
const SCENES=[['rain','Rain on the window','rain'],['ocean','Ocean at dusk','ocean'],['stars','Starry night','night'],['fire','Campfire','fire'],['snow','Quiet snowfall','wind']];
const sc={ov:null,raf:null,snd:null};
function openScene(id){ const [k,name,sound]=SCENES.find(s=>s[0]===id);
 const ov=document.createElement('div'); ov.style.cssText='position:fixed;inset:0;z-index:65;background:#000'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-label',name+' scene');
 ov.innerHTML=`<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas><div style="position:absolute;left:0;right:0;bottom:24px;display:flex;justify-content:center;gap:10px;flex-wrap:wrap"><button class="btn" id="scSnd" style="background:#ffffffdd;color:#0b3a47;border-color:transparent">Sound off</button><button class="btn" id="scClose" style="background:#fff;color:#0b3a47;border-color:#fff">Close</button></div><p style="position:absolute;top:18px;left:0;right:0;text-align:center;color:#fff;font:600 20px var(--fhead);text-shadow:0 1px 8px #000a">${esc(name)}</p>`;
 document.body.appendChild(ov); sc.ov=ov; document.body.style.overflow='hidden';
 const cv=ov.querySelector('canvas'), x=cv.getContext('2d'); const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||S.a11y.motion;
 const size=()=>{cv.width=cv.clientWidth*devicePixelRatio; cv.height=cv.clientHeight*devicePixelRatio;}; size(); window.addEventListener('resize',size);
 const W=()=>cv.width, Hh=()=>cv.height; const R=Math.random;
 const parts=[...Array(k==='stars'?220:k==='snow'?180:k==='rain'?260:k==='fire'?90:0)].map(()=>({x:R(),y:R(),s:R(),v:R()}));
 let t=0; const draw=()=>{ t+=0.016; const w=W(),h=Hh();
  if(k==='rain'){ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'#1b2a38'); g.addColorStop(1,'#33475a'); x.fillStyle=g; x.fillRect(0,0,w,h); x.fillStyle='#ffcf7a22'; x.beginPath(); x.arc(w*.75,h*.8,h*.35,0,7); x.fill(); x.strokeStyle='#cfe3f0aa'; x.lineWidth=1.2*devicePixelRatio; parts.forEach(p=>{ p.y+=0.012+p.v*0.02; if(p.y>1){p.y=-0.05;p.x=R();} x.beginPath(); x.moveTo(p.x*w,p.y*h); x.lineTo(p.x*w-2,p.y*h+14+p.s*16); x.stroke(); }); }
  else if(k==='ocean'){ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'#f7b267'); g.addColorStop(.45,'#f79d65'); g.addColorStop(.46,'#2a6f87'); g.addColorStop(1,'#0b3a47'); x.fillStyle=g; x.fillRect(0,0,w,h); x.fillStyle='#ffe2a8'; x.beginPath(); x.arc(w*.5,h*.45,h*.08,Math.PI,0); x.fill();
   for(let l=0;l<6;l++){ x.fillStyle=`rgba(${20+l*10},${90+l*15},${110+l*12},.55)`; x.beginPath(); x.moveTo(0,h); for(let i=0;i<=40;i++){ const px=i/40*w; x.lineTo(px,h*(.5+l*.09)+Math.sin(i*.6+t*(0.6+l*.15)+l)*h*.012*(l+1)); } x.lineTo(w,h); x.fill(); } }
  else if(k==='stars'){ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'#050b1e'); g.addColorStop(1,'#1d2b52'); x.fillStyle=g; x.fillRect(0,0,w,h); parts.forEach(p=>{ const a=.4+.6*Math.abs(Math.sin(t*(0.5+p.v)+p.s*9)); x.fillStyle=`rgba(255,255,240,${a})`; x.beginPath(); x.arc(p.x*w,p.y*h*.85,(p.s*1.6+.4)*devicePixelRatio,0,7); x.fill(); }); x.fillStyle='#0a1328'; x.beginPath(); x.moveTo(0,h); x.lineTo(0,h*.85); x.quadraticCurveTo(w*.3,h*.78,w*.55,h*.86); x.quadraticCurveTo(w*.8,h*.92,w,h*.82); x.lineTo(w,h); x.fill(); }
  else if(k==='fire'){ x.fillStyle='#0d0805'; x.fillRect(0,0,w,h); const fl=.85+.15*Math.sin(t*9)*Math.sin(t*5.3); const g=x.createRadialGradient(w/2,h*.75,10,w/2,h*.75,h*.6*fl); g.addColorStop(0,'#ffcf6a'); g.addColorStop(.25,'#ff7b29aa'); g.addColorStop(1,'#0000'); x.fillStyle=g; x.fillRect(0,0,w,h);
   parts.forEach(p=>{ p.y-=0.004+p.v*0.008; if(p.y<0.2){p.y=0.8; p.x=.45+R()*.1;} p.x+=(R()-.5)*0.003; x.fillStyle=`rgba(255,${140+p.s*90|0},60,${Math.max(0,(p.y-.2)/.6)})`; x.beginPath(); x.arc(p.x*w,p.y*h,(1+p.s*2)*devicePixelRatio,0,7); x.fill(); }); x.fillStyle='#2a1a10'; x.fillRect(w*.38,h*.8,w*.24,h*.03); }
  else if(k==='snow'){ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'#3b4a63'); g.addColorStop(1,'#93a6bf'); x.fillStyle=g; x.fillRect(0,0,w,h); x.fillStyle='#e9eef5'; x.beginPath(); x.moveTo(0,h); x.lineTo(0,h*.82); x.quadraticCurveTo(w*.5,h*.74,w,h*.84); x.lineTo(w,h); x.fill(); x.fillStyle='#fff'; parts.forEach(p=>{ p.y+=0.0015+p.v*0.003; p.x+=Math.sin(t+p.s*6)*0.0006; if(p.y>1){p.y=-0.02; p.x=R();} x.beginPath(); x.arc(p.x*w,p.y*h,(1+p.s*2.5)*devicePixelRatio,0,7); x.fill(); }); }
  if(!reduce) sc.raf=requestAnimationFrame(draw); };
 draw();
 const startS=()=>{ try{ if(H.snd&&!H.snd.nodes[sound]){ H.snd.start(sound); sc.snd=sound; } }catch(e){} };
 startS(); const sb=ov.querySelector('#scSnd'); sb.onclick=()=>{ if(sc.snd&&H.snd.nodes[sc.snd]){ H.snd.stop(sc.snd); sb.textContent='Sound on'; } else { startS(); sb.textContent='Sound off'; } };
 const close=()=>{ cancelAnimationFrame(sc.raf); window.removeEventListener('resize',size); if(sc.snd&&H.snd&&H.snd.nodes[sc.snd]) H.snd.stop(sc.snd); sc.snd=null; ov.remove(); document.body.style.overflow=''; document.removeEventListener('keydown',esc_); };
 const esc_=e=>{ if(e.key==='Escape') close(); }; document.addEventListener('keydown',esc_); ov.querySelector('#scClose').onclick=close; ov.querySelector('#scClose').focus(); }
H.acts.scene = el => openScene(el.dataset.id);
const relR7=H.views.relax.render;
H.views.relax.render = () => relR7().replace('<div class="card section"><h3>Soundscape mixer</h3>',`<div class="card section"><h3>Scenes</h3><p class="muted">Full-screen moving scenes with matching sound. Press Escape or Close to return.</p><div class="row">${SCENES.map(([k,n])=>`<button class="btn ghost sm" data-act="scene" data-id="${k}">${esc(n)}</button>`).join('')}</div></div><div class="card section"><h3>Soundscape mixer</h3>`);

/* ---------- coping cards ---------- */
const DECK=[['Anxiety','This feeling is uncomfortable, not dangerous. It will pass.'],['Anxiety','I can feel anxious and still do what matters.'],['Anxiety','What is the evidence? What would I tell a friend?'],['Anxiety','I don’t need to be certain to move forward.'],['Anxiety','Breathe out longer than I breathe in.'],['Panic','Panic peaks and passes. I’ve survived every attack so far.'],['Panic','My heart is racing because of adrenaline. My body knows how to calm down.'],['Low mood','Action comes before motivation. One small step is enough.'],['Low mood','Feelings are not facts. This is the depression talking.'],['Low mood','I have felt better before, and I will again.'],['Low mood','Do the next tiny thing: stand up, drink water, open a window.'],['Anger','Pause. I can choose my response.'],['Anger','Will this matter in a week? A year?'],['Anger','I can be angry and still be kind.'],['Urges','Urges rise, peak and fall. I can ride this wave.'],['Urges','Delay for 10 minutes. Then decide.'],['Urges','What do I really need right now? Comfort, rest, connection?'],['Self-criticism','I am doing the best I can with what I have.'],['Self-criticism','Mistakes mean I’m learning, not that I’m failing.'],['Self-criticism','Would I speak to someone I love this way?'],['Self-criticism','I deserve the same kindness I give others.'],['Overwhelm','One thing at a time. What is the next right step?'],['Overwhelm','I don’t have to do it all today.'],['Grief','Grief is love with nowhere to go. It’s okay to feel this.'],['Sleep','Resting quietly still helps my body, even if I don’t sleep.'],['Sleep','I can handle tomorrow even after a poor night.'],['Loneliness','Reaching out is brave. One message is enough.'],['Trauma','That was then. This is now. I am safe in this moment.'],['Trauma','Feel my feet. Name five things I can see.'],['Hope','Crises pass. I can hold on for this moment.']];
T.cards={n:'Coping cards',cat:'CBT',d:'Flip through helpful coping statements for hard moments, and write your own.',render(){
 const cats=['All',...new Set([...DECK,...S.cards.map(c=>[c.c,c.t])].map(c=>c[0]))];
 return `<div class="chips">${cats.map((c,i)=>`<button class="chip" data-act="ccCat" data-c="${esc(c)}" aria-pressed="${i===0}">${esc(c)}</button>`).join('')}</div>
 <div class="card section" style="text-align:center;min-height:230px;display:grid;place-items:center;background:var(--sea);color:light-dark(#f2fbfc,#06141a)"><div><span class="small" id="ccCatLbl"></span><p id="ccText" style="font:600 clamp(22px,3.4vw,30px)/1.35 var(--fhead);max-width:none;margin:10px auto"></p></div></div>
 <div class="row" style="justify-content:center"><button class="btn ghost" data-act="ccPrev">Previous</button><button class="btn" data-act="ccNext">Next card</button><button class="btn ghost" data-act="ccSpeak">Read aloud</button><button class="btn ghost" data-act="ccCopy">Copy</button></div>
 <form class="card section" data-submit="ccAdd"><h3>Write your own card</h3><div class="grid two"><div><label>Category</label><input name="c" maxlength="30" value="My cards"></div><div><label>Statement</label><input name="t" required maxlength="160" placeholder="Something true and kind to remind yourself"></div></div><button class="btn sm" style="margin-top:10px">Add card</button>
 ${S.cards.length?`<div style="margin-top:12px">${S.cards.map((c,i)=>`<div class="list-item"><span><span class="pill">${esc(c.c)}</span> ${esc(c.t)}</span><button type="button" class="btn ghost sm" data-act="ccDel" data-i="${i}">Remove</button></div>`).join('')}</div>`:''}</form>`;},
 mount(){ cc.cat='All'; cc.i=0; ccDraw(); }};
const cc={cat:'All',i:0};
const ccList=()=>[...DECK,...S.cards.map(c=>[c.c,c.t])].filter(c=>cc.cat==='All'||c[0]===cc.cat);
const ccDraw=()=>{ const l=ccList(); if(!l.length) return; const c=l[((cc.i%l.length)+l.length)%l.length]; $('#ccText').textContent=c[1]; $('#ccCatLbl').textContent=c[0]; };
H.acts.ccCat = el => { H.acts.pick(el); cc.cat=el.dataset.c; cc.i=0; ccDraw(); };
H.acts.ccNext = () => { cc.i++; ccDraw(); }; H.acts.ccPrev = () => { cc.i--; ccDraw(); };
H.acts.ccSpeak = el => H.speak($('#ccText').textContent,el);
H.acts.ccCopy = () => H.copy($('#ccText').textContent);
H.acts.ccAdd = f => { const o=Object.fromEntries(new FormData(f)); S.cards.push({c:(o.c||'My cards').trim().slice(0,30),t:o.t.trim().slice(0,160)}); H.save('cards'); H.render(); };
H.acts.ccDel = el => { S.cards.splice(+el.dataset.i,1); H.save('cards'); H.render(); };

/* ---------- advanced mood statistics ---------- */
const insR7=H.views.insights.render;
H.views.insights.render = () => { const html=insR7(); const m=S.moods; if(m.length<3) return html;
 const wd=[0,0,0,0,0,0,0].map(()=>[]); m.forEach(x=>wd[new Date(x.d+'T12:00').getDay()].push(x.v)); const avg=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null; const names=[...Array(7)].map((_,i)=>new Date(2024,0,7+i).toLocaleDateString(undefined,{weekday:'short'}));
 const wdA=wd.map(avg); const valid=wdA.map((v,i)=>[v,i]).filter(x=>x[0]!=null); const best=valid.sort((a,b)=>b[0]-a[0])[0], worst=valid[valid.length-1];
 const mon={}; m.forEach(x=>(mon[x.d.slice(0,7)]=mon[x.d.slice(0,7)]||[]).push(x.v)); const months=Object.keys(mon).sort().slice(-6);
 const all=m.map(x=>x.v), mu=avg(all), sd=Math.sqrt(avg(all.map(v=>(v-mu)**2)));
 const days={}; m.forEach(x=>(days[x.d]=days[x.d]||[]).push(x.v)); const dayAvg=Object.entries(days).map(([d,v])=>[d,avg(v)]); const cnt=[1,2,3,4,5].map(v=>Math.round(...[dayAvg.filter(d=>Math.round(d[1])===v).length]));
 const actF={}; m.forEach(x=>(x.act||[]).forEach(a=>actF[a]=(actF[a]||0)+1)); const topA=Object.entries(actF).sort((a,b)=>b[1]-a[1]).slice(0,6);
 const block=`<div class="card section"><h3>Mood statistics</h3><div class="grid" style="margin-top:8px">
 <div class="card"><span class="kind">By day of week</span>${wdA.map((v,i)=>`<div class="row" style="flex-wrap:nowrap;margin:4px 0"><span style="width:44px" class="small">${names[i]}</span><div class="bar" style="flex:1"><i style="width:${v?v/5*100:0}%"></i></div><span class="small muted" style="width:30px;text-align:right">${v?v.toFixed(1):'—'}</span></div>`).join('')}<p class="small" style="margin-top:6px">Best: ${best?names[best[1]]:'—'} · Hardest: ${worst?names[worst[1]]:'—'}</p></div>
 <div class="card"><span class="kind">Monthly average</span>${months.map(k=>`<div class="row" style="flex-wrap:nowrap;margin:4px 0"><span style="width:60px" class="small">${new Date(k+'-15').toLocaleDateString(undefined,{month:'short',year:'2-digit'})}</span><div class="bar" style="flex:1"><i style="width:${avg(mon[k])/5*100}%"></i></div><span class="small muted" style="width:30px;text-align:right">${avg(mon[k]).toFixed(1)}</span></div>`).join('')}</div>
 <div class="card"><span class="kind">Mood stability</span><h2 style="margin:0">${sd<0.7?'Steady':sd<1.2?'Some ups and downs':'Variable'}</h2><p>Spread of ${sd.toFixed(2)} around an average of ${mu.toFixed(1)}. ${sd>=1.2?'Large swings can be worth discussing with a professional.':''}</p></div>
 <div class="card"><span class="kind">Days by mood</span>${H.MOODS.map((x,i)=>`<p class="small" style="margin:3px 0;color:var(--ink)">${x[0]}: ${cnt[i]} day${cnt[i]===1?'':'s'}</p>`).join('')}</div>
 ${topA.length?`<div class="card"><span class="kind">Most frequent activities</span>${topA.map(([a,n])=>`<p class="small" style="margin:3px 0;color:var(--ink)">${esc(a)} · ${n}</p>`).join('')}</div>`:''}</div></div>`;
 return html.replace('<div class="card section"><h3>Mood, last 30 days</h3>',block+'<div class="card section"><h3>Mood, last 30 days</h3>'); };

/* ---------- meditation timer: bells, ambient sound, presets ---------- */
H.bellType='bowl';
const medR=T.meditate.render, medM=T.meditate.mount;
T.meditate.render = () => medR().replace('<div class="row" style="justify-content:center;margin-top:10px"><button class="btn" data-act="mGo" id="mBtn">Begin</button></div>',`<div class="grid two" style="text-align:left;margin-top:10px"><div><label for="mBell">Bell sound</label><select id="mBell" data-change="mBell"><option value="bowl">Singing bowl</option><option value="chime">Bright chime</option><option value="gong">Deep gong</option><option value="wood">Wood block</option></select></div><div><label for="mAmb">Background sound</label><select id="mAmb"><option value="">Silence</option><option value="rain">Rain</option><option value="ocean">Ocean</option><option value="stream">Stream</option><option value="pads">Ambient music</option><option value="brown">Brown noise</option></select></div></div>
 <div class="row" style="justify-content:center;margin-top:12px"><button class="btn" data-act="mGo" id="mBtn">Begin</button><button class="btn ghost sm" data-act="medSave">Save as preset</button></div>${S.medPresets.length?`<div class="chips" style="justify-content:center;margin-top:10px">${S.medPresets.map((p,i)=>`<button class="chip" data-act="medLoad" data-i="${i}">${p.m} min · ${esc(p.bell)}${p.amb?' · '+esc(p.amb):''}</button>`).join('')}</div>`:''}`);
T.meditate.mount = () => { medM&&medM(); const prev=H.cleanup; H.cleanup=()=>{ prev&&prev(); stopAmb(); }; };
let amb=null; const stopAmb=()=>{ if(amb&&H.snd&&H.snd.nodes[amb]) H.snd.stop(amb); amb=null; };
H.changes.mBell = el => { H.bellType=el.value; };
const mGo0=H.acts.mGo; H.acts.mGo = el => { const starting=$('#mBtn').textContent==='Begin'; mGo0(el); if(starting){ const a=$('#mAmb').value; if(a&&H.snd&&!H.snd.nodes[a]){ try{H.snd.start(a); amb=a;}catch(e){} } } else stopAmb(); };
H.acts.medSave = () => { const m=+(document.querySelector('[data-act=mSet][aria-pressed="true"]')||{dataset:{m:5}}).dataset.m; S.medPresets.push({m,bell:$('#mBell').value,amb:$('#mAmb').value,int:$('#mInt').checked}); S.medPresets=S.medPresets.slice(-6); H.save('medPresets'); H.render(); H.toast('Preset saved'); };
H.acts.medLoad = el => { const p=S.medPresets[+el.dataset.i]; const b=document.querySelector(`[data-act=mSet][data-m="${p.m}"]`); if(b) H.acts.mSet(b); $('#mBell').value=p.bell; H.bellType=p.bell; $('#mAmb').value=p.amb||''; $('#mInt').checked=!!p.int; };
// stop ambient when the timer finishes on its own
setInterval(()=>{ const b=$('#mBtn'); if(amb&&b&&b.textContent==='Begin') stopAmb(); },1500);

/* ---------- sobriety: my reasons ---------- */
const sobR7=T.sober.render;
T.sober.render = () => { const r=S.sober.reasons||[]; return sobR7().replace('<form class="card section" data-submit="soberLog">',`<div class="card section"><h3>Why I’m doing this</h3>${r.length?`<ul class="clean">${r.map((x,i)=>`<li>${esc(x)} <button class="btn ghost sm" data-act="soRDel" data-i="${i}" style="min-height:28px;padding:0 8px">Remove</button></li>`).join('')}</ul>`:'<p class="muted">Write your reasons — read them when cravings hit.</p>'}<form class="row" data-submit="soRAdd" style="margin-top:8px"><input name="r" required maxlength="160" placeholder="e.g. To be present for my kids" style="flex:1 1 240px"><button class="btn sm">Add reason</button></form></div><form class="card section" data-submit="soberLog">`); };
H.acts.soRAdd = f => { S.sober.reasons=(S.sober.reasons||[]).concat(f.elements.r.value.trim().slice(0,160)); H.save('sober'); H.render(); };
H.acts.soRDel = el => { S.sober.reasons.splice(+el.dataset.i,1); H.save('sober'); H.render(); };

FEATURES.push(["Animated full-screen relaxation scenes","","relax"],["Coping cards deck with your own cards","","tool-cards"],["Advanced mood statistics (weekday, monthly, stability)","","insights"],["Meditation timer bells, background sounds and presets","","tool-meditate"],["Sobriety 'my reasons' list","","tool-sober"],["Insurance field and search in counselor directory","","pro"]);
}
