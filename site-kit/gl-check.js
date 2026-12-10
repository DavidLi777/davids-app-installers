/* Friendly message when a 3D game can't start (WebGL off or very slow), instead of an endless loading screen. */
(function(){
  var id=(document.currentScript&&document.currentScript.dataset.loader)||'loading';
  function ok(){try{var c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}}
  function box(title,body,btn){var el=document.getElementById(id);if(!el)return;
    el.innerHTML='<div style="max-width:520px;margin:auto;padding:22px;text-align:left;font:15px/1.55 system-ui,sans-serif;letter-spacing:0;text-transform:none;color:#f5f5f7;background:rgba(20,20,28,.92);border:1px solid rgba(255,255,255,.15);border-radius:16px">'
    +'<h2 style="margin:0 0 8px;font-size:20px">'+title+'</h2>'+body
    +'<p style="margin:14px 0 0"><button onclick="location.reload()" style="font:600 15px system-ui;padding:10px 18px;border-radius:10px;border:0;background:#f5b301;color:#111;cursor:pointer">'+btn+'</button></p></div>';
    el.style.display='grid';el.style.placeItems='center';el.style.pointerEvents='auto'}
  var steps='<ol style="margin:8px 0 0;padding-left:20px"><li>Use the latest Chrome, Edge, Safari or Firefox.</li><li>Turn on <b>hardware acceleration</b> in your browser settings (Chrome/Edge: Settings › System).</li><li>Update your graphics drivers, then restart the browser.</li><li>On a phone or tablet, close other apps and try again.</li></ol>';
  if(!ok()){document.addEventListener('DOMContentLoaded',function(){box('3D graphics are turned off','<p style="margin:0">This game draws its 3D world with your device’s graphics (WebGL), which is switched off or unavailable in this browser. To play:</p>'+steps,'Try again')});return}
  setTimeout(function(){var el=document.getElementById(id);if(el&&el.offsetParent!==null&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).opacity!=='0')box('Still loading…','<p style="margin:0">The world is taking longer than usual to build. This can happen on slower devices or connections.</p>'+steps,'Reload')},30000);
})();
