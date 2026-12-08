/* typest — content data */
window.T = window.T || {};
(() => {
const D = T.data = {};

D.words = {
  english: `the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us is was are been has had were said did made find long down very still between should never call world school life hand part place case week company system program question during number night point home water room mother area money story fact month lot right study book eye job word business issue side kind head house service friend father power hour game line end member law car city community name president team minute idea kid body information back parent face others level office door health person art war history party result change morning reason research girl guy moment air teacher force education foot boy age policy music market sense nation plan college interest death experience effect class control care field development role effort rate heart drug show leader light voice wife police mind price report decision son view relationship town road arm difference thank value building action model season society tax director position player record paper space ground form event official matter center couple site project activity star table need court oil situation cost industry figure street image phone data picture practice piece land product doctor wall patient worker news test movie north love support technology step baby computer type attention film tree source organization hair window evidence population truth song energy chair nature truck boat sea green blue red black white small large great little old big high different local real best better sure free full special easy clear recent certain personal open red difficult available likely short single medical current wrong private past foreign fine common poor natural significant similar hot dead central happy serious ready simple left physical general environmental financial blue democratic dark various entire close legal religious cold final main huge popular traditional cultural keep let begin seem help talk turn start show hear play run move live believe hold bring happen write provide sit stand lose pay meet include continue set learn lead understand watch follow stop create speak read allow add spend grow open walk win offer remember consider appear buy wait serve die send expect build stay fall cut reach kill remain suggest raise pass sell require decide return explain hope develop carry break receive agree support hit produce eat cover catch draw choose cause point listen realize place close involve thank wonder push fly jump quick brown fox lazy dog river music dance laugh smile dream cloud storm earth fire stone silver gold forest garden planet rocket ocean island mountain valley bridge castle dragon wizard puzzle rhythm keyboard finger typing speed swift bright calm brave clever gentle honest proud quiet wild warm fresh crisp sharp smooth sweet bold`.split(/\s+/),
  spanish: `de la que el en y a los se del las un por con no una su para es al lo como más pero sus le ya o este fue porque esta entre cuando muy sin sobre también me hasta hay donde quien desde todo nos durante todos uno les ni contra otros ese eso ante ellos e esto mí antes algunos qué unos yo otro otras otra él tanto esa estos mucho quienes nada muchos cual poco ella estar estas algunas algo nosotros casa tiempo vida mundo día hombre año vez parte niño agua noche ciudad amigo trabajo mujer libro tierra fuego camino cielo mar sol luna`.split(/\s+/),
  french: `le de un être et à il avoir ne je son que se qui ce dans en du elle au pour pas que vous par sur faire plus dire me on mon lui nous comme mais pouvoir avec tout y aller voir en bien où sans tu ou leur homme si deux mari moi vouloir te femme venir quand grand celui notre devoir là jour prendre même votre tout rien petit encore aussi quelque dont tout mer trouver donner temps ça peu même falloir sous parler alors main chose ton mettre vie savoir yeux passer autre après regarder toujours puis jamais cela aimer non heure croire cent monde`.split(/\s+/),
  german: `der die und in den von zu das mit sich des auf für ist im dem nicht ein eine als auch es an werden aus er hat dass sie nach wird bei einer um am sind noch wie einem über einen so zum war haben nur oder aber vor zur bis mehr durch man sein wurde sei hier ganz Zeit Jahr Mensch Tag Hand Welt Haus Kind Frau Mann Weg Land Stadt Wasser Arbeit Leben Freund schnell langsam gut neu groß klein alt jung lang kurz schön`.split(/\s+/),
  portuguese: `de a o que e do da em um para é com não uma os no se na por mais as dos como mas foi ao ele das tem à seu sua ou ser quando muito há nos já está eu também só pelo pela até isso ela entre era depois sem mesmo aos ter seus quem nas me esse eles estão você tinha foram essa num nem suas meu às minha casa tempo vida mundo dia homem ano vez parte água noite cidade amigo trabalho mulher livro terra fogo caminho céu mar sol lua`.split(/\s+/),
  italian: `di e il la che a per un in è non una del le si con da sono al lo come mi ma ha anche più gli se ci io questo della alla nel tutto ne molto essere fare cosa dire quando bene tempo vita mondo giorno uomo anno volta parte acqua notte città amico lavoro donna libro terra fuoco strada cielo mare sole luna casa sempre ancora dove grande piccolo nuovo bello`.split(/\s+/),
  dutch: `de en van ik te dat die in een hij het niet zijn is was op aan met als voor had er maar om hem dan zou of wat mijn men dit zo door over ze zich bij ook tot je mij uit der daar haar naar heb hoe heeft hebben deze u want nog zal me zij nu ge geen omdat iets worden toch al waren veel meer doen toen moet ben zonder kan hun dus alles onder ja eens hier wie werd altijd doch wordt wezen kunnen ons zelf tegen na reeds wil kon niets uw iemand geweest andere huis tijd leven wereld dag man jaar water nacht stad vriend werk vrouw boek`.split(/\s+/)
};
D.langNames = {english:'English', spanish:'Español', french:'Français', german:'Deutsch', portuguese:'Português', italian:'Italiano', dutch:'Nederlands'};

D.pangrams = [
 'The quick brown fox jumps over the lazy dog.',
 'Pack my box with five dozen liquor jugs.',
 'Sphinx of black quartz, judge my vow.',
 'How vexingly quick daft zebras jump!',
 'The five boxing wizards jump quickly.',
 'Jackdaws love my big sphinx of quartz.',
 'Waltz, bad nymph, for quick jigs vex.',
 'Glib jocks quiz nymph to vex dwarf.'
];

/* Quotes: proverbs, public-domain lines and typest originals */
D.quotes = [
 {t:'A journey of a thousand miles begins with a single step.', s:'Lao Tzu, Tao Te Ching (trans.)'},
 {t:'All the world\'s a stage, and all the men and women merely players; they have their exits and their entrances.', s:'Shakespeare, As You Like It'},
 {t:'Our life is frittered away by detail. Simplify, simplify.', s:'Thoreau, Walden (1854)'},
 {t:'Brevity is the soul of wit.', s:'Shakespeare, Hamlet'},
 {t:'Well begun is half done.', s:'Proverb'},
 {t:'Practice makes progress, and progress makes the practice worth it.', s:'typest original'},
 {t:'Slow is smooth, and smooth is fast. Let your hands learn the road before you ask them to race on it.', s:'typest original'},
 {t:'Little strokes fell great oaks.', s:'Proverb'},
 {t:'Rome was not built in a day, but they were laying bricks every hour.', s:'Proverb (extended)'},
 {t:'The best time to plant a tree was twenty years ago. The second best time is now.', s:'Proverb'},
 {t:'Do not watch your fingers. Trust them. They remember more than you think, and they forget less than you fear.', s:'typest original'},
 {t:'A keyboard is an instrument. Scales first, then songs, then the music that is entirely your own.', s:'typest original'},
 {t:'Accuracy is the foundation. Speed is the house you build on top of it. Never pour the roof before the floor.', s:'typest original'},
 {t:'The sea was calm, the wind was fair, and the little boat slipped past the lighthouse just as the first stars came out over the harbor.', s:'typest original'},
 {t:'Every expert was once a beginner who refused to quit after the first clumsy week.', s:'typest original'},
 {t:'Many hands make light work.', s:'Proverb'},
 {t:'Fortune favors the bold.', s:'Latin proverb'},
 {t:'When the rhythm settles in, your mind stops spelling and starts speaking through your fingertips.', s:'typest original'},
 {t:'The old clockmaker wound each of his three hundred clocks every Sunday, and on Monday the whole shop ticked in perfect agreement, like a choir that had finally learned the song.', s:'typest original'},
 {t:'Tell me and I forget. Teach me and I remember. Involve me and I learn.', s:'Proverb'},
 {t:'An ounce of prevention is worth a pound of cure.', s:'Benjamin Franklin (1735)'},
 {t:'There is nothing either good or bad, but thinking makes it so.', s:'Shakespeare, Hamlet'}
];

D.sentences = [
 'Keep your wrists light and let your fingers float above the home row.',
 'Small daily practice beats one long session every week.',
 'She packed a lunch, grabbed her map, and walked toward the quiet hills.',
 'The meeting moved to Thursday at 3:30, so please update your calendar.',
 'Our team shipped version 2.4 with forty bug fixes and two new features.',
 'Can you send the report by Friday? I need it before the review.',
 'He tuned the old piano, played a scale, and smiled at the clear sound.',
 'Water boils at 100 degrees Celsius at sea level.',
 'The library opens at nine and closes at six on weekdays.',
 'Look at the screen, not the keys, and trust the bumps on F and J.',
 'A gentle breeze carried the smell of rain across the open field.',
 'Typing well is a skill you can use every single day for the rest of your life.',
 'Order #4512 shipped on 12/03 and should arrive within 5-7 business days.',
 'If at first the reach feels awkward, slow down until it feels obvious.',
 'Three owls watched the moon rise over the silent, snowy forest.'
];

D.code = {
 javascript: [
`function debounce(fn, ms = 200) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}`,
`const scores = players
  .filter(p => p.active)
  .map(p => ({ name: p.name, wpm: Math.round(p.wpm) }))
  .sort((a, b) => b.wpm - a.wpm);`,
`async function load(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}`],
 python: [
`def wpm(chars: int, seconds: float) -> float:
    if seconds <= 0:
        return 0.0
    return (chars / 5) / (seconds / 60)`,
`from collections import Counter

def top_keys(text, n=5):
    counts = Counter(c for c in text.lower() if c.isalpha())
    return counts.most_common(n)`,
`class Stack:
    def __init__(self):
        self.items = []

    def push(self, x):
        self.items.append(x)

    def pop(self):
        return self.items.pop() if self.items else None`],
 html: [
`<form class="signup" action="/join" method="post">
  <label for="email">Email</label>
  <input id="email" type="email" required>
  <button type="submit">Join</button>
</form>`],
 css: [
`.card {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  padding: 24px;
  border-radius: 12px;
}`],
 sql: [
`SELECT u.name, COUNT(t.id) AS tests, MAX(t.wpm) AS best
FROM users u
JOIN tests t ON t.user_id = u.id
WHERE t.created_at > '2026-01-01'
GROUP BY u.name
ORDER BY best DESC
LIMIT 10;`],
 bash: [
`#!/usr/bin/env bash
for f in *.log; do
  if grep -q "ERROR" "$f"; then
    echo "found errors in $f"
  fi
done`,
`find . -name "*.tmp" -mtime +7 -print | xargs rm -f
tar -czf backup_$(date +%F).tar.gz ./data`],
 rust: [
`fn main() {
    let words = vec!["fast", "faster", "fastest"];
    for (i, w) in words.iter().enumerate() {
        println!("{}: {}", i, w);
    }
}`],
 go: [
`func sum(nums []int) int {
	total := 0
	for _, n := range nums {
		total += n
	}
	return total
}`],
 java: [
`public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, typest!");
    }
}`],
 c: [
`#include <stdio.h>

int main(void) {
    for (int i = 0; i < 10; i++) {
        printf("%d\\n", i * i);
    }
    return 0;
}`],
 json: [
`{
  "name": "typest",
  "version": "1.0.0",
  "settings": { "layout": "qwerty", "sound": true },
  "goals": [40, 60, 80, 100]
}`]
};
D.codeTokens = 'const let var function return if else for while => () {} [] === !== && || ++ -- += console.log import export class def self None True False print() len() async await try catch <div> </div> #include printf("") std::vector map filter reduce null undefined $var @media 0x1F /*  */ // '.split(' ').filter(Boolean);

/* Keyboard layouts: rows [number, top, home, bottom], each [normal, shifted] */
D.layouts = {
 qwerty:   {name:'QWERTY', note:'The standard layout on most keyboards worldwide, from the Sholes & Glidden typewriter of the 1870s.',
  rows:[["`1234567890-=","~!@#$%^&*()_+"],["qwertyuiop[]\\","QWERTYUIOP{}|"],["asdfghjkl;'","ASDFGHJKL:\""],["zxcvbnm,./","ZXCVBNM<>?"]]},
 dvorak:   {name:'Dvorak', note:'Designed by August Dvorak and William Dealey (patented 1936). All vowels sit on the left home row.',
  rows:[["`1234567890[]","~!@#$%^&*(){}"],["',.pyfgcrl/=\\","\"<>PYFGCRL?+|"],["aoeuidhtns-","AOEUIDHTNS_"],[";qjkxbmwvz",":QJKXBMWVZ"]]},
 colemak:  {name:'Colemak', note:'Released by Shai Coleman in 2006. Keeps common shortcuts (Z X C V) and moves only 17 keys from QWERTY.',
  rows:[["`1234567890-=","~!@#$%^&*()_+"],["qwfpgjluy;[]\\","QWFPGJLUY:{}|"],["arstdhneio'","ARSTDHNEIO\""],["zxcvbkm,./","ZXCVBKM<>?"]]},
 colemakdh:{name:'Colemak-DH', note:'A community modification of Colemak that moves D and H down to reduce lateral index-finger stretches.',
  rows:[["`1234567890-=","~!@#$%^&*()_+"],["qwfpbjluy;[]\\","QWFPBJLUY:{}|"],["arstgmneio'","ARSTGMNEIO\""],["zxcdvkh,./","ZXCDVKH<>?"]]},
 workman:  {name:'Workman', note:'Created by OJ Bucao around 2010, prioritising comfortable finger travel over pure home-row frequency.',
  rows:[["`1234567890-=","~!@#$%^&*()_+"],["qdrwbjfup;[]\\","QDRWBJFUP:{}|"],["ashtgyneoi'","ASHTGYNEOI\""],["zxmcvkl,./","ZXMCVKL<>?"]]},
 azerty:   {name:'AZERTY (French)', note:'Standard in France and Belgium. Digits need Shift on the number row.',
  rows:[["²&é\"'(-è_çà)=","²1234567890°+"],["azertyuiop^$*","AZERTYUIOP¨£µ"],["qsdfghjklmù","QSDFGHJKLM%"],["wxcvbn,;:!","WXCVBN?./§"]]},
 qwertz:   {name:'QWERTZ (German)', note:'Used in Germany, Austria, Switzerland and much of Central Europe. Y and Z are swapped versus QWERTY.',
  rows:[["^1234567890ß´","°!\"§$%&/()=?`"],["qwertzuiopü+#","QWERTZUIOPÜ*'"],["asdfghjklöä","ASDFGHJKLÖÄ"],["yxcvbnm,.-","YXCVBNM;:_"]]}
};
/* finger per column for each row: 0 L-pinky,1 L-ring,2 L-mid,3 L-index,4 R-index,5 R-mid,6 R-ring,7 R-pinky */
D.fingerMap = [
 [0,0,1,2,3,3,4,4,5,6,7,7,7],
 [0,1,2,3,3,4,4,5,6,7,7,7,7],
 [0,1,2,3,3,4,4,5,6,7,7],
 [0,1,2,3,3,4,4,5,6,7]
];
D.fingerNames = ['Left pinky','Left ring','Left middle','Left index','Right index','Right middle','Right ring','Right pinky','Thumb'];
D.numpad = [['7','8','9','/'],['4','5','6','*'],['1','2','3','-'],['0','.','+','↵']];

/* Order in which positions are learned: [row, col] pairs */
D.learnOrder = [
 [[2,3],[2,6]],[[2,2],[2,7]],[[2,1],[2,8]],[[2,0],[2,9]],[[2,4],[2,5]],
 [[1,2],[1,7]],[[1,3],[1,6]],[[1,4],[1,5]],[[1,1],[1,8]],[[1,0],[1,9]],
 [[3,2],[3,7]],[[3,3],[3,6]],[[3,4],[3,5]],[[3,1],[3,8]],[[3,0],[3,9]]
];

D.shortcuts = [
 // [category, action, windows, mac, notes]
 ['General','Copy','Ctrl+C','Cmd+C'],['General','Cut','Ctrl+X','Cmd+X'],['General','Paste','Ctrl+V','Cmd+V'],
 ['General','Paste without formatting','Ctrl+Shift+V','Cmd+Shift+Option+V','Varies by app'],
 ['General','Undo','Ctrl+Z','Cmd+Z'],['General','Redo','Ctrl+Y or Ctrl+Shift+Z','Cmd+Shift+Z'],
 ['General','Select all','Ctrl+A','Cmd+A'],['General','Find','Ctrl+F','Cmd+F'],['General','Save','Ctrl+S','Cmd+S'],
 ['General','Print','Ctrl+P','Cmd+P'],['General','New document/window','Ctrl+N','Cmd+N'],['General','Open','Ctrl+O','Cmd+O'],
 ['General','Close tab/window','Ctrl+W','Cmd+W'],['General','Quit app','Alt+F4','Cmd+Q'],
 ['System','Switch apps','Alt+Tab','Cmd+Tab'],['System','Screenshot of area','Win+Shift+S','Cmd+Shift+4'],
 ['System','Lock screen','Win+L','Ctrl+Cmd+Q'],['System','Show desktop','Win+D','F11 or Cmd+F3'],
 ['System','Search / Spotlight','Win+S','Cmd+Space'],['System','Task Manager / Force Quit','Ctrl+Shift+Esc','Cmd+Option+Esc'],
 ['System','Emoji picker','Win+.','Ctrl+Cmd+Space'],['System','Clipboard history','Win+V','—'],
 ['System','File Explorer / Finder','Win+E','Cmd+Option+Space'],['System','Settings','Win+I','Cmd+,  (in most apps)'],
 ['Text editing','Move one word','Ctrl+← / →','Option+← / →'],['Text editing','Start / end of line','Home / End','Cmd+← / →'],
 ['Text editing','Start / end of document','Ctrl+Home / End','Cmd+↑ / ↓'],['Text editing','Select word by word','Ctrl+Shift+← / →','Option+Shift+← / →'],
 ['Text editing','Delete previous word','Ctrl+Backspace','Option+Delete'],['Text editing','Delete next word','Ctrl+Delete','Option+Fn+Delete'],
 ['Text editing','Bold','Ctrl+B','Cmd+B'],['Text editing','Italic','Ctrl+I','Cmd+I'],['Text editing','Underline','Ctrl+U','Cmd+U'],
 ['Text editing','Insert link','Ctrl+K','Cmd+K'],
 ['Browser','New tab','Ctrl+T','Cmd+T'],['Browser','Reopen closed tab','Ctrl+Shift+T','Cmd+Shift+T'],
 ['Browser','Next / previous tab','Ctrl+Tab / Ctrl+Shift+Tab','Ctrl+Tab / Ctrl+Shift+Tab'],['Browser','Jump to tab 1–8','Ctrl+1…8','Cmd+1…8'],
 ['Browser','Jump to last tab','Ctrl+9','Cmd+9'],['Browser','Focus address bar','Ctrl+L or Alt+D','Cmd+L'],
 ['Browser','Reload','Ctrl+R or F5','Cmd+R'],['Browser','Hard reload','Ctrl+Shift+R','Cmd+Shift+R'],
 ['Browser','Private window (Chrome)','Ctrl+Shift+N','Cmd+Shift+N'],['Browser','Zoom in / out','Ctrl++ / Ctrl+-','Cmd++ / Cmd+-'],
 ['Browser','Reset zoom','Ctrl+0','Cmd+0'],['Browser','Developer tools','F12 or Ctrl+Shift+I','Cmd+Option+I'],
 ['Browser','Bookmark page','Ctrl+D','Cmd+D'],['Browser','Back','Alt+←','Cmd+['],['Browser','Full screen','F11','Ctrl+Cmd+F'],
 ['VS Code','Command palette','Ctrl+Shift+P','Cmd+Shift+P'],['VS Code','Quick open file','Ctrl+P','Cmd+P'],
 ['VS Code','Toggle terminal','Ctrl+`','Ctrl+`'],['VS Code','Select next match','Ctrl+D','Cmd+D'],
 ['VS Code','Move line up / down','Alt+↑ / ↓','Option+↑ / ↓'],['VS Code','Copy line down','Shift+Alt+↓','Shift+Option+↓'],
 ['VS Code','Delete line','Ctrl+Shift+K','Cmd+Shift+K'],['VS Code','Toggle comment','Ctrl+/','Cmd+/'],
 ['VS Code','Go to definition','F12','F12'],['VS Code','Rename symbol','F2','F2'],
 ['VS Code','Format document','Shift+Alt+F','Shift+Option+F'],['VS Code','Toggle sidebar','Ctrl+B','Cmd+B'],
 ['VS Code','Search in files','Ctrl+Shift+F','Cmd+Shift+F'],['VS Code','Go to line','Ctrl+G','Ctrl+G'],
 ['Terminal','Jump to line start','Ctrl+A','Ctrl+A','bash/zsh (readline)'],['Terminal','Jump to line end','Ctrl+E','Ctrl+E'],
 ['Terminal','Delete previous word','Ctrl+W','Ctrl+W'],['Terminal','Delete to line start','Ctrl+U','Ctrl+U'],
 ['Terminal','Delete to line end','Ctrl+K','Ctrl+K'],['Terminal','Search history','Ctrl+R','Ctrl+R'],
 ['Terminal','Clear screen','Ctrl+L','Ctrl+L'],['Terminal','Interrupt process','Ctrl+C','Ctrl+C'],
 ['Terminal','Exit / end of input','Ctrl+D','Ctrl+D'],['Terminal','Suspend process','Ctrl+Z','Ctrl+Z'],
 ['Vim','Enter insert mode','i','i'],['Vim','Back to normal mode','Esc','Esc'],['Vim','Save and quit',':wq',':wq'],
 ['Vim','Quit without saving',':q!',':q!'],['Vim','Delete line','dd','dd'],['Vim','Yank (copy) line','yy','yy'],
 ['Vim','Paste after cursor','p','p'],['Vim','Undo / redo','u / Ctrl+R','u / Ctrl+R'],['Vim','Go to top / bottom','gg / G','gg / G'],
 ['Vim','Change inner word','ciw','ciw'],['Vim','Search forward','/text','/text'],
 ['Docs & Word','Heading 1 (Google Docs)','Ctrl+Alt+1','Cmd+Option+1'],['Docs & Word','Word count (Google Docs)','Ctrl+Shift+C','Cmd+Shift+C'],
 ['Docs & Word','Bulleted list (Google Docs)','Ctrl+Shift+8','Cmd+Shift+8'],['Docs & Word','Strikethrough (Google Docs)','Alt+Shift+5','Cmd+Shift+X'],
 ['Spreadsheets','Edit active cell','F2','F2 (Excel) / Enter'],['Spreadsheets','Jump to data edge','Ctrl+Arrow','Cmd+Arrow'],
 ['Spreadsheets','Select column','Ctrl+Space','Ctrl+Space'],['Spreadsheets','Select row','Shift+Space','Shift+Space'],
 ['Spreadsheets','Insert today\'s date','Ctrl+;','Ctrl+;  (Cmd+; in Sheets)'],['Spreadsheets','AutoSum (Excel)','Alt+=','Cmd+Shift+T'],
 ['Spreadsheets','Fill down','Ctrl+D','Cmd+D']
];

D.specials = [
 // [char, name, windows alt code, mac, html entity]
 ['é','e acute','Alt+0233','Option+E, then E','&eacute;'],['è','e grave','Alt+0232','Option+`, then E','&egrave;'],
 ['ñ','n tilde','Alt+0241','Option+N, then N','&ntilde;'],['ü','u umlaut','Alt+0252','Option+U, then U','&uuml;'],
 ['ç','c cedilla','Alt+0231','Option+C','&ccedil;'],['ß','sharp s','Alt+0223','Option+S','&szlig;'],
 ['¿','inverted question','Alt+0191','Option+Shift+/','&iquest;'],['¡','inverted exclamation','Alt+0161','Option+1','&iexcl;'],
 ['©','copyright','Alt+0169','Option+G','&copy;'],['®','registered','Alt+0174','Option+R','&reg;'],
 ['™','trademark','Alt+0153','Option+2','&trade;'],['€','euro','Alt+0128','Option+Shift+2','&euro;'],
 ['£','pound','Alt+0163','Option+3','&pound;'],['°','degree','Alt+0176','Option+Shift+8','&deg;'],
 ['±','plus-minus','Alt+0177','Option+Shift+=','&plusmn;'],['÷','division','Alt+0247','Option+/','&divide;'],
 ['×','multiplication','Alt+0215','—  (Character Viewer)','&times;'],['–','en dash','Alt+0150','Option+-','&ndash;'],
 ['—','em dash','Alt+0151','Option+Shift+-','&mdash;'],['…','ellipsis','Alt+0133','Option+;','&hellip;'],
 ['•','bullet','Alt+0149','Option+8','&bull;'],['§','section','Alt+0167','Option+6','&sect;'],
 ['¶','pilcrow','Alt+0182','Option+7','&para;'],['¢','cent','Alt+0162','Option+4','&cent;']
];

D.glossary = [
 ['WPM','Words per minute. By convention a "word" is 5 characters, including spaces, so WPM = characters ÷ 5 ÷ minutes.'],
 ['Raw WPM','Speed counting every character you typed, correct or not.'],
 ['Net WPM','Speed counting only correctly typed characters (what typest shows as WPM).'],
 ['CPM / KPM','Characters or keystrokes per minute. 1 WPM equals 5 CPM.'],
 ['Accuracy','Correct keystrokes divided by all keystrokes, as a percentage. Corrected mistakes still count against it.'],
 ['Consistency','How steady your speed is from second to second. 100% means perfectly even pacing.'],
 ['Touch typing','Typing without looking at the keys, using muscle memory and fixed finger assignments.'],
 ['Home row','The middle letter row where fingers rest. On QWERTY: A S D F and J K L ;.'],
 ['Home keys / bumps','Small ridges on F and J (QWERTY positions) that let you find home by touch.'],
 ['Hunt and peck','Looking for each key and pressing it with one or two fingers.'],
 ['Burst speed','Your top speed over a short stretch, such as a single word.'],
 ['Bigram / trigram','Common two- or three-letter sequences (th, he, ing) that are worth drilling as units.'],
 ['Same-finger bigram','Two consecutive letters typed by the same finger. Layouts try to minimise these.'],
 ['Rollover (NKRO)','How many simultaneous keys the keyboard can register. N-key rollover registers every key.'],
 ['Ghosting','When a keyboard reports a key that was not pressed because of how its matrix is wired.'],
 ['Actuation point','How far a key travels before it registers. Typically 1.2–2 mm on mechanical switches.'],
 ['Linear switch','A smooth switch with no bump. Popular for gaming and fast typing.'],
 ['Tactile switch','A switch with a noticeable bump at actuation, without a click.'],
 ['Clicky switch','A tactile switch that also makes a sharp click sound.'],
 ['Hall effect','Magnetic switches whose actuation point can often be adjusted in software.'],
 ['ANSI / ISO / JIS','The three main physical standards. ISO has an L-shaped Enter and an extra key; JIS adds keys for Japanese input.'],
 ['TKL','Tenkeyless: a full keyboard without the number pad (about 87 keys).'],
 ['Ortholinear','Keys in a straight grid instead of the staggered rows of typewriters.'],
 ['Split keyboard','A keyboard divided into two halves so each hand sits at shoulder width.'],
 ['Layer','An alternate set of key functions reached with a modifier, common on small custom keyboards.'],
 ['QMK / VIA / ZMK','Open-source firmware and tools for remapping keys on custom keyboards.'],
 ['Chording','Pressing several keys together to produce a word or command, as in stenography.'],
 ['Stenography','A chorded method used by court reporters that can exceed 200 WPM.'],
 ['Dead key','A key that modifies the next key, such as ´ then e producing é on many international layouts.'],
 ['Compose key','On Linux, a key that starts a sequence like Compose, e, \' to produce é.'],
 ['Keycap profile','The shape and height of keycaps: Cherry, OEM, SA, DSA, XDA and others.']
];

D.formFactors = [
 ['Full size','~104 keys (ANSI) / 105 (ISO)','Number pad, function row and navigation cluster. Best for data entry.'],
 ['TKL (80%)','~87 keys','Drops the number pad; your mouse sits closer.'],
 ['75%','~84 keys','Compact but keeps the function row, packed tightly.'],
 ['65%','~68 keys','Loses the function row, keeps arrow keys.'],
 ['60%','~61 keys','No arrows or function row; uses a Fn layer.'],
 ['40%','~40–48 keys','Letters only on the base layer; numbers and symbols on layers.'],
 ['Split / ergonomic','varies','Two halves, often tented. Reduces wrist bending.'],
 ['Ortholinear / columnar','varies','Keys in straight columns, which matches finger movement more closely.'],
 ['Laptop','~78–84 keys','Short-travel scissor switches. Same layouts, slimmer feel.'],
 ['Mobile / on-screen','—','Thumb typing with autocorrect; different skill, but layout knowledge still helps.']
];

D.benchmarks = [
 ['Under 25','Learning','Still looking at keys. Focus entirely on accuracy and home row.'],
 ['25–40','Developing','Common for casual typists. Touch typing starts to pay off here.'],
 ['40–60','Proficient','Comfortable for most office work and study.'],
 ['60–80','Fast','Noticeably quick. Many professional roles fall here.'],
 ['80–100','Very fast','Strong technique and rhythm.'],
 ['100–130','Expert','Competitive territory; requires excellent accuracy.'],
 ['130+','Elite','Top competitive typists and record holders.']
];

D.tips = [
 'Sit with feet flat, elbows near 90°, and the screen top at eye level.',
 'Float your wrists. Resting them on the desk while typing forces your fingers to stretch.',
 'Return to the home row after every reach. That is the whole secret of touch typing.',
 'Look at the screen. If you must check a key, look at the on-screen keyboard instead.',
 'Use the thumb of whichever hand did not type the last letter for the space bar.',
 'Press Shift with the opposite hand from the letter you are capitalising.',
 'Practise accuracy at 97%+ first. Speed follows on its own.',
 'Fifteen focused minutes daily beats two hours on Sunday.',
 'Read a word ahead. Your eyes should lead your fingers.',
 'When a key feels hard, drill it on its own in the Trainer for a few minutes.',
 'Take short breaks every 30 minutes and stretch your fingers and wrists.',
 'Relax your shoulders. Tension costs speed and comfort.'
];
})();
