'use strict';

/* ================= helpers ================= */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function mk(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
function cloneC(s){const c=mk(s.width,s.height);c.getContext('2d').drawImage(s,0,0);return c}
function ctx2(c){return c.getContext('2d',{willReadFrequently:true})}
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function toast(m,ms=2400){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),ms)}
function smooth(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
function hash(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);n^=n>>>16;return (n>>>0)/4294967296}
function hex2rgb(h){const n=parseInt(h.slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255]}
function rgb2hex(r,g,b){return '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('')}
function hueRGB(h){h=((h%360)+360)%360/60;const x=1-Math.abs(h%2-1);let r,g,b;if(h<1)[r,g,b]=[1,x,0];else if(h<2)[r,g,b]=[x,1,0];else if(h<3)[r,g,b]=[0,1,x];else if(h<4)[r,g,b]=[0,x,1];else if(h<5)[r,g,b]=[x,0,1];else[r,g,b]=[1,0,x];return[r,g,b]}
function loadImg(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src})}
function seg(sel,cb){const el=$(sel);el.addEventListener('click',e=>{const b=e.target.closest('button[data-val]');if(!b)return;el.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));el.dataset.val=b.dataset.val;cb&&cb(b.dataset.val)});const on=el.querySelector('button.on');el.dataset.val=on?on.dataset.val:'';return()=>el.dataset.val}
function rrPath(x,X,Y,W,H,R){R=Math.min(R,W/2,H/2);x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath()}
function typing(e){const t=e.target;return t&&(t.tagName==='INPUT'&&!['range','checkbox','color','button'].includes(t.type)||t.tagName==='TEXTAREA'||t.tagName==='SELECT')}
// generic value labels for static sliders
function bindLabels(root=document){root.querySelectorAll('.sl input[type=range]').forEach(i=>{if(i.dataset.b)return;i.dataset.b=1;const o=i.closest('.sl').querySelector('.top span:last-child');if(!o||o.id)return;const f=()=>o.textContent=i.value;i.addEventListener('input',f);f()})}
const SWATCH=['#ffffff','#000000','#ff3b30','#ff9500','#ffcc00','#34c759','#00c7be','#007aff','#5856d6','#af52de','#ff2d55','#8e8e93'];
$$('.swatches').forEach(s=>{SWATCH.forEach(c=>{const sp=document.createElement('span');sp.style.background=c;sp.title=c;sp.onclick=()=>{const i=$('#'+s.dataset.for);i.value=c;i.dispatchEvent(new Event('input'))};s.appendChild(sp)})});

/* ================= theme & views ================= */
function setTheme(t){document.documentElement.dataset.theme=t;$$('.sw').forEach(s=>s.classList.toggle('on',s.dataset.t===t));store.set('theme',t);if(window.READY)drawCurves()}
$$('.sw').forEach(s=>s.onclick=()=>setTheme(s.dataset.t));
setTheme(store.get('theme','black'));
let VIEW='cam';
function setView(v){VIEW=v;$$('.view').forEach(e=>e.classList.toggle('on',e.id===v+'View'));$$('.tab').forEach(t=>t.classList.toggle('on',t.dataset.v===v));
 if(v!=='cam'&&C.on&&!C.rec){C.resume=true;camStop()}
 if(v==='cam'){if(C.resume){C.resume=false;camStart()}requestAnimationFrame(fitStage)}
 if(v==='edit')requestAnimationFrame(()=>{layoutCanvas();drawOverlay()});
 if(v==='gal')renderGallery()}
$$('.tab').forEach(t=>t.onclick=()=>setView(t.dataset.v));

/* ================= presets & adjustment model ================= */
const ADJ=[
['light','exposure','Exposure',-100,100],['light','brightness','Brightness',-100,100],['light','contrast','Contrast',-100,100],['light','highlights','Highlights',-100,100],['light','shadows','Shadows',-100,100],['light','whites','Whites',-100,100],['light','blacks','Blacks',-100,100],
['color','temperature','Temperature',-100,100],['color','tint','Tint',-100,100],['color','vibrance','Vibrance',-100,100],['color','saturation','Saturation',-100,100],['color','hue','Hue shift',-180,180],
['detail','clarity','Clarity / structure',-100,100],['detail','dehaze','Dehaze',-100,100],['detail','sharpen','Sharpen',0,100],['detail','noise','Noise reduction',0,100],
['effects','vignette','Vignette',-100,100],['effects','grain','Film grain',0,100],['effects','fade','Fade / matte',0,100],['effects','sepia','Sepia',0,100],['effects','invert','Invert',0,100],
['split','shHue','Shadows hue',0,360],['split','shSat','Shadows amount',0,100],['split','hiHue','Highlights hue',0,360],['split','hiSat','Highlights amount',0,100],['split','balance','Balance',-100,100]];
const HSLC=[['red',0,'#e53935'],['orange',30,'#fb8c00'],['yellow',60,'#fdd835'],['green',120,'#43a047'],['aqua',180,'#00acc1'],['blue',225,'#1e88e5'],['purple',275,'#8e24aa'],['magenta',320,'#d81b60']];
const DEF={};ADJ.forEach(a=>DEF[a[1]]=0);HSLC.forEach(c=>['h','s','l'].forEach(k=>DEF[c[0]+'_'+k]=0));
const HUEK={shHue:'shSat',hiHue:'hiSat'};
const PRESETS=[
['Original',{},'none'],
['Auto Pop',{vibrance:30,contrast:12,clarity:15,shadows:10},'saturate(1.25) contrast(1.1)'],
['Vivid',{saturation:30,vibrance:25,contrast:15},'saturate(1.45) contrast(1.15)'],
['Warm',{temperature:35,saturation:8},'sepia(.22) saturate(1.25)'],
['Cool',{temperature:-35,tint:5},'hue-rotate(-12deg) saturate(1.1) brightness(1.03)'],
['Golden Hour',{temperature:45,tint:-8,highlights:-12,saturation:15,shHue:30,shSat:15},'sepia(.32) saturate(1.45) brightness(1.03)'],
['B&W',{saturation:-100,contrast:20},'grayscale(1) contrast(1.2)'],
['Noir',{saturation:-100,contrast:50,blacks:-25,vignette:40,clarity:25},'grayscale(1) contrast(1.6) brightness(.9)'],
['Silver',{saturation:-100,contrast:-10,fade:25,shHue:210,shSat:12},'grayscale(1) contrast(.9) brightness(1.08)'],
['Sepia',{sepia:85,contrast:5},'sepia(.85)'],
['Vintage',{fade:30,temperature:25,saturation:-20,vignette:35,grain:22},'sepia(.35) contrast(.9) saturate(.8)'],
['Film',{grain:25,fade:15,contrast:10,tint:5,highlights:-20,shHue:200,shSat:12,hiHue:40,hiSat:12},'contrast(1.1) saturate(.9) sepia(.12)'],
['Portra',{temperature:12,tint:-4,vibrance:-10,saturation:-5,fade:12,highlights:-15,shadows:12,hiHue:35,hiSat:10},'sepia(.12) saturate(.92) contrast(.95) brightness(1.05)'],
['Polaroid',{fade:25,temperature:15,tint:-5,contrast:-5,vibrance:10,vignette:15},'sepia(.18) contrast(.92) brightness(1.06)'],
['Matte',{fade:45,contrast:-10,shadows:20},'contrast(.85) brightness(1.06)'],
['Fade',{fade:40,contrast:-15,saturation:-15},'contrast(.85) saturate(.85) brightness(1.08)'],
['Pastel',{saturation:-30,exposure:10,fade:25},'saturate(.7) brightness(1.15)'],
['Bright',{exposure:15,shadows:25,highlights:-10},'brightness(1.22)'],
['Moody',{exposure:-12,saturation:-25,temperature:-15,fade:20,vignette:35},'brightness(.85) saturate(.75)'],
['Drama',{contrast:40,clarity:50,saturation:-10,vignette:30,highlights:-30,shadows:20},'contrast(1.4) saturate(.9)'],
['Teal & Orange',{contrast:15,shHue:190,shSat:45,hiHue:30,hiSat:40,vibrance:10},'contrast(1.1) saturate(1.2)'],
['Cinematic',{contrast:18,fade:15,shHue:195,shSat:35,hiHue:35,hiSat:25,saturation:-10,vignette:20},'contrast(1.1) saturate(.95) sepia(.1)'],
['Cyberpunk',{temperature:-30,tint:40,saturation:40,contrast:20,glow:0},'hue-rotate(-30deg) saturate(1.6) contrast(1.2)'],
['Lomo',{saturation:40,contrast:35,vignette:60},'saturate(1.5) contrast(1.35)'],
['Chrome',{contrast:20,saturation:20,highlights:-10,clarity:20},'contrast(1.2) saturate(1.2)'],
['Faded Green',{tint:-15,fade:25,saturation:-15,shHue:150,shSat:20},'hue-rotate(15deg) saturate(.85) contrast(.92)'],
['Rose',{tint:25,temperature:10,fade:15,hiHue:340,hiSat:15},'hue-rotate(-8deg) saturate(1.1) brightness(1.04)'],
['Arctic',{temperature:-50,exposure:8,saturation:-20,highlights:10},'hue-rotate(-15deg) saturate(.8) brightness(1.1)'],
['HDR',{clarity:70,shadows:45,highlights:-50,vibrance:25,sharpen:30},'contrast(1.15) saturate(1.3)'],
['Document',{saturation:-100,contrast:70,exposure:12,sharpen:60,whites:30},'grayscale(1) contrast(1.8) brightness(1.15)'],
['Provia (Standard)',{contrast:8,saturation:8,vibrance:5},'contrast(1.06) saturate(1.08)'],
['Velvia (Vivid)',{saturation:35,contrast:20,vibrance:20,blacks:-8},'saturate(1.5) contrast(1.2)'],
['Astia (Soft)',{contrast:-5,saturation:10,highlights:-10,shadows:8,tint:-3},'saturate(1.1) contrast(.95) brightness(1.03)'],
['Classic Chrome',{saturation:-25,contrast:12,shadows:-8,highlights:-10,shHue:200,shSat:12,temperature:-5,blue_s:-20,red_s:-15},'saturate(.75) contrast(1.12) brightness(.97)'],
['Classic Neg',{saturation:-15,contrast:20,shHue:180,shSat:18,hiHue:40,hiSat:12,fade:8,red_h:-10},'saturate(.85) contrast(1.18) sepia(.08) hue-rotate(-4deg)'],
['Pro Neg Std',{contrast:-10,saturation:-10,vibrance:-5},'contrast(.9) saturate(.9)'],
['Eterna (Cinema)',{saturation:-35,contrast:-15,fade:15,shHue:190,shSat:12,highlights:-15},'saturate(.65) contrast(.85) brightness(1.04)'],
['Nostalgic Neg',{temperature:18,saturation:-5,highlights:-15,shadows:10,hiHue:40,hiSat:20},'sepia(.18) saturate(1.02) contrast(.95)'],
['Reala Ace',{contrast:10,saturation:5,tint:-3},'contrast(1.08) saturate(1.05)'],
['Chrome 64',{saturation:20,contrast:25,temperature:8,red_s:15,blue_l:-10},'saturate(1.25) contrast(1.25) sepia(.06)'],
['Acros (B&W)',{saturation:-100,contrast:25,grain:18,clarity:10},'grayscale(1) contrast(1.25)'],
['Tri-X 400',{saturation:-100,contrast:40,grain:30,blacks:-15},'grayscale(1) contrast(1.45) brightness(.95)'],
['Coastline (landscape)',{contrast:25,saturation:22,vibrance:12,shadows:-6,clarity:15,dehaze:8},'contrast(1.25) saturate(1.3)'],
['Sculpt (portrait)',{contrast:15,highlights:-20,shadows:-12,clarity:8,saturation:-6,temperature:6,vignette:22},'contrast(1.15) saturate(.94) sepia(.05)'],
['Modern Cool',{temperature:-10,contrast:10,fade:6,saturation:-6,shHue:210,shSat:10},'contrast(1.08) saturate(.92) hue-rotate(-6deg)'],
['Soft Air',{exposure:8,contrast:-12,fade:18,saturation:-10,highlights:-10},'contrast(.88) saturate(.88) brightness(1.06)'],
['Panchro B&W',{saturation:-100,contrast:18,red_l:25,orange_l:15,blue_l:-20,grain:10},'grayscale(1) contrast(1.18)'],
['Gold 200 style',{temperature:15,saturation:15,vibrance:10,contrast:8,highlights:-10,shHue:30,shSat:10},'sepia(.18) saturate(1.25) contrast(1.06)'],
['ColorPlus 200 style',{temperature:10,saturation:10,fade:10,contrast:5,hiHue:45,hiSat:12,grain:10},'sepia(.15) saturate(1.12) contrast(.96)'],
['Portra UC style',{saturation:20,contrast:10,temperature:6,vibrance:15,shadows:5},'saturate(1.28) contrast(1.08) sepia(.06)'],
['Negative',{invert:100},'invert(1)']];
function presetAdj(i,amt=1){const P=PRESETS[i][1],A={...DEF};for(const k in P){if(!(k in DEF))continue;A[k]=HUEK[k]?P[k]:P[k]*amt}return A}

/* ================= image processing pipeline ================= */
function boxBlur(src,w,h,r){r=Math.max(1,r|0);const tmp=new Float32Array(w*h*4),out=new Uint8ClampedArray(w*h*4),iw=1/(2*r+1);
 for(let y=0;y<h;y++){const row=y*w*4;for(let c=0;c<4;c++){let acc=0;for(let k=-r;k<=r;k++)acc+=src[row+clamp(k,0,w-1)*4+c];
  for(let x=0;x<w;x++){tmp[row+x*4+c]=acc*iw;acc+=src[row+Math.min(w-1,x+r+1)*4+c]-src[row+Math.max(0,x-r)*4+c]}}}
 for(let x=0;x<w;x++){for(let c=0;c<4;c++){let acc=0;for(let k=-r;k<=r;k++)acc+=tmp[clamp(k,0,h-1)*w*4+x*4+c];
  for(let y=0;y<h;y++){out[y*w*4+x*4+c]=acc*iw;acc+=tmp[Math.min(h-1,y+r+1)*w*4+x*4+c]-tmp[Math.max(0,y-r)*w*4+x*4+c]}}}
 return out}
function blur2(d,w,h,r){return boxBlur(boxBlur(d,w,h,Math.max(1,Math.round(r*.7))),w,h,Math.max(1,Math.round(r*.7)))}
function curveLUT(pts){pts=[...pts].sort((a,b)=>a[0]-b[0]);const n=pts.length,xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),dx=[],m=[],t=[];
 for(let i=0;i<n-1;i++){dx[i]=(xs[i+1]-xs[i])||1e-6;m[i]=(ys[i+1]-ys[i])/dx[i]}
 t[0]=m[0];for(let i=1;i<n-1;i++)t[i]=m[i-1]*m[i]<=0?0:(m[i-1]+m[i])/2;t[n-1]=m[n-2];
 for(let i=0;i<n-1;i++){if(m[i]===0){t[i]=0;t[i+1]=0}else{const a=t[i]/m[i],b=t[i+1]/m[i],s=a*a+b*b;if(s>9){const tau=3/Math.sqrt(s);t[i]=tau*a*m[i];t[i+1]=tau*b*m[i]}}}
 const L=new Uint8ClampedArray(256);let j=0;
 for(let x=0;x<256;x++){let y;if(x<=xs[0])y=ys[0];else if(x>=xs[n-1])y=ys[n-1];else{while(j<n-2&&x>xs[j+1])j++;const h=dx[j],u=(x-xs[j])/h,u2=u*u,u3=u2*u;
  y=(2*u3-3*u2+1)*ys[j]+(u3-2*u2+u)*h*t[j]+(-2*u3+3*u2)*ys[j+1]+(u3-u2)*h*t[j+1]}L[x]=Math.round(y)}return L}
const isLin=p=>p.length===2&&p[0][0]===0&&p[0][1]===0&&p[1][0]===255&&p[1][1]===255;
function buildLUT(){const lv=E.levels,cv=E.curves;if(lv.ib===0&&lv.iw===255&&lv.g===1&&lv.ob===0&&lv.ow===255&&['rgb','r','g','b'].every(k=>isLin(cv[k])))return null;
 const M=curveLUT(cv.rgb),m=new Uint8ClampedArray(256);
 for(let v=0;v<256;v++){let t=clamp((v-lv.ib)/Math.max(1,lv.iw-lv.ib),0,1);t=Math.pow(t,1/lv.g);m[v]=M[Math.round(clamp(lv.ob+t*(lv.ow-lv.ob),0,255))]}
 return{m,r:curveLUT(cv.r),g:curveLUT(cv.g),b:curveLUT(cv.b)}}

function processImage(src,A,lut,fx){
 const trivial=Object.keys(A).every(k=>!A[k])&&!lut&&(!fx||fx.type==='none');if(trivial)return src;
 const w=src.width,h=src.height,c=mk(w,h),x=ctx2(c);x.drawImage(src,0,0);
 const id=x.getImageData(0,0,w,h),d=id.data,sc=Math.max(w,h)/1000;
 const bS=(A.sharpen||A.noise)?boxBlur(d,w,h,Math.max(1,Math.round(1.3*sc))):null;
 const bL=A.clarity?blur2(d,w,h,Math.max(2,Math.round(16*sc))):null;
 const ev=Math.pow(2,A.exposure/40),br=A.brightness/250,ct=Math.pow((A.contrast+100)/100,1.4),hi=A.highlights/100,sh=A.shadows/100,wh=A.whites/100,bl=A.blacks/100,
  temp=A.temperature/100,tint=A.tint/100,sat=1+A.saturation/100,vib=A.vibrance/100,dz=A.dehaze/100,fd=A.fade/100,sep=A.sepia/100,inv=A.invert/100,vig=A.vignette/100,gr=A.grain/100,
  noi=A.noise/100*.85,shp=A.sharpen/100*1.6,cla=A.clarity/100*.9;
 let hm=null;if(A.hue){const a=A.hue*Math.PI/180,co=Math.cos(a),si=Math.sin(a);hm=[.213+co*.787-si*.213,.715-co*.715-si*.715,.072-co*.072+si*.928,.213-co*.213+si*.143,.715+co*.285+si*.140,.072-co*.072-si*.283,.213-co*.213-si*.787,.715-co*.715+si*.715,.072+co*.928+si*.072]}
 const hslOn=HSLC.some(q=>A[q[0]+'_h']||A[q[0]+'_s']||A[q[0]+'_l']);const HA=HSLC.map(q=>[q[1],A[q[0]+'_h']/100*30,A[q[0]+'_s']/100,A[q[0]+'_l']/100]);
 const splitOn=A.shSat||A.hiSat;const shC=hueRGB(A.shHue),hiC=hueRGB(A.hiHue),shS=A.shSat/100,hiS=A.hiSat/100,bal=A.balance/100;
 for(let y=0,i=0;y<h;y++){const ny=(y/h-.5)*2;for(let xx=0;xx<w;xx++,i+=4){
  if(d[i+3]===0)continue;
  let r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,L;
  if(bS){const sr=bS[i]/255,sg=bS[i+1]/255,sb=bS[i+2]/255;if(noi){r+=(sr-r)*noi;g+=(sg-g)*noi;b+=(sb-b)*noi}if(shp){r+=(r-sr)*shp;g+=(g-sg)*shp;b+=(b-sb)*shp}}
  if(bL){L=.299*r+.587*g+.114*b;const a=cla*Math.max(0,1-Math.abs(L-.5)*1.6);r+=(r-bL[i]/255)*a;g+=(g-bL[i+1]/255)*a;b+=(b-bL[i+2]/255)*a}
  if(ev!==1){r*=ev;g*=ev;b*=ev}
  if(br){r+=br;g+=br;b+=br}
  if(wh||bl){r=r+wh*.25*r*r+bl*.2*(1-r)*(1-r);g=g+wh*.25*g*g+bl*.2*(1-g)*(1-g);b=b+wh*.25*b*b+bl*.2*(1-b)*(1-b)}
  if(hi||sh){L=clamp(.299*r+.587*g+.114*b,0,1);const q=sh*.4*(1-L)*(1-L)+hi*.35*L*L;r+=q;g+=q;b+=q}
  if(ct!==1){r=(r-.5)*ct+.5;g=(g-.5)*ct+.5;b=(b-.5)*ct+.5}
  if(dz){if(dz>0){const q=dz*.16;r=(r-q)/(1-q);g=(g-q)/(1-q);b=(b-q)/(1-q)}else{const q=-dz*.35;r=r*(1-q)+q*.78;g=g*(1-q)+q*.78;b=b*(1-q)+q*.8}}
  if(temp||tint){r+=temp*.12+tint*.04;g-=tint*.09;b+=-temp*.12+tint*.04}
  if(hm){const nr=hm[0]*r+hm[1]*g+hm[2]*b,ng=hm[3]*r+hm[4]*g+hm[5]*b,nb=hm[6]*r+hm[7]*g+hm[8]*b;r=nr;g=ng;b=nb}
  if(sat!==1||vib||dz>0){L=.299*r+.587*g+.114*b;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);const f=sat*(1+vib*(1-clamp(mx-mn,0,1))*1.3)*(dz>0?1+dz*.35:1);r=L+(r-L)*f;g=L+(g-L)*f;b=L+(b-L)*f}
  if(hslOn){r=clamp(r,0,1);g=clamp(g,0,1);b=clamp(b,0,1);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,dd=mx-mn;
   if(dd>1e-4){let s=l>.5?dd/(2-mx-mn):dd/(mx+mn),hh=mx===r?((g-b)/dd+(g<b?6:0)):mx===g?((b-r)/dd+2):((r-g)/dd+4);hh*=60;let dh=0,ds=0,dl=0;
    for(const q of HA){let df=Math.abs(hh-q[0]);if(df>180)df=360-df;const wgt=Math.max(0,1-df/45);if(wgt){dh+=wgt*q[1];ds+=wgt*q[2];dl+=wgt*q[3]}}
    if(dh||ds||dl){hh=(hh+dh+360)%360;s=clamp(s*(1+ds),0,1);let l2=clamp(l+dl*.3*s,0,1);const q2=l2<.5?l2*(1+s):l2+s-l2*s,p2=2*l2-q2;
     const h2=hh/360,f=t=>{t=(t+1)%1;return t<1/6?p2+(q2-p2)*6*t:t<.5?q2:t<2/3?p2+(q2-p2)*(2/3-t)*6:p2};r=f(h2+1/3);g=f(h2);b=f(h2-1/3)}}}
  if(splitOn){L=clamp(.299*r+.587*g+.114*b,0,1);const ws=Math.pow(1-L,1.5)*(1-bal)*shS*.35,wh2=Math.pow(L,1.5)*(1+bal)*hiS*.35;r+=(shC[0]-.5)*ws+(hiC[0]-.5)*wh2;g+=(shC[1]-.5)*ws+(hiC[1]-.5)*wh2;b+=(shC[2]-.5)*ws+(hiC[2]-.5)*wh2}
  if(fd){r=fd*.12+r*(1-fd*.24);g=fd*.12+g*(1-fd*.24);b=fd*.13+b*(1-fd*.24)}
  if(sep){const tr=.393*r+.769*g+.189*b,tg=.349*r+.686*g+.168*b,tb=.272*r+.534*g+.131*b;r+=(tr-r)*sep;g+=(tg-g)*sep;b+=(tb-b)*sep}
  if(inv){r+=inv*(1-2*r);g+=inv*(1-2*g);b+=inv*(1-2*b)}
  if(vig){const nx=(xx/w-.5)*2,v=smooth(.3,1.05,Math.sqrt(nx*nx+ny*ny)/1.4142)*vig;if(v>0){const f=1-v*.95;r*=f;g*=f;b*=f}else if(v<0){const f=-v;r+=(1-r)*f;g+=(1-g)*f;b+=(1-b)*f}}
  if(gr){const n=(hash(i)-.5)*gr*.32;r+=n;g+=n;b+=n}
  let R=clamp(Math.round(r*255),0,255),G=clamp(Math.round(g*255),0,255),B=clamp(Math.round(b*255),0,255);
  if(lut){R=lut.r[lut.m[R]];G=lut.g[lut.m[G]];B=lut.b[lut.m[B]]}
  d[i]=R;d[i+1]=G;d[i+2]=B}}
 if(fx&&fx.type!=='none'&&fx.amt>0)applyFx(id,w,h,fx);
 x.putImageData(id,0,0);if(fx&&fx.type!=='none'&&fx.amt>0)fxPost(x,w,h,fx);return c}

function applyFx(id,w,h,fx){const d=id.data,a=fx.amt/100,sc=Math.max(w,h)/1000,s=new Uint8ClampedArray(d);const lum=i=>.299*s[i]+.587*s[i+1]+.114*s[i+2];
 const sobel=()=>{const g=new Float32Array(w*h);for(let i=0,p=0;p<w*h;p++,i+=4)g[p]=lum(i);const o=new Float32Array(w*h);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const p=y*w+x;const gx=-g[p-w-1]-2*g[p-1]-g[p+w-1]+g[p-w+1]+2*g[p+1]+g[p+w+1],gy=-g[p-w-1]-2*g[p-w]-g[p-w+1]+g[p+w-1]+2*g[p+w]+g[p+w+1];o[p]=Math.sqrt(gx*gx+gy*gy)}return o};
 const mixAll=(fn)=>{for(let i=0,p=0;i<d.length;i+=4,p++){const v=fn(i,p);d[i]=s[i]+(v[0]-s[i])*a;d[i+1]=s[i+1]+(v[1]-s[i+1])*a;d[i+2]=s[i+2]+(v[2]-s[i+2])*a}};
 switch(fx.type){
 case'pixelate':{const bs=Math.max(2,Math.round(a*Math.max(w,h)/22));for(let by=0;by<h;by+=bs)for(let bx=0;bx<w;bx+=bs){let R=0,G=0,B=0,A=0,n=0;const ey=Math.min(h,by+bs),ex=Math.min(w,bx+bs);
  for(let y=by;y<ey;y++)for(let x=bx;x<ex;x++){const i=(y*w+x)*4;R+=s[i];G+=s[i+1];B+=s[i+2];A+=s[i+3];n++}R/=n;G/=n;B/=n;A/=n;
  for(let y=by;y<ey;y++)for(let x=bx;x<ex;x++){const i=(y*w+x)*4;d[i]=R;d[i+1]=G;d[i+2]=B;d[i+3]=A}}break}
 case'posterize':{const lv=Math.max(2,Math.round(2+(1-a)*14)),st=255/(lv-1);for(let i=0;i<d.length;i+=4){d[i]=Math.round(s[i]/st)*st;d[i+1]=Math.round(s[i+1]/st)*st;d[i+2]=Math.round(s[i+2]/st)*st}break}
 case'threshold':{const t=a*255;for(let i=0;i<d.length;i+=4){const v=lum(i)>=t?255:0;d[i]=d[i+1]=d[i+2]=v}break}
 case'solarize':{const t=255*(1-a);for(let i=0;i<d.length;i+=4)for(let c=0;c<3;c++)d[i+c]=s[i+c]>t?255-s[i+c]:s[i+c];break}
 case'emboss':{const k=[-2,-1,0,-1,1,1,0,1,2];mixAll((i,p)=>{const x=p%w,y=(p/w)|0;let v=0,q=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=clamp(x+dx,0,w-1),yy=clamp(y+dy,0,h-1);v+=lum((yy*w+xx)*4)*k[q++]}v=clamp(v+128-lum(i)*0,0,255);v=clamp((v-128)*1+128,0,255);return[v,v,v]});break}
 case'edges':{const o=sobel();mixAll((i,p)=>{const v=clamp(o[p],0,255);return[v,v,v]});break}
 case'sketch':{const o=sobel();mixAll((i,p)=>{const v=clamp(255-o[p]*1.4,0,255);return[v,v,v]});break}
 case'rgbshift':{const o=Math.max(1,Math.round(a*w*.025));for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;d[i]=s[(y*w+clamp(x-o,0,w-1))*4];d[i+2]=s[(y*w+clamp(x+o,0,w-1))*4+2]}break}
 case'scanlines':{const per=Math.max(2,Math.round(3*sc));for(let y=0;y<h;y++){if(y%per)continue;const f=1-a*.65;for(let x=0;x<w;x++){const i=(y*w+x)*4;d[i]*=f;d[i+1]*=f;d[i+2]*=f}}break}
 case'duotone':{const c1=hex2rgb(fx.c1),c2=hex2rgb(fx.c2);mixAll(i=>{const t=lum(i)/255;return[c1[0]+(c2[0]-c1[0])*t,c1[1]+(c2[1]-c1[1])*t,c1[2]+(c2[2]-c1[2])*t]});break}
 case'mirror':{for(let y=0;y<h;y++)for(let x=(w/2)|0;x<w;x++){const i=(y*w+x)*4,j=(y*w+(w-1-x))*4;d[i]=s[j];d[i+1]=s[j+1];d[i+2]=s[j+2];d[i+3]=s[j+3]}break}
 case'mirror4':{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const sx=x<w/2?x:w-1-x,sy=y<h/2?y:h-1-y,i=(y*w+x)*4,j=(sy*w+sx)*4;d[i]=s[j];d[i+1]=s[j+1];d[i+2]=s[j+2];d[i+3]=s[j+3]}break}
 case'halftone':{const cell=Math.max(4,Math.round((4+a*22)*sc));for(let by=0;by<h;by+=cell)for(let bx=0;bx<w;bx+=cell){let t=0,n=0;const ey=Math.min(h,by+cell),ex=Math.min(w,bx+cell);
  for(let y=by;y<ey;y++)for(let x=bx;x<ex;x++){t+=lum((y*w+x)*4);n++}const rad=(1-t/n/255)*cell*.72,cx=bx+cell/2,cy=by+cell/2;
  for(let y=by;y<ey;y++)for(let x=bx;x<ex;x++){const i=(y*w+x)*4,v=((x-cx)**2+(y-cy)**2)<=rad*rad?0:255;d[i]=d[i+1]=d[i+2]=v}}break}
 default:applyFxMore(d,s,w,h,fx,a,sc,lum,sobel,mixAll);break;
 case'tiltshift':case'lens':case'glow':{const R=Math.max(2,Math.round((fx.type==='glow'?14:(3+a*14))*sc)),bb=blur2(s,w,h,R);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){let wt;
   if(fx.type==='tiltshift')wt=smooth(.1,.38,Math.abs(y/h-.5));else if(fx.type==='lens'){const nx=x/w-.5,ny=y/h-.5;wt=smooth(.15,.5,Math.sqrt(nx*nx+ny*ny))}
   if(fx.type==='glow'){const k=a*.85;for(let c=0;c<3;c++){const v=255-(255-s[i+c])*(255-bb[i+c])/255;d[i+c]=s[i+c]+(v-s[i+c])*k}}
   else for(let c=0;c<3;c++)d[i+c]=s[i+c]+(bb[i+c]-s[i+c])*wt;
  }if(fx.type==='tiltshift')for(let i=0;i<d.length;i+=4){const L=(d[i]+d[i+1]+d[i+2])/3;for(let c=0;c<3;c++)d[i+c]=clamp(L+(d[i+c]-L)*1.25,0,255)}break}
 }}

