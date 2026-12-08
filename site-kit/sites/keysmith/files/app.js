{
'use strict';
const $ = id => document.getElementById(id);
const LOG2_10 = Math.log2(10);

/* ---------- unbiased randomness ---------- */
const u32 = new Uint32Array(1);
function rnd(n) {
  if (n <= 1) return 0;
  const lim = Math.floor(4294967296 / n) * n;
  let x;
  do { crypto.getRandomValues(u32); x = u32[0]; if (window.__ksMix) x = (x ^ window.__ksMix()) >>> 0; } while (x >= lim);
  return x % n;
}
const pick = a => a[rnd(a.length)];
function shuffle(a, r = rnd) { for (let i = a.length - 1; i > 0; i--) { const j = r(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const bytes = n => { const b = new Uint8Array(n); for (let i = 0; i < n; i += 65536) crypto.getRandomValues(b.subarray(i, i + 65536)); if (window.__ksMix) for (let i = 0; i < n; i++) b[i] ^= window.__ksMix() & 255; return b; };
const chars = s => Array.from(new Set(Array.from(s)));
const fromSet = (set, n) => { let s = ''; for (let i = 0; i < n; i++) s += pick(set); return s; };
const cap = w => w ? w[0].toUpperCase() + w.slice(1) : w;
const words = s => Array.from(new Set(s.trim().split(/\s+/)));
const num = (id, lo, hi, def) => { let v = parseInt($(id).value, 10); if (isNaN(v)) v = def; return Math.max(lo, Math.min(hi, v)); };
const on = id => $(id).checked;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };

/* ---------- character sets & word lists ---------- */
const UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', LO = 'abcdefghijklmnopqrstuvwxyz', DI = '0123456789';
const SYM_ALL = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
const SYMP = { all: SYM_ALL, common: '!@#$%^&*-_=+?', safe: '!@#$%-_.', url: '-_.~' };
const UNSHIFT = new Set("-=[];',./`\\");
const SIMILAR = new Set('il1Lo0OI|');
const AMBIG = new Set('{}[]()/\\\'"`~,;:.<>');
const EXT = Array.from({ length: 95 }, (_, i) => String.fromCharCode(0xA1 + i)).filter(c => c !== '\u00AD').join('');
const EMOJI = '😀😃😄😁😆😅😂😊😇🙂🙃😉😍😘😋😛😜🤪🤓😎🤩🥳😏😴🤠🤖👻👽🎃😺🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🐔🐧🐦🦆🦉🐺🦄🐝🦋🐌🐞🐢🐍🐙🦀🐠🐬🐳🦈🐘🦒🍎🍋🍌🍉🍇🍓🍒🍑🍍🥝🥑🌽🥕🍄🌵🌻🌙⚡🔥🌈🎈🎁🎲🚀';

const ADJ = words('brave calm clever cozy crispy curly daring dizzy eager fancy fluffy fuzzy gentle giant glossy goofy grumpy happy hasty hungry icy jolly jumpy kind lanky lazy lucky lumpy merry mighty misty modest moody nimble noisy odd plucky polite proud quick quiet rapid rusty salty sandy shiny shy silent silly sleepy slick sly smug snappy sneaky snowy soggy spicy spiky spotty steady sticky stormy sturdy sunny swift tidy tiny tough tricky upbeat velvet vivid wacky warm wavy wild windy wise witty wobbly woolly zany zesty bouncy bubbly chilly cheeky chubby dapper dusty fearless feisty fiery frosty gallant gleaming golden grand hairy humble jazzy keen lively loyal mellow minty muddy nifty peppy perky prickly puffy rowdy royal rugged scrappy secret shaggy smoky spry starry sunlit thrifty tranquil trusty tubby urban vast wiry yawning zippy elegant ancient cosmic electric famous frozen hidden magic midnight');
const ANIMAL = words('otter panda tiger llama badger beaver bison camel cobra condor coyote crane cricket dingo dolphin donkey eagle falcon ferret flamingo gecko gerbil gibbon giraffe goat gopher gorilla hamster hedgehog heron hornet hyena iguana jackal jaguar kangaroo koala lemur leopard lion lizard lobster macaw magpie marmot meerkat mole mongoose monkey narwhal newt ocelot owl panther parrot pelican penguin pigeon piranha poodle puffin puma python rabbit raccoon raven rhino robin seal shark skunk sloth snail spider squid squirrel stork swan tapir termite toad toucan turkey turtle viper vulture walrus wasp weasel whale wombat yak zebra beetle chicken cougar crow duck emu frog hawk lamb mule orca quail rooster sparrow tortoise unicorn dragon kitten mammoth');
const VERB = words('dance juggle paint sing whistle skate bake knit wander sneeze giggle tumble wobble climb dream float glide hop jump kick laugh leap march nap paddle ponder prance race read roar sail scribble shimmy skip sleep slide snore splash sprint stomp stroll surf swim swing tango twirl type vanish wave waddle wink yodel zoom bounce chant chuckle doodle drift fiddle flip gallop grin hum hike howl jog joke knock lounge mumble nibble pout rattle rumble scoot shuffle snack sparkle spin squeak tiptoe travel trot twist wiggle');
const ADV = words('quietly boldly calmly gladly loudly madly neatly oddly proudly rapidly shyly slowly softly swiftly wildly bravely brightly cheerfully clumsily eagerly elegantly gently gracefully happily kindly lazily merrily nervously noisily politely quickly rarely sadly secretly sleepily smoothly sneakily suddenly sweetly tightly urgently warmly weirdly wisely briskly busily cleverly crazily fiercely freely grandly hastily honestly joyfully lightly loyally magically mightily openly patiently playfully silently simply sternly tenderly thankfully vastly zealously');
const COLOUR = words('red orange yellow green blue purple violet indigo pink teal cyan magenta crimson scarlet amber golden silver bronze copper ivory beige maroon navy olive lime mint coral peach plum lavender turquoise ruby emerald jade cobalt azure ochre rust');
const OBJ = words('piano rocket teapot lantern kettle balloon blanket bucket button candle castle compass cookie crayon cupcake drum feather guitar hammer helmet jacket kite ladder lemon magnet mitten muffin napkin needle noodle pancake parcel pebble pencil pillow pickle pizza planet pretzel puzzle radio ribbon robot saddle sandal scooter shovel spoon sticker sweater tablet ticket toaster trumpet tulip umbrella violin wagon waffle window anchor apron banjo basket bicycle biscuit bonnet bottle bracelet camera canoe carrot cello chimney clock cloud comet crown cushion diamond donut engine flag fork glove goblet hat igloo jar jewel key lamp locket map marble mirror mushroom oven pepper pie pumpkin quilt raft ring rope sandwich shell sock spaceship sponge star statue suitcase taco tent tractor trophy tuba vase wallet yacht zipper');
const PLACE = words('Paris Lisbon Oslo Tokyo Cairo Lima Rome Berlin Dublin Vienna Prague Madrid Athens Sydney Toronto Denver Austin Boston Chicago Seattle Miami Havana Nairobi Delhi Mumbai Seoul Bangkok Hanoi Manila Jakarta Quito Bogota Santiago Montreal Quebec Helsinki Bergen Zurich Geneva Milan Venice Naples Seville Porto Krakow Budapest Riga Tallinn Reykjavik Marrakesh Dakar Accra Lagos Kyoto Osaka Shanghai Taipei Perth Auckland Fiji Tahiti Hawaii Alaska Texas Nevada Oregon Utah Peru Chile Kenya Egypt Morocco Iceland Norway Sweden Finland Greece Nepal Tibet Mongolia Siberia Patagonia Sahara Bali Capri Malta Corsica Sicily Crete Cuba Jamaica Bermuda Atlantis Mars Jupiter Saturn Pluto Neptune Venus');
const SPOT = words('roof moon beach bridge train glacier volcano rooftop balcony boat ferry island mountain hill lawn porch stage table shelf windowsill bus tram ship ice dunes pier dock ridge cliff summit meadow river lake pond prairie tundra highway runway carousel trampoline seesaw stairs couch bed ceiling escalator harbor');
const NAME = words('Olga Ada Hugo Iris Otto Mabel Felix Greta Igor Juno Kai Luna Milo Nora Oscar Pia Quinn Rosa Sven Tess Ugo Vera Walt Xena Yuri Zara Arlo Bea Cleo Dex Ezra Fern Gus Hazel Ivan Jade Knox Lola Max Nell Ozzy Petra Rex Sage Theo Uma Vito Wren Yara Zeke Agnes Boris Clara Dante Elsa Floyd Gemma Hank Ingrid Jasper Kira Leo Mona Ned Opal Percy Ruby Silas Tilda Ulla Viggo Winnie Abel Bruno Cora Dora Enzo Freya Gil Heidi Ines Jonas Kurt Lars Mila Nico Olaf Pablo Rita Sami Tomas Vic Wanda Zoe');
const RHYME = ['cat hat bat mat rat flat chat splat', 'moose goose juice loose spruce caboose', 'bear chair pear hair stair square flair', 'fox box socks rocks clocks locks', 'snake cake lake rake flake shake brake', 'goat boat coat float throat moat', 'frog log fog dog jog clog smog', 'bee tree sea key knee pea flea', 'mouse house blouse spouse grouse', 'star car jar guitar caviar bar', 'moon spoon balloon raccoon tune dune lagoon', 'whale snail mail sail pail tail nail', 'duck truck puck luck buck', 'fish dish wish swish squish', 'llama pajama drama mama', 'cow plow now wow vow', 'crow snow bow toe dough glow', 'night kite light bright knight flight sight', 'king ring wing string swing sling spring', 'hen pen ten den wren', 'bug rug mug jug hug plug', 'pig wig fig twig jig dig', 'honey money bunny funny sunny', 'rocket pocket socket locket', 'pickle nickel tickle sickle', 'noodle poodle doodle strudel', 'yeti spaghetti confetti', 'sloth cloth moth broth', 'shark park bark lark spark', 'owl towel growl prowl', 'ram jam ham clam yam', 'seal meal wheel heel peel', 'ape cape grape tape drape', 'deer pier gear spear', 'crab cab lab tab grab'].map(g => g.split(' '));
const SIMPLE = Array.from(new Set([...ADJ, ...ANIMAL, ...OBJ, ...COLOUR]));
const EFF_L = window.EFF_LARGE || SIMPLE, EFF_S = window.EFF_SHORT || SIMPLE;

/* ---------- classification ---------- */
function cls(ch) {
  if (/[A-Z]/.test(ch)) return 'u';
  if (/[a-z]/.test(ch)) return 'l';
  if (/[0-9]/.test(ch)) return 'd';
  if (ch === ' ') return 'w';
  if (SYM_ALL.includes(ch)) return 's';
  return 'x';
}
const isLetter = c => /\p{L}/u.test(c);

/* ---------- RANDOM ---------- */
function randomSets() {
  const exc = new Set(Array.from($('r-exc').value));
  const sim = on('r-sim'), amb = on('r-amb'), easy = on('r-easy');
  const lay = on('r-layout');
  const nv = on('r-novowel');
  const ok = c => !(nv && /[aeiouAEIOU]/.test(c)) && !(sim && SIMILAR.has(c)) && !(amb && AMBIG.has(c)) && !exc.has(c) && !(lay && !LAYOUT_OK.has(c));
  const only = $('r-only').value;
  if (only) return [{ c: chars(only).filter(ok), min: 0 }];
  const sets = [];
  const add = (id, str, minId) => { if (on(id)) sets.push({ c: chars(str).filter(ok), min: minId ? num(minId, 0, 64, 0) : 0 }); };
  add('r-up', UP, 'r-upmin'); add('r-lo', LO, 'r-lomin'); add('r-di', DI, 'r-dimin');
  if (on('r-sy')) { let s = chars($('r-syset').value).filter(c => c !== ' ' && ok(c)); if (easy) s = s.filter(c => UNSHIFT.has(c)); sets.push({ c: s, min: num('r-symin', 0, 64, 0) }); }
  add('r-sp', ' '); add('r-ext', EXT); add('r-emo', EMOJI);
  const ad = $('r-add').value; if (ad) sets.push({ c: chars(ad).filter(ok), min: num('r-addmin', 0, 64, 0) });
  const sc = $('r-script').value; if (sc && SCRIPTS[sc]) sets.push({ c: chars(SCRIPTS[sc]).filter(ok), min: 0 });
  return sets.filter(s => s.c.length);
}
function hasRun(a) {
  for (let i = 2; i < a.length; i++) {
    const x = a[i - 2].codePointAt(0), y = a[i - 1].codePointAt(0), z = a[i].codePointAt(0);
    if (/[a-z0-9]/i.test(a[i - 2] + a[i - 1] + a[i]) && cls(a[i - 2]) === cls(a[i]) && cls(a[i - 1]) === cls(a[i])) {
      const d = y - x; if ((d === 1 || d === -1) && z - y === d) return true;
    }
  }
  return false;
}
function randomPlan() {
  const sets = randomSets();
  const pool = Array.from(new Set(sets.flatMap(s => s.c)));
  let len = num('r-lenn', 1, 4096, 20);
  const target = +$('r-target').value;
  if (target && pool.length > 1) {
    len = Math.ceil(target / Math.log2(pool.length));
    if (on('r-uniq')) { let b = 0; len = 0; while (b < target && len < pool.length) { b += Math.log2(pool.length - len); len++; } }
    $('r-lenn').value = len; $('r-len').value = Math.min(128, len);
  }
  const uniq = on('r-uniq');
  let bits = 0;
  if (uniq) for (let i = 0; i < len; i++) bits += Math.log2(Math.max(1, pool.length - i)); else bits = len * Math.log2(pool.length || 1);
  return { sets, pool, len, uniq, bits };
}
function genRandom(P) {
  const { sets, pool, len, uniq } = P;
  if (!pool.length) throw 'Pick at least one character set.';
  if (uniq && len > pool.length) throw `Only ${pool.length} different characters are allowed, so "no character twice" can't reach ${len}.`;
  const need = sets.reduce((s, x) => s + x.min, 0);
  if (need > len) throw `The minimum counts add up to ${need}, more than the length ${len}.`;
  const isSym = c => cls(c) === 's' || cls(c) === 'w';
  for (let t = 0; t < 400; t++) {
    const used = new Set(), a = [];
    const take = list => { const cand = uniq ? list.filter(c => !used.has(c)) : list; if (!cand.length) return null; const c = pick(cand); used.add(c); return c; };
    let fail = false;
    for (const s of sets) for (let k = 0; k < s.min; k++) { const c = take(s.c); if (c == null) { fail = true; break; } a.push(c); }
    if (fail) throw 'Too few characters left to meet the minimum counts without repeats.';
    while (a.length < len) a.push(take(pool));
    shuffle(a);
    if (on('r-startl')) { const idx = a.map((c, i) => isLetter(c) ? i : -1).filter(i => i >= 0); if (!idx.length) continue; const j = pick(idx); [a[0], a[j]] = [a[j], a[0]]; }
    if (on('r-edges') && len > 2) {
      for (const p of [0, len - 1]) if (isSym(a[p])) { const idx = []; for (let i = 1; i < len - 1; i++) if (!isSym(a[i]) && !(p === len - 1 && i === 0)) idx.push(i); if (!idx.length) break; const j = pick(idx); [a[p], a[j]] = [a[j], a[p]]; }
      if (isSym(a[0]) || isSym(a[len - 1])) continue;
      if (on('r-startl') && !isLetter(a[0])) continue;
    }
    if (on('r-nocons') && a.some((c, i) => i && c === a[i - 1])) continue;
    const mc = num('r-maxcons', 0, 20, 0); if (mc) { let run = 1, bad = false; for (let i = 1; i < a.length; i++) { run = a[i] === a[i - 1] ? run + 1 : 1; if (run > mc) { bad = true; break; } } if (bad) continue; }
    if (on('r-noseq') && hasRun(a)) continue;
    return a.join('');
  }
  throw 'These rules are too tight to satisfy together. Loosen one and try again.';
}

/* ---------- PASSPHRASE ---------- */
function phraseList() {
  const v = $('p-list').value;
  let L;
  if (v === 'large') L = EFF_L; else if (v === 'short') L = EFF_S; else if (v === 'simple') L = SIMPLE;
  else if (v.startsWith('th-')) L = { animal: ANIMAL, object: OBJ, place: PLACE.map(w => w.toLowerCase()), colour: COLOUR }[v.slice(3)];
  else if (v.startsWith('bip-')) L = (window.BIP39 && BIP39[v.slice(4)] && BIP39[v.slice(4)].w) || EFF_L;
  else if (window.LANG_LISTS && LANG_LISTS[v]) L = LANG_LISTS[v].w;
  else if (v !== 'custom' && !/^(large|short|simple|th-)/.test(v)) throw 'Loading that word list… one moment.';
  else L = Array.from(new Set($('p-custom').value.split(/[\s,;]+/).filter(Boolean)));
  if (/^bip-(japanese|korean|chinese)/.test(v)) return { full: L, list: L, kind: v };
  const a = num('p-wmin', 1, 30, 1), b = num('p-wmax', 1, 30, 30);
  return { full: L, list: L.filter(w => w.length >= Math.min(a, b) && w.length <= Math.max(a, b)), kind: v };
}
const LEET = { a: '4', e: '3', i: '1', o: '0', s: '5', t: '7' };
function diceOf(idx, k) { let s = ''; for (let i = 0; i < k; i++) { s = (idx % 6 + 1) + s; idx = Math.floor(idx / 6); } return s; }
function genPhrase() {
  const { full, list, kind } = phraseList();
  const rolls = $('p-rolls').value.trim();
  let ws, idxs = [], N, n;
  if (rolls) {
    const k = diceK(kind);
    if (!k) throw 'Dice rolls work with the EFF long and short lists, Deutsch, Français and Português (Brasil) 7,776-word lists.';
    const groups = rolls.split(/[^1-6]+/).filter(Boolean);
    if (groups.some(g => g.length !== k)) throw `Each word needs exactly ${k} dice (digits 1–6), e.g. ${k === 5 ? '16655' : '1665'}.`;
    idxs = groups.map(g => Array.from(g).reduce((s, d) => s * 6 + (+d - 1), 0));
    ws = idxs.map(i => full[i]); N = full.length; n = ws.length;
  } else {
    N = list.length;
    const tg = +$('p-target').value; if (tg && N > 1) { const nn = Math.max(1, Math.ceil(tg / Math.log2(N))); $('p-nn').value = nn; $('p-n').value = Math.min(20, nn); }
    n = num('p-nn', 1, 64, 5);
    if (N < 2) throw 'The word list (after the length filter) has fewer than two words.';
    for (let i = 0; i < n; i++) idxs.push(rnd(N));
    ws = idxs.map(i => list[i]);
  }
  let bits = n * Math.log2(N), extra = '';
  const adjn = !rolls && $('p-struct').value === 'adjnoun' && window.LANG_LISTS;
  if (adjn) { const A = LANG_LISTS.enadj.w, B = LANG_LISTS.ennoun.w; ws = Array.from({ length: n }, (_, i) => pick(i % 2 ? B : A)); bits = 0; for (let i = 0; i < n; i++) bits += Math.log2(i % 2 ? B.length : A.length); }
  const cs = $('p-case').value;
  ws = ws.map(w => w.toLowerCase());
  if (cs === 'cap') ws = ws.map(cap);
  else if (cs === 'upper') ws = ws.map(w => w.toUpperCase());
  else if (cs === 'rand') { ws = ws.map(w => [w, cap(w), w.toUpperCase()][rnd(3)]); bits += n * Math.log2(3); }
  else if (cs === 'alt') ws = ws.map((w, i) => i % 2 ? w.toUpperCase() : w);
  else if (cs === 'one') { const j = rnd(n); ws[j] = ws[j].toUpperCase(); bits += Math.log2(n); }
  else if (cs === 'invert') ws = ws.map(w => w.slice(0, 1) + w.slice(1).toUpperCase());
  else if (cs === 'first') ws = ws.map((w, i) => i ? w : cap(w));
  if (on('p-leet')) ws = ws.map(w => { const i = Array.from(w).findIndex(c => LEET[c.toLowerCase()]); return i < 0 ? w : w.slice(0, i) + LEET[w[i].toLowerCase()] + w.slice(i + 1); });
  const symset = chars($('p-symset').value || '!@#$%&*?');
  const d = num('p-dig', 0, 8, 0), pos = $('p-digpos').value;
  if (d && pos === 'word') { ws = ws.map(w => w + fromSet(DI, d)); bits += n * d * LOG2_10; }
  let sepv = $('p-sep').value, out = '';
  if (sepv === '#d' || sepv === '#s' || sepv === '#ds') {
    const set = sepv === '#d' ? Array.from(DI) : sepv === '#s' ? symset : Array.from(new Set([...DI, ...symset]));
    out = ws.map((w, i) => i ? pick(set) + w : w).join(''); bits += (n - 1) * Math.log2(set.length);
    ws = null;
  }
  const sep = sepv === '#c' ? $('p-sepc').value : sepv;
  if (ws && d && pos === 'gap') { const g = rnd(n + 1); ws.splice(g, 0, fromSet(DI, d)); bits += d * LOG2_10 + Math.log2(n + 1); }
  if (ws) out = ws.join(sep);
  if (d && pos === 'end') { out += (sep && sepv[0] !== '#' ? sep : '') + fromSet(DI, d); bits += d * LOG2_10; }
  if (d && pos === 'start') { out = fromSet(DI, d) + (sep && sepv[0] !== '#' ? sep : '') + out; bits += d * LOG2_10; }
  if (d && pos === 'both') { const j = sep && sepv[0] !== '#' ? sep : (sepv === '#s' || sepv === '#ds' ? pick(symset) : ''); out = fromSet(DI, d) + j + out + j + fromSet(DI, d); bits += 2 * d * LOG2_10; }
  if (d && pos === 'gap' && !ws) { out += fromSet(DI, d); bits += d * LOG2_10; }
  const sy = num('p-sym', 0, 8, 0);
  if (sy) { out += fromSet(symset, sy); bits += sy * Math.log2(symset.length); }
  if (on('p-pad')) { const c = pick(symset), c2 = on('p-padrand') ? pick(symset) : c, k = num('p-padn', 1, 6, 2); out = c.repeat(k) + out + c2.repeat(k); bits += Math.log2(symset.length) * (on('p-padrand') ? 2 : 1); }
  const pt = num('p-padto', 0, 128, 0);
  if (pt) { const a = Array.from(out); if (a.length > pt) { out = a.slice(0, pt).join(''); bits = Math.min(bits, pt * Math.log2(26 * 2 + 10 + symset.length)); extra = `Trimmed to ${pt} characters, which can cut into the last word.`; } else if (a.length < pt) { const c = pick(symset); out += c.repeat(pt - a.length); bits += Math.log2(symset.length); } }
  if (on('p-dice') && !adjn && diceK(kind) && list.length === full.length || rolls) {
    const k = diceK(kind);
    extra = 'Dice: ' + idxs.map((i, j) => `<code>${diceOf(i, k)}</code> ${esc(full[i] || '')}`).join(' · ');
  } else if (on('p-dice')) extra = 'Dice rolls are shown only for the 7,776 or 1,296-word lists with the word-length filter at 1–20 letters.';
  return { v: out, bits, extra, single: !!rolls };
}

/* ---------- MEMORABLE ---------- */
const plural = w => w + 's';
const L2 = a => Math.log2(a.length);
function storyWords(t) {
  const n = () => String(2 + rnd(98));
  const T = [
    () => [[pick(ADJ), pick(ANIMAL), plural(pick(VERB)), pick(ADV)], L2(ADJ) + L2(ANIMAL) + L2(VERB) + L2(ADV)],
    () => [[n(), pick(ADJ), plural(pick(ANIMAL)), pick(VERB), 'in', pick(PLACE)], Math.log2(98) + L2(ADJ) + L2(ANIMAL) + L2(VERB) + L2(PLACE)],
    () => [[pick(COLOUR), pick(OBJ), 'on', 'the', pick(SPOT)], L2(COLOUR) + L2(OBJ) + L2(SPOT)],
    () => [[pick(NAME), plural(pick(VERB)), 'the', pick(ADJ), pick(OBJ)], L2(NAME) + L2(VERB) + L2(ADJ) + L2(OBJ)],
    () => [[pick(ADJ), pick(ANIMAL), 'and', pick(ADJ), pick(ANIMAL)], 2 * (L2(ADJ) + L2(ANIMAL))],
    () => [[n(), pick(COLOUR), plural(pick(ANIMAL)), pick(VERB), plural(pick(OBJ)), 'in', pick(PLACE)], Math.log2(98) + L2(COLOUR) + L2(ANIMAL) + L2(VERB) + L2(OBJ) + L2(PLACE)]
  ];
  return T[t]();
}
const SUBS = { and: '&', at: '@', to: '2', too: '2', two: '2', for: '4', four: '4', one: '1', won: '1', eight: '8', ate: '8', percent: '%', plus: '+', equals: '=', dollar: '$', dollars: '$', hash: '#', star: '*', question: '?', you: 'u', are: 'r', see: 'c', why: 'y', oh: '0', zero: '0', nine: '9', six: '6', ten: '10', three: '3', five: '5', seven: '7' };
function sentenceToPw(s) {
  const toks = s.match(/\d+|[\p{L}][\p{L}'’]*|[^\s\p{L}\d]/gu) || [];
  return toks.map(t => {
    if (/^\d+$/.test(t)) return on('m-keepnum') ? t : t[0];
    if (/^[\p{L}]/u.test(t)) { const k = t.toLowerCase().replace(/['’].*$/, ''); if (on('m-subs') && SUBS[k]) return SUBS[k]; return t[0]; }
    return on('m-keeppunct') ? t : '';
  }).join('');
}
let suggested = null;
function inventSentence() {
  const n1 = 2 + rnd(98), n2 = 2 + rnd(98);
  const preps = ['in', 'near', 'above', 'behind', 'under', 'beside', 'past', 'around'], punct = ['!', '?', '.', '!!', '?!', '...'];
  const s = `${n1} ${pick(ADJ)} ${plural(pick(ANIMAL))} ${pick(VERB)} ${n2} ${plural(pick(OBJ))} ${pick(preps)} ${pick(PLACE)} at ${1 + rnd(12)} ${pick(['am', 'pm'])}${pick(punct)}`;
  const bits = 2 * Math.log2(98) + L2(ADJ) + L2(ANIMAL) + L2(VERB) + L2(OBJ) + 3 + L2(PLACE) + Math.log2(12) + 1 + Math.log2(6);
  return { s: cap(s), bits };
}
function genMemorable() {
  const k = $('m-kind').value;
  const SY = Array.from('!@#$%&*?');
  if (k === 'story') {
    let [ws, bits] = storyWords(+$('m-tpl').value);
    const sep = $('m-sep').value, lower = on('m-lower');
    ws = ws.map(w => lower ? w.toLowerCase() : cap(w));
    let v = ws.join(sep);
    const d = num('m-dig', 0, 6, 0); if (d) { v += (sep || '') + fromSet(DI, d); bits += d * LOG2_10; }
    if (on('m-sym')) { v += pick(SY); bits += 3; }
    return { v, bits };
  }
  if (k === 'sentence') {
    const s = $('m-sent').value.trim();
    if (!s) throw 'Type a sentence, or let Keysmith invent one.';
    const v = sentenceToPw(s);
    const exact = suggested && suggested.s === s;
    return { v, bits: exact ? suggested.bits : null, extra: (exact ? 'From the sentence: ' : 'Your sentence: ') + `<q>${esc(s)}</q>` + (v.length < 12 ? ' · Add words: aim for 12+ characters.' : ''), single: true };
  }
  if (k === 'personal') {
    const mine = $('m-words').value.split(/[\s,;]+/).filter(Boolean);
    const r = num('m-rand', 1, 8, 3);
    let parts = mine.map(w => on('m-pleet') ? Array.from(w).map(c => LEET[c.toLowerCase()] || c).join('') : w).map(w => ({ w, mine: true }));
    let bits = r * Math.log2(EFF_S.length);
    for (let i = 0; i < r; i++) parts.push({ w: pick(EFF_S), mine: false });
    if (on('m-pshuf')) { shuffle(parts); const t = parts.length, u = mine.length; bits += Math.log2(fact(t) / fact(t - u)); }
    let ws = parts.map(p => on('m-pcap') ? cap(p.w) : p.w);
    const sv = $('m-psep').value; let v;
    if (sv === '#d') { v = ws.map((w, i) => i ? pick(DI) + w : w).join(''); bits += (ws.length - 1) * LOG2_10; } else v = ws.join(sv);
    if (on('m-pdig')) { v += fromSet(DI, 2); bits += 2 * LOG2_10; }
    if (on('m-psym')) { v += pick(SY); bits += 3; }
    return { v, bits };
  }
  if (k === 'acro') {
    const word = $('m-aword').value.toLowerCase().replace(/[^a-z]/g, '');
    if (!word) throw 'Type a word to spell out (letters A–Z).';
    let bits = 0;
    const ws = Array.from(word).map(ch => { const L = byLetter()[ch] || []; if (!L.length) return ch; bits += Math.log2(L.length); return pick(L); });
    const sep = $('m-asep').value; let v = ws.map(cap).join(sep);
    if (on('m-adig')) { v += (sep || '') + fromSet(DI, 2); bits += 2 * LOG2_10; }
    if (on('m-asym')) { v += pick(SY); bits += 3; }
    return { v, bits };
  }
  // rhyme
  const p = num('m-rpairs', 1, 4, 2); const out = []; let bits = 0;
  for (let i = 0; i < p; i++) { const g = pick(RHYME); const a = rnd(g.length); let b = rnd(g.length - 1); if (b >= a) b++; out.push(cap(g[a]) + cap(g[b])); bits += Math.log2(RHYME.length) + Math.log2(g.length * (g.length - 1)); }
  let v = out.join('-');
  if (on('m-rdig')) { v += fromSet(DI, 2); bits += 2 * LOG2_10; }
  if (on('m-rsym')) { v += pick(SY); bits += 3; }
  return { v, bits };
}

/* ---------- PRONOUNCEABLE ---------- */
const ON_ = ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'z', 'ch', 'sh', 'th', 'br', 'cr', 'dr', 'fr', 'gr', 'pr', 'tr', 'bl', 'cl', 'fl', 'gl', 'pl', 'sl', 'st', 'sp', 'sk', 'sn'];
const VO_ = ['a', 'e', 'i', 'o', 'u', 'ai', 'ea', 'ee', 'oo', 'ou', 'io', 'oa'];
const CO_ = ['', 'n', 'r', 's', 't', 'l', 'm', 'x', 'nd', 'st', 'ck', 'rt', 'mp', 'ng'];
function pronWord(letters, simple, flav = 'en') {
  let on_ = simple ? ON_.slice(0, 18) : ON_, vo = simple ? VO_.slice(0, 5) : VO_, co = simple ? [''] : CO_;
  if (flav !== 'en' && FLAV[flav]) [on_, vo, co] = FLAV[flav];
  const per = shannon(on_) + shannon(vo) + shannon(co);
  const syl = []; let n = 0, bits = 0;
  while (n < letters) { const s = pick(on_) + pick(vo) + pick(co); syl.push(s); n += s.length; bits += per; }
  bits *= letters / n;
  let over = n - letters; while (over > 0) { const last = syl[syl.length - 1]; const cut = Math.min(over, last.length - 1); syl[syl.length - 1] = last.slice(0, last.length - cut); over -= cut; if (over > 0) { syl.pop(); syl[syl.length - 1] += ''; } }
  return { syl, bits };
}
function genPron() {
  const len = num('n-lenn', 4, 256, 16), dg = num('n-dig', 0, 10, 0), sy = num('n-sym', 0, 10, 0);
  const letters = Math.max(2, len - dg - sy);
  let { syl, bits } = pronWord(letters, on('n-simple'), $('n-flav').value);
  const capm = $('n-cap').value;
  const chunks = []; for (let i = 0; i < syl.length; i += 2) chunks.push(syl.slice(i, i + 2).join(''));
  if (chunks.length > 1 && chunks[chunks.length - 1].length < 3) chunks[chunks.length - 2] += chunks.pop();
  let cs = chunks.map(c => capm === 'syl' ? cap(c) : c);
  if (capm === 'first') cs[0] = cap(cs[0]);
  if (capm === 'rand') { cs = cs.map(c => Array.from(c).map(ch => rnd(4) ? ch : ch.toUpperCase()).join('')); bits += letters * 0.811; }
  const SY = Array.from('!@#$%&*?');
  const tail = fromSet(DI, dg) + fromSet(SY, sy);
  bits += dg * LOG2_10 + sy * 3;
  if (tail) cs.push(tail);
  return { v: cs.join(on('n-hyph') ? '-' : ''), bits };
}

/* ---------- PIN ---------- */
const COMMON_PINS = new Set('1234 1111 0000 1212 7777 1004 2000 4444 2222 6969 9999 3333 5555 6666 1122 1313 8888 4321 2001 1010 2580 1230 0852 0123 2468 1357 0007 7007 4200 1029 1066 5683 0101 1984 1986 1987 1985 1990 1991 1992 1999 2010 2020 2021 2022 2023 2024 2025 2026 1588 1225 0911 0911 1701 1123 2323 2525 3636 4545 5150 7410 8520 9630 0258 1478 3698 1590 1793 9876 6789 5678 3456 2345 4567 7890 0987 1236 1001 2002 3003 1100 2112 2121 1221 1331 2552 6699 8008 8080 0420 4200 1337 0069 0666 9111 1999 123456 111111 000000 123123 666666 121212 654321 112233 696969 159753 147258 789456 123654 520520 123321 666999 777777 999999 888888 555555 222222 333333 444444 101010 112211 131313 123789 147852 159357 258456 252525 147369 102030 100200 789123 456789 987654 456123 741852 852963 963852 963258 000001 012345 135790 246810 202020 200000 199999 12345678 11111111 00000000 87654321 12341234 11223344 88888888 12121212 69696969'.split(' '));
const KEYPAD = new Set('2580 0852 1470 0741 3690 0963 1397 7931 3179 9713 1793 7139 1590 0951 3570 0753 1478 8741 3698 9632 1236 6321 7896 6987 4561 1654 7412 2147 9874 4789 1379 9731 2468 8642 1357 7531 1593 3951 7539 9357 5280 0258 2587 8520 4567 7654 5678 8765 147258 258369 369258 159357 753951 147369 789456 456123 123789 987654 741852 852963 159753 951357 147852 258963 123654 321456 789654 14725836 12369874 78963214'.split(' '));
const validDate = (m, d) => m >= 1 && m <= 12 && d >= 1 && d <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
function pinBad(p) {
  const n = p.length, a = Array.from(p).map(Number);
  if (on('pin-common') && COMMON_PINS.has(p)) return true;
  if (on('pin-uniq') && new Set(a).size !== n) return true;
  if (on('pin-seq')) { const run = Math.min(4, n); let up = 1, dn = 1; for (let i = 1; i < n; i++) { up = (a[i] - a[i - 1] + 10) % 10 === 1 ? up + 1 : 1; dn = (a[i - 1] - a[i] + 10) % 10 === 1 ? dn + 1 : 1; if (up >= run || dn >= run) return true; } }
  if (on('pin-rep')) {
    let r = 1; for (let i = 1; i < n; i++) { r = a[i] === a[i - 1] ? r + 1 : 1; if (r >= Math.min(3, n)) return true; }
    for (let k = 1; k <= n / 2; k++) if (n % k === 0 && p.slice(0, k).repeat(n / k) === p) return true;
    if (n >= 4 && new Set(a).size <= 2) return true;
  }
  if (on('pin-date')) {
    const y4 = s => { const y = +s; return y >= 1900 && y <= 2039; };
    const md = s => validDate(+s.slice(0, 2), +s.slice(2, 4)) || validDate(+s.slice(2, 4), +s.slice(0, 2));
    if (n === 4 && (y4(p) || md(p))) return true;
    if (n === 6 && (md(p.slice(0, 4)) || md(p.slice(2, 6)))) return true;
    if (n === 8 && ((md(p.slice(0, 4)) && y4(p.slice(4))) || (y4(p.slice(0, 4)) && md(p.slice(4))))) return true;
    if (n > 4 && n <= 8) for (let i = 0; i + 4 <= n; i++) if (y4(p.slice(i, i + 4))) return true;
  }
  if (on('pin-kp') && KEYPAD.has(p)) return true;
  return false;
}
const pinCache = {};
function pinBits(len) {
  const key = len + ['pin-common', 'pin-seq', 'pin-rep', 'pin-date', 'pin-kp', 'pin-uniq'].map(on).join('');
  if (pinCache[key] != null) return pinCache[key];
  let ok = 0; const T = 4000;
  for (let i = 0; i < T; i++) if (!pinBad(fromSet(DI, len))) ok++;
  return pinCache[key] = len * LOG2_10 + Math.log2(Math.max(ok, 1) / T);
}
function genPin() {
  const len = num('pin-lenn', 3, 64, 6);
  if (on('pin-uniq') && len > 10) throw 'Only 10 digits exist, so a PIN longer than 10 must repeat one.';
  for (let t = 0; t < 20000; t++) { const p = fromSet(DI, len); if (!pinBad(p)) { const g = len >= 6 && len % 3 === 0 ? 3 : len >= 8 && len % 4 === 0 ? 4 : 0; return { v: p, bits: pinBits(len), extra: 'PINs are safe because devices lock or wipe after a few wrong tries, not because of their bits. ' + (g ? 'Grouped to read: <code>' + p.match(new RegExp(`.{1,${g}}`, 'g')).join(' ') + '</code>' : '') }; } }
  throw 'No PIN of this length passes every filter. Turn one off.';
}

/* ---------- PATTERN ---------- */
const PT = { u: UP, l: LO, L: UP + LO, d: DI, s: SYMP.common, a: LO + DI, A: UP + LO + DI, U: UP + DI, h: '0123456789abcdef', H: '0123456789ABCDEF', v: 'aeiou', V: 'AEIOU', c: 'bcdfghjklmnpqrstvwxyz', C: 'BCDFGHJKLMNPQRSTVWXYZ', x: Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).join('') };
function parsePattern(p) {
  const toks = []; const a = Array.from(p);
  for (let i = 0; i < a.length; i++) {
    const c = a[i];
    if (c === '\\' && i + 1 < a.length) { toks.push({ lit: a[++i] }); continue; }
    if (c === '[') { const j = a.indexOf(']', i + 1); if (j > i + 1) { toks.push({ set: chars(a.slice(i + 1, j).join('')) }); i = j; continue; } }
    if (c === '{') { const m = p.slice(a.slice(0, i).join('').length).match(/^\{(\d+)\}/); if (m && toks.length) { const prev = toks[toks.length - 1]; for (let k = 1; k < Math.min(+m[1], 1024); k++) toks.push(prev); i += m[0].length - 1; continue; } }
    if (c === 'w' || c === 'W') { toks.push({ word: c === 'W' }); continue; }
    if (PT[c]) { toks.push({ set: Array.from(PT[c]) }); continue; }
    toks.push({ lit: c });
  }
  return toks;
}
function genPattern() {
  const toks = parsePattern($('pt-pat').value);
  if (!toks.length) throw 'Type a pattern, e.g. Cvccvc-dddd.';
  let v = '', bits = 0;
  for (const t of toks) {
    if (t.lit != null) v += t.lit;
    else if (t.word) { const w = pick(EFF_L); v += t.word ? cap(w) : w; bits += Math.log2(EFF_L.length); }
    else { v += pick(t.set); bits += Math.log2(t.set.length); }
  }
  return { v, bits };
}

/* ---------- KEYS ---------- */
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', B62 = DI + UP + LO, CROCK = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
const b64 = b => btoa(String.fromCharCode(...b));
function b32(b) { let bits = 0, val = 0, out = ''; for (const x of b) { val = (val << 8) | x; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } } if (bits) out += B32[(val << (5 - bits)) & 31]; return out; }
const group = (s, n = 4, sep = '-') => s.match(new RegExp(`.{1,${n}}`, 'gu')).join(sep);
const FIXED = new Set(['wpa', 'wpa20', 'wep64', 'wep128', 'wep152', 'wep256', 'mac', 'uuid4', 'uuid7', 'ulid', 'nanoid', 'django', 'totp', 'recovery']);
const KNOTE = {
  wpa: 'The longest key Wi-Fi allows: 63 printable characters, without quotes or backslash so routers accept it.', wpa20: 'Lowercase letters and digits with look-alikes removed: easy to type on a phone or TV and still about 100 bits.',
  wep64: 'WEP is broken and can be cracked in minutes. Use only for old hardware that offers nothing else.', wep128: 'WEP is broken. Prefer WPA2 or WPA3 whenever the device supports it.', wep152: 'WEP is broken. Prefer WPA2 or WPA3.', wep256: 'WEP is broken. Prefer WPA2 or WPA3.',
  mac: 'Locally administered, unicast address: safe for spoofing or virtual machines.', hex: '', uuid4: '122 random bits in the standard 8-4-4-4-12 layout.', uuid7: 'Starts with the current time in milliseconds, so values sort by creation time; 74 random bits.', ulid: '48-bit timestamp plus 80 random bits, Crockford Base32.', nanoid: '21 URL-safe characters: about the same collision resistance as UUID v4.',
  api: 'Prefix + Base62. Prefixes like sk_live_ help secret scanners spot leaked keys.', jwt: 'Base64url. Use at least 256 bits for HS256 and 512 for HS512.', aes: 'AES accepts only 128, 192 or 256-bit keys; other choices round to the nearest.', django: '50 characters in the same alphabet as Django\'s get_random_secret_key().', totp: '160-bit Base32 secret (RFC 4226 recommends 160). Scan the QR code into an authenticator app to test.', recovery: '10 one-time backup codes, about 40 bits each, avoiding look-alike characters.'
};
function genKey() {
  const f = $('k-fmt').value; let bits = num('k-bits', 8, 4096, 128), v, qr = null, extra = '';
  const U = on('k-upper'), G = on('k-group');
  const hx = n => { const s = hex(bytes(Math.ceil(n / 2))).slice(0, n); return U ? s.toUpperCase() : s; };
  switch (f) {
    case 'wpa': { const set = Array.from(PT.x).filter(c => !'"\'\\`'.includes(c)); v = fromSet(set, 63); bits = 63 * Math.log2(set.length); break; }
    case 'wpa20': { const set = Array.from(LO + DI).filter(c => !SIMILAR.has(c)); v = fromSet(set, 20); bits = 20 * Math.log2(set.length); break; }
    case 'wep64': v = hx(10); bits = 40; break; case 'wep128': v = hx(26); bits = 104; break; case 'wep152': v = hx(32); bits = 128; break; case 'wep256': v = hx(58); bits = 232; break;
    case 'mac': { const b = bytes(6); b[0] = (b[0] & 0xfc) | 0x02; v = Array.from(b, x => x.toString(16).padStart(2, '0')).join(':'); if (U) v = v.toUpperCase(); bits = 46; break; }
    case 'hex': v = hx(Math.ceil(bits / 4)); if (G) v = group(v); break;
    case 'b64': v = b64(bytes(Math.ceil(bits / 8))); break;
    case 'b64url': v = b64(bytes(Math.ceil(bits / 8))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); break;
    case 'b32': v = b32(bytes(Math.ceil(bits / 8))); if (G) v = group(v); break;
    case 'b58': { const n = Math.ceil(bits / Math.log2(58)); v = fromSet(B58, n); bits = n * Math.log2(58); break; }
    case 'b62': { const n = Math.ceil(bits / Math.log2(62)); v = fromSet(B62, n); bits = n * Math.log2(62); if (G) v = group(v); break; }
    case 'dec': { const n = Math.ceil(bits / LOG2_10); v = fromSet(DI, n); bits = n * LOG2_10; if (G) v = group(v, 4, ' '); break; }
    case 'uuid4': { const b = bytes(16); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128; const h = hex(b); v = `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; if (U) v = v.toUpperCase(); bits = 122; break; }
    case 'uuid7': { const b = bytes(16); let t = Date.now(); for (let i = 5; i >= 0; i--) { b[i] = t % 256; t = Math.floor(t / 256); } b[6] = (b[6] & 15) | 112; b[8] = (b[8] & 63) | 128; const h = hex(b); v = `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; if (U) v = v.toUpperCase(); bits = 74; break; }
    case 'ulid': { let t = Date.now(), ts = ''; for (let i = 0; i < 10; i++) { ts = CROCK[t % 32] + ts; t = Math.floor(t / 32); } v = ts + fromSet(CROCK, 16); bits = 80; break; }
    case 'nanoid': v = fromSet(B62 + '_-', 21); bits = 21 * 6; break;
    case 'api': { const n = Math.ceil(bits / Math.log2(62)); v = $('k-prefix').value + fromSet(B62, n); bits = n * Math.log2(62); break; }
    case 'jwt': v = b64(bytes(Math.ceil(bits / 8))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); break;
    case 'aes': { bits = [128, 192, 256].reduce((a, b) => Math.abs(b - bits) < Math.abs(a - bits) ? b : a); v = hx(bits / 4); if (G) v = group(v, 8, ' '); break; }
    case 'django': { const set = 'abcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*(-_=+)'; v = fromSet(set, 50); bits = 50 * Math.log2(set.length); break; }
    case 'totp': { const s = b32(bytes(20)); v = G ? group(s, 4, ' ') : s; bits = 160; const iss = $('k-iss').value.trim() || 'Keysmith', acct = $('k-acct').value.trim() || 'user'; qr = `otpauth://totp/${encodeURIComponent(iss)}:${encodeURIComponent(acct)}?secret=${s}&issuer=${encodeURIComponent(iss)}&algorithm=SHA1&digits=6&period=30`; extra = 'Setup link: <code>' + esc(qr) + '</code>'; break; }
    case 'recovery': { const set = 'abcdefghjkmnpqrstuvwxyz23456789'; v = fromSet(set, 4) + '-' + fromSet(set, 4); bits = 8 * Math.log2(set.length); break; }
  }
  return { v, bits, qr, extra };
}

/* ---------- USERNAME ---------- */
function genUser() {
  const st = $('u-style').value, sep = $('u-sep').value, dg = num('u-dig', 0, 8, 0), mx = num('u-max', 4, 64, 20), C = on('u-cap');
  const c = w => C ? cap(w) : w.toLowerCase();
  const dig = () => fromSet(DI, dg);
  for (let t = 0; t < 60; t++) {
    let v, bits;
    if (st === 'adjnoun') { v = [c(pick(ADJ)), c(pick(ANIMAL))].join(sep) + (dg ? sep + dig() : ''); bits = L2(ADJ) + L2(ANIMAL) + dg * LOG2_10; }
    else if (st === 'words') { v = [c(pick(EFF_S)), c(pick(EFF_S))].join(sep) + (dg ? sep + dig() : ''); bits = 2 * L2(EFF_S) + dg * LOG2_10; }
    else if (st === 'pron') { const p = pronWord(Math.min(mx - dg, 9), true); v = c(p.syl.join('')) + dig(); bits = p.bits + dg * LOG2_10; }
    else if (st === 'chars') { const n = Math.min(mx, 10); v = pick(LO) + fromSet(LO + DI, n - 1); bits = Math.log2(26) + (n - 1) * Math.log2(36); }
    else if (st === 'plus') { const e = $('u-email').value.trim(); const [l, d] = e.includes('@') ? e.split('@') : [e || 'you', 'example.com']; const tag = fromSet(LO + DI, 8); return { v: `${l}+${tag}@${d}`, bits: 8 * Math.log2(36) }; }
    else { const d = $('u-dom').value.trim().replace(/^@/, '') || 'example.com'; const l = [pick(ADJ), pick(ANIMAL)].join('.') + fromSet(DI, 3); return { v: `${l}@${d}`, bits: L2(ADJ) + L2(ANIMAL) + 3 * LOG2_10 }; }
    if (v.length <= mx) return { v, bits, extra: 'Usernames aren\'t secret: the bits show how unlikely anyone else is to land on the same one.' };
  }
  throw 'Max length is too short for this style. Raise it or choose "Random letters & digits".';
}

/* ---------- SECURITY ANSWERS ---------- */
function genSec() {
  const st = $('q-style').value; let v, bits;
  if (st === 'fake') { v = `${cap(pick(ADJ))} ${cap(pick(ANIMAL))} ${cap(pick(SPOT))}`; bits = L2(ADJ) + L2(ANIMAL) + L2(SPOT); }
  else if (st === 'w3' || st === 'w4') { const n = st === 'w3' ? 3 : 4; v = Array.from({ length: n }, () => pick(EFF_S)).join(' '); bits = n * L2(EFF_S); }
  else if (st === 'pron') { const p = pronWord(12, true); v = cap(p.syl.join('')); bits = p.bits; }
  else { v = fromSet(UP + LO + DI, 20); bits = 20 * Math.log2(62); }
  return { v, bits, extra: 'Security answers are checked by humans or rate-limited forms, so ~20 bits of made-up nonsense beats any true answer.' };
}
function renderSecTable(ans) {
  const q = $('q-q').value.startsWith('Other') ? ($('q-custom').value || 'Your question') : $('q-q').value;
  $('q-table').innerHTML = `<table style="margin-top:12px"><tbody><tr><td>Question</td><td>${esc(q)}</td></tr><tr><td>Answer</td><td><code>${esc(ans)}</code></td></tr></tbody></table><div class="presets" style="margin-top:8px"><button type="button" id="q-copy">Copy question and answer</button></div>`;
  $('q-copy').onclick = () => copyText(`${q}\n${ans}`);
}

/* ---------- MASTER PASSWORD ---------- */
const enc = s => new TextEncoder().encode(s);
async function genMaster() {
  const m = $('d-master').value, site = $('d-site').value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
  if (!m) throw 'Type your master password to calculate this site\'s password.';
  if (!site) throw 'Type the site, e.g. example.com.';
  const len = num('d-len', 6, 64, 20);
  const sets = [['d-up', UP], ['d-lo', LO], ['d-di', DI], ['d-sy', '!@#$%^&*-_=+?']].filter(([id]) => on(id)).map(([, s]) => Array.from(s));
  if (!sets.length) throw 'Pick at least one character set.';
  const key = await crypto.subtle.importKey('raw', enc(m), 'PBKDF2', false, ['deriveBits']);
  const raw = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc(`keysmith-v1\n${site}\n${$('d-login').value.trim().toLowerCase()}\n${num('d-ctr', 1, 999, 1)}`), iterations: 210000, hash: 'SHA-256' }, key, 4096));
  let p = 0;
  const r = n => { if (n <= 1) return 0; const lim = Math.floor(256 / n) * n; for (;;) { if (p >= raw.length) throw 'Ran out of derived bytes'; const b = raw[p++]; if (b < lim) return b % n; } };
  const r16 = n => { if (n <= 256) return r(n); return (r(256) * 256 + r(256)) % n; };
  const pool = sets.flat(); const a = sets.map(s => s[r(s.length)]);
  while (a.length < len) a.push(pool[r(pool.length)]);
  for (let i = a.length - 1; i > 0; i--) { const j = r16(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  let bits = len * Math.log2(pool.length), extra = 'Recalculate any time with the same master, site, login and version.';
  if (window.zxcvbn) { const mb = zxcvbn(m.slice(0, 100)).guesses_log10 * Math.log2(10); if (mb < bits) { bits = mb; extra = `Capped by your master password's estimated strength (about ${Math.round(mb)} bits). A longer master raises it.`; } }
  return { v: a.join(''), bits, extra };
}
async function fingerprint() {
  const m = $('d-master').value;
  if (!m) { $('d-fp').innerHTML = ''; return; }
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc('fp:' + m)));
  $('d-fp').innerHTML = [0, 1, 2].map(i => `<i style="background:hsl(${h[i * 2] * 360 / 256} ${50 + h[i * 2 + 1] % 40}% 50%)"></i>`).join('');
}

/* ---------- crack time ---------- */
const RATES = [['Online, rate-limited (100/hour)', 100 / 3600], ['Online, unthrottled (10/s)', 10], ['Offline, slow hash like bcrypt (10k/s)', 1e4], ['Offline, fast hash, one GPU (10 billion/s)', 1e10], ['Cracking rig, fast hash (1 trillion/s)', 1e12]];
function fmtLogSec(l) {
  if (l < 0) return 'instantly';
  const s = 10 ** l, U = [[31557600, 'year'], [86400, 'day'], [3600, 'hour'], [60, 'minute'], [1, 'second']];
  if (s < 31557600 * 1000) { for (const [d, n] of U) if (s >= d) { const v = Math.round(s / d); return `${v} ${n}${v === 1 ? '' : 's'}`; } return 'instantly'; }
  const ly = l - Math.log10(31557600);
  const big = [[18, 'quintillion'], [15, 'quadrillion'], [12, 'trillion'], [9, 'billion'], [6, 'million'], [3, 'thousand']];
  if (ly < 21) for (const [e, n] of big) if (ly >= e) return `${Math.round(10 ** (ly - e))} ${n} years`;
  return `10<sup>${Math.floor(ly)}</sup> years`;
}
const crackRows = lg => RATES.map(([n, r]) => `<tr><td>${T(n)}</td><td class="n">${fmtLogSec(lg - Math.log10(r))}</td></tr>`).join('');
const label = b => { const r = b < 28 ? ['Very weak', 'var(--bad)'] : b < 36 ? ['Weak', 'var(--bad)'] : b < 60 ? ['Fair', 'var(--ochre)'] : b < 80 ? ['Strong', 'var(--blue)'] : b < 128 ? ['Very strong', 'var(--blue)'] : ['Uncrackable', 'var(--blue)']; return [T(r[0]), r[1]]; };

/* ---------- spelling & mnemonics ---------- */
const NATO = 'alfa bravo charlie delta echo foxtrot golf hotel india juliett kilo lima mike november oscar papa quebec romeo sierra tango uniform victor whiskey x-ray yankee zulu'.split(' ');
const PICT = 'apple banana cactus dragon eagle falcon giraffe hammer igloo jaguar kite lemon mango nut octopus piano queen rocket sun tiger umbrella violin whale xylophone yo-yo zebra'.split(' ');
const DIGW = 'zero one two three four five six seven eight nine'.split(' ');
const SYMN = { '!': 'exclamation', '@': 'at', '#': 'hash', '$': 'dollar', '%': 'percent', '^': 'caret', '&': 'ampersand', '*': 'asterisk', '(': 'open paren', ')': 'close paren', '-': 'hyphen', '_': 'underscore', '=': 'equals', '+': 'plus', '[': 'open bracket', ']': 'close bracket', '{': 'open brace', '}': 'close brace', ';': 'semicolon', ':': 'colon', "'": 'apostrophe', '"': 'quote', ',': 'comma', '.': 'period', '<': 'less than', '>': 'greater than', '/': 'slash', '\\': 'backslash', '?': 'question mark', '`': 'backtick', '~': 'tilde', '|': 'pipe', ' ': 'space' };
function spellOf(ch, pict) {
  const k = cls(ch), L = (pict ? PICT : NATO);
  if (k === 'u') return pict ? L[ch.charCodeAt(0) - 65].toUpperCase() : 'capital ' + L[ch.charCodeAt(0) - 65].toUpperCase();
  if (k === 'l') return L[ch.charCodeAt(0) - 97];
  if (k === 'd') return DIGW[+ch];
  if (SYMN[ch]) return SYMN[ch];
  return 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
}

/* ---------- state & rendering ---------- */
let curCopy = null, curFile = null, mode = 'random', cur = [], curBits = 0, curQr = null, hidden = false, colors = true, spell = false, qrOn = false, hist = [], busy = 0;
const MODES = { random: null, passphrase: genPhrase, memorable: genMemorable, pronounce: genPron, pin: genPin, pattern: genPattern, keys: genKey, username: genUser, security: genSec };

function pwHTML(s) {
  if (hidden) return '•'.repeat(Math.min(Array.from(s).length, 64));
  return Array.from(s).map((c, i) => { const k = cls(c); return `<span class="${k}" data-i="${i + 1}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`; }).join('');
}
async function generate() {
  const my = ++busy;
  let res = [], bits = 0, extra = '', qr = null, err = ''; curCopy = null; curFile = null;
  try {
    if (mode === 'master') { const r = await genMaster(); if (my !== busy) return; res = [r.v]; bits = r.bits; extra = r.extra; }
    else {
      let qty = num('qty', 1, 10000, 1);
      let gen;
      if (mode === 'random' && $('r-rolls').value.trim()) gen = diceRandom;
      else if (mode === 'random') { const P = randomPlan(); gen = () => ({ v: genRandom(P), bits: P.bits }); }
      else gen = MODES[mode];
      const seen = new Set();
      for (let i = 0; i < qty; i++) {
        let r, t = 0;
        do { r = await gen(); t++; if (my !== busy) return; } while (t < 40 && (seen.has(r.v) || (CLEAN.has(mode) && (mode !== 'random' || on('r-clean')) && rude(r.v))));
        seen.add(r.v); res.push(r.v);
        if (i === 0) { bits = r.bits; extra = r.extra || ''; qr = r.qr || null; curCopy = r.copy || null; curFile = r.file || null; }
        if (r.single) break;
      }
    }
  } catch (e) { err = typeof e === 'string' ? e : (e && e.message) || 'Something went wrong.'; }
  if (my !== busy) return;
  cur = err ? [] : res; curQr = qr;
  if (bits == null && cur.length && window.zxcvbn) bits = zxcvbn(cur[0].slice(0, 100)).guesses_log10 * Math.log2(10);
  curBits = bits || 0;
  render(err, extra);
  if (!err) hist = cur.slice(0, 200).filter(Boolean).map(v => ({ v, b: curBits, m: mode, t: new Date() })).concat(hist); hist = hist.slice(0, 200); renderHist();
  if (mode === 'security' && cur[0]) renderSecTable(cur[0]);
  save();
}
function render(err, extra) {
  const pw = $('pw'), list = $('list');
  if (err) { pw.hidden = false; list.hidden = true; pw.innerHTML = `<span class="err">${esc(err)}</span>`; }
  else if (cur.length === 1) { pw.hidden = false; list.hidden = true; pw.innerHTML = cur[0] ? pwHTML(cur[0]) : '<span class="mut">No password</span>'; pw.classList.toggle('long', Array.from(cur[0]).length > 48); }
  else { pw.hidden = true; list.hidden = false; list.innerHTML = cur.slice(0, 500).map((v, i) => `<li><span class="mut">${i + 1}</span><span class="t">${hidden ? '•'.repeat(Math.min(v.length, 40)) : esc(v)}</span><button type="button" data-i="${i}">Copy</button></li>`).join('') + (cur.length > 500 ? `<li class="mut">…and ${(cur.length - 500).toLocaleString()} more: use Copy or Download to get all ${cur.length.toLocaleString()}.</li>` : ''); }
  pw.classList.toggle('plain', !colors);
  $('fmtwrap').hidden = cur.length < 2; $('uniqnote').hidden = cur.length < 2; $('dl').hidden = !cur.length;
  const b = err ? 0 : curBits, [lb, col] = label(b);
  $('bits').textContent = err ? '0' : (b >= 1000 ? Math.round(b).toLocaleString() : b.toFixed(b < 100 ? 1 : 0));
  $('lbl').textContent = err ? '—' : lb + (mode === 'memorable' && $('m-kind').value === 'sentence' && !(suggested && suggested.s === $('m-sent').value.trim()) ? ' (pattern estimate)' : '');
  $('bar').style.width = err ? '0' : Math.min(100, b / 128 * 100) + '%'; $('bar').style.background = col;
  const lg = (b - 1) * Math.log10(2);
  $('headline').innerHTML = err ? '' : `A cracking rig would need about <b>${fmtLogSec(lg - 12)}</b> on average; through a rate-limited login, ${fmtLogSec(lg - Math.log10(100 / 3600))}.`;
  $('extra').innerHTML = err ? '' : extra || '';
  $('crack').innerHTML = err ? '' : crackRows(lg); lastLg = err ? null : lg; atkRender();
  renderComp(); renderSpell(); renderQr(); drawKey(); renderMn(); renderPol(); if (typeof showPool === 'function') showPool(); if (!$('pwedit').hidden && document.activeElement !== $('pwedit')) $('pwedit').value = cur[0] || '';
}
function renderComp() {
  const s = cur[0] || ''; const a = Array.from(s); const n = a.length || 1;
  const c = { u: 0, l: 0, d: 0, s: 0, x: 0 }; a.forEach(ch => { const k = cls(ch); c[k === 'w' ? 's' : k]++; });
  const rows = [['Uppercase', c.u], ['Lowercase', c.l], ['Digits', c.d], ['Symbols', c.s], ['Other', c.x]].filter(([, v], i) => v || i < 4);
  const te = typingEffort(s);
  $('comp').innerHTML = `<div><span>Length</span><span></span><span>${a.length}</span></div><div><span>Shift presses</span><span></span><span>${te.shift}</span></div><div><span>Phone keyboard switches</span><span></span><span>${te.sw}</span></div>` + rows.map(([k, v]) => `<div><span>${k}</span><span><b style="width:${v / n * 100}%"></b></span><span>${v}</span></div>`).join('');
  const br = s ? breachRank(s) : 0;
  if (br > 0) { $('zx').innerHTML = `<b style="color:var(--bad)">Found in breach data</b>: #${br.toLocaleString()} among the 100,000 most-leaked passwords. Don't use it.`; return; }
  if (window.zxcvbn && s) { const z = zxcvbn(s.slice(0, 100)); $('zx').innerHTML = `Pattern check (zxcvbn): score ${z.score}/4, about ${Math.round(z.guesses_log10 * Math.log2(10))} bits${z.feedback.warning ? ' · ' + esc(z.feedback.warning) : ''}. It doesn't know how this was generated, so it can only ever read lower than the true entropy.`; }
  else $('zx').textContent = window.zxcvbn ? '' : 'Loading the pattern checker…';
}
function renderSpell() {
  $('spellcard').hidden = !spell; $('spellbtn').setAttribute('aria-pressed', spell);
  if (!spell) return;
  const s = cur[0] || '';
  $('spell').innerHTML = Array.from(s).slice(0, 256).map(ch => `<span><b>${ch === ' ' ? '␣' : esc(ch)}</b> ${esc(spellOf(ch))}</span>`).join('');
}
function renderQr() {
  $('qrcard').hidden = !qrOn; $('qrbtn').setAttribute('aria-pressed', qrOn);
  if (!qrOn) return;
  const t = curQr || cur[0] || '';
  try {
    if (!window.qrcode) { $('qrbox').innerHTML = '<p class="note">Loading the QR encoder…</p>'; return; }
    if (qrcode.stringToBytesFuncs) qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const q = qrcode(0, 'M'); q.addData(t, 'Byte'); q.make();
    $('qrbox').innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  } catch (e) { $('qrbox').innerHTML = '<p class="note">Too long for a QR code.</p>'; }
}
function renderHist() {
  const q = ($('hsearch').value || '').toLowerCase();
  const rows = hist.map((h, i) => [h, i]).filter(([h]) => !q || h.v.toLowerCase().includes(q) || h.m.includes(q));
  $('hist').innerHTML = rows.length ? rows.slice(0, 60).map(([h, i]) => `<li><code>${hidden ? '•'.repeat(12) : esc(h.v)}</code><span class="mut small" title="${esc(h.m)}">${h.t ? h.t.toTimeString().slice(0, 5) : ''} · ${Math.round(h.b)}b</span><button type="button" data-h="${i}">Copy</button></li>`).join('') : `<li class="mut">${hist.length ? 'No matches.' : 'Nothing yet.'}</li>`;
}
function renderMn() {
  const s = cur[0] || '';
  if (!s) { $('mn').textContent = 'Generate a password first.'; return; }
  const a = Array.from(s).slice(0, 64);
  $('mn').innerHTML = (hidden ? '<span class="mut">Hidden while you practise.</span>' : a.map(ch => `<span><b>${ch === ' ' ? '␣' : esc(ch)}</b>&nbsp;${esc(spellOf(ch, true))}</span>`).join(' · ')) + (a.length < Array.from(s).length ? ' …' : '');
}

/* ---------- the key picture ---------- */
const keySvg = $('key');
function drawKey() {
  const W = keySvg.clientWidth, H = keySvg.clientHeight; if (!W || !H) return;
  const s = cur[0] || 'keysmith', a = Array.from(s);
  const col = getComputedStyle($('bar')).backgroundColor || 'currentColor';
  const cy = H * 0.46, r = H * 0.3, cx = r + 8;
  const sx = cx + r * 0.85, ex = W - 10, sh = H * 0.13, yt = cy - sh / 2, yb = cy + sh / 2;
  const n = Math.max(4, Math.min(12, a.length)), xs = cx + r + H * 0.2, tw = (ex - H * 0.12 - xs) / n;
  let teeth = `M${xs},${yb}`;
  for (let i = 0; i < n; i++) {
    const code = a[Math.floor(i * a.length / n)].codePointAt(0);
    const d = H * 0.05 + (code * 7 + i * 3) % 5 * H * 0.04, x = xs + i * tw;
    teeth += ` L${x + tw * 0.18},${yb + d} L${x + tw * 0.82},${yb + d} L${x + tw},${yb}`;
  }
  teeth += ' Z';
  keySvg.innerHTML = `<defs><linearGradient id="kg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <ellipse cx="${W / 2}" cy="${H - 8}" rx="${W * 0.42}" ry="5" fill="currentColor" opacity=".08"/>
  <g fill="${col}" style="transition:fill .35s"><path fill-rule="evenodd" d="M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z M${cx - r * 0.42},${cy} a${r * 0.42},${r * 0.42} 0 1,0 ${r * 0.84},0 a${r * 0.42},${r * 0.42} 0 1,0 ${-r * 0.84},0 Z"/>
  <path d="M${sx},${yt} L${ex - H * 0.08},${yt} L${ex},${cy} L${ex - H * 0.08},${yb} L${sx},${yb} Z"/><path d="${teeth}"/></g>
  <path d="M${sx},${yt + 1.5} L${ex - H * 0.09},${yt + 1.5}" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#kg)"/>`;
}
const keyRO = new ResizeObserver(drawKey); keyRO.observe(keySvg);

/* ---------- copy ---------- */
let toastT;
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1800); }
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (_) { } ta.remove(); }
  toast('Copied' + (on('autoclr') ? ' · clipboard clears in 30 s' : ''));
  if (on('autoclr')) setTimeout(() => { navigator.clipboard && navigator.clipboard.writeText('').catch(() => { }); }, 30000);
}
function copyAll() {
  if (!cur.length) return;
  if (cur.length === 1) return copyText(curCopy || cur[0]);
  const f = $('fmt').value;
  copyText(f === 'json' ? JSON.stringify(cur, null, 2) : f === 'csv' ? 'n,password,bits\n' + cur.map((v, i) => `${i + 1},"${v.replace(/"/g, '""')}",${curBits.toFixed(1)}`).join('\n') : cur.join('\n'));
}

/* ---------- mode switching & UI wiring ---------- */
function setMode(m, gen = true) {
  if (mode === 'keys' && m !== 'keys' && $('k-fmt').value === 'recovery' && +$('qty').value === 10) $('qty').value = 1;
  mode = m;
  if (m === 'wifi' && !qrOn) qrOn = true;
  document.querySelectorAll('.modes button').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === m));
  document.querySelectorAll('#panels .panel').forEach(p => p.hidden = p.dataset.mode !== m);
  syncVis();
  if (gen) generate();
}
window.__setMode = setMode;
function syncVis() {
  const pl = $('p-list').value; $('p-customrow').hidden = pl !== 'custom';
  $('p-sepc').hidden = $('p-sep').value !== '#c';
  const mk = $('m-kind').value; $('w-ownrow').hidden = $('w-style').value !== 'own'; ['story', 'sentence', 'personal', 'rhyme', 'acro'].forEach(k => $('m-' + k).hidden = mk !== k);
  const f = $('k-fmt').value; $('k-bitsrow').hidden = FIXED.has(f); $('k-prefrow').hidden = f !== 'api'; $('k-issrow').hidden = f !== 'totp'; $('k-note').textContent = KNOTE[f] || '';
  const us = $('u-style').value; $('u-emailrow').hidden = us !== 'plus'; $('u-domrow').hidden = us !== 'catch'; $('u-addyrow').hidden = us !== 'addy' && us !== 'fastmail';
  $('u-note').textContent = { plus: 'Gmail, Outlook, iCloud, Proton and Fastmail deliver you+anything@ to your inbox.', catch: 'Needs a domain set to catch all mail.', addy: 'Forwarded-alias services such as SimpleLogin, Firefox Relay and DuckDuckGo need their own API, which this offline page can\'t call; addy.io and Fastmail work without one.', fastmail: '' }[us] || '';
  $('q-customrow').hidden = !$('q-q').value.startsWith('Other');
  $('r-syset').readOnly = false;
}
document.querySelector('.modes').addEventListener('click', e => { const b = e.target.closest('button[data-mode]'); if (b) setMode(b.dataset.mode); });
document.querySelector('.modes').addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const bs = Array.from(document.querySelectorAll('.modes button')); const i = bs.findIndex(b => b.dataset.mode === mode);
  const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); setMode(n.dataset.mode);
});
// linked range + number inputs
[['r-len', 'r-lenn'], ['p-n', 'p-nn'], ['n-len', 'n-lenn'], ['pin-len', 'pin-lenn']].forEach(([r, n]) => {
  $(r).addEventListener('input', () => { $(n).value = $(r).value; if (r === 'r-len') $('r-target').value = ''; });
  $(n).addEventListener('input', () => { $(r).value = Math.min(+$(r).max, +$(n).value || 0); if (n === 'r-lenn') $('r-target').value = ''; });
});
$('r-sypre').addEventListener('change', () => { const v = $('r-sypre').value; if (v !== 'custom') $('r-syset').value = SYMP[v]; else $('r-syset').focus(); });
$('r-syset').addEventListener('input', () => { $('r-sypre').value = Object.keys(SYMP).find(k => SYMP[k] === $('r-syset').value) || 'custom'; });
$('k-fmt').addEventListener('change', () => { if ($('k-fmt').value === 'recovery' && num('qty', 1, 500, 1) === 1) $('qty').value = 10; else if ($('k-fmt').value !== 'recovery' && +$('qty').value === 10) $('qty').value = 1; });
$('m-sent').addEventListener('input', () => { if (suggested && suggested.s !== $('m-sent').value.trim()) suggested = null; });
$('m-suggest').addEventListener('click', () => { suggested = inventSentence(); $('m-sent').value = suggested.s; generate(); });
let dT; $('d-master').addEventListener('input', () => { clearTimeout(dT); dT = setTimeout(fingerprint, 250); });
let gT;
$('panels').addEventListener('input', e => { if (e.target.id === 'm-suggest') return; syncVis(); clearTimeout(gT); gT = setTimeout(generate, mode === 'master' ? 450 : 60); });
$('panels').addEventListener('change', () => { syncVis(); clearTimeout(gT); gT = setTimeout(generate, 30); });
$('panels').addEventListener('submit', e => e.preventDefault());
$('qty').addEventListener('input', () => { clearTimeout(gT); gT = setTimeout(generate, 150); });
$('regen').onclick = generate;
$('copy').onclick = copyAll;
$('hide').onclick = () => { hidden = !hidden; $('hide').textContent = hidden ? 'Show' : 'Hide'; $('hide').setAttribute('aria-pressed', hidden); render('', $('extra').innerHTML); renderHist(); };
$('colors').onclick = () => { colors = !colors; $('colors').setAttribute('aria-pressed', colors); $('pw').classList.toggle('plain', !colors); };
$('spellbtn').onclick = () => { spell = !spell; renderSpell(); };
$('qrbtn').onclick = () => { qrOn = !qrOn; renderQr(); };
$('list').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) copyText(cur[+b.dataset.i]); });
$('hist').addEventListener('click', e => { const b = e.target.closest('button[data-h]'); if (b) copyText(hist[+b.dataset.h].v); });
$('hclear').onclick = () => { hist = []; renderHist(); };
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === 'g' || e.key === 'G') { e.preventDefault(); generate(); }
  if (e.key === 'c' || e.key === 'C') { e.preventDefault(); copyAll(); }
});

/* ---------- presets ---------- */
function set(id, v) { const el = $(id); if (!el) return; if (el.type === 'checkbox') el.checked = !!v; else el.value = v; }
function setAll(o) { for (const k in o) set(k, o[k]); if (o['r-lenn'] != null) set('r-len', Math.min(128, o['r-lenn'])); if (o['p-nn'] != null) set('p-n', Math.min(20, o['p-nn'])); if (o['n-lenn'] != null) set('n-len', Math.min(64, o['n-lenn'])); if (o['pin-lenn'] != null) set('pin-len', Math.min(16, o['pin-lenn'])); }
const R0 = { 'r-target': '', 'r-up': 1, 'r-lo': 1, 'r-di': 1, 'r-sy': 1, 'r-sp': 0, 'r-ext': 0, 'r-emo': 0, 'r-sim': 0, 'r-amb': 0, 'r-exc': '', 'r-only': '', 'r-uniq': 0, 'r-nocons': 0, 'r-noseq': 0, 'r-startl': 0, 'r-edges': 0, 'r-easy': 0, 'r-upmin': 1, 'r-lomin': 1, 'r-dimin': 1, 'r-symin': 1, 'r-sypre': 'common', 'r-syset': SYMP.common };
const RP = {
  easysay: { 'r-di': 0, 'r-sy': 0, 'r-sim': 1, 'r-lenn': 20 }, easyread: { 'r-sim': 1, 'r-amb': 1 }, all: { 'r-sypre': 'all', 'r-syset': SYMP.all }, alnum: { 'r-sy': 0 }, legacy8: { 'r-sy': 0, 'r-lenn': 8 }
};
document.querySelectorAll('[data-rp]').forEach(b => b.onclick = () => { setAll({ ...R0, 'r-lenn': num('r-lenn', 1, 4096, 20), ...RP[b.dataset.rp] }); generate(); });
const P0 = { 'p-list': 'large', 'p-wmin': 1, 'p-wmax': 20, 'p-sep': '-', 'p-case': 'cap', 'p-dig': 1, 'p-digpos': 'end', 'p-sym': 0, 'p-pad': 0, 'p-leet': 0, 'p-rolls': '' };
const PP = {
  classic: { 'p-nn': 2, 'p-list': 'short', 'p-dig': 3, 'p-sym': 1, 'p-sep': '' }, four: { 'p-nn': 4 }, strong: { 'p-nn': 6, 'p-dig': 0 },
  xkpass: { 'p-nn': 3, 'p-case': 'rand', 'p-sep': '#s', 'p-dig': 2, 'p-digpos': 'start', 'p-pad': 1, 'p-padn': 2, 'p-wmin': 4, 'p-wmax': 8 }, master: { 'p-nn': 7, 'p-dig': 0 }
};
document.querySelectorAll('[data-pp]').forEach(b => b.onclick = () => { setAll({ ...P0, ...PP[b.dataset.pp] }); if (b.dataset.pp === 'xkpass') { set('p-dig', 2); } syncVis(); generate(); });
document.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { set('pt-pat', b.dataset.pt); generate(); });

const SITS = [
  ['Password manager master', 'The one you memorise. Long but typeable.', 'Passphrase · 7 words', 'passphrase', { ...P0, 'p-nn': 7, 'p-dig': 1 }],
  ['Online banking', 'Stored in a manager, never typed by hand.', 'Random · 24', 'random', { ...R0, 'r-lenn': 24 }],
  ['Main email account', 'The key to every reset link you own.', 'Random · 22', 'random', { ...R0, 'r-lenn': 22 }],
  ['Social media & shopping', 'Unique per site, saved in a manager.', 'Random · 16', 'random', { ...R0, 'r-lenn': 16 }],
  ['Strict work policy', 'Every class, starts with a letter, no look-alikes.', 'Random · 16', 'random', { ...R0, 'r-lenn': 16, 'r-startl': 1, 'r-sim': 1, 'r-edges': 1, 'r-noseq': 1, 'r-nocons': 1 }],
  ['Computer login', 'Typed daily: memorable and quick.', 'Passphrase · 5 words', 'passphrase', { ...P0, 'p-nn': 5, 'p-list': 'large' }],
  ['Home Wi-Fi', 'Easy to type on a phone or TV, still strong.', 'Wi-Fi key · 20', 'keys', { 'k-fmt': 'wpa20' }],
  ['Maximum Wi-Fi', 'Set once on the router, shared by QR code.', 'WPA key · 63', 'keys', { 'k-fmt': 'wpa' }],
  ['Guest Wi-Fi card', 'Written on a card for visitors to read.', 'Passphrase · 4 short words', 'passphrase', { ...P0, 'p-nn': 4, 'p-list': 'short', 'p-case': 'lower', 'p-dig': 2 }],
  ['Smart TV or game console', 'On-screen keyboard: no shifting.', 'Random · 16 lowercase', 'random', { ...R0, 'r-lenn': 16, 'r-up': 0, 'r-sy': 0, 'r-sim': 1, 'r-dimin': 2 }],
  ['Typing on a phone', 'No switching keyboards for symbols.', 'Random · 20', 'random', { ...R0, 'r-lenn': 20, 'r-up': 0, 'r-sy': 0, 'r-sim': 1 }],
  ['Read aloud on a call', 'Nothing to spell out or mishear.', 'Pronounceable · 18', 'pronounce', { 'n-lenn': 18, 'n-cap': 'none', 'n-dig': 2, 'n-sym': 0, 'n-hyph': 1, 'n-simple': 1 }],
  ['Child\'s account', 'A silly picture a kid can remember.', 'Story phrase', 'memorable', { 'm-kind': 'story', 'm-tpl': '0', 'm-sep': '', 'm-dig': 2, 'm-sym': 0, 'm-lower': 0 }],
  ['Shared family password', 'Everyone can remember and type it.', 'Story phrase', 'memorable', { 'm-kind': 'story', 'm-tpl': '5', 'm-sep': '-', 'm-dig': 0, 'm-sym': 1, 'm-lower': 0 }],
  ['Phone unlock PIN', 'Six digits, no patterns or dates.', 'PIN · 6', 'pin', { 'pin-lenn': 6, 'pin-common': 1, 'pin-seq': 1, 'pin-rep': 1, 'pin-date': 1, 'pin-kp': 1, 'pin-uniq': 0 }],
  ['Bank card PIN', 'Four digits that aren\'t on any top-PIN list.', 'PIN · 4', 'pin', { 'pin-lenn': 4, 'pin-common': 1, 'pin-seq': 1, 'pin-rep': 1, 'pin-date': 1, 'pin-kp': 1, 'pin-uniq': 0 }],
  ['Disk encryption or crypto wallet', 'Offline attacks with unlimited time.', 'Passphrase · 10 words', 'passphrase', { ...P0, 'p-nn': 10, 'p-dig': 0 }],
  ['SSH or GPG key passphrase', 'Protects a private key file if stolen.', 'Passphrase · 6 words', 'passphrase', { ...P0, 'p-nn': 6, 'p-dig': 0, 'p-sep': ' ', 'p-case': 'lower' }],
  ['Server or database root', 'Pasted into configs: no quotes or slashes.', 'Random · 40', 'random', { ...R0, 'r-lenn': 40, 'r-sypre': 'url', 'r-syset': SYMP.url }],
  ['Router admin page', 'Rarely used, always stored.', 'Random · 20', 'random', { ...R0, 'r-lenn': 20 }],
  ['API key', 'Prefixed so leaks are easy to detect.', 'API key · 256 bits', 'keys', { 'k-fmt': 'api', 'k-bits': '256' }],
  ['JWT signing secret', 'HS256 needs at least 256 bits.', 'Base64url · 256 bits', 'keys', { 'k-fmt': 'jwt', 'k-bits': '256' }],
  ['2FA backup codes', 'Ten one-time codes to print and lock away.', '10 recovery codes', 'keys', { 'k-fmt': 'recovery' }],
  ['Old system, 8 characters max', 'Legacy limits, letters and digits only.', 'Random · 8', 'random', { ...R0, 'r-lenn': 8, 'r-sy': 0 }],
  ['Site rejects symbols', 'Letters and digits only, made longer.', 'Random · 20', 'random', { ...R0, 'r-lenn': 20, 'r-sy': 0 }],
  ['Temporary handover password', 'Readable, to be changed on first login.', 'Random · 12', 'random', { ...R0, 'r-lenn': 12, 'r-sy': 0, 'r-sim': 1 }],
  ['Security question', 'A made-up answer nobody can look up.', 'Fake answer', 'security', { 'q-style': 'fake' }],
  ['Throwaway sign-up', 'An email alias you can filter or burn.', 'Plus alias', 'username', { 'u-style': 'plus' }],
  ['Gaming or forum handle', 'Anonymous and unlinked to your name.', 'Username', 'username', { 'u-style': 'adjnoun', 'u-sep': '', 'u-dig': 2, 'u-cap': 1 }],
  ['Crypto wallet seed phrase', '24 words with a valid BIP39 checksum.', 'Seed phrase · 24 words', 'seed', { 's-n': '24' }],
  ['SSH key for GitHub or a server', 'An Ed25519 key pair, ready to paste.', 'Key pair · Ed25519', 'keypair', { 'kp-alg': 'ed25519' }],
  ['Guest Wi-Fi with a QR code', 'Visitors scan instead of typing.', 'Wi-Fi · guest + QR', 'wifi', { 'w-style': 'guest', 'w-sec': 'WPA' }],
  ['Offline password card', 'For someone without a phone or manager.', 'Password card', 'card', { 'c-len': 10, 'c-sym': 1 }],
  ['Phone unlock pattern', 'When a PIN isn\'t an option.', 'Pattern · 8 dots', 'unlock', { 'ul-len': '8', 'ul-shape': 1, 'ul-corner': 1 }],
  ['Passphrase in German', 'Swap the word list for French, Spanish, Japanese and more.', 'Passphrase · 6 words', 'passphrase', { ...P0, 'p-nn': 6, 'p-list': 'de', 'p-dig': 0 }],
  ['Matching a picky site', 'Type the site: its published rules are applied.', 'Site rules', 'random', { ...R0 }]
];
$('sits').innerHTML = SITS.map((s, i) => `<button type="button" class="sit" data-s="${i}"><b>${esc(s[0])}</b><span>${esc(s[1])}</span><em>${esc(s[2])}</em></button>`).join('');
$('sits').addEventListener('click', e => {
  const b = e.target.closest('.sit'); if (!b) return; const s = SITS[+b.dataset.s];
  if (s[0] === 'Matching a picky site') setTimeout(() => $('r-site').focus(), 400);
  setAll(s[4]);
  if (s[3] === 'keys') $('qty').value = s[4]['k-fmt'] === 'recovery' ? 10 : 1; else $('qty').value = 1;
  setMode(s[3]); document.getElementById('generate').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  toast(s[0] + ' settings applied');
});

/* ---------- strength checker ---------- */
function checkPw() {
  const p = $('ck').value;
  const segs = document.querySelectorAll('#ckscore i');
  if (!p) { $('ckverdict').textContent = 'Waiting for a password'; $('cksub').textContent = ''; $('ckchecks').innerHTML = ''; $('ckcrack').innerHTML = ''; $('ckpat').textContent = 'Type a password to see how an attacker would break it into guessable pieces.'; $('ckfb').innerHTML = ''; segs.forEach(s => s.style.background = ''); return; }
  const a = Array.from(p);
  let lg, score, z = null;
  if (window.zxcvbn) { z = zxcvbn(p.slice(0, 200), $('ckuser').value.split(/[\s@._,-]+/).filter(w => w.length > 2)); lg = z.guesses_log10; score = z.score; }
  else { let pool = 0; if (/[a-z]/.test(p)) pool += 26; if (/[A-Z]/.test(p)) pool += 26; if (/\d/.test(p)) pool += 10; if (/[^a-zA-Z\d]/.test(p)) pool += 33; lg = a.length * Math.log10(pool || 1) - 0.3; score = lg < 3 ? 0 : lg < 6 ? 1 : lg < 8 ? 2 : lg < 10 ? 3 : 4; }
  const names = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'], cols = ['var(--bad)', 'var(--bad)', 'var(--ochre)', 'var(--blue)', 'var(--blue)'];
  segs.forEach((s, i) => s.style.background = i < Math.max(1, score) ? cols[score] : '');
  $('ckverdict').textContent = names[score];
  $('ckverdict').style.color = cols[score];
  $('cksub').innerHTML = `About 10<sup>${Math.round(lg)}</sup> guesses (≈${Math.round(lg * Math.log2(10))} bits)${z ? ` · zxcvbn score ${score}/4` : ' · rough estimate while the pattern checker loads'}`;
  const cr = +$('ckrate').value;
  $('ckcrack').innerHTML = RATES.map(([n, r]) => `<tr><td>${n}</td><td class="n">${fmtLogSec(lg - Math.log10(r))}</td></tr>`).join('') + (cr > 0 ? `<tr><td><b>Your attacker (${cr.toLocaleString()}/s)</b></td><td class="n"><b>${fmtLogSec(lg - Math.log10(cr))}</b></td></tr>` : '');
  const seqs = z ? z.sequence : [];
  const has = pt => seqs.some(m => m.pattern === pt);
  const common = seqs.some(m => m.pattern === 'dictionary' && m.rank < 10000 && m.dictionary_name === 'passwords');
  const types = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter(r => r.test(p)).length;
  const C = [
    [a.length >= 8, `At least 8 characters (NIST minimum) · has ${a.length}`],
    [a.length >= 15, 'At least 15 characters (NIST for password-only logins)'],
    [!common && !(breachRank(p) > 0), breachRank(p) > 0 ? `Found in breach data: #${breachRank(p).toLocaleString()} of the 100,000 most-leaked passwords` : breachRank(p) < 0 ? 'Not on common-password lists (breach list still loading)' : 'Not among the 100,000 most-leaked passwords'],
    [!has('repeat') && !/(.)\1\1/.test(p), 'No repeated runs like aaa or abcabc'],
    [!has('sequence'), 'No sequences like abc or 6789'],
    [!has('spatial'), 'No keyboard walks like qwerty or zxcvbn'],
    [!has('date') && !/(19|20)\d\d/.test(p), 'No dates or years'],
    [!seqs.some(m => m.pattern === 'dictionary' && m.l33t), 'No disguised words (p@ssw0rd)'],
    [types >= 3 || a.length >= 16, 'Mixes 3+ character types, or is long enough not to need to']
  ];
  if ($('ckuser').value && (seqs.some(m => m.dictionary_name === 'user_inputs') || $('ckuser').value.toLowerCase().split(/[\s@._,-]+/).some(w => w.length > 2 && p.toLowerCase().includes(w)))) C.push([false, 'Contains your own name, email or username']);
  $('ckchecks').innerHTML = C.map(([ok, t]) => `<li class="${ok ? '' : 'no'}">${esc(t)}</li>`).join('');
  if (z) {
    const nm = m => m.pattern === 'dictionary' ? (m.dictionary_name === 'passwords' ? `common password #${m.rank}` : m.dictionary_name.replace(/_/g, ' ') + ` word #${m.rank}`) + (m.l33t ? ', disguised' : '') + (m.reversed ? ', reversed' : '') : m.pattern === 'bruteforce' ? 'random-looking' : m.pattern === 'spatial' ? 'keyboard pattern' : m.pattern;
    $('ckpat').innerHTML = `<table><thead><tr><th>Piece</th><th>Seen as</th><th style="text-align:right">Guesses</th></tr></thead><tbody>${seqs.map(m => `<tr><td><code>${esc(m.token)}</code></td><td>${esc(nm(m))}</td><td class="n">10<sup>${Math.round(Math.log10(m.guesses || 1))}</sup></td></tr>`).join('')}</tbody></table>`;
    $('ckfb').innerHTML = [z.feedback.warning, ...z.feedback.suggestions].filter(Boolean).map(t => `<li>${esc(t)}</li>`).join('');
  }
}
$('ck').addEventListener('input', checkPw);
$('ckshow').onclick = () => { const s = $('ck').type === 'password'; $('ck').type = s ? 'text' : 'password'; $('ckshow').textContent = s ? 'Hide' : 'Show'; $('ckshow').setAttribute('aria-pressed', s); };

/* ---------- entropy calculator ---------- */
function ec() {
  const pv = $('ec-pool').value; if (pv !== 'c') $('ec-c').value = pv;
  const pool = Math.max(2, +$('ec-c').value || 2), len = Math.max(1, +$('ec-len').value || 1);
  const b = len * Math.log2(pool);
  $('ec-out').textContent = (b >= 1000 ? Math.round(b).toLocaleString() : b.toFixed(1)) + ' bits';
  $('ec-sub').innerHTML = `${label(b)[0]} · a cracking rig needs about ${fmtLogSec((b - 1) * Math.log10(2) - 12)}`;
  $('ec-tab').innerHTML = [['Digits', 10], ['Lowercase', 26], ['Letters + digits', 62], ['All printable', 94], ['EFF long words', 7776], ['Your pool', pool]].map(([n, p]) => `<tr><td>${n}</td><td class="n">${Math.ceil(80 / Math.log2(p))}</td><td class="n">${Math.ceil(128 / Math.log2(p))}</td></tr>`).join('');
}
['ec-pool', 'ec-c', 'ec-len'].forEach(id => $(id).addEventListener('input', () => { if (id === 'ec-c') $('ec-pool').value = 'c'; ec(); }));

/* ---------- hash & encode ---------- */
function md5(str) {
  const b = enc(str), n = ((b.length + 8 >> 6) + 1) * 16, w = new Uint32Array(n);
  for (let i = 0; i < b.length; i++) w[i >> 2] |= b[i] << (i % 4 * 8);
  w[b.length >> 2] |= 0x80 << (b.length % 4 * 8); w[n - 2] = b.length * 8; w[n - 1] = Math.floor(b.length / 536870912);
  const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0);
  const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  let [a0, b0, c0, d0] = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
  for (let o = 0; o < n; o += 16) {
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; } else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; } else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; } else { F = C ^ (B | ~D); g = 7 * i % 16; }
      F = (F + A + K[i] + w[o + g]) >>> 0; A = D; D = C; C = B;
      const s = S[(i >> 4) * 4 + i % 4]; B = (B + ((F << s) | (F >>> (32 - s)))) >>> 0;
    }
    a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
  }
  return [a0, b0, c0, d0].map(x => Array.from({ length: 4 }, (_, i) => ((x >>> (i * 8)) & 255).toString(16).padStart(2, '0')).join('')).join('');
}
let heT;
async function he() {
  const t = $('he-in').value;
  if (!t) { $('he-out').innerHTML = '<span class="mut" style="grid-column:1/-1">Type or paste text above.</span>'; return; }
  const out = [['MD5', md5(t)]];
  for (const h of ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']) out.push([h, hex(new Uint8Array(await crypto.subtle.digest(h, enc(t))))]);
  out.push(['Base64', b64(enc(t))], ['Hex', hex(enc(t))], ['URL', encodeURIComponent(t)]);
  $('he-out').innerHTML = out.map(([k, v], i) => `<span>${k}</span><code>${esc(v)}</code><button type="button" data-c="${i}">Copy</button>`).join('');
  $('he-out').onclick = e => { const b = e.target.closest('button[data-c]'); if (b) copyText(out[+b.dataset.c][1]); };
}
$('he-in').addEventListener('input', () => { clearTimeout(heT); heT = setTimeout(he, 120); });
$('he-use').onclick = () => { $('he-in').value = cur[0] || ''; he(); };

/* ---------- practice ---------- */
let streak = 0;
$('pr-in').addEventListener('input', () => { const target = cur[0] || ''; if (target && $('pr-in').value === target) { streak++; $('pr-in').value = ''; $('pr-out').textContent = `Correct, ${streak} in a row. Three in a row and it's starting to stick.`; } });
$('pr-in').addEventListener('keydown', e => { if (e.key !== 'Enter') return; const t = Array.from(cur[0] || ''), g = Array.from($('pr-in').value); let ok = 0; while (ok < t.length && g[ok] === t[ok]) ok++; streak = 0; $('pr-out').textContent = `Not quite: the first ${ok} of ${t.length} characters were right. Try again.`; $('pr-in').value = ''; });
$('pr-hide').onclick = () => { $('hide').click(); $('pr-hide').setAttribute('aria-pressed', hidden); $('pr-hide').textContent = hidden ? 'Show the password again' : 'Hide password while I practise'; };

/* ---------- remember settings (never secrets) ---------- */
const NOSAVE = new Set(['d-master', 'ck', 'pr-in', 'p-rolls', 'm-sent', 'm-words', 'he-in', 'p-custom', 'q-custom', 'w-own', 's-check', 'r-site', 'pre-name', 'pre-sel', 'ckuser', 'ckrate']);
function save() {
  try { const o = { mode }; document.querySelectorAll('#panels input, #panels select, #autoclr').forEach(el => { if (!el.id || NOSAVE.has(el.id)) return; o[el.id] = el.type === 'checkbox' ? el.checked : el.value; }); localStorage.setItem('keysmith-v1', JSON.stringify(o)); } catch (e) { }
}
function load() {
  try { const o = JSON.parse(localStorage.getItem('keysmith-v1') || 'null'); if (!o) return 'random'; for (const k in o) if (k !== 'mode' && !NOSAVE.has(k)) set(k, o[k]); return MODES.hasOwnProperty(o.mode) || o.mode === 'master' ? o.mode : 'random'; } catch (e) { return 'random'; }
}

/* ================= EXTENSIONS ================= */

/* ---------- shared helpers ---------- */
const SCRIPTS = { greek: 'αβγδεζηθικλμνξοπρστυφχψωΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ', cyr: 'абвгдеёжзийклмнопрстуфхцчшщъыьэюяАБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЭЮЯ', hira: 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん', kata: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン', hebrew: 'אבגדהוזחטיכלמנסעפצקרשת', deva: 'अआइईउऊएऐओऔकखगघचछजझटठडढणतथदधनपफबभमयरलवशसह' };
const LAYOUT_OK = new Set(Array.from('bcdefghijklnoprstuvx').flatMap(c => [c, c.toUpperCase()]));
const RUDE = 'kcuf tihs tnuc kcid kcoc ssip tawt tuls erohw hctib dratsab knaw ggin gaf nrop xes lana stit boob sinep anigav epar izan'.split(' ').map(w => Array.from(w).reverse().join(''));
const CLEAN = new Set(['random', 'pronounce', 'username', 'pattern']);
function rude(v) { const n = String(v).toLowerCase().replace(/[0@4]/g, m => ({ '0': 'o', '@': 'a', '4': 'a' }[m])).replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[5$]/g, 's').replace(/7/g, 't'); return RUDE.some(w => n.includes(w)); }
function shannon(a) { const c = {}; a.forEach(x => c[x] = (c[x] || 0) + 1); return Object.values(c).reduce((s, k) => { const p = k / a.length; return s - p * Math.log2(p); }, 0); }
const FLAV = {
  jp: [['k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w', 'g', 'z', 'd', 'b', 'p', 'sh', 'ch', 'ts', ''], ['a', 'i', 'u', 'e', 'o'], ['', '', '', 'n']],
  it: [['b', 'c', 'd', 'f', 'g', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'z', 'br', 'tr', 'gr', 'st', 'll', 'tt', 'ss', 'cc', 'gn'], ['a', 'e', 'i', 'o', 'u', 'ia', 'io'], ['']],
  hw: [['h', 'k', 'l', 'm', 'n', 'p', 'w', ''], ['a', 'e', 'i', 'o', 'u', 'ai', 'ao', 'au', 'ei', 'ou'], ['']],
  fn: [['th', 'dr', 'gl', 'el', 'ar', 'mor', 'fal', 'gal', 'r', 'l', 'n', 's', 'v', 'kh', 'z'], ['a', 'e', 'i', 'o', 'ae', 'ia', 'ui', 'au'], ['', 'n', 'l', 'r', 'th', 'nd', 'dor', 'iel', 'wen']],
  sl: [['b', 'v', 'g', 'd', 'zh', 'z', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'ch', 'sh', 'zd', 'pr', 'kr', 'sv', 'dr', 'gr'], ['a', 'e', 'i', 'o', 'u', 'ya', 'yo', 'ye'], ['', 'v', 'n', 'k', 'sk', 'sl', 'r']]
};
function diceK(kind) { if (kind === 'large') return 5; if (kind === 'short') return 4; const L = window.LANG_LISTS && LANG_LISTS[kind]; return L && L.d ? L.d : 0; }
let _byL = null;
function byLetter() { if (_byL) return _byL; _byL = {}; EFF_L.filter(w => w.length <= 8 && !w.includes('-')).forEach(w => (_byL[w[0]] = _byL[w[0]] || []).push(w)); return _byL; }
const cat = (...a) => { const n = a.reduce((s, x) => s + x.length, 0), o = new Uint8Array(n); let i = 0; a.forEach(x => { o.set(x, i); i += x.length; }); return o; };
const u32be = n => new Uint8Array([n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255]);
const sstr = b => cat(u32be(b.length), b);
const b64big = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
const b64u = b => b64big(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const sha256 = async b => new Uint8Array(await crypto.subtle.digest('SHA-256', b));

/* ---------- downloads (via the page capability) ---------- */
let DLS = null;
(async () => { try { if (window.hostAI && hostAI.use) DLS = await hostAI.use('downloads'); } catch (e) { DLS = null; } })();
async function saveFile(name, data, fallbackText) {
  if (!DLS) { if (fallbackText != null) { copyText(fallbackText); toast('Saving files isn\'t available here, so it was copied instead'); } else toast('Saving files isn\'t available in this view'); return false; }
  try { await DLS.save({ filename: name, data }); toast('Saved ' + name); return true; }
  catch (e) { const c = e && e.code; if (c === 'declined') return false; if (c === 'rate_limited') toast('Another save is still open; try again in a moment'); else if (fallbackText != null) { copyText(fallbackText); toast('Couldn\'t save here, so it was copied instead'); } else toast('Couldn\'t save the file here'); return false; }
}
const canvasBlob = c => new Promise(r => c.toBlob(r, 'image/png'));

/* ---------- UNLOCK PATTERN ---------- */
const ulPos = i => [Math.floor((i - 1) / 3), (i - 1) % 3];
function ulMid(a, b) { const [ra, ca] = ulPos(a), [rb, cb] = ulPos(b); if ((ra + rb) % 2 || (ca + cb) % 2) return 0; const m = (ra + rb) / 2 * 3 + (ca + cb) / 2 + 1; return m === a || m === b ? 0 : m; }
const ulCache = {};
function ulAll(n) {
  if (ulCache[n]) return ulCache[n];
  const out = [], path = [], used = new Array(10).fill(false);
  (function dfs() {
    if (path.length === n) { out.push(path.join('')); return; }
    for (let d = 1; d <= 9; d++) { if (used[d]) continue; if (path.length) { const m = ulMid(path[path.length - 1], d); if (m && !used[m]) continue; } used[d] = true; path.push(d); dfs(); path.pop(); used[d] = false; }
  })();
  return ulCache[n] = out;
}
const UL_SYM = [p => p, p => 10 - p, p => { const [r, c] = ulPos(p); return r * 3 + (2 - c) + 1; }, p => { const [r, c] = ulPos(p); return (2 - r) * 3 + c + 1; }, p => { const [r, c] = ulPos(p); return c * 3 + r + 1; }, p => { const [r, c] = ulPos(p); return (2 - c) * 3 + (2 - r) + 1; }, p => { const [r, c] = ulPos(p); return c * 3 + (2 - r) + 1; }, p => { const [r, c] = ulPos(p); return (2 - c) * 3 + r + 1; }];
const UL_COMMON = new Set(['14789', '1235789', '7415963', '3214789', '1478963', '321456987', '12369874', '7415369', '1236987', '123698745', '147852369', '123654789', '1478', '1236', '1235', '12357', '14753', '2589', '1593', '15963', '75369', '159', '1258', '12589'].flatMap(b => UL_SYM.flatMap(f => { const t = Array.from(b, d => f(+d)).join(''); return [t, Array.from(t).reverse().join('')]; })));
const UL_COMMON_A = Array.from(UL_COMMON);
function segX(a, b, c, d) { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; }
function ulOk(p) {
  const a = Array.from(p, Number);
  if (on('ul-shape') && UL_COMMON_A.some(c => c.length >= p.length - 1 && p.startsWith(c))) return false;
  if (on('ul-corner') && a[0] === 1) return false;
  if (on('ul-knight') && !a.some((d, i) => { if (!i) return false; const [r1, c1] = ulPos(a[i - 1]), [r2, c2] = ulPos(d); const dr = Math.abs(r1 - r2), dc = Math.abs(c1 - c2); return dr + dc === 3 && dr && dc; })) return false;
  if (on('ul-cross')) { let x = false; for (let i = 1; i < a.length && !x; i++) for (let j = i + 2; j < a.length && !x; j++) if (segX(ulPos(a[i - 1]), ulPos(a[i]), ulPos(a[j - 1]), ulPos(a[j]))) x = true; if (!x) return false; }
  return true;
}
function ulSvg(p) {
  const a = Array.from(p, Number), xy = d => { const [r, c] = ulPos(d); return [30 + c * 60, 30 + r * 60]; };
  const pts = a.map(xy).map(q => q.join(',')).join(' ');
  return `<svg class="ul" viewBox="0 0 180 180" role="img" aria-label="Unlock pattern ${a.join(' then ')}"><rect x="1" y="1" width="178" height="178" rx="18" fill="var(--soft)" stroke="var(--line)"/>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => { const [x, y] = xy(d); return `<circle cx="${x}" cy="${y}" r="7" fill="var(--mut)" opacity=".45"/>`; }).join('')}<polyline points="${pts}" fill="none" stroke="var(--blue)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>${a.map((d, i) => { const [x, y] = xy(d); return `<circle cx="${x}" cy="${y}" r="${i ? 9 : 13}" fill="${i ? 'var(--blue)' : 'var(--rose)'}"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" fill="#fff" font-family="Inter,sans-serif">${i + 1}</text>`; }).join('')}</svg>`;
}
const ulBitsCache = {};
function genUnlock() {
  const n = +$('ul-len').value, all = ulAll(n);
  const key = n + ['ul-shape', 'ul-corner', 'ul-knight', 'ul-cross'].map(on).join('');
  if (ulBitsCache[key] == null) { let ok = 0; const T = Math.min(all.length, 4000); for (let i = 0; i < T; i++) if (ulOk(all[rnd(all.length)])) ok++; ulBitsCache[key] = Math.log2(all.length * Math.max(ok, 1) / T); }
  for (let t = 0; t < 5000; t++) { const p = all[rnd(all.length)]; if (ulOk(p)) return { v: Array.from(p).join('-'), bits: ulBitsCache[key], extra: `<div class="ulwrap">${ulSvg(p)}<span>Start at the pink dot and swipe through the dots in order. ${all.length.toLocaleString()} valid ${n}-dot patterns exist; the filters keep about ${Math.round(2 ** ulBitsCache[key]).toLocaleString()}.</span></div>` }; }
  throw 'No pattern of this length passes every filter. Turn one off.';
}

/* ---------- WI-FI ---------- */
const wifiEsc = s => s.replace(/([\\;,:"])/g, '\\$1');
function genWifi() {
  const ssid = $('w-ssid').value, sec = $('w-sec').value, st = $('w-style').value;
  if (!ssid) throw 'Type the network name (SSID).';
  let pw = '', bits = 0;
  if (sec === 'WEP') { pw = hex(bytes(13)); bits = 104; }
  else if (sec === 'WPA') {
    if (st === 'rand20') { const set = Array.from(LO + DI).filter(c => !SIMILAR.has(c)); pw = fromSet(set, 20); bits = 20 * Math.log2(set.length); }
    else if (st === 'rand63') { const set = Array.from(PT.x).filter(c => !'"\'\\`'.includes(c)); pw = fromSet(set, 63); bits = 63 * Math.log2(set.length); }
    else if (st === 'phrase') { pw = Array.from({ length: 5 }, () => pick(EFF_S)).join('-'); bits = 5 * L2(EFF_S); }
    else if (st === 'guest') { pw = Array.from({ length: 4 }, () => pick(EFF_S)).join('-') + fromSet(DI, 2); bits = 4 * L2(EFF_S) + 2 * LOG2_10; }
    else { pw = $('w-own').value; if (pw.length < 8 || pw.length > 63) throw 'WPA passwords must be 8 to 63 characters.'; bits = window.zxcvbn ? zxcvbn(pw).guesses_log10 * Math.log2(10) : pw.length * 4; }
  }
  const qr = `WIFI:T:${sec};S:${wifiEsc(ssid)};${sec !== 'nopass' ? 'P:' + wifiEsc(pw) + ';' : ''}${on('w-hidden') ? 'H:true;' : ''};`;
  return { v: pw, bits, qr, single: true, extra: sec === 'WEP' ? 'WEP can be cracked in minutes whatever the key. Use it only for devices that support nothing else.' : sec === 'nopass' ? 'Open network: anyone nearby can join and read unencrypted traffic.' : `The QR code joins <b>${esc(ssid)}</b> directly. Print it with the Wi-Fi card button.` };
}
async function wifiCard() {
  const ssid = $('w-ssid').value, pw = cur[0] || '', W = 1200, H = 700, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d0d0da'; g.lineWidth = 4; g.strokeRect(20, 20, W - 40, H - 40);
  g.fillStyle = '#14110f'; g.font = '600 64px Spectral, Georgia, serif'; g.fillText('Wi-Fi', 70, 130);
  g.font = '28px Inter, sans-serif'; g.fillStyle = '#5d5a66'; g.fillText('Network', 70, 220); g.fillText('Password', 70, 360);
  g.fillStyle = '#14110f'; g.font = '600 40px Inter, sans-serif'; g.fillText(ssid.slice(0, 26), 70, 270);
  g.font = '36px "JetBrains Mono", monospace'; const lines = (pw || 'none').match(/.{1,22}/g) || []; lines.slice(0, 4).forEach((l, i) => g.fillText(l, 70, 415 + i * 48));
  g.font = '24px Inter, sans-serif'; g.fillStyle = '#5d5a66'; g.fillText('Scan with your phone camera to join', 700, 640);
  try { if (qrcode.stringToBytesFuncs) qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; const q = qrcode(0, 'M'); q.addData(curQr || pw, 'Byte'); q.make(); const n = q.getModuleCount(), sz = 440, cs = sz / n; g.fillStyle = '#000'; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(700 + k * cs, 150 + r * cs, Math.ceil(cs), Math.ceil(cs)); } catch (e) { }
  saveFile('wifi-card.png', await canvasBlob(c));
}

/* ---------- SSH & KEY PAIRS ---------- */
let kpLast = null;
async function genKeypair() {
  const alg = $('kp-alg').value, comment = $('kp-comment').value.trim();
  let params;
  if (alg === 'ed25519') params = { name: 'Ed25519' };
  else if (alg[0] === 'p') params = { name: 'ECDSA', namedCurve: alg === 'p256' ? 'P-256' : 'P-384' };
  else params = { name: 'RSASSA-PKCS1-v1_5', modulusLength: +alg.slice(3), publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' };
  let kp;
  try { kp = await crypto.subtle.generateKey(params, true, ['sign', 'verify']); }
  catch (e) { throw alg === 'ed25519' ? 'This browser can\'t make Ed25519 keys yet. Choose ECDSA P-256 or RSA, or update the browser.' : 'This browser couldn\'t generate that key.'; }
  const pkcs8 = new Uint8Array(await crypto.subtle.exportKey('pkcs8', kp.privateKey));
  const spki = new Uint8Array(await crypto.subtle.exportKey('spki', kp.publicKey));
  let type, blob, raw;
  if (alg === 'ed25519') { raw = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey)); type = 'ssh-ed25519'; blob = cat(sstr(enc(type)), sstr(raw)); }
  else if (alg[0] === 'p') { raw = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey)); const cv = alg === 'p256' ? 'nistp256' : 'nistp384'; type = 'ecdsa-sha2-' + cv; blob = cat(sstr(enc(type)), sstr(enc(cv)), sstr(raw)); }
  else { const j = await crypto.subtle.exportKey('jwk', kp.publicKey); const mp = b => b[0] & 128 ? cat(new Uint8Array([0]), b) : b; type = 'ssh-rsa'; blob = cat(sstr(enc(type)), sstr(mp(unb64u(j.e))), sstr(mp(unb64u(j.n)))); }
  const pub = `${type} ${b64big(blob)}${comment ? ' ' + comment : ''}`;
  const fp = 'SHA256:' + b64big(await sha256(blob)).replace(/=+$/, '');
  const pem = (label, b) => `-----BEGIN ${label}-----\n${b64big(b).match(/.{1,64}/g).join('\n')}\n-----END ${label}-----\n`;
  let priv;
  if (alg === 'ed25519') {
    const seed = pkcs8.slice(-32), chk = bytes(4);
    let body = cat(chk, chk, sstr(enc(type)), sstr(raw), sstr(cat(seed, raw)), sstr(enc(comment)));
    const padn = (8 - body.length % 8) % 8; body = cat(body, Uint8Array.from({ length: padn }, (_, i) => i + 1));
    const all = cat(enc('openssh-key-v1\0'), sstr(enc('none')), sstr(enc('none')), sstr(new Uint8Array(0)), u32be(1), sstr(blob), sstr(body));
    priv = `-----BEGIN OPENSSH PRIVATE KEY-----\n${b64big(all).match(/.{1,70}/g).join('\n')}\n-----END OPENSSH PRIVATE KEY-----\n`;
  } else priv = pem('PRIVATE KEY', pkcs8);
  const base = alg === 'ed25519' ? 'id_ed25519' : alg[0] === 'p' ? 'id_ecdsa' : 'id_rsa';
  kpLast = { priv, pub, spkiPem: pem('PUBLIC KEY', spki), base };
  const bits = { ed25519: 128, p256: 128, p384: 192, rsa2048: 112, rsa3072: 128, rsa4096: 152 }[alg];
  return { v: fp, bits, single: true, copy: pub, file: [base + '.pub.txt', pub + '\n'],
    extra: `<div class="kpo"><p>Fingerprint above. <b>Copy</b> copies the public key.</p><h4>Public key (share this)</h4><pre class="key">${esc(pub)}</pre><div class="presets"><button type="button" data-kp="cpub">Copy public key</button><button type="button" data-kp="dpub">Download ${base}.pub</button><button type="button" data-kp="dspki">Download PEM public key</button></div><h4>Private key (keep secret)</h4><pre class="key" id="kppriv">${hidden ? 'Hidden' : esc(priv)}</pre><div class="presets"><button type="button" data-kp="cpriv">Copy private key</button><button type="button" data-kp="dpriv">Download ${base}</button></div><p class="note">Strength shown is the algorithm's security level, not a password's.</p></div>` };
}

/* ---------- SEED PHRASE (BIP39) ---------- */
function bitsOf(b) { return Array.from(b, x => x.toString(2).padStart(8, '0')).join(''); }
async function genSeed() {
  if (!window.BIP39) throw 'Loading the BIP39 word lists… one moment.';
  const n = +$('s-n').value, ent = n * 32 / 3, lang = $('s-lang').value || 'english', L = BIP39[lang].w;
  const e = bytes(ent / 8), h = await sha256(e);
  const bs = bitsOf(e) + bitsOf(h).slice(0, ent / 32);
  const ws = []; for (let i = 0; i < n; i++) ws.push(L[parseInt(bs.slice(i * 11, i * 11 + 11), 2)]);
  return { v: ws.join(lang === 'japanese' ? '　' : ' '), bits: ent, single: true,
    extra: `<div class="seedgrid">${ws.map((w, i) => `<span><i>${i + 1}</i>${hidden ? '•••' : esc(w)}</span>`).join('')}</div><p class="note">Entropy: <code>${hidden ? 'hidden' : hex(e)}</code> · checksum ${ent / 32} bits. Write the words in order; the first four letters of each English word are enough to identify it.</p>` };
}
async function checkSeed() {
  if (!window.BIP39) { $('s-checkout').textContent = 'Loading word lists…'; return; }
  const t = $('s-check').value.normalize('NFKD').trim(), out = $('s-checkout');
  if (!t) { out.textContent = ''; return; }
  const ws = t.split(/[\s　]+/);
  if (![12, 15, 18, 21, 24].includes(ws.length)) { out.textContent = `${ws.length} words: a BIP39 phrase has 12, 15, 18, 21 or 24.`; return; }
  for (const k in BIP39) {
    const L = BIP39[k].w.map(w => w.normalize('NFKD')); const idx = ws.map(w => L.indexOf(w));
    if (idx.some(i => i < 0)) continue;
    const bs = idx.map(i => i.toString(2).padStart(11, '0')).join(''), ent = ws.length * 32 / 3;
    const eb = Uint8Array.from(bs.slice(0, ent).match(/.{8}/g), b => parseInt(b, 2));
    const ok = bitsOf(await sha256(eb)).slice(0, ent / 32) === bs.slice(ent);
    out.innerHTML = ok ? `Valid ${ws.length}-word ${esc(BIP39[k].n)} phrase: the checksum matches.` : `<span style="color:var(--bad)">All words are in the ${esc(BIP39[k].n)} list, but the checksum fails: a word is wrong or out of order.</span>`;
    return;
  }
  const L = BIP39.english.w, bad = ws.filter(w => !L.includes(w));
  out.innerHTML = `<span style="color:var(--bad)">Not a valid phrase. Unknown word${bad.length > 1 ? 's' : ''}: ${bad.slice(0, 5).map(esc).join(', ')}</span>`;
}

/* ---------- PASSWORD CARD ---------- */
const CARD_HEAD = Array.from('■□▲△○●★☂☀☁☹☺♠♣♥♦♫€¥£$!?¡¿⊙◐◩◆');
const CARD_ROWS = [['#ffffff', 'white'], ['#d9d9d9', 'grey'], ['#ffb3b3', 'red'], ['#b3e6b3', 'green'], ['#fff2a8', 'yellow'], ['#b3d1ff', 'blue'], ['#f0b3ff', 'magenta'], ['#b3f0f0', 'cyan']];
let cardLast = null;
async function cardStream(seed) {
  const out = []; for (let i = 0; i < 24; i++) out.push(...await sha256(enc(`keysmith-card:${seed}:${i}`)));
  let p = 0; return n => { const lim = Math.floor(256 / n) * n; for (;;) { if (p >= out.length) p = 0; const b = out[p++]; if (b < lim) return b % n; } };
}
async function genCard() {
  if (!$('c-seed').value.trim()) $('c-seed').value = hex(bytes(8));
  const seed = $('c-seed').value.trim(), r = await cardStream(seed);
  const head = shuffle(CARD_HEAD.slice(), r);
  const alnum = Array.from(UP + LO + DI).filter(c => !SIMILAR.has(c)), symc = Array.from('@#$%&*+=?!');
  const set = on('c-sym') ? alnum.concat(symc) : alnum;
  const grid = CARD_ROWS.map((_, ri) => Array.from({ length: 29 }, () => { const s = on('c-digits') && ri >= 4 ? Array.from(DI) : set; return s[r(s.length)]; }));
  cardLast = { head, grid, seed };
  const len = num('c-len', 4, 24, 10), row = rnd(4), col = rnd(29 - len + 1);
  const ex = grid[row].slice(col, col + len).join('');
  const table = `<div class="pcard scroll"><table><tr><td></td>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${grid.map((g, i) => `<tr style="background:${CARD_ROWS[i][0]}"><th>${i + 1}</th>${g.map((c, j) => `<td class="${i === row && j >= col && j < col + len ? 'hl' : ''}">${hidden ? '•' : esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  return { v: ex, bits: len * Math.log2(set.length), single: true, extra: `${table}<p class="note">Example: start under <b>${esc(head[col])}</b> in the ${CARD_ROWS[row][1]} row and read ${len} to the right. Pick your own symbol, colour and direction (right, left, down, diagonal) and remember only that. Someone holding the card would still need to find your start: ${29 * 8 * 4} positions × directions.</p>` };
}
function cardSvg() {
  if (!cardLast) return '';
  const cw = 30, ch = 34, W = cw * 30 + 20, H = ch * 9 + 50;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/><g font-family="JetBrains Mono, monospace" font-size="18" text-anchor="middle">`;
  cardLast.head.forEach((h, j) => s += `<text x="${10 + cw * (j + 1) + cw / 2}" y="${10 + ch * 0.7}">${esc(h)}</text>`);
  cardLast.grid.forEach((g, i) => { const y = 10 + ch * (i + 1); s += `<rect x="10" y="${y}" width="${cw * 30}" height="${ch}" fill="${CARD_ROWS[i][0]}"/><text x="${10 + cw / 2}" y="${y + ch * 0.7}" fill="#555">${i + 1}</text>`; g.forEach((c, j) => s += `<text x="${10 + cw * (j + 1) + cw / 2}" y="${y + ch * 0.7}">${esc(c)}</text>`); });
  s += `</g><text x="10" y="${H - 14}" font-family="Inter, sans-serif" font-size="13" fill="#666">Keysmith password card · number ${esc(cardLast.seed)}</text></svg>`;
  return s;
}
async function svgToPng(svg, scale = 2) {
  const img = new Image(), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
  const c = document.createElement('canvas'); c.width = img.width * scale; c.height = img.height * scale;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
  return canvasBlob(c);
}

MODES.unlock = genUnlock; MODES.wifi = genWifi; MODES.keypair = genKeypair; MODES.seed = genSeed; MODES.card = genCard;

/* ---------- SITE RULES ---------- */
function parseClasses(v) {
  const named = new Set(); let custom = '';
  const re = /\[([^\]]*(?:\][^\]]*)?)\]|([a-z-]+)/gi; let m;
  const raw = v.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  while ((m = re.exec(raw))) { if (m[1] != null) custom += m[1]; else named.add(m[2].toLowerCase()); }
  return { named, custom };
}
function parseRules(t) {
  const o = { min: 0, max: 0, req: [], allow: [], maxcons: 0 };
  t.split(';').forEach(part => { const m = part.match(/^\s*([a-z-]+)\s*:\s*(.*)$/i); if (!m) return; const k = m[1].toLowerCase(), v = m[2].trim(); if (k === 'minlength') o.min = +v || 0; else if (k === 'maxlength') o.max = +v || 0; else if (k === 'max-consecutive') o.maxcons = +v || 0; else if (k === 'required' || k === 'allowed') (k === 'required' ? o.req : o.allow).push(parseClasses(v)); });
  return o;
}
function applyRules(o, label) {
  const groups = o.req.concat(o.allow);
  const has = c => !groups.length || groups.some(g => g.named.has(c) || g.named.has('ascii-printable') || g.named.has('unicode'));
  const custom = groups.map(g => g.custom).join('').replace(/[A-Za-z0-9]/g, '');
  const special = groups.some(g => g.named.has('special') || g.named.has('ascii-printable') || g.named.has('unicode')) || !groups.length;
  const sy = chars((special ? SYM_ALL : '') + custom).filter(c => c !== ' ').join('');
  const len = o.max ? Math.min(o.max, Math.max(o.min, 20)) : Math.max(o.min, 20);
  const S = { ...R0, 'r-lenn': len, 'r-up': has('upper'), 'r-lo': has('lower'), 'r-di': has('digit'), 'r-sy': !!sy, 'r-upmin': 0, 'r-lomin': 0, 'r-dimin': 0, 'r-symin': 0, 'r-sypre': 'custom', 'r-syset': sy || SYMP.common, 'r-maxcons': o.maxcons || 0 };
  o.req.forEach(g => { const n = Array.from(g.named); const first = n.find(x => ['upper', 'lower', 'digit', 'special'].includes(x)); const id = { upper: 'r-upmin', lower: 'r-lomin', digit: 'r-dimin', special: 'r-symin' }[first]; if (id) S[id] = 1; else if (g.custom) S['r-symin'] = 1; });
  setAll(S); setMode('random');
  $('r-sitestat').innerHTML = `Applied ${esc(label)}: <code>${esc(o.raw)}</code> → length ${len}${o.max ? ` (site maximum ${o.max})` : ''}.`;
}
function siteLookup() {
  const t = $('r-site').value.trim(); if (!t) return;
  if (t.includes(':')) { const o = parseRules(t); o.raw = t; return applyRules(o, 'your rules'); }
  let d = t.toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '');
  const R = window.SITE_RULES || {}; let key = d;
  while (key && !R[key]) { const i = key.indexOf('.'); if (i < 0) { key = ''; break; } key = key.slice(i + 1); if (!key.includes('.')) { key = ''; break; } }
  if (key) { const o = parseRules(R[key]); o.raw = R[key]; return applyRules(o, key); }
  setAll({ ...R0, 'r-lenn': 20 }); setMode('random');
  $('r-sitestat').innerHTML = `No published rules for ${esc(d)}, so strong defaults are set: 20 characters, every type. If the site refuses it, paste its rules in the <code>passwordrules</code> format.`;
}
$('r-siteapply').onclick = siteLookup;
$('r-site').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); siteLookup(); } });
$('r-site').addEventListener('change', () => { if (window.SITE_RULES && SITE_RULES[$('r-site').value.trim().toLowerCase()]) siteLookup(); });
const fillSites = () => { if (window.SITE_RULES) $('r-sites').innerHTML = Object.keys(SITE_RULES).sort().map(k => `<option value="${esc(k)}">`).join(''); };
fillSites(); window.addEventListener('ks-rules', fillSites);

/* ---------- POLICIES ---------- */
const POL = [
  ['NIST SP 800-63B, password only', '15+ characters', (l) => l >= 15],
  ['NIST SP 800-63B, with MFA', '8+ characters', (l) => l >= 8],
  ['PCI DSS 4.0', '12+, letters and digits', (l, t) => l >= 12 && (t.u || t.l) && t.d],
  ['OWASP ASVS', '12+ characters', (l) => l >= 12],
  ['CIS Benchmarks (Windows)', '14+ characters', (l) => l >= 14],
  ['Microsoft Entra ID', '8–256, 3 of 4 types', (l, t) => l >= 8 && l <= 256 && t.n4 >= 3],
  ['Active Directory complexity', '7+, 3 of 5 types', (l, t) => l >= 7 && t.n5 >= 3],
  ['AWS IAM default', '8–128, 3 of 4 types', (l, t) => l >= 8 && l <= 128 && t.n4 >= 3],
  ['Apple Account', '8+, upper, lower, digit', (l, t) => l >= 8 && t.u && t.l && t.d],
  ['Microsoft account', '8+, 2 of 4 types', (l, t) => l >= 8 && t.n4 >= 2],
  ['Google Account', '8+ characters', (l) => l >= 8],
  ['Legacy 8–16, letters & digits only', 'max 16, no symbols', (l, t) => l >= 8 && l <= 16 && !t.s && !t.x]
];
function renderPol() {
  const p = cur.length === 1 ? cur[0] : '';
  if (!p) { $('pol').innerHTML = '<tr><td colspan="3" class="mut">Generate a single password to check it.</td></tr>'; return; }
  const a = Array.from(p), t = { u: /[A-Z]/.test(p), l: /[a-z]/.test(p), d: /\d/.test(p), s: a.some(c => cls(c) === 's' || c === ' '), x: a.some(c => cls(c) === 'x') };
  t.n4 = [t.u, t.l, t.d, t.s].filter(Boolean).length; t.n5 = t.n4 + (a.some(c => cls(c) === 'x' && /\p{L}/u.test(c)) ? 1 : 0);
  $('pol').innerHTML = POL.map(([n, r, f]) => { const ok = f(a.length, t); return `<tr><td>${n}</td><td class="mut">${r}</td><td style="color:${ok ? 'var(--ok)' : 'var(--bad)'};font-weight:600">${ok ? 'Pass' : 'Fail'}</td></tr>`; }).join('');
}

/* ---------- PRESETS ---------- */
const PRE_KEY = 'keysmith-presets';
const readPre = () => { try { return JSON.parse(localStorage.getItem(PRE_KEY) || '{}'); } catch (e) { return {}; } };
const writePre = o => { try { localStorage.setItem(PRE_KEY, JSON.stringify(o)); } catch (e) { toast('This browser won\'t store presets'); } };
function snapshot() { const o = {}; document.querySelectorAll('#panels input, #panels select, #panels textarea').forEach(el => { if (!el.id || NOSAVE.has(el.id) || el.type === 'file') return; o[el.id] = el.type === 'checkbox' ? el.checked : el.value; }); return o; }
function renderPre() { const P = readPre(); $('pre-sel').innerHTML = '<option value="">Choose a saved preset…</option>' + Object.keys(P).sort().map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join(''); }
$('pre-save').onclick = () => { const n = $('pre-name').value.trim() || `${mode} ${new Date().toLocaleDateString()}`; const P = readPre(); P[n] = { mode, s: snapshot() }; writePre(P); renderPre(); $('pre-sel').value = n; $('pre-name').value = ''; toast('Preset saved: ' + n); };
$('pre-sel').onchange = () => { const P = readPre()[$('pre-sel').value]; if (!P) return; setAll(P.s); setMode(P.mode); toast('Preset applied'); };
$('pre-del').onclick = () => { const n = $('pre-sel').value; if (!n) { toast('Choose a preset to delete'); return; } const P = readPre(); delete P[n]; writePre(P); renderPre(); toast('Deleted ' + n); };
renderPre();

/* ---------- read aloud (on-device voices only) ---------- */
$('speak').onclick = () => {
  const s = cur[0]; if (!s) return;
  if (!('speechSynthesis' in window)) { toast('This browser can\'t read aloud'); return; }
  const go = () => {
    const v = speechSynthesis.getVoices().filter(x => x.localService);
    if (!v.length) { toast('No on-device voice found; online voices are skipped for privacy'); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(Array.from(s).map(c => spellOf(c)).join(', ')); u.rate = 0.8;
    u.voice = v.find(x => /^en/i.test(x.lang)) || v[0]; speechSynthesis.speak(u);
  };
  if (speechSynthesis.getVoices().length) go(); else { speechSynthesis.onvoiceschanged = () => { speechSynthesis.onvoiceschanged = null; go(); }; setTimeout(go, 600); }
};

/* ---------- downloads wiring ---------- */
$('dl').onclick = () => {
  if (!cur.length) return;
  if (cur.length > 1) { const f = $('fmt').value; const text = f === 'json' ? JSON.stringify(cur, null, 2) : f === 'csv' ? 'n,password,bits\n' + cur.map((v, i) => `${i + 1},"${v.replace(/"/g, '""')}",${curBits.toFixed(1)}`).join('\n') : cur.join('\n'); return saveFile(`passwords.${f === 'lines' ? 'txt' : f}`, text, text); }
  if (mode === 'keypair' && kpLast) return saveFile(kpLast.base + '.txt', kpLast.priv, kpLast.priv);
  if (mode === 'card' && cardLast) return saveFile('password-card.svg', cardSvg());
  saveFile(`${mode}.txt`, (curCopy || cur[0]) + '\n', curCopy || cur[0]);
};
$('qrsvg').onclick = () => { const svg = $('qrbox').querySelector('svg'); if (svg) saveFile('qr-code.svg', '<?xml version="1.0"?>' + svg.outerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); };
$('qrpng').onclick = async () => { const svg = $('qrbox').querySelector('svg'); if (!svg) return; try { saveFile('qr-code.png', await svgToPng(svg.outerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" '), 1)); } catch (e) { toast('Couldn\'t draw the PNG here; use SVG'); } };
$('hexport').onclick = () => { if (!hist.length) { toast('History is empty'); return; } const text = 'time,mode,bits,password\n' + hist.map(h => `${h.t ? h.t.toISOString() : ''},${h.m},${Math.round(h.b)},"${h.v.replace(/"/g, '""')}"`).join('\n'); saveFile('keysmith-history.csv', text, text); };
$('hsearch').addEventListener('input', renderHist);
$('extra').addEventListener('click', e => {
  const b = e.target.closest('button[data-kp]'); if (!b || !kpLast) return;
  const a = b.dataset.kp;
  if (a === 'cpub') copyText(kpLast.pub); else if (a === 'cpriv') copyText(kpLast.priv);
  else if (a === 'dpub') saveFile(kpLast.base + '.pub.txt', kpLast.pub + '\n', kpLast.pub);
  else if (a === 'dpriv') saveFile(kpLast.base + '.txt', kpLast.priv, kpLast.priv);
  else if (a === 'dspki') saveFile(kpLast.base + '.public.pem.txt', kpLast.spkiPem, kpLast.spkiPem);
});
$('w-card').onclick = wifiCard;
$('c-new').onclick = () => { $('c-seed').value = hex(bytes(8)); generate(); };
$('c-svg').onclick = () => { if (cardLast) saveFile('password-card.svg', cardSvg()); };
$('c-png').onclick = async () => { if (!cardLast) return; try { saveFile('password-card.png', await svgToPng(cardSvg())); } catch (e) { toast('Couldn\'t draw the PNG here; use SVG'); } };
window.addEventListener('ks-bip', () => { if (mode === 'seed' || /^bip-/.test($('p-list').value)) generate(); });
window.addEventListener('ks-lang', () => { if (mode === 'passphrase' || mode === 'memorable') generate(); });
window.addEventListener('ks-qr', () => { if (qrOn) renderQr(); });
let scT; $('s-check').addEventListener('input', () => { clearTimeout(scT); scT = setTimeout(checkSeed, 200); });
['ckuser', 'ckrate'].forEach(id => $(id).addEventListener('input', checkPw));

/* ---------- ESCAPE FOR CODE ---------- */
const ESC = [
  ['JSON / JS', s => JSON.stringify(s)], ['Python', s => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"], ['Bash / zsh', s => "'" + s.replace(/'/g, "'\\''") + "'"],
  ['PowerShell', s => "'" + s.replace(/'/g, "''") + "'"], ['SQL', s => "'" + s.replace(/'/g, "''") + "'"], ['YAML', s => "'" + s.replace(/'/g, "''") + "'"],
  ['.env', s => '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\$/g, '\\$') + '"'], ['Docker Compose', s => s.replace(/\$/g, '$$$$')], ['URL', s => encodeURIComponent(s)],
  ['HTML / XML', s => esc(s)], ['Regex', s => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')], ['CSV', s => /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s], ['C# verbatim', s => '@"' + s.replace(/"/g, '""') + '"'], ['Go raw', s => s.includes('`') ? JSON.stringify(s) : '`' + s + '`']
];
function escRender() {
  const t = $('es-in').value;
  if (!t) { $('es-out').innerHTML = '<span class="mut" style="grid-column:1/-1">Type text or use the current password.</span>'; return; }
  const out = ESC.map(([k, f]) => [k, f(t)]);
  $('es-out').innerHTML = out.map(([k, v], i) => `<span>${k}</span><code>${esc(v)}</code><button type="button" data-e="${i}">Copy</button>`).join('');
  $('es-out').onclick = e => { const b = e.target.closest('button[data-e]'); if (b) copyText(out[+b.dataset.e][1]); };
}
$('es-in').addEventListener('input', escRender);
$('es-use').onclick = () => { $('es-in').value = cur[0] || ''; escRender(); };

/* ---------- HASH FOR STORAGE ---------- */
const ab64 = b => b64big(b).replace(/\+/g, '.').replace(/=+$/, '');
const b64n = b => b64big(b).replace(/=+$/, '');
async function hashIt() {
  const pw = $('hs-in').value, alg = $('hs-alg').value, cost = $('hs-cost').value, out = $('hs-out');
  if (!pw) { out.innerHTML = '<span class="mut" style="grid-column:1/-1">Type a password or use the current one.</span>'; return; }
  out.innerHTML = '<span class="mut" style="grid-column:1/-1">Hashing… slow on purpose.</span>';
  const H = window.hashwasm, salt = bytes(16); let res = '', info = '';
  try {
    if (alg === 'argon2id') {
      const P = { low: [4096, 1, 1], std: [19456, 2, 1], high: [65536, 3, 1] }[cost];
      if (!H) throw new Error('wasm');
      res = await H.argon2id({ password: pw, salt, parallelism: P[2], iterations: P[1], memorySize: P[0], hashLength: 32, outputType: 'encoded' }); info = `m=${P[0]} KiB, t=${P[1]}, p=${P[2]}`;
    } else if (alg === 'bcrypt' || alg === 'htpasswd') {
      const c = { low: 8, std: 10, high: 12 }[cost];
      if (pw.length > 72) info = 'bcrypt ignores everything after 72 bytes. ';
      if (H) res = await H.bcrypt({ password: pw, salt, costFactor: c, outputType: 'encoded' });
      else if (window.dcodeIO && dcodeIO.bcrypt) res = await new Promise((ok, no) => dcodeIO.bcrypt.hash(pw, c, (e, h) => e ? no(e) : ok(h)));
      else throw new Error('wasm');
      info += `cost ${c}`;
      if (alg === 'htpasswd') { res = `${($('hs-user').value || 'admin').replace(/:/g, '')}:${res.replace(/^\$2[abx]\$/, '$2y$')}`; info += ' · paste into .htpasswd'; }
    } else if (alg === 'scrypt') {
      const P = { low: [14, 8, 1], std: [17, 8, 1], high: [17, 8, 2] }[cost];
      if (!H) throw new Error('wasm');
      const h = await H.scrypt({ password: pw, salt, costFactor: 2 ** P[0], blockSize: P[1], parallelism: P[2], hashLength: 32, outputType: 'binary' });
      res = `$scrypt$ln=${P[0]},r=${P[1]},p=${P[2]}$${b64n(salt)}$${b64n(h)}`; info = `N=2^${P[0]}, r=${P[1]}, p=${P[2]}`;
    } else {
      const it = { low: 100000, std: 600000, high: 1200000 }[cost];
      const k = await crypto.subtle.importKey('raw', enc(pw), 'PBKDF2', false, ['deriveBits']);
      const h = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: it, hash: 'SHA-256' }, k, 256));
      res = `$pbkdf2-sha256$${it}$${ab64(salt)}$${ab64(h)}`; info = `${it.toLocaleString()} iterations (passlib format)`;
    }
    out.innerHTML = `<span>Result</span><code>${esc(res)}</code><button type="button" id="hs-copy">Copy</button><span></span><span class="mut">${esc(info)} · random salt</span><span></span>`;
    $('hs-copy').onclick = () => copyText(res);
  } catch (e) {
    out.innerHTML = `<span class="mut" style="grid-column:1/-1">This view blocked the WebAssembly hashing library. PBKDF2 still works${window.dcodeIO ? ', and bcrypt works through the JavaScript fallback' : ''}.</span>`;
  }
}
async function verifyHash() {
  const h = $('hs-vhash').value.trim(), pw = $('hs-in').value, out = $('hs-vout'), H = window.hashwasm;
  if (!h || !pw) { out.textContent = 'Type the password above and paste a hash here.'; return; }
  try {
    let ok;
    if (h.startsWith('$argon2')) { if (!H) throw 0; ok = await H.argon2Verify({ password: pw, hash: h }); }
    else if (/^(\S+:)?\$2[abxy]\$/.test(h)) { const hh = h.replace(/^[^$]*:/, '').replace(/^\$2y\$/, '$2b$'); ok = H ? await H.bcryptVerify({ password: pw, hash: hh }) : await new Promise(r => dcodeIO.bcrypt.compare(pw, hh, (e, x) => r(!e && x))); }
    else if (h.startsWith('$pbkdf2-sha256$')) { const [, , it, s, d] = h.split('$'); const un = x => Uint8Array.from(atob(x.replace(/\./g, '+') + '==='.slice((x.length + 3) % 4)), c => c.charCodeAt(0)); const k = await crypto.subtle.importKey('raw', enc(pw), 'PBKDF2', false, ['deriveBits']); const v = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: un(s), iterations: +it, hash: 'SHA-256' }, k, un(d).length * 8)); ok = ab64(v) === d; }
    else { out.textContent = 'Verification supports Argon2, bcrypt/htpasswd and PBKDF2 hashes.'; return; }
    out.innerHTML = ok ? '<b style="color:var(--ok)">Match</b>: this password produces that hash.' : '<b style="color:var(--bad)">No match.</b>';
  } catch (e) { out.textContent = 'Couldn\'t verify here (the hash may be malformed, or WebAssembly is blocked).'; }
}
$('hs-go').onclick = hashIt; $('hs-verify').onclick = verifyHash;
$('hs-use').onclick = () => { $('hs-in').value = cur[0] || ''; hashIt(); };

/* ---------- ENCRYPT & SHARE ---------- */
const newCode = () => Array.from({ length: 4 }, () => pick(EFF_S)).join('-') + '-' + fromSet(DI, 2);
async function aesKey(code, salt) { const k = await crypto.subtle.importKey('raw', enc(code), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
$('en-code').value = newCode();
$('en-newcode').onclick = () => { $('en-code').value = newCode(); };
$('en-use').onclick = () => { $('en-in').value = cur[0] || ''; };
$('en-go').onclick = async () => {
  const t = $('en-in').value, code = $('en-code').value;
  if (!t || !code) { $('en-out').value = 'Type a secret and a share code first.'; return; }
  const salt = bytes(16), iv = bytes(12), k = await aesKey(code, salt);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc(t)));
  $('en-out').value = `KS1.${b64u(salt)}.${b64u(iv)}.${b64u(ct)}`; copyText($('en-out').value);
};
$('de-go').onclick = async () => {
  const p = $('de-in').value.trim().split('.'), out = $('de-out');
  if (p.length !== 4 || p[0] !== 'KS1') { out.textContent = 'That isn\'t Keysmith locked text (it starts with KS1.).'; return; }
  try { const k = await aesKey($('de-code').value, unb64u(p[1])); const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64u(p[2]) }, k, unb64u(p[3])); const s = new TextDecoder().decode(pt); out.innerHTML = `Unlocked: <code>${esc(s)}</code> <button type="button" class="btn" id="de-copy" style="min-height:34px">Copy</button>`; $('de-copy').onclick = () => copyText(s); }
  catch (e) { out.textContent = 'Wrong share code, or the text was altered.'; }
};

/* ---------- SHAMIR SECRET SHARING (GF 256) ---------- */
const GEXP = new Uint8Array(512), GLOG = new Uint8Array(256);
(() => { let x = 1; for (let i = 0; i < 255; i++) { GEXP[i] = x; GLOG[x] = i; x ^= (x << 1) ^ (x & 128 ? 0x11b : 0); x &= 255; } for (let i = 255; i < 512; i++) GEXP[i] = GEXP[i - 255]; })();
const gmul = (a, b) => a && b ? GEXP[GLOG[a] + GLOG[b]] : 0;
const gdiv = (a, b) => a ? GEXP[(GLOG[a] + 255 - GLOG[b]) % 255] : 0;
$('sh-use').onclick = () => { $('sh-in').value = cur[0] || ''; };
$('sh-go').onclick = () => {
  const sec = enc($('sh-in').value), n = num('sh-n', 2, 16, 5), k = num('sh-k', 2, 16, 3);
  if (!sec.length) { $('sh-out').value = 'Type a secret first.'; return; }
  if (k > n) { $('sh-out').value = 'The number needed can\'t be more than the number of shares.'; return; }
  const shares = Array.from({ length: n }, () => new Uint8Array(sec.length));
  sec.forEach((byte, i) => { const co = [byte, ...bytes(k - 1)]; for (let x = 1; x <= n; x++) { let y = 0; for (let j = k - 1; j >= 0; j--) y = gmul(y, x) ^ co[j]; shares[x - 1][i] = y; } });
  $('sh-out').value = shares.map((s, i) => `ks-${k}-${i + 1}-${hex(s)}`).join('\n');
};
$('sc-go').onclick = () => {
  const out = $('sc-out');
  const sh = $('sc-in').value.split(/\s+/).filter(Boolean).map(l => l.match(/^ks-(\d+)-(\d+)-([0-9a-f]+)$/i)).filter(Boolean).map(m => ({ k: +m[1], x: +m[2], y: Uint8Array.from(m[3].match(/../g), h => parseInt(h, 16)) }));
  if (!sh.length) { out.textContent = 'Paste shares that start with ks-.'; return; }
  const k = sh[0].k, uniq = Array.from(new Map(sh.map(s => [s.x, s])).values()).slice(0, k);
  if (uniq.length < k) { out.textContent = `These shares need ${k} different pieces; you pasted ${uniq.length}.`; return; }
  const len = uniq[0].y.length, res = new Uint8Array(len);
  for (let i = 0; i < len; i++) { let s = 0; uniq.forEach((a, ai) => { let l = 1; uniq.forEach((b, bi) => { if (ai !== bi) l = gmul(l, gdiv(b.x, b.x ^ a.x)); }); s ^= gmul(a.y[i], l); }); res[i] = s; }
  const txt = new TextDecoder('utf-8', { fatal: false }).decode(res);
  out.innerHTML = `Rebuilt: <code>${esc(txt)}</code> <button type="button" class="btn" id="sc-copy" style="min-height:34px">Copy</button>`; $('sc-copy').onclick = () => copyText(txt);
};

/* ---------- RANDOMNESS TEST ---------- */
$('rt-go').onclick = () => {
  $('rt-out').textContent = 'Drawing…';
  setTimeout(() => {
    const t0 = performance.now(), N = 1000000, K = 94, cnt = new Uint32Array(K), lim = Math.floor(4294967296 / K) * K, buf = new Uint32Array(16384);
    let got = 0, rep = 0, prev = -1;
    while (got < N) { crypto.getRandomValues(buf); for (let i = 0; i < buf.length && got < N; i++) { if (buf[i] >= lim) continue; const v = buf[i] % K; cnt[v]++; if (v === prev) rep++; prev = v; got++; } }
    const e = N / K; let chi = 0, H = 0; cnt.forEach(o => { chi += (o - e) ** 2 / e; const p = o / N; H -= p * Math.log2(p); });
    const df = K - 1, z = (Math.cbrt(chi / df) - (1 - 2 / (9 * df))) / Math.sqrt(2 / (9 * df));
    const phi = x => 0.5 * (1 + Math.sign(x) * Math.sqrt(1 - Math.exp(-2 * x * x / Math.PI)));
    const pv = 1 - phi(z);
    const bits = new Uint32Array(31250); for (let i = 0; i < bits.length; i += 16384) crypto.getRandomValues(bits.subarray(i, i + 16384)); let ones = 0; bits.forEach(w => { while (w) { ones += w & 1; w >>>= 1; } });
    const mz = (ones - 500000) / Math.sqrt(250000);
    const mn = Math.min(...cnt), mx = Math.max(...cnt);
    const row = (n, v, ok) => `<tr><td>${n}</td><td class="n">${v}</td><td style="color:${ok ? 'var(--ok)' : 'var(--bad)'};font-weight:600">${ok ? 'Pass' : 'Check'}</td></tr>`;
    $('rt-out').innerHTML = `<table><tbody>${row('Chi-square, 94 symbols (p-value)', pv.toFixed(3), pv > 0.001 && pv < 0.999)}${row('Entropy per character', `${H.toFixed(4)} of ${Math.log2(K).toFixed(4)} bits`, Math.log2(K) - H < 0.001)}${row('Rarest vs commonest symbol', `${(mn / e * 100).toFixed(1)}% – ${(mx / e * 100).toFixed(1)}% of expected`, mn / e > 0.97 && mx / e < 1.03)}${row('Same symbol twice in a row', `${(rep / N * 100).toFixed(3)}% (expected ${(100 / K).toFixed(3)}%)`, Math.abs(rep / N - 1 / K) < 0.0008)}${row('Monobit, 1,000,000 bits (z)', mz.toFixed(2), Math.abs(mz) < 3.3)}</tbody></table><p class="note">${N.toLocaleString()} draws in ${Math.round(performance.now() - t0)} ms. A single "Check" now and then is normal: about 1 run in 1,000 trips each test by chance.</p>`;
  }, 30);
};

/* ---------- SETTINGS BACKUP ---------- */
const settingsBlob = () => JSON.stringify({ app: 'keysmith', v: 1, mode, settings: snapshot(), presets: readPre() }, null, 2);
$('st-export').onclick = () => saveFile('keysmith-settings.json', settingsBlob(), settingsBlob());
$('st-copy').onclick = () => copyText(settingsBlob());
$('st-file').onchange = async () => {
  const f = $('st-file').files[0]; if (!f) return;
  try { const o = JSON.parse(await f.text()); if (o.app !== 'keysmith') throw 0; if (o.presets) writePre({ ...readPre(), ...o.presets }); renderPre(); if (o.settings) setAll(o.settings); setMode(o.mode && (MODES.hasOwnProperty(o.mode) || o.mode === 'master') ? o.mode : mode); $('st-out').textContent = 'Settings restored.'; }
  catch (e) { $('st-out').textContent = 'That file isn\'t a Keysmith settings file.'; }
  $('st-file').value = '';
};
$('st-reset').onclick = () => {
  if ($('st-reset').dataset.armed !== '1') { $('st-reset').dataset.armed = '1'; $('st-reset').textContent = 'Tap again to erase settings and presets'; setTimeout(() => { $('st-reset').dataset.armed = ''; $('st-reset').textContent = 'Reset everything'; }, 4000); return; }
  try { localStorage.removeItem('keysmith-v1'); localStorage.removeItem(PRE_KEY); } catch (e) { }
  $('st-out').textContent = 'Erased. Reload the page for factory settings.'; $('st-reset').dataset.armed = ''; $('st-reset').textContent = 'Reset everything'; renderPre();
};
escRender();


/* ================= EXTENSIONS, ROUND 2 ================= */

/* ---------- regex generator ---------- */
const PRINT = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i));
const RX_ESC = { d: DI, w: UP + LO + DI + '_', s: ' ' };
function rxParse(src) {
  let i = 0;
  const peek = () => src[i], eat = () => src[i++];
  function cls() {
    let neg = false, set = new Set();
    if (peek() === '^') { neg = true; i++; }
    let first = true;
    while (i < src.length && (peek() !== ']' || first)) {
      first = false;
      let c = eat();
      if (c === '\\') { const e = eat(); if (RX_ESC[e]) { Array.from(RX_ESC[e]).forEach(x => set.add(x)); continue; } c = e; }
      if (peek() === '-' && src[i + 1] && src[i + 1] !== ']') { i++; let d = eat(); if (d === '\\') d = eat(); for (let k = c.charCodeAt(0); k <= d.charCodeAt(0); k++) set.add(String.fromCharCode(k)); }
      else set.add(c);
    }
    if (eat() !== ']') throw 'A [ is never closed.';
    const a = neg ? PRINT.filter(x => !set.has(x)) : Array.from(set);
    if (!a.length) throw 'A character class matches nothing.';
    return { t: 'set', a };
  }
  function atom() {
    const c = eat();
    if (c === '(') { if (src.startsWith('?:', i)) i += 2; const n = alt(); if (eat() !== ')') throw 'A ( is never closed.'; return n; }
    if (c === '[') return cls();
    if (c === '.') return { t: 'set', a: PRINT.slice(1) };
    if (c === '^' || c === '$') return { t: 'lit', s: '' };
    if (c === '\\') { const e = eat(); if (RX_ESC[e]) return { t: 'set', a: Array.from(RX_ESC[e]) }; if (e === 'D') return { t: 'set', a: PRINT.filter(x => !/\d/.test(x)) }; if (e === 'W') return { t: 'set', a: PRINT.filter(x => !/\w/.test(x)) }; return { t: 'lit', s: e ?? '' }; }
    if (c === ')' || c === '|') throw 'Unexpected ' + c;
    return { t: 'lit', s: c };
  }
  function quant(n) {
    const c = peek();
    let min, max;
    if (c === '*') { min = 0; max = 8; i++; } else if (c === '+') { min = 1; max = 9; i++; } else if (c === '?') { min = 0; max = 1; i++; }
    else if (c === '{') { const m = src.slice(i).match(/^\{(\d+)(,(\d*))?\}/); if (!m) return n; i += m[0].length; min = +m[1]; max = m[2] ? (m[3] ? +m[3] : min + 8) : min; if (max < min || max > 4096) throw 'A {n,m} repeat is out of range.'; }
    else return n;
    if (peek() === '?' || peek() === '+') i++;
    return { t: 'rep', n, min, max };
  }
  function seq() { const items = []; while (i < src.length && peek() !== '|' && peek() !== ')') items.push(quant(atom())); return { t: 'seq', items }; }
  function alt() { const b = [seq()]; while (peek() === '|') { i++; b.push(seq()); } return b.length > 1 ? { t: 'alt', b } : b[0]; }
  const tree = alt(); if (i < src.length) throw 'Unexpected ) in the pattern.';
  return tree;
}
function rxGen(n, st) {
  switch (n.t) {
    case 'lit': return n.s;
    case 'set': st.bits += Math.log2(n.a.length); return pick(n.a);
    case 'seq': return n.items.map(x => rxGen(x, st)).join('');
    case 'alt': st.bits += Math.log2(n.b.length); return rxGen(pick(n.b), st);
    case 'rep': { const k = n.min + rnd(n.max - n.min + 1); st.bits += Math.log2(n.max - n.min + 1); let s = ''; for (let j = 0; j < k; j++) s += rxGen(n.n, st); return s; }
  }
  return '';
}
const _genPattern = genPattern;
MODES.pattern = function () {
  if ($('pt-syn').value !== 're') return _genPattern();
  const src = $('pt-pat').value; if (!src) throw 'Type a regular expression, e.g. [A-Z]{3}-\\d{4}.';
  let tree; try { tree = rxParse(src); } catch (e) { throw 'Regex: ' + (typeof e === 'string' ? e : 'could not read it.'); }
  const st = { bits: 0 }; const v = rxGen(tree, st);
  if (v.length > 20000) throw 'That regex makes something over 20,000 characters long.';
  return { v, bits: st.bits };
};
document.querySelectorAll('[data-re]').forEach(b => b.onclick = () => { set('pt-syn', 're'); set('pt-pat', b.dataset.re); generate(); });

/* ---------- breached-password list ---------- */
let BREACH = null;
function breachRank(p) {
  if (!window.BREACH_LIST) return -1;
  if (!BREACH) { BREACH = new Map(); BREACH_LIST.split('\n').forEach((w, i) => { if (!BREACH.has(w)) BREACH.set(w, i + 1); }); }
  return BREACH.get(p) || BREACH.get(p.toLowerCase()) || 0;
}

/* ---------- typing effort ---------- */
const SHIFTED = new Set('~!@#$%^&*()_+{}|:"<>?');
const PAGE2 = new Set('0123456789-/:;()$&@".,?!\'');
function typingEffort(s) {
  const a = Array.from(s); let shift = 0, sw = 0, page = 0;
  a.forEach(c => {
    if (/[A-Z]/.test(c) || SHIFTED.has(c)) shift++;
    const p = /[a-zA-Z ]/.test(c) ? 0 : PAGE2.has(c) ? 1 : 2;
    if (p !== page) { sw += p === 2 && page === 0 ? 2 : 1; page = p; }
  });
  return { shift, sw };
}

/* ---------- dice → characters ---------- */
const DICE36 = 'abcdefghijklmnopqrstuvwxyz0123456789';
function diceRandom() {
  const pairs = $('r-rolls').value.split(/[^1-6]+/).filter(Boolean).join('').match(/../g) || [];
  if (!pairs.length) throw 'Type pairs of dice results, digits 1–6.';
  const v = pairs.map(p => DICE36[(p[0] - 1) * 6 + (p[1] - 1)]).join('');
  const grid = `<table class="dgrid"><tr><th></th>${[1, 2, 3, 4, 5, 6].map(c => `<th>${c}</th>`).join('')}</tr>${[0, 1, 2, 3, 4, 5].map(r => `<tr><th>${r + 1}</th>${[0, 1, 2, 3, 4, 5].map(c => `<td>${DICE36[r * 6 + c]}</td>`).join('')}</tr>`).join('')}</table>`;
  return { v, bits: v.length * Math.log2(36), single: true, extra: `First die = row, second = column.${grid}${v.length < 16 ? 'Roll at least 16 pairs for a strong password.' : ''}` };
}

/* ---------- .env bundle & extra encodings ---------- */
const Z85 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?&<>()[]{}@%$#';
function z85(b) { let s = ''; for (let i = 0; i < b.length; i += 4) { let v = ((b[i] << 24) >>> 0) + (b[i + 1] << 16) + (b[i + 2] << 8) + b[i + 3]; const ch = []; for (let k = 0; k < 5; k++) { ch.unshift(Z85[v % 85]); v = Math.floor(v / 85); } s += ch.join(''); } return s; }
const _genKey = genKey;
let totpSecret = null;
MODES.keys = function () {
  const f = $('k-fmt').value, bits = num('k-bits', 8, 4096, 128), G = on('k-group');
  totpSecret = null;
  if (f === 'b36') { const n = Math.ceil(bits / Math.log2(36)); let v = fromSet(DI + LO, n); if (on('k-upper')) v = v.toUpperCase(); return { v: G ? group(v) : v, bits: n * Math.log2(36) }; }
  if (f === 'oct') { const n = Math.ceil(bits / 3); const v = fromSet('01234567', n); return { v: G ? group(v, 4, ' ') : v, bits: n * 3 }; }
  if (f === 'bin') { const v = Array.from(bytes(Math.ceil(bits / 8)), x => x.toString(2).padStart(8, '0')).join('').slice(0, bits); return { v: G ? group(v, 8, ' ') : v, bits }; }
  if (f === 'z85') { const n = Math.ceil(bits / 32) * 4; return { v: z85(bytes(n)), bits: n * 8 }; }
  if (f === 'env') {
    const an = n => fromSet(B62, n), b = n => b64u(bytes(n));
    const L = [['APP_SECRET_KEY', b(32)], ['SESSION_SECRET', b(32)], ['JWT_SECRET', b(64)], ['ENCRYPTION_KEY', hex(bytes(32))], ['DB_PASSWORD', an(32)], ['REDIS_PASSWORD', an(32)], ['API_KEY', 'sk_' + an(40)], ['WEBHOOK_SECRET', 'whsec_' + b(24)]];
    const text = L.map(([k, v]) => `${k}=${v}`).join('\n') + '\n';
    return { v: L[4][1], bits: 32 * Math.log2(62), single: true, copy: text, file: ['.env.txt', text], extra: `<pre class="key">${hidden ? 'Hidden' : esc(text)}</pre><div class="presets"><button type="button" data-env="c">Copy the whole .env</button><button type="button" data-env="d">Download .env</button></div><p class="note">The big output is DB_PASSWORD. Each secret is 190–512 bits and URL-safe, so none need quoting.</p>` };
  }
  const r = _genKey();
  if (f === 'totp') { totpSecret = r.v.replace(/\s/g, ''); r.extra += '<p class="note">Current code: <b class="mono" id="totpcode" style="font-size:20px">······</b> <span id="totpleft" class="mut"></span> — compare with your authenticator app to confirm setup.</p>'; }
  return r;
};
KNOTE.b36 = 'Digits and lowercase letters only: safe in URLs, file names and case-insensitive systems.'; KNOTE.z85 = 'ZeroMQ Base85: the densest printable encoding, 5 characters per 4 bytes.'; KNOTE.oct = 'Digits 0–7, 3 bits each.'; KNOTE.bin = 'Raw bits, for test vectors or teaching.'; KNOTE.env = 'Eight common app secrets in one file: session, JWT, encryption, database, Redis, API and webhook.';
FIXED.add('env');
let cachedB32 = null;
function unb32(s) { let bits = 0, val = 0; const out = []; for (const c of s.toUpperCase()) { const i = B32.indexOf(c); if (i < 0) continue; val = (val << 5) | i; bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } } return new Uint8Array(out); }
async function totpTick() {
  const el = $('totpcode'); if (!el || !totpSecret || mode !== 'keys') return;
  const now = Math.floor(Date.now() / 1000), ctr = Math.floor(now / 30);
  if (!cachedB32 || cachedB32.s !== totpSecret) cachedB32 = { s: totpSecret, k: await crypto.subtle.importKey('raw', unb32(totpSecret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']) };
  const msg = new Uint8Array(8); let c = ctr; for (let i = 7; i >= 0; i--) { msg[i] = c & 255; c = Math.floor(c / 256); }
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', cachedB32.k, msg)); const o = h[19] & 15;
  const code = (((h[o] & 127) << 24 | h[o + 1] << 16 | h[o + 2] << 8 | h[o + 3]) % 1e6).toString().padStart(6, '0');
  el.textContent = hidden ? '••• •••' : code.slice(0, 3) + ' ' + code.slice(3); const left = $('totpleft'); if (left) left.textContent = `${30 - now % 30} s left`;
}
const totpTimer = setInterval(totpTick, 1000);
$('extra').addEventListener('click', e => { const b = e.target.closest('button[data-env]'); if (!b || !curCopy) return; if (b.dataset.env === 'c') copyText(curCopy); else saveFile('.env.txt', curCopy, curCopy); });

/* ---------- display toggles ---------- */
let posOn = false;
const tog = (id, cls, el = document.body) => { const v = el.classList.toggle(cls); $(id).setAttribute('aria-pressed', v); try { localStorage.setItem('keysmith-' + cls, v ? '1' : ''); } catch (e) { } return v; };
$('posbtn').onclick = () => { posOn = tog('posbtn', 'pos', $('pw')); };
$('bigbtn').onclick = () => { tog('bigbtn', 'big'); drawKey(); };
$('fontbtn').onclick = () => tog('fontbtn', 'rf');
try { if (localStorage.getItem('keysmith-big')) { document.body.classList.add('big'); $('bigbtn').setAttribute('aria-pressed', true); } if (localStorage.getItem('keysmith-rf')) { document.body.classList.add('rf'); $('fontbtn').setAttribute('aria-pressed', true); } if (localStorage.getItem('keysmith-pos')) { posOn = true; $('pw').classList.add('pos'); $('posbtn').setAttribute('aria-pressed', true); } } catch (e) { }

/* ---------- wipe ---------- */
$('wipe').onclick = () => {
  ['ck', 'ck2', 'd-master', 'hs-in', 'hs-vhash', 'en-in', 'en-out', 'de-in', 'de-code', 'sh-in', 'sh-out', 'sc-in', 'es-in', 'he-in', 'pr-in', 's-check', 'w-own', 'pp-in', 'p-rolls', 'r-rolls', 'ckuser'].forEach(id => { const el = $(id); if (el) el.value = ''; });
  ['de-out', 'sc-out', 'hs-out', 'hs-vout', 'es-out', 'he-out', 'pp-out', 's-checkout', 'ckcmp'].forEach(id => { const el = $(id); if (el) el.innerHTML = ''; });
  hist = []; renderHist(); checkPw(); kpLast = null; cardLast = null; totpSecret = null;
  try { navigator.clipboard.writeText('').catch(() => { }); } catch (e) { }
  if (window.speechSynthesis) speechSynthesis.cancel();
  generate(); toast('Wiped history, inputs and the clipboard');
};

/* ---------- partial password helper ---------- */
function ppRender() {
  const s = Array.from($('pp-in').value || cur[0] || ''), pos = ($('pp-pos').value.match(/\d+/g) || []).map(Number);
  if (!s.length) { $('pp-out').textContent = 'Generate or type a password.'; return; }
  if (!pos.length) { $('pp-out').innerHTML = `<span class="mut">${s.length} characters. Type the positions you're asked for.</span>`; return; }
  $('pp-out').innerHTML = pos.map(p => p >= 1 && p <= s.length ? `<span>#${p} <b>${esc(s[p - 1] === ' ' ? '␣' : s[p - 1])}</b> <span class="mut small">${esc(spellOf(s[p - 1]))}</span></span>` : `<span class="mut">#${p} is past the end</span>`).join(' · ');
}
['pp-in', 'pp-pos'].forEach(id => $(id).addEventListener('input', ppRender));

/* ---------- random numbers, dice, coin ---------- */
$('rn-go').onclick = () => {
  let a = Math.round(+$('rn-min').value), b = Math.round(+$('rn-max').value), n = num('rn-n', 1, 1000, 6);
  if (a > b) [a, b] = [b, a]; const range = b - a + 1;
  if (range > 4294967296) { $('rn-out').textContent = 'Keep the range under about 4.29 billion.'; return; }
  if (on('rn-uniq') && n > range) { $('rn-out').textContent = `Only ${range} different numbers fit in that range.`; return; }
  const out = [], seen = new Set();
  while (out.length < n) { const x = a + rnd(range); if (on('rn-uniq') && seen.has(x)) continue; seen.add(x); out.push(x); }
  if (on('rn-sort')) out.sort((x, y) => x - y);
  $('rn-out').textContent = out.join(', ');
};
$('rn-coin').onclick = () => { $('rn-out').textContent = rnd(2) ? 'Heads' : 'Tails'; };
$('rn-roll').onclick = () => {
  const m = $('rn-dice').value.replace(/\s/g, '').match(/^(\d*)d(\d+)([+-]\d+)?$/i);
  if (!m) { $('rn-out').textContent = 'Use dice notation like 2d6, d20 or 3d8+2.'; return; }
  const n = Math.min(+(m[1] || 1), 200), sides = +m[2], mod = +(m[3] || 0);
  if (sides < 2) { $('rn-out').textContent = 'Dice need at least 2 sides.'; return; }
  const r = Array.from({ length: n }, () => 1 + rnd(sides)); const tot = r.reduce((x, y) => x + y, 0) + mod;
  $('rn-out').innerHTML = `${tot} <span class="mut small">(${r.join(' + ')}${mod ? (mod > 0 ? ' + ' : ' − ') + Math.abs(mod) : ''})</span>`;
};

/* ---------- compare two passwords ---------- */
function cmp() {
  const a = $('ck').value, b = $('ck2').value, out = $('ckcmp');
  if (!a || !b) { out.innerHTML = '<span class="mut">Type a password above and another here to compare them.</span>'; return; }
  const est = p => window.zxcvbn ? zxcvbn(p.slice(0, 200)).guesses_log10 : Array.from(p).length * 1.8;
  const la = est(a), lb = est(b), d = lb - la;
  const row = (n, l) => `<tr><td>${n}</td><td class="n">≈${Math.round(l * Math.log2(10))} bits</td><td class="n">${fmtLogSec(l - 12)}</td></tr>`;
  out.innerHTML = `<table><thead><tr><th></th><th style="text-align:right">Strength</th><th style="text-align:right">Cracking rig</th></tr></thead><tbody>${row('First', la)}${row('Second', lb)}</tbody></table><p style="margin:6px 0 0">${Math.abs(d) < 0.3 ? 'About equally strong.' : `The ${d > 0 ? 'second' : 'first'} is about ${Math.abs(d) >= 6 ? '10<sup>' + Math.round(Math.abs(d)) + '</sup>' : Math.round(10 ** Math.abs(d)).toLocaleString()} times harder to guess.`}</p>`;
}
['ck', 'ck2'].forEach(id => $(id).addEventListener('input', cmp));

/* ---------- passphrase word-list upload ---------- */
$('p-file').onchange = async () => { const f = $('p-file').files[0]; if (!f) return; $('p-custom').value = (await f.text()).slice(0, 2000000); set('p-list', 'custom'); syncVis(); generate(); toast('Loaded ' + f.name); };

/* ---------- desktop app ---------- */
function drawKeyIcon(size, mono) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), s = size / 256;
  if (!mono) { g.fillStyle = '#1d2bd8'; g.beginPath(); g.roundRect ? g.roundRect(0, 0, size, size, 56 * s) : g.rect(0, 0, size, size); g.fill(); }
  g.fillStyle = mono ? '#000' : '#fff'; g.strokeStyle = g.fillStyle;
  g.lineWidth = 26 * s; g.beginPath(); g.arc(88 * s, 128 * s, 46 * s, 0, Math.PI * 2); g.stroke();
  g.fillRect(130 * s, 116 * s, 100 * s, 24 * s); g.fillRect(186 * s, 140 * s, 18 * s, 30 * s); g.fillRect(212 * s, 140 * s, 18 * s, 22 * s);
  return c.toDataURL('image/png');
}
function quickPassword(kind) {
  if (kind === 'phrase') return Array.from({ length: 6 }, () => cap(pick(EFF_L))).join('-') + pick(DI);
  if (kind === 'pin') { for (let t = 0; t < 5000; t++) { const p = fromSet(DI, 6); if (!pinBad(p)) return p; } return fromSet(DI, 6); }
  const set = UP + LO + DI + '!@#$%^&*-_=+?';
  for (;;) { const v = fromSet(set, 20); if (/[A-Z]/.test(v) && /[a-z]/.test(v) && /\d/.test(v) && /[^A-Za-z\d]/.test(v)) return v; }
}
(async () => {
  let D = null;
  try { if (window.hostAI && hostAI.use) D = await hostAI.use('desktop'); } catch (e) { D = null; }
  if (!D) return;
  if (!D.tray) {
    const offer = async st => {
      const b = $('deskbtn');
      if (st === 'available') { b.hidden = false; b.textContent = 'Install as desktop app'; b.onclick = async () => offer(await D.install.request().catch(() => 'failed')); }
      else if (st === 'installed' && D.install.open) { b.hidden = false; b.textContent = 'Open desktop app'; b.onclick = async () => { const r = await D.install.open().catch(() => 'failed'); if (r !== 'opened') offer('installed'); }; }
      else if (st !== 'cancelled' && st !== 'opened') b.hidden = true;
    };
    offer(await D.install.state().catch(() => 'unavailable'));
    return;
  }
  D.app.dock.setIcon(drawKeyIcon(256)).catch(() => { });
  const deliver = async (v, label) => {
    let copied = false;
    try { await navigator.clipboard.writeText(v); copied = true; } catch (e) { }
    if (copied) { setTimeout(() => navigator.clipboard.writeText('').catch(() => { }), 30000); D.notification.show({ body: `Copied a new ${label}. The clipboard clears in 30 seconds.` }).catch(() => { }); }
    else { cur = [v]; curBits = 0; render('', 'Couldn\'t copy from the background: here it is.'); D.window.show().catch(() => { }); }
  };
  const turnOn = async () => {
    const menu = [
      { label: 'Copy a random password (20)', click: () => deliver(quickPassword('rand'), 'password') },
      { label: 'Copy a passphrase (6 words)', click: () => deliver(quickPassword('phrase'), 'passphrase') },
      { label: 'Copy a PIN (6 digits)', click: () => deliver(quickPassword('pin'), 'PIN') },
      { type: 'separator' },
      { label: 'Open Keysmith', click: () => D.window.show().catch(() => { }) }
    ];
    let ok1 = false, ok2 = false;
    try { ok1 = await D.tray.set({ icon: drawKeyIcon(36, true), toolTip: 'Keysmith: new password in one click', menu }); } catch (e) { }
    try { ok2 = await D.globalShortcut.register('Alt+Shift+G', () => deliver(quickPassword('rand'), 'password')); } catch (e) { }
    $('desktray').hidden = ok1 && ok2;
    toast(ok1 || ok2 ? `On: ${[ok1 && 'menu bar item', ok2 && 'Alt+Shift+G'].filter(Boolean).join(' and ')}` : 'Permission was not granted; you can change it in the app\'s Permissions');
  };
  const st = await D.permissions.state().catch(() => ({}));
  if (st['menu-bar'] === 'granted' && st.shortcuts === 'granted') turnOn();
  else { $('desktray').hidden = false; $('desktray').onclick = turnOn; }
})();


/* ================= EXTENSIONS, ROUND 3 (gap audit) ================= */

/* ---------- XKPasswd-style presets ---------- */
Object.assign(PP, {
  'xk-default': { 'p-nn': 3, 'p-wmin': 4, 'p-wmax': 8, 'p-case': 'alt', 'p-sep': '#s', 'p-symset': '!@$%^&*-_+=:|~?/.;', 'p-dig': 2, 'p-digpos': 'both', 'p-sym': 0, 'p-pad': 1, 'p-padn': 2, 'p-padrand': 0, 'p-padto': 0 },
  'xk-apple': { 'p-nn': 3, 'p-wmin': 4, 'p-wmax': 7, 'p-case': 'rand', 'p-sep': '#s', 'p-symset': '-:.,', 'p-dig': 2, 'p-digpos': 'both', 'p-sym': 0, 'p-pad': 1, 'p-padn': 1, 'p-padrand': 1, 'p-padto': 0 },
  'xk-web16': { 'p-nn': 3, 'p-wmin': 4, 'p-wmax': 4, 'p-case': 'rand', 'p-sep': '#s', 'p-symset': '!@$%^&*+=:|~?', 'p-dig': 0, 'p-sym': 0, 'p-pad': 0, 'p-padto': 16 },
  'xk-web32': { 'p-nn': 4, 'p-wmin': 4, 'p-wmax': 5, 'p-case': 'alt', 'p-sep': '#s', 'p-symset': '-+=.*_|~,', 'p-dig': 2, 'p-digpos': 'both', 'p-sym': 0, 'p-pad': 1, 'p-padn': 1, 'p-padrand': 0, 'p-padto': 32 },
  'xk-wifi': { 'p-nn': 6, 'p-wmin': 4, 'p-wmax': 8, 'p-case': 'rand', 'p-sep': '#s', 'p-symset': '-+=.*_|~,', 'p-dig': 4, 'p-digpos': 'both', 'p-sym': 0, 'p-pad': 0, 'p-padto': 63 },
  'xk-ntlm': { 'p-nn': 2, 'p-wmin': 5, 'p-wmax': 5, 'p-case': 'invert', 'p-sep': '#s', 'p-symset': '-+=.*_|~,', 'p-dig': 1, 'p-digpos': 'both', 'p-sym': 0, 'p-pad': 0, 'p-padto': 14 },
  'xk-secq': { 'p-nn': 6, 'p-wmin': 4, 'p-wmax': 8, 'p-case': 'lower', 'p-sep': ' ', 'p-dig': 0, 'p-sym': 0, 'p-pad': 0, 'p-padto': 0 },
  'xk-xkcd': { 'p-nn': 5, 'p-wmin': 4, 'p-wmax': 8, 'p-case': 'rand', 'p-sep': '-', 'p-dig': 0, 'p-sym': 0, 'p-pad': 0, 'p-padto': 0 }
});
document.querySelectorAll('[data-pp^="xk-"]').forEach(b => b.onclick = () => { setAll({ ...P0, 'p-list': 'large', ...PP[b.dataset.pp] }); syncVis(); setMode('passphrase'); });

/* ---------- Apple / 1Password-style xxxxxx-xxxxxx-xxxxxx ---------- */
const AC = 'bcdfghjkmnpqrstvwxz', AV = 'aeiouy';
function appleStyle() {
  const chunk = () => [AC, AV, AC, AC, AV, AC].map(s => pick(s)).join('');
  const a = Array.from([chunk(), chunk(), chunk()].join('-'));
  const letters = a.map((c, i) => c === '-' ? -1 : i).filter(i => i >= 0);
  const up = pick(letters); a[up] = a[up].toUpperCase();
  const dg = pick(letters.filter(i => i !== up)); a[dg] = pick(DI);
  const per = 4 * Math.log2(AC.length) + 2 * Math.log2(AV.length);
  return { v: a.join(''), bits: 3 * per - Math.log2(AC.length) + Math.log2(18) + Math.log2(17) + LOG2_10, extra: 'Same shape as the strong passwords Safari and iCloud Keychain suggest: easy to read, accepted almost everywhere, about 70 bits.' };
}
const _genPron = genPron;
MODES.pronounce = () => $('n-style').value === 'apple' ? appleStyle() : _genPron();

/* ---------- pattern: shuffle result ---------- */
const _patRound2 = MODES.pattern;
MODES.pattern = function () { const r = _patRound2(); if (on('pt-perm')) { const a = Array.from(r.v); r.v = shuffle(a).join(''); r.extra = 'Characters shuffled after generating: the counts stay, the order is random.'; } return r; };

/* ---------- usernames: addy.io and Fastmail on-the-fly aliases ---------- */
const _genUser = genUser;
MODES.username = function () {
  const st = $('u-style').value;
  if (st === 'addy' || st === 'fastmail') {
    const u = ($('u-addy').value.trim() || 'yourname').toLowerCase().replace(/[^a-z0-9._-]/g, '');
    const tag = pick(ADJ) + '.' + pick(ANIMAL) + fromSet(DI, 3);
    return st === 'addy' ? { v: `${tag}@${u}.anonaddy.com`, bits: L2(ADJ) + L2(ANIMAL) + 3 * LOG2_10, extra: 'addy.io creates this alias the first time mail arrives, so no API key is needed. Newer accounts may use a different domain: check your addy.io dashboard.' }
      : { v: `${tag}@${u}.fastmail.com`, bits: L2(ADJ) + L2(ANIMAL) + 3 * LOG2_10, extra: 'Works if subdomain addressing is on in Fastmail\'s settings; Fastmail also accepts it for custom domains.' };
  }
  return _genUser();
};

/* ---------- edit the output with live re-scoring ---------- */
$('editbtn').onclick = () => {
  const ed = $('pwedit'), open = ed.hidden;
  ed.hidden = !open; $('editbtn').setAttribute('aria-pressed', open);
  if (open) { ed.value = cur[0] || ''; ed.focus(); }
};
$('pwedit').addEventListener('input', () => {
  const v = $('pwedit').value; cur = [v]; curCopy = null;
  curBits = v ? (window.zxcvbn ? zxcvbn(v.slice(0, 100)).guesses_log10 * Math.log2(10) : Array.from(v).length * 3) : 0;
  render('', 'Edited by you, so strength is now a pattern-based estimate (zxcvbn), not the generator\'s exact figure.');
});

/* ---------- pool display ---------- */
function showPool() {
  if (mode !== 'random' || $('r-rolls').value.trim()) { $('r-pool').textContent = ''; return; }
  let P; try { P = randomPlan(); } catch (e) { return; }
  const red = ['r-uniq', 'r-nocons', 'r-noseq', 'r-startl', 'r-edges'].filter(on).length + (num('r-maxcons', 0, 20, 0) ? 1 : 0);
  const sample = P.pool.slice(0, 120).join('');
  $('r-pool').innerHTML = `Drawing from <b>${P.pool.length}</b> characters (${Math.log2(Math.max(P.pool.length, 1)).toFixed(2)} bits each): <code>${esc(sample)}${P.pool.length > 120 ? '…' : ''}</code>${red ? `<br>⚠ ${red} rule${red > 1 ? 's' : ''} above trade a little strength for compatibility; the bits shown are an upper bound.` : ''}`;
}

/* ---------- entropy mixer (KeePass-style) ---------- */
const MS = new Uint32Array(4); crypto.getRandomValues(MS);
let mixBits = 0, mixLast = 0;
const fmix = h => { h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };
function mixAbsorb(...vals) { vals.forEach((v, k) => { const i = (mixLast + k) & 3; MS[i] = fmix(MS[i] ^ (v >>> 0) ^ Math.imul(MS[(i + 1) & 3], 0x9e3779b1)); }); mixLast = (mixLast + vals.length) & 3; }
function mixNext() { const r = Math.imul(((MS[1] * 5) << 7 | (MS[1] * 5) >>> 25), 9) >>> 0, t = MS[1] << 9; MS[2] ^= MS[0]; MS[3] ^= MS[1]; MS[1] ^= MS[2]; MS[0] ^= MS[3]; MS[2] ^= t; MS[3] = (MS[3] << 11) | (MS[3] >>> 21); return r; }
let mixPrevT = 0;
function mixEvent(a, b) {
  const t = performance.now(), d = t - mixPrevT; mixPrevT = t;
  mixAbsorb(Math.floor(t * 1000), a, b, Math.floor(d * 1e6));
  if (d > 4) mixBits = Math.min(256, mixBits + 1.5);
  window.__ksMix = mixNext;
  $('mx-bar').style.width = mixBits / 256 * 100 + '%';
  $('mx-out').textContent = mixBits >= 256 ? 'Collected about 256 bits of your own randomness. It is now mixed into everything this page generates.' : `About ${Math.round(mixBits)} bits of your randomness mixed in so far.`;
}
$('mx-pad').addEventListener('pointermove', e => mixEvent(e.clientX * 65536 + e.clientY, e.pressure * 1e6));
$('mx-pad').addEventListener('keydown', e => mixEvent(e.keyCode * 7919 + e.key.length, e.timeStamp * 1000));
$('mx-pad').addEventListener('touchmove', e => { const t = e.touches[0]; if (t) mixEvent(t.clientX * 65536 + t.clientY, t.force * 1e6); }, { passive: true });

/* ---------- command-line equivalents ---------- */
function cliRender() {
  const n = num('r-lenn', 4, 4096, 20), w = Math.max(3, num('p-nn', 1, 64, 6));
  const L = [
    ['macOS / Linux', `LC_ALL=C tr -dc 'A-Za-z0-9!@#$%^&*_=+-' </dev/urandom | head -c ${n}; echo`],
    ['OpenSSL', `openssl rand -base64 ${Math.ceil(n * 3 / 4)} | head -c ${n}; echo`],
    ['Python', `python3 -c "import secrets,string as s;a=s.ascii_letters+s.digits+'!@#$%^&*';print(''.join(secrets.choice(a) for _ in range(${n})))"`],
    ['PowerShell 7', `$a=[char[]]'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';-join(1..${n}|%{$a[[Security.Cryptography.RandomNumberGenerator]::GetInt32($a.Length)]})`],
    ['Node.js', `node -e "console.log(require('crypto').randomBytes(${Math.ceil(n * 3 / 4)}).toString('base64url').slice(0,${n}))"`],
    ['pwgen', `pwgen -sy ${n} 1`],
    ['KeePassXC CLI', `keepassxc-cli generate -L ${n} -lUns`],
    ['Bitwarden CLI', `bw generate -ulns --length ${Math.min(Math.max(n, 5), 128)}`],
    ['Passphrase', `keepassxc-cli diceware -W ${w}`],
    ['Passphrase (bw)', `bw generate -p --words ${w} --separator - --capitalize --includeNumber`]
  ];
  $('cli-out').innerHTML = L.map(([k, v], i) => `<span>${k}</span><code>${esc(v)}</code><button type="button" data-cli="${i}">Copy</button>`).join('');
  $('cli-out').onclick = e => { const b = e.target.closest('button[data-cli]'); if (b) copyText(L[+b.dataset.cli][1]); };
}
cliRender();
['r-lenn', 'r-len', 'p-nn', 'p-n'].forEach(id => $(id).addEventListener('input', cliRender));


/* ================= EXTENSIONS, ROUND 4 ================= */

/* ---------- attacker model (hashcat RTX 4090 benchmarks) ---------- */
const HASHR = { md5: [163e9, 'MD5'], ntlm: [300e9, 'NTLM'], sha1: [49.5e9, 'SHA-1'], sha512: [7.2e9, 'SHA-512'], bc5: [2e5, 'bcrypt cost 5'], bc10: [6250, 'bcrypt cost 10'], bc12: [1562.5, 'bcrypt cost 12'], wpa: [2.5e6, 'WPA2'], zip: [2.33e6, '7-Zip'], tc: [1.82e6, 'TrueCrypt'] };
let lastLg = null;
function atkRender() {
  const o = $('atk-out'); if (!o) return;
  if (lastLg == null) { o.textContent = ''; return; }
  const [r, n] = HASHR[$('atk-hash').value], g = +$('atk-hw').value, rate = r * g;
  o.innerHTML = `<b>Your scenario:</b> ${esc(n)} on ${g.toLocaleString()} GPU${g > 1 ? 's' : ''} (${rate >= 1e15 ? +(rate / 1e15).toPrecision(3) + ' quadrillion' : rate >= 1e12 ? +(rate / 1e12).toPrecision(3) + ' trillion' : rate >= 1e9 ? +(rate / 1e9).toPrecision(3) + ' billion' : rate >= 1e6 ? +(rate / 1e6).toPrecision(3) + ' million' : Math.round(rate).toLocaleString()} guesses/s) needs about <b>${fmtLogSec(lastLg - Math.log10(rate))}</b> on average.`;
}
['atk-hash', 'atk-hw'].forEach(id => $(id).addEventListener('change', () => { atkRender(); try { localStorage.setItem('keysmith-' + id, $(id).value); } catch (e) { } }));
try { ['atk-hash', 'atk-hw'].forEach(id => { const v = localStorage.getItem('keysmith-' + id); if (v) $(id).value = v; }); } catch (e) { }

/* ---------- interface languages ---------- */
const I18N_EN = ['Generate', 'Situations', 'Check strength', 'Audit', 'Tools', 'Learn', 'Cut a password for anything', "Random passwords, passphrases, memorable sentences, PINs, Wi-Fi keys, API tokens, usernames and more, all made with your browser's cryptographic random generator. Nothing you generate or type here leaves this page.", 'Works offline', 'No tracking, no network calls', 'Random', 'Passphrase', 'Memorable', 'Pronounceable', 'PIN', 'Unlock pattern', 'Pattern', 'Wi-Fi', 'Keys & tokens', 'SSH & key pairs', 'Seed phrase', 'Password card', 'Username', 'Security answers', 'Master-password', 'Copy', 'Colours', 'Spell out', 'QR code', 'Read aloud', 'Download', 'Character positions', 'Larger text', 'Readable font', 'Edit it', 'Wipe this page', 'Pick your situation', 'Check a password you already use', 'Audit all your passwords', 'Workbench', 'What actually makes a password strong', 'Time to crack', 'Meets these policies', "What's inside", 'Recent', 'Scan to phone', 'Spelled out', 'Very weak', 'Weak', 'Fair', 'Strong', 'Very strong', 'Uncrackable', 'How many', 'Random password', 'Memorable & meaningful', 'Attacker', 'Average time', 'Online, rate-limited (100/hour)', 'Online, unthrottled (10/s)', 'Offline, slow hash like bcrypt (10k/s)', 'Offline, fast hash, one GPU (10 billion/s)', 'Cracking rig, fast hash (1 trillion/s)', 'Shape cues', 'Not sure? Answer three questions'];
const I18N_TX = {
  es: ['Generar', 'Situaciones', 'Comprobar fuerza', 'Auditoría', 'Herramientas', 'Aprender', 'Crea una contraseña para todo', 'Contraseñas aleatorias, frases de contraseña, frases memorables, PIN, claves Wi-Fi, tokens de API, nombres de usuario y más, todo creado con el generador aleatorio criptográfico de tu navegador. Nada de lo que generes o escribas aquí sale de esta página.', 'Funciona sin conexión', 'Sin rastreo ni conexiones de red', 'Aleatoria', 'Frase de contraseña', 'Memorable', 'Pronunciable', 'PIN', 'Patrón de desbloqueo', 'Patrón', 'Wi-Fi', 'Claves y tokens', 'SSH y pares de claves', 'Frase semilla', 'Tarjeta de contraseñas', 'Nombre de usuario', 'Respuestas de seguridad', 'Contraseña maestra', 'Copiar', 'Colores', 'Deletrear', 'Código QR', 'Leer en voz alta', 'Descargar', 'Posiciones de caracteres', 'Texto más grande', 'Fuente legible', 'Editar', 'Borrar esta página', 'Elige tu situación', 'Comprueba una contraseña que ya usas', 'Audita todas tus contraseñas', 'Taller', 'Qué hace realmente fuerte una contraseña', 'Tiempo para descifrarla', 'Cumple estas políticas', 'Qué contiene', 'Recientes', 'Escanear con el móvil', 'Deletreada', 'Muy débil', 'Débil', 'Aceptable', 'Fuerte', 'Muy fuerte', 'Indescifrable', 'Cuántas', 'Contraseña aleatoria', 'Memorable y con sentido', 'Atacante', 'Tiempo medio', 'En línea, con límite (100/hora)', 'En línea, sin límite (10/s)', 'Sin conexión, hash lento como bcrypt (10k/s)', 'Sin conexión, hash rápido, una GPU (10 mil millones/s)', 'Equipo de descifrado, hash rápido (1 billón/s)', 'Pistas de forma', '¿No lo tienes claro? Responde tres preguntas'],
  fr: ['Générer', 'Situations', 'Vérifier la force', 'Audit', 'Outils', 'Apprendre', 'Un mot de passe pour tout', "Mots de passe aléatoires, phrases de passe, phrases mémorables, codes PIN, clés Wi-Fi, jetons d'API, noms d'utilisateur et plus encore, tous créés avec le générateur aléatoire cryptographique de votre navigateur. Rien de ce que vous générez ou saisissez ici ne quitte cette page.", 'Fonctionne hors ligne', 'Aucun pistage, aucun appel réseau', 'Aléatoire', 'Phrase de passe', 'Mémorable', 'Prononçable', 'PIN', 'Schéma de déverrouillage', 'Motif', 'Wi-Fi', 'Clés et jetons', 'SSH et paires de clés', 'Phrase de récupération', 'Carte de mots de passe', "Nom d'utilisateur", 'Réponses de sécurité', 'Mot de passe maître', 'Copier', 'Couleurs', 'Épeler', 'Code QR', 'Lire à voix haute', 'Télécharger', 'Positions des caractères', 'Texte plus grand', 'Police lisible', 'Modifier', 'Effacer cette page', 'Choisissez votre situation', 'Vérifiez un mot de passe que vous utilisez déjà', 'Auditez tous vos mots de passe', 'Atelier', 'Ce qui rend vraiment un mot de passe solide', 'Temps pour le casser', 'Conforme à ces politiques', 'Contenu', 'Récents', 'Scanner avec le téléphone', 'Épelé', 'Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort', 'Incassable', 'Combien', 'Mot de passe aléatoire', 'Mémorable et significatif', 'Attaquant', 'Temps moyen', 'En ligne, limité (100/heure)', 'En ligne, sans limite (10/s)', 'Hors ligne, hachage lent type bcrypt (10k/s)', 'Hors ligne, hachage rapide, un GPU (10 milliards/s)', 'Plateforme de cassage, hachage rapide (1 000 milliards/s)', 'Repères de forme', 'Pas sûr ? Répondez à trois questions'],
  de: ['Generieren', 'Situationen', 'Stärke prüfen', 'Prüfung', 'Werkzeuge', 'Wissen', 'Ein Passwort für alles', 'Zufällige Passwörter, Passphrasen, einprägsame Sätze, PINs, WLAN-Schlüssel, API-Tokens, Benutzernamen und mehr, alle mit dem kryptografischen Zufallsgenerator deines Browsers erzeugt. Nichts, was du hier erzeugst oder eingibst, verlässt diese Seite.', 'Funktioniert offline', 'Kein Tracking, keine Netzwerkanfragen', 'Zufällig', 'Passphrase', 'Einprägsam', 'Aussprechbar', 'PIN', 'Entsperrmuster', 'Muster', 'WLAN', 'Schlüssel & Tokens', 'SSH & Schlüsselpaare', 'Seed-Phrase', 'Passwortkarte', 'Benutzername', 'Sicherheitsantworten', 'Master-Passwort', 'Kopieren', 'Farben', 'Buchstabieren', 'QR-Code', 'Vorlesen', 'Herunterladen', 'Zeichenpositionen', 'Größerer Text', 'Lesbare Schrift', 'Bearbeiten', 'Seite löschen', 'Wähle deine Situation', 'Prüfe ein Passwort, das du schon nutzt', 'Prüfe alle deine Passwörter', 'Werkbank', 'Was ein Passwort wirklich stark macht', 'Zeit zum Knacken', 'Erfüllt diese Richtlinien', 'Zusammensetzung', 'Zuletzt', 'Aufs Handy scannen', 'Buchstabiert', 'Sehr schwach', 'Schwach', 'Mittel', 'Stark', 'Sehr stark', 'Unknackbar', 'Wie viele', 'Zufälliges Passwort', 'Einprägsam & bedeutungsvoll', 'Angreifer', 'Durchschnittliche Zeit', 'Online, begrenzt (100/Stunde)', 'Online, unbegrenzt (10/s)', 'Offline, langsamer Hash wie bcrypt (10k/s)', 'Offline, schneller Hash, eine GPU (10 Mrd./s)', 'Knack-Rig, schneller Hash (1 Billion/s)', 'Formhinweise', 'Unsicher? Beantworte drei Fragen'],
  pt: ['Gerar', 'Situações', 'Verificar força', 'Auditoria', 'Ferramentas', 'Aprender', 'Uma senha para tudo', 'Senhas aleatórias, frases-senha, frases memoráveis, PINs, chaves de Wi-Fi, tokens de API, nomes de usuário e muito mais, tudo criado com o gerador aleatório criptográfico do seu navegador. Nada do que você gera ou digita aqui sai desta página.', 'Funciona offline', 'Sem rastreamento nem conexões de rede', 'Aleatória', 'Frase-senha', 'Memorável', 'Pronunciável', 'PIN', 'Padrão de desbloqueio', 'Padrão', 'Wi-Fi', 'Chaves e tokens', 'SSH e pares de chaves', 'Frase semente', 'Cartão de senhas', 'Nome de usuário', 'Respostas de segurança', 'Senha mestra', 'Copiar', 'Cores', 'Soletrar', 'Código QR', 'Ler em voz alta', 'Baixar', 'Posições dos caracteres', 'Texto maior', 'Fonte legível', 'Editar', 'Apagar esta página', 'Escolha sua situação', 'Verifique uma senha que você já usa', 'Audite todas as suas senhas', 'Oficina', 'O que realmente torna uma senha forte', 'Tempo para quebrar', 'Atende a estas políticas', 'Composição', 'Recentes', 'Escanear no celular', 'Soletrada', 'Muito fraca', 'Fraca', 'Razoável', 'Forte', 'Muito forte', 'Inquebrável', 'Quantas', 'Senha aleatória', 'Memorável e significativa', 'Atacante', 'Tempo médio', 'Online, com limite (100/hora)', 'Online, sem limite (10/s)', 'Offline, hash lento como bcrypt (10 mil/s)', 'Offline, hash rápido, uma GPU (10 bilhões/s)', 'Equipamento de quebra, hash rápido (1 trilhão/s)', 'Pistas de forma', 'Na dúvida? Responda três perguntas'],
  ja: ['生成', '用途別', '強度チェック', '一括診断', 'ツール', '学ぶ', 'あらゆる用途のパスワードを', 'ランダムなパスワード、パスフレーズ、覚えやすい文、PIN、Wi-Fiキー、APIトークン、ユーザー名などを、ブラウザの暗号論的乱数生成器で作成します。ここで生成・入力したものはこのページの外に出ません。', 'オフラインで動作', '追跡なし・通信なし', 'ランダム', 'パスフレーズ', '覚えやすい', '発音しやすい', 'PIN', 'ロック解除パターン', 'パターン', 'Wi-Fi', 'キーとトークン', 'SSHと鍵ペア', 'シードフレーズ', 'パスワードカード', 'ユーザー名', '秘密の質問の答え', 'マスターパスワード', 'コピー', '色分け', 'スペルを表示', 'QRコード', '読み上げ', 'ダウンロード', '文字位置', '大きな文字', '読みやすいフォント', '編集', 'このページを消去', '状況を選ぶ', '使用中のパスワードをチェック', 'すべてのパスワードを診断', '作業台', 'パスワードを本当に強くするもの', '解読までの時間', '準拠するポリシー', '内訳', '履歴', 'スマホで読み取る', 'スペル表示', '非常に弱い', '弱い', '普通', '強い', '非常に強い', '解読不能', '個数', 'ランダムパスワード', '覚えやすく意味のある', '攻撃者', '平均時間', 'オンライン・回数制限あり(100回/時)', 'オンライン・制限なし(10回/秒)', 'オフライン・低速ハッシュ(bcrypt等、1万回/秒)', 'オフライン・高速ハッシュ・GPU1枚(100億回/秒)', '解読専用機・高速ハッシュ(1兆回/秒)', '形で区別', '迷ったら3つの質問に答える'],
  zh: ['生成', '使用场景', '检查强度', '批量体检', '工具', '了解', '为任何用途生成密码', '随机密码、密码短语、易记句子、PIN 码、Wi-Fi 密钥、API 令牌、用户名等,全部由浏览器的加密随机数生成器生成。你在这里生成或输入的内容不会离开本页面。', '离线可用', '无跟踪、无网络请求', '随机', '密码短语', '易记', '可发音', 'PIN 码', '解锁图案', '模式', 'Wi-Fi', '密钥与令牌', 'SSH 与密钥对', '助记词', '密码卡', '用户名', '安全问题答案', '主密码', '复制', '彩色', '逐字拼读', '二维码', '朗读', '下载', '字符位置', '放大文字', '易读字体', '编辑', '清除本页', '选择你的场景', '检查你正在使用的密码', '体检你的全部密码', '工作台', '真正让密码变强的是什么', '破解所需时间', '符合这些策略', '构成', '最近', '扫码到手机', '逐字拼读', '非常弱', '弱', '一般', '强', '非常强', '无法破解', '数量', '随机密码', '易记且有意义', '攻击者', '平均时间', '在线,有频率限制(每小时 100 次)', '在线,无限制(每秒 10 次)', '离线,慢速哈希如 bcrypt(每秒 1 万次)', '离线,快速哈希,单 GPU(每秒 100 亿次)', '破解集群,快速哈希(每秒 1 万亿次)', '形状提示', '不确定?回答三个问题']
};
let LANG = 'en', i18nNodes = null;
function T(s) { if (LANG === 'en') return s; const i = I18N_EN.indexOf(s); return i < 0 ? s : I18N_TX[LANG][i] || s; }
function applyLang(l) {
  LANG = I18N_TX[l] ? l : 'en';
  if (!i18nNodes) { i18nNodes = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (t && I18N_EN.includes(t) && !n.parentElement.closest('select,option,textarea,script,style,#pw,#list')) { n.__en = n.nodeValue; i18nNodes.push(n); } } }
  i18nNodes.forEach(n => { const t = n.__en.trim(); n.nodeValue = n.__en.replace(t, T(t)); });
  document.documentElement.lang = LANG;
  try { localStorage.setItem('keysmith-lang', LANG); } catch (e) { }
  if (cur.length) render('', $('extra').innerHTML);
}
$('lang').addEventListener('change', () => applyLang($('lang').value));

/* ---------- shape cues ---------- */
$('shapebtn').onclick = () => tog('shapebtn', 'shape', $('pw'));
try { if (localStorage.getItem('keysmith-shape')) { $('pw').classList.add('shape'); $('shapebtn').setAttribute('aria-pressed', true); } } catch (e) { }

/* ---------- keyboard shortcuts ---------- */
$('keysbtn').onclick = () => { try { $('keyhelp').showModal(); } catch (e) { $('keyhelp').setAttribute('open', ''); } };
$('keyclose').onclick = () => { try { $('keyhelp').close(); } catch (e) { $('keyhelp').removeAttribute('open'); } };
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || $('keyhelp').open) return;
  const k = e.key;
  if (k === '?') { e.preventDefault(); $('keysbtn').click(); }
  else if (k === 'h' || k === 'H') $('hide').click();
  else if (k === 's' || k === 'S') $('spellbtn').click();
  else if (k === 'q' || k === 'Q') $('qrbtn').click();
  else if (k === 'e' || k === 'E') { e.preventDefault(); $('editbtn').click(); }
  else if (k === '/') { e.preventDefault(); $('check').scrollIntoView(); $('ck').focus(); }
  else if (/^[1-9]$/.test(k)) { const b = document.querySelectorAll('.modes button')[+k - 1]; if (b) setMode(b.dataset.mode); }
});

/* ---------- rule-aware replacement (for the audit) ---------- */
function rulesFor(domain) {
  const R = window.SITE_RULES || {}; let key = (domain || '').toLowerCase().replace(/^www\./, '');
  while (key && !R[key]) { const i = key.indexOf('.'); if (i < 0 || !key.slice(i + 1).includes('.')) { key = ''; break; } key = key.slice(i + 1); }
  return key ? { key, o: parseRules(R[key]) } : null;
}
function ruleAware(domain) {
  const f = rulesFor(domain);
  let sets, len, maxc = 0;
  const sym = Array.from(SYMP.common);
  if (!f) { sets = [[UP, 1], [LO, 1], [DI, 1], [SYMP.common, 1]].map(([c, m]) => ({ c: Array.from(c), min: m })); len = 20; }
  else {
    const o = f.o, groups = o.req.concat(o.allow);
    const has = c => !groups.length || groups.some(g => g.named.has(c) || g.named.has('ascii-printable') || g.named.has('unicode'));
    const custom = groups.map(g => g.custom).join('').replace(/[A-Za-z0-9]/g, '');
    const special = groups.some(g => g.named.has('special') || g.named.has('ascii-printable') || g.named.has('unicode')) || !groups.length;
    const sy = chars((special ? SYMP.common : '') + custom).filter(c => c !== ' ');
    const need = n => o.req.some(g => g.named.has(n)) ? 1 : 0;
    sets = [];
    if (has('upper')) sets.push({ c: Array.from(UP), min: need('upper') });
    if (has('lower')) sets.push({ c: Array.from(LO), min: need('lower') });
    if (has('digit')) sets.push({ c: Array.from(DI), min: need('digit') });
    if (sy.length) sets.push({ c: sy, min: need('special') || (o.req.some(g => g.custom && !g.named.size) ? 1 : 0) });
    if (!sets.length) sets = [{ c: Array.from(LO + DI), min: 0 }];
    len = o.max ? Math.min(o.max, Math.max(o.min, 20)) : Math.max(o.min, 20); maxc = o.maxcons || 0;
  }
  const pool = Array.from(new Set(sets.flatMap(s => s.c)));
  for (let t = 0; t < 200; t++) {
    const a = []; sets.forEach(s => { for (let k = 0; k < s.min; k++) a.push(pick(s.c)); });
    while (a.length < len) a.push(pick(pool)); shuffle(a);
    if (maxc) { let run = 1, bad = false; for (let i = 1; i < a.length; i++) { run = a[i] === a[i - 1] ? run + 1 : 1; if (run > maxc) bad = true; } if (bad) continue; }
    return { pw: a.join(''), rule: f ? f.key : '', bits: len * Math.log2(pool.length) };
  }
  return { pw: fromSet(pool, len), rule: f ? f.key : '', bits: len * Math.log2(pool.length) };
}

/* ---------- PASSWORD HEALTH AUDIT ---------- */
function parseCSV(text) {
  const rows = []; let row = [], f = '', q = false; text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; } else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x !== ''));
}
const csvCell = v => /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
let AUD = null;
function domainOf(u) { try { return new URL(/^[a-z]+:\/\//i.test(u) ? u : 'https://' + u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
function audLoad(text) {
  const rows = parseCSV(text);
  if (!rows.length) return null;
  const h = rows[0].map(x => x.trim().toLowerCase());
  const find = re => h.findIndex(x => re.test(x));
  let pi = find(/^(login_)?password$/); if (pi < 0) pi = find(/pass/);
  if (pi < 0 || rows.length < 2 && h.length === 1) return { header: null, entries: text.split(/\r?\n/).map(s => s.trim()).filter(Boolean).map((pw, i) => ({ name: `Password ${i + 1}`, url: '', user: '', pw, row: null })) };
  let ui = find(/^(login_)?username$/); if (ui < 0) ui = find(/user|login$|^login_?name|email/);
  let li = find(/^(login_)?ur[il]$|website|login_uri|^urls?$/); const ni = find(/^(name|title)$/);
  const entries = rows.slice(1).map(r => ({ name: ni >= 0 ? r[ni] : '', url: li >= 0 ? r[li] : '', user: ui >= 0 ? r[ui] : '', pw: r[pi] || '', row: r })).filter(e => e.pw);
  return { header: rows[0], pi, entries };
}
function audRun(text) {
  const D = audLoad(text);
  if (!D || !D.entries.length) { $('aud-sum').innerHTML = '<p class="note">No passwords found. Check that the file is a CSV export with a password column.</p>'; $('aud-res').innerHTML = ''; return; }
  const cnt = new Map(); D.entries.forEach(e => cnt.set(e.pw, (cnt.get(e.pw) || 0) + 1));
  $('aud-sum').innerHTML = `<p class="note">Checking ${D.entries.length.toLocaleString()} passwords…</p>`;
  let i = 0;
  const step = () => {
    const end = Math.min(D.entries.length, i + 150);
    for (; i < end; i++) {
      const e = D.entries[i], p = e.pw, a = Array.from(p);
      const z = window.zxcvbn ? zxcvbn(p.slice(0, 100), [e.user, domainOf(e.url).split('.')[0]].filter(Boolean)) : null;
      e.bits = z ? z.guesses_log10 * Math.log2(10) : a.length * 3; e.score = z ? z.score : (a.length >= 16 ? 4 : a.length >= 12 ? 3 : 1);
      e.br = breachRank(p); e.reuse = cnt.get(p); e.domain = domainOf(e.url);
      const u = (e.user || '').toLowerCase().split('@')[0], core = e.domain.split('.')[0];
      e.issues = [];
      if (e.br > 0) e.issues.push(['Breached', 4]);
      if (e.reuse > 1) e.issues.push([`Reused ×${e.reuse}`, 3]);
      if (e.score <= 2) e.issues.push(['Weak', 3]);
      if (u.length >= 3 && p.toLowerCase().includes(u)) e.issues.push(['Contains username', 2]);
      if (core.length >= 3 && p.toLowerCase().includes(core)) e.issues.push(['Contains site name', 2]);
      if (a.length < 12) e.issues.push(['Short', 1]);
      e.sev = e.issues.reduce((s, x) => s + x[1], 0);
      if (e.sev) { const r = ruleAware(e.domain); e.newpw = r.pw; e.rule = r.rule; e.use = true; }
    }
    if (i < D.entries.length) return setTimeout(step, 0);
    D.entries.sort((x, y) => y.sev - x.sev);
    AUD = D; audRender();
  };
  step();
}
function audRender() {
  const E = AUD.entries, n = E.length, k = f => E.filter(f).length;
  const bad = k(e => e.sev), weak = k(e => e.score <= 2), re = k(e => e.reuse > 1), br = k(e => e.br > 0), sh = k(e => Array.from(e.pw).length < 12);
  const score = Math.round((n - bad) / n * 100);
  $('aud-sum').innerHTML = `<div class="audtop"><div class="tile"><b style="color:${score >= 80 ? 'var(--ok)' : score >= 50 ? 'var(--ochre)' : 'var(--bad)'}">${score}</b><span>Health score out of 100</span></div><div class="tile"><b>${n.toLocaleString()}</b><span>Passwords checked</span></div><div class="tile"><b>${br}</b><span>Found in breaches</span></div><div class="tile"><b>${re}</b><span>Reused</span></div><div class="tile"><b>${weak}</b><span>Weak</span></div><div class="tile"><b>${sh}</b><span>Under 12 characters</span></div></div>
  ${bad ? `<p>Keysmith wrote a replacement for each of the <b>${bad}</b> flagged passwords${E.some(e => e.rule) ? ', following the published rules for sites it knows' : ''}. <b>Change each one on its website first</b>, then import the fixed file into your password manager.</p><div class="presets"><button type="button" id="aud-dl">Download fixed CSV</button><button type="button" id="aud-copy">Copy changes as a list</button><button type="button" id="aud-reveal">Show passwords</button></div>` : '<p style="color:var(--ok)"><b>Every password passed.</b> Nothing weak, reused or breached.</p>'}`;
  const shown = E.slice(0, 500), rev = AUD.reveal;
  $('aud-res').innerHTML = `<div class="scroll"><table id="aud-table" class="stack"><thead><tr><th>Site</th><th>Username</th><th>Password</th><th>Issues</th><th>Strength</th><th>Replacement</th></tr></thead><tbody>${shown.map((e, i) => `<tr><td>${esc(e.domain || e.name || '—')}</td><td>${esc(e.user || '')}</td><td><code>${rev ? esc(e.pw) : '•'.repeat(Math.min(Array.from(e.pw).length, 16))}</code></td><td>${e.issues.length ? e.issues.map(x => `<span class="chipx bad">${esc(x[0])}</span>`).join('') : '<span class="chipx ok">Healthy</span>'}</td><td class="n">≈${Math.round(e.bits)} bits</td><td>${e.newpw ? `<label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-use="${i}" ${e.use ? 'checked' : ''}> <code>${rev ? esc(e.newpw) : '•'.repeat(12)}</code></label><span class="small mut">${e.rule ? 'Follows ' + esc(e.rule) + ' rules' : 'Strong default'}</span> <button type="button" class="btn" data-regen="${i}" style="min-height:30px;font-size:12px;padding:0 8px">New</button> <button type="button" class="btn" data-cp="${i}" style="min-height:30px;font-size:12px;padding:0 8px">Copy</button>` : ''}</td></tr>`).join('')}</tbody></table></div>${n > 500 ? `<p class="note">Showing the 500 most urgent of ${n.toLocaleString()}; the download includes all.</p>` : ''}`;
  const rv = $('aud-reveal'); if (rv) rv.onclick = () => { AUD.reveal = !AUD.reveal; audRender(); };
  const dl = $('aud-dl'); if (dl) dl.onclick = () => saveFile('passwords-fixed.csv', audCsv(), null);
  const cp = $('aud-copy'); if (cp) cp.onclick = () => copyText(E.filter(e => e.newpw && e.use).map(e => `${e.domain || e.name}\t${e.user}\t${e.newpw}`).join('\n'));
}
function audCsv() {
  if (!AUD.header) return 'site,username,password\n' + AUD.entries.map(e => [e.domain || e.name, e.user, e.newpw && e.use ? e.newpw : e.pw].map(csvCell).join(',')).join('\n');
  const out = [AUD.header.map(csvCell).join(',')];
  AUD.entries.forEach(e => { const r = e.row.slice(); if (e.newpw && e.use) r[AUD.pi] = e.newpw; out.push(r.map(csvCell).join(',')); });
  return out.join('\n') + '\n';
}
$('aud-res').addEventListener('click', e => {
  const t = e.target; if (!AUD) return;
  if (t.dataset.regen != null) { const x = AUD.entries[+t.dataset.regen]; const r = ruleAware(x.domain); x.newpw = r.pw; audRender(); }
  if (t.dataset.cp != null) copyText(AUD.entries[+t.dataset.cp].newpw);
});
$('aud-res').addEventListener('change', e => { const t = e.target; if (t.dataset.use != null && AUD) AUD.entries[+t.dataset.use].use = t.checked; });
$('aud-file').onchange = async () => { const f = $('aud-file').files[0]; if (f) audRun(await f.text()); };
$('aud-go').onclick = () => { if ($('aud-paste').value.trim()) audRun($('aud-paste').value); else toast('Choose a CSV file or paste passwords first'); };
$('aud-clear').onclick = () => { AUD = null; $('aud-paste').value = ''; $('aud-file').value = ''; $('aud-sum').innerHTML = ''; $('aud-res').innerHTML = ''; };
$('aud-sample').onclick = () => {
  const s = `name,url,username,password,note\nApple,https://appleid.apple.com,alex@example.com,Summer2024!,\nBank,https://www.chase.com,alex.p,${quickPassword('rand')},\n163 Mail,https://mail.163.com,alexp,password123,\nStreaming,https://netflix.com,alex@example.com,Summer2024!,\nForum,https://forum.example.org,alexp,alexp1990,\nEmail,https://mail.google.com,alex@example.com,${quickPassword('phrase')},\nShop,https://amazon.com,alex@example.com,qwerty12,`;
  $('aud-paste').value = s; audRun(s); toast('Sample data: made-up accounts');
};

/* ---------- guided wizard ---------- */
function wizard(what, how, lim) {
  const R2 = { ...R0 };
  if (what === 'wallet') return ['seed', { 's-n': '24' }, 'A 24-word BIP39 seed phrase: the standard for wallets. Better still, let a hardware wallet generate it.'];
  if (what === 'pin' || lim === 'digits') return ['pin', { 'pin-lenn': what === 'pin' ? 6 : 10, 'pin-common': 1, 'pin-seq': 1, 'pin-rep': 1, 'pin-date': 1, 'pin-kp': 1 }, what === 'pin' ? 'Six digits with every common pattern removed. Use four only if the card or lock allows nothing longer.' : 'Digits only, so length is everything: ten digits, no patterns.'];
  if (what === 'dev') return ['keys', { 'k-fmt': 'api', 'k-bits': '256' }, 'A 256-bit prefixed API key. For a signing secret switch the format to JWT; for a whole app, the .env bundle.'];
  if (what === 'kid') return ['memorable', { 'm-kind': 'story', 'm-tpl': '0', 'm-sep': '', 'm-dig': 2, 'm-sym': lim !== 'nosym' }, 'A silly scene a child can picture and remember. Keep the account behind a parent-managed login if possible.'];
  if (what === 'wifi') return how === 'paste' ? ['wifi', { 'w-style': 'rand63', 'w-sec': 'WPA' }, 'The maximum 63-character key; share it with the QR code so nobody types it.'] : how === 'voice' ? ['wifi', { 'w-style': 'guest', 'w-sec': 'WPA' }, 'Four short words and two digits: easy to read out to guests.'] : ['wifi', { 'w-style': 'rand20', 'w-sec': 'WPA' }, 'Twenty lowercase letters and digits with look-alikes removed: quick on phones and TVs, about 99 bits.'];
  if (what === 'mem') {
    if (lim === '16') return ['passphrase', { ...P0, ...PP['xk-web16'] }, 'A 16-character word-based password. Short limits cost strength, so use a different, longer password anywhere you can.'];
    if (lim === 'nosym') return ['passphrase', { ...P0, 'p-nn': 6, 'p-sep': '', 'p-case': 'cap', 'p-dig': 1 }, 'Six capitalised words run together with a digit: letters and digits only, about 78 bits.'];
    return ['passphrase', { ...P0, 'p-nn': how === 'phone' || how === 'tv' ? 5 : 6, 'p-case': how === 'phone' || how === 'tv' ? 'lower' : 'cap', 'p-dig': how === 'phone' ? 0 : 1, 'p-sep': how === 'voice' ? ' ' : '-' }, 'A passphrase of random words: the strongest thing you can still remember and type.'];
  }
  const len = lim === '16' ? 16 : 20;
  if (how === 'voice') return ['pronounce', { 'n-lenn': lim === '16' ? 16 : 18, 'n-style': 'free', 'n-cap': 'none', 'n-dig': 2, 'n-sym': 0, 'n-hyph': 1, 'n-simple': 1, 'n-flav': 'en' }, 'Pronounceable chunks with no symbols, so nothing gets misheard.'];
  if (how === 'tv') return ['random', { ...R2, 'r-lenn': len, 'r-up': 0, 'r-sy': 0, 'r-sim': 1, 'r-dimin': 2 }, 'Lowercase letters and digits only, look-alikes removed: no Shift on an on-screen keyboard.'];
  if (how === 'phone') return ['random', { ...R2, 'r-lenn': len, 'r-up': 0, 'r-sy': 0, 'r-sim': 1 }, 'Lowercase letters and digits, so you never switch keyboards on a phone.'];
  if (lim === 'nosym') return ['random', { ...R2, 'r-lenn': len, 'r-sy': 0 }, 'Letters and digits only, longer to make up for the missing symbols.'];
  if (how === 'kb') return ['pronounce', { 'n-style': 'apple' }, 'An Apple/1Password-style password: about 70 bits, accepted almost everywhere and easy to type.'];
  return ['random', { ...R2, 'r-lenn': lim === '16' ? 16 : 24 }, 'Fully random with every character type. Your manager fills it in, so length costs you nothing.'];
}
$('wz-go').onclick = () => { const [m, s, why] = wizard($('wz-what').value, $('wz-how').value, $('wz-lim').value); setAll(s); syncVis(); setMode(m); $('wz-out').textContent = why; $('generate').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); toast('Recommendation applied'); };

/* ---------- spaced-repetition trainer ---------- */
const SR_KEY = 'keysmith-learn', SR_INT = [6e5, 36e5, 864e5, 2592e5, 6048e5, 2592e6];
const srRead = () => { try { return JSON.parse(localStorage.getItem(SR_KEY) || '[]'); } catch (e) { return []; } };
const srWrite = a => { try { localStorage.setItem(SR_KEY, JSON.stringify(a)); return true; } catch (e) { toast('This browser won\'t store practice progress'); return false; } };
async function srHash(pw, salt) { const k = await crypto.subtle.importKey('raw', enc(pw), 'PBKDF2', false, ['deriveBits']); return b64big(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, k, 256))); }
const srIn = ms => { const m = Math.round(ms / 6e4); return m < 60 ? `${Math.max(m, 1)} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} days`; };
function srRender() {
  const a = srRead(), now = Date.now();
  $('sr-list').innerHTML = a.length ? a.map((x, i) => { const due = x.due <= now, done = x.step >= SR_INT.length; return `<div class="tile" style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span><b style="font:600 15px Inter,sans-serif;display:inline">${esc(x.label)}</b> · ${x.len} characters · ${'●'.repeat(Math.min(x.step, SR_INT.length))}${'○'.repeat(Math.max(0, SR_INT.length - x.step))}</span><span class="small ${due && !done ? '' : 'mut'}" style="${due && !done ? 'color:var(--rose);font-weight:600' : ''}">${done ? 'Learned' : due ? 'Practise now' : 'Next in ' + srIn(x.due - now)}</span></div>${due && !done ? `<div class="rng" style="margin-top:8px"><input type="password" data-sri="${i}" placeholder="Type it from memory" autocomplete="off" spellcheck="false"><button type="button" class="btn" data-src="${i}">Check</button></div>` : ''}<div class="small" style="margin-top:6px"><button type="button" data-srd="${i}" style="border:0;background:none;color:var(--blue);cursor:pointer;padding:4px 0">Remove</button> <span class="mut" id="srm${i}"></span></div></div>`; }).join('') : '<p class="note">Nothing being learned yet.</p>';
}
$('sr-start').onclick = async () => {
  const pw = cur[0]; if (!pw) { toast('Generate a password first'); return; }
  const salt = bytes(16), a = srRead();
  a.push({ label: $('sr-label').value.trim() || `Password ${a.length + 1}`, salt: b64big(salt), hash: await srHash(pw, salt), len: Array.from(pw).length, step: 0, due: Date.now() + SR_INT[0], created: Date.now() });
  if (srWrite(a)) { $('sr-label').value = ''; srRender(); toast('Practice starts in 10 minutes'); }
};
$('sr-list').addEventListener('click', async e => {
  const t = e.target, a = srRead();
  if (t.dataset.srd != null) { a.splice(+t.dataset.srd, 1); srWrite(a); srRender(); return; }
  if (t.dataset.src != null) {
    const i = +t.dataset.src, x = a[i], inp = document.querySelector(`[data-sri="${i}"]`);
    const ok = (await srHash(inp.value, unb64u(x.salt.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')))) === x.hash;
    if (ok) { x.step++; x.due = Date.now() + (SR_INT[x.step] || 0); } else { x.step = Math.max(0, x.step - 1); x.due = Date.now() + SR_INT[0]; }
    srWrite(a); srRender();
    const m = $('srm' + i); if (m) m.textContent = ok ? (x.step >= SR_INT.length ? 'Learned. Well done.' : `Correct. Next practice in ${srIn(SR_INT[x.step])}.`) : 'Not quite. Look at it again, then try in 10 minutes.';
  }
});
$('sr-list').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.sri != null) { e.preventDefault(); const b = document.querySelector(`[data-src="${e.target.dataset.sri}"]`); if (b) b.click(); } });
srRender();
const srTimer = setInterval(srRender, 60000);
try { const l = localStorage.getItem('keysmith-lang'); if (l && l !== 'en') { $('lang').value = l; setTimeout(() => applyLang(l), 0); } } catch (e) { }


/* ================= EXTENSIONS, ROUND 5 ================= */
function qrSvgOf(text) { try { if (!window.qrcode) return ''; if (qrcode.stringToBytesFuncs) qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; const q = qrcode(0, 'M'); q.addData(text, 'Byte'); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return ''; } }
/* encrypted text as QR */
const _enGo = $('en-go').onclick;
$('en-go').onclick = async () => { await _enGo(); const t = $('en-out').value; const svg = t.startsWith('KS1.') ? qrSvgOf(t) : ''; $('en-qr').innerHTML = svg ? svg.replace('<svg ', '<svg style="background:#fff;border-radius:8px;width:100%;height:auto" ') + '<p class="note small">Scan to carry the locked text; it still needs the share code.</p>' : ''; };

/* bulk passwords for a list of sites */
let BK = [];
function bkCsv() {
  const f = $('bk-fmt').value;
  if (f === 'bitwarden') return 'folder,favorite,type,name,notes,fields,reprompt,login_uri,login_username,login_password,login_totp\n' + BK.map(r => [',,login', csvCell(r.site), '', '', '0', csvCell('https://' + r.site), csvCell(r.user), csvCell(r.pw), ''].join(',')).join('\n') + '\n';
  if (f === 'firefox') return '"url","username","password","httpRealm","formActionOrigin","guid","timeCreated","timeLastUsed","timePasswordChanged"\n' + BK.map(r => [`"https://${r.site}"`, '"' + r.user.replace(/"/g, '""') + '"', '"' + r.pw.replace(/"/g, '""') + '"', '', '""', '', '', '', ''].join(',')).join('\n') + '\n';
  if (f === 'keepass') return '"Group","Title","Username","Password","URL","Notes"\n' + BK.map(r => ['"Keysmith"', '"' + r.site + '"', '"' + r.user.replace(/"/g, '""') + '"', '"' + r.pw.replace(/"/g, '""') + '"', `"https://${r.site}"`, '""'].join(',')).join('\n') + '\n';
  return 'name,url,username,password,note\n' + BK.map(r => [r.site, 'https://' + r.site, r.user, r.pw, r.rule ? 'Follows ' + r.rule + ' rules' : ''].map(csvCell).join(',')).join('\n') + '\n';
}
$('bk-go').onclick = () => {
  const def = $('bk-user').value.trim();
  BK = $('bk-sites').value.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => { const [s, u] = l.split(/[,\t;]/).map(x => (x || '').trim()); const site = domainOf(s) || s; const r = ruleAware(site); return { site, user: u || def, pw: r.pw, rule: r.rule, bits: r.bits }; });
  if (!BK.length) { $('bk-out').textContent = 'Type at least one site.'; return; }
  $('bk-out').innerHTML = `<table style="margin-top:8px"><thead><tr><th>Site</th><th>Password</th><th>Rules</th></tr></thead><tbody>${BK.map(r => `<tr><td>${esc(r.site)}</td><td><code>${hidden ? '•'.repeat(12) : esc(r.pw)}</code></td><td class="mut">${r.rule ? esc(r.rule) : 'strong default'}</td></tr>`).join('')}</tbody></table><p class="note">Set each password on its site, then import the CSV.</p>`;
};
$('bk-dl').onclick = () => { if (!BK.length) $('bk-go').click(); if (BK.length) saveFile('keysmith-passwords.csv', bkCsv(), bkCsv()); };
$('bk-copy').onclick = () => { if (!BK.length) $('bk-go').click(); if (BK.length) copyText(bkCsv()); };

/* emergency kit */
$('ek-go').onclick = async () => {
  const W = 1240, H = 1754, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#1d2bd8'; g.fillRect(0, 0, W, 18);
  g.fillStyle = '#14110f'; g.font = '600 64px Spectral, Georgia, serif'; g.fillText('Emergency kit', 90, 150);
  g.font = '28px Inter, sans-serif'; g.fillStyle = '#5d5a66'; g.fillText(`Made ${new Date().toLocaleDateString()} with Keysmith. Keep it somewhere safe and private.`, 90, 205);
  const field = (label, value, y, mono) => { g.fillStyle = '#5d5a66'; g.font = '26px Inter, sans-serif'; g.fillText(label, 90, y); g.strokeStyle = '#c9c8d3'; g.lineWidth = 2; g.beginPath(); g.moveTo(90, y + 70); g.lineTo(W - 90, y + 70); g.stroke(); if (value) { g.fillStyle = '#14110f'; g.font = (mono ? '40px "JetBrains Mono", monospace' : '600 40px Inter, sans-serif'); const lines = value.match(/.{1,40}/g) || []; lines.slice(0, 2).forEach((l, i) => g.fillText(l, 90, y + 56 + i * 52)); } };
  field('Account or service', $('ek-svc').value, 300); field('Sign-in email or username', $('ek-user').value, 440);
  field('Password', $('ek-pw').checked ? (cur[0] || '') : '', 580, true);
  g.fillStyle = '#5d5a66'; g.font = '26px Inter, sans-serif'; g.fillText('Recovery codes or secret key', 90, 800);
  g.fillStyle = '#14110f'; g.font = '34px "JetBrains Mono", monospace'; ($('ek-codes').value || '').split(/\r?\n/).filter(Boolean).slice(0, 14).forEach((l, i) => g.fillText(l.slice(0, 44), 90, 860 + i * 48));
  g.strokeStyle = '#c9c8d3'; g.strokeRect(70, 770, W - 140, 720);
  g.fillStyle = '#5d5a66'; g.font = '24px Inter, sans-serif';
  ['Store this sheet with your passport or will, or give a sealed copy to someone you trust.', 'Never photograph it or keep it in cloud storage.', 'If it is lost or seen, change the password and make a new kit.'].forEach((l, i) => g.fillText('• ' + l, 90, 1560 + i * 40));
  saveFile('emergency-kit.png', await canvasBlob(c));
};

/* ---------- start ---------- */
const startMode = load();
syncVis(); ec(); he(); setMode(startMode);
window.addEventListener('zx', () => { generate(); checkPw(); });
}
