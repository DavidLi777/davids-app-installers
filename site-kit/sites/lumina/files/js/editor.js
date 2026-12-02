/* ================= editor state ================= */
const E={base:null,orig:null,prev:null,user:{...DEF},preset:0,presetAmt:100,
 curves:{rgb:[[0,0],[255,255]],r:[[0,0],[255,255]],g:[[0,0],[255,255]],b:[[0,0],[255,255]]},levels:{ib:0,iw:255,g:1,ob:0,ow:255},
 fx:{type:'none',amt:50,c1:'#1b1f5a',c2:'#ffcc66'},name:'photo',tool:'adjust',zoom:0,scale:1,hist:[],fut:[],comparing:false,thumbsDirty:true};
function combined(){const P=PRESETS[E.preset][1],k=E.presetAmt/100,A={};for(const key in DEF){A[key]=E.user[key]+((P[key]&&!HUEK[key])?P[key]*k:0)}
 for(const hk in HUEK){if(!E.user[HUEK[hk]]&&P[hk]!=null)A[hk]=P[hk]}return A}
const disp=$('#display'),ov=$('#overlay'),area=$('#canvasArea'),holder=$('#holder');

function snap(){return{base:E.base,user:{...E.user},preset:E.preset,presetAmt:E.presetAmt,curves:JSON.parse(JSON.stringify(E.curves)),levels:{...E.levels},fx:{...E.fx}}}
function pushHist(){if(!E.base)return;E.hist.push(snap());if(E.hist.length>30)E.hist.shift();E.fut=[];updHist()}
function restore(s){const bc=s.base!==E.base;E.base=s.base;E.user={...s.user};E.preset=s.preset;E.presetAmt=s.presetAmt;E.curves=JSON.parse(JSON.stringify(s.curves));E.levels={...s.levels};E.fx={...s.fx};
 if(bc){makePreview();if(E.tool==='crop')initCrop()}refreshUI();scheduleRender()}
function undo(){if(E.hist.length<2)return;E.fut.push(E.hist.pop());restore(E.hist[E.hist.length-1]);updHist()}
function redo(){if(!E.fut.length)return;const s=E.fut.pop();E.hist.push(s);restore(s);updHist()}
function updHist(){$('#undoBtn').disabled=E.hist.length<2;$('#redoBtn').disabled=!E.fut.length}
function setBase(nb,push=true){E.base=nb;makePreview();if(E.tool==='crop')initCrop();if(E.tool==='resize')initResize();scheduleRender();if(push)pushHist()}

function makePreview(){const W=E.base.width,H=E.base.height,s=Math.min(1,1400/Math.max(W,H));const p=mk(W*s,H*s),x=p.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(E.base,0,0,p.width,p.height);
 E.prev=p;ov.width=p.width;ov.height=p.height;E.thumbsDirty=true;$('#empty').style.display='none';holder.style.display='block';layoutCanvas();updInfo();if(E.tool==='filters')buildThumbs()}
function updInfo(){if(!E.base)return;$('#imgInfo').textContent=`${E.name} — ${E.base.width} × ${E.base.height}px (${(E.base.width*E.base.height/1e6).toFixed(1)} MP)`}
function layoutCanvas(){if(!E.base)return;const aw=area.clientWidth-32,ah=area.clientHeight-32;if(aw<=0)return;const fit=Math.min(aw/E.base.width,ah/E.base.height,1);
 const s=E.zoom||fit;E.scale=s;holder.style.width=Math.round(E.base.width*s)+'px';holder.style.height=Math.round(E.base.height*s)+'px';$('#zoomLbl').textContent=Math.round(s*100)+'%'}
window.addEventListener('resize',()=>{layoutCanvas();fitStage();drawOverlay()});

let rq=0;function scheduleRender(){if(!rq)rq=requestAnimationFrame(()=>{rq=0;render()})}
function render(){if(!E.prev)return;const out=E.comparing?E.prev:processImage(E.prev,combined(),buildLUT(),E.fx);
 if(disp.width!==out.width||disp.height!==out.height){disp.width=out.width;disp.height=out.height}const x=disp.getContext('2d');x.clearRect(0,0,disp.width,disp.height);x.drawImage(out,0,0);drawHisto();drawOverlay()}
function drawHisto(){const c=$('#histo'),x=c.getContext('2d');const W=c.width,H=c.height;x.clearRect(0,0,W,H);if(!disp.width)return;
 const d=ctx2(disp).getImageData(0,0,disp.width,disp.height).data,R=new Uint32Array(256),G=new Uint32Array(256),B=new Uint32Array(256);
 for(let i=0;i<d.length;i+=16){if(!d[i+3])continue;R[d[i]]++;G[d[i+1]]++;B[d[i+2]]++}let mx=1;for(let i=2;i<254;i++)mx=Math.max(mx,R[i],G[i],B[i]);
 x.globalCompositeOperation='lighter';[[R,'rgba(239,68,68,.75)'],[G,'rgba(34,197,94,.75)'],[B,'rgba(59,130,246,.75)']].forEach(([a,col])=>{x.fillStyle=col;x.beginPath();x.moveTo(0,H);for(let i=0;i<256;i++)x.lineTo(i/255*W,H-Math.min(1,a[i]/mx)*H);x.lineTo(W,H);x.fill()});x.globalCompositeOperation='source-over'}

/* ---------- loading ---------- */
async function loadSource(src,name){try{const img=await loadImg(src);let w=img.naturalWidth,h=img.naturalHeight;const max=8000;
  if(Math.max(w,h)>max){const s=max/Math.max(w,h);w*=s;h*=s;toast('Large image scaled to 8000px for editing')}
  const c=mk(w,h),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(img,0,0,c.width,c.height);
  E.orig=c;E.name=(name||'photo').replace(/\.[^.]+$/,'');E.user={...DEF};E.preset=0;E.presetAmt=100;resetCurvesLevels();E.fx={...E.fx,type:'none'};E.zoom=0;E.hist=[];E.fut=[];
  setView('edit');setBase(c,false);pushHist();refreshUI();scheduleRender()}
 catch(e){toast('Could not open that image. HEIC/RAW files must be converted to JPEG or PNG first.')}}
function loadFile(f){if(!f)return;if(!f.type.startsWith('image/')&&!/\.(jpe?g|png|webp|gif|bmp|avif|svg)$/i.test(f.name)){toast('Please choose an image file');return}const u=URL.createObjectURL(f);loadSource(u,f.name)}
$('#openBtn').onclick=$('#emptyOpen').onclick=()=>$('#fileIn').click();
$('#fileIn').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''};
$('#emptyCam').onclick=()=>{setView('cam');camStart()};
document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('drop',e=>{e.preventDefault();const fs=[...(e.dataTransfer?.files||[])];if(!fs.length)return;if(VIEW==='gal'){importFiles(fs)}else loadFile(fs.find(f=>f.type.startsWith('image/'))||fs[0])});
document.addEventListener('paste',e=>{const it=[...(e.clipboardData?.items||[])].find(i=>i.type.startsWith('image/'));if(it){loadFile(it.getAsFile());}});

/* ---------- adjustment UI ---------- */
const SL={};
function fmt(k,v){if(k==='exposure')return(v/40>=0?'+':'')+(v/40).toFixed(2)+' EV';if(k==='shHue'||k==='hiHue'||k==='hue')return v+'°';return v>0&&k!=='sharpen'&&k!=='noise'&&k!=='grain'&&k!=='fade'&&k!=='sepia'&&k!=='invert'&&!k.endsWith('Sat')?'+'+v:''+v}
function addAdj(parent,key,label,min,max){const el=document.createElement('label');el.className='sl';el.innerHTML=`<div class="top"><span>${label}</span><span></span></div><input type="range" min="${min}" max="${max}" step="1">`;
 const inp=el.querySelector('input'),out=el.querySelector('.top span:last-child');inp.dataset.b=1;if(HUEK[key])inp.classList.add('hueR');
 const upd=()=>{inp.value=E.user[key];out.textContent=fmt(key,E.user[key])};
 inp.oninput=()=>{E.user[key]=+inp.value;out.textContent=fmt(key,E.user[key]);scheduleRender()};inp.onchange=pushHist;
 el.ondblclick=e=>{e.preventDefault();E.user[key]=0;upd();scheduleRender();pushHist()};parent.appendChild(el);SL[key]=upd;upd()}
ADJ.forEach(a=>addAdj($('#g_'+a[0]),a[1],a[2],a[3],a[4]));
$$('[data-reset]').forEach(b=>b.onclick=()=>{ADJ.filter(a=>a[0]===b.dataset.reset).forEach(a=>{E.user[a[1]]=0;SL[a[1]]()});scheduleRender();pushHist()});
// HSL
let hslSel='red';
HSLC.forEach(q=>{const b=document.createElement('button');b.style.background=q[2];b.title=q[0];b.dataset.c=q[0];if(q[0]===hslSel)b.classList.add('on');b.onclick=()=>{hslSel=q[0];$$('#hslChips button').forEach(x=>x.classList.toggle('on',x===b));$$('#g_hsl .grp').forEach(g=>g.style.display=g.dataset.c===hslSel?'block':'none')};$('#hslChips').appendChild(b);
 const g=document.createElement('div');g.className='grp';g.dataset.c=q[0];g.style.display=q[0]===hslSel?'block':'none';$('#g_hsl').appendChild(g);
 const nm=q[0][0].toUpperCase()+q[0].slice(1);addAdj(g,q[0]+'_h',nm+' hue',-100,100);addAdj(g,q[0]+'_s',nm+' saturation',-100,100);addAdj(g,q[0]+'_l',nm+' luminance',-100,100)});
// Levels
const LV=[['ib','Input black',0,254,1],['iw','Input white',1,255,1],['g','Midtones (gamma)',0.1,3,0.01],['ob','Output black',0,255,1],['ow','Output white',0,255,1]];const LVU={};
LV.forEach(([k,l,mn,mx,st])=>{const el=document.createElement('label');el.className='sl';el.innerHTML=`<div class="top"><span>${l}</span><span></span></div><input type="range" min="${mn}" max="${mx}" step="${st}">`;const i=el.querySelector('input'),o=el.querySelector('.top span:last-child');i.dataset.b=1;
 LVU[k]=()=>{i.value=E.levels[k];o.textContent=E.levels[k]};i.oninput=()=>{E.levels[k]=+i.value;if(E.levels.iw<=E.levels.ib)E.levels.iw=E.levels.ib+1;o.textContent=i.value;scheduleRender()};i.onchange=pushHist;$('#g_levels').appendChild(el);LVU[k]()});
function resetCurvesLevels(){E.curves={rgb:[[0,0],[255,255]],r:[[0,0],[255,255]],g:[[0,0],[255,255]],b:[[0,0],[255,255]]};E.levels={ib:0,iw:255,g:1,ob:0,ow:255}}
$('#levelsReset').onclick=()=>{E.levels={ib:0,iw:255,g:1,ob:0,ow:255};refreshUI();scheduleRender();pushHist()};

// Curves
const CV={ch:'rgb',drag:-1};
seg('#curveCh',v=>{CV.ch=v;drawCurves()});
function drawCurves(){const c=$('#curveCv');if(!c)return;const x=c.getContext('2d'),S=c.width,cs=getComputedStyle(document.documentElement);x.clearRect(0,0,S,S);
 x.strokeStyle=cs.getPropertyValue('--border');x.lineWidth=1;for(let i=1;i<4;i++){x.beginPath();x.moveTo(i*S/4,0);x.lineTo(i*S/4,S);x.moveTo(0,i*S/4);x.lineTo(S,i*S/4);x.stroke()}
 x.setLineDash([4,4]);x.beginPath();x.moveTo(0,S);x.lineTo(S,0);x.stroke();x.setLineDash([]);
 const pts=E.curves[CV.ch],L=curveLUT(pts);x.strokeStyle={rgb:cs.getPropertyValue('--text'),r:'#ef4444',g:'#22c55e',b:'#3b82f6'}[CV.ch];x.lineWidth=2;x.beginPath();
 for(let i=0;i<256;i++){const X=i/255*S,Y=S-L[i]/255*S;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke();x.fillStyle=x.strokeStyle;pts.forEach(p=>{x.beginPath();x.arc(p[0]/255*S,S-p[1]/255*S,5,0,7);x.fill()})}
window.drawCurves=drawCurves;
(()=>{const c=$('#curveCv');const pos=e=>{const r=c.getBoundingClientRect();return[clamp((e.clientX-r.left)/r.width*255,0,255),clamp(255-(e.clientY-r.top)/r.height*255,0,255)]};
 const near=(p,pts)=>{let bi=-1,bd=1e9;pts.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;bi=i}});return bd<14?bi:-1};
 c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);const p=pos(e),pts=E.curves[CV.ch];let i=near(p,pts);
  if(i<0){pts.push([Math.round(p[0]),Math.round(p[1])]);pts.sort((a,b)=>a[0]-b[0]);i=pts.findIndex(q=>q[0]===Math.round(p[0])&&q[1]===Math.round(p[1]))}CV.drag=i;drawCurves();scheduleRender()});
 c.addEventListener('pointermove',e=>{if(CV.drag<0)return;const p=pos(e),pts=E.curves[CV.ch],i=CV.drag;const lo=i===0?0:pts[i-1][0]+1,hi=i===pts.length-1?255:pts[i+1][0]-1;
  pts[i]=[Math.round(clamp(p[0],lo,hi)),Math.round(p[1])];drawCurves();scheduleRender()});
 c.addEventListener('pointerup',()=>{if(CV.drag>=0){CV.drag=-1;pushHist()}});
 c.addEventListener('dblclick',e=>{const pts=E.curves[CV.ch],i=near(pos(e),pts);if(i>0&&i<pts.length-1){pts.splice(i,1);drawCurves();scheduleRender();pushHist()}})})();
$('#curveReset').onclick=()=>{E.curves[CV.ch]=[[0,0],[255,255]];drawCurves();scheduleRender();pushHist()};
const CPRE={linear:[[0,0],[255,255]],s:[[0,0],[64,52],[192,204],[255,255]],strong:[[0,0],[64,38],[192,220],[255,255]],fade:[[0,40],[70,72],[190,195],[255,235]],bright:[[0,0],[110,150],[255,255]],dark:[[0,0],[140,100],[255,255]],invert:[[0,255],[255,0]]};
$('#curvePreset').onchange=e=>{const v=e.target.value;if(!v)return;if(v==='cross'){E.curves.rgb=[[0,0],[255,255]];E.curves.r=[[0,0],[70,55],[190,215],[255,255]];E.curves.g=[[0,0],[70,60],[190,205],[255,255]];E.curves.b=[[0,40],[255,200]]}else E.curves[CV.ch]=CPRE[v].map(p=>[...p]);e.target.value='';drawCurves();scheduleRender();pushHist()};

// Filters
function buildThumbs(){if(!E.prev||!E.thumbsDirty)return;E.thumbsDirty=false;const s=96/Math.min(E.prev.width,E.prev.height);const t=mk(E.prev.width*s,E.prev.height*s);t.getContext('2d').drawImage(E.prev,0,0,t.width,t.height);
 const sq=mk(96,96);sq.getContext('2d').drawImage(t,(96-t.width)/2,(96-t.height)/2);
 $$('#presetGrid canvas').forEach((cv,i)=>{const o=processImage(sq,presetAdj(i),null,null);cv.getContext('2d').drawImage(o,0,0)})}
PRESETS.forEach((p,i)=>{const b=document.createElement('button');b.innerHTML=`<canvas width="96" height="96"></canvas><span>${p[0]}</span>`;b.onclick=()=>{E.preset=i;refreshPresetSel();scheduleRender();pushHist()};$('#presetGrid').appendChild(b)});
function refreshPresetSel(){$$('#presetGrid button').forEach((b,i)=>b.classList.toggle('on',i===E.preset))}
$('#presetAmt').oninput=e=>{E.presetAmt=+e.target.value;$('#presetAmtV').textContent=E.presetAmt;scheduleRender()};$('#presetAmt').onchange=pushHist;
// FX
$('#fxType').onchange=e=>{E.fx.type=e.target.value;fxColorsUI();scheduleRender();pushHist()};
$('#fxAmt').oninput=e=>{E.fx.amt=+e.target.value;$('#fxAmtV').textContent=E.fx.amt;scheduleRender()};$('#fxAmt').onchange=pushHist;
$('#fxC1').oninput=e=>{E.fx.c1=e.target.value;scheduleRender()};$('#fxC2').oninput=e=>{E.fx.c2=e.target.value;scheduleRender()};
function refreshUI(){for(const k in SL)SL[k]();for(const k in LVU)LVU[k]();$('#presetAmt').value=E.presetAmt;$('#presetAmtV').textContent=E.presetAmt;refreshPresetSel();
 $('#fxType').value=E.fx.type;$('#fxAmt').value=E.fx.amt;$('#fxAmtV').textContent=E.fx.amt;$('#fxC1').value=E.fx.c1;$('#fxC2').value=E.fx.c2;fxColorsUI();drawCurves()}

/* ---------- top bar actions ---------- */
$('#undoBtn').onclick=undo;$('#redoBtn').onclick=redo;
const cmpOn=()=>{if(!E.prev)return;E.comparing=true;render()},cmpOff=()=>{if(E.comparing){E.comparing=false;render()}};
$('#cmpBtn').addEventListener('pointerdown',cmpOn);['pointerup','pointerleave','pointercancel'].forEach(ev=>$('#cmpBtn').addEventListener(ev,cmpOff));
$('#autoBtn').onclick=()=>{if(!E.prev)return;const d=ctx2(E.prev).getImageData(0,0,E.prev.width,E.prev.height).data;let n=0,sr=0,sg=0,sb=0,sl=0,sl2=0;
 for(let i=0;i<d.length;i+=16){const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,L=.299*r+.587*g+.114*b;sr+=r;sg+=g;sb+=b;sl+=L;sl2+=L*L;n++}
 const mr=sr/n,mg=sg/n,mb=sb/n,mL=sl/n,sd=Math.sqrt(Math.max(0,sl2/n-mL*mL));const u=E.user;
 u.exposure=clamp(Math.round(Math.log2(.47/Math.max(.03,mL))*40*.8),-80,80);u.contrast=sd<.2?clamp(Math.round((.22-sd)*180),0,35):0;
 u.temperature=clamp(Math.round((mb-mr)*220),-50,50);u.tint=clamp(Math.round((mg-(mr+mb)/2)*260),-40,40);u.vibrance=22;u.highlights=-18;u.shadows=mL<.45?22:10;u.clarity=10;
 refreshUI();scheduleRender();pushHist();toast('Auto enhance applied')};
function bake(){if(!E.base)return;toast('Applying…',900);setTimeout(()=>{const nb=processImage(E.base,combined(),buildLUT(),E.fx);E.user={...DEF};E.preset=0;E.presetAmt=100;resetCurvesLevels();E.fx.type='none';refreshUI();setBase(nb===E.base?cloneC(nb):nb)},30)}
$('#bakeBtn').onclick=bake;
$('#resetBtn').onclick=()=>{E.user={...DEF};E.preset=0;E.presetAmt=100;resetCurvesLevels();E.fx.type='none';refreshUI();scheduleRender();pushHist()};
$('#revertBtn').onclick=()=>{if(!E.orig)return;E.user={...DEF};E.preset=0;resetCurvesLevels();E.fx.type='none';refreshUI();setBase(E.orig)};
$('#zIn').onclick=()=>{E.zoom=Math.min(8,(E.scale||1)*1.25);layoutCanvas();drawOverlay()};$('#zOut').onclick=()=>{E.zoom=Math.max(.05,(E.scale||1)/1.25);layoutCanvas();drawOverlay()};
$('#zFit').onclick=()=>{E.zoom=0;layoutCanvas();drawOverlay()};$('#z100').onclick=()=>{E.zoom=1;layoutCanvas();drawOverlay()};
area.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey)||!E.base)return;e.preventDefault();E.zoom=clamp((E.scale||1)*(e.deltaY<0?1.1:1/1.1),.05,8);layoutCanvas()},{passive:false});

