/* typest — v6: animated lesson demos */
{
const {$} = T;
let demoT = null;
function addDemo() {
  const host = $('#runHost'), ty = T.active; if (!host || !ty || !ty.kbh || !ty.kbh.querySelector('.kb,.numpad') || host.querySelector('.demo-bar') || !$('#v-run').classList.contains('on')) return;
  const bar = document.createElement('div'); bar.className = 'demo-bar';
  bar.innerHTML = `<button class="btn ghost sm" type="button">▶ Watch a demo</button><span class="demo-line" aria-live="polite"></span>`;
  host.prepend(bar); const btn = bar.querySelector('button'), line = bar.querySelector('.demo-line');
  btn.onclick = () => {
    if (demoT) { clearTimeout(demoT); demoT = null; btn.textContent = '▶ Watch a demo'; line.textContent = ''; T.kbNext(ty.kbh, ty.hint, ty.text[ty.pos]); return; }
    if (ty.started) return T.toast('Restart the lesson (Tab) to watch the demo');
    const seq = ty.text.slice(0, 28); let i = 0; btn.textContent = '■ Stop demo';
    const step = () => {
      if (i >= seq.length || T.active !== ty || ty.started) { demoT = null; btn.textContent = '▶ Watch again'; line.textContent += '  — your turn!'; T.kbNext(ty.kbh, ty.hint, ty.text[ty.pos]); return; }
      const ch = seq[i]; T.kbNext(ty.kbh, ty.hint, ch); const k = ty.kbh.querySelector('.next:not([data-sp^=Shift])'); if (k) { k.classList.add('down'); setTimeout(() => k.classList.remove('down'), 160); }
      line.textContent = seq.slice(0, i + 1); T.snd('key'); i++; demoT = setTimeout(step, ch === ' ' ? 420 : 520);
    };
    line.textContent = ''; step();
  };
}
new MutationObserver(() => setTimeout(addDemo, 30)).observe($('#runHost'), {childList: true});
window.addEventListener('hashchange', () => { if (demoT) { clearTimeout(demoT); demoT = null; } });
}
