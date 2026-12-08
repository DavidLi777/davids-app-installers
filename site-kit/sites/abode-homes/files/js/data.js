/* Abode sample data: cities, maps, agents, listings, floor plans, furniture */
const CITIES=[
 {id:'austin',name:'Austin',st:'TX',ppsf:345,rpsf:1.75,tax:1.75,ins:.42,water:'river',risk:[4,5,9,3],hoods:['Zilker','Mueller','Travis Heights','Hyde Park','East Cesar Chavez','Barton Hills'],dest:['Downtown','Airport','UT campus','Domain tech hub']},
 {id:'seattle',name:'Seattle',st:'WA',ppsf:540,rpsf:2.6,tax:.95,ins:.3,water:'coast-w',risk:[3,4,2,3],hoods:['Ballard','Capitol Hill','Fremont','Queen Anne','Columbia City','Wallingford'],dest:['Downtown','SeaTac airport','UW campus','South Lake Union']},
 {id:'miami',name:'Miami',st:'FL',ppsf:520,rpsf:2.9,tax:1.9,ins:1.4,water:'coast-e',risk:[9,1,8,9],hoods:['Brickell','Coconut Grove','Wynwood','Little Havana','Coral Way','Edgewater'],dest:['Downtown','MIA airport','Port of Miami','Medical district']},
 {id:'denver',name:'Denver',st:'CO',ppsf:395,rpsf:1.95,tax:.55,ins:.55,water:'lake-w',risk:[2,6,4,5],hoods:['Highlands','Wash Park','RiNo','Capitol Hill','Sloan Lake','Baker'],dest:['Downtown','DEN airport','Tech Center','Auraria campus']},
 {id:'chicago',name:'Chicago',st:'IL',ppsf:290,rpsf:2.1,tax:2.1,ins:.35,water:'lake-e',risk:[3,1,5,4],hoods:['Lincoln Park','Wicker Park','Logan Square','Hyde Park','Lakeview','Pilsen'],dest:['The Loop','O’Hare airport','UChicago','Fulton Market']},
 {id:'nashville',name:'Nashville',st:'TN',ppsf:330,rpsf:1.8,tax:.7,ins:.5,water:'river',risk:[5,2,6,6],hoods:['East Nashville','12 South','Germantown','Sylvan Park','The Nations','Belmont'],dest:['Downtown','BNA airport','Vanderbilt','Music Row']},
 {id:'sandiego',name:'San Diego',st:'CA',ppsf:720,rpsf:3.0,tax:1.1,ins:.32,water:'coast-w',risk:[3,7,4,2],hoods:['North Park','La Jolla','Pacific Beach','Hillcrest','Point Loma','Little Italy'],dest:['Downtown','SAN airport','UCSD','Sorrento Valley']},
 {id:'boston',name:'Boston',st:'MA',ppsf:690,rpsf:3.2,tax:1.05,ins:.33,water:'coast-e',risk:[6,1,3,5],hoods:['Back Bay','South End','Jamaica Plain','Charlestown','Dorchester','Brighton'],dest:['Downtown','Logan airport','Longwood medical','Kendall Square']},
 {id:'phoenix',name:'Phoenix',st:'AZ',ppsf:280,rpsf:1.5,tax:.6,ins:.4,water:'river',risk:[2,4,10,3],hoods:['Arcadia','Roosevelt Row','Encanto','Ahwatukee','Biltmore','Garfield'],dest:['Downtown','Sky Harbor airport','ASU campus','Biltmore offices']},
 {id:'newyork',name:'New York',st:'NY',ppsf:1150,rpsf:5.1,tax:.9,ins:.25,water:'bay',risk:[6,1,5,5],hoods:['Park Slope','Harlem','Astoria','Upper West Side','Williamsburg','Chelsea'],dest:['Midtown','JFK airport','Columbia','Financial District']},
 {id:'london',name:'London',st:'UK',ppsf:1050,rpsf:4.4,tax:.4,ins:.2,water:'river',risk:[4,1,3,3],hoods:['Islington','Clapham','Hackney','Notting Hill','Greenwich','Camden'],dest:['The City','Heathrow','King’s Cross','Canary Wharf']},
 {id:'toronto',name:'Toronto',st:'ON',ppsf:640,rpsf:2.8,tax:.65,ins:.3,water:'lake-s',risk:[3,1,2,3],hoods:['The Annex','Leslieville','Liberty Village','Yorkville','Roncesvalles','Danforth'],dest:['Financial District','Pearson airport','U of T','King West']}
];
const CITY=Object.fromEntries(CITIES.map(c=>[c.id,c]));
/* map geometry: 1000 x 700 space */
function isWater(c,x,y){const w=c.water;
 if(w==='river')return Math.abs(y-(360+90*Math.sin(x/170+hashStr(c.id)%7)))<26;
 if(w==='coast-w')return x<110+45*Math.sin(y/95);
 if(w==='coast-e')return x>880+40*Math.sin(y/80);
 if(w==='lake-e')return x>900+12*Math.sin(y/60);
 if(w==='lake-w')return (x-150)**2/120**2+(y-430)**2/90**2<1;
 if(w==='lake-s')return y>610+14*Math.sin(x/70);
 if(w==='bay')return (x-1000)**2+(y-700)**2<300**2||Math.abs(x-(420+40*Math.sin(y/120)))<22;
 return false}
CITIES.forEach(c=>{const r=rng(hashStr(c.id+'h'));c.hoodPos=[];c.hoodF=[];
 const slots=[[200,180],[500,150],[790,190],[220,520],[520,540],[780,520]];
 c.hoods.forEach((h,i)=>{let [x,y]=slots[i],k=0;x+=between(r,-50,50);y+=between(r,-40,40);
  while(isWater(c,x,y)&&k++<40){x+=(500-x)*.15;y+=(350-y)*.15}c.hoodPos.push([x,y]);c.hoodF.push(+between(r,.72,1.45).toFixed(2))})});

const FIRST=['Maya','Daniel','Priya','Marcus','Sofia','Ethan','Aisha','Lucas','Hannah','Mateo','Grace','Omar','Chloe','Jamal','Elena','Noah','Mei','Andre','Isabel','Samuel','Fatima','Leo','Nora','Diego','Ruth','Kenji','Amara','Owen','Lena','Rafael'];
const LAST=['Alvarez','Brooks','Chen','Okafor','Patel','Nguyen','Sullivan','Haddad','Kowalski','Rivera','Thompson','Nakamura','Bennett','Ibrahim','Moreau','Lindqvist','Duarte','Mensah','Park','Fischer','Castillo','O’Neill','Rossi','Adeyemi','Shapiro','Varga','Holt','Quinn','Delgado','Ward'];
const BROKER=['Keystone Realty','Northlight Homes','Harbor and Hill','Open Door Partners','Cornerstone Group','Blue Gable Realty','Meridian Properties','Tidewater Estates'];
const SPECS=['First-time buyers','Luxury','Condos','Relocation','Investors','New construction','Rentals','Seniors and downsizing','Commercial','Land','Short sales','Military and VA'];
const LANGS=['English','Spanish','Mandarin','Hindi','French','Arabic','Vietnamese','Portuguese','Korean','Tagalog'];
const AGENTS=[];
(function(){const r=rng(777);for(let i=0;i<48;i++){const c=CITIES[i%CITIES.length];
 const langs=['English'];if(r()<.55)langs.push(pick(r,LANGS.slice(1)));
 const sp=[];while(sp.length<3){const s=pick(r,SPECS);if(!sp.includes(s))sp.push(s)}
 AGENTS.push({id:'a'+i,name:pick(r,FIRST)+' '+pick(r,LAST),broker:pick(r,BROKER),city:c.id,rating:+between(r,4.3,5).toFixed(1),reviews:ibetween(r,8,320),sales:ibetween(r,4,96),years:ibetween(r,2,28),
  low:Math.round(c.ppsf*900*between(r,.5,1)/1e4)*1e4,high:Math.round(c.ppsf*3200*between(r,.8,1.6)/1e4)*1e4,spec:sp,langs,
  phone:'(555) 01'+ibetween(r,10,99)+'-'+ibetween(r,1000,9999),hue:ibetween(r,0,359),team:r()<.3,
  bio:'Helps clients buy, sell and rent across '+c.name+' with a focus on '+sp[0].toLowerCase()+'. Known for honest pricing advice and quick replies.'})}})();

const TYPES={house:'House',condo:'Condo',townhouse:'Townhouse',multi:'Multi-family',land:'Land',manufactured:'Manufactured',commercial:'Commercial'};
const FEATS=['Pool','Garage','Central AC','Basement','Waterfront','City view','Fireplace','EV charger','Solar panels','Hardwood floors','In-unit laundry','Patio','Garden','Home office','Walk-in closet','Smart home','Gym','Doorman','Elevator','Pets allowed','Furnished','Single-story','Wheelchair accessible','Rooftop deck','Storage unit','Parking spot','Guest suite','Wine cellar','Mountain view','Fenced yard'];
const STREETS=['Oak','Maple','Cedar','Willow','Juniper','Elm','Laurel','Magnolia','Hawthorne','Birch','Aspen','Sycamore','Linden','Alder','Chestnut','Poplar','Spruce','Hazel','Rowan','Cypress'];
const SUFF=['St','Ave','Ln','Rd','Way','Ct','Pl','Blvd','Dr','Terrace'];

function genPlan(sqft,beds,baths,type,r){
 if(type==='land'||type==='commercial'&&false)return [];
 const floors=(type==='house'||type==='townhouse')&&sqft>2100?2:1;
 const R=[];const add=(n,t,a,f)=>R.push({name:n,type:t,a,floor:f});
 const up=floors===2?1:0;
 if(type==='commercial'){add('Open office','office',sqft*.5,0);add('Conference','dining',sqft*.12,0);add('Reception','living',sqft*.12,0);add('Kitchenette','kitchen',sqft*.07,0);add('Restroom','bath',sqft*.04,0);add('Restroom 2','bath',sqft*.04,0);add('Private office','office',sqft*.11,0)}
 else{add('Living room','living',Math.max(180,sqft*.2),0);add('Kitchen','kitchen',Math.max(110,sqft*.11),0);if(beds>=2||sqft>1100)add('Dining room','dining',Math.max(100,sqft*.08),0);
  if(beds>=1)add('Primary bedroom','bedroom',Math.max(150,sqft*.13),up);for(let b=2;b<=beds;b++)add('Bedroom '+b,'bedroom',Math.max(110,sqft*.085),up);
  const fb=Math.max(1,Math.floor(baths));add('Primary bath','bath',Math.max(55,sqft*.035),up);for(let b=2;b<=fb;b++)add('Bath '+b,'bath',45,b===2&&floors===2?0:up);
  if(baths%1)add('Powder room','bath',24,0);if(sqft>900)add('Laundry','laundry',40,0);if(sqft>1900)add('Office','office',105,0)}
 const out=[];
 for(let f=0;f<floors;f++){const items=R.filter(x=>x.floor===f).sort((a,b)=>b.a-a.a);const A=sum(items.map(i=>i.a));const asp=between(r,1.15,1.6);
  const W=Math.round(Math.sqrt(A*asp)*2)/2,D=Math.round(A/W*2)/2;
  slice({x:0,y:0,w:W,d:D},items).forEach(o=>out.push(Object.assign(o,{floor:f,W,D})))}
 out.forEach(o=>{const R=v=>Math.round(v*2)/2,x1=R(o.x+o.w),y1=R(o.y+o.d);o.x=R(o.x);o.y=R(o.y);o.w=Math.max(4,x1-o.x);o.d=Math.max(4,y1-o.y);delete o.a});
 return out}
function slice(rc,items){if(items.length===1)return[Object.assign({},items[0],rc)];const T=sum(items.map(i=>i.a));let acc=0,k=0;
 while(k<items.length-1&&acc+items[k].a<=T/2){acc+=items[k].a;k++}if(k===0){acc=items[0].a;k=1}const f=acc/T,A=items.slice(0,k),B=items.slice(k);
 if(rc.w>=rc.d){const w1=rc.w*f;return slice({x:rc.x,y:rc.y,w:w1,d:rc.d},A).concat(slice({x:rc.x+w1,y:rc.y,w:rc.w-w1,d:rc.d},B))}
 const d1=rc.d*f;return slice({x:rc.x,y:rc.y,w:rc.w,d:d1},A).concat(slice({x:rc.x,y:rc.y+d1,w:rc.w,d:rc.d-d1},B))}

let LISTINGS=[];const LMAP={};
function genListings(){const out=[];let id=1001;
 CITIES.forEach((c,ci)=>{const r=rng(hashStr(c.id+'L'));
  for(let i=0;i<34;i++){const hi=ibetween(r,0,5),hood=c.hoods[hi],hf=c.hoodF[hi];
   const tr=r();let type=tr<.44?'house':tr<.64?'condo':tr<.76?'townhouse':tr<.82?'multi':tr<.87?'land':tr<.91?'manufactured':'commercial';
   if(c.id==='newyork'&&type==='house'&&r()<.6)type='condo';
   const mr=r();let mode=mr<.6?'sale':mr<.86?'rent':'sold';if(type==='land'&&mode==='rent')mode='sale';
   let beds=type==='land'||type==='commercial'?0:type==='condo'?ibetween(r,0,3):ibetween(r,1,5);if(type==='multi')beds=ibetween(r,4,8);
   let baths=beds?Math.max(1,Math.round((beds*.7+between(r,0,1))*2)/2):type==='land'?0:type==='commercial'?2:1;
   let sqft=type==='land'?0:type==='commercial'?ibetween(r,1800,9000):Math.round((380+beds*360+between(r,-120,520))*(type==='condo'?.82:1)/10)*10;
   const lotAc=type==='condo'?0:type==='land'?+between(r,.25,12).toFixed(2):+between(r,.05,.6).toFixed(2);
   const tf={house:1,condo:.93,townhouse:.95,multi:.85,land:1,manufactured:.42,commercial:.75}[type];
   let price=type==='land'?Math.round(lotAc*c.ppsf*between(r,250,800)/1000)*1000:Math.round(sqft*c.ppsf*hf*tf*between(r,.82,1.2)/1000)*1000;
   const rent=Math.round((sqft||900)*c.rpsf*hf*tf*between(r,.85,1.15)/5)*5;
   const yr=r()<.12?2026:ibetween(r,1905,2024);
   let x,y,k=0;const[hx,hy]=c.hoodPos[hi];do{x=hx+between(r,-95,95);y=hy+between(r,-75,75);k++}while((isWater(c,x,y)||x<20||x>980||y<20||y>680)&&k<60);
   const feats=FEATS.filter(()=>r()<.22);if(type==='condo'&&!feats.includes('Elevator')&&r()<.6)feats.push('Elevator');if(yr>=2026&&!feats.includes('Smart home'))feats.push('Smart home');
   const status=mode==='sold'?'Sold':r()<.12?'Pending':r()<.1?'Coming soon':'Active';
   const dom=status==='Coming soon'?0:ibetween(r,1,120);
   const isNew=yr>=2025&&type!=='land';const foreclosure=mode==='sale'&&r()<.06;const auction=foreclosure&&r()<.5;
   const L={id:String(id++),city:c.id,hood,hi,type,mode,status,beds,baths,sqft,lotAc,price:mode==='rent'?rent:price,salePrice:price,rentEst:rent,
    addr:ibetween(r,12,9890)+' '+pick(r,STREETS)+' '+pick(r,SUFF),zip:String(ibetween(r,10000,99899)),x,y,yr,feats,dom,isNew,foreclosure,auction,
    open:mode!=='sold'&&r()<.28?ibetween(r,0,9):null,tour3d:r()<.55,video:r()<.35,priceCut:mode==='sale'&&r()<.2?Math.round(price*between(r,.02,.07)/1000)*1000:0,
    hoa:type==='condo'||type==='townhouse'?ibetween(r,120,780):r()<.15?ibetween(r,25,120):0,
    est:Math.round(price*between(r,.94,1.07)/1000)*1000,views:ibetween(r,90,6400),savesN:ibetween(r,3,410),
    agent:AGENTS.filter(a=>a.city===c.id)[i%4]?.id||AGENTS[ci%AGENTS.length].id,hue:ibetween(r,0,359),style:ibetween(r,0,5),
    walk:clamp(Math.round(hf*55+between(r,-25,35)),5,99),transit:clamp(Math.round(hf*45+between(r,-25,40)),0,99),bike:clamp(Math.round(hf*50+between(r,-25,35)),5,99),
    noise:pick(r,['Quiet','Average','Busy','Active']),parking:pick(r,['Garage, 2 spaces','Driveway','Street','Garage, 1 space','Assigned spot','None']),
    heating:pick(r,['Forced air, gas','Heat pump','Radiant floor','Electric baseboard']),cooling:pick(r,['Central air','Heat pump','Ductless mini-split','None']),
    risk:c.risk.map(v=>clamp(Math.round(v+between(r,-2,2)),1,10)),seed:ibetween(r,1,1e9)};
   if(mode==='sold')L.soldDate=isoLocal(addDays(today(),-ibetween(r,5,170)));
   if(mode==='rent'){L.deposit=rent;L.lease=pick(r,['12 months','6 or 12 months','Month-to-month','12–24 months']);L.avail=isoLocal(addDays(today(),ibetween(r,0,60)));L.pets=feats.includes('Pets allowed')?'Cats and dogs OK':pick(r,['Cats OK','No pets','Small dogs OK','Case by case'])}
   if(type==='commercial'){L.sub=pick(r,['Office','Retail','Industrial','Mixed use','Restaurant']);L.cap=+between(r,4.5,8.5).toFixed(1)}
   L.plan=type==='land'?[]:genPlan(sqft,beds,baths,type,r);
   L.hist=genHist(L,r);L.tax=type==='land'?Math.round(price*c.tax/100*.6):Math.round(price*c.tax/100*between(r,.8,1));
   L.schools=['Elementary','Middle','High'].map((lv,j)=>({name:hood.split(' ')[0]+' '+pick(r,['Park','Ridge','Valley','Heights','Academy','Community'])+' '+lv,lv,rating:clamp(Math.round(hf*6+between(r,-2.5,3)),1,10),dist:+between(r,.2,2.8).toFixed(1),type:r()<.85?'Public':'Charter'}));
   L.near=[['Grocery',between(r,.1,1.6)],['Coffee',between(r,.05,.9)],['Park',between(r,.05,1.2)],['Gym',between(r,.2,2)],['Pharmacy',between(r,.2,1.8)],['Transit stop',between(r,.05,1.1)],['Hospital',between(r,.8,5)],['Restaurants',between(r,.05,.8)]].map(([k,d])=>({k,d:+d.toFixed(1)}));
   L.desc=genDesc(L,c);out.push(L)}});
 return out}
function genHist(L,r){const h=[];const t=today();
 if(L.mode==='sold'){h.push({d:L.soldDate,e:'Sold',p:L.salePrice});h.push({d:isoLocal(addDays(new Date(L.soldDate),-ibetween(r,20,70))),e:'Listed for sale',p:Math.round(L.salePrice*between(r,.98,1.06)/1000)*1000})}
 else{if(L.priceCut)h.push({d:isoLocal(addDays(t,-Math.floor(L.dom/2))),e:'Price cut',p:L.price});
  h.push({d:isoLocal(addDays(t,-L.dom)),e:L.mode==='rent'?'Listed for rent':'Listed for sale',p:L.price+(L.priceCut||0)})}
 let p=L.salePrice,y=t.getFullYear();for(let i=0;i<ibetween(r,1,3);i++){y-=ibetween(r,3,9);p=Math.round(p/between(r,1.2,1.9)/1000)*1000;if(y<L.yr)break;h.push({d:y+'-'+String(ibetween(r,1,12)).padStart(2,'0')+'-15',e:'Sold',p})}
 return h}
function genDesc(L,c){const t=TYPES[L.type].toLowerCase();
 if(L.type==='land')return `A ${L.lotAc}-acre parcel in ${L.hood}, ${c.name}, ready for your plans. Utilities near the lot line, gentle grade, and quick access to ${c.dest[0].toLowerCase()}. Survey and soil report available on request.`;
 if(L.type==='commercial')return `${L.sub} space of ${L.sqft.toLocaleString()} sq ft in ${L.hood}. Flexible open layout, private offices, kitchenette and two restrooms. Strong foot traffic and parking nearby. Estimated cap rate ${L.cap}%.`;
 const f=L.feats.slice(0,3).map(s=>s.toLowerCase());
 return `${L.isNew?'Brand-new ':'Welcome to this '}${L.beds?L.beds+'-bedroom ':'studio '}${t} in ${L.hood}${L.isNew?', finished in '+L.yr:', built in '+L.yr}. Light fills the open living and dining area, and the kitchen has room to cook together.${f.length?' Highlights include '+f.join(', ')+'.':''} ${L.walk>70?'Cafés, shops and parks are a short walk away.':'A calm street with easy access to '+c.dest[0].toLowerCase()+'.'} Every room comes with a measured floor plan you can furnish in the Abode design studio.`}

function boostListings(){LISTINGS=genListings().concat(S.myListings||[]);LISTINGS.forEach(l=>LMAP[l.id]=l)}

/* market series per city (sample) */
function marketSeries(c){const r=rng(hashStr(c.id+'M'));const base=c.ppsf*1700;const out=[];let v=base*.86,inv=ibetween(r,600,4200);const t=today();
 for(let i=35;i>=0;i--){const d=new Date(t.getFullYear(),t.getMonth()-i,1);v*=1+between(r,-.008,.014)+.006*Math.sin((d.getMonth()-2)/12*6.28);inv=Math.max(200,Math.round(inv*(1+between(r,-.08,.09))));
  out.push({d,med:Math.round(v/1000)*1000,inv,dom:Math.round(between(r,14,62)),stl:+between(r,.955,1.035).toFixed(3),rent:Math.round(c.rpsf*1050*(v/base)/5)*5})}
 return out}
const RATES=[{k:'30-year fixed',r:6.38,apr:6.47},{k:'20-year fixed',r:6.12,apr:6.22},{k:'15-year fixed',r:5.66,apr:5.79},{k:'10/6 ARM',r:6.05,apr:6.71},{k:'7/6 ARM',r:5.98,apr:6.66},{k:'5/6 ARM',r:5.91,apr:6.62},{k:'FHA 30-year',r:5.95,apr:6.88},{k:'VA 30-year',r:5.78,apr:6.02},{k:'Jumbo 30-year',r:6.52,apr:6.58}];

/* furniture catalog: inches, USD estimates */
const CATS=['Living','Dining','Kitchen','Bedroom','Kids','Office','Bath','Laundry','Storage','Lighting and decor','Outdoor','Fitness','Structure'];
const FURN=[
 ['sofa3','Sofa, 3-seat','Living',84,38,34,'#8a9bb0',1299,'sofa',30],['sofa2','Loveseat','Living',64,36,34,'#9aa98c',899,'sofa',30],['sect','Sectional, L-shape','Living',112,84,34,'#7f8a99',2399,'L',30],
 ['arm','Armchair','Living',34,34,33,'#c49a6c',549,'chair',18],['recl','Recliner','Living',38,40,40,'#6e5848',799,'chair',30],['ctab','Coffee table','Living',48,24,18,'#a77b52',349,'table',0],
 ['rctab','Round coffee table','Living',36,36,18,'#a77b52',299,'rtable',0],['side','Side table','Living',20,20,24,'#b98d62',129,'table',0],['tvc','TV console','Living',70,18,22,'#4d4a46',499,'box',0],
 ['tv65','TV, 65 inch','Living',57,4,33,'#1b1c1f',899,'tv',0],['ottm','Ottoman','Living',30,30,17,'#c0a585',229,'rtable',0],['piano','Upright piano','Living',58,24,48,'#2a211c',3900,'box',30],
 ['rug810','Rug, 8 × 10 ft','Living',120,96,1,'#d9c8ae',459,'rug',0],['rug58','Rug, 5 × 8 ft','Living',96,60,1,'#cbb7d4',249,'rug',0],['rugr','Round rug, 6 ft','Living',72,72,1,'#c9d6c2',199,'rrug',0],
 ['dt6','Dining table, 6 seats','Dining',72,38,30,'#9b6d43',899,'table',36],['dt8','Dining table, 8 seats','Dining',96,42,30,'#8a5f3a',1399,'table',36],['dtr','Round dining table, 48 in','Dining',48,48,30,'#a77b52',649,'rtable',36],
 ['dchair','Dining chair','Dining',18,21,34,'#5b5650',119,'chair',0],['bench','Dining bench','Dining',60,16,18,'#9b6d43',279,'box',0],['buffet','Sideboard','Dining',64,18,34,'#6b4e34',799,'box',30],
 ['island','Kitchen island','Kitchen',72,36,36,'#e9e5dc',1899,'box',42],['fridge','Refrigerator','Kitchen',36,30,70,'#c9ccd1',1999,'appl',36],['range','Range, 30 in','Kitchen',30,26,36,'#b8bcc2',1199,'appl',36],
 ['dw','Dishwasher','Kitchen',24,24,34,'#c9ccd1',749,'appl',30],['counter','Counter run, 8 ft','Kitchen',96,25,36,'#e9e5dc',2400,'box',36],['stool','Bar stool','Kitchen',16,16,30,'#3d3a36',99,'stool',0],['kcart','Kitchen cart','Kitchen',36,20,36,'#b98d62',249,'box',0],
 ['king','Bed, king','Bedroom',76,80,40,'#e7e1d6',1499,'bed',30],['queen','Bed, queen','Bedroom',60,80,40,'#e7e1d6',1099,'bed',30],['full','Bed, full','Bedroom',54,75,38,'#e7e1d6',799,'bed',24],
 ['twin','Bed, twin','Bedroom',38,75,36,'#e7e1d6',499,'bed',24],['night','Nightstand','Bedroom',22,16,24,'#a77b52',179,'box',0],['dresser','Dresser','Bedroom',60,18,34,'#8d6a4a',749,'box',36],
 ['chest','Tall chest','Bedroom',36,18,52,'#8d6a4a',549,'box',36],['wardrobe','Wardrobe','Bedroom',48,24,78,'#efe9df',899,'box',36],['vanityd','Makeup vanity','Bedroom',40,18,30,'#f1ece4',329,'desk',30],['endbench','End-of-bed bench','Bedroom',48,16,18,'#c0a585',259,'box',0],
 ['bunk','Bunk bed','Kids',42,80,65,'#7aa0c4',799,'bed',30],['crib','Crib','Kids',30,54,40,'#f2efe8',399,'bed',24],['toy','Toy chest','Kids',36,18,20,'#e5b65b',149,'box',0],['playmat','Play mat','Kids',72,48,1,'#a7d1c0',89,'rug',0],
 ['desk','Desk','Office',60,30,30,'#a77b52',449,'desk',36],['ldesk','L-shaped desk','Office',60,60,30,'#8a5f3a',699,'L',36],['ochair','Office chair','Office',26,26,40,'#2d2f33',329,'chair',0],
 ['file','Filing cabinet','Office',15,22,28,'#9aa0a8',179,'box',28],['shelf','Bookcase','Office',36,14,72,'#8d6a4a',249,'shelf',30],
 ['tub','Bathtub','Bath',60,30,20,'#f4f6f8',1199,'tub',30],['shower','Shower, 36 in','Bath',36,36,80,'#dfe8ee',1800,'shower',30],['toilet','Toilet','Bath',20,28,30,'#f4f6f8',349,'toilet',21],
 ['vanity1','Vanity, single','Bath',30,21,34,'#efe9df',549,'sink',30],['vanity2','Vanity, double','Bath',60,22,34,'#efe9df',1199,'sink',30],
 ['washer','Washer','Laundry',27,30,38,'#e8eaed',899,'appl',36],['dryer','Dryer','Laundry',27,30,38,'#e8eaed',849,'appl',36],['utsink','Utility sink','Laundry',24,22,34,'#e8eaed',249,'sink',24],
 ['shoe','Shoe cabinet','Storage',40,12,36,'#efe9df',199,'box',24],['console','Entry console','Storage',48,14,30,'#6b4e34',299,'box',24],['cube','Cube storage','Storage',44,15,44,'#efe9df',129,'shelf',24],
 ['flamp','Floor lamp','Lighting and decor',16,16,64,'#e2a33b',149,'lamp',0],['plant','Plant, large','Lighting and decor',20,20,54,'#4f8a5b',89,'plant',0],['mirror','Floor mirror','Lighting and decor',26,3,66,'#cfd8dc',199,'box',0],['art','Wall art','Lighting and decor',40,2,30,'#cf2f2a',150,'box',0],
 ['patio','Patio dining set','Outdoor',42,42,29,'#7a7f86',699,'rtable',36],['lounger','Sun lounger','Outdoor',28,76,14,'#d9cdb8',299,'box',18],['grill','Grill','Outdoor',50,22,45,'#2d2f33',549,'appl',30],
 ['tread','Treadmill','Fitness',32,72,55,'#2d2f33',1299,'box',24],['bike','Exercise bike','Fitness',24,48,48,'#2d2f33',899,'box',18],['wbench','Weight bench','Fitness',24,54,18,'#3d3a36',229,'box',24],
 ['wall','Partition wall','Structure',96,5,96,'#d4cfc6',0,'box',0],['column','Column','Structure',12,12,96,'#d4cfc6',0,'box',0],['closet','Built-in closet','Structure',72,26,96,'#efe9df',1800,'box',30]
].map(a=>({key:a[0],name:a[1],cat:a[2],w:a[3],d:a[4],h:a[5],color:a[6],price:a[7],shape:a[8],clear:a[9]}));
const FMAP=Object.fromEntries(FURN.map(f=>[f.key,f]));
const STYLES={Original:null,Scandinavian:['#f1ece4','#d9cbb3','#b6c4b9','#9aa7a0','#c49a6c'],Modern:['#2d2f33','#e9e9e9','#7f8a99','#b8bcc2','#cf2f2a'],Industrial:['#4d4a46','#6e5848','#9aa0a8','#3d3a36','#b8742b'],
 Boho:['#c49a6c','#d9a679','#9aa98c','#d7c2a3','#b65f3c'],Coastal:['#f4f6f8','#a9c7d8','#e7dcc8','#6f9bb8','#d9cdb8'],Japandi:['#e9e2d6','#a99a86','#5f574e','#c9bfae','#7d8a6a'],Traditional:['#6b4e34','#8a5f3a','#7a3b3b','#c0a585','#2f4a6d']};
const WALLS=['#f4f1ea','#ffffff','#e7e2d8','#dfe6e1','#dde5ee','#efe0d6','#e9e3f0','#d9d4cc','#2f4a6d','#3d4a3f'];
const FLOORS={Oak:'#d6b98c',Walnut:'#8a6a4c','Light ash':'#e3d3b8',Concrete:'#b9b9b4',Tile:'#e7e7e2',Carpet:'#c9c2b6',Marble:'#efeeea',Slate:'#6f747a'};
