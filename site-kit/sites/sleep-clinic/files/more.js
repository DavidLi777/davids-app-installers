{
const {$,$$,store,toM,fmt,hm}=SC, C=window.SCC;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=n=>{try{return window.claude&&window.claude.use?window.claude.use(n):Promise.resolve(null)}catch(e){return Promise.resolve(null)}};
const now=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const el=(tag,props={},kids=[])=>{const e=document.createElement(tag);Object.assign(e,props);kids.forEach(k=>e.append(k));return e};

/* ---------- header: text size and night filter ---------- */
const root=document.documentElement;
if(store.get('big',false))root.classList.add('big');
if(store.get('warm',false)){root.classList.add('warm');$('#nfil').setAttribute('aria-pressed','true')}
$('#tsz').onclick=()=>{const b=root.classList.toggle('big');store.set('big',b);$('#tsz').textContent=b?'A−':'A+'};
$('#tsz').textContent=root.classList.contains('big')?'A−':'A+';
$('#nfil').onclick=()=>{const w=root.classList.toggle('warm');store.set('warm',w);$('#nfil').setAttribute('aria-pressed',String(w))};

/* ---------- downloads ---------- */
const save=async(filename,data,msg)=>{const d=await cap('downloads');
  if(!d){try{const blob=data instanceof Blob?data:new Blob([data],{type:/\.csv$/.test(filename)?'text/csv':/\.json$/.test(filename)?'application/json':'text/plain'});const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);if(msg)msg.textContent='Downloaded '+filename+'.'}catch(e){if(typeof data==='string'){try{await navigator.clipboard.writeText(data);if(msg)msg.textContent='Downloads aren\'t available here, so the file was copied to your clipboard.'}catch(e2){if(msg)msg.textContent='Downloads aren\'t available in this view.'}}else if(msg)msg.textContent='Downloads aren\'t available in this view.'}return}
  try{await d.save({filename,data});if(msg)msg.textContent='Saved '+filename+'.'}catch(e){if(msg)msg.textContent=e&&e.code==='declined'?'Download cancelled.':'Couldn\'t save the file.'}};
SC.save=save;

/* ---------- read aloud ---------- */
let ttsP=null,speaking=null;
const tts=()=>ttsP||(ttsP=cap('tts'));
const stopReading=async()=>{const t=await tts();if(t)try{t.stop()}catch(e){}if(window.speechSynthesis)speechSynthesis.cancel();if(speaking){speaking.box.querySelectorAll('p').forEach(p=>p.classList.remove('now'));speaking.btn.textContent='Read aloud';speaking=null}};
const readAloud=async(box,btn,opts={})=>{if(speaking&&speaking.box===box){stopReading();return}await stopReading();const ps=[...box.querySelectorAll('p.rd')];speaking={box,btn};btn.textContent='Stop reading';
  const mark=i=>{ps.forEach((p,j)=>p.classList.toggle('now',j===i))};const done=()=>{if(speaking&&speaking.box===box){mark(-1);btn.textContent='Read aloud';speaking=null}};
  const t=await tts();
  if(t){try{t.onLine&&t.onLine(({id})=>{if(speaking&&speaking.box===box)mark(+id)});await t.speak(ps.map((p,i)=>({text:p.textContent,voice:opts.voice||'airy',rate:opts.rate||.9,id:String(i)})));done()}catch(e){done()}return}
  if(window.speechSynthesis&&window.SpeechSynthesisUtterance){ps.forEach((p,i)=>{const u=new SpeechSynthesisUtterance(p.textContent);u.rate=(opts.rate||.9)*.95;u.onstart=()=>mark(i);if(i===ps.length-1)u.onend=done;speechSynthesis.speak(u)})}else{btn.textContent='Read aloud';speaking=null;btn.disabled=true;btn.title='Read aloud isn\'t available in this browser'}};

/* ---------- sync across devices (private per user) ---------- */
const SYNC=['diary','hyg','caf','worry','dreams','chal','kchart','bed','plan','presets','big','warm','course','profile','badges'];
let pushT=null,pushing=false,dbDoc=null,applying=false;
const raw=k=>{try{return localStorage.getItem('sc_'+k)}catch(e){return null}};
const bundle=()=>{const o={};SYNC.forEach(k=>{const v=raw(k);if(v!==null)try{o[k]=JSON.parse(v)}catch(e){}});return o};
const push=async()=>{if(!dbDoc||pushing)return;pushing=true;try{await dbDoc.set({ts:Date.now(),data:bundle()})}catch(e){}pushing=false};
SC.changed=k=>{if(applying)return;if(SYNC.includes(k)){try{localStorage.setItem('sc__ts',String(Date.now()))}catch(e){}clearTimeout(pushT);pushT=setTimeout(push,2000)}if(k==='diary')renderDX()};
(async()=>{const db=await cap('db'),user=await cap('user');if(!db||!user)return;let uid=null;try{uid=await user.id()}catch(e){}if(!uid)return;
  try{dbDoc=db.doc('data/users/'+uid+'/state');const s=await dbDoc.get();const lt=+(raw('_ts')||0);
    if(s.exists){const d=s.data();if((d.ts||0)>lt&&d.data){applying=true;Object.entries(d.data).forEach(([k,v])=>{try{localStorage.setItem('sc_'+k,JSON.stringify(v))}catch(e){}});try{localStorage.setItem('sc__ts',String(d.ts))}catch(e){}SC.reloadAll();applying=false}else if(lt>(d.ts||0))push()}
    else if(lt)push()}catch(e){applying=false}
  SC.uid=uid;SC.db=db;SC.user=user;startCommunity()})();

/* ---------- sleep score + diary extras ---------- */
const score=e=>{const m=SC.metr(e),need=480;const d=Math.min(m.tst/need,1)*40,se=Math.max(0,Math.min(1,(m.se-.65)/.3))*30,la=e.lat<=20?15:e.lat>=60?0:15*(60-e.lat)/40,wa=e.waso<=20?15:e.waso>=90?0:15*(90-e.waso)/70;return Math.round(d+se+la+wa)};
SC.score=score;
function renderDX(){const box=$('#diaryx');if(!box)return;const D=SC.getDiary();
  if(!D.length){box.innerHTML='<h3>Scores and trends</h3><p class="mut">Log a few nights to see your sleep scores and trends.</p>'+dlRow();bindDL();return}
  const sc=D.map(score),av=Math.round(SC.avg(sc)),best=D[sc.indexOf(Math.max(...sc))];
  const alc=D.filter(e=>+e.alc>0),noalc=D.filter(e=>!+e.alc),caf=D.filter(e=>+e.caf>=2),lowcaf=D.filter(e=>+e.caf<2);
  const ins=[];const seA=a=>Math.round(SC.avg(a.map(e=>SC.metr(e).se))*100);
  if(alc.length&&noalc.length){const a=seA(alc),b=seA(noalc);ins.push(`Sleep efficiency was ${a}% on nights after alcohol and ${b}% on nights without.`)}
  if(caf.length&&lowcaf.length){const a=SC.avg(caf.map(e=>+e.lat)),b=SC.avg(lowcaf.map(e=>+e.lat));ins.push(`You took ${Math.round(a)} minutes to fall asleep after 2+ caffeine drinks, versus ${Math.round(b)} minutes otherwise.`)}
  const bs=D.map(e=>{const b=toM(e.bed);return b<720?b+1440:b});const spread=Math.max(...bs)-Math.min(...bs);ins.push(spread>90?`Your bedtime varied by ${hm(spread)} across these nights. A steadier schedule usually improves sleep.`:`Your bedtime stayed within ${hm(spread)}. Nice consistency.`);
  const avgSE=SC.avg(D.map(e=>SC.metr(e).se));if(avgSE<.85)ins.push('Average efficiency is under 85%: the sleep window in the Insomnia program can help consolidate your sleep.');
  box.innerHTML=`<h3>Scores and trends</h3><div class="stats" style="margin-bottom:16px"><div class="stat"><b>${av}</b><span>Average sleep score out of 100</span></div><div class="stat"><b>${Math.max(...sc)}</b><span>Best night (${esc(new Date(best.date+'T12:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}))})</span></div></div>
  <div class="bars">${D.map((e,i)=>`<div><span class="nw">${esc(new Date(e.date+'T12:00').toLocaleDateString('en-US',{weekday:'short',day:'numeric'}))}</span><i style="width:${sc[i]}%;background:${sc[i]>=75?'var(--ok)':sc[i]>=55?'var(--sky)':'var(--warn)'}"></i><span class="n">${sc[i]}</span></div>`).join('')}</div>
  <p class="small" style="margin-top:8px">The score combines total sleep (40 points, against 8 hours), efficiency (30), time to fall asleep (15) and time awake at night (15).</p>
  <h3 style="margin-top:18px">What your diary shows</h3><ul class="clean">${ins.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`+dlRow();bindDL()}
const dlRow=()=>`<div class="row" style="margin-top:12px"><button class="ghost" id="dxcsv">Download CSV</button><button class="ghost" id="dxrep">Download report for my doctor</button><button class="ghost" id="dxbak">Back up all my data</button><label class="btn ghost" style="background:transparent;color:var(--ink);border:1px solid var(--line)">Restore backup<input type="file" id="dxres" accept=".json,application/json" hidden></label><span class="small" id="dxmsg" aria-live="polite"></span></div>`;
const csv=()=>{const D=SC.getDiary();return ['date,in_bed,min_to_sleep,min_awake,wake,out_of_bed,total_sleep_min,efficiency_pct,score,quality,caffeine,alcohol,nap_min,notes',...D.map(e=>{const m=SC.metr(e);return [e.date,e.bed,e.lat,e.waso,e.wake,e.out,Math.round(m.tst),Math.round(m.se*100),score(e),e.q,e.caf,e.alc,e.nap,'"'+String(e.note||'').replace(/"/g,'""')+'"'].join(',')})].join('\n')};
const report=()=>{const D=SC.getDiary(),ms=D.map(SC.metr);const t=s=>($(s)||{}).textContent||'';return `# Sleep report\n\nCreated with SleepClinic on ${new Date().toLocaleDateString('en-US',{dateStyle:'long'})}. Educational summary for discussion with a clinician.\n\n## Diary summary (${D.length} nights)\n\n- Average total sleep: ${hm(SC.avg(ms.map(m=>m.tst)))}\n- Average sleep efficiency: ${Math.round(SC.avg(ms.map(m=>m.se))*100)}%\n- Average time to fall asleep: ${Math.round(SC.avg(D.map(e=>+e.lat)))} min\n- Average time awake at night: ${Math.round(SC.avg(D.map(e=>+e.waso)))} min\n- Average sleep score: ${D.length?Math.round(SC.avg(D.map(score))):'n/a'} / 100\n\n## Self-checks\n\n- Insomnia severity: ${t('#isir')}\n- Sleep apnea risk (STOP-Bang): ${t('#sbr')}\n- Restless legs: ${t('#rlsr')}\n- Chronotype: ${t('#chrr')}\n\n## Nightly log\n\n| Date | In bed | Asleep after | Awake at night | Wake | Out of bed | Total sleep | Efficiency | Notes |\n|---|---|---|---|---|---|---|---|---|\n${D.map((e,i)=>`| ${e.date} | ${e.bed} | ${e.lat} min | ${e.waso} min | ${e.wake} | ${e.out} | ${hm(ms[i].tst)} | ${Math.round(ms[i].se*100)}% | ${String(e.note||'').replace(/\|/g,'/')} |`).join('\n')}\n`};
function bindDL(){const m=$('#dxmsg');$('#dxcsv').onclick=()=>save('sleep-diary.csv',csv(),m);$('#dxrep').onclick=()=>save('sleep-report.md',report(),m);$('#dxbak').onclick=()=>save('sleepclinic-backup.json',JSON.stringify({app:'SleepClinic',ts:Date.now(),data:bundle()},null,1),m);
  $('#dxres').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());if(!o||typeof o.data!=='object')throw 0;Object.entries(o.data).forEach(([k,v])=>{if(SYNC.includes(k))store.set(k,v)});SC.reloadAll();$('#dxmsg').textContent='Backup restored.'}catch(e){$('#dxmsg').textContent='That file isn\'t a SleepClinic backup.'}}}
$('#dsampleb').addEventListener('click',()=>setTimeout(renderDX,0));

/* ---------- home: tonight ---------- */
const tips=C.challenge.map(c=>c[1]);
function renderTonight(){const bed=toM(store.get('bed','22:30'));let left=bed-now();if(left<-120)left+=1440;const wind=left-60;const D=SC.getDiary(),last=D[D.length-1],ch=store.get('chal',null),day=Math.floor((Date.now()-new Date(new Date().toDateString()).getTimezoneOffset()*0)/864e5);
  const chDone=ch?ch.done.length:0;const tip=tips[day%tips.length];
  $('#tonight').innerHTML=`<div class="card"><h3>Bedtime</h3><p class="stat" style="margin:0"><b>${fmt(bed)}</b></p><p class="mut" style="margin:0">${left>0?`In ${hm(left)}. ${wind>0?`Start winding down in ${hm(wind)}.`:'Time to wind down now.'}`:'It\'s past your bedtime. Lights low and screens away.'}</p><a href="#habits" class="small">Change bedtime and routine</a></div>
  <div class="card"><h3>Tip of the day</h3><p>${esc(tip)}</p></div>
  <div class="card"><h3>Last night</h3>${last?`<p class="stat" style="margin:0"><b>${score(last)}</b></p><p class="mut" style="margin:0">Sleep score, ${hm(SC.metr(last).tst)} asleep${SC.isSample()?' (sample data)':''}</p>`:'<p class="mut">No diary entries yet.</p>'}<a href="#diary" class="small">Open sleep diary</a></div>
  <div class="card"><h3>30-day reset</h3>${ch?`<div class="meter"><i style="width:${chDone/30*100}%"></i></div><p class="mut" style="margin:6px 0 0">${chDone} of 30 days done</p>`:'<p class="mut">One small step a day toward a complete routine.</p>'}<a href="#challenge" class="small">${ch?'Continue':'Start the challenge'}</a></div>`}
setInterval(()=>{if($('#v-home').classList.contains('show'))renderTonight()},60000);

/* ---------- AI coach ---------- */
const SYS=`You are SleepClinic's sleep coach. Give warm, practical, evidence-based answers about sleep, following guidance from the American Academy of Sleep Medicine, CBT-I principles and sleep hygiene research. Keep answers concise (under 220 words unless asked for more), plain text with short paragraphs or simple dashes for lists, no markdown headings. You are not a doctor: don't diagnose; recommend seeing a clinician for red flags (loud snoring with gasping, falling asleep while driving, dream enactment, cataplexy, insomnia over 3 months, low mood or thoughts of self-harm — for self-harm mention 988 in the US). Don't give medication doses for children. Mention relevant SleepClinic tools by name when useful: Sleep diary, Insomnia program, Calculators, Self-checks, Energy forecast, Relax, Stories and meditations, 30-day reset, Shift work planner.`;
let chat=[];
const diaryCtx=()=>{const D=SC.getDiary();if(!D.length)return'';const ms=D.map(SC.metr);const t=s=>($(s)||{}).textContent||'not taken';return `\n\nUser's data (from their SleepClinic diary, ${D.length} nights${SC.isSample()?', sample data':''}): average sleep ${hm(SC.avg(ms.map(m=>m.tst)))}, efficiency ${Math.round(SC.avg(ms.map(m=>m.se))*100)}%, time to fall asleep ${Math.round(SC.avg(D.map(e=>+e.lat)))} min, awake at night ${Math.round(SC.avg(D.map(e=>+e.waso)))} min, typical bedtime ${D[D.length-1].bed}, wake ${D[D.length-1].wake}. Self-checks: insomnia ${t('#isir')}; apnea risk ${t('#sbr')}; chronotype ${t('#chrr')}.`};
const bubble=(cls,text)=>{const b=el('div',{className:'msg '+cls,textContent:text});$('#chatlog').append(b);$('#chatlog').scrollTop=1e6;return b};
const chips=['Why do I wake up at 3 am?','How can I fall asleep faster?','Is melatonin safe to take?','How do I fix my sleep schedule?','What is sleep restriction?','Should I worry about snoring?'];
$('#chips').innerHTML=chips.map(c=>`<button type="button">${esc(c)}</button>`).join('');
$$('#chips button').forEach(b=>b.onclick=()=>{$('#chatin').value=b.textContent;$('#chatf').requestSubmit()});
bubble('a','Hi, I\'m the SleepClinic coach. Ask me anything about sleep, habits or routines. Tick the box below if you\'d like me to use your diary.');
let chatBusy=false;
$('#chatf').onsubmit=async ev=>{ev.preventDefault();const q=$('#chatin').value.trim();if(!q||chatBusy)return;const s=await cap('sample');if(!s){$('#chatmsg').textContent='The AI coach is available when SleepClinic is opened in Claude.';return}
  chatBusy=true;$('#chatgo').disabled=true;$('#chatin').value='';bubble('u',q);const out=bubble('a','Thinking…');
  const msgs=chat.concat([{role:'user',content:(chat.length?'':SYS+'\n\n')+q+($('#chatdiary').checked?diaryCtx():'')}]);
  try{const r=await s(msgs,{cache:false,onText:({text})=>{out.textContent=text;$('#chatlog').scrollTop=1e6}});out.textContent=r.text;chat=msgs.concat([{role:'assistant',content:r.text}]);$('#chatmsg').textContent=''}
  catch(e){out.textContent=e&&e.code==='rate_limited'?'Lots of questions right now. Please wait a minute and try again.':'Sorry, I couldn\'t answer that just now.';if(e&&e.code==='not_granted')$('#chatmsg').textContent='The AI coach was turned off for this page.'}
  chatBusy=false;$('#chatgo').disabled=false};
$('#chatclr').onclick=()=>{chat=[];$('#chatlog').innerHTML='';bubble('a','New chat started. What would you like to know?')};
$('#pl_iss').innerHTML=C.issues.map((x,i)=>`<label><input type="checkbox" value="${esc(x)}">${esc(x)}</label>`).join('');
const prevPlan=store.get('plan','');if(prevPlan){$('#planout').hidden=false;$('#planout').textContent=prevPlan;$('#pldl').hidden=false;$('#plcp').hidden=false}
$('#planf').onsubmit=async ev=>{ev.preventDefault();const s=await cap('sample');const out=$('#planout');out.hidden=false;if(!s){out.textContent='Plan generation is available when SleepClinic is opened in Claude.';return}
  const iss=$$('#pl_iss input:checked').map(i=>i.value);$('#plgo').disabled=true;out.textContent='Creating your plan…';
  const p=`${SYS}\n\nCreate a personal two-week sleep plan for this person. Structure it as: a one-paragraph summary; "Your schedule" with a specific wake time, wind-down time and target bedtime; "Daily habits" (5–7 dashes); "Tonight" (3 dashes); "Week 2 adjustments"; "When to see a doctor" if any red flags apply. Plain text, under 450 words.\n\nAge group: ${$('#pl_age').value}\nMust be up by: ${fmt(toM($('#pl_wake').value))}\nNatural timing: ${$('#pl_type').value}\nMain goal: ${$('#pl_goal').value}\nIssues: ${iss.join(', ')||'none listed'}\nNotes: ${$('#pl_note').value||'none'}${diaryCtx()}`;
  try{const r=await s(p,{onText:({text})=>{out.textContent=text}});out.textContent=r.text;store.set('plan',r.text);$('#pldl').hidden=false;$('#plcp').hidden=false}catch(e){out.textContent=e&&e.code==='rate_limited'?'Please wait a minute and try again.':'Sorry, the plan couldn\'t be created just now.'}$('#plgo').disabled=false};
$('#pldl').onclick=()=>save('my-sleep-plan.md','# My SleepClinic sleep plan\n\n'+$('#planout').textContent,$('#chatmsg'));
$('#plcp').onclick=async()=>{try{await navigator.clipboard.writeText($('#planout').textContent);$('#plcp').textContent='Copied'}catch(e){$('#plcp').textContent='Copy blocked'}};
cap('sample').then(s=>{if(!s)$('#coachna').hidden=false});

/* ---------- articles ---------- */
let acat='All';const acats=['All',...new Set(C.articles.map(a=>a.c))];
$('#acats').innerHTML=acats.map(c=>`<button type="button" class="${c==='All'?'on':''}">${esc(c)}</button>`).join('');
$$('#acats button').forEach(b=>b.onclick=()=>{acat=b.textContent;$$('#acats button').forEach(x=>x.classList.toggle('on',x===b));renderA()});
$('#aq').oninput=()=>renderA();
function renderA(){const q=$('#aq').value.toLowerCase();const L=C.articles.map((a,i)=>[a,i]).filter(([a])=>(acat==='All'||a.c===acat)&&(a.t+a.s+a.b.join(' ')).toLowerCase().includes(q));
  $('#alist').innerHTML=L.map(([a,i])=>`<button class="acard" data-i="${i}"><span class="pill">${esc(a.c)}</span> <span class="small">${a.m} min read</span><h3>${esc(a.t)}</h3><p class="small" style="margin:0">${esc(a.s)}</p></button>`).join('')||'<p class="mut">No articles match.</p>';
  $$('#alist .acard').forEach(b=>b.onclick=()=>openA(+b.dataset.i))}
function openA(i){const a=C.articles[i],r=$('#reader');stopReading();r.hidden=false;r.innerHTML=`<span class="pill">${esc(a.c)}</span> <span class="small">${a.m} min read</span><h2 style="margin-top:8px">${esc(a.t)}</h2><p class="lede">${esc(a.s)}</p>${a.b.map(p=>`<p class="rd">${esc(p)}</p>`).join('')}<div class="row"><button id="rdgo">Read aloud</button><button class="ghost" id="rdx">Close</button></div><p class="small" style="margin-top:10px">Educational information, reviewed November 2026. Not a substitute for medical advice.</p>`;
  $('#rdgo').onclick=()=>readAloud(r,$('#rdgo'));$('#rdx').onclick=()=>{stopReading();r.hidden=true};r.scrollIntoView({behavior:'smooth',block:'start'})}

/* ---------- stories ---------- */
let scat='All';const scats=['All','Story','Meditation','Kids'];
$('#scats').innerHTML=scats.map(c=>`<button type="button" class="${c==='All'?'on':''}">${c==='Story'?'Sleep stories':c==='Meditation'?'Meditations':c==='Kids'?'For kids':'All'}</button>`).join('');
$$('#scats button').forEach((b,i)=>b.onclick=()=>{scat=scats[i];$$('#scats button').forEach(x=>x.classList.toggle('on',x===b));renderS()});
function renderS(){$('#slist').innerHTML=C.stories.map((s,i)=>[s,i]).filter(([s])=>scat==='All'||s.k===scat).map(([s,i])=>`<button class="acard" data-i="${i}"><span class="pill">${s.k==='Story'?'Sleep story':s.k==='Kids'?'For kids':'Meditation'}</span> <span class="small">About ${s.m} min</span><h3>${esc(s.t)}</h3><p class="small" style="margin:0">${esc(s.b[0].slice(0,110))}…</p></button>`).join('');$$('#slist .acard').forEach(b=>b.onclick=()=>openS(+b.dataset.i))}
function openS(i){const s=C.stories[i],r=$('#sreader');stopReading();r.hidden=false;r.innerHTML=`<span class="pill">${s.k==='Story'?'Sleep story':s.k==='Kids'?'For kids':'Meditation'}</span><h2 style="margin-top:8px">${esc(s.t)}</h2>${s.b.map(p=>`<p class="rd">${esc(p)}</p>`).join('')}<div class="row" style="align-items:end"><div class="field"><label for="svoice">Voice</label><select id="svoice"><option value="airy">Airy</option><option value="buttery">Buttery</option><option value="rounded">Rounded</option><option value="glassy">Glassy</option></select></div><div class="field"><label for="srate">Pace</label><select id="srate"><option value="0.8">Slow</option><option value="0.9" selected>Gentle</option><option value="1">Normal</option></select></div><button id="sgo">Read aloud</button><button class="ghost" id="sx">Close</button></div><p class="small" style="margin-top:8px">Tip: pair it with rain or brown noise from <a href="#relax">Breathe & sounds</a>.</p>`;
  $('#sgo').onclick=()=>readAloud(r,$('#sgo'),{voice:$('#svoice').value,rate:+$('#srate').value});$('#sx').onclick=()=>{stopReading();r.hidden=true};r.scrollIntoView({behavior:'smooth',block:'start'})}

/* ---------- dreams ---------- */
$('#dreamg').innerHTML=C.dreams.map(([t,d])=>`<div class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('');
let dreams=store.get('dreams',[]);$('#dj_date').value=SC.iso(new Date());
$('#djf').onsubmit=ev=>{ev.preventDefault();const t=$('#dj_text').value.trim();if(!t){$('#djmsg').textContent='Write a few words about your dream first.';return}dreams.unshift({id:Date.now(),date:$('#dj_date').value,title:$('#dj_title').value.trim()||'Untitled dream',text:t,mood:$('#dj_mood').value,tags:$('#dj_tags').value.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean),lucid:$('#dj_lucid').checked});store.set('dreams',dreams);$('#dj_text').value='';$('#dj_title').value='';$('#dj_tags').value='';$('#dj_lucid').checked=false;$('#djmsg').textContent='Saved.';renderDJ()};
$('#djq').oninput=()=>renderDJ();
function renderDJ(){const q=$('#djq').value.toLowerCase();const tags={};dreams.forEach(d=>d.tags.forEach(t=>tags[t]=(tags[t]||0)+1));const top=Object.entries(tags).sort((a,b)=>b[1]-a[1])[0];
  $('#djstats').innerHTML=[[dreams.length,'Dreams recorded'],[dreams.filter(d=>d.lucid).length,'Lucid dreams'],[dreams.filter(d=>d.mood==='Nightmare').length,'Nightmares'],[top?top[0]:'–','Most common tag']].map(([b,s])=>`<div class="stat"><b>${esc(b)}</b><span>${s}</span></div>`).join('');
  const L=dreams.filter(d=>(d.title+d.text+d.tags.join(' ')).toLowerCase().includes(q));const box=$('#djlist');box.innerHTML='';if(!L.length){box.innerHTML=`<p class="mut">${dreams.length?'No dreams match.':'Your journal is empty. Record your first dream tomorrow morning.'}</p>`;return}
  L.forEach(d=>{const x=el('button',{className:'x',textContent:'×',title:'Delete dream'});x.setAttribute('aria-label','Delete dream');x.onclick=()=>{dreams=dreams.filter(y=>y.id!==d.id);store.set('dreams',dreams);renderDJ()};
    const head=el('div',{className:'row'},[el('strong',{textContent:d.title}),el('span',{className:'pill',textContent:d.mood+(d.lucid?' · lucid':'')}),el('span',{className:'small',textContent:d.date})]);head.style.justifyContent='space-between';head.append(x);
    box.append(el('div',{className:'post'},[head,el('p',{textContent:d.text}),el('p',{className:'small',textContent:d.tags.map(t=>'#'+t).join(' ')})]))})}

/* ---------- kids ---------- */
$('#kage').innerHTML=C.wake.map((w,i)=>`<option value="${i}" ${i===3?'selected':''}>${esc(w[0])}</option>`).join('');
function renderK(){const w=C.wake[+$('#kage').value],[lo,hi]=w[1],n=w[2],nap=w[3];let t=toM($('#kwake').value);const items=[[t,'Wake up','Start the day with light and a feed or breakfast.']];
  for(let i=0;i<n;i++){const win=Math.round((lo+(hi-lo)*(n>1?i/(n):0))/5)*5;t+=win;const len=i===n-1&&n>2?Math.round(nap*.6):nap;items.push([t,`Nap ${n>1?i+1:''}`.trim(),`After a ${hm(win)} wake window. About ${len} minutes.`]);t+=len}
  t+=hi;items.push([t,'Bedtime',`After a final ${hm(hi)} wake window. ${w[4]}`]);
  $('#ksched').innerHTML=items.map(([m,a,b])=>`<li><b>${fmt(m)}</b><div><strong>${esc(a)}</strong><div class="small">${esc(b)}</div></div></li>`).join('')}
$('#kage').onchange=renderK;$('#kwake').oninput=renderK;
let kc=store.get('kchart',{steps:['Bath','Pajamas on','Brush teeth','Pick a book','Story time','Cuddle and lights out'],done:[]});
function renderKC(){const b=$('#kchart');b.innerHTML='';kc.steps.forEach((s,i)=>{const on=kc.done.includes(i);const btn=el('button',{className:'star'+(on?' on':'')});btn.append(el('b',{textContent:'★'}),el('span',{textContent:s}));btn.setAttribute('aria-pressed',String(on));btn.onclick=()=>{kc.done=on?kc.done.filter(x=>x!==i):[...kc.done,i];store.set('kchart',kc);renderKC()};
  const x=el('button',{className:'x',textContent:'×',title:'Remove step'});x.setAttribute('aria-label','Remove '+s);x.onclick=()=>{kc.steps.splice(i,1);kc.done=[];store.set('kchart',kc);renderKC()};const r=el('div',{className:'row'},[btn,x]);r.style.flexWrap='nowrap';r.style.alignItems='start';btn.style.flex='1';b.append(r)});
  $('#kdone').textContent=kc.steps.length&&kc.done.length===kc.steps.length?'All stars collected. Sweet dreams!':`${kc.done.length} of ${kc.steps.length} stars`}
$('#kaddf').onsubmit=ev=>{ev.preventDefault();const v=$('#kadd').value.trim();if(!v)return;kc.steps.push(v.slice(0,60));$('#kadd').value='';store.set('kchart',kc);renderKC()};
$('#kreset').onclick=()=>{kc.done=[];store.set('kchart',kc);renderKC()};
$('#kidtips').innerHTML=C.kidtips.map(([t,d])=>`<div class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('');

/* ---------- stats ---------- */
$('#statg').innerHTML=C.stats.map(([n,d,s])=>`<div class="card stat"><b>${esc(n)}</b><p style="margin:6px 0">${esc(d)}</p><span class="small">Source: ${esc(s)}</span></div>`).join('');

/* ---------- challenge ---------- */
let ch=store.get('chal',null);
const today=()=>SC.iso(new Date());
const dayIdx=()=>ch?Math.min(29,Math.max(0,Math.floor((new Date(today()+'T12:00')-new Date(ch.start+'T12:00'))/864e5))):0;
function renderCH(){if(!ch){ch={start:today(),done:[]}}const ti=dayIdx();
  $('#cgrid').innerHTML=C.challenge.map((c,i)=>`<button role="listitem" class="${ch.done.includes(i)?'d':''} ${i===ti?'t':''}" data-i="${i}" title="Day ${i+1}: ${esc(c[0])}" aria-label="Day ${i+1}: ${esc(c[0])}${ch.done.includes(i)?', done':''}" ${i>ti?'disabled style="opacity:.45"':''}>${i+1}</button>`).join('');
  $$('#cgrid button').forEach(b=>b.onclick=()=>showDay(+b.dataset.i));
  let st=0;for(let i=ti;i>=0;i--){if(ch.done.includes(i))st++;else if(i<ti)break}
  $('#cstats').innerHTML=[[`Day ${ti+1}`,'of 30'],[ch.done.length,'days completed'],[st,'day streak']].map(([b,s])=>`<div class="stat"><b>${b}</b><span>${s}</span></div>`).join('');showDay(ti)}
function showDay(i){const c=C.challenge[i],d=ch.done.includes(i);$('#ctoday').innerHTML=`<span class="pill">Day ${i+1}</span><h3 style="margin-top:8px">${esc(c[0])}</h3><p>${esc(c[1])}</p><button id="cmark" class="${d?'ghost':''}">${d?'Mark as not done':'Mark as done'}</button>`;
  $('#cmark').onclick=()=>{ch.done=d?ch.done.filter(x=>x!==i):[...ch.done,i];store.set('chal',ch);renderCH();showDay(i)}}
$('#crestart').onclick=()=>{ch={start:today(),done:[]};store.set('chal',ch);renderCH()};

/* ---------- shift planner ---------- */
function renderSH(){const s=toM($('#shs').value),e0=toM($('#she').value),c=+$('#shc').value||0,n=+$('#shn').value;let e=e0<=s?e0+1440:e0;
  const covers=a=>{for(let m=s;m<e;m+=30){const h=(m%1440);if(h>=a[0]&&h<a[1])return true}return false};
  const night=covers([0,300]),early=!night&&s%1440>=180&&s%1440<420,evening=!night&&!early&&(e%1440>=1260||e>1440);
  let blocks=[],plan=[],type;
  if(night){type='Night shift';const sl=e+c+30,wk=sl+n;const nap=s-c-110;blocks=[[s,e,'var(--sky)','Work'],[sl,wk,'var(--n2)','Sleep'],[nap,nap+20,'var(--n3)','Nap'],[s,sl-360,'var(--acc)','Caffeine OK']];
    plan=[[nap,'Pre-shift nap','A 20-minute nap (or 90 minutes before your first night) boosts alertness for the shift.'],[s,'Start work in bright light','Seek bright light for the first half of the shift. Caffeine early in the shift is fine.'],[sl-360,'Last caffeine','Stop caffeine about 6 hours before your main sleep.'],[(s+e)/2,'Light snack, not a heavy meal','Eating lightly at night is easier on digestion and alertness.'],[e,'Shift ends: dark glasses on','Wear sunglasses for the commute home to avoid morning light resetting your clock.'],[sl,'Main sleep','Blackout curtains, eye mask, earplugs, phone on do-not-disturb. Keep this time the same on work nights.'],[wk,'Wake up','Get light and activity now, and keep a regular "morning" routine.']]}
  else if(early){type='Early-morning shift';const wk=s-c-45,sl=wk-n;blocks=[[s,e,'var(--sky)','Work'],[sl,wk,'var(--n2)','Sleep'],[wk,sl-480+1440,'var(--acc)','Caffeine OK']];
    plan=[[wk,'Wake up','Turn on bright lights right away; get outdoor light on the way to work if it\'s light.'],[s,'Shift starts','Caffeine in the first part of the shift is fine.'],[e+60,'Optional short nap','If needed, 20 minutes in the early afternoon. No later than 3 pm.'],[sl-480,'Last caffeine','About 8 hours before your early bedtime.'],[sl-120,'Dim lights and wind down','Avoid bright light and screens in the evening so you can fall asleep early.'],[sl,'Bedtime','Early, but consistent. Blackout curtains help in summer.']]}
  else if(evening){type='Evening shift';const sl=e+c+60,wk=sl+n;blocks=[[s,e,'var(--sky)','Work'],[sl,wk,'var(--n2)','Sleep'],[wk,sl-480+1440,'var(--acc)','Caffeine OK']];
    plan=[[wk,'Wake up','Get light and movement. Sleeping in late is fine if it\'s consistent.'],[s,'Shift starts','Keep caffeine to the first half of the shift.'],[sl-480,'Last caffeine','About 8 hours before sleep.'],[e,'Shift ends','Dim lights at home and allow an hour to unwind before bed.'],[sl,'Bedtime','Same time every work night.']]}
  else{type='Day shift';const wk=s-c-75,sl=wk-n;blocks=[[s,e,'var(--sky)','Work'],[sl,wk,'var(--n2)','Sleep'],[wk,sl-480+1440,'var(--acc)','Caffeine OK']];
    plan=[[wk,'Wake up','Get outdoor light within an hour.'],[sl-480,'Last caffeine','About 8 hours before bed.'],[sl-60,'Wind down','Lights low, screens away.'],[sl,'Bedtime','Keep it consistent, weekends included.']]}
  const box=$('#sh24');let html='';const add=(a,b,col,lab)=>{a=((a%1440)+1440)%1440;let len=b-(b>=a?0:0);let dur=((b-a)%1440+1440)%1440||1440;const seg=(x,w)=>html+=`<i style="left:${x/1440*100}%;width:${w/1440*100}%;background:${col};${lab==='Caffeine OK'?'top:auto;height:8px;opacity:.9':''}${lab==='Nap'?';top:12px;bottom:12px':''}" title="${lab}"></i>`;if(a+dur<=1440)seg(a,dur);else{seg(a,1440-a);seg(0,a+dur-1440)}};
  blocks.filter(b=>b[3]!=='Caffeine OK').forEach(b=>add(...b));blocks.filter(b=>b[3]==='Caffeine OK').forEach(b=>add(...b));
  [0,360,720,1080].forEach(m=>html+=`<span style="left:${m/1440*100+ (m===0?2:0)}%">${fmt(m).replace(':00','')}</span>`);box.innerHTML=html;
  $('#shleg').innerHTML=`<span><strong>${type}</strong></span>`+[['var(--sky)','Work'],['var(--n2)','Main sleep'],['var(--n3)','Nap'],['var(--acc)','Caffeine OK']].filter(x=>blocks.some(b=>b[2]===x[0])).map(([c,l])=>`<span><i style="background:${c}"></i>${l}</span>`).join('');
  $('#shplan').innerHTML=plan.sort((a,b)=>(((a[0]-s+240)%1440+1440)%1440)-(((b[0]-s+240)%1440+1440)%1440)).map(([m,a,b])=>`<li><b>${fmt(m)}</b><div><strong>${esc(a)}</strong><div class="small">${esc(b)}</div></div></li>`).join('')}
['#shs','#she','#shc','#shn'].forEach(x=>{$(x).oninput=renderSH;$(x).onchange=renderSH});

/* ---------- gear ---------- */
$('#mtypes').innerHTML=C.mtypes.map(r=>`<tr>${r.map((c,i)=>`<td>${i?esc(c):'<b>'+esc(c)+'</b>'}</td>`).join('')}</tr>`).join('');
$('#ptypes').innerHTML=C.ptypes.map(r=>`<tr>${r.map((c,i)=>`<td>${i?esc(c):'<b>'+esc(c)+'</b>'}</td>`).join('')}</tr>`).join('');
$('#stypes').innerHTML=C.stypes.map(r=>`<tr>${r.map((c,i)=>`<td>${i?esc(c):'<b>'+esc(c)+'</b>'}</td>`).join('')}</tr>`).join('');
$('#gadg').innerHTML=C.gadgets.map(([t,ev,d])=>`<div class="card"><h3>${esc(t)}</h3><span class="pill" style="color:${/Strong|Good/.test(ev)?'var(--ok)':/Weak|Insufficient/.test(ev)?'var(--warn)':'var(--sky)'}">Evidence: ${esc(ev)}</span><p style="margin-top:10px">${esc(d)}</p></div>`).join('');
$('#buyl').innerHTML=C.buy.map(b=>`<li>${esc(b)}</li>`).join('');
$('#mfind').innerHTML=C.mfind.map((q,i)=>`<div class="q"><p>${esc(q[0])}</p><div class="opts">${q[1].map((o,j)=>`<label><input type="radio" name="mf${i}" value="${j}" ${j===0&&i<2?'checked':''}>${esc(o)}</label>`).join('')}</div></div>`).join('');
const mfR=()=>{const v=C.mfind.map((_,i)=>{const c=document.querySelector(`input[name="mf${i}"]:checked`);return c?+c.value:null});if(v.includes(null)){$('#mres').innerHTML=`<span class="mut">${v.filter(x=>x!==null).length} of ${v.length} answered.</span>`;return}
  const [pos,wt,hot,part,pain]=v;let firm=[4,6,7,5][pos];if(wt===0)firm--;if(wt===2)firm++;if(pain===0)firm=Math.max(firm,5);if(pain===1)firm=Math.min(firm,5);firm=Math.max(3,Math.min(8,firm));
  let type=pos===0||pain===1?(hot===0?'Hybrid with foam or latex comfort layers':'Memory foam or foam-topped hybrid'):pos===2?'Firm hybrid or innerspring':pos===3?'Latex or responsive hybrid':'Hybrid';if(wt===2)type='Hybrid with sturdy coils (look for thicker comfort layers)';if(hot===0&&!/latex|Hybrid/i.test(type))type+=', with a cooling cover';
  const notes=[];if(part===0)notes.push('Choose good motion isolation: foam or pocketed coils.');if(hot===0)notes.push('Look for latex, coils and breathable covers; avoid dense all-foam beds.');if(pain===0)notes.push('Medium-firm support with some contouring is linked to less lower back pain.');if(pain===1)notes.push('Softer comfort layers relieve shoulder and hip pressure.');if(wt===2)notes.push('Heavier sleepers feel beds as softer and wear them faster: choose a thicker, firmer model.');
  $('#mres').innerHTML=`<b class="big">${esc(type)}</b><div class="mut">Firmness about <b>${firm} out of 10</b> (${firm<=4?'soft to medium-soft':firm<=6?'medium to medium-firm':'firm'}).</div><ul class="clean small" style="margin-top:8px">${notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`};
$$('#mfind input').forEach(r=>r.onchange=mfR);

/* ---------- energy forecast ---------- */
const g=(t,m,s)=>Math.exp(-((t-m)**2)/(2*s*s));
const energy=(t,debt)=>{const k=Math.min(debt,4);let v=.5-.38*Math.exp(-t/(.7+.15*k))+.3*(1-.12*k)*g(t,3.2,1.6)-.2*(1+.2*k)*g(t,7.5,1.3)+.24*(1-.12*k)*g(t,11,1.8)-.55/(1+Math.exp(-(t-14.5)))-.05*k;return Math.max(.02,Math.min(1,v))};
const efig=$('#efig svg');
function drawE(){const s=efig,W=s.clientWidth,H=s.clientHeight;const w=toM($('#ew').value),slept=+$('#es').value||7,need=+$('#en').value||8,debt=Math.max(0,need-slept);eText(w,need,debt);if(!W)return;const L=10,R=10,T=26,B=30,span=18,x=t=>L+(W-L-R)*t/span,y=v=>T+(H-T-B)*(1-v);
  let pts=[];for(let t=0;t<=span;t+=.1)pts.push([x(t),y(energy(t,debt))]);const d='M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L');
  const bed=24-need;const zones=[[0,1.2+.2*Math.min(debt,4),'Groggy'],[2.4,4.5,'Peak'],[6.5,8.5,'Dip'],[9.5,12,'Peak'],[bed-1,bed,'Melatonin']];
  let out=zones.map(([a,b,l])=>`<rect x="${x(a)}" y="${T}" width="${x(b)-x(a)}" height="${H-T-B}" fill="${l==='Peak'?'var(--ok)':l==='Dip'||l==='Groggy'?'var(--warn)':'var(--sky)'}" opacity=".12"/><text x="${(x(a)+x(b))/2}" y="${T-8}" text-anchor="middle">${W<520&&l==='Melatonin'?'Bed':l}</text>`).join('');
  out+=`<path d="${d}L${x(span)},${y(0)}L${x(0)},${y(0)}Z" fill="var(--acc)" opacity=".18"/><path d="${d}" fill="none" stroke="var(--acc)" stroke-width="3"/>`;
  let nt=(now()-w+1440)%1440/60;if(nt<=span)out+=`<line x1="${x(nt)}" x2="${x(nt)}" y1="${T}" y2="${H-B}" stroke="var(--moon)" stroke-dasharray="3 4"/><circle cx="${x(nt)}" cy="${y(energy(nt,debt))}" r="6" fill="var(--moon)"/>`;
  const step=W<520?6:3;for(let t=0;t<=span;t+=step)out+=`<text x="${x(t)}" y="${H-8}" text-anchor="${t===0?'start':t>=span?'end':'middle'}">${fmt(w+t*60).replace(':00','')}</text>`;s.innerHTML=out}
function eText(w,need,debt){const bed=24-need;
  $('#etitle').textContent=debt>0?`With ${hm(debt*60)} of sleep debt, expect flatter peaks and a deeper afternoon dip`:'Fully rested: two clear peaks today';
  const T2=[[0,1.2+.2*Math.min(debt,4),'Grogginess fades','Get light and movement; hold off on hard decisions.'],[2.4,4.5,'Morning peak','Best for focused, analytical work.'],[6.5,8.5,'Afternoon dip','Good for routine tasks, a walk, or a 20-minute nap.'],[9.5,12,'Evening peak','A second wind: good for exercise and social time.'],[bed-2,bed-1,'Wind down','Dim the lights and put screens away.'],[bed-1,bed,'Melatonin window','Your easiest time to fall asleep. Bedtime about '+fmt(w+bed*60)+'.']];
  $('#etimes').innerHTML=T2.map(([a,b,l,d])=>`<div class="time" style="cursor:default"><b style="font-size:20px">${fmt(w+a*60)}–${fmt(w+b*60)}</b><strong>${l}</strong><br><span>${d}</span></div>`).join('')}
['#ew','#es','#en'].forEach(x=>$(x).oninput=drawE);
const ero=new ResizeObserver(drawE);ero.observe($('#efig'));

/* ---------- alarm, sunrise, sunset, night light ---------- */
const ov=$('#overlay');let actx=null,alarm=null,tick=null,ringT=null,sunsetT=null;
const ctx=()=>{if(!actx){const A=window.AudioContext||window.webkitAudioContext;if(A)actx=new A()}if(actx)actx.resume();return actx};
const note=(f,t0,dur,vol,type='sine')=>{const a=ctx();if(!a)return;const o=a.createOscillator(),g2=a.createGain();o.type=type;o.frequency.value=f;g2.gain.setValueAtTime(0,t0);g2.gain.linearRampToValueAtTime(vol,t0+.02);g2.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g2).connect(a.destination);o.start(t0);o.stop(t0+dur+.05)};
const playSound=(kind,vol)=>{const a=ctx();if(!a)return;const t=a.currentTime;if(kind==='chime')[523,659,784,988,784].forEach((f,i)=>note(f,t+i*.45,2.2,vol));
  else if(kind==='birds'){for(let i=0;i<6;i++){const o=a.createOscillator(),g2=a.createGain(),s0=t+i*.5+Math.random()*.3;o.frequency.setValueAtTime(2800+Math.random()*800,s0);o.frequency.exponentialRampToValueAtTime(4200+Math.random()*900,s0+.12);g2.gain.setValueAtTime(0,s0);g2.gain.linearRampToValueAtTime(vol*.6,s0+.02);g2.gain.exponentialRampToValueAtTime(.0001,s0+.18);o.connect(g2).connect(a.destination);o.start(s0);o.stop(s0+.2)}}
  else note(440,t,2.5,vol,'triangle')};
const ringAt=()=>{const L=toM($('#alo').value),A=toM($('#ala').value),W=+$('#alw').value;let a=A<=L?A+1440:A;let best=a,k=0;for(let c=1;c<9;c++){const m=L+15+c*90;if(m<=a&&m>=a-W){best=m;k=c}}return {m:best%1440,k}};
const alR=()=>{const {m,k}=ringAt();$('#alres').innerHTML=`<b class="big">${fmt(m)}</b><div class="mut">${k?`End of sleep cycle ${k}, inside your window.`:'No cycle ends inside your window, so the alarm rings at your wake-by time.'}${$('#alsun').checked?` Sunrise starts at ${fmt(m-20)}.`:''}</div>${alarm?`<div class="small" style="margin-top:6px;color:var(--ok)">Alarm set. Keep this tab open.</div>`:''}`};
['#alo','#ala','#alw','#alsun'].forEach(x=>{$(x).oninput=alR;$(x).onchange=alR});
const showOv=(bg,html,onclick)=>{ov.hidden=false;ov.style.background=bg;ov.innerHTML=html;ov.onclick=onclick||null;try{if(ov.requestFullscreen&&!document.fullscreenElement)ov.requestFullscreen().catch(()=>{})}catch(e){}};
const hideOv=()=>{ov.hidden=true;ov.innerHTML='';ov.onclick=null;try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}};
const target=m=>{const d=new Date();const t=new Date(d);t.setHours(Math.floor(m/60),m%60,0,0);if(t<=d)t.setDate(t.getDate()+1);return t};
$('#altest').onclick=()=>playSound($('#als').value,.25);
$('#algo').onclick=()=>{if(alarm){clearInterval(tick);clearInterval(ringT);alarm=null;$('#algo').textContent='Set alarm';hideOv();alR();return}ctx();const {m}=ringAt();alarm={t:target(m),sun:$('#alsun').checked,snd:$('#als').value,ringing:false};$('#algo').textContent='Cancel alarm';alR();tick=setInterval(checkAlarm,5000);checkAlarm()};
function checkAlarm(){if(!alarm)return;const left=(alarm.t-new Date())/60000;
  if(alarm.sun&&left<=20&&left>0){const p=1-left/20;showOv(`radial-gradient(circle at 50% 110%, rgba(255,214,150,${.3+.7*p}) 0%, rgba(255,140,80,${.2+.6*p}) ${25+45*p}%, rgba(20,10,20,${1-.6*p}) 100%)`,`<div class="ov"><div class="ovt">${fmt(now())}</div><p style="color:#fff3e0">Sunrise in progress · alarm at ${fmt(alarm.t.getHours()*60+alarm.t.getMinutes())}</p><button id="ovc" class="ghost" style="color:#fff3e0;border-color:#fff3e0">Cancel</button></div>`);$('#ovc').onclick=ev=>{ev.stopPropagation();$('#algo').click()}}
  if(left<=0&&!alarm.ringing){alarm.ringing=true;let vol=.08;playSound(alarm.snd,vol);ringT=setInterval(()=>{vol=Math.min(.6,vol*1.25);playSound(alarm.snd,vol)},6000);
    showOv('linear-gradient(#ffe7bf,#ffc38a)',`<div class="ov"><div class="ovt">${fmt(now())}</div><p>Good morning. Get some daylight and skip the snooze if you can.</p><div class="row" style="justify-content:center"><button id="ovup">I'm up</button><button id="ovsn" class="ghost" style="color:#1a1208;border-color:#1a1208">Snooze 9 min</button></div></div>`);
    $('#ovup').onclick=ev=>{ev.stopPropagation();clearInterval(ringT);clearInterval(tick);alarm=null;$('#algo').textContent='Set alarm';hideOv();alR()};
    $('#ovsn').onclick=ev=>{ev.stopPropagation();clearInterval(ringT);alarm.ringing=false;alarm.sun=false;alarm.t=new Date(Date.now()+9*60000);hideOv()}}}
$('#ssgo').onclick=()=>{const dur=+$('#ssd').value*60000,t0=Date.now();clearInterval(sunsetT);const step=()=>{const p=Math.min(1,(Date.now()-t0)/dur);const a=Math.round(255*(1-p)),c=`rgb(${a},${Math.round(a*.55)},${Math.round(a*.15)})`;ov.style.background=c;const tx=$('#ovt2');if(tx)tx.textContent=p>=1?'Goodnight':`Wind down · ${Math.ceil((dur-(Date.now()-t0))/60000)} min`;if(p>=1)clearInterval(sunsetT)};
  showOv('rgb(255,140,38)','<div class="ov"><p id="ovt2" style="color:#2a1400;font-size:20px;font-weight:800">Wind down</p><p class="small" style="color:#4a2a10">Tap anywhere to stop</p></div>',()=>{clearInterval(sunsetT);hideOv()});sunsetT=setInterval(step,2000);step()};
$('#nlgo').onclick=()=>{const b=+$('#nlb').value/100;showOv(`rgba(${Math.round(255*b)},0,0,1)`,'<p class="small" style="color:#000;opacity:.5">Tap to turn off</p>',hideOv)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden&&!(alarm&&alarm.ringing)){clearInterval(sunsetT);hideOv()}});

/* ---------- stretches ---------- */
const S=C.stretches;let sti=0,stLeft=S[0][2],stT=null;
$('#stlist').innerHTML=S.map(s=>`<li><strong>${esc(s[0])}</strong> <span class="small">${s[2]} s</span><br><span class="small">${esc(s[1])}</span></li>`).join('');
const stfig=$('#stfig svg');
function drawST(){const s=stfig,W=s.clientWidth,H=s.clientHeight;if(!W)return;const r=Math.min(W,H)/2-14,cx=W/2,cy=H/2,p=stLeft/S[sti][2],a=2*Math.PI*p,x2=cx+r*Math.sin(a),y2=cy-r*Math.cos(a);
  s.innerHTML=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line)" stroke-width="12"/>${p>0?`<path d="M${cx},${cy-r}A${r},${r} 0 ${p>.5?1:0} 1 ${p>=1?cx-.01:x2},${p>=1?cy-r:y2}" fill="none" stroke="var(--acc)" stroke-width="12" stroke-linecap="round"/>`:''}<text x="${cx}" y="${cy+14}" text-anchor="middle" style="font:700 44px Fraunces,Georgia,serif;fill:var(--moon)">${stLeft}</text><text x="${cx}" y="${cy+40}" text-anchor="middle">seconds</text>`}
const showST=()=>{$('#stname').textContent=S[sti][0];$('#stdesc').textContent=S[sti][1];$('#stnext').textContent=sti<S.length-1?'Next: '+S[sti+1][0]:'Last stretch';$$('#stlist li').forEach((l,i)=>l.style.color=i===sti?'var(--moon)':'');drawST()};
const say=async txt=>{const t=await tts();if(t)try{await t.speak(txt,{voice:'airy',rate:.9})}catch(e){}};
const goST=i=>{sti=i;stLeft=S[i][2];showST();if(stT)say(S[i][0]+'. '+S[i][1])};
$('#stgo').onclick=()=>{if(stT){clearInterval(stT);stT=null;$('#stgo').textContent='Resume';return}$('#stgo').textContent='Pause';stT=setInterval(()=>{stLeft--;if(stLeft<=0){if(sti<S.length-1){playSound('chime',.08);goST(sti+1)}else{clearInterval(stT);stT=null;$('#stgo').textContent='Start again';$('#stname').textContent='Routine complete';$('#stdesc').textContent='Slip into bed and let your body stay heavy and loose. Goodnight.';sti=0;stLeft=S[0][2];return}}drawST()},1000);say(S[sti][0]+'. '+S[sti][1])};
$('#stskip').onclick=()=>goST((sti+1)%S.length);
const stro=new ResizeObserver(drawST);stro.observe($('#stfig'));

/* ---------- sound presets ---------- */
const PR=[['Rainy night',{rain:60,thunder:30,brown:20}],['Ocean sleep',{ocean:70,wind:15}],['Cabin fire',{fire:60,crickets:25,wind:15}],['Summer night',{crickets:45,stream:35}],['Deep brown',{brown:65}]];
const applyMix=m=>{$$('#mix input').forEach(r=>{const v=m[r.dataset.k]||0;const was=+r.value;r.value=v;if(v>0||was>0)r.dispatchEvent(new Event('input'))})};
function renderPR(){const mine=store.get('presets',[]);$('#presets').innerHTML='';[...PR,...mine.map(p=>[p.n,p.m,true])].forEach(([n,m,own])=>{const b=el('button',{className:'ghost sm',textContent:n,type:'button'});b.onclick=()=>applyMix(m);$('#presets').append(b)});
  const sv=el('button',{className:'sm',textContent:'Save my mix',type:'button'});sv.onclick=()=>{const m={};$$('#mix input').forEach(r=>{if(+r.value>0)m[r.dataset.k]=+r.value});if(!Object.keys(m).length){$('#smsg').textContent='Move some sliders first, then save.';return}const L=store.get('presets',[]);L.push({n:'My mix '+(L.length+1),m});store.set('presets',L.slice(-6));renderPR();$('#smsg').textContent='Mix saved.'};$('#presets').append(sv)}
$('#smsg').textContent+=' Binaural hum needs headphones; evidence that it improves sleep is limited.';

/* ---------- community ---------- */
$('#cm_cat').innerHTML=C.cmcats.map(c=>`<option>${esc(c)}</option>`).join('');$('#cmfilter').innerHTML='<option value="">All topics</option>'+C.cmcats.map(c=>`<option>${esc(c)}</option>`).join('');
$('#cm_name').value=store.get('cmname','');
let posts=[],cmUnsub=null,isOwner=false;
function renderCM(){const f=$('#cmfilter').value,box=$('#cmlist');const L=posts.filter(p=>!f||p.cat===f).sort((a,b)=>b.ts-a.ts).slice(0,100);box.innerHTML='';if(!L.length){box.append(el('p',{className:'mut',textContent:posts.length?'No posts in this topic yet.':'No posts yet. Be the first to share what helps you sleep.'}));return}
  L.forEach(p=>{const head=el('div',{className:'row'},[el('strong',{textContent:p.name||'Member'}),el('span',{className:'pill',textContent:p.cat}),el('span',{className:'small',textContent:new Date(p.ts).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})})]);head.style.alignItems='center';
    if(p.uid===SC.uid||isOwner){const x=el('button',{className:'x',textContent:'×',title:'Delete post'});x.setAttribute('aria-label','Delete post');x.style.marginLeft='auto';x.onclick=()=>delPost(p);head.append(x)}
    box.append(el('div',{className:'post'},[head,el('p',{textContent:p.text})]))})}
$('#cmfilter').onchange=renderCM;
async function startCommunity(){const db=SC.db;if(!db){$('#cmlist').innerHTML='<p class="mut">Sign in to Claude to read and share community tips.</p>';return}
  try{isOwner=!!(SC.user.isOwner&&await SC.user.isOwner())}catch(e){}
  const tm=setTimeout(()=>{if(!posts.length)$('#cmlist').innerHTML='<p class="mut">Community posts can\'t be reached right now.</p>'},10000);
  cmUnsub=db.collection('community').onSnapshot(s=>{clearTimeout(tm);posts=[];s.docs.forEach(d=>{const v=d.data()||{};(Array.isArray(v.posts)?v.posts:[]).forEach(p=>{if(p&&typeof p.text==='string')posts.push({uid:d.id,name:String(v.name||'Member').slice(0,40),cat:String(p.cat||''),text:String(p.text).slice(0,500),ts:+p.ts||0,id:String(p.id||'')})})});renderCM()},e=>{clearTimeout(tm);$('#cmlist').innerHTML='<p class="mut">Community posts aren\'t available right now.</p>'})}
cap('db').then(d=>{if(!d)$('#cmlist').innerHTML='<p class="mut">Sign in to Claude to read and share community tips.</p>'});
let cmBusy=false;
$('#cmf').onsubmit=async ev=>{ev.preventDefault();const text=$('#cm_text').value.trim(),name=$('#cm_name').value.trim();if(!SC.db||!SC.uid){$('#cmmsg').textContent='Sign in to Claude to post.';return}if(!text||!name){$('#cmmsg').textContent='Add a display name and your tip.';return}if(cmBusy)return;cmBusy=true;$('#cmgo').disabled=true;
  store.set('cmname',name);try{const ref=SC.db.doc('community/'+SC.uid);const s=await ref.get();const cur=s.exists&&Array.isArray(s.data().posts)?s.data().posts:[];const np=[...cur,{id:String(Date.now()),cat:$('#cm_cat').value,text:text.slice(0,500),ts:Date.now()}].slice(-30);await ref.set({name:name.slice(0,40),posts:np});$('#cm_text').value='';$('#cmmsg').textContent='Posted. Thank you!'}
  catch(e){$('#cmmsg').textContent=e&&e.code==='invalid_argument'?'Your access level doesn\'t allow posting here.':e&&e.code==='quota_exceeded'?'The community board is full right now.':'Couldn\'t post just now. Please try again.'}cmBusy=false;$('#cmgo').disabled=false};
async function delPost(p){try{const ref=SC.db.doc('community/'+p.uid);const s=await ref.get();if(!s.exists)return;const d=s.data();await ref.set({name:d.name,posts:(d.posts||[]).filter(x=>String(x.id)!==p.id)})}catch(e){$('#cmmsg').textContent='Couldn\'t delete that post.'}}

/* ---------- search index additions ---------- */
SC.idxAdd([...C.articles.map(a=>({t:a.t,s:a.s+' '+a.c,v:'articles'})),...C.stories.map(s=>({t:s.t,s:(s.k==='Meditation'?'meditation guided':'sleep story bedtime')+' '+s.b[0],v:'stories'})),...C.dreams.map(d=>({t:d[0],s:d[1],v:'dreams'})),...C.gadgets.map(g=>({t:g[0],s:g[2],v:'gear'})),...C.mtypes.map(m=>({t:m[0]+' mattress',s:m[2],v:'gear'})),
  {t:'AI sleep coach',s:'ask question chat personal plan AI',v:'coach'},{t:'Personal sleep plan',s:'plan coach schedule AI',v:'coach'},{t:'Dream journal',s:'dreams journal lucid nightmares',v:'dreams'},{t:'Baby nap planner',s:'baby nap wake windows infant schedule',v:'kids'},{t:'Kids bedtime routine chart',s:'children bedtime chart stars routine',v:'kids'},{t:'Safe sleep for babies',s:'SIDS back to sleep crib',v:'kids'},{t:'Sleep statistics',s:'numbers facts data how many',v:'stats'},{t:'30-day sleep reset',s:'challenge habits daily steps',v:'challenge'},{t:'Shift work planner',s:'night shift nurse schedule',v:'shift'},{t:'Mattress finder',s:'mattress quiz buy firmness',v:'gear'},{t:'Energy forecast',s:'energy peak dip circadian productivity',v:'energy'},{t:'Smart wake alarm and sunrise',s:'alarm wake sunrise light cycle',v:'alarm'},{t:'Sunset and night light',s:'red light night light dim',v:'alarm'},{t:'Bedtime stretches',s:'yoga stretch routine',v:'stretch'},{t:'Community tips',s:'forum community share tips',v:'community'},{t:'About SleepClinic',s:'privacy sources data',v:'about'}]);
SC.pick=(v,t)=>{if(v==='articles'){const i=C.articles.findIndex(a=>a.t===t);if(i>=0)openA(i)}if(v==='stories'){const i=C.stories.findIndex(s=>s.t===t);if(i>=0)openS(i)}};

/* ---------- routing hooks + boot ---------- */
SC.hooks.push(id=>{if(id!=='stories'&&id!=='articles')stopReading();if(id==='home')renderTonight();if(id==='energy')drawE();if(id==='stretch')drawST();if(id==='diary')renderDX()});
SC.reloads.push(()=>{dreams=store.get('dreams',[]);renderDJ();ch=store.get('chal',ch);renderCH();kc=store.get('kchart',kc);renderKC();renderPR();renderTonight();renderDX();const p=store.get('plan','');if(p){$('#planout').hidden=false;$('#planout').textContent=p}});
Object.assign(SC,{renderS,readAloud,stopReading,applyMix,cap,esc,el,showOv,hideOv,openA,renderA,renderDX,renderTonight,report,csv,bundle,playSound,SYNC});
drawE();renderTonight();renderDX();renderA();renderS();renderDJ();renderK();renderKC();renderCH();renderSH();mfR();alR();showST();renderPR();
}
