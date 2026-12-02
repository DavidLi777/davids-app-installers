'use strict';
/* ===== Lumina v3: face swap, passport / ID photos, enhance & upscale ===== */
// Bowyer–Watson Delaunay triangulation → index triples
function delaunay(pts){const n=pts.length;let minX=1e9,minY=1e9,maxX=-1e9,maxY=-1e9;for(const[x,y]of pts){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}
 const d=Math.max(maxX-minX,maxY-minY)*20,mx=(minX+maxX)/2,my=(minY+maxY)/2,P=pts.concat([[mx-d,my-d],[mx,my+d],[mx+d,my-d]]);
 const circ=(a,b,c)=>{const[ax,ay]=P[a],[bx,by]=P[b],[cx,cy]=P[c],D=2*(ax*(by-cy)+bx*(cy-ay)+cx*(ay-by));if(Math.abs(D)<1e-12)return{x:0,y:0,r:1e30};const ux=((ax*ax+ay*ay)*(by-cy)+(bx*bx+by*by)*(cy-ay)+(cx*cx+cy*cy)*(ay-by))/D,uy=((ax*ax+ay*ay)*(cx-bx)+(bx*bx+by*by)*(ax-cx)+(cx*cx+cy*cy)*(bx-ax))/D;return{x:ux,y:uy,r:(ax-ux)**2+(ay-uy)**2}};
 let tris=[{v:[n,n+1,n+2],c:circ(n,n+1,n+2)}];
 for(let i=0;i<n;i++){const[px,py]=P[i],bad=[],keep=[];for(const t of tris)((px-t.c.x)**2+(py-t.c.y)**2<t.c.r?bad:keep).push(t);const edges=new Map();
  for(const t of bad)for(let k=0;k<3;k++){const a=t.v[k],b=t.v[(k+1)%3],key=a<b?a+','+b:b+','+a;edges.set(key,edges.has(key)?null:[a,b])}
  for(const e of edges.values())if(e)keep.push({v:[e[0],e[1],i],c:circ(e[0],e[1],i)});tris=keep}
 return tris.filter(t=>t.v.every(v=>v<n)).map(t=>t.v)}
let FACE_TRIS=null;
function warpFace(src,srcLm,dst,dstLm,feather){const W=dst.width,H=dst.height,SW=src.width,SH=src.height,N=468,S=srcLm.slice(0,N).map(p=>[p.x*SW,p.y*SH]),D=dstLm.slice(0,N).map(p=>[p.x*W,p.y*H]);
 if(!FACE_TRIS)FACE_TRIS=delaunay(D);const tris=FACE_TRIS;
 const wc=mk(W,H),x=wc.getContext('2d');
 for(const[a,b,c]of tris){const[s0,s1,s2]=[S[a],S[b],S[c]],[d0,d1,d2]=[D[a],D[b],D[c]];const den=(s1[0]-s0[0])*(s2[1]-s0[1])-(s2[0]-s0[0])*(s1[1]-s0[1]);if(Math.abs(den)<1e-6)continue;
  // affine M so that M*s = d
  const m11=((d1[0]-d0[0])*(s2[1]-s0[1])-(d2[0]-d0[0])*(s1[1]-s0[1]))/den,m12=((d2[0]-d0[0])*(s1[0]-s0[0])-(d1[0]-d0[0])*(s2[0]-s0[0]))/den,
   m21=((d1[1]-d0[1])*(s2[1]-s0[1])-(d2[1]-d0[1])*(s1[1]-s0[1]))/den,m22=((d2[1]-d0[1])*(s1[0]-s0[0])-(d1[1]-d0[1])*(s2[0]-s0[0]))/den,tx=d0[0]-m11*s0[0]-m12*s0[1],ty=d0[1]-m21*s0[0]-m22*s0[1];
  const cx=(d0[0]+d1[0]+d2[0])/3,cy=(d0[1]+d1[1]+d2[1])/3,g=e=>[e[0]+(e[0]-cx)*.04,e[1]+(e[1]-cy)*.04];
  x.save();x.beginPath();x.moveTo(...g(d0));x.lineTo(...g(d1));x.lineTo(...g(d2));x.closePath();x.clip();x.setTransform(m11,m21,m12,m22,tx,ty);x.drawImage(src,0,0);x.restore()}
 // mask: face oval, slightly eroded and feathered
 const fw=Math.hypot(D[234][0]-D[454][0],D[234][1]-D[454][1]),m=mk(W,H),mx=m.getContext('2d');mx.fillStyle='#000';mx.beginPath();OVAL.forEach((i,k)=>{const cx=D[1][0],cy=D[1][1],X=D[i][0]+(cx-D[i][0])*.06,Y=D[i][1]+(cy-D[i][1])*.06;k?mx.lineTo(X,Y):mx.moveTo(X,Y)});mx.closePath();mx.fill();
 const mb=cheapBlur(m,Math.max(2,Math.round(fw*(.02+feather*.08)))),md=ctx2(mb).getImageData(0,0,W,H).data,wd=ctx2(wc).getImageData(0,0,W,H),dd=ctx2(dst).getImageData(0,0,W,H).data,w=wd.data;
 // color transfer (mean/std per channel inside the mask)
 const st=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];let n=0;for(let i=0;i<w.length;i+=4){if(md[i+3]<200||w[i+3]<200)continue;n++;for(let k=0;k<3;k++){st[k][0]+=w[i+k];st[k][1]+=w[i+k]**2;st[k][2]+=dd[i+k];st[k][3]+=dd[i+k]**2}}
 const g=st.map(s=>{const m1=s[0]/n,m2=s[2]/n,s1=Math.sqrt(Math.max(1,s[1]/n-m1*m1)),s2=Math.sqrt(Math.max(1,s[3]/n-m2*m2));return[m1,m2,clamp(s2/s1,.6,1.6)]});
 const out=cloneC(dst),ox=ctx2(out),od=ox.getImageData(0,0,W,H),o=od.data;for(let i=0;i<o.length;i+=4){const a=md[i+3]/255*(w[i+3]/255);if(a<.003)continue;for(let k=0;k<3;k++){const v=n?(w[i+k]-g[k][0])*g[k][2]+g[k][1]:w[i+k];o[i+k]=o[i+k]+(v-o[i+k])*a}}
 ox.putImageData(od,0,0);return out}
async function ensureFaces(){if(!E.base)return null;if(!E.faces)await faceOpen(true);return E.faces}
$('#fsSwap').onclick=async()=>{const f=await ensureFaces();if(!f||f.length<2){toast('Need 2 faces in the photo to swap');return}prep(false);const f2=await detectFaces(E.base,true);if(f2.length<2){toast('Need 2 faces');return}
 const fe=+$('#fsFeather').value/100;FACE_TRIS=null;const src=E.base;let out=warpFace(src,f2[0],src,f2[1],fe);FACE_TRIS=null;out=warpFace(src,f2[1],out,f2[0],fe);FACE_TRIS=null;setBase(out,false);pushHist('Face swap');toast('Faces swapped')};
$('#fsFrom').onclick=()=>$('#fsIn').click();
$('#fsIn').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file||!E.base)return;try{const tf=await ensureFaces();if(!tf||!tf.length){toast('No face found in this photo');return}prep(false);
 const b=await toDecodable(file),im=await loadImg(URL.createObjectURL(b)),sc=mk(im.naturalWidth,im.naturalHeight);sc.getContext('2d').drawImage(im,0,0);const sf=await detectFaces(sc,true);if(!sf.length){toast('No face found in the other photo');return}
 const dfs=await detectFaces(E.base,true);let out=E.base;for(const df of dfs){FACE_TRIS=null;out=warpFace(sc,sf[0],out,df,+$('#fsFeather').value/100)}FACE_TRIS=null;setBase(out,false);pushHist('Face swap');toast('Face replaced')}catch(err){toast('Face swap failed: '+(err.message||err))}};
/* passport / ID photo */
const PP={us:{w:51,h:51,head:.6,name:'USA 2x2'},eu:{w:35,h:45,head:.75,name:'EU 35x45'},ca:{w:50,h:70,head:.48,name:'Canada 50x70'},in:{w:35,h:45,head:.75,name:'India 35x45'},cn:{w:33,h:48,head:.66,name:'China 33x48'},jp:{w:35,h:45,head:.75,name:'Japan 35x45'},au:{w:35,h:45,head:.72,name:'Australia 35x45'}};
async function makeIdPhoto(){const f=await ensureFaces();if(!f||!f.length){toast('No face found');return null}prep(false);const spec=PP[$('#ppFmt').value],W=E.base.width,H=E.base.height,lm=f[0],P=i=>({x:lm[i].x*W,y:lm[i].y*H});
 let src=E.base;if($('#ppWhite').checked){try{const sm=await segment(E.base),m=refineMask(sm,W,H,maxDim()*.003),bg=mk(W,H),bx=bg.getContext('2d');bx.fillStyle='#fff';bx.fillRect(0,0,W,H);src=personOver(bg,m)}catch(e){toast('AI background unavailable — keeping original background')}}
 const chin=P(152),brow=P(10),ang=Math.atan2(P(263).y-P(33).y,P(263).x-P(33).x),faceH=Math.hypot(chin.x-brow.x,chin.y-brow.y),headH=faceH*1.42,crown={x:brow.x-(chin.x-brow.x)*.42,y:brow.y-(chin.y-brow.y)*.42};
 const ow=Math.round(spec.w/25.4*300),oh=Math.round(spec.h/25.4*300),scale=(oh*spec.head)/headH,cx=(chin.x+crown.x)/2,topMargin=(oh-oh*spec.head)*.42;
 const out=mk(ow,oh),x=out.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,ow,oh);x.translate(ow/2,topMargin);x.rotate(-ang);x.scale(scale,scale);x.translate(-cx,-crown.y);x.imageSmoothingQuality='high';x.drawImage(src,0,0);return{c:out,spec}}
$('#ppMake').onclick=async()=>{try{const r=await makeIdPhoto();if(!r)return;loadCanvas(r.c,'id-photo-'+$('#ppFmt').value);toast(`${r.spec.name} photo at 300 dpi (${r.c.width} × ${r.c.height})`)}catch(e){toast('ID photo failed: '+(e.message||e))}};
$('#ppSheet').onclick=async()=>{try{const r=await makeIdPhoto();if(!r)return;const S=mk(1800,1200),x=S.getContext('2d'),g=24;x.fillStyle='#fff';x.fillRect(0,0,S.width,S.height);const cols=Math.floor((S.width-g)/(r.c.width+g)),rows=Math.floor((S.height-g)/(r.c.height+g));
 const ox=(S.width-cols*(r.c.width+g)+g)/2,oy=(S.height-rows*(r.c.height+g)+g)/2;x.strokeStyle='#bbb';x.lineWidth=1;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const X=ox+i*(r.c.width+g),Y=oy+j*(r.c.height+g);x.drawImage(r.c,X,Y);x.strokeRect(X-.5,Y-.5,r.c.width+1,r.c.height+1)}
 const b=await new Promise(res=>S.toBlob(res,'image/jpeg',.95));await addShot(b,'image');loadCanvas(S,'id-print-sheet-4x6');toast(`4×6 in sheet with ${cols*rows} photos at 300 dpi — saved to Gallery`)}catch(e){toast('Sheet failed: '+(e.message||e))}};
/* enhance & upscale */
function upscale(f){if(!E.base)return;prep(false);const W=E.base.width*f,H=E.base.height*f;if(Math.max(W,H)>12000){toast('Result would exceed 12,000 px — try 2× or resize first');return}toast('Upscaling…',4000);
 setTimeout(()=>{let c=E.base;for(let s=2;s<=f;s*=2){const o=mk(c.width*2,c.height*2),x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,o.width,o.height);c=o}
  const d=+$('#upDet').value/100;c=processImage(c,{...DEF,sharpen:Math.round(70*d),clarity:Math.round(18*d),noise:Math.round(12*d)},null,null);setBase(c===E.base?cloneC(c):c,false);pushHist('Upscale '+f+'×');toast(`Upscaled to ${E.base.width} × ${E.base.height}`)},30)}
$('#upX2').onclick=()=>upscale(2);$('#upX4').onclick=()=>upscale(4);
