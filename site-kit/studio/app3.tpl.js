
{
/* ================= data ================= */
/*@SITES@*/
const S5=(cx,cy,R,r,n=5)=>{const p=[];for(let i=0;i<n*2;i++){const a=Math.PI/n*i-Math.PI/2,q=i%2?r:R;p.push((cx+q*Math.cos(a)).toFixed(1)+','+(cy+q*Math.sin(a)).toFixed(1))}return p.join(' ')};
const P=(d,f,x)=>({k:'path',d,f,...x}),C=(cx,cy,r,f,x)=>({k:'circle',cx,cy,r,f,...x}),E=(cx,cy,rx,ry,f,x)=>({k:'ellipse',cx,cy,rx,ry,f,...x}),
 R=(x,y,w,h,r,f,o)=>({k:'rect',gx:x,gy:y,gw:w,gh:h,gr:r,f,...o}),G=(pts,f,x)=>({k:'poly',pts,f,...x}),T=(t,x,y,fs,f,o)=>({k:'text',t,tx:x,ty:y,fs,fw:900,f,...o}),
 ST=(s,w,o)=>({s,w,cap:1,...o});
const STEAK="M-42,-4 C-44,-30 -12,-40 10,-32 C36,-24 46,-2 36,20 C26,40 -6,42 -26,32 C-40,25 -41,10 -42,-4Z";
const FLAME="M0,-48 C18,-25 35,-10 30,15 C26,38 10,48 0,48 C-10,48 -26,38 -30,15 C-34,-5 -18,-15 -10,-30 C-8,-15 -2,-10 0,-5 C4,-20 2,-35 0,-48Z";
const HEART="M0,40 C-40,10 -46,-24 -23,-35 C-10,-41 0,-31 0,-21 C0,-31 10,-41 23,-35 C46,-24 40,10 0,40Z";
const SHIELD="M0,-48 L40,-34 L40,0 C40,25 22,40 0,48 C-22,40 -40,25 -40,0 L-40,-34Z";
const DROP="M0,-48 C20,-20 34,0 34,16 C34,36 18,48 0,48 C-18,48 -34,36 -34,16 C-34,0 -20,-20 0,-48Z";
const PIN="M0,46 C-20,20 -30,6 -30,-12 C-30,-30 -16,-44 0,-44 C16,-44 30,-30 30,-12 C30,6 20,20 0,46Z";
const PIECE="M-30,-30 H-8 C-8,-42 8,-42 8,-30 H30 V-8 C42,-8 42,8 30,8 V30 H8 C8,18 -8,18 -8,30 H-30 V8 C-18,8 -18,-8 -30,-8 Z";
const CLOUD="M-30,30 C-44,30 -48,12 -36,6 C-36,-10 -18,-16 -8,-8 C0,-22 22,-20 26,-4 C40,-4 44,18 34,26 C32,29 28,30 24,30Z";
const CLOUD2="M-30,10 C-44,10 -48,-8 -36,-14 C-36,-30 -18,-36 -8,-28 C0,-42 22,-40 26,-24 C40,-24 44,-2 34,6 C32,9 28,10 24,10Z";
const spiralD=(cx,cy,R0,turns)=>{const N=Math.max(16,Math.round(turns*32)),a=[];for(let i=0;i<=N;i++){const t=i/N,g=t*turns*Math.PI*2,r=R0*t;a.push((i?'L':'M')+(cx+r*Math.cos(g)).toFixed(1)+','+(cy+r*Math.sin(g)).toFixed(1))}return a.join(' ')};
const SP=(cx,cy,R0,turns,role,w)=>P(spiralD(cx,cy,R0,turns),'none',{...ST(role,w),spiral:{cx,cy,R:R0,turns}});
const BY='#FACC15',BD='#1F1235';
const bee=(tx,ty,sc,helm)=>{const o={off:[tx,ty,sc]};const L=[E(-4,-20,13,18,'#FFFFFF',{o:.92,s:BD,w:2,er:-20,...o}),E(12,-19,11,15,'#FFFFFF',{o:.92,s:BD,w:2,er:22,...o}),G("-27,-4 -40,0 -27,4",BD,o),E(0,0,28,19,BY,o),P("M-7,-18 C-10,-6 -10,6 -7,18 M5,-18 C2,-6 2,6 5,18",'none',{...ST(BD,6),...o}),C(30,-2,11,BD,o),C(33,-5,2.6,'#FFFFFF',o),P("M34,-12 C36,-22 42,-26 47,-26",'none',{...ST(BD,3),...o})];if(helm)L.push(P("M18,-5 A12,12 0 0 1 42,-5 Z",'m',o),R(16,-7,28,4,2,'m',o));return L};
const finder=(x,y,a='m')=>[R(x,y,30,30,5,a),R(x+6,y+6,18,18,3,'l'),R(x+10,y+10,10,10,2,a)];
const keys=()=>{const o=[];for(let r=0;r<2;r++)for(let c=0;c<6;c++)o.push(R(-41+c*14,-18+r*13,10,9,2,'l'));return o};
function tireParts(){const pt=(r,a)=>[(r*Math.cos(a)).toFixed(1),(r*Math.sin(a)).toFixed(1)].join(',');let tread='';
 for(let k=0;k<28;k++){const a=k/28*Math.PI*2,w=.085;tread+=`M${pt(41,a-w)} L${pt(48.5,a-w*.8)} L${pt(48.5,a+w*.8)} L${pt(41,a+w)}Z `}
 const L=[C(0,0,46,'#1F2937',{name:'Tire'}),P(tread,'#0B1220',{name:'Tread'}),C(0,0,40,'none',{s:'#374151',w:2.5,name:'Sidewall'}),C(0,0,35,'none',{s:'#4B5563',w:1.5,name:'Sidewall line'}),
  C(0,0,30,'#CBD5E1',{s:'#94A3B8',w:2,name:'Rim'}),C(0,0,25,'#334155',{name:'Wheel well'})];
 for(let k=0;k<5;k++){const a=(k*72-90)*Math.PI/180,q=(r,d)=>{const x=r*Math.cos(a)-d*Math.sin(a),y=r*Math.sin(a)+d*Math.cos(a);return x.toFixed(1)+','+y.toFixed(1)};L.push(G([q(8,-4.5),q(26,-8),q(26,8),q(8,4.5)].join(' '),'#E2E8F0',{s:'#94A3B8',w:1,name:'Spoke '+(k+1)}))}
 L.push(C(0,0,10,'#E2E8F0',{s:'#94A3B8',w:1.5,name:'Hub'}));
 for(let k=0;k<5;k++){const a=(k*72-54)*Math.PI/180;L.push(C(+(6*Math.cos(a)).toFixed(1),+(6*Math.sin(a)).toFixed(1),1.7,'#64748B',{name:'Lug nut '+(k+1)}))}
 L.push(C(0,0,3,'#EA580C',{name:'Center cap'}));return L}
function wheelParts(v){const pol=(r,a)=>(r*Math.cos(a)).toFixed(2)+','+(r*Math.sin(a)).toFixed(2);let tread='';
 for(let k=0;k<28;k++){const a=k/28*Math.PI*2,w=.085;tread+=`M${pol(41,a-w)} L${pol(48.5,a-w*.8)} L${pol(48.5,a+w*.8)} L${pol(41,a+w)}Z `}
 const sp=(a,Ri,Ro,hi,ho,k,t=0)=>{const m=(Ri+Ro)/2;return `M${pol(Ri,a-hi)} Q${pol(m,a-(hi+ho)/2*k+t*.5)} ${pol(Ro,a-ho+t)} A${Ro},${Ro} 0 0 1 ${pol(Ro,a+ho+t)} Q${pol(m,a+(hi+ho)/2*k+t*.5)} ${pol(Ri,a+hi)} A${Ri},${Ri} 0 0 0 ${pol(Ri,a-hi)}Z`};
 const D=Math.PI/180,L=[C(0,0,46,'#1F2937',{name:'Tire'}),P(tread,'#0B1220',{name:'Tread'}),C(0,0,40,'none',{s:'#374151',w:2.5,name:'Sidewall'}),C(0,0,35.5,'none',{s:'#4B5563',w:1.2,name:'Sidewall line'}),
  C(0,0,31,'#CBD5E1',{s:'#94A3B8',w:1.6,name:'Rim'}),C(0,0,28,'#1E293B',{name:'Wheel well'})];
 const add=(d,f,st,nm)=>L.push(P(d,f,{s:st,w:.8,name:nm}));
 if(v===0){for(let k=0;k<5;k++)add(sp((k*72-90)*D,9,28,.28,.40,.78),'#E2E8F0','#94A3B8','Curved spoke '+(k+1))}
 if(v===1){for(let k=0;k<5;k++){const a=(k*72-90)*D;add(sp(a-.16,9.5,28,.07,.15,.7),'#E2E8F0','#94A3B8','Split spoke '+(k+1)+'a');add(sp(a+.16,9.5,28,.07,.15,.7),'#E2E8F0','#94A3B8','Split spoke '+(k+1)+'b')}}
 if(v===2){for(let k=0;k<10;k++)add(sp((k*36-90)*D,9,28,.11,.19,.9,.5),'#D1D5DB','#6B7280','Turbine spoke '+(k+1))}
 if(v===3){for(let k=0;k<6;k++)add(sp((k*60-90)*D,10,28,.30,.40,.62),'#E2E8F0','#94A3B8','Petal spoke '+(k+1))}
 if(v===4){L.push(C(0,0,28,'#E2E8F0',{s:'#94A3B8',w:.8,name:'Wheel face'}));for(let k=0;k<5;k++)add(sp((k*72-54)*D,13,25.5,.32,.44,1.25),'#1E293B',null,'Window '+(k+1));L.push(C(0,0,28.6,'none',{s:'#F8FAFC',w:1.2,name:'Polished lip'}))}
 L.push(C(0,0,10,'#E2E8F0',{s:'#94A3B8',w:1.5,name:'Hub'}));const n=v===3?6:5;
 for(let k=0;k<n;k++){const a=(k*360/n-90+180/n)*D;L.push(C(+(6*Math.cos(a)).toFixed(1),+(6*Math.sin(a)).toFixed(1),1.6,'#64748B',{name:'Lug nut '+(k+1)}))}
 L.push(C(0,0,3,'a',{name:'Center cap'}));return L}
const BUB="M-40,-30 H40 A8,8 0 0 1 48,-22 V14 A8,8 0 0 1 40,22 H-6 L-24,38 V22 H-40 A8,8 0 0 1 -48,14 V-22 A8,8 0 0 1 -40,-30Z";
const RAYS="M0,-30 V-44 M0,30 V44 M-30,0 H-44 M30,0 H44 M21,-21 L31,-31 M-21,21 L-31,31 M21,21 L31,31 M-21,-21 L-31,-31";
const MOON="M14,-42 A44,44 0 1 0 42,24 A34,34 0 0 1 14,-42Z";
const BOOK="M-46,-30 C-30,-36 -12,-36 0,-28 C12,-36 30,-36 46,-30 V32 C30,26 12,26 0,34 C-12,26 -30,26 -46,32Z";
/*@MOT@*/
const W='#FFFFFF';
function roles(sch,p){const[Pc,Ac,Dc]=p;return({onP:{m:W,a:Ac,l:Pc,d:Dc},onL:{m:Pc,a:Ac,l:W,d:Dc},onD:{m:Ac,a:W,l:Dc,d:Pc},onA:{m:W,a:Pc,l:Ac,d:Dc},onG:{m:W,a:Dc,l:Pc,d:Dc}})[sch]||{m:Pc,a:Ac,l:W,d:Dc}}
const res=(v,map)=>v==null?null:v==='none'?'none':v[0]==='#'?v:(map[v]||v);
function place(site,mi,cx,cy,size,sch,opt={}){
 const p=site.pal,map=roles(sch,p);
 const ids={},out=MOT[site.id][mi]().map((q,j)=>{
  const e={...q,x:cx,y:cy,sc:size/100,z:1,sx:1,sy:1,rot:0,orot:(opt.rot||0)+(q.or||0),name:site.mn[mi]+' · '+(q.name||'part '+(j+1))};
  delete e.or;
  e.f=res(q.f,map);e.s=res(q.s,map);e.w=q.w||0;e.o=q.o||1;
  if(sch==='line'&&q.f!=='none'){e.f='none';e.s=q.f==='a'?p[1]:p[0];e.w=4}
  if(sch==='line'&&q.k==='text'){e.f=p[0];e.s=null;e.w=0}
  if(sch==='line'&&q.f==='none'){e.s=q.s==='a'?p[1]:p[0]}
  if(sch==='ghost'){e.f=e.f==='none'?'none':W;e.s=e.s?W:null;e.o*=.16}
  if(sch==='shadow'){e.f=e.f==='none'?'none':p[2];e.s=e.s?p[2]:null;e.o*=.24}
  e.uid=newId();if(q.id)ids[q.id]=e.uid;delete e.id;
  return e});
 out.forEach((e,j)=>{if(e.mk){if(ids[e.mk])e.maskTo=ids[e.mk];delete e.mk}});
 return out}
function newId(){return 'u'+Math.random().toString(36).slice(2,9)}
const base=(o)=>({x:256,y:256,sc:5.12,z:1,sx:1,sy:1,rot:0,orot:0,s:null,w:0,o:1,...o});
const BG=(f,g2,r=0,shape='rect',st=null,sw=0)=>base({gd:g2?{t:'linear',a:45,st:[{o:0,c:f},{o:1,c:g2}]}:undefined,k:'rect',gx:-50+(sw?sw/10:0),gy:-50+(sw?sw/10:0),gw:100-(sw?sw/5:0),gh:100-(sw?sw/5:0),gr:0,f,s:st,w:sw/5.12,name:'Background'});
const CIRC=(cx,cy,r,f,st,sw,o=1)=>base({k:'circle',cx:0,cy:0,r:50,x:cx,y:cy,sc:r/50,f,s:st||null,w:sw?sw/(r/50):0,o,name:'Circle'});
const RING=(cx,cy,r,col,w)=>base({k:'circle',cx:0,cy:0,r:50,x:cx,y:cy,sc:r/50,f:'none',s:col,w:w/(r/50),name:'Ring'});
const TXT=(t,cx,cy,fs,f)=>base({k:'text',t,tx:0,ty:Math.round(fs*.36),fs,fw:900,x:cx,y:cy,sc:1,f,name:'Letters'});
function tpl(site,i){
 const[Pc,Ac,Dc,Lc]=site.pal,els=[],bg=(...a)=>els.push(BG(...a)),pl=(mi,cx,cy,sz,sch,o)=>els.push(...place(site,mi,cx,cy,sz,sch,o)),mono=site.mono,mf=mono.length>1?1:1.35;
 switch(i){
  case 0:bg(Pc);pl(0,256,256,300,'onP');break;
  case 1:bg(Pc,Ac);pl(0,256,256,300,'onG');break;
  case 2:bg(Pc);els.push(CIRC(256,256,208,Dc,null,0,.35));pl(1,256,256,270,'onP');break;
  case 3:bg(W,null,22,'rect',Lc,6);pl(0,256,256,300,'onL');break;
  case 4:bg(Dc,null,30);pl(0,256,256,300,'onD');break;
  case 5:bg(Ac);pl(2,256,256,300,'onA');break;
  case 6:bg(Pc);els.push(TXT(mono,256,226,150*mf,W));pl(0,256,380,130,'onP');break;
  case 7:bg(Lc);pl(0,232,232,270,'onL');els.push(CIRC(378,378,70,Pc,W,8));pl(1,378,378,92,'onP');break;
  case 8:bg(W,null,0,'rect',Pc,16);pl(1,256,256,250,'onL');break;
  case 9:bg(W);pl(0,256,256,300,'line');break;
  case 10:bg(Pc,null,0);els.push(base({k:'poly',pts:'50,-14 50,50 -14,50',f:Ac,o:.9,name:'Corner'}));pl(0,256,256,300,'onP');break;
  case 11:bg(Dc,Pc);pl(2,256,256,300,'onD');break;
  case 12:bg(Lc);els.push(RING(256,256,206,Pc,12));pl(0,256,256,230,'onL');break;
  case 13:bg(Ac,null,30);pl(1,256,256,290,'onA');break;
  case 14:bg(Pc);pl(0,270,274,300,'shadow');pl(0,256,256,300,'onP');break;
  case 15:bg(Pc);pl(2,256,256,470,'ghost');els.push(TXT(mono,256,256,170*mf,W));break;
  case 16:bg(Dc);for(let r=0;r<4;r++)for(let c=0;c<4;c++)els.push(CIRC(96+c*107,96+r*107,7,Ac,null,0,.4));pl(0,256,256,280,'onD');break;
  case 17:bg(Pc,Dc);pl(1,256,256,300,'onP',{rot:-12});break;
  case 18:bg(W);pl(0,172,256,185,'onL');pl(2,352,256,160,'onL');break;
  case 19:bg(Lc);pl(2,256,256,230,'onL');break;
 }
 return els}

/* ================= rendering ================= */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const n2=v=>Math.round(v*100)/100;
function shape(e,fill){
 const a=` fill="${fill}"${e.s&&e.w?` stroke="${e.s}" stroke-width="${n2(e.w)}" stroke-linejoin="round"${e.cap?' stroke-linecap="round"':''}`:''}${e.dash?` stroke-dasharray="${e.dash}"`:''}${e.o!=null&&e.o!==1?` opacity="${n2(e.o)}"`:''}`;
 switch(e.k){
  case 'circle':return `<circle cx="${e.cx}" cy="${e.cy}" r="${e.r}"${a}/>`;
  case 'ellipse':return `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}"${e.er?` transform="rotate(${e.er} ${e.cx} ${e.cy})"`:''}${a}/>`;
  case 'rect':{const r=Math.min(e.gr||0,e.gw/2,e.gh/2);if(e.sq&&r&&e.sq.some(Boolean))return `<path d="${rectPath(e.gx,e.gy,e.gw,e.gh,r,e.sq)}"${a}/>`;return `<rect x="${n2(e.gx)}" y="${n2(e.gy)}" width="${n2(e.gw)}" height="${n2(e.gh)}" rx="${n2(r)}"${a}/>`}
  case 'poly':return `<polygon points="${e.pts}"${a}/>`;
  case 'text':return `<text x="${e.tx}" y="${e.ty}" text-anchor="middle" font-family="${esc(e.ff||'Arial Black,Arial,Helvetica,sans-serif')}" font-size="${e.fs}" font-weight="${e.fw||900}"${a}>${esc(e.t)}</text>`;
  case 'img':return `<image href="${IMG[e.href]||e.href}" x="${e.gx}" y="${e.gy}" width="${e.gw}" height="${e.gh}" preserveAspectRatio="xMidYMid meet"${e.o!=null&&e.o!==1?` opacity="${n2(e.o)}"`:''}/>`;
  default:{if(e.capR!=null&&e.s&&e.w&&e.f==='none'){const m=/^\s*M\s*(-?[\d.]+)[ ,]+(-?[\d.]+)\s*L\s*(-?[\d.]+)[ ,]+(-?[\d.]+)\s*$/i.exec(e.d||'');if(m){const[x1,y1,x2,y2]=m.slice(1).map(Number),L=Math.hypot(x2-x1,y2-y1),w=e.w,ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI,rr=Math.max(0,Math.min(1,e.capR/100))*w/2;return `<rect x="${n2(-L/2-w/2)}" y="${n2(-w/2)}" width="${n2(L+w)}" height="${n2(w)}" rx="${n2(rr)}" transform="translate(${n2((x1+x2)/2)} ${n2((y1+y2)/2)}) rotate(${n2(ang)})" fill="${e.s}"${e.o!=null&&e.o!==1?` opacity="${n2(e.o)}"`:''}/>`}}return `<path d="${e.d}"${a}/>`}}}
function gradOf(e){return e.gd||(e.g2?{t:'linear',a:45,st:[{o:0,c:e.f},{o:1,c:e.g2}]}:null)}
function gradDef(id,g){const st=[...g.st].sort((a,b)=>a.o-b.o).map(q=>`<stop offset="${n2(q.o)}" stop-color="${q.c}"/>`).join('');
 if(g.t==='radial')return `<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.6">${st}</radialGradient>`;
 const r=(g.a||0)*Math.PI/180,c=Math.cos(r)/2,s2=Math.sin(r)/2;return `<linearGradient id="${id}" x1="${n2(.5-c)}" y1="${n2(.5-s2)}" x2="${n2(.5+c)}" y2="${n2(.5+s2)}">${st}</linearGradient>`}
function rectPath(x,y,w,h,r,sq){const t=[0,1,2,3].map(k=>sq[k]?0:r),[a,b,c,d]=t,A=(q,X,Y)=>q?`A${q} ${q} 0 0 1 ${n2(X)} ${n2(Y)}`:'';
 return `M${n2(x+a)} ${n2(y)} H${n2(x+w-b)} ${A(b,x+w,y+b)} V${n2(y+h-c)} ${A(c,x+w-c,y+h)} H${n2(x+d)} ${A(d,x,y+h-d)} V${n2(y+a)} ${A(a,x+a,y)} Z`}
function elSvg(e,i,uid,noId){
 const c=e.c||[0,0],off=e.off||[0,0,1];
 const fill=gradOf(e)&&e.f!=='none'?`url(#${uid}g${i})`:e.f;
 const mid=(e.rot||e.sx!==1||e.sy!==1||(e.z||1)!==1)?` transform="translate(${n2(c[0])} ${n2(c[1])}) rotate(${n2(e.rot)}) scale(${n2(e.sx*(e.z||1))} ${n2(e.sy*(e.z||1))}) translate(${n2(-c[0])} ${n2(-c[1])})"`:'';
 const inn=(e.orot||off[0]||off[1]||off[2]!==1||e.pr)?` transform="rotate(${e.orot||0}) translate(${off[0]} ${off[1]}) rotate(${e.pr||0}) scale(${off[2]})"`:'';
 return `<g${noId?'':` data-i="${i}"`} transform="translate(${n2(e.x)} ${n2(e.y)}) scale(${n2(e.sc)})"><g${mid}><g${inn}>${e.k==='raw'?rawSvg(e,uid+'_'+i+'_'):shape(e,fill)}</g></g></g>`}
function iconSvg(els,uid,size){
 const byId={};els.forEach(e=>{if(e.uid)byId[e.uid]=e});
 const mk=els.map((e,i)=>{const t=e.maskOn&&e.maskTo&&byId[e.maskTo];if(!t||t===e)return '';const w={...t,g2:undefined,gd:undefined,o:1,f:t.f==='none'?'none':'#FFFFFF',s:t.f==='none'?'#FFFFFF':null,dash:undefined,maskOn:false};
  return `<mask id="${uid}m${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">${elSvg(w,-1,uid+'mk',true)}</mask>`}).join('');
 const defs=mk+els.map((e,i)=>{const g=gradOf(e);return g&&e.f!=='none'?gradDef(uid+'g'+i,g):''}).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"${size?` width="${size}" height="${size}"`:''}>${defs?`<defs>${defs}</defs>`:''}${els.map((e,i)=>e.maskOn&&e.maskTo&&byId[e.maskTo]&&byId[e.maskTo]!==e?`<g mask="url(#${uid}m${i})">${elSvg(e,i,uid)}</g>`:elSvg(e,i,uid)).join('')}</svg>`}

/* ================= state ================= */
const KEY='ep-icon-studio-v1';
let ST0={edits:{},finals:{}};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.edits)ST0=s}catch(e){}
Object.values(ST0.edits||{}).forEach(els=>{const b=els&&els[0];if(b&&b.name==='Background'){if(b.k==='circle'){b.k='rect';b.gx=-50;b.gy=-50;b.gw=100;b.gh=100;delete b.cx;delete b.cy;delete b.r}if(b.k==='rect')b.gr=0}});
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(ST0))}catch(e){toast('Could not save in this browser — use Export project to keep your work.')}};
const gen={};

/* ===== the 20-icon picker that lives on each app's Developer page (Site Kit iconkit) ===== */
const KITLIB=(()=>{
const MARKS = {
  ultimavpn: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  "curbside-sf": '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><path d="M10 13V7h2.5a2 2 0 0 1 0 4H10"/>',
  larder: '<path d="M8 3h8v3H8z"/><path d="M7 6h10a1 1 0 0 1 1 1v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7a1 1 0 0 1 1-1z"/><path d="M6 11h12"/>',
  "ultima-map": '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
  "sleep-clinic": '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  "lark-voice-studio": '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  dayform: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  "bigscreen-relay": '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 21h8M12 16v5"/>',
  "all-zoom": '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8M10.5 8v5M8 10.5h5"/>',
  "nib-vector": '<path d="M12 3l6 8-6 10-6-10z"/><circle cx="12" cy="12" r="1.6"/><path d="M12 3v7.4"/>',
  "tactus-metronome": '<path d="M7 21L10 3h4l3 18z"/><path d="M12 16l5-9M8 17h8"/>',
  sizewise: '<path d="M3 16L16 3l5 5L8 21z"/><path d="M7 12l2 2M10 9l2 2M13 6l2 2"/>',
  "volume-mixer": '<path d="M6 4v16M12 4v16M18 4v16"/><rect x="4" y="13" width="4" height="3" rx="1"/><rect x="10" y="7" width="4" height="3" rx="1"/><rect x="16" y="11" width="4" height="3" rx="1"/>',
  omniwire: '<circle cx="5" cy="12" r="2.2"/><circle cx="19" cy="5.5" r="2.2"/><circle cx="19" cy="18.5" r="2.2"/><path d="M7 11l10-4.5M7 13l10 4.5M19 7.7v8.6"/>',
  safelight: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  omnicalc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15h.01M8.5 18h.01M12 18h.01M15.5 18h.01"/>',
  evergreen: '<path d="M12 3l6 8h-3l4 6H5l4-6H6z"/><path d="M12 17v4"/>',
  harbor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 13a7 7 0 0 0 14 0M8 10h8"/>',
  lumina: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
};
const FALLBACK = '<path d="M12 3l2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6z"/>';

// --- color helpers -------------------------------------------------------
const hex = (h) => { h = String(h || "#4f46e5").replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toHex = (r) => "#" + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
const hue = (h, deg) => {
  let [r, g, b] = hex(h).map((v) => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let H = 0, S = 0; const L = (mx + mn) / 2; const d = mx - mn;
  if (d) { S = L > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); H = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; H /= 6; }
  H = (H + deg / 360 + 1) % 1; const f = (n) => { const k = (n + H * 12) % 12; const a = S * Math.min(L, 1 - L); return L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return toHex([f(0), f(8), f(4)].map((v) => v * 255));
};
const lum = (h) => { const [r, g, b] = hex(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
// Accent for dark backgrounds: the brand color, lifted when the brand color itself is near-black.
const accent = (c) => (lum(c) < 0.03 ? (Math.abs(hex(c)[0] - hex(c)[2]) < 8 && Math.abs(hex(c)[1] - hex(c)[2]) < 8 ? "#9aa4b2" : mix(c, "#ffffff", 0.55)) : c);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Symbol placed at (cx,cy) with size px; sw = stroke width in grid units.
const mark = (m, cx, cy, size, color, sw = 1.8, extra = "") => {
  const s = size / 24;
  return `<g transform="translate(${cx - size / 2} ${cy - size / 2}) scale(${s})" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${extra}>${m}</g>`;
};
const FONT = `font-family="'Helvetica Neue',Helvetica,Arial,sans-serif"`;
// Text centered on (x, y) without relying on dominant-baseline, which some renderers ignore.
const text = (t, x, y, size, color, weight = 800, ls = -0.02) => `<text x="${x}" y="${Math.round(y + size * 0.355)}" ${FONT} font-size="${size}" font-weight="${weight}" letter-spacing="${ls * size}" fill="${color}" text-anchor="middle">${esc(t)}</text>`;

// 20 designs. Each returns the inside of a 1024×1024 SVG.
const DESIGNS = [
  ["Solid", (o) => `<rect width="1024" height="1024" fill="${o.c}"/>${mark(o.m, 512, 512, 600, "#fff")}`],
  ["Gradient", (o) => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(o.c, "#fff", 0.25)}"/><stop offset="1" stop-color="${mix(o.c, "#000", 0.35)}"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#g)"/>${mark(o.m, 512, 512, 600, "#fff")}`],
  ["Paper", (o) => `<rect width="1024" height="1024" fill="#ffffff"/>${mark(o.m, 512, 512, 620, o.c)}`],
  ["Night", (o) => `<rect width="1024" height="1024" fill="#0f1115"/>${mark(o.m, 512, 512, 600, mix(accent(o.c), "#fff", 0.25))}`],
  ["Badge", (o) => `<rect width="1024" height="1024" fill="#ffffff"/><circle cx="512" cy="512" r="380" fill="${o.c}"/>${mark(o.m, 512, 512, 440, "#fff")}`],
  ["Ring", (o) => `<rect width="1024" height="1024" fill="${o.c}"/><circle cx="512" cy="512" r="360" fill="none" stroke="#fff" stroke-width="28"/>${mark(o.m, 512, 512, 400, "#fff")}`],
  ["Tint", (o) => `<rect width="1024" height="1024" fill="${mix(o.c, "#fff", 0.86)}"/>${mark(o.m, 512, 512, 600, o.c)}`],
  ["Monogram", (o) => `<rect width="1024" height="1024" fill="${o.c}"/>${text(o.s, 512, 530, o.s.length > 1 ? 440 : 560, "#fff")}`],
  ["Monogram light", (o) => `<rect width="1024" height="1024" fill="#ffffff"/>${text(o.s, 512, 530, o.s.length > 1 ? 440 : 560, o.c)}`],
  ["Monogram night", (o) => `<rect width="1024" height="1024" fill="#0f1115"/>${text(o.s, 512, 490, o.s.length > 1 ? 400 : 500, "#fff")}<rect x="352" y="760" width="320" height="34" rx="17" fill="${accent(o.c)}"/>`],
  ["Split", (o) => `<rect width="1024" height="1024" fill="${o.c}"/><path d="M1024 0V1024H0z" fill="${mix(o.c, "#000", 0.28)}"/>${mark(o.m, 512, 512, 580, "#fff")}`],
  ["Accent dot", (o) => `<rect width="1024" height="1024" fill="#ffffff"/>${mark(o.m, 490, 534, 560, "#14161c")}<circle cx="790" cy="236" r="78" fill="${lum(o.c) < 0.03 ? "#ff5a4f" : o.c}"/>`],
  ["Tile", (o) => `<rect width="1024" height="1024" fill="#f2f3f5"/><rect x="172" y="172" width="680" height="680" rx="0" fill="${o.c}"/>${mark(o.m, 512, 512, 430, "#fff")}`],
  ["Band", (o) => `<rect width="1024" height="1024" fill="${o.c}"/><rect y="312" width="1024" height="400" fill="${mix(o.c, "#fff", 0.18)}"/>${mark(o.m, 512, 512, 520, "#fff")}`],
  ["Letter ring", (o) => `<rect width="1024" height="1024" fill="${o.c}"/><circle cx="512" cy="512" r="340" fill="none" stroke="#fff" stroke-width="26"/>${text(o.s[0], 512, 528, 400, "#fff")}`],
  ["Duotone", (o) => `<rect width="1024" height="1024" fill="${o.c}"/>${mark(o.m, 548, 548, 600, mix(o.c, "#000", 0.4), 2.2)}${mark(o.m, 512, 512, 600, "#fff", 1.8)}`],
  ["Sunset", (o) => `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hue(lum(o.c) < 0.03 ? mix(accent(o.c), "#000", 0.2) : o.c, 40)}"/><stop offset="1" stop-color="${hue(lum(o.c) < 0.03 ? mix(accent(o.c), "#000", 0.55) : o.c, -30)}"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#g)"/>${mark(o.m, 512, 512, 600, "#fff")}`],
  ["Glow", (o) => `<defs><radialGradient id="g" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="${mix(accent(o.c), "#000", 0.55)}"/><stop offset="1" stop-color="#07080b"/></radialGradient><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter></defs><rect width="1024" height="1024" fill="url(#g)"/>${mark(o.m, 512, 512, 600, mix(accent(o.c), "#fff", 0.35), 2.4, ' filter="url(#b)" opacity=".9"')}${mark(o.m, 512, 512, 600, "#fff", 1.6)}`],
  ["Mark + name", (o) => { const n = o.n && o.n.length <= 18 ? o.n : o.s; const fs = Math.min(120, Math.floor(1500 / Math.max(4, n.length))); return `<rect width="1024" height="1024" fill="${o.c}"/>${mark(o.m, 512, 420, 440, "#fff")}${text(n, 512, 800, fs, "#fff", 700, n.length > 3 ? 0.02 : 0.12)}`; }],
  ["Line art", (o) => `<rect width="1024" height="1024" fill="#fbf7ef"/>${mark(o.m, 512, 512, 640, "#1b1b1b", 1.2)}`],
];

const iconSvg = (i, o, px = 1024) => `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 1024 1024">${DESIGNS[i][1](o)}</svg>`;
return {DESIGNS,MARKS,FALLBACK}})();
const JOURNAL_SET=[],KITSETS={};
/*@SETS@*/
const KITCFG={};
const NAMED={white:'#ffffff',black:'#000000',red:'#ff0000',blue:'#0000ff',green:'#008000',gray:'#808080',grey:'#808080',yellow:'#ffff00',orange:'#ffa500',purple:'#800080',navy:'#000080',silver:'#c0c0c0'};
function normCols(t){return t.replace(/#([0-9a-f])([0-9a-f])([0-9a-f])(?![0-9a-f])/gi,(m,a,b,c)=>'#'+a+a+b+b+c+c).replace(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)[^)]*\)/gi,(m,r,g,b)=>'#'+[r,g,b].map(v=>(+v).toString(16).padStart(2,'0')).join('')).replace(/((?:fill|stroke|stop-color|color)\s*[=:]\s*"?)([a-z]+)\b/gi,(m,p,n)=>NAMED[n.toLowerCase()]?p+NAMED[n.toLowerCase()]:m)}
function svgEls(full,label){const doc=new DOMParser().parseFromString(normCols(full),'image/svg+xml').documentElement,vb=+((doc.getAttribute('viewBox')||'0 0 1024 1024').split(/\s+/)[2])||1024,defs={},out=[];
 [...doc.children].forEach(ch=>{if(ch.tagName==='defs')[...ch.children].forEach(d=>defs[d.id]=d.outerHTML)});
 [...doc.children].forEach(ch=>{if(ch.tagName==='defs')return;const h=ch.outerHTML.replace(/ xmlns="[^"]*"/g,'');const refs=[...new Set([...h.matchAll(/url\(#([^)]+)\)/g)].map(m=>m[1]))];const dd=refs.map(id=>defs[id]||'').join('');const tg=ch.tagName,full2=tg==='rect'&&!ch.getAttribute('x')&&+ch.getAttribute('width')===vb;
  out.push({k:'raw',vb,svg:(dd?`<defs>${dd}</defs>`:'')+h,x:256,y:256,sc:5.12,z:1,sx:1,sy:1,rot:0,orot:0,f:'none',s:null,w:0,o:1,name:full2?'Background':tg==='g'?'Group':tg==='text'?'Letters':tg==='circle'?'Circle':tg==='rect'?'Panel':tg==='line'?'Line':'Shape'})});return out}
function kitIcon(site,i){const k=KITCFG[site.id];if(!k)return null;const[key,name,seal,c]=k,o={c,s:(seal||name||'A').slice(0,2).toUpperCase(),n:name,m:KITLIB.MARKS[key]||KITLIB.FALLBACK};
 const inner=KITLIB.DESIGNS[i][1](o).replace(/#fff(?![0-9a-f])/gi,'#ffffff').replace(/#000(?![0-9a-f])/gi,'#000000');
 const doc=new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${inner}</svg>`,'image/svg+xml').documentElement,defs={},out=[];
 [...doc.children].forEach(ch=>{if(ch.tagName==='defs'){[...ch.children].forEach(d=>defs[d.id]=d.outerHTML)};});
 [...doc.children].forEach((ch,j)=>{if(ch.tagName==='defs')return;let h=ch.outerHTML.replace(/ xmlns="[^"]*"/g,'');const refs=[...h.matchAll(/url\(#([^)]+)\)/g)].map(m=>m[1]);const dd=[...new Set(refs)].map(id=>defs[id]||'').join('');
  const tg=ch.tagName,full=tg==='rect'&&!ch.getAttribute('x')&&ch.getAttribute('width')==='1024'&&ch.getAttribute('height')==='1024';
  out.push({k:'raw',svg:(dd?`<defs>${dd}</defs>`:'')+h,x:256,y:256,sc:5.12,z:1,sx:1,sy:1,rot:0,orot:0,f:'none',s:null,w:0,o:1,name:full?'Background':tg==='g'?'Symbol':tg==='text'?'Letters':tg==='circle'?'Circle':tg==='rect'?'Panel':'Shape'})});
 out.forEach(e=>e.kit=KITLIB.DESIGNS[i][0]);return out}
function rawSvg(e,pre){const op=e.o!=null&&e.o!==1?` opacity="${n2(e.o)}"`:'';return `<g transform="translate(-50 -50) scale(${n2(100/(e.vb||1024))})"${op}>${e.svg.replace(/id="([^"]+)"/g,`id="${pre}$1"`).replace(/url\(#([^)]+)\)/g,`url(#${pre}$1)`)}</g>`}
const EXTRA={};
const IMG={};
const vEl=f=>[{k:'img',href:'vault2/'+f,gx:-50,gy:-50,gw:100,gh:100,x:256,y:256,sc:5.12,z:1,sx:1,sy:1,rot:0,orot:0,f:'none',s:null,w:0,o:1,name:'Icon from the app’s vault'}];
const FC=100,LV=101;
const lEl=f=>[{k:'img',href:f,gx:-50,gy:-50,gw:100,gh:100,x:256,y:256,sc:5.12,z:1,sx:1,sy:1,rot:0,orot:0,f:'none',s:null,w:0,o:1,name:'Icon from the live website'}];
function recolorPal(els,from,to){const m={};from.forEach((c,k)=>m[c.toLowerCase()]=to[k]);const sw=v=>v&&v[0]==='#'&&m[v.toLowerCase().slice(0,7)]||v;return els.map(e0=>{const e=JSON.parse(JSON.stringify(e0));e.f=sw(e.f);e.s=sw(e.s);if(e.g2)e.g2=sw(e.g2);if(e.gd)e.gd.st.forEach(q=>q.c=sw(q.c));return e})}
const fsrcOf=s=>{const f=ST0.finals[s.id];if(f==null)return null;if(f<20)return f;if(f===FC){const v=(ST0.fsrc||{})[s.id];return v!=null&&v<20?v:null}return null};
const iconsOf=si=>{const s=SITES[si];if(!gen[s.id]){const a=Array.from({length:20},(_,i)=>tpl(s,i));for(let i=0;i<20;i++)a.push(s.sp?tpl({...s,pal:s.sp},i):null);const VL=[],nm=f=>f.replace(/\.[a-z]+$/,'');
  s.vault.filter(f=>/-header\./.test(f)).forEach(f=>VL.push({name:'Header logo (as shown on the site)',file:'header-logo',els:vEl(f)}));
  s.vault.filter(f=>/-app\./.test(f)).forEach(f=>VL.push({name:'Earlier site icon (before the latest updates)',file:'earlier-site-icon',els:vEl(f)}));
  s.vault.filter(f=>/-logo-/.test(f)).forEach(f=>{const t=nm(f).split('-logo-')[1].replace(/^\d+-/,'').replace(/-/g,' ');VL.push({name:'Developer page logo · '+t,file:'logo-'+nm(f).split('-logo-')[1],els:vEl(f)})});
  (SVGSETS[s.id]||[]).forEach(([n,sv],k)=>VL.push({name:'Developer page icon '+(k+1)+' · '+n,file:'developer-icon-'+(k+1),els:typeof sv==='string'?svgEls(sv):sv.map(e=>({...JSON.parse(JSON.stringify(e)),uid:newId()}))}));
  if(KITCFG[s.id])for(let k=0;k<20;k++)VL.push({name:'Developer page kit icon '+(k+1)+' · '+KITLIB.DESIGNS[k][0],file:'kit-icon-'+(k+1),els:kitIcon(s,k)});
  s.vlist=VL.slice(0,50);s.vlist.forEach(v=>a.push(v.els));(REQ[s.id]||[]).forEach(([n,els],k)=>a[90+k]=els.map(e=>({...JSON.parse(JSON.stringify(e)),uid:newId()})));if(s.live)a[LV]=lEl(s.live);gen[s.id]=a}const out=gen[s.id].map((els,i)=>els&&(ST0.edits[s.id+':'+i]||els));const b=fsrcOf(s);if(s.sp&&b!=null&&out[b])out[FC]=ST0.edits[s.id+':'+FC]||recolorPal(out[b],s.pal,s.sp);return out};
const idxOf=si=>iconsOf(si).map((e,i)=>e?i:-1).filter(i=>i>=0);
const secOf=i=>i===LV?0:i===FC?0:i<20?0:i<40?1:i<90?2:3;
const labelOf=(si,i)=>i===LV?'Live site icon (on the website now)':i===FC?'Chosen icon '+(fsrcOf(SITES[si])+1)+' · website colors':i<20?'Icon '+(i+1):i<40?'Site colors '+(i-19):i>=90?((REQ[SITES[si].id]||[])[i-90]||['Made for you '+(i-89)])[0]:(iconsOf(si),SITES[si].vlist[i-40].name);
const fileOf=(si,i)=>{const s=SITES[si];return i===LV?`${s.slug}-live-site-icon`:i===FC?`${s.slug}-chosen-icon-${fsrcOf(s)+1}-site-colors`:i<20?`${s.slug}-icon-${i+1}`:i<40?`${s.slug}-site-colours-${i-19}`:i>=90?`${s.slug}-made-for-you-${i-89}`:(()=>{iconsOf(si);return `${s.slug}-${s.vlist[i-40].file}`})()};
(async()=>{const all=[...new Set(SITES.flatMap(s=>s.vault.map(n=>'vault2/'+n).concat(s.live?[s.live]:[])))];await Promise.all(all.map(async n=>{try{const b=await (await fetch(n)).blob();IMG[n]=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}catch(e){}}));try{renderSites();renderGrid()}catch(e){}})();
let cur=0;
const $=s=>document.querySelector(s);
function toast(t,ms=2600){const el=$('#toast');el.textContent=t;el.classList.remove('hide');clearTimeout(toast.t);if(ms)toast.t=setTimeout(()=>el.classList.add('hide'),ms)}

/* ================= main screen ================= */
function renderSites(){
 $('#sites').innerHTML=SITES.map((s,i)=>{const f=ST0.finals[s.id];const L0=iconsOf(i),th=s.live?`<img src="${IMG[s.live]||s.live}" alt="">`:f!=null&&L0[f]?iconSvg(L0[f],'s'+i):'—',th2='';const head=(i===0||SITES[i-1].b!==s.b)?`<p class="grp">${GROUPS[s.b]}</p>`:'';
  return head+`<button class="site${i===cur?' on':''}" data-s="${i}"><span class="th">${th}</span>${th2}<div><b>${esc(s.name)}</b><span>${f!=null&&iconsOf(i)[f]?(LIVEERR[SITES[i].id]?'<span style="color:#B91C1C">★ Not live: '+esc(LIVEERR[SITES[i].id])+'</span> · ':'')+(f===LV?'Original icon (live)':(LIVE[SITES[i].id]&&LIVE[SITES[i].id].idx===f?'Live ✓ ':'★ Starred · not live yet · ')+labelOf(i,f))+(th2?' + website-color copy':(SITES[i].sp?'':' · no website colors (no live site)')):'Original icon'}</span></div></button>`}).join('');
 const n=SITES.filter(x=>ST0.finals[x.id]!=null).length;const tot=SITES.reduce((t,x,k)=>t+idxOf(k).length,0);$('#stat').textContent=`${SITES.length} websites · ${tot} icons · finals chosen ${n}/${SITES.length}`;const b=SITES[cur].b||1;$('#dlAll').textContent=`Download this group — ${SITES.reduce((t,x,k)=>t+((x.b||1)===b?idxOf(k).length:0),0)} icons (ZIP)`}
function renderGrid(){
 const s=SITES[cur],ic=iconsOf(cur),fin=ST0.finals[s.id];
 $('#siteName').textContent=s.name;
 const card=i=>{const els=ic[i];return `<div class="card${fin===i?' fin':''}${i===FC?' copy':''}"><div class="art" data-edit="${i}" title="Edit ${esc(labelOf(cur,i))}">${iconSvg(els,'c'+i)}</div><button class="star${fin===i?' on':''}" data-fin="${i}" aria-label="Make ${esc(labelOf(cur,i))} the live website icon">${fin===i?'★':'☆'}</button><div class="row"><span class="lbl">${esc(labelOf(cur,i))}</span>${ST0.edits[s.id+':'+i]?'<span class="tag">edited</span>':''}${fin===i&&LIVE[s.id]&&LIVE[s.id].idx===i?'<span class="tag" style="background:#DCFCE7;color:#166534">live</span>':''}${fin===i?'<span class="tag">final</span>':''}</div><div class="row"><button class="btn sm" data-edit="${i}">Edit</button><button class="btn sm" data-png="${i}">PNG</button><button class="btn sm" data-svg="${i}">SVG</button>${ST0.edits[s.id+':'+i]?`<button class="btn sm" data-revert="${i}" title="Remove your edits and go back to the original design">Revert</button>`:''}</div></div>`};
 const sw=p=>p.map((c,k)=>`<button class="hexsw" data-hex="${c}" title="Copy ${c}"><i style="background:${c}"></i>${['Main','Accent','Dark','Light'][k]} ${c}</button>`).join('');
 $('#shot').innerHTML=s.shot?`<button class="shotimg" data-zoom="${s.shot}" title="Click to enlarge"><img src="${s.shot}" alt="Main page of ${esc(s.name)}"></button><div class="shotinfo"><b>Main page colors</b><p>Screenshot of the live main page${s.url?` (<span class="u">${esc(s.url.replace('https://',''))}</span>)`:''}, pop-ups closed. Click the picture to enlarge.</p><div class="hexes">${sw(s.sp)}</div><p class="sm2">Original palette: </p><div class="hexes">${sw(s.pal)}</div></div>`:`<div class="shotinfo"><b>Main page colors</b><p>Read from the live main page${s.url?` — <a class="u" href="${s.url}" target="_blank" rel="noopener">${esc(s.url.replace('https://','').replace(/\/$/,''))}</a> (opens in a new tab)`:''}. Click a color to copy it.</p>${s.sp?`<div class="hexes">${sw(s.sp)}</div>`:''}<p class="sm2">Studio palette:</p><div class="hexes">${sw(s.pal)}</div></div>`;
 const A=idxOf(cur),sec=(t,sub,L)=>`<div class="sec"><h3>${t}</h3><p>${sub}</p></div>`+L.map(card).join('');
 const fs=fsrcOf(s),O=A.filter(i=>i<20);if(ic[FC]){O.splice(O.indexOf(fs)+1,0,FC)}
 $('#grid').innerHTML=(ic[LV]?sec('On the live website now',(LIVE[s.id]?'Chosen here with ☆: '+esc(LIVE[s.id].name)+'. This is the tab, app and home-screen icon of the website now. <button class="btn sm" data-restore>Restore the original icon</button>':'The exact icon this website shows today (its tab, app and home-screen icon). Press ☆ on any icon below to make it the live icon at once.')+(s.liveUrl?' — '+esc(s.liveUrl.replace('https://','').replace(/\/$/,'')):''),[LV]):'')+sec('Original colors — 20 icons',ic[FC]?`The first set, in the planned palette. Next to your chosen icon ${fs+1} is a copy in this website’s main-page colors (dashed border).`:'The first set, in the planned palette.',O)
  +(s.sp?sec('Website colors — 20 icons','The same 20 designs, recolored to match the main page shown above.',A.filter(i=>i>=20&&i<40)):sec('Website colors','Not available — there is no main-page picture for this website yet.',[]))
  +(A.some(i=>i>=90&&i<FC)?sec('Made for you — '+A.filter(i=>i>=90&&i<FC).length+' icons','Designed from your requests. Press ☆ to make one the live icon.',A.filter(i=>i>=90&&i<FC)):'')
  +(s.vlist.length?sec(`From the website’s Developer page — ${s.vlist.length} icon${s.vlist.length>1?'s':''}`,esc(s.devNote||'The icons offered on this website’s own Developer page. Every part is its own layer you can move, resize and recolor.'),A.filter(i=>i>=40&&i<90)):sec('From the website’s Developer page','No icons were found on this website’s Developer page.',[]));
}
function setFinal(si,i,quiet){const id=SITES[si].id;ST0.fsrc=ST0.fsrc||{};if(i>=20&&i!==FC)delete ST0.fsrc[id];ST0.fts=ST0.fts||{};if(!quiet&&i===LV){if(LIVE[id]){restoreLive(si,true)}else{ST0.finals[id]=LV;ST0.fts[id]=Date.now();persist();renderSites();renderGrid();toast('This is already the live icon of '+SITES[si].name+'.')}return}if(!quiet&&ST0.finals[id]===i&&LIVE[id]&&LIVE[id].idx===i&&!liveStale(si,i)){toast('This is already the live icon of '+SITES[si].name+'.');return}ST0.finals[id]=i;if(!quiet)ST0.fts[id]=Date.now();if(i<20){if(ST0.fsrc[id]!==i)delete ST0.edits[id+':'+FC];ST0.fsrc[id]=i}persist();renderSites();renderGrid();if(!quiet)pushLive(si,i)}
const LIVE={};const tok=()=>{try{return localStorage.getItem('base44_access_token')||''}catch(e){return ''}};
const b64of=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(String(f.result));f.readAsDataURL(b)});
const LIVEERR={};
async function ogCard(s,png){const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d');x.fillStyle='#FFFFFF';x.fillRect(0,0,1200,630);x.fillStyle='#EFF6FF';x.fillRect(0,0,560,630);x.fillStyle='#2563EB';x.fillRect(0,606,1200,24);
 const im=new Image();im.src=png;await im.decode();x.drawImage(im,90,125,380,380);
 const nm=String(s.name||'').replace(/^EverProsperous\s+/,''),W=560;x.fillStyle='#2563EB';x.font='700 34px Inter, Helvetica, Arial, sans-serif';x.fillText('EverProsperous',W+40,200);
 x.fillStyle='#0F172A';let fs=64;const words=nm.split(/\s+/);let lines;for(;fs>=38;fs-=4){x.font=`800 ${fs}px Inter, Helvetica, Arial, sans-serif`;lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(x.measureText(t).width>560&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);if(lines.length<=3)break}
 lines.slice(0,4).forEach((l,k)=>x.fillText(l,W+40,200+fs*1.25*(k+1)));x.fillStyle='#64748B';x.font='500 28px Inter, Helvetica, Arial, sans-serif';x.fillText('everprosperouscompany.com',W+40,540);
 return c.toDataURL('image/png').split(',')[1]}
async function embedImgs(els){for(const e of els)if(e.k==='img'&&!IMG[e.href]){try{const b=await (await fetch(e.href)).blob();IMG[e.href]=await b64of(b)}catch(x){}}}
const sigOf=els=>{let h=0;const t=JSON.stringify(els);for(let k=0;k<t.length;k++)h=(h*31+t.charCodeAt(k))|0;return String(h)};
const liveStale=(si,i)=>{const s=SITES[si],v=LIVE[s.id],els=iconsOf(si)[i];return !!(v&&els&&v.sig&&v.sig!==sigOf(els))};
async function pushLive(si,i,silent){const s=SITES[si],els=iconsOf(si)[i];if(!els)return false;if(!silent)toast('Making it the live icon of '+s.name+'…',0);
 try{await embedImgs(els);const svg=iconSvg(els,'x',1024),body={site:+s.id.slice(2),idx:i,name:labelOf(si,i),svg};for(const z of [32,180,192,512])body['png'+z]=(await b64of(await toPng(iconSvg(els,'x',z),z))).split(',')[1];try{body.og=await ogCard(s,'data:image/png;base64,'+body.png512)}catch(x){}
  const h={'Content-Type':'application/json'},t=tok();if(t)h.Authorization='Bearer '+t;
  const r=await fetch('/api/ep-site-icon',{method:'POST',headers:h,body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.ok)throw new Error(j.error||('Could not save the live icon (error '+r.status+').'));
  LIVE[s.id]={idx:i,name:body.name,updated:j.updated,sig:sigOf(els)};ST0.lsig=ST0.lsig||{};ST0.lsig[s.id]=LIVE[s.id].sig;persist();delete LIVEERR[s.id];IMG[s.live]='data:image/png;base64,'+body.png512;renderSites();renderGrid();
  if(!silent)toast('Done — this is now the live icon of '+s.name+' (tab, home-screen and app icon). The old one is replaced.',5000);return true}
 catch(e){LIVEERR[s.id]=e.message;renderSites();if(!silent)toast(e.message+' Press ☆ again to retry.',7000);return false}}
async function restoreLive(si,noAsk){const s=SITES[si];if(!noAsk&&!confirm('Go back to the original website icon of '+s.name+'?'))return;const h={},t=tok();if(t)h.Authorization='Bearer '+t;
 const r=await fetch('/api/ep-site-icon?site='+s.id.slice(2),{method:'DELETE',headers:h});const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)return toast(j.error||'Could not restore the icon.');
 delete LIVE[s.id];ST0.finals[s.id]=LV;ST0.fts=ST0.fts||{};ST0.fts[s.id]=Date.now();persist();try{const b=await (await fetch(s.live+'?r='+Date.now())).blob();IMG[s.live]=await b64of(b)}catch(e){}renderSites();renderGrid();toast('The original icon of '+s.name+' is back.')}
(async()=>{try{const j=await (await fetch('/api/ep-site-icon?all=1',{cache:'no-store'})).json();const S=j.sites||{};const fts=ST0.fts||{},Q=[];SITES.forEach((s,si)=>{const v=S[s.id.slice(2)],f=ST0.finals[s.id],t=fts[s.id]||0,vt=v?Date.parse(v.updated+(/Z|[+-]\d\d:?\d\d$/.test(v.updated)?'':'Z'))||0:0;if(v&&f!=null&&t>vt){if(f===LV)Q.push([si,'del']);else if(f!==v.idx)Q.push([si,f]);else if(ST0.lsig&&ST0.lsig[s.id]&&iconsOf(si)[f]&&ST0.lsig[s.id]!==sigOf(iconsOf(si)[f]))Q.push([si,f]);return}if(!v&&f!=null&&f!==LV)Q.push([si,f]);if(v&&f!=null&&f===v.idx&&ST0.lsig&&ST0.lsig[s.id]&&iconsOf(si)[f]&&ST0.lsig[s.id]!==sigOf(iconsOf(si)[f]))Q.push([si,f])});window.__epQ=Q;
 await Promise.all(SITES.map(async(s,si)=>{const v=S[s.id.slice(2)];if(!v||Q.some(q=>q[0]===si))return;LIVE[s.id]={...v,sig:ST0.lsig&&ST0.lsig[s.id]};try{const b=await (await fetch('/api/ep-site-icon?site='+s.id.slice(2)+'&s=512&v='+encodeURIComponent(v.updated))).blob();IMG[s.live]=await b64of(b)}catch(e){}if(v.idx!=null&&iconsOf(si)[v.idx]){ST0.finals[s.id]=v.idx;if(v.idx<20){ST0.fsrc=ST0.fsrc||{};ST0.fsrc[s.id]=v.idx}}}));SITES.forEach((s,si)=>{const v=S[s.id.slice(2)];if(v&&!LIVE[s.id]&&Q.some(q=>q[0]===si&&q[1]==='del'))LIVE[s.id]=v});persist();renderSites();renderGrid();
 if(Q.length){let ok=0;toast('Making '+Q.length+' starred icon'+(Q.length>1?'s':'')+' live…',0);for(const [si,f] of Q){if(f==='del'){try{const h={},t=tok();if(t)h.Authorization='Bearer '+t;const r=await fetch('/api/ep-site-icon?site='+SITES[si].id.slice(2),{method:'DELETE',headers:h});if(r.ok){delete LIVE[SITES[si].id];ok++}else LIVEERR[SITES[si].id]='Could not restore the original icon (error '+r.status+').'}catch(x){}}else{let done=false;for(let t=0;t<4&&!done;t++){done=await pushLive(si,f,true);if(!done&&/Rate limit|Retry after/i.test(LIVEERR[SITES[si].id]||'')){toast('Saving slowly to stay under the server limit… ('+ok+' of '+Q.length+' done)',0);await new Promise(r=>setTimeout(r,40000))}else break}if(done)ok++}}persist();renderSites();renderGrid();const bad=Q.length-ok;toast(bad?ok+' starred icon'+(ok===1?' is':'s are')+' now live. '+bad+' could not be saved — see the red notes in the website list (sign in on everprosperouscompany.com as the owner, then reload).':'All your starred icons are now the live icons of their websites.',bad?9000:5000)}}catch(e){}})();
$('#sites').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;cur=+b.dataset.s;renderSites();renderGrid();window.scrollTo({top:0})});
$('#grid').addEventListener('click',e=>{if(e.target.closest('[data-restore]'))return restoreLive(cur);{const rv=e.target.closest('[data-revert]');if(rv)return revertIcon(cur,+rv.dataset.revert)}const t=e.target.closest('[data-edit],[data-fin],[data-png],[data-svg]');if(!t)return;
 if(t.dataset.fin!=null)return setFinal(cur,+t.dataset.fin);
 if(t.dataset.edit!=null)return openEd(cur,+t.dataset.edit);
 const i=+(t.dataset.png??t.dataset.svg),els=iconsOf(cur)[i],nm=fileOf(cur,i);
 if(t.dataset.png!=null)pngOut(els,nm);else save(nm+'.svg',iconSvg(els,'x'))});
document.addEventListener('click',e=>{const z=e.target.closest('[data-zoom]');if(z){const Z=$('#zoom');Z.querySelector('img').src=z.dataset.zoom;Z.classList.remove('hide');return}if(e.target.closest('#zoom')){$('#zoom').classList.add('hide');return}const h=e.target.closest('[data-hex]');if(h){const c=h.dataset.hex;(navigator.clipboard?navigator.clipboard.writeText(c):Promise.reject()).then(()=>toast('Copied '+c),()=>toast(c))}});
$('#resetSite').onclick=()=>{const id=SITES[cur].id;let n=0;Object.keys(ST0.edits).forEach(k=>{if(k.startsWith(id+':')){delete ST0.edits[k];n++}});persist();renderSites();renderGrid();toast(n?`Reset ${n} edited icon${n>1?'s':''}`:'No edits to reset')};

/* ================= downloads ================= */
let DL=null;
async function save(name,data){
 if(DL){try{await DL.save({filename:name,data});return true}catch(err){if(err&&err.code==='declined')toast('Download cancelled');else toast('Download not available here ('+(err&&err.code||'error')+')');return false}}
 const blob=data instanceof Blob?data:new Blob([data],{type:name.endsWith('.svg')?'image/svg+xml':'application/octet-stream'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return true}
const sizeNow=()=>+$('#pngSize').value;
function toPng(svg,size){return new Promise((ok,no)=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(img,0,0,size,size);c.toBlob(b=>b?ok(b):no(new Error('png')),'image/png')};img.onerror=()=>no(new Error('svg'));img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})}
async function pngOut(els,nm){const z=sizeNow();try{const b=await toPng(iconSvg(els,'x',z),z);save(`${nm}-${z}.png`,b)}catch(e){toast('Could not make the PNG')}}
let zipP=null;const loadZip=()=>window.JSZip?Promise.resolve():zipP||(zipP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';s.onload=ok;s.onerror=()=>{zipP=null;no(new Error('zip'))};document.head.appendChild(s)}));
async function zipOut(list,name,extra){
 const btns=[...document.querySelectorAll('.top .btn')];btns.forEach(b=>b.disabled=true);
 try{await loadZip()}catch(e){btns.forEach(b=>b.disabled=false);return toast('Could not load the ZIP maker — check your connection.')}
 const z=new JSZip(),png=$('#incPng').checked,sz=sizeNow();
 for(let n=0;n<list.length;n++){const[path,els]=list[n];const svg=iconSvg(els,'x');z.file(path+'.svg',svg);if(png)z.file(`${path}-${sz}.png`,await toPng(iconSvg(els,'x',sz),sz));if(n%6===0)toast(`Preparing ${n+1} of ${list.length}…`,0)}
 if(extra)Object.entries(extra).forEach(([p,c])=>z.file(p,c));
 toast('Compressing…',0);const blob=await z.generateAsync({type:'blob'});btns.forEach(b=>b.disabled=false);toast('Ready',1500);save(name,blob)}
$('#dlSite').onclick=()=>{const s=SITES[cur];const L=idxOf(cur).map(i=>[`${s.slug}/${fileOf(cur,i)}`,iconsOf(cur)[i]]);zipOut(L,`${s.slug}-${L.length}-icons.zip`)};
$('#dlAll').onclick=()=>{const b=SITES[cur].b||1,L=[];SITES.forEach((s,si)=>{if((s.b||1)!==b)return;idxOf(si).forEach(i=>L.push([`${s.slug}/${fileOf(si,i)}`,iconsOf(si)[i]]))});zipOut(L,GZIP[b]+`-all-${L.length}-icons.zip`)};
$('#dlFinals').onclick=()=>{const L=[],man={};SITES.forEach((s,si)=>{const f=ST0.finals[s.id];if(f!=null&&iconsOf(si)[f]){L.push([`finals/${s.slug}-final`,iconsOf(si)[f]]);man[s.slug]={site:s.name,icon:labelOf(si,f),file:`${s.slug}-final.svg`}}});
 if(!L.length)return toast('Choose a final icon first: press ☆ on an icon.');zipOut(L,'final-icons.zip',{'finals/manifest.json':JSON.stringify({chosen:man,missing:SITES.filter(s=>ST0.finals[s.id]==null).map(s=>s.name)},null,2)})};
$('#expProj').onclick=()=>save('everprosperous-icon-studio-project.json',JSON.stringify({app:'ep-icon-studio',version:1,...ST0}));
$('#impProj').onclick=()=>$('#impFile').click();
$('#impFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());if(!j||typeof j.edits!=='object'||typeof j.finals!=='object')throw 0;ST0={edits:j.edits,finals:j.finals,fsrc:j.fsrc||{}};persist();renderSites();renderGrid();toast('Project imported')}catch(err){toast('That file is not an Icon Studio project')}e.target.value=''};

/* ================= editor ================= */
const cv=$('#cv');let ED=null,sel=-1,hist=[],fut=[];
const clone=o=>JSON.parse(JSON.stringify(o));
function openEd(si,i){ED={si,i,els:clone(iconsOf(si)[i])};sel=-1;hist=[];fut=[];ED.cp=(i>=20&&i<40)||i===FC?SITES[si].sp:SITES[si].pal;$('#edTitle').textContent=`${SITES[si].name} — ${labelOf(si,i)}`;$('#ed').classList.remove('hide');document.body.style.overflow='hidden';
 $('#addMotifs').innerHTML=SITES[si].mn.map((n,k)=>`<button class="btn" data-motif="${k}">+ ${esc(n)}</button>`).join('');draw();finBtn()}
function closeEd(){$('#ed').classList.add('hide');document.body.style.overflow='';ED=null}
function finBtn(){const on=ST0.finals[SITES[ED.si].id]===ED.i;$('#edFinal').textContent=on?'★ Live website icon':'☆ Make it the website icon'}
const snap=()=>{hist.push(JSON.stringify(ED.els));if(hist.length>120)hist.shift();fut=[]};
function box(i){const g=cv.querySelector(`[data-i="${i}"]`);if(!g)return null;const r=cv.getBoundingClientRect(),b=g.getBoundingClientRect(),s=512/r.width;return{x:(b.left-r.left)*s,y:(b.top-r.top)*s,w:b.width*s,h:b.height*s}}
function ensureC(i){const e=ED.els[i];if(e.c)return;const m=cv.querySelector(`[data-i="${i}"]>g`);if(!m)return;const b=m.getBBox();e.c=[b.x+b.width/2,b.y+b.height/2]}
let guide=null;
function draw(){
 cv.innerHTML=iconSvg(ED.els,'e').replace(/^<svg[^>]*>|<\/svg>$/g,'')+'<g id="ov"></g>';
 const ov=cv.querySelector('#ov');let h='';
 if(guide){if(guide.v)h+='<line x1="256" y1="0" x2="256" y2="512" stroke="#EC4899" stroke-width="1.5" stroke-dasharray="6 5"/>';if(guide.h)h+='<line x1="0" y1="256" x2="512" y2="256" stroke="#EC4899" stroke-width="1.5" stroke-dasharray="6 5"/>'}
 if(sel>=0){const b=box(sel);if(b)h+=`<rect x="${b.x-4}" y="${b.y-4}" width="${b.w+8}" height="${b.h+8}" fill="none" stroke="#4F46E5" stroke-width="2" stroke-dasharray="7 5" pointer-events="none"/>`}
 ov.innerHTML=h;layers();props()}
function layers(){$('#layers').innerHTML=ED.els.map((e,i)=>({e,i})).reverse().map(({e,i})=>`<button class="layer${i===sel?' on':''}" data-l="${i}"><span class="sw" style="background:${e.k==='raw'?((e.svg.match(/#[0-9a-fA-F]{6}/)||['transparent'])[0]):e.f==='none'?(e.s||'transparent'):esc(e.f)}"></span>${esc(e.name||e.k)}</button>`).join('')}
const num=(lab,p,v,min,max,step=1)=>`<div class="f">${lab}<div class="in"><input type="range" data-p="${p}" min="${min}" max="${max}" step="${step}" value="${v}"><input type="number" data-p="${p}" min="${min}" max="${max}" step="${step}" value="${v}"></div></div>`;
function gradHtml(g){const st=g.st.map((q,k)=>({...q,k})).sort((a,b)=>a.o-b.o),bar=st.map(q=>`${q.c} ${Math.round(q.o*100)}%`).join(',');
 return `<div class="gedit"><div class="gbar" style="background:linear-gradient(90deg,${bar})">${st.map(q=>`<span style="left:${q.o*100}%;background:${q.c}"></span>`).join('')}</div>
 <div class="in" style="margin:6px 0"><select data-gt style="min-height:32px;border:1px solid var(--line);border-radius:8px;background:var(--bg)"><option value="linear"${g.t!=='radial'?' selected':''}>Straight</option><option value="radial"${g.t==='radial'?' selected':''}>Round (from center)</option></select>${g.t==='radial'?'':`<span style="font-weight:500">Angle</span><input type="number" data-ga min="0" max="360" step="5" value="${Math.round(g.a||0)}">°`}</div>
 ${g.st.map((q,k)=>`<div class="in gstop"><input type="color" data-gc="${k}" value="${q.c.slice(0,7)}"><input type="range" data-go="${k}" min="0" max="100" value="${Math.round(q.o*100)}"><span data-gl="${k}">${Math.round(q.o*100)}%</span><button class="btn sm" data-a="gdel" data-k="${k}"${g.st.length<=2?' disabled':''} title="Remove this point">✕</button></div>`).join('')}
 <button class="btn sm" data-a="gadd">+ Add color point</button></div>`}
function colorsUsed(){const m=new Map();ED.els.forEach(e=>[e.f,e.s,e.g2,...(e.gd?e.gd.st.map(q=>q.c):[]),...(e.k==='raw'?e.svg.match(/#[0-9a-fA-F]{6}\b/g)||[]:[])].forEach(c=>{if(c&&c[0]==='#'){const k=c.toLowerCase().slice(0,7);m.set(k,(m.get(k)||0)+1)}}));return[...m]}
const isBar=e=>e.k==='path'&&e.s&&e.w&&e.f==='none'&&/^\s*M\s*-?[\d.]+[ ,]+-?[\d.]+\s*L\s*-?[\d.]+[ ,]+-?[\d.]+\s*$/i.test(e.d||'');
function colorsHtml(){const L=colorsUsed(),pal=SITES[ED.si].pal,tx=ED.els.map((e,i)=>e.k==='text'?i:-1).filter(i=>i>=0);return `${tx.length?`<h4>Letters in this icon</h4>${tx.map(i=>`<div class="f"><input type="text" data-txt="${i}" value="${esc(ED.els[i].t)}" maxlength="40" placeholder="Type any letters or word"></div>`).join('')}`:''}<h4>Colors in this icon</h4><p class="empty" style="margin:0 0 6px;font-size:12.5px">Change a color here and it changes on every shape that uses it.</p><div class="cols">${L.map(([c,n])=>`<label class="colsw" title="${n} use${n>1?'s':''}"><input type="color" data-rc="${c}" value="${c}"><span>${c.toUpperCase()}</span></label>`).join('')}</div>
 <div class="f" style="margin-top:8px">Thickness of every line &amp; curve<div class="in"><button class="btn sm" data-a="thinAll">− Thinner</button><button class="btn sm" data-a="thickAll">+ Thicker</button></div></div>${(()=>{const L=ED.els.filter(isBar);return L.length?`<div class="f">Roundness of every line end (${L.length} straight line${L.length>1?'s':''}, e.g. barcode bars)<div class="in"><input type="range" min="0" max="100" value="${L[0].capR!=null?L[0].capR:(L[0].cap?100:0)}" data-capall style="flex:1"><span data-capv>${L[0].capR!=null?L[0].capR:(L[0].cap?100:0)}%</span></div></div>`:''})()}
 <div class="f">Paint all shapes one color<div class="in"><input type="color" id="paintC" value="${pal[0]}"><button class="btn sm" data-a="paintAll">All shapes</button><button class="btn sm" data-a="paintBg">Background</button></div></div>
 ${SITES[ED.si].shot?`<div class="f">This website’s main page<button class="shotimg inEd" data-zoom="${SITES[ED.si].shot}" title="Click to enlarge"><img src="${SITES[ED.si].shot}" alt=""></button></div>`:''}<div class="f">Swap to a palette<div class="in" style="flex-wrap:wrap">${SITES[ED.si].sp?`<button class="pal wide" data-pal="s" title="Colors of this website’s main page">${SITES[ED.si].sp.map(c=>`<i style="background:${c}"></i>`).join('')} Website</button>`:''}<button class="pal wide" data-pal="o" title="Original palette">${SITES[ED.si].pal.map(c=>`<i style="background:${c}"></i>`).join('')} Original</button>${SITES.map((x,k)=>`<button class="pal" data-pal="${k}" title="${esc(x.name)} colors">${x.pal.slice(0,3).map(c=>`<i style="background:${c}"></i>`).join('')}</button>`).join('')}</div></div><hr style="border:0;border-top:1px solid var(--line);margin:12px 0">`}
const WRE=/·\s*(Rim|Wheel well|Hub|Center cap)$|spoke|Lug nut/i;
const wheelIdx=()=>ED.els.map((e,i)=>e.k!=='raw'&&e.k!=='img'&&WRE.test(e.name||'')?i:-1).filter(i=>i>=0);
const tireRef=()=>ED.els.find(e=>/·\s*Tire$/.test(e.name||''));
function wheelPct(){const w=wheelIdx();if(!w.length)return null;const r=ED.els[w[0]],t=tireRef(),rs=r.sc*(r.z||1);return Math.round(rs/(t?t.sc*(t.z||1):3)*100)}
function setWheel(pct){const w=wheelIdx();if(!w.length)return;const r=ED.els[w[0]],t=tireRef(),target=Math.max(5,pct)/100*(t?t.sc*(t.z||1):3),f=target/(r.sc*(r.z||1));if(!isFinite(f)||f<=0)return;const cx=r.x,cy=r.y;w.forEach(i=>{const e=ED.els[i];e.x=cx+(e.x-cx)*f;e.y=cy+(e.y-cy)*f;e.sc*=f})}
function wheelHtml(){const p=wheelPct();if(p==null)return '';return `<h4>Center wheel — resize as one</h4><p class="empty" style="margin:0 0 6px;font-size:12.5px">Rim, spokes, hub, lug nuts and center cap grow or shrink together, inside the tire. 100% is the original size.</p><div class="f">Wheel size %<div class="in"><input type="range" data-wh="1" min="40" max="140" step="1" value="${p}"><input type="number" data-wh="1" min="40" max="140" step="1" value="${p}"></div></div><div class="acts"><button class="btn" data-a="whDn">− Smaller</button><button class="btn" data-a="whUp">+ Bigger</button><button class="btn" data-a="whReset">Reset to 100%</button></div><hr style="border:0;border-top:1px solid var(--line);margin:12px 0">`}
function rawCols(e){if(e.k==='img')return '<p class="empty">This part is a picture (the icon on the live website), so its colors can’t be changed one by one. Use “Paint all shapes one color”, or add shapes on top of it.</p>';const L=[...new Map((e.svg.match(/#[0-9a-fA-F]{6}\b/g)||[]).map(c=>[c.toLowerCase(),1])).keys()];return `<div class="f">Colors in this part<div class="cols">${L.map(c=>`<label class="colsw"><input type="color" data-rpc="${c}" value="${c}"><span>${c.toUpperCase()}</span></label>`).join('')||'<span class="empty">No colors found</span>'}</div></div>`}
function geoScale(e,fx,fy){if(e.k==='rect'){const cx=e.gx+e.gw/2,cy=e.gy+e.gh/2;e.gw*=fx;e.gh*=fy;e.gx=cx-e.gw/2;e.gy=cy-e.gh/2;return true}
 if(e.k==='circle'){if(Math.abs(fx-fy)<1e-6){e.r*=fx;return true}e.k='ellipse';e.rx=e.r*fx;e.ry=e.r*fy;delete e.r;return true}
 if(e.k==='ellipse'){e.rx*=fx;e.ry*=fy;return true}
 if(e.k==='path'||e.k==='poly'){const g=cv.querySelector(`[data-i="${sel}"] path,[data-i="${sel}"] polygon,[data-i="${sel}"] rect`);let bx={x:0,y:0,width:0,height:0};try{bx=g.getBBox()}catch(x){}const ox=bx.x+bx.width/2,oy=bx.y+bx.height/2;
  if(e.k==='poly'){e.pts=String(e.pts).trim().split(/\s+/).map(p=>{const[a,b]=p.split(',').map(Number);return n2(ox+(a-ox)*fx)+','+n2(oy+(b-oy)*fy)}).join(' ');return true}
  const t=String(e.d).match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g)||[];let i=0,cmd='',o=[];const N={M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7,Z:0};const nx=()=>parseFloat(t[i++]);
  while(i<t.length){if(/[A-Za-z]/.test(t[i])){cmd=t[i++];o.push(cmd);if(/z/i.test(cmd))continue}const C=cmd.toUpperCase(),rel=cmd!==C,n=N[C];if(!n){i++;continue}const v=[];for(let k=0;k<n;k++)v.push(nx());if(v.some(isNaN))break;
   const X=a=>rel?a*fx:ox+(a-ox)*fx,Y=a=>rel?a*fy:oy+(a-oy)*fy;
   if(C==='H')o.push(n2(X(v[0])));else if(C==='V')o.push(n2(Y(v[0])));else if(C==='A')o.push(n2(v[0]*fx),n2(v[1]*fy),v[2],v[3],v[4],n2(X(v[5]))+','+n2(Y(v[6])));else for(let k=0;k<n;k+=2)o.push(n2(X(v[k]))+','+n2(Y(v[k+1])));
   if(C==='M')cmd=rel?'l':'L'}e.d=o.join(' ');return true}
 return false}
function combineDown(){const i=sel;if(i<1)return toast('Pick a part that has another part under it in Layers.');const a=ED.els[i-1],b=ED.els[i];if(a.name==='Background')return toast('The part under it is the background — pick a different part.');snap();
 const parts=[a,b].flatMap(x=>x.parts&&x.k==='raw'&&x.grp?x.parts:[x]).map(x=>JSON.parse(JSON.stringify(x)));
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${parts.map((x,k)=>{const g=gradOf(x);return (g&&x.f!=='none'?`<defs>${gradDef('cg'+k+'g'+k,g)}</defs>`:'')+elSvg(x,k,'cg'+k,true)}).join('')}</svg>`;
 const inner=svg.replace(/^<svg[^>]*>|<\/svg>$/g,'');
 const u={k:'raw',grp:1,vb:512,svg:inner,parts,x:256,y:256,sc:5.12,z:1,sx:1,sy:1,rot:0,orot:0,f:'none',s:null,w:0,o:1,name:'Unit · '+[a.name,b.name].filter(Boolean).join(' + ').slice(0,60),uid:newId()};
 ED.els.splice(i-1,2,u);sel=i-1;draw();toast('Combined into one unit — move, resize, rotate or recolor it together. “Separate” splits it again.')}
function separateUnit(){const u=ED.els[sel];if(!u||!u.grp||!u.parts)return;snap();ensureC(sel);const f=(u.sc/5.12)*(u.z||1),dx=u.x-256,dy=u.y-256,c=u.c||[0,0],cx=256+dx,cy=256+dy,r=(u.rot||0)*Math.PI/180;
 const parts=u.parts.map(p=>{const q=JSON.parse(JSON.stringify(p));let px=(q.x-256)*f*(u.sx||1),py=(q.y-256)*f*(u.sy||1);const rx=px*Math.cos(r)-py*Math.sin(r),ry=px*Math.sin(r)+py*Math.cos(r);q.x=cx+rx;q.y=cy+ry;q.sc=q.sc*f;q.rot=(q.rot||0)+(u.rot||0);if(u.o!=null&&u.o!==1)q.o=(q.o==null?1:q.o)*u.o;q.uid=newId();return q});
 ED.els.splice(sel,1,...parts);sel=-1;draw();toast('Separated into its parts')}
function props(){
 const el=$('#props');
 if(sel<0){el.innerHTML=wheelHtml()+colorsHtml()+'<p class="empty">Click any shape on the icon (or in Layers) to change its size, position, rotation and colors.</p><h4>Whole icon</h4><div class="acts"><button class="btn" data-a="allc">Center all</button><button class="btn" data-a="shrink">Shrink all</button><button class="btn" data-a="grow">Grow all</button></div><p class="empty" style="margin-top:12px">Tips: drag shapes to move them (they snap to the center lines). Arrow keys nudge (Shift = 10px). Delete removes, Ctrl+D duplicates, Ctrl+Z undoes.</p>';return}
 const e=ED.els[sel],b=box(sel)||{x:0,y:0,w:0,h:0},cx=Math.round(b.x+b.w/2),cy=Math.round(b.y+b.h/2),sw=Math.round((e.w||0)*e.sc*(e.z||1)*10)/10;
 el.innerHTML=(WRE.test(e.name||'')?wheelHtml():'')+colorsHtml()+`<h4>${esc(e.name||e.k)}</h4>
 <div class="f">Name<input type="text" data-p="name" value="${esc(e.name||'')}"></div>
 ${e.k==='text'?`<div class="f">Letters / word<input type="text" data-p="t" value="${esc(e.t)}" maxlength="40" placeholder="Type any letters or word"></div>
 <div class="f">Font<div class="in"><select data-p="ff" style="flex:1;min-height:32px;border:1px solid var(--line);border-radius:8px;background:var(--bg)">${FONTS.map(([n,v])=>`<option value="${esc(v)}"${(e.ff||FONTS[0][1])===v?' selected':''}>${n}</option>`).join('')}</select><select data-p="fw" style="min-height:32px;border:1px solid var(--line);border-radius:8px;background:var(--bg)">${[[400,'Regular'],[700,'Bold'],[900,'Heavy']].map(([w,n])=>`<option value="${w}"${(e.fw||900)==w?' selected':''}>${n}</option>`).join('')}</select></div></div>`:''}
 <div class="f">Position (center)<div class="in">X <input type="number" data-p="cx" value="${cx}"> Y <input type="number" data-p="cy" value="${cy}"></div></div>
 ${['rect','circle','ellipse','path','poly'].includes(e.k)?`<div class="f">Stretch the shape itself (line thickness stays the same)<div class="in"><button class="btn sm" data-a="strW-">− Shorter</button><button class="btn sm" data-a="strW+">+ Longer</button><button class="btn sm" data-a="strH-">− Lower</button><button class="btn sm" data-a="strH+">+ Taller</button></div></div>`:''}
 <div class="f">Combine parts<div class="in">${sel>0&&ED.els[sel-1].name!=='Background'?'<button class="btn sm" data-a="combine" title="Join this part with the part just under it in Layers, so they move and resize as one">⊕ Combine with the part below</button>':''}${e.grp&&e.parts?'<button class="btn sm" data-a="separate">Separate parts</button>':''}</div></div>
 ${num('Size %','z',Math.round((e.z||1)*100),5,400)}
 ${num('Width %','sx',Math.round(Math.abs(e.sx)*100),5,400)}
 ${num('Height %','sy',Math.round(Math.abs(e.sy)*100),5,400)}
 ${num('Rotation °','rot',Math.round(e.rot),-180,180)}
 ${(e.k==='raw'||e.k==='img')?rawCols(e):`<div class="f">Fill color<div class="in"><input type="color" data-p="f" value="${e.f&&e.f[0]==='#'?e.f.slice(0,7):'#ffffff'}"><label><input type="checkbox" data-p="fnone"${e.f==='none'?' checked':''}> none</label><label><input type="checkbox" data-p="grad"${gradOf(e)?' checked':''}> gradient</label></div></div>
 ${gradOf(e)&&e.f!=='none'?gradHtml(gradOf(e)):''}
 <div class="f">Line / outline color<div class="in"><input type="color" data-p="s" value="${e.s&&e.s[0]==='#'?e.s.slice(0,7):'#0f172a'}"><span style="font-weight:500">${e.f==='none'?'This shape is drawn with lines':'Set a thickness above 0 to add an outline'}</span></div></div>
 ${num('Line thickness (px)','w',sw,0,60,0.5)}`}
 ${num('Opacity %','o',Math.round((e.o??1)*100),0,100)}
 ${e.k==='rect'?num('Corner roundness','gr',Math.round(e.gr||0),0,60)+`<div class="f">Square (sharp) corners<div class="in" style="flex-wrap:wrap">${['Top left','Top right','Bottom right','Bottom left'].map((n,k)=>`<label><input type="checkbox" data-p="sq" data-sq="${k}"${e.sq&&e.sq[k]?' checked':''}> ${n}</label>`).join('')}</div></div>`:''}
 <div class="f">Mask — keep this shape inside another shape${e.maskTo&&e.spiral?' (for whirls: the candy circle)':''}<div class="in"><select data-p="mask" style="flex:1;min-height:32px;border:1px solid var(--line);border-radius:8px;background:var(--bg)"><option value="">Off — not masked</option>${ED.els.map((o,j)=>j===sel?'':`<option value="${j}"${e.maskOn&&o.uid&&o.uid===e.maskTo?' selected':''}>${esc(o.name||o.k)}</option>`).join('')}</select></div>${e.maskTo&&e.spiral?`<label><input type="checkbox" data-p="maskOn"${e.maskOn?' checked':''}> Mask whirls that go beyond the candy circle</label>`:''}</div>
 ${e.spiral?num('Whirls (spiral turns)','turns',e.spiral.turns,0.5,10,0.5):''}
 <h4>Arrange</h4><div class="acts">
 <button class="btn" data-a="dup">Duplicate</button><button class="btn" data-a="del">Delete</button><button class="btn" data-a="front">To front</button>
 <button class="btn" data-a="up">Forward</button><button class="btn" data-a="down">Backward</button><button class="btn" data-a="back">To back</button></div>
 <h4>Align on the icon</h4><div class="acts">
 <button class="btn" data-a="al">⇤ Left</button><button class="btn" data-a="ch">↔ Center</button><button class="btn" data-a="ar">Right ⇥</button>
 <button class="btn" data-a="at">⤒ Top</button><button class="btn" data-a="cv">↕ Middle</button><button class="btn" data-a="ab">Bottom ⤓</button>
 <button class="btn" data-a="cc">Center both</button><button class="btn" data-a="fh">Flip ↔</button><button class="btn" data-a="fv">Flip ↕</button></div>`}
function setP(p,v,live){
 const e=ED.els[sel];if(!e)return;
 if(['z','sx','sy','rot'].includes(p))ensureC(sel);
 if(p==='z')e.z=Math.max(.05,v/100);else if(p==='sx')e.sx=Math.sign(e.sx||1)*Math.max(.05,v/100);else if(p==='sy')e.sy=Math.sign(e.sy||1)*Math.max(.05,v/100);
 else if(p==='turns'&&e.spiral){e.spiral.turns=Math.max(.5,+v);e.d=spiralD(e.spiral.cx,e.spiral.cy,e.spiral.R,e.spiral.turns)}
 else if(p==='rot')e.rot=+v;else if(p==='o')e.o=Math.min(1,Math.max(0,v/100));else if(p==='gr')e.gr=+v;
 else if(p==='w'){e.w=(+v)/(e.sc*(e.z||1));if(!e.s)e.s='#0f172a'}else if(p==='s'){e.s=v;if(!e.w)e.w=4/(e.sc*(e.z||1))}
 else if(p==='ff'){e.ff=v}else if(p==='fw'){e.fw=+v}else if(p==='mask'){if(v===''){e.maskOn=false}else{const t=ED.els[+v];if(!t.uid)t.uid=newId();e.maskTo=t.uid;e.maskOn=true}}
 else if(p==='f'){e.f=v}else if(p==='g2'){e.g2=v}else if(p==='t'){e.t=v||' '}else if(p==='name'){e.name=v}
 else if(p==='cx'||p==='cy'){const b=box(sel);if(b){if(p==='cx')e.x+=v-(b.x+b.w/2);else e.y+=v-(b.y+b.h/2)}}
 if(live){const keep=document.activeElement;draw();if(keep&&keep.dataset&&keep.dataset.p){const n=$(`#props [data-p="${keep.dataset.p}"][type="${keep.type}"]`);if(n&&n!==keep){n.focus()}}}}
function quick(){cv.innerHTML=iconSvg(ED.els,'e').replace(/^<svg[^>]*>|<\/svg>$/g,'')+'<g id="ov"></g>';const b=sel>=0&&box(sel);if(b)cv.querySelector('#ov').innerHTML=`<rect x="${b.x-4}" y="${b.y-4}" width="${b.w+8}" height="${b.h+8}" fill="none" stroke="#4F46E5" stroke-width="2" stroke-dasharray="7 5" pointer-events="none"/>`;layers()}
function recolor(from,to){const hit=v=>v&&v[0]==='#'&&v.toLowerCase().slice(0,7)===from;ED.els.forEach(e=>{['f','s','g2'].forEach(k=>{if(hit(e[k]))e[k]=to});if(e.gd)e.gd.st.forEach(q=>{if(hit(q.c))q.c=to});if(e.k==='raw')e.svg=e.svg.replace(/#[0-9a-fA-F]{6}\b/g,c=>hit(c)?to:c)})}
$('#props').addEventListener('input',e=>{const t=e.target;if(t.dataset.capall==null)return;if(!t.dataset.sn){snap();t.dataset.sn=1}const v=+t.value;ED.els.forEach(x=>{if(isBar(x))x.capR=v});const lb=t.parentNode.querySelector('[data-capv]');if(lb)lb.textContent=v+'%';quick()},true);
$('#props').addEventListener('change',e=>{if(e.target.dataset.capall!=null){e.target.dataset.sn='';draw()}},true);
$('#props').addEventListener('input',e=>{const t=e.target;if(t.dataset.rpc==null)return;const el=ED.els[sel];if(!el||el.k!=='raw')return;if(!t.dataset.sn){snap();t.dataset.sn=1}const from=t.dataset.rpc,to=t.value.toLowerCase();el.svg=el.svg.replace(/#[0-9a-fA-F]{6}\b/g,c=>c.toLowerCase()===from?to:c);t.dataset.rpc=to;t.nextElementSibling.textContent=to.toUpperCase();quick()},true);
$('#props').addEventListener('change',e=>{if(e.target.dataset.rpc!=null){e.target.dataset.sn='';draw()}},true);
$('#props').addEventListener('input',e=>{const t=e.target;if(t.dataset.rc){if(!recolor.on){snap();recolor.on=true}recolor(t.dataset.rc,t.value.toLowerCase());t.dataset.rc=t.value.toLowerCase();t.nextElementSibling.textContent=t.value.toUpperCase();quick()}},true);
$('#props').addEventListener('input',e=>{const t=e.target;if(t.dataset.wh==null)return;if(!setWheel.sn){snap();setWheel.sn=true}document.querySelectorAll('#props [data-wh]').forEach(x=>{if(x!==t)x.value=t.value});setWheel(+t.value);quick()},true);
$('#props').addEventListener('change',e=>{if(e.target.dataset.wh!=null){setWheel.sn=false;draw()}},true);
$('#props').addEventListener('input',e=>{const t=e.target;if(t.dataset.txt==null)return;if(!t.dataset.snapped){snap();t.dataset.snapped=1}ED.els[+t.dataset.txt].t=t.value||' ';quick()},true);
function gEl(){const e=ED.els[sel];if(!e)return null;if(!e.gd){const g=gradOf(e);if(!g)return null;e.gd=g;delete e.g2}return e}
$('#props').addEventListener('input',e=>{const t=e.target,d=t.dataset;if(d.gc==null&&d.go==null&&d.ga==null)return;const el=gEl();if(!el)return;if(!t.dataset.sn){snap();t.dataset.sn=1}
 if(d.gc!=null)el.gd.st[+d.gc].c=t.value.toLowerCase();if(d.go!=null){el.gd.st[+d.go].o=+t.value/100;const l=$(`#props [data-gl="${d.go}"]`);if(l)l.textContent=t.value+'%'}if(d.ga!=null)el.gd.a=+t.value||0;
 const st=[...el.gd.st].sort((a,b)=>a.o-b.o),bar=$('#props .gbar');if(bar){bar.style.background=`linear-gradient(90deg,${st.map(q=>q.c+' '+Math.round(q.o*100)+'%').join(',')})`;bar.innerHTML=st.map(q=>`<span style="left:${q.o*100}%;background:${q.c}"></span>`).join('')}quick()},true);
$('#props').addEventListener('change',e=>{const d=e.target.dataset;if(d.gt!=null){const el=gEl();if(el){snap();el.gd.t=e.target.value;draw()}return}if(d.gc!=null||d.go!=null||d.ga!=null){draw();return}},true);
$('#props').addEventListener('change',e=>{if(e.target.dataset.txt!=null){draw();return}if(e.target.dataset.rc){recolor.on=false;draw()}},true);
$('#props').addEventListener('click',e=>{const b=e.target.closest('[data-pal]');if(!b)return;snap();const v=b.dataset.pal,to=v==='s'?SITES[ED.si].sp:v==='o'?SITES[ED.si].pal:SITES[+v].pal;let from=ED.cp||SITES[ED.si].pal;const used=colorsUsed().map(x=>x[0]);if(!from.some(c=>used.includes(c.toLowerCase()))){const L=colorsUsed().filter(([c])=>c!=='#ffffff').sort((a,b)=>b[1]-a[1]).map(x=>x[0]);from=L.slice(0,4)}ED.cp=to;
 from.forEach((c,k)=>{if(used.includes(c.toLowerCase()))recolor(c.toLowerCase(),'#TMP'+k)});ED.els.forEach(e=>{['f','s','g2'].forEach(q=>{const v=e[q];if(v&&v.startsWith('#TMP'))e[q]=to[+v.slice(4)]});if(e.gd)e.gd.st.forEach(q=>{if(q.c.startsWith('#TMP'))q.c=to[+q.c.slice(4)]});if(e.k==='raw')e.svg=e.svg.replace(/#TMP(\d)/g,(_,d)=>to[+d])});draw();toast('Palette swapped — Undo to go back')});
$('#props').addEventListener('input',e=>{const t=e.target,p=t.dataset.p;if(!p||t.type==='checkbox')return;if(!setP.snapped){snap();setP.snapped=true}
 if(t.type==='range'||t.type==='number'){const twin=$(`#props [data-p="${p}"]:not([type="${t.type}"])`);if(twin)twin.value=t.value}
 setP(p,t.type==='number'||t.type==='range'?+t.value:t.value,false);
 const ov=cv.querySelector('#ov');cv.innerHTML=iconSvg(ED.els,'e').replace(/^<svg[^>]*>|<\/svg>$/g,'')+'<g id="ov"></g>';const b=box(sel);if(b)cv.querySelector('#ov').innerHTML=`<rect x="${b.x-4}" y="${b.y-4}" width="${b.w+8}" height="${b.h+8}" fill="none" stroke="#4F46E5" stroke-width="2" stroke-dasharray="7 5" pointer-events="none"/>`;layers()});
$('#props').addEventListener('change',e=>{const t=e.target,p=t.dataset.p;setP.snapped=false;if(!p)return;const el=ED.els[sel];
 if(t.dataset.sq!=null){snap();el.sq=el.sq||[0,0,0,0];el.sq[+t.dataset.sq]=t.checked?1:0;if(t.checked&&!(el.gr>0))el.gr=8;draw();return}
 if(p==='maskOn'){snap();el.maskOn=t.checked;draw();return}
 if(t.tagName==='SELECT'){snap();setP(p,t.value);draw();return}
 if(t.type==='checkbox'){snap();if(p==='fnone')el.f=t.checked?'none':($('#props [data-p="f"]').value);if(p==='grad'){delete el.g2;if(t.checked){const pl=SITES[ED.si].pal;el.gd={t:'linear',a:45,st:[{o:0,c:el.f&&el.f!=='none'?el.f:pl[0]},{o:1,c:pl[2]}]};if(el.f==='none')el.f=pl[0]}else delete el.gd}}
 draw()});
function act(a,btn){
 const els=ED.els;
 if(a==='combine')return combineDown();if(a==='separate')return separateUnit();
 if(/^str[WH][+-]$/.test(a)){const e=els[sel];if(!e)return;snap();const up=a.endsWith('+'),f=up?1.1:1/1.1;if(!geoScale(e,a[3]==='W'?f:1,a[3]==='H'?f:1))return toast('This part can’t be stretched this way — use Width % / Height %');return draw()}
 if(a==='gadd'||a==='gdel'){const el=gEl();if(!el)return;snap();const st=el.gd.st;if(a==='gdel'){if(st.length>2)st.splice(+btn.dataset.k,1)}else{const so=[...st].sort((x,y)=>x.o-y.o);let gi=0,gap=-1;for(let k=0;k<so.length-1;k++){if(so[k+1].o-so[k].o>gap){gap=so[k+1].o-so[k].o;gi=k}}st.push({o:(so[gi].o+so[gi+1].o)/2,c:mix(so[gi].c,so[gi+1].c)})}return draw()}
 if(a==='whDn'||a==='whUp'||a==='whReset'){const p=wheelPct();if(p==null)return;snap();setWheel(a==='whReset'?100:p+(a==='whUp'?5:-5));return draw()}
 if(a==='thinAll'||a==='thickAll'){const f=a==='thinAll'?.8:1.25;let n=0;snap();els.forEach(e=>{if(e.s&&e.w&&!(e.name==='Background')){e.w=Math.max(.2,e.w*f);n++}});if(!n){hist.pop();return toast('This icon has no lines or outlines yet')}return draw()}
 if(a==='paintAll'||a==='paintBg'){snap();const c=$('#paintC').value;els.forEach((e,i)=>{const isBg=i===0&&e.name==='Background';if(a==='paintBg'?!isBg:isBg)return;if(e.k==='raw'){e.svg=e.svg.replace(/#[0-9a-fA-F]{6}\b/g,c);return}if(e.f&&e.f!=='none'){e.f=c;delete e.g2;delete e.gd}else if(e.s)e.s=c});return draw()}
 if(a==='allc'||a==='shrink'||a==='grow'){snap();const bs=els.map((_,i)=>box(i)).filter(Boolean).slice(1);if(!bs.length)return;const x0=Math.min(...bs.map(b=>b.x)),y0=Math.min(...bs.map(b=>b.y)),x1=Math.max(...bs.map(b=>b.x+b.w)),y1=Math.max(...bs.map(b=>b.y+b.h)),mx=(x0+x1)/2,my=(y0+y1)/2;
  els.forEach((e,i)=>{if(i===0)return;if(a==='allc'){e.x+=256-mx;e.y+=256-my}else{const f=a==='shrink'?.9:1.1;e.x=256+(e.x-256)*f;e.y=256+(e.y-256)*f;e.sc*=f}});return draw()}
 if(sel<0)return;const e=els[sel];snap();
 const b=box(sel),M=28;
 switch(a){
  case 'dup':{const c=clone(e);c.x+=24;c.y+=24;c.name=(e.name||e.k)+' copy';els.splice(sel+1,0,c);sel++;break}
  case 'del':els.splice(sel,1);sel=-1;break;
  case 'front':els.push(els.splice(sel,1)[0]);sel=els.length-1;break;
  case 'back':els.unshift(els.splice(sel,1)[0]);sel=0;break;
  case 'up':if(sel<els.length-1){[els[sel],els[sel+1]]=[els[sel+1],els[sel]];sel++}break;
  case 'down':if(sel>0){[els[sel],els[sel-1]]=[els[sel-1],els[sel]];sel--}break;
  case 'ch':e.x+=256-(b.x+b.w/2);break;case 'cv':e.y+=256-(b.y+b.h/2);break;case 'cc':e.x+=256-(b.x+b.w/2);e.y+=256-(b.y+b.h/2);break;
  case 'al':e.x+=M-b.x;break;case 'ar':e.x+=512-M-(b.x+b.w);break;case 'at':e.y+=M-b.y;break;case 'ab':e.y+=512-M-(b.y+b.h);break;
  case 'fh':ensureC(sel);e.sx=-e.sx;break;case 'fv':ensureC(sel);e.sy=-e.sy;break}
 draw()}
$('#props').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act(b.dataset.a,b)});
function mix(a,b){const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round((v+B[i])/2).toString(16).padStart(2,'0')).join('')}
$('#layers').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){sel=+b.dataset.l;draw()}});
/* add shapes */
const FONTS=[['Heavy sans','Arial Black,Arial,Helvetica,sans-serif'],['Clean sans','Helvetica,Arial,sans-serif'],['Rounded','Trebuchet MS,Verdana,sans-serif'],['Serif','Georgia,Times New Roman,serif'],['Typewriter','Courier New,Courier,monospace'],['Condensed','Impact,Haettenschweiler,Arial Narrow,sans-serif']];
const SH={Circle:()=>({k:'circle',cx:0,cy:0,r:50}),Square:()=>({k:'rect',gx:-50,gy:-50,gw:100,gh:100,gr:0}),Rounded:()=>({k:'rect',gx:-50,gy:-50,gw:100,gh:100,gr:22}),
 Triangle:()=>({k:'poly',pts:'0,-48 48,40 -48,40'}),Star:()=>({k:'poly',pts:S5(0,4,50,21)}),Heart:()=>({k:'path',d:HEART}),
 Ring:()=>({k:'circle',cx:0,cy:0,r:44,f:'none',st:1}),Line:()=>({k:'rect',gx:-50,gy:-4,gw:100,gh:8,gr:4}),Text:()=>({k:'text',t:'Aa',tx:0,ty:22,fs:60,fw:900}),Spiral:()=>({k:'path',d:spiralD(0,0,46,3),spiral:{cx:0,cy:0,R:46,turns:3},st:1})};
$('#addTools').innerHTML=Object.keys(SH).map(n=>`<button class="btn" data-add="${n}">${n}</button>`).join('');
$('#addTools').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;snap();const s=SITES[ED.si],g=SH[b.dataset.add](),ring=g.st;delete g.st;
 const el=base({...g,sc:1.6,name:b.dataset.add,f:ring?'none':s.pal[1],s:ring?s.pal[0]:null,w:ring?10:0});ED.els.push(el);sel=ED.els.length-1;draw()});
$('#addMotifs').addEventListener('click',e=>{const b=e.target.closest('[data-motif]');if(!b)return;snap();const n=ED.els.length;ED.els.push(...place(SITES[ED.si],+b.dataset.motif,256,256,200,'onL'));sel=n;draw();toast('Added — each part is its own layer you can move or recolor')});
/* drag */
let drag=null;
cv.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-i]');if(!g){sel=-1;draw();return}const i=+g.dataset.i;sel=i;const el=ED.els[i];snap();drag={i,x0:el.x,y0:el.y,px:e.clientX,py:e.clientY,b:box(i),moved:false};cv.setPointerCapture(e.pointerId);draw()});
cv.addEventListener('pointermove',e=>{if(!drag)return;const r=cv.getBoundingClientRect(),s=512/r.width;let dx=(e.clientX-drag.px)*s,dy=(e.clientY-drag.py)*s;if(Math.abs(dx)+Math.abs(dy)>1)drag.moved=true;
 const cx=drag.b.x+drag.b.w/2+dx,cy=drag.b.y+drag.b.h/2+dy;guide={};if(Math.abs(cx-256)<7){dx+=256-cx;guide.v=1}if(Math.abs(cy-256)<7){dy+=256-cy;guide.h=1}
 const el=ED.els[drag.i];el.x=drag.x0+dx;el.y=drag.y0+dy;draw()});
const endDrag=()=>{if(drag&&!drag.moved)hist.pop();drag=null;guide=null;if(ED)draw()};
cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
/* history, keys, buttons */
$('#undo').onclick=()=>{if(!hist.length)return toast('Nothing to undo');fut.push(JSON.stringify(ED.els));ED.els=JSON.parse(hist.pop());if(sel>=ED.els.length)sel=-1;draw()};
$('#redo').onclick=()=>{if(!fut.length)return toast('Nothing to redo');hist.push(JSON.stringify(ED.els));ED.els=JSON.parse(fut.pop());if(sel>=ED.els.length)sel=-1;draw()};
document.addEventListener('keydown',e=>{if(!ED)return;const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);const mod=e.ctrlKey||e.metaKey;
 if(mod&&e.key.toLowerCase()==='z'){e.preventDefault();(e.shiftKey?$('#redo'):$('#undo')).click();return}
 if(mod&&e.key.toLowerCase()==='y'){e.preventDefault();$('#redo').click();return}
 if(typing)return;
 if(mod&&e.key.toLowerCase()==='d'){e.preventDefault();act('dup');return}
 if(e.key==='Escape'){if(sel>=0){sel=-1;draw()}else $('#edCancel').click();return}
 if(sel<0)return;
 if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();act('del');return}
 const st=e.shiftKey?10:1,m={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[e.key];
 if(m){e.preventDefault();if(!e.repeat)snap();ED.els[sel].x+=m[0];ED.els[sel].y+=m[1];draw()}});
$('#edCancel').onclick=()=>{if(hist.length&&!edConfirm.open){edConfirm();return}closeEd()};
function edConfirm(){edConfirm.open=true;toast('Unsaved changes — press Back again to discard, or Save to keep them.',3500);setTimeout(()=>edConfirm.open=false,3500)}
$('#edSave').onclick=()=>{const s=SITES[ED.si],si=ED.si,i=ED.i,k=s.id+':'+i;ST0.edits[k]=ED.els;persist();closeEd();renderSites();renderGrid();const f=ST0.finals[s.id];if(f===i||(f===FC&&fsrcOf(s)===i)){toast('Saved — updating the live icon…',0);pushLive(si,f)}else toast('Saved')};
async function revertIcon(si,i){const s=SITES[si],k=s.id+':'+i;if(!ST0.edits[k])return toast('This icon has no edits.');if(!confirm('Revert “'+labelOf(si,i)+'” to its original design? Your edits to it will be removed.'))return;delete ST0.edits[k];if(i<20&&fsrcOf(s)===i)delete ST0.edits[s.id+':'+FC];persist();renderSites();renderGrid();const f=ST0.finals[s.id];if(f===i||(f===FC&&fsrcOf(s)===i)){toast('Reverted — updating the live icon…',0);pushLive(si,f)}else toast('Reverted to the original design')}
$('#edReset').onclick=()=>{snap();const s0=SITES[ED.si];iconsOf(ED.si);if(ED.i===FC){const b=fsrcOf(s0);ED.els=recolorPal(ST0.edits[s0.id+':'+b]||gen[s0.id][b],s0.pal,s0.sp)}else ED.els=clone(gen[s0.id][ED.i]);sel=-1;draw();toast('Back to the original design — press Save to keep it (a starred icon then updates on the website)')};
$('#edPng').onclick=()=>pngOut(ED.els,fileOf(ED.si,ED.i));
$('#edSvg').onclick=()=>save(fileOf(ED.si,ED.i)+'.svg',iconSvg(ED.els,'x'));
$('#edFinal').onclick=()=>{setFinal(ED.si,ED.i);finBtn()};

renderSites();renderGrid();
}
