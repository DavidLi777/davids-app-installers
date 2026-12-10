/* Healthy Routine: 20 brand logos, colour themes (12 colour sets × system/light/dark). */
{
const $ = D.$, esc = D.esc;
const B = '#2f5bea', Y = '#ffc533', W = '#ffffff', N = '#0b1230', G = '#14845a', R = '#e8475f', O = '#ff8a4c', V = '#6a5ae0', T = '#1f9bd1';
const HP = 'M0 20C-16 9-22 0-22-8a11 11 0 0 1 22-5 11 11 0 0 1 22 5c0 8-6 17-22 28z';
const H = (x, y, s, f, extra = '') => `<path transform="translate(${x} ${y}) scale(${s})" d="${HP}" fill="${f}"${extra}/>`;
const ck = (d, c, w = 7) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const NEW = [
['Heart check', R, H(50, 52, 1.45, W) + ck('M37 50l9 9 17-18', R, 8)],
['MHH monogram', N, ck('M16 70V32l12 20 12-20v38', W, 6) + ck('M50 32v38M50 51h14M64 32v38', W, 6) + ck('M74 32v38M74 51h12M86 32v38', Y, 6) + H(50, 20, .28, R)],
['Heart leaf', '#e9f7ef', H(50, 52, 1.45, G) + `<path d="M36 56c3-14 14-20 28-20-2 14-12 22-28 20z" fill="${W}"/>` + ck('M38 56l20-14', G, 3)],
['Pulse heart', W, H(50, 52, 1.45, 'none', ` stroke="${R}" stroke-width="4.5" stroke-linejoin="round"`) + ck('M22 52h13l5-10 8 20 6-14 4 4h20', R, 5)],
['Streak hearts', Y, H(26, 62, .55, W) + H(48, 56, .78, W) + H(72, 48, 1.02, R)],
['Apple check', G, `<path d="M50 34c-6-4-20-4-24 8-4 14 6 34 16 34 4 0 6-2 8-2s4 2 8 2c10 0 20-20 16-34-4-12-18-12-24-8z" fill="${W}"/>` + ck('M50 34c0-6 2-10 6-12', W, 4) + `<ellipse cx="60" cy="24" rx="6" ry="3.5" transform="rotate(-30 60 24)" fill="#bfeacf"/>` + ck('M40 53l7 7 13-14', G, 6)],
['Calendar heart', W, `<rect x="22" y="26" width="56" height="50" rx="9" fill="none" stroke="${B}" stroke-width="7"/>` + ck('M22 40h56M36 20v12M64 20v12', B) + H(50, 60, .55, R)],
['Rising hearts', '#fff1f3', `<rect x="20" y="60" width="14" height="18" rx="4" fill="#f7a3b1"/><rect x="43" y="48" width="14" height="30" rx="4" fill="#ef7088"/><rect x="66" y="36" width="14" height="42" rx="4" fill="${R}"/>` + H(73, 24, .42, R)],
['Sunny heart', '#fff3d6', ck('M50 14v8M50 82v4M14 50h6M80 50h6M24 24l5 5M76 24l-5 5M24 76l5-5M76 76l-5-5', O, 5) + H(50, 52, 1.05, Y, ` stroke="${O}" stroke-width="3"`)],
['Water drop', T, `<path d="M50 18c12 16 22 28 22 40a22 22 0 0 1-44 0c0-12 10-24 22-40z" fill="${W}"/>` + ck('M40 58l7 7 13-14', T, 6)],
['Moon heart', V, `<path d="M58 22a28 28 0 1 0 20 46A24 24 0 0 1 58 22z" fill="${W}"/>` + H(66, 40, .38, Y)],
['Strong heart', O, `<rect x="16" y="54" width="10" height="24" rx="3" fill="${W}"/><rect x="74" y="54" width="10" height="24" rx="3" fill="${W}"/><rect x="26" y="59" width="8" height="14" rx="2" fill="${W}"/><rect x="66" y="59" width="8" height="14" rx="2" fill="${W}"/><rect x="34" y="63" width="32" height="6" rx="3" fill="${W}"/>` + H(50, 34, .6, W)],
['Healthy bowl', '#e9f7ef', `<path d="M20 52h60a30 26 0 0 1-60 0z" fill="${O}"/><rect x="16" y="48" width="68" height="7" rx="3.5" fill="#d46f48"/><path d="M50 46c0-12 8-20 20-20 0 12-8 20-20 20z" fill="${G}"/><path d="M48 46c0-10-6-16-16-16 0 10 6 16 16 16z" fill="#3fbf7f"/>`],
['Habit list', B, `<rect x="22" y="24" width="12" height="12" rx="3" fill="${W}"/><rect x="22" y="44" width="12" height="12" rx="3" fill="${W}"/>` + ck('M24.5 30l3 3 5-6M24.5 50l3 3 5-6', B, 2.6) + ck('M42 30h36M42 50h30M42 70h24', W, 6) + H(28, 70, .3, Y)],
['Shield heart', G, `<path d="M50 16l28 10v22c0 18-12 30-28 36-16-6-28-18-28-36V26z" fill="${W}"/>` + H(50, 50, .78, G)],
['Sparkle heart', N, H(48, 56, 1.25, R) + `<path d="M76 18l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="${Y}"/><path d="M24 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="${Y}"/>`],
['Path to health', '#dfe8ff', `<path d="M18 84c10-14 34-6 38-20s-20-14-16-26 22-8 30-12" fill="none" stroke="${B}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 12"/>` + H(74, 24, .5, R)],
['Habit trophy', Y, `<path d="M32 22h36v18a18 18 0 0 1-36 0z" fill="${N}"/>` + ck('M32 28H22c0 10 4 16 12 17M68 28h10c0 10-4 16-12 17', N, 5) + `<rect x="46" y="57" width="8" height="12" fill="${N}"/><rect x="34" y="69" width="32" height="8" rx="3" fill="${N}"/>` + H(50, 36, .38, Y)],
['Calm lotus', '#fff1f3', `<path d="M50 28c9 10 9 28 0 40-9-12-9-30 0-40z" fill="${R}"/><path d="M48 68c-14 0-26-8-30-22 14-2 26 6 30 22z" fill="#f28b9c"/><path d="M52 68c14 0 26-8 30-22-14-2-26 6-30 22z" fill="#f28b9c"/><rect x="26" y="72" width="48" height="5" rx="2.5" fill="#f7a3b1"/>`],
['H for habits', R, ck('M30 24v52M70 24v52', W, 10) + ck('M30 50h8M62 50h8', W, 8) + H(50, 50, .6, W)]
];
D.ICONSET.push(...NEW);

/* Colour themes */
D.PALETTES = [
['ocean', 'Ocean', '#2f5bea', '#2347c6', '#f4f6ff', '#1a2c86'], ['forest', 'Forest', '#1f7a4d', '#18603d', '#f1f8f3', '#123d28'],
['sunset', 'Sunset', '#c4482a', '#a33a20', '#fff5f0', '#5e2112'], ['lavender', 'Lavender', '#6d43d0', '#5a35b0', '#f6f2ff', '#3a2275'],
['rose', 'Rose', '#c2306c', '#a0245a', '#fff2f6', '#5e1232'], ['teal', 'Teal', '#0f7a80', '#0c6166', '#effafa', '#08393c'],
['amber', 'Sunshine', '#9a6200', '#7f5100', '#fffaf0', '#4a3000'], ['citrus', 'Citrus', '#4f7a14', '#43680f', '#f7fbef', '#26400a'],
['berry', 'Berry', '#8e2782', '#7a1f6e', '#fbf2fa', '#3f0f39'], ['slate', 'Slate', '#47536d', '#36405a', '#f4f5f8', '#1e2330'],
['coral', 'Coral', '#c43c48', '#a8323d', '#fff3f3', '#5a1a20'], ['mono', 'Mono', '#333333', '#1f1f1f', '#f5f5f5', '#000000']
];
const MODES = [['system', 'Match device'], ['light', 'Light'], ['dark', 'Dark']];
D.applyPalette = () => {
  const s = D.S.set, r = document.documentElement, p = D.PALETTES.find(x => x[0] === s.palette) || D.PALETTES[0];
  if (p[0] === 'ocean') delete r.dataset.palette; else r.dataset.palette = p[0];
  if (!s.mode || s.mode === 'system') delete r.dataset.theme; else r.dataset.theme = s.mode;
  const dark = s.mode === 'dark' || ((!s.mode || s.mode === 'system') && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  let m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? p[5] : p[3];
};
const picker = () => { const s = D.S.set, cur = s.palette || 'ocean', mode = s.mode || 'system';
  return `<p class="small">Pick a colour set for buttons, headers and links. Your choice is saved with your other settings.</p>
<div class="palgrid" role="radiogroup" aria-label="Colour set">${D.PALETTES.map(p => `<button class="palsw ${p[0] === cur ? 'on' : ''}" role="radio" aria-checked="${p[0] === cur}" data-a="palSet" data-p="${p[0]}"><span class="pc" aria-hidden="true"><i style="background:${p[3]}"></i><i style="background:${p[2]}"></i><i style="background:${p[4]}"></i><i style="background:${p[5]}"></i></span><b>${esc(p[1])}</b></button>`).join('')}</div>
<h3 style="margin:16px 0 6px">Light or dark</h3><div class="modes" role="radiogroup" aria-label="Light or dark">${MODES.map(m => `<button class="btn sm ${m[0] === mode ? '' : 'alt'}" role="radio" aria-checked="${m[0] === mode}" data-a="modeSet" data-m="${m[0]}">${m[1]}</button>`).join('')}</div>`; };
const setPal = v => { D.S.set.palette = v; D.save(); D.applyPalette(); };
const setMode = v => { D.S.set.mode = v; D.save(); D.applyPalette(); };
const refreshModal = () => { const b = $('#themeBody'); if (b) b.innerHTML = picker(); };
D.G.theme = () => D.modal(`<div class="row sb"><h2 style="margin:0">Colour theme</h2><button class="btn sm alt" data-g="closeM" aria-label="Close">Close</button></div><div id="themeBody">${picker()}</div>`);
document.addEventListener('click', e => { const t = e.target.closest('#themeBody [data-a]'); if (!t) return; e.stopPropagation(); if (t.dataset.a === 'palSet') setPal(t.dataset.p); else setMode(t.dataset.m); refreshModal(); if (D.cur === 'settings' || location.hash === '#settings') D.rerender(); D.toast('Theme updated'); }, true);

/* Settings: Appearance card at the top of the extra settings */
const sm = D.settingsMore;
D.settingsMore = () => `<div class="card" style="margin-top:18px" id="appearance"><h2>Appearance</h2>${picker()}</div>` + (sm ? sm() : '');
const st = D.V.settings; st.acts = st.acts || {};
st.acts.palSet = el => { setPal(el.dataset.p); D.toast('Theme updated'); D.rerender(); };
st.acts.modeSet = el => { setMode(el.dataset.m); D.rerender(); };
{ const si = D.searchIndex; if (si) D.searchIndex = () => { const a = si(); if (!a._theme) { a.push(['Colour theme', 'Settings', 'settings', null, 'color colour palette theme dark light mode appearance']); a._theme = 1; } return a; }; }

const ax = D.applyA11y; D.applyA11y = () => { ax(); D.applyPalette(); };
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => D.applyPalette()); } catch (e) {}
}
