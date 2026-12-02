/* All Zoom icon set: 20 simple square icons drawn as shapes (no fonts), 512×512 view box, any export size. */
(function(){
const Y='#FFD400',K='#111111',W='#FFFFFF',B='#0A5CFF';
const wrap=(bg,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" shape-rendering="geometricPrecision"><rect width="512" height="512" fill="${bg}"/>${body}</svg>`;
const lens=(stroke,fill,sw=36,cx=222,cy=222,r=118)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/><line x1="${cx+r*0.72}" y1="${cy+r*0.72}" x2="418" y2="418" stroke="${stroke}" stroke-width="${sw*1.6}" stroke-linecap="round"/>`;
const plus=(c,cx=222,cy=222,s=58,sw=30)=>`<path d="M${cx-s} ${cy}H${cx+s}M${cx} ${cy-s}V${cy+s}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`;
const ICONS=[
 ['classic','Classic',wrap(Y,lens(K,W)+plus(K))],
 ['night','Night',wrap(K,lens(Y,K)+plus(Y))],
 ['paper','Paper',wrap(W,lens(K,Y)+plus(K))],
 ['ocean','Ocean',wrap(B,lens(W,B)+plus(W))],
 ['outline','Outline',wrap(Y,lens(K,'none',22))],
 ['pupil','Pupil',wrap(K,`<circle cx="256" cy="256" r="150" fill="${Y}"/><circle cx="256" cy="256" r="58" fill="${K}"/><circle cx="282" cy="228" r="16" fill="${W}"/>`)],
 ['sound-lens','Sound lens',wrap(Y,lens(K,W)+`<path d="M196 178a62 62 0 0 1 0 88M232 150a104 104 0 0 1 0 144" fill="none" stroke="${K}" stroke-width="22" stroke-linecap="round"/><circle cx="168" cy="222" r="18" fill="${K}"/>`)],
 ['letter-a','Letter A',wrap(W,lens(K,W)+`<path d="M172 286L222 150L272 286M190 238H254" fill="none" stroke="${K}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`)],
 ['monogram','AZ monogram',wrap(K,`<path d="M96 356L166 156L236 356M118 292H214" fill="none" stroke="${Y}" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><path d="M286 160H414L286 352H414" fill="none" stroke="${Y}" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>`)],
 ['corners','Corners',wrap(Y,`<path d="M110 196V110H196M316 110H402V196M402 316V402H316M196 402H110V316" fill="none" stroke="${K}" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"/>`+plus(K,256,256,54,32))],
 ['ripple','Ripple',wrap(B,`<circle cx="256" cy="256" r="44" fill="${W}"/><circle cx="256" cy="256" r="100" fill="none" stroke="${W}" stroke-width="22"/><circle cx="256" cy="256" r="156" fill="none" stroke="${W}" stroke-width="22" opacity=".7"/><circle cx="256" cy="256" r="212" fill="none" stroke="${W}" stroke-width="22" opacity=".4"/>`)],
 ['split','Split',wrap(Y,`<path d="M512 0V512H0Z" fill="${K}"/>`+lens(W,'none',36))],
 ['eye','Eye',wrap(W,`<path d="M56 256Q256 76 456 256Q256 436 56 256Z" fill="none" stroke="${K}" stroke-width="30" stroke-linejoin="round"/><circle cx="256" cy="256" r="74" fill="${Y}" stroke="${K}" stroke-width="26"/><circle cx="256" cy="256" r="26" fill="${K}"/>`)],
 ['text-lens','Text lens',wrap(Y,`<rect x="80" y="116" width="352" height="26" rx="13" fill="${K}" opacity=".35"/><rect x="80" y="370" width="300" height="26" rx="13" fill="${K}" opacity=".35"/>`+`<circle cx="222" cy="232" r="118" fill="${W}" stroke="${K}" stroke-width="36"/><line x1="307" y1="317" x2="418" y2="428" stroke="${K}" stroke-width="58" stroke-linecap="round"/><rect x="146" y="196" width="152" height="22" rx="11" fill="${K}"/><rect x="146" y="240" width="112" height="22" rx="11" fill="${K}"/>`)],
 ['sliders','Sliders',wrap(K,[150,256,362].map((y,i)=>`<line x1="96" y1="${y}" x2="416" y2="${y}" stroke="${Y}" stroke-width="20" stroke-linecap="round" opacity=".45"/><circle cx="${[300,180,360][i]}" cy="${y}" r="34" fill="${Y}"/>`).join(''))],
 ['faders','Faders',wrap(Y,[150,256,362].map((x,i)=>`<line x1="${x}" y1="96" x2="${x}" y2="416" stroke="${K}" stroke-width="18" stroke-linecap="round" opacity=".4"/><rect x="${x-38}" y="${[290,160,230][i]}" width="76" height="44" rx="14" fill="${K}"/>`).join(''))],
 ['speaker','Speaker',wrap(K,`<path d="M100 206H176L256 136V376L176 306H100Z" fill="${Y}" stroke="${Y}" stroke-width="16" stroke-linejoin="round"/><path d="M314 196a86 86 0 0 1 0 120M362 150a150 150 0 0 1 0 212" fill="none" stroke="${Y}" stroke-width="28" stroke-linecap="round"/>`)],
 ['badge','Badge',wrap(Y,`<rect x="96" y="96" width="320" height="320" rx="72" fill="${K}"/>`+plus(Y,256,256,86,40))],
 ['focus','Focus',wrap(W,`<circle cx="256" cy="256" r="150" fill="none" stroke="${K}" stroke-width="30"/><path d="M256 70V170M256 342V442M70 256H170M342 256H442" stroke="${K}" stroke-width="30" stroke-linecap="round"/><circle cx="256" cy="256" r="30" fill="${Y}" stroke="${K}" stroke-width="16"/>`)],
 ['contrast','Contrast',wrap(K,`<circle cx="222" cy="222" r="118" fill="${W}"/><path d="M222 104A118 118 0 0 1 222 340Z" fill="${Y}"/><circle cx="222" cy="222" r="118" fill="none" stroke="${Y}" stroke-width="30"/><line x1="307" y1="307" x2="418" y2="418" stroke="${Y}" stroke-width="56" stroke-linecap="round"/>`)]];
window.AZ_ICONS=ICONS.map(([id,name,svg])=>({id,name,svg}));
})();
