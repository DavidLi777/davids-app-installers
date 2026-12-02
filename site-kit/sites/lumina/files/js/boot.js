/* ================= keyboard ================= */
document.addEventListener('keydown',e=>{if(typing(e))return;const mod=e.ctrlKey||e.metaKey;
 if(VIEW==='cam'&&(e.code==='Space'||e.key==='Enter')){e.preventDefault();shoot();return}
 if(VIEW!=='edit')return;
 if(e.code==='Space'){spaceDown=true;e.preventDefault()}
 if(mod&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return}
 if(mod&&e.key.toLowerCase()==='y'){e.preventDefault();redo();return}
 if(mod&&e.key.toLowerCase()==='s'){e.preventDefault();$('#exportBtn').click();return}
 if(mod&&e.key.toLowerCase()==='o'){e.preventDefault();$('#fileIn').click();return}
 if(e.key==='\\'&&!e.repeat)cmpOn();
 if(e.key==='Enter'&&E.tool==='crop')applyCrop();
 if(e.key==='Escape')$('#exportModal').classList.remove('on');
 if(!mod){if(e.key==='+'||e.key==='=')$('#zIn').click();if(e.key==='-')$('#zOut').click();if(e.key==='0')$('#zFit').click();
  const hk={c:'crop',b:'draw',t:'text',a:'adjust',f:'filters',h:'retouch',u:'shapes'}[e.key.toLowerCase()];if(hk)setTool(hk)}});
document.addEventListener('keyup',e=>{if(e.code==='Space')spaceDown=false;if(e.key==='\\')cmpOff()});

/* ================= init ================= */
window.READY=true;$('#duoRow').style.display='none';bindLabels();refreshUI();updHist();
DB.open().then(()=>DB.all()).then(rows=>{rows.filter(r=>!r.enc&&r.blob).sort((a,b)=>b.date-a.date).forEach(r=>{G.items.push({...r,url:URL.createObjectURL(r.blob)})});setLastThumb();updCount()});
requestAnimationFrame(fitStage);

