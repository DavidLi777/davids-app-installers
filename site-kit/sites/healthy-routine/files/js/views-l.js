/* Developers page: 20 minimalist app icons (download as large square PNG or SVG), brand kit, data schema.
   Plus adaptive scaling for very large screens. */
{
const $ = D.$, $$ = D.$$, esc = D.esc;
const B = '#2f5bea', Y = '#ffc533', W = '#ffffff', N = '#0b1230', G = '#14845a', P = '#e85d9b', O = '#ff8a4c', V = '#6a5ae0';
/* Each icon: [name, background, svg body on a 100×100 canvas] */
D.ICONSET = [
['Half sun', B, `<circle cx="50" cy="50" r="30" fill="${W}"/><path d="M50 20a30 30 0 0 1 0 60z" fill="${Y}"/><circle cx="50" cy="50" r="12" fill="${B}"/>`],
['Sunrise', Y, `<path d="M22 64a28 28 0 0 1 56 0z" fill="${W}"/><rect x="16" y="66" width="68" height="6" rx="3" fill="${N}"/><path d="M50 22v8M26 32l5 5M74 32l-5 5" stroke="${N}" stroke-width="5" stroke-linecap="round"/>`],
['Day ring', N, `<circle cx="50" cy="50" r="28" fill="none" stroke="#27306a" stroke-width="10"/><path d="M50 22a28 28 0 0 1 24.2 42" fill="none" stroke="${Y}" stroke-width="10" stroke-linecap="round"/><path d="M28.4 68A28 28 0 0 1 32 29" fill="none" stroke="#7aa0ff" stroke-width="10" stroke-linecap="round"/><path d="M50 50L64 38" stroke="${W}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="5" fill="${W}"/>`],
['Check circle', G, `<circle cx="50" cy="50" r="28" fill="none" stroke="${W}" stroke-width="7"/><path d="M37 51l9 9 18-20" fill="none" stroke="${W}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`],
['Sprout', '#e9f7ef', `<path d="M50 78V46" stroke="${G}" stroke-width="7" stroke-linecap="round"/><path d="M50 50c0-14-10-22-24-22 0 14 10 22 24 22z" fill="${G}"/><path d="M50 44c0-12 9-19 22-19 0 12-9 19-22 19z" fill="#3fbf7f"/>`],
['Sun and moon', V, `<circle cx="40" cy="56" r="20" fill="${Y}"/><circle cx="62" cy="40" r="18" fill="${W}"/><circle cx="71" cy="33" r="15" fill="${V}"/>`],
['Clock', W, `<circle cx="50" cy="50" r="30" fill="none" stroke="${B}" stroke-width="7"/><path d="M50 32v18l12 8" fill="none" stroke="${B}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`],
['Routine blocks', B, `<rect x="24" y="24" width="52" height="11" rx="5.5" fill="${Y}"/><rect x="24" y="44.5" width="38" height="11" rx="5.5" fill="${W}"/><rect x="24" y="65" width="46" height="11" rx="5.5" fill="#9db4ff"/>`],
['Letter D', N, `<path d="M32 24h16a26 26 0 0 1 0 52H32z" fill="none" stroke="${W}" stroke-width="9" stroke-linejoin="round"/><circle cx="68" cy="30" r="7" fill="${Y}"/>`],
['Pulse', P, `<path d="M18 52h16l7-16 10 30 8-20 5 6h18" fill="none" stroke="${W}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`],
['Calendar check', W, `<rect x="22" y="26" width="56" height="50" rx="9" fill="none" stroke="${B}" stroke-width="7"/><path d="M22 40h56M36 20v12M64 20v12" stroke="${B}" stroke-width="7" stroke-linecap="round"/><path d="M39 58l8 7 15-15" fill="none" stroke="${G}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`],
['Mountain sun', '#dfe8ff', `<circle cx="66" cy="34" r="10" fill="${Y}"/><path d="M14 76l24-34 14 18 10-12 24 28z" fill="${B}"/>`],
['Focus rings', N, `<circle cx="50" cy="50" r="30" fill="none" stroke="#3a4690" stroke-width="5"/><circle cx="50" cy="50" r="19" fill="none" stroke="#7aa0ff" stroke-width="5"/><circle cx="50" cy="50" r="8" fill="${Y}"/>`],
['Sol', '#fff3d6', `<path d="M33 66h34l-4 16H37z" fill="#e8845c"/><rect x="31" y="62" width="38" height="6" rx="3" fill="#d46f48"/><path d="M50 62V48" stroke="${G}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="36" r="15" fill="${Y}"/><circle cx="44.5" cy="35" r="2.2" fill="#3a2a10"/><circle cx="55.5" cy="35" r="2.2" fill="#3a2a10"/><path d="M44 41q6 5 12 0" stroke="#3a2a10" stroke-width="2.4" fill="none" stroke-linecap="round"/>`],
['Calm wave', '#1f9bd1', `<path d="M16 44c8-8 16-8 22 0s14 8 22 0 14-8 24 0M16 62c8-8 16-8 22 0s14 8 22 0 14-8 24 0" fill="none" stroke="${W}" stroke-width="7" stroke-linecap="round"/>`],
['Habit loop', B, `<path d="M50 50c-8-12-28-12-28 0s20 12 28 0 28-12 28 0-20 12-28 0z" fill="none" stroke="${W}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="72" cy="44" r="5" fill="${Y}"/>`],
['Hourglass', O, `<path d="M30 22h40M30 78h40" stroke="${W}" stroke-width="6" stroke-linecap="round"/><path d="M36 25h28L50 49z" fill="none" stroke="${W}" stroke-width="5" stroke-linejoin="round"/><path d="M50 51l14 24H36z" fill="${W}"/>`],

['Rising steps', W, `<rect x="22" y="58" width="14" height="18" rx="4" fill="#9db4ff"/><rect x="43" y="44" width="14" height="32" rx="4" fill="#5b80f0"/><rect x="64" y="28" width="14" height="48" rx="4" fill="${B}"/>`],
['Star badge', Y, `<path d="M50 20l8.8 17.8 19.7 2.9-14.2 13.9 3.4 19.6L50 64.9l-17.7 9.3 3.4-19.6-14.2-13.9 19.7-2.9z" fill="${W}" stroke="${N}" stroke-width="4" stroke-linejoin="round"/>`],
['Streak flame', N, `<path d="M50 20c4 12 18 20 18 36a18 18 0 0 1-36 0c0-8 4-13 8-17 0 7 3 11 7 12-2-12 1-22 3-31z" fill="${O}"/><path d="M50 50c3 6 9 9 9 16a9 9 0 0 1-18 0c0-6 5-9 9-16z" fill="${Y}"/>`]
];
D.iconSVG = (i, size) => { const ic = D.ICONSET[i]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}"><rect width="100" height="100" fill="${ic[1]}"/>${ic[2]}</svg>`; };
D.iconPNG = (i, size) => new Promise((res, rej) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.drawImage(img, 0, 0, size, size); c.toBlob(b => b ? res(b) : rej(new Error('png')), 'image/png'); }; img.onerror = rej; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(D.iconSVG(i, size)); });
D.iconOrder = () => { const a = D.ICONSET.map((ic, i) => [ic, i]); return a.slice(20).concat(a.slice(0, 20)); };
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
let size = 1024;
D.V.developers = {
  html() {
    const S = D.S;
    return `<section class="band"><div class="wrap"><h1>Developers and brand kit</h1><p class="lead">App icons, brand colours and technical details for Healthy Routine. Pick an icon to download it as a large square image, or use it as Healthy Routine' own icon.</p>
${D.jumps([['dvi', 'App icons'], ['dvc', 'Brand colours'], ['dvt', 'Technical details']])}
<div class="card" id="dvi" style="margin-top:18px"><div class="row sb"><h2 style="margin:0">${D.ICONSET.length} logos and app icons</h2><div class="row"><label for="dvS" style="margin:0">Download size</label><select id="dvS" data-c="size" style="width:auto">${[512, 1024, 2048, 4096].map(n => `<option value="${n}" ${n === size ? 'selected' : ''}>${n} × ${n} px</option>`).join('')}</select></div></div>
<p class="small">Simple, minimal and square. PNG for app stores and social profiles; SVG scales to any size.</p>
<h3 style="margin:14px 0 6px">Healthy Routine logos</h3><div class="icongrid">${D.iconOrder().map(([ic, i]) => `${i === 0 ? '</div><h3 style="margin:24px 0 6px">Original icon set</h3><div class="icongrid">' : ''}<figure class="iconcard ${(S.set.icon ?? 20) === i ? 'chosen' : ''}"><div class="iconprev">${D.iconSVG(i, 160)}</div><figcaption><b>${esc(ic[0])}</b></figcaption><div class="row"><button class="btn sm" data-a="png" data-i="${i}">PNG</button><button class="btn sm alt" data-a="svg" data-i="${i}">SVG</button><button class="btn sm alt" data-a="use" data-i="${i}" aria-pressed="${S.set.icon === i}">${S.set.icon === i ? 'In use' : 'Use'}</button></div></figure>`).join('')}</div></div>
<div class="card" id="dvc" style="margin-top:22px"><h2>Brand colours</h2><div class="swatches">${[['Daylight blue', '#2f5bea'], ['Deep blue', '#2347c6'], ['Sun yellow', '#ffc533'], ['Peach', '#ffe3d1'], ['Night', '#0b1230'], ['Sleep violet', '#6a5ae0'], ['Food orange', '#ff8a4c'], ['Move green', '#14845a'], ['Mind pink', '#c2386f']].map(c => `<button class="sw" data-a="hex" data-h="${c[1]}"><i style="background:${c[1]}"></i><b>${c[0]}</b><span>${c[1]}</span></button>`).join('')}</div><p class="small">Typefaces: Outfit (headings) and Inter (body), both free on Google Fonts. Tap a colour to copy its code.</p></div>
<div class="card" id="dvt" style="margin-top:22px"><h2>Technical details</h2><div class="scroll"><table><tbody>
<tr><td><b>Architecture</b></td><td>Static single-page web app: HTML, CSS and plain JavaScript with no build step. Pages are hash-routed (#today, #sleep…).</td></tr>
<tr><td><b>Data</b></td><td>Stored in the browser and, inside the assistant, synced to the person's private store. Backups export as JSON from Settings.</td></tr>
<tr><td><b>Sections</b></td><td>${D.GROUPS.map(g => g[1] + ' (' + g[2].map(D.label).join(', ') + ')').join('; ')}</td></tr>
<tr><td><b>Responsive</b></td><td>Fluid layout from 280 px foldables to 4K displays, portrait and landscape, with safe-area support and a bottom tab bar on phones.</td></tr>
<tr><td><b>Accessibility</b></td><td>Tested against WCAG 2 AA with axe; keyboard shortcuts, adjustable text size, high contrast, reduced motion and a dyslexia-friendly font.</td></tr>
<tr><td><b>Calendar export</b></td><td>Standard iCalendar (.ics) with daily or weekly recurrence and alarms.</td></tr>
<tr><td><b>Data import</b></td><td>CSV with columns date, steps, weight_kg, sleep_hours, water, mood.</td></tr></tbody></table></div>
<button class="btn alt" data-a="schema" style="margin-top:12px">Download data schema (JSON)</button></div>
</div></section>`;
  },
  acts: {
    png: async el => { const i = +el.dataset.i; try { const b = await D.iconPNG(i, size); D.download(`my-healthiest-habits-icon-${i + 1}-${slug(D.ICONSET[i][0])}-${size}.png`, b); } catch (e) { D.toast('Couldn\'t create that image here'); } },
    svg: el => { const i = +el.dataset.i; D.download(`my-healthiest-habits-icon-${i + 1}-${slug(D.ICONSET[i][0])}.svg`, D.iconSVG(i, 1024)); },
    use: el => { D.S.set.icon = +el.dataset.i; D.save(); D.applyIcon(); D.toast('Icon updated'); D.rerender(); },
    hex: el => D.copy(el.dataset.h),
    schema: () => { const d = D.DEF(); const shape = o => Array.isArray(o) ? 'array' : o === null ? 'null' : typeof o === 'object' ? Object.fromEntries(Object.keys(o).map(k => [k, shape(o[k])])) : typeof o; D.download('my-healthiest-habits-data-schema.json', JSON.stringify({ app: 'Healthy Routine', version: 6, state: shape(d), notes: 'Dates are YYYY-MM-DD keys; times are HH:MM (24h).' }, null, 2)); }
  },
  chg: { size: el => { size = +el.value; } }
};
/* favicon + desktop icon follow the chosen icon */
D.applyIcon = () => { const i = D.S.set.icon ?? 20; let l = document.querySelector('link[rel=icon]'); if (!l) { l = document.createElement('link'); l.rel = 'icon'; document.head.appendChild(l); } l.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(D.iconSVG(i, 64)); const d = D.caps && D.caps.desktop; if (d && d.app && d.app.dock) D.iconPNG(i, 256).then(b => { const r = new FileReader(); r.onload = () => d.app.dock.setIcon(r.result).catch(() => {}); r.readAsDataURL(b); }).catch(() => {}); };
/* Register in navigation (Library group) */
D.ORDER.splice(D.ORDER.findIndex(o => o[0] === 'settings'), 0, ['developers', 'Developers']);
D.GROUPS.find(g => g[0] === 'library')[2].push('developers');
/* Adaptive scale: larger screens get proportionally larger UI; text-size preference multiplies on top */
const baseA11y = D.applyA11y;
D.applyA11y = () => { baseA11y(); const w = window.innerWidth; const f = w >= 3200 ? 1.5 : w >= 2400 ? 1.3 : w >= 1900 ? 1.12 : 1; document.body.style.zoom = ((D.S.set.textSize || 100) / 100) * f; };
let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => D.applyA11y(), 150); });
window.addEventListener('orientationchange', () => setTimeout(() => { D.applyA11y(); D.rerender(); }, 250));
const ob = D.boot; D.boot = () => { ob(); D.applyIcon(); };
}
{ const di = D.desktopInit; D.desktopInit = async () => { await di(); D.applyIcon(); }; }
