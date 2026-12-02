'use strict';
/* ===== Lumina v3: RAW photo support (LibRaw compiled to WebAssembly, runs in a worker) ===== */
const RAWRE=/\.(dng|cr2|cr3|nef|nrw|arw|srf|sr2|raf|orf|rw2|pef|srw|3fr|iiq|kdc|dcr|mrw|x3f|erf|mef|mos|rwl)$/i;
let LibRawCls=null;
async function decodeRaw(f){toast('Decoding RAW photo… this can take a few seconds',30000);
 if(!LibRawCls){const m=await import(new URL('lib/libraw/index.js',location.href).href);LibRawCls=m.default}
 const raw=new LibRawCls();try{await raw.open(new Uint8Array(await f.arrayBuffer()),{useCameraWb:true,outputBps:8,userQual:3,highlight:2});
  const meta=await raw.metadata().catch(()=>null),im=await raw.imageData();if(!im||!im.width)throw new Error('This RAW format could not be decoded');
  const W=im.width,H=im.height,c=mk(W,H),x=ctx2(c),out=x.createImageData(W,H),d=out.data,src=im.data,ch=im.colors||3,b16=im.bits===16;
  for(let p=0,i=0;p<W*H;p++,i+=4){for(let k=0;k<3;k++){const v=src[p*ch+Math.min(k,ch-1)];d[i+k]=b16?v>>8:v}d[i+3]=255}x.putImageData(out,0,0);
  let exif=null;if(meta)exif={Make:meta.camera_make,Model:meta.camera_model,ISO:meta.iso_speed||undefined,ExposureTime:meta.shutter||undefined,FNumber:meta.aperture||undefined,FocalLength:meta.focal_len||undefined,LensModel:meta.lens_info?.lens||meta.lens?.Lens||undefined};
  toast('RAW decoded: '+W+' × '+H);let cv=c;if(Math.max(W,H)>8000){const s=8000/Math.max(W,H);cv=resizeTo(c,Math.round(W*s),Math.round(H*s))}return{canvas:cv,exif}}
 finally{try{raw.dispose&&raw.dispose()}catch(e){}}}
{const prevLoad=window.loadFile;window.loadFile=async function(f){if(f&&RAWRE.test(f.name||'')){try{const r=await decodeRaw(f);loadCanvas(r.canvas,f.name);E.exif=r.exif;renderExif()}catch(e){toast('Could not open RAW file: '+(e.message||e))}return}return prevLoad(f)}}
{const prevImport=window.importFiles;window.importFiles=async function(fs){const raws=fs.filter(f=>RAWRE.test(f.name||'')),rest=fs.filter(f=>!RAWRE.test(f.name||''));
 for(const f of raws){try{const r=await decodeRaw(f),b=await new Promise(res=>r.canvas.toBlob(res,'image/jpeg',.95));await addShot(b,'image')}catch(e){toast('Skipped '+f.name+': '+(e.message||e))}}
 if(rest.length)return prevImport(rest);renderGallery()}}
