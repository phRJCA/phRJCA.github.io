// Language Hell word school (Learn English): the scribe's school in the English town.
// A picture asks, the player types the English word, and its letters light up one by one. A new word
// shows its letters first (type along); after that the letters are blank. Small themed lessons, spaced
// review, and "I know these" to skip a lesson word by word. Lessons 1-12 are things, 13-24 what people do and
// how things are. SHOWS lists words whose pictures could answer for each other. Pictures: language-hell-word-pics.js,
// looked up by their English name and loaded when the school first opens. Four tabs: Words (the lessons),
// Listen (hear a known word: pick its picture, type it), Sounds (language-hell-sounds.js: which of two
// words that differ in one hard sound was said; best score of ten in sch.snd[sound]) and Sentences
// (language-hell-sentences.js: put word tiles in order; best score of six in sch.snt[pattern]).
// Progress lives in hero.kana.en.sch = { l: lesson, p: { word: { b: box, d: due ms, k: learned, s: seen, m: missed lately } } }.
// The data and logic run without a page (tools/language-hell-words-check.mjs); init() wires the overlay.
(function () {
  const NPC = "scribe";
  const MIN = 60 * 1000;
  // Wait after each box, the kana school's steps: learned at box 2.
  const INTERVAL = [0, 0, 10 * MIN, 60 * MIN, 24 * 60 * MIN, 4 * 24 * 60 * MIN];
  const LEARNED_BOX = 2;
  const AT_ONCE = 3;   // new words in play at the same time
  const PAUSE = 700;   // the finished word stays this long, or until its clip is over
  // Listening: hear a word and pick its picture, then hear one and type it. It needs a few known words.
  const LISTEN_MIN = 4;
  const PICKS = 6;
  const TYPED = 4;
  // Pictures too alike to be told apart by a word: never side by side in one question.
  const ALIKE = [
    ["person", "mother", "family", "doctor", "teacher", "student"],
    ["house", "hotel", "hospital", "company", "university", "station"],
    ["station", "subway", "ticket"], ["sea", "ship"], ["bed", "room"], ["pen", "pencil"], ["tea", "coffee"],
    ["see", "look", "watch TV", "read", "find"], ["hear", "listen", "loud", "quiet"], ["give", "lend", "borrow", "send", "buy"], ["read", "lend", "borrow"],
    ["put on", "wear", "new"], ["throw", "catch"], ["push", "pull", "strong", "heavy"], ["open", "close"], ["walk", "run", "fast", "slow"],
    ["sleep", "sleepy", "wake up", "quiet"], ["sit", "stand", "wait", "sleepy"], ["wash", "clean", "dirty", "wet", "dry"], ["walk", "stand"],
    ["eat", "cook", "hungry", "delicious"], ["drink", "thirsty", "hot"], ["happy", "sweet", "delicious", "salty", "bitter", "spicy", "sour"],
    ["big", "small", "long", "short", "tall", "round"], ["hot", "cold"], ["full", "empty"], ["fast", "slow"], ["soft", "hard", "sleep"],
    ["new", "old", "dirty", "broken"], ["sad", "wet", "angry"], ["heavy", "hard"], ["small", "slow"], ["angry", "loud"], ["swim", "wash", "wet"]
  ];
  // What else a doing or describing word's picture shows, or could be taken for: those words are never
  // beside it either (asked for "sushi", nobody should have to doubt a rabbit that eats).
  const SHOWS = {
    drink: ["juice"], write: ["pen", "pencil", "student", "test"], sleep: ["bed", "night"], cook: ["pot", "steak", "butter"], walk: ["trip"], run: ["tennis"],
    swim: ["sea", "ship"], "watch TV": ["fish", "comics", "computer"], see: ["night", "camera"], look: ["camera"], listen: ["radio", "piano"], read: ["comics", "newspaper", "student"],
    buy: ["company", "melon"], give: ["mother", "family"], lend: ["comics", "newspaper"], borrow: ["comics", "newspaper"], send: ["stamp", "newspaper"], forget: ["bag", "trip"],
    close: ["bag", "trip"], pull: ["mountain"], push: ["mountain"], throw: ["tennis"], catch: ["tennis"], "wake up": ["bed", "watch"], wash: ["toilet"], "put on": ["shirt"], wear: ["shirt"],
    wait: ["station", "bus", "watch"], wet: ["rain"], cold: ["snow"], sleepy: ["night"], sweet: ["cake", "ice cream", "chocolate"], salty: ["snow"], bitter: ["tea", "coffee", "doctor"],
    delicious: ["steak", "bread", "cake"], spicy: ["tomato"], heavy: ["mountain"], hard: ["mountain"], fast: ["car"], soft: ["bed", "sofa"], broken: ["tea", "coffee"], thirsty: ["rain"]
  };

  // [id, [name en, jp, kr], words]: word = [English, Japanese, Korean, picture's name if another].
  const LESSONS = [
    ["home", ["At home", "うち", "집"], [
      ["cat", "ねこ", "고양이"], ["dog", "犬", "개"], ["fish", "魚", "물고기"],
      ["bed", "ベッド", "침대"], ["door", "ドア", "문"], ["house", "家", "집"]]],
    ["bag", ["In my bag", "かばんの中", "가방 속"], [
      ["bag", "かばん", "가방"], ["pen", "ペン", "펜"], ["hat", "ぼうし", "모자"],
      ["key", "かぎ", "열쇠"], ["watch", "腕時計", "손목시계"], ["umbrella", "かさ", "우산"]]],
    ["food", ["Breakfast", "朝ごはん", "아침 식사"], [
      ["jam", "ジャム", "잼"], ["milk", "牛乳", "우유"], ["bread", "パン", "빵"],
      ["butter", "バター", "버터"], ["tomato", "トマト", "토마토"], ["coffee", "コーヒー", "커피"]]],
    ["outside", ["Outside", "外", "바깥"], [
      ["sea", "海", "바다"], ["star", "星", "별"], ["rain", "雨", "비"],
      ["snow", "雪", "눈"], ["night", "夜", "밤"], ["mountain", "山", "산"]]],
    ["sweets", ["Sweets", "おやつ", "간식"], [
      ["tea", "お茶", "차", "green tea"], ["cake", "ケーキ", "케이크"], ["melon", "メロン", "멜론"],
      ["juice", "ジュース", "주스"], ["ice cream", "アイスクリーム", "아이스크림"], ["chocolate", "チョコレート", "초콜릿"]]],
    ["going", ["On the way", "お出かけ", "외출"], [
      ["car", "車", "자동차"], ["bus", "バス", "버스"], ["ship", "船", "배"],
      ["ticket", "切符", "표"], ["station", "駅", "역"], ["subway", "地下鉄", "지하철"]]],
    ["people", ["People", "人", "사람들"], [
      ["mother", "お母さん", "어머니"], ["person", "人", "사람"], ["family", "家族", "가족"],
      ["doctor", "医者", "의사"], ["teacher", "先生", "선생님"], ["student", "学生", "학생"]]],
    ["room", ["My room", "部屋", "내 방"], [
      ["room", "部屋", "방"], ["desk", "机", "책상"], ["sofa", "ソファー", "소파"],
      ["radio", "ラジオ", "라디오"], ["shirt", "シャツ", "셔츠"], ["computer", "パソコン", "컴퓨터"]]],
    ["kitchen", ["Kitchen", "台所", "부엌"], [
      ["pot", "なべ", "냄비"], ["fork", "フォーク", "포크"], ["knife", "ナイフ", "칼"],
      ["steak", "ステーキ", "스테이크"], ["shrimp", "えび", "새우"], ["sushi", "すし", "초밥"]]],
    ["fun", ["Free time", "遊び", "여가"], [
      ["piano", "ピアノ", "피아노"], ["tennis", "テニス", "테니스"], ["comics", "漫画", "만화"],
      ["camera", "カメラ", "카메라"], ["camping", "キャンプ", "캠핑"], ["trip", "旅行", "여행"]]],
    ["study", ["Study", "勉強", "공부"], [
      ["test", "テスト", "시험"], ["pencil", "鉛筆", "연필"], ["stamp", "切手", "우표"],
      ["telephone", "電話", "전화"], ["newspaper", "新聞", "신문"], ["university", "大学", "대학교"]]],
    ["town", ["In town", "町", "시내"], [
      ["exit", "出口", "출구"], ["hotel", "ホテル", "호텔"], ["toilet", "トイレ", "화장실"],
      ["company", "会社", "회사"], ["hospital", "病院", "병원"], ["elevator", "エレベーター", "엘리베이터"]]],
    ["daily", ["Every day", "毎日", "매일"], [
      ["eat", "食べる", "먹다"], ["drink", "飲む", "마시다"], ["cook", "料理する", "요리하다"],
      ["write", "書く", "쓰다"], ["clean", "掃除する", "청소하다"], ["sleep", "眠る", "자다"]]],
    ["size", ["Big, small", "大きさと形", "크기와 모양"], [
      ["big", "大きい", "큰"], ["small", "小さい", "작은"], ["long", "長い", "긴"],
      ["short", "短い", "짧은"], ["tall", "背が高い", "키가 큰"], ["round", "丸い", "둥근"]]],
    ["move", ["Moving", "体を動かす", "움직이기"], [
      ["walk", "歩く", "걷다"], ["run", "走る", "달리다"], ["jump", "跳ぶ", "점프하다"],
      ["swim", "泳ぐ", "수영하다"], ["sit", "座る", "앉다"], ["stand", "立つ", "서다"]]],
    ["touch", ["Hot or cold?", "暑い・寒い", "덥고 춥고"], [
      ["hot", "暑い・熱い", "더운, 뜨거운"], ["cold", "寒い・冷たい", "추운, 차가운"], ["wet", "ぬれている", "젖은"],
      ["dry", "乾いている", "마른"], ["full", "いっぱいの", "가득 찬"], ["empty", "空っぽの", "텅 빈"]]],
    ["senses", ["Eyes, ears", "目と耳", "눈과 귀"], [
      ["see", "見える", "보이다"], ["look", "（目を向けて）見る", "쳐다보다"], ["watch TV", "テレビを見る", "TV를 보다"],
      ["hear", "聞こえる", "들리다"], ["listen", "（耳をすまして）聞く", "귀 기울여 듣다"], ["read", "読む", "읽다"]]],
    ["feel", ["Feelings", "気分", "기분"], [
      ["happy", "うれしい", "기쁜"], ["sad", "悲しい", "슬픈"], ["angry", "怒っている", "화난"],
      ["sleepy", "眠い", "졸린"], ["hungry", "おなかがすいた", "배고픈"], ["thirsty", "のどがかわいた", "목마른"]]],
    ["trade", ["Give and take", "貸し借り", "주고받기"], [
      ["give", "あげる", "주다"], ["buy", "買う", "사다"], ["lend", "貸す", "빌려주다"],
      ["borrow", "借りる", "빌리다"], ["send", "送る", "보내다"], ["find", "見つける", "찾아내다"]]],
    ["taste", ["Taste", "味", "맛"], [
      ["sweet", "甘い", "달콤한"], ["sour", "すっぱい", "신"], ["spicy", "辛い", "매운"],
      ["salty", "しょっぱい", "짠"], ["bitter", "苦い", "쓴"], ["delicious", "おいしい", "맛있는"]]],
    ["hands", ["Hands", "手を使う", "손으로"], [
      ["open", "開ける", "열다"], ["close", "閉める", "닫다"], ["push", "押す", "밀다"],
      ["pull", "引く", "당기다"], ["throw", "投げる", "던지다"], ["catch", "（ボールを）捕る", "(공을) 잡다"]]],
    ["power", ["Fast, slow", "速い・強い", "빠르기와 힘"], [
      ["fast", "速い", "빠른"], ["slow", "遅い", "느린"], ["heavy", "重い", "무거운"],
      ["strong", "強い", "힘센"], ["soft", "柔らかい", "부드러운"], ["hard", "硬い", "단단한"]]],
    ["morning", ["Morning", "朝のしたく", "아침 준비"], [
      ["wake up", "目を覚ます", "잠에서 깨다"], ["wash", "洗う", "씻다"], ["put on", "着る", "입다"],
      ["wear", "着ている", "입고 있다"], ["forget", "忘れる", "잊다"], ["wait", "待つ", "기다리다"]]],
    ["state", ["New or old?", "新しい・古い", "새것과 헌것"], [
      ["new", "新しい", "새로운"], ["old", "古い", "오래된"], ["loud", "音が大きい", "시끄러운"],
      ["quiet", "静かな", "조용한"], ["dirty", "汚い", "더러운"], ["broken", "壊れた", "깨진"]]]
  ].map(function (l) {
    return { id: l[0], name: { en: l[1][0], jp: l[1][1], kr: l[1][2] }, words: l[2].map(function (w) { return w[0]; }), rows: l[2] };
  });
  // Pairs that Japanese and Korean speakers mix up: one line with the picture while a word's letters show.
  const NOTES = [
    [["see", "look"], { en: "see: it comes into view. look: you turn your eyes to it.", jp: "see は目に入る、look は目を向ける。", kr: "see는 눈에 들어오다, look은 눈을 돌려 보다." }],
    [["watch TV"], { en: "watch: you follow something that moves.", jp: "watch は動くものをじっと見る。", kr: "watch는 움직이는 것을 지켜보다." }],
    [["hear", "listen"], { en: "hear: a sound reaches you. listen: you try to hear.", jp: "hear は聞こえてくる、listen は耳をすます。", kr: "hear는 들려오다, listen은 귀를 기울이다." }],
    [["lend", "borrow"], { en: "lend: it goes out. borrow: it comes to you.", jp: "lend は貸す側、borrow は借りる側。", kr: "lend는 빌려주는 쪽, borrow는 빌리는 쪽." }],
    [["put on", "wear"], { en: "put on: the moment you dress. wear: you have it on.", jp: "put on は着る動作、wear は着ている状態。", kr: "put on은 입는 동작, wear는 입고 있는 상태." }]
  ];
  const WORD = {};
  LESSONS.forEach(function (l, i) {
    l.rows.forEach(function (w) { WORD[w[0]] = { en: w[0], jp: w[1], kr: w[2], pic: w[3] || w[0], lesson: i }; });
  });
  NOTES.forEach(function (n) { n[0].forEach(function (w) { WORD[w].note = n[1]; }); });
  const ALL = Object.keys(WORD);

  let host = null;
  let els = null;
  let q = null;        // the word on screen: { w, mode: "new" | "ask", at: letters in, slips, shown, right }
  let lesson = 0;
  let test = null;     // "I know these": { left: [words], missed: n }
  let review = false;
  let listen = null;   // a listening round: { list: [words], n: asked, right: n, sound: a round of the Sounds tab }
  let snd = -1;        // the Sounds tab: which sound; -1 in the other tabs
  const PASS = 9;      // a sound is learned with this many of ten
  let snt = -1;        // the Sentences tab: which pattern; -1 in the other tabs
  let round = null;    // its round: { list: [sentences], n: asked, right: n }
  let cur = null;      // its sentence: { s, tiles, at: [tile of each place or -1], lock: [place is right], buf: typed letters, ... }
  let asked = 0;
  let fresh = 0;       // words learned since the school was opened
  let last = "";
  let timer = 0;

  function now() { return Date.now(); }
  function t(key, vars) { return host && host.t ? host.t(key, vars) : key; }
  function lang() { return host && host.lang ? host.lang() : "en"; }
  function letters(w) { return String(w).toLowerCase().replace(/[^a-z]/g, ""); }

  // --- Progress ----------------------------------------------------------------
  function store() {
    const h = host && host.hero ? host.hero() : null;
    if (!h) return null;
    // The games hall's save box (language-hell-party.js store()).
    if (!h.kana || typeof h.kana !== "object" || !h.kana.p || typeof h.kana.p !== "object") h.kana = { v: 1, u: 0, p: {} };
    if (!h.kana.en || typeof h.kana.en !== "object") h.kana.en = {};
    const e = h.kana.en;
    if (!e.sch || typeof e.sch !== "object") e.sch = { l: 0, p: {} };
    if (!e.sch.p || typeof e.sch.p !== "object") e.sch.p = {};
    return e.sch;
  }
  // Reads without making anything: the town asks every frame.
  function peek(w) {
    const h = host && host.hero ? host.hero() : null;
    const s = h && h.kana && h.kana.en && h.kana.en.sch;
    const v = s && s.p && s.p[w];
    return v && typeof v === "object" ? v : null;
  }
  function st(w) {
    const d = store();
    if (!d) return { b: 0, d: 0, k: 0, s: 0 };
    if (!d.p[w] || typeof d.p[w] !== "object") d.p[w] = { b: 0, d: 0, k: 0, s: 0 };
    return d.p[w];
  }
  function learned(w) { const s = peek(w); return !!(s && s.k); }
  function dueList() {
    const n = now();
    return ALL.filter(function (w) { const s = peek(w); return !!(s && s.k && s.d <= n); });
  }
  function progress() { return { learned: ALL.filter(learned).length, total: ALL.length, due: dueList().length }; }
  function lessonDone(i) { return LESSONS[i].words.every(learned); }
  function firstOpen() {
    for (let i = 0; i < LESSONS.length; i += 1) if (!lessonDone(i)) return i;
    return -1;
  }

  // An answer. how: "right", "help" (right after one hint: the box stays) or "miss" (was shown).
  function grade(w, how) {
    const s = st(w);
    const was = s.k;
    s.s = 1;
    if (how === "right") s.b = Math.min(INTERVAL.length - 1, (s.b | 0) + 1);
    else if (how === "miss") s.b = s.k ? 1 : 0;
    if (how !== "help") lately(s, how === "right" ? -1 : 1);
    if (s.b >= LEARNED_BOX) s.k = 1;
    s.d = now() + (s.k ? Math.max(10 * MIN, INTERVAL[s.b]) : 0);
    if (s.k && !was) fresh += 1;
  }
  // Missed lately, 0 to 3: up with a miss, down with a right answer. Only the games hall reads it.
  function lately(s, by) {
    const m = Math.max(0, Math.min(3, (s.m | 0) + by));
    if (m) s.m = m;
    else delete s.m;
  }

  // --- The games hall (language-hell-party.js) ------------------------------------
  // Easy words to start with: most of them the learner has in Japanese or Korean already.
  const EASY = ["bus", "cat", "piano", "dog", "camera", "tomato", "fish", "hotel", "melon", "cake", "bed", "tennis", "car", "juice", "star", "radio", "pen", "butter"];
  const PLAY_MIN = 8;    // fewer of the learner's own: easy ones join
  const PLAY_FILL = 10;
  // How many of the words have pictures that cannot be mistaken for another's.
  function apart(list) {
    const out = [];
    list.forEach(function (w) { if (!out.some(function (x) { return alike(w, x); })) out.push(w); });
    return out.length;
  }
  // The words for a round: the learner's own (learned, or met in a lesson) and, with too few of them,
  // easy ones. wt: how often one comes up; more for a word missed lately, due for review or just learned.
  function playWords() {
    const own = ALL.filter(function (w) { const s = peek(w); return !!(s && (s.k || s.s)); });
    const list = own.slice();
    if (apart(own) < PLAY_MIN) shuffle(EASY).forEach(function (w) { if (list.indexOf(w) < 0 && apart(list) < PLAY_FILL) list.push(w); });
    const n = now();
    return list.map(function (w) {
      const s = peek(w) || {};
      return { w: w, known: !!s.k, own: own.indexOf(w) >= 0, wt: 1 + 2 * (s.m | 0) + (s.k && s.d <= n ? 1 : 0) + (s.k ? (s.b <= LEARNED_BOX ? 1 : 0) : s.s ? 1 : 0) };
    });
  }
  // An answer in a game. It never teaches or takes away: a picked picture proves less than a typed word,
  // so the box, "learned" and a later review stay as they are. Only a wrong pick ("miss") brings a
  // learned word's review forward to now, where the school asks properly. "late" (the time ran out) and
  // "right" only change how often the games bring the word.
  function played(w, how) {
    if (!WORD[w]) return;
    const known = peek(w);
    if (how === "right" && !(known && known.m)) return;
    const s = st(w);
    lately(s, how === "right" ? -1 : 1);
    if (how === "miss" && s.k) s.d = Math.min(s.d, now());
    // An easy word the school has not reached leaves nothing behind once it is right again.
    if (!s.k && !s.s && !s.b && !s.m) delete store().p[w];
  }

  // Known already, shown in the test: learned, back for review over the next days.
  function pass(w) {
    const s = st(w);
    if (!s.k) fresh += 1;
    s.s = 1;
    s.k = 1;
    s.b = Math.max(s.b | 0, 4);
    s.d = now() + INTERVAL[4] + Math.floor(Math.random() * 3 * INTERVAL[4]);
  }

  // The next word: { w, mode } or null when the lesson (or the review) is done.
  function choose(o) {
    const words = LESSONS[o.lesson].words;
    const other = function (w) { return w !== o.last; };
    const due = dueList().filter(other);
    if (o.test) return o.test.left.length ? { w: o.test.left[0], mode: "ask" } : null;
    if (o.review) {
      const left = dueList();
      const list = due.length ? due : left;
      return list.length ? { w: list[0], mode: "ask" } : null;
    }
    const open = words.filter(function (w) { return !learned(w); });
    if (!open.length) return null;
    if (due.length && o.asked % 4 === 3) return { w: due[0], mode: "ask" };
    const seen = open.filter(function (w) { const s = peek(w); return s && s.s; });
    const unseen = open.filter(function (w) { return seen.indexOf(w) < 0; });
    const ready = seen.filter(other);
    if (unseen.length && (seen.length < 2 || (seen.length < AT_ONCE && o.asked % 2 === 0) || !ready.length)) return { w: unseen[0], mode: "new" };
    if (ready.length) {
      // The one asked longest ago.
      ready.sort(function (a, b) { return (o.when[a] || 0) - (o.when[b] || 0); });
      return { w: ready[0], mode: "ask" };
    }
    // Only the last word is left: a learned one in between, so it is not simply copied.
    const rest = words.filter(function (w) { return learned(w) && other(w); });
    return { w: rest.length ? rest[Math.floor(Math.random() * rest.length)] : open[0], mode: "ask" };
  }
  const when = {};

  // --- Listening ----------------------------------------------------------------
  function clipUrl(w) { return "/assets/audio/language-hell/en-words/" + w.replace(/ /g, "-") + ".mp3"; }
  function shuffle(a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const x = b[i];
      b[i] = b[j];
      b[j] = x;
    }
    return b;
  }
  function shows(a, b) { return !!SHOWS[a] && SHOWS[a].indexOf(b) >= 0; }
  function alike(a, b) { return shows(a, b) || shows(b, a) || ALIKE.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; }); }
  // The words of one round, from the known ones: no word twice in a row.
  function listenList(known) {
    const out = [];
    while (out.length < PICKS + TYPED) {
      const more = shuffle(known);
      if (out.length && more[0] === out[out.length - 1]) more.push(more.shift());
      more.forEach(function (w) { if (out.length < PICKS + TYPED) out.push(w); });
    }
    return out;
  }
  // Four pictures: the word's own and three it cannot be mistaken for, known ones first.
  function options(w, known) {
    const out = [w];
    shuffle(known).concat(shuffle(ALL)).forEach(function (x) {
      if (out.length < 4 && out.indexOf(x) < 0 && !out.some(function (y) { return alike(x, y); })) out.push(x);
    });
    return shuffle(out);
  }

  // --- Typing --------------------------------------------------------------------
  // Only what is new in the field counts, letter by letter, so a phone keyboard may keep composing its
  // word (Gboard, Samsung): nothing is rewritten under it. Letters that do not fit are left out, so
  // there is nothing to delete either. prev, next: the field before and now. Returns the new letters.
  function added(prev, next) {
    prev = String(prev).toLowerCase();
    next = String(next).toLowerCase();
    let p = 0;
    while (p < prev.length && p < next.length && prev.charAt(p) === next.charAt(p)) p += 1;
    let z = 0;
    while (z < next.length - p && z < prev.length - p && next.charAt(next.length - 1 - z) === prev.charAt(prev.length - 1 - z)) z += 1;
    // Something typed before was changed: a deletion, a correction or a suggestion, not a key.
    if (p + z < prev.length || z > 0) return "";
    return next.slice(p);
  }
  // Emptying the field does not empty every phone keyboard: some put their old word back with the next
  // key ("cat" cleared, then d gives "catd"). old: the text cleared last. Returns the field without it.
  function fresher(old, next) {
    const a = String(old).toLowerCase();
    const b = String(next).toLowerCase();
    if (!a) return next;
    if (b.indexOf(a) === 0) return next.slice(a.length);
    // Part of it back (a Backspace in the old word). One letter alone is a key like any other.
    return b.length > 1 && a.indexOf(b) === 0 ? "" : next;
  }
  // One letter against the word: "in", "done" or "no".
  function key(cur, ch) {
    const want = letters(cur.w);
    if (want.charAt(cur.at) !== ch) return "no";
    cur.at += 1;
    return cur.at >= want.length ? "done" : "in";
  }

  // --- Page ------------------------------------------------------------------------
  let seenText = "";     // the field as last read
  let cleared = "";      // what the field held when it was last emptied
  let composing = false;
  let picsAsked = false;
  let byName = null;

  function empty() {
    if (els.in.value) cleared = els.in.value;
    seenText = els.in.value = "";
  }
  function touch() { return !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches); }
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function sounds() { return window.LANGUAGE_HELL_SOUNDS || null; }
  function sentences() { return window.LANGUAGE_HELL_SENTENCES || null; }
  function pics() { return window.LANGUAGE_HELL_WORD_PICS || null; }
  function loadPics() {
    const late = window.LANGUAGE_HELL_LATE; // language-hell-late.js
    if (!late || late.ready("words") || picsAsked) return;
    picsAsked = true;
    late.load("words").then(function () { if (isOpen()) render(); }, function () { picsAsked = false; });
  }
  function drawing(w) {
    const own = !WORD[w] && sounds() ? sounds().svg(w) : "";
    if (own || !WORD[w]) return own;
    const P = pics();
    if (!P) return "";
    if (!byName) {
      byName = {};
      P.all.concat(P.more).forEach(function (k) { byName[P.get(k, "en").name] = k; });
    }
    const pic = P.get(byName[WORD[w].pic], "en", { quiet: true });
    return pic ? pic.svg : "";
  }
  function meaning(w) {
    const x = WORD[w] || sounds().WORD[w];
    return lang() === "jp" ? x.jp : lang() === "kr" ? x.kr : "";
  }

  const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="M15 9a4.2 4.2 0 010 6M17.6 6.4a8 8 0 010 11.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function build() {
    const root = el("div", "hell-overlay hell-words-overlay");
    root.id = "overlay-words";
    root.hidden = true;
    root.innerHTML =
      '<div class="hell-card hell-sheet hell-words" role="dialog" aria-modal="true" aria-labelledby="words-title">' +
        '<div class="hell-words-head"><h2 id="words-title"></h2><div class="hell-words-tabs" role="group"><button type="button" class="hell-words-tab-words"></button><button type="button" class="hell-words-listen" hidden></button><button type="button" class="hell-words-tab-sounds" hidden></button><button type="button" class="hell-words-tab-sents" hidden></button></div><p class="hell-words-count"></p>' +
          '<button type="button" class="hell-words-x"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>' +
        '<div class="hell-words-row"><div class="hell-words-lessons" role="group"></div>' +
          '<button type="button" class="hell-words-go is-back" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
          '<button type="button" class="hell-words-go is-on" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>' +
        '<div class="hell-words-main">' +
          '<button type="button" class="hell-words-big" hidden>' + SPEAKER + '</button>' +
          '<div class="hell-words-picbox"><div class="hell-words-pic"></div><button type="button" class="hell-words-hear" hidden>' + SPEAKER + '</button></div>' +
          '<div class="hell-words-picks" role="group" hidden></div>' +
          '<div class="hell-words-sounds" hidden><p class="hell-words-tip"></p><div class="hell-words-pairs"></div></div>' +
          '<div class="hell-words-build" tabindex="-1" role="group" hidden><div class="hell-words-line"></div>' +
            '<div class="hell-words-under"><div class="hell-words-pool"></div><p class="hell-words-told"></p></div></div>' +
          '<p class="hell-words-mean"></p>' +
          '<div class="hell-words-answer"><div class="hell-words-letters" aria-hidden="true"></div>' +
            '<input class="hell-words-in" type="text" lang="en" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next"></div>' +
          '<p class="hell-words-say" role="status"></p>' +
        '</div>' +
        '<div class="hell-words-set" aria-hidden="true"></div>' +
        '<div class="quiz-actions hell-words-acts"><button type="button" class="quiz-btn hell-words-show"></button>' +
          '<button type="button" class="quiz-btn hell-words-test"></button><button type="button" class="quiz-btn primary hell-words-next" hidden></button></div>' +
      '</div>';
    return root;
  }
  function find(c) { return els.root.querySelector(".hell-words-" + c); }

  function init(h) {
    host = h;
    els.root = document.getElementById("overlay-words");
    ["count", "row", "lessons", "main", "pic", "mean", "letters", "in", "say", "set", "show", "test", "next", "x", "acts", "listen", "big", "hear", "picks", "tab-words", "tab-sounds", "sounds", "tip", "pairs", "tab-sents", "build", "line", "pool", "told"].forEach(function (k) { els[k] = find(k); });
    els.title = document.getElementById("words-title");
    els.in.addEventListener("input", onInput);
    els.in.addEventListener("compositionstart", function () { composing = true; });
    els.in.addEventListener("compositionend", function () { composing = false; onInput(null); });
    els.in.addEventListener("focus", renderSay);
    els.in.addEventListener("blur", renderSay);
    els.main.addEventListener("click", focus);
    els.x.addEventListener("click", close);
    els.listen.addEventListener("click", function () {
      if (!listen || listen.sound) startListen();
      focus();
    });
    els["tab-words"].addEventListener("click", function () {
      if (listen || snd >= 0 || snt >= 0) stopListen();
      focus();
    });
    els["tab-sounds"].addEventListener("click", function () {
      if (snd >= 0 && !listen) return;
      const G = sounds().GROUPS;
      let i = 0;
      while (i < G.length - 1 && best(G[i].id) >= PASS) i += 1;
      showSounds(snd >= 0 ? snd : i);
      focus();
    });
    els["tab-sents"].addEventListener("click", function () {
      if (snt >= 0 && !round) return;
      const P = sentences().PATTERNS;
      let i = 0;
      while (i < P.length - 1 && bestSent(P[i].id) >= sentences().PASS) i += 1;
      showSents(snt >= 0 ? snt : i);
      focus();
    });
    [els.big, els.hear].forEach(function (b) {
      b.addEventListener("click", function () { hear(); focus(); });
    });
    els.lessons.addEventListener("scroll", rowEnds, { passive: true });
    els.row.querySelectorAll(".hell-words-go").forEach(function (b, i) {
      b.addEventListener("click", function () {
        const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        els.lessons.scrollBy({ left: (i ? 0.75 : -0.75) * els.lessons.clientWidth, behavior: still ? "auto" : "smooth" });
        focus();
      });
    });
    els.show.addEventListener("click", function () { if (cur) showNext(); else reveal(); focus(); });
    els.test.addEventListener("click", function () { startTest(); focus(); });
    els.next.addEventListener("click", function () { goOn(); focus(); });
    // Wherever the focus is while the school is open: Escape leaves, a letter goes to the word.
    document.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") {
        e.preventDefault();
        // The game's own Escape (its pause screen) must not see it after we close.
        e.stopPropagation();
        close();
      } else if (snt >= 0) {
        if (cur) sentKey(e);
      } else if (q && listen && e.key === " " && !/^(BUTTON)$/.test(e.target.tagName) && q.w.indexOf(" ") < 0) {
        e.preventDefault();
        hear();
      } else if (q && q.opts && +e.key >= 1 && +e.key <= q.opts.length) {
        e.preventDefault();
        pick(q.opts[+e.key - 1]);
      } else if (q && !q.opts && e.target !== els.in && /^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) focus();
    }, true);
    window.addEventListener("rjca:langchange", function () { if (isOpen()) render(); });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", fit);
      window.visualViewport.addEventListener("scroll", fit);
    }
    window.addEventListener("resize", fit);
  }

  // A phone: the school fills what the keyboard leaves of the window (language-hell-words.css is-phone).
  function fit() {
    if (!isOpen()) return;
    const v = window.visualViewport;
    const h = v ? v.height : window.innerHeight;
    const phone = window.innerWidth <= 640 || window.innerHeight <= 500;
    els.root.classList.toggle("is-phone", phone);
    els.root.classList.toggle("is-short", phone && h < 470);
    els.root.style.setProperty("--words-h", Math.round(h) + "px");
    els.root.style.setProperty("--words-top", Math.round(v ? v.offsetTop : 0) + "px");
    document.documentElement.classList.toggle("hell-words-page", phone);
    if (cur) renderBuild();
    rowEnds();
  }

  // The lesson row fades, with an arrow, on the side where more lessons follow.
  function rowEnds() {
    const r = els.lessons;
    els.row.classList.toggle("has-back", r.scrollLeft > 4);
    els.row.classList.toggle("has-more", r.scrollLeft + r.clientWidth < r.scrollWidth - 4);
  }

  function isOpen() { return !!(els && els.root && !els.root.hidden); }
  // The field, or on the "done" card (no field there) its button, so Enter goes on.
  function focus() {
    try { (cur && !cur.right ? els.build : !q ? els.next : q.opts ? els.big : els.in).focus({ preventScroll: true }); } catch (err) { /* ignore */ }
  }

  // known: from the guide's "I know easy words": straight to "I know these" for the first lesson.
  function open(known) {
    if (!els) return;
    loadPics();
    const d = store();
    fresh = 0;
    asked = 0;
    last = "";
    test = null;
    listen = null;
    snd = -1;
    leaveSents();
    const f = firstOpen();
    lesson = d && d.l >= 0 && d.l < LESSONS.length && !lessonDone(d.l) ? d.l : Math.max(0, f);
    // Words waiting for review come first; with every lesson done there is only review.
    review = dueList().length > 0;
    empty();
    fit();
    if (known === true && f >= 0) {
      lesson = f;
      startTest();
    } else next();
    // The click on the map that opened the school still moves the focus: take it once that is done.
    setTimeout(function () { if (isOpen()) focus(); }, 0);
  }
  function close() {
    if (!isOpen()) return;
    clearTimeout(timer);
    hush();
    q = null;
    listen = null;
    leaveSents();
    els.root.hidden = true;
    document.documentElement.classList.remove("hell-words-page");
    if (host && host.onClose) host.onClose(fresh ? t("wsRecap", { n: fresh }) : "");
  }

  function next() {
    clearTimeout(timer);
    const c = listen ? nextHeard() : choose({ lesson: lesson, review: review, test: test, asked: asked, last: last, when: when });
    q = c ? { w: c.w, mode: c.mode, at: 0, slips: 0, shown: c.mode === "new", right: false, opts: c.opts || null } : null;
    if (!composing) empty();
    render();
    // A new word is said as it appears, a heard one asks with its sound.
    if (q && (q.mode === "new" || listen)) hear();
    // The field is gone on the "done" card and back after it: the focus follows (a phone's keyboard closes).
    if (!q || document.activeElement === document.body || document.activeElement === els.next || listen) focus();
  }
  // --- Sound: silent while the game is muted --------------------------------------
  // Says the word on screen; resolves to the clip's length in seconds (0: nothing was played).
  function hear() {
    if (!q || !host || !host.playUrl) return Promise.resolve(0);
    if (host.muted && host.muted()) return Promise.resolve(0);
    return Promise.resolve(host.playUrl(clipUrl(q.w))).then(function (s) { return s || 0; }, function () { return 0; });
  }
  function hush() { if (host && host.stopUrl) host.stopUrl(); }
  // The next word, once this one has been seen for a moment and heard to its end.
  function onward() {
    const mine = q;
    const from = now();
    clearTimeout(timer);
    timer = setTimeout(go, 2500);
    function go() {
      clearTimeout(timer);
      if (isOpen() && q === mine) next();
    }
    hear().then(function (s) {
      if (q !== mine) return;
      clearTimeout(timer);
      timer = setTimeout(go, Math.max(PAUSE - (now() - from), s ? s * 1000 + 200 : 0));
    });
  }

  // True when sound can be heard. Muted, the first press says so and the second turns the sound on.
  let askedSound = 0;
  function audible() {
    if (!host.muted || !host.muted()) return true;
    if (!host.unmute || now() - askedSound > 8000) {
      askedSound = now();
      say("wsSoundOff");
      return false;
    }
    askedSound = 0;
    host.unmute();
    say("");
    return true;
  }
  // --- The Sounds tab: a sound's pairs to press and hear, then a round of ten.
  function best(id) {
    const h = host && host.hero ? host.hero() : null;
    const s = h && h.kana && h.kana.en && h.kana.en.sch && h.kana.en.sch.snd;
    return s && s[id] > 0 ? Math.min(10, s[id] | 0) : 0;
  }
  function showSounds(i) {
    clearTimeout(timer);
    hush();
    q = null;
    listen = null;
    test = null;
    review = false;
    leaveSents();
    snd = i;
    render();
  }
  function startSounds() {
    if (!audible()) return;
    listen = { list: listenList([].concat.apply([], sounds().GROUPS[snd].pairs)), n: 0, right: 0, sound: true };
    next();
  }
  function endSounds() {
    const d = store();
    const id = sounds().GROUPS[snd].id;
    if (!d || best(id) >= listen.right) return;
    if (!d.snd || typeof d.snd !== "object") d.snd = {};
    d.snd[id] = listen.right;
    if (host.save) host.save();
  }

  // --- The Sentences tab: a pattern's tip and examples, then a round of its six sentences ----------
  function bestSent(id) {
    const h = host && host.hero ? host.hero() : null;
    const s = h && h.kana && h.kana.en && h.kana.en.sch && h.kana.en.sch.snt;
    return s && s[id] > 0 ? Math.min(6, s[id] | 0) : 0;
  }
  function leaveSents() {
    if (cur) clearTimeout(cur.timer);
    snt = -1;
    round = null;
    cur = null;
  }
  function showSents(i) {
    clearTimeout(timer);
    hush();
    leaveSents();
    q = null;
    listen = null;
    test = null;
    review = false;
    snd = -1;
    snt = i;
    render();
  }
  function startSents() {
    round = { list: sentences().round(sentences().PATTERNS[snt]), n: -1, right: 0 };
    nextSent();
  }
  function nextSent() {
    round.n += 1;
    const s = round.list[round.n];
    if (s) {
      cur = { s: s, tiles: sentences().deal(s), at: s.tiles.map(function () { return -1; }), lock: [], wrong: [], miss: 0, buf: "", hint: -1, timer: 0, doneAt: 0 };
    } else {
      cur = null;
      endSents();
    }
    render();
    focus();
  }
  function endSents() {
    const d = store();
    const id = sentences().PATTERNS[snt].id;
    if (!d || bestSent(id) >= round.right) return;
    if (!d.snt || typeof d.snt !== "object") d.snt = {};
    d.snt[id] = round.right;
    if (host.save) host.save();
  }
  function freeTiles() { return cur.tiles.map(function (w, i) { return i; }).filter(function (i) { return cur.at.indexOf(i) < 0; }); }
  // The tiles that were wrong go back to the table; the right ones stay.
  function clearWrong() {
    if (!cur || !cur.wrong.length) return;
    clearTimeout(cur.timer);
    cur.wrong.forEach(function (i) { cur.at[i] = -1; });
    cur.wrong = [];
    if (cur.miss > 1) findNext();
  }
  // The tile that belongs in the first empty place gets a frame.
  function findNext() {
    const line = cur.at.map(function (i) { return cur.tiles[i]; });
    const order = sentences().judge(cur.s, line).order;
    const gap = cur.at.indexOf(-1);
    cur.hint = freeTiles().filter(function (i) { return cur.tiles[i] === order[gap]; })[0];
    if (cur.hint === undefined) cur.hint = -1;
    say(cur.hint < 0 ? "" : "wsBuildNext");
  }
  function showNext() {
    if (!cur || cur.right) return;
    clearWrong();
    cur.missed = true;
    // Whatever stands in a wrong place goes back first, so the place shown can be filled.
    const hits = sentences().judge(cur.s, cur.at.map(function (i) { return cur.tiles[i]; })).hits;
    cur.at = cur.at.map(function (i, k) { return hits[k] ? i : -1; });
    cur.lock = hits;
    cur.buf = "";
    findNext();
    renderBuild();
  }
  function put(i) {
    if (!cur || cur.right || cur.at.indexOf(i) >= 0) return;
    clearWrong();
    const gap = cur.at.indexOf(-1);
    if (gap < 0) return;
    cur.at[gap] = i;
    cur.buf = "";
    cur.hint = -1;
    say("");
    if (host.sfx) host.sfx("type");
    const w = cur.tiles[i];
    if ((WORD[w] || sounds() && sounds().WORD[w]) && host.playUrl && !(host.muted && host.muted())) host.playUrl(clipUrl(w));
    // The last place filled: it is looked at by itself.
    if (cur.at.indexOf(-1) < 0) checkSent();
    renderBuild();
  }
  function takeBack(k) {
    if (!cur || cur.right) return;
    if (cur.wrong.length) clearWrong();
    else if (k >= 0 && !cur.lock[k]) {
      cur.at[k] = -1;
      cur.hint = -1;
      say("");
    }
    renderBuild();
  }
  function checkSent() {
    const mine = cur;
    const got = sentences().judge(cur.s, cur.at.map(function (i) { return cur.tiles[i]; }));
    if (got.ok) {
      cur.right = true;
      cur.doneAt = now();
      if (!cur.missed) {
        round.right += 1;
        if (window.LANGUAGE_HELL_KANA && window.LANGUAGE_HELL_KANA.goalTick) window.LANGUAGE_HELL_KANA.goalTick(); // the daily goal
      }
      if (host.save) host.save();
      render();
      focus();
      return;
    }
    if (host.sfx) host.sfx("miss");
    cur.missed = true;
    cur.miss += 1;
    cur.lock = got.hits;
    cur.wrong = got.hits.map(function (ok, k) { return ok ? -1 : k; }).filter(function (k) { return k >= 0; });
    say("wsBuildFix");
    cur.timer = setTimeout(function () {
      if (cur !== mine || !isOpen()) return;
      clearWrong();
      renderBuild();
    }, 2200);
  }
  // Typing works anywhere on the page, with no field: a phone's keyboard never comes up.
  function sentKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = /^[a-z']$/i.test(e.key) ? e.key.toLowerCase() : /^Key[A-Z]$/.test(e.code || "") ? e.code.slice(3).toLowerCase() : e.key;
    const end = k === "Enter" || k === " ";
    if (cur.right) {
      if (!end) return;
      e.preventDefault();
      e.stopPropagation();
      // Not the Enter or space that ended the last word.
      if (k === "Enter" && !e.repeat && now() - cur.doneAt > 600) nextSent();
      return;
    }
    const btn = e.target && e.target.tagName === "BUTTON";
    if (k === "Backspace") {
      e.preventDefault();
      if (cur.wrong.length) takeBack(-1);
      else if (cur.buf) { cur.buf = cur.buf.slice(0, -1); renderBuild(); }
      else {
        let last = cur.at.length - 1;
        while (last >= 0 && (cur.at[last] < 0 || cur.lock[last])) last -= 1;
        takeBack(last);
      }
      return;
    }
    if (!end && !/^[a-z]$/.test(k)) return;
    if (end && !cur.buf) {
      if (btn && !cur.typed) return; // a button's own key
      cur.typed = false;
      e.preventDefault();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;
    clearWrong();
    const free = freeTiles();
    const r = sentences().type(free.map(function (i) { return cur.tiles[i]; }), cur.buf, end ? "" : k);
    cur.typed = false;
    if (r.put) {
      // Of two same tiles the framed one goes first.
      const same = free.filter(function (i) { return cur.tiles[i] === r.put; });
      put(same.indexOf(cur.hint) >= 0 ? cur.hint : same[0]);
      if (!cur || cur.right || cur.wrong.length) return;
      cur.typed = !end;
    }
    if (r.no && host.sfx) host.sfx("miss");
    cur.buf = r.buf;
    renderBuild();
  }
  function sentMeaning(s) { return lang() === "jp" ? s.jp : lang() === "kr" ? s.kr : ""; }

  function renderSents() {
    const S = sentences();
    const P = S.PATTERNS[snt];
    els.pic.parentNode.hidden = !round;
    els.show.hidden = !cur || cur.right;
    els.next.hidden = !!cur && !cur.right;
    els.show.textContent = t("wsBuildShow");
    els.mean.textContent = "";
    if (!round) {
      renderTip(P.tip[lang()] || P.tip.en);
      els.next.textContent = t("wsStart");
      const key = "s" + P.id + lang();
      if (els.pairs.getAttribute("data-of") === key) return;
      els.pairs.setAttribute("data-of", key);
      els.pairs.textContent = "";
      P.list.slice(0, 3).forEach(function (s) {
        const card = el("div", "hell-words-example");
        card.innerHTML = "<i>" + S.scene(s, drawing) + '</i><span><b lang="en"></b><small></small></span>';
        card.querySelector("b").textContent = s.en;
        card.querySelector("small").textContent = sentMeaning(s);
        els.pairs.appendChild(card);
      });
      return;
    }
    els.next.textContent = t("wsNext");
    if (!cur) {
      els.pic.innerHTML = STAR;
      els.mean.textContent = t("wsListened", { n: round.right, m: round.list.length });
      return;
    }
    els.pic.innerHTML = S.scene(cur.s, drawing, sentMeaning(cur.s));
    renderBuild();
    if (round.n === 0 && !cur.right && !cur.missed && freeTiles().length === cur.tiles.length) say("wsBuild");
  }
  function renderLine(at) {
    els.line.textContent = "";
    at.forEach(function (i, k) {
      const w = i < 0 ? "" : cur.tiles[i];
      const x = el(w ? "button" : "span", "hell-words-tile" + (w ? "" : " is-empty"), k === 0 && w ? w.charAt(0).toUpperCase() + w.slice(1) : w);
      if (w) {
        x.type = "button";
        x.lang = "en";
        x.classList.toggle("is-lit", !!cur.right || !!cur.lock[k]);
        x.classList.toggle("is-wrong", cur.wrong.indexOf(k) >= 0);
        x.disabled = !!cur.right || !!cur.lock[k];
        x.addEventListener("click", function () { takeBack(k); });
      } else if (k === at.indexOf(-1)) x.classList.add("is-next");
      if (k < at.length - 1) els.line.appendChild(x);
      else {
        // The full stop or question mark stays with the last word.
        const last = el("span", "hell-words-last");
        last.appendChild(x);
        last.appendChild(el("b", "", cur.s.end));
        els.line.appendChild(last);
      }
    });
  }
  // The line of places and the tiles under it. A tile on the line leaves its room on the table empty.
  function renderBuild() {
    if (!cur) return;
    els.build.setAttribute("aria-label", t("wsBuildLine"));
    els.build.classList.toggle("is-right", !!cur.right);
    els.pic.classList.toggle("is-right", !!cur.right);
    // As high as the finished sentence from the start: a second row must not push the tiles away from a finger.
    if (cur.wide !== els.line.clientWidth) {
      cur.wide = els.line.clientWidth;
      els.line.style.minHeight = "";
      renderLine(cur.s.tiles.map(function (w) { return cur.tiles.indexOf(w); }));
      els.line.style.minHeight = els.line.offsetHeight + "px";
    }
    renderLine(cur.at);
    els.pool.textContent = "";
    cur.tiles.forEach(function (w, i) {
      const x = el("button", "hell-words-tile", cur.buf && sentences().plain(w).indexOf(cur.buf) === 0 ? null : w);
      const used = cur.at.indexOf(i) >= 0;
      x.type = "button";
      x.lang = "en";
      x.disabled = used || !!cur.right;
      x.classList.toggle("is-used", used);
      x.classList.toggle("is-hint", i === cur.hint);
      if (!x.textContent) {
        // The letters typed so far light up.
        let n = 0;
        let cut = 0;
        while (n < cur.buf.length) { if (/[a-z]/i.test(w.charAt(cut))) n += 1; cut += 1; }
        x.appendChild(el("u", "", w.slice(0, cut)));
        x.appendChild(document.createTextNode(w.slice(cut)));
      }
      x.addEventListener("click", function () { put(i); });
      els.pool.appendChild(x);
    });
    els.told.textContent = cur.right ? sentMeaning(cur.s) : "";
  }
  // The row of patterns, in place of the lessons.
  function renderSentRow() {
    const box = els.lessons;
    const S = sentences();
    if (box.getAttribute("data-kind") !== "sents") {
      box.setAttribute("data-kind", "sents");
      box.removeAttribute("data-on");
      box.textContent = "";
      S.PATTERNS.forEach(function (p, i) {
        const x = el("button", "hell-words-lesson is-sent");
        x.type = "button";
        x.appendChild(el("span", "hell-words-ico")).innerHTML = S.scene(p.list[0], drawing);
        x.appendChild(el("span", "hell-words-name", p.name)).lang = "en";
        x.addEventListener("click", function () { showSents(i); focus(); });
        box.appendChild(x);
      });
    }
    S.PATTERNS.forEach(function (p, i) {
      const x = box.children[i];
      x.classList.toggle("is-on", i === snt);
      x.classList.toggle("is-done", bestSent(p.id) >= S.PASS);
      x.style.setProperty("--done", Math.round(bestSent(p.id) * 100 / 6) + "%");
      x.setAttribute("aria-pressed", i === snt ? "true" : "false");
      if (i === snt && !cur && box.getAttribute("data-on") !== String(i)) {
        box.setAttribute("data-on", i);
        box.scrollLeft = Math.max(0, x.offsetLeft - box.clientWidth / 2 + x.offsetWidth / 2);
      }
    });
    rowEnds();
  }

  function known() { return ALL.filter(learned); }
  function startListen() {
    if (!audible()) return;
    snd = -1;
    leaveSents();
    review = false;
    test = null;
    listen = { list: listenList(known()), n: 0, right: 0 };
    next();
  }
  function stopListen() {
    hush();
    listen = null;
    snd = -1;
    leaveSents();
    const f = firstOpen();
    lesson = lessonDone(lesson) && f >= 0 ? f : lesson;
    last = "";
    next();
  }
  function nextHeard() {
    const w = listen.list[listen.n];
    if (listen.sound) return w ? { w: w, mode: "pick", opts: sounds().GROUPS[snd].pairs.filter(function (x) { return x.indexOf(w) >= 0; })[0] } : null;
    return !w ? null : listen.n < PICKS ? { w: w, mode: "pick", opts: options(w, known()) } : { w: w, mode: "heard" };
  }
  function pick(w) {
    if (!q || !q.opts || q.right || q.wrongs && q.wrongs.indexOf(w) >= 0) return;
    if (w === q.w) {
      if (host.sfx) host.sfx("type");
      finish();
      return;
    }
    if (host.sfx) host.sfx("miss");
    q.missed = true;
    q.wrongs = (q.wrongs || []).concat(w);
    render();
    if (!listen.sound) { hear(); return; }
    // The two sounds one after the other: what was picked, then what was said.
    const mine = q;
    Promise.resolve(host.playUrl(clipUrl(w))).then(function (s) {
      setTimeout(function () { if (q === mine && !q.right && isOpen()) hear(); }, (s || 0) * 1000 + 250);
    });
  }

  function pickLesson(i) {
    listen = null;
    snd = -1;
    leaveSents();
    lesson = i;
    review = false;
    test = null;
    last = "";
    const d = store();
    if (d) {
      d.l = i;
      if (host.save) host.save();
    }
    next();
  }
  // From the "done" card: the next unfinished lesson, or back round for practice.
  function goOn() {
    if (q) return;
    if (snt >= 0) {
      if (!round) startSents();
      else if (cur) nextSent();
      else showSents(round.right >= sentences().PASS ? (snt + 1) % sentences().PATTERNS.length : snt);
      return;
    }
    if (snd >= 0) {
      if (!listen) startSounds();
      else showSounds(listen.right >= PASS ? (snd + 1) % sounds().GROUPS.length : snd);
      return;
    }
    if (listen) { stopListen(); return; }
    if (review) {
      review = false;
      if (firstOpen() < 0) { close(); return; }
      pickLesson(lessonDone(lesson) ? firstOpen() : lesson);
      return;
    }
    if (test && test.missed) { pickLesson(lesson); return; }
    const f = firstOpen();
    if (f < 0) { close(); return; }
    pickLesson(f);
  }
  function startTest() {
    review = false;
    test = { left: LESSONS[lesson].words.filter(function (w) { return !learned(w); }), missed: 0 };
    next();
  }

  function onInput(e) {
    if (e) composing = !!e.isComposing;
    const was = seenText;
    const v = els.in.value;
    seenText = v;
    const add = added(was, was ? v : fresher(cleared, v));
    if (v) cleared = "";
    if (/[^\x00-\x7f]/.test(add)) {
      // Kana or Hangul: another keyboard is on.
      say("pgTipIme");
      if (!composing) empty();
      return;
    }
    const keys = letters(add);
    if (!keys || !q || q.right || q.opts) return;
    // Several letters at once behind typed ones is a phone keyboard's suggestion, not typing.
    if (touch() && keys.length > 1 && q.at > 0) return;
    for (let i = 0; i < keys.length && q && !q.right; i += 1) take(keys.charAt(i));
    // Nobody is composing and the field gets long: start it over.
    if (!composing && els.in.value.length > 60) empty();
  }
  function take(ch) {
    const r = key(q, ch);
    if (r === "no") {
      if (host.sfx) host.sfx("miss");
      shake();
      // The wrong letter stays in the tile's corner until the right one is typed.
      q.wrong = ch;
      if (q.shown) { renderLetters(); return; }
      q.slips += 1;
      // One slip: the letter that comes next is shown. Another: the whole word.
      if (q.slips > 1) reveal();
      else renderLetters();
      return;
    }
    if (host.sfx) host.sfx("type");
    q.wrong = "";
    renderLetters();
    if (r === "done") finish();
  }
  function reveal() {
    if (!q || q.right || q.shown) return;
    q.shown = true;
    q.missed = true;
    render();
    hear();
  }
  function finish() {
    const w = q.w;
    q.right = true;
    if (listen) {
      // Practice only: no word moves in its review.
      listen.n += 1;
      if (!q.missed && !q.slips) listen.right += 1;
      if (listen.sound && listen.n === listen.list.length) endSounds();
    } else if (test) {
      if (q.missed) {
        test.missed += 1;
        st(w).s = 1;
      } else pass(w);
      test.left = test.left.filter(function (x) { return x !== w; });
    } else if (q.mode === "new") st(w).s = 1;
    else grade(w, q.missed ? "miss" : q.slips ? "help" : "right");
    if (!q.missed && window.LANGUAGE_HELL_KANA && window.LANGUAGE_HELL_KANA.goalTick) window.LANGUAGE_HELL_KANA.goalTick(); // the daily goal
    asked += 1;
    when[w] = asked;
    last = w;
    if (host.save) host.save();
    render();
    onward();
  }
  function shake() {
    els.letters.classList.remove("is-shake");
    void els.letters.offsetWidth;
    els.letters.classList.add("is-shake");
  }

  let sayKey = "";
  function say(k) { sayKey = k; renderSay(); }
  function renderSay() {
    if (!els || !els.say || !isOpen()) return;
    const away = q && !q.opts && !q.right && document.activeElement !== els.in;
    els.say.textContent = sayKey ? t(sayKey) : away && touch() ? t("wsTap") : q && !listen && !test && (q.shown || q.right) && WORD[q.w].note ? WORD[q.w].note[lang()] || WORD[q.w].note.en : q && q.right ? "" : q && q.mode === "new" && asked === 0 ? t("wsFirst") : q && listen && listen.n === 0 ? t("wsPick") : q && listen && listen.n === PICKS && !listen.sound ? t("wsHeard") : "";
  }

  function renderLetters() {
    els.letters.textContent = "";
    if (!q) return;
    let i = 0;
    q.w.split(" ").forEach(function (part) {
      const box = el("span", "hell-words-part");
      part.split("").forEach(function (c) {
        const lit = i < q.at || (q.opts && q.right);
        const hint = !lit && (q.shown || (q.slips && i === q.at));
        const s = el("span", "hell-words-l" + (lit ? " is-lit" : hint ? " is-ghost" : "") + (i === q.at && !q.right ? " is-next" : ""), lit || hint ? c : "");
        if (q.wrong && i === q.at) {
          s.classList.add("is-wrong");
          s.appendChild(el("span", "hell-words-bad", q.wrong));
        }
        box.appendChild(s);
        i += 1;
      });
      els.letters.appendChild(box);
    });
    els.letters.classList.toggle("is-long", i > 8);
    els.letters.classList.toggle("is-right", q.right);
    els.in.setAttribute("aria-label", t("wsInput", { n: i }) + (q.shown ? ": " + q.w : ""));
  }

  function render() {
    if (!isOpen() && !q) return;
    sayKey = "";
    const p = progress();
    els.title.textContent = t("schoolSign");
    els.count.textContent = p.learned + " / " + p.total;
    els.x.setAttribute("aria-label", t("pgClose"));
    renderLessons();
    els.root.classList.toggle("is-end", !q);
    els.root.classList.toggle("is-sounds", snd >= 0 && !listen);
    els.root.classList.toggle("is-sents", snt >= 0);
    els.pic.classList.toggle("is-right", !!(q && q.right));
    els.in.disabled = false;
    renderListen();
    els.show.hidden = !q || q.shown || q.right || !!q.opts;
    els.show.textContent = t("wsShow");
    const knows = q && !test && !review && !listen && !lessonDone(lesson);
    els.test.hidden = !knows;
    els.test.textContent = t("wsTest");
    els.next.hidden = !!q;
    if (snt >= 0) renderSents();
    else if (q) {
      const hide = q.mode === "heard" && !q.right && !q.shown;
      els.pic.innerHTML = hide ? "" : drawing(q.w);
      els.mean.textContent = hide || (q.opts && !q.right) ? "" : meaning(q.w);
    } else if (snd >= 0 && !listen) {
      els.mean.textContent = "";
      els.next.textContent = t("wsStart");
    } else if (listen) {
      els.pic.innerHTML = STAR;
      els.mean.textContent = t("wsListened", { n: listen.right, m: listen.list.length });
      els.next.textContent = t("wsNext");
    } else {
      els.pic.innerHTML = '<div class="hell-words-all">' + LESSONS[lesson].words.map(function (w) {
        return '<span class="' + (learned(w) ? "is-known" : "") + '">' + drawing(w) + "</span>";
      }).join("") + "</div>";
      if (review) els.pic.innerHTML = STAR;
      els.mean.textContent = review ? t("wsReviewed") : test && test.missed ? t("wsTested", { n: test.missed }) : t("wsDone", { name: LESSONS[lesson].name[lang()] || LESSONS[lesson].name.en });
      els.next.textContent = firstOpen() < 0 ? t("pgClose") : t("wsNext");
    }
    renderLetters();
    renderSet();
    renderSay();
  }

  const STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8l12 27 29 3-22 20 6 29-25-15-25 15 6-29L9 38l29-3z" fill="#f7cf4f" stroke="#e8a923" stroke-width="3" stroke-linejoin="round"/></svg>';
  function renderListen() {
    const picks = !!(q && q.opts);
    const quiet = !!(host && host.muted && host.muted());
    els.root.classList.toggle("is-picks", picks);
    els.root.classList.toggle("is-pair", picks && !!listen.sound);
    renderSounds();
    els.root.classList.toggle("is-hidden-word", !!(q && picks && !q.right));
    els.listen.hidden = !(listen && !listen.sound) && known().length < LISTEN_MIN;
    els.listen.textContent = t("kanaListenBtn");
    els["tab-words"].textContent = t("wsTabWords");
    els["tab-sounds"].textContent = t("wsTabSounds");
    els["tab-sounds"].hidden = !sounds();
    els["tab-sents"].textContent = t("wsTabSentences");
    els["tab-sents"].hidden = !sentences();
    els["tab-sents"].setAttribute("aria-pressed", snt >= 0 ? "true" : "false");
    els.build.hidden = !cur;
    els.listen.setAttribute("aria-pressed", listen && !listen.sound ? "true" : "false");
    els["tab-words"].setAttribute("aria-pressed", !listen && snd < 0 && snt < 0 ? "true" : "false");
    els["tab-sounds"].setAttribute("aria-pressed", snd >= 0 ? "true" : "false");
    els.big.hidden = !(q && listen);
    els.big.setAttribute("aria-label", t("wsHear"));
    // In a lesson: hear a word again whose letters are on show.
    els.hear.hidden = !q || !!listen || quiet || !(q.shown || q.right);
    els.hear.setAttribute("aria-label", t("wsHear"));
    els.pic.parentNode.hidden = picks || (snd >= 0 && !listen) || !!(q && q.mode === "heard" && !q.right && !q.shown);
    els.picks.hidden = !picks;
    if (!picks) return;
    if (els.picks.getAttribute("data-of") !== q.opts.join()) {
      els.picks.setAttribute("data-of", q.opts.join());
      els.picks.textContent = "";
      q.opts.forEach(function (w, i) {
        const b = el("button", "hell-words-pick");
        b.type = "button";
        b.innerHTML = drawing(w) + '<span class="hell-words-num" aria-hidden="true">' + (i + 1) + "</span>" + (listen.sound ? '<b lang="en">' + w + "</b>" : "");
        b.addEventListener("click", function () { pick(w); });
        els.picks.appendChild(b);
      });
    }
    q.opts.forEach(function (w, i) {
      const b = els.picks.children[i];
      const no = !!q.wrongs && q.wrongs.indexOf(w) >= 0;
      if (!b.querySelector("svg")) b.insertAdjacentHTML("afterbegin", drawing(w));
      b.setAttribute("aria-label", (i + 1) + (listen.sound ? ": " + w : "") + (meaning(w) ? ": " + meaning(w) : ""));
      b.disabled = no;
      b.classList.toggle("is-wrong", no);
      b.classList.toggle("is-right", q.right && w === q.w);
      b.classList.toggle("is-off", q.right && w !== q.w);
    });
  }

  // One piece per sentence: a line breaks between them first.
  function renderTip(text) {
    els.tip.textContent = "";
    text.match(/[^.。]+[.。]?/g).forEach(function (x) { els.tip.appendChild(el("span", "", x.trim())); els.tip.appendChild(document.createTextNode(" ")); });
  }
  // A sound's page: how to make the two sounds, and its pairs, each word a button that says it.
  function renderSounds() {
    const on = snd >= 0 && !listen;
    els.sounds.hidden = !on && !(snt >= 0 && !round);
    if (!on) return;
    const G = sounds().GROUPS[snd];
    renderTip(G.tip[lang()] || G.tip.en);
    const key = G.id + lang() + !!pics();
    if (els.pairs.getAttribute("data-of") === key) return;
    els.pairs.setAttribute("data-of", key);
    els.pairs.textContent = "";
    G.pairs.forEach(function (two) {
      const row = el("div", "hell-words-two");
      two.forEach(function (w) {
        const b = el("button", "hell-words-say-it");
        b.type = "button";
        b.innerHTML = "<i>" + drawing(w) + '</i><span><b lang="en">' + w + "</b><small>" + meaning(w) + "</small></span>";
        b.addEventListener("click", function () { if (audible()) host.playUrl(clipUrl(w)); });
        row.appendChild(b);
      });
      els.pairs.appendChild(row);
    });
  }
  // The row of sounds, in place of the lessons.
  function renderSoundRow() {
    const box = els.lessons;
    const G = sounds().GROUPS;
    if (box.getAttribute("data-kind") !== "sounds") {
      box.setAttribute("data-kind", "sounds");
      box.removeAttribute("data-on");
      box.textContent = "";
      G.forEach(function (g, i) {
        const b = el("button", "hell-words-lesson is-sound", g.name);
        b.type = "button";
        b.addEventListener("click", function () { showSounds(i); focus(); });
        box.appendChild(b);
      });
    }
    G.forEach(function (g, i) {
      const b = box.children[i];
      b.classList.toggle("is-on", i === snd);
      b.classList.toggle("is-done", best(g.id) >= PASS);
      b.style.setProperty("--done", best(g.id) * 10 + "%");
      b.setAttribute("aria-pressed", i === snd ? "true" : "false");
    });
    rowEnds();
  }

  function renderLessons() {
    const box = els.lessons;
    els.row.hidden = !!cur || !!listen && !listen.sound;
    if (snt >= 0) { renderSentRow(); return; }
    if (snd >= 0) { renderSoundRow(); return; }
    if (box.getAttribute("data-kind") !== "lessons") {
      box.setAttribute("data-kind", "lessons");
      box.removeAttribute("data-on");
      box.textContent = "";
      LESSONS.forEach(function (l, i) {
        const b = el("button", "hell-words-lesson");
        b.type = "button";
        b.appendChild(el("span", "hell-words-ico"));
        b.appendChild(el("span", "hell-words-name"));
        b.addEventListener("click", function () { pickLesson(i); focus(); });
        box.appendChild(b);
      });
    }
    LESSONS.forEach(function (l, i) {
      const b = box.children[i];
      const on = !review && !listen && i === lesson;
      const ico = b.firstChild;
      if (!ico.firstChild) ico.innerHTML = drawing(l.words[0]);
      b.lastChild.textContent = l.name[lang()] || l.name.en;
      b.classList.toggle("is-on", on);
      b.classList.toggle("is-done", lessonDone(i));
      b.style.setProperty("--done", Math.round(100 * l.words.filter(learned).length / l.words.length) + "%");
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (on && box.getAttribute("data-on") !== String(i)) {
        box.setAttribute("data-on", i);
        box.scrollLeft = Math.max(0, b.offsetLeft - box.clientWidth / 2 + b.offsetWidth / 2);
      }
    });
    rowEnds();
  }
  // The lesson's six pictures: lit when learned.
  function renderSet() {
    els.set.textContent = "";
    els.set.classList.toggle("is-dots", !!listen || !!round);
    if (round && cur) {
      const done = round.n + (cur.right ? 1 : 0);
      round.list.forEach(function (s, i) { els.set.appendChild(el("i", i < done ? "is-known" : i === done ? "is-cur" : "")); });
      return;
    }
    if (listen && q) {
      listen.list.forEach(function (w, i) { els.set.appendChild(el("i", i < listen.n ? "is-known" : i === listen.n ? "is-cur" : "")); });
      return;
    }
    if (!q || review) return;
    LESSONS[lesson].words.forEach(function (w) {
      const s = el("span", (learned(w) ? "is-known" : "") + (w === q.w ? " is-cur" : ""));
      s.innerHTML = drawing(w);
      els.set.appendChild(s);
    });
  }

  // --- Town ------------------------------------------------------------------------
  let badgeAt = 0;
  let badgeText = "";
  function badge() {
    const n = now();
    if (n - badgeAt < 1000) return badgeText;
    badgeAt = n;
    const p = progress();
    badgeText = p.due ? " · " + t("kanaBadgeDue", { n: p.due }) : " · " + p.learned + "/" + p.total;
    return badgeText;
  }
  // The edge arrow points a new hero to the school until one lesson is learned.
  function guide(level) {
    if (!level || level.dlvl !== 0 || !level.npcs || LESSONS.some(function (l, i) { return lessonDone(i); })) return null;
    const npc = level.npcs.filter(function (n) { return n.id === NPC; })[0];
    return npc ? { x: npc.x, y: npc.y, label: t("schoolSign") } : null;
  }
  function nudge() {
    const n = dueList().length;
    return n ? t("wsNudge", { n: n }) : "";
  }

  // The overlay is in the page before language-hell.js looks its overlays up.
  if (typeof document !== "undefined" && document.getElementById) {
    const party = document.getElementById("overlay-party");
    if (party && party.parentNode) {
      els = {};
      party.parentNode.insertBefore(build(), party);
    }
  }

  window.LANGUAGE_HELL_WORDS = {
    NPC: NPC,
    init: function (h) { if (els) init(h); else host = h; },
    open: open,
    close: close,
    isOpen: isOpen,
    badge: badge,
    guide: guide,
    nudge: nudge,
    // For the games hall.
    playWords: playWords,
    played: played,
    picture: drawing,
    // The game's sound (the hall's own host has only the effects).
    sound: function () { return host && host.playUrl ? { playUrl: host.playUrl, stopUrl: host.stopUrl, unmute: host.unmute } : null; },
    // For the node check.
    LESSONS: LESSONS,
    WORD: WORD,
    added: added,
    fresher: fresher,
    clipUrl: clipUrl,
    listenList: listenList,
    options: options,
    alike: alike,
    SHOWS: SHOWS,
    key: key,
    choose: choose,
    grade: grade,
    pass: pass,
    learned: learned,
    dueList: dueList,
    seen: function (w) { st(w).s = 1; },
    letters: letters
  };
})();
