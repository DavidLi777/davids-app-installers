/* Candy Land Odyssey — Plus & Pro pack */
(function () {
  if (!window.PREM) return;
  var A = PREM.api, h = A.h;
  var RECIPES = [
    { n: "Rock candy sticks", t: "1 week (mostly waiting)", i: ["2 cups water", "4–5 cups sugar", "Food coloring and a drop of flavoring (optional)", "Wooden skewers and clothespins", "Tall glass jars"], s: ["Wet the skewers, roll them in sugar and let them dry completely — these seeds help crystals grow.", "Bring the water to a boil, then stir in sugar one cup at a time until no more dissolves.", "Cool the syrup for 20 minutes, add color and flavor, and pour into jars.", "Hang a skewer in each jar with a clothespin so it doesn't touch the sides or bottom.", "Cover loosely and leave somewhere still for 5–7 days, then lift out and dry."], k: "An adult should handle the hot syrup." },
    { n: "Easy chocolate fudge", t: "15 min + 2 h chill", i: ["3 cups chocolate chips", "1 can (14 oz) sweetened condensed milk", "2 tbsp butter", "1 tsp vanilla", "Pinch of salt"], s: ["Line an 8×8 in pan with parchment.", "Melt chips, condensed milk and butter together over low heat, stirring.", "Stir in vanilla and salt.", "Spread in the pan, chill 2 hours, then cut into squares."], k: "Add marshmallows or crushed cookies for a rocky-road version." },
    { n: "Peppermint bark", t: "20 min + 1 h set", i: ["12 oz dark chocolate", "12 oz white chocolate", "½ tsp peppermint extract", "6 crushed candy canes"], s: ["Melt the dark chocolate and spread it on a lined sheet pan.", "Chill 15 minutes until just set.", "Melt the white chocolate, stir in peppermint, and spread over the dark layer.", "Scatter crushed candy canes on top, chill until firm and break into pieces."], k: "Melt chocolate gently in short bursts so it doesn't burn." },
    { n: "Soft caramels", t: "40 min + overnight", i: ["1 cup butter", "2¼ cups brown sugar", "1 cup light corn syrup", "1 can (14 oz) sweetened condensed milk", "1 tsp vanilla", "Flaky salt"], s: ["Butter a 9×13 in pan.", "Melt butter, add sugar and corn syrup, then stir in condensed milk.", "Cook over medium heat, stirring constantly, to 245°F (firm-ball) on a candy thermometer.", "Off the heat stir in vanilla, pour into the pan, sprinkle salt and cool overnight.", "Cut and wrap in wax paper."], k: "Hot sugar burns badly — adults only at the stove." },
    { n: "Fruit gummies", t: "15 min + 2 h set", i: ["½ cup fruit juice", "3 tbsp honey or sugar", "3 tbsp unflavored gelatin", "Silicone candy molds"], s: ["Warm the juice and sweetener in a small pan (don't boil).", "Sprinkle in gelatin and whisk until fully dissolved.", "Fill molds with a dropper or spoon.", "Chill 2 hours, then pop them out."], k: "Fresh pineapple, kiwi and papaya juice stop gelatin setting — use bottled." },
    { n: "Marshmallow pops", t: "20 min", i: ["Large marshmallows", "Lollipop sticks", "Melted chocolate", "Sprinkles"], s: ["Push a stick into each marshmallow.", "Dip in melted chocolate and let the extra drip off.", "Roll in sprinkles.", "Stand them in a cup or foam block to set."], k: "Great party activity for little helpers." }
  ];
  var BINGO = ["Lollipop", "Gumdrop", "Candy cane", "Cupcake", "Ice cream", "Donut", "Cotton candy", "Chocolate bar", "Jelly bean", "Licorice", "Gingerbread", "Peppermint", "Caramel", "Marshmallow", "Cookie", "Taffy", "Sprinkles", "Rock candy", "Fudge", "Toffee", "Bubble gum", "Brownie", "Macaron", "Pie", "Cherry", "Waffle", "Pudding", "Honey", "Popcorn", "Pretzel"];
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var SHAPES = {
    "Lollipop": '<circle cx="200" cy="150" r="110"/><path d="M200 150m-80 0a80 80 0 1 1 80 80a55 55 0 1 1-55-55a30 30 0 1 1 30 30"/><rect x="190" y="258" width="20" height="230" rx="8"/><path d="M150 330q50 40 100 0l-20 60h-60z"/>',
    "Cupcake": '<path d="M110 260h180l-30 200h-120z"/><path d="M140 260l15 200M200 260v200M260 260l-15 200"/><path d="M100 260q-10-70 60-80q20-70 80-40q70-10 60 60q40 20 0 60z"/><circle cx="200" cy="110" r="22"/><circle cx="160" cy="210" r="6"/><circle cx="230" cy="200" r="6"/><circle cx="260" cy="235" r="6"/>',
    "Ice cream": '<path d="M130 230l70 260l70-260z"/><path d="M150 260l80 60M140 300l100-40M170 360l60-50"/><circle cx="165" cy="200" r="55"/><circle cx="235" cy="200" r="55"/><circle cx="200" cy="140" r="58"/><circle cx="200" cy="72" r="16"/>',
    "Candy castle": '<rect x="90" y="220" width="220" height="250"/><rect x="60" y="150" width="70" height="320"/><rect x="270" y="150" width="70" height="320"/><path d="M60 150l35-70l35 70M270 150l35-70l35 70M160 220l40-90l40 90"/><path d="M170 470v-80a30 30 0 0 1 60 0v80"/><circle cx="95" cy="240" r="16"/><circle cx="305" cy="240" r="16"/><path d="M90 300h220M90 340h220"/>'
  };
  PREM.pack({
    tiers: ["Plus", "Pro"], accent: "#ff5fa2", fabStyle: "left:auto;right:max(14px,env(safe-area-inset-right));bottom:auto;top:max(70px,env(safe-area-inset-top));min-height:38px;font-size:13px",
    locks: [{ sel: "button", text: /^Teleport here/, tier: 1, name: "Map teleport" }, { sel: "button", text: /^Start perfect run/, tier: 2, name: "Perfect runs" }],
    unlocks: [[1, "Teleport anywhere on the world map"], [2, "Perfect-run challenge mode"]],
    tools: [
      PREM_GAME.photo(1, "candy-land"),
      { id: "recipes", tier: 1, icon: "🍭", title: "Real candy recipes", desc: "Six kitchen-tested treats from the game's world — with steps, timings and safety notes — to cook and print.", open: function (el) {
        var box = h("div");
        function card(r) { return "<h2>" + A.esc(r.n) + "</h2><p class=muted>" + A.esc(r.t) + "</p><b>You need</b><ul>" + r.i.map(function (x) { return "<li>" + A.esc(x) + "</li>"; }).join("") + "</ul><b>Steps</b><ol>" + r.s.map(function (x) { return "<li>" + A.esc(x) + "</li>"; }).join("") + "</ol><p><i>Tip: " + A.esc(r.k) + "</i></p>"; }
        RECIPES.forEach(function (r) { var d = h("details", { class: "pm-item", style: { display: "block" } }, [h("summary", { style: { cursor: "pointer", fontWeight: "700" }, text: "🍬 " + r.n + " · " + r.t })]); var c = h("div"); c.innerHTML = card(r); d.append(c, h("button", { class: "pm-btn sm", text: "Print this one", onclick: function () { A.print(r.n, card(r)); } })); box.append(d); });
        el.append(h("div", { class: "pm-row" }, [h("button", { class: "pm-btn pri", text: "Print the whole recipe book", onclick: function () { A.print("Candy recipe book", "<h1>Sweet kitchen recipe book</h1>" + RECIPES.map(card).join('<div class="pb"></div>')); } })]), box);
      } },
      { id: "bingo", tier: 2, icon: "🎉", title: "Party pack: candy bingo", desc: "Print a set of unique bingo cards plus a caller sheet for a sweet-themed party or classroom.", open: function (el) {
        var n = h("input", { type: "number", value: 12, min: 2, max: 60, style: { width: "80px" } }), title = h("input", { value: "Candy Bingo" });
        el.append(h("div", { class: "pm-row" }, [h("label", {}, ["Cards", n]), h("label", {}, ["Title", title]), h("button", { class: "pm-btn pri", text: "Print cards", onclick: function () {
          var k = Math.max(2, Math.min(60, +n.value || 12)), out = "";
          for (var c = 0; c < k; c++) { var w = shuffle(BINGO).slice(0, 24); w.splice(12, 0, "★ FREE ★"); out += '<div class="card"><h2>' + A.esc(title.value) + ' <small>#' + (c + 1) + '</small></h2><table>' + [0, 1, 2, 3, 4].map(function (r) { return "<tr>" + w.slice(r * 5, r * 5 + 5).map(function (x) { return "<td>" + A.esc(x) + "</td>"; }).join("") + "</tr>"; }).join("") + "</table></div>"; }
          out += '<div class="pb"></div><h1>Caller sheet</h1><p>Cut these out and draw them from a bowl:</p><table>' + [0, 1, 2, 3, 4, 5].map(function (r) { return "<tr>" + BINGO.slice(r * 5, r * 5 + 5).map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>";
          A.print(title.value, out, { css: ".card{break-inside:avoid;page-break-inside:avoid;margin-bottom:18px}.card h2{text-align:center;color:#d6336c}td{height:70px;width:20%;text-align:center;font-weight:700;font-size:14px;border:2px solid #f3a6c8}" });
        } })]));
      } },
      { id: "color", tier: 2, icon: "🖍️", title: "Coloring pages", desc: "Print big, bold candy coloring pages with your child's name on them.", open: function (el) {
        var who = h("input", { placeholder: "Name to print (optional)" }), pv = h("div", { class: "pm-grid" });
        function page(k) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="100%" style="max-height:80vh" fill="none" stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">' + SHAPES[k] + "</svg>"; }
        Object.keys(SHAPES).forEach(function (k) { var c = h("div", { class: "pm-card", style: { background: "#fff", color: "#111" } }); c.innerHTML = page(k); c.append(h("b", { text: k })); pv.append(c); });
        el.append(h("div", { class: "pm-row" }, [who, h("button", { class: "pm-btn pri", text: "Print all pages", onclick: function () { A.print("Coloring pages", Object.keys(SHAPES).map(function (k) { return "<h1 style='text-align:center'>" + A.esc(who.value ? who.value + "'s " : "") + k + "</h1>" + page(k); }).join('<div class="pb"></div>')); } })]), pv);
      } }
    ]
  });
})();
