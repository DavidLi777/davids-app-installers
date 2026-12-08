// =====================================================================
//  EVENT HORIZON — game layer: campaign, contracts, infinite survey
// =====================================================================
(()=>{
"use strict";
const sim=window.__sim, ST=window.STORY;
if(!sim||!ST){console.error('game: engine or story missing');return;}
const S=sim.S;
const YR=3.15576e7, C=299792458;
const $=id=>document.getElementById(id);
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]), norm=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
const D2R=Math.PI/180, esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fN=sim.fmtNum, fT=sim.fmtTime, fD=sim.fmtDist, fG=sim.fmtG;
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const hashStr=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};

// ---------------------------------------------------------------- save
const SAVE_KEY='event-horizon-save-v1';
const blankSave=()=>({next:'1-1',done:{},stars:{},credits:0,up:{fuel:0,drive:0,hull:0,sensor:0,drone:0},
  homeYears:0,earthYears:0,codex:{},seenAct:{},choice:null,complete:false,endings:{},contractsDone:0,
  inf:{best:0,bestScore:0,runs:0,daily:{}},stats:{missions:0,nearMiss:0,deepest:1e9}});
let mem=null;
function loadSave(){try{const t=localStorage.getItem(SAVE_KEY);if(t)return Object.assign(blankSave(),JSON.parse(t));}catch(e){}return mem||blankSave();}
function save(){mem=G.save;try{localStorage.setItem(SAVE_KEY,JSON.stringify(G.save));}catch(e){}}

// ---------------------------------------------------------------- upgrades
const UPG={
 fuel:{name:'Fuel tanks',desc:'+25% Δv per level'},
 drive:{name:'Drive',desc:'+30% thrust per level'},
 hull:{name:'Tidal compensators',desc:'Hull rating: 200 → 500 → 1,200 → 3,000 → 8,000 → 20,000 g'},
 sensor:{name:'Navigation sensors',desc:'Longer predicted path, +10% near-miss score'},
 drone:{name:'Drone frame',desc:'Drone tidal rating ×2 per level'}};
const UCOST=[500,1200,2600,5200,9500];
const HULL=[200,500,1200,3000,8000,20000];
const rating=(vessel)=>vessel==='drone'?5e6*Math.pow(2,G.save.up.drone):HULL[G.save.up.hull];
const vesselL=v=>v==='drone'?0.3:2;

// ---------------------------------------------------------------- game state
const G={save:loadSave(),mode:null,spec:null,active:false,objs:[],oi:0,hull:1,fuel0:1,ballast:0,penrose:0,
  t0:0,score:0,combo:1,lastEvent:-1e9,nm:{},traj:[],trajCap:false,radioQ:[],radioCur:null,radioEnd:0,
  result:null,run:null,frame:0,lastT:0,deployReq:false,ended:false,contracts:[],hint:''};
const MAP=ST.MISSIONS.reduce((m,x)=>(m[x.id]=x,m),{});
const storyOrder=ST.MISSIONS.filter(m=>!/^5-6[bc]$/.test(m.id)).map(m=>m.id);
const gapi={get years(){return homeYearsNow();},age:c=>homeYearsNow()-ST.PEOPLE[c].born,alive:c=>homeYearsNow()-ST.PEOPLE[c].born<ST.PEOPLE[c].dies};
function homeYearsNow(){return G.save.homeYears+(G.active&&(G.mode==='story'||G.mode==='contract')?S.tInf*sim.Tg()/YR:0);}

// ---------------------------------------------------------------- styles + DOM
const css=document.createElement('style');
css.textContent=`
#g-ov{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
#g-top{position:fixed;top:256px;right:12px;z-index:3;width:min(380px,34vw);pointer-events:none;font-size:12px;display:none}
#g-top .t{font-size:11px;letter-spacing:.2em;color:#ffb347;text-transform:uppercase;margin-bottom:4px}
#g-top .o{line-height:1.55;color:#cfefff}#g-top .o.d{color:#6f9;text-decoration:line-through;opacity:.7}#g-top .o.c{color:#fff}
#g-top .o .pr{float:right;color:#ffb347;font-variant-numeric:tabular-nums}
.gbar{height:5px;background:rgba(159,232,255,.15);margin:2px 0 5px;position:relative;border-radius:2px}.gbar i{position:absolute;inset:0 auto 0 0;border-radius:2px}
.grow{display:flex;justify-content:space-between;gap:10px;font-size:11px;color:rgba(159,232,255,.7)}
#g-radio{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:3;width:min(560px,46vw);display:none;pointer-events:none}
#g-radio .who{font-size:10px;letter-spacing:.22em;margin-bottom:3px}#g-radio .txt{font-size:13.5px;line-height:1.5;color:#f2fbff;min-height:20px}
#g-pop{position:fixed;left:50%;top:38%;transform:translateX(-50%);z-index:3;pointer-events:none;text-align:center}
#g-pop div{font-size:15px;letter-spacing:.18em;color:#ffe08a;text-shadow:0 0 10px rgba(255,160,40,.8),0 0 2px #000;animation:gp 2.4s forwards}
@keyframes gp{0%{opacity:0;transform:translateY(10px)}10%{opacity:1;transform:none}75%{opacity:1}100%{opacity:0;transform:translateY(-24px)}}
#g-screen{position:fixed;inset:0;z-index:20;display:none;overflow:auto;background:radial-gradient(ellipse at 50% 30%,rgba(10,20,35,.55),rgba(0,0,0,.92));padding:24px 0}
#g-screen .card{margin:auto}
.gmenu{display:grid;gap:10px;max-width:420px;margin:18px 0}
.gmenu button{text-align:left}
.gsub{font-size:12px;color:rgba(159,232,255,.6);margin:-2px 0 10px;line-height:1.6}
.ggrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin:10px 0}
.gbox{border:1px solid rgba(159,232,255,.2);border-radius:4px;padding:10px 12px;background:rgba(159,232,255,.03);font-size:12px;line-height:1.55;color:#cfefff}
.gbox h3{margin:0 0 4px;font-size:13px;color:#fff;font-weight:600;letter-spacing:.05em}
.gbox button{margin-top:8px;padding:7px 14px;font-size:11px;letter-spacing:.15em}
.gbox.lock{opacity:.45}
.gtag{display:inline-block;font-size:10px;letter-spacing:.15em;color:#ffb347;border:1px solid rgba(255,179,71,.4);padding:1px 6px;border-radius:2px;margin-right:6px}
.gstars{color:#ffd76a;letter-spacing:.1em}
.gobj{margin:8px 0;padding-left:0;list-style:none}.gobj li{margin:3px 0;color:#e9fbff}.gobj li:before{content:"▸ ";color:#ffb347}
.gstory{white-space:pre-line;font-size:14px;line-height:1.8;color:#e9fbff;max-width:680px}
.gcrew{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;margin:6px 0 2px}.gcrew span b{color:#fff}
.gx{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:11}
@media(max-width:700px){#g-top{width:92vw;right:4vw;top:auto;bottom:190px}#g-radio{width:92vw;bottom:auto;top:12px}}
`;
document.head.appendChild(css);
const ov=document.createElement('canvas');ov.id='g-ov';document.body.appendChild(ov);
const octx=ov.getContext('2d');
for(const [id,cls] of [['g-top','panel'],['g-radio','panel'],['g-pop',''],['g-screen','']]){const d=document.createElement('div');d.id=id;if(cls)d.className=cls;document.body.appendChild(d);}
// "main menu" button on the free-flight launcher
{const b=document.createElement('button');b.className='ghost';b.textContent='◂ Main menu';b.style.marginRight='10px';b.onclick=()=>{$('overlay').style.display='none';showMenu();};
 const go=$('go');go.parentNode.insertBefore(b,go);}
function pop(t){const d=document.createElement('div');d.textContent=t;$('g-pop').appendChild(d);setTimeout(()=>d.remove(),2500);}
function screen(html){const s=$('g-screen');s.innerHTML=html;s.style.display='block';s.scrollTop=0;}
function hideScreen(){$('g-screen').style.display='none';}
$('g-screen').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;sim.initAudio();ACT[b.dataset.a]?.(b.dataset.v);});

// ---------------------------------------------------------------- geodesics for objects / prediction
const ZERO=[0,[0,0,0]];
function stepGeo(st,h){
  const d=sim.deriv,k1=d(st.q,st.pt,st.p,ZERO);
  const k2=d(add(st.q,mul(k1.dq,h/2)),st.pt,add(st.p,mul(k1.dp,h/2)),ZERO);
  const k3=d(add(st.q,mul(k2.dq,h/2)),st.pt,add(st.p,mul(k2.dp,h/2)),ZERO);
  const k4=d(add(st.q,mul(k3.dq,h)),st.pt,add(st.p,mul(k3.dp,h)),ZERO);
  for(let i=0;i<3;i++){st.q[i]+=h/6*(k1.dq[i]+2*k2.dq[i]+2*k3.dq[i]+k4.dq[i]);st.p[i]+=h/6*(k1.dp[i]+2*k2.dp[i]+2*k3.dp[i]+k4.dp[i]);}
  return k1;
}
function stateAt(q,V){const m=sim.ksM(q),lV=dot(m.l,V),arg=1-dot(V,V)-m.f*(1+lV)*(1+lV);
  if(arg<=1e-9){const s=Math.sqrt(1+m.f);return {q:q.slice(),p:[0,0,0],pt:-1/s};}
  const ut=1/Math.sqrt(arg);return {q:q.slice(),pt:ut*(-1+m.f*(1+lV)),p:add(V,mul(m.l,m.f*(1+lV))).map(v=>v*ut)};}
function placeQ(at){return sim.posKS(at.r,(at.th??90)*D2R,(at.ph??0)*D2R);}
function initVel(q,at){
  const a=sim.spin,r=sim.ksM(q).r;
  if(at.mode==='circ'||at.mode==='orbit'){
    const inc=(at.inc||0)*D2R,qc=[q[0],q[1],0],t0=norm(cross([0,0,1],qc.some(v=>v)?qc:[1,0,0]));
    const t=add(mul(t0,Math.cos(inc)),mul([0,0,1],Math.sin(inc)));
    const Om=1/(Math.pow(r,1.5)+a*Math.cos(inc));
    return mul(t,Om*(a<1e-6?len(q):Math.hypot(q[0],q[1])));
  }
  if(at.mode==='radial')return mul(norm(q),-(at.v||0));
  return [0,0,0];
}

// ---------------------------------------------------------------- launching a mission
function actOf(spec){return ST.ACTS[(spec.act||1)-1];}
function launch(spec,mode){
  hideScreen();
  G.spec=spec;G.mode=mode;G.runId=(G.runId||0)+1;
  const custom=spec.bhObj;
  if(custom){let i=G.infIdx;if(i==null){i=G.infIdx=sim.addBH(custom);}else sim.BHS[i]=custom;sim.selectBH(i);}
  else sim.selectBH(spec.bhIndex??actOf(spec).bh);
  const spin=spec.spin??(custom?custom.spin:actOf(spec).spin);
  sim.setSpin(spin);
  window.__gameActive=true;window.__paused=false;window.__noAutopilot=!!(spec.mods&&spec.mods.includes('manual'));
  sim.beginFlight();sim.reset();
  $('s_inv').checked=true;$('br').style.display='none';
  $('s_disk').checked=!(spec.mods&&spec.mods.includes('dark'));
  $('s_dt').value=spec.disk?.temp??6800;$('s_dout').value=spec.disk?.out??28;
  if(spec.jet!=null)$('s_jet').checked=spec.jet;
  // ship
  const at=Object.assign({},spec.start);
  if(at.mode==='orbit'&&sim.spin>1e-6)at.th=90;
  const q=placeQ(at);
  if(at.mode==='hover'||at.mode==='rest'){S.q=q;if(!sim.setVel([0,0,0])){S.p=[0,0,0];}sim.hover=at.mode==='hover';}
  else{const st=stateAt(q,initVel(q,at.mode==='orbit'?{mode:'orbit',inc:0}:at));S.q=st.q;S.p=st.p;S.pt=st.pt;sim.hover=false;}
  S.qo=sim.lookQuat(mul(sim.toW(S.q),-1),[0,1,0]);
  S.tau=0;S.t=0;S.tInf=0;S.tauH=null;S.maxTidal=0;S.dead=false;
  const up=G.save.up;
  G.fuel0=spec.fuel*(1+0.25*up.fuel)*(spec.mods&&spec.mods.includes('half')?0.5:1);S.fuel=G.fuel0;
  sim.thrust=spec.thrust*Math.pow(1.3,up.drive);
  G.vessel=spec.vessel||'ship';G.rating=(spec.hull||rating(G.vessel))*(spec.mods&&spec.mods.includes('brittle')?0.3:1);G.L=vesselL(G.vessel);window.__tidalRating=G.rating*(G.L===2?1:2/G.L);
  G.prevZ=null;S.docked=at.mode==='hover';
  G.hull=1;G.ballast=spec.ballast||0;G.penrose=0;G.score=0;G.combo=1;G.lastEvent=-1e9;G.nm={};G.ended=false;G.result=null;
  const r0=sim.ksM(S.q).r;
  sim.warp=(spec.speed||2*Math.PI*Math.pow(Math.max(r0,3),1.5)/(at.mode==='orbit'?90:240))*sim.Tg();
  sim.camMode='chase';
  // objects
  G.objs=(spec.objects||[]).map(o=>{const q=placeQ(o.at);const st=o.at.mode==='static'?{q,p:[0,0,0],pt:-1}:stateAt(q,initVel(q,o.at));return Object.assign({},o,{st,lost:false,got:false});});
  G.lastT=S.t;
  G.goals=spec.obj.map(o=>Object.assign({},o,{_:{}}));G.oi=0;
  G.cons=(spec.cons||[]).map(c=>Object.assign({},c));
  G.allowHorizon=G.cons.some(c=>c.t==='allowHorizon');
  G.radioQ=[];G.radioCur=null;say(spec.radio?.start);
  G.active=true;G.frame=0;G.traj=[];
  $('g-top').style.display='block';
  if(spec.codex)spec.codex.forEach(c=>c!=='einstein'&&c!=='penrose'&&unlock(c));
  try{const p=$('c').requestPointerLock?.();if(p&&p.catch)p.catch(()=>{});}catch(e){}
}
function endFlight(){window.__tidalRating=undefined;G.active=false;window.__gameActive=false;window.__paused=false;sim.running=false;$('g-top').style.display='none';$('g-radio').style.display='none';
  octx.clearRect(0,0,ov.width,ov.height);document.exitPointerLock?.();}

// ---------------------------------------------------------------- radio
function say(lines){if(!lines)return;for(const [w,t] of lines){const txt=typeof t==='function'?t(gapi):t;if(txt)G.radioQ.push({w,txt});}}
function radioTick(now){
  const box=$('g-radio');
  if(!G.radioCur||now>G.radioEnd){G.radioCur=G.radioQ.shift()||null;if(G.radioCur){G.radioStart=now;G.radioEnd=now+2600+G.radioCur.txt.length*45;}}
  if(!G.radioCur){box.style.display='none';return;}
  const c=ST.CHAR[G.radioCur.w]||ST.CHAR.A,n=Math.min(G.radioCur.txt.length,Math.floor((now-G.radioStart)/18));
  box.style.display='block';
  box.innerHTML=`<div class="who" style="color:${c.col}">${esc(c.name)}</div><div class="txt">${esc(G.radioCur.txt.slice(0,n))}</div>`;
}

// ---------------------------------------------------------------- codex
function unlock(id){if(!ST.CODEX[id]||G.save.codex[id])return;G.save.codex[id]=1;save();pop('CODEX · '+ST.CODEX[id].t.toUpperCase());}

// ---------------------------------------------------------------- per-frame game logic
let lastNow=performance.now();
function tick(now){
  const dtR=Math.min(0.1,(now-lastNow)/1000);lastNow=now;
  resizeOv();
  if(G.setPause&&$('settings').style.display!=='block'){G.setPause=false;window.__paused=false;}
  if(G.active){
    radioTick(now);
    const ph=!!window.__photoActive;$('g-top').style.display=ph?'none':'block';ov.style.display=ph?'none':'block';
    if(!window.__paused&&!ph&&!G.ended)logic(dtR);
    if(!ph)drawOverlay();
    if(G.frame++%4===0&&!ph)drawTop();
  }
  requestAnimationFrame(tick);
}
function resizeOv(){const dpr=Math.min(devicePixelRatio||1,2),W=Math.floor(innerWidth*dpr),H=Math.floor(innerHeight*dpr);if(ov.width!==W||ov.height!==H){ov.width=W;ov.height=H;}}
function shipInfo(){
  const m=sim.ksM(S.q),r=m.r,U=sim.upU(S.q,S.pt,S.p),E=-S.pt;
  const vst=m.f<1?Math.sqrt(Math.max(0,1-(1-m.f)/(E*E))):null;
  return {m,r,U,E,vst,w:sim.toW(S.q),rp:sim.rPlus(),tg:sim.tidalG(r,G.L)};
}
function integrateObjects(){
  let dtC=S.t-G.lastT;G.lastT=S.t;if(dtC<=0)return;
  for(const o of G.objs){
    if(o.lost||o.got||o.at.mode==='static')continue;
    let rem=dtC,n=0;
    while(rem>0&&n++<300){const st=o.st,r=sim.ksM(st.q).r;
      const d=sim.deriv(st.q,st.pt,st.p,ZERO),ut=Math.max(d.dt,1e-9);
      const h=Math.min(rem/ut,0.012*Math.pow(r,1.5),0.02*r/(len(d.dq)+1e-12));
      stepGeo(st,h);rem-=h*ut;
      if(sim.ksM(st.q).r<sim.rPlus()*1.001){o.lost=true;unlock('horizonView');break;}}
  }
}
function objQ(id){const o=G.objs.find(o=>o.id===id);return o?o.st.q:null;}
function catchR(r){return Math.max(0.6,0.035*r);}
function fail(why){if(G.ended)return;G.ended=true;G.result={ok:false,why};say(G.spec.radio?.fail);const id=G.runId;setTimeout(()=>{if(G.runId===id)debrief();},1400);}
function win(){if(G.ended)return;G.ended=true;G.result={ok:true};say(G.spec.radio?.win);const id=G.runId;setTimeout(()=>{if(G.runId===id)debrief();},G.spec.ending?600:1800);}

function logic(dt){
  integrateObjects();
  const I=shipInfo(),{r,m,rp}=I;
  const goal=G.goals[G.oi];
  // hull: tides
  if(I.tg>G.rating&&!(r<rp&&G.allowHorizon)){G.hull-=dt*0.3*Math.log10(I.tg/G.rating+1);}
  if(I.tg>G.rating*0.8)unlock('tidal');
  // disk crossing heat
  const z=S.q[2];
  if(G.prevZ!=null&&G.prevZ*z<0&&$('s_disk').checked){const rc=Math.sqrt(Math.max(0,dot(S.q,S.q)-sim.spin*sim.spin));const rin=sim.rISCO(),rout=+$('s_dout').value;
    if(rc>rin*0.85&&rc<rout){const T=8500*Math.pow(rc,-0.75)*Math.pow(Math.max(0,1-Math.sqrt(rin/rc)),0.25)/(Math.pow(rin*49/36,-0.75)*Math.pow(1-Math.sqrt(36/49),0.25));
      const dmg=Math.min(0.25,0.05*Math.pow(T/6000,2));G.hull-=dmg;pop('DISK CROSSING · HULL −'+Math.round(dmg*100)+'%');
      if(goal&&goal.t==='cross'&&rc>=goal.rmin&&rc<=goal.rmax){goal._.n=(goal._.n||0)+1;}}}
  G.prevZ=z;
  if(G.hull<=0){G.hull=0;fail(G.vessel==='drone'?'The drone broke apart.':'The hull failed.');return;}
  // horizon
  if(r<rp){unlock('inside');if(!G.allowHorizon){fail('Lost beyond the event horizon. No signal can ever come back out.');return;}}
  // live codex
  if(r<200)unlock('shadow');if(r<sim.rPhPro()*1.3)unlock('photon');if(r<sim.rISCO())unlock('isco');
  if(m.f>=1&&r>rp)unlock('ergo');if(sim.spin>0.5&&r<8)unlock('frameDrag');if(I.vst>0.3)unlock('aberration');
  if(m.f<1&&I.U.ut*Math.sqrt(1-m.f)>0&&I.U.ut>2&&r>rp)unlock('dilation');
  if(sim.bh().star)unlock('companion');
  nearMiss(I,dt);
  // constraints
  for(const c of G.cons){
    if(c.t==='hullMin'&&G.hull<c.v){fail(`Hull dropped below ${Math.round(c.v*100)}%.`);return;}
    if(c.t==='rmin'&&r<c.r){fail(`You dropped below ${c.r} M.`);return;}
    if((c.t==='deadline'||c.t==='race')&&S.tInf>c.M){fail(c.t==='race'?'The Kestrel got there first.':'Deadline missed.');return;}
  }
  if(goal&&goal.t==='escape'&&goal.fuelMin&&S.fuel<goal.fuelMin){fail('Not enough Δv left for departure.');return;}
  // objective
  if(!goal){win();return;}
  if(evalGoal(goal,I,dt)){
    goal.done=true;G.oi++;say(G.spec.radio?.['o'+(G.oi-1)]);
    if(goal.t==='penrose')unlock('penrose');if(goal.t==='align')unlock('einstein');
    if(G.oi>=G.goals.length)win();else pop('OBJECTIVE COMPLETE');
  }
}
function evalGoal(o,I,dt){
  const _=o._,r=I.r;
  switch(o.t){
    case'reach':{const q=o.id?objQ(o.id):placeQ(o.pos);_.d=len(sub(S.q,q));return _.d<o.rad;}
    case'orbits':{const ph=Math.atan2(S.q[1],S.q[0]);if(_.ph!=null){let d=ph-_.ph;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;
        if(r>=o.rmin&&r<=o.rmax)_.acc=(_.acc||0)+d;else{if(Math.abs(_.acc||0)>0.5)pop('LEFT THE ORBIT BAND · COUNT RESET');_.acc=0;}}
      _.ph=ph;const s=(o.retro?-1:1)*(_.acc||0);_.p=Math.max(0,s)/(2*Math.PI*o.n);return _.p>=1;}
    case'dive':{if(!_.ph&&r<=o.rmax){_.ph=1;pop('DEPTH REACHED · NOW CLIMB OUT');}return _.ph&&r>=o.rout;}
    case'hold':{const dTau=S.tau-(_.lt??S.tau);_.lt=S.tau;if(r>=o.rmin&&r<=o.rmax)_.acc=(_.acc||0)+dTau;else _.acc=0;_.p=_.acc/o.tau;return _.acc>=o.tau;}
    case'scan':{const C=sim.camBasis();let tgt;
      if(o.target==='bh')tgt=mul(C.pos,-1);else if(o.target==='star'){const s=sim.starState();if(!s)return false;tgt=sub(sim.toW(s.pos),C.pos);}else tgt=sub(sim.toW(objQ(o.target)),C.pos);
      const ang=Math.acos(Math.max(-1,Math.min(1,dot(norm(tgt),C.f))))/D2R;
      const th=Math.acos(Math.min(1,Math.abs(C.pos[1])/len(C.pos)))/D2R;
      const ok=ang<o.ang&&(!o.rmax||r<=o.rmax)&&(!o.thmax||th<=o.thmax);
      _.acc=ok?(_.acc||0)+dt:Math.max(0,(_.acc||0)-dt*2);_.p=_.acc/o.secs;_.why=!o.rmax||r<=o.rmax?(o.thmax&&th>o.thmax?`get within ${o.thmax}° of the axis`:(ang>=o.ang?`aim ${fN(ang,1)}° off`:'')):`get inside ${o.rmax} M`;
      if(o.thmax&&th<=o.thmax&&$('s_jet').checked)unlock('beaming');
      return _.acc>=o.secs;}
    case'collect':{let n=0;for(const id of o.ids){const ob=G.objs.find(x=>x.id===id);if(!ob)continue;
        if(!ob.got&&!ob.lost&&len(sub(S.q,ob.st.q))<catchR(r)){ob.got=true;pop('RECOVERED · '+ob.label.toUpperCase());say(G.spec.radio?.['c'+o.ids.indexOf(id)]);}
        if(ob.lost&&!ob.got){fail(ob.label+' was lost beyond the horizon.');return false;}if(ob.got)n++;}
      _.n=n;_.p=n/o.ids.length;return n>=o.ids.length;}
    case'rescue':{const ob=G.objs.find(x=>x.id===o.id);const ro=sim.ksM(ob.st.q).r;
      if(len(sub(S.q,ob.st.q))<catchR(r)){ob.got=true;return true;}
      if(ro<o.rcrit||ob.lost){ob.lost=true;fail(ob.label+' was lost.');}_.ro=ro;return false;}
    case'escape':return r>=o.r;
    case'homeAtLeast':{const hy=S.tInf*sim.Tg()/YR,sy=S.tau*sim.Tg()/YR;_.hy=hy;_.sy=sy;_.p=hy/o.years;
      const cap=o.years*YR*0.5;if(sim.warp>cap)sim.warp=cap;            // keep ≥ ~1 s of real time per 3% of the target
      if(hy>=o.years&&(!o.shipMaxYears||sy<=o.shipMaxYears))return true;
      if(o.shipMaxYears&&sy>o.shipMaxYears){fail(`${fN(sy,2)} years passed aboard. The limit was ${o.shipMaxYears}. Orbit deeper, where time runs slower for you.`);return false;}
      return false;}
    case'penrose':_.p=G.penrose/o.gain;return G.penrose>=o.gain;
    case'ergo':{const dTau=S.tau-(_.lt??S.tau);_.lt=S.tau;if(I.m.f>=1&&r>I.rp)_.acc=(_.acc||0)+dTau;_.p=(_.acc||0)/o.tau;return _.p>=1;}
    case'jet':{const dTau=S.tau-(_.lt??S.tau);_.lt=S.tau;const az=Math.abs(S.q[2]),Rc=Math.hypot(S.q[0],S.q[1]),wd=.45+.11*Math.pow(az,.85);
      const ok=az>=o.zmin&&Rc<wd;_.in=ok;if(ok){_.acc=(_.acc||0)+dTau;unlock('jet');}_.p=(_.acc||0)/o.tau;return _.p>=1;}
    case'align':{const s=sim.starState();if(!s)return false;const a=Math.acos(Math.max(-1,Math.min(1,dot(norm(mul(S.q,-1)),norm(sub(s.pos,S.q))))))/D2R;_.a=a;return a<o.ang&&(!o.rmax||r<=o.rmax);}
    case'speed':_.v=I.vst||0;return I.vst!=null&&I.vst>=o.v&&r>=o.rmin;
    case'cross':_.p=(_.n||0)/o.n;return (_.n||0)>=o.n;
    case'horizon':return r<I.rp;
    case'transmit':{if(r<I.rp&&sim.keys.KeyT)_.acc=(_.acc||0)+dt;_.p=(_.acc||0)/o.secs;return _.p>=1;}
    case'deploy':{if(G.deployReq){G.deployReq=false;if(r>=o.rmin&&r<=o.rmax&&Math.abs(S.q[2])<=o.ztol){pop('RELAY DEPLOYED');return true;}
        pop(`DEPLOY FAILED · need r ${o.rmin}–${o.rmax} M, |height| < ${o.ztol} M`);}return false;}
  }
  return false;
}
// ---------------------------------------------------------------- near-miss scoring
function event(name,pts){const now=performance.now()/1000;G.combo=now-G.lastEvent<25?Math.min(4,G.combo+0.5):1;G.lastEvent=now;
  const s=Math.round(pts*G.combo*(1+0.1*G.save.up.sensor));G.score+=s;G.save.stats.nearMiss++;pop(`${name} +${s}${G.combo>1?'  ×'+G.combo:''}`);}
function nearMiss(I,dt){
  const nm=G.nm,r=I.r,rp=I.rp,rph=sim.rPhPro();
  if(r<rp)return;
  if(r<rp*1.8){nm.h=Math.min(nm.h??1e9,r);}else if(nm.h!=null&&r>rp*3){event('HORIZON SKIM',Math.round(500*(rp*1.8)/nm.h));nm.h=null;}
  if(r<rph*1.25)nm.p=1;else if(nm.p&&r>rph*2.2){event('PHOTON ORBIT PASS',260);nm.p=0;}
  const rc=Math.hypot(S.q[0],S.q[1]);
  if($('s_disk').checked&&Math.abs(S.q[2])<0.04*r&&rc>sim.rISCO()&&rc<+$('s_dout').value){nm.d=(nm.d||0)+dt;if(nm.d>1.2){event('DISK THREAD',45);nm.d=0;}}
  if(I.tg>G.rating*0.7)nm.t=1;else if(nm.t&&I.tg<G.rating*0.2){event('TIDAL SURVIVOR',220);nm.t=0;}
  if(r<G.save.stats.deepest*1 && G.mode!=='free'){G.save.stats.deepest=Math.min(G.save.stats.deepest,r/rp);}
}

// ---------------------------------------------------------------- keys
window.__gameKey=code=>{
  if(!G.active)return false;
  if(window.__photoActive)return true;
  if(code==='KeyR'){restart();return true;}
  if(code==='KeyJ')return true;
  if(code==='Enter'){G.radioEnd=0;return true;}
  if(code==='KeyG'){const g=G.goals[G.oi];if(g&&g.t==='deploy'){G.deployReq=true;}else eject();return true;}
  return false;
};
addEventListener('keydown',e=>{if(e.code==='Escape'&&G.active&&!G.ended&&!window.__photoActive){togglePause();}});
window.__onDeath=kind=>{
  if(!G.active){return;}
  if(kind==='inner')unlock('inner');
  const g=G.goals[G.oi];
  if(G.spec.ending&&G.oi>=G.goals.length){return;}
  fail(kind==='tidal'?'Torn apart by tidal forces.':kind==='inner'?'Reached the inner horizon. Known physics ends here.':'Reached the singularity.');
};
window.__warpCap=()=>{const o=G.active&&G.goals&&G.goals[G.oi];return o&&o.t==='homeAtLeast'?o.years*YR*0.5:Infinity;};
window.__onHorizonHook=()=>{if(G.active&&G.allowHorizon){sim.warp=Math.min(sim.warp,0.02*sim.Tg());}};
function eject(){
  if(G.ballast<=0){pop('NO BALLAST LEFT');return;}
  G.ballast--;
  const F=sim.frame(S.q,S.p),back=sim.toK(sim.qrot(S.qo,[0,0,1])),ve=0.95,ge=1/Math.sqrt(1-ve*ve);
  const ue=mul(back,ge*ve),W=F.W,g=F.g,wa=dot(W,ue);
  const U0=g*ge+wa,Uv=add(ue,mul(W,ge+wa/(g+1)));
  const p=sim.lowerFromFrame(F.m,U0,Uv),E=-p[0];
  if(E<0){const gain=-E*0.04;G.penrose+=gain;S.fuel+=gain*2;pop(`PENROSE GAIN · ejecta energy ${fN(E,3)} · +${fN(gain*2,3)} c Δv`);}
  else pop(`EJECTA ENERGY +${fN(E,3)} · NO GAIN · go deeper, move with the spin, eject backward`);
}

// ---------------------------------------------------------------- prediction + overlay
function predict(){
  if(G.spec.mods&&G.spec.mods.includes('blackout')){G.traj=[];return;}
  const st={q:S.q.slice(),p:S.p.slice(),pt:S.pt},r0=sim.ksM(st.q).r,rp=sim.rPlus(),N=220*(1+0.5*G.save.up.sensor);
  const pts=[sim.toW(st.q)];let ang=0,ph=Math.atan2(st.q[1],st.q[0]);G.trajCap=false;
  for(let i=0;i<N;i++){const r=sim.ksM(st.q).r;const d=sim.deriv(st.q,st.pt,st.p,ZERO);
    const h=Math.min(0.06*Math.pow(r,1.5),0.08*r/(len(d.dq)+1e-12));stepGeo(st,h);
    const rn=sim.ksM(st.q).r;pts.push(sim.toW(st.q));
    const p2=Math.atan2(st.q[1],st.q[0]);let dd=p2-ph;if(dd>Math.PI)dd-=2*Math.PI;if(dd<-Math.PI)dd+=2*Math.PI;ang+=Math.abs(dd);ph=p2;
    if(rn<rp*1.01){G.trajCap=true;break;}if(rn>Math.max(4*r0,r0+400)||ang>2.2*Math.PI)break;}
  G.traj=pts;
}
function project(pw,C,W,H,tf,asp){const d=sub(pw,C.pos),z=dot(d,C.f);return {x:W/2*(1+dot(d,C.r)/(Math.abs(z)||1e-9)/(tf*asp)),y:H/2*(1-dot(d,C.u)/(Math.abs(z)||1e-9)/tf),front:z>0,dist:len(d)};}
function drawOverlay(){
  const W=ov.width,H=ov.height,c=octx;c.clearRect(0,0,W,H);
  if(G.frame%5===0)predict();
  const C=sim.camBasis(),tf=Math.tan(sim.fov*Math.PI/360),asp=W/H,dpr=W/innerWidth;
  // predicted path
  if(G.traj.length>1){c.lineWidth=2*dpr;let prev=null;
    for(let i=1;i<G.traj.length;i++){const P=project(G.traj[i],C,W,H,tf,asp);
      if(P.front&&prev&&prev.front){const a=1-i/G.traj.length;c.strokeStyle=G.trajCap&&i>G.traj.length*0.8?`rgba(255,80,60,${0.2+a*0.6})`:`rgba(120,220,255,${0.15+a*0.6})`;
        c.beginPath();c.moveTo(prev.x,prev.y);c.lineTo(P.x,P.y);c.stroke();}
      prev=P;}}
  // markers
  const goal=G.goals[G.oi];const tgtIds=new Set();
  if(goal){if(goal.id)tgtIds.add(goal.id);if(goal.ids)goal.ids.forEach(i=>tgtIds.add(i));}
  c.font=`${11*dpr}px ui-monospace,monospace`;c.textAlign='center';
  for(const o of G.objs){if(o.got||o.lost)continue;
    const pw=sim.toW(o.st.q),P=project(pw,C,W,H,tf,asp),tg=tgtIds.has(o.id),col=tg?'#ffd76a':'rgba(159,232,255,.8)';
    c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.5*dpr;
    const dist=len(sub(S.q,o.st.q)),label=`${o.label} · ${fD(dist)}`;
    if(P.front&&P.x>20&&P.x<W-20&&P.y>20&&P.y<H-20){const s=(tg?11:8)*dpr;c.beginPath();
      if(o.kind==='beacon'){c.moveTo(P.x,P.y-s);c.lineTo(P.x+s,P.y);c.lineTo(P.x,P.y+s);c.lineTo(P.x-s,P.y);c.closePath();}
      else if(o.kind==='probe'||o.kind==='ship'){c.moveTo(P.x,P.y-s);c.lineTo(P.x+s,P.y+s);c.lineTo(P.x-s,P.y+s);c.closePath();}
      else c.arc(P.x,P.y,s*0.8,0,7);
      c.stroke();c.fillText(label,P.x,P.y+s+13*dpr);}
    else if(tg){let dx=P.x-W/2,dy=P.y-H/2;if(!P.front){dx=-dx;dy=-dy;}const k=Math.min((W/2-40*dpr)/Math.abs(dx||1e-6),(H/2-40*dpr)/Math.abs(dy||1e-6));
      const ex=W/2+dx*k,ey=H/2+dy*k,a=Math.atan2(dy,dx);c.save();c.translate(ex,ey);c.rotate(a);c.beginPath();c.moveTo(12*dpr,0);c.lineTo(-6*dpr,7*dpr);c.lineTo(-6*dpr,-7*dpr);c.closePath();c.fill();c.restore();
      c.fillText(label,ex,ey+(ey>H/2?-16:22)*dpr);}
  }
}
window.__mapHook=(c,s,cx,cy)=>{
  if(!G.active)return;
  c.strokeStyle=G.trajCap?'rgba(255,100,80,.8)':'rgba(120,220,255,.75)';c.lineWidth=1.5;c.beginPath();
  G.traj.forEach((p,i)=>{const x=cx+p[0]*s,y=cy+p[2]*s;i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();
  const goal=G.goals[G.oi];
  for(const o of G.objs){if(o.got||o.lost)continue;const p=sim.toW(o.st.q),tg=goal&&(goal.id===o.id||(goal.ids||[]).includes(o.id));
    c.fillStyle=tg?'#ffd76a':'rgba(159,232,255,.8)';c.beginPath();c.arc(cx+p[0]*s,cy+p[2]*s,tg?5:3.5,0,7);c.fill();}
};
function bar(v,col){return `<div class="gbar"><i style="width:${Math.max(0,Math.min(100,v*100))}%;background:${col}"></i></div>`;}
function goalText(o,cur){
  const _=o._,r=sim.ksM(S.q).r;let pr='';
  if(cur){switch(o.t){
    case'reach':pr=_.d!=null?fD(_.d):'';break;
    case'orbits':pr=`${fN((_.p||0)*o.n,2)} / ${o.n}`+(r<o.rmin||r>o.rmax?' · out of band':'');break;
    case'dive':pr=_.ph?`r ${fN(r,1)} → ${o.rout}`:`r ${fN(r,1)} → ${o.rmax}`;break;
    case'hold':case'ergo':case'jet':case'penrose':case'cross':case'transmit':pr=Math.round(Math.min(1,_.p||0)*100)+'%';break;
    case'scan':pr=_.why||Math.round(Math.min(1,_.p||0)*100)+'%';break;
    case'collect':pr=`${_.n||0} / ${o.ids.length}`;break;
    case'rescue':pr=_.ro!=null?`target at ${fN(_.ro,1)} M`:'';break;
    case'escape':pr=`${fN(r,1)} / ${o.r} M`;break;
    case'homeAtLeast':pr=`home ${fN(_.hy||0,2)} y · ship ${fN(_.sy||0,2)} y`;break;
    case'align':pr=_.a!=null?fN(_.a,1)+'°':'';break;
    case'speed':pr=fN(_.v||0,3)+' c';break;
    case'horizon':pr=fN(r,2)+' M';break;
  }}
  return `<div class="o ${o.done?'d':cur?'c':''}">${o.done?'✓':cur?'▸':'·'} ${esc(o.label)}<span class="pr">${esc(pr)}</span></div>`;
}
function drawTop(){
  const sp=G.spec;let h=`<div class="t">${esc(sp.tag||'')} ${esc(sp.title)}</div>`;
  G.goals.forEach((o,i)=>h+=goalText(o,i===G.oi));
  for(const c of G.cons){if(c.t==='deadline'||c.t==='race'){const left=c.M-S.tInf;h+=`<div class="grow"><span>${esc(c.label||'Deadline')}</span><span>${fT(left*sim.Tg())} (distant time)</span></div>`+bar(left/c.M,'#ff8a5a');}
    if(c.t==='rmin')h+=`<div class="grow"><span>Floor</span><span>${c.r} M</span></div>`;}
  h+=`<div class="grow"><span>Δv ${fN(S.fuel,4)} c (${fN(S.fuel*C/1000,0)} km/s)</span><span>${G.vessel==='drone'?'DRONE':'SHIP'} hull ${Math.round(G.hull*100)}% · rated ${fG(G.rating)}</span></div>`;
  h+=`<div style="display:flex;gap:8px"><div style="flex:1">${bar(S.fuel/G.fuel0,'#9fe8ff')}</div><div style="flex:1">${bar(G.hull,G.hull>0.35?'#7dffa0':'#ff5a4a')}</div></div>`;
  const extra=[];
  if(G.mode==='story'||G.mode==='contract')extra.push(`Halcyon clock · year ${homeYearsNow().toFixed(homeYearsNow()<1?6:2)}`);
  if(G.mode==='infinite')extra.push(`Sector ${G.run.level} · run score ${fN(G.run.score+G.score,0)}`);
  if(G.ballast)extra.push(`Ballast ${G.ballast} (G)`);
  if(G.score)extra.push(`Score ${G.score}`);
  if(sp.mods&&sp.mods.length)extra.push('Mods: '+sp.mods.join(', '));
  h+=`<div class="grow"><span>${esc(extra.join(' · '))}</span><span>Esc pause · R restart</span></div>`;
  $('g-top').innerHTML=h;
}

// ---------------------------------------------------------------- pause / restart / debrief
function togglePause(){
  if(window.__paused){window.__paused=false;hideScreen();return;}
  window.__paused=true;document.exitPointerLock?.();
  screen(`<div class="card" style="max-width:460px"><h1 style="font-size:22px">PAUSED</h1><div class="gsub">${esc(G.spec.title)}</div>
   <div class="gmenu"><button data-a="resume">Resume</button><button class="ghost" data-a="restart">Restart mission</button>
   <button class="ghost" data-a="settings">Graphics &amp; controls settings</button><button class="ghost" data-a="abort">Abort mission</button></div></div>`);
}
function restart(){const sp=G.spec,mode=G.mode;endFlight();launch(sp,mode);}
function stars(){const used=1-Math.min(1,S.fuel/G.fuel0);return used<0.45?3:used<0.75?2:1;}
function debrief(){
  const ok=G.result.ok,sp=G.spec,homeDy=S.tInf*sim.Tg()/YR,shipT=S.tau*sim.Tg();
  const st=ok?stars():0;
  endFlight();
  if(G.mode==='infinite')return infDebrief(ok,st);
  let reward=0,lines='';
  if(ok){
    reward=Math.round((sp.reward||0)*(0.8+0.2*st)+G.score/10);
    if(G.mode==='replay')reward=Math.round(reward*0.25);
    G.save.credits+=reward;G.save.stats.missions++;
    G.save.stars[sp.id]=Math.max(G.save.stars[sp.id]||0,st);
  }
  if(G.mode==='story'||G.mode==='contract')G.save.homeYears+=homeDy;
  lines+=`<div class="gsub">Ship time ${fT(shipT)} · distant time ${fT(S.tInf*sim.Tg())}${G.score?` · near-miss score ${G.score}`:''}</div>`;
  if(ok&&G.mode==='story'){
    G.save.done[sp.id]=true;
    if(sp.ending){G.save.endings[sp.ending]=true;G.save.complete=true;G.save.next=null;save();return endingScreen(sp.ending);}
    if(sp.choice){save();return choiceScreen(sp,reward,st);}
    const i=storyOrder.indexOf(sp.id);G.save.next=storyOrder[i+1]||null;
    if(sp.endAct){save();return travelScreen(sp.act+1,reward,st);}
  }
  if(ok&&G.mode==='contract'){G.save.contractsDone++;G.contracts=G.contracts.filter(c=>c!==sp);}
  save();
  screen(`<div class="card" style="max-width:620px"><h1 style="font-size:22px">${ok?'MISSION COMPLETE':'MISSION FAILED'}</h1>
    <div class="gsub">${esc(sp.title)}</div>${ok?`<div class="gstars" style="font-size:22px">${'★'.repeat(st)}${'☆'.repeat(3-st)}</div>
    <div class="gsub">Stars are awarded for fuel efficiency. +${reward} credits</div>`:`<div class="gstory" style="color:#ff9a8a">${esc(G.result.why||'')}</div>`}
    ${lines}<div class="gmenu" style="grid-template-columns:1fr 1fr;max-width:none">
    ${ok?'<button data-a="hub">Continue</button>':'<button data-a="retry">Retry</button>'}<button class="ghost" data-a="hub">Back to Halcyon</button></div></div>`);
  G.lastSpec=sp;G.lastMode=G.mode;
}
function choiceScreen(sp,reward,st){
  screen(`<div class="card" style="max-width:720px"><h1 style="font-size:22px">THE CHOICE</h1><div class="gsub">+${reward} credits · ${'★'.repeat(st)}</div>
   <div class="gstory">Elena’s message ends here. What does Halcyon do?</div><div class="ggrid">${sp.choice.map(c=>`<div class="gbox"><h3>${esc(c.label)}</h3>${esc(c.text)}<br><button data-a="choose" data-v="${c.next}">Choose</button></div>`).join('')}</div></div>`);
}
function travelScreen(act,reward,st){
  const A=ST.ACTS[act-1],t=A.travel,yrs=t.ly/t.gamma;
  G.save.homeYears+=yrs;G.save.earthYears+=t.ly+yrs;save();
  screen(`<div class="card" style="max-width:720px"><h1 style="font-size:22px">ACT ${act-1} COMPLETE</h1><div class="gsub">+${reward} credits · ${'★'.repeat(st)}</div>
   <div class="gtag">TRAVEL</div><div class="gstory" style="margin:10px 0">${esc(t.text)}</div>
   <div class="gsub">Distance ${fN(t.ly,0)} light-years · Lorentz factor ${fN(t.gamma,0)} · Halcyon +${fN(yrs,2)} years · Earth +${fN(t.ly,0)} years</div>
   <div class="gmenu"><button data-a="hub">Arrive</button></div></div>`);
}
function endingScreen(k){
  const E=ST.ENDINGS[k];
  screen(`<div class="card" style="max-width:760px"><h1 style="font-size:24px">${esc(E.title)}</h1><div class="gstory" style="margin:16px 0">${esc(E.text)}</div>
   <div class="gsub">Halcyon clock: year ${fN(G.save.homeYears,2)} · Earth clock: +${fN(G.save.earthYears,0)} years · endings seen: ${Object.keys(G.save.endings).length}/3</div>
   <div class="gsub">Thank you for flying. You can replay any mission from the log, or play the Infinite Survey.</div>
   <div class="gmenu"><button data-a="hub">Return to Halcyon</button><button class="ghost" data-a="menu">Main menu</button></div></div>`);
}

// ---------------------------------------------------------------- contracts + infinite generation
function safeR(vessel,Lmult=1){const K=sim.tidalG(1,vesselL(vessel));return Math.cbrt(K/(rating(vessel)*Lmult));}
const TEMPL={
 courier(c){const r=c.R0+c.rng()*(c.R1-c.R0),ph=c.rng()*360;return {objects:[{id:'k'+c.k,kind:'beacon',label:'Courier beacon',at:{r,th:80+c.rng()*20,ph,mode:'static'}}],
   obj:[{t:'reach',id:'k'+c.k,rad:Math.max(0.5,0.04*r),label:`Deliver cargo to the beacon at ${fN(r,0)} M`}],dv:1.2};},
 salvage(c){const n=2+Math.floor(c.rng()*2),ids=[],objs=[];for(let i=0;i<n;i++){const id='s'+c.k+i;ids.push(id);objs.push({id,kind:'pod',label:'Salvage pod '+(i+1),at:{r:c.R0+c.rng()*(c.R1-c.R0),th:90,ph:c.rng()*360,mode:'circ',inc:(c.rng()-0.5)*60}});}
   return {objects:objs,obj:[{t:'collect',ids,label:`Recover ${n} salvage pods`}],dv:1.5+0.4*n};},
 rescue(c){const id='f'+c.k,r=c.R1*(1+c.rng()*0.4);return {objects:[{id,kind:'probe',label:'Falling probe',at:{r,th:85+c.rng()*10,ph:c.rng()*360,mode:'rest'}}],
   obj:[{t:'rescue',id,rcrit:Math.max(c.rs,c.rp*1.4),label:`Catch the falling probe before ${fN(Math.max(c.rs,c.rp*1.4),1)} M`}],dv:2.2};},
 orbitcert(c){const lo=c.R0,hi=c.R0*2;const retro=c.spin>0.3&&c.rng()<0.3;return {obj:[{t:'orbits',n:1+Math.floor(c.rng()*2),rmin:lo,rmax:hi,retro,label:`${retro?'Retrograde ':''}orbit${retro?'':'s'} between ${fN(lo,0)} and ${fN(hi,0)} M`}],dv:1.4};},
 dive(c){const rmax=Math.max(c.rs*1.08,c.rp*1.7,c.rI*0.9);return {obj:[{t:'dive',rmax:+rmax.toFixed(2),rout:+(c.R0*2).toFixed(1),label:`Touch ${fN(rmax,2)} M, then climb above ${fN(c.R0*2,0)} M`}],dv:2.5};},
 survey(c){return {obj:[{t:'scan',target:'bh',ang:4,secs:5,rmax:+(c.R0*1.5).toFixed(1),label:`Survey: inside ${fN(c.R0*1.5,0)} M, hold the hole centred for 5 s`}],dv:1.0};},
 deeptime(c){const y=+(0.5+c.rng()*3).toFixed(1);return {obj:[{t:'homeAtLeast',years:y,shipMaxYears:+(y/1.6).toFixed(2),label:`Let ${y} years pass outside while ≤ ${fN(y/1.6,2)} pass aboard`}],dv:1.6,deep:true};},
 harvest(c){return {obj:[{t:'penrose',gain:0.02,label:'Harvest 0.02 units of spin energy (G ejects ballast)'}],dv:0,drone:true};},
 escape(c){const R=Math.round(c.R1*2.5);return {obj:[{t:'escape',r:R,label:`Climb above ${R} M`}],dv:1.0};},
 align(c){return c.star?{obj:[{t:'align',ang:3,rmax:c.R1*3,label:'Put the companion star behind the hole (within 3°)'}],dv:1.6}:null;},
 jet(c){return c.jet?{obj:[{t:'jet',tau:15,zmin:15,label:'Spend 15 M inside the jet above 15 M'}],dv:1.5}:null;},
};
function ctxFor(bhIdx,spin,rng,vessel='ship'){
  const prev=sim.bhIndex,prevSpin=sim.spin;sim.selectBH(bhIdx);sim.setSpin(spin);
  const rs=safeR(vessel)*1.15,rI=sim.rISCO(),rp=sim.rPlus();
  const R0=Math.max(rs*1.35,rI*1.6,6),c={rs,rI,rp,spin,rng,R0,R1:R0*3.5,star:!!sim.BHS[bhIdx].star,jet:!!sim.BHS[bhIdx].jet,k:0,Tg:sim.Tg()};
  sim.selectBH(prev);sim.setSpin(prevSpin);return c;
}
function buildSpec(kinds,c,base){
  const objects=[],obj=[];let dv=0,drone=false;
  for(const k of kinds){c.k++;const t=TEMPL[k](c);if(!t)continue;if(t.drone)drone=true;objects.push(...(t.objects||[]));obj.push(...t.obj);dv+=t.dv;}
  const rStart=c.R0*1.6;const vOrb=Math.sqrt(1/rStart);
  const spec=Object.assign({start:{r:rStart,th:90,ph:c.rng()*360,mode:'orbit'},thrust:18/(c.R0*c.R0),fuel:Math.max(0.01,dv*Math.sqrt(1/c.R0)*0.7),objects,obj},base);
  if(drone){Object.assign(spec,{vessel:'drone',start:{r:12,th:90,ph:0,mode:'orbit'},thrust:0.12,fuel:Math.max(spec.fuel,1.4),ballast:8});}
  if(obj.some(o=>o.t==='dive'))spec.thrust*=1.5;
  return spec;
}
function genContracts(){
  const act=actOfNext(),A=ST.ACTS[act-1],rng=mulberry(hashStr('c'+G.save.contractsDone+act+(G.save.homeYears|0)));
  const pool=['courier','salvage','rescue','orbitcert','dive','survey','escape','align','jet'];
  if(act>=3)pool.push('deeptime','deeptime');if(A.spin>0.6)pool.push('harvest');
  const out=[];
  for(let i=0;i<3;i++){const c=ctxFor(A.bh,A.spin,rng);
    let kinds=[pool[Math.floor(rng()*pool.length)]];if(rng()<0.5){const k2=pool[Math.floor(rng()*pool.length)];if(k2!==kinds[0]&&k2!=='harvest'&&kinds[0]!=='harvest'&&k2!=='deeptime'&&kinds[0]!=='deeptime')kinds.push(k2);}
    if(kinds.includes('align')&&!c.star)kinds=['survey'];if(kinds.includes('jet')&&!c.jet)kinds=['courier'];
    const names={courier:'Courier run',salvage:'Salvage',rescue:'Rescue',orbitcert:'Orbit certification',dive:'Depth survey',survey:'Shadow survey',escape:'Escape trial',align:'Lensing study',jet:'Jet sampling',deeptime:'Time-lending contract',harvest:'Spin harvest'};
    const sp=buildSpec(kinds,c,{id:'c'+i,act,title:kinds.map(k=>names[k]).join(' + '),tag:'CONTRACT',reward:Math.round(500+400*kinds.length*act),brief:'An independent contract from the Halcyon job board.'});
    out.push(sp);}
  G.contracts=out;
}
function actOfNext(){const n=G.save.next&&MAP[G.save.next];if(n)return n.act;return G.save.complete?5:1;}

// --- infinite survey
const PREFIX=['SRV','HLX','KRR','PNR','ECH','LNT','VEY','OKF'];
function genLevel(run){
  const n=run.level,rng=mulberry(run.seed+n*7919);
  const mass=Math.pow(10,0.8+rng()*(n<3?6:9.8)),spin=Math.min(0.99,rng()*(0.4+0.06*n));
  const hasStar=rng()<0.3,jet=spin>0.6&&rng()<0.35;
  const name=`${PREFIX[Math.floor(rng()*PREFIX.length)]}-${Math.floor(1000+rng()*8999)}${'abcdef'[Math.floor(rng()*6)]}`;
  const Rg=1476.625*mass,Tg=4.925490947e-6*mass;
  let star=null;if(hasStar){const d=2000+rng()*18000,Rm=d*(0.02+rng()*0.06);star={name:name+' companion',T:3000+rng()*27000,R:Rm*Rg,a:d*Rg,e:rng()*0.3,P:2*Math.PI*Math.pow(d,1.5)*Tg,inc:(rng()-0.5)*0.8,ph:rng()};}
  const bhObj={name,mass,spin,jet,info:'Procedurally generated survey target.',star};
  if(G.infIdx==null)G.infIdx=sim.addBH(bhObj);else sim.BHS[G.infIdx]=bhObj;
  const c=ctxFor(G.infIdx,spin,rng);
  const pool=['courier','salvage','rescue','orbitcert','dive','survey','escape'];if(hasStar)pool.push('align');if(jet)pool.push('jet');if(mass>1e5)pool.push('deeptime');
  const k=Math.min(6,2+Math.floor(n/2)),kinds=[];
  while(kinds.length<k){const x=pool[Math.floor(rng()*pool.length)];if(!kinds.includes(x)||kinds.length>=pool.length)kinds.push(x);}
  const ALLM=['half','brittle','blackout','manual','rush','dark'],mods=[];
  const nm=n>=10?2:n>=4?1:0;while(mods.length<nm){const m=ALLM[Math.floor(rng()*ALLM.length)];if(!mods.includes(m))mods.push(m);}
  const fuelF=Math.max(0.45,1.3-0.04*n);
  const spec=buildSpec(kinds,c,{id:'inf'+n,title:`Sector ${n} · ${name}`,tag:'SURVEY',bhObj,spin,jet,mods,reward:0,
    brief:`${fN(mass,0)} M☉ · spin ${spin.toFixed(2)}${hasStar?' · companion star':''}${jet?' · relativistic jet':''}`});
  spec.fuel*=fuelF;
  if(mods.includes('rush')){spec.cons=[{t:'deadline',M:Math.round(2*Math.PI*Math.pow(c.R1,1.5)*1.2*kinds.length),label:'Survey window'}];}
  return spec;
}
function infStart(daily){
  const seed=daily?hashStr(new Date().toLocaleDateString('en-CA')):(Math.random()*2**31)|0;
  G.run={seed,level:1,score:0,daily};G.save.inf.runs++;save();infBrief();
}
function infBrief(){const sp=genLevel(G.run);G.run.spec=sp;briefScreen(sp,'infinite');}
function infDebrief(ok,st){
  const R=G.run;
  if(ok){const s=1000*R.level+G.score+300*st;R.score+=s;R.level++;
    G.save.inf.best=Math.max(G.save.inf.best,R.level-1);G.save.inf.bestScore=Math.max(G.save.inf.bestScore,R.score);save();
    screen(`<div class="card" style="max-width:560px"><h1 style="font-size:22px">SECTOR CLEARED</h1><div class="gstars" style="font-size:22px">${'★'.repeat(st)}${'☆'.repeat(3-st)}</div>
     <div class="gsub">+${s} · run score ${R.score} · next: sector ${R.level}</div>
     <div class="gmenu"><button data-a="infnext">Next sector</button><button class="ghost" data-a="infend">Bank and end run</button></div></div>`);
  }else infOver(G.result.why);
}
function infOver(why){const R=G.run,cr=Math.round(R.score/8);G.save.credits+=cr;
  if(R.daily){const k=new Date().toLocaleDateString('en-CA');G.save.inf.daily[k]=Math.max(G.save.inf.daily[k]||0,R.score);}
  save();
  screen(`<div class="card" style="max-width:560px"><h1 style="font-size:22px">RUN OVER</h1>${why?`<div class="gstory" style="color:#ff9a8a">${esc(why)}</div>`:''}
   <div class="gsub">Reached sector ${R.level} · score ${R.score} · +${cr} credits for upgrades<br>Best: sector ${G.save.inf.best} · ${G.save.inf.bestScore} points</div>
   <div class="gmenu"><button data-a="inf">New run</button><button class="ghost" data-a="menu">Main menu</button></div></div>`);
}

// ---------------------------------------------------------------- screens
function crewHTML(){const y=homeYearsNow();return `<div class="gcrew">${['mira','vey','juno'].concat(G.save.done['2-8']?['hale']:[]).map(k=>{const P=ST.PEOPLE[k],a=y-P.born;
  const nm={mira:'Mira',vey:'Dr. Vey',juno:'Juno',hale:'Hale'}[k];if(a<0)return '';return `<span>${nm}: <b>${a>=P.dies?'† '+Math.floor(P.dies):Math.floor(a)}</b></span>`;}).join('')}</div>`;}
function showMenu(){
  endFlight();sim.running=false;$('overlay').style.display='none';
  const s=G.save,has=s.next!=='1-1'||s.complete;
  screen(`<div class="card" style="max-width:640px"><h1>EVENT HORIZON</h1><div class="sub">A REAL-PHYSICS BLACK HOLE ODYSSEY</div>
   <div class="gmenu">${has?`<button data-a="hub">Continue campaign</button>`:''}<button ${has?'class="ghost"':''} data-a="new">${has?'New campaign':'Start campaign'}</button>
   <button class="ghost" data-a="inf">Infinite Survey (endless)</button><button class="ghost" data-a="daily">Daily Survey (same seed for everyone today)</button>
   <button class="ghost" data-a="free">Free flight sandbox</button><button class="ghost" data-a="codex">Codex (${Object.keys(s.codex).length}/${Object.keys(ST.CODEX).length})</button></div>
   <div class="gsub">Progress saves in this browser only. Campaign: ${Object.keys(s.done).length}/${storyOrder.length} missions · ${s.credits} credits · best survey sector ${s.inf.best}</div></div>`);
}
function briefScreen(sp,mode){
  const A=actOf(sp),bhName=sp.bhObj?sp.bhObj.name:sim.BHS[sp.bhIndex??A.bh].name;
  const lines=(sp.obj||[]).map(o=>`<li>${esc(o.label)}</li>`).join('')+(sp.cons||[]).filter(c=>c.t!=='allowHorizon').map(c=>`<li style="color:#ffb347">${esc(c.t==='hullMin'?`Keep the hull above ${Math.round(c.v*100)}%`:c.t==='rmin'?`Never go below ${c.r} M`:(c.label||'Deadline')+' — '+fT(c.M*(sp.bhObj?4.925490947e-6*sp.bhObj.mass:4.925490947e-6*sim.BHS[sp.bhIndex??A.bh].mass))+' distant time')}</li>`).join('');
  screen(`<div class="card" style="max-width:680px"><div class="gtag">${esc(sp.tag||('ACT '+sp.act))}</div><span class="gsub">${esc(bhName)}</span>
   <h1 style="font-size:24px;margin-top:8px">${esc(sp.title.toUpperCase())}</h1><div class="gstory" style="font-size:13.5px">${esc(sp.brief||'')}</div>
   <ul class="gobj">${lines}</ul>
   <div class="gsub">Vessel: ${sp.vessel==='drone'?'remote drone':'Halcyon scout'} · Δv ${fN(sp.fuel*(1+0.25*G.save.up.fuel),3)} c · hull rating ${fG(sp.hull||rating(sp.vessel||'ship'))}${sp.ballast?` · ${sp.ballast} ballast`:''}${sp.mods&&sp.mods.length?' · modifiers: '+sp.mods.join(', '):''}</div>
   <div class="gsub">Cyan line: your predicted path if you cut the engines. Gold marker: current target. Map (top right) shows the same from above.</div>
   <div class="gmenu" style="grid-template-columns:1fr 1fr;max-width:none"><button data-a="go">Launch</button><button class="ghost" data-a="${mode==='infinite'?'infend':'hub'}">${mode==='infinite'?'End run':'Back'}</button></div></div>`);
  G.pending={sp,mode};
}
function hub(){
  endFlight();
  const s=G.save,act=actOfNext(),A=ST.ACTS[act-1];
  if(!s.seenAct[act]&&!s.complete){s.seenAct[act]=1;save();
    return screen(`<div class="card" style="max-width:720px"><div class="gtag">ACT ${act}</div><h1 style="font-size:26px;margin-top:8px">${esc(A.title.toUpperCase())}</h1>
     <div class="gstory" style="margin:12px 0">${esc(A.intro)}</div><div class="gmenu"><button data-a="hub">Continue</button></div></div>`);}
  if(!G.contracts.length||G.contracts[0].act!==act)genContracts();
  const nx=s.next&&MAP[s.next];
  const upg=Object.entries(UPG).map(([k,u])=>{const l=s.up[k],c=UCOST[l];return `<div class="gbox"><h3>${esc(u.name)} · ${l}/5</h3>${esc(u.desc)}<br>${l<5?`<button data-a="buy" data-v="${k}" ${s.credits<c?'disabled style="opacity:.4"':''}>Upgrade · ${c} cr</button>`:'<span class="gsub">Maxed</span>'}</div>`;}).join('');
  const con=G.contracts.map((c,i)=>`<div class="gbox"><h3>${esc(c.title)}</h3>${c.obj.map(o=>esc(o.label)).join('<br>')}<br><span class="gsub">${c.reward} cr${c.vessel==='drone'?' · drone':''}</span><br><button data-a="contract" data-v="${i}">Take contract</button></div>`).join('');
  const log=storyOrder.filter(id=>s.done[id]).map(id=>`<button class="ghost" style="padding:5px 9px;font-size:10px;letter-spacing:.05em;margin:2px" data-a="replay" data-v="${id}">${id} ${esc(MAP[id].title)} ${'★'.repeat(s.stars[id]||0)}</button>`).join('');
  screen(`<div class="card" style="max-width:980px"><div class="gtag">HALCYON</div><span class="gsub">Act ${act} · ${esc(A.title)} · ${esc(sim.BHS[A.bh].name)}</span>
   <h1 style="font-size:22px;margin-top:8px">YEAR ${fN(homeYearsNow(),2)} ABOARD HALCYON</h1>
   <div class="gsub">Earth has aged ${fN(s.earthYears+homeYearsNow(),0)} years since departure · ${s.credits} credits</div>${crewHTML()}
   <div class="ggrid">${nx?`<div class="gbox" style="border-color:rgba(255,179,71,.6)"><h3>STORY · ${esc(nx.id)} · ${esc(nx.title)}</h3>${esc(nx.brief)}<br><button data-a="story">Briefing</button></div>`:`<div class="gbox"><h3>Campaign complete</h3>Endings seen: ${Object.keys(s.endings).length}/3. Replay 5-5 to choose differently.</div>`}
   ${con}</div>
   <div class="title" style="margin-top:12px">UPGRADE BAY</div><div class="ggrid">${upg}</div>
   ${log?`<div class="title" style="margin-top:12px">MISSION LOG · replay for stars (25% credits)</div><div>${log}</div>`:''}
   <div class="gmenu" style="grid-template-columns:1fr 1fr;max-width:420px"><button class="ghost" data-a="codex">Codex</button><button class="ghost" data-a="menu">Main menu</button></div></div>`);
}
function codexScreen(){
  const ent=Object.entries(ST.CODEX).map(([k,c])=>G.save.codex[k]?`<div class="gbox"><h3>${esc(c.t)}</h3>${esc(c.x)}</div>`:`<div class="gbox lock"><h3>???</h3>Witness this phenomenon in flight to unlock.</div>`).join('');
  screen(`<div class="card" style="max-width:980px"><h1 style="font-size:22px">CODEX</h1><div class="gsub">${Object.keys(G.save.codex).length}/${Object.keys(ST.CODEX).length} phenomena witnessed</div><div class="ggrid">${ent}</div>
   <div class="gmenu"><button class="ghost" data-a="${G.mode==='story'||G.save.next!=='1-1'?'hub':'menu'}">Back</button></div></div>`);
}
const ACT={
  menu:showMenu,hub:()=>{G.mode='story';hub();},
  new:()=>{if(G.save.next!=='1-1'&&!confirmOverwrite())return;G.save=blankSave();save();G.contracts=[];G.mode='story';hub();},
  story:()=>{const sp=MAP[G.save.next];briefScreen(sp,'story');},
  go:()=>{const p=G.pending;if(p)launch(p.sp,p.mode);},
  contract:i=>{const sp=G.contracts[+i];briefScreen(sp,'contract');},
  replay:id=>briefScreen(MAP[id],'replay'),
  retry:()=>{if(G.lastSpec)launch(G.lastSpec,G.lastMode);},
  choose:id=>{G.save.choice=id;G.save.next=id;save();briefScreen(MAP[id],'story');},
  buy:k=>{const l=G.save.up[k],c=UCOST[l];if(l<5&&G.save.credits>=c){G.save.credits-=c;G.save.up[k]++;save();pop('UPGRADED · '+UPG[k].name.toUpperCase());}hub();},
  codex:codexScreen,
  inf:()=>infStart(false),daily:()=>infStart(true),infnext:infBrief,infend:()=>infOver(''),
  free:()=>{hideScreen();sim.showFreeFlight();},
  resume:()=>{window.__paused=false;hideScreen();},
  restart:()=>{hideScreen();restart();},
  abort:()=>{const m=G.mode;endFlight();if(m==='infinite')infOver('Mission aborted.');else hub();},
  settings:()=>{hideScreen();$('settings').style.display='block';window.__paused=true;G.setPause=true;},
};
let ow=false;function confirmOverwrite(){if(ow)return true;ow=true;pop('PRESS AGAIN TO ERASE YOUR CAMPAIGN');setTimeout(()=>ow=false,3000);return false;}
// hide cheats while in game mode
setInterval(()=>{const g=!!window.__gameActive;for(const id of ['s_jump','s_spin','s_inv']){const l=$(id)?.closest('label');if(l)l.style.display=g?'none':'';}$('s_spinv').style.display=g?'none':'';},500);

window.__game={G,launch,genLevel,MAP,storyOrder,hub,showMenu,stateAt,save,blankSave};
showMenu();
requestAnimationFrame(tick);
})();
