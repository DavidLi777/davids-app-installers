/* More differentiators: adaptive day, AI meal photos, AI recipes and workouts, AI goal breakdown,
   voice quick log, focus sounds, getting-started checklist, habit timing, AI translation */
{
const $ = D.$, $$ = D.$$, esc = D.esc;
const merge = (v, part) => { ['acts', 'chg', 'inp', 'sub'].forEach(k => { if (part[k]) D.V[v][k] = Object.assign(D.V[v][k] || {}, part[k]); }); };
const aiErr = e => e && e.code === 'not_granted' ? 'AI features need your permission; allow them next time you\'re asked.' : e && e.code === 'rate_limited' ? 'Too many AI requests right now. Try again in a minute.' : e && e.code === 'image_rejected' ? 'That image couldn\'t be used. Try a different photo.' : 'The AI couldn\'t answer just now. Please try again.';
D.used = k => { D.S.used = D.S.used || {}; if (!D.S.used[k]) { D.S.used[k] = D.td(); D.save(); } };

/* ---------- ADAPTIVE DAY: the plan bends to your readiness ---------- */
const basePlan = D.plan;
D.adaptInfo = () => { if (D.S.set.adapt === false || !D.ready) return null; const r = D.ready(); if (!r) return null; return r.score < 50 ? ['recover', r] : r.score >= 85 ? ['push', r] : null; };
D.plan = () => { const b = basePlan(); const a = D.adaptInfo(); if (!a) return b;
  if (a[0] === 'recover') { b.forEach(x => { if (x.cat === 'move' && x.t === 'Exercise') { x.t = 'Gentle movement (recovery day)'; x.why = 'Your readiness is low, so swap hard training for an easy walk, stretching or yoga today.'; } if (x.t === 'Deep work block') x.why = 'Lower readiness today: keep this to one focused block and protect breaks.'; });
    const wake = D.toMin((D.S.plan || D.defPlan()).wake); b.push({ s: (Math.min(wake + 420, 900) + 1440) % 1440, d: 20, cat: 'sleep', t: 'Optional 20-minute nap', why: 'A short nap before 3 pm can help repay sleep debt without hurting tonight\'s sleep.' });
    b.push({ s: (D.bedMin() - 30 + 1440) % 1440, d: 1, cat: 'sleep', t: 'Aim for lights out 30 minutes early', why: 'An earlier night is the fastest way to recover.' });
    const w = D.toMin((D.S.plan || D.defPlan()).wake); b.sort((x, y) => (x.t === 'Sleep') - (y.t === 'Sleep') || ((x.s - w + 1440) % 1440) - ((y.s - w + 1440) % 1440)); }
  else b.forEach(x => { if (x.cat === 'move' && x.t === 'Exercise') { x.t = 'Exercise: go for it today'; x.why = 'Readiness is high, a great day for your hardest or longest session.'; } });
  return b; };
D.adaptBanner = () => { const a = D.adaptInfo(); if (!a) return ''; return `<div class="card adapt ${a[0]}"><b>${a[0] === 'recover' ? 'Recovery day: your plan has adapted' : 'High-readiness day'}</b><p style="margin:4px 0 0" class="small">${a[0] === 'recover' ? 'Readiness is ' + a[1].score + '. Exercise is lighter, there\'s an optional nap window and an earlier lights-out tonight.' : 'Readiness is ' + a[1].score + '. Your exercise block is marked as a push day.'} <a href="#settings">Turn off adaptive plans</a></p></div>`; };

/* ---------- AI MEAL PHOTO LOGGING ---------- */
let photo = { busy: false, items: null, err: '' }, canImg = false;
D.checkImg = async () => { const s = D.caps.sample; if (!s || !s.limits) { canImg = false; return; } try { const l = await s.limits(); canImg = !!(l && l.images); } catch (e) { canImg = false; } };
D.photoCard = () => !D.caps.sample ? '' : `<div class="card" id="fph" style="margin-top:22px"><h2>Snap a meal</h2><p class="small">Take or upload a photo and the AI estimates what's on the plate, with calories and protein. Estimates from photos can be off by 20–30%, so adjust portions if needed.</p>
${canImg ? `<label class="btn" for="phIn" style="cursor:pointer">Take or choose a photo</label><input type="file" id="phIn" accept="image/*" capture="environment" data-c="photo" style="position:absolute;opacity:0;width:1px;height:1px">` : '<p class="small">Photo logging isn\'t available in this view.</p>'}
<div id="phOut">${photo.busy ? '<p>Looking at your meal…</p>' : photo.err ? `<p class="small">${esc(photo.err)}</p>` : photo.items ? `${photo.items.map((x, i) => `<div class="frow"><span>${esc(x.name)} <small>${esc(x.portion || '')}</small></span><em>${Math.round(x.kcal)} kcal · ${Math.round(x.protein_g)} g protein</em><button class="x" data-a="phDel" data-i="${i}" aria-label="Remove">×</button></div>`).join('')}<div class="row" style="margin-top:10px"><select id="phMeal" style="width:150px" aria-label="Meal">${['Breakfast', 'Lunch', 'Dinner', 'Snack'].map(m => `<option>${m}</option>`).join('')}</select><button class="btn" data-a="phAdd">Add to today's log</button><button class="btn alt" data-a="phClear">Discard</button></div>` : ''}</div></div>`;
merge('food', {
  chg: { photo: async el => { const f = el.files && el.files[0]; if (!f) return; const s = D.caps.sample; photo = { busy: true, items: null, err: '' }; D.rerender(); D.used('photo');
    try { const v = await s.json('This photo shows a meal or snack. Identify each food item and estimate a realistic portion. Reply with only JSON: {"items":[{"name":"grilled chicken breast","portion":"about 150 g","kcal":250,"protein_g":45,"fiber_g":0}]}. If it is not food, reply {"items":[]}.', { images: [f], modelTier: 'default' });
      const items = (v && Array.isArray(v.items) ? v.items : []).slice(0, 12).map(x => ({ name: String(x.name || 'Food').slice(0, 60), portion: String(x.portion || '').slice(0, 40), kcal: Math.max(0, +x.kcal || 0), protein_g: Math.max(0, +x.protein_g || 0), fiber_g: Math.max(0, +x.fiber_g || 0) }));
      photo = { busy: false, items: items.length ? items : null, err: items.length ? '' : 'No food found in that photo.' }; } catch (e) { photo = { busy: false, items: null, err: aiErr(e) }; } D.rerender(); } },
  acts: {
    phDel: el => { photo.items.splice(+el.dataset.i, 1); if (!photo.items.length) photo.items = null; D.rerender(); },
    phClear: () => { photo = { busy: false, items: null, err: '' }; D.rerender(); },
    phAdd: () => { const k = D.td(), m = $('#phMeal').value; (D.S.food[k] = D.S.food[k] || []); photo.items.forEach(x => D.S.food[k].push({ id: D.uid(), n: x.name + (x.portion ? ' (' + x.portion + ')' : ''), kcal: x.kcal, p: x.protein_g, f: x.fiber_g, meal: m, srv: 1 })); photo = { busy: false, items: null, err: '' }; D.save(); D.toast('Meal logged'); D.rerender(); }
  }
});

/* ---------- AI RECIPE FROM WHAT'S IN YOUR FRIDGE ---------- */
let chef = { busy: false, r: null, err: '' };
D.chefCard = () => { const S = D.S; S.myRecipes = S.myRecipes || []; const r = chef.r;
  return `<div class="card" id="fch" style="margin-top:22px"><h2>What can I cook?</h2><p class="small">List what you have and the AI suggests a healthy recipe that fits your protein target.</p>
${D.caps.sample ? `<form data-s="chef" class="g2" style="gap:10px"><div style="grid-column:1/-1"><label for="chI">Ingredients I have</label><input id="chI" required placeholder="eggs, spinach, feta, leftover rice, an onion"></div><div><label for="chT">Time available</label><select id="chT"><option>15 minutes</option><option selected>30 minutes</option><option>45 minutes</option><option>1 hour</option></select></div><div><label for="chD">Diet or preferences</label><input id="chD" placeholder="vegetarian, no nuts, spicy…"></div><div><button class="btn" ${chef.busy ? 'disabled' : ''}>${chef.busy ? 'Thinking…' : 'Suggest a recipe'}</button></div></form>` : '<p class="small">Open Healthy Routine here to use the AI recipe maker.</p>'}
${chef.err ? `<p class="small">${esc(chef.err)}</p>` : ''}${r ? `<div class="recipe-ai"><h3>${esc(r.name)}</h3><p class="small">${esc(String(r.minutes))} min · serves ${esc(String(r.servings))} · ~${Math.round(+r.kcal || 0)} kcal · ${Math.round(+r.protein_g || 0)} g protein per serving</p><h3>Ingredients</h3><ul>${(r.ingredients || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>Method</h3><ol>${(r.steps || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="row"><button class="btn sm" data-a="chSave">Save to my recipes</button><button class="btn sm alt" data-a="chLog">Log a serving</button></div></div>` : ''}
${S.myRecipes.length ? `<h3 style="margin-top:16px">My saved recipes</h3>${S.myRecipes.map((m, i) => `<details><summary>${esc(m.name)} <span class="tag">${Math.round(+m.kcal || 0)} kcal</span></summary><div class="body"><ul>${(m.ingredients || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul><ol>${(m.steps || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol><button class="x" data-a="chDel" data-i="${i}">Delete</button></div></details>`).join('')}` : ''}</div>`; };
merge('food', {
  sub: { chef: async () => { const s = D.caps.sample; if (!s || chef.busy) return; const t = D.targets(); chef = { busy: true, r: null, err: '' }; const ing = $('#chI').value, tm = $('#chT').value, dt = $('#chD').value; D.rerender(); D.used('chef');
    try { const v = await s.json(`Create one healthy home recipe using mainly these ingredients: ${JSON.stringify(ing)}. Pantry basics (oil, salt, pepper, spices) are available. Time: ${tm}. Preferences: ${JSON.stringify(dt || 'none')}. Aim for at least ${Math.round(t.pLo / 3)} g protein per serving, plenty of vegetables, whole foods. Reply with only JSON: {"name":"...","minutes":25,"servings":2,"kcal":450,"protein_g":30,"ingredients":["2 eggs", "..."],"steps":["...", "..."]}`, { modelTier: 'default', cache: false });
      chef = { busy: false, r: v && v.name ? { name: String(v.name).slice(0, 80), minutes: +v.minutes || 30, servings: +v.servings || 2, kcal: +v.kcal || 0, protein_g: +v.protein_g || 0, ingredients: (v.ingredients || []).slice(0, 25).map(x => String(x).slice(0, 120)), steps: (v.steps || []).slice(0, 15).map(x => String(x).slice(0, 400)) } : null, err: v && v.name ? '' : 'No recipe came back. Try different ingredients.' }; } catch (e) { chef = { busy: false, r: null, err: aiErr(e) }; } D.rerender(); } },
  acts: { chSave: () => { D.S.myRecipes = D.S.myRecipes || []; D.S.myRecipes.push(chef.r); D.save(); D.toast('Saved to your recipes'); D.rerender(); }, chLog: () => { const r = chef.r, k = D.td(); (D.S.food[k] = D.S.food[k] || []).push({ id: D.uid(), n: r.name, kcal: r.kcal, p: r.protein_g, f: 0, meal: 'Dinner', srv: 1 }); D.save(); D.toast('Logged'); }, chDel: el => { D.S.myRecipes.splice(+el.dataset.i, 1); D.save(); D.rerender(); } }
});

/* ---------- AI WORKOUT BUILDER ---------- */
let coachW = { busy: false, w: null, err: '' };
D.workoutCard = () => { const w = coachW.w;
  return `<div class="card" id="mwb" style="margin-top:20px"><h2>Build me a workout</h2><p class="small">Tell the AI your time, equipment and focus, and it builds a session that loads straight into the workout timer. It takes your readiness into account.</p>
${D.caps.sample ? `<form data-s="wb" class="g2" style="gap:10px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr))"><div><label for="wbT">Minutes</label><select id="wbT"><option>10</option><option selected>20</option><option>30</option><option>45</option></select></div><div><label for="wbE">Equipment</label><select id="wbE"><option>None (bodyweight)</option><option>Dumbbells</option><option>Resistance bands</option><option>Full gym</option></select></div><div><label for="wbF">Focus</label><select id="wbF"><option>Full body</option><option>Lower body</option><option>Upper body</option><option>Core</option><option>Cardio</option><option>Mobility and stretching</option></select></div><div><label for="wbL">Level</label><select id="wbL"><option>Beginner</option><option selected>Intermediate</option><option>Advanced</option></select></div><div style="align-self:end"><button class="btn" ${coachW.busy ? 'disabled' : ''}>${coachW.busy ? 'Building…' : 'Build workout'}</button></div></form>` : '<p class="small">Open Healthy Routine here to use the AI workout builder.</p>'}
<label class="small" style="display:block;margin-top:8px;font-weight:400">Any injuries or limits? <input id="wbN" placeholder="e.g. sore knee, no jumping" style="margin-top:4px"></label>
${coachW.err ? `<p class="small">${esc(coachW.err)}</p>` : ''}${w ? `<div class="recipe-ai"><h3>${esc(w.name)}</h3><p class="small">${w.rounds} round(s) · ${w.work}s work / ${w.rest}s rest${w.notes ? ' · ' + esc(w.notes) : ''}</p><ol>${w.ex.map(x => `<li><b>${esc(x.name)}</b>${x.cue ? ' · <span class="small">' + esc(x.cue) + '</span>' : ''}</li>`).join('')}</ol><button class="btn sm" data-a="wbLoad">Load into the workout timer</button></div>` : ''}</div>`; };
merge('move', {
  sub: { wb: async () => { const s = D.caps.sample; if (!s || coachW.busy) return; const r = D.ready && D.ready(); const q = { t: $('#wbT').value, e: $('#wbE').value, f: $('#wbF').value, l: $('#wbL').value, n: ($('#wbN') || {}).value || '' }; coachW = { busy: true, w: null, err: '' }; D.rerender(); D.used('workout');
    try { const v = await s.json(`Design a safe ${q.t}-minute ${q.f.toLowerCase()} interval workout for a ${q.l.toLowerCase()} using: ${q.e}. Limits or injuries: ${JSON.stringify(q.n || 'none')}. Today's readiness score: ${r ? r.score + '/100' : 'unknown'} (lower means keep it gentler). Use 4 to 8 exercises done in a circuit. Reply with only JSON: {"name":"...","work_seconds":40,"rest_seconds":20,"rounds":3,"exercises":[{"name":"Squat","cue":"chest up, sit back"}],"notes":"one short safety or warm-up note"}`, { modelTier: 'default', cache: false });
      const ex = (v && v.exercises || []).slice(0, 10).map(x => ({ name: String(x.name || 'Exercise').slice(0, 50), cue: String(x.cue || '').slice(0, 100) }));
      coachW = { busy: false, w: ex.length ? { name: String(v.name || 'Your workout').slice(0, 80), work: D.clamp(+v.work_seconds || 40, 10, 300), rest: D.clamp(+v.rest_seconds || 20, 0, 180), rounds: D.clamp(+v.rounds || 2, 1, 10), ex, notes: String(v.notes || '').slice(0, 200) } : null, err: ex.length ? '' : 'No workout came back. Try again.' }; } catch (e) { coachW = { busy: false, w: null, err: aiErr(e) }; } D.rerender(); } },
  acts: { wbLoad: () => { const w = coachW.w; D.ivReset(); Object.assign(D.IV, { seq: w.ex.map(x => x.name), work: w.work, rest: w.rest, rounds: w.rounds }); D.rerender(); const t = $('#mt'); t && t.scrollIntoView({ behavior: 'smooth' }); D.toast('Loaded. Warm up for 3–5 minutes first'); } }
});

/* ---------- AI GOAL BREAKDOWN ---------- */
let gSug = null, gBusy = false;
D.goalAI = () => D.caps.sample ? `<div class="row" style="margin-top:8px"><button type="button" class="btn sm alt" data-a="gAI" ${gBusy ? 'disabled' : ''}>${gBusy ? 'Thinking…' : 'Break it down with AI'}</button></div>${gSug && gSug.habits.length ? `<p class="small" style="margin:8px 0 4px">Suggested habits:</p><div class="chips">${gSug.habits.map((h, i) => `<button type="button" class="chip" data-a="gHab" data-i="${i}">+ ${esc(h.name)}</button>`).join('')}</div>` : ''}` : '';
merge('plan', { acts: {
  gAI: async () => { const s = D.caps.sample, t = $('#gT').value.trim(); if (!t) { D.toast('Write your goal first'); return; } const keep = { t, w: $('#gW').value, m: $('#gM').value, d: $('#gD').value }; gBusy = true; D.rerender(); restore(keep);
    try { const v = await s.json(`Break this personal goal into a realistic plan. Goal: ${JSON.stringify(t)}. Why: ${JSON.stringify(keep.w)}. Deadline: ${keep.d || 'none given'}. Today: ${D.td()}. Reply with only JSON: {"measure":"how to measure success","milestones":["4 to 6 progressive milestones"],"habits":[{"name":"short daily or weekly habit","category":"sleep|meal|move|focus|rest|self"}]} with 2 or 3 habits.`, { modelTier: 'default', cache: false });
      gSug = { habits: (v.habits || []).slice(0, 4).map(h => ({ name: String(h.name || '').slice(0, 60), cat: ['sleep', 'meal', 'move', 'focus', 'rest', 'self'].includes(h.category) ? h.category : 'self' })).filter(h => h.name) }; keep.ms = (v.milestones || []).slice(0, 8).map(x => String(x).slice(0, 120)).join('\n'); if (!keep.m && v.measure) keep.m = String(v.measure).slice(0, 120); } catch (e) { D.toast(aiErr(e)); }
    gBusy = false; D.rerender(); restore(keep); },
  gHab: el => { const h = gSug.habits[+el.dataset.i]; const keep = { t: $('#gT').value, w: $('#gW').value, m: $('#gM').value, d: $('#gD').value, ms: $('#gMs').value }; if (D.addHabit(h.name, h.cat)) { D.rerender(); restore(keep); } }
} });
const restore = k => { if ($('#gT')) { $('#gT').value = k.t || ''; $('#gW').value = k.w || ''; $('#gM').value = k.m || ''; $('#gD').value = k.d || ''; if (k.ms != null) $('#gMs').value = k.ms; } };

/* ---------- VOICE QUICK LOG ---------- */
let pdOn = false, pdBound = false;
D.G.palMic = () => { const d = D.caps.dictation; if (!d) return; if (pdOn) { d.stop().catch(() => {}); return; }
  if (!pdBound) { pdBound = true; d.onFinal(({ text }) => { const i = $('#palIn'), p = $('#pal'); if (i && p && !p.hidden) { i.value = (i.value ? i.value.replace(/\s*$/, ', ') : '') + text; i.dispatchEvent(new Event('input', { bubbles: true })); } }); d.onState(({ state }) => { pdOn = state === 'listening'; const b = $('#palMic'); if (b) { b.textContent = pdOn ? 'Stop' : 'Speak'; b.classList.toggle('sun', pdOn); } }); }
  d.start().catch(e => { if (e && e.code === 'not_granted') D.toast('Microphone not allowed'); }); D.used('voice'); };
const origPal = D.palette; D.palette = seed => { origPal(seed); D.used('ql'); const box = $('.palbox'); if (box && D.caps.dictation && !$('#palMic')) { const i = $('#palIn'); const wrap = document.createElement('div'); wrap.className = 'row'; wrap.style.flexWrap = 'nowrap'; i.parentNode.insertBefore(wrap, i); wrap.appendChild(i); const b = document.createElement('button'); b.className = 'btn'; b.id = 'palMic'; b.dataset.g = 'palMic'; b.textContent = 'Speak'; b.setAttribute('aria-label', 'Speak to log'); wrap.appendChild(b); } };

/* ---------- FOCUS SOUNDS IN NOW MODE ---------- */
D.G.nowSound = () => { if (!D.mx) return; if (D.mx.state.on) { D.mx.stop(); } else { Object.assign(D.mx.state.layers, { pink: 0, brown: 0.55, white: 0, rain: 0.25, ocean: 0 }); D.mx.start(); } const b = $('#nowSnd'); if (b) b.textContent = D.mx.state.on ? 'Stop focus sound' : 'Play focus sound'; };
setInterval(() => { const n = $('#now'); if (n && !n.hidden && !$('#nowSnd') && D.mx) { const f = n.querySelector('.nowfocus'); if (f) f.insertAdjacentHTML('afterend', `<div style="margin-top:12px"><button class="btn ghost sm" id="nowSnd" data-g="nowSound">${D.mx.state.on ? 'Stop focus sound' : 'Play focus sound'}</button></div>`); } }, 500);

/* ---------- GETTING-STARTED CHECKLIST ---------- */
D.startCard = () => { const S = D.S; if (S.gsHide) return ''; const u = S.used || {};
  const L = [['Personalize your routine', !!S.plan, 'plan'], ['Track 3 habits', S.habits.filter(h => !h.archived).length >= 3, 'habits'], ['Log a night of sleep', S.sleep.length > 0, 'sleep'], ['Try quick log (Ctrl/⌘ K)', !!u.ql, 'pal'], ['Play a routine', Object.values(S.rlog || {}).some(l => l.length), 'routines'], ['Write a journal entry', Object.keys(S.journal).length > 0, 'mind'], ['Take a self-check', !!(S.assess && (S.assess.wheel.length || Object.keys(S.assess.res).length)), 'selfcheck'], ['Add reminders to your calendar or install the app', !!u.ics || D.isApp, 'resources']];
  const n = L.filter(x => x[1]).length; if (n === L.length) return '';
  return `<div class="card span2"><div class="row sb"><h3>Getting started · ${n}/${L.length}</h3><button class="x" data-a="gsHide">Hide</button></div>${D.bar(n / L.length * 100, 'var(--sun)')}<div class="gs">${L.map(x => `<button class="gsi ${x[1] ? 'ok' : ''}" ${x[2] === 'pal' ? 'data-g="pal"' : `data-g="goto" data-v="${x[2]}"`}><i>${x[1] ? '✓' : ''}</i>${esc(x[0])}</button>`).join('')}</div></div>`; };
merge('today', { acts: { gsHide: () => { D.S.gsHide = true; D.save(); D.rerender(); } } });
const origIcs = D.ics; D.ics = ev => { D.used('ics'); return origIcs(ev); };

/* ---------- HABIT TIMING: learn when you usually do each habit ---------- */
D.habitTime = h => { const t = Object.entries(h.at || {}).filter(([d]) => d >= D.addDays(D.td(), -30)).map(e => e[1]).sort((a, b) => a - b); if (t.length < 3) return null; return t[Math.floor(t.length / 2)]; };
D.timingHtml = h => { const m = D.habitTime(h); if (m == null) return ''; const sug = D.hhmm(Math.max(0, m - 10)); return `<p class="small">You usually do this around <b>${D.fmt(m)}</b>.${h.remind === sug ? ' Reminder set.' : ` <button class="x" data-a="hRem" data-id="${h.id}" data-t="${sug}">Remind me at ${D.fmt(D.toMin(sug))}</button>`}</p>`; };
merge('habits', { acts: { hRem: el => { const h = D.S.habits.find(x => x.id === el.dataset.id); if (h) { h.remind = el.dataset.t; D.save(); D.toast('Reminder set'); D.rerender(); } } } });

/* ---------- AI TRANSLATION OF THE WHOLE SITE ---------- */
let trCache = {}, trBusy = false, trLang = '', trVals = new Set();
const trKey = l => 'my-healthiest-habits-tr-' + l.toLowerCase();
const loadTr = l => { if (trLang === l) return; trLang = l; try { trCache = JSON.parse(localStorage.getItem(trKey(l)) || '{}'); } catch (e) { trCache = {}; } trVals = new Set(Object.values(trCache)); };
const nodes = () => { const out = []; const roots = [$('#view'), $('#links'), $('footer')].filter(Boolean); roots.forEach(r => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, { acceptNode: n => { const p = n.parentElement; if (!p || p.closest('script,style,textarea,code,.msg,.notr,svg') ) return NodeFilter.FILTER_REJECT; const t = n.nodeValue.trim(); return t.length > 1 && /[A-Za-z]{2}/.test(t) && t.length < 400 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } }); let n; while ((n = w.nextNode())) out.push(n); }); $$('#view input[placeholder], #view textarea[placeholder]').forEach(i => out.push(i)); return out; };
D.translate = () => { const S = D.S; if (!S.set.translate || !S.set.lang || !D.caps.sample) return; loadTr(S.set.lang);
  const N = nodes(); const miss = new Set(); const apply = () => N.forEach(n => { if (n.nodeType === 3) { const t = n.nodeValue.trim(); if (trCache[t]) n.nodeValue = n.nodeValue.replace(t, trCache[t]); } else { const t = n.placeholder; if (trCache[t]) n.placeholder = trCache[t]; } });
  N.forEach(n => { const t = n.nodeType === 3 ? n.nodeValue.trim() : n.placeholder; if (t && !trCache[t] && !trVals.has(t)) miss.add(t); }); apply();
  if (!miss.size || trBusy) return; trBusy = true; const list = [...miss].slice(0, 160); const lang = S.set.lang;
  D.caps.sample.json(`Translate each English UI string in this JSON array into ${lang}. Keep numbers, times, units, product names (Healthy Routine) and punctuation. Reply with only a JSON array of the translations, same length and order.\n\n${JSON.stringify(list)}`, { modelTier: 'quick', cache: { gcTime: 86400000 } })
    .then(arr => { if (Array.isArray(arr) && arr.length === list.length) { list.forEach((s, i) => { if (typeof arr[i] === 'string' && arr[i].trim()) { trCache[s] = arr[i].slice(0, 600); trVals.add(trCache[s]); } }); try { localStorage.setItem(trKey(lang), JSON.stringify(trCache)); } catch (e) {} } })
    .catch(e => { if (e && (e.code === 'not_granted' || e.code === 'sampling_disabled')) { S.set.translate = false; D.save(); } })
    .finally(() => { trBusy = false; if (miss.size > list.length) D.translate(); else { const N2 = nodes(); N2.forEach(n => { if (n.nodeType === 3) { const t = n.nodeValue.trim(); if (trCache[t]) n.nodeValue = n.nodeValue.replace(t, trCache[t]); } else if (trCache[n.placeholder]) n.placeholder = trCache[n.placeholder]; }); } }); };
const origRender = D.render; D.render = () => { origRender(); if (D.S.set.translate) setTimeout(D.translate, 30); document.documentElement.lang = D.S.set.translate && D.S.set.lang ? '' : 'en'; };

/* ---------- SETTINGS additions: adaptive plans, translation, readable font ---------- */
D.settingsMore = () => { const s = D.S.set; return `<div class="card" style="margin-top:18px"><h2>Smart features</h2>
<label class="task"><input type="checkbox" data-c="adapt" ${s.adapt !== false ? 'checked' : ''}><span>Adapt my daily plan to my readiness (lighter on low days, push on high days)</span></label>
<label class="task"><input type="checkbox" data-c="dys" ${s.dys ? 'checked' : ''}><span>Use an extra-readable font (Atkinson Hyperlegible, designed for low vision and dyslexia)</span></label>
<label class="task"><input type="checkbox" data-c="trans" ${s.translate ? 'checked' : ''} ${D.caps.sample ? '' : 'disabled'}><span>Translate Healthy Routine into the language set above using AI${s.lang ? ' (' + esc(s.lang) + ')' : ' (set a language first)'}</span></label>
<p class="small">Translation runs once per screen and is remembered on this device. Your own entries aren't changed.</p></div>`; };
merge('settings', { chg: {
  adapt: el => { D.S.set.adapt = el.checked; D.save(); D.toast('Saved'); },
  dys: el => { D.S.set.dys = el.checked; D.save(); D.applyA11y(); },
  trans: el => { if (el.checked && !D.S.set.lang) { el.checked = false; D.toast('Set a language above first'); return; } D.S.set.translate = el.checked; D.save(); if (!el.checked) location.hash = location.hash; D.rerender(); }
} });
const origA11y = D.applyA11y; D.applyA11y = () => { origA11y(); document.documentElement.classList.toggle('dys', !!D.S.set.dys); };
}
{ const oi = D.initCaps; D.initCaps = async () => { await oi(); await D.checkImg(); if (['food', 'settings', 'move', 'plan'].includes(D.cur)) D.rerender(); }; }
