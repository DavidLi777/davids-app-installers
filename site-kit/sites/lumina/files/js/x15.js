'use strict';
/* ===== Lumina v15: layout that adapts to any size or orientation, and a link to the Developers page ===== */
/* refit the viewfinder and the photo whenever their space changes (rotation, resizing, panels opening, browser bars) */
{let raf=0;const refit=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{try{fitStage()}catch(e){}try{if(E.base){layoutCanvas();drawOverlay()}}catch(e){}})};
 if(window.ResizeObserver){const ro=new ResizeObserver(refit);['#stageWrap','#canvasArea'].forEach(s=>{const el=$(s);if(el)ro.observe(el)})}
 window.addEventListener('orientationchange',()=>setTimeout(refit,250));if(window.visualViewport)visualViewport.addEventListener('resize',refit);
 const pV=window.setView;window.setView=function(v){const r=pV(v);setTimeout(refit,0);return r}}
/* header: the search button keeps its icon on small screens */
{const b=$('#cmdBtn');if(b)b.innerHTML='⌕ <span class="hdrLbl">Search</span>'}
/* Developers page */
{const a=document.createElement('a');a.id='devLink';a.href='developers.html';a.innerHTML='&lt;/&gt; <span class="hdrLbl">Developers</span>';a.title='Icons, embedding and self-hosting';a.className='devLink';const th=$('header .themes');th.parentNode.insertBefore(a,th)}
/* tiny screens show only the current background swatch: tapping it cycles white → gray → black */
$$('header .themes .sw').forEach(sw=>sw.addEventListener('click',e=>{if(innerWidth>420||!sw.classList.contains('on'))return;const T=['white','gray','black'],n=T[(T.indexOf(sw.dataset.t)+1)%3];e.stopImmediatePropagation();setTheme(n);toast(n[0].toUpperCase()+n.slice(1)+' background',900)},true));
