/* Profile photos: AI-generated faces of people who do not exist (SFHQ synthetic faces dataset by David Beniaguev). Sample profiles only; real members use their own photo or initials. */
const FEMALE=new Set(['Maya','Priya','Sofia','Aisha','Hannah','Grace','Chloe','Elena','Mei','Isabel','Fatima','Nora','Ruth','Amara','Lena']);
const FACES={f:Array.from({length:34},(_,i)=>'img/faces/f'+String(i).padStart(2,'0')+'.jpg'),m:Array.from({length:50},(_,i)=>'img/faces/m'+String(i).padStart(2,'0')+'.jpg')};
(function(){const used={f:0,m:0};const give=p=>{const g=FEMALE.has(p.name.split(' ')[0])?'f':'m';p.photo=FACES[g][used[g]++%FACES[g].length]};
 AGENTS.forEach(give);used.f=17;used.m=25;if(typeof ROOMIES!=='undefined')ROOMIES.forEach(give)})();
const _avatar=avatar;avatar=function(a,sz=56){const src=a&&(a.memberPhoto||a.photo);if(src&&(/^img\/faces\/[fm]\d\d\.jpg$/.test(src)||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src)))return `<img src="${src}" width="${sz}" height="${sz}" alt="" loading="lazy" decoding="async" style="border-radius:50%;object-fit:cover;flex:none;width:${sz}px;height:${sz}px;background:var(--soft)">`;return _avatar(a,sz)};
COVER.push(['Profile photos',[['Photo on every sample agent and roommate profile (AI-generated people who do not exist)','y','#agents'],['Members upload their own profile photo','y','#account']]]);
