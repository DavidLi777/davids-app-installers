window.STEAK = (function(){
const M = {g:"Grill",p:"Pan-sear",r:"Reverse sear",s:"Sous vide",b:"Braise",sm:"Smoke",ro:"Roast",br:"Broil",st:"Stir-fry",ra:"Raw",k:"Kebab"};

const primals = [
 {id:"chuck",n:"Chuck",share:26,d:"The shoulder. Hard-working muscle with lots of connective tissue and rich, beefy flavor. Home of pot roast and ground beef, but also hides some of the best value steaks on the animal: flat iron, Denver and chuck eye.",how:"Braise or smoke the roasts low and slow; cook the hidden steaks hot and fast to medium-rare and slice against the grain."},
 {id:"rib",n:"Rib",share:10,d:"Ribs 6 through 12. Little work, heavy marbling, and the spinalis cap make this the richest primal. Ribeye, tomahawk, cowboy steak and prime rib all come from here.",how:"Grill, pan-sear or reverse-sear. Medium-rare to medium renders the intramuscular fat best."},
 {id:"shortloin",n:"Short loin",share:8,d:"Behind the rib along the spine. Contains the strip loin on top and the front of the tenderloin underneath. Cut across the bone it yields T-bone and porterhouse.",how:"Dry heat only. High-heat grilling, broiling or reverse sear."},
 {id:"sirloin",n:"Sirloin",share:9,d:"The hip, between short loin and round. Top sirloin is lean and beefy; the bottom sirloin gives tri-tip, flap (bavette) and ball tip; the top sirloin cap is the Brazilian picanha.",how:"Grill or roast. Great value steaks; slice tri-tip and flap against the grain."},
 {id:"tenderloin",n:"Tenderloin",share:2,d:"A long, cylindrical muscle (psoas major) running under the short loin and sirloin. It does almost no work, so it is the most tender cut on the animal but mild in flavor.",how:"Pan-sear and baste, roast whole, or wrap in pastry for Wellington. Pair with a sauce."},
 {id:"round",n:"Round",share:22,d:"The rear leg. Large, lean, and economical. Mostly roasts and thin-sliced cuts: top round, bottom round, eye of round, sirloin tip.",how:"Roast low to rare and slice paper-thin, braise, or marinate and cook quickly. Avoid cooking past medium as steaks."},
 {id:"brisket",n:"Brisket",share:5,d:"The breast, under the chuck. Two muscles: the lean flat and fatty point. Tough and collagen-rich, it is the crown jewel of Texas barbecue and the cut for corned beef and pastrami.",how:"Smoke or braise for many hours until probe-tender, around 200 to 205°F internal."},
 {id:"plate",n:"Short plate",share:8,d:"The belly under the rib. Fatty and flavorful: outside and inside skirt, hanger steak (hanging from the diaphragm), and plate short ribs (the dino ribs).",how:"Skirt and hanger: very hot and fast, slice thin. Short ribs: braise, smoke, or cut thin (flanken) for Korean galbi."},
 {id:"flank",n:"Flank",share:5,d:"The abdominal wall under the loin. Lean, long-fibered and full of flavor. Takes marinades well.",how:"Marinate, cook hot and fast to medium-rare, then slice thin across the grain."},
 {id:"shank",n:"Shank",share:4,d:"The forearm (and hind leg). Extremely tough and sinewy, rich in collagen and marrow. Makes the best stocks and braises.",how:"Braise for hours: osso buco, pho, stock, soups."}
];

// id, name, primal, aka, tenderness, flavor, fat, price 1-4, methods, best doneness, thickness, description, tip
const C = [
 ["chuckeye","Chuck eye steak","chuck","Poor man's ribeye, Delmonico (regional)",3,4,4,1,"g p r","Medium-rare","1–1.5 in","Cut from the end of the chuck right next to the rib, so it is a continuation of the ribeye muscle. Marbled and beefy for a fraction of the price.","Ask for the first two cuts nearest the rib; those are most like a ribeye."],
 ["flatiron","Flat iron","chuck","Top blade steak, butler's steak, oyster blade (AU), feather blade (UK)",4,4,3,2,"g p s","Medium-rare","0.75–1 in","From the top blade (infraspinatus) with the tough central sinew removed. Tested as the second most tender muscle after the tenderloin.","Excellent with marinades. Slice across the grain."],
 ["denver","Denver steak","chuck","Zabuton, underblade steak",3,4,4,1,"g p st","Medium-rare","0.75–1 in","From the serratus ventralis under the shoulder blade. Well marbled and juicy; in Japanese yakiniku it is prized as zabuton.","Slice thin against the grain; brilliant for Korean or Japanese barbecue."],
 ["teres","Petite tender","chuck","Teres major, shoulder tender, bistro filet",4,3,2,2,"g p r","Medium-rare","Whole, about 1 lb","A small tenderloin-shaped muscle from the shoulder. Nearly as tender as filet with more flavor, at a lower price.","Sear whole, finish in the oven, then slice into medallions."],
 ["ranch","Ranch steak","chuck","Shoulder center steak, clod steak",2,3,1,1,"g p","Medium-rare","0.75–1 in","A lean, uniform steak from the center of the shoulder clod. Budget-friendly weeknight steak.","Marinate and do not cook past medium."],
 ["sierra","Sierra steak","chuck","Shoulder clod steak",2,4,2,1,"g st","Medium-rare","0.75 in","Flank-like texture from the shoulder clod. Lots of beefy flavor.","Marinate, sear hard, slice thin."],
 ["chuckflap","Boneless short rib","chuck","Chuck flap, chuck flap tail, Japanese karubi",3,5,5,2,"g b s","Medium-rare (grilled) or braised","1 in","The chuck flap is the same muscle as the meat on short ribs, sold boneless. Intensely marbled.","Grill thin slices hot, or sous vide 24 h for steak-like tenderness."],
 ["mock","Mock tender","chuck","Chuck tender, scotch tender, fish steak",1,3,1,1,"b ro","Braised","Roast","Looks like a tenderloin but is not tender at all. A lean shoulder muscle best for slow cooking.","Braise or slow-roast; do not grill as a steak."],
 ["chuckroast","Chuck roast","chuck","Pot roast, 7-bone roast, blade roast, chuck roll",1,5,4,1,"b sm","Braised to 200°F+","2–3 in roast","Collagen-rich and deeply flavorful. Becomes meltingly tender with long, moist cooking.","Braise for pot roast, or smoke like brisket for pulled beef."],
 ["ribeye","Ribeye","rib","Delmonico, Scotch fillet (AU), entrecôte (FR), Spencer steak, ojo de bife (AR)",4,5,5,3,"g p r s","Medium-rare","1–1.5 in","From ribs 6 to 12: the eye (longissimus), the spinalis cap, and complexus. The most marbled, richest everyday steak.","Medium-rare to medium renders the fat; go hotter rather than longer."],
 ["cowboy","Bone-in ribeye","rib","Cowboy steak, rib steak, côte de bœuf (FR)",4,5,5,3,"g r","Medium-rare","1.5–2.5 in","A ribeye left on a short, frenched rib bone. The bone slows cooking next to it and adds presentation.","Reverse sear thick ones; finish over very hot coals."],
 ["tomahawk","Tomahawk","rib","Tomahawk ribeye, axe handle",4,5,5,4,"r g","Medium-rare","2–2.5 in, 2–3 lb","A thick bone-in ribeye with the full rib bone frenched. A showpiece that usually serves two or three.","Reverse sear indoors, then sear on a ripping hot grill. Wrap the bone in foil if it scorches."],
 ["spinalis","Ribeye cap","rib","Spinalis dorsi, deckle steak, calotte, ribeye cap steak",5,5,5,4,"g p","Medium-rare","Rolled pinwheels, 1.5 in","The crescent-shaped muscle wrapped around the top of the ribeye. Widely considered the single most delicious muscle on the steer.","Often sold rolled and tied into pinwheel steaks. Cook hot and fast."],
 ["primerib","Prime rib","rib","Standing rib roast, rib roast, côte de bœuf rôtie",4,5,5,3,"ro r","Medium-rare","2–7 bones","The whole rib section roasted on the bone. “Prime” refers to the primal, not necessarily USDA Prime grade.","Low oven (200–250°F), pull at 120–125°F, rest, then blast at 500°F for crust."],
 ["backribs","Beef back ribs","rib","Rib bones, beef spare ribs",2,4,3,1,"sm g","Probe-tender","Racks","The bones left when ribeyes are cut boneless. Meat sits between the bones, not on top.","Smoke at 250–275°F until tender, about 5–6 hours."],
 ["strip","New York strip","shortloin","Kansas City strip (bone-in), sirloin (UK), contre-filet / faux-filet (FR), porterhouse (AU), striploin, shell steak, bife de chorizo (AR)",4,4,3,3,"g p r s","Medium-rare","1–1.5 in","The longissimus from the short loin. Tight grain, firm chew, deep beefy flavor and a strip of fat along one edge.","Hold the steak on its fat edge in the pan first to render and crisp the fat cap."],
 ["kcstrip","Kansas City strip","shortloin","Bone-in strip, bone-in New York",4,4,3,3,"g r","Medium-rare","1.25–2 in","A strip steak left on the bone for extra flavor near the bone and a dramatic look.","Treat like a strip, but expect meat by the bone to cook slower."],
 ["tbone","T-bone","shortloin","Côte de bœuf (loosely), chuleta (ES)",4,4,3,3,"g br","Medium-rare","1–1.5 in","Strip on one side of the bone, tenderloin on the other. USDA: the tenderloin must be at least 0.5 in wide.","Keep the tenderloin side away from the hottest part of the fire so it does not overcook."],
 ["porterhouse","Porterhouse","shortloin","Bistecca (IT), steak for two",5,4,3,4,"g br r","Medium-rare","1.5–3 in","Cut from the rear of the short loin where the tenderloin is widest (at least 1.25 in by USDA rules). Two steaks in one.","Stand it on the bone at the end of cooking to heat the bone through, Florentine style."],
 ["filet","Filet mignon","tenderloin","Tenderloin steak, fillet (UK), eye fillet (AU), filet de bœuf, tournedos, lomo (ES)",5,2,1,4,"p g s r","Rare to medium-rare","1.5–2 in","Cut from the tenderloin (psoas major), which does almost no work. The most tender steak, buttery but mild.","Butter-baste, add a pan sauce or wrap in bacon for extra flavor."],
 ["chateaubriand","Chateaubriand","tenderloin","Center-cut tenderloin roast",5,2,1,4,"ro r","Medium-rare","Roast for two, about 1–1.5 lb","The thick center of the tenderloin, cooked whole for two and carved at the table. Classically served with béarnaise.","Tie it with twine for even shape before searing and roasting."],
 ["tenderloin","Whole tenderloin","tenderloin","Fillet (UK), PSMO (peeled, side muscle on)",5,2,1,4,"ro"," Medium-rare","Whole, 4–6 lb","The whole muscle, from butt (head) to tail. Buying whole and trimming yourself saves a lot of money.","Remove silverskin and chain; fold the tail under for even cooking or use it for stir-fry."],
 ["topsirloin","Top sirloin","sirloin","Sirloin steak, rump steak (UK/AU), rumsteck (FR), cuadril (AR)",3,4,2,2,"g p br","Medium-rare","1–1.5 in","The gluteus medius. Lean, beefy and a great value steakhouse classic.","Do not cook past medium; slice against the grain."],
 ["picanha","Picanha","sirloin","Top sirloin cap, coulotte, rump cap (UK/AU), tapa de cuadril",3,5,4,2,"g ro r","Medium-rare","Whole cap or 1.5 in steaks","The triangular cap of the top sirloin with a thick fat layer. The signature cut of Brazilian churrasco.","Score the fat, keep it on, cut steaks with the grain, then slice the cooked steaks against it."],
 ["tritip","Tri-tip","sirloin","Santa Maria steak, bottom sirloin, aiguillette baronne (FR), colita de cuadril (AR)",3,4,2,2,"g sm r","Medium-rare","Whole, 2–3 lb","A triangular muscle with two grain directions. The star of Santa Maria barbecue in California.","Slice each half separately against its own grain."],
 ["flap","Sirloin flap","sirloin","Bavette, flap meat, sirloin tip (New England), bavette d'aloyau (FR), vacío (loosely)",3,5,3,2,"g p","Medium-rare","1 in","From the bottom sirloin. Coarse, loose grain that drinks up marinade. Excellent carne asada alternative.","Marinate, cook hot to medium-rare, slice thinly against the grain."],
 ["balltip","Ball tip","sirloin","Bottom sirloin ball tip",2,3,1,1,"k st g","Medium-rare","Cubes or 1 in steaks","A lean bottom sirloin piece, mostly used for kebabs and stir-fry.","Cut into cubes and marinate for kebabs."],
 ["topround","Top round","round","London broil, inside round, topside (UK/AU), nalga (AR)",2,3,1,1,"br g ro","Medium-rare","1.5–2 in","Lean inner thigh. Sold as London broil (really a cooking method) and used for deli roast beef.","Marinate, broil hot, and slice very thin across the grain."],
 ["bottomround","Bottom round","round","Outside round, silverside (UK/AU), rump roast",1,3,1,1,"ro b","Medium-rare sliced thin, or braised","Roast","Large, lean outer thigh. Best roasted low and sliced thin, or braised.","Slow-roast at 225°F to 130°F and slice paper-thin for sandwiches."],
 ["eye","Eye of round","round","Peceto (AR), girello (IT)",2,2,1,1,"ro ra","Rare to medium-rare","Roast","A lean, perfectly cylindrical muscle. Classic for roast beef, carpaccio, and bresaola.","Roast low and slow to rare and slice as thin as possible."],
 ["roundtip","Sirloin tip","round","Round tip, knuckle, thick flank (UK)",2,3,1,1,"g ro st","Medium-rare","Roast or 1 in steaks","From the front of the round. Lean; good for kebabs, stir-fry, and roasts.","Marinate steaks; roast whole to medium-rare."],
 ["cube","Cube steak","round","Minute steak",2,2,1,1,"p","Medium to well","0.25–0.5 in","Top or bottom round passed through a tenderizing machine, leaving the cube-like pattern.","Bread and fry for chicken-fried steak. Cook mechanically tenderized beef to 145°F."],
 ["outsideskirt","Outside skirt","plate","Skirt steak, entraña (AR), hampe (FR), harami (JP)",3,5,3,3,"g p","Medium-rare","0.5 in","The diaphragm muscle. Looser and more tender than inside skirt, with huge flavor. Original fajita cut.","Very hot, very fast: 2–3 minutes per side. Slice across the grain."],
 ["insideskirt","Inside skirt","plate","Skirt steak (supermarkets)",2,5,3,2,"g p st","Medium-rare","0.5 in","The transversus abdominis. Wider and a little chewier than outside skirt.","Marinate and slice extra thin."],
 ["hanger","Hanger steak","plate","Onglet (FR), butcher's steak, hanging tender",3,5,2,2,"g p","Medium-rare","1–1.5 in","One per animal, it hangs from the diaphragm. Rich, slightly mineral flavor; the classic French bistro steak.","Remove the inedible central sinew, leaving two long steaks."],
 ["shortribs","Short ribs","plate","Dino ribs (3-bone plate), English cut, flanken (thin cross-cut), galbi / kalbi (KR), asado de tira (AR)",1,5,5,2,"b sm g","Braised or smoked to about 203°F","English: 2–4 in; flanken: 0.25–0.5 in","Meaty rib sections from the plate (also chuck and rib). Rich and fatty with lots of collagen.","Braise in wine, smoke like brisket, or grill thin flanken cut for galbi."],
 ["flank","Flank steak","flank","Bavette (FR, loosely), jiffy steak, London broil, vacío (AR, nearby)",2,4,1,2,"g p st","Medium-rare","0.75–1 in","Lean abdominal muscle with long, obvious fibers and big beefy flavor.","Marinate, cook hot to medium-rare, then slice thin against the grain on a bias."],
 ["brisketflat","Brisket flat","brisket","First cut, flat cut",1,4,2,1,"sm b","Probe-tender, about 200–205°F","Whole flat","The lean, uniform muscle of the brisket. Good slices for barbecue, corned beef and pastrami.","Wrap in butcher paper during the stall to keep it moist."],
 ["brisketpoint","Brisket point","brisket","Deckle, second cut, moist",1,5,5,1,"sm b","Probe-tender, about 200–205°F","Whole point","The fatty, marbled top muscle. Juicy and rich; cubed and re-smoked it becomes burnt ends.","Cube, sauce and return to the smoker for burnt ends."],
 ["shank","Beef shank","shank","Shin (UK/AU), jarret (FR), osobuco (ES/AR), sune (JP)",1,4,1,1,"b","Braised","Cross-cut 1.5–2 in","Leg meat full of collagen with a marrow bone in the center. Turns silky and rich when braised.","Braise 3+ hours for osso buco; use for pho or stock."]
];
const cuts = C.map(a=>({id:a[0],n:a[1],p:a[2],aka:a[3],t:a[4],f:a[5],fat:a[6],$:a[7],m:a[8].split(" "),dn:a[9].trim(),th:a[10],d:a[11],tip:a[12]}));

// recipes: ingredients [qty, unit, item]
const recipes = [
 {id:"ribeye-butter",n:"Pan-seared ribeye with garlic-thyme butter",c:["ribeye","strip","cowboy"],cu:"American",t:30,lv:"Easy",sv:2,
  ing:[[2,"","ribeye steaks, 1–1.5 in thick"],[2,"tsp","kosher salt"],[1,"tsp","coarse black pepper"],[1,"tbsp","avocado oil or beef tallow"],[3,"tbsp","unsalted butter"],[4,"","garlic cloves, smashed"],[4,"","thyme sprigs"],[1,"","rosemary sprig"]],
  st:["Salt the steaks all over at least 45 minutes ahead, or up to 24 hours uncovered on a rack in the fridge.","Pat dry. Heat a cast-iron skillet over high heat until it just smokes, then add the oil.","Lay the steaks away from you. Sear, flipping every minute, for about 6–8 minutes total. Render the fat edge for 1 minute.","Lower the heat to medium, add butter, garlic and herbs. Tilt the pan and spoon foaming butter over the steaks for 1–2 minutes.","Pull at {130} for medium-rare. Rest 5 minutes, pepper, slice against the grain and pour the pan butter over."]},
 {id:"tomahawk-rs",n:"Reverse-seared tomahawk",c:["tomahawk","cowboy","porterhouse"],cu:"American",t:90,lv:"Medium",sv:3,
  ing:[[1,"","tomahawk steak, about 2.5 lb"],[1,"tbsp","kosher salt"],[2,"tsp","coarse black pepper"],[1,"tsp","garlic powder"],[1,"tbsp","beef tallow or high smoke-point oil"],[2,"tbsp","butter"]],
  st:["Dry-brine with salt overnight on a rack in the fridge.","Heat the oven or smoker to {225}. Season with pepper and garlic, set on a rack over a sheet pan.","Cook until the center reads {120}–{125}, about 60–80 minutes. Use a probe thermometer.","Rest 10 minutes while you heat a grill or cast iron as hot as it gets.","Sear 60–90 seconds per side with tallow, adding butter at the end, until deeply browned. Final temp about {130}–{135}.","No second rest needed. Cut the meat off the bone, then slice across the grain."]},
 {id:"au-poivre",n:"Steak au poivre",c:["strip","filet"],cu:"French",t:30,lv:"Medium",sv:2,
  ing:[[2,"","strip or filet steaks, 1.25 in"],[2,"tbsp","black peppercorns, coarsely crushed"],[1,"tsp","kosher salt"],[1,"tbsp","oil"],[2,"tbsp","butter"],[1,"","shallot, minced"],[0.33,"cup","cognac or brandy"],[0.5,"cup","beef stock"],[0.5,"cup","heavy cream"],[1,"tsp","Dijon mustard"]],
  st:["Salt the steaks, then press crushed pepper firmly into both sides.","Sear in oil over medium-high heat, 3–4 minutes per side, to {130}. Rest on a plate.","Pour off fat, lower heat, add butter and shallot; cook 1 minute.","Off the heat, add cognac (it may flame), then return to heat and reduce by half.","Add stock, reduce by half, then cream and Dijon; simmer until it coats a spoon. Add resting juices and spoon over steaks."]},
 {id:"fiorentina",n:"Bistecca alla Fiorentina",c:["porterhouse","tbone"],cu:"Italian",t:40,lv:"Medium",sv:3,
  ing:[[1,"","porterhouse, about 3 in thick (2.5–3 lb)"],[1,"tbsp","coarse sea salt"],[1,"tsp","black pepper"],[3,"tbsp","Tuscan extra-virgin olive oil"],[1,"","rosemary sprig"],[1,"","lemon, in wedges"]],
  st:["Bring the steak out of the fridge 1–2 hours before cooking.","Build a very hot charcoal fire (oak or olive wood embers if you have them).","Grill without seasoning for 5–6 minutes per side, without moving, until crusted.","Stand the steak upright on the bone for 5–8 minutes to heat the bone and center. Aim for rare, about {120}–{125}.","Rest 5 minutes, cut the strip and filet off the bone, slice, then season with salt, pepper and oil. Lemon on the side."]},
 {id:"carne-asada",n:"Carne asada",c:["outsideskirt","flank","flap"],cu:"Mexican",t:40,lv:"Easy",sv:4,
  ing:[[2,"lb","skirt or flank steak"],[0.5,"cup","orange juice"],[0.25,"cup","lime juice"],[4,"","garlic cloves, minced"],[1,"","jalapeño, minced"],[0.5,"cup","cilantro, chopped"],[2,"tbsp","soy sauce"],[1,"tsp","ground cumin"],[0.25,"cup","olive oil"],[1.5,"tsp","kosher salt"],[12,"","corn tortillas"]],
  st:["Whisk everything except steak and tortillas into a marinade.","Marinate the steak 2–8 hours (no longer, the citrus turns it mushy).","Grill over very high heat, 3–4 minutes per side, to {130}–{135}.","Rest 5 minutes, slice thin across the grain, and chop.","Serve in warm tortillas with onion, cilantro, salsa and lime."]},
 {id:"picanha",n:"Picanha churrasco with chimichurri",c:["picanha"],cu:"Brazilian",t:45,lv:"Easy",sv:4,
  ing:[[1,"","whole picanha, 2.5–3 lb, fat cap on"],[1.5,"tbsp","coarse sea salt (sal grosso)"],[1,"cup","parsley, finely chopped"],[3,"","garlic cloves, minced"],[2,"tbsp","oregano, fresh"],[0.25,"cup","red wine vinegar"],[0.5,"cup","olive oil"],[0.5,"tsp","red pepper flakes"]],
  st:["Score the fat in a crosshatch without cutting the meat. Cut the cap with the grain into 3–4 steaks, about 1.5 in thick.","Bend each steak into a C shape with fat outside and skewer. Rub generously with coarse salt.","Grill over medium-high heat, fat side first, turning, about 15–20 minutes until {130}.","Mix parsley, garlic, oregano, vinegar, oil, flakes and a pinch of salt for chimichurri.","Slice thinly off the skewer against the grain. Spoon chimichurri over."]},
 {id:"wellington",n:"Beef Wellington",c:["tenderloin","chateaubriand"],cu:"British",t:180,lv:"Hard",sv:6,
  ing:[[2,"lb","center-cut tenderloin, trimmed and tied"],[1.5,"lb","cremini mushrooms"],[2,"","shallots"],[3,"","thyme sprigs"],[2,"tbsp","Dijon or English mustard"],[10,"","slices prosciutto"],[1,"lb","all-butter puff pastry"],[2,"","egg yolks, beaten"],[2,"tsp","kosher salt"],[1,"tsp","black pepper"]],
  st:["Season and sear the tenderloin on all sides. Brush with mustard while hot and cool.","Pulse mushrooms and shallots fine; cook with thyme until completely dry (duxelles). Cool.","On plastic wrap, shingle prosciutto, spread duxelles, roll the beef inside tightly. Chill 30 minutes.","Wrap in pastry, seal, brush with yolk, score. Chill 20 minutes.","Bake at {425} for 30–40 minutes until the center reads {120}–{125}.","Rest 10 minutes before slicing thick."]},
 {id:"filet-redwine",n:"Filet mignon with red wine sauce",c:["filet"],cu:"French",t:35,lv:"Medium",sv:2,
  ing:[[2,"","filet mignon steaks, 1.75 in"],[1,"tsp","kosher salt"],[1,"tbsp","oil"],[3,"tbsp","cold butter, divided"],[1,"","shallot, minced"],[0.75,"cup","dry red wine"],[0.5,"cup","beef stock"],[1,"","thyme sprig"]],
  st:["Salt the filets 45 minutes ahead and tie with twine for shape.","Sear in a hot oven-safe pan, 3 minutes per side, then roast at {400} to {125}–{130}.","Rest. Sauté shallot in 1 tbsp butter, add wine and thyme and reduce by two-thirds.","Add stock and reduce to about 1/3 cup. Off heat, swirl in remaining cold butter.","Spoon the sauce over the filets."]},
 {id:"steak-frites",n:"Steak frites with béarnaise",c:["strip","hanger","flap","ribeye"],cu:"French",t:60,lv:"Medium",sv:2,
  ing:[[2,"","strip or bavette steaks"],[1.5,"lb","russet potatoes, cut in batons"],[4,"cup","frying oil"],[0.25,"cup","white wine vinegar"],[1,"","shallot, minced"],[2,"tbsp","fresh tarragon, chopped"],[3,"","egg yolks"],[0.5,"cup","butter, melted and warm"],[2,"tsp","kosher salt"]],
  st:["Soak potatoes in cold water 30 minutes. Fry at {300} for 6 minutes; drain.","Reduce vinegar, shallot and half the tarragon to 2 tbsp. Strain.","Whisk the reduction with yolks over barely simmering water until thick, then stream in butter. Season and add remaining tarragon.","Sear the steaks to {130} and rest.","Fry potatoes again at {375} until golden, salt immediately. Serve with steak and béarnaise."]},
 {id:"bulgogi",n:"Bulgogi",c:["ribeye","topsirloin","denver"],cu:"Korean",t:40,lv:"Easy",sv:4,
  ing:[[1.5,"lb","ribeye, very thinly sliced"],[0.25,"cup","soy sauce"],[0.5,"","Asian pear, grated"],[2,"tbsp","brown sugar"],[1,"tbsp","sesame oil"],[4,"","garlic cloves, grated"],[1,"tsp","ginger, grated"],[3,"","scallions, sliced"],[1,"tbsp","toasted sesame seeds"]],
  st:["Partly freeze the beef for 30 minutes, then slice paper-thin.","Mix soy, pear, sugar, sesame oil, garlic and ginger. Toss with the beef and scallions; marinate 30 minutes to 4 hours.","Cook in batches in a very hot pan or on a grill plate, 1–2 minutes, until caramelized.","Sprinkle with sesame seeds. Serve with rice, lettuce leaves and kimchi."]},
 {id:"galbi",n:"LA galbi (Korean short ribs)",c:["shortribs"],cu:"Korean",t:30,lv:"Easy",sv:4,
  ing:[[3,"lb","flanken-cut short ribs, 0.25–0.5 in"],[0.5,"cup","soy sauce"],[0.5,"cup","water"],[0.25,"cup","brown sugar"],[1,"","Asian pear, grated"],[0.5,"","onion, grated"],[6,"","garlic cloves, grated"],[2,"tbsp","sesame oil"],[1,"tbsp","rice wine (mirin)"]],
  st:["Rinse the ribs to remove bone dust and pat dry.","Blend remaining ingredients and marinate the ribs 4–24 hours.","Grill over high heat, 2–3 minutes per side, until charred and caramelized.","Cut between the bones with scissors and serve with rice and banchan."]},
 {id:"philly",n:"Philly cheesesteak",c:["ribeye"],cu:"American",t:30,lv:"Easy",sv:4,
  ing:[[1.5,"lb","ribeye, shaved thin"],[1,"","large onion, sliced"],[2,"tbsp","oil"],[8,"","slices provolone (or Cheez Whiz)"],[4,"","hoagie rolls"],[1,"tsp","kosher salt"],[0.5,"tsp","black pepper"]],
  st:["Freeze the ribeye 30 minutes, then shave as thin as possible.","Cook the onion in oil on a griddle until soft and golden; push aside.","Sear the beef on high, chopping with two spatulas, 2–3 minutes. Season.","Divide into four piles, top with cheese to melt, then scoop into split rolls."]},
 {id:"tartare",n:"Steak tartare",c:["filet","topsirloin","eye"],cu:"French",t:20,lv:"Easy",sv:2,
  ing:[[8,"oz","very fresh tenderloin or top sirloin, from a trusted butcher"],[1,"","small shallot, minced"],[1,"tbsp","capers, chopped"],[4,"","cornichons, minced"],[1,"tsp","Dijon mustard"],[1,"tsp","Worcestershire sauce"],[2,"","pasteurized egg yolks"],[1,"tbsp","parsley, chopped"],[0.5,"tsp","flaky salt"]],
  st:["Chill the beef, knife and bowl. Trim all sinew.","Hand-dice the beef into 1/8 in cubes (do not grind). Keep cold over ice.","Fold in shallot, capers, cornichons, mustard, Worcestershire, parsley and salt.","Shape into two rounds, top each with a yolk, serve with toast or frites. Raw beef carries risk; see the safety guide."]},
 {id:"carpaccio",n:"Beef carpaccio",c:["eye","filet"],cu:"Italian",t:25,lv:"Easy",sv:4,
  ing:[[8,"oz","beef tenderloin or eye of round"],[2,"cup","arugula"],[1,"oz","Parmigiano-Reggiano, shaved"],[1,"","lemon"],[3,"tbsp","extra-virgin olive oil"],[1,"tbsp","capers"],[0.5,"tsp","flaky salt"]],
  st:["Wrap the beef tightly in plastic and freeze 1 hour until firm.","Slice paper-thin and pound slices between plastic until translucent.","Arrange on chilled plates, top with arugula, Parmesan, capers.","Finish with lemon juice, oil, salt and pepper."]},
 {id:"fajitas",n:"Steak fajitas",c:["outsideskirt","flank"],cu:"Tex-Mex",t:40,lv:"Easy",sv:4,
  ing:[[1.5,"lb","outside skirt steak"],[2,"","bell peppers, sliced"],[1,"","onion, sliced"],[2,"tbsp","lime juice"],[2,"tsp","chili powder"],[1,"tsp","cumin"],[1,"tsp","smoked paprika"],[3,"","garlic cloves, minced"],[3,"tbsp","oil"],[8,"","flour tortillas"]],
  st:["Toss the steak with lime, spices, garlic and half the oil; marinate 1–4 hours.","Sear in a smoking cast iron 2–3 minutes per side; rest.","Cook peppers and onion in the same pan until charred.","Slice the steak against the grain and serve sizzling with tortillas, guacamole and salsa."]},
 {id:"santa-maria",n:"Santa Maria tri-tip",c:["tritip"],cu:"Californian",t:75,lv:"Easy",sv:6,
  ing:[[1,"","tri-tip, 2.5–3 lb"],[1,"tbsp","kosher salt"],[1,"tbsp","coarse black pepper"],[2,"tsp","garlic powder"],[1,"tsp","dried parsley"],[0.25,"cup","red wine vinegar mixed with garlic and oil (for basting)"]],
  st:["Rub the tri-tip with salt, pepper, garlic and parsley.","Set up a two-zone fire, ideally red oak.","Sear over direct heat 5 minutes per side, then move to indirect heat.","Cook to {130}–{135}, about 30–40 minutes, basting occasionally.","Rest 10 minutes. Slice each grain direction separately. Serve with pinquito beans and salsa."]},
 {id:"brisket",n:"Texas smoked brisket",c:["brisketflat","brisketpoint"],cu:"Texan",t:780,lv:"Hard",sv:14,
  ing:[[1,"","whole packer brisket, 12–14 lb"],[0.25,"cup","coarse kosher salt"],[0.25,"cup","16-mesh black pepper"],[1,"","roll of pink butcher paper"]],
  st:["Trim the hard fat to 1/4 in and round the edges. Mix salt and pepper and coat all over.","Smoke at {250} with post oak, fat side toward the heat source.","At the stall, around {165}–{170} with a dark bark, wrap tightly in butcher paper.","Continue until probe-tender like soft butter in the flat, usually {200}–{205}.","Rest wrapped in a cooler or low oven at least 2 hours. Slice the flat across the grain, the point thicker."]},
 {id:"bavette-verde",n:"Bavette with salsa verde",c:["flap","flank"],cu:"Italian",t:30,lv:"Easy",sv:4,
  ing:[[2,"lb","bavette (flap) steak"],[2,"tsp","kosher salt"],[1,"cup","parsley"],[0.25,"cup","mint"],[2,"tbsp","capers"],[3,"","anchovy fillets"],[1,"","garlic clove"],[1,"tbsp","red wine vinegar"],[0.5,"cup","olive oil"]],
  st:["Salt the steak 1 hour ahead.","Chop herbs, capers, anchovy and garlic finely; stir in vinegar and oil.","Grill over high heat to {130}, about 4 minutes per side.","Rest, slice thin against the grain and spoon the sauce over."]},
 {id:"onglet",n:"Onglet à l'échalote (hanger with shallots)",c:["hanger"],cu:"French",t:25,lv:"Easy",sv:2,
  ing:[[1,"lb","hanger steak, center sinew removed"],[1,"tsp","kosher salt"],[2,"tbsp","butter"],[3,"","shallots, thinly sliced"],[0.5,"cup","red wine"],[1,"tbsp","red wine vinegar"],[1,"tbsp","parsley"]],
  st:["Season the two hanger pieces and sear in a hot pan 3–4 minutes per side to {130}.","Rest. Lower heat, add butter and shallots, cook until soft.","Deglaze with wine and vinegar, reduce until syrupy.","Slice the steak and pour the shallot sauce over. Serve with frites."]},
 {id:"chicken-fried",n:"Chicken-fried steak with cream gravy",c:["cube"],cu:"Southern US",t:40,lv:"Medium",sv:4,
  ing:[[4,"","cube steaks"],[1.5,"cup","flour, divided"],[2,"","eggs"],[1,"cup","buttermilk"],[1,"tsp","paprika"],[1.5,"tsp","kosher salt"],[1,"tsp","black pepper"],[1,"cup","oil or shortening"],[2,"cup","whole milk"]],
  st:["Season 1 cup flour with paprika, salt, pepper. Whisk eggs with buttermilk.","Dredge steaks in flour, then egg, then flour again, pressing well.","Shallow-fry at {350}, 3–4 minutes per side, until golden and {145} inside.","Pour off all but 3 tbsp fat, whisk in 1/4 cup flour, then milk; simmer to thick gravy with lots of pepper.","Smother the steaks with gravy."]},
 {id:"crying-tiger",n:"Crying tiger (suea rong hai)",c:["flank","topsirloin"],cu:"Thai",t:40,lv:"Easy",sv:4,
  ing:[[1.5,"lb","flank or sirloin"],[2,"tbsp","oyster sauce"],[1,"tbsp","soy sauce"],[1,"tsp","sugar"],[3,"tbsp","fish sauce"],[3,"tbsp","lime juice"],[1,"tbsp","toasted rice powder"],[1,"tsp","dried chili flakes"],[1,"","shallot, sliced"],[2,"tbsp","cilantro, chopped"]],
  st:["Marinate steak in oyster sauce, soy and sugar for 1 hour.","Grill over high heat to {130}–{135}.","Mix fish sauce, lime, rice powder, chili, shallot and cilantro into jaew sauce.","Slice and serve with jaew, sticky rice and cucumbers."]},
 {id:"gyukatsu",n:"Gyukatsu (beef katsu)",c:["strip","topsirloin"],cu:"Japanese",t:30,lv:"Medium",sv:2,
  ing:[[2,"","strip steaks, 1 in"],[0.5,"cup","flour"],[1,"","egg, beaten"],[1.5,"cup","panko"],[3,"cup","oil for frying"],[1,"tsp","salt"],[2,"tbsp","tonkatsu sauce"],[1,"tsp","wasabi"]],
  st:["Season the steaks; dredge in flour, egg, then panko.","Fry at {375} for 60–90 seconds until golden; the inside stays rare.","Rest 2 minutes, slice into strips.","Serve with rice, shredded cabbage, tonkatsu sauce and wasabi; sear slices on a hot stone at the table if you prefer more doneness."]},
 {id:"sv-strip",n:"Sous vide NY strip",c:["strip","ribeye","filet"],cu:"Modern",t:120,lv:"Easy",sv:2,
  ing:[[2,"","strip steaks, 1.5 in"],[2,"tsp","kosher salt"],[1,"tsp","black pepper"],[2,"","thyme sprigs"],[1,"tbsp","oil"],[1,"tbsp","butter"]],
  st:["Set the water bath to {131} for medium-rare (see the doneness chart for others).","Season and bag the steaks with thyme; seal or use water displacement.","Cook 1.5–3 hours (1.5 in thickness).","Remove, pat completely dry and chill 5 minutes for a better sear.","Sear in a smoking pan 45–60 seconds per side, add butter, then slice and serve."]},
 {id:"prime-rib",n:"Prime rib roast",c:["primerib"],cu:"American",t:300,lv:"Medium",sv:8,
  ing:[[1,"","4-bone standing rib roast, about 8 lb"],[3,"tbsp","kosher salt"],[1,"tbsp","black pepper"],[6,"","garlic cloves, minced"],[2,"tbsp","rosemary and thyme, chopped"],[3,"tbsp","butter, soft"]],
  st:["Salt the roast 1–3 days ahead, uncovered in the fridge.","Rub with butter, garlic, herbs and pepper. Roast bone-side down at {225}.","Pull at {120}–{125} (about 4–5 hours). Rest at least 30 minutes, tented.","Heat the oven to {500}. Return the roast for 6–10 minutes until crisp and browned.","Carve off the bones, then slice. Serve with horseradish cream and jus."]},
 {id:"beef-broccoli",n:"Beef and broccoli",c:["flank","topsirloin"],cu:"Chinese-American",t:30,lv:"Easy",sv:4,
  ing:[[1,"lb","flank steak, thinly sliced against the grain"],[1,"tbsp","cornstarch"],[0.25,"tsp","baking soda (velveting)"],[4,"cup","broccoli florets"],[3,"tbsp","oyster sauce"],[2,"tbsp","soy sauce"],[1,"tbsp","Shaoxing wine"],[1,"tsp","sugar"],[3,"","garlic cloves"],[1,"tsp","ginger, minced"],[2,"tbsp","oil"]],
  st:["Toss beef with cornstarch, baking soda and 1 tbsp soy; rest 15 minutes.","Blanch broccoli 1 minute and drain.","Sear beef in a smoking wok in a single layer; remove.","Stir-fry garlic and ginger, add sauce ingredients, return beef and broccoli and toss until glossy. Serve with rice."]},
 {id:"lomo-saltado",n:"Lomo saltado",c:["topsirloin","filet"],cu:"Peruvian",t:35,lv:"Easy",sv:4,
  ing:[[1.5,"lb","top sirloin, in strips"],[1,"","red onion, in wedges"],[2,"","tomatoes, in wedges"],[1,"","ají amarillo, sliced"],[3,"tbsp","soy sauce"],[2,"tbsp","red wine vinegar"],[3,"","garlic cloves"],[0.25,"cup","cilantro"],[1,"lb","french fries, cooked"]],
  st:["Season beef and sear in a smoking wok in batches; remove.","Stir-fry onion, ají and garlic 1 minute; add tomatoes.","Return beef, add soy and vinegar and toss until the pan flames or sizzles.","Fold in fries and cilantro. Serve with rice."]},
 {id:"osso-buco",n:"Osso buco",c:["shank"],cu:"Italian",t:210,lv:"Medium",sv:4,
  ing:[[4,"","beef shank cross-cuts, 1.5–2 in"],[0.25,"cup","flour"],[3,"tbsp","olive oil"],[1,"","onion, carrot and celery each, diced"],[1,"cup","dry white wine"],[1,"cup","crushed tomatoes"],[2,"cup","beef stock"],[1,"","lemon (zest for gremolata)"],[2,"tbsp","parsley"],[1,"","garlic clove"]],
  st:["Tie the shanks, season and dust with flour. Brown well in oil; remove.","Soften the vegetables, add wine and reduce by half.","Add tomatoes and stock, return the shanks, cover and braise at {325} for 2.5–3 hours.","Chop lemon zest, parsley and garlic for gremolata.","Serve over risotto alla Milanese, scattered with gremolata. Scoop out the marrow."]},
 {id:"braised-shortribs",n:"Red wine braised short ribs",c:["shortribs","chuckflap"],cu:"French",t:240,lv:"Medium",sv:4,
  ing:[[4,"lb","English-cut short ribs"],[2,"tsp","kosher salt"],[2,"tbsp","oil"],[1,"","onion, 2 carrots, 2 celery ribs, diced"],[2,"tbsp","tomato paste"],[1,"","bottle (750 ml) dry red wine"],[2,"cup","beef stock"],[4,"","thyme sprigs"],[2,"","bay leaves"]],
  st:["Salt the ribs overnight if possible. Brown well on all sides; remove.","Soften the vegetables, add tomato paste and cook 2 minutes.","Add wine and reduce by half; add stock and herbs.","Return the ribs, cover and braise at {300} for 3–3.5 hours until tender.","Skim the fat, reduce the sauce and serve over mashed potatoes or polenta."]},
 {id:"tataki",n:"Beef tataki with ponzu",c:["filet","strip","topsirloin"],cu:"Japanese",t:25,lv:"Easy",sv:4,
  ing:[[1,"lb","tenderloin or strip, in a neat block"],[1,"tsp","salt"],[1,"tbsp","oil"],[0.25,"cup","ponzu"],[1,"tbsp","grated daikon"],[2,"","scallions, thinly sliced"],[1,"tsp","grated ginger"],[1,"tsp","toasted sesame seeds"]],
  st:["Season the block and sear very hot on all sides, 30–60 seconds per side.","Plunge into ice water briefly, pat dry and chill 30 minutes.","Slice thin and fan on a plate.","Top with daikon, scallion, ginger, sesame and ponzu."]}
];

const sauces = [
 {n:"Béarnaise",k:"Sauce",pair:"Filet, chateaubriand, strip, frites",i:"Shallot, tarragon, white wine vinegar, egg yolks, clarified butter, chervil",m:"Reduce vinegar with shallot and tarragon, whisk yolks over gentle heat until ribbony, stream in warm butter, finish with fresh tarragon."},
 {n:"Chimichurri",k:"Sauce",pair:"Picanha, skirt, flank, asado",i:"Parsley, oregano, garlic, red wine vinegar, olive oil, chili flakes, salt",m:"Chop finely by hand (not puréed), mix and rest 20 minutes. Keeps 3 days."},
 {n:"Au poivre",k:"Sauce",pair:"Strip, filet",i:"Cracked peppercorns, shallot, cognac, beef stock, cream, Dijon",m:"Make in the steak pan after searing; flame the cognac, reduce stock, finish with cream."},
 {n:"Bordelaise",k:"Sauce",pair:"Ribeye, strip, prime rib",i:"Red Bordeaux, shallot, thyme, demi-glace, bone marrow, butter",m:"Reduce wine with shallot and thyme, add demi-glace, finish with poached diced marrow and butter."},
 {n:"Red wine jus",k:"Sauce",pair:"Prime rib, filet",i:"Pan drippings, red wine, beef stock, thyme, butter",m:"Deglaze the roasting pan with wine, add stock, reduce and mount with cold butter."},
 {n:"Steak Diane",k:"Sauce",pair:"Filet, sirloin medallions",i:"Shallot, mushrooms, brandy, Dijon, Worcestershire, cream, chives",m:"Flambé brandy in the pan, add mustard, Worcestershire and cream; finish with chives."},
 {n:"Peppercorn mushroom",k:"Sauce",pair:"Sirloin, ribeye",i:"Cremini mushrooms, green peppercorns, shallot, brandy, stock, cream",m:"Brown mushrooms hard, add peppercorns and shallot, deglaze, reduce with stock and cream."},
 {n:"Salsa verde",k:"Sauce",pair:"Bavette, flank, tri-tip",i:"Parsley, mint, capers, anchovy, garlic, vinegar, olive oil",m:"Chop and stir together; adjust acid and salt."},
 {n:"Horseradish cream",k:"Sauce",pair:"Prime rib, roast beef",i:"Freshly grated horseradish, sour cream, crème fraîche, lemon, chives",m:"Fold together and chill 1 hour to mellow."},
 {n:"Blue cheese sauce",k:"Sauce",pair:"Ribeye, filet, strip",i:"Gorgonzola or Roquefort, cream, black pepper",m:"Simmer cream, melt in crumbled cheese off the heat."},
 {n:"Homemade steak sauce",k:"Sauce",pair:"Everyday steaks",i:"Raisins, ketchup, Worcestershire, orange juice, vinegar, Dijon, soy",m:"Simmer 10 minutes and blend smooth."},
 {n:"Chimol / pico de gallo",k:"Sauce",pair:"Carne asada, fajitas",i:"Tomato, onion, jalapeño, cilantro, lime, salt",m:"Dice and toss; rest 15 minutes."},
 {n:"Jaew",k:"Sauce",pair:"Crying tiger, grilled flank",i:"Fish sauce, lime, toasted rice powder, chili, shallot",m:"Stir together just before serving."},
 {n:"Garlic herb butter",k:"Butter",pair:"Any steak",i:"Butter, garlic, parsley, thyme, lemon zest, flaky salt",m:"Mash, roll in plastic into a log, chill and slice a coin onto the hot steak."},
 {n:"Café de Paris butter",k:"Butter",pair:"Entrecôte",i:"Butter, mustard, capers, anchovy, shallot, herbs, curry powder, paprika, brandy",m:"Blend into butter, chill, melt over grilled entrecôte."},
 {n:"Miso butter",k:"Butter",pair:"Wagyu, strip, hanger",i:"Butter, white miso, scallion, a little honey",m:"Whip together; slice over the resting steak."},
 {n:"Bone marrow butter",k:"Butter",pair:"Ribeye, porterhouse",i:"Roasted marrow, butter, shallot, parsley, salt",m:"Roast marrow bones at 450°F for 15 minutes, scoop and mash with butter."},
 {n:"Classic SPG",k:"Rub",pair:"Everything",i:"Kosher salt, coarse black pepper, granulated garlic (2:2:1 or to taste)",m:"Apply before cooking or salt ahead to dry-brine."},
 {n:"Texas brisket rub",k:"Rub",pair:"Brisket, beef ribs",i:"Equal parts coarse kosher salt and 16-mesh black pepper",m:"Coat evenly; a light binder of mustard is optional."},
 {n:"Montreal steak seasoning",k:"Rub",pair:"Strip, sirloin, burgers",i:"Coarse salt, pepper, garlic, onion, coriander, dill seed, red pepper flakes",m:"Crack seeds coarsely, mix and press onto steaks."},
 {n:"Coffee chili rub",k:"Rub",pair:"Ribeye, tri-tip, brisket",i:"Finely ground coffee, ancho chili, brown sugar, smoked paprika, cumin, salt",m:"Mix and rub on 30 minutes ahead. Watch the sugar over direct heat."},
 {n:"Santa Maria rub",k:"Rub",pair:"Tri-tip",i:"Salt, pepper, garlic powder, dried parsley",m:"Season heavily; cook over red oak."},
 {n:"Carne asada marinade",k:"Marinade",pair:"Skirt, flank, flap",i:"Orange, lime, garlic, jalapeño, cilantro, cumin, soy, oil",m:"2–8 hours; citrus turns meat mushy after that."},
 {n:"Bulgogi marinade",k:"Marinade",pair:"Thin ribeye, sirloin",i:"Soy, Asian pear, garlic, ginger, sugar, sesame oil, scallion",m:"30 minutes to 4 hours; pear enzymes tenderize fast."},
 {n:"Galbi marinade",k:"Marinade",pair:"Flanken short ribs",i:"Soy, water, brown sugar, pear, onion, garlic, sesame oil, mirin",m:"4–24 hours."},
 {n:"Soy-balsamic",k:"Marinade",pair:"Flank, London broil, sirloin",i:"Soy, balsamic, olive oil, Worcestershire, garlic, Dijon, honey",m:"4–12 hours; pat dry before searing."}
];

const doneness = [
 {n:"Blue",pull:110,fin:115,c:"#7d1730",d:"Seared outside, cool purple-red throughout. Almost raw."},
 {n:"Rare",pull:120,fin:125,c:"#b0182f",d:"Cool to warm red center, very soft."},
 {n:"Medium-rare",pull:130,fin:135,c:"#d33a52",d:"Warm red-pink center. The steakhouse standard; fat begins to render."},
 {n:"Medium",pull:140,fin:145,c:"#e2788a",d:"Hot pink center, firmer. USDA safe minimum with 3-minute rest."},
 {n:"Medium-well",pull:145,fin:150,c:"#c99a92",d:"Slight pink at the very center, much firmer and drier."},
 {n:"Well done",pull:155,fin:160,c:"#8f7468",d:"Grey-brown throughout. Choose fattier cuts or braising if you like it here."}
];

const methods = [
 {n:"Pan-searing (cast iron)",best:"Ribeye, strip, filet, hanger, flat iron",how:["Dry the steak and salt ahead.","Preheat cast iron or carbon steel until it smokes.","Use a high smoke-point fat (tallow, avocado oil).","Flip every 30–60 seconds for even cooking, or once for a classic crust.","Finish with butter, garlic and herbs and baste."],pro:"Best crust indoors, fast, makes a pan sauce.",con:"Smoke; thick steaks need oven finishing."},
 {n:"Grilling (two-zone)",best:"Ribeye, porterhouse, skirt, picanha, tri-tip",how:["Bank coals on one side for a hot zone and a cool zone.","Sear over direct heat; move to indirect to finish thick cuts.","Lid closed on indirect, open over direct.","Clean, oiled grates prevent sticking."],pro:"Smoke and char flavor, great for crowds.",con:"Flare-ups from fat; less control than a pan."},
 {n:"Reverse sear",best:"Any steak 1.5 in or thicker, tomahawk, prime rib",how:["Cook gently at 200–275°F (oven, smoker or indirect grill).","Pull 10–15°F below your target.","Sear very hot for 1 minute per side.","No long rest needed afterward."],pro:"Edge-to-edge even color, dry surface for crust, very forgiving.",con:"Takes longer; not worth it for thin steaks."},
 {n:"Sous vide",best:"Filet, strip, ribeye, tough cuts like chuck and short rib (long cooks)",how:["Bath set to the exact final temperature.","Steaks: 1–4 hours depending on thickness.","Tough cuts: 24–72 hours at 131–140°F for steak-like texture.","Dry thoroughly and sear hard."],pro:"Perfect doneness, hands-off, cook ahead.",con:"Needs a circulator and bags; weaker crust without a strong sear."},
 {n:"Broiling",best:"T-bone, top round (London broil), strip",how:["Position the rack 3–4 in from the element.","Preheat broiler and pan for 10 minutes.","Broil 4–6 minutes per side for 1 in steaks."],pro:"Steakhouse-style top-down heat with no grill.",con:"Uneven ovens; watch closely."},
 {n:"Smoking",best:"Brisket, beef ribs, chuck roast, tri-tip",how:["Run the smoker at 225–275°F with hardwood (oak, hickory, mesquite).","Spritz occasionally; wrap in butcher paper at the stall.","Cook to probe-tender (about 200–205°F) for tough cuts, or to medium-rare for tri-tip, then sear."],pro:"Deep smoke flavor, bark, transforms tough cuts.",con:"Long cooks of 6–16 hours."},
 {n:"Butter basting",best:"Filet, ribeye, strip",how:["After the initial sear, lower heat.","Add butter, garlic and thyme.","Tilt the pan and spoon foaming butter over continuously."],pro:"Nutty flavor and even cooking on top.",con:"Butter burns at high heat; add it late."},
 {n:"Caveman / on the coals",best:"Thick strip, ribeye, flank",how:["Burn lump charcoal to glowing embers and blow off the ash.","Lay the steak directly on the coals.","Flip after 2–4 minutes, brush off ash."],pro:"Incredible crust and a lot of drama.",con:"Lump charcoal only, never briquettes."},
 {n:"Plancha / teppanyaki",best:"Wagyu, thin slices, skirt",how:["Very hot flat steel.","Render a piece of beef fat first.","Cook in small cubes or slices for seconds per side."],pro:"Ideal for richly marbled wagyu.",con:"Needs a big flat surface."},
 {n:"Braising",best:"Short ribs, chuck, shank, brisket",how:["Brown well, then add liquid partway up.","Cover and cook at 275–325°F for 2.5–4 hours.","Rest in the liquid; skim fat and reduce."],pro:"Turns cheap, tough cuts luxurious.",con:"Slow; not for tender steaks."},
 {n:"Roasting",best:"Prime rib, tenderloin, eye of round, picanha",how:["Season ahead.","Roast low (200–250°F) for even doneness, then blast at 500°F, or sear first and roast at 400°F.","Use a probe thermometer and rest large roasts 20–30 minutes."],pro:"Feeds a crowd; carves beautifully.",con:"Big roasts carry over 5–10°F."},
 {n:"Air fryer",best:"Ribeye, strip, sirloin under 1.25 in",how:["Preheat to 400°F.","Cook 8–12 minutes, flipping halfway.","Check temperature; add a quick pan sear if you want more crust."],pro:"Easy and low-mess.",con:"Weaker crust than a pan."}
];

const grading = [
 {sys:"USDA (United States)",rows:[["Prime","Abundant marbling. A small share of graded beef; restaurants and premium butchers."],["Choice","Moderate marbling; the most common grade in quality supermarkets. Upper (high) Choice can rival Prime."],["Select","Slight marbling. Leaner, less juicy; benefits from marinating."],["Standard / Commercial","Practically no marbling; often sold ungraded or as store brands."],["Utility, Cutter, Canner","Used for ground beef and processed products."]]},
 {sys:"Japan (JMGA)",rows:[["Yield grade A / B / C","How much usable meat the carcass gives. A is highest."],["Quality grade 1–5","Based on marbling (BMS), meat color, firmness and texture, and fat color."],["BMS 1–12","Beef Marbling Standard. A5 requires BMS 8–12; most US Prime sits around BMS 4–6."],["A5","Top yield and top quality. Kobe, Matsusaka and Omi brands are subsets with stricter rules."]]},
 {sys:"Australia",rows:[["AUS-MEAT marble score 0–9","Marbling score; wagyu is often sold as 9+ (BMS-style)."],["MSA (Meat Standards Australia)","Grades eating quality per cut and cooking method as 3, 4 or 5 star, using a predictive model."]]},
 {sys:"Canada",rows:[["Canada Prime","Slightly abundant marbling or more."],["AAA","Small marbling; roughly comparable to USDA Choice."],["AA / A","Slight and trace marbling."]]},
 {sys:"UK / EU",rows:[["EUROP grid","Classifies carcass conformation (E to P) and fat cover (1 to 5). It describes the carcass, not eating quality, so butchers' aging and breed claims matter more."]]}
];

const breeds = [
 {n:"Angus (Aberdeen Angus)",o:"Scotland",d:"Black or red; marbles well. Most common premium breed in the US; Certified Angus Beef is a brand with extra standards on top of USDA grades."},
 {n:"Hereford",o:"England",d:"Red body, white face. Hardy and docile, tender with good marbling; often crossed with Angus as Black Baldy."},
 {n:"Wagyu (Japanese Black)",o:"Japan",d:"Wa-gyu means Japanese cattle: four breeds, mostly Japanese Black. Genetically prone to intense intramuscular fat with a low melting point."},
 {n:"Kobe beef",o:"Hyogo, Japan",d:"Tajima-strain Japanese Black born, raised and processed in Hyogo, meeting strict marbling and weight rules. A certified brand, not a breed."},
 {n:"Matsusaka & Omi",o:"Mie and Shiga, Japan",d:"With Kobe, considered Japan's three great beef brands. Matsusaka is known for virgin heifers and very fine fat."},
 {n:"Australian & American Wagyu",o:"Australia, USA",d:"Fullblood or crossbred (often with Angus). Marbling ranges widely; check the marble score."},
 {n:"Shorthorn",o:"Northern England",d:"Historic breed with fine marbling; Beef Shorthorn is prized by British butchers."},
 {n:"Galician Blond (Rubia Gallega)",o:"Spain",d:"Famous for old, retired dairy and draft cows (vaca vieja) with yellow fat and intense, aged flavor."},
 {n:"Chianina",o:"Tuscany, Italy",d:"One of the largest and oldest breeds; the traditional beef for bistecca alla Fiorentina."},
 {n:"Charolais",o:"France",d:"Large, white, heavily muscled; lean, high yield."},
 {n:"Limousin",o:"France",d:"Golden-red, very lean and muscular with fine grain."},
 {n:"Piedmontese",o:"Italy",d:"Natural myostatin mutation (double muscling) makes it tender yet unusually lean."},
 {n:"Highland",o:"Scotland",d:"Shaggy, long-horned, slow-growing grass-fed cattle with lean, flavorful beef."},
 {n:"Texas Longhorn",o:"USA",d:"Iconic horns; very lean, grass-fed, lower fat."},
 {n:"Simmental",o:"Switzerland",d:"Dual-purpose breed; fast growth and good marbling in crosses."},
 {n:"Nelore",o:"India (bred in Brazil)",d:"Zebu breed dominating Brazilian herds; lean beef behind churrasco culture."},
 {n:"Murray Grey",o:"Australia",d:"Silver-grey, docile, good marbling on grass."},
 {n:"Hanwoo",o:"Korea",d:"Native Korean cattle, highly marbled and premium-priced; graded 1++ at top."}
];

const aging = [
 {d:0,l:"Fresh",t:"Bright, clean, metallic. Firmer texture."},
 {d:14,l:"14 days",t:"Enzymes begin tenderizing; noticeable improvement. Most wet-aged supermarket beef sits here."},
 {d:28,l:"21–28 days",t:"Classic steakhouse dry-age: concentrated beefy flavor, buttery tenderness."},
 {d:45,l:"35–45 days",t:"Nutty, roasted, brown-butter notes. Popular sweet spot for enthusiasts."},
 {d:60,l:"60–90 days",t:"Funky, blue cheese and mushroom notes. Heavy trim loss."},
 {d:120,l:"120+ days",t:"Extreme, intense flavors for aficionados; large weight loss."}
];

const glossary = [
 ["Bark","The dark, crusty exterior formed on smoked meats from spices, smoke and the Maillard reaction."],
 ["Baste","Spooning hot fat (often butter with aromatics) over meat while cooking."],
 ["BMS","Beef Marbling Standard, the Japanese 1–12 scale of intramuscular fat."],
 ["Bone-in","Steak cut with the bone attached; cooks slower beside the bone."],
 ["Butcher paper","Uncoated pink paper used to wrap brisket; breathes better than foil."],
 ["Carryover cooking","Temperature rise after removing meat from heat, typically 3–10°F."],
 ["Chine bone","Part of the backbone on rib and loin roasts; often removed for easier carving."],
 ["Collagen","Connective tissue protein that converts to gelatin with long, moist cooking."],
 ["Crust","Deep brown surface formed by high heat via the Maillard reaction."],
 ["Deckle","Fatty layer or muscle; refers to the brisket point or the ribeye cap depending on context."],
 ["Dry brine","Salting meat ahead of time and refrigerating uncovered; seasons deeply and dries the surface."],
 ["Dry aging","Hanging or racking beef in controlled cold air for weeks to concentrate and develop flavor."],
 ["Frenching","Scraping meat and fat off the bone for presentation, as on a tomahawk."],
 ["Grain","The direction muscle fibers run. Slice across (against) it for tenderness."],
 ["Grass-fed","Cattle fed grass and forage their whole lives; leaner, yellower fat, more mineral taste."],
 ["Grain-finished","Cattle finished on grain for the last months; more marbling and a sweeter flavor."],
 ["Intramuscular fat","Marbling: fat inside the muscle rather than around it."],
 ["Maillard reaction","Browning reaction between amino acids and sugars above roughly 280°F that creates savory flavor."],
 ["Marbling","Flecks of fat within the muscle that melt during cooking for juiciness and flavor."],
 ["Mechanically tenderized","Beef passed through blades or needles; surface bacteria can move inside, so cook to 145°F."],
 ["Myoglobin","The protein that gives meat its red color. Not blood. Juice from a steak is mostly water and myoglobin."],
 ["Packer brisket","A whole untrimmed brisket with both flat and point."],
 ["Primal cut","The large sections a carcass is first broken into: chuck, rib, loin, round and so on."],
 ["Probe tender","When a thermometer probe slides in with almost no resistance; the real doneness test for brisket."],
 ["Resting","Letting meat sit after cooking so juices redistribute and carryover finishes it."],
 ["Reverse sear","Cooking low first, then searing hot at the end."],
 ["Silverskin","Tough, shiny connective membrane that does not render; trim it off."],
 ["Spinalis","The ribeye cap muscle; tender and very flavorful."],
 ["Stall","The long plateau around 150–170°F when evaporation cools a large cut during smoking."],
 ["Subprimal","A smaller cut taken from a primal, such as the strip loin from the short loin."],
 ["Tallow","Rendered beef fat; an excellent high-heat searing fat."],
 ["Texas crutch","Wrapping meat in foil or paper during the stall to speed cooking."],
 ["Tournedos","Small round medallions cut from the tenderloin."],
 ["Two-zone fire","A grill setup with one hot direct side and one cooler indirect side."],
 ["USDA Prime","Top USDA grade, with abundant marbling."],
 ["Wagyu","Japanese cattle breeds (mostly Japanese Black) known for extreme marbling."],
 ["Wet aging","Aging beef in vacuum-sealed bags; tenderizes without moisture loss."],
 ["Yield grade","USDA 1–5 rating of usable lean meat from a carcass (separate from quality grade)."],
 ["Zabuton","Japanese name for the Denver / chuck underblade, meaning cushion."],
 ["Frenched","See Frenching."],
 ["Flanken","Short ribs cut thinly across the bones."],
 ["English cut","Short ribs cut between the bones into single thick pieces."],
 ["Smoke ring","Pink layer under the surface of smoked meat caused by gases reacting with myoglobin."],
 ["Burnt ends","Cubes of brisket point re-smoked and sauced until caramelized."],
 ["Jus","Unthickened sauce made from meat drippings."]
];

const faq = [
 ["Should I bring steak to room temperature first?","It barely matters for speed: an hour on the counter warms the center only a few degrees. Drying the surface and salting ahead matter far more. For very thick steaks, the reverse sear solves it."],
 ["When should I salt steak?","Either right before cooking, or at least 40–45 minutes ahead (better yet overnight, uncovered on a rack in the fridge). Between about 5 and 40 minutes the salt has drawn out moisture that has not yet been reabsorbed, which hurts the sear."],
 ["How long should I rest a steak?","About 5 minutes for a normal steak, 10 for a thick one, 20–30 for big roasts. A reverse-seared steak needs little rest since it was cooked gently."],
 ["Is the red juice blood?","No. Blood is removed at slaughter. The juice is water and myoglobin, a protein that stores oxygen in muscle."],
 ["Should I flip once or often?","Flipping every 30–60 seconds cooks a bit faster and more evenly with a narrower grey band. Flipping once gives a great crust too. Both work."],
 ["What is the best oil for searing?","A high smoke-point fat: beef tallow, avocado, peanut, or refined canola. Add butter only in the last minute or two."],
 ["How do I know doneness without a thermometer?","The finger and palm test is unreliable. A good instant-read thermometer is the single best steak upgrade. Insert from the side into the thickest part."],
 ["Is it safe to eat a steak rare?","For intact whole-muscle steaks, bacteria live mostly on the surface, which searing kills, so many people eat them rare. USDA recommends 145°F plus a 3-minute rest. Ground and mechanically tenderized beef carry more risk. Children, pregnant people, older adults, and the immunocompromised should follow USDA guidance."],
 ["Grass-fed or grain-fed?","Grain-finished beef has more marbling and a milder, sweeter taste. Grass-fed is leaner with a more mineral, grassy taste and cooks faster. It is a matter of preference."],
 ["Bone-in or boneless?","The bone mostly insulates the meat next to it and adds presentation; it adds little flavor to the rest. Bone-in steaks cook a bit less evenly."],
 ["How thick should a steak be?","1 to 1.5 inches is easiest for a good crust with a pink center. Under 1 inch, cook very hot and fast. Over 1.5 inches, reverse sear."],
 ["Can I cook a steak from frozen?","Yes. Sear frozen steaks hard, then finish in a 275°F oven to temperature. It takes about 50% longer but can give an excellent result."],
 ["Why is my steak tough?","Usually an inherently tough cut cooked like a tender one, overcooking lean cuts, or slicing with the grain. Check the cut guide and slice across the grain."],
 ["What does 'against the grain' mean?","Find the direction the muscle fibers run and slice perpendicular to it so each bite has short fibers."],
 ["What's the difference between a T-bone and a porterhouse?","Both have strip and tenderloin. By USDA definition, a porterhouse's tenderloin is at least 1.25 in wide; a T-bone's is 0.5 to 1.25 in."],
 ["Is A5 wagyu worth it?","It is so rich that 3–4 oz per person is plenty. Treat it as a tasting experience: small cubes, very hot pan, little seasoning."],
 ["How much steak per person?","About 6–8 oz boneless or 12–16 oz bone-in per person for a main course."],
 ["How do I reheat leftover steak?","Low oven (250°F) until warm, then a quick sear; or slice thin cold for salads and sandwiches. Avoid the microwave."]
];

const nutrition = [
 ["Ribeye",291,24,22,9,2.4],["New York strip",250,26,16,6.5,2.1],["Tenderloin (filet)",218,29,11,4.3,2.9],["Top sirloin",200,29,9,3.5,2.0],["T-bone",270,24,19,7.5,2.6],["Flank",192,28,8,3.3,2.0],["Skirt",230,26,13,5,2.9],["Hanger",220,26,12,4.8,3.5],["Eye of round",160,29,4,1.5,2.0],["Brisket flat (braised)",220,30,10,4,2.4],["A5 wagyu striploin (raw)",520,12,50,17,1.0]
];

const names = [
 ["Ribeye","Ribeye","Rib-eye","Entrecôte","Ojo de bife","Scotch fillet","Rib rōsu"],
 ["Strip","New York strip","Sirloin","Faux-filet / contre-filet","Bife de chorizo","Porterhouse / New York","Sāroin"],
 ["Tenderloin","Tenderloin, filet","Fillet","Filet","Lomo","Eye fillet","Hire"],
 ["Top sirloin","Top sirloin","Rump","Rumsteck","Cuadril","Rump","Ranpu"],
 ["Sirloin cap","Picanha, coulotte","Rump cap","Aiguillette de rumsteck","Tapa de cuadril","Rump cap","Ichibo (near)"],
 ["Tri-tip","Tri-tip","Bottom sirloin tri-tip","Aiguillette baronne","Colita de cuadril","Tri-tip","Tomosankaku"],
 ["Skirt","Skirt","Skirt","Hampe","Entraña","Thin skirt","Harami"],
 ["Hanger","Hanger","Hanger, butcher's steak","Onglet","—","Hanger","—"],
 ["Flat iron","Flat iron","Feather blade","Paleron (part)","—","Oyster blade","Misuji"],
 ["Short ribs","Short ribs","Jacob's ladder","Plat de côtes","Asado de tira","Short ribs","Karubi"],
 ["Chuck","Chuck","Chuck / blade","Basses côtes / paleron","Aguja","Chuck","Kata rōsu"],
 ["Brisket","Brisket","Brisket","Poitrine","Pecho","Brisket","Burisuke"],
 ["Top round","Top round","Topside","Tende de tranche","Nalga","Topside","Uchi-momo"],
 ["Eye of round","Eye of round","Silverside (part)","Rond de gîte","Peceto","Eye round","Shinshin (near)"],
 ["Shank","Shank","Shin","Jarret","Osobuco","Shin","Sune"]
];

const history = [
 ["15th century","The English word steak appears, from Old Norse steik, meaning meat roasted on a stick."],
 ["1735","The Sublime Society of Beef Steaks is founded in London, a gentlemen's dining club devoted to steak."],
 ["1830s","Delmonico's in New York helps define the American steakhouse and lends its name to the Delmonico steak."],
 ["1887","Peter Luger opens in Brooklyn, later famous for dry-aged porterhouse."],
 ["1927","USDA begins voluntary federal grading of beef carcasses for quality."],
 ["1960s–70s","Vacuum packing and boxed beef spread; wet aging becomes standard and dry aging becomes a specialty."],
 ["1978","Certified Angus Beef launches as the first branded beef program."],
 ["1990s","Japan liberalizes beef imports; wagyu genetics spread to the US and Australia."],
 ["2000s","Beef muscle profiling research introduces new value cuts like the flat iron and later the Denver steak."],
 ["2010s","Sous vide circulators and the reverse sear go mainstream in home kitchens; dry-aging fridges appear at home."]
];

const tools = [
 ["Instant-read thermometer","The single biggest upgrade. Read in 2–3 seconds, insert from the side."],
 ["Leave-in probe thermometer","For roasts, reverse sear and smoking; alarms at your target."],
 ["Cast iron or carbon steel skillet","Holds heat for a deep crust; 12 in fits two steaks."],
 ["Wire rack and sheet pan","For dry brining in the fridge and reverse searing."],
 ["Charcoal chimney","Lights coals fast without lighter fluid."],
 ["Sous vide circulator","Precise doneness and long cooks for tough cuts."],
 ["Long tongs","Turn steaks without piercing them."],
 ["Boning knife","Trimming silverskin, fat caps and tenderloins."],
 ["Slicing knife","Long, thin blade for brisket and roasts."],
 ["Cutting board with juice groove","Catches juices while carving."],
 ["Butcher's twine","Ties filets and roasts for even shape."],
 ["Coarse kosher salt and a pepper mill","Diamond Crystal is lighter by volume than Morton; adjust amounts."]
];

const sides = {
 "Potatoes":["Steak frites","Loaded baked potato","Mashed potatoes","Potatoes au gratin","Hasselback potatoes","Duck-fat roast potatoes"],
 "Vegetables":["Creamed spinach","Grilled asparagus","Wedge salad","Sautéed mushrooms","Charred broccolini","Grilled corn","Glazed carrots"],
 "Classics":["Onion rings","Mac and cheese","Yorkshire pudding","Caesar salad","Roasted bone marrow","Garlic bread"]
};

const pair = [
 ["Ribeye","Cabernet Sauvignon, Syrah, Napa red blends","Stout, porter"],
 ["New York strip","Bordeaux, Cabernet, Malbec","Amber ale, IPA"],
 ["Filet mignon","Pinot Noir, Merlot, Rioja","Belgian dubbel"],
 ["Porterhouse / T-bone","Brunello, Chianti Classico Riserva","Brown ale"],
 ["Skirt, flank, carne asada","Malbec, Zinfandel, Garnacha","Mexican lager"],
 ["Picanha","Malbec, Tannat","Pilsner, caipirinha"],
 ["Brisket","Zinfandel, Shiraz","Bourbon, Texas lager"],
 ["A5 wagyu","Pinot Noir, Champagne","Junmai sake, whisky highball"],
 ["Tartare & carpaccio","Beaujolais, dry rosé","Saison"],
 ["Au poivre","Northern Rhône Syrah","Porter"]
];

const resources = [
 ["USDA Food Safety and Inspection Service","https://www.fsis.usda.gov","Safe minimum temperatures, storage and thawing."],
 ["FoodSafety.gov","https://www.foodsafety.gov","US government cold storage chart and food safety basics."],
 ["USDA Agricultural Marketing Service","https://www.ams.usda.gov","How beef quality and yield grading works."],
 ["USDA FoodData Central","https://fdc.nal.usda.gov","Detailed nutrition data for every beef cut."],
 ["Beef. It's What's For Dinner","https://www.beefitswhatsfordinner.com","US Beef Checkoff cut charts, recipes and cooking lessons."],
 ["Certified Angus Beef","https://www.certifiedangusbeef.com","Cut guides, recipes and brand standards."],
 ["Meat & Livestock Australia","https://www.mla.com.au","MSA grading and Australian beef standards."],
 ["Kobe Beef Association","https://www.kobe-niku.jp","Official Kobe beef certification rules."],
 ["Serious Eats","https://www.seriouseats.com","Tested techniques: reverse sear, sous vide and food science."],
 ["AmazingRibs","https://amazingribs.com","Barbecue and grilling science, smoker reviews."]
];

return {M,primals,cuts,recipes,sauces,doneness,methods,grading,breeds,aging,glossary,faq,nutrition,names,history,tools,sides,pair,resources};
})();
