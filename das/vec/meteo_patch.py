import json,re,sys
arts=json.load(open(sys.argv[1]))
f='public/index.html'; s=open(f).read()
# 1) cloud atlas art
i=s.find("const csvg=i=>{"); j=s.find("</svg>`};",i)+len("</svg>`};")
assert i>0 and j>i
s=s[:i]+"const CLOUD_ART="+json.dumps(arts)+";\nconst csvg=i=>CLOUD_ART[i]||'';"+s[j:]
# 2) weather icons
old_start=s.find(" const sun=`<circle cx=\"24\" cy=\"24\" r=\"10\" fill=\"#f5b301\"/>")
old_end=s.find(" const sky=d?sun:moon;",old_start)
assert old_start>0 and old_end>old_start
new=r''' const sun=`<circle cx="24" cy="24" r="11" fill="url(#wxSun)"/><g stroke="#ffb703" stroke-width="3" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180;return`<line x1="${24+15*Math.cos(r)}" y1="${24+15*Math.sin(r)}" x2="${24+20*Math.cos(r)}" y2="${24+20*Math.sin(r)}"/>`}).join('')}</g>`;
 const moon=`<path d="M30 8a16 16 0 1 0 14 22A13 13 0 0 1 30 8z" fill="url(#wxMoon)"/><circle cx="24" cy="26" r="2" fill="#b9c4dd" opacity=".7"/><circle cx="20" cy="18" r="1.4" fill="#b9c4dd" opacity=".7"/>`;
 const cl=(x=0,y=0,f='#aab6c6')=>{const g=f==='#c4cdd9'?'wxCl1':f==='#aab6c6'?'wxCl2':f==='#7f8da0'?'wxCl3':'wxCl4';return`<path transform="translate(${x} ${y})" d="M18 52h30a12 12 0 0 0 0-24 16 16 0 0 0-31-3A11 11 0 0 0 18 52z" fill="url(#${g})" stroke="#ffffff" stroke-opacity=".55" stroke-width="1"/>`};
 const drops=n=>[...Array(n)].map((_,i)=>`<path d="M${22+i*10} 56q-3 5-3 7a3 3 0 0 0 6 0q0-2-3-7z" fill="url(#wxDrop)"/>`).join('');
 const flakes=n=>[...Array(n)].map((_,i)=>`<g transform="translate(${22+i*10} ${60+(i%2)*3})" stroke="#5aa9ff" stroke-width="1.6" stroke-linecap="round"><line x1="-3.5" y1="0" x2="3.5" y2="0"/><line x1="-1.75" y1="-3" x2="1.75" y2="3"/><line x1="-1.75" y1="3" x2="1.75" y2="-3"/></g>`).join('');
 const bolt=`<path d="M36 50l-8 10h6l-4 9 11-12h-6l4-7z" fill="url(#wxBolt)" stroke="#e08a00" stroke-width=".8"/>`;
'''
s=s[:old_start]+new+s[old_end:]
s=s.replace('''return`<svg width="${s}" height="${s}" viewBox="0 0 68 68" aria-label="${esc(WMO[c]||'')}" role="img">${g}</svg>`}''','''return`<svg width="${s}" height="${s}" viewBox="0 0 68 68" aria-label="${esc(WMO[c]||'')}" role="img">${WXDEFS}${g}</svg>`}''')
defs='''const WXDEFS=`<defs><radialGradient id="wxSun" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff3a6"/><stop offset=".6" stop-color="#ffc93c"/><stop offset="1" stop-color="#ff9f1c"/></radialGradient><linearGradient id="wxMoon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7ff"/><stop offset="1" stop-color="#c4cfe8"/></linearGradient><linearGradient id="wxCl1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe0f5"/></linearGradient><linearGradient id="wxCl2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef3fa"/><stop offset="1" stop-color="#9fb3cc"/></linearGradient><linearGradient id="wxCl3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9b6c8"/><stop offset="1" stop-color="#5f6f86"/></linearGradient><linearGradient id="wxCl4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d9ab0"/><stop offset="1" stop-color="#4a566b"/></linearGradient><linearGradient id="wxDrop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4ff"/><stop offset="1" stop-color="#1f6fe0"/></linearGradient><linearGradient id="wxBolt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#ffaa00"/></linearGradient></defs>`;
'''
k=s.find("function icon(c,d=1,s=64){")
s=s[:k]+defs+s[k:]
# 3) cloud height figure: puffy clouds instead of plain ellipses
old='''s+=`<ellipse cx="${cx}" cy="${cy}" rx="${n=='Ns'||n=='As'||n=='Cs'||n=='St'?60:34}" ry="${n=='Ns'?22:12}" fill="${n=='Ns'?'#8090a3':'#cbd5e1'}" opacity=".9"/>`;'''
assert old in s
new3='''{const wide=n=='Ns'||n=='As'||n=='Cs'||n=='St',rx=wide?60:34,ry=n=='Ns'?22:12,col=n=='Ns'?'#7d8ca2':n=='Ci'||n=='Cc'||n=='Cs'?'#eef4fb':'#dde6f1',np=wide?6:4;let pf='';for(let q=0;q<np;q++){const px=cx-rx+(q+.5)*(2*rx/np),pr=ry*(.75+.45*Math.sin((q+.5)/np*Math.PI));pf+=`<circle cx="${px}" cy="${cy-pr*.35}" r="${pr}"/>`}s+=`<g fill="${col}" stroke="#9fb0c6" stroke-width=".6" opacity=".95">${pf}<rect x="${cx-rx}" y="${cy-ry*.35}" width="${2*rx}" height="${ry*.7}" rx="${ry*.35}"/></g>`};'''
s=s.replace(old,new3)
s=s.replace('''if(n=='Cb')s+=`<path d="M${cx-40} ${Y(1)}h80l-10-${Y(1)-Y(11)-10}c30-6 50-14 60-20h-180c10 6 30 14 60 20z" fill="#94a3b8" opacity=".85"/>`;''','''if(n=='Cb')s+=`<defs><linearGradient id="cbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f5fa"/><stop offset="1" stop-color="#6b7a90"/></linearGradient></defs><path d="M${cx-40} ${Y(1)}h80l-10-${Y(1)-Y(11)-10}c30-6 50-14 60-20h-180c10 6 30 14 60 20z" fill="url(#cbg)" stroke="#7d8ca2" stroke-width=".8"/>`;''')
open(f,'w').write(s); print('patched')
