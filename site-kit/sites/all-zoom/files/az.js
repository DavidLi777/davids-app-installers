/* All Zoom — page logic. Works on its own (magnifier, reader, file mixer, guides) and as the
   control panel of the All Zoom app when served from http://localhost:7788 */
{
const $=id=>document.getElementById(id);
const store={get(k,d){try{const v=localStorage.getItem('az-'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('az-'+k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let toastT=0;
const say=t=>{const g=$('toast');if(!g)return;clearTimeout(toastT);if(!t){g.hidden=true;return}
  g.textContent=t;g.hidden=false;toastT=setTimeout(()=>{g.hidden=true},Math.min(12000,3500+t.length*45))};
const throttle=(fn,ms)=>{let t=0,last=null,timer=null;return(...a)=>{last=a;const now=Date.now();if(now-t>=ms){t=now;fn(...last)}else{clearTimeout(timer);timer=setTimeout(()=>{t=Date.now();fn(...last)},ms-(now-t))}}};
const DPR=()=>window.devicePixelRatio||1;

/* ================= page text size and colours ================= */
let fs=store.get('fs',18);
const applyFs=()=>{document.documentElement.style.setProperty('--fs',fs+'px');store.set('fs',fs)};applyFs();
$('txtUp').onclick=()=>{fs=Math.min(36,fs+2);applyFs()};$('txtDown').onclick=()=>{fs=Math.max(14,fs-2);applyFs()};
const origTheme=document.documentElement.getAttribute('data-theme');
function applyTheme(t){if(t)document.documentElement.setAttribute('data-theme',t);else if(origTheme)document.documentElement.setAttribute('data-theme',origTheme);else document.documentElement.removeAttribute('data-theme');$('theme').value=t;store.set('theme',t)}
applyTheme(store.get('theme',''));$('theme').onchange=e=>applyTheme(e.target.value);

/* ================= colour engine (shared by magnifier and whole-screen zoom) ================= */
const LUM=[.2126,.7152,.0722],I3=()=>[[1,0,0],[0,1,0],[0,0,1]];
const aff=(A,o=[0,0,0])=>({A,o});
const mm=(X,Y)=>X.map((r,i)=>Y[0].map((_,j)=>r.reduce((s,_,k)=>s+X[i][k]*Y[k][j],0)));
const mv=(X,v)=>X.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
const comp=(B,A)=>aff(mm(B.A,A.A),mv(B.A,A.o).map((x,i)=>x+B.o[i]));   // B after A
const gray=()=>aff([LUM,LUM,LUM]);
const satA=s=>aff(I3().map((r,i)=>r.map((x,j)=>s*x+(1-s)*LUM[j])));
const conA=c=>aff(I3().map(r=>r.map(x=>x*c)),[.5*(1-c),.5*(1-c),.5*(1-c)]);
const briA=b=>aff(I3().map(r=>r.map(x=>x*b)));
const invA=()=>aff(I3().map(r=>r.map(x=>-x)),[1,1,1]);
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const pair=(text,bg)=>{const t=hex(text),g=hex(bg);return aff([0,1,2].map(c=>LUM.map(l=>(g[c]-t[c])*l)),t)};
const inv3=m=>{const[a,b,c]=m[0],[d,e,f]=m[1],[g,h,i]=m[2];const A=e*i-f*h,B=-(d*i-f*g),C=d*h-e*g,D=a*A+b*B+c*C;
  return [[A/D,-(b*i-c*h)/D,(b*f-c*e)/D],[B/D,(a*i-c*g)/D,-(a*f-c*d)/D],[C/D,-(a*h-b*g)/D,(a*e-b*d)/D]]};
const RGB2LMS=[[17.8824,43.5161,4.11935],[3.45565,27.1554,3.86714],[.0299566,.184309,1.46709]],LMS2RGB=inv3(RGB2LMS);
const SIM={protan:[[0,2.02344,-2.52581],[0,1,0],[0,0,1]],deutan:[[1,0,0],[.494207,0,1.24827],[0,0,1]],tritan:[[1,0,0],[0,1,0],[-.395913,.801109,0]]};
const dalton=t=>{const S=mm(LMS2RGB,mm(SIM[t],RGB2LMS)),E=I3().map((r,i)=>r.map((x,j)=>x-S[i][j])),SH=[[0,0,0],[.7,1,0],[.7,0,1]];
  return aff(I3().map((r,i)=>r.map((x,j)=>x+mm(SH,E)[i][j])))};
const SCHEMES=[
 ['normal','Normal colours',()=>aff(I3())],['invert','Inverted',invA],['gray','Grayscale',gray],['graynv','Inverted grayscale',()=>comp(invA(),gray())],
 ['yb','Yellow text on black',()=>pair('#ffeb00','#000000')],['by','Black text on yellow',()=>pair('#000000','#ffeb00')],
 ['wb','White text on black',()=>pair('#ffffff','#000000')],['bw','Black on white, extra contrast',()=>comp(conA(1.5),pair('#000000','#ffffff'))],
 ['wblue','White text on blue',()=>pair('#ffffff','#0a2a8a')],['yblue','Yellow text on blue',()=>pair('#ffeb00','#0a2a8a')],
 ['gb','Green text on black',()=>pair('#3dff6e','#000000')],['cream','Black text on cream (softer)',()=>pair('#111111','#f7efd6')],
 ['sepia','Sepia',()=>aff([[.393,.769,.189],[.349,.686,.168],[.272,.534,.131]])],['warm','Warm — less blue light',()=>aff([[1,0,0],[0,.9,0],[0,0,.62]])],
 ['protan','Colour assist: red-weak (protan)',()=>dalton('protan')],['deutan','Colour assist: green-weak (deutan)',()=>dalton('deutan')],['tritan','Colour assist: blue-weak (tritan)',()=>dalton('tritan')]];
const SCH=Object.fromEntries(SCHEMES.map(s=>[s[0],s]));
function buildColour(c){let m=(SCH[c.scheme]||SCH.normal)[2]();
  if(c.tintS>0){const t=hex(c.tint),s=c.tintS/100;m=comp(aff([0,1,2].map(i=>[0,1,2].map(j=>(i===j?1-s:0)+s*t[i]*LUM[j]))),m)}
  m=comp(satA(c.sat/100),m);m=comp(conA(c.con/100),m);m=comp(briA(c.bri/100),m);if(c.invert)m=comp(invA(),m);return m}
const flat=m=>[...m.A[0],...m.A[1],...m.A[2],...m.o];
document.querySelectorAll('[data-scheme-select]').forEach(s=>s.innerHTML=SCHEMES.map(([v,l])=>`<option value="${v}">${l}</option>`).join(''));

/* ================= sample page ================= */
const sample=document.createElement('canvas');sample.width=1600;sample.height=1000;
{const c=sample.getContext('2d');c.fillStyle='#e9edf2';c.fillRect(0,0,1600,1000);c.fillStyle='#fff';c.fillRect(80,70,1440,860);c.fillStyle='#2b2f36';c.fillRect(80,70,1440,56);
 ['#ff5f57','#febc2e','#28c840'].forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.arc(118+i*30,98,9,0,7);c.fill()});
 c.fillStyle='#fff';c.font='600 22px system-ui';c.fillText('Letter to Grandma.txt',700,106);
 c.fillStyle='#111';c.font='700 46px Georgia';c.fillText('Dear Grandma,',150,220);c.font='26px Georgia';
 ['Thank you for the lovely scarf. It arrived on Tuesday and','I have worn it every day since. The garden is doing well —','the tomatoes are finally turning red and the roses are back.','We will visit on Saturday the 12th, around 2 in the afternoon.','I will bring the photos from the beach trip.'].forEach((l,i)=>c.fillText(l,150,290+i*44));
 c.font='15px Georgia';c.fillText('Small print: the bus leaves at 1:15 from stop 42, platform B.',150,560);
 ['E','F P','T O Z','L P E D','P E C F D'].forEach((r,i)=>{c.font=`700 ${110-i*20}px Arial`;c.textAlign='center';c.fillText(r,1220,250+i*110-i*i*6)});c.textAlign='left';
 c.fillStyle='#d62828';c.fillRect(150,640,140,80);c.fillStyle='#2a9d3f';c.fillRect(300,640,140,80);c.fillStyle='#ffd400';c.fillRect(450,640,300,80);c.fillStyle='#111';c.font='700 30px system-ui';c.fillText('Send letter',512,692);
 c.fillStyle='#555';c.font='11px system-ui';c.fillText('Tiny text you might miss: drag the view here to find it.',150,880);}

/* ================= magnifier state ================= */
const view=$('view'),ov=$('ov'),octx=ov.getContext('2d'),mini=$('mini'),mctx=mini.getContext('2d'),stage=$('stage'),video=$('src');
let SRC={el:sample,w:1600,h:1000,tw:1600,th:1000,live:false,kind:'sample',ver:1},stream=null,frozen=null,ROT=0,MIR=false;
function orient(){SRC.w=ROT%2?SRC.th:SRC.tw;SRC.h=ROT%2?SRC.tw:SRC.th}
let z=store.get('zoom',3),cx=800,cy=500,lensPt=null,viewMode=store.get('view','full');
const Q0={res:'auto',fps:'30',hint:'text',scale:'1',mode:'3',sharp:60};
let Q=Object.assign({},Q0,store.get('quality',{}));
const C0={scheme:'normal',tint:'#ffb000',tintS:0,con:100,bri:100,sat:100,invert:false,repFrom:'#d62828',repTo:'#ffeb00',repTol:0};
let COL=Object.assign({},C0,store.get('colour',{}));let colM=buildColour(COL);
const pxr=()=>DPR()*(+Q.scale);
function setSource(el,w,h,live,kind){SRC={el,tw:w,th:h,w,h,live,kind,ver:SRC.ver+1};orient();cx=SRC.w/2;cy=SRC.h/2;OCR=null;$('camBar').hidden=kind!=='camera';
  $('srcBadge').textContent={sample:'Sample page',screen:'Your screen',camera:'Camera',picture:'Picture',frozen:'Frozen picture'}[kind]||kind}
function fit(){const r=pxr();for(const c of [view,ov]){const w=Math.round(c.clientWidth*r),h=Math.round(c.clientHeight*r);if(c.width!==w||c.height!==h){c.width=w;c.height=h}}
  const m=DPR(),w=Math.round(mini.clientWidth*m),h=Math.round(mini.clientHeight*m);if(mini.width!==w||mini.height!==h){mini.width=w;mini.height=h}}
const ro=new ResizeObserver(fit);ro.observe(view);ro.observe(mini);

/* panes: where each part of the picture is drawn */
const baseScale=()=>Math.min(view.width/SRC.w,view.height/SRC.h);
function zoomRegion(pw,ph){const s=baseScale()*z,w=pw/s,h=ph/s;
  cx=Math.min(Math.max(cx,Math.min(w/2,SRC.w/2)),Math.max(SRC.w-w/2,SRC.w/2));cy=Math.min(Math.max(cy,Math.min(h/2,SRC.h/2)),Math.max(SRC.h-h/2,SRC.h/2));
  return {sx:cx-w/2,sy:cy-h/2,sw:w,sh:h}}
function overPane(x,y,w,h){const f=Math.min(w/SRC.w,h/SRC.h),dw=SRC.w*f,dh=SRC.h*f;return {kind:'over',x:x+(w-dw)/2,y:y+(h-dh)/2,w:dw,h:dh,sx:0,sy:0,sw:SRC.w,sh:SRC.h}}
function panes(){const W=view.width,H=view.height;
  if(viewMode==='split'){const side=W>=H*1.2;const a=side?[0,0,W/2,H]:[0,0,W,H/2],b=side?[W/2,0,W/2,H]:[0,H/2,W,H/2];
    return [overPane(...a),{kind:'zoom',x:b[0],y:b[1],w:b[2],h:b[3],...zoomRegion(b[2],b[3])}]}
  if(viewMode==='docked'){const sh=Math.round(H*.38);return [overPane(0,0,W,H-sh),{kind:'zoom',x:0,y:H-sh,w:W,h:sh,...zoomRegion(W,sh)}]}
  if(viewMode==='line'){const o=overPane(0,0,W,H),Lh=Math.max(60,+$('lensSize').value*DPR()*.45),p=lensPt||{x:W/2,y:H/2};
    const sp=toSrc(o,p.x,p.y);cx=sp.x;cy=sp.y;const s=o.w/SRC.w*z,w=W/s,h=Lh/s;
    return [o,{kind:'lens',x:0,y:p.y-Lh/2,w:W,h:Lh,sx:cx-w/2,sy:cy-h/2,sw:w,sh:h,circle:false}]}
  if(viewMode==='lens'){const o=overPane(0,0,W,H),L=+$('lensSize').value*DPR(),p=lensPt||{x:W/2,y:H/2};
    const sp=toSrc(o,p.x,p.y);cx=sp.x;cy=sp.y;const s=o.w/SRC.w*z,w=L/s,h=L/s;
    return [o,{kind:'lens',x:p.x-L/2,y:p.y-L/2,w:L,h:L,sx:cx-w/2,sy:cy-h/2,sw:w,sh:h,circle:$('lensShape').value==='circle'}]}
  return [{kind:'zoom',x:0,y:0,w:W,h:H,...zoomRegion(W,H)}]}
const toSrc=(p,x,y)=>({x:p.sx+(x-p.x)/p.w*p.sw,y:p.sy+(y-p.y)/p.h*p.sh});
const toDst=(p,x,y)=>({x:p.x+(x-p.sx)/p.sw*p.w,y:p.y+(y-p.sy)/p.sh*p.h});
/* draw part of the (rotated / mirrored) source onto a 2D canvas */
function drawSrc(g,sx,sy,sw,sh,dx,dy,dw,dh,clip=true){g.save();if(clip){g.beginPath();g.rect(dx,dy,dw,dh);g.clip()}
  const kx=dw/sw,ky=dh/sh;g.translate(dx-sx*kx,dy-sy*ky);g.scale(kx,ky);if(MIR){g.translate(SRC.w,0);g.scale(-1,1)}
  if(ROT===1)g.transform(0,1,-1,0,SRC.th,0);else if(ROT===2)g.transform(-1,0,0,-1,SRC.tw,SRC.th);else if(ROT===3)g.transform(0,-1,1,0,0,SRC.tw);
  try{g.drawImage(SRC.el,0,0)}catch(e){}g.restore()}
let lastPanes=[];
function hitPane(x,y){for(let i=lastPanes.length-1;i>=0;i--){const p=lastPanes[i];if(x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.h){if(p.circle&&Math.hypot(x-p.x-p.w/2,y-p.y-p.h/2)>p.w/2)continue;return p}}return null}

const mainPane=()=>lastPanes.find(p=>p.kind==='zoom')||lastPanes.find(p=>p.kind==='lens')||lastPanes[0];

/* ================= GPU renderer ================= */
const VS=`#version 300 es
out vec2 v;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));v=p;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}`;
const FS=`#version 300 es
precision highp float;
uniform sampler2D T;uniform vec2 S;uniform vec4 R;uniform int M;uniform float K;uniform mat3 X;uniform vec3 O;uniform vec3 Cc;uniform int Ro;uniform int Mi;uniform vec3 RF;uniform vec3 RT;uniform float RTol;
in vec2 v;out vec4 o;
vec4 w4(float x){float x2=x*x,x3=x2*x;return vec4(-.5*x3+x2-.5*x,1.5*x3-2.5*x2+1.,-1.5*x3+2.*x2+.5*x,.5*x3-.5*x2);}
vec3 px(vec2 i){return texelFetch(T,ivec2(clamp(i,vec2(0),S-1.)),0).rgb;}
vec3 bic(vec2 uv){vec2 p=uv*S-.5,f=fract(p),i=floor(p);vec4 wx=w4(f.x),wy=w4(f.y);vec3 c=vec3(0);
  for(int y=0;y<4;y++){vec3 r=vec3(0);for(int x=0;x<4;x++)r+=px(i+vec2(x-1,y-1))*wx[x];c+=r*wy[y];}return c;}
void main(){if(v.x>1.||v.y>1.)discard;if(Cc.z>0.&&distance(gl_FragCoord.xy,Cc.xy)>Cc.z)discard;
  vec2 uv=R.xy+v*R.zw;if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.){o=vec4(0,0,0,1);return;}if(Mi==1)uv.x=1.-uv.x;
  if(Ro==1)uv=vec2(uv.y,1.-uv.x);else if(Ro==2)uv=1.-uv;else if(Ro==3)uv=vec2(1.-uv.y,uv.x);vec3 c;
  if(M==0)c=px(floor(uv*S));else if(M==1)c=texture(T,uv).rgb;
  else{c=bic(uv);if(K>0.){vec2 t=1./S;vec3 a=texture(T,uv+vec2(t.x,0)).rgb,b=texture(T,uv-vec2(t.x,0)).rgb,d=texture(T,uv+vec2(0,t.y)).rgb,e=texture(T,uv-vec2(0,t.y)).rgb;
    vec3 s=c+(c-(a+b+d+e)*.25)*K*2.5;if(M==3){vec3 mn=min(min(min(a,b),min(d,e)),c),mx=max(max(max(a,b),max(d,e)),c);s=clamp(s,mn,mx);}c=s;}}
  c=clamp(c,0.,1.);if(RTol>0.){float dd=distance(c,RF);c=mix(RT,c,smoothstep(RTol*.55,RTol,dd));}
  c=clamp(X*c+O,0.,1.);o=vec4(c,1);}`;
let gl=null,ctx=null,U={},tex=null,texW=0,texH=0,upVer=-1,newFrame=true,glLost=false;
function initGL(){try{gl=view.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});
  if(gl){const sh=(t,src)=>{const x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
    const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
    for(const n of ['T','S','R','M','K','X','O','Cc','Ro','Mi','RF','RT','RTol'])U[n]=gl.getUniformLocation(pr,n);
    gl.bindVertexArray(gl.createVertexArray());tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);}
}catch(e){console.warn('WebGL off:',e);gl=null}}
initGL();
view.addEventListener('webglcontextlost',e=>{e.preventDefault();glLost=true});
view.addEventListener('webglcontextrestored',()=>{texW=texH=0;upVer=-1;newFrame=true;initGL();glLost=false});
if(!gl){ctx=view.getContext('2d');$('qEngine').textContent='Basic (no GPU)';[...$('qMode').options].forEach(o=>{if(+o.value>1)o.disabled=true});if(+Q.mode>1)Q.mode='1'}
function upload(){gl.bindTexture(gl.TEXTURE_2D,tex);
  if(SRC.tw!==texW||SRC.th!==texH){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,SRC.tw,SRC.th,0,gl.RGBA,gl.UNSIGNED_BYTE,SRC.el);texW=SRC.tw;texH=SRC.th}
  else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,SRC.el)}
const colMajor=A=>[A[0][0],A[1][0],A[2][0],A[0][1],A[1][1],A[2][1],A[0][2],A[1][2],A[2][2]];
function glPass(p){const H=view.height;gl.viewport(Math.round(p.x),Math.round(H-p.y-p.h),Math.round(p.w),Math.round(p.h));
  gl.uniform4f(U.R,p.sx/SRC.w,p.sy/SRC.h,p.sw/SRC.w,p.sh/SRC.h);
  gl.uniform3f(U.Cc,p.circle?p.x+p.w/2:0,p.circle?H-p.y-p.h/2:0,p.circle?p.w/2:0);gl.drawArrays(gl.TRIANGLES,0,3)}
function cssFilter(){const s=COL.scheme;return `${s==='gray'||s==='graynv'?'grayscale(1) ':''}${s==='sepia'?'sepia(1) ':''}contrast(${COL.con}%) brightness(${COL.bri}%) saturate(${COL.sat}%)${(s==='invert'||s==='graynv'||s==='yb'||s==='wb'||s==='gb')!==COL.invert?' invert(1)':''}`}
function pass2d(p){ctx.save();if(p.circle){ctx.beginPath();ctx.arc(p.x+p.w/2,p.y+p.h/2,p.w/2,0,7);ctx.clip()}
  ctx.imageSmoothingEnabled=Q.mode!=='0';ctx.imageSmoothingQuality='high';ctx.filter=cssFilter();drawSrc(ctx,p.sx,p.sy,p.sw,p.sh,p.x,p.y,p.w,p.h);ctx.restore()}
let frames=0,fpsSeen=0,fpsT=performance.now();
function watchFrames(){if(video.requestVideoFrameCallback){const f=()=>{newFrame=true;frames++;if(SRC.el===video)video.requestVideoFrameCallback(f)};video.requestVideoFrameCallback(f)}}
function draw(){try{drawFrame()}catch(e){console.warn('draw',e)}requestAnimationFrame(draw)}
function drawFrame(){
  if(view.width&&(SRC.el!==video||video.readyState>=2)){
    if(SRC.el===video){SRC.tw=video.videoWidth||SRC.tw;SRC.th=video.videoHeight||SRC.th;orient()}
    lastPanes=panes();
    if(glLost){}else if(gl){if(SRC.live?(newFrame||!video.requestVideoFrameCallback):upVer!==SRC.ver){upload();upVer=SRC.ver;newFrame=false;if(SRC.live&&!video.requestVideoFrameCallback)frames++}
      gl.viewport(0,0,view.width,view.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1i(U.T,0);gl.uniform2f(U.S,SRC.tw,SRC.th);gl.uniform1i(U.Ro,ROT);gl.uniform1i(U.Mi,MIR?1:0);gl.uniform1i(U.M,+Q.mode);gl.uniform1f(U.K,Q.sharp/100);
      gl.uniformMatrix3fv(U.X,false,colMajor(colM.A));gl.uniform3f(U.O,...colM.o);gl.uniform3f(U.RF,...hex(COL.repFrom));gl.uniform3f(U.RT,...hex(COL.repTo));gl.uniform1f(U.RTol,COL.repTol/100);lastPanes.forEach(glPass)}
    else{ctx.fillStyle='#000';ctx.fillRect(0,0,view.width,view.height);lastPanes.forEach(pass2d);if(SRC.live)frames++}
    drawOverlay();drawMini();if(shotWanted){shotWanted=false;saveShot()}
  }
  const now=performance.now();if(now-fpsT>1000){fpsSeen=Math.round(frames*1000/(now-fpsT));frames=0;fpsT=now;info()}}
requestAnimationFrame(()=>{fit();draw()});
function drawOverlay(){const d=DPR();octx.clearRect(0,0,ov.width,ov.height);
  if($('readLine').checked){const y=ptrY??ov.height/2,h=Math.max(24*d,ov.height*.05);octx.fillStyle='rgba(255,212,0,.22)';octx.fillRect(0,y-h/2,ov.width,h);octx.fillStyle='#ffd400';octx.fillRect(0,y-h/2-2*d,ov.width,3*d);octx.fillRect(0,y+h/2,ov.width,3*d)}
  for(const p of lastPanes){
    if(p.kind==='lens'){octx.lineWidth=4*d;octx.strokeStyle='#ffd400';octx.beginPath();if(p.circle)octx.arc(p.x+p.w/2,p.y+p.h/2,p.w/2,0,7);else octx.rect(p.x,p.y,p.w,p.h);octx.stroke()}
    const zpp=lastPanes.find(q=>q.kind==='zoom');if(p.kind==='over'&&zpp){const zp=zpp,a=toDst(p,zp.sx,zp.sy),b=toDst(p,zp.sx+zp.sw,zp.sy+zp.sh);
      octx.lineWidth=3*d;octx.strokeStyle='#ffd400';octx.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y)}
    if(p.kind==='zoom'&&lastPanes.length>1){octx.fillStyle='#ffd400';if(viewMode==='docked')octx.fillRect(0,p.y-2*d,ov.width,4*d);else if(p.x>0)octx.fillRect(p.x-2*d,0,4*d,ov.height);else octx.fillRect(0,p.y-2*d,ov.width,4*d)}
    if(p.kind!=='over'&&OCR&&OCR.ver===SRC.ver){const box=(w,col)=>{const a=toDst(p,w.x0,w.y0),b=toDst(p,w.x1,w.y1);octx.lineWidth=4*d;octx.strokeStyle=col;octx.strokeRect(a.x-3*d,a.y-3*d,b.x-a.x+6*d,b.y-a.y+6*d)};
      if(p.circle){octx.save();octx.beginPath();octx.arc(p.x+p.w/2,p.y+p.h/2,p.w/2,0,7);octx.clip()}
      if(READ.cur>=0&&OCR.words[READ.cur])box(OCR.words[READ.cur],'#ffd400');(FIND.hits[FIND.i]||[]).forEach(i=>box(OCR.words[i],'#0a5cff'));
      if(p.circle)octx.restore()}}}
function drawMini(){const showMini=viewMode==='full';mini.parentElement.style.display=showMini?'':'none';if(!showMini||!mini.width)return;
  const p=lastPanes[0],ms=Math.min(mini.width/SRC.w,mini.height/SRC.h),ox=(mini.width-SRC.w*ms)/2,oy=(mini.height-SRC.h*ms)/2;
  mctx.fillStyle='#222';mctx.fillRect(0,0,mini.width,mini.height);drawSrc(mctx,0,0,SRC.w,SRC.h,ox,oy,SRC.w*ms,SRC.h*ms)
  mctx.strokeStyle='#ffd400';mctx.lineWidth=3*DPR();mctx.strokeRect(ox+p.sx*ms,oy+p.sy*ms,p.sw*ms,p.sh*ms)}
const MODES={0:'Pixel-exact',1:'Smooth',2:'Bicubic + sharpening',3:'Enhanced'};
function info(){const p=mainPane();if(!p)return;
  const src=SRC.live?`Receiving ${SRC.w} × ${SRC.h} at ${fpsSeen} frames per second`:`${$('srcBadge').textContent} ${SRC.w} × ${SRC.h}`;
  $('qInfo').textContent=`${src} · showing ${Math.round(p.sw)} × ${Math.round(p.sh)} source pixels on ${Math.round(p.w)} × ${Math.round(p.h)} drawn pixels · ${MODES[Q.mode]}.`}

/* ================= zoom, views, interaction ================= */
const ZSTEPS=[1,1.25,1.5,1.75,2,2.5,3,3.5,4,5,6,7,8,10,12,14,16,20,24,28,32,36,42,48,54,60,64];
const stepZ=(v,d)=>{const inc=$('mInc').value;if(inc!=='preset')return Math.min(64,Math.max(1,v+(+inc)*d));return d>0?(ZSTEPS.find(s=>s>v+1e-6)||64):([...ZSTEPS].reverse().find(s=>s<v-1e-6)||1)};
for(const id of ['mInc','panSpeed','readLine']){const el=$(id),k='m-'+id,v=store.get(k,null);if(v!==null){if(el.type==='checkbox')el.checked=v;else el.value=v}
  el.addEventListener('change',()=>store.set(k,el.type==='checkbox'?el.checked:el.value))}
const fmtZ=v=>(Math.round(v*100)/100)+'×';
function setZoom(v,px,py){v=Math.min(64,Math.max(1,v));const p=mainPane();
  if(px!==undefined&&p&&p.kind==='zoom'){const f=toSrc(p,px,py);z=v;const n=zoomRegion(p.w,p.h);const fx=(px-p.x)/p.w,fy=(py-p.y)/p.h;cx=f.x-(fx-.5)*n.sw;cy=f.y-(fy-.5)*n.sh}else z=v;
  $('mZoom').value=z;$('zOutV').textContent=fmtZ(z);store.set('zoom',z)}
setZoom(z);
$('mZoom').oninput=e=>setZoom(+e.target.value);$('zIn').onclick=()=>setZoom(stepZ(z,1));$('zOut').onclick=()=>setZoom(stepZ(z,-1));
$('centerBtn').onclick=()=>{cx=SRC.w/2;cy=SRC.h/2};
function showViewCtl(){const lens=viewMode==='lens'||viewMode==='line';$('lensL').hidden=!lens;$('lensShapeL').hidden=viewMode!=='lens';stage.classList.toggle('lens',lens);$('viewSel').value=viewMode;store.set('view',viewMode)}
$('viewSel').onchange=e=>{viewMode=e.target.value;lensPt=null;showViewCtl()};showViewCtl();
const pts=new Map();let pinch0=null,dragPane=null,ptrY=null;
const loc=e=>{const b=stage.getBoundingClientRect(),r=pxr();return {x:(e.clientX-b.left)*r,y:(e.clientY-b.top)*r}};
stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const l=loc(e);dragPane=hitPane(l.x,l.y);stage.classList.add('drag');
  if(dragPane&&dragPane.kind==='over'&&viewMode!=='lens'){const s=toSrc(dragPane,l.x,l.y);cx=s.x;cy=s.y}
  if(pts.size===2){const [a,b]=[...pts.values()];pinch0={d:Math.hypot(a.x-b.x,a.y-b.y),z}}});
stage.addEventListener('pointermove',e=>{const l=loc(e);ptrY=l.y;if(viewMode==='lens'||viewMode==='line')lensPt=l;
  else if(!pts.size){const p=hitPane(l.x,l.y);if(p&&p.kind==='over'){const s=toSrc(p,l.x,l.y);cx=s.x;cy=s.y}}
  hoverAt(l);const p0=pts.get(e.pointerId);if(!p0)return;
  if(pts.size===2&&pinch0){pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const [a,b]=[...pts.values()];setZoom(pinch0.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch0.d);return}
  if(dragPane&&dragPane.kind==='zoom'){const k=pxr()*dragPane.sw/dragPane.w;cx-=(e.clientX-p0.x)*k;cy-=(e.clientY-p0.y)*k}
  else if(dragPane&&dragPane.kind==='over'&&viewMode!=='lens'){const s=toSrc(dragPane,l.x,l.y);cx=s.x;cy=s.y}
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY})});
const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch0=null;if(!pts.size){stage.classList.remove('drag');dragPane=null}};
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);stage.addEventListener('pointerleave',()=>{$('bubble').style.display='none'});
stage.addEventListener('wheel',e=>{e.preventDefault();const l=loc(e);setZoom(z*(e.deltaY<0?1.15:1/1.15),l.x,l.y)},{passive:false});
stage.addEventListener('dblclick',e=>{const l=loc(e),p=hitPane(l.x,l.y);if(!p)return;const s=toSrc(p,l.x,l.y);readFromPoint(s.x,s.y)});
stage.addEventListener('keydown',e=>{const p=mainPane();const step=p?p.sw*(+$('panSpeed').value||.1):50;const m={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
  if(m){cx+=m[0];cy+=m[1];if(lensPt&&(viewMode==='lens'||viewMode==='line')){lensPt={x:lensPt.x+m[0]*p.w/p.sw,y:lensPt.y+m[1]*p.h/p.sh}}e.preventDefault()}
  else if(e.key==='+'||e.key==='='){setZoom(stepZ(z,1));e.preventDefault()}else if(e.key==='-'||e.key==='_'){setZoom(stepZ(z,-1));e.preventDefault()}
  else if(e.key==='0'){cx=SRC.w/2;cy=SRC.h/2}else if((e.key==='f'||e.key==='F')&&!$('freezeBtn').hidden){$('freezeBtn').click()}else if(e.key==='Escape'){$('bubble').style.display='none';stopReading()}});

/* ================= picture quality ================= */
const QI={qRes:'res',qFps:'fps',qHint:'hint',qScale:'scale',qMode:'mode',qSharp:'sharp'};
function showQ(){for(const [id,k] of Object.entries(QI))$(id).value=Q[k];$('qSharpV').textContent=Q.sharp;$('qSharp').disabled=+Q.mode<2;store.set('quality',Q);info()}
const capC=()=>{const c={frameRate:{ideal:+Q.fps}};if(Q.res==='auto'){c.width={ideal:7680};c.height={ideal:4320};c.resizeMode='none'}
  else{const [w,h]=Q.res.split('x').map(Number);c.width={ideal:w,max:w};c.height={ideal:h,max:h};c.resizeMode='crop-and-scale'}return c};
async function applyCap(){if(!stream)return;const t=stream.getVideoTracks()[0];try{t.contentHint=Q.hint}catch(e){}try{await t.applyConstraints(capC())}catch(e){say('Kept the previous resolution: '+e.message)}}
for(const [id,k] of Object.entries(QI))$(id).addEventListener('input',e=>{Q[k]=e.target.type==='range'?+e.target.value:e.target.value;if(k==='scale')fit();if(['res','fps','hint'].includes(k))applyCap();showQ()});
const toggler=(btn,panel)=>$(btn).onclick=e=>{const open=$(panel).hidden;$(panel).hidden=!open;e.currentTarget.setAttribute('aria-expanded',open)};
toggler('qBtn','quality');toggler('colBtn','colours');
$('qReset').onclick=()=>{Q=Object.assign({},Q0);fit();applyCap();showQ()};
$('qText').onclick=()=>{Object.assign(Q,{res:'auto',hint:'text',mode:gl?'3':'1',sharp:75});Object.assign(COL,{con:130});applyCap();showQ();showCol()};
$('qPhoto').onclick=()=>{Object.assign(Q,{res:'auto',fps:'60',hint:'motion',mode:gl?'2':'1',sharp:30});Object.assign(COL,{con:100,sat:110});applyCap();showQ();showCol()};
showQ();

/* ================= colours ================= */
const CI={scheme:'scheme',tint:'tint',tintS:'tintS',qCon:'con',qBri:'bri',qSat:'sat',repFrom:'repFrom',repTo:'repTo',repTol:'repTol'};
function showCol(){for(const [id,k] of Object.entries(CI))$(id).value=COL[k];$('tintV').textContent=COL.tintS+'%';$('qConV').textContent=COL.con+'%';$('qBriV').textContent=COL.bri+'%';$('qSatV').textContent=COL.sat+'%';$('repTolV').textContent=COL.repTol?COL.repTol+'%':'Off';
  $('invBtn').setAttribute('aria-pressed',COL.invert);colM=buildColour(COL);store.set('colour',COL);if($('colWhole').checked)sendWholeColour()}
for(const [id,k] of Object.entries(CI))$(id).addEventListener('input',e=>{COL[k]=e.target.type==='range'?+e.target.value:e.target.value;showCol()});
$('invBtn').onclick=()=>{COL.invert=!COL.invert;showCol()};$('colReset').onclick=()=>{COL=Object.assign({},C0);showCol()};
$('colWhole').onchange=()=>{if($('colWhole').checked)sendWholeColour()};
showCol();

/* ================= sources ================= */
$('srcSel').onchange=()=>{const v=$('srcSel').value;$('startBtn').textContent=v==='picture'?'Open a picture':v==='sample'?'Show sample':'Start'};
async function stopStream(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;frozen=null;$('stopBtn').hidden=true;$('freezeBtn').hidden=true;$('freezeBtn').setAttribute('aria-pressed','false')}
async function startLive(kind){
  try{if(kind==='screen'){if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia)throw Object.assign(new Error('This browser can’t share the screen. Phones and tablets don’t allow it — use the built-in zoom steps at the bottom of the page.'),{plain:1});
      stream=await navigator.mediaDevices.getDisplayMedia({video:Object.assign({cursor:'always'},capC()),audio:false});try{stream.getVideoTracks()[0].contentHint=Q.hint}catch(e){}}
    else{const id=$('camSel').value;stream=await navigator.mediaDevices.getUserMedia({video:Object.assign({width:{ideal:3840},height:{ideal:2160}},id?{deviceId:{exact:id}}:{facingMode:'environment'}),audio:false})}}
  catch(e){say(e.plain?e.message:e&&e.name==='NotAllowedError'?'Sharing was cancelled or blocked. If All Zoom is open inside the Claude app, start the All Zoom app so it opens in your web browser — screen and camera sharing work there.':'Couldn’t start: '+(e&&e.message||'unknown error'));stream=null;return}
  video.srcObject=stream;await video.play().catch(()=>{});
  await new Promise(r=>{if(video.videoWidth)r();else video.onloadedmetadata=()=>r()});
  setSource(video,video.videoWidth,video.videoHeight,true,kind);newFrame=true;watchFrames();say('');
  $('stopBtn').hidden=false;$('freezeBtn').hidden=false;if(kind==='camera')setupCamera();stream.getVideoTracks()[0].onended=()=>{stopStream();setSource(sample,1600,1000,false,'sample')};stage.focus()}
$('startBtn').onclick=async()=>{const v=$('srcSel').value;if(v==='picture'){$('picFile').click();return}
  await stopStream();if(v==='sample'){setSource(sample,1600,1000,false,'sample');return}startLive(v)};
$('stopBtn').onclick=()=>{stopStream();setSource(sample,1600,1000,false,'sample')};
$('picFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const bmp=await createImageBitmap(f);const c=document.createElement('canvas');c.width=bmp.width;c.height=bmp.height;c.getContext('2d').drawImage(bmp,0,0);
  await stopStream();setSource(c,c.width,c.height,false,'picture');setZoom(Math.max(z,1))}catch(err){say('That picture couldn’t be opened.')}e.target.value=''};
$('freezeBtn').onclick=e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',on);
  if(on){const c=document.createElement('canvas');c.width=video.videoWidth;c.height=video.videoHeight;c.getContext('2d').drawImage(video,0,0);frozen=c;const k=[cx,cy];setSource(c,c.width,c.height,false,'frozen');[cx,cy]=k}
  else if(stream){const k=[cx,cy];setSource(video,video.videoWidth,video.videoHeight,true,stream.getVideoTracks()[0].label.toLowerCase().includes('camera')?'camera':'screen');[cx,cy]=k;newFrame=true;watchFrames()}};
const pip=$('pipVid');
if(!document.pictureInPictureEnabled||!view.captureStream)$('pipBtn').hidden=true;
$('pipBtn').onclick=async()=>{try{if(document.pictureInPictureElement){await document.exitPictureInPicture();return}if(!pip.srcObject)pip.srcObject=view.captureStream(30);await pip.play();await pip.requestPictureInPicture()}
  catch(e){say('The pop-out window isn’t allowed here. Try Full screen, or open All Zoom in Chrome, Edge or Safari.')}};
$('fsBtn').onclick=()=>{const p=stage.requestFullscreen?stage.requestFullscreen():null;if(p&&p.catch)p.catch(()=>say('Full screen isn’t allowed here.'))};

/* ================= camera controls, rotate, mirror, save ================= */
let camTrack=null,autoOn=false,lightTimer=0;
async function setupCamera(){camTrack=stream&&stream.getVideoTracks()[0];if(!camTrack)return;
  try{const devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput'),cur=camTrack.getSettings().deviceId;
    $('camSel').innerHTML=devs.map((d,i)=>`<option value="${esc(d.deviceId)}" ${d.deviceId===cur?'selected':''}>${esc(d.label||'Camera '+(i+1))}</option>`).join('')}catch(e){}
  const c=camTrack.getCapabilities?camTrack.getCapabilities():{},st=camTrack.getSettings?camTrack.getSettings():{};
  $('torchBtn').hidden=!c.torch;$('autoLightL').hidden=!c.torch;$('torchBtn').setAttribute('aria-pressed',!!st.torch);
  const rng=(id,lab,cap,val)=>{$(lab).hidden=!cap;if(cap){const r=$(id);r.min=cap.min;r.max=cap.max;r.step=cap.step||((cap.max-cap.min)/100);r.value=val??cap.min}};
  rng('camZoom','camZoomL',c.zoom,st.zoom);rng('camExp','camExpL',c.exposureCompensation,st.exposureCompensation);
  $('camFocusL').hidden=!(c.focusMode&&c.focusMode.length>1);
  clearInterval(lightTimer);lightTimer=setInterval(autoLight,1200)}
const camSet=async adv=>{try{await camTrack.applyConstraints({advanced:[adv]})}catch(e){say('The camera didn’t accept that change.')}};
$('camSel').onchange=async()=>{if(SRC.kind!=='camera'&&!(stream&&$('srcSel').value==='camera'))return;await stopStream();startLive('camera')};
$('torchBtn').onclick=e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',on);autoOn=false;camSet({torch:on})};
$('camZoom').oninput=throttle(e=>camSet({zoom:+$('camZoom').value}),150);
$('camExp').oninput=throttle(e=>camSet({exposureCompensation:+$('camExp').value}),150);
$('camFocus').onchange=e=>camSet({focusMode:e.target.value});
const lum=document.createElement('canvas');lum.width=32;lum.height=18;
function autoLight(){if(!camTrack||camTrack.readyState!=='live'||!$('autoLight').checked||SRC.el!==video)return;
  const g=lum.getContext('2d',{willReadFrequently:true});g.drawImage(video,0,0,32,18);const d=g.getImageData(0,0,32,18).data;let t=0;for(let i=0;i<d.length;i+=4)t+=d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722;
  const avg=t/(d.length/4)/255,on=$('torchBtn').getAttribute('aria-pressed')==='true';
  if(avg<.22&&!on){autoOn=true;$('torchBtn').setAttribute('aria-pressed','true');camSet({torch:true})}
  else if(avg>.7&&on&&autoOn){autoOn=false;$('torchBtn').setAttribute('aria-pressed','false');camSet({torch:false})}}
$('rotBtn').onclick=()=>{ROT=(ROT+1)%4;orient();cx=SRC.w/2;cy=SRC.h/2;OCR=null;$('rotBtn').textContent='Rotate'+(ROT?` (${ROT*90}°)`:'')};
$('mirBtn').onclick=e=>{MIR=!MIR;e.currentTarget.setAttribute('aria-pressed',MIR);cx=SRC.w-cx;OCR=null};
let shotWanted=false;$('shotBtn').onclick=()=>{shotWanted=true};
function saveShot(){view.toBlob(b=>{if(!b)return;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='all-zoom-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.png';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  say(window.top!==window&&!local?'If nothing downloaded, saving isn’t allowed inside this viewer: start the All Zoom app and save from its page.':'Picture saved to your downloads.')},'image/png')}

/* record video, QR codes, keep screen on */
let rec=null,recChunks=[];
$('recBtn').onclick=e=>{const b=e.currentTarget;if(rec){rec.stop();return}
  if(!window.MediaRecorder||!view.captureStream){say('Recording video isn’t possible in this browser.');return}
  const type=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t))||'';
  try{rec=new MediaRecorder(view.captureStream(30),type?{mimeType:type,videoBitsPerSecond:8e6}:{})}catch(err){say('Recording couldn’t start: '+err.message);return}
  recChunks=[];rec.ondataavailable=ev=>{if(ev.data.size)recChunks.push(ev.data)};
  rec.onstop=()=>{const blob=new Blob(recChunks,{type:rec.mimeType||'video/webm'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);
    a.download='all-zoom-video-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+(rec.mimeType.includes('mp4')?'.mp4':'.webm');document.body.appendChild(a);a.click();a.remove();
    rec=null;b.setAttribute('aria-pressed','false');b.textContent='Record video';say('Video saved to your downloads.')};
  rec.start(1000);b.setAttribute('aria-pressed','true');b.textContent='Stop recording'};
$('qrBtn').onclick=async()=>{if(!('BarcodeDetector' in window)){say('Reading QR codes and barcodes needs Chrome or Edge on Android, Mac or ChromeOS, or Safari. This browser doesn’t offer it.');return}
  const k=Math.min(1,2400/Math.max(SRC.w,SRC.h)),c=document.createElement('canvas');c.width=Math.round(SRC.w*k);c.height=Math.round(SRC.h*k);drawSrc(c.getContext('2d'),0,0,SRC.w,SRC.h,0,0,c.width,c.height);
  try{const codes=await new BarcodeDetector().detect(c);if(!codes.length){say('No QR code or barcode found. Hold it steady and fill more of the picture.');return}
    const t=codes.map(x=>x.rawValue).join('  ·  ');const b=codes[0].boundingBox;cx=(b.x+b.width/2)/k;cy=(b.y+b.height/2)/k;
    const ws=t.split(/\s+/).filter(Boolean);OCR={ver:-1,at:Date.now(),full:false,words:ws.map(w=>({t:w,x0:0,y0:0,x1:0,y1:0})),lines:[{ws:ws.map((_,i)=>i)}]};renderText();
    say('Found: '+t);speakFrom(0);location.hash='reader'}catch(err){say('Couldn’t read codes: '+err.message)}};
let wl=null;const getWake=async()=>{try{wl=await navigator.wakeLock.request('screen')}catch(e){say('Keeping the screen on isn’t allowed here.');$('wake').checked=false}};
$('wake').onchange=e=>{if(!('wakeLock' in navigator)){say('Keeping the screen on isn’t supported in this browser.');e.target.checked=false;return}if(e.target.checked)getWake();else if(wl){wl.release();wl=null}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&$('wake').checked&&!wl)getWake()});

/* ================= page tools ================= */
let PT=store.get('pt',{});
if(window.AZTools){AZTools.apply(PT);AZTools.bind($('ptBox'),()=>PT,s=>{PT=s;store.set('pt',s);AZTools.apply(s)})}

/* ================= reader: text recognition + speech ================= */
let OCR=null,worker=null,busy=false;
const READ={words:[],cur:-1,on:false,paused:false,token:0},FIND={hits:[],i:0,q:''};
const rs=t=>{$('rdStatus').textContent=t};
const prog=v=>{$('prog').style.display=v==null?'none':'block';$('prog').firstElementChild.style.width=((v||0)*100)+'%'};
const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('could not load '+src));document.head.appendChild(s)});
async function getWorker(){if(worker)return worker;const base=new URL('vendor/',location.href).href;rs('Loading the text reader (first time only)…');prog(0);
  if(!window.Tesseract)await loadScript(base+'tesseract.min.js');
  worker=await Tesseract.createWorker('eng',1,{workerPath:base+'worker.min.js',corePath:base+'core',langPath:base+'lang',workerBlobURL:false,
    logger:m=>{if(m.status==='recognizing text')prog(m.progress)}});return worker}
function frameCanvas(sx,sy,sw,sh){sx=Math.max(0,Math.floor(sx));sy=Math.max(0,Math.floor(sy));sw=Math.min(SRC.w-sx,Math.ceil(sw));sh=Math.min(SRC.h-sy,Math.ceil(sh));
  const k=Math.min(3,Math.max(1,1800/Math.max(sw,1))),c=document.createElement('canvas');c.width=Math.round(sw*k);c.height=Math.round(sh*k);
  const g=c.getContext('2d');g.imageSmoothingQuality='high';drawSrc(g,sx,sy,sw,sh,0,0,c.width,c.height);return {c,sx,sy,k}}
async function recognise(region){if(busy)return null;busy=true;
  try{const w=await getWorker();const r=region||{sx:0,sy:0,sw:SRC.w,sh:SRC.h};const f=frameCanvas(r.sx,r.sy,r.sw,r.sh);rs('Reading the text in the picture…');prog(0);
    const {data}=await w.recognize(f.c,{},{blocks:true,text:true});const words=[],lines=[];
    for(const b of data.blocks||[])for(const pa of b.paragraphs||[])for(const ln of pa.lines||[]){const li={t:'',x0:1e9,y0:1e9,x1:0,y1:0,ws:[]};
      for(const wd of ln.words||[]){if(!wd.text.trim()||wd.confidence<35)continue;const bb=wd.bbox;
        const W={t:wd.text,x0:f.sx+bb.x0/f.k,y0:f.sy+bb.y0/f.k,x1:f.sx+bb.x1/f.k,y1:f.sy+bb.y1/f.k,line:lines.length};li.ws.push(words.length);words.push(W);
        li.x0=Math.min(li.x0,W.x0);li.y0=Math.min(li.y0,W.y0);li.x1=Math.max(li.x1,W.x1);li.y1=Math.max(li.y1,W.y1)}
      if(li.ws.length){li.t=li.ws.map(i=>words[i].t).join(' ');lines.push(li)}}
    OCR={ver:SRC.ver,at:Date.now(),words,lines,full:!region};renderText();prog(null);rs(words.length?`Found ${words.length} words.`:'No text found here. Try zooming out, or making the picture sharper.');return OCR}
  catch(e){prog(null);rs('The text reader couldn’t start here ('+e.message+'). It works in the All Zoom app page in your browser.');return null}
  finally{busy=false}}
function renderText(){const box=$('rText');if(!OCR||!OCR.words.length){box.innerHTML='<span class="keys">No text recognised yet.</span>';return}
  box.innerHTML=OCR.lines.map(l=>l.ws.map(i=>`<span class="w" data-i="${i}">${esc(OCR.words[i].t)}</span>`).join(' ')).join('<br>')}
$('rText').addEventListener('click',e=>{const w=e.target.closest('.w');if(w)speakFrom(+w.dataset.i)});
const needFull=async()=>{if(!OCR||OCR.ver!==SRC.ver||!OCR.full||(SRC.live&&Date.now()-OCR.at>3000))await recognise(null);return OCR};
/* speech */
const synth=window.speechSynthesis;let voices=[];
function loadVoices(){if(!synth)return;voices=synth.getVoices();const saved=store.get('voice','');
  $('voice').innerHTML=voices.map((v,i)=>`<option value="${i}">${esc(v.name)} (${esc(v.lang)})</option>`).join('')||'<option>Default voice</option>';
  const i=voices.findIndex(v=>v.name===saved);$('voice').value=i>=0?i:Math.max(0,voices.findIndex(v=>v.lang&&v.lang.startsWith((navigator.language||'en').slice(0,2))))}
if(synth){loadVoices();synth.onvoiceschanged=loadVoices}else{rs('This browser can’t speak text, but text is still shown in large print.')}
$('voice').onchange=()=>store.set('voice',(voices[+$('voice').value]||{}).name||'');
const RP={rate:['rateV',v=>(+v).toFixed(1)+'×'],pitch:['pitchV',v=>(+v).toFixed(1)],rvol:['rvolV',v=>v+'%'],rfs:['rfsV',v=>v+'px'],rlh:['rlhV',v=>(+v).toFixed(1)]};
for(const [id,[o,f]] of Object.entries(RP)){const el=$(id);el.value=store.get('r-'+id,el.value);const upd=()=>{$(o).textContent=f(el.value);store.set('r-'+id,el.value);
  if(id==='rfs')$('rText').style.setProperty('--rfs',el.value+'px');if(id==='rlh')$('rText').style.setProperty('--rlh',el.value)};el.oninput=upd;upd()}
function mark(i){document.querySelectorAll('#rText .w.on').forEach(x=>x.classList.remove('on'));READ.cur=i;const el=document.querySelector(`#rText .w[data-i="${i}"]`);
  if(el){el.classList.add('on');el.scrollIntoView({block:'nearest',behavior:'smooth'})}
  const w=OCR&&OCR.words[i];if(w&&$('follow').checked&&OCR.ver===SRC.ver&&viewMode!=='lens'){cx=(w.x0+w.x1)/2;cy=(w.y0+w.y1)/2}}
function speakFrom(start){if(!OCR||!OCR.words.length)return;stopReading(true);const token=++READ.token;READ.on=true;READ.paused=false;$('rdPause').disabled=false;$('rdStop').disabled=false;$('rdPrev').disabled=false;$('rdNext').disabled=false;$('rdPause').textContent='Pause';
  if(!synth){mark(start);return}
  const chunk=i=>{if(token!==READ.token||i>=OCR.words.length){if(token===READ.token)stopReading();return}
    let j=i,text='',map=[];while(j<OCR.words.length&&(text.length<180||!/[.!?:;]$/.test(OCR.words[j-1]?.t||''))&&text.length<400){map.push([text.length,j]);text+=OCR.words[j].t+' ';j++}
    const u=new SpeechSynthesisUtterance(text);const v=voices[+$('voice').value];if(v)u.voice=v;u.rate=+$('rate').value;u.pitch=+$('pitch').value;u.volume=+$('rvol').value/100;
    u.onboundary=e=>{if(e.name&&e.name!=='word')return;let k=map[0][1];for(const [c,w] of map){if(c<=e.charIndex)k=w;else break}mark(k)};
    u.onstart=()=>mark(i);u.onend=()=>chunk(j);u.onerror=()=>{if(token===READ.token)stopReading()};synth.speak(u)};
  chunk(start)}
function stopReading(keep){READ.token++;READ.on=false;if(synth)synth.cancel();if(!keep){$('rdPause').disabled=true;$('rdStop').disabled=true;$('rdPrev').disabled=true;$('rdNext').disabled=true;READ.cur=-1;document.querySelectorAll('#rText .w.on').forEach(x=>x.classList.remove('on'))}}
$('rdPause').onclick=()=>{if(!synth)return;if(READ.paused){synth.resume();READ.paused=false;$('rdPause').textContent='Pause'}else{synth.pause();READ.paused=true;$('rdPause').textContent='Resume'}};
$('rdStop').onclick=()=>stopReading();
const endS=i=>OCR&&OCR.words[i]&&/[.!?]["'”’)]*$/.test(OCR.words[i].t);
function sentStart(i){let j=Math.max(0,i);while(j>0&&!endS(j-1))j--;return j}
$('rdPrev').onclick=()=>{if(!OCR)return;const cur=Math.max(0,READ.cur);let st=sentStart(cur);if(cur-st<3&&st>0)st=sentStart(st-1);speakFrom(st)};
$('rdNext').onclick=()=>{if(!OCR)return;let j=Math.max(0,READ.cur);while(j<OCR.words.length-1&&!endS(j))j++;if(j+1<OCR.words.length)speakFrom(j+1)};
document.addEventListener('keydown',e=>{if(!READ.on||!e.ctrlKey||!e.altKey)return;if(e.key.toLowerCase()==='h'){$('rdPrev').click();e.preventDefault()}if(e.key.toLowerCase()==='k'){$('rdNext').click();e.preventDefault()}});
$('rdView').onclick=async()=>{const p=mainPane();const r=p&&p.kind!=='over'?{sx:p.sx,sy:p.sy,sw:p.sw,sh:p.sh}:null;if(await recognise(r))speakFrom(0)};
$('rdAll').onclick=async()=>{if(await recognise(null))speakFrom(0)};
$('rdClip').onclick=async()=>{let t='';try{t=await navigator.clipboard.readText()}catch(e){rs('Reading copied text isn’t allowed here. Paste it into the Find box instead.');return}
  const ws=t.split(/\s+/).filter(Boolean);OCR={ver:-1,at:Date.now(),full:false,words:ws.map(t=>({t,x0:0,y0:0,x1:0,y1:0})),lines:[{ws:ws.map((_,i)=>i)}]};renderText();speakFrom(0)};
$('rdCopy').onclick=async()=>{if(!OCR)return;try{await navigator.clipboard.writeText(OCR.lines.map(l=>l.ws.map(i=>OCR.words[i].t).join(' ')).join('\n'));rs('Text copied.')}catch(e){rs('Copying isn’t allowed here.')}};
async function readFromPoint(x,y){const o=await needFull();if(!o||!o.words.length)return;let best=0,bd=1e18;
  o.words.forEach((w,i)=>{const dx=x<w.x0?w.x0-x:x>w.x1?x-w.x1:0,dy=y<w.y0?w.y0-y:y>w.y1?y-w.y1:0,d=dx*dx+dy*dy*4;if(d<bd){bd=d;best=i}});speakFrom(best)}
/* find */
async function find(){const q=$('findQ').value.trim().toLowerCase();if(!q)return;const o=await needFull();if(!o)return;
  const parts=q.split(/\s+/),hits=[];for(let i=0;i<o.words.length;i++){let ok=true;for(let k=0;k<parts.length;k++){const w=o.words[i+k];if(!w||!w.t.toLowerCase().includes(parts[k])){ok=false;break}}if(ok)hits.push(parts.map((_,k)=>i+k))}
  FIND.hits=hits;FIND.i=0;FIND.q=q;$('findNext').disabled=hits.length<2;if(!hits.length){rs(`“${q}” wasn’t found.`);return}goHit()}
function goHit(){const h=FIND.hits[FIND.i],a=OCR.words[h[0]],b=OCR.words[h[h.length-1]];document.querySelectorAll('#rText .w.hit').forEach(x=>x.classList.remove('hit'));
  h.forEach(i=>{const el=document.querySelector(`#rText .w[data-i="${i}"]`);if(el)el.classList.add('hit')});
  const el=document.querySelector(`#rText .w[data-i="${h[0]}"]`);if(el)el.scrollIntoView({block:'nearest'});
  cx=(a.x0+b.x1)/2;cy=(a.y0+b.y1)/2;if(viewMode==='lens'){viewMode='full';showViewCtl()}if(z<3)setZoom(3);
  rs(`Match ${FIND.i+1} of ${FIND.hits.length}.`);if(connected&&SRC.kind==='screen')api('/api/zoom/center',{fx:cx/SRC.w,fy:cy/SRC.h}).catch(()=>{})}
$('findBtn').onclick=find;$('findQ').addEventListener('keydown',e=>{if(e.key==='Enter')find()});$('findNext').onclick=()=>{FIND.i=(FIND.i+1)%FIND.hits.length;goHit()};
/* hover text */
let hoverTimer=0;
function hoverAt(l){const b=$('bubble');if(!$('hover').checked){b.style.display='none';return}
  if((!OCR||OCR.ver!==SRC.ver||!OCR.full||(SRC.live&&Date.now()-OCR.at>6000))&&!busy&&Date.now()-hoverTimer>1500){hoverTimer=Date.now();recognise(null)}
  const p=hitPane(l.x,l.y);if(!p||!OCR||OCR.ver!==SRC.ver){b.style.display='none';return}const s=toSrc(p,l.x,l.y);
  const ln=OCR.lines.find(li=>s.x>=li.x0-8&&s.x<=li.x1+8&&s.y>=li.y0-6&&s.y<=li.y1+6);if(!ln){b.style.display='none';return}
  b.textContent=ln.t;b.style.display='block';const r=pxr(),sw=stage.clientWidth,sh=stage.clientHeight,bw=b.offsetWidth,bh=b.offsetHeight;
  let x=l.x/r-bw/2,y=l.y/r+28;if(y+bh>sh)y=l.y/r-bh-28;b.style.left=Math.max(6,Math.min(sw-bw-6,x))+'px';b.style.top=Math.max(6,y)+'px'}
$('hover').onchange=()=>{if($('hover').checked)needFull();else $('bubble').style.display='none'};

/* ================= built-in steps for each device ================= */
const OS=[['win','Windows'],['mac','Mac'],['cros','Chromebook'],['linux','Linux'],['ios','iPhone & iPad'],['android','Android']];
const ua=navigator.userAgent,pf=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||'';
const det=/CrOS/.test(ua)?'cros':/Android/.test(ua)?'android':/iPhone|iPad|iPod/.test(ua)||(/Mac/.test(pf)&&navigator.maxTouchPoints>1)?'ios':/Mac/.test(pf+ua)?'mac':/Win/.test(pf+ua)?'win':/Linux/.test(pf+ua)?'linux':'win';
const K=s=>s.split('+').map(k=>`<kbd>${k}</kbd>`).join(' + ');
const ZOOMG={
 win:[['Turn on','<ol><li>Press '+K('Windows+Plus')+' to start Magnifier.</li><li>Or open Settings → Accessibility → Magnifier.</li></ol>'],['Zoom in and out',`<ul><li>In: ${K('Windows+Plus')}</li><li>Out: ${K('Windows+Minus')}</li><li>With the mouse: ${K('Ctrl+Alt')} and scroll</li><li>Stop: ${K('Windows+Esc')}</li></ul>`],['Choose a view',`<ul><li>Whole screen: ${K('Ctrl+Alt+F')}</li><li>Lens: ${K('Ctrl+Alt+L')}</li><li>Docked: ${K('Ctrl+Alt+D')}</li><li>Colour filters: ${K('Windows+Ctrl+C')}</li></ul>`]],
 mac:[['Turn on','<ol><li>System Settings → Accessibility → Zoom.</li><li>Switch on “Use keyboard shortcuts to zoom”.</li><li>Optionally “Use scroll gesture with modifier keys”.</li></ol>'],['Zoom in and out',`<ul><li>On or off: ${K('Option+Command+8')}</li><li>In: ${K('Option+Command+=')}</li><li>Out: ${K('Option+Command+−')}</li><li>Hold ${K('Control')} and scroll</li></ul>`],['Extra help','<ul><li>Hover Text: hold Command over text to see it large.</li><li>Zoom style: full screen, split screen or picture-in-picture.</li><li>Advanced → Smooth images, and how the image moves.</li></ul>']],
 cros:[['Turn on','<ol><li>Settings → Accessibility → Display and magnification.</li><li>Full-screen or Docked magnifier.</li></ol>'],['Shortcuts',`<ul><li>Full-screen: ${K('Ctrl+Search+M')}</li><li>Docked: ${K('Ctrl+Search+D')}</li><li>Zoom: ${K('Ctrl+Alt')} + brightness up/down</li></ul>`],['Move around','<ul><li>Move the pointer to the screen edge.</li></ul>']],
 linux:[['Turn on (GNOME)','<ol><li>Settings → Accessibility → Zoom.</li><li>Switch Zoom on.</li></ol>'],['Shortcuts (GNOME)',`<ul><li>On or off: ${K('Super+Alt+8')}</li><li>In: ${K('Super+Alt+=')}</li><li>Out: ${K('Super+Alt+−')}</li></ul>`],['KDE Plasma',`<ul><li>System Settings → Desktop Effects → Zoom.</li><li>${K('Meta+=')} / ${K('Meta+−')}</li></ul>`]],
 ios:[['Turn on','<ol><li>Settings → Accessibility → Zoom.</li><li>Switch Zoom on.</li></ol>'],['Use it','<ul><li>Double-tap with three fingers to zoom.</li><li>Drag with three fingers to move.</li><li>Double-tap with three fingers and drag to change the level.</li></ul>'],['Extra help','<ul><li>Display & Text Size → Larger Text.</li><li>Magnifier app: enlarge real-world things with the camera.</li></ul>']],
 android:[['Turn on','<ol><li>Settings → Accessibility → Magnification.</li><li>Switch on the shortcut.</li></ol>'],['Use it','<ul><li>Tap the accessibility button or triple-tap.</li><li>Drag with two fingers to move.</li><li>Pinch with two fingers to change the level.</li></ul>'],['Extra help','<ul><li>Settings → Display → Font size and Display size.</li></ul>']]};
const VOLG={
 win:[['Overall volume','Main','<ul><li>Volume keys, or '+K('Windows+A')+'.</li></ul>'],['Each app separately','Apps','<ol><li>Windows 11: '+K('Windows+Ctrl+V')+'.</li><li>Settings → System → Sound → Volume mixer.</li><li>Windows 10: right-click the speaker icon → Open Volume mixer.</li></ol>'],['Speakers or headphones','Output','<ul><li>'+K('Windows+Ctrl+V')+' lists output devices.</li><li>The full Volume mixer can give each app its own device.</li></ul>']],
 mac:[['Overall volume','Main','<ul><li>Volume keys, or Control Centre → Sound.</li></ul>'],['Each app separately','Apps','<ul><li>Not built in. Free: Background Music. Paid: SoundSource.</li></ul>'],['Speakers, alerts','Output','<ul><li>Control Centre → Sound to pick a device.</li><li>System Settings → Sound → Alert volume.</li></ul>']],
 cros:[['Overall volume','Main','<ul><li>Volume keys, or Quick Settings.</li></ul>'],['Each website','Apps','<ul><li>Right-click a Chrome tab → Mute site.</li></ul>'],['Speakers or headphones','Output','<ul><li>Quick Settings → arrow next to the volume slider.</li></ul>']],
 linux:[['Overall volume','Main','<ul><li>Volume keys or the sound menu.</li></ul>'],['Each app separately','Apps','<ul><li>GNOME: Settings → Sound → Volume Levels.</li><li>KDE: Audio Volume → Applications.</li><li>pavucontrol for everything.</li></ul>'],['Speakers or headphones','Output','<ul><li>Settings → Sound → Output device.</li></ul>']],
 ios:[['Media volume','Main','<ul><li>Side buttons while playing, or Control Centre.</li></ul>'],['Ringtone and alerts','Alerts','<ul><li>Settings → Sounds & Haptics.</li></ul>'],['Each app','Apps','<ul><li>Not offered: use each app’s own control.</li></ul>']],
 android:[['Every category','Main','<ol><li>Press a volume button.</li><li>Tap the three dots or settings icon.</li><li>Media, Calls, Ring, Notifications, Alarms sliders.</li></ol>'],['Each app','Apps','<ul><li>Samsung: Separate app sound, or SoundAssistant.</li></ul>'],['Output','Output','<ul><li>Volume button → output icon.</li></ul>']]};
function tabs(boxId,cardsId,render){const box=$(boxId);box.innerHTML=OS.map(([k,n])=>`<button role="tab" data-k="${k}" aria-selected="${k===det}">${n}${k===det?' (yours)':''}</button>`).join('');
  const show=k=>{box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.k===k));$(cardsId).innerHTML=render(k)};box.onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.k)};show(det)}
tabs('zoomTabs','zoomCards',k=>ZOOMG[k].map(([t,b])=>`<div class="card"><h3>${t}</h3>${b}</div>`).join(''));
tabs('volTabs','volCards',k=>VOLG[k].map(([t,c,b])=>`<div class="card"><span class="cat">${c}</span><h3>${t}</h3>${b}</div>`).join('')+'<div class="card"><span class="cat">Browser</span><h3>Websites and tabs</h3><ul><li>Chrome / Edge: right-click a tab → Mute site.</li><li>Firefox: click the speaker icon on the tab.</li></ul></div>');

/* ================= file mixer with equaliser ================= */
const BANDS=[32,64,125,250,500,1000,2000,4000,8000,16000];
const EQP={'Flat':[0,0,0,0,0,0,0,0,0,0],'Spoken word':[-4,-3,-1,1,3,4,4,3,1,0],'Clearer voices (hearing boost)':[0,0,0,0,1,3,5,6,6,5],'Bass boost':[6,5,4,2,0,0,0,0,0,0],'Treble boost':[0,0,0,0,0,1,2,4,5,6],'Loudness':[5,4,1,0,-1,0,1,3,4,4],'Night (softer bass)':[-6,-4,-2,0,0,0,0,-1,-2,-3]};
let ac=null,master=null,eqN=[],compN=null,masterMuted=false,tracks=[];
let eqG=store.get('eq',EQP.Flat.slice());
$('eqPreset').innerHTML=Object.keys(EQP).map(k=>`<option>${k}</option>`).join('')+'<option>Custom</option>';
$('eq').innerHTML=BANDS.map((f,i)=>`<label><output id="eqv${i}">${eqG[i]>0?'+':''}${eqG[i]} dB</output><input type="range" min="-12" max="12" value="${eqG[i]}" data-b="${i}" aria-label="${f} hertz"><span>${f>=1000?f/1000+'k':f}</span></label>`).join('');
function eqApply(){eqG.forEach((g,i)=>{$('eqv'+i).textContent=(g>0?'+':'')+g+' dB';document.querySelector(`#eq input[data-b="${i}"]`).value=g;if(eqN[i])eqN[i].gain.value=g});store.set('eq',eqG);
  const m=Object.entries(EQP).find(([k,v])=>v.every((x,i)=>x===eqG[i]));$('eqPreset').value=m?m[0]:'Custom'}
$('eq').addEventListener('input',e=>{const i=+e.target.dataset.b;eqG[i]=+e.target.value;eqApply()});
$('eqPreset').onchange=e=>{if(EQP[e.target.value]){eqG=EQP[e.target.value].slice();eqApply()}};eqApply();
function wire(){master.disconnect();eqN[eqN.length-1].disconnect();compN.disconnect();master.connect(eqN[0]);
  if($('comp').checked){eqN[eqN.length-1].connect(compN);compN.connect(ac.destination)}else eqN[eqN.length-1].connect(ac.destination)}
function ensureAC(){if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();
  eqN=BANDS.map((f,i)=>{const n=ac.createBiquadFilter();n.type=i===0?'lowshelf':i===BANDS.length-1?'highshelf':'peaking';n.frequency.value=f;n.Q.value=1.1;n.gain.value=eqG[i];return n});
  for(let i=0;i<eqN.length-1;i++)eqN[i].connect(eqN[i+1]);compN=ac.createDynamicsCompressor();compN.threshold.value=-30;compN.ratio.value=6;compN.knee.value=20;wire();setMaster()}if(ac.state==='suspended')ac.resume()}
$('comp').onchange=()=>{if(ac)wire()};
function setMaster(){const v=+$('masterVol').value;$('masterOut').textContent=v+'%';if(master)master.gain.value=masterMuted?0:v/100}
$('masterVol').oninput=setMaster;
$('masterMute').onclick=e=>{masterMuted=!masterMuted;e.currentTarget.setAttribute('aria-pressed',masterMuted);e.currentTarget.textContent=masterMuted?'Unmute all':'Mute all';setMaster()};
$('playAll').onclick=()=>{ensureAC();const any=tracks.some(t=>!t.el.paused);tracks.forEach(t=>any?t.el.pause():t.el.play().catch(()=>{}));renderTracks()};
$('files').onchange=e=>{ensureAC();for(const f of e.target.files){const isV=f.type.startsWith('video');const el=document.createElement(isV?'video':'audio');el.src=URL.createObjectURL(f);el.loop=true;
  const g=ac.createGain(),pan=ac.createStereoPanner();ac.createMediaElementSource(el).connect(g);g.connect(pan);pan.connect(master);
  tracks.push({id:Math.random().toString(36).slice(2),name:f.name,kind:isV?'Video':'Music & sounds',el,g,pan,vol:100,bal:0,muted:false})}e.target.value='';renderTracks()};
function renderTracks(){const box=$('tracks');if(!tracks.length){box.innerHTML='<p class="empty">No files open yet.</p>';$('playAll').textContent='Play all';return}
  box.innerHTML=['Music & sounds','Video'].map(gn=>{const ts=tracks.filter(t=>t.kind===gn);if(!ts.length)return'';return `<div class="grp">${gn}</div>`+ts.map(t=>`<div class="row" data-id="${t.id}"><span class="nm" title="${esc(t.name)}">${esc(t.name)}</span>
    <button data-a="play">${t.el.paused?'Play':'Pause'}</button><input type="range" min="0" max="300" value="${t.vol}" data-a="vol" aria-label="Volume for ${esc(t.name)}"><output>${t.vol}%</output>
    <span><button data-a="mute" aria-pressed="${t.muted}">${t.muted?'Unmute':'Mute'}</button> <button data-a="del" aria-label="Remove ${esc(t.name)}">✕</button></span>
    <label class="more" style="padding:0"><span style="font-weight:700">Balance</span><input type="range" min="-100" max="100" value="${t.bal}" data-a="bal" aria-label="Balance for ${esc(t.name)}"></label></div>`).join('')}).join('');
  $('playAll').textContent=tracks.some(t=>!t.el.paused)?'Pause all':'Play all'}
$('tracks').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=tracks.find(x=>x.id===b.closest('.row').dataset.id);if(!t)return;ensureAC();
  if(b.dataset.a==='play'){t.el.paused?t.el.play().catch(()=>{}):t.el.pause()}else if(b.dataset.a==='mute'){t.muted=!t.muted;t.g.gain.value=t.muted?0:t.vol/100}
  else if(b.dataset.a==='del'){t.el.pause();URL.revokeObjectURL(t.el.src);t.g.disconnect();tracks=tracks.filter(x=>x!==t)}renderTracks()});
$('tracks').addEventListener('input',e=>{const row=e.target.closest('.row'),t=tracks.find(x=>x.id===row.dataset.id);if(!t)return;
  if(e.target.dataset.a==='vol'){t.vol=+e.target.value;if(!t.muted)t.g.gain.value=t.vol/100;row.querySelector('output').textContent=t.vol+'%'}
  if(e.target.dataset.a==='bal'){t.bal=+e.target.value;t.pan.pan.value=t.bal/100}});

/* ================= All Zoom app connection ================= */
const TOKEN=window.AZ_TOKEN||'';
const local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&!TOKEN.startsWith('__ALLZOOM');
const api=async(path,body)=>{const r=await fetch(path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json','X-AllZoom-Token':TOKEN},body:JSON.stringify(body)});
  const j=await r.json();if(!r.ok)throw new Error(j.error||r.status);return j};
let connected=false,STATUS=null;
function setConn(ok,html){connected=ok;$('connDot').classList.toggle('on',ok);$('connText').innerHTML=html;$('get-app').hidden=ok;$('zoomNeedsApp').hidden=ok;$('soundNeedsApp').hidden=ok;$('autoStartL').hidden=!ok;$('colWhole').disabled=!ok;
  $('colWholeNote').textContent=ok?'':'Needs the All Zoom app.'}
/* whole-screen zoom */
let rz={enabled:false,level:2};
function showRz(){$('rzOn').setAttribute('aria-pressed',!!rz.enabled);$('rzOn').textContent=rz.enabled?'Zoom is on':'Zoom is off';
  $('rzLevel').value=rz.level;$('rzVal').textContent=fmtZ(rz.enabled?rz.level:1);
  if(document.activeElement&&!document.activeElement.closest('#realZoom')){$('rzInc').value=String(rz.inc||'preset');$('rzFollow').value=rz.follow||'all';$('rzMove').value=rz.move||'center';$('rzPerApp').checked=!!rz.perApp;$('rzScheme').value=rz.scheme||'normal'}}
const rzSend=async b=>{try{rz=await api('/api/zoom',b);showRz()}catch(e){say('Zoom change failed: '+e.message)}};
$('rzOn').onclick=()=>rzSend({enabled:!rz.enabled,level:rz.level>1?rz.level:2});
const rzLevelT=throttle(v=>rzSend({level:v,enabled:v>1}),120);
$('rzLevel').oninput=e=>{rz.level=+e.target.value;$('rzVal').textContent=fmtZ(rz.level);rzLevelT(rz.level)};
$('rzIn').onclick=async()=>{rz=await api('/api/zoom/step',{dir:1});showRz()};$('rzOut').onclick=async()=>{rz=await api('/api/zoom/step',{dir:-1});showRz()};
$('rz1x').onclick=async()=>{rz=await api('/api/zoom/toggle1x',{});showRz()};
$('rzFollow').onchange=e=>rzSend({follow:e.target.value});$('rzInc').onchange=e=>rzSend({inc:e.target.value});
$('autoStart').onchange=e=>api('/api/autostart',{on:e.target.checked}).then(r=>e.target.checked=r.on).catch(er=>{say('Couldn’t change start-up: '+er.message);e.target.checked=!e.target.checked});$('rzMove').onchange=e=>rzSend({move:e.target.value});$('rzPerApp').onchange=e=>rzSend({perApp:e.target.checked});
function wholeColourBody(c){const caps=STATUS&&STATUS.zoom.caps||{};const s=c.scheme;
  return {scheme:s,matrix:flat(buildColour(Object.assign({},c,{invert:false}))),invert:caps.colour==='full'?!!c.invert:(['invert','graynv','yb','wb','gb','yblue'].includes(s))!==!!c.invert,
    simple:{sat:['gray','graynv'].includes(s)?0:c.sat,bri:c.bri,con:c.con}}}
$('rzScheme').onchange=e=>{$('colWhole').checked=false;rzSend(wholeColourBody(Object.assign({},C0,{scheme:e.target.value})))};
function sendWholeColour(){if(!connected)return;$('rzScheme').value=COL.scheme;rzSend(wholeColourBody(COL))}
$('rzViews').addEventListener('click',e=>{const b=e.target.closest('button[data-view]');if(b)api('/api/zoom/view',{view:b.dataset.view}).catch(er=>say(er.message))});
$('ptLoc').onchange=e=>api('/api/pointer',{locator:e.target.checked}).catch(()=>{});
$('ptTrail').onchange=e=>api('/api/pointer',{trails:+e.target.value}).catch(()=>{});
$('ptSize').onchange=e=>api('/api/pointer',{size:+e.target.value}).catch(()=>{});
$('ptSettings').onclick=()=>api('/api/open',{what:'pointer'}).catch(()=>{});
$('colourSettings').onclick=()=>api('/api/open',{what:'colour'}).catch(()=>{});
$('readerToggle').onclick=()=>api('/api/reader',{}).catch(()=>{});
function setupZoomPanel(s){const z0=s.zoom,c=z0.caps||{},nice={windows:'Windows',gnome:'GNOME',kde:'KDE',mac:'macOS',demo:'Demo',none:'Not available'};
  $('realZoom').hidden=!z0.available;$('rzKind').textContent=nice[z0.kind]||z0.kind;$('rzNote').textContent=z0.note;$('rzLevel').max=c.maxLevel||16;$('rzLevel').step=c.exact?.25:.5;
  [...$('rzFollow').options].forEach(o=>o.hidden=!(c.follow||[]).includes(o.value));$('rzFollowL').hidden=(c.follow||[]).length<2;$('rzMoveL').hidden=!c.move;$('rzPerAppL').hidden=!c.perApp;
  const allowed=c.colour==='full'?null:c.colour==='basic'?['normal','invert','gray','graynv']:c.colour==='invert'?['normal','invert']:[];
  [...$('rzScheme').options].forEach(o=>o.hidden=!!allowed&&!allowed.includes(o.value));$('rzScheme').closest('label').hidden=allowed&&!allowed.length;
  $('rzViews').hidden=!c.views;const pt=c.pointer||{};$('ptLocL').hidden=!pt.locator;$('ptTrailL').hidden=!pt.trails;$('ptSizeL').hidden=!pt.size;$('ptSettings').hidden=!pt.settings;
  $('readerToggle').hidden=!c.reader;$('readerToggle').textContent={windows:'Turn Narrator (screen reader) on or off',mac:'Turn VoiceOver (screen reader) on or off',gnome:'Turn Orca (screen reader) on or off'}[z0.kind]||'Turn the screen reader on or off';
  $('colourSettings').hidden=z0.kind!=='windows';$('rzHotkeys').hidden=!['windows','demo'].includes(z0.kind);
  const p=s.pointer||{};$('ptLoc').checked=!!p.locator;if(p.trails!=null)$('ptTrail').value=String([0,3,5,7].reduce((a,b)=>Math.abs(b-p.trails)<Math.abs(a-p.trails)?b:a));if(p.size)$('ptSize').value=p.size;
  $('colWholeNote').textContent=c.colour==='full'?'':c.colour==='basic'?'On this system only invert, grayscale, brightness and contrast reach the whole screen.':c.colour==='invert'?'On this system only invert reaches the whole screen.':'';
  api('/api/autostart').then(r=>$('autoStart').checked=r.on).catch(()=>{});
  loadSettings();rz=z0;showRz();if(z0.scheme&&z0.scheme!=='normal')rzSend(wholeColourBody(Object.assign({},C0,{scheme:z0.scheme})))}
/* live mixer */
let lastPeaks={},activeAt={};
let vs=null,dragging=false,expanded=new Set(),pinned=new Set(store.get('pinned',[])),hiddenApps=new Set(store.get('hiddenApps',[]));
const pct=v=>Math.round(v)+'%';
const meter=()=>'<div class="meter"><i></i></div>';
function ctlRow(key,label,sub,d,max,extra){if(!d)return'';const open=expanded.has(key);return `<div class="lrow ${d.mute?'muted':''}" data-key="${key}"><span class="nm">${esc(label)}${sub?`<small>${esc(sub)}</small>`:''}${key==='master'&&vs.features.peaks?meter():''}</span>
  <input type="range" min="0" max="${max}" value="${d.volume}" data-a="vol" aria-label="${esc(label)} volume"><output>${pct(d.volume)}</output>
  <button data-a="mute" aria-pressed="${d.mute}">${d.mute?'Turn on':'Turn off'}</button>${extra?`<button data-a="more" aria-expanded="${open}" aria-label="More for ${esc(label)}">⋯</button>`:'<span></span>'}
  ${extra&&open?`<div class="more">${extra}</div>`:''}</div>`}
function appRow(a,max,f){const open=expanded.has(a.id),isPin=pinned.has(a.name);
  const dev=f.perAppDevice&&a.kind==='play'&&vs.outputs.length>1?`<label>Play through <select data-a="device" aria-label="${esc(a.name)} output">${vs.outputs.map(o=>`<option value="${esc(o.id)}" ${o.id===a.device?'selected':''}>${esc(o.name)}</option>`).join('')}</select></label>`:'';
  const bal=f.appBalance&&a.kind==='play'?`<label>Balance <span class="keys" style="margin:0">L</span><input type="range" min="-100" max="100" value="${a.balance||0}" data-a="bal" aria-label="${esc(a.name)} balance"><span class="keys" style="margin:0">R</span></label>`:'';
  return `<div class="lrow ${a.mute?'muted':''}" data-app="${esc(a.id)}"><span class="nm" title="${esc(a.name)}">${esc(a.name)}<small>${a.kind==='record'?'Recording from microphone':a.mute?'Off':'On'}</small>${f.peaks?meter():''}</span>
    <input type="range" min="0" max="${max}" value="${a.volume}" data-a="vol" aria-label="${esc(a.name)} volume"><output>${pct(a.volume)}</output>
    <button data-a="mute" aria-pressed="${a.mute}">${a.mute?'Turn on':'Turn off'}</button><button data-a="more" aria-expanded="${open}" aria-label="More for ${esc(a.name)}">⋯</button>
    ${open?`<div class="more">${bal}${dev}<button data-a="solo">Only this app</button><button data-a="pin">${isPin?'Unpin':'Pin to top'}</button><button data-a="hide">Hide</button></div>`:''}</div>`}
function renderMix(){if(!vs)return;const f=vs.features||{},max=f.maxVolume||100;
  const mbal=f.balance&&vs.master?`<label>Balance <span class="keys" style="margin:0">L</span><input type="range" min="-100" max="100" value="${vs.master.balance||0}" data-a="bal" aria-label="Main balance"><span class="keys" style="margin:0">R</span></label>`:'';
  let main=ctlRow('master','All sound (main volume)','Speakers or headphones in use',vs.master,Math.min(max,100),mbal);
  if(vs.outputs.length){const cur=vs.outputs.find(o=>o.default);main+=f.switchOutput?`<div class="lrow" data-key="output"><span class="nm">Play sound through</span><select data-a="output" aria-label="Output device">${vs.outputs.map(o=>`<option value="${esc(o.id)}" ${o.default?'selected':''}>${esc(o.name)}</option>`).join('')}</select><span></span><span></span><span></span></div>`
    :`<div class="lrow"><span class="nm">Playing through<small>${esc(cur?cur.name:'')}</small></span><span class="keys" style="margin:0">Change it with the settings button below.</span><span></span><span></span><span></span></div>`}
  main+=ctlRow('mic','Microphone','How loud you sound to others',vs.mic,Math.min(max,100));main+=ctlRow('alert','Alerts and notifications','System beeps and alert sounds',vs.alert,100);
  $('lmMain').innerHTML=main;$('lmSettings').hidden=!f.openSettings;$('lmAll').max=max;$('lmRemember').checked=!!vs.remember;$('lmCombineL').hidden=!f.combine;$('lmCombine').checked=!!vs.combined;
  $('lmMonoL').hidden=f.mono!=='yes';$('lmMono').checked=!!vs.monoOn;$('lmMonoBtn').hidden=f.mono!=='settings';
  $('lmDuckL').hidden=!f.peaks;$('lmDuck').checked=!!vs.duck;$('lmLevelL').hidden=!f.peaks;$('lmActiveL').hidden=!f.peaks;
  $('lmStepL').hidden=!(STATUS&&['windows','demo'].includes(STATUS.zoom.kind));if(vs.step)$('lmStep').value=String(vs.step);
  const devs=vs.devices||[];$('lmDevBox').hidden=!f.devices||!devs.length;
  $('lmDevs').innerHTML=[['out','Speakers and headphones'],['in','Microphones']].map(([k,t])=>{const l=devs.filter(d=>d.kind===k);if(!l.length)return'';
    return `<div class="lgrp"><span>${t} (${l.length})</span></div>`+l.map(d=>`<div class="lrow ${d.mute?'muted':''}" data-dev="${esc(d.id)}"><span class="nm" title="${esc(d.name)}">${esc(d.name)}<small>${d.default?'In use':'Not in use'}</small></span>
      <input type="range" min="0" max="${Math.min(max,100)}" value="${d.volume}" data-a="vol" aria-label="${esc(d.name)} volume"><output>${pct(d.volume)}</output>
      <button data-a="mute" aria-pressed="${d.mute}">${d.mute?'Turn on':'Turn off'}</button>${k==='out'&&f.switchOutput&&!d.default?`<button data-a="use">Use this</button>`:'<span></span>'}</div>`).join('')}).join('');
  const now=Date.now(),onlyActive=f.peaks&&$('lmActive').checked;
  const q=$('lmSearch').value.trim().toLowerCase(),vis=vs.apps.filter(a=>!hiddenApps.has(a.name)&&(!onlyActive||now-(activeAt[a.id]||0)<5000)),apps=vis.filter(a=>!q||a.name.toLowerCase().includes(q)||a.category.toLowerCase().includes(q));
  const hid=vs.apps.filter(a=>hiddenApps.has(a.name));$('lmHiddenBox').hidden=!hid.length;$('lmHidden').innerHTML=hid.map(a=>`<div class="lrow"><span class="nm">${esc(a.name)}</span><span></span><span></span><button data-show="${esc(a.name)}">Show</button><span></span></div>`).join('');
  if(!vs.apps.length){$('lmApps').innerHTML='<p class="empty">No apps are making sound right now. Play something and it appears here.</p>';return}
  const groups=[['Pinned',apps.filter(a=>pinned.has(a.name))],...vs.categories.map(c=>[c,apps.filter(a=>a.category===c&&!pinned.has(a.name))])];
  $('lmApps').innerHTML=groups.map(([c,list])=>!list.length?'':`<div class="lgrp" data-cat="${esc(c)}"><span>${esc(c)} (${list.length})</span><button data-a="catmute">Turn off group</button><button data-a="catunmute">Turn on group</button></div>`+list.map(a=>appRow(a,max,f)).join('')).join('')||'<p class="empty">No app matches.</p>'}
const mixSend=async(path,b)=>{beforeChange(path);try{vs=await api(path,b);if(!dragging)renderMix()}catch(e){$('lmNote').textContent='Change failed: '+e.message}};
const volT={};const sendT=(key,path,b)=>{(volT[key]||(volT[key]=throttle((p,bb)=>mixSend(p,bb),100)))(path,b)};
const target=row=>row.dataset.app!==undefined?['/api/volume/app',{id:row.dataset.app}]:['/api/volume/'+row.dataset.key,{}];
$('liveMix').addEventListener('pointerdown',e=>{if(e.target.type==='range')dragging=true});
document.addEventListener('pointerup',()=>{if(dragging){dragging=false;setTimeout(renderMix,300)}});
$('liveMix').addEventListener('input',e=>{const el=e.target,row=el.closest('.lrow');if(el.id==='lmAll'){$('lmAllOut').textContent=el.value+'%';return}if(el.id==='lmSearch'){renderMix();return}
  if(!row)return;if(row.dataset.dev&&el.dataset.a==='vol'){row.querySelector('output').textContent=el.value+'%';sendT('dev'+row.dataset.dev,'/api/volume/device',{id:row.dataset.dev,volume:+el.value});return}
  if(el.dataset.a==='vol'){row.querySelector('output').textContent=el.value+'%';const [p,b]=target(row);sendT(p+(b.id||'m'),p,{...b,volume:+el.value})}
  if(el.dataset.a==='bal'){const t=row.dataset.app!==undefined?row.dataset.app:'master';sendT('bal'+t,'/api/volume/balance',{target:t,balance:+el.value})}});
$('liveMix').addEventListener('change',e=>{const el=e.target,row=el.closest('.lrow');
  if(el.id==='lmRemember')return mixSend('/api/volume/remember',{on:el.checked});if(el.id==='lmMono')return mixSend('/api/volume/mono',{on:el.checked});
  if(el.id==='lmDuck')return mixSend('/api/volume/settings',{duck:el.checked});if(el.id==='lmStep')return mixSend('/api/volume/settings',{step:+el.value});if(el.id==='lmActive')return renderMix();if(el.id==='lmCombine')return mixSend('/api/volume/combine',{on:el.checked});if(!row)return;
  if(el.dataset.a==='output')mixSend('/api/volume/output',{id:el.value});if(el.dataset.a==='device')mixSend('/api/volume/app',{id:row.dataset.app,device:el.value})});
$('liveMix').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!vs)return;const row=b.closest('.lrow'),grp=b.closest('.lgrp'),a=row&&vs.apps.find(x=>x.id===row.dataset.app);
  if(b.dataset.show){hiddenApps.delete(b.dataset.show);store.set('hiddenApps',[...hiddenApps]);renderMix();return}
  if(b.id==='lmMonoBtn'){mixSend('/api/volume/mono',{on:true});return}
  if(row&&row.dataset.dev){if(b.dataset.a==='mute')mixSend('/api/volume/device',{id:row.dataset.dev,mute:b.getAttribute('aria-pressed')!=='true'});
    if(b.dataset.a==='use')mixSend('/api/volume/output',{id:row.dataset.dev.replace(/^out:/,'')});return}
  if(b.dataset.a==='mute'&&row){const [p,bd]=target(row);mixSend(p,{...bd,mute:b.getAttribute('aria-pressed')!=='true'})}
  else if(b.dataset.a==='more'&&row){const k=row.dataset.app??row.dataset.key;expanded.has(k)?expanded.delete(k):expanded.add(k);renderMix()}
  else if(b.dataset.a==='solo'&&a)mixSend('/api/volume/apps',{apps:vs.apps.map(x=>({id:x.id,mute:x.id!==a.id}))});
  else if(b.dataset.a==='pin'&&a){pinned.has(a.name)?pinned.delete(a.name):pinned.add(a.name);store.set('pinned',[...pinned]);renderMix()}
  else if(b.dataset.a==='hide'&&a){hiddenApps.add(a.name);store.set('hiddenApps',[...hiddenApps]);renderMix()}
  else if(grp&&(b.dataset.a==='catmute'||b.dataset.a==='catunmute')){const c=grp.dataset.cat,list=vs.apps.filter(x=>c==='Pinned'?pinned.has(x.name):x.category===c&&!pinned.has(x.name));mixSend('/api/volume/apps',{apps:list.map(x=>({id:x.id,mute:b.dataset.a==='catmute'}))})}});
$('lmMuteAll').onclick=()=>mixSend('/api/volume/apps',{apps:vs.apps.map(a=>({id:a.id,mute:true}))});
$('lmUnmuteAll').onclick=()=>mixSend('/api/volume/apps',{apps:vs.apps.map(a=>({id:a.id,mute:false}))});
$('lmAllApply').onclick=()=>mixSend('/api/volume/apps',{apps:vs.apps.map(a=>({id:a.id,volume:+$('lmAll').value}))});
$('lmSettings').onclick=()=>api('/api/open',{what:'sound'}).catch(()=>{});
$('lmSave').onclick=()=>{const mix={};vs.apps.forEach(a=>mix[a.name]={volume:a.volume,mute:a.mute});store.set('mix',mix);$('lmNote').textContent='Mix saved for '+vs.apps.length+' apps.'};
$('lmRestore').onclick=()=>{const mix=store.get('mix',null);if(!mix){$('lmNote').textContent='No saved mix yet.';return}const list=vs.apps.filter(a=>mix[a.name]).map(a=>({id:a.id,...mix[a.name]}));mixSend('/api/volume/apps',{apps:list});$('lmNote').textContent='Restored '+list.length+' apps.'};
async function peaksLoop(){while(true){await new Promise(r=>setTimeout(r,150));
  if(!connected||!vs||!vs.features.peaks||$('liveMix').hidden||document.visibilityState!=='visible')continue;
  try{const p=await api('/api/peaks');const set=(sel,v)=>{const el=document.querySelector(sel);if(el)el.style.width=Math.min(100,Math.sqrt(v||0)*100)+'%'};
    set('[data-key="master"] .meter i',p.master);const t=Date.now();for(const [id,v] of Object.entries(p.apps||{})){set(`[data-app="${CSS.escape(id)}"] .meter i`,v);if(v>.01)activeAt[id]=t}lastPeaks=p.apps||{}}catch(e){}}}
async function poll(){try{
    if(!STATUS){STATUS=await api('/api/status');setupZoomPanel(STATUS);const n={windows:'Windows',gnome:'GNOME',kde:'KDE',mac:'macOS',demo:'Demo',none:'not available',pulse:'PulseAudio/PipeWire'};
      setConn(true,`<b>All Zoom app connected.</b> Whole-screen zoom: ${esc(n[STATUS.zoom.kind]||STATUS.zoom.kind)}. Volume: ${esc(n[STATUS.volume.kind]||STATUS.volume.kind)}.`)}
    if(!document.activeElement||!document.activeElement.closest('#realZoom')){rz=await api('/api/zoom');showRz()}
    const v=await api('/api/volume');$('lmKind').textContent=v.kind==='demo'?'Demo':v.available?'Live':'Not available';$('lmNote').textContent=v.note;$('liveMix').hidden=!v.available;
    if(!dragging&&!(document.activeElement&&['SELECT','INPUT'].includes(document.activeElement.tagName)&&document.activeElement.closest('#liveMix'))){vs=v;renderMix()}
  }catch(e){if(connected){setConn(false,'<b>Lost connection to the All Zoom app.</b> Is its window still open? Reconnecting…');STATUS=null}}
  setTimeout(poll,connected?2000:4000)}
if(local){poll();peaksLoop()}else setConn(false,$('connText').innerHTML);

/* ================= floating controls (stays on top) ================= */
$('floatBtn').onclick=async()=>{if(!('documentPictureInPicture' in window)){say('Floating controls need Chrome or Edge on a computer. In other browsers, use Pop out for the magnifier.');location.hash='magnifier';return}
  let w;try{w=await documentPictureInPicture.requestWindow({width:340,height:430})}catch(e){say('Floating controls aren’t allowed here. Open All Zoom in Chrome or Edge.');return}
  const d=w.document;d.head.innerHTML=`<style>body{margin:0;padding:12px;font:18px/1.4 "Atkinson Hyperlegible",system-ui,sans-serif;background:#000;color:#ffeb00}h2{font-size:18px;margin:8px 0}
    button{font:inherit;font-weight:700;min-height:44px;min-width:44px;border-radius:10px;border:2px solid #ffeb00;background:#000;color:#ffeb00;margin:2px}button.on{background:#ffeb00;color:#000}
    .r{display:flex;align-items:center;gap:6px;flex-wrap:wrap}input{flex:1;accent-color:#ffeb00}b{font-size:22px;min-width:3.5ch;display:inline-block;text-align:right}</style>`;
  d.body.innerHTML=`${connected?`<h2>Whole screen</h2><div class="r"><button id="on">Off</button><button id="mi">−</button><b id="lv"></b><button id="pl">+</button></div>
    <h2>Main volume</h2><div class="r"><input type="range" id="vol" min="0" max="100"><button id="mu">Mute</button></div><div class="r"><button id="mic">Microphone on</button></div>`:''}
    <h2>Magnifier window</h2><div class="r"><button id="mmi">−</button><b id="mlv"></b><button id="mpl">+</button></div>`;
  const g=id=>d.getElementById(id);
  const upd=()=>{if(connected){g('on').textContent=rz.enabled?'Zoom on':'Zoom off';g('on').className=rz.enabled?'on':'';g('lv').textContent=fmtZ(rz.enabled?rz.level:1);
      if(vs&&vs.master&&d.activeElement!==g('vol')){g('vol').value=vs.master.volume;g('mu').className=vs.master.mute?'on':'';g('mu').textContent=vs.master.mute?'Muted':'Mute'}
      if(vs&&vs.mic){g('mic').textContent=vs.mic.mute?'Microphone off':'Microphone on';g('mic').className=vs.mic.mute?'on':''}}g('mlv').textContent=fmtZ(z)};
  if(connected){g('on').onclick=()=>$('rzOn').click();g('mi').onclick=()=>$('rzOut').click();g('pl').onclick=()=>$('rzIn').click();
    g('vol').oninput=throttle(e=>mixSend('/api/volume/master',{volume:+g('vol').value}),120);g('mu').onclick=()=>vs&&mixSend('/api/volume/master',{mute:!vs.master.mute});
    g('mic').onclick=()=>vs&&vs.mic&&mixSend('/api/volume/mic',{mute:!vs.mic.mute})}
  g('mmi').onclick=()=>setZoom(stepZ(z,-1));g('mpl').onclick=()=>setZoom(stepZ(z,1));
  const t=setInterval(upd,500);upd();w.addEventListener('pagehide',()=>clearInterval(t))};

/* ================= quick setup ================= */
const dlg=$('setupDlg');
$('suSize').onclick=e=>{const b=e.target.closest('button');if(b){fs=+b.dataset.fs;applyFs()}};
$('suTheme').onclick=e=>{const b=e.target.closest('button');if(b)applyTheme(b.dataset.t)};
$('suMode').onclick=e=>{const b=e.target.closest('button');if(b){$('suMode').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));SU_EASY=b.dataset.m==='easy'}};let SU_EASY=false;
$('suDone').onclick=()=>{dlg.close();store.set('setup',1);if(SU_EASY)setEasy(true)};
$('suExport').onclick=()=>{const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('az-'))o[k]=localStorage.getItem(k)}}catch(e){}
  $('suText').value=JSON.stringify(o);$('suText').select();try{navigator.clipboard.writeText($('suText').value)}catch(e){}};
$('suImport').onclick=()=>{try{const o=JSON.parse($('suText').value);for(const [k,v] of Object.entries(o))if(k.startsWith('az-'))localStorage.setItem(k,v);location.reload()}catch(e){alertBox('That text isn’t a set of All Zoom settings.')}};
const alertBox=t=>{$('suText').value=t};
$('setupBtn').onclick=()=>{try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}};
if(!store.get('setup',0))setTimeout(()=>{try{dlg.showModal()}catch(e){}},400);

/* ================= comparison table ================= */
const CMP=[
['Magnification'],
['Zoom up to 60–64×','ZoomText (60×), SuperNova (64×)','yes','Magnifier window 64×. Whole screen 64× on Windows, 32× on GNOME, 16× in steps on Mac and KDE.'],
['Fine levels and preset steps','ZoomText, Windows Magnifier','yes','Steps from 1.25× to 64×, and a slider in quarter steps.'],
['Zoom to 1× and back with one key','ZoomText','yes','Ctrl+Alt+0 (Windows) and the “1× / back” button.'],
['Sharp text at high zoom','ZoomText xFont, SuperNova True Font','part','Enhanced sharpening on the graphics chip in the magnifier window. Redrawing text from font outlines needs a system-level display driver, which an app can’t install.'],
['Smooth or exact enlarging','macOS Zoom (Smooth images)','yes','Enhanced, bicubic, smooth or pixel-exact, plus a sharpness slider.'],
['Several monitors','ZoomText, SuperNova, macOS Zoom','part','The magnifier window can show any monitor. Whole-screen zoom on Windows covers the main display.'],
['Touch and pinch zoom','SuperNova, ZoomText','yes','Pinch and drag in the magnifier window. Whole-screen zoom uses the system’s own gestures.'],
['Views'],
['Full screen','All magnifiers','yes','Magnifier window and whole screen.'],
['Lens that follows the pointer','Windows Magnifier, SuperNova, ZoomText','yes','Lens view in the magnifier window, round or rectangular, any size. Whole-screen lens through Windows Magnifier.'],
['Docked strip','Windows Magnifier, ZoomText','yes','Docked view in the magnifier window; Windows docked view button.'],
['Split screen','SuperNova, macOS Zoom','yes','Split view: overview and zoom side by side, or stacked on narrow screens.'],
['Always-on-top zoom window','macOS Zoom (picture-in-picture)','yes','Pop out, and Floating controls.'],
['Resizable lens','Windows Magnifier','yes','Lens size slider.'],
['Tracking'],
['Follow the mouse','All magnifiers','yes','Everywhere.'],
['Follow keyboard focus','ZoomText, SuperNova, Windows Magnifier','yes','Whole screen on Windows and GNOME.'],
['Follow the text cursor while typing','ZoomText, SuperNova, Windows Magnifier','yes','Whole screen on Windows and GNOME.'],
['Centred, push-at-edge or proportional movement','macOS Zoom, ZoomText','yes','Whole screen on Windows and GNOME.'],
['Move the view with the keyboard','Windows Magnifier, ZoomText','yes','Ctrl+Alt+arrows on Windows; arrow keys in the magnifier window.'],
['Settings for each app','ZoomText (application settings)','yes','“Remember zoom for each app” on Windows.'],
['Restore zoom level on start','macOS Zoom','yes','The last level is kept.'],
['Colour'],
['Invert colours','All magnifiers','yes','Magnifier window and whole screen on every system.'],
['Grayscale and inverted grayscale','Windows colour filters, ZoomText','yes','Magnifier window; whole screen on Windows and GNOME.'],
['Two-colour schemes (yellow on black and more)','SuperNova (24 schemes), ZoomText','yes','9 two-colour schemes, sepia, warm and a custom tint. Whole screen on Windows.'],
['Colour-blind filters','Windows colour filters','yes','Red-weak, green-weak and blue-weak colour assist. Whole screen on Windows.'],
['Brightness, contrast and colour strength','ZoomText, SuperNova','yes','Magnifier window; whole screen on Windows and GNOME.'],
['Reduce glare with a tint','SuperNova','yes','Warm scheme and custom tint colour and strength.'],
['Pointer and cursor'],
['Find my pointer','macOS (shake), Windows (Ctrl)','yes','Windows Ctrl locator and GNOME locate pointer, switched on from the panel.'],
['Pointer trails','Windows','yes','Windows.'],
['Bigger or coloured pointer','ZoomText, SuperNova, Windows, macOS','part','Size slider on GNOME. On Windows and Mac the panel opens the system pointer settings, because they don’t let other apps change the pointer directly.'],
['Highlight around the text cursor and focus','ZoomText, SuperNova','no','Drawing over every app needs a system overlay driver.'],
['Reading and speech'],
['Read aloud from here','ZoomText AppReader, SuperNova, Windows Magnifier','yes','Reads what’s in view or everything; double-click a word to start there. Works on screen, camera and photos.'],
['Choice of voice, speed, pitch and volume','All readers','yes','Uses the voices on your device.'],
['Highlight each word and follow it','ZoomText AppReader','yes','Words light up in the large-print text and the magnifier follows them.'],
['Large-print text view','ZoomText App View, SuperNova Line View','yes','Reader text with size and line spacing controls.'],
['Hover text','macOS Hover Text','yes','Shows the line under your pointer in large print in the magnifier window.'],
['Find text on screen','ZoomText Finder','yes','Finds a word and jumps to it, in the magnifier and in whole-screen zoom.'],
['Full screen reader (menus, dialogs, typing echo)','ZoomText Reader, SuperNova Screen Reader','part','The panel turns on the system’s own screen reader: Narrator, VoiceOver or Orca. Building a new full screen reader is outside what All Zoom does.'],
['Braille displays','SuperNova','no','Use a screen reader such as NVDA, JAWS or VoiceOver for braille.'],
['Camera and documents'],
['Camera magnifier','SuperNova Connect & View, ZoomText Camera','yes','Any camera up to 4K, with freeze picture.'],
['Scan and read printed pages','SuperNova Scan & Read','yes','Point a camera or open a photo, then Read.'],
['Read copied text','SuperNova','yes','“Read copied text” button.'],
['Convenience'],
['Global hotkeys','All tools','yes','Windows: zoom, invert, move, volume, mute, microphone. Other systems use their own shortcuts.'],
['Floating toolbar','ZoomText toolbar, SoundSource palette, EarTrumpet flyout','yes','Floating controls window that stays on top (Chrome and Edge).'],
['Setup wizard','SuperNova','yes','Quick setup on first visit.'],
['Light, dark and high-contrast interface','EarTrumpet, ZoomText','yes','Page colours, including yellow on black, and text size buttons.'],
['Scripting and automation','ZoomText scripts, SoundSource Shortcuts','yes','Local HTTP API, described in the README.'],
['Works on the sign-in screen','ZoomText, SuperNova','no','Windows only allows registered system accessibility tools there.'],
['Other languages','EarTrumpet, ZoomText','no','English only for now; your browser can translate the page.'],
['Volume'],
['Main volume and mute','All volume tools','yes','Every system.'],
['Each app’s volume and mute','EarTrumpet, SoundSource, Windows 11 mixer, Background Music','yes','Windows and Linux for every app; Mac for Music and Spotify, because macOS blocks the rest without an audio driver.'],
['Send an app to different speakers','EarTrumpet, SoundSource, Windows 11 mixer','yes','Linux built in; Windows with NirSoft’s free svcl.exe in the folder; not possible on Mac without a driver.'],
['Switch speakers or headphones','EarTrumpet, SoundSource','yes','Linux; Mac with SwitchAudioSource; Windows with svcl.exe, otherwise a button opens sound settings.'],
['Live level meters','EarTrumpet, SoundSource','part','Windows. Linux and Mac don’t report levels to apps in a simple way.'],
['Left/right balance, main and per app','SoundSource','yes','Windows and Linux.'],
['Boost above 100%','SoundSource (Volume Overdrive), eqMac','part','Linux up to 150%, files on the page up to 300%. Windows and Mac need an audio driver for this.'],
['Remember each app’s volume','EarTrumpet, SoundSource','yes','Applied automatically when the app makes sound again.'],
['Pin favourites, hide apps','SoundSource','yes','Pin to top and Hide.'],
['Play on several speakers at once','SoundSource (grouped devices)','part','Linux.'],
['Microphone volume and quick mute','SoundSource (cough button)','yes','Everywhere; Ctrl+Alt+Shift+K on Windows.'],
['Alert and sound-effect volume','SoundSource, macOS','yes','Mac; on Windows as the System sounds app row.'],
['Volume hotkeys','EarTrumpet, SoundSource','yes','Windows.'],
['Equaliser and presets','SoundSource, eqMac','part','10-band equaliser with presets for files on the page. System-wide equalising needs an audio driver: Equalizer APO (Windows), eqMac (Mac) or EasyEffects (Linux).'],
['Even out loud and quiet','SoundSource Magic Boost','part','For files on the page.'],
['Audio plug-in effects','SoundSource (Audio Units)','no','Needs a system audio driver.'],
['Website accessibility toolbars'],
['Bigger text','UserWay, accessiBe, EqualWeb, Recite Me','yes','Page tools text size 80–250%, on this page and, with the extension, on every website.'],
['Line, letter and word spacing','UserWay, accessiBe, EqualWeb','yes','Page tools.'],
['Dyslexia-friendly font','UserWay (its own font), accessiBe','part','Lexend, Comic Sans and Atkinson Hyperlegible. UserWay’s own font is theirs and isn’t available to other tools.'],
['Text alignment','UserWay, accessiBe','yes','Left, centred or justified.'],
['Highlight links and buttons','UserWay, accessiBe, EqualWeb','yes','Page tools.'],
['Big pointer','UserWay, accessiBe','yes','Big black or white pointer on web pages.'],
['Reading guide and reading mask','UserWay, accessiBe, EqualWeb','yes','Page tools.'],
['Stop animations','UserWay, accessiBe','yes','Stops CSS animations and transitions and pauses playing videos. Animated GIF images can’t be paused by a web page.'],
['Hide images','UserWay','yes','Page tools.'],
['Contrast and colour modes','UserWay, accessiBe, EqualWeb','yes','More contrast, inverted, dark, grayscale, softer and stronger colours.'],
['Read aloud what you click','UserWay, accessiBe, Recite Me','yes','Click or select text, or move with the keyboard, and it’s read out.'],
['Large tooltips','UserWay','yes','Shows labels and picture descriptions in large print.'],
['Page structure','UserWay, accessiBe','yes','Lists headings and areas; click to jump.'],
['Keyboard focus highlight','UserWay, accessiBe','yes','Strong focus outline.'],
['One-click profiles','UserWay, accessiBe','yes','Low vision, dyslexia, ADHD / focus, seizure safe, reading help, keyboard user, blind / listening.'],
['Reset all','UserWay, accessiBe','yes','Page tools.'],
['Dictionary and translation','UserWay, Recite Me','no','Needs an online language service; your browser’s own translate works alongside All Zoom.'],
['Voice commands','UserWay (voice navigation)','no','Use your system’s voice control (Windows Voice Access, macOS Voice Control).'],
['Camera magnifier apps and sites'],
['Choose camera','Magnifier Zoom Camera, BigMagnify','yes','Camera list in the magnifier.'],
['Flashlight','The Best Magnifier, MagViz, BigMagnify','yes','Light button on phones and cameras that have one.'],
['Light on automatically when dark','MagViz','yes','Turns the light on in low light and off again when bright.'],
['Camera zoom, focus and exposure','Magnifying Glass +++, BigMagnify','yes','Uses the camera’s own zoom, focus lock and brightness where the camera allows it.'],
['Freeze, rotate and mirror','Magnifying Glass +++, MagViz, BigMagnify','yes','Freeze (or F key), rotate in 90° steps, mirror; works on screen, camera and photos.'],
['Save picture','The Best Magnifier, Magnifier Plus','yes','Saves what you see, with zoom and colours, as a picture (in the app page or a normal browser tab).'],
['Text recognition and reading','MagViz, Magnifier Plus','yes','Reader section.'],
['Image stabiliser','BigMagnify, MagViz','no','Steadying a shaky camera picture needs motion data the browser doesn’t give.'],
['Browser volume and zoom extensions'],
['Any tab up to 600%','Volume Master, Volume Booster','yes','All Zoom extension.'],
['Each tab its own volume','Volume Master, Volume Booster','yes','All Zoom extension, remembered per tab and optionally per site.'],
['Equaliser and presets (voice, bass)','Volume Booster, Ears, Simple Volume Booster','yes','10 bands, 7 presets.'],
['Prevent distortion when boosting','Volume Master','yes','Limiter on by default.'],
['Mono and balance','Ears, accessibility audio settings','yes','All Zoom extension.'],
['List tabs playing sound and jump to them','Volume Master, Volume Booster','yes','With mute, mute all others and unmute all.'],
['Level meter','Volume Booster','yes','In the extension popup.'],
['Page zoom per site, 25–500%','Zoom for Chrome, Zoom Page WE','yes','Remembered per site, plus a starting zoom for every site.'],
['Text-only zoom','Zoom Page WE','yes','Page tools text size.'],
['Keyboard shortcuts','Zoom for Chrome, Volume Master','yes','Alt+Shift+↑/↓ zoom, Alt+Shift+0 reset, Alt+Shift+M mute tab.'],
['Firefox and Safari versions','Volume Master (Firefox)','no','The extension is for Chrome and Edge, which have the tab audio access it needs.'],
['Detailed audit: smaller features'],
['Zoom increments (how much each step changes)','Windows Magnifier','yes','Standard steps or 0.25×, 0.5×, 1×, 2×, for whole-screen zoom and the magnifier window.'],
['Start automatically with the computer','Windows Magnifier, ZoomText, SuperNova','yes','“Start All Zoom when the computer starts” (Windows, Mac, Linux).'],
['Start before sign-in','Windows Magnifier','no','Only registered system accessibility tools can run on the sign-in screen.'],
['Read previous / next sentence','Windows Magnifier reading','yes','Buttons, and Ctrl+Alt+H / Ctrl+Alt+K while reading.'],
['Line view','ZoomText (Line), SuperNova','yes','Magnifier window: one zoomed line that follows the pointer.'],
['Replace one colour with another','ZoomText colour enhancements','yes','Magnifier window: pick the colour, its replacement and how close a match.'],
['Reading line in the magnifier','SuperNova, ZoomText locators','yes','Magnifier window: a band that follows the pointer.'],
['Panning speed','ZoomText, SuperNova','yes','Arrow-key speed: slow, normal or fast.'],
['Save and move settings','ZoomText and SuperNova settings files','yes','Quick setup → Move my settings: copy them out and paste them in on another computer.'],
['Every speaker and microphone with its own volume','EarTrumpet, SoundSource','yes','Windows and Linux.'],
['Lower music during calls','Windows communications setting, Background Music (pauses music)','part','Windows: music and video drop to 30% while a call app makes sound and come back after. Linux and Mac don’t report sound levels.'],
['Mono sound for the whole device','Windows and macOS accessibility, SoundSource','yes','Linux switched from the panel; Windows and Mac open the system setting.'],
['Show only apps playing now','SoundSource','yes','Windows.'],
['Volume key step size','SoundSource (fine volume keys)','yes','1, 2, 5 or 10% (Windows).'],
['Highlight headings','accessiBe (highlight titles)','yes','Page tools.'],
['Text magnifier on hover','accessiBe','yes','Page tools: hovered text shown large.'],
['On-screen keyboard','accessiBe, EqualWeb','yes','Page tools: appears when you click a field.'],
['Mute all sound on a site','accessiBe','yes','Page tools.'],
['Reading mode (text only)','accessiBe, EqualWeb, Recite Me','yes','Page tools: main text in large print, with read aloud.'],
['Useful links list','accessiBe','yes','Page structure and links.'],
['Highlight what the pointer is on','accessiBe (highlight hover)','yes','Page tools.'],
['Pointer colours','accessiBe','yes','Black, white, yellow or red big pointer on web pages.'],
['Text, heading and background colours','accessiBe, Recite Me','yes','Page tools.'],
['Bold text','EqualWeb','yes','Page tools.'],
['Show what you type in large print','macOS Hover Typing','yes','Page tools, in web pages.'],
['Record video of the magnified view','Magnifier Zoom Camera','yes','“Record video”, saved as a video file.'],
['Read QR codes and barcodes','Magnifier Zoom Camera','yes','Chrome or Edge on Android, Mac or ChromeOS, and Safari.'],
['Keep the screen on while magnifying','The Best Magnifier','yes','“Keep the screen on”.'],
['Tab volume shortcuts','Volume Master, Volume Booster','yes','Extension: tab louder and tab quieter, set at chrome://extensions/shortcuts.'],
['Live captions of people talking','Windows 11 Live Captions, Android Live Caption','yes','Reader section: large captions from your microphone in 15 languages (Chrome and Edge).'],
['Tray icon','EarTrumpet, SoundSource (menu bar)','yes','Windows: open the panel, zoom on/off, mute, quit.'],
['Fit page to window width','Zoom Page WE','yes','Extension button and shortcut.'],
['Printing mode','accessiBe','no','Your browser’s own print preview does this.'],
['Online dictionary and text simplifier','accessiBe','no','Needs an online language service.'],
['Only in All Zoom'],
['One place for zoom, colours, reading and every app’s sound','None of the 20 — each covers one or two of these','yes','Whole-screen zoom, magnifier, reader, page tools, per-app volume and a browser extension, in one panel.'],
['Type or say what you want','UserWay voice navigation covers one website only','yes','Command bar (Ctrl+K) and voice: “zoom 3”, “mute Spotify”, “Chrome 30 percent”, “yellow on black”, “read”, “scene movie”. Voice needs Chrome or Edge.'],
['Scenes that set zoom, colours, reading tools and the sound mix at once','None — profiles in the others cover only their own area','yes','Ready-made Reading, On a call, Movie and Night scenes, your own scenes, Alt+1 to Alt+9.'],
['Night schedule: warm colours and a quieter computer','Windows Night light and Focus do parts, separately','yes','Warm whole-screen colours (Windows) and a lower volume limit between the times you choose.'],
['Hearing-safe volume limit for the whole computer','iPhone Headphone Safety (phones only)','yes','Never louder than the limit you set (with the app).'],
['Even out loudness between apps','None','yes','Gently turns down apps much louder than the others and back up when they settle (Windows).'],
['Magnifier window that follows your real mouse','ZoomText and SuperNova do this only inside their own full-screen zoom','yes','Put the magnifier window on a second screen; it follows your mouse on the main one (Windows, Linux with xdotool).'],
['Undo for sound changes','None','yes','Undo button, Ctrl+Z in the mixer, or say “undo”.'],
['Text recognition, reading and finding on a live camera, a photo or the screen, free and offline','ZoomText and SuperNova (paid), camera apps (phone only)','yes','Runs on your computer; nothing is uploaded.'],
['Installs Python by itself on Windows','—','yes','The Windows start file installs Python with winget if it’s missing.'],
['Easy mode: ten giant buttons','None — all 20 start with full menus','yes','Bigger, smaller, normal size, easier colours, louder, quieter, sound off, read to me, ask by voice.'],
['Check my setup, with fixes','None','yes','Tests every capability on your computer and browser, says how to fix each problem, and copies a report you can share.'],
['Install the panel as its own app window','—','yes','“Install as an app” in Chrome and Edge, from the app page.']];
const ST={yes:'✓ Yes',part:'◐ Partly',no:'✗ No'};
{const groups=[];CMP.forEach(r=>{if(r.length===1)groups.push({name:r[0],rows:[]});else groups[groups.length-1].rows.push(r)});
  const total=groups.reduce((n,g)=>n+g.rows.length,0),cnt=k=>groups.reduce((n,g)=>n+g.rows.filter(r=>r[2]===k).length,0);
  $('cmpSummary').insertAdjacentHTML('beforeend',` <b>${total} features: ${cnt('yes')} yes, ${cnt('part')} partly, ${cnt('no')} not possible (with the reason).</b>`);
  $('cmpBox').innerHTML=groups.map(g=>`<details class="cmpg"><summary>${esc(g.name)} <span>${g.rows.length} features · ${g.rows.filter(r=>r[2]==='yes').length} yes</span></summary>
    <div class="scroll"><table class="stack"><thead><tr><th>Feature</th><th>Found in</th><th>All Zoom</th></tr></thead><tbody>${g.rows.map(r=>`<tr><td data-l="Feature"><b>${r[0]}</b></td><td data-l="Found in">${r[1]}</td><td data-l="All Zoom"><span class="st ${r[2]}">${ST[r[2]]}</span> — ${r[3]}</td></tr>`).join('')}</tbody></table></div></details>`).join('')}

/* ================= undo for sound changes ================= */
const UNDO={stack:[],t:0,restoring:false};
function beforeChange(path){if(UNDO.restoring||!vs||!/\/api\/volume\/(app|apps|master)$/.test(path))return;const now=Date.now();if(now-UNDO.t<1500){UNDO.t=now;return}UNDO.t=now;
  UNDO.stack.push({master:vs.master?{volume:vs.master.volume,mute:vs.master.mute}:null,apps:vs.apps.map(a=>({id:a.id,volume:a.volume,mute:a.mute}))});if(UNDO.stack.length>30)UNDO.stack.shift();$('lmUndo').disabled=false}
async function undo(){const u=UNDO.stack.pop();$('lmUndo').disabled=!UNDO.stack.length;if(!u)return 'Nothing to undo.';UNDO.restoring=true;
  try{if(u.master)await mixSend('/api/volume/master',u.master);await mixSend('/api/volume/apps',{apps:u.apps})}finally{UNDO.restoring=false}return 'Undone.'}
$('lmUndo').onclick=()=>undo();
$('liveMix').addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&e.target.tagName!=='INPUT'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&e.target.type==='range')){e.preventDefault();undo()}});

/* ================= night, safety, levelling (with the app) ================= */
let SET=null;
async function loadSettings(){try{SET=await api('/api/settings')}catch(e){return}showSettings()}
function showSettings(){if(!SET)return;$('nightPanel').hidden=false;const n=SET.night||{};
  $('ngOn').checked=!!n.on;$('ngStart').value=n.start||'21:00';$('ngEnd').value=n.end||'07:00';$('ngWarm').checked=!!n.warm;$('ngMax').value=String(n.maxVolume||0);$('volLimit').value=String(SET.limit||0);
  $('ngWarmL').hidden=!SET.nightWarm;$('lmLevel').checked=!!SET.level;
  $('ngNote').textContent=(SET.inNight?'Night mode is on now. ':'')+(SET.nightWarm?'':'Warm colours at night need whole-screen colours, which this system doesn’t offer to apps; use its own night light instead. ')+'These keep working while the All Zoom app runs, even with this page closed.';
  $('followMouseL').hidden=!SET.cursor}
const sendSet=b=>api('/api/settings',b).then(r=>{SET=r;showSettings()}).catch(e=>say(e.message));
const ngBody=()=>({night:{on:$('ngOn').checked,start:$('ngStart').value,end:$('ngEnd').value,warm:$('ngWarm').checked,maxVolume:+$('ngMax').value}});
['ngOn','ngStart','ngEnd','ngWarm','ngMax'].forEach(id=>$(id).addEventListener('change',()=>sendSet(ngBody())));
$('volLimit').onchange=e=>sendSet({limit:+e.target.value});
$('lmLevel').addEventListener('change',e=>{e.stopPropagation();sendSet({level:e.target.checked})});

/* ================= magnifier follows the real mouse (with the app) ================= */
let fmBusy=false;
setInterval(async()=>{if(!$('followMouse').checked||!connected||fmBusy||SRC.kind==='sample'||SRC.kind==='picture')return;fmBusy=true;
  try{const c=await api('/api/cursor');if(c&&c.fx!=null){const x=c.fx*SRC.w,y=c.fy*SRC.h;
    if(viewMode==='lens'||viewMode==='line'){lensPt=toDst(overPane(0,0,view.width,view.height),x,y)}else{cx=x;cy=y}}}catch(e){}fmBusy=false},60);

/* ================= scenes ================= */
const CAT={browsers:'Web browsers',browser:'Web browsers',music:'Music & podcasts',podcasts:'Music & podcasts',video:'Video & TV',videos:'Video & TV',tv:'Video & TV',movies:'Video & TV',
  games:'Games',game:'Games',calls:'Calls & meetings',call:'Calls & meetings',meetings:'Calls & meetings',system:'System & alerts',alerts:'System & alerts',notifications:'System & alerts',other:'Other apps'};
const SCENE0=[
  {name:'Reading',data:{mag:{z:4,view:'line'},pt:Object.assign({},AZTools.profiles['Reading help'])}},
  {name:'On a call',data:{cats:{'Calls & meetings':{volume:100,mute:false},'Music & podcasts':{volume:15},'Video & TV':{mute:true},'Games':{mute:true}}}},
  {name:'Movie',data:{cats:{'Video & TV':{volume:100,mute:false},'Calls & meetings':{mute:true},'System & alerts':{mute:true}}}},
  {name:'Night',data:{col:{scheme:'warm'},whole:{scheme:'warm'},sound:{master:{volume:30}}}}];
let SCENES=store.get('scenes',null)||SCENE0;
function captureScene(){const d={col:Object.assign({},COL),q:Object.assign({},Q),mag:{z,view:viewMode},pt:Object.assign({},PT),fs,theme:$('theme').value};
  if(connected){d.whole={enabled:!!rz.enabled,level:rz.level,scheme:rz.scheme||'normal',follow:rz.follow,move:rz.move};
    if(vs){d.sound={master:vs.master?{volume:vs.master.volume,mute:vs.master.mute}:null,apps:Object.fromEntries(vs.apps.map(a=>[a.name,{volume:a.volume,mute:a.mute}]))}}}return d}
async function applyScene(sc){const d=sc.data||{};
  if(d.col){COL=Object.assign({},C0,d.col);showCol()}
  if(d.q){Q=Object.assign({},Q0,d.q);fit();applyCap();showQ()}
  if(d.mag){if(d.mag.view){viewMode=d.mag.view;lensPt=null;showViewCtl()}if(d.mag.z)setZoom(d.mag.z)}
  if(d.pt){PT=Object.assign({},d.pt);store.set('pt',PT);AZTools.apply(PT);$('ptBox').innerHTML=AZTools.form(PT)}
  if(d.fs){fs=d.fs;applyFs()}if(d.theme!==undefined)applyTheme(d.theme);
  if(connected&&d.whole){const w=d.whole;if(w.scheme)await rzSend(wholeColourBody(Object.assign({},C0,{scheme:w.scheme})));
    const b={};['enabled','level','follow','move'].forEach(k=>{if(w[k]!==undefined)b[k]=w[k]});if(Object.keys(b).length)await rzSend(b)}
  if(connected&&vs){const list=[];
    if(d.sound&&d.sound.apps)vs.apps.forEach(a=>{const r=d.sound.apps[a.name];if(r)list.push({id:a.id,...r})});
    if(d.cats)vs.apps.forEach(a=>{const r=d.cats[a.category];if(r)list.push({id:a.id,...r})});
    if(list.length)await mixSend('/api/volume/apps',{apps:list});if(d.sound&&d.sound.master)await mixSend('/api/volume/master',d.sound.master)}
  else if(d.cats||d.sound)say(`Scene “${sc.name}” set the picture; its sound settings need the All Zoom app.`);
  return `Scene “${sc.name}” is on.`}
function renderScenes(){$('sceneBtns').innerHTML=SCENES.length?SCENES.map((s,i)=>`<span class="sc"><button data-sc="${i}" title="Alt+${i+1}">${esc(s.name)}</button><button data-del="${i}" aria-label="Remove scene ${esc(s.name)}">Remove</button></span>`).join(''):'<span class="keys">No scenes yet.</span>';store.set('scenes',SCENES)}
$('sceneEdit').onclick=e=>{const on=!$('scenes').classList.contains('editing');$('scenes').classList.toggle('editing',on);e.currentTarget.setAttribute('aria-pressed',on);e.currentTarget.textContent=on?'Done removing':'Remove scenes'};
$('scenes').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.sc){say(await applyScene(SCENES[+b.dataset.sc]))}
  else if(b.dataset.del){SCENES.splice(+b.dataset.del,1);renderScenes()}
  else if(b.id==='sceneSave'){$('sceneNameBox').hidden=false;$('sceneName').focus()}
  else if(b.id==='sceneOk')saveScene($('sceneName').value)});
$('sceneName').addEventListener('keydown',e=>{if(e.key==='Enter')saveScene(e.target.value)});
function saveScene(name){name=(name||'').trim()||'Scene '+(SCENES.length+1);const i=SCENES.findIndex(s=>s.name.toLowerCase()===name.toLowerCase());const sc={name,data:captureScene()};
  if(i>=0)SCENES[i]=sc;else SCENES.push(sc);renderScenes();$('sceneNameBox').hidden=true;$('sceneName').value='';return `Saved scene “${name}”.`}
document.addEventListener('keydown',async e=>{if(e.altKey&&!e.ctrlKey&&/^[1-9]$/.test(e.key)&&SCENES[+e.key-1]){e.preventDefault();say(await applyScene(SCENES[+e.key-1]))}});
renderScenes();

/* ================= commands: typed and spoken ================= */
const NUMW={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,fifteen:15,sixteen:16,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100};
const num=t=>{const m=t.match(/(\d+(?:\.\d+)?)/);if(m)return +m[1];for(const [w,n] of Object.entries(NUMW))if(new RegExp('\\b'+w+'\\b').test(t))return n;return null};
function appsFor(t){t=t.replace(/^(the|my)\s+/,'').trim();if(!vs||!t)return [];
  const mic=/\b(mic|microphone)\b/.test(t);t=t.replace(/\b(mic|microphone)\b/,'').replace(/'s\b/,'').trim();
  const pool=vs.apps.filter(a=>mic?a.kind==='record':a.kind!=='record');const c=CAT[t];if(c)return pool.filter(a=>a.category===c);
  return pool.filter(a=>{const n=a.name.toLowerCase().replace(' (microphone)','');return t&&(n.includes(t)||t.includes(n.split(' ')[0]))})}
const needApp=()=>connected?null:'Sound for each app needs the All Zoom app running.';
async function zoomBy(d){if(connected){rz=await api('/api/zoom/step',{dir:d});showRz();return `Whole screen at ${fmtZ(rz.enabled?rz.level:1)}.`}setZoom(stepZ(z,d));return `Magnifier at ${fmtZ(z)}.`}
async function runCommand(raw){let t=raw.toLowerCase().replace(/[.,!?]/g,' ').replace(/\b(please|could you|can you|all zoom)\b/g,' ').replace(/\s+/g,' ').trim();if(!t)return '';
  let m;const mag=/\bmagnifier\b/.test(t);t=t.replace(/\b(the )?magnifier( window)?\b/,'').trim();
  if(/^(help|what can i (say|do))/.test(t))return 'Try: zoom 3, zoom in, zoom off, invert, yellow on black, lens view, louder, volume 40, mute Spotify, Chrome 30 percent, only Zoom, read, find bus, next sentence, reading guide on, dyslexia profile, scene movie, save scene work, undo.';
  if(t==='undo')return undo();
  if((m=t.match(/^save (?:this )?(?:as )?scene (.+)$/)))return saveScene(m[1]);
  if((m=t.match(/^(?:scene|use scene|switch to) (.+)$/))||(m=t.match(/^(.+) scene$/))){const sc=SCENES.find(s=>s.name.toLowerCase()===m[1].trim()||s.name.toLowerCase().includes(m[1].trim()));if(sc)return applyScene(sc)}
  // zoom
  if(/^(zoom|magnify)( in)?$|^(bigger|closer|zoom in more)$/.test(t))return mag?(setZoom(stepZ(z,1)),`Magnifier at ${fmtZ(z)}.`):zoomBy(1);
  if(/^(zoom out|smaller|further)$/.test(t))return mag?(setZoom(stepZ(z,-1)),`Magnifier at ${fmtZ(z)}.`):zoomBy(-1);
  if(/^(zoom off|stop zoom(ing)?|turn (off )?zoom( off)?|no zoom|actual size|normal size)$/.test(t)){if(connected&&!mag){rz=await api('/api/zoom',{enabled:false});showRz();return 'Whole-screen zoom off.'}setZoom(1);return 'Magnifier at 1×.'}
  if(/^(zoom on|turn on zoom|start zoom(ing)?)$/.test(t)){if(connected&&!mag){rz=await api('/api/zoom',{enabled:true,level:rz.level>1?rz.level:2});showRz();return `Whole screen at ${fmtZ(rz.level)}.`}setZoom(Math.max(z,2));return `Magnifier at ${fmtZ(z)}.`}
  if((m=t.match(/^(?:zoom|magnify|magnification)(?: to| at)? (.+?)(?: times| x|x)?$/))&&num(m[1])!=null){const v=num(m[1]);
    if(connected&&!mag){rz=await api('/api/zoom',{level:v,enabled:v>1});showRz();return `Whole screen at ${fmtZ(rz.enabled?rz.level:1)}.`}setZoom(v);return `Magnifier at ${fmtZ(z)}.`}
  // colours
  if(/^invert( colou?rs?)?$/.test(t)){if(connected&&!mag){rz=await api('/api/zoom',{invert:!rz.invert});showRz()}COL.invert=!COL.invert;showCol();return 'Colours inverted.'}
  if(/^(normal|regular|reset) colou?rs?$|^colou?rs? (normal|off)$/.test(t)){COL=Object.assign({},C0);showCol();if(connected)await rzSend(Object.assign(wholeColourBody(C0),{invert:false}));return 'Normal colours.'}
  {const q=t.replace(/^(colou?rs?|use|make it|switch to)\s+/,'').replace(/\s+colou?rs?$/,'');const s=SCHEMES.find(([v,l])=>l.toLowerCase()===q||l.toLowerCase().startsWith(q)&&q.length>3||l.toLowerCase().replace(' text','')===q);
    if(s){COL.scheme=s[0];showCol();if(connected)await rzSend(wholeColourBody(Object.assign({},C0,{scheme:s[0]})));return `${s[1]}.`}}
  // views
  if((m=t.match(/^(full|lens|split|docked|dock|line)( view| mode)?$/))){showTab('magnifier');viewMode={dock:'docked'}[m[1]]||m[1];lensPt=null;showViewCtl();return `${viewMode[0].toUpperCase()+viewMode.slice(1)} view.`}
  // reading
  if(/^(read|read (this|it|here|what'?s in view|the screen)|start reading)$/.test(t)){$('rdView').click();return 'Reading what’s in view.'}
  if(/^read (everything|all|the whole (thing|screen|page))$/.test(t)){$('rdAll').click();return 'Reading everything.'}
  if(/^(stop|stop reading|quiet|be quiet|shut up)$/.test(t)){stopReading();return 'Stopped.'}
  if(/^(pause|pause reading|resume|continue)$/.test(t)){$('rdPause').click();return 'OK.'}
  if(/^next( sentence)?$/.test(t)){$('rdNext').click();return 'Next sentence.'}
  if(/^(previous|back|go back)( sentence)?$/.test(t)){$('rdPrev').click();return 'Previous sentence.'}
  if((m=t.match(/^(?:find|search for|where is|look for) (.+)$/))){showTab('magnifier');$('findQ').value=m[1];await find();return $('rdStatus').textContent}
  if(/^read (the )?(qr|barcode|code)/.test(t)){$('qrBtn').click();return 'Looking for a code.'}
  // page tools
  {const tools={'reading guide':'guide','reading mask':'mask','reading mode':'readMode','text magnifier':'textMag','on-screen keyboard':'vkb','keyboard':'vkb','big pointer':'cursor','bold text':'bold','highlight links':'links','stop animations':'still','hide images':'noImages','mute sounds':'muteMedia','tooltips':'tips'};
    for(const [name,k] of Object.entries(tools)){if(t.includes(name)){const off=/\b(off|hide|stop showing|turn off|disable)\b/.test(t.replace(name,''));PT=Object.assign({},PT,{[k]:k==='cursor'?(off?'':'black'):!off});store.set('pt',PT);AZTools.apply(PT);$('ptBox').innerHTML=AZTools.form(PT);return `${name[0].toUpperCase()+name.slice(1)} ${off?'off':'on'}.`}}}
  {const p=Object.keys(AZTools.profiles).find(n=>t.includes(n.toLowerCase().split(' ')[0])&&/profile|mode/.test(t));if(p){PT=Object.assign({},PT,AZTools.profiles[p]);store.set('pt',PT);AZTools.apply(PT);$('ptBox').innerHTML=AZTools.form(PT);return `${p} profile on.`}}
  if(/^(bigger|larger) text$|^text bigger$/.test(t)){fs=Math.min(36,fs+2);applyFs();return 'Text bigger.'}
  if(/^smaller text$|^text smaller$/.test(t)){fs=Math.max(14,fs-2);applyFs();return 'Text smaller.'}
  // sound
  if(/^(louder|volume up|turn (it )?up)$/.test(t)){if(needApp())return needApp();const v=Math.min(100,vs.master.volume+10);await mixSend('/api/volume/master',{volume:v});return `Volume ${v}%.`}
  if(/^(quieter|softer|volume down|turn (it )?down)$/.test(t)){if(needApp())return needApp();const v=Math.max(0,vs.master.volume-10);await mixSend('/api/volume/master',{volume:v});return `Volume ${v}%.`}
  if((m=t.match(/^(?:set )?(?:the )?volume(?: to| at)? (.+?)(?: percent|%)?$/))&&num(m[1])!=null){if(needApp())return needApp();const v=Math.max(0,Math.min(100,num(m[1])));await mixSend('/api/volume/master',{volume:v});return `Volume ${v}%.`}
  if(/^(mute|mute (everything|all sound|sound)|silence)$/.test(t)){if(needApp())return needApp();await mixSend('/api/volume/master',{mute:true});return 'Muted.'}
  if(/^(unmute|sound on|unmute (everything|sound))$/.test(t)){if(needApp())return needApp();await mixSend('/api/volume/master',{mute:false});return 'Sound on.'}
  if(/^(mute|silence) all apps$/.test(t)){if(needApp())return needApp();await mixSend('/api/volume/apps',{apps:vs.apps.map(a=>({id:a.id,mute:true}))});return 'All apps muted.'}
  if(/^unmute all apps$/.test(t)){if(needApp())return needApp();await mixSend('/api/volume/apps',{apps:vs.apps.map(a=>({id:a.id,mute:false}))});return 'All apps on.'}
  if((m=t.match(/^(?:mute|silence|turn off|switch off) (.+)$/))){if(needApp())return needApp();const l=appsFor(m[1]);if(l.length){await mixSend('/api/volume/apps',{apps:l.map(a=>({id:a.id,mute:true}))});return `${l.map(a=>a.name).join(', ')} off.`}}
  if((m=t.match(/^(?:unmute|turn on|switch on) (.+)$/))){if(needApp())return needApp();const l=appsFor(m[1]);if(l.length){await mixSend('/api/volume/apps',{apps:l.map(a=>({id:a.id,mute:false}))});return `${l.map(a=>a.name).join(', ')} on.`}}
  if((m=t.match(/^only (.+)$/))){if(needApp())return needApp();const l=appsFor(m[1]);if(l.length){const ids=new Set(l.map(a=>a.id));await mixSend('/api/volume/apps',{apps:vs.apps.map(a=>({id:a.id,mute:!ids.has(a.id)}))});return `Only ${l.map(a=>a.name).join(', ')}.`}}
  if((m=t.match(/^(?:set )?(.+?) (?:to |at |volume )?(\S+)(?: percent|%)$/))||(m=t.match(/^(?:set )?(.+?) (?:to|at) (\S+)$/))){const v=num(m[2]);if(v!=null){if(needApp())return needApp();const l=appsFor(m[1]);if(l.length){await mixSend('/api/volume/apps',{apps:l.map(a=>({id:a.id,volume:v,mute:false}))});return `${l.map(a=>a.name).join(', ')} at ${v}%.`}}}
  if((m=t.match(/^(.+?) (louder|up|quieter|down|softer)$/))||(m=t.match(/^(?:make )?(.+?) (louder|quieter|softer)$/))){if(needApp())return needApp();const l=appsFor(m[1]);if(l.length){const d=/louder|up/.test(m[2])?15:-15;
    await mixSend('/api/volume/apps',{apps:l.map(a=>({id:a.id,volume:Math.max(0,Math.min(vs.features.maxVolume||100,a.volume+d))}))});return `${l.map(a=>a.name).join(', ')} ${d>0?'louder':'quieter'}.`}}
  return `Sorry, I didn’t understand “${raw}”. Say “help” for examples.`}
const EX=['zoom 3','zoom in','zoom out','zoom off','invert','yellow on black','normal colours','warm','lens view','line view','full view','louder','quieter','volume 40','mute','unmute','read','read everything','stop','next sentence','find ','reading guide on','reading mode on','text magnifier on','on-screen keyboard on','dyslexia profile','low vision profile','bigger text','undo','help'];
let sel=-1;
function suggest(){const q=$('cmdIn').value.toLowerCase().trim();const dyn=[...(vs?vs.apps.flatMap(a=>['mute '+a.name,'only '+a.name,a.name+' 50%']):[]),...SCENES.map(s=>'scene '+s.name),'save scene '];
  const list=[...EX,...dyn].filter(x=>!q||x.toLowerCase().includes(q)).slice(0,8);sel=-1;
  $('cmdList').innerHTML=list.map((x,i)=>`<li role="option" id="cmdo${i}" aria-selected="false">${esc(x)}</li>`).join('')}
function out(msg){$('cmdOut').textContent=msg;if($('cmdSpeak').checked&&msg)AZTools.speak(msg)}
async function doCmd(text){if(!text.trim())return;try{out(await runCommand(text))}catch(e){out('That didn’t work: '+e.message)}}
function openCmd(){$('cmdBar').hidden=false;suggest();$('cmdIn').focus()}
function closeCmd(){$('cmdBar').hidden=true;stopVoice()}
$('cmdBtn').onclick=()=>$('cmdBar').hidden?openCmd():closeCmd();$('cmdClose').onclick=closeCmd;
$('cmdGo').onclick=()=>doCmd($('cmdIn').value);
$('cmdIn').addEventListener('input',suggest);
$('cmdIn').addEventListener('keydown',e=>{const items=[...$('cmdList').children];
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!items.length)return;sel=(sel+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items.forEach((li,i)=>li.setAttribute('aria-selected',i===sel));$('cmdIn').setAttribute('aria-activedescendant','cmdo'+sel);items[sel].scrollIntoView({block:'nearest'})}
  else if(e.key==='Enter'){e.preventDefault();const t=sel>=0&&items[sel]?items[sel].textContent:$('cmdIn').value;$('cmdIn').value=t;if(!t.endsWith(' '))doCmd(t)}
  else if(e.key==='Escape')closeCmd()});
$('cmdList').addEventListener('click',e=>{const li=e.target.closest('li');if(!li)return;$('cmdIn').value=li.textContent;if(li.textContent.endsWith(' ')){$('cmdIn').focus()}else doCmd(li.textContent)});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openCmd()}});
$('cmdSpeak').checked=store.get('cmdSpeak',false);$('cmdSpeak').onchange=e=>store.set('cmdSpeak',e.target.checked);
/* voice */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec2=null,listening=false;
function setMic(on){listening=on;for(const id of ['micBtn','cmdMic']){$(id).setAttribute('aria-pressed',on);}$('micBtn').textContent=on?'Listening…':'Voice';$('cmdMic').textContent=on?'Stop listening':'Speak'}
function startVoice(){if(!SR){openCmd();out('Voice control needs Chrome or Edge. You can still type commands here.');return}
  if(listening)return stopVoice();openCmd();rec2=new SR();rec2.lang=navigator.language||'en-US';rec2.continuous=true;rec2.interimResults=true;
  rec2.onresult=e=>{let fin='',tmp='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)fin+=r[0].transcript;else tmp+=r[0].transcript}
    $('cmdIn').value=(fin||tmp).trim();if(fin.trim())doCmd(fin)};
  rec2.onerror=e=>{out(e.error==='not-allowed'||e.error==='service-not-allowed'?'The microphone isn’t allowed here. Use All Zoom from the app page in your browser, and allow the microphone.':'Voice stopped: '+e.error);setMic(false)};
  rec2.onend=()=>{if(listening){try{rec2.start()}catch(e){setMic(false)}}};
  try{rec2.start();setMic(true);out('Listening. Say a command, like “zoom in” or “mute Spotify”.')}catch(e){out('Voice couldn’t start: '+e.message)}}
function stopVoice(){if(rec2){listening=false;try{rec2.stop()}catch(e){}}setMic(false)}
$('micBtn').onclick=startVoice;$('cmdMic').onclick=startVoice;


/* ================= easy mode ================= */
function setEasy(on){document.body.classList.toggle('easy',on);$('easy').hidden=!on;$('easyBtn').setAttribute('aria-pressed',on);$('easyBtn').textContent=on?'All options':'Easy mode';store.set('easy',on);if(on)$('easyH').scrollIntoView()}
$('easyBtn').onclick=()=>setEasy(!document.body.classList.contains('easy'));
$('easy').addEventListener('click',async e=>{const b=e.target.closest('button[data-e]');if(!b)return;const a=b.dataset.e;let msg='';
  try{if(a==='exit'){setEasy(false);return}
    if(a==='voice'){startVoice();return}
    if(a==='colours'){const on=COL.scheme!=='yb';msg=await runCommand(on?'yellow on black':'normal colours');applyTheme(on?'yb':'')}
    else if(a==='mute'){if(!connected){msg='Sound control needs the All Zoom app.'}else{msg=await runCommand(vs&&vs.master&&vs.master.mute?'unmute':'mute')}}
    else if(a==='read'){if(SRC.kind==='sample'&&navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia){$('srcSel').value='screen';await startLive('screen')}msg=await runCommand('read everything')}
    else if(!connected&&/^zoom/.test(a)){if(a==='zoom in'){fs=Math.min(36,fs+4);applyFs()}else if(a==='zoom out'){fs=Math.max(14,fs-4);applyFs()}else{fs=18;applyFs()}
      msg='Page text '+(fs>18?'bigger':fs<18?'smaller':'normal')+'. To zoom the whole screen, start the All Zoom app.'}
    else msg=await runCommand(a)}catch(err){msg='That didn’t work: '+err.message}
  $('easyOut').textContent=msg;if($('cmdSpeak').checked)AZTools.speak(msg)});
if(store.get('easy',false))setEasy(true);

/* ================= live captions ================= */
let capRec=null,capOn=false,capFinal=[];
function capRender(interim){const box=$('caps');box.innerHTML=capFinal.slice(-40).map(t=>`<div>${esc(t)}</div>`).join('')+(interim?`<div><i>${esc(interim)}</i></div>`:'');box.scrollTop=box.scrollHeight}
function capSet(on){capOn=on;$('capBtn').setAttribute('aria-pressed',on);$('capBtn').textContent=on?'Stop live captions':'Start live captions'}
$('capBtn').onclick=()=>{if(capOn){capOn=false;try{capRec.stop()}catch(e){}capSet(false);return}
  if(!SR){$('caps').textContent='Live captions need Chrome or Edge.';return}if(listening)stopVoice();
  capRec=new SR();capRec.lang=$('capLang').value||navigator.language||'en-US';capRec.continuous=true;capRec.interimResults=true;
  capRec.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal){const t=r[0].transcript.trim();if(t)capFinal.push(t)}else interim+=r[0].transcript}capRender(interim)};
  capRec.onerror=e=>{if(e.error==='no-speech')return;$('caps').insertAdjacentHTML('beforeend',`<div><i>${e.error==='not-allowed'||e.error==='service-not-allowed'?'The microphone isn’t allowed here. Open All Zoom from the app page in your browser and allow the microphone.':'Captions paused: '+esc(e.error)}</i></div>`);if(e.error.includes('allowed'))capSet(false)};
  capRec.onend=()=>{if(capOn){try{capRec.start()}catch(e){capSet(false)}}};
  try{capRec.start();capSet(true)}catch(e){$('caps').textContent='Captions couldn’t start: '+e.message}};
$('capLang').value=store.get('capLang','');$('capLang').onchange=e=>{store.set('capLang',e.target.value);if(capOn){capRec.lang=e.target.value||navigator.language;try{capRec.stop()}catch(err){}}};
$('capClear').onclick=()=>{capFinal=[];capRender('')};
$('capCopy').onclick=async()=>{try{await navigator.clipboard.writeText(capFinal.join('\n'));$('caps').insertAdjacentHTML('beforeend','<div><i>Copied.</i></div>')}catch(e){}};

/* ================= check my setup ================= */
let REPORT=[];
async function runChecks(){const L=[];const add=(name,ok,detail,fix)=>L.push({name,ok,detail:detail||'',fix:fix||''});
  add('All Zoom app',connected?true:null,connected?'connected':'not running (needed for whole-screen zoom and app sound)',connected?'':'Start the All Zoom app from its folder (see “Get the All Zoom app”).');
  add('Graphics (sharp magnifier)',!!gl,gl?'GPU':'basic','Turn on hardware acceleration in your browser settings.');
  add('Share screen into the magnifier',!!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia),'','Use Chrome, Edge, Firefox or Safari on a computer.');
  add('Camera magnifier',!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia),'','Use a browser with camera access, and allow the camera.');
  const nv=synth?synth.getVoices().length:0;add('Reading aloud (voices)',nv>0,nv+' voices','Install a voice: Windows Settings → Time & language → Speech; Mac System Settings → Accessibility → Spoken Content.');
  add('Voice commands and live captions',!!SR,SR?'available':'not in this browser','Use Chrome or Edge.');
  add('QR codes and barcodes','BarcodeDetector' in window?true:null,'BarcodeDetector' in window?'available':'not in this browser (optional)','Chrome or Edge on Android, Mac or ChromeOS, or Safari.');
  add('Floating controls','documentPictureInPicture' in window?true:null,'','Chrome or Edge on a computer (optional).');
  add('Keep the screen on','wakeLock' in navigator?true:null,'','Most current browsers (optional).');
  add('Record video','MediaRecorder' in window,'','Use a current browser.');
  if(connected){try{const d=await api('/api/diagnose');for(const c of d.checks)add(c.name,c.ok,c.detail,c.fix)}catch(e){add('App self-check',false,e.message,'Restart the All Zoom app.')}}
  REPORT=L;$('checkList').innerHTML=L.map(c=>`<li><span class="ic" aria-label="${c.ok===true?'Works':c.ok===false?'Needs fixing':'Optional or not available'}">${c.ok===true?'✓':c.ok===false?'✗':'–'}</span><span><b>${esc(c.name)}</b>${c.detail?' — '+esc(c.detail):''}</span>${c.ok!==true&&c.fix?`<span class="fix">${esc(c.fix)}</span>`:''}</li>`).join('')}
$('checkBtn').onclick=async()=>{try{$('checkDlg').showModal()}catch(e){$('checkDlg').setAttribute('open','')}$('checkList').innerHTML='<li><span></span><span>Checking…</span></li>';await runChecks()};
$('checkClose').onclick=()=>$('checkDlg').close();
$('checkOcr').onclick=async()=>{const b=$('checkOcr');b.disabled=true;b.textContent='Testing…';try{await getWorker();b.textContent='Text reading works ✓'}catch(e){b.textContent='Text reading failed: '+e.message}b.disabled=false};
$('checkCopy').onclick=async()=>{const t='All Zoom setup report ('+navigator.userAgent+')\n'+REPORT.map(c=>`${c.ok===true?'OK ':c.ok===false?'FIX':' - '} ${c.name}: ${c.detail}${c.ok!==true&&c.fix?' → '+c.fix:''}`).join('\n');
  try{await navigator.clipboard.writeText(t);$('checkCopy').textContent='Copied ✓'}catch(e){$('checkCopy').textContent='Copy not allowed here'}};

/* ================= install as an app ================= */
let installEvt=null;
if(local&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;$('installBtn').hidden=false});
$('installBtn').onclick=async()=>{if(!installEvt)return;installEvt.prompt();const r=await installEvt.userChoice;if(r.outcome==='accepted')$('installBtn').hidden=true;installEvt=null};
addEventListener('appinstalled',()=>{$('installBtn').hidden=true;say('All Zoom is installed as an app. Open it from your Start menu, Dock or app list.')});


/* ================= pages ================= */
const PAGES=[...document.querySelectorAll('main>section[data-tab]')].map(x=>x.id);
let curTab='home';
function showTab(id,focus){if(!PAGES.includes(id))id='home';curTab=id;
  document.querySelectorAll('main>section[data-tab]').forEach(x=>x.classList.toggle('on',x.id===id));
  document.querySelectorAll('nav.pages a').forEach(a=>{if(a.dataset.go===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  const cur=document.querySelector('nav.pages a[aria-current]');if(cur&&cur.scrollIntoView)cur.scrollIntoView({block:'nearest',inline:'nearest'});
  if(focus){const h=$(id).querySelector('h1');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}}
  document.title=($(id).querySelector('h1')||{}).textContent?(id==='home'?'All Zoom':$(id).querySelector('h1').textContent+' — All Zoom'):'All Zoom'}
function route(){const h=decodeURIComponent(location.hash.slice(1));const el=h&&document.getElementById(h);
  if(document.body.classList.contains('easy')&&h&&h!=='easy')setEasy(false);
  const sec=el?(el.matches('main>section[data-tab]')?el:el.closest('main>section[data-tab]')):null;
  showTab(sec?sec.id:curTab,!!sec&&sec===el);
  if(el&&sec&&el!==sec){if(el.tagName==='DETAILS')el.open=true;setTimeout(()=>el.scrollIntoView({block:'start',behavior:'smooth'}),30)}
  else scrollTo(0,0)}
addEventListener('hashchange',route);
try{history.scrollRestoration='manual'}catch(e){}
const topIfPage=()=>{const h=location.hash.slice(1),el=h&&document.getElementById(h);if(!el||el.matches('main>section[data-tab]'))scrollTo(0,0)};
addEventListener('load',()=>{topIfPage();setTimeout(topIfPage,60)});
document.querySelector('header .logo').addEventListener('click',()=>{if(location.hash==='#home')route()});
route();
/* settings and quick links */
const settingsDlg=$('settingsDlg');
$('settingsBtn').onclick=()=>{try{settingsDlg.showModal()}catch(e){settingsDlg.setAttribute('open','')}};
$('settingsClose').onclick=()=>settingsDlg.close();
for(const id of ['setupBtn','checkBtn','floatBtn']){$(id).addEventListener('click',()=>{if(settingsDlg.open&&id!=='floatBtn')settingsDlg.close()},true)}
$('homeCmd').onclick=()=>openCmd();$('homeEasy').onclick=()=>setEasy(true);
$('helpCheck').onclick=()=>$('checkBtn').click();$('helpSetup').onclick=()=>$('setupBtn').click();


/* ================= developers: icons ================= */
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function iconPng(svg,size){return new Promise((res,rej)=>{const img=new Image();const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,size,size);URL.revokeObjectURL(url);c.toBlob(b=>b?res(b):rej(new Error('PNG failed')),'image/png')};
  img.onerror=()=>rej(new Error('Icon could not be drawn'));img.src=url})}
const dlNote=()=>{if(window.top!==window&&!local)say('If nothing downloaded, this viewer blocks downloads. Open the site in its own tab to download icons.')};
if(window.AZ_ICONS){
  $('icGrid').innerHTML=AZ_ICONS.map((x,i)=>`<div class="ic"><div class="pv" role="img" aria-label="Icon ${i+1}: ${esc(x.name)}">${x.svg}</div><b>${i+1}. ${esc(x.name)}</b>
    <div class="bar"><button data-png="${i}" aria-label="Download ${esc(x.name)} as PNG">PNG</button><button data-svg="${i}" aria-label="Download ${esc(x.name)} as SVG">SVG</button></div></div>`).join('');
  $('icGrid').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const size=+$('icSize').value;
    if(b.dataset.svg){const x=AZ_ICONS[+b.dataset.svg];dl(new Blob([x.svg.replace('<svg ',`<svg width="${size}" height="${size}" `)],{type:'image/svg+xml'}),`all-zoom-icon-${+b.dataset.svg+1}-${x.id}.svg`);dlNote()}
    if(b.dataset.png){const x=AZ_ICONS[+b.dataset.png];try{dl(await iconPng(x.svg,size),`all-zoom-icon-${+b.dataset.png+1}-${x.id}-${size}.png`);dlNote()}catch(err){say(err.message)}}});
  $('icAll').onclick=async()=>{const btn=$('icAll'),size=+$('icSize').value;btn.disabled=true;
    try{if(!window.JSZip){btn.textContent='Getting ready…';await loadScript(new URL('vendor/jszip.min.js',location.href).href).catch(()=>loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'))}
      const zip=new JSZip();for(let i=0;i<AZ_ICONS.length;i++){const x=AZ_ICONS[i];btn.textContent=`Making ${i+1} of 20…`;
        zip.file(`png-${size}/all-zoom-icon-${i+1}-${x.id}.png`,await iconPng(x.svg,size));zip.file(`svg/all-zoom-icon-${i+1}-${x.id}.svg`,x.svg)}
      btn.textContent='Packing…';dl(await zip.generateAsync({type:'blob'}),`all-zoom-icons-${size}.zip`);dlNote()}
    catch(err){say('Couldn’t make the zip: '+err.message)}btn.disabled=false;btn.textContent='Download all 20 (zip)'}}

}
