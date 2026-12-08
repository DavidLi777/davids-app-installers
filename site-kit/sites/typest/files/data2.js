/* typest — expanded content (v2) */
(() => {
const D = T.data;
const BLOCK = new Set(['sex','gun','weapon','kill','die','drug','death','dead','attack','shoot','shot','victim','cancer','threat']);
D.words.english = [...new Set(D.words.english.concat(`able above accept across act actually address admit adult affect afraid against agent ago ahead allow almost alone along already although always amount analysis animal another answer anyone anything appear apply approach argue around arrive article artist ask assume attack attorney audience author authority avoid away bad bag ball bank bar base beat beautiful bed before behavior behind benefit beyond bill billion bit blood board born both box brother budget building but buy call camera campaign cancer candidate capital card career carry catch cell century chance character charge check child choice church citizen claim clearly coach collection color commercial common compare concern condition conference congress consumer contain cost could country course cover crime cultural cup current customer cut daughter deal debate decade deep defense degree describe design despite detail determine die dinner direction discover discuss disease do down draw drive drop early east eat economic edge effort eight either election else employee enjoy enough enter especially establish evening ever every everybody exactly example executive exist expert explain eye fail fall family far fast fear federal feel feeling few fight fill film final finally find finger finish firm fish five floor focus food foot form former forward four friend front fund future garden gas general generation glass goal government great ground group guess gun half hang hard he heat heavy her here herself himself hit hold hospital hotel however human hundred husband identify imagine impact important improve in increase indeed indicate individual inside instead institution interview investment itself join just key kitchen knowledge land language large last late later laugh lawyer lay learn least leave left leg less letter lie likely list little live long loss low machine magazine maintain major majority manage management manager many marriage material maybe mean measure media meeting memory mention message method middle might military million mission modern moment more most mouth movement much must myself national near nearly necessary network nice none nor note nothing notice occur off often oh ok once only open operation opportunity option order organization outside own owner page pain painting paper particular partner pass patient pattern peace per perform perhaps period phone physical pick piece plant pm politics poor popular positive possible pressure pretty prevent probably problem process professional professor property protect prove public pull purpose put quality quickly quite race radio range rather really receive recently recognize reduce reflect region relate remain remove represent republican require resource respond response rest reveal rich rise risk rock rule safe same save scene science scientist score seat second section security seek sell senior series serious set seven several sex shake share shoot short shot should shoulder sign significant simply since sing sister situation six size skill skin smile so social soldier some somebody someone something sometimes sort sound south southern speak specific speech spend sport spring staff stage standard state statement station stock store strategy strong structure student stuff style subject success successful such suddenly suffer summer sure surface table talk task teach teacher television tell ten tend term thank that themselves theory thing third those though thought thousand threat three through throughout throw thus today together tonight too top total tough toward trade training travel treat treatment trial trip trouble true try TV twenty under unit until upon usually various very victim visit vote wait walk want watch way weapon wear weight west western whatever whether while whole whom whose why wide wind wish within without woman wonder worry write writer yard yeah yes yet young yourself`.split(/\s+/).filter(w => w === w.toLowerCase())))].filter(w => w && !BLOCK.has(w));
Object.assign(D.words, {
  russian: 'и в не на я быть он с что а по это она этот к но они мы как из у который то за свой весь год от так о для ты же все тот мочь вы человек такой его сказать только или ещё бы себя один как уже до время если сам когда другой вот говорить наш мой знать стать при чтобы дело жизнь кто первый очень два день её новый рука даже во со раз где там под можно ну какой после их работа без самый потом надо хотеть ли слово идти большой должен место иметь ничто'.split(' '),
  polish: 'i w nie na się z to że do jest co jak o tak ale po za od jego już tylko by dla może czy był jej ich go jako są ten ma przez gdy będzie który ze także był bardzo jeszcze wszystko teraz tym tego jednak nawet tu tam kiedy więc mnie dzień czas życie dom praca rok miasto ręka oko woda świat człowiek dziecko szkoła droga'.split(' '),
  swedish: 'och i att det som en på är av för med till den har de inte om ett han men var jag sig från vi så kan man när år säger hon under också efter eller nu sin där vid mot ska skulle kommer ut får finns vara hade alla andra mycket än här då sedan över bara in blir upp även vad få två vill hus dag tid liv barn land stad vatten arbete väg hand värld människa'.split(' '),
  turkish: 'bir ve bu da için de ne o çok ile gibi ama daha var ben sen en kadar olarak her şey sonra kendi yok iyi büyük zaman gün yıl insan iş el göz ev su yol dünya çocuk kadın adam şimdi önce yeni bütün hiç bile nasıl neden şu orada burada güzel küçük uzun kısa sıcak soğuk yazı okul kitap kapı'.split(' '),
  indonesian: 'yang dan di itu dengan untuk tidak ini dari dalam akan pada juga saya ke karena tersebut bisa ada mereka lebih kami sudah atau hanya oleh kita seperti harus jika telah orang banyak namun baru masih apa bahwa tahun hari rumah kerja tangan mata air jalan dunia anak kota waktu besar kecil baik'.split(' '),
  programming: 'function variable array object string number boolean null undefined return class method interface module import export async await promise callback closure scope loop iterate index pointer reference compile runtime syntax parser token lexer stack queue heap tree graph node hash map set vector matrix recursion algorithm complexity database query schema migration server client request response endpoint header payload cache buffer stream thread process mutex deadlock kernel shell terminal commit branch merge rebase deploy container cluster debug exception'.split(' '),
  medical: 'patient diagnosis treatment symptom prescription dosage chronic acute infection inflammation cardiac pulmonary respiratory neurology oncology pediatric surgery anesthesia biopsy allergy antibiotic vaccine immune hypertension diabetes insulin glucose cholesterol fracture ligament tendon cartilage vertebra abdomen thorax artery vein capillary hemoglobin plasma platelet nausea fever fatigue therapy rehabilitation prognosis triage discharge admission referral'.split(' '),
  legal: 'plaintiff defendant attorney counsel statute regulation contract clause liability negligence damages verdict judgment appeal jurisdiction testimony witness evidence affidavit subpoena deposition settlement arbitration mediation indemnity warranty breach tort precedent hearing motion petition injunction custody probate estate trust lease tenant landlord compliance amendment'.split(' '),
  business: 'revenue profit margin budget forecast invoice quarterly strategy stakeholder meeting agenda deadline deliverable proposal client vendor supplier contract negotiation marketing sales pipeline customer retention acquisition growth metrics analytics dashboard report presentation spreadsheet workflow onboarding payroll benefits compliance logistics inventory procurement operations leadership management executive director employee hiring'.split(' ')
});
Object.assign(D.langNames, {russian:'Русский', polish:'Polski', swedish:'Svenska', turkish:'Türkçe', indonesian:'Bahasa Indonesia', programming:'Word list: programming', medical:'Word list: medical', legal:'Word list: legal', business:'Word list: business'});

D.quotes.push(
 {t:'To be, or not to be, that is the question.', s:'Shakespeare, Hamlet'},
 {t:'The fault, dear Brutus, is not in our stars, but in ourselves.', s:'Shakespeare, Julius Caesar'},
 {t:'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness.', s:'Dickens, A Tale of Two Cities (1859)'},
 {t:'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.', s:'Austen, Pride and Prejudice (1813)'},
 {t:'Call me Ishmael.', s:'Melville, Moby-Dick (1851)'},
 {t:'Happy families are all alike; every unhappy family is unhappy in its own way.', s:'Tolstoy, Anna Karenina (trans.)'},
 {t:'Not all those who wander are lost.', s:'Proverb'},
 {t:'Haste makes waste.', s:'Proverb'},
 {t:'The pen is mightier than the sword.', s:'Bulwer-Lytton (1839)'},
 {t:'Knowledge is power.', s:'Francis Bacon (trans.)'},
 {t:'I think, therefore I am.', s:'Descartes (trans.)'},
 {t:'Hope is the thing with feathers that perches in the soul.', s:'Emily Dickinson'},
 {t:'Two roads diverged in a wood, and I took the one less traveled by, and that has made all the difference.', s:'Robert Frost (1916)'},
 {t:'The only way to learn a new skill is to be willing to be bad at it for a while, then a little less bad, then quietly good.', s:'typest original'},
 {t:'Your keyboard has more than a hundred keys, but most of the work is done by the same thirty. Learn those thirty by heart and the rest will follow.', s:'typest original'},
 {t:'The lighthouse keeper logged every ship that passed: name, flag, time, weather. In forty years he never missed a line, and the logbook filled an entire wall of the tower.', s:'typest original'},
 {t:'When the snow finally melted, the village discovered that someone had planted a thousand tulip bulbs along the river during the winter, and nobody ever admitted to doing it.', s:'typest original'},
 {t:'A good habit is a promise you keep to yourself so often that you forget you ever made it.', s:'typest original'},
 {t:'Measure twice, cut once.', s:'Proverb'},
 {t:'Where there is a will, there is a way.', s:'Proverb'},
 {t:'Practice is the best of all instructors.', s:'Publilius Syrus (trans.)'}
);
D.sentences.push(
 'The train to Lisbon leaves from platform 4 at 8:15 every morning.',
 'Please reply to this email by noon so we can confirm the venue.',
 'Our quarterly revenue grew 12% while costs stayed almost flat.',
 'The recipe calls for two cups of flour, one egg and a pinch of salt.',
 'Remember to back up your files before installing the update.',
 'Jazz musicians practise scales for years so they can forget them on stage.',
 'Bright kites danced above the beach as the tide rolled slowly in.',
 'Every Friday the team shares one win, one lesson and one question.',
 'The museum added a new wing for modern sculpture last spring.',
 'If the light turns red, wait; if it turns green, look both ways anyway.'
);

D.layouts.uk = {name:'UK QWERTY', note:'British ISO variant: " and @ swap places, £ is Shift+3, and # sits beside Enter.',
  rows:[["`1234567890-=","¬!\"£$%^&*()_+"],["qwertyuiop[]#","QWERTYUIOP{}~"],["asdfghjkl;'","ASDFGHJKL:@"],["zxcvbnm,./","ZXCVBNM<>?"]]};
D.layouts.spanish = {name:'Spanish (Spain)', note:'ISO layout with Ñ on the home row and dead keys for accents (´ then a = á).',
  rows:[["º1234567890'¡","ª!\"·$%&/()=?¿"],["qwertyuiop`+ç","QWERTYUIOP^*Ç"],["asdfghjklñ´","ASDFGHJKLÑ¨"],["zxcvbnm,.-","ZXCVBNM;:_"]]};
D.layouts.italian = {name:'Italian', note:'Accented vowels (è ò à ù ì) have their own keys.',
  rows:[["\\1234567890'ì","|!\"£$%&/()=?^"],["qwertyuiopè+ù","QWERTYUIOPé*§"],["asdfghjklòà","ASDFGHJKLç°"],["zxcvbnm,.-","ZXCVBNM;:_"]]};
D.layouts.swedish = {name:'Swedish / Nordic', note:'Å, Ö and Ä sit to the right of the letters; Finnish uses the same arrangement.',
  rows:[["§1234567890+´","½!\"#¤%&/()=?`"],["qwertyuiopå¨'","QWERTYUIOPÅ^*"],["asdfghjklöä","ASDFGHJKLÖÄ"],["zxcvbnm,.-","ZXCVBNM;:_"]]};
D.layouts.russian = {name:'Russian (ЙЦУКЕН)', note:'The standard Cyrillic layout used in Russia and many neighbouring countries.',
  rows:[["ё1234567890-=","Ё!\"№;%:?*()_+"],["йцукенгшщзхъ\\","ЙЦУКЕНГШЩЗХЪ/"],["фывапролджэ","ФЫВАПРОЛДЖЭ"],["ячсмитьбю.","ЯЧСМИТЬБЮ,"]]};
D.layoutLang = {azerty:'french', qwertz:'german', spanish:'spanish', italian:'italian', swedish:'swedish', russian:'russian'};

D.resources = [
 ['Learn the craft', [['Touch typing (Wikipedia)', 'https://en.wikipedia.org/wiki/Touch_typing', 'History and method of typing without looking.'], ['Words per minute (Wikipedia)', 'https://en.wikipedia.org/wiki/Words_per_minute', 'How typing speed is measured and typical ranges.'], ['Keyboard layout (Wikipedia)', 'https://en.wikipedia.org/wiki/Keyboard_layout', 'Every major national and alternative layout explained.']]],
 ['Alternative layouts', [['Colemak', 'https://colemak.com', 'Official site with installers for every OS.'], ['Colemak Mod-DH', 'https://colemakmods.github.io/mod-dh/', 'The DH variant, including ANSI, ISO and matrix versions.'], ['Workman', 'https://workmanlayout.org', 'Design notes and downloads.'], ['Dvorak (Wikipedia)', 'https://en.wikipedia.org/wiki/Dvorak_keyboard_layout', 'History, variants and research.']]],
 ['Custom keyboards & firmware', [['QMK Firmware docs', 'https://docs.qmk.fm', 'Open-source firmware for remapping and layers.'], ['VIA', 'https://www.caniusevia.com', 'Remap supported keyboards live in the browser.'], ['ZMK Firmware', 'https://zmk.dev', 'Wireless-first open firmware.'], ['Keyboard Layout Editor', 'http://www.keyboard-layout-editor.com', 'Design and share keyboard layouts visually.']]],
 ['Stenography & chording', [['Open Steno Project', 'https://www.openstenoproject.org', 'Free stenography software (Plover) and lessons.']]],
 ['Ergonomics & health', [['OSHA computer workstations eTool', 'https://www.osha.gov/etools/computer-workstations', 'Posture, chair, monitor and keyboard guidance.']]],
 ['Communities', [['r/MechanicalKeyboards', 'https://www.reddit.com/r/MechanicalKeyboards/', 'Builds, switches and buying advice.'], ['r/typing', 'https://www.reddit.com/r/typing/', 'Practice tips and progress posts.'], ['Geekhack', 'https://geekhack.org', 'Long-running keyboard enthusiast forum.']]]
];

D.history = [
 ['1868', 'Christopher Latham Sholes patents a "type-writer" in the United States.'],
 ['1874', 'The Sholes & Glidden typewriter, made by Remington, goes on sale with the QWERTY arrangement.'],
 ['1878', 'The Remington No. 2 adds a Shift key, so one machine types both upper and lower case.'],
 ['1888', 'Frank McGurrin, typing from memory without looking, wins a famous contest in Cincinnati and popularises touch typing.'],
 ['1936', 'August Dvorak and William Dealey patent the Dvorak Simplified Keyboard.'],
 ['1961', 'IBM introduces the Selectric with its spinning "golf ball" type element.'],
 ['1980s', 'Personal computers make the keyboard an everyday tool; the 101-key layout becomes the PC standard.'],
 ['2006', 'Shai Coleman releases Colemak.'],
 ['2010s', 'Custom mechanical keyboards, open firmware (QMK) and online typing tests take off.']
];
D.asciiCtl = ['NUL','SOH','STX','ETX','EOT','ENQ','ACK','BEL','BS','TAB','LF','VT','FF','CR','SO','SI','DLE','DC1','DC2','DC3','DC4','NAK','SYN','ETB','CAN','EM','SUB','ESC','FS','GS','RS','US'];

D.orientation = [
 {title:'Meet your keyboard', html:'<p>Your keyboard has four groups: the <b>letter keys</b> in the middle, the <b>number row</b> above them, <b>modifier keys</b> (Shift, Ctrl, Alt/Option, Cmd/Win) around the edges, and on larger boards a <b>number pad</b> on the right.</p><p>Touch typing means each finger owns a column of keys. You never look down: your fingers learn the distances.</p>'},
 {title:'Posture & hand position', html:'<ul><li>Sit upright, feet flat, shoulders loose.</li><li>Elbows at about 90°, forearms level, wrists straight and floating.</li><li>Fingers curved, resting lightly on the home row. Thumbs hover over Space.</li></ul>'},
 {title:'The home row & the bumps', html:'<p>Find the two keys with small raised bumps — your index fingers live there. The other fingers line up beside them. After every reach, return home. That single habit is what makes touch typing work.</p><p>Watch the on-screen keyboard and the hands below it: the yellow key and the glowing finger show what to press next.</p>'},
 {title:'How lessons, stars & goals work', html:'<p>Each lesson has a speed and accuracy goal. <b>One star</b> passes it, <b>two stars</b> meet the goal and <b>three stars</b> beat it comfortably. Accuracy matters more than speed early on: aim for 95% or better.</p><p>Press <kbd>Tab</kbd> or <kbd>Esc</kbd> at any time to restart, and <kbd>Enter</kbd> after a lesson to continue.</p>'},
 {title:'Read ahead, keep a rhythm', html:'<p>Good typists look one or two words ahead of their fingers and type at an even tempo. If you keep making the same mistake, slow down until it disappears — speed returns quickly once the movement is correct.</p>'}
];
})();
