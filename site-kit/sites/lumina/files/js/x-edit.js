'use strict';
/* ===== Lumina v2: editor state, compositing, history, loading ===== */
Object.assign(E,{objs:[],sel:null,masks:[],mSel:null,face:{},geo:{v:0,h:0,dist:0,rot:0,scale:0},lut3:null,lut3Name:'',lut3Amt:100,faces:null,split:false,splitPos:.5,prevId:0,preCache:null,exif:null,clip:null,quad:null});
const TOOLNAME={adjust:'Adjust',filters:'Filter',curves:'Curves',hsl:'Color mix',fx:'Effect',masks:'Mask',ai:'AI',face:'Face retouch',crop:'Crop',geo:'Geometry',resize:'Resize',liquify:'Liquify',draw:'Draw',text:'Text',stickers:'Sticker',shapes:'Shape',layers:'Layers',retouch:'Retouch',bg:'Cutout',frame:'Frame',history:'History',info:'Info'};
const faceActive=()=>!!(E.faces&&E.faces.length&&['smooth','bright','eyes','eyeBright','teeth','slim','nose','lips','blush','jaw','forehead'].some(k=>E.face[k]));
const geoActive=()=>!!(E.geo.v||E.geo.h||E.geo.dist||E.geo.rot||E.geo.scale);
function preApply(src){let c=src;if(faceActive())c=applyFace(c,E.faces,E.face);if(geoActive())c=geoWarp(c,E.geo);return c}
function composite(src,prev){let c;
 if(prev){const k=E.prevId+'|'+JSON.stringify([E.face,E.geo,E.faces?E.faces.length:0]);if(!E.preCache||E.preCache.k!==k)E.preCache={k,c:faceActive()||geoActive()?preApply(src):src};c=E.preCache.c}else c=preApply(src);
 let o=processImage(c,combined(),buildLUT(),E.fx);const own=()=>{if(o===src||o===c)o=cloneC(o)};
 if(E.lut3&&E.lut3Amt){own();apply3D(o,E.lut3,E.lut3Amt/100)}
 if(E.masks.length){own();applyLocal(o,E.masks)}
 if(E.objs.length){own();drawObjs(o.getContext('2d'),o.width/E.base.width)}
 return o}
function render(){if(!E.prev)return;const out=E.comparing?E.prev:composite(E.prev,true);
 if(disp.width!==out.width||disp.height!==out.height){disp.width=out.width;disp.height=out.height}const x=disp.getContext('2d');x.clearRect(0,0,disp.width,disp.height);x.drawImage(out,0,0);
 if(E.split&&!E.comparing){const sx=Math.round(disp.width*E.splitPos),fs=Math.max(12,disp.width/60);x.save();x.beginPath();x.rect(0,0,sx,disp.height);x.clip();x.clearRect(0,0,sx,disp.height);x.drawImage(E.prev,0,0);x.restore();
  x.fillStyle='#fff';x.fillRect(sx-1,0,2,disp.height);x.font=`600 ${fs}px system-ui`;x.shadowColor='#000';x.shadowBlur=4;x.fillText('Before',8,fs+6);x.textAlign='right';x.fillText('After',disp.width-8,fs+6);x.shadowBlur=0;x.textAlign='left'}
 drawHisto();drawOverlay()}
function makePreview(){const W=E.base.width,H=E.base.height,s=Math.min(1,1400/Math.max(W,H));const p=mk(W*s,H*s),x=p.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(E.base,0,0,p.width,p.height);
 E.prev=p;E.prevId++;E.preCache=null;ov.width=p.width;ov.height=p.height;E.thumbsDirty=true;$('#empty').style.display='none';holder.style.display='block';layoutCanvas();updInfo();if(E.tool==='filters')buildThumbs()}
function setBase(nb,push=true,keepFaces=false){const dimChange=!E.base||nb.width!==E.base.width||nb.height!==E.base.height;E.base=nb;if(!keepFaces)E.faces=null;E.liq=null;makePreview();
 if(E.tool==='crop')initCrop();if(E.tool==='resize')initResize();if(dimChange&&E.tool==='geo'&&typeof resetQuad==='function')resetQuad();scheduleRender();if(push)pushHist()}
function resetPre(){E.face={};E.geo={v:0,h:0,dist:0,rot:0,scale:0};E.preCache=null}
function prep(geom){if(!E.base)return;let b=E.base,ch=false;
 if(faceActive()||geoActive()){b=preApply(b);resetPre();ch=true}
 if(geom){if(E.masks.length){if(b===E.base)b=cloneC(b);applyLocal(b,E.masks);E.masks=[];E.mSel=null;ch=true}
  if(E.objs.length){if(b===E.base)b=cloneC(b);drawObjs(b.getContext('2d'),1);E.objs=[];E.sel=null;ch=true;toast('Layers merged into the photo')}}
 if(ch){E.base=b;E.faces=null;makePreview();refreshAll()}}
function refreshAll(){refreshUI();['renderLayers','renderMasks','refreshFaceUI','refreshGeoUI','renderUserPresets','refreshLutUI'].forEach(f=>{if(typeof window[f]==='function')window[f]()})}
/* history */
function snap(){return{base:E.base,user:{...E.user},preset:E.preset,presetAmt:E.presetAmt,curves:JSON.parse(JSON.stringify(E.curves)),levels:{...E.levels},fx:{...E.fx},
 objs:E.objs.map(o=>({...o})),masks:JSON.parse(JSON.stringify(E.masks)),face:{...E.face},geo:{...E.geo},lut3:E.lut3,lut3Amt:E.lut3Amt,lut3Name:E.lut3Name,faces:E.faces}}
function pushHist(label){if(!E.base)return;const s=snap();s.label=typeof label==='string'?label:(TOOLNAME[E.tool]||'Edit');s.t=Date.now();E.hist.push(s);if(E.hist.length>40)E.hist.shift();E.fut=[];updHist()}
function restore(s){const bc=s.base!==E.base;E.base=s.base;E.user={...s.user};E.preset=s.preset;E.presetAmt=s.presetAmt;E.curves=JSON.parse(JSON.stringify(s.curves));E.levels={...s.levels};E.fx={...s.fx};
 E.objs=(s.objs||[]).map(o=>({...o}));if(!E.objs.find(o=>o.id===E.sel))E.sel=null;E.masks=JSON.parse(JSON.stringify(s.masks||[]));if(!E.masks.find(m=>m.id===E.mSel))E.mSel=null;
 E.face={...(s.face||{})};E.geo={...(s.geo||{v:0,h:0,dist:0,rot:0,scale:0})};E.lut3=s.lut3||null;E.lut3Amt=s.lut3Amt??100;E.lut3Name=s.lut3Name||'';E.faces=s.faces||null;E.preCache=null;
 if(bc){makePreview();if(E.tool==='crop')initCrop()}refreshAll();scheduleRender()}
function updHist(){$('#undoBtn').disabled=E.hist.length<2;$('#redoBtn').disabled=!E.fut.length;const L=$('#histList');if(!L)return;L.innerHTML='';
 E.hist.forEach((s,i)=>{const d=document.createElement('div');d.className='li'+(i===E.hist.length-1?' on':'');const t=new Date(s.t||Date.now());d.innerHTML=`<span class="nm"></span><span class="muted">${t.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'})}</span>`;
  d.querySelector('.nm').textContent=(i===0?'Opened':s.label);d.onclick=()=>jumpHist(i);L.appendChild(d)});
 E.fut.slice().reverse().forEach(s=>{const d=document.createElement('div');d.className='li';d.style.opacity=.45;d.innerHTML='<span class="nm"></span><span class="muted">undone</span>';d.querySelector('.nm').textContent=s.label;d.onclick=()=>{while(E.fut.length){const x=E.fut.pop();E.hist.push(x);if(x===s)break}restore(E.hist[E.hist.length-1]);updHist()};L.appendChild(d)})}
function jumpHist(i){while(E.hist.length-1>i)E.fut.push(E.hist.pop());restore(E.hist[i]);updHist()}
/* loading: HEIC + EXIF */
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Could not load '+src));document.head.appendChild(s)})}
async function toDecodable(f){const isHeic=/hei[cf]/i.test(f.type)||/\.(heic|heif)$/i.test(f.name||'');if(!isHeic)return f;toast('Converting HEIC photo…',6000);
 if(!window.heic2any)await loadScript('lib/heic2any.min.js');const r=await heic2any({blob:f,toType:'image/jpeg',quality:.95});return Array.isArray(r)?r[0]:r}
async function loadFile(f){if(!f)return;try{const isImg=f.type.startsWith('image/')||/\.(jpe?g|png|webp|gif|bmp|avif|svg|heic|heif)$/i.test(f.name||'');if(!isImg){toast('Please choose an image file');return}
 let exif=null;if(/jpe?g/i.test(f.type)||/\.jpe?g$/i.test(f.name||'')){try{exif=parseExif(await f.arrayBuffer())}catch(e){}}
 const b=await toDecodable(f);await loadSource(URL.createObjectURL(b),f.name||'photo');E.exif=exif;renderExif()}catch(e){toast('Could not open that file: '+(e.message||e))}}
async function loadSource(src,name){try{const img=await loadImg(src);let w=img.naturalWidth,h=img.naturalHeight;if(Math.max(w,h)>8000){const s=8000/Math.max(w,h);w*=s;h*=s;toast('Large image scaled to 8000px for editing')}
  const c=mk(w,h),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(img,0,0,c.width,c.height);loadCanvas(c,name)}catch(e){toast('Could not open that image.')}}
function loadCanvas(c,name){E.orig=c;E.name=(name||'photo').replace(/\.[^.]+$/,'');E.user={...DEF};E.preset=0;E.presetAmt=100;resetCurvesLevels();E.fx={...E.fx,type:'none'};
 E.objs=[];E.sel=null;E.masks=[];E.mSel=null;resetPre();E.lut3=null;E.exif=null;E.zoom=0;E.hist=[];E.fut=[];E.quad=null;
 setView('edit');setBase(c,false);pushHist('Opened');refreshAll();renderExif();scheduleRender()}
$('#emptyBlank').onclick=()=>{const c=mk(2000,1500),x=c.getContext('2d');x.fillStyle='#ffffff';x.fillRect(0,0,c.width,c.height);loadCanvas(c,'canvas')};
function parseExif(buf){const v=new DataView(buf);if(v.getUint16(0)!==0xFFD8)return null;let o=2;
 while(o<v.byteLength-4){const m=v.getUint16(o);if((m&0xFF00)!==0xFF00)break;const len=v.getUint16(o+2);if(m===0xFFE1&&v.getUint32(o+4)===0x45786966)return readTiff(v,o+10);o+=2+len}return null}
function readTiff(v,t){const le=v.getUint16(t)===0x4949,g16=p=>v.getUint16(p,le),g32=p=>v.getUint32(p,le),out={};
 const M0={0x010F:'Make',0x0110:'Model',0x0112:'Orientation',0x0131:'Software',0x0132:'DateTime',0x013B:'Artist',0x8298:'Copyright',0x8769:'_exif',0x8825:'_gps'};
 const MX={0x829A:'ExposureTime',0x829D:'FNumber',0x8827:'ISO',0x9003:'DateTimeOriginal',0x920A:'FocalLength',0x9209:'Flash',0xA405:'FocalLength35mm',0xA434:'LensModel',0x9204:'ExposureBias',0xA002:'Width',0xA003:'Height',0x8822:'ExposureProgram',0x9207:'MeteringMode',0xA403:'WhiteBalance'};
 const MG={1:'GPSLatitudeRef',2:'GPSLatitude',3:'GPSLongitudeRef',4:'GPSLongitude',6:'GPSAltitude'};
 const val=(type,cnt,p)=>{if(type===2){let s='';for(let i=0;i<cnt-1;i++)s+=String.fromCharCode(v.getUint8(p+i));return s.trim()}
  const one=i=>type===3?g16(p+i*2):type===4?g32(p+i*4):type===5?g32(p+i*8)/(g32(p+i*8+4)||1):type===10?v.getInt32(p+i*8,le)/(v.getInt32(p+i*8+4,le)||1):v.getUint8(p+i);
  return cnt===1?one(0):Array.from({length:Math.min(cnt,8)},(_,i)=>one(i))};
 const ifd=(off,map)=>{const n=g16(t+off);for(let i=0;i<n;i++){const e=t+off+2+i*12,tag=g16(e),type=g16(e+2),cnt=g32(e+4),name=map[tag];if(!name)continue;const sz={1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8}[type]||1;
  const p=cnt*sz>4?t+g32(e+8):e+8;try{out[name]=val(type,cnt,p)}catch(err){}}};
 ifd(g32(t+4),M0);if(out._exif)ifd(out._exif,MX);if(out._gps)ifd(out._gps,MG);return out}
function renderExif(){const b=$('#exifBox');if(!b)return;b.innerHTML='';const X=E.exif,rows=[];
 if(E.base)rows.push(['Pixels',`${E.base.width} × ${E.base.height}`]);
 if(X){const f=(k,fn)=>X[k]!=null&&rows.push([k.replace(/([A-Z])/g,' $1').trim(),fn?fn(X[k]):X[k]]);
  f('Make');f('Model');f('LensModel');f('DateTimeOriginal');f('ExposureTime',v=>v>=1?v+' s':'1/'+Math.round(1/v)+' s');f('FNumber',v=>'ƒ/'+(+v).toFixed(1));f('ISO');f('FocalLength',v=>(+v).toFixed(1)+' mm');f('FocalLength35mm',v=>v+' mm');f('ExposureBias',v=>(+v).toFixed(2)+' EV');f('Flash',v=>v&1?'Fired':'Off');f('Software');f('Artist');f('Copyright');
  if(Array.isArray(X.GPSLatitude)&&Array.isArray(X.GPSLongitude)){const dm=a=>a[0]+a[1]/60+a[2]/3600,la=dm(X.GPSLatitude)*(X.GPSLatitudeRef==='S'?-1:1),lo=dm(X.GPSLongitude)*(X.GPSLongitudeRef==='W'?-1:1);rows.push(['GPS',`${la.toFixed(5)}, ${lo.toFixed(5)}`])}}
 else rows.push(['Metadata','None found (only JPEGs from cameras carry EXIF)']);
 rows.forEach(([k,v])=>{const a=document.createElement('b'),c=document.createElement('span');a.textContent=k;c.textContent=String(v);b.append(a,c)})}
/* top bar rebinds */
function settings(){return{user:{...E.user},preset:E.preset,presetAmt:E.presetAmt,curves:JSON.parse(JSON.stringify(E.curves)),levels:{...E.levels},fx:{...E.fx}}}
function applySettings(S){E.user={...DEF,...S.user};E.preset=S.preset||0;E.presetAmt=S.presetAmt??100;E.curves=JSON.parse(JSON.stringify(S.curves));E.levels={...S.levels};E.fx={...S.fx}}
function withSettings(S,fn){const keep=settings();applySettings(S);try{return fn()}finally{applySettings(keep)}}
$('#copyBtn').onclick=()=>{E.clip=settings();store.set('clipSettings',E.clip);toast('Edit settings copied — paste them on another photo, or apply to many in Gallery')};
$('#pasteBtn').onclick=()=>{const S=E.clip||store.get('clipSettings',null);if(!S||!E.base){toast('Nothing to paste yet');return}applySettings(S);refreshAll();scheduleRender();pushHist('Paste edits')};
function bake(){if(!E.base)return;toast('Merging edits…',900);setTimeout(()=>{const nb=composite(E.base,false);E.user={...DEF};E.preset=0;E.presetAmt=100;resetCurvesLevels();E.fx.type='none';E.objs=[];E.sel=null;E.masks=[];E.mSel=null;resetPre();E.lut3=null;
 setBase(nb===E.base?cloneC(nb):nb,false);pushHist('Bake');refreshAll()},30)}
$('#bakeBtn').onclick=bake;
$('#resetBtn').onclick=()=>{E.user={...DEF};E.preset=0;E.presetAmt=100;resetCurvesLevels();E.fx.type='none';E.masks=[];E.mSel=null;resetPre();E.lut3=null;refreshAll();scheduleRender();pushHist('Reset')};
$('#revertBtn').onclick=()=>{if(!E.orig)return;E.user={...DEF};E.preset=0;resetCurvesLevels();E.fx.type='none';E.objs=[];E.sel=null;E.masks=[];resetPre();E.lut3=null;refreshAll();setBase(E.orig,false);pushHist('Revert')};
function renderFull(){return composite(E.base,false)}
$('#splitBtn').onclick=()=>{E.split=!E.split;$('#splitBtn').classList.toggle('on',E.split);$('#splitWrap').classList.toggle('on',E.split);scheduleRender()};
$('#splitPos').oninput=e=>{E.splitPos=+e.target.value/100;scheduleRender()};
/* user presets & LUT */
function renderUserPresets(){const box=$('#userPresets');box.innerHTML='';store.get('userPresets',[]).forEach((p,i)=>{const b=document.createElement('button');b.textContent='★ '+p.name;b.title='Apply your preset';b.onclick=()=>{applySettings(p.s);refreshAll();scheduleRender();pushHist('Preset '+p.name)};
 const x=document.createElement('button');x.textContent='×';x.title='Delete preset';x.onclick=()=>{const a=store.get('userPresets',[]);a.splice(i,1);store.set('userPresets',a);renderUserPresets()};box.append(b,x)})}
$('#savePreset').onclick=()=>{const a=store.get('userPresets',[]);a.push({name:'My look '+(a.length+1),s:settings()});store.set('userPresets',a);renderUserPresets();toast('Saved as “My look '+a.length+'”')};
$('#lutBtn').onclick=()=>$('#lutIn').click();
$('#lutIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{E.lut3=parseCube(await f.text());E.lut3Name=f.name.replace(/\.cube$/i,'');E.lut3Amt=100;refreshLutUI();scheduleRender();pushHist('LUT '+E.lut3Name);toast('LUT loaded: '+E.lut3Name)}catch(err){toast(err.message)}};
function refreshLutUI(){$('#lutRow').style.display=E.lut3?'block':'none';$('#lutName').textContent='LUT: '+E.lut3Name;$('#lutAmt').value=E.lut3Amt;$('#lutAmt').closest('.sl').querySelector('.top span:last-child').textContent=E.lut3Amt}
$('#lutAmt').oninput=e=>{E.lut3Amt=+e.target.value;refreshLutUI();scheduleRender()};$('#lutAmt').onchange=()=>pushHist('LUT amount');
$('#lutDel').onclick=()=>{E.lut3=null;refreshLutUI();scheduleRender();pushHist('Remove LUT')};
function fxColorsUI(){const t=E.fx.type;$('#duoRow').style.display=(t==='duotone'||t==='colorsplash')?'flex':'none';$('#fxC2').style.display=t==='duotone'?'':'none';$('#duoLbl').textContent=t==='colorsplash'?'Keep color':'Colors'}
