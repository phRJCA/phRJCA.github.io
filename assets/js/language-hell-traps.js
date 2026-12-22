/* Language Hell, the Literal Genie (Katakana traps): a game of the English games hall.
   Many katakana (and Korean loan) words look English and mean something else in English, or nothing.
   A guest wants the thing in the bubble; you say it in English; the genie brings exactly what you
   said. Say "mansion" for a マンション and a palace drops in. What nobody asked for stays on the
   counter: there is room for three, a later guest may want it, and the fourth closes the shop.
   Two guests a round want the English thing itself (a real mansion), so the picture has to be read.
   Finds are kept in the save (hero.kana.en.tr: g = 1 brought by mistake, 2 served; best).

   Loaded by language-hell-late.js (part "traps") when the hall's card is tapped; opened by
   language-hell-party.js. Drawings: language-hell-traps-pics.js, and the word school's.
   Content rules are checked by tools/language-hell-traps-check.mjs. */
(function () {
  "use strict";
  const SELF = typeof document !== "undefined" && document.currentScript ? document.currentScript.src : "";
  const GUESTS_A_ROUND = 7;
  const ROOM = 3; // things nobody asked for that fit on the counter

  // --- The words -----------------------------------------------------------------------------------
  // k: the loan word, r: its romaji (the English menu shows it) | en: the word to say, uk: the British
  // one, alt: others the genie takes, pic: its drawing if not under en | bad: what the loan word sounds
  // like in English, real: that thing's name, when it is a thing | act: how it arrives, say: what it
  // says | line: about it, in the list's own language and in English.
  const JA = [
    { k: "マンション", r: "manshon", en: "apartment", uk: "flat", alt: ["condo", "condominium", "apartment building"], bad: "mansion", real: ["豪邸", "gōtei"], act: "drop", say: "Forty rooms. One toilet.", line: { jp: "mansion は、部屋がいくつもある大豪邸。", en: "A mansion is a huge, grand house." } },
    { k: "コンセント", r: "konsento", en: "outlet", uk: "socket", alt: ["power outlet", "wall outlet", "electrical outlet", "power socket", "plug socket", "power point"], bad: "consent", real: ["同意書", "dōisho"], act: "fly", say: "Sign here, please.", line: { jp: "consent は「同意」。電気は来ない。", en: "Consent means saying yes to something." } },
    { k: "ノートパソコン", r: "nōto pasokon", en: "laptop", alt: ["laptop computer", "notebook computer"], bad: "note PC", act: "pop", say: "I made some notes.", line: { jp: "note PC とは言わない。note は短いメモ。", en: "Nobody says “note PC”. A note is a short message." } },
    { k: "バイキング", r: "baikingu", en: "buffet", alt: ["all you can eat", "all you can eat buffet"], bad: "Viking", real: ["北欧の海の戦士", "hokuō no umi no senshi"], act: "walk", say: "Food! Where is the food?", line: { jp: "Viking は、昔の北欧の海の戦士。", en: "Vikings were sea warriors from the old North." } },
    { k: "シール", r: "shīru", en: "sticker", bad: "seal", real: ["アザラシ", "azarashi"], act: "hop", say: "Ow! Ow! Ow!", line: { jp: "seal はアザラシ。封をする物も seal。", en: "A seal is a sea animal, or something that closes a letter." } },
    { k: "ホッチキス", r: "hotchikisu", en: "stapler", bad: "Hotchkiss", act: "walk", say: "Good evening. I am Mr. Hotchkiss.", line: { jp: "Hotchkiss は名字。昔の会社の名前から。", en: "Hotchkiss is a family name, and an old company." } },
    { k: "ガソリンスタンド", r: "gasorin sutando", en: "gas station", uk: "petrol station", alt: ["service station", "filling station"], bad: "gasoline stand", act: "drop", say: "Fresh gasoline! Do not drink.", line: { jp: "stand は屋台。レモネードなら売っている。", en: "A stand is a small stall, like a lemonade stand." } },
    { k: "ペットボトル", r: "petto botoru", en: "plastic bottle", alt: ["bottle", "water bottle"], bad: "pet bottle", act: "hop", say: "Woof!", line: { jp: "PET は材料の名前。pet は飼っている動物。", en: "PET is a kind of plastic. A pet is an animal at home." } },
    { k: "ベビーカー", r: "bebī kā", en: "stroller", uk: "pushchair", alt: ["baby stroller", "baby carriage", "buggy", "pram"], bad: "baby car", act: "roll", say: "Beep beep! Goo goo!", line: { jp: "car は自動車。運転するのは赤ちゃん。", en: "A car has an engine. Who is driving?" } },
    { k: "シュークリーム", r: "shū kurīmu", en: "cream puff", alt: ["choux bun"], bad: "shoe cream", act: "pop", say: "Please do not eat me.", line: { jp: "シューはフランス語の「キャベツ」。shoe は靴。", en: "“Shū” is French chou, a cabbage. Not a shoe." } },
    { k: "ジェットコースター", r: "jetto kōsutā", en: "roller coaster", alt: ["rollercoaster", "coaster ride"], bad: "jet coaster", act: "fly", say: "Hold your drink!", line: { jp: "coaster だけだと、コップの下にしく物。", en: "A coaster on its own sits under your drink." } },
    { k: "パンク", r: "panku", en: "flat tire", uk: "puncture", alt: ["flat tyre", "punctured tire"], bad: "punk", real: ["パンクロックの人", "panku rokku no hito"], act: "walk", say: "Rock and roll!", line: { jp: "punk は音楽。タイヤのは puncture から。", en: "Punk is music. The tire word comes from “puncture”." } },
    { k: "ピーマン", r: "pīman", en: "green pepper", alt: ["pepper", "bell pepper", "green bell pepper", "sweet pepper", "capsicum"], bad: "pea man", act: "fly", say: "I am Pea Man!", line: { jp: "ピーマンはフランス語から。pea は豆。", en: "“Pīman” comes from French. A pea is a small green ball." } },
    { k: "ビニール袋", r: "binīru bukuro", en: "plastic bag", uk: "carrier bag", bad: "vinyl bag", act: "pop", say: "Only the best old songs.", line: { jp: "vinyl と聞くと、レコードを思う人が多い。", en: "Say “vinyl” and many people think of records." } },
    { k: "クーラー", r: "kūrā", en: "air conditioner", alt: ["ac", "aircon", "air con", "air conditioning"], bad: "cooler", real: ["クーラーボックス", "kūrā bokkusu"], act: "drop", say: "I am cool. The room is not.", line: { jp: "cooler は飲み物を冷やす箱。", en: "A cooler is a box that keeps drinks cold." } },
    { k: "ストーブ", r: "sutōbu", en: "heater", alt: ["space heater"], bad: "stove", real: ["料理用のコンロ", "ryōri-yō no konro"], act: "drop", say: "Soup is ready!", line: { jp: "stove は、ふつう料理をするコンロ。", en: "A stove is usually for cooking." } },
    { k: "トレーナー", r: "torēnā", en: "sweatshirt", alt: ["sweat shirt"], bad: "trainer", real: ["運動のコーチ", "undō no kōchi"], act: "hop", say: "Ten more! Nine! Eight!", line: { jp: "trainer は運動を教える人。イギリスでは運動靴も。", en: "A trainer helps you exercise. In Britain, also a sports shoe." } },
    { k: "マフラー", r: "mafurā", en: "scarf", bad: "muffler", real: ["車の消音器", "kuruma no shōonki"], act: "roll", say: "Vroom! Are you warm now?", line: { jp: "muffler は、ふつう車の音を小さくする部品。", en: "A muffler usually makes a car quiet." } },
    { k: "ポスト", r: "posuto", en: "mailbox", pic: "w:ポスト", uk: "postbox", alt: ["mail box", "post box", "letter box", "letterbox"], bad: "post", real: ["柱", "hashira"], act: "drop", say: "...", line: { jp: "post は地面に立つ柱。イギリスでは郵便も。", en: "A post stands in the ground. In Britain, also the mail." } },
    { k: "マジック", r: "majikku", en: "marker", uk: "felt-tip pen", alt: ["marker pen", "felt tip", "permanent marker", "magic marker"], bad: "magic", real: ["手品", "tejina"], act: "pop", say: "Ta-da!", line: { jp: "magic は手品や魔法。字は書けない。", en: "Magic is for tricks, not for writing." } },
    { k: "コップ", r: "koppu", en: "glass", alt: ["drinking glass", "tumbler"], bad: "cop", real: ["おまわりさん", "omawari-san"], act: "walk", say: "Stop! Who called me?", line: { jp: "cop は、くだけた言い方の「警官」。", en: "A cop is a police officer, in casual English." } },
    { k: "ドライバー", r: "doraibā", en: "screwdriver", bad: "driver", real: ["運転手", "untenshu"], act: "walk", say: "Where to?", line: { jp: "driver は運転手。ねじは screw。", en: "A driver drives. A screwdriver turns screws." } },
    { k: "パン", r: "pan", en: "bread", pic: "w:パン", bad: "pan", real: ["フライパン", "furaipan"], act: "drop", say: "Crunchy!", line: { jp: "pan はフライパンなど。食べると歯が痛い。", en: "A pan is for cooking. Do not bite it." } },
    { k: "ガムテープ", r: "gamu tēpu", en: "packing tape", uk: "parcel tape", alt: ["tape", "packaging tape", "duct tape", "sticky tape", "brown tape"], bad: "gum tape", act: "roll", say: "Strawberry flavor!", line: { jp: "gum と聞くと、かむガムを思う。", en: "Say “gum” and people think of chewing gum." } }
  ];
  const KO = [
    { k: "아파트", r: "apateu", en: "apartment", uk: "flat", alt: ["condo", "condominium", "apartment building"], bad: "apart", act: "drop", say: "Crack!", line: { kr: "apart는 ‘따로따로’. 뒤에 ment까지 말해요.", en: "“Apart” means in pieces. Say the whole word." } },
    { k: "콘센트", r: "konsenteu", en: "outlet", uk: "socket", alt: ["power outlet", "wall outlet", "electrical outlet", "power socket", "plug socket", "power point"], bad: "consent", real: ["동의서"], act: "fly", say: "Sign here, please.", line: { kr: "consent는 ‘동의’. 전기는 안 나와요.", en: "Consent means saying yes to something." } },
    { k: "노트북", r: "noteubuk", en: "laptop", alt: ["laptop computer", "notebook computer"], bad: "notebook", real: ["공책"], act: "pop", say: "Please write in me.", line: { kr: "notebook이라고 하면 보통 공책이에요.", en: "A notebook is usually made of paper." } },
    { k: "핸드폰", r: "haendeupon", en: "cell phone", uk: "mobile phone", alt: ["mobile", "phone", "cellphone", "smartphone", "smart phone"], bad: "hand phone", act: "hop", say: "Hello? Hand speaking.", line: { kr: "미국과 영국에서는 hand phone이라고 안 해요.", en: "Americans and Britons do not say “hand phone”." } },
    { k: "핸들", r: "haendeul", en: "steering wheel", alt: ["wheel"], bad: "handle", real: ["손잡이"], act: "drop", say: "Turn me. Go nowhere.", line: { kr: "handle은 문이나 가방의 손잡이.", en: "A handle is on a door or a bag." } },
    { k: "아이쇼핑", r: "ai syoping", en: "window shopping", bad: "eye shopping", act: "roll", say: "We see you.", line: { kr: "eye는 눈. 눈을 사러 온 것 같아요.", en: "It sounds like shopping for eyes." } },
    { k: "원피스", r: "wonpiseu", en: "dress", bad: "one piece", act: "fly", say: "Only one piece each!", line: { kr: "one piece는 ‘한 조각’.", en: "One piece is one part of something, like a pizza." } },
    { k: "사이다", r: "saida", en: "soda", uk: "fizzy drink", alt: ["soda pop", "pop", "soft drink", "lemon lime soda", "lemonade"], bad: "cider", real: ["사과 음료"], act: "drop", say: "I am one hundred apples.", line: { kr: "cider는 사과로 만들어요. 영국에서는 술이에요.", en: "Cider is made from apples. In Britain it is alcohol." } },
    { k: "셀카", r: "selka", en: "selfie", bad: "self camera", act: "walk", say: "I love my face.", line: { kr: "영어로는 짧게 selfie.", en: "English has a shorter word: selfie." } },
    { k: "오토바이", r: "otobai", en: "motorcycle", pic: "w:バイク", uk: "motorbike", alt: ["motor bike", "bike"], bad: "auto bye", act: "roll", say: "Bye-bye!", line: { kr: "영어로 들으면 ‘자동차, 안녕!’", en: "It sounds like a car saying goodbye." } },
    { k: "아이스바", r: "aiseuba", en: "popsicle", uk: "ice lolly", alt: ["ice pop"], bad: "ice bar", act: "drop", say: "Please do not lick the bar.", line: { kr: "얼음으로 만든 술집으로 들려요.", en: "An ice bar is a bar made of ice." } },
    { k: "헬스", r: "helseu", en: "gym", alt: ["fitness center", "fitness centre", "health club"], bad: "health", real: ["건강"], act: "hop", say: "I feel great!", line: { kr: "health는 건강. 운동하러 가는 곳은 gym.", en: "Health is how well you are. You exercise at a gym." } },
    { k: "펜션", r: "pensyeon", en: "guesthouse", alt: ["guest house", "vacation rental", "holiday cottage", "holiday home", "b and b"], bad: "pension", real: ["연금"], act: "walk", say: "Come back in forty years.", line: { kr: "pension은 일을 그만둔 뒤 받는 연금.", en: "A pension is money for after you stop working." } },
    { k: "페트병", r: "peteubyeong", en: "plastic bottle", alt: ["bottle", "water bottle"], bad: "pet bottle", act: "hop", say: "Woof!", line: { kr: "PET는 재료 이름. pet은 집에서 키우는 동물.", en: "PET is a kind of plastic. A pet is an animal at home." } },
    { k: "비닐봉지", r: "binil bongji", en: "plastic bag", uk: "carrier bag", bad: "vinyl bag", act: "pop", say: "Only the best old songs.", line: { kr: "vinyl이라고 하면 LP판을 떠올리는 사람이 많아요.", en: "Say “vinyl” and many people think of records." } },
    { k: "펑크", r: "peongkeu", en: "flat tire", uk: "puncture", alt: ["flat tyre", "punctured tire"], bad: "punk", real: ["펑크 로커"], act: "walk", say: "Rock and roll!", line: { kr: "punk는 음악. 타이어 펑크는 puncture에서 왔어요.", en: "Punk is music. The tire word comes from “puncture”." } },
    { k: "매직", r: "maejik", en: "marker", uk: "felt-tip pen", alt: ["marker pen", "felt tip", "permanent marker", "magic marker"], bad: "magic", real: ["마술"], act: "pop", say: "Ta-da!", line: { kr: "magic은 마술이나 마법. 글씨는 못 써요.", en: "Magic is for tricks, not for writing." } }
  ];

  // --- What the genie knows --------------------------------------------------------------------------
  function norm(s) { return String(s || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z]/g, ""); }
  function WP() { return window.LANGUAGE_HELL_WORD_PICS; }
  function draw(id) {
    if (id.indexOf("w:") !== 0) return window.LANGUAGE_HELL_TRAPS_PICS.svg(id);
    const x = WP() && WP().get(id.slice(2), "en", { quiet: true });
    return x ? x.svg : "";
  }
  // A thing is { id: its drawing, w: the English word, x: its trap, bad: the loan word's double }.
  function good(x) { return { id: x.pic || x.en, w: x.en, x: x, bad: false }; }
  function silly(x) { return { id: x.bad === "Viking" ? "viking" : x.bad === "Hotchkiss" ? "hotchkiss" : x.bad, w: x.bad, x: x, bad: true }; }
  // Every word the genie can hear: the list's own first, then the other list's, then the word school's.
  const books = {};
  function book(list) {
    const name = list === KO ? "ko" : "ja";
    if (books[name]) return books[name];
    const b = {};
    const add = function (w, thing) { const n = norm(w); if (n && !b[n]) b[n] = thing; };
    [list, list === KO ? JA : KO].forEach(function (l) {
      l.forEach(function (x) { add(x.en, good(x)); add(x.bad, silly(x)); });
      l.forEach(function (x) { [x.uk].concat(x.alt || []).forEach(function (w) { add(w, good(x)); }); });
    });
    if (WP()) WP().all.concat(WP().more).forEach(function (k) {
      const w = WP().get(k, "en").name;
      add(w, { id: "w:" + k, w: w, x: null, key: k, bad: false });
    });
    books[name] = b;
    return b;
  }
  // One letter wrong, missing, extra or two swapped.
  function near(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a.charAt(i) === b.charAt(i)) i += 1;
    const p = a.slice(i), q = b.slice(i);
    return p.slice(1) === q.slice(1) || p.slice(1) === q || p === q.slice(1) ||
      (p.length > 1 && p.charAt(0) === q.charAt(1) && p.charAt(1) === q.charAt(0) && p.slice(2) === q.slice(2));
  }
  // What the genie understands: { thing, exact } or null. A small slip in a longer word is fine.
  function hear(list, text) {
    const b = book(list);
    const n = norm(text);
    if (!n) return null;
    if (b[n]) return { thing: b[n], exact: true };
    if (n.length < 5) return null;
    const close = Object.keys(b).filter(function (k) { return k.length > 4 && near(n, k); });
    return close.length && close.every(function (k) { return b[k].id === b[close[0]].id; }) ? { thing: b[close[0]], exact: false } : null;
  }

  function shuffled(a, rnd) {
    const o = a.slice();
    for (let i = o.length - 1; i > 0; i -= 1) {
      const j = Math.floor((rnd || Math.random)() * (i + 1));
      const x = o[i]; o[i] = o[j]; o[j] = x;
    }
    return o;
  }
  // Four things to say: the one wanted, its double, and one right word and one double of other traps.
  function choices(list, want, rnd) {
    const out = [want];
    const add = function (o) { if (out.every(function (q) { return q.id !== o.id && norm(q.w) !== norm(o.w); })) { out.push(o); return true; } return false; };
    if (want.x) add(want.bad ? good(want.x) : silly(want.x));
    const rest = shuffled(list.filter(function (x) { return x !== want.x; }), rnd);
    rest.some(function (x) { return add(silly(x)); });
    rest.reverse().some(function (x) { return add(good(x)); });
    while (out.length < 4) add(good(rest.pop()));
    return shuffled(out, rnd);
  }
  // The round's loan words: those with something still to find first.
  function pickRound(list, found, n, rnd) {
    return shuffled(list, rnd).map(function (x) { return [x, found(x)]; }).sort(function (a, b) { return a[1] - b[1]; }).slice(0, n).map(function (q) { return q[0]; });
  }

  // --- Sounds ------------------------------------------------------------------------------------------
  // Small made-up noises (no recordings), at the game's own volume; nothing at all when it is muted.
  let ctx = null;
  function tone(f, to, len, type, vol, wait) {
    if (!host || !host.muted || host.muted()) return;
    try {
      const v = parseFloat(localStorage.getItem("rjca-language-hell-vol"));
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = ctx || new AC();
      if (ctx.state === "suspended") ctx.resume();
      const at = ctx.currentTime + (wait || 0);
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(f, at);
      o.frequency.exponentialRampToValueAtTime(to, at + len);
      g.gain.setValueAtTime((vol || 0.08) * (isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.5), at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(at);
      o.stop(at + len + 0.02);
    } catch (err) { /* no sound, no harm */ }
  }
  const NOISE = {
    wish: function () { [520, 660, 880].forEach(function (f, i) { tone(f, f * 1.2, 0.12, "triangle", 0.09, i * 0.07); }); },
    drop: function () { tone(150, 45, 0.3, "triangle", 0.3); },
    walk: function () { [0, 0.16, 0.32].forEach(function (w) { tone(170, 90, 0.08, "triangle", 0.2, w); }); },
    roll: function () { tone(120, 260, 0.45, "sawtooth", 0.05); },
    hop: function () { tone(260, 620, 0.16, "sine", 0.14); tone(260, 620, 0.16, "sine", 0.12, 0.2); },
    fly: function () { tone(900, 300, 0.4, "sine", 0.1); },
    pop: function () { tone(300, 900, 0.09, "square", 0.06); },
    yay: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, f, 0.16, "triangle", 0.12, i * 0.08); }); },
    burst: function () { [300, 240, 180, 120, 70].forEach(function (f, i) { tone(f, f * 0.6, 0.2, "triangle", 0.22, i * 0.09); }); }
  };

  // --- The page ------------------------------------------------------------------------------------------
  let host = null, store = null, onClose = null, root = null, page = null, G = null, timers = [];
  function t(k, v) { return host.t(k, v); }
  function lang() { return host.lang(); }
  function list() { return lang() === "kr" ? KO : JA; }
  function line(x) { return x.line[lang()] || x.line.en; }
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function btn(cls, text, fn) { const b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; }
  function pic(cls, svg) { const e = el("span", cls); e.setAttribute("aria-hidden", "true"); e.innerHTML = svg; return e; }
  function art(name) { return window.LANGUAGE_HELL_TRAPS_PICS.svg(name); }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function calm() { return !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function replay(e, cls) { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }

  function box() {
    const d = store();
    if (!d) return { g: {}, best: 0 };
    if (!d.tr || typeof d.tr !== "object") d.tr = {};
    if (!d.tr.g || typeof d.tr.g !== "object") d.tr.g = {};
    return d.tr;
  }
  function bits(x) { return +box().g[norm(x.bad)] || 0; }
  // True when it is new.
  function mark(x, bit) {
    const had = bits(x);
    if (had & bit) return false;
    box().g[norm(x.bad)] = had | bit;
    host.save();
    return true;
  }

  function clear() {
    timers.forEach(clearTimeout);
    timers = [];
    page = el("div", "tr-page");
    root.textContent = "";
    root.appendChild(page);
  }
  function head(back, mid, right) {
    const h = el("div", "tr-head");
    const x = btn("tr-x", "✕", back);
    x.setAttribute("aria-label", t("trClose"));
    h.appendChild(x);
    h.appendChild(mid);
    h.appendChild(right);
    return h;
  }

  // The first page: what the genie does, Play, and everything it has brought so far.
  function home() {
    G = null;
    clear();
    page.classList.add("is-home");
    const all = list();
    const n = all.filter(function (x) { return bits(x) & 1; }).length;
    page.appendChild(head(close, el("h2", "tr-title", t("trName")), el("span", "tr-count", t("trFound", { n: n, m: all.length }))));
    const top = el("div", "tr-top");
    const who = el("div", "tr-lamp");
    who.appendChild(pic("tr-lamp-genie", art("genie")));
    who.appendChild(pic("tr-lamp-pot", art("lamp")));
    top.appendChild(who);
    const say = el("div", "tr-intro");
    say.appendChild(el("p", "", t("trHow")));
    const play = btn("quiz-btn primary tr-play", t("trPlay"), start);
    say.appendChild(play);
    top.appendChild(say);
    page.appendChild(top);
    const grid = el("div", "tr-album");
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", t("trAlbum"));
    all.forEach(function (x) {
      const b = bits(x);
      const c = btn("tr-find" + (b & 1 ? " is-found" : "") + (b & 2 ? " is-served" : ""), "", function () {
        if (bits(x) & 1) detail(x, c); else replay(c, "is-no");
      });
      c.appendChild(pic("tr-find-pic", draw(silly(x).id)));
      c.appendChild(el("span", "tr-find-name", x.k));
      if (!(b & 1)) c.setAttribute("aria-label", x.k + ": " + t("trHide"));
      grid.appendChild(c);
    });
    page.appendChild(grid);
    play.focus({ preventScroll: true });
  }
  // A find, large: what was meant and what came.
  function detail(x, from) {
    const d = el("div", "tr-detail");
    const card = el("div", "tr-detail-card");
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-label", x.k);
    const shut = function () { d.remove(); from.focus({ preventScroll: true }); };
    d.shut = shut;
    d.addEventListener("click", function (e) { if (e.target === d) shut(); });
    card.appendChild(el("h3", "", x.k + (lang() === "en" ? " (" + x.r + ")" : "")));
    const two = el("div", "tr-two");
    const side = function (thing, cls) {
      const s = el("div", cls);
      s.appendChild(pic("", draw(thing.id)));
      const w = el("b", "", thing.w);
      w.lang = "en";
      s.appendChild(w);
      if (!thing.bad && x.uk) s.appendChild(el("small", "", t("trUk", { w: x.uk })));
      return s;
    };
    two.appendChild(side(good(x), "is-good"));
    two.appendChild(side(silly(x), "is-bad"));
    card.appendChild(two);
    card.appendChild(el("p", "", line(x)));
    const b = btn("quiz-btn primary", t("trClose"), shut);
    card.appendChild(b);
    d.appendChild(card);
    page.appendChild(d);
    b.focus({ preventScroll: true });
  }

  // --- A round ---------------------------------------------------------------------------------------------
  function start() {
    const l = list();
    const P = window.LANGUAGE_HELL_TRAPS_PICS;
    G = { list: l, traps: pickRound(l, bits, GUESTS_A_ROUND - 2), guests: shuffled(P.GUESTS), done: [], at: -1, coins: 0, shelf: [], came: [], asked: [], odd: [1 + Math.floor(Math.random() * 3), 4 + Math.floor(Math.random() * 3)], fresh: 0, typing: false, state: "" };
    clear();
    page.classList.add("is-play");
    G.dots = el("div", "tr-dots");
    for (let i = 0; i < GUESTS_A_ROUND; i += 1) G.dots.appendChild(el("i"));
    G.coinBox = el("span", "tr-count tr-coins", "0");
    page.appendChild(head(home, G.dots, G.coinBox));
    const s = G.stage = el("div", "tr-stage");
    G.genie = pic("tr-genie", art("genie"));
    G.guest = pic("tr-guest", "");
    G.want = el("div", "tr-want");
    G.thing = el("div", "tr-thing");
    G.said = el("div", "tr-said");
    G.said.lang = "en";
    G.counter = el("div", "tr-counter");
    [G.genie, G.guest, G.want, G.thing, G.said, G.counter].forEach(function (e) { s.appendChild(e); });
    page.appendChild(s);
    G.foot = el("div", "tr-foot");
    G.line = el("p", "tr-line");
    G.line.setAttribute("role", "status");
    G.pad = el("div", "tr-pad");
    G.foot.appendChild(G.line);
    G.foot.appendChild(G.pad);
    page.appendChild(G.foot);
    shelf();
    nextGuest();
  }

  // Who comes next. One early and one late guest want the English thing itself: one off the counter if
  // there is one, or the double of a word already served.
  function wanted() {
    if (G.odd.indexOf(G.at) >= 0) {
      if (G.shelf.length) return G.shelf[0];
      const seen = G.done.concat(shuffled(G.list)).filter(function (x) { return x.real && G.asked.indexOf(x.bad) < 0; });
      return silly(seen[0]);
    }
    return good(G.traps.shift());
  }
  function nextGuest() {
    G.at += 1;
    if (G.at >= GUESTS_A_ROUND) { end(false); return; }
    G.want.className = "tr-want";
    G.thing.className = "tr-thing";
    G.thing.textContent = "";
    const w = G.wish = wanted();
    if (w.x) { if (w.bad) G.asked.push(w.x.bad); else G.done.push(w.x); }
    G.tries = 0;
    G.kind = G.guests[G.at % G.guests.length];
    G.tiles = choices(G.list, w).map(function (o) { return { o: o, used: false }; });
    face("wait");
    G.guest.className = "tr-guest";
    replay(G.guest, "is-in");
    G.want.textContent = "";
    G.want.appendChild(pic("tr-want-pic", draw(w.id)));
    const label = w.x ? (w.bad ? w.x.real : [w.x.k, w.x.r]) : null;
    if (label) {
      G.want.appendChild(el("b", "tr-want-name", label[0]));
      if (lang() === "en" && label[1]) G.want.appendChild(el("small", "", label[1]));
    }
    replay(G.want, "is-in");
    dots();
    ask("");
  }
  function dots() { Array.prototype.forEach.call(G.dots.children, function (d, i) { d.className = i < G.at ? "is-done" : i === G.at ? "is-now" : ""; }); }
  function face(mood) { G.mood = mood; G.guest.innerHTML = window.LANGUAGE_HELL_TRAPS_PICS.guest(G.kind, mood); }

  // The counter: three places for what nobody asked for. A tap offers it to the guest.
  function shelf() {
    G.counter.textContent = "";
    for (let i = 0; i < ROOM; i += 1) {
      const o = G.shelf[i];
      if (!o) { G.counter.appendChild(el("span", "tr-slot")); continue; }
      const b = btn("tr-slot is-full", "", function () { offer(o); });
      b.setAttribute("aria-label", o.w);
      b.appendChild(pic("", draw(o.id)));
      G.counter.appendChild(b);
    }
    G.counter.classList.toggle("is-tight", G.shelf.length >= ROOM);
  }
  function offer(o) {
    if (G.state !== "ask") return;
    if (o.id === G.wish.id) { bring(o, { from: true }); return; }
    replay(G.guest, "is-shake");
    G.line.textContent = t("trNo");
    tone(200, 150, 0.12, "triangle", 0.12);
  }

  function ask(text) {
    G.state = "ask";
    G.line.textContent = text;
    pad();
  }
  function pad() {
    G.pad.textContent = "";
    page.classList.toggle("is-typing", G.typing);
    if (G.typing) {
      const row = el("form", "tr-type");
      const i = G.input = el("input", "hell-kana-input");
      i.type = "text";
      i.lang = "en";
      i.maxLength = 32;
      i.autocomplete = "off";
      i.spellcheck = false;
      ["autocapitalize", "autocorrect"].forEach(function (a) { i.setAttribute(a, "off"); });
      i.setAttribute("enterkeyhint", "go");
      i.placeholder = t("trType") + " (+1)";
      i.setAttribute("aria-label", t("trType"));
      const back = btn("tr-key", "▦", function () { G.typing = false; pad(); });
      back.setAttribute("aria-label", t("trTiles"));
      back.title = t("trTiles");
      const go = el("button", "quiz-btn primary", t("trSay"));
      go.type = "submit";
      row.addEventListener("submit", function (e) { e.preventDefault(); say(); });
      [back, i, go].forEach(function (e) { row.appendChild(e); });
      G.pad.appendChild(row);
      i.focus({ preventScroll: true });
      return;
    }
    const grid = el("div", "tr-tiles");
    G.tiles.forEach(function (q) {
      const b = btn("tr-tile", q.o.w, function () { if (G.state === "ask" && !q.used) { q.used = true; bring(q.o, {}); } });
      b.lang = "en";
      b.disabled = q.used;
      grid.appendChild(b);
    });
    G.pad.appendChild(grid);
    const k = btn("tr-key", t("trAny"), function () { G.typing = true; pad(); });
    G.pad.appendChild(k);
  }
  function say() {
    if (G.state !== "ask") return;
    const v = G.input.value.trim();
    if (!v) return;
    const h = hear(G.list, v);
    if (!h) {
      G.line.textContent = t("trHuh", { w: v });
      replay(G.genie, "is-shake");
      G.input.select();
      return;
    }
    if (h.thing.id !== G.wish.id && G.shelf.some(function (o) { return o.id === h.thing.id; })) {
      G.line.textContent = t("trSame");
      G.input.select();
      return;
    }
    G.tiles.forEach(function (q) { if (q.o.id === h.thing.id) q.used = true; });
    // The word as it was said, when it is one of the thing's names (flat); a slip shows it spelled right.
    const x = h.thing.x;
    const names = x && !h.thing.bad ? [x.uk].concat(x.alt || []) : [];
    const as = names.filter(function (w) { return w && norm(w) === norm(v); })[0];
    bring(h.thing, { typed: h.exact, as: as });
  }

  // The genie does as it was told.
  function bring(o, how) {
    G.state = "come";
    const right = o.id === G.wish.id;
    const word = how.as || o.w;
    const had = G.shelf.filter(function (q) { return q.id === o.id; })[0];
    if (had && right) { G.shelf.splice(G.shelf.indexOf(had), 1); shelf(); }
    G.line.textContent = "";
    G.pad.textContent = "";
    if (!how.from) {
      G.said.textContent = word + "!";
      replay(G.said, "is-on");
      replay(G.genie, "is-cast");
      NOISE.wish();
    }
    later(function () { arrive(o, how, right, word); }, how.from ? 60 : 620);
  }
  function arrive(o, how, right, word) {
    G.said.classList.remove("is-on");
    G.want.classList.add("is-off");
    const act = right || !o.bad ? "pop" : o.x.act;
    G.thing.textContent = "";
    const body = el("div", "tr-body");
    body.appendChild(pic("tr-body-pic", draw(o.id)));
    G.thing.appendChild(body);
    if (o.bad) { const q = el("q", "tr-quip", o.x.say); q.lang = "en"; G.thing.appendChild(q); }
    const tag = el("b", "tr-tag", word);
    tag.lang = "en";
    G.thing.appendChild(tag);
    G.thing.className = "tr-thing";
    replay(G.thing, "is-on");
    if (o.bad) G.thing.classList.add("is-big");
    G.thing.classList.add("act-" + act);
    if (act === "drop") later(function () { replay(G.stage, "is-quake"); }, 330);
    (right ? NOISE.yay : NOISE[act])();
    face(right ? "yay" : "wow");
    replay(G.guest, right ? "is-dance" : "is-jump");
    if (!G.came.some(function (q) { return q.id === o.id; })) G.came.push(o);
    let fresh = false;
    if (o.x && o.bad && G.list.indexOf(o.x) >= 0) fresh = mark(o.x, 1);
    if (o.x && right && !o.bad) mark(o.x, 2);
    if (fresh) { G.fresh += 1; const n = el("i", "tr-new", "NEW"); body.appendChild(n); }
    if (right) {
      const won = how.from ? 2 : G.tries ? 1 : how.typed ? 4 : 3;
      G.coins += won;
      G.coinBox.textContent = String(G.coins);
      replay(G.coinBox, "is-up");
      const c = el("span", "tr-won", "+" + won);
      body.appendChild(c);
    } else G.tries += 1;
    G.line.textContent = about(o, right, word);
    G.state = right ? "right" : "wrong";
    G.last = o;
    goOn(right ? 4200 : 5200);
  }
  function about(o, right, word) {
    // The word school's doing and describing words have no Japanese practice word: their meaning is the school's.
    const own = !o.x && o.key.indexOf("en:") === 0;
    const W = own && window.LANGUAGE_HELL_WORDS ? window.LANGUAGE_HELL_WORDS.WORD[o.w] : null;
    if (own) return o.w + (W ? " = " + (lang() === "kr" ? W.kr : W.jp) : "");
    if (!o.x) return o.w + " = " + (lang() === "jp" ? o.key : lang() === "kr" ? WP().get(o.key, "kr").name : o.key);
    const mine = G.list.indexOf(o.x) >= 0;
    if (o.bad) return line(o.x);
    if (!right) return mine ? o.w + " = " + o.x.k : line(o.x);
    return o.x.k + " = " + o.x.en + (o.x.uk && norm(word) !== norm(o.x.uk) ? " · " + t("trUk", { w: o.x.uk }) : o.x.uk ? " / " + o.x.uk : "");
  }
  // Next: on its own once there was time to read (the button fills), or at a tap or Enter.
  function goOn(ms) {
    G.pad.textContent = "";
    const b = btn("quiz-btn primary tr-next", "", move);
    const fill = el("i");
    b.appendChild(fill);
    b.appendChild(el("span", "", t("trNext")));
    if (!calm()) {
      fill.style.animationDuration = ms + "ms";
      fill.addEventListener("animationend", move);
    }
    G.pad.appendChild(b);
    page.classList.remove("is-typing");
    b.focus({ preventScroll: true });
  }
  function move() {
    if (!G || (G.state !== "right" && G.state !== "wrong")) return;
    const right = G.state === "right";
    G.state = "go";
    G.pad.textContent = "";
    G.line.textContent = "";
    if (right) {
      G.thing.classList.add("is-taken");
      G.guest.classList.add("is-out");
      later(nextGuest, 420);
      return;
    }
    G.thing.classList.add("is-shelved");
    later(function () {
      G.thing.className = "tr-thing";
      G.thing.textContent = "";
      G.shelf.push(G.last);
      if (G.shelf.length > ROOM) { burst(); return; }
      shelf();
      G.want.classList.remove("is-off");
      face("wait");
      ask("");
    }, 380);
  }
  // A fourth thing: everything flies off the counter, and the day is over.
  function burst() {
    G.counter.textContent = "";
    G.shelf.forEach(function (o, i) {
      const p = pic("tr-burst", draw(o.id));
      p.style.setProperty("--x", [-38, -14, 14, 38][i] + "cqw");
      p.style.setProperty("--r", [-300, 240, -240, 300][i] + "deg");
      G.stage.appendChild(p);
    });
    G.line.textContent = t("trFull");
    replay(G.stage, "is-quake");
    face("wow");
    NOISE.burst();
    later(function () { end(true); }, 1700);
  }

  // The end: everything that came walks past.
  function end(full) {
    const g = G;
    const b = box();
    const best = g.coins > (b.best || 0);
    if (best) { b.best = g.coins; host.save(); }
    clear();
    G = g;
    G.state = "end";
    page.classList.add("is-end");
    page.appendChild(head(home, el("h2", "tr-title", t(full ? "trFull" : "trDone")), el("span", "tr-count tr-coins", String(g.coins))));
    const s = el("div", "tr-stage tr-parade");
    const row = el("div", "tr-row");
    const odd = g.came.filter(function (o) { return o.bad; });
    [art("genie")].concat(odd.concat(g.came.filter(function (o) { return !o.bad; })).map(function (o) { return draw(o.id); }), g.guests.slice(0, 3).map(function (k) { return window.LANGUAGE_HELL_TRAPS_PICS.guest(k, "yay"); })).forEach(function (svg, i) {
      const p = pic("tr-walker", svg);
      p.style.animationDelay = -(i % 4) * 0.17 + "s";
      row.appendChild(p);
    });
    row.style.setProperty("--n", row.children.length);
    s.appendChild(row);
    page.appendChild(s);
    const foot = el("div", "tr-foot");
    const sum = el("p", "tr-line");
    sum.setAttribute("role", "status");
    sum.textContent = [t("trCoins", { n: g.coins }), g.fresh ? t("trNew", { n: g.fresh }) : "", t("trBest", { n: b.best || 0 })].filter(Boolean).join(" · ");
    foot.appendChild(sum);
    const pads = el("div", "tr-pad tr-ends");
    const again = btn("quiz-btn primary", t("trAgain"), start);
    pads.appendChild(again);
    pads.appendChild(btn("quiz-btn", t("trAlbum"), home));
    foot.appendChild(pads);
    page.appendChild(foot);
    again.focus({ preventScroll: true });
    NOISE.yay();
  }

  // Keys while it is open; none reach the hall or the game under it.
  function onKey(e) {
    if (!root || e.isComposing || e.keyCode === 229) return;
    e.stopPropagation();
    const d = root.querySelector(".tr-detail");
    if (e.key === "Escape") {
      e.preventDefault();
      if (d) d.shut();
      else if (G && G.typing && G.state === "ask") { G.typing = false; pad(); }
      else if (G) home();
      else close();
      return;
    }
    if (!G || G.state !== "ask" || G.typing || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = "1234".indexOf(e.key);
    if (e.key.length === 1 && n >= 0) { G.pad.querySelectorAll(".tr-tile")[n].click(); return; }
    // A letter starts typing; it lands in the field, which has the focus by then.
    if (/^[a-z]$/i.test(e.key)) { G.typing = true; pad(); }
  }
  function relang() { if (root) home(); }

  function close() {
    if (!root) return;
    timers.forEach(clearTimeout);
    timers = [];
    document.removeEventListener("keydown", onKey, true);
    window.removeEventListener("rjca:langchange", relang);
    Array.prototype.forEach.call(root.parentNode.children, function (c) { c.inert = false; });
    fitting(false);
    root.parentNode.parentNode.classList.remove("tr-phone");
    document.documentElement.classList.remove("tr-lock");
    root.parentNode.classList.remove("has-traps");
    root.remove();
    root = page = G = null;
    if (onClose) onClose();
  }
  // On a phone it takes the window, or what the keyboard leaves of it, as the word school does.
  function fit() {
    if (!root || !root.parentNode) return;
    const v = window.visualViewport;
    const h = v ? v.height : window.innerHeight;
    const phone = window.innerWidth <= 640 || window.innerHeight <= 500;
    const over = root.parentNode.parentNode;
    over.classList.toggle("tr-phone", phone);
    over.style.setProperty("--tr-h", Math.round(h) + "px");
    over.style.setProperty("--tr-top", Math.round(v ? v.offsetTop : 0) + "px");
    document.documentElement.classList.toggle("tr-lock", phone);
    root.classList.toggle("is-short", h <= 500);
    root.classList.toggle("is-side", h <= 500 && window.innerWidth >= 600);
  }
  function fitting(on) {
    window[on ? "addEventListener" : "removeEventListener"]("resize", fit);
    if (window.visualViewport) ["resize", "scroll"].forEach(function (k) { window.visualViewport[on ? "addEventListener" : "removeEventListener"](k, fit); });
  }
  let styled = null;
  function style() {
    styled = styled || new Promise(function (ok) {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = SELF.replace("/js/language-hell-traps.js", "/css/language-hell-traps.css");
      l.onload = l.onerror = ok;
      document.head.appendChild(l);
    });
    return styled;
  }
  // card: the hall's window, which it covers. store: the English save box. done: when it closes.
  function open(card, h, s, done) {
    if (root) return;
    host = h;
    store = s;
    onClose = done;
    root = el("div", "hell-traps");
    style().then(function () {
      if (!root) return;
      Array.prototype.forEach.call(card.children, function (c) { c.inert = true; });
      card.classList.add("has-traps");
      card.appendChild(root);
      fitting(true);
      fit();
      document.addEventListener("keydown", onKey, true);
      window.addEventListener("rjca:langchange", relang);
      home();
    });
  }

  window.LANGUAGE_HELL_TRAPS = {
    JA: JA, KO: KO, ROOM: ROOM, GUESTS_A_ROUND: GUESTS_A_ROUND,
    open: open, isOpen: function () { return !!root; },
    // For the check and the play tests.
    good: good, silly: silly, draw: draw, hear: hear, choices: choices, pickRound: pickRound, book: book,
    peek: function () { return G ? { state: G.state, at: G.at, wish: G.wish && G.wish.id, word: G.wish && G.wish.w, bad: G.wish && G.wish.bad, coins: G.coins, shelf: G.shelf.map(function (o) { return o.w; }), fresh: G.fresh } : null; }
  };
})();
