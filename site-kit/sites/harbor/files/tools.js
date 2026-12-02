/* Harbor feature module. */
{
const {S,$,esc,today,addDays,daysBetween,fmtDate,uid} = H;
const now = () => new Date().toISOString();

/* ---------- COACHING ---------- */
H.views.coaching = {title:'Coaching', render(){
 return `<h1>Coaching</h1><p class="lead">Guided programs built on proven therapy techniques, plus goal coaching with an AI coach. Do one day at a time, at your own pace.</p>
 <div class="grid">${PROGRAMS.map(p=>{const st=S.programs[p.id]; const d=st?(st.done||[]).length:0; return `<a class="card" href="#program-${p.id}"><span class="kind">${esc(p.t)} · ${p.len} days</span><h3>${esc(p.n)}</h3><p>${esc(p.d)}</p>${st?`<div class="bar" style="margin-top:12px"><i style="width:${Math.round(d/p.len*100)}%"></i></div><p class="small" style="margin-top:6px">${d} of ${p.len} days done</p>`:''}</a>`}).join('')}</div>
 <div class="section band-sea"><h2>Goals and coaching</h2><p>Turn intentions into small, specific steps. Track progress and check in with your AI coach.</p><a class="btn" style="background:light-dark(#fff,#06141a);color:var(--sea);border-color:transparent" href="#goals">Open my goals</a></div>`;}};
H.views.program = {title:a=>(PROGRAMS.find(p=>p.id===a)||{}).n||'Program', render(id){
 const p=PROGRAMS.find(x=>x.id===id); if(!p) return H.empty('Program not found.','coaching','All programs');
 const st=S.programs[id]; const done=st?st.done||[]:[]; const next=p.days.findIndex((_,i)=>!done.includes(i));
 return `<p class="small"><a href="#coaching">Coaching</a></p><h1>${esc(p.n)}</h1><p class="lead">${esc(p.d)}</p>
 ${st?`<div class="bar" style="margin:6px 0 4px"><i style="width:${Math.round(done.length/p.len*100)}%"></i></div><p class="small muted">${done.length} of ${p.len} days complete${done.length===p.len?' — well done.':''}</p>`:`<button class="btn" data-act="progStart" data-id="${id}">Start this program</button>`}
 <div class="section">${p.days.map(([t,learn,todo,tool],i)=>{const isDone=done.includes(i);return `<div class="card" style="margin-bottom:12px;${i===next&&st?'border-color:var(--sea);border-width:2px':''}"><span class="kind">Day ${i+1}${isDone?' · done':i===next&&st?' · up next':''}</span><h3>${esc(t)}</h3><p style="color:var(--ink)">${esc(learn)}</p><p><strong>Today’s practice:</strong> ${esc(todo)}</p>
 <div class="row" style="margin-top:10px">${tool?`<a class="btn ghost sm" href="#${TOOLS[tool]?'tool-'+tool:tool}">Open ${esc(TOOLS[tool]?TOOLS[tool].n.toLowerCase():tool==='care'?'find care':tool)}</a>`:''}${st?`<button class="btn sm" data-act="progDay" data-id="${id}" data-i="${i}">${isDone?'Mark not done':'Mark done'}</button>`:''}<button class="btn ghost sm" data-act="askAI" data-q="${esc(`I'm on day ${i+1} of the ${p.n} program: "${t}". ${learn} The practice is: ${todo} Can you coach me through it?`)}">Coach me</button></div></div>`}).join('')}</div>
 ${st?`<button class="btn ghost sm" data-act="progReset" data-id="${id}">Restart program</button>`:''}`;}};
H.acts.progStart = el => { S.programs[el.dataset.id]={start:today(),done:[]}; H.save('programs'); H.render(); };
H.acts.progDay = el => { const st=S.programs[el.dataset.id]; const i=+el.dataset.i; const k=st.done.indexOf(i); k>=0?st.done.splice(k,1):st.done.push(i); H.save('programs'); H.render(); if(k<0) H.toast('Day complete'); };
H.acts.progReset = async el => { if(await H.confirm('Restart this program? Your day checkmarks will be cleared.','Restart')){ delete S.programs[el.dataset.id]; H.save('programs'); H.render(); } };

H.views.goals = {title:'Goals', render(){
 return `<p class="small"><a href="#coaching">Coaching</a></p><h1>Goals</h1><p class="lead">Small, specific, and connected to what matters. Your AI coach can help break a goal into steps.</p>
 <form class="card" data-submit="goalAdd"><h3>New goal</h3><label>What do you want to work toward?</label><input name="t" required placeholder="e.g. Walk three times a week">
 <div class="grid two"><div><label>Why it matters to you</label><input name="why" placeholder="Connect it to a value"></div><div><label>Target date</label><input type="date" name="due"></div></div>
 <label>How you’ll measure it</label><input name="measure" placeholder="e.g. 3 walks logged per week"><button class="btn" style="margin-top:12px">Add goal</button></form>
 <div class="section">${S.goals.length?S.goals.map((g,i)=>`<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><h3>${esc(g.t)}${g.done?' · achieved':''}</h3><span class="small muted">${g.due?'By '+fmtDate(g.due):''}</span></div>
 ${g.why?`<p><strong>Why:</strong> ${esc(g.why)}</p>`:''}${g.measure?`<p><strong>Measure:</strong> ${esc(g.measure)}</p>`:''}
 <label for="gp${i}">Progress: <span id="gpl${i}">${g.progress||0}</span>%</label><input type="range" id="gp${i}" min="0" max="100" step="5" value="${g.progress||0}" data-change="goalProg" data-i="${i}" style="padding:0">
 ${(g.steps||[]).length?`<ul class="clean" style="margin-top:10px">${g.steps.map((s,j)=>`<li><label style="display:flex;gap:8px;align-items:center;font-weight:400;margin:4px 0"><input type="checkbox" style="width:auto;min-height:0" data-change="goalStep" data-i="${i}" data-j="${j}" ${s.d?'checked':''}><span class="${s.d?'step-done':''}">${esc(s.t)}</span></label></li>`).join('')}</ul>`:''}
 <form class="row" data-submit="goalStepAdd" data-i="${i}" style="margin-top:8px"><input name="s" placeholder="Add a step" style="flex:1 1 200px"><button class="btn ghost sm">Add step</button></form>
 <div class="row" style="margin-top:10px"><button class="btn sm" data-act="goalAI" data-i="${i}">AI coach: suggest steps</button><button class="btn ghost sm" data-act="goalCheck" data-i="${i}">Coaching check-in</button><button class="btn ghost sm" data-act="goalDone" data-i="${i}">${g.done?'Reopen':'Mark achieved'}</button><button class="btn ghost sm" data-act="goalDel" data-i="${i}">Delete</button></div><div class="ai-out" id="gai${i}"></div></div>`).join(''):'<p class="muted">No goals yet. Start with something small enough that you’re confident you can do it.</p>'}</div>`;}};
H.acts.goalAdd = f => { const o=Object.fromEntries(new FormData(f)); S.goals.push({id:uid(),...o,progress:0,steps:[],created:today()}); H.save('goals'); H.render(); };
H.changes.goalProg = el => { S.goals[+el.dataset.i].progress=+el.value; $('#gpl'+el.dataset.i).textContent=el.value; H.save('goals'); };
H.changes.goalStep = el => { S.goals[+el.dataset.i].steps[+el.dataset.j].d=el.checked; H.save('goals'); el.nextElementSibling.classList.toggle('step-done',el.checked); };
H.acts.goalStepAdd = f => { const v=new FormData(f).get('s').trim(); if(!v) return; S.goals[+f.dataset.i].steps.push({t:v,d:false}); H.save('goals'); H.render(); };
H.acts.goalDone = el => { const g=S.goals[+el.dataset.i]; g.done=!g.done; if(g.done) g.progress=100; H.save('goals'); H.render(); };
H.acts.goalDel = async el => { if(await H.confirm('Delete this goal?','Delete')){ S.goals.splice(+el.dataset.i,1); H.save('goals'); H.render(); } };
H.acts.goalAI = el => { const i=+el.dataset.i, g=S.goals[i];
 H.aiInto($('#gai'+i),`${H.SAFETY}\n\nAct as a supportive coach. Break this goal into 4–6 small, specific SMART steps, one per line starting with "- ". Then one sentence about a likely obstacle and an if-then plan.\nGoal: ${g.t}\nWhy: ${g.why||'-'}\nMeasure: ${g.measure||'-'}\nTarget date: ${g.due||'-'}`,{btn:el,done:txt=>{const steps=txt.split('\n').filter(l=>/^\s*[-•]/.test(l)).map(l=>l.replace(/^\s*[-•]\s*/,'').trim()).filter(Boolean).slice(0,6);
  if(steps.length){const out=$('#gai'+i); const b=document.createElement('button'); b.className='btn sm'; b.style.marginTop='10px'; b.textContent='Add these steps'; b.onclick=()=>{g.steps.push(...steps.map(t=>({t,d:false}))); H.save('goals'); H.render();}; out.after(b);}}}); };
H.acts.goalCheck = el => { const i=+el.dataset.i, g=S.goals[i];
 H.aiInto($('#gai'+i),`${H.SAFETY}\n\nYou're a warm coach doing a brief check-in on this goal. Progress ${g.progress||0}%. Steps: ${(g.steps||[]).map(s=>(s.d?'[done] ':'[todo] ')+s.t).join('; ')||'none yet'}. Goal: ${g.t}. Why: ${g.why||'-'}. In under 130 words: acknowledge progress, normalize setbacks, suggest the single next step, and ask one reflective question.`,{btn:el}); };

/* ---------- TOOLS ---------- */
const EMOS=H.EMOS=['Calm','Happy','Grateful','Hopeful','Proud','Content','Excited','Tired','Anxious','Stressed','Sad','Lonely','Angry','Irritable','Overwhelmed','Numb','Ashamed','Guilty','Afraid','Frustrated'];
const ACTS=H.ACTS=['Exercise','Outdoors','Friends','Family','Partner','Work','Study','Good sleep','Poor sleep','Healthy meal','Alcohol','Caffeine','Meditation','Therapy','Medication taken','Hobby','Screen time','Chores','Rest','Social media'];
const chips = (list,sel,name) => `<div class="chips" data-name="${name}">${list.map(x=>`<button type="button" class="chip" data-act="chip" data-v="${esc(x)}" aria-pressed="${sel.includes(x)}">${esc(x)}</button>`).join('')}</div>`;
const picked = (root,name) => [...root.querySelectorAll(`[data-name="${name}"] [aria-pressed="true"]`)].map(b=>b.dataset.v);
const del = (key,i) => { S[key].splice(i,1); H.save(key); H.render(); };
H.acts.del = async el => { if(await H.confirm('Delete this entry?','Delete')) del(el.dataset.k,+el.dataset.i); };
const delBtn = (k,i) => `<button class="btn ghost sm" data-act="del" data-k="${k}" data-i="${i}">Delete</button>`;

const TOOLS = H.TOOLS = {
 mood:{n:'Mood tracker',cat:'Track',d:'Log mood, emotions and what you did; see patterns.',render(){
  const list=[...S.moods].reverse().slice(0,30);
  return `<form class="card" data-submit="moodAdd" id="moodForm"><h3>How are you feeling?</h3><div class="faces">${[1,2,3,4,5].map(v=>`<button type="button" class="face" data-act="pick" data-v="${v}" aria-pressed="${v===3}">${H.face(v)}${H.MOODS[v-1][0]}</button>`).join('')}</div>
  <label>Emotions</label>${chips(EMOS,[],'emo')}<label>What have you been doing?</label>${chips(ACTS,[],'act')}
  <label for="mNote">Note</label><textarea id="mNote" name="note" placeholder="Anything you want to remember about today"></textarea><button class="btn" style="margin-top:12px">Save check-in</button></form>
  <div class="section"><div class="row" style="justify-content:space-between"><h2>Recent</h2><a href="#insights">See insights</a></div>${list.length?list.map(m=>`<div class="list-item"><div class="row" style="align-items:flex-start;flex-wrap:nowrap">${H.face(m.v,34)}<div><strong>${H.MOODS[m.v-1][0]}</strong> <span class="small muted">${fmtDate(m.d)}</span><div class="small">${esc([...(m.emo||[]),...(m.act||[])].join(' · '))}</div>${m.note?`<div class="small muted">${esc(m.note)}</div>`:''}</div></div>${delBtn('moods',S.moods.indexOf(m))}</div>`).join(''):'<p class="muted">No check-ins yet.</p>'}</div>`;}},
 journal:{n:'Journal',cat:'Reflect',d:'Free writing, prompts, gratitude, and gentle AI reflection.',render(){
  const pr=PROMPTS[Math.floor(Math.random()*PROMPTS.length)];
  return `<form class="card" data-submit="jAdd"><div class="row" style="justify-content:space-between"><h3>New entry</h3><button type="button" class="btn ghost sm" data-act="jPrompt">New prompt</button></div>
  <p class="muted" id="jPromptTxt">${esc(pr)}</p><div class="chips" style="margin-bottom:8px"><button type="button" class="chip" data-act="jType" data-t="Gratitude: three good things today and why…">Gratitude</button><button type="button" class="chip" data-act="jType" data-t="Brain dump: everything on my mind right now…">Brain dump</button><button type="button" class="chip" data-act="jType" data-t="Letter to myself, from a compassionate friend…">Self-compassion letter</button><button type="button" class="chip" data-act="jType" data-t="What happened, how I felt, what I learned…">Expressive writing</button></div>
  <input name="title" placeholder="Title (optional)" style="margin-bottom:8px"><textarea name="text" id="jText" style="min-height:200px" placeholder="Write freely. No one else sees this."></textarea>${H.mic('jText')}
  <div class="row" style="margin-top:10px"><button class="btn">Save entry</button><button type="button" class="btn ghost" data-act="jReflect">Reflect with AI</button></div><div class="ai-out" id="jOut"></div></form>
  <div class="section"><h2>Entries</h2><input type="search" id="jSearch" placeholder="Search your journal" aria-label="Search journal" style="margin-bottom:10px"><div id="jList"></div></div>`;},
  mount(){ const draw=()=>{const q=($('#jSearch').value||'').toLowerCase(); const l=[...S.journal].reverse().filter(j=>!q||(j.title+' '+j.text).toLowerCase().includes(q));
   $('#jList').innerHTML=l.length?l.map(j=>`<details class="card" style="margin-bottom:10px"><summary style="cursor:pointer"><strong>${esc(j.title||'Untitled')}</strong> <span class="small muted">${fmtDate(j.ts.slice(0,10))}</span></summary><p style="white-space:pre-wrap;margin-top:10px">${esc(j.text)}</p>${j.ai?`<div class="ai-out">${esc(j.ai)}</div>`:''}<div class="row" style="margin-top:8px">${delBtn('journal',S.journal.indexOf(j))}</div></details>`).join(''):'<p class="muted">No entries yet.</p>';};
   $('#jSearch').addEventListener('input',draw); draw(); }},
 thoughts:{n:'Thought record',cat:'CBT',d:'Catch, check and change unhelpful thoughts.',render(){
  return `<form class="card" data-submit="tAdd"><h3>Thought record</h3><p class="muted">Work through a moment that upset you. There are no wrong answers.</p>
  <label>1. Situation — what happened? Where, when, who?</label><textarea name="sit" required></textarea>
  <label>2. Emotions — and how strong (0–100)?</label><input name="emo" placeholder="e.g. anxious 80, ashamed 50">
  <label>3. Automatic thought — what went through your mind?</label><textarea name="thought" id="tThought" required></textarea>
  <label>4. Thinking traps you notice</label>${chips(DISTORTIONS.map(d=>d[0]),[],'dist')}<details class="small" style="margin-top:6px"><summary>What do these mean?</summary><ul class="clean">${DISTORTIONS.map(([a,b])=>`<li><strong>${a}:</strong> ${b}</li>`).join('')}</ul></details>
  <label>5. Evidence for the thought</label><textarea name="for"></textarea><label>6. Evidence against it</label><textarea name="against"></textarea>
  <label>7. Balanced thought</label><textarea name="bal" id="tBal"></textarea><button type="button" class="btn ghost sm" style="margin-top:8px" data-act="tAI">Help me find a balanced thought</button><div class="ai-out" id="tOut"></div>
  <label>8. Emotions now (0–100)</label><input name="after" placeholder="e.g. anxious 40"><button class="btn" style="margin-top:12px">Save thought record</button></form>
  <div class="section"><h2>Past records</h2>${S.thoughts.length?[...S.thoughts].reverse().map(t=>`<details class="card" style="margin-bottom:10px"><summary style="cursor:pointer"><strong>${esc(t.thought.slice(0,80))}</strong> <span class="small muted">${fmtDate(t.ts.slice(0,10))}</span></summary><p><strong>Situation:</strong> ${esc(t.sit)}</p><p><strong>Emotions:</strong> ${esc(t.emo)} → ${esc(t.after)}</p><p><strong>Traps:</strong> ${esc((t.dist||[]).join(', '))}</p><p><strong>Balanced thought:</strong> ${esc(t.bal)}</p>${delBtn('thoughts',S.thoughts.indexOf(t))}</details>`).join(''):'<p class="muted">Your records will appear here.</p>'}</div>`;}},
 breathe:{n:'Breathing',cat:'Calm',d:'Paced breathing patterns with a visual guide.',render(){
  return `<div class="card"><div class="chips" id="bPat">${BREATHS.map((b,i)=>`<button class="chip" data-act="bPick" data-i="${i}" aria-pressed="${i===0}">${esc(b[0])}</button>`).join('')}</div><p class="muted" id="bDesc" style="margin-top:10px">${esc(BREATHS[0][1])}</p>
  <div class="breather"><div class="orb" id="orb"></div><div class="orbtxt" id="orbTxt">Ready</div></div>
  <div class="row" style="justify-content:center"><button class="btn" data-act="bStart" id="bBtn">Start</button><select id="bMin" aria-label="Duration" style="width:auto"><option value="1">1 min</option><option value="3" selected>3 min</option><option value="5">5 min</option><option value="10">10 min</option></select></div><p class="small muted" style="text-align:center;margin-top:10px" id="bLeft"></p></div>
  <p class="small muted section">If you feel lightheaded, return to normal breathing. People with respiratory or heart conditions should check with a doctor before breath-holding patterns.</p>`;},
  mount(){ bState.i=0; H.cleanup=()=>bStop(); }},
 grounding:{n:'5-4-3-2-1 grounding',cat:'Calm',d:'Reconnect with the present through your senses.',render(){
  return `<div class="card" id="gr"><p class="lead">Take a slow breath. Look around and notice:</p>${[[5,'things you can see'],[4,'things you can touch'],[3,'things you can hear'],[2,'things you can smell'],[1,'thing you can taste']].map(([n,t],k)=>`<div class="q"><strong>${n} ${t}</strong><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin-top:8px">${Array.from({length:n},(_,i)=>`<input aria-label="${t} ${i+1}" data-change="grStep">`).join('')}</div></div>`).join('')}
  <p class="small muted" id="grMsg" style="margin-top:12px">Type or just notice each one silently.</p></div>
  <div class="grid two section"><div class="card"><h3>Other grounding ideas</h3><ul class="clean"><li>Press your feet into the floor and notice the pressure.</li><li>Hold something cool or textured and describe it.</li><li>Name the date, where you are, and what you can see.</li><li>Count backwards from 100 by 7s.</li><li>Name an animal or city for each letter of the alphabet.</li></ul></div><div class="card"><h3>Still overwhelmed?</h3><p>Try paced breathing, or reach out to someone.</p><div class="row" style="margin-top:10px"><a class="btn sm" href="#tool-breathe">Breathing</a><a class="btn ghost sm" href="#crisis">Crisis lines</a></div></div></div>`;}},
 meditate:{n:'Meditation',cat:'Calm',d:'Timer with bells, plus guided scripts you can read or hear.',render(){
  return `<div class="grid two"><div class="card" style="text-align:center"><h3>Timer</h3><div style="font:600 clamp(48px,9vw,72px)/1 var(--fhead);margin:20px 0" id="mTime">05:00</div>
  <div class="chips" style="justify-content:center">${[1,3,5,10,15,20,30].map(m=>`<button class="chip" data-act="mSet" data-m="${m}" aria-pressed="${m===5}">${m} min</button>`).join('')}</div>
  <label style="display:flex;gap:8px;justify-content:center;font-weight:500"><input type="checkbox" id="mInt" style="width:auto;min-height:0"> Gentle bell every minute</label>
  <div class="row" style="justify-content:center;margin-top:10px"><button class="btn" data-act="mGo" id="mBtn">Begin</button></div></div>
  <div class="card"><h3>Guided practices</h3>${SCRIPTS.map((s,i)=>`<details style="margin:10px 0"><summary style="cursor:pointer;font-weight:600">${esc(s[0])} · ${esc(s[1])}</summary><p id="scr${i}" style="white-space:pre-wrap;margin-top:8px">${esc(s[2])}</p><button class="btn ghost sm" data-act="speak" data-src="scr${i}">Read aloud</button></details>`).join('')}</div></div>`;},
  mount(){ mState.sec=300; H.cleanup=()=>mStop(); }},
 pmr:{n:'Muscle relaxation',cat:'Calm',d:'Progressive muscle relaxation, step by step.',render(){
  return `<div class="card"><p class="lead">Tense each area for about 5 seconds, then release for 10 and notice the difference.</p><div style="font:600 28px/1.2 var(--fhead);margin:18px 0" id="pStep">Find a comfortable position.</div><div class="bar"><i id="pBar" style="width:0%"></i></div>
  <div class="row" style="margin-top:14px"><button class="btn" data-act="pGo" id="pBtn">Start guided session</button></div>
  <ol class="small muted" style="margin-top:16px">${PMR.map(p=>`<li>${esc(p)}</li>`).join('')}</ol></div><p class="small muted section">Skip any area that’s injured or painful.</p>`;},
  mount(){ H.cleanup=()=>{clearTimeout(pState.t)}; }},
 sleep:{n:'Sleep diary',cat:'Track',d:'CBT-I style diary with sleep efficiency.',render(){
  const l=[...S.sleep].reverse().slice(0,21);
  return `<form class="card" data-submit="sAdd"><h3>Last night</h3><div class="grid two"><div><label>Morning of</label><input type="date" name="d" value="${today()}" required></div><div><label>Got into bed</label><input type="time" name="bed" value="23:00" required></div>
  <div><label>Minutes to fall asleep (estimate)</label><input type="number" name="lat" min="0" max="600" value="20"></div><div><label>Minutes awake during the night</label><input type="number" name="waso" min="0" max="600" value="0"></div>
  <div><label>Final wake-up</label><input type="time" name="wake" value="07:00" required></div><div><label>Got out of bed</label><input type="time" name="out" value="07:15"></div></div>
  <label>Sleep quality</label><div class="chips" data-name="q">${['Very poor','Poor','Fair','Good','Very good'].map((x,i)=>`<button type="button" class="chip" data-act="pick" data-v="${i+1}" aria-pressed="${i===2}">${x}</button>`).join('')}</div>
  <label>Notes (caffeine, alcohol, naps, stress)</label><input name="note"><button class="btn" style="margin-top:12px">Save night</button></form>
  <div class="section card"><h3>Recent nights</h3>${l.length?`<table class="stack"><thead><tr><th>Date</th><th>In bed</th><th class="n">Asleep</th><th class="n">Efficiency</th><th>Quality</th><th></th></tr></thead><tbody>${l.map(s=>`<tr><td>${fmtDate(s.d)}</td><td>${esc(s.bed)}–${esc(s.out||s.wake)}</td><td class="n">${s.hours} h</td><td class="n">${s.eff}%</td><td>${['','Very poor','Poor','Fair','Good','Very good'][s.q]||''}</td><td>${delBtn('sleep',S.sleep.indexOf(s))}</td></tr>`).join('')}</tbody></table><p class="small muted" style="margin-top:8px">Sleep efficiency is time asleep divided by time in bed. Around 85% or more is typical of good sleep. CBT-I sometimes narrows time in bed to raise it — ideally with a clinician’s guidance.</p>`:'<p class="muted">Log a few nights to see your pattern.</p>'}</div>`;}},
 habits:{n:'Habit tracker',cat:'Track',d:'Small daily habits that support wellbeing.',render(){
  const days=[...Array(7)].map((_,i)=>addDays(today(),i-6)); const L=S.habits.list;
  const streak=id=>{let n=0,d=today(); if(!(S.habits.log[d]||[]).includes(id)) d=addDays(d,-1); while((S.habits.log[d]||[]).includes(id)){n++; d=addDays(d,-1);} return n;};
  return `<div class="card">${L.length?`<div class="habit-grid"><span></span>${days.map(d=>`<span class="small muted" style="text-align:center">${new Date(d+'T12:00').toLocaleDateString(undefined,{weekday:'narrow'})}</span>`).join('')}
  ${L.map(h=>`<span><strong>${esc(h.name)}</strong><br><span class="small muted">${streak(h.id)} day streak</span></span>${days.map(d=>`<button class="dot ${(S.habits.log[d]||[]).includes(h.id)?'on':''}" data-act="hTog" data-id="${h.id}" data-d="${d}" aria-label="${esc(h.name)} on ${d}" aria-pressed="${(S.habits.log[d]||[]).includes(h.id)}"></button>`).join('')}`).join('')}</div>`:'<p class="muted">Add a habit to begin. Suggestions below.</p>'}
  <form class="row" data-submit="hAdd" style="margin-top:16px"><input name="n" placeholder="New habit, e.g. 10-minute walk" required style="flex:1 1 220px"><button class="btn">Add</button></form>
  <div class="chips" style="margin-top:10px">${['Walk outside','Drink water','Meditate 5 min','Journal','Lights out by 11','Message a friend','Take medication','Stretch','No phone in bed','Gratitude'].map(x=>`<button class="chip" data-act="hQuick" data-n="${x}">${x}</button>`).join('')}</div>
  ${L.length?`<details style="margin-top:14px"><summary class="small">Remove habits</summary>${L.map((h,i)=>`<div class="list-item"><span>${esc(h.name)}</span><button class="btn ghost sm" data-act="hDel" data-i="${i}">Remove</button></div>`).join('')}</details>`:''}</div>`;}},
 worry:{n:'Worry time',cat:'CBT',d:'Park worries, sort them, and handle them at a set time.',render(){
  const open=S.worries.filter(w=>!w.done);
  return `<div class="grid two"><form class="card" data-submit="wAdd"><h3>Park a worry</h3><p class="muted">Write it down, then let it wait for worry time.</p><textarea name="t" required placeholder="What's the worry?"></textarea>
  <label>Is it…</label><div class="chips" data-name="k"><button type="button" class="chip" data-act="pick" data-v="practical" aria-pressed="true">A practical problem I can act on</button><button type="button" class="chip" data-act="pick" data-v="hypothetical" aria-pressed="false">A “what if” I can’t control</button></div><button class="btn" style="margin-top:12px">Park it</button></form>
  <div class="card"><h3>During worry time (15 minutes)</h3><ul class="clean"><li><strong>Practical worries:</strong> pick one and plan a first step with the problem solver.</li><li><strong>“What if” worries:</strong> notice them, acknowledge the feeling, and practice letting go — try leaves on a stream.</li><li>When time is up, stop and do something absorbing.</li></ul><div class="row" style="margin-top:10px"><a class="btn sm" href="#tool-problem">Problem solver</a><a class="btn ghost sm" href="#tool-meditate">Letting-go practice</a></div></div></div>
  <div class="section"><h2>Parked worries (${open.length})</h2>${open.length?open.map(w=>`<div class="list-item"><div><span class="pill">${esc(w.k)}</span> ${esc(w.t)}<div class="small muted">${fmtDate(w.ts.slice(0,10))}</div></div><div class="row"><button class="btn ghost sm" data-act="wDone" data-id="${w.id}">Dealt with</button></div></div>`).join(''):'<p class="muted">Nothing parked.</p>'}
  ${S.worries.some(w=>w.done)?`<p class="small muted" style="margin-top:12px">${S.worries.filter(w=>w.done).length} worries handled so far. Many people find most worries never happen.</p>`:''}</div>`;}},
 exposure:{n:'Exposure ladder',cat:'CBT',d:'Face fears gradually, step by step.',render(){
  return `<div class="card"><p>Exposure means approaching what you fear in small, planned steps until anxiety drops. Rate each step 0–100 for how distressing you expect it to be (SUDS), and start near the bottom.</p>
  <form class="row" data-submit="lAdd"><input name="n" required placeholder="Name a fear to work on, e.g. driving on highways" style="flex:1 1 260px"><button class="btn">Create ladder</button></form></div>
  ${S.ladders.map((l,i)=>`<div class="card section"><div class="row" style="justify-content:space-between"><h3>${esc(l.name)}</h3><button class="btn ghost sm" data-act="lDel" data-i="${i}">Delete ladder</button></div>
  ${[...l.steps].sort((a,b)=>a.su-b.su).map(s=>`<div class="list-item"><div class="${s.done?'step-done':''}"><span class="pill">${s.su}</span> ${esc(s.t)}${s.after!=null?` <span class="small muted">· after: ${s.after}</span>`:''}</div><button class="btn ghost sm" data-act="lStep" data-i="${i}" data-j="${l.steps.indexOf(s)}">${s.done?'Undo':'Done'}</button></div>`).join('')}
  <form class="row" data-submit="lStepAdd" data-i="${i}" style="margin-top:10px"><input name="t" required placeholder="Step" style="flex:3 1 200px"><input name="su" type="number" min="0" max="100" required placeholder="SUDS 0–100" style="flex:1 1 110px"><button class="btn ghost sm">Add step</button></form>
  <button class="btn ghost sm" style="margin-top:8px" data-act="lAI" data-i="${i}">Suggest steps with AI</button><div class="ai-out" id="lOut${i}"></div></div>`).join('')}
  <p class="small muted section">For OCD, PTSD or severe phobias, exposure works best with a trained therapist.</p>`;}},
 activation:{n:'Activity planner',cat:'CBT',d:'Behavioral activation: plan pleasure and mastery activities.',render(){
  const up=S.acts.filter(a=>!a.done).sort((a,b)=>a.d.localeCompare(b.d)); const dn=S.acts.filter(a=>a.done).slice(-10).reverse();
  return `<form class="card" data-submit="aAdd"><h3>Plan an activity</h3><div class="grid two"><div><label>Activity</label><input name="t" required placeholder="Keep it small and specific"></div><div><label>When</label><input type="date" name="d" value="${today()}"></div></div>
  <label>Type</label><div class="chips" data-name="k"><button type="button" class="chip" data-act="pick" data-v="Pleasure" aria-pressed="true">Pleasure (enjoyment)</button><button type="button" class="chip" data-act="pick" data-v="Mastery" aria-pressed="false">Mastery (achievement)</button><button type="button" class="chip" data-act="pick" data-v="Connection" aria-pressed="false">Connection</button></div><button class="btn" style="margin-top:12px">Add to plan</button>
  <p class="small muted" style="margin-top:10px">Ideas: ${['make a cup of tea and sit outside','shower and get dressed','call a friend','tidy one surface','listen to an album','cook a simple meal','walk around the block','reply to one email'].join(' · ')}</p></form>
  <div class="section"><h2>Planned</h2>${up.length?up.map(a=>`<div class="list-item"><div><span class="pill">${esc(a.k)}</span> ${esc(a.t)} <span class="small muted">${fmtDate(a.d)}</span></div><div class="row">${[1,2,3,4,5].map(v=>`<button class="btn ghost sm" style="padding:0 10px" data-act="aDone" data-id="${a.id}" data-v="${v}" aria-label="Done, mood ${v} of 5">${v}</button>`).join('')}</div></div>`).join('')+'<p class="small muted">After doing it, tap your mood from 1 to 5.</p>':'<p class="muted">Nothing planned.</p>'}
  ${dn.length?`<h2 class="section">Done</h2>${dn.map(a=>`<div class="list-item"><div><span class="pill">${esc(a.k)}</span> ${esc(a.t)}</div><span class="small muted">mood after ${a.mood}/5</span></div>`).join('')}`:''}</div>`;}},
 values:{n:'Values compass',cat:'ACT',d:'Clarify what matters and how you’re living it.',render(){
  const V=['Relationships','Family','Work and career','Learning and growth','Health and body','Fun and leisure','Community','Spirituality','Creativity','Nature'];
  return `<div class="card"><p>For each area, rate how important it is and how closely you’ve lived by it lately (0–10). Big gaps point to where small actions could matter most.</p>
  ${V.map(v=>{const o=S.values[v]||{imp:5,live:5,act:''};return `<div class="q"><strong>${v}</strong><div class="grid two"><label class="small" style="font-weight:500">Importance: <span id="vi-${v.replace(/\W/g,'')}">${o.imp}</span><input type="range" min="0" max="10" value="${o.imp}" data-change="val" data-v="${esc(v)}" data-f="imp" style="padding:0"></label>
  <label class="small" style="font-weight:500">Living it: <span id="vl-${v.replace(/\W/g,'')}">${o.live}</span><input type="range" min="0" max="10" value="${o.live}" data-change="val" data-v="${esc(v)}" data-f="live" style="padding:0"></label></div>
  <input placeholder="One small action this week" value="${esc(o.act)}" data-change="val" data-v="${esc(v)}" data-f="act"></div>`}).join('')}</div>`;}},
 problem:{n:'Problem solver',cat:'CBT',d:'Structured problem solving in six steps.',render(){
  return `<form class="card" data-submit="prAdd"><label>1. Define the problem clearly</label><textarea name="p" required></textarea><label>2. Brainstorm possible solutions (don’t judge yet)</label><textarea name="ideas"></textarea>
  <button type="button" class="btn ghost sm" style="margin-top:8px" data-act="prAI">Brainstorm with AI</button><div class="ai-out" id="prOut"></div>
  <label>3. Pros and cons of the best options</label><textarea name="pc"></textarea><label>4. Choose one</label><input name="choice"><label>5. Plan: steps, when, what you need</label><textarea name="plan"></textarea>
  <button class="btn" style="margin-top:12px">Save plan</button><p class="small muted" style="margin-top:8px">6. Afterward, review how it went and adjust.</p></form>
  <div class="section"><h2>Saved plans</h2>${S.problems.length?[...S.problems].reverse().map(p=>`<details class="card" style="margin-bottom:10px"><summary style="cursor:pointer"><strong>${esc(p.p.slice(0,80))}</strong></summary><p><strong>Choice:</strong> ${esc(p.choice)}</p><p style="white-space:pre-wrap"><strong>Plan:</strong> ${esc(p.plan)}</p>${delBtn('problems',S.problems.indexOf(p))}</details>`).join(''):'<p class="muted">None yet.</p>'}</div>`;}},
 skills:{n:'Skills library',cat:'Learn',d:'DBT, ACT and CBT skills, explained.',render(){
  return `<input type="search" id="skQ" placeholder="Search skills" aria-label="Search skills"><div class="grid section" style="margin-top:16px" id="skList"></div>`;},
  mount(){ const draw=()=>{const q=$('#skQ').value.toLowerCase(); $('#skList').innerHTML=SKILLS.filter(s=>!q||s.join(' ').toLowerCase().includes(q)).map(([n,c,d],i)=>`<div class="card"><span class="kind">${esc(c)}</span><h3>${esc(n)}</h3><p style="color:var(--ink)" id="sk${i}">${esc(d)}</p><div class="row" style="margin-top:10px"><button class="btn ghost sm" data-act="speak" data-src="sk${i}">Read aloud</button><button class="btn ghost sm" data-act="askAI" data-q="${esc('Coach me through the '+n+' skill for a situation I am facing.')}">Practice with AI</button></div></div>`).join('');}; $('#skQ').addEventListener('input',draw); draw(); }},
 safety:{n:'Safety plan',cat:'Crisis',d:'Your personal plan for getting through a crisis.',render(){
  const F=[['warn','1. Warning signs','Thoughts, images, moods, situations or behaviors that tell me a crisis may be developing'],['cope','2. Things I can do on my own','To take my mind off problems — e.g. a walk, music, a shower, breathing'],['places','3. People and places that distract me','Where I can go or who I can be with to take my mind off things'],['people','4. People I can ask for help','Names and phone numbers'],['pros','5. Professionals and services','My therapist or doctor, local crisis line, emergency number'],['means','6. Making my environment safer','Steps to reduce access to things I could use to hurt myself'],['reasons','7. My reasons for living','The things most important to me and worth living for']];
  return `<div class="card"><p>A safety plan is an evidence-based tool (based on the Stanley-Brown model). Fill it in when you feel calm, share it with someone you trust, and use it step by step when things get hard.</p>
  ${F.map(([k,t,h])=>`<label for="sp-${k}">${t}</label><p class="small muted" style="margin:0 0 6px">${h}</p><textarea id="sp-${k}" data-change="sp" data-k="${k}">${esc(S.safety[k]||'')}</textarea>`).join('')}
  <div class="row" style="margin-top:14px"><button class="btn" data-act="spCopy">Copy my plan</button><button class="btn ghost" data-act="spSpeak">Read aloud</button><a class="btn ghost" href="#crisis">Crisis lines</a></div></div>`;}}
};
H.views.tools = {title:'Tools', render(){
 const cats={}; Object.entries(TOOLS).forEach(([k,t])=>(cats[t.cat]=cats[t.cat]||[]).push([k,t]));
 return `<h1>Tools</h1><p class="lead">Evidence-based exercises you can use any time. Everything you enter is saved privately.</p>${Object.entries(cats).map(([c,l])=>`<h2 class="section" style="margin-top:28px">${esc(c)}</h2><div class="grid">${l.map(([k,t])=>`<a class="card" href="#tool-${k}"><h3>${esc(t.n)}</h3><p>${esc(t.d)}</p></a>`).join('')}</div>`).join('')}
 <h2 class="section">Coaching, goals and worksheets</h2><div class="grid"><a class="card" href="#goals"><h3>Goals</h3><p>SMART goals with an AI coach.</p></a><a class="card" href="#coaching"><h3>Programs</h3><p>Guided multi-day courses.</p></a><a class="card" href="#worksheets"><h3>Printable worksheets</h3><p>Download blank worksheets or export your entries.</p></a></div>`;}};
H.views.tool = {title:a=>(TOOLS[a]||{}).n||'Tool', render(id){ const t=TOOLS[id]; if(!t) return H.empty('Tool not found.','tools','All tools');
 return `<p class="small"><a href="#tools">Tools</a> / ${esc(t.cat)}</p><h1>${esc(t.n)}</h1><p class="lead">${esc(t.d)}</p>${t.render()}`; }, mount(id){ TOOLS[id]&&TOOLS[id].mount&&TOOLS[id].mount(); }};

/* mood */
H.acts.moodAdd = f => { const v=+(f.querySelector('.faces [aria-pressed="true"]')||{dataset:{v:3}}).dataset.v;
 S.moods.push({id:uid(),d:today(),ts:now(),v,emo:picked(f,'emo'),act:picked(f,'act'),note:f.elements.note.value.trim()}); H.save('moods'); H.render(); H.toast('Check-in saved'); };
/* journal */
H.acts.jPrompt = () => { $('#jPromptTxt').textContent=PROMPTS[Math.floor(Math.random()*PROMPTS.length)]; };
H.acts.jType = el => { const t=$('#jText'); if(!t.value) t.value=el.dataset.t+'\n'; t.focus(); };
H.acts.jAdd = f => { const text=f.elements.text.value.trim(); if(!text){H.toast('Write something first.');return;}
 S.journal.push({id:uid(),ts:now(),title:f.elements.title.value.trim()||$('#jPromptTxt').textContent.slice(0,60),text,ai:($('#jOut').textContent&&$('#jOut').textContent!=='Thinking…')?$('#jOut').textContent:''}); H.save('journal'); H.render(); H.toast('Entry saved'); };
H.acts.jReflect = el => { const t=$('#jText').value.trim(); if(!t){H.toast('Write something first.');return;}
 H.aiInto($('#jOut'),`${H.SAFETY}\n\nThe person wrote this private journal entry. Reply in under 150 words: reflect back what you hear with warmth, gently name any possible thinking traps or patterns (tentatively), highlight a strength, and offer one open question to explore further.\n\nEntry:\n${t}`,{btn:el}); };
/* thoughts */
H.acts.tAdd = f => { const o=Object.fromEntries(new FormData(f)); o.dist=picked(f,'dist'); o.ts=now(); o.id=uid(); S.thoughts.push(o); H.save('thoughts'); H.render(); H.toast('Thought record saved'); };
H.acts.tAI = el => { const f=el.closest('form'); const o=Object.fromEntries(new FormData(f)); if(!o.thought){H.toast('Write the automatic thought first.');return;}
 H.aiInto($('#tOut'),`${H.SAFETY}\n\nHelp with a CBT thought record. Situation: ${o.sit}\nEmotions: ${o.emo}\nAutomatic thought: ${o.thought}\nEvidence for: ${o.for}\nEvidence against: ${o.against}\nIn under 140 words: name likely thinking traps tentatively, ask one Socratic question, then offer 2–3 alternative balanced thoughts that are believable (not forced positivity), each on its own line starting with "- ".`,{btn:el}); };
/* breathing */
const BREATHS=H.BREATHS=[['Calm 4-6','Inhale 4, exhale 6. Longer exhales help the body settle.',[['Breathe in',4],['Breathe out',6]]],['Box 4-4-4-4','Used by many to steady focus under pressure.',[['Breathe in',4],['Hold',4],['Breathe out',4],['Hold',4]]],['4-7-8','Inhale 4, hold 7, exhale 8. Helpful before sleep.',[['Breathe in',4],['Hold',7],['Breathe out',8]]],['Coherent 5-5','About six breaths a minute, evenly paced.',[['Breathe in',5],['Breathe out',5]]],['Physiological sigh','Two inhales through the nose, then a long exhale. Fast stress relief.',[['Breathe in',2],['Top up',1],['Long breath out',6]]]];
const bState={i:0,run:false,t:null,end:0};
const bStop=()=>{bState.run=false; clearTimeout(bState.t); const o=$('#orb'); if(o){o.style.transitionDuration='1s'; o.style.transform='scale(1)'; $('#orbTxt').textContent='Ready'; $('#bBtn').textContent='Start'; $('#bLeft').textContent='';}};
H.acts.bPick = el => { bStop(); bState.i=+el.dataset.i; H.acts.pick(el); $('#bDesc').textContent=BREATHS[bState.i][1]; };
H.acts.bStart = () => { if(bState.run){bStop();return;} bState.run=true; $('#bBtn').textContent='Stop'; bState.end=Date.now()+(+$('#bMin').value)*60000; let k=0; const pat=BREATHS[bState.i][2];
 const tick=()=>{ if(!bState.run||!$('#orb')) return; if(Date.now()>bState.end){bStop(); $('#orbTxt').textContent='Well done'; S.practice=(S.practice||0)+1; H.save('practice'); H.addMinutes&&H.addMinutes(+$('#bMin').value,'Breathing'); return;}
  const [lab,sec]=pat[k%pat.length]; const o=$('#orb'); o.style.transitionDuration=sec+'s'; if(/in|Top/.test(lab)) o.style.transform=lab==='Top up'?'scale(2.1)':'scale(1.9)'; else if(/out/.test(lab)) o.style.transform='scale(1)';
  let left=sec; $('#orbTxt').textContent=lab+' '+left; const cd=setInterval(()=>{left--; if(left>0&&bState.run&&$('#orbTxt')) $('#orbTxt').textContent=lab+' '+left; else clearInterval(cd);},1000);
  $('#bLeft').textContent=Math.ceil((bState.end-Date.now())/60000)+' min left'; k++; bState.t=setTimeout(tick,sec*1000); };
 tick(); };
/* grounding */
H.changes.grStep = () => { const n=[...document.querySelectorAll('#gr input')].filter(i=>i.value.trim()).length; $('#grMsg').textContent=n>=15?'Well done. Notice how you feel now compared with when you started.':`${n} of 15 noticed.`; };
/* meditation */
const SCRIPTS=H.SCRIPTS=[['Breath awareness','5 minutes','Sit comfortably and let your eyes close or soften.\nNotice the breath moving in and out, without changing it.\nFeel the air at the nostrils, the rise of the chest, the belly.\nWhen your mind wanders — and it will — gently notice where it went, and return to the breath.\nEach return is the practice. There is no doing this wrong.'],['Body scan','10 minutes','Bring attention to your feet. Notice any sensations: warmth, pressure, tingling, or nothing at all.\nSlowly move up through your ankles, calves, knees and thighs.\nNotice your hips, lower back, belly and chest.\nMove through your hands, arms and shoulders.\nNotice your neck, jaw, face and the top of your head.\nFinally, sense your whole body breathing.'],['Leaves on a stream','5 minutes','Imagine sitting beside a gentle stream with leaves floating by.\nWhenever a thought appears, place it on a leaf and watch it drift away.\nIf a thought is pleasant or painful, place it on a leaf just the same.\nIf you get caught up in a thought, notice that, and return to the stream.\nYou are the one watching — not the thoughts.'],['Loving-kindness','7 minutes','Bring to mind someone who cares about you. Silently offer: May you be safe. May you be well. May you be at ease.\nNow offer the same to yourself: May I be safe. May I be well. May I be at ease.\nExtend the wishes to someone neutral, then to someone difficult, then to all beings everywhere.'],['Self-compassion break','3 minutes','Think of something that is troubling you.\nSay to yourself: This is a moment of suffering.\nSuffering is part of life; others feel this too.\nPlace a hand on your heart and say: May I be kind to myself. May I give myself the compassion I need.']];
const mState={sec:300,left:0,run:false,t:null,ctx:null};
const bell=()=>{try{const c=mState.ctx||(mState.ctx=new (window.AudioContext||window.webkitAudioContext)()); (({chime:[1046,1568],gong:[110,165],wood:[880,1320]})[H.bellType]||[528,792]).forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(); o.frequency.value=f; o.type=H.bellType==='wood'?'triangle':'sine'; g.gain.setValueAtTime(0.0001,c.currentTime); g.gain.exponentialRampToValueAtTime(i?0.08:0.2,c.currentTime+0.02); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+4); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime+4.1);});}catch(e){}};
const mFmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const mStop=()=>{mState.run=false; clearInterval(mState.t);};
H.acts.mSet = el => { if(mState.run) return; H.acts.pick(el); mState.sec=+el.dataset.m*60; $('#mTime').textContent=mFmt(mState.sec); };
H.acts.mGo = () => { if(mState.run){mStop(); $('#mBtn').textContent='Begin'; $('#mTime').textContent=mFmt(mState.sec); return;}
 mState.run=true; mState.left=mState.sec; $('#mBtn').textContent='End'; bell();
 mState.t=setInterval(()=>{ if(!$('#mTime')){mStop();return;} mState.left--; $('#mTime').textContent=mFmt(Math.max(0,mState.left));
  if($('#mInt').checked&&mState.left>0&&(mState.sec-mState.left)%60===0) bell();
  if(mState.left<=0){mStop(); S.practice=(S.practice||0)+1; H.save('practice'); H.addMinutes&&H.addMinutes(mState.sec/60,'Meditation'); bell(); setTimeout(bell,1500); $('#mBtn').textContent='Begin'; H.toast('Session complete');}},1000); };
/* PMR */
const PMR=['Hands: make tight fists','Forearms and upper arms: bend your elbows and tense','Shoulders: lift them toward your ears','Forehead: raise your eyebrows','Eyes and cheeks: squeeze eyes shut','Jaw: clench gently','Neck: press head back gently','Chest: take a deep breath and hold','Stomach: tighten your belly','Thighs: press knees together','Calves: point toes toward you','Feet: curl your toes'];
const pState={t:null,run:false};
H.acts.pGo = () => { if(pState.run){pState.run=false; clearTimeout(pState.t); $('#pBtn').textContent='Start guided session'; $('#pStep').textContent='Paused.'; return;}
 pState.run=true; $('#pBtn').textContent='Stop'; let i=0, phase=0;
 const go=()=>{ if(!pState.run||!$('#pStep')) return; if(i>=PMR.length){$('#pStep').textContent='Notice your whole body, relaxed and heavy. Take three slow breaths.'; $('#pBar').style.width='100%'; pState.run=false; $('#pBtn').textContent='Start again'; S.practice=(S.practice||0)+1; H.save('practice'); H.addMinutes&&H.addMinutes(3,'Muscle relaxation'); return;}
  if(phase===0){$('#pStep').textContent='Tense — '+PMR[i]; phase=1; pState.t=setTimeout(go,5000);} else {$('#pStep').textContent='Release… notice the difference.'; phase=0; i++; $('#pBar').style.width=(i/PMR.length*100)+'%'; pState.t=setTimeout(go,10000);} };
 go(); };
/* sleep */
const toMin=t=>{const [h,m]=(t||'0:0').split(':').map(Number);return h*60+m;};
H.acts.sAdd = f => { const o=Object.fromEntries(new FormData(f)); const bed=toMin(o.bed); let out=toMin(o.out||o.wake), wake=toMin(o.wake); if(out<bed) out+=1440; if(wake<bed) wake+=1440;
 const inBed=Math.max(1,out-bed); const asleep=Math.max(0,(wake-bed)-(+o.lat||0)-(+o.waso||0)); const q=+(f.querySelector('[data-name="q"] [aria-pressed="true"]')||{dataset:{v:3}}).dataset.v;
 const rec={d:o.d,bed:o.bed,wake:o.wake,out:o.out,lat:+o.lat||0,waso:+o.waso||0,hours:+(asleep/60).toFixed(1),eff:Math.min(100,Math.round(asleep/inBed*100)),q,note:o.note};
 const ix=S.sleep.findIndex(s=>s.d===o.d); ix>=0?S.sleep[ix]=rec:S.sleep.push(rec); S.sleep.sort((a,b)=>a.d.localeCompare(b.d)); H.save('sleep'); H.render(); H.toast('Night saved'); };
/* habits */
const hAddName = n => { if(!n) return; S.habits.list.push({id:uid(),name:n.slice(0,60)}); H.save('habits'); H.render(); };
H.acts.hAdd = f => hAddName(new FormData(f).get('n').trim());
H.acts.hQuick = el => hAddName(el.dataset.n);
H.acts.hTog = el => { const {id,d}=el.dataset; const l=S.habits.log[d]||(S.habits.log[d]=[]); const i=l.indexOf(id); i>=0?l.splice(i,1):l.push(id); H.save('habits'); H.render(); };
H.acts.hDel = el => { S.habits.list.splice(+el.dataset.i,1); H.save('habits'); H.render(); };
/* worry */
H.acts.wAdd = f => { const t=new FormData(f).get('t').trim(); const k=(f.querySelector('[data-name="k"] [aria-pressed="true"]')||{dataset:{v:'practical'}}).dataset.v; S.worries.push({id:uid(),t,k,ts:now()}); H.save('worries'); H.render(); H.toast('Parked until worry time'); };
H.acts.wDone = el => { const w=S.worries.find(x=>x.id===el.dataset.id); if(w){w.done=true; H.save('worries'); H.render();} };
/* exposure */
H.acts.lAdd = f => { S.ladders.push({id:uid(),name:new FormData(f).get('n').trim(),steps:[]}); H.save('ladders'); H.render(); };
H.acts.lDel = async el => { if(await H.confirm('Delete this ladder?','Delete')){S.ladders.splice(+el.dataset.i,1); H.save('ladders'); H.render();} };
H.acts.lStepAdd = f => { const o=Object.fromEntries(new FormData(f)); S.ladders[+f.dataset.i].steps.push({t:o.t,su:Math.max(0,Math.min(100,+o.su||0)),done:false}); H.save('ladders'); H.render(); };
H.acts.lStep = el => { const s=S.ladders[+el.dataset.i].steps[+el.dataset.j]; s.done=!s.done; H.save('ladders'); H.render(); };
H.acts.lAI = el => { const l=S.ladders[+el.dataset.i]; H.aiInto($('#lOut'+el.dataset.i),`${H.SAFETY}\n\nSuggest a graded exposure ladder of 8 steps for this fear, from easiest (SUDS ~20) to hardest (SUDS ~90). Format each line as "- [SUDS] step". Keep steps safe, specific and realistic. Fear: ${l.name}`,{btn:el}); };
/* activation */
H.acts.aAdd = f => { const o=Object.fromEntries(new FormData(f)); const k=(f.querySelector('[data-name="k"] [aria-pressed="true"]')||{dataset:{v:'Pleasure'}}).dataset.v; S.acts.push({id:uid(),t:o.t,d:o.d||today(),k,done:false}); H.save('acts'); H.render(); };
H.acts.aDone = el => { const a=S.acts.find(x=>x.id===el.dataset.id); if(a){a.done=true; a.mood=+el.dataset.v; H.save('acts'); H.render(); H.toast('Nice work');} };
/* values */
H.changes.val = el => { const v=el.dataset.v, f=el.dataset.f; const o=S.values[v]||(S.values[v]={imp:5,live:5,act:''}); o[f]=f==='act'?el.value:+el.value; H.save('values');
 if(f!=='act'){const id=(f==='imp'?'vi-':'vl-')+v.replace(/\W/g,''); const s=document.getElementById(id); if(s) s.textContent=el.value;} };
/* problem */
H.acts.prAdd = f => { const o=Object.fromEntries(new FormData(f)); o.ts=now(); S.problems.push(o); H.save('problems'); H.render(); H.toast('Plan saved'); };
H.acts.prAI = el => { const p=el.closest('form').elements.p.value.trim(); if(!p){H.toast('Describe the problem first.');return;}
 H.aiInto($('#prOut'),`${H.SAFETY}\n\nUsing problem-solving therapy, brainstorm 6 varied, realistic options for this problem, each on a line starting with "- ", followed by one sentence on how to choose. Problem: ${p}`,{btn:el}); };
/* safety plan */
H.changes.sp = el => { S.safety[el.dataset.k]=el.value; H.save('safety'); };
const spText = () => [['warn','Warning signs'],['cope','Things I can do on my own'],['places','People and places that distract me'],['people','People I can ask for help'],['pros','Professionals and services'],['means','Making my environment safer'],['reasons','My reasons for living']].map(([k,t])=>t+':\n'+(S.safety[k]||'—')).join('\n\n')+'\n\nCrisis lines: 988 (US/Canada) · 116 123 (UK/Ireland) · 13 11 14 (Australia) · findahelpline.com';
H.acts.spCopy = () => H.copy('My safety plan\n\n'+spText());
H.acts.spSpeak = el => H.speak(spText(),el);
}
