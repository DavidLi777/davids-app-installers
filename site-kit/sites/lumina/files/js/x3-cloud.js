'use strict';
/* ===== Lumina v3: private cloud sync of the gallery across devices (hosted version) ===== */
const CL={db:null,as:null,uid:null,on:false,busy:false};
const ccoll=()=>CL.db.collection('data/users/'+CL.uid);
function cloudBtn(){const b=$('#galCloud');b.textContent=CL.on?'☁ Cloud sync: on':'☁ Cloud sync: off';b.classList.toggle('on',CL.on);b.title='Back up your gallery privately and see it on every device where you open Lumina'}
(async()=>{try{if(!window.claude||!claude.use)return;const[db,as,us]=await Promise.all(['db','assets','user'].map(n=>claude.use(n).catch(()=>null)));if(!db||!as||!us)return;
 const uid=await us.id();if(!uid)return;Object.assign(CL,{db,as,uid});$('#galCloud').style.display='';CL.on=store.get('cloudOn',false);cloudBtn();if(CL.on)setTimeout(cloudSync,1500)}catch(e){}})();
$('#galCloud').onclick=async()=>{CL.on=!CL.on;store.set('cloudOn',CL.on);cloudBtn();if(CL.on){toast('Backing up your gallery privately…');await cloudSync()}else toast('Cloud sync off. Photos already backed up stay in your private cloud.')};
async function cloudUpload(it){if(it.assetId)return;if(it.blob.size>20*1048576){return}const r=await CL.as.upload(it.blob);it.assetId=r.id;
 await ccoll().doc(it.id).set({assetId:r.id,type:it.type,mime:it.blob.type||'',date:it.date,size:it.blob.size});DB.put({id:it.id,blob:it.blob,type:it.type,date:it.date,assetId:r.id})}
async function cloudSync(){if(!CL.db||CL.busy)return;CL.busy=true;let up=0,down=0,skipped=0;
 try{const snap=await ccoll().orderBy('date','desc').limit(1000).get();
  for(const d of snap.docs){const v=d.data()||{},local=G.items.find(i=>i.id===d.id);if(local){local.assetId=v.assetId;continue}if(typeof v.assetId!=='string')continue;
   try{const r=await fetch('/_blob/'+encodeURIComponent(v.assetId));if(!r.ok)continue;const b=await r.blob(),it={id:d.id,blob:b,type:v.type==='video'?'video':'image',date:Number(v.date)||Date.now(),assetId:v.assetId,url:URL.createObjectURL(b)};
    G.items.push(it);DB.put({id:it.id,blob:b,type:it.type,date:it.date,assetId:it.assetId});down++}catch(e){}}
  G.items.sort((a,b)=>b.date-a.date);
  for(const it of G.items){if(it.assetId||it.priv)continue;if(it.blob.size>20*1048576){skipped++;continue}try{await cloudUpload(it);up++}catch(e){if(e&&e.code==='quota_exceeded'){toast('Your cloud storage is full');break}}}
  renderGallery();setLastThumb();toast(`Cloud sync: ${up} backed up, ${down} downloaded${skipped?`, ${skipped} large video(s) kept on this device only`:''}`)}
 catch(e){toast('Cloud sync unavailable right now ('+(e&&(e.code||e.message)||e)+')')}CL.busy=false}
{const prevAdd=window.addShot;window.addShot=async function(blob,type){const it=await prevAdd(blob,type);if(CL.on&&CL.db&&!it.priv)cloudUpload(it).catch(()=>{});return it}}
{const prevDel=window.delShot;window.delShot=function(id){const it=G.items.find(i=>i.id===id);if(it&&it.assetId&&CL.db){CL.as.delete(it.assetId).catch(()=>{});ccoll().doc(id).delete().catch(()=>{})}return prevDel(id)}}
