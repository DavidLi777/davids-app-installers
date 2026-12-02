'use strict';
/* ===== Lumina v5: real-time WebGL camera pipeline (3D LUT, exposure, WB) + shared video frame hook (LUT, cinematic, stabilization) ===== */
const GL={on:false,gl:null,prog:null,vtex:null,ltex:null,lut:null,name:'',amt:1,raf:0,n:2};
function glSetup(){if(GL.gl)return true;const c=$('#glCv'),gl=c.getContext('webgl',{preserveDrawingBuffer:true,premultipliedAlpha:false,antialias:false});if(!gl)return false;
 const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
 const vs='attribute vec2 p;varying vec2 uv;uniform vec4 crop;uniform float mir;void main(){vec2 t=(p+1.)/2.;t.y=1.-t.y;if(mir>.5)t.x=1.-t.x;uv=crop.xy+t*crop.zw;gl_Position=vec4(p,0.,1.);}';
 const fs='precision mediump float;varying vec2 uv;uniform sampler2D v;uniform sampler2D lut;uniform float n;uniform float amt;uniform float ev;uniform vec3 wb;'+
  'vec3 l3(vec3 c){float b=c.b*(n-1.);float b0=floor(b);float b1=min(b0+1.,n-1.);float f=b-b0;float y=(c.g*(n-1.)+.5)/n;'+
  'vec2 o0=vec2((b0*n+c.r*(n-1.)+.5)/(n*n),y);vec2 o1=vec2((b1*n+c.r*(n-1.)+.5)/(n*n),y);return mix(texture2D(lut,o0).rgb,texture2D(lut,o1).rgb,f);}'+
  'void main(){vec3 c=texture2D(v,uv).rgb*ev*wb;c=clamp(c,0.,1.);if(amt>0.)c=mix(c,l3(c),amt);gl_FragColor=vec4(c,1.);}';
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const mkT=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);['TEXTURE_WRAP_S','TEXTURE_WRAP_T'].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,gl[k],gl.CLAMP_TO_EDGE));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t};
 GL.vtex=mkT();GL.ltex=mkT();Object.assign(GL,{gl,prog:pr});gl.uniform1i(gl.getUniformLocation(pr,'v'),0);gl.uniform1i(gl.getUniformLocation(pr,'lut'),1);return true}
function glLoadLut(L){if(!glSetup())throw new Error('WebGL is not available in this browser');const gl=GL.gl,max=gl.getParameter(gl.MAX_TEXTURE_SIZE);let n=L.n,src=L.data;
 if(n*n>max){const m=Math.floor(Math.sqrt(max));const d=new Float32Array(m*m*m*3);for(let b=0;b<m;b++)for(let g=0;g<m;g++)for(let r=0;r<m;r++){const si=(Math.round(r*(n-1)/(m-1))+Math.round(g*(n-1)/(m-1))*n+Math.round(b*(n-1)/(m-1))*n*n)*3,di=(r+g*m+b*m*m)*3;d[di]=src[si];d[di+1]=src[si+1];d[di+2]=src[si+2]}src=d;n=m}
 const px=new Uint8Array(n*n*n*4);for(let b=0;b<n;b++)for(let g=0;g<n;g++)for(let r=0;r<n;r++){const si=(r+g*n+b*n*n)*3,di=(g*n*n+b*n+r)*4;px[di]=clamp(src[si]*255,0,255);px[di+1]=clamp(src[si+1]*255,0,255);px[di+2]=clamp(src[si+2]*255,0,255);px[di+3]=255}
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,GL.ltex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n*n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,px);GL.n=n}
function glRender(){GL.raf=0;if(!GL.on||!C.on||!video.videoWidth){$('#glCv').style.display='none';video.style.opacity='';return}const gl=GL.gl,g=camGeom(),c=$('#glCv'),s=Math.min(1,1920/Math.max(g.sw,g.sh)),W=Math.round(g.sw*s),H=Math.round(g.sh*s);
 if(c.width!==W||c.height!==H){c.width=W;c.height=H;gl.viewport(0,0,W,H)}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,GL.vtex);try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,video)}catch(e){}
 const u=k=>gl.getUniformLocation(GL.prog,k),t=swTemp()/100,ti=PRO.tint/100;gl.uniform4f(u('crop'),g.sx/g.vw,g.sy/g.vh,g.sw/g.vw,g.sh/g.vh);gl.uniform1f(u('mir'),g.mir?1:0);gl.uniform1f(u('n'),GL.n);gl.uniform1f(u('amt'),GL.lut?GL.amt:0);
 gl.uniform1f(u('ev'),PRO.ev&&!PRO.hwEV?Math.pow(2,PRO.ev):1);gl.uniform3f(u('wb'),1+t*.18+ti*.05,1-ti*.12,1-t*.18+ti*.05);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 c.style.display='block';c.style.filter=PRESETS[C.preset][2];video.style.opacity='0';GL.raf=requestAnimationFrame(glRender)}
function glStart(){if(GL.on&&!GL.raf)GL.raf=requestAnimationFrame(glRender)}
$('#camLutBtn').onclick=()=>$('#camLutIn').click();
$('#camLutIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const L=parseCube(await f.text());glLoadLut(L);GL.lut=L;GL.name=f.name.replace(/\.cube$/i,'');GL.on=true;$('#camLutName').textContent='LUT: '+GL.name+` (${L.n}³) — live on the preview`;glStart();toast('Live LUT active: '+GL.name)}catch(err){toast(err.message||'Could not load LUT')}};
$('#camLutOff').onclick=()=>{GL.on=false;GL.lut=null;$('#camLutName').textContent='No LUT — preview, photos and video use the selected filter.';video.style.opacity='';$('#glCv').style.display='none'};
$('#camLutAmt').oninput=e=>{GL.amt=+e.target.value/100};
{const prevStart=window.camStart;window.camStart=async function(){await prevStart();glStart()}}
/* stabilization state + the frame painter used by video recording */
const STB={prev:null,raw:[0,0],smooth:[0,0]};
function stabStep(g){const w=96,h=Math.max(2,Math.round(96*g.sh/g.sw)),t=mk(w,h),x=ctx2(t);drawVideoCrop(x,w,h,g);const d=x.getImageData(0,0,w,h).data,gr=new Float32Array(w*h);let m=0;for(let p=0;p<w*h;p++){gr[p]=(d[p*4]+d[p*4+1]+d[p*4+2])/3;m+=gr[p]}m/=w*h;for(let p=0;p<w*h;p++)gr[p]-=m;
 const cur={g:gr,w,h};if(STB.prev&&STB.prev.w===w&&STB.prev.h===h){const[dx,dy]=matchShift(STB.prev,cur,-6,6,-6,6,1,.7);STB.raw[0]+=dx/w;STB.raw[1]+=dy/h}STB.prev=cur;
 STB.smooth[0]+=(STB.raw[0]-STB.smooth[0])*.08;STB.smooth[1]+=(STB.raw[1]-STB.smooth[1])*.08;return[clamp(STB.raw[0]-STB.smooth[0],-.05,.05),clamp(STB.raw[1]-STB.smooth[1],-.05,.05)]}
function vidFrame(x,W,H){const g=camGeom();let src=null;if(cineOn())src=$('#liveCv');else if(GL.on&&$('#camLutPhoto').checked)src=$('#glCv');
 if(src&&src.id==='glCv'){const pr=$('#vidProf').value,pc=PRESETS[C.preset][2];x.filter=[pc!=='none'?pc:'',pr!=='std'?PROF_CSS[pr]:''].join(' ').trim()||'none'}
 if(!$('#vidStab').checked){if(src)x.drawImage(src,0,0,W,H);else drawVideoCrop(x,W,H,g);return}
 const[ox,oy]=stabStep(g),z=1.1;x.save();x.translate(W/2,H/2);x.scale(z,z);x.translate(-W/2+ox*W,-H/2+oy*H);if(src)x.drawImage(src,0,0,W,H);else drawVideoCrop(x,W,H,g);x.restore()}
