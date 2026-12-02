'use strict';
/* ===== Lumina v11: soft proof & accessibility views, dust & spot detection, mockups, gallery color search & sort, slideshow video with music ===== */
/* ---------- proof & view (preview only) ---------- */
const CB={protan:[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],deutan:[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]],tritan:[[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.3039]]};
const LIN=new Float32Array(256);for(let i=0;i<256;i++){const v=i/255;LIN[i]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
const toS=v=>255*(v<=.0031308?12.92*v:1.055*Math.pow(Math.max(0,v),1/2.4)-.055);
function proofView(d,mode,paper){const M=CB[mode];for(let i=0;i<d.length;i+=4){let r=d[i],g=d[i+1],b=d[i+2];
 if(M){const R=LIN[r],G=LIN[g],B=LIN[b];r=toS(M[0][0]*R+M[0][1]*G+M[0][2]*B);g=toS(M[1][0]*R+M[1][1]*G+M[1][2]*B);b=toS(M[2][0]*R+M[2][1]*G+M[2][2]*B)}
 else if(mode==='value'){r=g=b=.2126*r+.7152*g+.0722*b}
 else if(mode==='gamut'){const l=toLab(r,g,b),C=Math.hypot(l[1],l[2]),h=(Math.atan2(l[2],l[1])*180/Math.PI+360)%360,lim=Math.max(12,(h>230&&h<320?58:h>70&&h<110?88:72)-Math.abs(l[0]-(h>70&&h<110?80:55))*1.05);
  if(C>lim){const y=.3*r+.59*g+.11*b,k=(i>>2)%2?.25:.15;r=g=b=128+(y-128)*.3;r+=k*120;g+=k*30}}
 if(paper){r=18+r*.9;g=17+g*.9;b=15+b*.88;const y=.3*r+.59*g+.11*b;r=y+(r-y)*.85;g=y+(g-y)*.85;b=y+(b-y)*.85}
 d[i]=r;d[i+1]=g;d[i+2]=b}}
$('#pfView').onchange=$('#pfPaper').onchange=()=>scheduleRender();
/* ---------- dust & spot detection ---------- */
['dsSens','dsSize'].forEach(id=>$('#'+id).addEventListener('input',()=>{$('#'+id+'V').textContent=$('#'+id).value;if($('#dsVis').checked)scheduleRender()}));$('#dsVis').onchange=()=>scheduleRender();
function findSpots(c,sens,size){const W=c.width,H=c.height,ref=Math.max(W,H)/2400,maxD=Math.max(3,Math.round((3+size/100*40)*Math.max(.5,ref))),d=ctx2(c).getImageData(0,0,W,H).data,L=new Float32Array(W*H);
 for(let p=0;p<W*H;p++)L[p]=.299*d[p*4]+.587*d[p*4+1]+.114*d[p*4+2];const bc=mk(W,H),bx=ctx2(bc);bx.filter=`blur(${maxD}px)`;bx.drawImage(c,0,0);bx.filter='none';const bd=bx.getImageData(0,0,W,H).data;
 const hp=new Float32Array(W*H),thr=28-sens/100*21;for(let p=0;p<W*H;p++)hp[p]=L[p]-(.299*bd[p*4]+.587*bd[p*4+1]+.114*bd[p*4+2]);
 const I=new Float64Array((W+1)*(H+1));for(let y=0;y<H;y++){let row=0;for(let x=0;x<W;x++){row+=Math.abs(hp[y*W+x]);I[(y+1)*(W+1)+x+1]=I[y*(W+1)+x+1]+row}}
 const J=new Float64Array((W+1)*(H+1));for(let y=0;y<H;y++){let row=0;for(let x=0;x<W;x++){row+=Math.abs(hp[y*W+x])>thr*.6?1:0;J[(y+1)*(W+1)+x+1]=J[y*(W+1)+x+1]+row}}
 const cnt=(x0,y0,x1,y1)=>{x0=clamp(x0,0,W);x1=clamp(x1,0,W);y0=clamp(y0,0,H);y1=clamp(y1,0,H);return[J[y1*(W+1)+x1]-J[y0*(W+1)+x1]-J[y1*(W+1)+x0]+J[y0*(W+1)+x0],(x1-x0)*(y1-y0)]};
 const box=(x0,y0,x1,y1)=>{x0=clamp(x0,0,W);x1=clamp(x1,0,W);y0=clamp(y0,0,H);y1=clamp(y1,0,H);return[I[y1*(W+1)+x1]-I[y0*(W+1)+x1]-I[y1*(W+1)+x0]+I[y0*(W+1)+x0],(x1-x0)*(y1-y0)]};
 const seen=new Uint8Array(W*H),spots=[],st=[];for(let p0=0;p0<W*H;p0++){if(seen[p0]||Math.abs(hp[p0])<=thr)continue;const sg=Math.sign(hp[p0]);let x0=W,y0=H,x1=0,y1=0,n=0,sum=0,big=false;st.push(p0);seen[p0]=1;
  while(st.length){const p=st.pop(),x=p%W,y=(p/W)|0;n++;sum+=Math.abs(hp[p]);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(n>maxD*maxD*2){big=true}
   for(const q of [p-1,p+1,p-W,p+W]){if(q<0||q>=W*H||seen[q])continue;if((q===p-1&&x===0)||(q===p+1&&x===W-1))continue;if(Math.abs(hp[q])>thr*.6&&Math.sign(hp[q])===sg){seen[q]=1;st.push(q)}}}
  const bw=x1-x0+1,bh=y1-y0+1;if(big||n<2||bw>maxD*1.8||bh>maxD*1.8||Math.max(bw,bh)/Math.min(bw,bh)>3||n/(bw*bh)<.3)continue;
  const pad=maxD+2,[s,a]=box(x0-pad,y0-pad,x1+1+pad,y1+1+pad),ring=(s-sum)/Math.max(1,a-n);if(ring>thr*.28)continue;const P2=maxD*4,[cn,ca]=cnt(x0-P2,y0-P2,x1+1+P2,y1+1+P2);if((cn-n*1.6)/ca>.004)continue;spots.push({x:x0,y:y0,w:bw,h:bh,s:sg})}
 return spots}
$('#dsFind').onclick=()=>{if(!E.base){toast('Open a photo first');return}const s=findSpots(composite(E.prev,true),+$('#dsSens').value,+$('#dsSize').value);$('#dsHint').textContent=s.length?`${s.length} spot${s.length>1?'s':''} found (circled in red with Visualize on). Press Remove spots to heal them.`:'No spots found. Try a higher sensitivity.';$('#dsVis').checked=true;scheduleRender()};
$('#dsGo').onclick=async()=>{if(!E.base){toast('Open a photo first');return}toast('Healing spots…',1500);await sleep(30);prep(false);const b=E.base,wc=Math.max(b.width,b.height)>2400?scaled(b,2400):b,f=b.width/wc.width,spots=findSpots(wc,+$('#dsSens').value,+$('#dsSize').value);
 if(!spots.length){toast('No spots found. Try a higher sensitivity or larger spot size.');return}const o=cloneC(b),x=ctx2(o);
 spots.forEach(s=>{const cx=(s.x+s.w/2)*f,cy=(s.y+s.h/2)*f,rx=Math.max(2,s.w*f*.8+2),ry=Math.max(2,s.h*f*.8+2),pad=Math.ceil(Math.max(rx,ry)*2.5)+4,X0=Math.max(0,Math.floor(cx-pad)),Y0=Math.max(0,Math.floor(cy-pad)),X1=Math.min(o.width,Math.ceil(cx+pad)),Y1=Math.min(o.height,Math.ceil(cy+pad)),w=X1-X0,h=Y1-Y0;if(w<3||h<3)return;
  const id=x.getImageData(X0,Y0,w,h),hole=new Uint8Array(w*h);for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const dx=(X0+xx-cx)/rx,dy=(Y0+yy-cy)/ry;if(dx*dx+dy*dy<=1)hole[yy*w+xx]=1}inpaint(id,hole);x.putImageData(id,X0,Y0)});
 setBase(o,false);pushHist('Remove spots');$('#dsHint').textContent=`${spots.length} spot${spots.length>1?'s':''} healed. Undo with Ctrl/⌘ Z.`;toast(`${spots.length} spot${spots.length>1?'s':''} removed`)};
/* render: proof views and spot visualization */
{const pRen=window.render;window.render=function(){pRen();if(!E.prev||E.comparing)return;const mode=$('#pfView').value,paper=$('#pfPaper').checked,vis=$('#dsVis').checked;if(!mode&&!paper&&!vis)return;
 const x=disp.getContext('2d');if(vis){const s=findSpots(disp,+$('#dsSens').value,+$('#dsSize').value),W=disp.width,H=disp.height,src=x.getImageData(0,0,W,H),d=src.data,c=mk(W,H),g=ctx2(c);g.filter='blur(2px)';g.drawImage(disp,0,0);g.filter='none';const bd=g.getImageData(0,0,W,H).data;
  for(let i=0;i<d.length;i+=4){const v=Math.min(255,Math.abs((d[i]+d[i+1]+d[i+2])-(bd[i]+bd[i+1]+bd[i+2]))*2.2);d[i]=d[i+1]=d[i+2]=v}x.putImageData(src,0,0);x.strokeStyle='#ff3b30';x.lineWidth=Math.max(1.5,W/600);s.forEach(p=>{x.beginPath();x.arc(p.x+p.w/2,p.y+p.h/2,Math.max(p.w,p.h)+4,0,7);x.stroke()});return}
 const id=x.getImageData(0,0,disp.width,disp.height);proofView(id.data,mode,paper);x.putImageData(id,0,0)}}
/* ---------- mockups ---------- */
const rr=(x,X,Y,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h)};
const coverDraw=(x,img,X,Y,w,h)=>{const s=Math.max(w/img.width,h/img.height);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.drawImage(img,X+(w-img.width*s)/2,Y+(h-img.height*s)/2,img.width*s,img.height*s);x.restore()};
function makeMockup(p,style,bg,frameCol){const W=2400,H=1600,o=mk(W,H),x=ctx2(o);const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,bg);g.addColorStop(1,shade(bg,-.12));x.fillStyle=g;x.fillRect(0,0,W,H);
 const sh=(b,oy)=>{x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=b;x.shadowOffsetY=oy};const ns=()=>{x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetY=0};const ar=p.width/p.height;
 if(style==='frame'){const mh=H*.62,ih=mh*.72,iw=ih*ar,mw=iw+(mh-ih),ft=Math.round(H*.025),fw=mw+2*ft,fh=mh+2*ft,fx=(W-fw)/2,fy=H*.12;sh(60,30);x.fillStyle=frameCol;x.fillRect(fx,fy,fw,fh);ns();
  const fg=x.createLinearGradient(fx,fy,fx+fw,fy+fh);fg.addColorStop(0,'rgba(255,255,255,.18)');fg.addColorStop(1,'rgba(0,0,0,.18)');x.fillStyle=fg;x.fillRect(fx,fy,fw,fh);x.fillStyle='#fbfaf7';x.fillRect(fx+ft,fy+ft,mw,mh);
  x.drawImage(p,fx+ft+(mw-iw)/2,fy+ft+(mh-ih)/2,iw,ih);x.strokeStyle='rgba(0,0,0,.15)';x.lineWidth=3;x.strokeRect(fx+ft+(mw-iw)/2,fy+ft+(mh-ih)/2,iw,ih);x.fillStyle='rgba(0,0,0,.07)';x.fillRect(0,H*.86,W,H*.14)}
 else if(style==='phone'||style==='tablet'){const ph=H*.82,pw=style==='phone'?ph/2.05:ph*.75,px=(W-pw)/2,py=(H-ph)/2,bz=style==='phone'?pw*.04:pw*.05,r=style==='phone'?pw*.14:pw*.06;sh(80,40);x.fillStyle='#16171a';rr(x,px,py,pw,ph,r);x.fill();ns();
  x.strokeStyle='#4a4c52';x.lineWidth=6;rr(x,px+3,py+3,pw-6,ph-6,r-3);x.stroke();x.save();rr(x,px+bz,py+bz,pw-2*bz,ph-2*bz,r-bz);x.clip();coverDraw(x,p,px+bz,py+bz,pw-2*bz,ph-2*bz);x.restore();
  if(style==='phone'){x.fillStyle='#000';rr(x,W/2-pw*.16,py+bz*2,pw*.32,pw*.09,pw*.045);x.fill()}}
 else if(style==='laptop'){const sw=W*.62,shh=sw/1.6,sx=(W-sw)/2,sy=H*.1,bz=sw*.03;sh(70,30);x.fillStyle='#1d1e21';rr(x,sx-bz,sy-bz,sw+2*bz,shh+2*bz*1.3,bz*1.2);x.fill();ns();coverDraw(x,p,sx,sy,sw,shh);
  const by=sy+shh+bz*1.3,bw=sw*1.22;x.fillStyle='#c9ccd1';x.beginPath();x.moveTo(W/2-bw/2,by+H*.035);x.lineTo(W/2+bw/2,by+H*.035);x.lineTo(W/2+sw/2+bz,by);x.lineTo(W/2-sw/2-bz,by);x.closePath();x.fill();x.fillStyle='#9fa3aa';x.fillRect(W/2-bw/2,by+H*.035,bw,H*.012);x.fillStyle='#8a8e95';rr(x,W/2-sw*.08,by,sw*.16,H*.01,6);x.fill()}
 else if(style==='polaroid'){const iw=H*.55,ih=iw,cw=iw*1.12,ch=iw*1.36;x.save();x.translate(W/2,H/2);x.rotate(-.05);sh(50,25);x.fillStyle='#fdfdfb';x.fillRect(-cw/2,-ch/2,cw,ch);ns();coverDraw(x,p,-iw/2,-ch/2+(cw-iw)/2,iw,ih);x.restore()}
 else{[[-.12,-260,40],[.08,240,-30],[-.02,0,0]].forEach(([a,dx,dy],k)=>{const ih=H*.5,iw=ih*ar,b=ih*.05;x.save();x.translate(W/2+dx,H/2+dy);x.rotate(a);sh(40,18);x.fillStyle='#fdfdfb';x.fillRect(-iw/2-b,-ih/2-b,iw+2*b,ih+2*b);ns();x.drawImage(p,-iw/2,-ih/2,iw,ih);if(k<2){x.fillStyle='rgba(255,255,255,.08)';x.fillRect(-iw/2,-ih/2,iw,ih)}x.restore()})}
 return o}
function shade(hex,k){const n=parseInt(hex.slice(1),16),f=v=>clamp(Math.round(v+(k<0?v*k:(255-v)*k)),0,255);return'#'+[f(n>>16),f(n>>8&255),f(n&255)].map(v=>v.toString(16).padStart(2,'0')).join('')}
$('#mkGo').onclick=()=>{if(!E.base){toast('Open a photo first');return}makeMockup(renderFull(),$('#mkStyle').value,$('#mkBg').value,$('#mkFrame').value).toBlob(b=>download(b,`${E.name||'photo'}_mockup-${$('#mkStyle').value}.png`),'image/png')};
$('#mkOpen').onclick=()=>{if(!E.base){toast('Open a photo first');return}const m=makeMockup(renderFull(),$('#mkStyle').value,$('#mkBg').value,$('#mkFrame').value);loadCanvas(m,(E.name||'photo')+'_mockup');toast('Mockup opened — undo history starts fresh')};
/* ---------- gallery: color search & sort ---------- */
const HUEN=[[15,'red'],[40,'orange'],[70,'yellow'],[160,'green'],[200,'cyan'],[255,'blue'],[290,'purple'],[345,'pink'],[361,'red']];
async function colorOf(it){const m=metaOf(it.id);if(m.col)return m.col;const c=await thumbOf(it,64),d=ctx2(c).getImageData(0,0,c.width,c.height).data,bins=new Float32Array(36);let sat=0,lum=0,n=0;
 for(let i=0;i<d.length;i+=4){const [h,s,l]=rgb2hsl(d[i],d[i+1],d[i+2]);lum+=l;n++;if(s>.25&&l>.12&&l<.9){sat++;bins[Math.floor(h/10)%36]+=s}}let bi=0;for(let i=1;i<36;i++)if(bins[i]>bins[bi])bi=i;
 const h=bi*10+5;m.col={h:sat/n<.08?-1:h,name:sat/n<.08?'bw':HUEN.find(e=>h<e[0])[1],lum:+(lum/n).toFixed(2)};return m.col}
let colBusy=false;async function ensureColors(){if(colBusy)return;colBusy=true;try{const its=G.items.filter(i=>i.type==='image'&&!(META[i.id]&&META[i.id].col));for(let i=0;i<its.length;i++){if(i%6===0)toast(`Analyzing colors ${i+1}/${its.length}…`,1200);await colorOf(its[i])}metaSave()}finally{colBusy=false}}
const colMatch=(m,f)=>{if(!m||!m.col)return false;const c=m.col;return f==='dark'?c.lum<.3:f==='bright'?c.lum>.62:c.name===f};
{const pG=window.renderGallery;window.renderGallery=function(...a){const r=pG(...a);const f=$('#galColor').value,so=$('#galSort').value,cards=$$('#galGrid .card');if(cards.length!==G.items.length)return r;
 const key=it=>{const m=META[it.id]||{};return so==='old'?it.date:so==='new'?-it.date:so==='rating'?-(m.rating||0)*1e13-it.date/1e3:so==='sharp'?-(m.cull?m.cull.sharp:-1):so==='hue'?(m.col?(m.col.h<0?999:m.col.h>=345?m.col.h-360:m.col.h):1e4):so==='size'?-(it.blob?it.blob.size:0):0};
 const order=G.items.map((it,i)=>[key(it),i]).sort((p,q)=>p[0]-q[0]);order.forEach(([,i],k)=>cards[i].style.order=k);
 if(f)G.items.forEach((it,i)=>{if(it.type!=='image'||!colMatch(META[it.id],f))cards[i].style.display='none'});return r}}
$('#galColor').onchange=$('#galSort').onchange=async()=>{if($('#galColor').value||$('#galSort').value==='hue')await ensureColors();renderGallery()};
/* ---------- slideshow video ---------- */
let kbAudio=null;$('#galKb').onclick=()=>{if(!itemsForOutput().length){toast('No photos in the gallery yet');return}$('#kbModal').classList.add('on')};$('#kbCancel').onclick=()=>$('#kbModal').classList.remove('on');
$('#kbMusicBtn').onclick=()=>$('#kbMusic').click();$('#kbMusic').onchange=e=>{kbAudio=e.target.files[0]||null;$('#kbMusicNm').textContent=kbAudio?kbAudio.name:''};
function avMime(audio){const L=audio?['video/mp4;codecs=avc1,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']:['video/mp4;codecs=avc1','video/webm;codecs=vp9','video/webm'];return L.find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m))||''}
async function makeSlideshow(its,o,prog){const [W,H]=o.size.split('x').map(Number),cv=mk(W,H),x=ctx2(cv),fps=30,sec=o.sec,td=o.tr==='cut'?0:Math.min(.9,sec*.3),titleT=o.title?2.5:0;
 const P=[];for(let i=0;i<its.length;i++){prog(`Loading ${i+1}/${its.length}…`);const c=await thumbOf(its[i],Math.max(W,H)*1.25);const fp=o.face?await focusPoint(scaled(c,640)):{x:.5,y:.45};P.push({c,fp,zin:i%2===0})}
 const total=titleT+P.length*sec+.6,N=Math.ceil(total*fps);
 const drawPhoto=(k,u,alpha,dx)=>{const p=P[k];if(!p)return;const c=p.c,base=Math.max(W/c.width,H/c.height),z=o.move?(p.zin?1+.12*u:1.12-.12*u):1,s=base*z,w=c.width*s,h=c.height*s;
  const fx=clamp(W/2-p.fp.x*w,W-w,0),fy=clamp(H/2-p.fp.y*h,H-h,0),cx=(W-w)/2,cy=(H-h)/2,t=o.move?(p.zin?u:1-u):0,X=cx+(fx-cx)*(.35+.65*t),Y=cy+(fy-cy)*(.35+.65*t);x.globalAlpha=alpha;x.drawImage(c,X+(dx||0),Y,w,h);x.globalAlpha=1};
 const draw=i=>{const t=i/fps;x.fillStyle='#000';x.fillRect(0,0,W,H);
  if(t<titleT){const a=Math.min(1,t/.5,(titleT-t)/.5);x.globalAlpha=a;x.fillStyle='#fff';x.font=`600 ${Math.round(Math.min(W,H)/14)}px system-ui`;x.textAlign='center';x.textBaseline='middle';x.fillText(o.title,W/2,H/2);x.globalAlpha=1;return}
  const tt=t-titleT,k=Math.min(P.length-1,Math.floor(tt/sec)),lt=tt-k*sec,u=clamp((lt+td)/(sec+td),0,1);
  const into=lt>sec-td&&k<P.length-1?(lt-(sec-td))/td:0;
  if(o.tr==='black'){const a=into?1-into*2:Math.min(1,k>0?lt/(td/2):1);if(into<.5)drawPhoto(k,u,clamp(into?1-into*2:a,0,1));else drawPhoto(k+1,0,clamp(into*2-1,0,1))}
  else if(o.tr==='slide'&&into){const e=into*into*(3-2*into);drawPhoto(k,u,1,-e*W);drawPhoto(k+1,0,1,(1-e)*W)}
  else{drawPhoto(k,u,1);if(into)drawPhoto(k+1,0,into)}
  if(tt>P.length*sec-.6){x.fillStyle=`rgba(0,0,0,${clamp((tt-(P.length*sec-.6))/.9,0,1)})`;x.fillRect(0,0,W,H)}};
 const vs=cv.captureStream(fps),tracks=[...vs.getVideoTracks()];let ac=null,srcN=null;
 if(o.audio){try{ac=new AudioContext();const buf=await ac.decodeAudioData(await o.audio.arrayBuffer()),dst=ac.createMediaStreamDestination(),gn=ac.createGain();srcN=ac.createBufferSource();srcN.buffer=buf;srcN.loop=true;srcN.connect(gn).connect(dst);
  gn.gain.setValueAtTime(0,ac.currentTime);gn.gain.linearRampToValueAtTime(1,ac.currentTime+1);gn.gain.setValueAtTime(1,ac.currentTime+Math.max(1,total-2));gn.gain.linearRampToValueAtTime(0,ac.currentTime+total);tracks.push(...dst.stream.getAudioTracks())}catch(e){toast('Couldn’t read that audio file — making the video without music');ac=null}}
 const mt=avMime(!!ac),rec=new MediaRecorder(new MediaStream(tracks),mt?{mimeType:mt,videoBitsPerSecond:W*H>1.5e6?10e6:6e6}:{}),ch=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};const done=new Promise(r=>rec.onstop=r);
 draw(0);rec.start(500);if(srcN)srcN.start();const t0=performance.now();for(let i=1;i<N;i++){const due=t0+i*1000/fps;await sleep(Math.max(0,due-performance.now()));draw(i);if(i%fps===0)prog(`Recording ${Math.round(i/N*100)}%`)}
 await sleep(200);rec.stop();await done;if(srcN)srcN.stop();if(ac)ac.close();vs.getTracks().forEach(t=>t.stop());return new Blob(ch,{type:(rec.mimeType||mt||'video/webm').split(';')[0]})}
$('#kbGo').onclick=async()=>{const b=$('#kbGo');if(!window.MediaRecorder){toast('This browser can’t record video');return}b.disabled=true;
 try{const its=itemsForOutput().slice(0,80);const blob=await makeSlideshow(its,{size:$('#kbAr').value,sec:clamp(+$('#kbSec').value||3,1,15),tr:$('#kbTr').value,move:$('#kbMove').checked,face:$('#kbFace').checked,title:$('#kbTitle').value.trim(),audio:kbAudio},m=>b.textContent=m);
  $('#kbModal').classList.remove('on');await addShot(blob,'video');renderGallery();toast(`Slideshow saved to Gallery (${(blob.size/1048576).toFixed(1)} MB)`,4000)}
 catch(e){toast('Slideshow failed: '+(e.message||e))}finally{b.disabled=false;b.textContent='Make video'}};
