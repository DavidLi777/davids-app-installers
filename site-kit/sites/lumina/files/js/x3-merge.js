'use strict';
/* ===== Lumina v3: alignment, HDR exposure fusion, panorama stitching ===== */
function grayOf(c,w){const s=w/c.width,h=Math.max(2,Math.round(c.height*s)),t=mk(w,h),x=ctx2(t);x.drawImage(c,0,0,w,h);const d=x.getImageData(0,0,w,h).data,g=new Float32Array(w*h);for(let p=0;p<w*h;p++)g[p]=.299*d[p*4]+.587*d[p*4+1]+.114*d[p*4+2];
 let m=0;for(const v of g)m+=v;m/=g.length;let sd=0;for(const v of g)sd+=(v-m)**2;sd=Math.sqrt(sd/g.length)||1;for(let p=0;p<g.length;p++)g[p]=(g[p]-m)/sd;return{g,w,h}}
// best (dx,dy) so that b placed at (dx,dy) matches a; search window in fractions of width/height
function matchShift(A,B,x0,x1,y0,y1,step=1,minOv=.15){let best=[0,0],bs=1e18;const w=A.w,h=A.h;
 for(let dy=y0;dy<=y1;dy+=step)for(let dx=x0;dx<=x1;dx+=step){const ax0=Math.max(0,dx),ax1=Math.min(w,dx+B.w),ay0=Math.max(0,dy),ay1=Math.min(h,dy+B.h),ow=ax1-ax0,oh=ay1-ay0;if(ow<w*minOv||oh<h*.5)continue;
  let s=0,n=0;const st=Math.max(1,Math.floor(Math.sqrt(ow*oh/2500)));for(let y=ay0;y<ay1;y+=st)for(let x=ax0;x<ax1;x+=st){const d=A.g[y*w+x]-B.g[(y-dy)*B.w+(x-dx)];s+=d*d;n++}s/=n;if(s<bs){bs=s;best=[dx,dy]}}return best}
function alignPair(a,b,mode){const W1=96,W2=360;const A1=grayOf(a,W1),B1=grayOf(b,W1);let r;
 if(mode==='pano')r=matchShift(A1,B1,-Math.round(W1*.9),Math.round(W1*.9),-Math.round(A1.h*.15),Math.round(A1.h*.15),1,.12);else r=matchShift(A1,B1,-Math.round(W1*.08),Math.round(W1*.08),-Math.round(A1.h*.08),Math.round(A1.h*.08),1,.5);
 const A2=grayOf(a,W2),B2=grayOf(b,W2),k=W2/W1,c=matchShift(A2,B2,Math.round(r[0]*k)-4,Math.round(r[0]*k)+4,Math.round(r[1]*k)-4,Math.round(r[1]*k)+4,1,mode==='pano'?.1:.5);
 return[c[0]*a.width/W2,c[1]*a.width/W2]}
/* exposure fusion (Mertens et al.) with Laplacian pyramids */
function fuseExposures(cs,strength=.5){const W=cs[0].width,H=cs[0].height,N=cs.length,P=W*H;
 const imgs=cs.map(c=>{const d=ctx2(c).getImageData(0,0,W,H).data,f=new Float32Array(P*3);for(let p=0;p<P;p++){f[p*3]=d[p*4]/255;f[p*3+1]=d[p*4+1]/255;f[p*3+2]=d[p*4+2]/255}return f});
 const wts=imgs.map(f=>{const w=new Float32Array(P),g=new Float32Array(P);for(let p=0;p<P;p++)g[p]=(f[p*3]+f[p*3+1]+f[p*3+2])/3;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x,l=Math.abs(4*g[p]-g[y*W+Math.max(0,x-1)]-g[y*W+Math.min(W-1,x+1)]-g[Math.max(0,y-1)*W+x]-g[Math.min(H-1,y+1)*W+x]),r=f[p*3],gg=f[p*3+1],b=f[p*3+2],mu=(r+gg+b)/3,sat=Math.sqrt(((r-mu)**2+(gg-mu)**2+(b-mu)**2)/3),
   ex=Math.exp(-((r-.5)**2+(gg-.5)**2+(b-.5)**2)/.08);w[p]=(l+.02)*(sat+.02)*ex+1e-6}return w});
 for(let p=0;p<P;p++){let s=0;for(let i=0;i<N;i++)s+=wts[i][p];for(let i=0;i<N;i++)wts[i][p]/=s}
 const down=(a,w,h,ch)=>{const w2=Math.ceil(w/2),h2=Math.ceil(h/2),o=new Float32Array(w2*h2*ch);for(let y=0;y<h2;y++)for(let x=0;x<w2;x++)for(let c=0;c<ch;c++){let s=0,n=0;for(let dy=-1;dy<=2;dy++)for(let dx=-1;dx<=2;dx++){const X=clamp(x*2+dx,0,w-1),Y=clamp(y*2+dy,0,h-1),k=(dx===0||dx===1?2:1)*(dy===0||dy===1?2:1);s+=a[(Y*w+X)*ch+c]*k;n+=k}o[(y*w2+x)*ch+c]=s/n}return[o,w2,h2]};
 const up=(a,w,h,W2,H2,ch)=>{const o=new Float32Array(W2*H2*ch);for(let y=0;y<H2;y++){const fy=Math.min(h-1,(y-.5)/2),y0=Math.max(0,Math.floor(fy)),y1=Math.min(h-1,y0+1),ty=Math.max(0,fy-y0);for(let x=0;x<W2;x++){const fx=Math.min(w-1,(x-.5)/2),x0=Math.max(0,Math.floor(fx)),x1=Math.min(w-1,x0+1),tx=Math.max(0,fx-x0);
   for(let c=0;c<ch;c++)o[(y*W2+x)*ch+c]=(a[(y0*w+x0)*ch+c]*(1-tx)+a[(y0*w+x1)*ch+c]*tx)*(1-ty)+(a[(y1*w+x0)*ch+c]*(1-tx)+a[(y1*w+x1)*ch+c]*tx)*ty}}return o};
 const L=Math.max(1,Math.min(7,Math.floor(Math.log2(Math.min(W,H)))-3));let acc=null;const sizes=[[W,H]];for(let l=1;l<=L;l++)sizes.push([Math.ceil(sizes[l-1][0]/2),Math.ceil(sizes[l-1][1]/2)]);
 for(let i=0;i<N;i++){let g=[imgs[i]],wg=[wts[i]];for(let l=1;l<=L;l++){g.push(down(g[l-1],sizes[l-1][0],sizes[l-1][1],3)[0]);wg.push(down(wg[l-1],sizes[l-1][0],sizes[l-1][1],1)[0])}
  if(!acc)acc=sizes.map(([w,h])=>new Float32Array(w*h*3));
  for(let l=0;l<=L;l++){const[w,h]=sizes[l];let lap=g[l];if(l<L){const u=up(g[l+1],sizes[l+1][0],sizes[l+1][1],w,h,3);lap=new Float32Array(g[l].length);for(let k=0;k<lap.length;k++)lap[k]=g[l][k]-u[k]}
   const A=acc[l],ww=wg[l];for(let p=0;p<w*h;p++){const q=ww[p];A[p*3]+=lap[p*3]*q;A[p*3+1]+=lap[p*3+1]*q;A[p*3+2]+=lap[p*3+2]*q}}}
 let r=acc[L];for(let l=L-1;l>=0;l--){const[w,h]=sizes[l],u=up(r,sizes[l+1][0],sizes[l+1][1],w,h,3);for(let k=0;k<u.length;k++)u[k]+=acc[l][k];r=u}
 const c=mk(W,H),x=ctx2(c),o=x.createImageData(W,H);for(let p=0;p<P;p++){o.data[p*4]=clamp(r[p*3]*255,0,255);o.data[p*4+1]=clamp(r[p*3+1]*255,0,255);o.data[p*4+2]=clamp(r[p*3+2]*255,0,255);o.data[p*4+3]=255}x.putImageData(o,0,0);
 return strength>0?processImage(c,{...DEF,clarity:Math.round(35*strength),vibrance:Math.round(18*strength),shadows:Math.round(20*strength),highlights:-Math.round(20*strength)},null,null):c}
function alignStack(cs){const base=cs[Math.floor(cs.length/2)],W=base.width,H=base.height;return cs.map(c=>{const s=c.width===W&&c.height===H?c:resizeTo(c,W,H);if(s===base)return s;const[dx,dy]=alignPair(base,s,'hdr'),o=mk(W,H),x=o.getContext('2d');x.drawImage(s,0,0);x.drawImage(s,dx,dy);return o})}
function mergeHDR(cs,strength){const cap=3000,s=Math.min(1,cap/Math.max(cs[0].width,cs[0].height)),sc=cs.map(c=>s<1?resizeTo(c,Math.round(c.width*s),Math.round(c.height*s)):c);return fuseExposures(alignStack(sc),strength)}
/* panorama: frames ordered by pan direction */
function stitchPanorama(cs,maxH=1600){const s=Math.min(1,maxH/cs[0].height),fr=cs.map(c=>s<1?resizeTo(c,Math.round(c.width*s),Math.round(c.height*s)):c),W=fr[0].width,H=fr[0].height;
 const pos=[[0,0]],keep=[fr[0]];for(let i=1;i<fr.length;i++){const[dx,dy]=alignPair(keep[keep.length-1],fr[i],'pano');if(Math.abs(dx)<Math.min(W,fr[i].width)*.08)continue;const p=pos[pos.length-1];pos.push([p[0]+dx,p[1]+dy]);keep.push(fr[i])}
 if(keep.length<2)throw new Error('Not enough movement between frames to build a panorama');
 const minX=Math.min(...pos.map(p=>p[0])),maxX=Math.max(...pos.map((p,i)=>p[0]+keep[i].width)),top=Math.max(...pos.map(p=>p[1])),bot=Math.min(...pos.map((p,i)=>p[1]+keep[i].height)),outW=Math.round(maxX-minX),outH=Math.round(bot-top);
 if(outH<H*.4)throw new Error('Too much vertical drift — keep the camera level while panning');
 const o=mk(outW,outH),x=o.getContext('2d'),order=keep.map((c,i)=>i).sort((a,b)=>pos[a][0]-pos[b][0]);let prev=null;
 for(const i of order){const X=pos[i][0]-minX,Y=pos[i][1]-top;let img=keep[i];const iw=img.width,ih=img.height;
  if(prev){const ov=Math.min(iw,Math.max(0,prev.x+prev.img.width-X));if(ov>2){const hh=Math.min(ih,prev.img.height),g=lumMean(img,0,0,ov,hh)||1,gp=lumMean(prev.img,prev.img.width-ov,0,ov,hh)||1,gain=clamp(gp/g,.7,1.4);
   const t=mk(iw,ih),tx=t.getContext('2d');tx.drawImage(gain!==1?processImage(img,{...DEF,exposure:Math.round(Math.log2(gain)*40)},null,null):img,0,0);const mc=mk(iw,ih),mx=mc.getContext('2d'),gr=mx.createLinearGradient(0,0,ov,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'#000');mx.fillStyle=gr;mx.fillRect(0,0,ov,ih);mx.fillStyle='#000';mx.fillRect(ov,0,iw-ov,ih);tx.globalCompositeOperation='destination-in';tx.drawImage(mc,0,0);img=t}}
  x.drawImage(img,Math.round(X),Math.round(Y));prev={x:X,img:keep[i]}}
 return o}
function lumMean(c,x0,y0,w,h){w=Math.max(1,Math.round(w));const d=ctx2(c).getImageData(Math.round(x0),y0,w,h).data;let s=0;for(let i=0;i<d.length;i+=16)s+=d[i]+d[i+1]+d[i+2];return s/(d.length/16)}
async function selCanvases(min,msg){const its=G.items.filter(i=>G.sel.has(i.id)&&i.type==='image').sort((a,b)=>a.date-b.date);if(its.length<min){toast(msg);return null}
 return Promise.all(its.map(async i=>{const im=await loadImg(i.url),c=mk(im.naturalWidth,im.naturalHeight);c.getContext('2d').drawImage(im,0,0);return c}))}
$('#galHdr').onclick=async e=>{const cs=await selCanvases(2,'Tick 2–7 bracketed photos of the same scene');if(!cs)return;e.target.disabled=true;toast('Merging HDR…',8000);await sleep(30);
 try{const r=mergeHDR(cs.slice(0,7),.55),b=await new Promise(res=>r.toBlob(res,'image/jpeg',.95));const it=await addShot(b,'image');toast('HDR merged and saved');loadSource(it.url,'hdr')}catch(err){toast('HDR failed: '+(err.message||err))}e.target.disabled=false};
$('#galPano').onclick=async e=>{const cs=await selCanvases(2,'Tick 2+ overlapping photos (taken left to right)');if(!cs)return;e.target.disabled=true;toast('Stitching panorama…',8000);await sleep(30);
 try{const r=stitchPanorama(cs),b=await new Promise(res=>r.toBlob(res,'image/jpeg',.94));const it=await addShot(b,'image');toast(`Panorama saved (${r.width} × ${r.height})`);loadSource(it.url,'panorama')}catch(err){toast(err.message||'Panorama failed')}e.target.disabled=false};
