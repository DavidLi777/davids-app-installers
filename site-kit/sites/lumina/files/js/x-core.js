'use strict';
/* ===== Lumina v2: extended processing engine ===== */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Kuwahara (oil paint) via integer summed-area tables
function kuwahara(s,w,h,r){const W1=w+1,N=W1*(h+1),L=new Uint32Array(N),L2=new Uint32Array(N),out=new Uint8ClampedArray(s.length),pick=new Uint8Array(w*h);
 for(let y=0;y<h;y++){let a=0,b=0;for(let x=0;x<w;x++){const i=(y*w+x)*4,l=(s[i]*77+s[i+1]*150+s[i+2]*29)>>8;a+=l;b+=(l*l)>>8;L[(y+1)*W1+x+1]=L[y*W1+x+1]+a;L2[(y+1)*W1+x+1]=L2[y*W1+x+1]+b}}
 const box=(T,x0,y0,x1,y1)=>T[(y1+1)*W1+x1+1]-T[y0*W1+x1+1]-T[(y1+1)*W1+x0]+T[y0*W1+x0];
 const Q=(x,y,q)=>{const x0=q&1?x:Math.max(0,x-r),x1=q&1?Math.min(w-1,x+r):x,y0=q&2?y:Math.max(0,y-r),y1=q&2?Math.min(h-1,y+r):y;return[x0,y0,x1,y1]};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let best=0,bv=1e18;for(let q=0;q<4;q++){const[x0,y0,x1,y1]=Q(x,y,q),n=(x1-x0+1)*(y1-y0+1),m=box(L,x0,y0,x1,y1)/n,v=box(L2,x0,y0,x1,y1)/n*256-m*m;if(v<bv){bv=v;best=q}}pick[y*w+x]=best}
 const C=new Uint32Array(N);for(let c=0;c<3;c++){for(let y=0;y<h;y++){let a=0;for(let x=0;x<w;x++){a+=s[(y*w+x)*4+c];C[(y+1)*W1+x+1]=C[y*W1+x+1]+a}}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const[x0,y0,x1,y1]=Q(x,y,pick[y*w+x]);out[(y*w+x)*4+c]=box(C,x0,y0,x1,y1)/((x1-x0+1)*(y1-y0+1))}}
 for(let i=3;i<s.length;i+=4)out[i]=s[i];return out}
function rgb2hsv(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return[h,mx?d/mx:0,mx/255]}
const THERM=[[0,0,0,20],[.2,40,0,120],[.4,160,0,160],[.6,240,60,40],[.8,255,190,0],[1,255,255,230]];
function palMap(P,t){for(let i=1;i<P.length;i++)if(t<=P[i][0]){const a=P[i-1],b=P[i],u=(t-a[0])/(b[0]-a[0]);return[a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,a[3]+(b[3]-a[3])*u]}return P[P.length-1].slice(1)}
function applyFxMore(d,s,w,h,fx,a,sc,lum,sobel,mixAll){
 switch(fx.type){
 case'oil':{const k=kuwahara(s,w,h,Math.max(2,Math.round((2+a*6)*sc)));for(let i=0;i<d.length;i+=4){d[i]=k[i];d[i+1]=k[i+1];d[i+2]=k[i+2]}break}
 case'watercolor':{const k=kuwahara(s,w,h,Math.max(2,Math.round((3+a*5)*sc))),b=boxBlur(k,w,h,Math.max(1,Math.round(1.5*sc))),o=sobel(),R=rng(7);
  for(let i=0,p=0;i<d.length;i+=4,p++){const e=Math.min(1,o[p]/400)*.25,n=(R()-.5)*14;for(let c=0;c<3;c++){const v=b[i+c]*(1-e)+n;d[i+c]=v+(255-v)*.08}}break}
 case'cartoon':{const k=kuwahara(s,w,h,Math.max(2,Math.round(3*sc))),o=sobel(),lv=Math.round(4+(1-a)*6),st=255/(lv-1),t=140-a*60;
  for(let i=0,p=0;i<d.length;i+=4,p++){const edge=o[p]>t;for(let c=0;c<3;c++)d[i+c]=edge?20:Math.round(k[i+c]/st)*st}break}
 case'colorsplash':{const[th]=rgb2hsv(...hex2rgb(fx.c1)),tol=10+a*50;for(let i=0;i<d.length;i+=4){const[hh,ss]=rgb2hsv(s[i],s[i+1],s[i+2]);let df=Math.abs(hh-th);if(df>180)df=360-df;
  const keep=ss>.15?1-smooth(tol*.7,tol,df):0,L=lum(i);for(let c=0;c<3;c++)d[i+c]=L+(s[i+c]-L)*keep}break}
 case'infrared':mixAll(i=>{const v=clamp(-.2*s[i]+1.4*s[i+1]-.2*s[i+2],0,255);return[clamp(v*1.05+18,0,255),v*.95,clamp(v*.98+10,0,255)]});break;
 case'thermal':mixAll(i=>palMap(THERM,lum(i)/255));break;
 case'neon':{const o=sobel();for(let i=0,p=0;i<d.length;i+=4,p++){const e=Math.min(1,o[p]/220);const[hh]=rgb2hsv(s[i],s[i+1],s[i+2]);const c=hueRGB(hh);const g=e*(.5+a);for(let k=0;k<3;k++)d[i+k]=clamp(c[k]*255*g*1.4+s[i+k]*(1-a)*.25,0,255)}break}
 case'vhs':case'glitch':{const R=rng(fx.type==='vhs'?3:11),o=Math.max(1,Math.round(a*w*.012));
  for(let y=0;y<h;y++){let sh=0;if(fx.type==='glitch'&&R()<a*.08)sh=Math.round((R()-.5)*w*.15*a);if(fx.type==='vhs'&&R()<.02)sh=Math.round((R()-.5)*w*.01);
   for(let x=0;x<w;x++){const i=(y*w+x)*4,sx=clamp(x+sh,0,w-1);d[i]=s[(y*w+clamp(sx-o,0,w-1))*4];d[i+1]=s[(y*w+sx)*4+1];d[i+2]=s[(y*w+clamp(sx+o,0,w-1))*4+2];
    if(fx.type==='vhs'){const n=(R()-.5)*30*a,f=y%Math.max(2,Math.round(3*sc))?1:.82;d[i]=(d[i]+n)*f;d[i+1]=(d[i+1]+n)*f*.97;d[i+2]=(d[i+2]+n)*f}}}
  if(fx.type==='glitch'){for(let k=0;k<Math.round(a*12);k++){const y0=Math.floor(R()*h),hh=Math.floor(R()*h*.04)+1,dx=Math.round((R()-.5)*w*.2);for(let y=y0;y<Math.min(h,y0+hh);y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,j=(y*w+clamp(x+dx,0,w-1))*4;d[i]=s[j];d[i+1]=s[j+1]*.6;d[i+2]=s[j+2]}}}break}
 }}
// overlay-style effects drawn after pixel processing
function fxPost(x,w,h,fx){const a=fx.amt/100,m=Math.max(w,h);x.save();
 if(fx.type==='lightleak'){x.globalCompositeOperation='screen';[[0,h*.2,'255,120,40'],[w*.05,h*.9,'255,40,90'],[w,0,'255,200,80']].forEach(([cx,cy,c])=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,m*.55);g.addColorStop(0,`rgba(${c},${.85*a})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(0,0,w,h)})}
 if(fx.type==='bokeh'){const R=rng(5);x.globalCompositeOperation='screen';for(let i=0;i<60;i++){const r=m*(.01+R()*.045),cx=R()*w,cy=R()*h,hue=20+R()*60;const g=x.createRadialGradient(cx,cy,r*.6,cx,cy,r);g.addColorStop(0,`hsla(${hue},90%,75%,${.35*a})`);g.addColorStop(1,`hsla(${hue},90%,75%,0)`);x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()}}
 if(fx.type==='dust'){const R=rng(9);x.globalAlpha=.55*a+.15;x.fillStyle='#fff';x.strokeStyle='rgba(255,255,255,.7)';for(let i=0;i<Math.round(400*a)+40;i++){x.beginPath();x.arc(R()*w,R()*h,R()*m*.0015+.4,0,7);x.fill()}
  x.lineWidth=Math.max(1,m*.0008);for(let i=0;i<Math.round(10*a)+2;i++){const X=R()*w;x.beginPath();x.moveTo(X,R()*h*.3);x.lineTo(X+(R()-.5)*m*.02,h*(.6+R()*.4));x.stroke()}}
 x.restore()}
// 3D LUT (.cube)
function parseCube(txt){let n=0;const v=[];let dmin=[0,0,0],dmax=[1,1,1];for(const ln of txt.split(/\r?\n/)){const t=ln.trim();if(!t||t[0]==='#')continue;const p=t.split(/\s+/);
 if(p[0]==='LUT_3D_SIZE')n=+p[1];else if(p[0]==='DOMAIN_MIN')dmin=p.slice(1,4).map(Number);else if(p[0]==='DOMAIN_MAX')dmax=p.slice(1,4).map(Number);else if(/^[-\d.]/.test(p[0])&&p.length>=3)v.push(+p[0],+p[1],+p[2])}
 if(!n||v.length<n*n*n*3)throw new Error('Not a valid 3D .cube LUT');return{n,data:new Float32Array(v),dmin,dmax}}
function apply3D(c,L,amt){const x=ctx2(c),id=x.getImageData(0,0,c.width,c.height),d=id.data,n=L.n,D=L.data,m=n-1;
 const at=(r,g,b,k)=>D[(r+g*n+b*n*n)*3+k];
 for(let i=0;i<d.length;i+=4){const fr=clamp((d[i]/255-L.dmin[0])/(L.dmax[0]-L.dmin[0]),0,1)*m,fg=clamp((d[i+1]/255-L.dmin[1])/(L.dmax[1]-L.dmin[1]),0,1)*m,fb=clamp((d[i+2]/255-L.dmin[2])/(L.dmax[2]-L.dmin[2]),0,1)*m;
  const r0=fr|0,g0=fg|0,b0=fb|0,r1=Math.min(m,r0+1),g1=Math.min(m,g0+1),b1=Math.min(m,b0+1),tr=fr-r0,tg=fg-g0,tb=fb-b0;
  for(let k=0;k<3;k++){const c00=at(r0,g0,b0,k)*(1-tr)+at(r1,g0,b0,k)*tr,c10=at(r0,g1,b0,k)*(1-tr)+at(r1,g1,b0,k)*tr,c01=at(r0,g0,b1,k)*(1-tr)+at(r1,g0,b1,k)*tr,c11=at(r0,g1,b1,k)*(1-tr)+at(r1,g1,b1,k)*tr;
   const v=((c00*(1-tg)+c10*tg)*(1-tb)+(c01*(1-tg)+c11*tg)*tb)*255;d[i+k]=d[i+k]+(v-d[i+k])*amt}}
 x.putImageData(id,0,0);return c}
// local adjustment masks (normalized geometry)
const MADJ=[['exposure','Exposure'],['contrast','Contrast'],['highlights','Highlights'],['shadows','Shadows'],['temperature','Temperature'],['tint','Tint'],['saturation','Saturation'],['clarity','Clarity'],['blur','Soften']];
function maskWeights(m,W,H){const w=new Float32Array(W*H);
 if(m.type==='radial'){const cx=m.cx*W,cy=m.cy*H,rx=Math.max(1,m.rx*W),ry=Math.max(1,m.ry*H),f=clamp(m.feather/100,.01,1);
  for(let y=0,p=0;y<H;y++){const dy=(y-cy)/ry;for(let x=0;x<W;x++,p++){const dx=(x-cx)/rx;w[p]=1-smooth(1-f,1,Math.sqrt(dx*dx+dy*dy))}}}
 else if(m.type==='linear'){const x1=m.x1*W,y1=m.y1*H,dx=m.x2*W-x1,dy=m.y2*H-y1,l2=dx*dx+dy*dy||1;for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p++)w[p]=1-smooth(0,1,((x-x1)*dx+(y-y1)*dy)/l2)}
 else{const c=mk(W,H),x=c.getContext('2d');x.lineCap=x.lineJoin='round';for(const s of m.strokes){x.globalCompositeOperation=s.erase?'destination-out':'source-over';x.lineWidth=s.size*W;x.strokeStyle='#000';strokePath(x,s.pts.map(p=>({x:p.x*W,y:p.y*H})))}
  const b=m.feather>2?cheapBlur(c,Math.max(2,Math.round(m.feather/100*W*.03))):c,dd=ctx2(b).getImageData(0,0,W,H).data;for(let p=0;p<W*H;p++)w[p]=dd[p*4+3]/255}
 if(m.inv)for(let p=0;p<w.length;p++)w[p]=1-w[p];return w}
function applyLocal(c,masks){const W=c.width,H=c.height,x=ctx2(c),id=x.getImageData(0,0,W,H),d=id.data,sc=Math.max(W,H)/1000;
 for(const m of masks){const A=m.adj;if(!MADJ.some(([k])=>A[k]))continue;const wt=maskWeights(m,W,H);const bl=(A.clarity||A.blur)?boxBlur(d,W,H,Math.max(2,Math.round((A.blur?6:14)*sc))):null;
  for(let p=0,i=0;p<W*H;p++,i+=4){const q=wt[p];if(q<.002)continue;let r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255;
   if(bl){if(A.blur){const t=A.blur/100*q;r+=(bl[i]/255-r)*t;g+=(bl[i+1]/255-g)*t;b+=(bl[i+2]/255-b)*t}if(A.clarity){const t=A.clarity/100*q;r+=(r-bl[i]/255)*t;g+=(g-bl[i+1]/255)*t;b+=(b-bl[i+2]/255)*t}}
   if(A.exposure){const e=Math.pow(2,A.exposure/40*q);r*=e;g*=e;b*=e}
   if(A.highlights||A.shadows){const L=clamp(.299*r+.587*g+.114*b,0,1),t=(A.shadows/100*.4*(1-L)*(1-L)+A.highlights/100*.35*L*L)*q;r+=t;g+=t;b+=t}
   if(A.contrast){const k=1+A.contrast/100*q;r=(r-.5)*k+.5;g=(g-.5)*k+.5;b=(b-.5)*k+.5}
   if(A.temperature||A.tint){const t=A.temperature/100*q,u=A.tint/100*q;r+=t*.12+u*.04;g-=u*.09;b+=-t*.12+u*.04}
   if(A.saturation){const L=.299*r+.587*g+.114*b,f=1+A.saturation/100*q;r=L+(r-L)*f;g=L+(g-L)*f;b=L+(b-L)*f}
   d[i]=r*255;d[i+1]=g*255;d[i+2]=b*255}}
 x.putImageData(id,0,0);return c}
// warping primitives
function sampleBL(s,w,h,x,y,o,oi){x=clamp(x,0,w-1);y=clamp(y,0,h-1);const x0=x|0,y0=y|0,x1=Math.min(w-1,x0+1),y1=Math.min(h-1,y0+1),fx=x-x0,fy=y-y0;
 const a=(y0*w+x0)*4,b=(y0*w+x1)*4,c=(y1*w+x0)*4,d=(y1*w+x1)*4;for(let k=0;k<4;k++)o[oi+k]=(s[a+k]*(1-fx)+s[b+k]*fx)*(1-fy)+(s[c+k]*(1-fx)+s[d+k]*fx)*fy}
// in-place local warp ops on ImageData {t:'bloat'|'pinch'|'move'|'twirl'|'restore', cx,cy,r,s, mx,my}
function warpOp(id,op,ref){const W=id.width,H=id.height,d=id.data,r=op.r,x0=Math.max(0,Math.floor(op.cx-r)),y0=Math.max(0,Math.floor(op.cy-r)),x1=Math.min(W-1,Math.ceil(op.cx+r)),y1=Math.min(H-1,Math.ceil(op.cy+r));if(x1<x0||y1<y0)return;
 const rw=x1-x0+1,rh=y1-y0+1,src=new Uint8ClampedArray(rw*rh*4);for(let y=0;y<rh;y++)src.set(d.subarray(((y0+y)*W+x0)*4,((y0+y)*W+x1+1)*4),y*rw*4);
 const r2=r*r,m2=(op.mx||0)**2+(op.my||0)**2;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const dx=x-op.cx,dy=y-op.cy,q=dx*dx+dy*dy;if(q>=r2)continue;const fall=(1-q/r2)**2;let sx=x,sy=y;
  if(op.t==='bloat'){const f=1-op.s*fall;sx=op.cx+dx*f;sy=op.cy+dy*f}
  else if(op.t==='pinch'){const f=1+op.s*fall;sx=op.cx+dx*f;sy=op.cy+dy*f}
  else if(op.t==='twirl'){const an=op.s*fall,co=Math.cos(an),si=Math.sin(an);sx=op.cx+dx*co-dy*si;sy=op.cy+dx*si+dy*co}
  else if(op.t==='move'){const e=r2-q,k=(e/(e+m2))**2;sx=x-k*op.mx;sy=y-k*op.my}
  const i=(y*W+x)*4;if(op.t==='restore'&&ref){const t=fall*op.s;for(let c=0;c<4;c++)d[i+c]+=(ref[i+c]-d[i+c])*t;continue}
  sampleBL(src,rw,rh,sx-x0,sy-y0,d,i)}}
// homography
function homog(src,dst){const A=[],b=[];for(let i=0;i<4;i++){const[x,y]=src[i],[u,v]=dst[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)}
 for(let c=0;c<8;c++){let p=c;for(let r=c+1;r<8;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];[b[c],b[p]]=[b[p],b[c]];
  for(let r=0;r<8;r++){if(r===c)continue;const f=A[r][c]/A[c][c];for(let k=c;k<8;k++)A[r][k]-=f*A[c][k];b[r]-=f*b[c]}}
 return b.map((v,i)=>v/A[i][i]).concat(1)}
function hApply(h,x,y){const z=h[6]*x+h[7]*y+h[8];return[(h[0]*x+h[1]*y+h[2])/z,(h[3]*x+h[4]*y+h[5])/z]}
// geometry correction: keystone, rotation, lens distortion, scale
function geoWarp(src,g){const W=src.width,H=src.height,s=ctx2(src).getImageData(0,0,W,H).data,c=mk(W,H),x=ctx2(c),id=x.createImageData(W,H),o=id.data;
 const v=g.v/100*.35,hz=g.h/100*.35,q=[[0,0],[W,0],[W,H],[0,H]];
 if(v>0){q[0][0]+=v*W/2;q[1][0]-=v*W/2}else{q[3][0]-=v*W/2;q[2][0]+=v*W/2}
 if(hz>0){q[0][1]+=hz*H/2;q[3][1]-=hz*H/2}else{q[1][1]-=hz*H/2;q[2][1]+=hz*H/2}
 const Hm=homog([[0,0],[W,0],[W,H],[0,H]],q),an=(g.rot||0)*Math.PI/180,co=Math.cos(an),si=Math.sin(an),cs=coverScale(W,H,g.rot||0)*(1+(g.scale||0)/100),k=(g.dist||0)/100*.3,hd=Math.hypot(W,H)/2,cx=W/2,cy=H/2;
 for(let y=0,i=0;y<H;y++)for(let X=0;X<W;X++,i+=4){let px=(X-cx)/cs,py=(y-cy)/cs;const rx=px*co+py*si+cx,ry=-px*si+py*co+cy;let[sx,sy]=hApply(Hm,rx,ry);
  if(k){const dx=sx-cx,dy=sy-cy,rn=(dx*dx+dy*dy)/(hd*hd),f=1+k*rn;sx=cx+dx*f;sy=cy+dy*f}
  sampleBL(s,W,H,sx,sy,o,i)}
 x.putImageData(id,0,0);return c}
function quadWarp(src,quad){const W=src.width,H=src.height,P=quad.map(p=>[p.x*W,p.y*H]),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const ow=Math.round(Math.max(dist(P[0],P[1]),dist(P[3],P[2]))),oh=Math.round(Math.max(dist(P[0],P[3]),dist(P[1],P[2])));
 const s=ctx2(src).getImageData(0,0,W,H).data,c=mk(ow,oh),x=ctx2(c),id=x.createImageData(c.width,c.height),o=id.data,Hm=homog([[0,0],[ow,0],[ow,oh],[0,oh]],P);
 for(let y=0,i=0;y<c.height;y++)for(let X=0;X<c.width;X++,i+=4){const[sx,sy]=hApply(Hm,X+.5,y+.5);sampleBL(s,W,H,sx-.5,sy-.5,o,i)}
 x.putImageData(id,0,0);return c}
// multi-scale inpainting for object removal (mask: Uint8 1=hole) on ImageData region
function inpaint(id,hole){const W=id.width,H=id.height;let lv=[{w:W,h:H,d:new Float32Array(id.data),m:Uint8Array.from(hole)}];
 while(lv[lv.length-1].w>8&&lv[lv.length-1].h>8){const p=lv[lv.length-1],w=Math.ceil(p.w/2),h=Math.ceil(p.h/2),d=new Float32Array(w*h*4),m=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let n=0;const acc=[0,0,0,0];for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const X=x*2+dx,Y=y*2+dy;if(X>=p.w||Y>=p.h)continue;const q=Y*p.w+X;if(p.m[q])continue;n++;for(let k=0;k<4;k++)acc[k]+=p.d[q*4+k]}
   const q=y*w+x;if(n)for(let k=0;k<4;k++)d[q*4+k]=acc[k]/n;else m[q]=1}lv.push({w,h,d,m})}
 const top=lv[lv.length-1];let left=1,guard=0;while(left&&guard++<200){left=0;const nm=top.m.slice();for(let y=0;y<top.h;y++)for(let x=0;x<top.w;x++){const q=y*top.w+x;if(!top.m[q])continue;let n=0;const acc=[0,0,0,0];
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=top.w||Y>=top.h)continue;const r=Y*top.w+X;if(top.m[r])continue;n++;for(let k=0;k<4;k++)acc[k]+=top.d[r*4+k]}
  if(n){for(let k=0;k<4;k++)top.d[q*4+k]=acc[k]/n;nm[q]=0}else left++}top.m=nm}
 for(let l=lv.length-2;l>=0;l--){const p=lv[l],c=lv[l+1];for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const q=y*p.w+x;if(!p.m[q])continue;const X=Math.min(c.w-1,(x/2)),Y=Math.min(c.h-1,(y/2)),o=[0,0,0,0];sampleBL(c.d,c.w,c.h,X,Y,o,0);for(let k=0;k<4;k++)p.d[q*4+k]=o[k]}
  for(let it=0;it<6;it++)for(let y=1;y<p.h-1;y++)for(let x=1;x<p.w-1;x++){const q=y*p.w+x;if(!p.m[q])continue;for(let k=0;k<4;k++)p.d[q*4+k]=(p.d[(q-1)*4+k]+p.d[(q+1)*4+k]+p.d[(q-p.w)*4+k]+p.d[(q+p.w)*4+k])/4}}
 const R=rng(3);for(let q=0;q<W*H;q++)if(hole[q]){const n=(R()-.5)*8;for(let k=0;k<3;k++)id.data[q*4+k]=lv[0].d[q*4+k]+n;id.data[q*4+3]=lv[0].d[q*4+3]}}
