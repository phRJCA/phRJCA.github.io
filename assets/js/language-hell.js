(function () {
  const canvas = document.getElementById("hell-canvas");
  const stage = document.getElementById("hell-stage");
  if (!canvas || !stage || !window.LANGUAGE_HELL_DATA || !window.LANGUAGE_HELL_GEN) return;

  const DATA = window.LANGUAGE_HELL_DATA;
  const GEN = window.LANGUAGE_HELL_GEN;
  const KIND = GEN.KIND;
  const T = DATA.tuning;
  const SAVE = "rjca-language-hell";
  const TW = 64;
  const TH = 32;
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const UI = {
    en: {
      character: "Character",
      close: "Close",
      continue: "Continue",
      newHero: "New hero",
      enterTown: "Enter town",
      back: "Back",
      points: "{n} stat points",
      died: "You have died",
      diedLead: "Experience is kept. You return to town.",
      returnTown: "Return to town",
      trial: "The rest of Language Hell is not in this trial.",
      healed: "The healer restores your life and mana.",
      town: "Town",
      floor: "Cathedral {n}: {theme}",
      simplify: "Simplify",
      warriorLead: "Strength deals more damage per sentence. This trial has no Rogue or Sorcerer.",
      level: "Level",
      life: "Life",
      mana: "Mana",
      noMana: "Not enough mana.",
      noTarget: "No one to simplify.",
      townCast: "Not in town.",
      str: "Strength",
      mag: "Magic",
      dex: "Dexterity",
      vit: "Vitality",
      inventory: "Inventory",
      gold: "gold",
      got: "Picked up {name}.",
      full: "Inventory is full.",
      equipped: "Equipped",
      needStr: "Not enough Strength.",
      healPot: "Potion of Healing",
      manaPot: "Potion of Mana",
      soundOn: "Sound",
      soundOff: "Muted",
      map: "Map",
      armor: "Armor",
      helm: "Helmet",
      body: "Cloth",
      ring: "Ring",
      amulet: "Amulet",
      damage: "Damage",
      toHit: "To hit",
      miss: "Miss",
      getHit: "Damage taken",
      weapon: "Weapon",
      shield: "Shield",
      empty: "Empty",
      twoHand: "Two-handed weapons cannot be used with a shield.",
      fists: "Fists",
      paused: "Paused",
      pauseLead: "Press Esc to resume.",
      smithName: "Smith",
      healerName: "Healer",
      innName: "Innkeeper",
      chroniclerName: "Chronicler",
      herbalistName: "Herbalist",
      smithSign: "Smith",
      healerSign: "Healer",
      innSign: "Inn",
      herbalistSign: "Herbs",
      cathedral: "Cathedral",
      well: "Well",
      talkHint: "Talk",
      smithTalk: "Plain steel is cheap. Named steel costs what the name is worth.",
      basic: "Basic",
      premium: "Premium",
      healerTalk: "Rest. Healing draughts are extra.",
      innTalk: "Stay as long as you like. The rooms are quiet. The stairs are not.",
      chroniclerTalk: "This town remembers more than two floors. Bring an unnamed thing and a hundred gold, and I will give it back its name.",
      identify: "Identify",
      identified: "Identified {name}.",
      notId: "Not Identified",
      noUnid: "Nothing here needs a name.",
      herbalistTalk: "Drink. The blue bottles are extra.",
      buy: "Buy",
      sell: "Sell",
      buyBasic: "Buy basic items",
      buyPremium: "Buy premium items",
      sellItems: "Sell items",
      leave: "Leave",
      nothingToSell: "Nothing to sell.",
      emptyShop: "Nothing in stock.",
      bought: "Bought {name}.",
      sold: "Sold {name}.",
      noGold: "Not enough gold.",
      opened: "The chest opens.",
      smashed: "The barrel breaks.",
      doorOpen: "The door opens.",
      doorShut: "The door closes.",
      doorBusy: "The doorway is blocked.",
      chest: "Chest",
      barrel: "Barrel",
      door: "Door",
      window: "Window",
      stairsDown: "Down",
      stairsUp: "Up",
      empty: "Nothing inside.",
      burst: "The barrel bursts!",
      xp: "Experience",
      nextLevel: "Next Level",
      armorClass: "Armor Class",
      resMagic: "Resist Magic",
      resFire: "Resist Fire",
      resLight: "Resist Lightning",
      reqStr: "[Strength {n}]",
      reqDex: "[Dexterity {n}]",
      spellbook: "Spellbook",
      spellLevel: "Spell Level",
      spellType: "Type",
      spellNone: "None",
      spellCast: "To cast",
      magicSchool: "Magic",
      emptyPage: "Empty",
      simplifyHelp: "The target's current phrase becomes the shortest one it knows.",
      bestiary: "Bestiary",
      bestiaryEmpty: "No enemies recorded yet."
    },
    jp: {
      character: "ステータス",
      close: "閉じる",
      continue: "つづける",
      newHero: "新しい戦士",
      enterTown: "町へ",
      back: "戻る",
      points: "ステータスポイント {n}",
      died: "力尽きた",
      diedLead: "経験値は残ります。町に戻ります。",
      returnTown: "町に戻る",
      trial: "体験版ではここから先へは進めません。",
      healed: "治療師が生命とマナを回復してくれた。",
      town: "町",
      floor: "聖堂 {n}: {theme}",
      simplify: "簡略",
      warriorLead: "力が高いほど一文のダメージが大きい。体験版にローグと魔術師はいません。",
      level: "レベル",
      life: "ライフ",
      mana: "マナ",
      noMana: "マナが足りない。",
      noTarget: "簡略できる相手がいない。",
      townCast: "町では使えない。",
      str: "力",
      mag: "魔力",
      dex: "俊敏",
      vit: "体力",
      inventory: "持ち物",
      gold: "金貨",
      got: "{name} を手に入れた。",
      full: "持ち物がいっぱいだ。",
      equipped: "装備",
      needStr: "力が足りない。",
      healPot: "回復薬",
      manaPot: "マナ薬",
      soundOn: "音",
      soundOff: "消音",
      map: "地図",
      armor: "防御",
      helm: "兜",
      body: "服",
      ring: "指輪",
      amulet: "護符",
      damage: "攻撃力",
      toHit: "命中",
      miss: "ミス",
      getHit: "被ダメージ",
      weapon: "武器",
      shield: "盾",
      empty: "なし",
      twoHand: "両手武器は盾と同時に装備できない。",
      fists: "素手",
      paused: "一時停止",
      pauseLead: "Esc で再開します。",
      smithName: "鍛冶屋",
      healerName: "治療師",
      innName: "宿屋",
      chroniclerName: "記録者",
      herbalistName: "薬草師",
      smithSign: "鍛冶",
      healerSign: "治療",
      innSign: "宿屋",
      herbalistSign: "薬草",
      cathedral: "聖堂",
      well: "井戸",
      talkHint: "話す",
      smithTalk: "並の鋼は安い。名のある鋼は、その名の値だ。",
      basic: "一般",
      premium: "高級",
      healerTalk: "休みなさい。回復薬は別だ。",
      innTalk: "好きなだけ泊まってよい。部屋は静かだ。階段はそうではない。",
      chroniclerTalk: "この町は二層より先を覚えている。名のない品と金貨百枚を持て。名を返そう。",
      identify: "鑑定",
      identified: "{name} を鑑定した。",
      notId: "未鑑定",
      noUnid: "名のいらない品はない。",
      herbalistTalk: "飲みなさい。青い瓶は別だ。",
      buy: "買う",
      sell: "売る",
      buyBasic: "一般の品を買う",
      buyPremium: "高級品を買う",
      sellItems: "品を売る",
      leave: "立ち去る",
      nothingToSell: "売れるものはない。",
      emptyShop: "在庫がない。",
      bought: "{name} を買った。",
      sold: "{name} を売った。",
      noGold: "金貨が足りない。",
      opened: "箱が開いた。",
      smashed: "樽が壊れた。",
      doorOpen: "扉が開いた。",
      doorShut: "扉が閉まった。",
      doorBusy: "何かが邪魔をしている。",
      chest: "箱",
      barrel: "樽",
      door: "扉",
      window: "窓",
      stairsDown: "下り",
      stairsUp: "上り",
      empty: "中は空だ。",
      burst: "樽が破裂した！",
      xp: "経験値",
      nextLevel: "次のレベル",
      armorClass: "アーマークラス",
      resMagic: "魔法耐性",
      resFire: "火炎耐性",
      resLight: "電撃耐性",
      reqStr: "[力 {n}]",
      reqDex: "[俊敏 {n}]",
      spellbook: "魔導書",
      spellLevel: "呪文レベル",
      spellType: "属性",
      spellNone: "なし",
      spellCast: "詠唱",
      magicSchool: "魔法",
      emptyPage: "空",
      simplifyHelp: "対象の今の台詞を、知っている最も短い台詞に変える。",
      bestiary: "図鑑",
      bestiaryEmpty: "まだ敵を記録していない。"
    },
    kr: {
      character: "능력치",
      close: "닫기",
      continue: "이어하기",
      newHero: "새 전사",
      enterTown: "마을로",
      back: "뒤로",
      points: "능력치 포인트 {n}",
      died: "쓰러졌다",
      diedLead: "경험치는 남습니다. 마을로 돌아갑니다.",
      returnTown: "마을로",
      trial: "체험판에서는 더 내려갈 수 없습니다.",
      healed: "치유사가 생명과 마나를 회복해 주었다.",
      town: "마을",
      floor: "대성당 {n}: {theme}",
      simplify: "간단히",
      warriorLead: "힘이 셀수록 문장 피해가 큽니다. 체험판에는 도적과 마법사가 없습니다.",
      level: "레벨",
      life: "생명",
      mana: "마나",
      noMana: "마나가 부족합니다.",
      noTarget: "간단히 할 대상이 없습니다.",
      townCast: "마을에서는 쓸 수 없습니다.",
      str: "힘",
      mag: "마력",
      dex: "민첩",
      vit: "활력",
      inventory: "소지품",
      gold: "금화",
      got: "{name}을(를) 얻었다.",
      full: "소지품이 가득합니다.",
      equipped: "장비",
      needStr: "힘이 부족합니다.",
      healPot: "치유 물약",
      manaPot: "마나 물약",
      soundOn: "소리",
      soundOff: "음소거",
      map: "지도",
      armor: "방어",
      helm: "투구",
      body: "옷",
      ring: "반지",
      amulet: "목걸이",
      damage: "공격력",
      toHit: "명중",
      miss: "미스",
      getHit: "받는 피해",
      weapon: "무기",
      shield: "방패",
      empty: "없음",
      twoHand: "양손 무기는 방패와 함께 쓸 수 없습니다.",
      fists: "맨손",
      paused: "일시정지",
      pauseLead: "Esc로 계속합니다.",
      smithName: "대장장이",
      healerName: "치유사",
      innName: "여관주인",
      chroniclerName: "기록가",
      herbalistName: "약초상",
      smithSign: "대장간",
      healerSign: "치유",
      innSign: "여관",
      herbalistSign: "약초",
      cathedral: "대성당",
      well: "우물",
      talkHint: "대화",
      smithTalk: "평범한 강철은 싸다. 이름 있는 강철은 그 값이다.",
      basic: "일반",
      premium: "고급",
      healerTalk: "쉬어라. 치유 물약은 따로다.",
      innTalk: "원하는 만큼 머물러라. 방은 조용하다. 계단은 아니다.",
      chroniclerTalk: "이 마을은 두 층보다 더 아래를 기억한다. 이름 없는 물건과 금화 백 닢이면 이름을 되돌려 주마.",
      identify: "감정",
      identified: "{name}을(를) 감정했다.",
      notId: "미감정",
      noUnid: "이름이 필요한 물건이 없다.",
      herbalistTalk: "마셔라. 푸른 병은 따로다.",
      buy: "구입",
      sell: "판매",
      buyBasic: "일반 물건 구입",
      buyPremium: "고급 물건 구입",
      sellItems: "물건 판매",
      leave: "떠나기",
      nothingToSell: "팔 물건이 없다.",
      emptyShop: "재고가 없다.",
      bought: "{name}을(를) 샀다.",
      sold: "{name}을(를) 팔았다.",
      noGold: "금화가 부족합니다.",
      opened: "상자가 열렸다.",
      smashed: "나무통이 부서졌다.",
      doorOpen: "문이 열렸다.",
      doorShut: "문이 닫혔다.",
      doorBusy: "무언가 막고 있다.",
      chest: "상자",
      barrel: "나무통",
      door: "문",
      window: "창",
      stairsDown: "아래",
      stairsUp: "위",
      empty: "속이 비어 있다.",
      burst: "나무통이 터졌다!",
      xp: "경험치",
      nextLevel: "다음 레벨",
      armorClass: "방어력",
      resMagic: "마법 저항",
      resFire: "화염 저항",
      resLight: "번개 저항",
      reqStr: "[힘 {n}]",
      reqDex: "[민첩 {n}]",
      spellbook: "마법서",
      spellLevel: "주문 레벨",
      spellType: "속성",
      spellNone: "없음",
      spellCast: "시전",
      magicSchool: "마법",
      emptyPage: "빈 칸",
      simplifyHelp: "대상의 지금 대사를 아는 말 중 가장 짧은 것으로 바꿉니다.",
      bestiary: "도감",
      bestiaryEmpty: "아직 기록한 적이 없습니다."
    }
  };

  function lang() {
    return window.RJCA_I18N ? window.RJCA_I18N.getLang() : "en";
  }
  function t(key, vars) {
    const pack = UI[lang()] || UI.en;
    let s = pack[key] || UI.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace("{" + k + "}", vars[k]); });
    return s;
  }

  const els = {
    hud: document.getElementById("hell-hud"),
    place: document.getElementById("hell-place"),
    xp: document.getElementById("hell-xp"),
    xpBar: document.getElementById("hell-xp-bar"),
    xpText: document.getElementById("hell-xp-text"),
    life: document.getElementById("hell-life-text"),
    mana: document.getElementById("hell-mana-text"),
    lifeOrb: document.getElementById("hell-life"),
    manaOrb: document.getElementById("hell-mana"),
    lifeFill: document.getElementById("hell-life-fill"),
    manaFill: document.getElementById("hell-mana-fill"),
    hurtFlash: document.getElementById("hell-hurt"),
    belt: document.getElementById("hell-belt"),
    spell: document.getElementById("hell-spell-btn"),
    charBtn: document.getElementById("hell-char-btn"),
    invBtn: document.getElementById("hell-inv-btn"),
    bookBtn: document.getElementById("hell-book-btn"),
    bestiaryBtn: document.getElementById("hell-bestiary-btn"),
    gold: document.getElementById("hell-gold"),
    mute: document.getElementById("hell-mute"),
    zoomOut: document.getElementById("hell-zoom-out"),
    zoomIn: document.getElementById("hell-zoom-in"),
    mapBtn: document.getElementById("hell-map-btn"),
    toast: document.getElementById("hell-toast"),
    title: document.getElementById("overlay-title"),
    create: document.getElementById("overlay-create"),
    char: document.getElementById("overlay-char"),
    inv: document.getElementById("overlay-inv"),
    book: document.getElementById("overlay-book"),
    bestiary: document.getElementById("overlay-bestiary"),
    talk: document.getElementById("overlay-talk"),
    pause: document.getElementById("overlay-pause"),
    dead: document.getElementById("overlay-dead"),
    talkName: document.getElementById("talk-name"),
    talkBody: document.getElementById("talk-body"),
    talkGold: document.getElementById("talk-gold"),
    talkShop: document.getElementById("talk-shop"),
    createStats: document.getElementById("create-stats"),
    charTitle: document.getElementById("char-title"),
    charClass: document.getElementById("char-class"),
    charLeft: document.getElementById("char-left"),
    charRight: document.getElementById("char-right"),
    charPoints: document.getElementById("char-points"),
    createKit: document.getElementById("create-kit"),
    invTitle: document.getElementById("inv-title"),
    invGold: document.getElementById("inv-gold"),
    invEq: document.getElementById("inv-eq"),
    invGrid: document.getElementById("inv-grid"),
    invItems: document.getElementById("inv-items"),
    bookTitle: document.getElementById("book-title"),
    bookGrid: document.getElementById("book-grid"),
    bookInfo: document.getElementById("book-info"),
    bestiaryTitle: document.getElementById("bestiary-title"),
    bestiaryList: document.getElementById("bestiary-list"),
    bestiaryBody: document.getElementById("bestiary-body"),
    drag: document.getElementById("hell-drag"),
    tip: document.getElementById("hell-tip"),
    name: document.getElementById("hero-name")
  };

  let hero = null;
  let level = null;
  let monsters = [];
  let mode = "title";
  let bestiarySel = null;
  let path = [];
  let pendingTalk = null;
  let shopNpc = null;
  let shopView = "menu";
  let drag = null;
  let hold = false;
  let mouse = { x: 0, y: 0, tileX: 0, tileY: 0 };
  let cam = { x: 0, y: 0 };
  let typed = "";
  let target = null;
  let casting = false;
  let chant = "";
  let spellGoal = "";
  let toastTimer = 0;
  let last = 0;
  let fx = [];
  let explored = [];
  let lit = [];
  let distMap = [];
  let drops = [];
  let objects = [];
  let objTarget = null;
  let dungeonMem = {};
  let nextUid = 1;
  const MUTE_KEY = "rjca-language-hell-mute";
  const ZOOM_KEY = "rjca-language-hell-zoom";
  function zoomForTiles(n) {
    const h = canvas && canvas.height ? canvas.height : 540 * Math.min(2, window.devicePixelRatio || 1);
    return (h / (8 * TH)) * (6 / n);
  }
  function defaultZoom() {
    return zoomForTiles(6);
  }
  function zoomSteps() {
    return [zoomForTiles(4), zoomForTiles(6), zoomForTiles(8)];
  }
  function nearestZoomIndex() {
    const steps = zoomSteps();
    let best = 1;
    let bestD = 99;
    for (let i = 0; i < steps.length; i += 1) {
      const d = Math.abs(steps[i] - zoom);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  }
  function setZoom(next) {
    zoom = next;
    try { localStorage.setItem(ZOOM_KEY, String(Math.round(zoom * 100) / 100)); } catch (err) { /* ignore */ }
  }
  function cycleZoom(dir) {
    const steps = zoomSteps();
    const i = (nearestZoomIndex() + (dir || 1) + steps.length) % steps.length;
    setZoom(steps[i]);
  }
  let zoom = defaultZoom();
  let showMap = false;
  let miniMap = null;
  try {
    const savedZoom = Number(localStorage.getItem(ZOOM_KEY));
    if (savedZoom > 0) {
      zoom = savedZoom;
      zoom = zoomSteps()[nearestZoomIndex()];
    }
  } catch (err) { /* ignore */ }

  let audioCtx = null;
  let master = null;
  let voiceGain = null;
  let muted = false;
  let walkCool = 0;
  try { muted = localStorage.getItem(MUTE_KEY) === "1"; } catch (err) { /* ignore */ }

  function unlockAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
      master = audioCtx.createGain();
      master.gain.value = 0.24;
      master.connect(audioCtx.destination);
      voiceGain = audioCtx.createGain();
      voiceGain.gain.value = 0.2;
      voiceGain.connect(master);
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function envGain(dur, vol, t0) {
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    g.connect(master);
    return g;
  }

  function osc(freq, dur, type, vol, slide) {
    if (muted || !unlockAudio()) return;
    const t0 = audioCtx.currentTime;
    const o = audioCtx.createOscillator();
    o.type = type || "square";
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t0 + dur);
    o.connect(envGain(dur, vol, t0));
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  }

  function noiseBurst(dur, vol, cutoff, type) {
    if (muted || !unlockAudio()) return;
    const t0 = audioCtx.currentTime;
    const n = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
    const buf = audioCtx.createBuffer(1, n, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i += 1) data[i] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const f = audioCtx.createBiquadFilter();
    f.type = type || "lowpass";
    f.frequency.value = cutoff || 800;
    src.connect(f);
    f.connect(envGain(dur, vol, t0));
    src.start(t0);
  }

  function later(fn, ms) {
    window.setTimeout(fn, ms);
  }

  const sfx = {
    walk: function () {
      if (walkCool > 0) return;
      walkCool = 0.24;
      noiseBurst(0.05, 0.32, 420);
      osc(88, 0.045, "triangle", 0.07);
    },
    type: function () { osc(840 + Math.random() * 90, 0.035, "square", 0.045); },
    miss: function () { osc(130, 0.08, "sawtooth", 0.05, 70); },
    evade: function () {
      noiseBurst(0.08, 0.22, 2600);
      osc(640, 0.1, "triangle", 0.07, 220);
      osc(1100, 0.07, "sine", 0.045);
    },
    hit: function () { noiseBurst(0.08, 0.42, 280); osc(170, 0.09, "square", 0.11, 85); },
    crit: function () { this.hit(); osc(740, 0.12, "triangle", 0.09); osc(1110, 0.16, "triangle", 0.05); },
    kill: function () { noiseBurst(0.18, 0.38, 180); osc(210, 0.26, "sawtooth", 0.1, 55); },
    hurt: function () { osc(150, 0.13, "sawtooth", 0.13, 65); noiseBurst(0.1, 0.28, 160); },
    dead: function () { osc(190, 0.7, "sawtooth", 0.15, 48); osc(110, 0.8, "triangle", 0.09, 40); },
    gold: function () {
      osc(180, 0.08, "triangle", 0.05);
      const n = 4 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i += 1) {
        later(function () {
          const f = 920 + Math.random() * 980;
          osc(f, 0.08, "triangle", 0.1);
          osc(f * 1.5, 0.05, "sine", 0.04);
        }, i * 42);
      }
    },
    item: function () {
      noiseBurst(0.07, 0.3, 1600);
      osc(360, 0.09, "triangle", 0.1);
      osc(620, 0.08, "triangle", 0.05);
    },
    potionGet: function () {
      osc(980, 0.06, "sine", 0.07);
      osc(1480, 0.08, "triangle", 0.04);
    },
    potion: function () {
      noiseBurst(0.04, 0.2, 2200);
      osc(980, 0.04, "sine", 0.06);
      function glug(delay, freq) {
        later(function () {
          osc(freq, 0.18, "sine", 0.2, freq * 0.42);
          osc(freq * 1.7, 0.1, "triangle", 0.07, freq * 0.8);
          noiseBurst(0.14, 0.28, 640);
        }, delay);
      }
      glug(40, 250);
      glug(180, 200);
      glug(320, 155);
      later(function () {
        noiseBurst(0.1, 0.16, 360);
        osc(88, 0.2, "sine", 0.09, 46);
      }, 460);
    },
    pickup: function (it) {
      if (!it) return this.item();
      if (it.kind === "gold") return this.gold();
      if (it.kind === "heal" || it.kind === "mana") return this.potionGet();
      if (it.kind === "ring" || it.kind === "amulet") {
        osc(1180, 0.08, "sine", 0.08);
        osc(1760, 0.1, "triangle", 0.04);
        return;
      }
      if (it.kind === "weapon" || it.kind === "shield") {
        noiseBurst(0.08, 0.34, 1500);
        osc(340, 0.1, "triangle", 0.11);
        osc(580, 0.07, "square", 0.04);
        return;
      }
      noiseBurst(0.09, 0.26, 520);
      osc(190, 0.11, "triangle", 0.08);
    },
    barrel: function () {
      noiseBurst(0.08, 0.5, 1800);
      osc(140, 0.08, "square", 0.14, 70);
      later(function () {
        noiseBurst(0.22, 0.62, 900, "bandpass");
        noiseBurst(0.28, 0.4, 280);
        osc(78, 0.2, "sawtooth", 0.14, 36);
      }, 30);
      later(function () { noiseBurst(0.1, 0.32, 1400); osc(220, 0.08, "triangle", 0.08, 90); }, 90);
      later(function () { noiseBurst(0.12, 0.22, 520); osc(52, 0.16, "triangle", 0.1); }, 160);
    },
    chest: function () {
      osc(90, 0.08, "square", 0.08);
      noiseBurst(0.06, 0.2, 900);
      later(function () {
        osc(160, 0.38, "sawtooth", 0.12, 95);
        osc(70, 0.32, "triangle", 0.1, 42);
        noiseBurst(0.22, 0.28, 380);
      }, 40);
      later(function () { osc(420, 0.08, "square", 0.07); }, 220);
      later(function () { osc(280, 0.12, "triangle", 0.09); noiseBurst(0.08, 0.18, 240); }, 300);
    },
    doorOpen: function () {
      noiseBurst(0.14, 0.2, 420);
      osc(170, 0.32, "sawtooth", 0.055, 95);
      osc(78, 0.24, "triangle", 0.07, 48);
      later(function () { osc(410, 0.05, "square", 0.045); }, 200);
    },
    doorClose: function () {
      noiseBurst(0.11, 0.36, 300);
      osc(64, 0.14, "triangle", 0.1);
      later(function () { osc(360, 0.045, "square", 0.05); }, 70);
    },
    equip: function () {
      noiseBurst(0.05, 0.22, 900);
      osc(280, 0.07, "triangle", 0.08);
      osc(440, 0.05, "triangle", 0.04);
    },
    spell: function () { osc(470, 0.2, "sine", 0.08, 940); osc(700, 0.24, "triangle", 0.05, 1380); },
    level: function () {
      osc(523, 0.12, "triangle", 0.1);
      later(function () { osc(659, 0.12, "triangle", 0.1); }, 90);
      later(function () { osc(784, 0.22, "triangle", 0.12); }, 180);
    },
    stairs: function () { noiseBurst(0.2, 0.32, 240); osc(108, 0.18, "triangle", 0.07, 68); },
    blocked: function () { osc(92, 0.16, "square", 0.07); },
    noMana: function () { osc(170, 0.1, "square", 0.05, 110); },
    heal: function () {
      if (muted || !unlockAudio()) return;
      const t0 = audioCtx.currentTime;
      const dur = 0.9;
      const n = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
      const buf = audioCtx.createBuffer(1, n, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < n; i += 1) data[i] = Math.random() * 2 - 1;
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const bp = audioCtx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 1.8;
      bp.frequency.setValueAtTime(220, t0);
      bp.frequency.exponentialRampToValueAtTime(2600, t0 + dur);
      const ng = audioCtx.createGain();
      ng.gain.setValueAtTime(0.0001, t0);
      ng.gain.exponentialRampToValueAtTime(0.28, t0 + 0.06);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(master);
      src.start(t0);
      const spark = audioCtx.createBufferSource();
      spark.buffer = buf;
      const hp = audioCtx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 3200;
      const hg = audioCtx.createGain();
      hg.gain.setValueAtTime(0.0001, t0);
      hg.gain.exponentialRampToValueAtTime(0.1, t0 + 0.1);
      hg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.72);
      spark.connect(hp);
      hp.connect(hg);
      hg.connect(master);
      spark.start(t0);
      const body = audioCtx.createOscillator();
      body.type = "sine";
      body.frequency.setValueAtTime(140, t0);
      body.frequency.exponentialRampToValueAtTime(480, t0 + 0.75);
      const bg = audioCtx.createGain();
      bg.gain.setValueAtTime(0.0001, t0);
      bg.gain.exponentialRampToValueAtTime(0.11, t0 + 0.08);
      bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.8);
      body.connect(bg);
      bg.connect(master);
      body.start(t0);
      body.stop(t0 + 0.82);
      const air = audioCtx.createOscillator();
      air.type = "triangle";
      air.frequency.setValueAtTime(210, t0);
      air.frequency.exponentialRampToValueAtTime(620, t0 + 0.7);
      const ag = audioCtx.createGain();
      ag.gain.setValueAtTime(0.0001, t0);
      ag.gain.exponentialRampToValueAtTime(0.06, t0 + 0.1);
      ag.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.76);
      air.connect(ag);
      ag.connect(master);
      air.start(t0);
      air.stop(t0 + 0.78);
    }
  };

  function setMute(on) {
    muted = !!on;
    try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (err) { /* ignore */ }
    if (muted) {
      window.clearTimeout(speakTimer);
      stopGrowl();
      stopPhononPlay();
      if (window.speechSynthesis) speechSynthesis.cancel();
    }
    if (!els.mute) return;
    els.mute.textContent = muted ? t("soundOff") : t("soundOn");
    els.mute.setAttribute("aria-pressed", muted ? "false" : "true");
  }

  const VOICE = {
    warrior: { rate: 0.92, pitch: 0.9, want: "male" },
    zombie: { rate: 0.52, pitch: 0.08, monster: true, growl: 48, phonon: "thing", names: ["whisper", "bad news", "albert", "grandpa", "gordon"] },
    ghoul: { rate: 0.58, pitch: 0.18, monster: true, growl: 58, phonon: "thing", names: ["whisper", "albert", "bad news", "grandpa"] },
    fallen: { rate: 1.18, pitch: 1.55, monster: true, growl: 110, phonon: "thing", names: ["junior", "kathy", "princess", "samantha"] },
    carver: { rate: 0.72, pitch: 0.28, monster: true, growl: 62, phonon: "grub", names: ["albert", "rocko", "ralph", "grandpa"] },
    skeleton: { rate: 0.7, pitch: 0.35, monster: true, rattle: true, phonon: "mortlake", names: ["whisper", "albert", "reed", "oliver"] },
    corpse: { rate: 0.5, pitch: 0.1, monster: true, growl: 44, phonon: "mortlake", names: ["whisper", "bad news", "albert"] },
    "skel-bow": { rate: 0.74, pitch: 0.4, monster: true, rattle: true, phonon: "mortlake", names: ["whisper", "albert", "reed"] },
    scavenger: { rate: 1.12, pitch: 1.35, monster: true, growl: 95, phonon: "grub", names: ["junior", "kathy", "samantha"] },
    captain: { rate: 0.6, pitch: 0.15, monster: true, growl: 42, phonon: "silas", names: ["bad news", "grandpa", "gordon", "albert"] },
    fiend: { rate: 1.15, pitch: 1.45, monster: true, growl: 88, phonon: "azgorath", names: ["whisper", "junior", "samantha"] },
    smith: { rate: 0.86, pitch: 0.76, want: "deep" },
    healer: { rate: 0.9, pitch: 0.96, want: "male" },
    inn: { rate: 0.93, pitch: 0.9, want: "male" },
    chronicler: { rate: 0.8, pitch: 0.84, want: "thin" },
    herbalist: { rate: 0.88, pitch: 0.86, want: "high" }
  };
  const VOICE_SKIP = /zarvox|trinoids|boing|bells|cellos|organ|superstar|fred|jester|compact|dummy|novelty/;
  const VOICE_CREEPY = /whisper|bad news|albert|grandpa|grandad|rocko|gordon/;
  const VOICE_MALE = /daniel|alex|david|mark|george|james|thomas|\btom\b|aaron|reed|eddy|rishi|gordon|lee|arthur|oliver|nathan|evan|rocko|grandpa|grandad|\bmale\b|\bguy\b/;
  const VOICE_FEMALE = /samantha|karen|moira|victoria|zira|susan|fiona|veena|tessa|siri|\bfemale\b|\bwoman\b/;
  const VOICE_DEEP = /gordon|grandpa|grandad|rocko|daniel|david|mark|george|arthur/;
  let voiceList = [];
  let speakTimer = 0;
  let growlNodes = [];
  function loadVoices() {
    if (!window.speechSynthesis) return;
    voiceList = speechSynthesis.getVoices() || [];
  }
  if (window.speechSynthesis) {
    loadVoices();
    speechSynthesis.addEventListener("voiceschanged", loadVoices);
  }
  function voiceScore(v, conf) {
    const n = (v.name || "").toLowerCase();
    const lang = (v.lang || "").toLowerCase();
    const want = conf.want || "";
    const names = conf.names || [];
    let named = false;
    let s = 0;
    for (let i = 0; i < names.length; i += 1) {
      if (n.indexOf(names[i]) >= 0) {
        named = true;
        s += 50 - i * 4;
      }
    }
    if (lang.indexOf("en") === 0) s += 6;
    else s -= 12;
    if (VOICE_SKIP.test(n) && !named) s -= 50;
    if (conf.monster) {
      if (VOICE_CREEPY.test(n)) s += named ? 8 : 32;
      if (VOICE_MALE.test(n)) s += 8;
      if (VOICE_FEMALE.test(n) && !named) s -= 6;
      if (v.localService) s += 5;
    }
    if (!conf.monster) {
      if (/google/.test(n)) s += 12;
      if (/microsoft/.test(n)) s += 9;
      if (/premium|enhanced|neural|natural/.test(n)) s += 7;
    }
    if (want === "male" || want === "deep" || want === "thin") {
      if (VOICE_MALE.test(n)) s += 10;
      if (VOICE_FEMALE.test(n)) s -= 8;
    }
    if (want === "high") {
      if (VOICE_FEMALE.test(n)) s += 10;
      if (VOICE_MALE.test(n)) s -= 4;
    }
    if (want === "deep" && VOICE_DEEP.test(n)) s += 6;
    if (want === "thin" && /reed|oliver|james|thomas|arthur|daniel/.test(n)) s += 4;
    if (want === "high" && /moira|fiona|veena|karen/.test(n)) s += 4;
    return s;
  }
  function pickVoice(conf) {
    let best = null;
    let bestS = -1e9;
    for (let i = 0; i < voiceList.length; i += 1) {
      const v = voiceList[i];
      const s = voiceScore(v, conf);
      if (s > bestS) {
        bestS = s;
        best = v;
      }
    }
    return best;
  }
  function stopGrowl() {
    growlNodes.forEach(function (n) {
      try { n.stop(); } catch (err) { /* ignore */ }
    });
    growlNodes = [];
  }
  function startGrowl(conf) {
    stopGrowl();
    if (muted || !conf || !conf.monster || !unlockAudio()) return;
    const t0 = audioCtx.currentTime;
    function throat(freq, vol, type) {
      const o = audioCtx.createOscillator();
      o.type = type || "sawtooth";
      o.frequency.value = freq;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.05);
      const lfo = audioCtx.createOscillator();
      lfo.frequency.value = 4.2;
      const depth = audioCtx.createGain();
      depth.gain.value = vol * 0.35;
      lfo.connect(depth);
      depth.connect(g.gain);
      o.connect(g);
      g.connect(master);
      o.start(t0);
      lfo.start(t0);
      growlNodes.push(o, lfo);
    }
    if (conf.growl) {
      throat(conf.growl, 0.1, "sawtooth");
      throat(conf.growl * 1.08, 0.05, "triangle");
    }
    const n = Math.max(1, Math.floor(audioCtx.sampleRate * 2.6));
    const buf = audioCtx.createBuffer(1, n, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i += 1) data[i] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const f = audioCtx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = conf.rattle ? 1600 : 380;
    f.Q.value = conf.rattle ? 2 : 0.8;
    const g = audioCtx.createGain();
    g.gain.value = conf.rattle ? 0.07 : 0.08;
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(t0);
    growlNodes.push(src);
  }
  function monsterSay(text, who) {
    const raw = String(text || "");
    if (!VOICE[who] || !VOICE[who].monster) return raw;
    return raw.replace(/[.!?]+$/, "") + "...";
  }

  const PHONON_CDN = "https://cdn.jsdelivr.net/npm/phonon-tts@0.4.1";
  const PHONON_VOICE_URL = "https://huggingface.co/gradium/phonon-voices/resolve/main/voices/";
  const PHONON_FILES = {
    thing: "GXaSqMEmOg12OIYb.safetensors",
    mortlake: "lX3LavMNdlIbgEHH.safetensors",
    grub: "cYtsRSxV5q9IMehn.safetensors",
    silas: "xPDpsV3F592srkjA.safetensors",
    azgorath: "dGyGDKo2osj7h3s7.safetensors"
  };
  let phonon = null;
  let phononFail = false;
  let phononLoad = null;
  let phononCtrl = null;
  let phononSources = [];

  function stopPhononPlay() {
    if (phononCtrl) {
      try { phononCtrl.abort(); } catch (err) { /* ignore */ }
    }
    phononCtrl = null;
    phononSources.forEach(function (src) {
      try { src.stop(); } catch (err) { /* ignore */ }
    });
    phononSources = [];
  }

  function ensurePhonon() {
    if (phonon || phononFail) return phononLoad;
    if (phononLoad) return phononLoad;
    phononLoad = import(PHONON_CDN + "/index.js").then(function (mod) {
      return mod.PhononTTS.load({
        lang: "en",
        quant: "q8",
        device: "auto",
        workerUrl: PHONON_CDN + "/worker.js",
        wasmUrl: PHONON_CDN + "/wasm/phonon_tts_bg.wasm",
        threadsWasmUrl: PHONON_CDN + "/wasm-threads/phonon_tts_bg.wasm",
        simdWasmUrl: PHONON_CDN + "/wasm/phonon_tts_simd_bg.wasm",
        threadsSimdWasmUrl: PHONON_CDN + "/wasm-threads/phonon_tts_simd_bg.wasm"
      });
    }).then(function (tts) {
      const names = Object.keys(PHONON_FILES);
      return Promise.all(names.map(function (name) {
        return tts.addVoice(name, PHONON_VOICE_URL + PHONON_FILES[name]).catch(function () { return null; });
      })).then(function () {
        phonon = tts;
        return tts;
      });
    }).catch(function () {
      phononFail = true;
      phononLoad = null;
      return null;
    });
    return phononLoad;
  }

  function speakPhonon(text, who) {
    if (!phonon || muted || !unlockAudio()) return false;
    const voice = (VOICE[who] && VOICE[who].phonon) || "thing";
    const ctrl = new AbortController();
    phononCtrl = ctrl;
    const rate = phonon.sampleRate || 24000;
    let t0 = audioCtx.currentTime + 0.02;
    const stream = phonon.stream(String(text), { voice: voice, temperature: 0.32, signal: ctrl.signal });
    (async function () {
      try {
        for await (const pcm of stream) {
          if (muted || ctrl.signal.aborted) break;
          const buf = audioCtx.createBuffer(1, pcm.length, rate);
          buf.getChannelData(0).set(pcm);
          const src = audioCtx.createBufferSource();
          src.buffer = buf;
          src.connect(voiceGain || master);
          src.start(t0);
          t0 += buf.duration;
          phononSources.push(src);
        }
      } catch (err) { /* cancelled or unsupported */ }
    })();
    return true;
  }

  function speakBrowser(text, who) {
    if (!window.speechSynthesis) return;
    const conf = VOICE[who] || VOICE.warrior;
    const u = new SpeechSynthesisUtterance(monsterSay(text, who));
    const voice = pickVoice(conf);
    if (voice) u.voice = voice;
    u.lang = (voice && voice.lang) || "en-US";
    u.rate = conf.rate;
    u.pitch = conf.pitch;
    u.volume = conf.monster ? 0.34 : 0.38;
    u.onstart = function () { if (conf.monster) startGrowl(conf); };
    u.onend = stopGrowl;
    u.onerror = stopGrowl;
    speakTimer = window.setTimeout(function () {
      if (muted) return;
      speechSynthesis.speak(u);
    }, 40);
  }

  function speakLine(text, who) {
    if (muted || !text) return;
    const conf = VOICE[who] || VOICE.warrior;
    window.clearTimeout(speakTimer);
    stopGrowl();
    stopPhononPlay();
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (conf.monster) {
      if (phonon && speakPhonon(text, who)) return;
      ensurePhonon();
    }
    speakBrowser(text, who);
  }
  function speakMon(mon) {
    if (!mon) return;
    speakLine(mon.raw, (mon.type && mon.type.talk) || "zombie");
  }

  const ID_COST = 100;
  const PREM_COUNT = 6;
  const PREM_ADD = [-1, -1, 0, 0, 1, 2];

  function gearSum(h, key) {
    if (!h) return 0;
    let n = 0;
    const slots = [h.weapon, h.shield, h.helm, h.armor, h.ring1, h.ring2, h.amulet];
    for (let i = 0; i < slots.length; i += 1) {
      const it = slots[i];
      if (it && it[key]) n += it[key];
    }
    return n;
  }
  function maxLife(h) {
    const w = DATA.warrior;
    return w.chrLife * vitOf(h) + w.lvlLife * h.level + w.adjLife + gearSum(h, "affLife");
  }
  function maxMana(h) {
    const w = DATA.warrior;
    return Math.max(0, w.chrMana * magOf(h) + w.lvlMana * h.level + w.adjMana + gearSum(h, "affMana"));
  }
  function xpNeed(level) {
    return DATA.xp[Math.min(level, DATA.xp.length - 1)] || DATA.xp[DATA.xp.length - 1];
  }
  function uid() {
    nextUid += 1;
    return nextUid;
  }
  function bumpUid(it) {
    if (it && typeof it.uid === "number" && it.uid >= nextUid) nextUid = it.uid + 1;
  }
  function fromBase(b, kind) {
    const it = {
      uid: uid(),
      kind: kind,
      id: b.id,
      name: b.name,
      baseName: b.name,
      gw: b.gw || 1,
      gh: b.gh || 1,
      reqStr: b.reqStr || 0,
      reqDex: b.reqDex || 0,
      minLvl: b.minLvl || 1,
      magical: false,
      identified: true,
      damp: 0,
      acp: 0,
      toHit: 0,
      damMod: 0,
      getHit: 0,
      affStr: 0,
      affDex: 0,
      affMag: 0,
      affVit: 0,
      affLife: 0,
      affMana: 0,
      vAdd: 0,
      vMult: 0
    };
    if (kind === "weapon") {
      it.wkind = b.kind;
      it.hands = b.hands;
      it.reach = b.reach;
      it.min = b.min;
      it.max = b.max;
    } else it.ac = b.ac || 0;
    return it;
  }
  function starterWeapon() {
    return fromBase(DATA.weapon, "weapon");
  }
  function starterShield() {
    return fromBase(DATA.shield, "shield");
  }
  function weaponOf(h) {
    if (h && h.weapon) return h.weapon;
    return { id: "fists", name: t("fists"), kind: "weapon", wkind: "hand", hands: 1, reach: 1, min: 1, max: 1, damp: 0 };
  }
  function isTwoHand(it) {
    return !!(it && it.hands === 2);
  }
  function itemAc(it) {
    if (!it) return 0;
    let ac = it.ac || 0;
    if (it.acp) {
      let bonus = Math.trunc(ac * it.acp / 100);
      if (bonus === 0) bonus = it.acp > 0 ? 1 : -1;
      ac += bonus;
    }
    return ac;
  }
  function armorOf(h) {
    if (!h) return 0;
    let ac = itemAc(h.helm) + itemAc(h.armor);
    if (h.shield && !isTwoHand(h.weapon)) ac += itemAc(h.shield);
    return ac;
  }
  function wpnDmg(it, which) {
    const mul = 1 + (it.damp || 0) / 100;
    const base = which === "max" ? it.max : it.min;
    return Math.max(1, Math.round(base * mul) + (it.damMod || 0));
  }
  function dmgRange(h) {
    const wpn = weaponOf(h);
    const bonus = (h.level * strOf(h)) / 100;
    const lo = Math.max(1, Math.round((wpnDmg(wpn, "min") + bonus) * T.damageScale));
    const hi = Math.max(lo, Math.round((wpnDmg(wpn, "max") + bonus) * T.damageScale));
    return lo + "-" + hi;
  }
  function signed(n) {
    return (n > 0 ? "+" : "") + n;
  }
  function itemStats(it) {
    if (!it) return "";
    if (it.magical && !it.identified) return t("notId");
    const bits = [];
    if (it.kind === "weapon") bits.push(wpnDmg(it, "min") + "-" + wpnDmg(it, "max"));
    if (it.kind === "shield" || it.kind === "helm" || it.kind === "armor") bits.push(t("armor") + " " + itemAc(it));
    if (it.magical && it.identified) {
      if (it.toHit) bits.push(t("toHit") + " " + signed(it.toHit));
      if (it.affStr) bits.push(t("str") + " " + signed(it.affStr));
      if (it.affMag) bits.push(t("mag") + " " + signed(it.affMag));
      if (it.affDex) bits.push(t("dex") + " " + signed(it.affDex));
      if (it.affVit) bits.push(t("vit") + " " + signed(it.affVit));
      if (it.affLife) bits.push(t("life") + " " + signed(it.affLife));
      if (it.affMana) bits.push(t("mana") + " " + signed(it.affMana));
      if (it.getHit) bits.push(t("getHit") + " " + signed(it.getHit));
    }
    return bits.join(" · ");
  }
  function strOf(h) {
    return h.str + gearSum(h, "affStr");
  }
  function magOf(h) {
    return h.mag + gearSum(h, "affMag");
  }
  function dexOf(h) {
    return h.dex + gearSum(h, "affDex");
  }
  function vitOf(h) {
    return h.vit + gearSum(h, "affVit");
  }
  function canWear(it) {
    if (!it || !hero) return true;
    return strOf(hero) >= (it.reqStr || 0) && dexOf(hero) >= (it.reqDex || 0);
  }
  function playerToHit(h) {
    return Math.max(5, Math.min(95, 50 + Math.floor(dexOf(h) / 2) + gearSum(h, "toHit")));
  }
  function reqEl(it, key) {
    const need = key === "dex" ? it.reqDex : it.reqStr;
    if (!need) return null;
    const s = document.createElement("span");
    const have = hero ? (key === "dex" ? dexOf(hero) : strOf(hero)) : need;
    s.className = "hell-req" + (have < need ? " is-need" : "");
    s.textContent = t(key === "dex" ? "reqDex" : "reqStr", { n: need });
    return s;
  }
  function usingBow(h) {
    const wpn = weaponOf(h);
    return wpn.wkind === "bow" || wpn.kind === "bow";
  }
  function reachOf(h) {
    const wpn = weaponOf(h);
    if (usingBow(h)) return T.lightRadius;
    return wpn.reach || 2;
  }
  function dropLastWord(s) {
    const raw = String(s || "");
    if (!raw) return "";
    const trimmed = raw.replace(/\s+$/, "");
    const i = trimmed.lastIndexOf(" ");
    if (i < 0) return "";
    return trimmed.slice(0, i + 1);
  }
  function interruptTyped() {
    typed = dropLastWord(typed);
    chant = dropLastWord(chant);
    if (target) target.typed = typed;
    if (objTarget) objTarget.typed = typed;
  }
  function avgHit(h) {
    const wpn = weaponOf(h);
    const bonus = (h.level * strOf(h)) / 100;
    const mid = (wpnDmg(wpn, "min") + wpnDmg(wpn, "max")) / 2;
    return (mid + bonus) * T.damageScale;
  }
  function rollHit(h) {
    const wpn = weaponOf(h);
    const lo = wpnDmg(wpn, "min");
    const hi = wpnDmg(wpn, "max");
    const roll = lo + Math.floor(Math.random() * (hi - lo + 1));
    const bonus = (h.level * strOf(h)) / 100;
    let dmg = (roll + bonus) * T.damageScale;
    const crit = Math.random() * 100 < h.level;
    if (crit) dmg *= 2;
    return { dmg: Math.max(1, Math.round(dmg)), crit: crit };
  }
  function randRange(a, b) {
    return a + Math.floor(Math.random() * (b - a + 1));
  }
  function labelOf(it) {
    if (it.kind === "gold") return it.amount + " " + t("gold");
    if (it.kind === "heal" || it.id === "heal") return t("healPot");
    if (it.kind === "mana" || it.id === "mana") return t("manaPot");
    if (it.magical && !it.identified) return it.baseName || it.name || t("empty");
    return it.name || t("empty");
  }
  function isMagic(it) {
    return !!(it && it.magical);
  }

  function invW() { return T.invW || 10; }
  function invH() { return T.invH || 4; }
  function spriteId(it) {
    if (!it) return "loot";
    if (it.kind === "heal" || it.kind === "mana" || it.kind === "gold") return it.kind;
    if (it.id === "heal" || it.id === "mana") return it.id;
    return it.id || it.kind;
  }
  function sizeOf(it) {
    if (!it) return { w: 1, h: 1 };
    if (it.kind === "heal" || it.kind === "mana" || it.kind === "gold") return { w: 1, h: 1 };
    if (it.gw && it.gh) return { w: it.gw, h: it.gh };
    const bags = [DATA.weapons, DATA.shields, DATA.helms, DATA.armors, DATA.rings, DATA.amulets];
    for (let b = 0; b < bags.length; b += 1) {
      const list = bags[b] || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i].id === it.id) return { w: list[i].gw || 1, h: list[i].gh || 1 };
      }
    }
    return { w: 1, h: 1 };
  }
  function slotOf(it) {
    if (!it) return null;
    if (it.kind === "weapon") return "weapon";
    if (it.kind === "shield") return "shield";
    if (it.kind === "helm") return "helm";
    if (it.kind === "armor") return "armor";
    if (it.kind === "ring") return "ring";
    if (it.kind === "amulet") return "amulet";
    return null;
  }
  function slotKind(slot) {
    if (slot === "ring1" || slot === "ring2") return "ring";
    return slot;
  }
  function slotMatches(it, slot) {
    return slotOf(it) === slotKind(slot);
  }
  function slotLabel(slot) {
    if (slot === "helm") return t("helm");
    if (slot === "armor") return t("body");
    if (slot === "ring1" || slot === "ring2") return t("ring");
    if (slot === "amulet") return t("amulet");
    return t(slot);
  }
  const ICONS = {
    heal: '<rect x="13" y="1" width="6" height="5" rx="1.4" fill="#8a5a28"/><rect x="11.5" y="5" width="9" height="2.5" rx="0.6" fill="#5c3a18"/><path fill="#6b1d2a" d="M13.2 7.2h5.6v4.2c4.2 1.7 10.2 6.2 10.2 12.2 0 5.6-5.8 8.6-13 8.6S3 29.2 3 23.6c0-6 6-10.5 10.2-12.2V7.2z"/><ellipse cx="16" cy="23.4" rx="10.4" ry="7.6" fill="#e11d48"/><path fill="#9f1239" d="M6.6 22.4c.7-3.5 4.8-6.4 9.4-6.4s8.7 2.9 9.4 6.4c-1.3.8-5.1 1.5-9.4 1.5s-8.1-.7-9.4-1.5z"/><ellipse cx="11.4" cy="19.6" rx="3.5" ry="4.3" fill="#fda4af" opacity="0.55"/>',
    mana: '<rect x="13" y="1" width="6" height="5" rx="1.4" fill="#8a5a28"/><rect x="11.5" y="5" width="9" height="2.5" rx="0.6" fill="#5c3a18"/><path fill="#1e3a5f" d="M13.2 7.2h5.6v4.2c4.2 1.7 10.2 6.2 10.2 12.2 0 5.6-5.8 8.6-13 8.6S3 29.2 3 23.6c0-6 6-10.5 10.2-12.2V7.2z"/><ellipse cx="16" cy="23.4" rx="10.4" ry="7.6" fill="#38bdf8"/><path fill="#0284c7" d="M6.6 22.4c.7-3.5 4.8-6.4 9.4-6.4s8.7 2.9 9.4 6.4c-1.3.8-5.1 1.5-9.4 1.5s-8.1-.7-9.4-1.5z"/><ellipse cx="11.4" cy="19.6" rx="3.5" ry="4.3" fill="#e0f2fe" opacity="0.5"/>',
    gold: '<ellipse cx="12" cy="20" rx="7" ry="5" fill="#a16207"/><ellipse cx="20" cy="20" rx="7" ry="5" fill="#d4a017"/><ellipse cx="16" cy="16" rx="7" ry="5" fill="#fbbf24"/>',
    dagger: '<path fill="#c4b49a" d="M15 3l2 1 1 18-3 1-3-1 1-18z"/><rect x="12" y="21" width="8" height="2" fill="#6a4a24"/><rect x="14" y="23" width="4" height="6" fill="#8a5a28"/>',
    club: '<path fill="#6a4a24" d="M15 8h2v20h-2z"/><ellipse cx="16" cy="8" rx="5" ry="6" fill="#8a5a28"/>',
    "short-sword": '<path fill="#d9d0c4" d="M15 2h2l1 20h-4z"/><rect x="11" y="21" width="10" height="2" fill="#d4a017"/><rect x="14" y="23" width="4" height="7" fill="#6a4a24"/>',
    sabre: '<path fill="#d9d0c4" d="M18 3c4 8 4 14-1 20h-3c4-6 4-12 0-19z"/><rect x="11" y="21" width="9" height="2" fill="#d4a017"/><rect x="14" y="23" width="4" height="7" fill="#6a4a24"/>',
    falchion: '<path fill="#c4b49a" d="M14 3h5c2 8 3 14-2 20h-5c4-6 3-13 2-20z"/><rect x="10" y="21" width="11" height="2" fill="#d4a017"/><rect x="14" y="23" width="4" height="7" fill="#5c3a18"/>',
    "short-bow": '<path fill="none" stroke="#8a5a28" stroke-width="2.4" d="M10 4c8 6 8 18 0 24"/><path fill="none" stroke="#d9d0c4" stroke-width="1.2" d="M10 4c-1 8-1 16 0 24"/><path fill="#6a4a24" d="M22 14h6v2h-6z"/>',
    "small-axe": '<path fill="#6a4a24" d="M15 6h2v24h-2z"/><path fill="#c4b49a" d="M17 6l10 4-1 6-9-2z"/>',
    mace: '<path fill="#6a4a24" d="M15 12h2v18h-2z"/><circle cx="16" cy="9" r="6" fill="#8a7358"/><circle cx="16" cy="9" r="2" fill="#c4b49a"/>',
    buckler: '<circle cx="16" cy="16" r="12" fill="#8a5a28"/><circle cx="16" cy="16" r="8" fill="#c4a05a"/><circle cx="16" cy="16" r="3" fill="#d4a017"/>',
    "small-shield": '<path fill="#8a5a28" d="M16 3l12 5v10c0 7-6 12-12 14C10 30 4 25 4 18V8z"/><path fill="#c4a05a" d="M16 6l8 4v8c0 5-4 9-8 10-4-1-8-5-8-10V10z"/>',
    "large-shield": '<path fill="#5c3a18" d="M16 2l13 6v12c0 8-7 11-13 12C10 31 3 28 3 20V8z"/><path fill="#8a5a28" d="M16 5l9 4v10c0 6-5 9-9 10-4-1-9-4-9-10V9z"/><path fill="#d4a017" d="M15 8h2v18h-2z"/>',
    cap: '<path fill="#6a5340" d="M6 18c1-10 19-10 20 0v4H6z"/><path fill="#8a7358" d="M6 18h20v3H6z"/>',
    "skull-cap": '<path fill="#8a7358" d="M8 20c1-9 15-9 16 0v3H8z"/><path fill="#c4b49a" d="M8 20h16v2H8z"/>',
    rags: '<path fill="#6a5340" d="M10 6h12l2 4v16l-4-2-3 3-3-3-4 2V10z"/><path fill="#8a7358" d="M12 10h8v8h-8z"/>',
    cape: '<path fill="#5c3d2e" d="M11 5h10v3l7 20H4l7-20z"/><path fill="#8a5a28" d="M13 5h6v3h-6z"/>',
    cloak: '<path fill="#3d2a22" d="M10 5h12v4l8 19H2l8-19z"/><path fill="#6a4a24" d="M12 5h8v4h-8z"/>',
    ring: '<circle cx="16" cy="16" r="9" fill="none" stroke="#d4a017" stroke-width="3"/><circle cx="16" cy="7" r="3" fill="#6ee7c5"/>',
    amulet: '<path fill="#d4a017" d="M16 2l2 8h-4z"/><circle cx="16" cy="20" r="8" fill="#5c3a18"/><circle cx="16" cy="20" r="5" fill="#38bdf8"/>',
    loot: '<rect x="8" y="10" width="16" height="14" rx="2" fill="#c4b49a"/>'
  };
  function iconSvg(id) {
    return '<svg class="hell-icon" viewBox="0 0 32 32" aria-hidden="true">' + (ICONS[id] || ICONS.loot) + "</svg>";
  }
  function iconEl(it) {
    const wrap = document.createElement("span");
    wrap.className = "hell-ico";
    wrap.innerHTML = iconSvg(spriteId(it));
    return wrap;
  }
  function ignoredItem(it, ignore) {
    if (!it || ignore == null) return !it;
    if (Array.isArray(ignore)) return ignore.indexOf(it) >= 0;
    return it === ignore;
  }
  function cellsOf(list, ignore) {
    const cells = new Array(invW() * invH());
    (list || []).forEach(function (it) {
      if (ignoredItem(it, ignore)) return;
      const s = sizeOf(it);
      const gx = it.gx || 0;
      const gy = it.gy || 0;
      for (let y = 0; y < s.h; y += 1) {
        for (let x = 0; x < s.w; x += 1) {
          cells[(gy + y) * invW() + (gx + x)] = it;
        }
      }
    });
    return cells;
  }
  function canPlaceIn(list, it, gx, gy, ignore) {
    const s = sizeOf(it);
    if (gx < 0 || gy < 0 || gx + s.w > invW() || gy + s.h > invH()) return false;
    const skip = ignore == null ? it : ignore;
    const cells = cellsOf(list, skip);
    for (let y = 0; y < s.h; y += 1) {
      for (let x = 0; x < s.w; x += 1) {
        if (cells[(gy + y) * invW() + (gx + x)]) return false;
      }
    }
    return true;
  }
  function overlappingAt(it, gx, gy, ignore) {
    const s = sizeOf(it);
    const cells = cellsOf(hero.inv, ignore == null ? it : ignore);
    const found = [];
    for (let y = 0; y < s.h; y += 1) {
      for (let x = 0; x < s.w; x += 1) {
        const o = cells[(gy + y) * invW() + (gx + x)];
        if (o && found.indexOf(o) < 0) found.push(o);
      }
    }
    return found;
  }
  function nearestPlace(it, gx, gy, ignore) {
    const s = sizeOf(it);
    let best = null;
    let bestD = 99;
    for (let y = 0; y <= invH() - s.h; y += 1) {
      for (let x = 0; x <= invW() - s.w; x += 1) {
        const d = Math.abs(x - gx) + Math.abs(y - gy);
        if (d > 2 || d >= bestD) continue;
        if (!canPlace(it, x, y, ignore)) continue;
        bestD = d;
        best = { gx: x, gy: y };
      }
    }
    return best;
  }
  function findSpaceIn(list, it, ignore) {
    const s = sizeOf(it);
    for (let y = 0; y <= invH() - s.h; y += 1) {
      for (let x = 0; x <= invW() - s.w; x += 1) {
        if (canPlaceIn(list, it, x, y, ignore)) return { gx: x, gy: y };
      }
    }
    return null;
  }
  function findSpace(it, ignore) {
    return findSpaceIn(hero.inv, it, ignore);
  }
  function canPlace(it, gx, gy, ignore) {
    return canPlaceIn(hero.inv, it, gx, gy, ignore);
  }
  function putInInv(it) {
    const spot = findSpace(it);
    if (!spot) return false;
    it.gx = spot.gx;
    it.gy = spot.gy;
    hero.inv.push(it);
    return true;
  }
  function takeFromInv(it) {
    hero.inv = hero.inv.filter(function (x) { return x !== it; });
  }
  function packInv(list) {
    const kept = [];
    (list || []).forEach(function (it) {
      if (!it || it.kind === "gold") return;
      let spot = findSpaceIn(kept, it);
      if (!spot) {
        it.gw = 1;
        it.gh = 1;
        spot = findSpaceIn(kept, it);
      }
      if (!spot) return;
      it.gx = spot.gx;
      it.gy = spot.gy;
      kept.push(it);
    });
    return kept;
  }

  function fillHero(h) {
    h.maxLife = maxLife(h);
    h.maxMana = maxMana(h);
    if (h.life == null || h.life > h.maxLife) h.life = h.maxLife;
    if (h.mana == null || h.mana > h.maxMana) h.mana = h.maxMana;
  }

  function newHero(name) {
    const w = DATA.warrior;
    const h = {
      name: String(name || "Hero").replace(/[0-9]/g, "").trim().slice(0, 16) || "Hero",
      cls: "warrior",
      str: w.str,
      mag: w.mag,
      dex: w.dex,
      vit: w.vit,
      level: 1,
      xp: 0,
      points: 0,
      life: 0,
      mana: 0,
      belt: [{ id: "heal" }, { id: "heal" }, null, null, null, null, null, null],
      gold: 0,
      inv: [],
      weapon: starterWeapon(),
      shield: starterShield(),
      helm: null,
      armor: null,
      ring1: null,
      ring2: null,
      amulet: null,
      premium: [null, null, null, null, null, null],
      premiumLevel: 0,
      spells: { simplify: 1 },
      bestiary: {},
      dlvl: 0,
      seed: (Math.random() * 0xffffffff) >>> 0,
      x: 20,
      y: 20,
      px: 20,
      py: 20,
      face: 1,
      townX: 20,
      townY: 20
    };
    fillHero(h);
    h.life = h.maxLife;
    h.mana = h.maxMana;
    return h;
  }

  function save() {
    if (!hero) return;
    try {
      localStorage.setItem(SAVE, JSON.stringify({
        name: hero.name,
        str: hero.str, mag: hero.mag, dex: hero.dex, vit: hero.vit,
        level: hero.level, xp: hero.xp, points: hero.points,
        life: hero.life, mana: hero.mana, belt: hero.belt,
        gold: hero.gold, inv: hero.inv, weapon: hero.weapon, shield: hero.shield,
        helm: hero.helm, armor: hero.armor,
        ring1: hero.ring1, ring2: hero.ring2, amulet: hero.amulet,
        premium: hero.premium, premiumLevel: hero.premiumLevel,
        spells: hero.spells, bestiary: hero.bestiary,
        dlvl: hero.dlvl, seed: hero.seed,
        x: hero.x, y: hero.y, townX: hero.townX, townY: hero.townY
      }));
    } catch (err) { /* ignore */ }
  }

  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE) || "null");
      if (!raw || typeof raw !== "object") return null;
      const h = newHero(raw.name);
      ["str", "mag", "dex", "vit", "level", "xp", "points", "life", "mana", "dlvl", "seed", "x", "y", "townX", "townY"].forEach(function (k) {
        if (typeof raw[k] === "number") h[k] = raw[k];
      });
      if (Array.isArray(raw.belt)) h.belt = raw.belt;
      if (typeof raw.gold === "number") h.gold = raw.gold;
      if (Array.isArray(raw.inv)) h.inv = packInv(raw.inv);
      if (raw.weapon && typeof raw.weapon === "object") h.weapon = raw.weapon;
      if (raw.shield && typeof raw.shield === "object") h.shield = raw.shield;
      else if (raw.shield === null) h.shield = null;
      if (raw.helm && typeof raw.helm === "object") h.helm = raw.helm;
      else h.helm = null;
      if (raw.armor && typeof raw.armor === "object") h.armor = raw.armor;
      else h.armor = null;
      if (raw.ring1 && typeof raw.ring1 === "object") h.ring1 = raw.ring1;
      else h.ring1 = null;
      if (raw.ring2 && typeof raw.ring2 === "object") h.ring2 = raw.ring2;
      else h.ring2 = null;
      if (raw.amulet && typeof raw.amulet === "object") h.amulet = raw.amulet;
      else h.amulet = null;
      bumpUid(h.weapon);
      bumpUid(h.shield);
      bumpUid(h.helm);
      bumpUid(h.armor);
      bumpUid(h.ring1);
      bumpUid(h.ring2);
      bumpUid(h.amulet);
      h.inv.forEach(bumpUid);
      if (Array.isArray(raw.premium)) {
        h.premium = raw.premium.slice(0, PREM_COUNT);
        while (h.premium.length < PREM_COUNT) h.premium.push(null);
        h.premium.forEach(bumpUid);
      }
      if (typeof raw.premiumLevel === "number") h.premiumLevel = raw.premiumLevel;
      if (raw.spells) h.spells = raw.spells;
      if (raw.bestiary && typeof raw.bestiary === "object") {
        const out = {};
        Object.keys(raw.bestiary).forEach(function (talk) {
          const entry = raw.bestiary[talk];
          const seen = entry && Array.isArray(entry.seen)
            ? entry.seen.filter(function (s) { return typeof s === "string" && s; })
            : [];
          out[talk] = { seen: seen };
        });
        h.bestiary = out;
      }
      fillHero(h);
      return h;
    } catch (err) {
      return null;
    }
  }

  function showOverlay(id) {
    ["title", "create", "char", "inv", "book", "bestiary", "talk", "pause", "dead"].forEach(function (k) {
      els[k].hidden = k !== id;
    });
    els.hud.hidden = id !== null && id !== "char" && id !== "inv" && id !== "book" && id !== "bestiary" && id !== "pause" && id !== "talk";
    if (id === "char" || id === "inv" || id === "book" || id === "bestiary" || id === "pause" || id === "talk") els.hud.hidden = false;
    hideTip();
  }

  function toast(msg) {
    els.toast.hidden = false;
    els.toast.textContent = msg;
    toastTimer = 3.2;
  }

  function displayOf(text, name) {
    return String(text || "").replace(/\{name\}/g, name || "Hero");
  }

  function norm(text, name) {
    return displayOf(text, name)
      .toLowerCase()
      .replace(/[^a-z'\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function displayPrefix(shown, typed) {
    if (!typed) return "";
    if (typed === norm(shown)) return shown;
    let i = 0;
    let ti = 0;
    while (i < shown.length && ti < typed.length) {
      const low = shown.charAt(i).toLowerCase();
      if (/[^a-z'\s]/.test(low)) {
        i += 1;
        continue;
      }
      if (/\s/.test(low)) {
        if (typed.charAt(ti) === " ") ti += 1;
        i += 1;
        continue;
      }
      if (low === typed.charAt(ti)) {
        ti += 1;
        i += 1;
      } else break;
    }
    return shown.slice(0, i);
  }

  function talkScript(type) {
    const talks = DATA.talks || {};
    const pack = talks[(type && type.talk) || (type && type.id)] || {};
    const dlvl = (level && level.dlvl) || 1;
    if (pack[dlvl] && pack[dlvl].length) return pack[dlvl];
    if (pack[1] && pack[1].length) return pack[1];
    return ["Hello."];
  }

  function talkKey(mon) {
    return (mon && mon.type && (mon.type.talk || mon.type.id)) || "";
  }

  function unlockBestiary(mon) {
    if (!hero || !mon || !mon.type) return;
    const talk = talkKey(mon);
    if (!talk) return;
    if (!hero.bestiary) hero.bestiary = {};
    if (hero.bestiary[talk]) return;
    hero.bestiary[talk] = { seen: [] };
    save();
  }

  function noteBestiary(mon) {
    if (!hero || !mon || !mon.type) return;
    const talk = talkKey(mon);
    if (!talk) return;
    unlockBestiary(mon);
    if (!hero.bestiary[talk] || !Array.isArray(hero.bestiary[talk].seen)) {
      hero.bestiary[talk] = { seen: [] };
    }
    const key = norm(mon.raw, hero.name);
    if (!key) return;
    if (hero.bestiary[talk].seen.indexOf(key) >= 0) return;
    hero.bestiary[talk].seen.push(key);
    save();
  }

  function setLine(mon, index) {
    const lines = mon.lines || [];
    const i = Math.max(0, Math.min(index, Math.max(0, lines.length - 1)));
    mon.lineIndex = i;
    mon.raw = lines[i] || "Hello.";
    mon.goal = norm(mon.raw, hero.name);
    mon.typed = "";
  }

  function byId(id) {
    for (let i = 0; i < DATA.monsters.length; i += 1) {
      if (DATA.monsters[i].id === id) return DATA.monsters[i];
    }
    return DATA.monsters[0];
  }

  function spawnMonsters(list) {
    monsters = list.map(function (m, i) {
      const type = byId(m.type);
      const hp = Math.max(1, Math.floor((type.hpMin + Math.random() * (type.hpMax - type.hpMin + 1)) / 2)) * T.hpMul;
      const script = talkScript(type);
      const n = Math.max(1, Math.min(script.length, Math.ceil(hp / Math.max(1, avgHit(hero)))));
      const lines = script.slice(0, n);
      return {
        id: i,
        type: type,
        x: m.x,
        y: m.y,
        px: m.x,
        py: m.y,
        hp: hp,
        maxHp: hp,
        lines: lines,
        lineIndex: 0,
        raw: lines[0] || "Hello.",
        goal: norm(lines[0] || "Hello.", hero.name),
        typed: "",
        awake: false,
        cooldown: 0.4 + Math.random(),
        swap: type.text === "word" ? 0 : ((DATA.themes[level.dlvl] || {}).swap || 0),
        swapLeft: 0,
        hurt: 0,
        flee: 0,
        fleeDx: 0,
        fleeDy: 0
      };
    });
    monsters.forEach(function (m) {
      m.swapLeft = m.swap ? m.swap * (dexOf(hero) / T.dexRef) : 0;
    });
  }

  function makeExplored() {
    explored = [];
    lit = [];
    for (let y = 0; y < level.h; y += 1) {
      explored[y] = new Array(level.w);
      lit[y] = new Array(level.w);
      for (let x = 0; x < level.w; x += 1) {
        explored[y][x] = level.dlvl === 0;
        lit[y][x] = level.dlvl === 0 ? 1 : 0;
      }
    }
  }

  function makeLit() {
    lit = [];
    for (let y = 0; y < level.h; y += 1) {
      lit[y] = new Array(level.w);
      for (let x = 0; x < level.w; x += 1) lit[y][x] = 0;
    }
  }

  function snapshotFloor() {
    if (!level || level.dlvl === 0) return;
    dungeonMem[level.dlvl] = {
      level: level,
      monsters: monsters,
      objects: objects,
      drops: drops,
      explored: explored
    };
  }

  function los(x0, y0, x1, y1) {
    let dx = Math.abs(x1 - x0);
    let dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1;
    let sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let x = x0;
    let y = y0;
    while (x !== x1 || y !== y1) {
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
      if (x === x1 && y === y1) return true;
      if (y < 0 || x < 0 || y >= level.h || x >= level.w) return false;
      const k = level.kind[y][x];
      if (k === KIND.wall || k === KIND.pillar || k === KIND.building || k === KIND.dirt) return false;
      if (k === KIND.door) {
        const d = doorAt(x, y);
        if (!d || !d.open) return false;
      }
    }
    return true;
  }

  function updateLight() {
    const r = T.lightRadius;
    const hx = hero.x;
    const hy = hero.y;
    if (level.dlvl === 0) {
      for (let y = 0; y < level.h; y += 1) for (let x = 0; x < level.w; x += 1) lit[y][x] = 1;
      return;
    }
    for (let y = 0; y < level.h; y += 1) for (let x = 0; x < level.w; x += 1) lit[y][x] = 0;
    for (let y = hy - r; y <= hy + r; y += 1) {
      for (let x = hx - r; x <= hx + r; x += 1) {
        if (y < 0 || x < 0 || y >= level.h || x >= level.w) continue;
        const ddx = x - hx;
        const ddy = y - hy;
        const d2 = ddx * ddx + ddy * ddy;
        if (d2 > r * r) continue;
        if (!los(hx, hy, x, y)) continue;
        const t = 1 - Math.sqrt(d2) / r;
        lit[y][x] = 0.2 + t * 0.8;
        explored[y][x] = true;
      }
    }
  }

  function rebuildDist() {
    distMap = GEN.bfs(level.kind, hero.x, hero.y, function (x, y) {
      if (level.kind[y][x] === KIND.door) {
        const d = doorAt(x, y);
        return !d || !d.open;
      }
      return false;
    });
  }

  function setTile(x, y) {
    hero.x = x;
    hero.y = y;
    if (!hero.moving) {
      hero.px = x;
      hero.py = y;
    }
    updateLight();
    rebuildDist();
    save();
  }

  function enterLevel(dlvl, at, seed) {
    if (level && level.dlvl > 0 && dlvl > 0 && dlvl !== level.dlvl) snapshotFloor();
    if (dlvl === 0) {
      dungeonMem = {};
      drops = [];
      level = GEN.createTown();
      hero.dlvl = 0;
      let sx = at && at.x != null ? at.x : (hero.townX || level.start.x);
      let sy = at && at.y != null ? at.y : (hero.townY || level.start.y);
      if (sy < 0 || sx < 0 || sy >= level.h || sx >= level.w || !tileWalkable(sx, sy, true)) {
        sx = level.start.x;
        sy = level.start.y;
      }
      hero.moving = false;
      path = [];
      pendingTalk = null;
      casting = false;
      chant = "";
      spellGoal = "";
      if (els.spell) els.spell.classList.remove("is-ready");
      makeExplored();
      spawnMonsters([]);
      spawnObjects([]);
      setTile(sx, sy);
      hero.px = sx;
      hero.py = sy;
      mode = "play";
      showOverlay(null);
      refreshHud();
      return;
    }
    const used = seed != null ? seed : hero.seed + dlvl * 104729;
    const snap = dungeonMem[dlvl];
    if (snap) {
      level = snap.level;
      monsters = snap.monsters;
      objects = snap.objects;
      drops = snap.drops;
      explored = snap.explored;
      makeLit();
    } else {
      let built = GEN.createLevel(dlvl, used, DATA);
      if (!built) built = GEN.createLevel(dlvl, (used + 17) >>> 0, DATA);
      if (!built) {
        toast("Could not build this floor. Try again.");
        return;
      }
      level = built;
      drops = [];
      makeExplored();
      spawnMonsters(level.monsters);
      spawnObjects(level.objects);
    }
    hero.dlvl = dlvl;
    hero.seed = seed != null ? (hero.seed || used) : hero.seed;
    const tile = at === "up" ? level.up : (at === "down" ? level.down : level.up);
    hero.moving = false;
    path = [];
    pendingTalk = null;
    typed = "";
    target = null;
    objTarget = null;
    setTile(tile.x, tile.y);
    hero.px = tile.x;
    hero.py = tile.y;
    mode = "play";
    showOverlay(null);
    refreshHud();
    ensurePhonon();
  }

  function chebyshev(ax, ay, bx, by) {
    return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
  }

  function inReach(mon) {
    if (!lit[mon.y] || !lit[mon.y][mon.x]) return false;
    return chebyshev(hero.x, hero.y, mon.x, mon.y) <= reachOf(hero);
  }

  function inReachObj(o) {
    if (!o) return false;
    if (o.kind !== "door" && o.opened) return false;
    if (!lit[o.y] || !lit[o.y][o.x]) return false;
    return chebyshev(hero.x, hero.y, o.x, o.y) <= 1;
  }

  function spawnObjects(list) {
    const lines = DATA.containers || { chest: "Open", barrel: "Smash" };
    objects = (list || []).map(function (o) {
      const raw = o.kind === "chest" ? lines.chest : lines.barrel;
      return {
        kind: o.kind,
        x: o.x,
        y: o.y,
        opened: false,
        raw: raw,
        goal: norm(raw, hero.name),
        typed: ""
      };
    });
    if (level.doors) {
      level.doors.forEach(function (d) {
        const raw = d.open ? (lines.doorClose || "Close") : (lines.door || "Open");
        objects.push({
          kind: "door",
          x: d.x,
          y: d.y,
          opened: false,
          raw: raw,
          goal: norm(raw, hero.name),
          typed: ""
        });
      });
    }
    objTarget = null;
  }

  function doorAt(x, y) {
    if (!level || !level.doors) return null;
    for (let i = 0; i < level.doors.length; i += 1) {
      if (level.doors[i].x === x && level.doors[i].y === y) return level.doors[i];
    }
    return null;
  }

  function doorObjAt(x, y) {
    for (let i = 0; i < objects.length; i += 1) {
      if (objects[i].kind === "door" && objects[i].x === x && objects[i].y === y) return objects[i];
    }
    return null;
  }

  function setDoorGoal(o, open) {
    if (!o) return;
    const lines = DATA.containers || {};
    o.raw = open ? (lines.doorClose || "Close") : (lines.door || "Open");
    o.goal = norm(o.raw, hero.name);
    o.typed = "";
  }

  function clearDoorType(x, y) {
    if (objTarget && objTarget.kind === "door" && objTarget.x === x && objTarget.y === y) {
      objTarget = null;
      typed = "";
    }
  }

  function openDoorAt(x, y) {
    const d = doorAt(x, y);
    if (!d || d.open) return false;
    d.open = true;
    setDoorGoal(doorObjAt(x, y), true);
    clearDoorType(x, y);
    sfx.doorOpen();
    updateLight();
    rebuildDist();
    return true;
  }

  function closeDoorAt(x, y) {
    const d = doorAt(x, y);
    if (!d || !d.open) return false;
    if ((hero.x === x && hero.y === y) || monsterAt(x, y) || npcAt(x, y)) {
      toast(t("doorBusy"));
      sfx.blocked();
      return false;
    }
    d.open = false;
    setDoorGoal(doorObjAt(x, y), false);
    clearDoorType(x, y);
    sfx.doorClose();
    updateLight();
    rebuildDist();
    return true;
  }

  function treeAt(x, y) {
    if (!level || !level.trees) return false;
    for (let i = 0; i < level.trees.length; i += 1) {
      if (level.trees[i][0] === x && level.trees[i][1] === y) return true;
    }
    return false;
  }

  function tileWalkable(x, y, allowClosedDoor) {
    if (!level || y < 0 || x < 0 || y >= level.h || x >= level.w) return false;
    if (treeAt(x, y)) return false;
    const k = level.kind[y][x];
    if (k === KIND.grate) return false;
    if (k === KIND.door) {
      if (allowClosedDoor) return true;
      const d = doorAt(x, y);
      return d && d.open;
    }
    return GEN.walkable(k);
  }

  function chestLoot(x, y) {
    const r = Math.random();
    let it;
    if (r < 0.5) it = { uid: uid(), kind: "gold", amount: 8 * Math.max(1, level.dlvl) + randRange(3, 16 * Math.max(1, level.dlvl)) };
    else if (r < 0.78) it = { uid: uid(), kind: Math.random() < 0.65 ? "heal" : "mana" };
    else if (r < 0.86) it = rollShield(level.dlvl) || rollWeapon(level.dlvl);
    else if (r < 0.93) it = rollGear(DATA.rings, "ring", level.dlvl) || rollWeapon(level.dlvl);
    else it = rollWeapon(level.dlvl);
    if (!it) return;
    it.x = x;
    it.y = y;
    drops.push(it);
  }

  function openObject(o) {
    if (!o) return;
    if (o.kind === "door") {
      const d = doorAt(o.x, o.y);
      if (!d) return;
      if (d.open) {
        if (!closeDoorAt(o.x, o.y)) return;
        toast(t("doorShut"));
      } else {
        if (!openDoorAt(o.x, o.y)) return;
        toast(t("doorOpen"));
      }
      addFx("spark", o.x, o.y, "!");
      save();
      refreshHud();
      return;
    }
    if (o.opened) return;
    o.opened = true;
    o.typed = "";
    objTarget = null;
    typed = "";
    addFx("spark", o.x, o.y, "!");
    if (o.kind === "barrel") sfx.barrel();
    else if (o.kind === "chest") sfx.chest();
    if (o.kind === "barrel" && Math.random() < 0.12) {
      const dmg = 2 + Math.floor(Math.random() * 4);
      toast(t("burst"));
      hurtHero(dmg);
    } else if (o.kind === "chest" || Math.random() < 0.55) {
      chestLoot(o.x, o.y);
      toast(t(o.kind === "chest" ? "opened" : "smashed"));
    } else {
      toast(t("empty"));
    }
    save();
    refreshHud();
    tryPickup();
  }

  function nearestObject(ch) {
    const next = typed + ch;
    let best = null;
    let bestD = 1e9;
    objects.forEach(function (o) {
      if (!inReachObj(o)) return;
      if (o.goal.indexOf(next) !== 0) return;
      const d = (o.x - hero.px) * (o.x - hero.px) + (o.y - hero.py) * (o.y - hero.py);
      if (d < bestD) { bestD = d; best = o; }
    });
    return best;
  }

  function flipCoin(n) {
    return Math.floor(Math.random() * n) === 0;
  }
  function affixType(it) {
    if (it.kind === "weapon") return it.wkind === "bow" ? "B" : "W";
    if (it.kind === "shield") return "S";
    if (it.kind === "ring" || it.kind === "amulet") return "M";
    return "A";
  }
  function affixFits(aff, type, minlvl, maxlvl, onlygood, goe) {
    if (!aff.t || aff.t.indexOf(type) < 0) return false;
    if (aff.min < minlvl || aff.min > maxlvl) return false;
    if (onlygood && !aff.ok) return false;
    if (goe === "g" && aff.goe === "e") return false;
    if (goe === "e" && aff.goe === "g") return false;
    return true;
  }
  function pickAffix(list, type, minlvl, maxlvl, onlygood, goe, doubled) {
    const pool = [];
    (list || []).forEach(function (aff) {
      if (!affixFits(aff, type, minlvl, maxlvl, onlygood, goe)) return;
      pool.push(aff);
      if (doubled && aff.dbl) pool.push(aff);
    });
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function magicName(it) {
    let n = it.baseName || it.name;
    if (it.prefix) n = it.prefix + " " + n;
    if (it.suffix) n = n + " of " + it.suffix;
    return n;
  }
  function applyAffix(it, aff, which) {
    it.magical = true;
    it.identified = false;
    function roll(pair) {
      return pair ? randRange(pair[0], pair[1]) : 0;
    }
    if (aff.damp) it.damp += roll(aff.damp);
    if (aff.tohit) it.toHit += roll(aff.tohit);
    if (aff.both) {
      const r = roll(aff.both);
      it.toHit += r;
      it.damp += r;
    }
    if (aff.acp) it.acp += roll(aff.acp);
    if (aff.str) it.affStr += roll(aff.str);
    if (aff.dex) it.affDex += roll(aff.dex);
    if (aff.mag) it.affMag += roll(aff.mag);
    if (aff.vit) it.affVit += roll(aff.vit);
    if (aff.all) {
      const r = roll(aff.all);
      it.affStr += r;
      it.affDex += r;
      it.affMag += r;
      it.affVit += r;
    }
    if (aff.life) it.affLife += roll(aff.life);
    if (aff.mana) it.affMana += roll(aff.mana);
    if (aff.gethit) it.getHit += roll(aff.gethit);
    if (aff.dam) it.damMod += roll(aff.dam);
    it.vAdd += roll(aff.add || [0, 0]);
    it.vMult += aff.mul || 0;
    if (which === "pre") it.prefix = aff.name;
    else it.suffix = aff.name;
  }
  function getItemPower(it, minlvl, maxlvl, onlygood) {
    const type = affixType(it);
    let wantPre = flipCoin(4);
    let wantSuf = !flipCoin(3);
    if (!wantPre && !wantSuf) {
      if (flipCoin(2)) wantPre = true;
      else wantSuf = true;
    }
    let goe = "";
    if (!onlygood && !flipCoin(3)) onlygood = true;
    if (wantPre) {
      const p = pickAffix(DATA.prefixes, type, minlvl, maxlvl, onlygood, goe, true);
      if (p) {
        applyAffix(it, p, "pre");
        goe = p.goe || "";
      }
    }
    if (wantSuf) {
      const s = pickAffix(DATA.suffixes, type, minlvl, maxlvl, onlygood, goe, false);
      if (s) applyAffix(it, s, "suf");
    }
    if (it.magical) it.name = magicName(it);
  }
  function maybeMagic(it, monLevel) {
    if (!it) return it;
    const lvl = Math.max(1, monLevel) * 2;
    const always = it.kind === "ring" || it.kind === "amulet";
    if (always || Math.floor(Math.random() * 100) <= 10 || Math.floor(Math.random() * 100) <= lvl) {
      getItemPower(it, Math.floor(lvl / 2) || 1, lvl, false);
    }
    return it;
  }
  function rollWeapon(monLevel) {
    const pool = [];
    DATA.weapons.forEach(function (b) {
      if (b.minLvl > Math.max(1, monLevel)) return;
      const n = b.weight || 1;
      for (let i = 0; i < n; i += 1) pool.push(b);
    });
    if (!pool.length) return null;
    const b = pool[Math.floor(Math.random() * pool.length)];
    return maybeMagic(fromBase(b, "weapon"), monLevel);
  }
  function rollShield(monLevel) {
    const pool = (DATA.shields || []).filter(function (b) {
      return b.minLvl <= Math.max(1, monLevel);
    });
    if (!pool.length) return null;
    const b = pool[Math.floor(Math.random() * pool.length)];
    return maybeMagic(fromBase(b, "shield"), monLevel);
  }
  function rollGear(list, kind, monLevel) {
    const pool = (list || []).filter(function (b) {
      return b.minLvl <= Math.max(1, monLevel);
    });
    if (!pool.length) return null;
    return maybeMagic(fromBase(pool[Math.floor(Math.random() * pool.length)], kind), monLevel);
  }

  function dropAt(x, y, mon) {
    if (Math.random() > T.dropChance) return;
    let it;
    if (Math.random() < T.goldShare) {
      it = { uid: uid(), kind: "gold", amount: 5 * level.dlvl + randRange(1, 10 * level.dlvl) };
    } else if (Math.random() < 0.5) {
      it = { uid: uid(), kind: Math.random() < 0.7 ? "heal" : "mana" };
    } else {
      const r = Math.random();
      const lvl = mon.type.level;
      if (r < 0.32) it = rollWeapon(lvl);
      else if (r < 0.48) it = rollShield(lvl) || rollWeapon(lvl);
      else if (r < 0.64) it = rollGear(DATA.helms, "helm", lvl) || rollWeapon(lvl);
      else if (r < 0.8) it = rollGear(DATA.armors, "armor", lvl) || rollWeapon(lvl);
      else if (r < 0.92) it = rollGear(DATA.rings, "ring", lvl) || rollWeapon(lvl);
      else it = rollGear(DATA.amulets, "amulet", lvl) || rollWeapon(lvl);
    }
    if (!it) return;
    it.x = x;
    it.y = y;
    drops.push(it);
  }

  function firstEmptyBelt() {
    for (let i = 0; i < hero.belt.length; i += 1) {
      if (!hero.belt[i]) return i;
    }
    return -1;
  }

  function invCount() {
    return hero.inv.filter(Boolean).length;
  }

  function takeDrop(it) {
    if (it.kind === "gold") {
      hero.gold += it.amount;
      return true;
    }
    if (it.kind === "heal" || it.kind === "mana") {
      const slot = firstEmptyBelt();
      if (slot >= 0) {
        hero.belt[slot] = { id: it.kind };
        return true;
      }
      return putInInv({ uid: it.uid || uid(), kind: it.kind });
    }
    return putInInv(it);
  }

  function tryPickup() {
    const here = drops.filter(function (d) { return d.x === hero.x && d.y === hero.y; });
    if (!here.length) return;
    let got = null;
    let blocked = false;
    here.forEach(function (it) {
      if (takeDrop(it)) {
        got = it;
        drops = drops.filter(function (d) { return d !== it; });
      } else blocked = true;
    });
    if (got) {
      toast(t("got", { name: labelOf(got) }));
      sfx.pickup(got);
    } else if (blocked) {
      toast(t("full"));
      sfx.blocked();
    }
    save();
    refreshHud();
  }

  function addFx(kind, x, y, text, extra) {
    const f = { kind: kind, x: x, y: y, text: text || "", life: kind === "hurt" || kind === "miss" ? 0.95 : 0.7 };
    if (extra) {
      f.fromX = extra.fromX;
      f.fromY = extra.fromY;
    }
    fx.push(f);
  }

  function kill(mon) {
    const gained = Math.round(mon.type.exp * (1 + (mon.type.level - hero.level) / 10));
    const before = hero.level;
    hero.xp += Math.max(1, gained);
    while (hero.level < DATA.xp.length && hero.xp >= xpNeed(hero.level)) {
      hero.xp -= xpNeed(hero.level);
      hero.level += 1;
      hero.points += 5;
      fillHero(hero);
      hero.life = hero.maxLife;
      hero.mana = hero.maxMana;
      toast(t("level") + " " + hero.level);
    }
    sfx.kill();
    if (hero.level > before) sfx.level();
    addFx("dead", mon.px, mon.py, "+" + gained);
    dropAt(mon.x, mon.y, mon);
    fallenFear(mon.x, mon.y);
    monsters = monsters.filter(function (m) { return m !== mon; });
    if (target === mon) target = null;
    typed = "";
    save();
    refreshHud();
  }

  function hitMonster(mon) {
    speakLine(mon.raw, "warrior");
    const hit = rollHit(hero);
    const last = !mon.lines || mon.lineIndex >= mon.lines.length - 1;
    mon.hurt = 0.18;
    addFx("dmg", mon.px, mon.py, String(hit.dmg));
    if (last) {
      mon.hp = 0;
      kill(mon);
      return;
    }
    mon.hp -= hit.dmg;
    if (hit.crit) sfx.crit();
    else sfx.hit();
    if (mon.hp <= 0) {
      kill(mon);
      return;
    }
    if (mon.flee) mon.flee = 0;
    setLine(mon, mon.lineIndex + 1);
    if (mon.swap) mon.swapLeft = mon.swap * (dexOf(hero) / T.dexRef);
  }

  function applyPotion(id) {
    const w = DATA.warrior;
    if (id === "heal") {
      const extra = hero.maxLife / 8 + Math.random() * (hero.maxLife / 4);
      hero.life = Math.min(hero.maxLife, hero.life + extra * w.potLife);
    } else if (id === "mana") {
      const extra = hero.maxMana / 8 + Math.random() * (hero.maxMana / 4);
      hero.mana = Math.min(hero.maxMana, hero.mana + extra * w.potMana);
    }
    sfx.potion();
  }

  function drink(i) {
    const item = hero.belt[i];
    if (!item || (item.id !== "heal" && item.id !== "mana")) return;
    applyPotion(item.id);
    hero.belt[i] = null;
    save();
    refreshHud();
  }

  function healFull(quiet) {
    fillHero(hero);
    hero.life = hero.maxLife;
    hero.mana = hero.maxMana;
    if (!quiet) toast(t("healed"));
    sfx.heal();
    save();
    refreshHud();
  }

  function fillMana() {
    fillHero(hero);
    hero.mana = hero.maxMana;
    sfx.heal();
    save();
    refreshHud();
  }

  function basePrice(it) {
    if (!it) return 1;
    if (it.kind === "heal" || it.id === "heal") return 50;
    if (it.kind === "mana" || it.id === "mana") return 50;
    if (it.kind === "ring") return 1000;
    if (it.kind === "amulet") return 1200;
    if (it.kind === "shield" || it.kind === "helm" || it.kind === "armor") {
      return 20 + (it.ac || 0) * 20 + Math.max(0, (it.minLvl || 1) - 1) * 25;
    }
    return 25 + ((it.min || 0) + (it.max || 0)) * 8 + Math.max(0, (it.minLvl || 1) - 1) * 30;
  }
  function shopPrice(it) {
    const base = basePrice(it);
    if (!it || !it.magical) return base;
    let v = (it.vMult || 0) * base;
    if (v < 0) v = v === 0 ? 0 : -Math.trunc(base / v);
    v += it.vAdd || 0;
    return Math.max(1, v);
  }

  function smithItemLevel() {
    let l = hero.level > 1 ? (hero.level >> 1) : 0;
    l += 2;
    return Math.max(1, l);
  }
  function smithKind(lvl, list, kind) {
    const out = [];
    (list || []).forEach(function (b) {
      if ((b.minLvl || 1) <= lvl) out.push({ b: b, kind: kind });
    });
    return out;
  }
  function smithBases(lvl, jewelry) {
    const out = smithKind(lvl, DATA.weapons, "weapon")
      .concat(smithKind(lvl, DATA.shields, "shield"))
      .concat(smithKind(lvl, DATA.helms, "helm"))
      .concat(smithKind(lvl, DATA.armors, "armor"));
    if (jewelry) {
      return out.concat(smithKind(lvl, DATA.rings, "ring")).concat(smithKind(lvl, DATA.amulets, "amulet"));
    }
    return out;
  }
  function pickSmithBasic(lvl) {
    const weapons = smithKind(lvl, DATA.weapons, "weapon");
    const groups = [
      weapons[0],
      weapons.length > 1 ? weapons[weapons.length - 1] : null,
      weapons.length > 2 ? weapons[Math.floor(weapons.length / 2)] : null,
      smithKind(lvl, DATA.shields, "shield").pop(),
      smithKind(lvl, DATA.helms, "helm").pop(),
      smithKind(lvl, DATA.armors, "armor").pop()
    ];
    const out = [];
    const seen = {};
    groups.forEach(function (p) {
      if (!p || seen[p.kind + ":" + p.b.id]) return;
      seen[p.kind + ":" + p.b.id] = true;
      out.push(fromBase(p.b, p.kind));
    });
    return out;
  }
  function rollSmithBase(lvl) {
    const pool = smithBases(lvl, true);
    if (!pool.length) return null;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return fromBase(pick.b, pick.kind);
  }
  function spawnOnePremium(plvl) {
    const lvl = Math.max(1, plvl);
    for (let n = 0; n < 40; n += 1) {
      const it = rollSmithBase(lvl);
      if (!it) break;
      getItemPower(it, Math.floor(lvl / 2) || 1, lvl, true);
      if (!it.magical) continue;
      it.identified = true;
      it.name = magicName(it);
      return it;
    }
    return null;
  }
  function restockPremium() {
    if (!hero.premium || hero.premium.length !== PREM_COUNT) {
      hero.premium = [];
      for (let i = 0; i < PREM_COUNT; i += 1) hero.premium.push(null);
      hero.premiumLevel = 0;
    }
    while ((hero.premiumLevel || 0) < hero.level) {
      hero.premiumLevel = (hero.premiumLevel || 0) + 1;
      if (hero.premiumLevel > 1) {
        hero.premium.shift();
        hero.premium.push(null);
      }
    }
    for (let i = 0; i < PREM_COUNT; i += 1) {
      if (!hero.premium[i]) {
        hero.premium[i] = spawnOnePremium(hero.premiumLevel + PREM_ADD[i]);
      }
    }
  }
  function shopStock(npc) {
    if (!npc) return [];
    if (npc.id === "healer") return [{ kind: "heal", name: t("healPot") }];
    if (npc.id === "herbalist") return [{ kind: "mana", name: t("manaPot") }];
    if (npc.id !== "smith") return [];
    return pickSmithBasic(smithItemLevel());
  }

  function giveBought(it) {
    if (it.kind === "heal" || it.kind === "mana") {
      const slot = firstEmptyBelt();
      if (slot >= 0) {
        hero.belt[slot] = { id: it.kind };
        return true;
      }
      return putInInv({ uid: uid(), kind: it.kind });
    }
    it.uid = it.uid || uid();
    return putInInv(it);
  }

  function sellPrice(it) {
    return Math.max(1, shopPrice(it) >> 2);
  }

  function npcBuys(npc, it) {
    if (!npc || !it) return false;
    if (npc.id === "smith") return it.kind === "weapon" || it.kind === "shield" || it.kind === "helm" || it.kind === "armor" || it.kind === "ring" || it.kind === "amulet";
    if (npc.id === "healer") return it.kind === "heal" || it.id === "heal";
    if (npc.id === "herbalist") return it.kind === "mana" || it.id === "mana";
    return false;
  }

  function sellList(npc) {
    const out = [];
    (hero.inv || []).forEach(function (it) {
      if (npcBuys(npc, it)) out.push({ it: it, from: "inv" });
    });
    if (npc.id === "healer" || npc.id === "herbalist") {
      const want = npc.id === "healer" ? "heal" : "mana";
      (hero.belt || []).forEach(function (item, i) {
        if (item && item.id === want) out.push({ it: { kind: want, id: want }, from: "belt", index: i });
      });
    }
    return out;
  }

  function shopRow(it, price, action, onClick) {
    const row = document.createElement("div");
    row.className = "hell-shop-row";
    const ico = document.createElement("span");
    ico.className = "hell-shop-ico";
    ico.innerHTML = iconSvg(spriteId(it));
    const info = document.createElement("div");
    const name = document.createElement("span");
    name.className = "hell-shop-n" + (isMagic(it) ? " is-magic" : "");
    name.textContent = labelOf(it);
    info.appendChild(name);
    const stats = itemStats(it);
    if (stats) {
      const s = document.createElement("span");
      s.className = "hell-shop-s";
      s.textContent = stats;
      info.appendChild(s);
    }
    const rs = reqEl(it, "str");
    const rd = reqEl(it, "dex");
    if (rs) {
      rs.classList.add("hell-shop-req");
      info.appendChild(rs);
    }
    if (rd) {
      rd.classList.add("hell-shop-req");
      info.appendChild(rd);
    }
    const cost = document.createElement("span");
    cost.className = "hell-shop-p";
    cost.textContent = price + " " + t("gold");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-btn";
    btn.textContent = action;
    btn.addEventListener("click", onClick);
    row.appendChild(ico);
    row.appendChild(info);
    row.appendChild(cost);
    row.appendChild(btn);
    bindTip(row, it);
    return row;
  }

  function buyShop(it, premIndex) {
    const price = shopPrice(it);
    if ((hero.gold || 0) < price) {
      toast(t("noGold"));
      sfx.noMana();
      return;
    }
    const copy = JSON.parse(JSON.stringify(it));
    if (!giveBought(copy)) {
      toast(t("full"));
      sfx.blocked();
      return;
    }
    hero.gold -= price;
    if (premIndex != null && hero.premium) {
      hero.premium[premIndex] = spawnOnePremium(hero.level + PREM_ADD[premIndex]);
    }
    toast(t("bought", { name: labelOf(copy) }));
    sfx.gold();
    save();
    refreshHud();
    fillTalk();
  }

  function sellShop(entry) {
    const it = entry.it;
    const price = sellPrice(it);
    if (entry.from === "belt") hero.belt[entry.index] = null;
    else takeFromInv(it);
    hero.gold = (hero.gold || 0) + price;
    toast(t("sold", { name: labelOf(it) }));
    sfx.gold();
    save();
    refreshHud();
    fillTalk();
  }

  function unidList() {
    const out = [];
    ["weapon", "shield", "helm", "armor", "ring1", "ring2", "amulet"].forEach(function (slot) {
      const it = hero[slot];
      if (it && it.magical && !it.identified) out.push(it);
    });
    (hero.inv || []).forEach(function (it) {
      if (it && it.magical && !it.identified) out.push(it);
    });
    return out;
  }
  function identifyItem(it) {
    if (!it || it.identified || !it.magical) return;
    if ((hero.gold || 0) < ID_COST) {
      toast(t("noGold"));
      sfx.noMana();
      return;
    }
    hero.gold -= ID_COST;
    it.identified = true;
    it.name = magicName(it);
    toast(t("identified", { name: it.name }));
    sfx.item();
    save();
    refreshHud();
    fillTalk();
  }
  function shopNav(label, view) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "quiz-btn hell-shop-nav";
    b.textContent = label;
    b.addEventListener("click", function () {
      shopView = view;
      fillTalk();
    });
    return b;
  }
  function fillTalk() {
    const npc = shopNpc;
    if (!els.talkShop || !els.talkGold || !npc) return;
    const leave = document.getElementById("btn-talk-close");
    if (leave) leave.textContent = t("leave");
    els.talkShop.innerHTML = "";
    const hasShop = npc.id === "smith" || npc.id === "healer" || npc.id === "herbalist" || npc.id === "chronicler";
    if (!hasShop) {
      els.talkShop.hidden = true;
      els.talkGold.hidden = true;
      if (els.talkBody) els.talkBody.hidden = false;
      return;
    }
    els.talkShop.hidden = false;
    if (shopView === "menu") {
      els.talkGold.hidden = true;
      if (els.talkBody) els.talkBody.hidden = false;
      if (npc.id === "smith") {
        restockPremium();
        els.talkShop.appendChild(shopNav(t("buyBasic"), "basic"));
        els.talkShop.appendChild(shopNav(t("buyPremium"), "premium"));
        els.talkShop.appendChild(shopNav(t("sellItems"), "sell"));
      } else if (npc.id === "chronicler") {
        els.talkShop.appendChild(shopNav(t("identify"), "identify"));
      } else {
        els.talkShop.appendChild(shopNav(t("buy"), "buy"));
        els.talkShop.appendChild(shopNav(t("sellItems"), "sell"));
      }
      return;
    }
    if (els.talkBody) els.talkBody.hidden = true;
    els.talkGold.hidden = false;
    els.talkGold.textContent = (hero.gold || 0) + " " + t("gold");
    els.talkShop.appendChild(shopNav(t("back"), "menu"));
    if (npc.id === "smith") restockPremium();
    if (shopView === "basic" || shopView === "buy" || shopView === "premium") {
      const list = shopView === "premium" ? hero.premium : shopStock(npc);
      const prem = shopView === "premium";
      let any = false;
      (list || []).forEach(function (it, i) {
        if (!it) return;
        any = true;
        const price = shopPrice(it);
        const row = shopRow(it, price, t("buy"), function () { buyShop(it, prem ? i : null); });
        row.querySelector("button").disabled = (hero.gold || 0) < price;
        els.talkShop.appendChild(row);
      });
      if (!any) {
        const empty = document.createElement("p");
        empty.className = "hell-shop-s";
        empty.textContent = t("emptyShop");
        els.talkShop.appendChild(empty);
      }
      return;
    }
    if (shopView === "sell") {
      const selling = sellList(npc);
      if (!selling.length) {
        const empty = document.createElement("p");
        empty.className = "hell-shop-s";
        empty.textContent = t("nothingToSell");
        els.talkShop.appendChild(empty);
        return;
      }
      selling.forEach(function (entry) {
        els.talkShop.appendChild(shopRow(entry.it, sellPrice(entry.it), t("sell"), function () { sellShop(entry); }));
      });
      return;
    }
    if (shopView === "identify") {
      const list = unidList();
      if (!list.length) {
        const empty = document.createElement("p");
        empty.className = "hell-shop-s";
        empty.textContent = t("noUnid");
        els.talkShop.appendChild(empty);
        return;
      }
      list.forEach(function (it) {
        const row = shopRow(it, ID_COST, t("identify"), function () { identifyItem(it); });
        row.querySelector("button").disabled = (hero.gold || 0) < ID_COST;
        els.talkShop.appendChild(row);
      });
    }
  }

  function talkTo(npc) {
    if (!npc) return;
    pendingTalk = null;
    if (npc.id === "healer") healFull(true);
    if (npc.id === "herbalist") fillMana();
    showMap = false;
    mode = "talk";
    shopNpc = npc;
    shopView = "menu";
    showOverlay("talk");
    els.talkName.textContent = t(npc.id + "Name");
    els.talkBody.hidden = false;
    els.talkBody.textContent = t(npc.id + "Talk");
    speakLine((UI.en && UI.en[npc.id + "Talk"]) || t(npc.id + "Talk"), npc.id);
    fillTalk();
  }

  function npcAt(tx, ty) {
    if (!level || !level.npcs) return null;
    for (let i = 0; i < level.npcs.length; i += 1) {
      const n = level.npcs[i];
      if (n.x === tx && n.y === ty) return n;
    }
    return null;
  }

  function goToNpc(npc) {
    if (!npc) return false;
    if (chebyshev(hero.x, hero.y, npc.x, npc.y) <= 2) {
      talkTo(npc);
      return true;
    }
    pendingTalk = npc;
    path = pathTo(npc.x, npc.y);
    hero.moving = path.length > 0;
    return path.length > 0;
  }

  function maybeTalk() {
    if (!pendingTalk) return;
    if (chebyshev(hero.x, hero.y, pendingTalk.x, pendingTalk.y) <= 2) talkTo(pendingTalk);
  }

  function useStairs(kind) {
    if (level.dlvl === 0 && kind === KIND.stairsDown) {
      hero.townX = hero.x;
      hero.townY = hero.y;
      sfx.stairs();
      enterLevel(1, "up", hero.seed);
      return;
    }
    if (kind === KIND.stairsUp) {
      sfx.stairs();
      if (level.dlvl === 1) enterLevel(0, { x: hero.townX, y: hero.townY });
      else if (level.dlvl === 2) enterLevel(1, "down", hero.seed);
      return;
    }
    if (kind === KIND.stairsDown) {
      if (level.dlvl === 1) {
        sfx.stairs();
        enterLevel(2, "up", hero.seed);
      } else if (level.dlvl >= T.maxDlvl) {
        toast(t("trial"));
        sfx.blocked();
        const step = neighborsWalk(hero.x, hero.y);
        if (step) {
          path = [step];
          hero.moving = true;
        }
      }
    }
  }

  function monsterAt(x, y) {
    for (let i = 0; i < monsters.length; i += 1) {
      if (monsters[i].x === x && monsters[i].y === y) return monsters[i];
    }
    return null;
  }

  function objectAt(x, y) {
    for (let i = 0; i < objects.length; i += 1) {
      const o = objects[i];
      if (o.x !== x || o.y !== y) continue;
      if (o.kind === "door" || !o.opened) return o;
    }
    return null;
  }

  function groundAt(x, y) {
    for (let i = 0; i < drops.length; i += 1) {
      if (drops[i].x === x && drops[i].y === y) return drops[i];
    }
    return null;
  }

  function unitBlocked(x, y) {
    return !!monsterAt(x, y) || !!npcAt(x, y);
  }

  function neighborsWalk(x, y) {
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    let best = null;
    let bestD = Infinity;
    for (let i = 0; i < dirs.length; i += 1) {
      const nx = x + dirs[i][0];
      const ny = y + dirs[i][1];
      if (ny < 0 || nx < 0 || ny >= level.h || nx >= level.w) continue;
      if (!tileWalkable(nx, ny, false)) continue;
      if (unitBlocked(nx, ny)) continue;
      const d = chebyshev(hero.x, hero.y, nx, ny);
      if (d < bestD) {
        bestD = d;
        best = { x: nx, y: ny };
      }
    }
    return best;
  }

  function pathTo(tx, ty) {
    if (ty < 0 || tx < 0 || ty >= level.h || tx >= level.w) return [];
    const blocked = !tileWalkable(tx, ty, false);
    if (blocked && level.kind[ty][tx] !== KIND.building && level.kind[ty][tx] !== KIND.grate && level.kind[ty][tx] !== KIND.door && !unitBlocked(tx, ty)) return [];
    if (blocked || unitBlocked(tx, ty)) {
      const around = neighborsWalk(tx, ty);
      if (!around) return [];
      tx = around.x;
      ty = around.y;
    }
    const dist = GEN.bfs(level.kind, hero.x, hero.y, function (x, y) {
      if (unitBlocked(x, y) || treeAt(x, y)) return true;
      if (level.kind[y][x] === KIND.door) {
        const d = doorAt(x, y);
        return !d || !d.open;
      }
      return false;
    });
    if (dist[ty][tx] < 0) return [];
    const out = [];
    let x = tx;
    let y = ty;
    while (x !== hero.x || y !== hero.y) {
      out.push({ x: x, y: y });
      let best = dist[y][x];
      let nx = x;
      let ny = y;
      const nbs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (let i = 0; i < nbs.length; i += 1) {
        const ax = x + nbs[i][0];
        const ay = y + nbs[i][1];
        if (ay < 0 || ax < 0 || ay >= level.h || ax >= level.w) continue;
        if (nbs[i][0] && nbs[i][1] && (!tileWalkable(ax, y, false) || !tileWalkable(x, ay, false))) continue;
        if (dist[ay][ax] >= 0 && dist[ay][ax] < best) {
          best = dist[ay][ax];
          nx = ax;
          ny = ay;
        }
      }
      if (nx === x && ny === y) break;
      x = nx;
      y = ny;
    }
    out.reverse();
    return out;
  }

  function canvasPoint(sx, sy) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (sx - rect.left) * (canvas.width / rect.width),
      y: (sy - rect.top) * (canvas.height / rect.height)
    };
  }

  function clickWorld(sx, sy) {
    if (mode !== "play") return;
    const p = canvasPoint(sx, sy);
    if (showMap) {
      const m = layoutMap();
      if (m) {
        const tx = Math.floor((p.x - m.ox) / m.cell);
        const ty = Math.floor((p.y - m.oy) / m.cell);
        if (tx >= 0 && ty >= 0 && tx < level.w && ty < level.h) {
          const n = npcAt(tx, ty);
          if (n && goToNpc(n)) return;
          pendingTalk = null;
          path = pathTo(tx, ty);
          hero.moving = path.length > 0;
        }
      }
      return;
    }
    if (miniMap) {
      const m = miniMap;
      if (p.x >= m.x0 && p.x <= m.x0 + m.size && p.y >= m.y0 && p.y <= m.y0 + m.size) {
        const i = Math.floor((p.x - m.x0) / m.cell);
        const j = Math.floor((p.y - m.y0) / m.cell);
        const tx = hero.x + i - m.range;
        const ty = hero.y + j - m.range;
        const n = npcAt(tx, ty);
        if (n && goToNpc(n)) return;
        pendingTalk = null;
        path = pathTo(tx, ty);
        hero.moving = path.length > 0;
        return;
      }
    }
    const iso = screenToIso(sx, sy);
    const tx = Math.round(iso.x);
    const ty = Math.round(iso.y);
    const n = npcAt(tx, ty);
    if (n && goToNpc(n)) return;
    pendingTalk = null;
    path = pathTo(tx, ty);
    hero.moving = path.length > 0;
  }

  function iso(x, y) {
    return { x: (x - y) * (TW / 2), y: (x + y) * (TH / 2) };
  }
  function screenToIso(sx, sy) {
    const rect = canvas.getBoundingClientRect();
    const mx = (sx - rect.left) * (canvas.width / rect.width);
    const my = (sy - rect.top) * (canvas.height / rect.height);
    const px = (mx - canvas.width / 2) / zoom + cam.x;
    const py = (my - canvas.height / 2) / zoom + cam.y;
    return { x: (px / (TW / 2) + py / (TH / 2)) / 2, y: (py / (TH / 2) - px / (TW / 2)) / 2 };
  }

  function readySpell() {
    if (mode !== "play") return;
    if (els.spell) els.spell.blur();
    if (casting) {
      casting = false;
      chant = "";
      spellGoal = "";
      els.spell.classList.remove("is-ready");
      return;
    }
    if ((hero && hero.dlvl === 0) || (level && level.dlvl === 0)) {
      toast(t("townCast"));
      sfx.blocked();
      return;
    }
    if (hero.mana < T.manaCostSimplify) { toast(t("noMana")); sfx.noMana(); return; }
    spellGoal = "Simplify";
    casting = true;
    chant = "";
    typed = "";
    els.spell.classList.add("is-ready");
  }

  function spellTarget() {
    if (target && lit[target.y] && lit[target.y][target.x]) return target;
    let best = null;
    let bestD = 1e9;
    monsters.forEach(function (m) {
      if (!lit[m.y] || !lit[m.y][m.x]) return;
      const d = chebyshev(hero.x, hero.y, m.x, m.y);
      if (d < bestD) {
        bestD = d;
        best = m;
      }
    });
    return best;
  }

  function shortestTalk(mon) {
    const lines = (mon && mon.lines) || [];
    let best = [];
    let bestLen = Infinity;
    lines.forEach(function (raw) {
      const g = norm(raw, hero.name);
      if (!g) return;
      if (g.length < bestLen) {
        bestLen = g.length;
        best = [raw];
      } else if (g.length === bestLen) best.push(raw);
    });
    if (!best.length) return null;
    return { raw: best[0], len: bestLen };
  }

  function castSimplify(mon) {
    if (!mon || hero.mana < T.manaCostSimplify) return;
    speakLine(spellGoal, "warrior");
    hero.mana -= T.manaCostSimplify;
    const short = shortestTalk(mon);
    if (short && (!mon.goal || short.len < mon.goal.length)) {
      mon.raw = short.raw;
      mon.goal = norm(mon.raw, hero.name);
    }
    mon.typed = "";
    if (target === mon) typed = "";
    mon.swapLeft = mon.swap ? mon.swap * (dexOf(hero) / T.dexRef) : 0;
    casting = false;
    chant = "";
    spellGoal = "";
    els.spell.classList.remove("is-ready");
    addFx("spell", mon.px, mon.py, "!");
    sfx.spell();
    save();
    refreshHud();
  }

  function nearestPrefix(ch) {
    const next = (typed + ch);
    let best = null;
    let bestD = 1e9;
    monsters.forEach(function (m) {
      if (!inReach(m)) return;
      if (m.goal.indexOf(next) !== 0) return;
      const d = (m.px - hero.px) * (m.px - hero.px) + (m.py - hero.py) * (m.py - hero.py);
      if (d < bestD) { bestD = d; best = m; }
    });
    return best;
  }

  function toggleMap() {
    showMap = !showMap;
    if (showMap && (mode === "char" || mode === "inv" || mode === "book" || mode === "bestiary")) {
      if (mode === "inv" && !parkHeld()) {
        showMap = false;
        return;
      }
      mode = "play";
      showOverlay(null);
    }
    if (hero) refreshHud();
  }

  function talkBack() {
    if (mode !== "talk") return false;
    if (shopView !== "menu") {
      shopView = "menu";
      fillTalk();
      return true;
    }
    mode = "play";
    shopView = "menu";
    if (els.talkBody) els.talkBody.hidden = false;
    showOverlay(null);
    refreshHud();
    return true;
  }

  function hideDragGhost() {
    if (els.drag) {
      els.drag.hidden = true;
      els.drag.innerHTML = "";
    }
  }

  function parkHeld() {
    if (!drag || !drag.hold) return true;
    if (!putInInv(drag.it)) {
      toast(t("full"));
      return false;
    }
    drag = null;
    hideDragGhost();
    save();
    refreshHud();
    return true;
  }

  function closePanels() {
    if (showMap) {
      showMap = false;
      return true;
    }
    if (mode === "talk") return talkBack();
    if (mode === "char" || mode === "inv" || mode === "book" || mode === "bestiary") {
      if (mode === "inv" && !parkHeld()) return true;
      mode = "play";
      showOverlay(null);
      refreshHud();
      return true;
    }
    return false;
  }

  function onKey(e) {
    if (mode === "dead" || els.create.hidden === false || els.title.hidden === false) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") {
      e.preventDefault();
      if (closePanels()) return;
      if (mode === "pause") {
        mode = "play";
        showOverlay(null);
        refreshHud();
        return;
      }
      if (mode === "play") {
        mode = "pause";
        hold = false;
        showOverlay("pause");
      }
      return;
    }
    if (mode === "pause" || mode === "talk") return;
    if (e.key === "Tab") {
      e.preventDefault();
      toggleMap();
      return;
    }
    if (mode === "char" || mode === "inv" || mode === "book" || mode === "bestiary") {
      const k = e.key.toLowerCase();
      if (k === "c") {
        if (mode === "char") closePanels();
        else openChar();
      } else if (k === "i") {
        if (mode === "inv") closePanels();
        else openInv();
      } else if (k === "b") {
        if (mode === "book") closePanels();
        else openBook();
      } else if (k === "l") {
        if (mode === "bestiary") closePanels();
        else openBestiary();
      } else if (k === "m") toggleMap();
      return;
    }
    if (e.key === "Tab" || e.key === " " || e.key === "'" || e.key === "/" || e.key === "Enter") e.preventDefault();
    if (e.key === "0") { e.preventDefault(); setZoom(defaultZoom()); return; }
    if (e.key === "Enter") { readySpell(); return; }
    if (e.key >= "1" && e.key <= "8") { drink(Number(e.key) - 1); return; }
    if (e.key === "Backspace") {
      if (casting) chant = chant.slice(0, -1);
      else {
        typed = typed.slice(0, -1);
        if (target && target.typed) target.typed = target.typed.slice(0, -1);
        if (objTarget && objTarget.typed) objTarget.typed = objTarget.typed.slice(0, -1);
      }
      return;
    }
    let ch = e.key;
    if (ch === " ") ch = " ";
    else if (ch.length !== 1) return;
    if (!/[a-zA-Z' ]/.test(ch)) return;
    ch = ch.toLowerCase();
    if (!casting && typed === "") {
      if (ch === "z" && !nearestPrefix("z") && !nearestObject("z")) {
        cycleZoom(e.shiftKey ? 1 : -1);
        return;
      }
      if (ch === "i" && !nearestPrefix("i") && !nearestObject("i")) { openInv(); return; }
      if (ch === "c" && !nearestPrefix("c") && !nearestObject("c")) { openChar(); return; }
      if (ch === "b" && !nearestPrefix("b") && !nearestObject("b")) { openBook(); return; }
      if (ch === "l" && !nearestPrefix("l") && !nearestObject("l")) { openBestiary(); return; }
      if (ch === "m" && !nearestPrefix("m") && !nearestObject("m")) { toggleMap(); return; }
    }
    if (casting) {
      const goal = norm(spellGoal, hero.name);
      const next = chant + ch;
      if (!goal || goal.indexOf(next) !== 0) {
        sfx.miss();
        return;
      }
      chant = next;
      if (chant === goal) {
        const mon = spellTarget();
        if (mon) castSimplify(mon);
        else {
          toast(t("noTarget"));
          sfx.noMana();
          casting = false;
          chant = "";
          spellGoal = "";
          els.spell.classList.remove("is-ready");
        }
      }
      return;
    }
    const mon = nearestPrefix(ch);
    const obj = mon ? null : nearestObject(ch);
    if (!mon && !obj) {
      if (target) target.hurt = 0.12;
      if (target || objTarget || monsters.some(inReach) || objects.some(inReachObj)) sfx.miss();
      return;
    }
    if (mon) {
      objTarget = null;
      target = mon;
      typed += ch;
      mon.typed = typed;
      addFx("spark", mon.px, mon.py, "");
      sfx.type();
      if (typed === mon.goal) {
        typed = "";
        mon.typed = "";
        hitMonster(mon);
      }
      return;
    }
    target = null;
    objTarget = obj;
    typed += ch;
    obj.typed = typed;
    addFx("spark", obj.x, obj.y, "");
    sfx.type();
    if (typed === obj.goal) openObject(obj);
  }

  function stepWalk(dt) {
    if (!path.length) {
      hero.moving = false;
      return;
    }
    const next = path[0];
    if (!tileWalkable(next.x, next.y, false) || unitBlocked(next.x, next.y)) {
      path = [];
      hero.moving = false;
      hero.px = hero.x;
      hero.py = hero.y;
      return;
    }
    const dx = next.x - hero.px;
    const dy = next.y - hero.py;
    if (dx || dy) hero.face = (dx - dy) >= 0 ? 1 : -1;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const step = T.walkSpeed * dt;
    if (dist <= step || dist < 0.02) {
      hero.px = next.x;
      hero.py = next.y;
      path.shift();
      const changed = hero.x !== next.x || hero.y !== next.y;
      hero.x = next.x;
      hero.y = next.y;
      if (changed) {
        sfx.walk();
        updateLight();
        rebuildDist();
        const k = level.kind[hero.y][hero.x];
        if (k === KIND.stairsUp || k === KIND.stairsDown) useStairs(k);
        else {
          tryPickup();
          maybeTalk();
        }
      }
      if (!path.length) {
        hero.moving = false;
        maybeTalk();
      }
    } else {
      hero.px += (dx / dist) * step;
      hero.py += (dy / dist) * step;
      hero.moving = true;
    }
  }

  const DIR8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

  function isFallen(m) {
    const id = (m && m.type && m.type.id) || "";
    return id.indexOf("fallen") === 0 || id.indexOf("carver") === 0;
  }

  function dir8(fx, fy, tx, ty) {
    let dx = tx - fx;
    let dy = ty - fy;
    if (!dx && !dy) return { x: 0, y: 0 };
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    dx = dx > 0 ? 1 : dx < 0 ? -1 : 0;
    dy = dy > 0 ? 1 : dy < 0 ? -1 : 0;
    if (ax * 2 < ay) dx = 0;
    if (ay * 2 < ax) dy = 0;
    return { x: dx, y: dy };
  }

  function fallenFear(x, y) {
    monsters.forEach(function (m) {
      if (!isFallen(m)) return;
      if (Math.abs(m.x - x) >= 5 || Math.abs(m.y - y) >= 5) return;
      let d = dir8(x, y, m.x, m.y);
      if (!d.x && !d.y) d = dir8(hero.x, hero.y, m.x, m.y);
      if (!d.x && !d.y) return;
      m.flee = Math.max(8 - (m.type.level || 1), 2);
      m.fleeDx = d.x;
      m.fleeDy = d.y;
      m.awake = true;
    });
  }

  function fleeTile(m) {
    let start = 0;
    for (let i = 0; i < DIR8.length; i += 1) {
      if (DIR8[i][0] === m.fleeDx && DIR8[i][1] === m.fleeDy) start = i;
    }
    const order = [0, 1, -1, 2, -2];
    for (let o = 0; o < order.length; o += 1) {
      const d = DIR8[(start + order[o] + 8) % 8];
      const ax = m.x + d[0];
      const ay = m.y + d[1];
      if (walkStep(m.x, m.y, ax, ay, m)) return { x: ax, y: ay };
    }
    return null;
  }

  function speedOf(mon) {
    let frac = mon.type.speed;
    if (frac == null) {
      if (mon.type.ai === "zombie") frac = 0.38;
      else if (mon.type.ai === "ranged") frac = 0.5;
      else frac = 0.55;
    }
    return Math.min(frac, 1) * T.walkSpeed;
  }

  function occupy(x, y, self) {
    if (x === hero.x && y === hero.y) return true;
    if (path.length && path[0].x === x && path[0].y === y) return true;
    if (npcAt(x, y)) return true;
    for (let i = 0; i < monsters.length; i += 1) {
      const m = monsters[i];
      if (m !== self && m.x === x && m.y === y) return true;
    }
    for (let i = 0; i < objects.length; i += 1) {
      const o = objects[i];
      if (o.kind === "door") continue;
      if (!o.opened && o.x === x && o.y === y) return true;
    }
    return false;
  }

  let hurtTimer = 0;
  function flashHurt() {
    if (els.hurtFlash) {
      els.hurtFlash.hidden = false;
      els.hurtFlash.classList.add("is-on");
      window.clearTimeout(hurtTimer);
      hurtTimer = window.setTimeout(function () {
        if (els.hurtFlash) els.hurtFlash.classList.remove("is-on");
      }, 180);
    }
    if (els.lifeOrb) {
      els.lifeOrb.classList.remove("is-hit");
      void els.lifeOrb.offsetWidth;
      els.lifeOrb.classList.add("is-hit");
      window.setTimeout(function () {
        if (els.lifeOrb) els.lifeOrb.classList.remove("is-hit");
      }, 220);
    }
  }
  function hurtHero(dmg) {
    hero.life -= dmg;
    hero.hurt = 0.42;
    hero.shake = 0.16;
    addFx("hurt", hero.px, hero.py, String(Math.max(1, Math.round(dmg))));
    flashHurt();
    if (hero.life <= 0) {
      hero.life = 0;
      mode = "dead";
      path = [];
      sfx.dead();
      showOverlay("dead");
      save();
    } else sfx.hurt();
    refreshHud();
  }

  function missHero(mon) {
    hero.miss = 0.32;
    addFx("miss", hero.px, hero.py, t("miss"), mon ? { fromX: mon.px, fromY: mon.py } : null);
    sfx.evade();
  }

  function monsterHitHero(mon) {
    const chance = Math.max(15, 30 + mon.type.toHit + 2 * (mon.type.level - hero.level) - armorOf(hero));
    if (Math.random() * 100 > chance) {
      missHero(mon);
      return;
    }
    speakMon(mon);
    let dmg = mon.type.dmgMin + Math.floor(Math.random() * (mon.type.dmgMax - mon.type.dmgMin + 1));
    dmg += gearSum(hero, "getHit");
    hurtHero(Math.max(1, dmg));
    if (usingBow(hero)) interruptTyped();
  }

  function walkStep(fromX, fromY, ax, ay, self) {
    if (ay < 0 || ax < 0 || ay >= level.h || ax >= level.w) return false;
    if (!tileWalkable(ax, ay, false)) return false;
    if (occupy(ax, ay, self)) return false;
    const dx = ax - fromX;
    const dy = ay - fromY;
    if (dx && dy) {
      if (!tileWalkable(ax, fromY, false) || !tileWalkable(fromX, ay, false)) return false;
    }
    return true;
  }

  function ringTiles(r) {
    const out = [];
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = hero.x + dx;
        const y = hero.y + dy;
        if (y < 0 || x < 0 || y >= level.h || x >= level.w) continue;
        if (!tileWalkable(x, y, false)) continue;
        out.push({ x: x, y: y });
      }
    }
    return out;
  }

  function claimSlots() {
    const claimed = {};
    monsters.forEach(function (m) {
      m.slotX = null;
      m.slotY = null;
    });
    const melee = monsters.filter(function (m) {
      if (!m.awake || m.flee > 0) return false;
      if (m.type.ai === "ranged" && chebyshev(m.x, m.y, hero.x, hero.y) > 1) return false;
      return true;
    });
    function fill(slots) {
      const left = melee.filter(function (m) { return m.slotX == null; });
      while (left.length) {
        let bi = -1;
        let bs = null;
        let bd = 1e9;
        for (let i = 0; i < left.length; i += 1) {
          const m = left[i];
          for (let j = 0; j < slots.length; j += 1) {
            const s = slots[j];
            if (claimed[s.x + "," + s.y]) continue;
            if (occupy(s.x, s.y, m) && (m.x !== s.x || m.y !== s.y)) continue;
            let d = chebyshev(m.x, m.y, s.x, s.y);
            if (m.x === s.x && m.y === s.y) d = -1;
            if (d < bd) {
              bd = d;
              bi = i;
              bs = s;
            }
          }
        }
        if (!bs) break;
        claimed[bs.x + "," + bs.y] = true;
        left[bi].slotX = bs.x;
        left[bi].slotY = bs.y;
        left.splice(bi, 1);
      }
    }
    fill(ringTiles(1));
    fill(ringTiles(2));
  }

  function stepMonsters(dt) {
    claimSlots();
    const nbs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    monsters.forEach(function (m) {
      if (m.hurt > 0) m.hurt -= dt;
      if (m.swap && lit[m.y] && lit[m.y][m.x]) {
        m.swapLeft -= dt;
        if (m.swapLeft <= 0) {
          m.typed = "";
          if (target === m) typed = "";
          m.swapLeft = m.swap * (dexOf(hero) / T.dexRef);
        }
      }
      if (lit[m.y] && lit[m.y][m.x]) {
        m.awake = true;
        unlockBestiary(m);
      }
      if (!m.awake) return;
      m.cooldown -= dt;
      if (m.flee > 0) {
        const dest = fleeTile(m);
        if (!dest) {
          m.flee = 0;
          return;
        }
        const spd = speedOf(m) * dt;
        const tdx = dest.x - m.px;
        const tdy = dest.y - m.py;
        const td = Math.sqrt(tdx * tdx + tdy * tdy);
        if (td <= spd || td < 0.02) {
          m.px = dest.x;
          m.py = dest.y;
          m.x = dest.x;
          m.y = dest.y;
          m.flee -= 1;
        } else {
          m.px += (tdx / td) * spd;
          m.py += (tdy / td) * spd;
        }
        return;
      }
      const range = chebyshev(m.x, m.y, hero.x, hero.y);
      if (m.type.ai === "ranged" && range <= 8 && range > 1 && los(m.x, m.y, hero.x, hero.y)) {
        if (m.cooldown <= 0) {
          monsterHitHero(m);
          m.cooldown = T.meleeCooldown;
        }
        return;
      }
      if (range <= 1 && m.cooldown <= 0) {
        monsterHitHero(m);
        m.cooldown = T.meleeCooldown;
      }
      const onSlot = m.slotX != null && m.x === m.slotX && m.y === m.slotY;
      if (onSlot) return;
      if (range <= 1 && m.slotX == null) return;
      const gx = m.slotX != null ? m.slotX : hero.x;
      const gy = m.slotY != null ? m.slotY : hero.y;
      const stayD = distMap[m.y] ? distMap[m.y][m.x] : 99;
      let nx = m.x;
      let ny = m.y;
      let best = stayD * 2 + chebyshev(m.x, m.y, gx, gy) * 3;
      for (let i = 0; i < nbs.length; i += 1) {
        const ax = m.x + nbs[i][0];
        const ay = m.y + nbs[i][1];
        if (!walkStep(m.x, m.y, ax, ay, m)) continue;
        const d = distMap[ay] ? distMap[ay][ax] : -1;
        if (d < 0) continue;
        const score = d * 2 + chebyshev(ax, ay, gx, gy) * 3;
        if (score < best) {
          best = score;
          nx = ax;
          ny = ay;
        }
      }
      if (nx === m.x && ny === m.y) return;
      const spd = speedOf(m) * dt;
      const tdx = nx - m.px;
      const tdy = ny - m.py;
      const td = Math.sqrt(tdx * tdx + tdy * tdy);
      if (td <= spd || td < 0.02) {
        m.px = nx;
        m.py = ny;
        m.x = nx;
        m.y = ny;
      } else {
        m.px += (tdx / td) * spd;
        m.py += (tdy / td) * spd;
      }
    });
  }

  function drawDiamond(x, y, color, h) {
    const p = iso(x, y);
    const sx = p.x - cam.x + canvas.width / 2;
    const sy = p.y - cam.y + canvas.height / 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + TW / 2, sy + TH / 2);
    ctx.lineTo(sx, sy + TH);
    ctx.lineTo(sx - TW / 2, sy + TH / 2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (h) {
      ctx.beginPath();
      ctx.moveTo(sx - TW / 2, sy + TH / 2);
      ctx.lineTo(sx - TW / 2, sy + TH / 2 - h);
      ctx.lineTo(sx, sy - h);
      ctx.lineTo(sx + TW / 2, sy + TH / 2 - h);
      ctx.lineTo(sx + TW / 2, sy + TH / 2);
      ctx.lineTo(sx, sy + TH);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(sx, sy - h);
      ctx.lineTo(sx + TW / 2, sy + TH / 2 - h);
      ctx.lineTo(sx, sy + TH - h);
      ctx.lineTo(sx - TW / 2, sy + TH / 2 - h);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
    return { sx: sx, sy: sy };
  }

  function isSolid(x, y) {
    if (!level || y < 0 || x < 0 || y >= level.h || x >= level.w) return false;
    const k = level.kind[y][x];
    return k === KIND.wall || k === KIND.building || k === KIND.pillar || k === KIND.grate || k === KIND.door;
  }

  function wallPalette(x, y) {
    const b = buildingAt(x, y);
    if (level && level.dlvl === 0) {
      if (b && b.label === "cathedral") return { top: "#7a808c", left: "#4a5060", right: "#2c303c", mortar: "#161820", courses: 3, wood: false };
      if (b && b.label === "healerSign") return { top: "#8a9a84", left: "#5a6a54", right: "#384438", mortar: "#243028", courses: 3, wood: true };
      if (b && b.label === "smithSign") return { top: "#b08a62", left: "#7a5a3a", right: "#4a3420", mortar: "#2a1c10", courses: 3, wood: true };
      if (b && b.label === "innSign") return { top: "#c48a6a", left: "#8a4a38", right: "#5c2c22", mortar: "#2a1410", courses: 3, wood: true };
      if (b && b.label === "herbalistSign") return { top: "#8a6a88", left: "#5c4460", right: "#3a2a40", mortar: "#221828", courses: 3, wood: true };
      return { top: "#c4a882", left: "#8a6a48", right: "#5c4630", mortar: "#3a2c1c", courses: 3, wood: true };
    }
    return { top: "#8a8490", left: "#524c5c", right: "#322e3a", mortar: "#1a1620", courses: 3, wood: false };
  }

  function drawWall(x, y, h) {
    const p = iso(x, y);
    const sx = p.x - cam.x + canvas.width / 2;
    const sy = p.y - cam.y + canvas.height / 2;
    const light = lit[y] ? lit[y][x] : 0;
    const k = light || 0.22;
    const pal = wallPalette(x, y);
    const topC = shadeHex(pal.top, k);
    const leftC = shadeHex(pal.left, k);
    const rightC = shadeHex(pal.right, k);
    const mortar = shadeHex(pal.mortar, k);
    const n = { x: sx, y: sy - h };
    const e = { x: sx + TW / 2, y: sy + TH / 2 - h };
    const spt = { x: sx, y: sy + TH - h };
    const w = { x: sx - TW / 2, y: sy + TH / 2 - h };
    const eg = { x: sx + TW / 2, y: sy + TH / 2 };
    const sg = { x: sx, y: sy + TH };
    const wg = { x: sx - TW / 2, y: sy + TH / 2 };
    if (!isSolid(x, y + 1)) {
      ctx.beginPath();
      ctx.moveTo(wg.x, wg.y);
      ctx.lineTo(sg.x, sg.y);
      ctx.lineTo(spt.x, spt.y);
      ctx.lineTo(w.x, w.y);
      ctx.closePath();
      ctx.fillStyle = leftC;
      ctx.fill();
      ctx.strokeStyle = mortar;
      ctx.lineWidth = pal.wood ? 0.9 : 0.7;
      for (let c = 1; c <= pal.courses; c += 1) {
        const t = c / (pal.courses + 1);
        ctx.beginPath();
        ctx.moveTo(wg.x, wg.y - h * t);
        ctx.lineTo(sg.x, sg.y - h * t);
        ctx.stroke();
      }
    }
    if (!isSolid(x + 1, y)) {
      ctx.beginPath();
      ctx.moveTo(eg.x, eg.y);
      ctx.lineTo(sg.x, sg.y);
      ctx.lineTo(spt.x, spt.y);
      ctx.lineTo(e.x, e.y);
      ctx.closePath();
      ctx.fillStyle = rightC;
      ctx.fill();
      ctx.strokeStyle = mortar;
      ctx.lineWidth = pal.wood ? 0.9 : 0.7;
      for (let c = 1; c <= pal.courses; c += 1) {
        const t = c / (pal.courses + 1);
        ctx.beginPath();
        ctx.moveTo(eg.x, eg.y - h * t);
        ctx.lineTo(sg.x, sg.y - h * t);
        ctx.stroke();
      }
    }
    ctx.beginPath();
    ctx.moveTo(n.x, n.y);
    ctx.lineTo(e.x, e.y);
    ctx.lineTo(spt.x, spt.y);
    ctx.lineTo(w.x, w.y);
    ctx.closePath();
    ctx.fillStyle = topC;
    ctx.fill();
    ctx.strokeStyle = mortar;
    ctx.lineWidth = 0.55;
    ctx.stroke();
  }

  function buildingAt(x, y) {
    if (!level || !level.buildings) return null;
    for (let i = 0; i < level.buildings.length; i += 1) {
      const b = level.buildings[i];
      if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return b;
    }
    return null;
  }

  function fillPoly(pts, color) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawWell() {
    const c = screenOf(19.5, 17.5);
    const wx = c.x;
    const wy = c.y + 4;
    ctx.beginPath();
    ctx.ellipse(wx, wy + 20, 24, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.fill();
    ctx.fillStyle = "#4a3c30";
    ctx.beginPath();
    ctx.moveTo(wx - 20, wy + 2);
    ctx.lineTo(wx + 20, wy + 2);
    ctx.lineTo(wx + 20, wy + 16);
    ctx.lineTo(wx - 20, wy + 16);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(wx, wy + 16, 20, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#5c4a3a";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(wx, wy + 2, 20, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#8a7a62";
    ctx.fill();
    ctx.strokeStyle = "#3a2c22";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(wx, wy + 3, 12, 5.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#163848";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(wx - 3, wy + 2, 4, 2, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(150,210,230,0.4)";
    ctx.fill();
    ctx.fillStyle = "#6a4a24";
    ctx.fillRect(wx - 16, wy - 26, 5, 28);
    ctx.fillRect(wx + 11, wy - 26, 5, 28);
    ctx.fillStyle = "#5c3a18";
    ctx.fillRect(wx - 18, wy - 29, 36, 5);
    fillPoly([
      { x: wx, y: wy - 46 },
      { x: wx + 22, y: wy - 27 },
      { x: wx - 22, y: wy - 27 }
    ], "#7a3030");
    fillPoly([
      { x: wx, y: wy - 46 },
      { x: wx + 22, y: wy - 27 },
      { x: wx, y: wy - 24 }
    ], "#5c2020");
    ctx.strokeStyle = "#c4b49a";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(wx, wy - 27);
    ctx.lineTo(wx, wy - 16);
    ctx.stroke();
    ctx.fillStyle = "#6a4a24";
    ctx.fillRect(wx - 4, wy - 16, 8, 8);
    ctx.strokeStyle = "#3a2410";
    ctx.strokeRect(wx - 4, wy - 16, 8, 8);
  }

  function isTownInside(x, y) {
    if (!level || y < 0 || x < 0 || y >= level.h || x >= level.w) return false;
    const k = level.kind[y][x];
    return k === KIND.grass || k === KIND.floor || k === KIND.door || k === KIND.stairsDown || k === KIND.stairsUp || k === KIND.building || k === KIND.pillar;
  }

  function drawFenceFace(g1, g2, t1, t2) {
    ctx.strokeStyle = "#3a2410";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(g1.x, g1.y);
    ctx.lineTo(t1.x, t1.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(g2.x, g2.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.stroke();
    ctx.strokeStyle = "#8a5a28";
    ctx.lineWidth = 1.9;
    for (let i = 0; i < 2; i += 1) {
      const t = 0.38 + i * 0.32;
      ctx.beginPath();
      ctx.moveTo(g1.x + (t1.x - g1.x) * t, g1.y + (t1.y - g1.y) * t);
      ctx.lineTo(g2.x + (t2.x - g2.x) * t, g2.y + (t2.y - g2.y) * t);
      ctx.stroke();
    }
  }

  function drawTownFence(x, y) {
    const p = iso(x, y);
    const sx = p.x - cam.x + canvas.width / 2;
    const sy = p.y - cam.y + canvas.height / 2;
    const h = 12;
    const n = { x: sx, y: sy - h };
    const e = { x: sx + TW / 2, y: sy + TH / 2 - h };
    const spt = { x: sx, y: sy + TH - h };
    const w = { x: sx - TW / 2, y: sy + TH / 2 - h };
    const ng = { x: sx, y: sy };
    const eg = { x: sx + TW / 2, y: sy + TH / 2 };
    const sg = { x: sx, y: sy + TH };
    const wg = { x: sx - TW / 2, y: sy + TH / 2 };
    if (isTownInside(x, y + 1)) drawFenceFace(wg, sg, w, spt);
    if (isTownInside(x + 1, y)) drawFenceFace(eg, sg, e, spt);
    if (isTownInside(x, y - 1)) drawFenceFace(ng, eg, n, e);
    if (isTownInside(x - 1, y)) drawFenceFace(ng, wg, n, w);
  }

  function drawTownThicket(x, y) {
    const s = screenOf(x, y);
    const sx = s.x;
    const sy = s.y + 8;
    const seed = (x * 9 + y * 17) & 7;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 10, 11, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(sx - 2, sy, 10 + seed % 3, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = seed % 2 ? "#1a3d24" : "#163820";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(sx + 4, sy - 3, 7, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#245830";
    ctx.fill();
  }

  function drawTownTree(tx, ty) {
    const s = screenOf(tx, ty);
    const sx = s.x;
    const sy = s.y;
    const seed = (tx * 13 + ty * 7) & 7;
    const tall = 34 + (seed % 4) * 5;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 18, 13 + (seed % 3), 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fill();
    ctx.fillStyle = "#5a3a22";
    ctx.beginPath();
    ctx.moveTo(sx - 4, sy + 16);
    ctx.lineTo(sx + 4, sy + 16);
    ctx.lineTo(sx + 2.5, sy + 16 - tall * 0.42);
    ctx.lineTo(sx - 2.5, sy + 16 - tall * 0.42);
    ctx.fill();
    ctx.fillStyle = "#3a2414";
    ctx.fillRect(sx - 1, sy + 16 - tall * 0.42, 2, tall * 0.2);
    if (seed % 2 === 0) {
      const layers = ["#1a3d24", "#246334", "#348a44"];
      for (let i = 0; i < 3; i += 1) {
        const top = sy + 16 - tall + i * 10;
        const ww = 12 + i * 6;
        fillPoly([
          { x: sx, y: top },
          { x: sx + ww, y: top + 18 },
          { x: sx - ww, y: top + 18 }
        ], layers[i]);
      }
    } else {
      ctx.beginPath();
      ctx.ellipse(sx, sy + 14 - tall * 0.52, 16, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#1f4a2c";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(sx - 7, sy + 10 - tall * 0.52, 9, 9, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#2d6a38";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(sx + 6, sy + 6 - tall * 0.52, 8, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#3a8a44";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(sx + 1, sy + 2 - tall * 0.52, 5, 4, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#4a9a54";
      ctx.fill();
    }
  }

  function drawGableRoof(b, wallH, rise, colA, colB) {
    const n = screenOf(b.x, b.y);
    const e = screenOf(b.x + b.w, b.y);
    const s = screenOf(b.x + b.w, b.y + b.h);
    const w = screenOf(b.x, b.y + b.h);
    n.y -= wallH;
    e.y -= wallH;
    s.y -= wallH;
    w.y -= wallH;
    let r1;
    let r2;
    if (b.w >= b.h) {
      r1 = { x: (n.x + e.x) / 2, y: (n.y + e.y) / 2 - rise };
      r2 = { x: (w.x + s.x) / 2, y: (w.y + s.y) / 2 - rise };
      fillPoly([n, w, r2, r1], colA);
      fillPoly([e, s, r2, r1], colB);
    } else {
      r1 = { x: (n.x + w.x) / 2, y: (n.y + w.y) / 2 - rise };
      r2 = { x: (e.x + s.x) / 2, y: (e.y + s.y) / 2 - rise };
      fillPoly([n, e, r2, r1], colA);
      fillPoly([w, s, r2, r1], colB);
    }
    ctx.beginPath();
    ctx.moveTo(r1.x, r1.y);
    ctx.lineTo(r2.x, r2.y);
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    return { r1: r1, r2: r2, n: n, e: e, s: s, w: w };
  }

  function drawTownRoof(b) {
    if (!b || b.label === "well") return;
    const cathedral = b.label === "cathedral";
      const wallH = cathedral ? 44 : 30;
      const rise = cathedral ? 26 : 14;
      let a = "#6a3030";
      let c = "#4a1818";
      if (b.label === "smithSign") { a = "#5c4a3a"; c = "#3a2c22"; }
      if (b.label === "healerSign") { a = "#3d5c48"; c = "#244030"; }
      if (b.label === "innSign") { a = "#8a3a28"; c = "#5c2018"; }
      if (b.label === "herbalistSign") { a = "#5c3d5c"; c = "#3a243a"; }
      if (cathedral) { a = "#4a4e58"; c = "#2e323c"; }
      const roof = drawGableRoof(b, wallH, rise, a, c);
      if (cathedral) {
        const sp = roof.r1;
        fillPoly([
          { x: sp.x, y: sp.y - 38 },
          { x: sp.x + 10, y: sp.y + 4 },
          { x: sp.x - 10, y: sp.y + 4 }
        ], "#3a3e48");
        fillPoly([
          { x: sp.x, y: sp.y - 38 },
          { x: sp.x + 10, y: sp.y + 4 },
          { x: sp.x, y: sp.y + 6 }
        ], "#2a2e38");
        ctx.fillStyle = "#c9a227";
        ctx.beginPath();
        ctx.moveTo(sp.x, sp.y - 48);
        ctx.lineTo(sp.x + 3, sp.y - 36);
        ctx.lineTo(sp.x - 3, sp.y - 36);
        ctx.fill();
        for (let x = b.x + 2; x < b.x + b.w - 1; x += 2) {
          const p = screenOf(x + 0.5, b.y + b.h - 0.15);
          ctx.fillStyle = "rgba(18, 36, 64, 0.88)";
          ctx.beginPath();
          ctx.moveTo(p.x - 5, p.y + 6);
          ctx.lineTo(p.x - 5, p.y + 6 - 14);
          ctx.quadraticCurveTo(p.x, p.y + 6 - 22, p.x + 5, p.y + 6 - 14);
          ctx.lineTo(p.x + 5, p.y + 6);
          ctx.fill();
        }
      }
      if (b.label === "smithSign") {
        const ch = { x: roof.r2.x - 8, y: roof.r2.y + 4 };
        ctx.fillStyle = "#3a2c22";
        ctx.fillRect(ch.x, ch.y - 16, 7, 16);
        ctx.fillStyle = "#5c4a3a";
        ctx.fillRect(ch.x - 1, ch.y - 20, 9, 5);
      }
      if (b.label === "healerSign") {
        const cx = (roof.r1.x + roof.r2.x) / 2;
        const cy = (roof.r1.y + roof.r2.y) / 2 - 8;
        ctx.fillStyle = "#e8dcc0";
        ctx.fillRect(cx - 1.5, cy - 8, 3, 12);
        ctx.fillRect(cx - 5, cy - 3, 10, 3);
      }
      const p = screenOf(b.x + b.w / 2, b.y + b.h / 2);
      ctx.font = "600 11px DM Sans, sans-serif";
      ctx.textAlign = "center";
    ctx.fillStyle = "#f5e6c8";
    ctx.fillText(t(b.label), p.x, p.y - (cathedral ? 78 : 48));
  }

  function drawDoor(x, y) {
    const p = iso(x, y);
    const sx = p.x - cam.x + canvas.width / 2;
    const sy = p.y - cam.y + canvas.height / 2;
    const light = lit[y] ? lit[y][x] : 0;
    const k = light || 0.22;
    const d = doorAt(x, y);
    const open = d && d.open;
    const h = 22;
    const frame = shadeHex("#6a5340", k);
    const wood = shadeHex("#8a5a28", k);
    const woodDark = shadeHex("#5c3a18", k);
    const band = shadeHex("#d4a017", k);
    ctx.fillStyle = frame;
    ctx.fillRect(sx - 14, sy + 8 - h, 4, h);
    ctx.fillRect(sx + 10, sy + 8 - h, 4, h);
    ctx.fillRect(sx - 14, sy + 8 - h - 3, 28, 4);
    if (open) {
      ctx.fillStyle = wood;
      ctx.beginPath();
      ctx.moveTo(sx + 12, sy + 8);
      ctx.lineTo(sx + 20, sy + 4);
      ctx.lineTo(sx + 20, sy + 4 - h);
      ctx.lineTo(sx + 12, sy + 8 - h);
      ctx.closePath();
      ctx.fill();
      return;
    }
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.moveTo(sx - 10, sy + 16);
    ctx.lineTo(sx + 10, sy + 16);
    ctx.lineTo(sx + 10, sy + 16 - h);
    ctx.lineTo(sx - 10, sy + 16 - h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = woodDark;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy + 16);
    ctx.lineTo(sx, sy + 16 - h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx - 10, sy + 8);
    ctx.lineTo(sx + 10, sy + 8);
    ctx.stroke();
    ctx.fillStyle = band;
    ctx.beginPath();
    ctx.arc(sx + 5, sy + 6, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGrate(x, y) {
    const p = iso(x, y);
    const sx = p.x - cam.x + canvas.width / 2;
    const sy = p.y - cam.y + canvas.height / 2;
    const light = lit[y] ? lit[y][x] : 0;
    const k = light || 0.22;
    const h = 24;
    const stone = shadeHex("#8a7358", k);
    const bar = shadeHex("#c4b49a", k);
    const dark = shadeHex("#1a120c", Math.min(k, 0.45));
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(sx, sy + 4);
    ctx.lineTo(sx + 18, sy + 16);
    ctx.lineTo(sx, sy + 28);
    ctx.lineTo(sx - 18, sy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = bar;
    ctx.lineWidth = 1.7;
    ctx.lineCap = "round";
    for (let i = -2; i <= 2; i += 1) {
      const bx = sx + i * 6;
      ctx.beginPath();
      ctx.moveTo(bx, sy + 18);
      ctx.lineTo(bx, sy + 18 - h);
      ctx.stroke();
    }
    ctx.fillStyle = stone;
    ctx.beginPath();
    ctx.moveTo(sx, sy + 2 - h);
    ctx.lineTo(sx + 16, sy + 12 - h);
    ctx.lineTo(sx, sy + 18 - h);
    ctx.lineTo(sx - 16, sy + 12 - h);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(sx - 16, sy + 16 - h, 5, h);
    ctx.fillRect(sx + 11, sy + 16 - h, 5, h);
  }

  function shadeHex(hex, k) {
    const n = parseInt(String(hex).slice(1), 16);
    if (isNaN(n)) return hex;
    const t = Math.max(0.08, Math.min(1, k));
    const r = Math.round(((n >> 16) & 255) * t);
    const g = Math.round(((n >> 8) & 255) * t);
    const b = Math.round((n & 255) * t);
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  function screenOf(x, y) {
    const p = iso(x, y);
    return { x: p.x - cam.x + canvas.width / 2, y: p.y - cam.y + canvas.height / 2 };
  }

  function diamondBand(sx, sy, t) {
    return { y: sy + t * TH, w: TW * (t < 0.5 ? t : 1 - t) };
  }

  function drawIsoSlab(sx, sy, tw, th, h, topC, leftC, rightC) {
    const n = { x: sx, y: sy - h };
    const e = { x: sx + tw / 2, y: sy + th / 2 - h };
    const spt = { x: sx, y: sy + th - h };
    const w = { x: sx - tw / 2, y: sy + th / 2 - h };
    const eg = { x: sx + tw / 2, y: sy + th / 2 };
    const sg = { x: sx, y: sy + th };
    const wg = { x: sx - tw / 2, y: sy + th / 2 };
    ctx.beginPath();
    ctx.moveTo(wg.x, wg.y);
    ctx.lineTo(sg.x, sg.y);
    ctx.lineTo(spt.x, spt.y);
    ctx.lineTo(w.x, w.y);
    ctx.closePath();
    ctx.fillStyle = leftC;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(eg.x, eg.y);
    ctx.lineTo(sg.x, sg.y);
    ctx.lineTo(spt.x, spt.y);
    ctx.lineTo(e.x, e.y);
    ctx.closePath();
    ctx.fillStyle = rightC;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(n.x, n.y);
    ctx.lineTo(e.x, e.y);
    ctx.lineTo(spt.x, spt.y);
    ctx.lineTo(w.x, w.y);
    ctx.closePath();
    ctx.fillStyle = topC;
    ctx.fill();
  }

  function drawStairs(x, y, down) {
    const s = screenOf(x, y);
    const sx = s.x;
    const sy = s.y;
    const light = lit[y] ? lit[y][x] : 0;
    const k = light || 0.24;
    const stone = shadeHex("#b89a72", k);
    const lip = shadeHex("#d4c4a4", k);
    const stepA = shadeHex("#e4d2b0", k);
    const stepB = shadeHex("#c4a888", k);
    const riseL = shadeHex("#6a5340", k);
    const riseR = shadeHex("#3f2e22", k);
    const pit = shadeHex("#0c0806", Math.min(k, 0.38));
    const rail = shadeHex("#8a7358", k);
    ctx.beginPath();
    ctx.ellipse(sx, sy + 18, 16, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fill();
    if (down) {
      ctx.beginPath();
      ctx.moveTo(sx, sy + 2);
      ctx.lineTo(sx + 28, sy + 16);
      ctx.lineTo(sx, sy + 30);
      ctx.lineTo(sx - 28, sy + 16);
      ctx.closePath();
      ctx.fillStyle = stone;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.lineTo(sx + 20, sy + 16);
      ctx.lineTo(sx, sy + 26);
      ctx.lineTo(sx - 20, sy + 16);
      ctx.closePath();
      ctx.fillStyle = pit;
      ctx.fill();
      const steps = 4;
      for (let i = 0; i < steps; i += 1) {
        const t0 = 0.22 + i * 0.14;
        const t1 = t0 + 0.09;
        const a = diamondBand(sx, sy, t0);
        const b = diamondBand(sx, sy, t1);
        const inset = 8 + i * 1.2;
        ctx.beginPath();
        ctx.moveTo(sx - Math.max(3, a.w - inset), a.y);
        ctx.lineTo(sx + Math.max(3, a.w - inset), a.y);
        ctx.lineTo(sx + Math.max(3, b.w - inset), b.y);
        ctx.lineTo(sx - Math.max(3, b.w - inset), b.y);
        ctx.closePath();
        ctx.fillStyle = i % 2 ? stepA : stepB;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(sx - Math.max(3, b.w - inset), b.y);
        ctx.lineTo(sx + Math.max(3, b.w - inset), b.y);
        ctx.lineTo(sx + Math.max(2, b.w - inset - 2), b.y + 3);
        ctx.lineTo(sx - Math.max(2, b.w - inset - 2), b.y + 3);
        ctx.closePath();
        ctx.fillStyle = riseL;
        ctx.fill();
      }
      ctx.strokeStyle = lip;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.lineTo(sx + 20, sy + 16);
      ctx.lineTo(sx, sy + 26);
      ctx.lineTo(sx - 20, sy + 16);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = rail;
      ctx.fillRect(sx - 22, sy + 8, 3, 10);
      ctx.fillRect(sx + 19, sy + 8, 3, 10);
    } else {
      const n = 4;
      for (let i = 0; i < n; i += 1) {
        const tw = 50 - i * 7;
        const th = 22 - i * 3;
        const h = 5 + i * 4.2;
        const cy = sy + 8 - i * 3.2;
        drawIsoSlab(
          sx,
          cy,
          tw,
          th,
          h,
          i % 2 ? stepA : lip,
          riseL,
          riseR
        );
      }
      ctx.fillStyle = rail;
      ctx.fillRect(sx - 18, sy - 6, 3, 16);
      ctx.fillRect(sx + 15, sy - 6, 3, 16);
      ctx.fillStyle = lip;
      ctx.fillRect(sx - 19, sy - 8, 5, 3);
      ctx.fillRect(sx + 14, sy - 8, 5, 3);
    }
  }

  function drawStairMark(px, py, cell, down) {
    const s = Math.max(5, cell * 1.55);
    const cx = px + cell * 0.5;
    const cy = py + cell * 0.5;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = down ? "#4a1414" : "#3a3010";
    ctx.strokeStyle = down ? "#fca5a5" : "#fde68a";
    ctx.lineWidth = Math.max(1, cell * 0.18);
    ctx.beginPath();
    ctx.rect(-s / 2, -s / 2, s, s);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = down ? "#fecaca" : "#fff1b8";
    ctx.lineWidth = Math.max(1.1, cell * 0.28);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const dir = down ? 1 : -1;
    for (let i = 0; i < 3; i += 1) {
      const y = dir * (-s * 0.28 + i * s * 0.26);
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, y);
      ctx.lineTo(0, y + dir * s * 0.2);
      ctx.lineTo(s * 0.3, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function eachStair(fn) {
    if (!level) return;
    for (let y = 0; y < level.h; y += 1) {
      for (let x = 0; x < level.w; x += 1) {
        const k = level.kind[y][x];
        if (k === KIND.stairsUp || k === KIND.stairsDown) fn(x, y, k === KIND.stairsDown);
      }
    }
  }

  function drawHeldWeapon(sx, sy, kind, face) {
    if (!kind || kind === "hand" || kind === "none") return;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(face || 1, 1);
    ctx.lineCap = "round";
    ctx.lineWidth = 1.8;
    if (kind === "bow") {
      ctx.strokeStyle = "#8a5a28";
      ctx.beginPath();
      ctx.arc(9, 8, 7, -1.15, 1.15);
      ctx.stroke();
      ctx.strokeStyle = "#e8dcc0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(9, 1.2);
      ctx.lineTo(9, 14.8);
      ctx.stroke();
    } else if (kind === "axe") {
      ctx.strokeStyle = "#8a5a28";
      ctx.beginPath();
      ctx.moveTo(5, 14);
      ctx.lineTo(12, 3);
      ctx.stroke();
      ctx.fillStyle = "#c4b49a";
      ctx.beginPath();
      ctx.moveTo(10, 1);
      ctx.lineTo(18, 5);
      ctx.lineTo(10, 8);
      ctx.closePath();
      ctx.fill();
    } else if (kind === "mace" || kind === "club") {
      ctx.strokeStyle = "#8a5a28";
      ctx.beginPath();
      ctx.moveTo(5, 14);
      ctx.lineTo(11, 4);
      ctx.stroke();
      ctx.fillStyle = "#6a4a24";
      ctx.beginPath();
      ctx.arc(12, 3, 3.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = "#d9d0c4";
      ctx.beginPath();
      ctx.moveTo(5, 13);
      ctx.lineTo(13, 2);
      ctx.stroke();
      ctx.fillStyle = "#c4b49a";
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(16, -1);
      ctx.lineTo(13, 5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPerson(sx, sy, opt) {
    const hurt = opt.hurt;
    const face = opt.face || 1;
    const y = sy + (opt.bob || 0);
    const skin = hurt ? "#ffffff" : (opt.skin || "#f2d2b6");
    const body = hurt ? "#fff5f5" : (opt.body || "#6a8a4a");
    const pants = hurt ? "#fecaca" : (opt.pants || "#3a4a30");
    ctx.beginPath();
    ctx.ellipse(sx, sy + 18, 8, 3.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.fill();
    ctx.save();
    ctx.translate(sx, y);
    ctx.scale(face, 1);
    ctx.fillStyle = pants;
    ctx.fillRect(-4.6, 13, 3.2, 6);
    ctx.fillRect(1.4, 13, 3.2, 6);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.lineTo(8.5, 15);
    ctx.lineTo(-8.5, 15);
    ctx.closePath();
    ctx.fill();
    if (opt.apron) {
      ctx.fillStyle = opt.apron;
      ctx.fillRect(-6, 10, 12, 6);
    }
    if (opt.belt) {
      ctx.fillStyle = opt.belt;
      ctx.fillRect(-6.5, 11, 13, 2);
    }
    ctx.beginPath();
    ctx.arc(0, 1.4, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    if (opt.helm) {
      ctx.fillStyle = opt.helm;
      ctx.beginPath();
      ctx.arc(0, 0.4, 5.5, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(-5.5, 0.2, 11, 2);
    }
    if (opt.hood) {
      ctx.fillStyle = opt.hood;
      ctx.beginPath();
      ctx.arc(0, 1, 6.1, Math.PI * 1.05, -0.05);
      ctx.fill();
    }
    if (opt.beard) {
      ctx.fillStyle = opt.beard;
      ctx.beginPath();
      ctx.ellipse(0, 5.2, 2.4, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (opt.shield) {
      ctx.save();
      ctx.translate(sx, y);
      ctx.scale(face, 1);
      ctx.beginPath();
      ctx.ellipse(-9, 12, 5.2, 6.6, -0.28, 0, Math.PI * 2);
      ctx.fillStyle = hurt ? "#fca5a5" : opt.shield;
      ctx.fill();
      ctx.strokeStyle = "#6a4a24";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
    drawHeldWeapon(sx, y, opt.weapon, face);
    if (opt.book) {
      ctx.fillStyle = "#6a3030";
      ctx.fillRect(sx + face * 6, y + 8, 7, 5);
      ctx.strokeStyle = "#c9a227";
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + face * 6, y + 8, 7, 5);
    }
    if (opt.staff) {
      ctx.strokeStyle = "#8a5a28";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx + face * 7, y + 16);
      ctx.lineTo(sx + face * 10, y - 4);
      ctx.stroke();
      ctx.fillStyle = opt.staff;
      ctx.beginPath();
      ctx.arc(sx + face * 10, y - 5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHeroFigure() {
    const s = screenOf(hero.px, hero.py);
    const wpn = weaponOf(hero);
    const kind = usingBow(hero) ? "bow" : (wpn.wkind || "sword");
    drawPerson(s.x, s.y, {
      hurt: hero.hurt > 0,
      face: hero.face || 1,
      bob: hero.moving ? Math.sin((hero.px + hero.py) * 14) * 1.3 : 0,
      body: hero.armor ? "#5c6a48" : "#6a8a4a",
      pants: "#3a4a30",
      belt: "#c9a227",
      helm: hero.helm ? "#c4b49a" : null,
      shield: hero.shield && !isTwoHand(hero.weapon) ? "#c4a05a" : null,
      weapon: kind === "hand" ? null : kind
    });
    if (hero.hurt > 0) {
      ctx.globalAlpha = Math.min(1, hero.hurt * 2.2);
      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(s.x - 12, s.y - 2);
      ctx.lineTo(s.x + 10, s.y + 16);
      ctx.moveTo(s.x + 11, s.y);
      ctx.lineTo(s.x - 8, s.y + 18);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s.x, s.y + 10, 16, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(225,29,72,0.55)";
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (hero.miss > 0) {
      const face = hero.face || 1;
      ctx.globalAlpha = Math.min(1, hero.miss * 3);
      ctx.strokeStyle = "#fff7d6";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(s.x + face * 14, s.y + 7, 13, face > 0 ? -1.1 : Math.PI - 1.1, face > 0 ? 1.1 : Math.PI + 1.1);
      ctx.stroke();
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(s.x + face * 4, s.y - 2);
      ctx.lineTo(s.x + face * 18, s.y + 16);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function drawNpcFigure(n) {
    const s = screenOf(n.x, n.y);
    const looks = {
      smith: { body: "#8a5a28", pants: "#3a2c22", apron: "#5c3a18", beard: "#c4b49a", weapon: "mace", face: 1 },
      healer: { body: "#3d6a4a", pants: "#244030", hood: "#2d5a3c", staff: "#e8dcc0", face: -1 },
      inn: { body: "#8a3a28", pants: "#3a2018", belt: "#c9a227", face: 1 },
      chronicler: { body: "#6a6458", pants: "#3a3830", hood: "#4a463c", book: true, beard: "#d9d0c4", face: -1 },
      herbalist: { body: "#5c3d6a", pants: "#3a243a", hood: "#4a2d58", staff: "#7dcea0", face: -1 }
    }[n.id] || { body: n.color || "#c4b49a", face: -1 };
    drawPerson(s.x, s.y, looks);
    ctx.font = "600 11px DM Sans, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f5e6c8";
    ctx.fillText(t(n.id + "Name"), s.x, s.y - 8);
    if (chebyshev(hero.x, hero.y, n.x, n.y) <= 2) {
      ctx.fillStyle = "#6ee7c5";
      ctx.fillText(t("talkHint"), s.x, s.y - 20);
    }
  }

  function drawMonster(m) {
    const s = screenOf(m.px, m.py);
    const sx = s.x;
    const sy = s.y;
    const light = lit[m.y] && lit[m.y][m.x];
    const col = light ? (m.hurt > 0 ? "#ffffff" : m.type.color) : "#2a2420";
    const id = m.type.id || "";
    ctx.beginPath();
    ctx.ellipse(sx, sy + 18, 8, 3.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.fill();
    ctx.fillStyle = col;
    if (id.indexOf("scavenger") >= 0) {
      ctx.beginPath();
      ctx.ellipse(sx, sy + 12, 11, 6, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(sx + 10, sy + 9, 5, 4, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(sx - 10, sy + 12);
      ctx.lineTo(sx - 16, sy + 8);
      ctx.lineTo(sx - 11, sy + 14);
      ctx.closePath();
      ctx.fill();
    } else if (m.type.ai === "zombie" || id.indexOf("ghoul") >= 0) {
      ctx.beginPath();
      ctx.moveTo(sx - 2, sy + 3);
      ctx.lineTo(sx + 11, sy + 18);
      ctx.lineTo(sx - 12, sy + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(sx + 6, sy + 8, 3, 11);
      ctx.beginPath();
      ctx.arc(sx - 1, sy + 2, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (id.indexOf("fiend") >= 0) {
      ctx.beginPath();
      ctx.moveTo(sx, sy + 4);
      ctx.lineTo(sx + 8, sy + 18);
      ctx.lineTo(sx - 8, sy + 18);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(sx - 4, sy + 2);
      ctx.lineTo(sx - 7, sy - 6);
      ctx.lineTo(sx - 1, sy + 1);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(sx + 4, sy + 2);
      ctx.lineTo(sx + 7, sy - 6);
      ctx.lineTo(sx + 1, sy + 1);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sx, sy + 1, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const small = id.indexOf("fallen") >= 0 || id.indexOf("carver") >= 0;
      const bw = small ? 7 : 9;
      ctx.fillRect(sx - 4, sy + 13, 2.5, small ? 5 : 6);
      ctx.fillRect(sx + 1.5, sy + 13, 2.5, small ? 5 : 6);
      ctx.beginPath();
      ctx.moveTo(sx, sy + 3);
      ctx.lineTo(sx + bw, sy + 16);
      ctx.lineTo(sx - bw, sy + 16);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sx, sy + 2, small ? 4.2 : 5, 0, Math.PI * 2);
      ctx.fill();
      if (light) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        if (id.indexOf("bow") >= 0) {
          ctx.arc(sx + 8, sy + 9, 6, -0.8, 0.8);
        } else if (id.indexOf("spear") >= 0) {
          ctx.moveTo(sx + 5, sy + 12);
          ctx.lineTo(sx + 13, sy - 2);
        } else {
          ctx.moveTo(sx + 6, sy + 10);
          ctx.lineTo(sx + 12, sy + 16);
        }
        ctx.stroke();
      }
    }
    if (target === m && light) {
      ctx.beginPath();
      ctx.ellipse(sx, sy + 18, 12, 5, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "#6ee7c5";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawChest(sx, sy, opened, k) {
    const wood = shadeHex("#8a5a28", k);
    const woodDark = shadeHex("#5c3a18", k);
    const lid = shadeHex("#c48a3a", k);
    const band = shadeHex("#d4a017", k);
    const inside = shadeHex("#1a1008", k);
    const yb = sy + 16;
    ctx.fillStyle = woodDark;
    ctx.fillRect(sx - 11, yb - 8, 22, 8);
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.moveTo(sx + 11, yb);
    ctx.lineTo(sx + 16, yb - 4);
    ctx.lineTo(sx + 16, yb - 12);
    ctx.lineTo(sx + 11, yb - 8);
    ctx.closePath();
    ctx.fill();
    if (opened) {
      ctx.fillStyle = inside;
      ctx.beginPath();
      ctx.moveTo(sx - 11, yb - 8);
      ctx.lineTo(sx + 11, yb - 8);
      ctx.lineTo(sx + 16, yb - 12);
      ctx.lineTo(sx - 6, yb - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = lid;
      ctx.beginPath();
      ctx.moveTo(sx - 7, yb - 12);
      ctx.lineTo(sx + 16, yb - 12);
      ctx.lineTo(sx + 14, yb - 21);
      ctx.lineTo(sx - 9, yb - 21);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = band;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(sx + 4, yb - 12);
      ctx.lineTo(sx + 3, yb - 21);
      ctx.stroke();
    } else {
      ctx.fillStyle = lid;
      ctx.beginPath();
      ctx.moveTo(sx - 11, yb - 8);
      ctx.lineTo(sx + 11, yb - 8);
      ctx.lineTo(sx + 16, yb - 12);
      ctx.lineTo(sx - 6, yb - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = band;
      ctx.fillRect(sx - 2, yb - 10, 4, 5);
      ctx.fillRect(sx - 10, yb - 7, 20, 1.4);
    }
  }

  function drawBarrel(sx, sy, smashed, k) {
    const wood = shadeHex("#6a3a18", k);
    const woodLite = shadeHex("#8a5a28", k);
    const hoop = shadeHex("#c4a070", k);
    const dark = shadeHex("#2a1810", k);
    if (smashed) {
      ctx.fillStyle = wood;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 16, 10, 3.6, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = woodLite;
      const staves = [-9, -4, 1, 6, 10];
      staves.forEach(function (dx, i) {
        ctx.save();
        ctx.translate(sx + dx, sy + 14);
        ctx.rotate((i - 2) * 0.32);
        ctx.fillRect(-1.4, -7, 2.8, 11);
        ctx.restore();
      });
      ctx.strokeStyle = hoop;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(sx + 2, sy + 17, 7, 2.4, 0.45, 0.15, 2.7);
      ctx.stroke();
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.ellipse(sx - 1, sy + 15, 3.5, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.moveTo(sx - 7, sy + 6);
    ctx.quadraticCurveTo(sx - 11, sy + 12, sx - 7, sy + 16);
    ctx.lineTo(sx + 7, sy + 16);
    ctx.quadraticCurveTo(sx + 11, sy + 12, sx + 7, sy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = woodLite;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 6, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 6, 4, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hoop;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 9, 8.2, 3.1, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(sx, sy + 14, 8.2, 3.1, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawGroundItem(sx, sy, it) {
    const id = spriteId(it);
    ctx.beginPath();
    ctx.ellipse(sx, sy + 16, 8, 3, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fill();
    if (id === "gold") {
      ctx.fillStyle = "#d4a017";
      ctx.beginPath();
      ctx.ellipse(sx - 4, sy + 10, 5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.ellipse(sx + 3, sy + 8, 5.5, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (id === "heal" || id === "mana") {
      ctx.fillStyle = "#c4b49a";
      ctx.fillRect(sx - 3, sy - 2, 6, 5);
      ctx.fillStyle = id === "heal" ? "#e11d48" : "#38bdf8";
      ctx.fillRect(sx - 4, sy + 3, 8, 10);
      ctx.fillStyle = "#d9d0c4";
      ctx.fillRect(sx - 2, sy - 4, 4, 3);
      return;
    }
    if (id === "short-bow") {
      ctx.strokeStyle = "#8a5a28";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx + 2, sy + 6, 10, -0.8, 0.8);
      ctx.stroke();
      ctx.strokeStyle = "#d9d0c4";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx - 2, sy - 2);
      ctx.lineTo(sx - 2, sy + 14);
      ctx.stroke();
      return;
    }
    if (id === "buckler" || id === "small-shield" || id === "large-shield") {
      ctx.fillStyle = "#8a5a28";
      ctx.beginPath();
      ctx.arc(sx, sy + 6, id === "buckler" ? 8 : 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#d4a017";
      ctx.beginPath();
      ctx.arc(sx, sy + 6, 3, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (id === "cap" || id === "skull-cap") {
      ctx.fillStyle = "#8a7358";
      ctx.beginPath();
      ctx.ellipse(sx, sy + 6, 9, 6, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(sx - 9, sy + 6, 18, 4);
      return;
    }
    if (id === "rags" || id === "cape" || id === "cloak") {
      ctx.fillStyle = id === "cloak" ? "#3d2a22" : "#6a5340";
      ctx.beginPath();
      ctx.moveTo(sx - 6, sy);
      ctx.lineTo(sx + 6, sy);
      ctx.lineTo(sx + 9, sy + 16);
      ctx.lineTo(sx - 9, sy + 16);
      ctx.closePath();
      ctx.fill();
      return;
    }
    ctx.fillStyle = "#6a4a24";
    ctx.fillRect(sx - 1.5, sy + 2, 3, 14);
    ctx.fillStyle = id === "club" || id === "mace" ? "#8a5a28" : "#d9d0c4";
    if (id === "club" || id === "mace") {
      ctx.beginPath();
      ctx.arc(sx, sy + 2, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === "small-axe") {
      ctx.fillStyle = "#c4b49a";
      ctx.beginPath();
      ctx.moveTo(sx + 1, sy);
      ctx.lineTo(sx + 10, sy + 4);
      ctx.lineTo(sx + 1, sy + 8);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(sx - 2, sy + 16);
      ctx.lineTo(sx + 2, sy + 16);
      ctx.lineTo(sx + 1, sy - 4);
      ctx.lineTo(sx - 1, sy - 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#d4a017";
      ctx.fillRect(sx - 5, sy + 14, 10, 2);
    }
  }

  function drawProp(o) {
    if (o.kind === "door") return;
    const s = screenOf(o.x, o.y);
    const sx = s.x;
    const sy = s.y;
    const light = lit[o.y] && lit[o.y][o.x];
    const k = light || 0.28;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 18, 9, 3.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fill();
    if (o.kind === "chest") drawChest(sx, sy, !!o.opened, k);
    else drawBarrel(sx, sy, !!o.opened, k);
  }

  function tileColor(k, x, y) {
    let c = "#1a120c";
    if (k === KIND.grass) {
      const n = (x * 3 + y * 7) % 4;
      c = n === 0 ? "#3a7a40" : n === 1 ? "#4a8c4c" : n === 2 ? "#2f6a38" : "#45824a";
    } else if (k === KIND.floor) {
      if (level && level.dlvl === 0) c = (x + y) % 2 ? "#c4ae86" : "#a89068";
      else {
        const n = (x * 5 + y * 11) % 3;
        c = n === 0 ? "#6e6864" : n === 1 ? "#5c5654" : "#7a726c";
      }
    }
    if (k === KIND.wall || k === KIND.building) c = level && level.dlvl === 0 ? "#6a5340" : "#4a4650";
    if (k === KIND.pillar) c = level && level.dlvl === 0 ? "#8a7358" : "#6a6470";
    if (k === KIND.dirt) c = level && level.dlvl === 0 ? "#163820" : "#241810";
    if (k === KIND.stairsUp) c = "#d4c48a";
    if (k === KIND.stairsDown) c = "#8a3030";
    if (k === KIND.door) c = "#6a5340";
    const light = lit[y] ? lit[y][x] : 0;
    if (!light) return shadeHex(c, 0.24);
    return shadeHex(c, light);
  }

  function drawGround(x, y, k) {
    drawDiamond(x, y, tileColor(k, x, y), 0);
    const light = lit[y] ? lit[y][x] : 0;
    if (!light) return;
    const p = iso(x, y);
    const sx = p.x - cam.x + canvas.width / 2;
    const sy = p.y - cam.y + canvas.height / 2;
    if (k === KIND.grass) {
      ctx.strokeStyle = shadeHex("#245830", light);
      ctx.lineWidth = 1;
      const n = 1 + ((x * 7 + y * 13) % 3);
      for (let i = 0; i < n; i += 1) {
        const ox = ((x * 5 + y * 3 + i * 11) % 13) - 6;
        const oy = ((x * 3 + y * 9 + i * 7) % 8);
        ctx.beginPath();
        ctx.moveTo(sx + ox, sy + 14 + oy);
        ctx.lineTo(sx + ox, sy + 8 + oy);
        ctx.stroke();
      }
      return;
    }
    if (k === KIND.floor && level && level.dlvl === 0) {
      ctx.fillStyle = shadeHex("#8a7358", light);
      const spots = [[-8, 12], [7, 11], [1, 19], [-3, 9], [10, 16]];
      for (let i = 0; i < spots.length; i += 1) {
        if ((x + y + i) % 2) continue;
        ctx.beginPath();
        ctx.ellipse(sx + spots[i][0], sy + spots[i][1], 2.2, 1.1, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    if (k === KIND.floor) {
      ctx.strokeStyle = shadeHex("#3a3638", light);
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(sx - TW / 2, sy + TH / 2);
      ctx.lineTo(sx + TW / 2, sy + TH / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, sy + TH);
      ctx.stroke();
    }
  }

  function strokeDiamond(x, y, color, width) {
    const p = iso(x, y);
    const sx = p.x - cam.x + canvas.width / 2;
    const sy = p.y - cam.y + canvas.height / 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + TW / 2, sy + TH / 2);
    ctx.lineTo(sx, sy + TH);
    ctx.lineTo(sx - TW / 2, sy + TH / 2);
    ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 1.5;
    ctx.stroke();
  }

  function mouseOnMini() {
    if (!miniMap) return false;
    const p = canvasPoint(mouse.x, mouse.y);
    return p.x >= miniMap.x0 && p.x <= miniMap.x0 + miniMap.size && p.y >= miniMap.y0 && p.y <= miniMap.y0 + miniMap.size;
  }

  function hoverTile() {
    if (mode !== "play" || !level || showMap || mouse.x < 0) return null;
    if (mouseOnMini()) return null;
    const isoT = screenToIso(mouse.x, mouse.y);
    const tx = Math.round(isoT.x);
    const ty = Math.round(isoT.y);
    if (ty < 0 || tx < 0 || ty >= level.h || tx >= level.w) return null;
    if (level.dlvl !== 0 && (!explored[ty] || !explored[ty][tx])) return null;
    return { x: tx, y: ty };
  }

  function hoverInfo(tx, ty) {
    const npc = npcAt(tx, ty);
    if (npc) return { name: t(npc.id + "Name"), kind: "npc", pointer: true };
    const mon = monsterAt(tx, ty);
    if (mon && lit[ty] && lit[ty][tx]) return { name: mon.type.name, kind: "mon", pointer: true };
    const drop = groundAt(tx, ty);
    if (drop && lit[ty] && lit[ty][tx]) return { name: labelOf(drop), kind: "drop", pointer: true, magical: isMagic(drop) };
    const obj = objectAt(tx, ty);
    if (obj && lit[ty] && lit[ty][tx]) return { name: t(obj.kind), kind: "obj", pointer: true };
    const k = level.kind[ty][tx];
    if (k === KIND.stairsDown) return { name: level.dlvl === 0 ? t("cathedral") : t("stairsDown"), kind: "stair", pointer: true };
    if (k === KIND.stairsUp) return { name: level.dlvl === 1 ? t("town") : t("stairsUp"), kind: "stair", pointer: true };
    if (k === KIND.door) return { name: t("door"), kind: "obj", pointer: true };
    if (k === KIND.grate) return { name: t("window"), kind: "block", pointer: false };
    if (GEN.walkable(k)) return { name: "", kind: "walk", pointer: false };
    return { name: "", kind: "block", pointer: false };
  }

  function drawHoverWorld() {
    if (path.length) {
      const last = path[path.length - 1];
      for (let i = 0; i < path.length && i < 14; i += 1) {
        ctx.globalAlpha = 0.18 + (i === path.length - 1 ? 0.16 : 0);
        drawDiamond(path[i].x, path[i].y, "#6ee7c5", 0);
      }
      ctx.globalAlpha = 1;
      if (last) strokeDiamond(last.x, last.y, "rgba(110,231,197,0.85)", 1.6);
    }
    const ht = hoverTile();
    if (!ht) return;
    const info = hoverInfo(ht.x, ht.y);
    ctx.globalAlpha = info.pointer ? 0.32 : 0.18;
    drawDiamond(ht.x, ht.y, info.kind === "block" ? "#7f1d1d" : info.pointer ? "#d4a017" : "#f5e6c8", 0);
    ctx.globalAlpha = 1;
    strokeDiamond(ht.x, ht.y, info.kind === "block" ? "#f87171" : info.pointer ? "#fbbf24" : "#e8dcc0", 1.6);
  }

  function drawHoverHud() {
    if (mode !== "play" || !level || showMap) {
      canvas.style.cursor = "crosshair";
      return;
    }
    const ht = hoverTile();
    if (!ht) {
      canvas.style.cursor = mouseOnMini() ? "pointer" : "crosshair";
      return;
    }
    const info = hoverInfo(ht.x, ht.y);
    canvas.style.cursor = info.pointer ? "pointer" : info.kind === "block" ? "not-allowed" : "crosshair";
    if (!info.name) return;
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / Math.max(1, rect.width);
    ctx.font = "700 " + Math.round(13 * scale) + "px DM Sans, sans-serif";
    ctx.textAlign = "center";
    const pad = Math.round(10 * scale);
    const w = ctx.measureText(info.name).width + pad * 2;
    const h = Math.round(22 * scale);
    const x0 = canvas.width / 2 - w / 2;
    const y0 = Math.round(8 * scale);
    ctx.fillStyle = "rgba(8,6,4,0.84)";
    ctx.fillRect(x0, y0, w, h);
    ctx.strokeStyle = "rgba(212,160,23,0.45)";
    ctx.lineWidth = Math.max(1, scale);
    ctx.strokeRect(x0, y0, w, h);
    ctx.fillStyle = info.magical ? "#8888ff" : info.kind === "mon" ? "#fca5a5" : info.kind === "npc" ? "#6ee7c5" : "#f5e6c8";
    ctx.fillText(info.name, canvas.width / 2, y0 + Math.round(16 * scale));
  }

  function render() {
    ctx.fillStyle = "#070605";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!level) return;
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);
    const hp = iso(hero.px, hero.py);
    cam.x = hp.x;
    cam.y = hp.y - 20;
    if (hero.shake > 0) {
      const mag = 3.5 * (hero.shake / 0.16);
      cam.x += (Math.random() * 2 - 1) * mag;
      cam.y += (Math.random() * 2 - 1) * mag * 0.6;
    }
    const order = [];
    for (let y = 0; y < level.h; y += 1) {
      for (let x = 0; x < level.w; x += 1) {
        if (!explored[y][x] && level.dlvl !== 0) continue;
        order.push({ x: x, y: y, s: x + y });
      }
    }
    order.sort(function (a, b) { return a.s - b.s; });
    const actors = [];
    function addActor(s, z, draw) {
      actors.push({ s: s, z: z, draw: draw });
    }
    objects.forEach(function (o) {
      if (!explored[o.y] || !explored[o.y][o.x]) return;
      addActor(o.x + o.y, 1, function () { drawProp(o); });
    });
    drops.forEach(function (d) {
      if (!explored[d.y] || !explored[d.y][d.x]) return;
      addActor(d.x + d.y, 0, function () {
        const p = screenOf(d.x, d.y);
        drawGroundItem(p.x, p.y, d);
        if (lit[d.y][d.x]) {
          ctx.fillStyle = isMagic(d) ? "#8888ff" : "#f5e6c8";
          ctx.font = "600 10px DM Sans, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(labelOf(d), p.x, p.y - 6);
        }
      });
    });
    monsters.forEach(function (m) {
      if (!explored[m.y] || !explored[m.y][m.x]) return;
      addActor(m.px + m.py, 2, function () { drawMonster(m); });
    });
    addActor(hero.px + hero.py, 3, drawHeroFigure);
    if (level.npcs) {
      level.npcs.forEach(function (n) {
        addActor(n.x + n.y, 3, function () { drawNpcFigure(n); });
      });
    }
    if (level.trees) {
      level.trees.forEach(function (pos) {
        addActor(pos[0] + pos[1], 4, function () { drawTownTree(pos[0], pos[1]); });
      });
    }
    if (level.dlvl === 0 && level.buildings) {
      level.buildings.forEach(function (b) {
        addActor(b.x + b.w - 1 + b.y + b.h - 1, 5, b.label === "well" ? drawWell : function () { drawTownRoof(b); });
      });
    }
    actors.sort(function (a, b) { return a.s - b.s || a.z - b.z; });
    let ai = 0;
    function flushActors(upto) {
      while (ai < actors.length && actors[ai].s <= upto) {
        actors[ai].draw();
        ai += 1;
      }
    }
    order.forEach(function (t) {
      const k = level.kind[t.y][t.x];
      if (k === KIND.dirt && level.dlvl !== 0) return;
      if (k === KIND.stairsUp || k === KIND.stairsDown || k === KIND.door) {
        drawGround(t.x, t.y, KIND.floor);
        return;
      }
      if (k === KIND.wall || k === KIND.building || k === KIND.pillar) {
        const b = buildingAt(t.x, t.y);
        if (b && b.label === "well") drawGround(t.x, t.y, KIND.floor);
        return;
      }
      if (k === KIND.grate) return;
      drawGround(t.x, t.y, k);
    });
    order.forEach(function (t) {
      flushActors(t.s - 1e-6);
      const k = level.kind[t.y][t.x];
      if (k === KIND.stairsUp || k === KIND.stairsDown) drawStairs(t.x, t.y, k === KIND.stairsDown);
      else if (k === KIND.wall || k === KIND.building || k === KIND.pillar) {
        const b = buildingAt(t.x, t.y);
        if (!(b && b.label === "well")) {
          const h = b && b.label === "cathedral" ? 44 : k === KIND.building ? 30 : k === KIND.pillar ? 26 : (level.dlvl === 0 ? 24 : 28);
          drawWall(t.x, t.y, h);
        }
      } else if (k === KIND.door) drawDoor(t.x, t.y);
      else if (k === KIND.grate) drawGrate(t.x, t.y);
      else if (level.dlvl === 0 && k === KIND.dirt) {
        drawTownThicket(t.x, t.y);
        drawTownFence(t.x, t.y);
      }
      flushActors(t.s);
    });
    flushActors(1e9);
    drawHoverWorld();
    const heroP = screenOf(hero.px, hero.py);
    const hsx = heroP.x;
    const hsy = heroP.y;
    if (level.dlvl !== 0) {
      const radius = T.lightRadius * TH * 1.15;
      const g = ctx.createRadialGradient(hsx, hsy + 10, 10, hsx, hsy + 10, radius);
      g.addColorStop(0, "rgba(255, 188, 92, 0.14)");
      g.addColorStop(0.4, "rgba(255, 140, 40, 0.04)");
      g.addColorStop(0.72, "rgba(0, 0, 0, 0.22)");
      g.addColorStop(1, "rgba(0, 0, 0, 0.58)");
      ctx.fillStyle = g;
      ctx.fillRect(hsx - radius, hsy - radius, radius * 2, radius * 2);
    }

    ctx.textAlign = "center";
    ctx.font = "600 13px DM Sans, sans-serif";
    monsters.forEach(function (m) {
      if (!inReach(m)) return;
      noteBestiary(m);
      const p = iso(m.px, m.py);
      const sx = p.x - cam.x + canvas.width / 2;
      const sy = p.y - cam.y + canvas.height / 2 - 28;
      const shown = displayOf(m.raw, hero.name);
      const prefix = displayPrefix(shown, m.typed);
      const left = Math.max(1, (m.lines ? m.lines.length : 1) - (m.lineIndex || 0));
      const badge = left > 1 ? String(left) : "";
      const pad = 8;
      const gap = 12;
      const textW = ctx.measureText(shown).width;
      const badgeW = badge ? ctx.measureText(badge).width : 0;
      const w = Math.min(canvas.width * 0.72, pad * 2 + textW + (badge ? gap + badgeW : 0));
      const x0 = sx - w / 2;
      ctx.fillStyle = "rgba(8,8,12,0.82)";
      ctx.fillRect(x0, sy - 13, w, 22);
      const textRight = w - pad - (badge ? gap + badgeW : 0);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0 + pad, sy - 13, Math.max(0, textRight - pad), 22);
      ctx.clip();
      ctx.textAlign = "left";
      ctx.fillStyle = "#9aa3b2";
      ctx.fillText(shown, x0 + pad, sy + 4);
      ctx.fillStyle = "#6ee7c5";
      ctx.fillText(prefix, x0 + pad, sy + 4);
      ctx.restore();
      if (badge) {
        ctx.fillStyle = "#fbbf24";
        ctx.textAlign = "right";
        ctx.fillText(badge, x0 + w - pad, sy + 4);
      }
      if (m.swap && m.swapLeft > 0) {
        const tot = m.swap * (dexOf(hero) / T.dexRef);
        ctx.fillStyle = "#7f1d1d";
        ctx.fillRect(x0, sy + 9, w, 3);
        ctx.fillStyle = "#f87171";
        ctx.fillRect(x0, sy + 9, w * Math.max(0, m.swapLeft / tot), 3);
      }
    });
    objects.forEach(function (o) {
      if (!inReachObj(o)) return;
      const p = iso(o.x, o.y);
      const sx = p.x - cam.x + canvas.width / 2;
      const sy = p.y - cam.y + canvas.height / 2 - 28;
      const shown = displayOf(o.raw, hero.name);
      const prefix = displayPrefix(shown, o.typed);
      const pad = 8;
      const textW = ctx.measureText(shown).width;
      const w = Math.min(canvas.width * 0.72, pad * 2 + textW);
      const x0 = sx - w / 2;
      ctx.fillStyle = "rgba(8,8,12,0.82)";
      ctx.fillRect(x0, sy - 13, w, 22);
      ctx.textAlign = "left";
      ctx.fillStyle = "#9aa3b2";
      ctx.fillText(shown, x0 + pad, sy + 4);
      ctx.fillStyle = "#6ee7c5";
      ctx.fillText(prefix, x0 + pad, sy + 4);
    });
    if (casting) {
      const shown = displayOf(spellGoal || t("simplify"), hero.name);
      const prefix = displayPrefix(shown, chant);
      const pad = 8;
      const textW = ctx.measureText(shown).width;
      const w = Math.min(canvas.width * 0.72, Math.max(120, pad * 2 + textW));
      ctx.fillStyle = "rgba(30,58,138,0.9)";
      ctx.fillRect(hsx - w / 2, hsy - 46, w, 22);
      ctx.textAlign = "left";
      ctx.fillStyle = "#93c5fd";
      ctx.fillText(shown, hsx - w / 2 + pad, hsy - 30);
      ctx.fillStyle = "#fff";
      ctx.fillText(prefix, hsx - w / 2 + pad, hsy - 30);
    }
    fx.forEach(function (f) {
      const p = iso(f.x, f.y);
      const sx = p.x - cam.x + canvas.width / 2;
      const sy = p.y - cam.y + canvas.height / 2 - (1 - f.life) * 24;
      ctx.globalAlpha = Math.max(0, f.life / 0.7);
      ctx.textAlign = "center";
      if (f.kind === "hurt") {
        ctx.font = "800 22px DM Sans, sans-serif";
        ctx.strokeStyle = "#3b0000";
        ctx.lineWidth = 4;
        ctx.strokeText("-" + f.text, sx, sy - 8);
        ctx.fillStyle = "#fecaca";
        ctx.fillText("-" + f.text, sx, sy - 8);
        ctx.font = "600 13px DM Sans, sans-serif";
      } else if (f.kind === "miss") {
        if (f.fromX != null && f.fromY != null) {
          const a = iso(f.fromX, f.fromY);
          const ax = a.x - cam.x + canvas.width / 2;
          const ay = a.y - cam.y + canvas.height / 2 + 6;
          ctx.strokeStyle = "#fde68a";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.quadraticCurveTo((ax + sx) / 2, Math.min(ay, sy) - 22, sx + 18, sy + 10);
          ctx.stroke();
        }
        ctx.save();
        ctx.translate(sx, sy - 12);
        ctx.rotate(-0.16);
        ctx.font = "800 20px Cinzel, DM Sans, sans-serif";
        ctx.strokeStyle = "#3a2a08";
        ctx.lineWidth = 4;
        ctx.strokeText(f.text, 0, 0);
        ctx.fillStyle = "#fff7d6";
        ctx.fillText(f.text, 0, 0);
        ctx.restore();
        ctx.font = "600 13px DM Sans, sans-serif";
      } else {
        ctx.fillStyle = "#fde68a";
        ctx.fillText(f.text, sx, sy);
      }
      if (f.kind === "spark") {
        ctx.fillStyle = "#6ee7c5";
        ctx.fillRect(sx, sy + 20, 3, 3);
      }
      ctx.globalAlpha = 1;
    });
    ctx.restore();
    drawMap();
    drawMiniMap();
    drawHoverHud();
  }

  function layoutMap() {
    if (!level) return null;
    const pad = Math.max(48, canvas.height * 0.08);
    const cell = Math.max(3, Math.min((canvas.width - pad * 2) / level.w, (canvas.height - pad * 2) / level.h));
    return {
      cell: cell,
      ox: (canvas.width - level.w * cell) / 2,
      oy: (canvas.height - level.h * cell) / 2
    };
  }

  function mapCellColor(x, y) {
    const k = level.kind[y][x];
    const litNow = lit[y] && lit[y][x];
    if (k === KIND.grass) return litNow ? "#3d7a44" : "#1a3a20";
    if (k === KIND.floor) return litNow ? (level.dlvl === 0 ? "#b89a72" : "#6a6460") : "#3a3028";
    if (k === KIND.wall || k === KIND.building || k === KIND.pillar) return level.dlvl === 0 ? "#c4b49a" : "#8a8490";
    if (k === KIND.dirt) return level.dlvl === 0 ? "#163820" : "#140f0c";
    if (k === KIND.stairsUp || k === KIND.stairsDown) return litNow ? "#8a7358" : "#3a3028";
    if (k === KIND.door) {
      const d = doorAt(x, y);
      return d && d.open ? "#8a7358" : "#c48a3a";
    }
    if (k === KIND.grate) return "#9aa3b2";
    return "#1a120c";
  }

  function drawMap() {
    if (!showMap || !level) return;
    const m = layoutMap();
    if (!m) return;
    ctx.fillStyle = "rgba(4, 4, 8, 0.84)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < level.h; y += 1) {
      for (let x = 0; x < level.w; x += 1) {
        if (level.dlvl !== 0 && (!explored[y] || !explored[y][x])) continue;
        ctx.fillStyle = mapCellColor(x, y);
        ctx.fillRect(m.ox + x * m.cell, m.oy + y * m.cell, m.cell, m.cell);
      }
    }
    objects.forEach(function (o) {
      if (o.kind === "door") return;
      if (level.dlvl !== 0 && (!explored[o.y] || !explored[o.y][o.x])) return;
      ctx.fillStyle = o.opened ? "#3a2a18" : o.kind === "chest" ? "#c48a3a" : "#6a3a18";
      ctx.fillRect(m.ox + o.x * m.cell, m.oy + o.y * m.cell, m.cell, m.cell);
    });
    drops.forEach(function (d) {
      if (level.dlvl !== 0 && (!explored[d.y] || !explored[d.y][d.x])) return;
      ctx.fillStyle = d.kind === "gold" ? "#d4a017" : d.kind === "heal" ? "#f87171" : d.kind === "mana" ? "#7dd3fc" : "#c4b49a";
      ctx.fillRect(m.ox + d.x * m.cell + m.cell * 0.2, m.oy + d.y * m.cell + m.cell * 0.2, m.cell * 0.6, m.cell * 0.6);
    });
    monsters.forEach(function (mon) {
      if (!explored[mon.y] || !explored[mon.y][mon.x]) return;
      ctx.fillStyle = mon.type.color;
      ctx.fillRect(m.ox + mon.x * m.cell, m.oy + mon.y * m.cell, m.cell, m.cell);
    });
    if (level.npcs) {
      level.npcs.forEach(function (n) {
        ctx.fillStyle = n.color || "#c4b49a";
        ctx.fillRect(m.ox + n.x * m.cell, m.oy + n.y * m.cell, m.cell, m.cell);
      });
    }
    eachStair(function (x, y, down) {
      if (level.dlvl !== 0 && (!explored[y] || !explored[y][x])) return;
      drawStairMark(m.ox + x * m.cell, m.oy + y * m.cell, m.cell, down);
    });
    ctx.fillStyle = "#6ee7c5";
    ctx.fillRect(m.ox + hero.x * m.cell, m.oy + hero.y * m.cell, m.cell, m.cell);
    ctx.fillStyle = "#f5e6c8";
    ctx.font = "700 16px DM Sans, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(t("map"), canvas.width / 2, Math.max(22, m.oy - 12));
  }

  function drawMiniMap() {
    miniMap = null;
    if (showMap || !level || !hero) return;
    if (mode === "title" || mode === "create" || mode === "dead") return;
    const range = 16;
    const span = range * 2 + 1;
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / Math.max(1, rect.width);
    const size = Math.round(Math.min(148, Math.max(112, rect.width * 0.16)) * scale);
    const cell = size / span;
    const x0 = canvas.width - size - Math.round(12 * scale);
    const y0 = Math.round(46 * scale);
    miniMap = { x0: x0, y0: y0, size: size, cell: cell, range: range };
    const ox = hero.x - range;
    const oy = hero.y - range;
    ctx.fillStyle = "rgba(8, 6, 4, 0.86)";
    ctx.fillRect(x0 - 5, y0 - 5, size + 10, size + 10);
    ctx.strokeStyle = "rgba(212, 160, 23, 0.5)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x0 - 5, y0 - 5, size + 10, size + 10);
    for (let j = 0; j < span; j += 1) {
      for (let i = 0; i < span; i += 1) {
        const x = ox + i;
        const y = oy + j;
        if (y < 0 || x < 0 || y >= level.h || x >= level.w) continue;
        if (level.dlvl !== 0 && (!explored[y] || !explored[y][x])) continue;
        ctx.fillStyle = mapCellColor(x, y);
        ctx.fillRect(x0 + i * cell, y0 + j * cell, cell + 0.4, cell + 0.4);
      }
    }
    function inMini(x, y) {
      return x >= ox && y >= oy && x < ox + span && y < oy + span;
    }
    objects.forEach(function (o) {
      if (o.kind === "door") return;
      if (!inMini(o.x, o.y)) return;
      if (level.dlvl !== 0 && (!explored[o.y] || !explored[o.y][o.x])) return;
      ctx.fillStyle = o.opened ? "#3a2a18" : o.kind === "chest" ? "#c48a3a" : "#6a3a18";
      ctx.fillRect(x0 + (o.x - ox) * cell, y0 + (o.y - oy) * cell, cell, cell);
    });
    drops.forEach(function (d) {
      if (!inMini(d.x, d.y)) return;
      if (level.dlvl !== 0 && (!explored[d.y] || !explored[d.y][d.x])) return;
      ctx.fillStyle = d.kind === "gold" ? "#d4a017" : d.kind === "heal" ? "#f87171" : d.kind === "mana" ? "#7dd3fc" : "#c4b49a";
      ctx.fillRect(x0 + (d.x - ox) * cell + cell * 0.2, y0 + (d.y - oy) * cell + cell * 0.2, cell * 0.6, cell * 0.6);
    });
    monsters.forEach(function (mon) {
      if (!inMini(mon.x, mon.y)) return;
      if (!explored[mon.y] || !explored[mon.y][mon.x]) return;
      ctx.fillStyle = mon.type.color;
      ctx.fillRect(x0 + (mon.x - ox) * cell, y0 + (mon.y - oy) * cell, cell, cell);
    });
    if (level.npcs) {
      level.npcs.forEach(function (n) {
        if (!inMini(n.x, n.y)) return;
        ctx.fillStyle = n.color || "#c4b49a";
        ctx.fillRect(x0 + (n.x - ox) * cell, y0 + (n.y - oy) * cell, cell, cell);
      });
    }
    eachStair(function (x, y, down) {
      if (!inMini(x, y)) return;
      if (level.dlvl !== 0 && (!explored[y] || !explored[y][x])) return;
      drawStairMark(x0 + (x - ox) * cell, y0 + (y - oy) * cell, cell, down);
    });
    ctx.fillStyle = "#6ee7c5";
    ctx.fillRect(x0 + range * cell, y0 + range * cell, Math.max(2, cell + 1), Math.max(2, cell + 1));
  }

  function refreshHud() {
    if (!hero) return;
    els.hud.hidden = mode !== "play" && mode !== "char" && mode !== "inv" && mode !== "book" && mode !== "bestiary" && mode !== "pause" && mode !== "talk";
    const theme = DATA.themes[hero.dlvl];
    els.place.textContent = hero.dlvl === 0 ? t("town") : t("floor", { n: hero.dlvl, theme: theme ? theme.name : "" });
    const need = xpNeed(hero.level);
    const pct = need ? Math.min(100, (hero.xp / need) * 100) : 0;
    els.xpBar.style.width = pct + "%";
    els.xp.setAttribute("aria-valuenow", String(hero.xp));
    els.xp.setAttribute("aria-valuemax", String(need));
    els.xpText.textContent = t("level") + " " + hero.level + "  " + hero.xp + " / " + need;
    els.gold.textContent = (hero.gold || 0) + " " + t("gold");
    setMute(muted);
    els.life.textContent = Math.max(0, Math.ceil(hero.life)) + "/" + hero.maxLife;
    els.mana.textContent = Math.max(0, Math.ceil(hero.mana)) + "/" + hero.maxMana;
    const lifePct = hero.maxLife ? Math.max(0, Math.min(100, (hero.life / hero.maxLife) * 100)) : 0;
    const manaPct = hero.maxMana ? Math.max(0, Math.min(100, (hero.mana / hero.maxMana) * 100)) : 0;
    if (els.lifeFill) els.lifeFill.style.height = lifePct + "%";
    if (els.manaFill) els.manaFill.style.height = manaPct + "%";
    if (els.lifeOrb) els.lifeOrb.classList.toggle("is-low", lifePct > 0 && lifePct <= 25);
    els.spell.textContent = t("simplify") + "  " + T.manaCostSimplify;
    els.spell.disabled = !!(hero && hero.dlvl === 0);
    els.spell.classList.toggle("is-off", !!(hero && hero.dlvl === 0));
    els.charBtn.textContent = hero.points > 0 ? t("character") + " +" + hero.points : t("character");
    els.charBtn.title = t("character") + " (C)";
    els.charBtn.classList.toggle("has-points", hero.points > 0);
    els.invBtn.textContent = t("inventory");
    els.invBtn.title = t("inventory") + " (I)";
    if (els.bookBtn) {
      els.bookBtn.textContent = t("spellbook");
      els.bookBtn.title = t("spellbook") + " (B)";
    }
    if (els.bestiaryBtn) {
      els.bestiaryBtn.textContent = t("bestiary");
      els.bestiaryBtn.title = t("bestiary") + " (L)";
    }
    els.mapBtn.textContent = t("map");
    els.mapBtn.title = t("map") + " (Tab)";
    els.mapBtn.setAttribute("aria-pressed", showMap ? "true" : "false");
    els.zoomIn.title = "Z";
    els.zoomOut.title = "Shift+Z";
    els.belt.innerHTML = "";
    hero.belt.forEach(function (item, i) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hell-slot";
      const kbd = document.createElement("kbd");
      kbd.textContent = String(i + 1);
      btn.appendChild(kbd);
      if (item) {
        const ico = document.createElement("span");
        ico.innerHTML = iconSvg(item.id);
        btn.appendChild(ico);
      }
      btn.addEventListener("click", function () { drink(i); });
      els.belt.appendChild(btn);
    });
    document.getElementById("btn-continue").textContent = t("continue");
    document.getElementById("btn-new").textContent = t("newHero");
    document.getElementById("btn-create").textContent = t("enterTown");
    document.getElementById("btn-create-back").textContent = t("back");
    document.getElementById("btn-char-close").setAttribute("aria-label", t("close"));
    document.getElementById("btn-inv-close").setAttribute("aria-label", t("close"));
    const bookClose = document.getElementById("btn-book-close");
    if (bookClose) bookClose.setAttribute("aria-label", t("close"));
    document.getElementById("btn-talk-close").textContent = t("leave");
    document.getElementById("btn-town").textContent = t("returnTown");
    const pauseTitle = document.getElementById("pause-title");
    const pauseLead = document.getElementById("pause-lead");
    if (pauseTitle) pauseTitle.textContent = t("paused");
    if (pauseLead) pauseLead.textContent = t("pauseLead");
    els.create.querySelector("h2").textContent = DATA.warrior.name;
    els.create.querySelector(".hell-card-lead").textContent = t("warriorLead");
    els.dead.querySelector("h2").textContent = t("died");
    els.dead.querySelector(".hell-card-lead").textContent = t("diedLead");
  }

  function statBlock(target, editable) {
    target.innerHTML = "";
    const rows = [
      ["str", hero ? strOf(hero) : DATA.warrior.str, DATA.warrior.maxStr],
      ["mag", hero ? magOf(hero) : DATA.warrior.mag, DATA.warrior.maxMag],
      ["dex", hero ? dexOf(hero) : DATA.warrior.dex, DATA.warrior.maxDex],
      ["vit", hero ? vitOf(hero) : DATA.warrior.vit, DATA.warrior.maxVit]
    ];
    const life = hero ? hero.maxLife : maxLife(newHero("Hero"));
    const mana = hero ? hero.maxMana : maxMana(newHero("Hero"));
    function add(label, value, key, max) {
      const dt = document.createElement("dt");
      dt.textContent = t(label);
      const dd = document.createElement("dd");
      dd.textContent = String(value);
      if (editable && key && hero.points > 0 && hero[key] < max) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hell-plus";
        btn.textContent = "+";
        btn.addEventListener("click", function () {
          if (hero.points <= 0 || hero[key] >= max) return;
          hero[key] += 1;
          hero.points -= 1;
          const oldMaxL = hero.maxLife;
          const oldMaxM = hero.maxMana;
          fillHero(hero);
          hero.life += hero.maxLife - oldMaxL;
          hero.mana += hero.maxMana - oldMaxM;
          save();
          refreshHud();
          openChar();
        });
        dd.appendChild(btn);
      }
      target.appendChild(dt);
      target.appendChild(dd);
    }
    add("life", life);
    add("mana", mana);
    rows.forEach(function (r) { add(r[0], r[1], r[0], r[2]); });
    if (hero) {
      add("damage", dmgRange(hero));
      add("armor", armorOf(hero));
    } else {
      add("damage", DATA.weapon.min + "-" + DATA.weapon.max);
      add("armor", DATA.shield.ac);
    }
  }

  function charRow(dl, label, value, opts) {
    opts = opts || {};
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = String(value);
    if (opts.gap) {
      dt.classList.add("is-gap");
      dd.classList.add("is-gap");
    }
    if (opts.gold) dd.classList.add("is-gold");
    if (opts.key && hero.points > 0 && hero[opts.key] < opts.max) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hell-plus";
      btn.textContent = "+";
      btn.addEventListener("click", function () {
        if (hero.points <= 0 || hero[opts.key] >= opts.max) return;
        hero[opts.key] += 1;
        hero.points -= 1;
        const oldMaxL = hero.maxLife;
        const oldMaxM = hero.maxMana;
        fillHero(hero);
        hero.life += hero.maxLife - oldMaxL;
        hero.mana += hero.maxMana - oldMaxM;
        save();
        refreshHud();
        openChar();
      });
      dd.appendChild(btn);
    }
    dl.appendChild(dt);
    dl.appendChild(dd);
  }

  function fillCharSheet() {
    els.charTitle.textContent = hero.name;
    if (els.charClass) els.charClass.textContent = DATA.warrior.name;
    els.charLeft.innerHTML = "";
    els.charRight.innerHTML = "";
    const w = DATA.warrior;
    charRow(els.charLeft, t("level"), hero.level);
    charRow(els.charLeft, t("xp"), hero.xp);
    charRow(els.charLeft, t("nextLevel"), xpNeed(hero.level));
    charRow(els.charLeft, t("gold"), hero.gold || 0, { gold: true });
    charRow(els.charLeft, t("str"), strOf(hero), { key: "str", max: w.maxStr, gap: true });
    charRow(els.charLeft, t("mag"), magOf(hero), { key: "mag", max: w.maxMag });
    charRow(els.charLeft, t("dex"), dexOf(hero), { key: "dex", max: w.maxDex });
    charRow(els.charLeft, t("vit"), vitOf(hero), { key: "vit", max: w.maxVit });
    charRow(els.charLeft, t("life"), Math.floor(hero.life) + "/" + hero.maxLife, { gap: true });
    charRow(els.charLeft, t("mana"), Math.floor(hero.mana) + "/" + hero.maxMana);
    charRow(els.charRight, t("armorClass"), armorOf(hero));
    charRow(els.charRight, t("toHit"), playerToHit(hero) + "%");
    charRow(els.charRight, t("damage"), dmgRange(hero));
    charRow(els.charRight, t("resMagic"), "0%", { gap: true });
    charRow(els.charRight, t("resFire"), "0%");
    charRow(els.charRight, t("resLight"), "0%");
    if (hero.points > 0) {
      els.charPoints.hidden = false;
      els.charPoints.textContent = t("points", { n: hero.points });
    } else els.charPoints.hidden = true;
  }

  function openChar() {
    if (!hero) return;
    showMap = false;
    mode = "char";
    showOverlay("char");
    fillCharSheet();
  }

  function fillBook() {
    if (els.bookTitle) els.bookTitle.textContent = t("spellbook");
    if (els.bookGrid) {
      els.bookGrid.innerHTML = "";
      const known = document.createElement("button");
      known.type = "button";
      known.className = "hell-book-slot is-on";
      known.innerHTML = '<svg class="hell-book-rune" viewBox="0 0 32 32" aria-hidden="true"><path fill="#93c5fd" d="M8 5h16v22H8z"/><path fill="#1e3a5f" d="M10 7h12v18H10z"/><path fill="#38bdf8" d="M13 11h6v2h-6zm0 4h6v2h-6zm0 4h4v2h-4z"/></svg>';
      known.title = t("simplify");
      els.bookGrid.appendChild(known);
      for (let i = 0; i < 5; i += 1) {
        const empty = document.createElement("div");
        empty.className = "hell-book-slot";
        empty.title = t("emptyPage");
        els.bookGrid.appendChild(empty);
      }
    }
    if (!els.bookInfo) return;
    const lvl = (hero.spells && hero.spells.simplify) || 1;
    const mana = (DATA.spells.simplify && DATA.spells.simplify.mana) || T.manaCostSimplify;
    els.bookInfo.innerHTML = "";
    const name = document.createElement("h3");
    name.textContent = t("simplify");
    els.bookInfo.appendChild(name);
    function row(label, value) {
      const p = document.createElement("p");
      p.className = "hell-book-stat";
      const k = document.createElement("span");
      k.textContent = label;
      const v = document.createElement("strong");
      v.textContent = String(value);
      p.appendChild(k);
      p.appendChild(v);
      els.bookInfo.appendChild(p);
    }
    row(t("spellLevel"), lvl);
    row(t("mana"), mana);
    row(t("damage"), t("spellNone"));
    row(t("spellType"), t("magicSchool"));
    row(t("spellCast"), t("simplify"));
    const help = document.createElement("p");
    help.className = "hell-book-help";
    help.textContent = t("simplifyHelp");
    els.bookInfo.appendChild(help);
  }

  function openBook() {
    if (!hero) return;
    showMap = false;
    mode = "book";
    showOverlay("book");
    fillBook();
  }

  function talkTypes() {
    const list = [];
    const seen = {};
    DATA.monsters.forEach(function (m) {
      const talk = m.talk || m.id;
      if (seen[talk]) return;
      seen[talk] = true;
      list.push(m);
    });
    return list;
  }

  function bestiaryName(type) {
    if ((type.talk || type.id) === "skel-bow") return "Skeleton Archer";
    return type.name;
  }

  function lineCount(talk) {
    const pack = (DATA.talks && DATA.talks[talk]) || {};
    let n = 0;
    Object.keys(pack).forEach(function (k) {
      if (Array.isArray(pack[k])) n += pack[k].length;
    });
    return n;
  }

  function revealedCount(talk, seen) {
    const pack = (DATA.talks && DATA.talks[talk]) || {};
    let n = 0;
    Object.keys(pack).forEach(function (k) {
      (pack[k] || []).forEach(function (line) {
        const key = norm(line, hero && hero.name);
        if (key && seen.indexOf(key) >= 0) n += 1;
      });
    });
    return n;
  }

  function fillBestiary() {
    if (els.bestiaryTitle) els.bestiaryTitle.textContent = t("bestiary");
    if (!els.bestiaryList || !els.bestiaryBody || !hero) return;
    els.bestiaryList.innerHTML = "";
    els.bestiaryBody.innerHTML = "";
    const log = hero.bestiary || {};
    const unlocked = talkTypes().filter(function (m) {
      return !!log[m.talk || m.id];
    });
    if (!unlocked.length) {
      const empty = document.createElement("p");
      empty.className = "hell-bestiary-empty";
      empty.textContent = t("bestiaryEmpty");
      els.bestiaryBody.appendChild(empty);
      return;
    }
    if (!bestiarySel || !log[bestiarySel]) bestiarySel = unlocked[0].talk || unlocked[0].id;
    unlocked.forEach(function (type) {
      const talk = type.talk || type.id;
      const entry = log[talk] || { seen: [] };
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hell-bestiary-entry" + (talk === bestiarySel ? " is-on" : "");
      const swatch = document.createElement("span");
      swatch.className = "hell-bestiary-swatch";
      swatch.style.background = type.color || "#888";
      const label = document.createElement("span");
      label.className = "hell-bestiary-label";
      label.textContent = bestiaryName(type);
      const count = document.createElement("span");
      count.className = "hell-bestiary-count";
      count.textContent = revealedCount(talk, entry.seen || []) + "/" + lineCount(talk);
      btn.appendChild(swatch);
      btn.appendChild(label);
      btn.appendChild(count);
      btn.addEventListener("click", function () {
        bestiarySel = talk;
        fillBestiary();
      });
      els.bestiaryList.appendChild(btn);
    });
    const type = unlocked.filter(function (m) { return (m.talk || m.id) === bestiarySel; })[0] || unlocked[0];
    const talk = type.talk || type.id;
    const pack = (DATA.talks && DATA.talks[talk]) || {};
    const seen = (log[talk] && log[talk].seen) || [];
    const title = document.createElement("h3");
    title.textContent = bestiaryName(type);
    els.bestiaryBody.appendChild(title);
    const floors = Object.keys(pack).map(Number).filter(function (n) { return n > 0; }).sort(function (a, b) { return a - b; });
    floors.forEach(function (floor) {
      const lines = pack[floor] || [];
      if (!lines.length) return;
      const theme = DATA.themes[floor];
      const head = document.createElement("h4");
      head.textContent = theme ? theme.name : t("floor", { n: floor, theme: "" });
      els.bestiaryBody.appendChild(head);
      const ol = document.createElement("ol");
      ol.className = "hell-bestiary-lines";
      lines.forEach(function (line) {
        const li = document.createElement("li");
        const key = norm(line, hero.name);
        if (key && seen.indexOf(key) >= 0) {
          li.textContent = displayOf(line, hero.name);
        } else {
          li.className = "is-unknown";
          li.textContent = "?";
        }
        ol.appendChild(li);
      });
      els.bestiaryBody.appendChild(ol);
    });
  }

  function openBestiary() {
    if (!hero) return;
    showMap = false;
    mode = "bestiary";
    showOverlay("bestiary");
    fillBestiary();
  }

  function hideTip() {
    if (els.tip) els.tip.hidden = true;
  }

  function moveTip(e) {
    if (!els.tip || els.tip.hidden) return;
    const pad = 12;
    let x = e.clientX + 14;
    let y = e.clientY + 16;
    const w = els.tip.offsetWidth || 120;
    const h = els.tip.offsetHeight || 40;
    if (x + w + pad > window.innerWidth) x = e.clientX - w - 10;
    if (y + h + pad > window.innerHeight) y = e.clientY - h - 10;
    els.tip.style.left = x + "px";
    els.tip.style.top = y + "px";
  }

  function showTip(it, e) {
    if (!els.tip || !it || drag) return;
    els.tip.innerHTML = "";
    const name = document.createElement("strong");
    name.textContent = labelOf(it);
    if (isMagic(it) && it.identified) name.className = "is-magic";
    els.tip.appendChild(name);
    const stats = itemStats(it);
    if (stats) {
      const s = document.createElement("span");
      s.className = "hell-tip-s";
      s.textContent = stats;
      els.tip.appendChild(s);
    }
    const rs = reqEl(it, "str");
    const rd = reqEl(it, "dex");
    if (rs) els.tip.appendChild(rs);
    if (rd) els.tip.appendChild(rd);
    els.tip.hidden = false;
    moveTip(e);
  }

  function bindTip(el, it) {
    el.addEventListener("pointerenter", function (e) { showTip(it, e); });
    el.addEventListener("pointermove", function (e) { moveTip(e); });
    el.addEventListener("pointerleave", hideTip);
  }

  function fillGearSlot(parent, slot, item, interactive) {
    const ghost = !item && slot === "shield" && hero && isTwoHand(hero.weapon);
    const shown = item || (ghost ? hero.weapon : null);
    const box = document.createElement("div");
    box.className = "hell-equip-slot" + (item ? "" : ghost ? " is-ghost" : " is-empty") + (isMagic(item) ? " is-magic" : "");
    box.dataset.slot = slot;
    const k = document.createElement("span");
    k.className = "hell-equip-k";
    k.textContent = slotLabel(slot);
    box.appendChild(k);
    if (shown) {
      const ico = iconEl(shown);
      if (ghost) ico.classList.add("is-ghost");
      box.appendChild(ico);
      bindTip(box, shown);
      if (interactive) bindDrag(box, { from: "slot", slot: ghost ? "weapon" : slot, it: shown });
    }
    parent.appendChild(box);
  }

  function fillGear(parent, interactive) {
    if (!parent) return;
    parent.innerHTML = "";
    parent.className = "hell-doll";
    parent.insertAdjacentHTML("afterbegin",
      '<svg class="hell-doll-figure" viewBox="0 0 80 120" aria-hidden="true">' +
      '<ellipse cx="40" cy="16" rx="11" ry="13" fill="#3a2814" stroke="#8a6a28" stroke-width="1.2"/>' +
      '<path d="M29 18h22" stroke="#c9a227" stroke-width="1.1"/>' +
      '<path fill="#2a1c10" stroke="#8a6a28" stroke-width="1.1" d="M27 32l13-3 13 3 3 32-16 8-16-8z"/>' +
      '<path fill="#24180e" stroke="#6a4a20" stroke-width="1" d="M29 66l-3 42h9l4-40z"/>' +
      '<path fill="#24180e" stroke="#6a4a20" stroke-width="1" d="M43 68l3 40h9l-3-42z"/>' +
      '<path fill="#2a1c10" d="M28 34L14 58l7 3 12-22z"/>' +
      '<path fill="#2a1c10" d="M52 34l14 24-7 3-12-22z"/>' +
      "</svg>");
    fillGearSlot(parent, "helm", hero && hero.helm, interactive);
    fillGearSlot(parent, "amulet", hero && hero.amulet, interactive);
    fillGearSlot(parent, "weapon", hero && hero.weapon, interactive);
    fillGearSlot(parent, "armor", hero && hero.armor, interactive);
    fillGearSlot(parent, "shield", hero && hero.shield, interactive);
    fillGearSlot(parent, "ring1", hero && hero.ring1, interactive);
    fillGearSlot(parent, "ring2", hero && hero.ring2, interactive);
  }
  function syncHeroVitals() {
    const oldL = hero.maxLife;
    const oldM = hero.maxMana;
    fillHero(hero);
    if (hero.maxLife > oldL) hero.life += hero.maxLife - oldL;
    if (hero.maxMana > oldM) hero.mana += hero.maxMana - oldM;
  }

  function snapshotGear() {
    return {
      inv: hero.inv.slice(),
      weapon: hero.weapon,
      shield: hero.shield,
      helm: hero.helm,
      armor: hero.armor,
      ring1: hero.ring1,
      ring2: hero.ring2,
      amulet: hero.amulet,
      pos: hero.inv.map(function (it) { return { it: it, gx: it.gx, gy: it.gy }; })
    };
  }

  function restoreGear(s) {
    hero.inv = s.inv;
    hero.weapon = s.weapon;
    hero.shield = s.shield;
    hero.helm = s.helm;
    hero.armor = s.armor;
    hero.ring1 = s.ring1;
    hero.ring2 = s.ring2;
    hero.amulet = s.amulet;
    s.pos.forEach(function (p) {
      p.it.gx = p.gx;
      p.it.gy = p.gy;
    });
  }

  function tryEquip(it, slot, src) {
    if (!slotMatches(it, slot)) return false;
    if (!canWear(it)) {
      toast(t("needStr"));
      return false;
    }
    const snap = snapshotGear();
    if (src.from === "inv") takeFromInv(it);
    else if (src.slot && src.slot !== slot) hero[src.slot] = null;
    const displaced = [];
    if (hero[slot] && hero[slot] !== it) displaced.push(hero[slot]);
    if (slot === "weapon" && isTwoHand(it) && hero.shield) {
      displaced.push(hero.shield);
      hero.shield = null;
    }
    if (slot === "shield" && isTwoHand(hero.weapon)) {
      displaced.push(hero.weapon);
      hero.weapon = null;
    }
    hero[slot] = it;
    for (let i = 0; i < displaced.length; i += 1) {
      if (!putInInv(displaced[i])) {
        restoreGear(snap);
        toast(t("full"));
        return false;
      }
    }
    syncHeroVitals();
    sfx.equip();
    return true;
  }

  function placeIgnore(it, src, extra) {
    const skip = [];
    if (src.from === "inv") skip.push(it);
    if (extra) extra.forEach(function (x) { skip.push(x); });
    if (!skip.length) return null;
    return skip.length === 1 ? skip[0] : skip;
  }

  function seatInBag(it, gx, gy, src) {
    if (src.from === "slot") {
      hero[src.slot] = null;
      syncHeroVitals();
    }
    if (hero.inv.indexOf(it) < 0) hero.inv.push(it);
    it.gx = gx;
    it.gy = gy;
  }

  function tryPlace(it, gx, gy, src) {
    const snap = snapshotGear();
    const ignore = placeIgnore(it, src);
    const others = overlappingAt(it, gx, gy, ignore);
    if (others.length === 1 && canPlaceIn(hero.inv, it, gx, gy, placeIgnore(it, src, others))) {
      seatInBag(it, gx, gy, src);
      takeFromInv(others[0]);
      return { grabbed: others[0] };
    }
    let nx = gx;
    let ny = gy;
    if (!canPlace(it, nx, ny, ignore)) {
      const near = nearestPlace(it, nx, ny, ignore);
      if (near) {
        nx = near.gx;
        ny = near.gy;
      } else if (src.from === "inv" || src.from === "held") {
        return false;
      } else {
        const spot = findSpace(it);
        if (!spot) {
          restoreGear(snap);
          toast(t("full"));
          return false;
        }
        nx = spot.gx;
        ny = spot.gy;
      }
    }
    seatInBag(it, nx, ny, src);
    return true;
  }

  function drinkInv(it) {
    applyPotion(it.kind);
    takeFromInv(it);
    save();
    openInv();
    refreshHud();
  }

  function boardMetrics() {
    const board = els.invGrid;
    const r = board.getBoundingClientRect();
    const gap = 2;
    const pad = 5;
    const cell = (r.width - pad * 2 - gap * 9) / 10;
    return { cell: cell, gap: gap, pad: pad, left: r.left + pad, top: r.top + pad, right: r.right - pad, bottom: r.bottom - pad };
  }

  function overBag(cx, cy) {
    if (!els.invGrid || !drag) return false;
    const m = boardMetrics();
    const left = cx - drag.offX;
    const top = cy - drag.offY;
    const slack = m.cell * 0.45;
    return left < m.right + slack && left + drag.w > m.left - slack && top < m.bottom + slack && top + drag.h > m.top - slack;
  }
  function cellAtPoint(cx, cy) {
    if (!els.invGrid || !drag || !overBag(cx, cy)) return null;
    const m = boardMetrics();
    const s = sizeOf(drag.it);
    const stride = m.cell + m.gap;
    let gx = Math.round((cx - drag.offX - m.left) / stride);
    let gy = Math.round((cy - drag.offY - m.top) / stride);
    gx = Math.max(0, Math.min(invW() - s.w, gx));
    gy = Math.max(0, Math.min(invH() - s.h, gy));
    return { gx: gx, gy: gy };
  }
  function bagPreview(gx, gy) {
    const ignore = placeIgnore(drag.it, drag);
    const others = overlappingAt(drag.it, gx, gy, ignore);
    if (others.length === 1 && canPlaceIn(hero.inv, drag.it, gx, gy, placeIgnore(drag.it, drag, others))) {
      return { gx: gx, gy: gy, ok: true };
    }
    if (canPlace(drag.it, gx, gy, ignore)) return { gx: gx, gy: gy, ok: true };
    const near = nearestPlace(drag.it, gx, gy, ignore);
    if (near) return { gx: near.gx, gy: near.gy, ok: true };
    return { gx: gx, gy: gy, ok: false };
  }

  function slotAtPoint(cx, cy) {
    const n = document.elementFromPoint(cx, cy);
    if (!n || !n.closest) return null;
    const box = n.closest("[data-slot]");
    return box && els.invEq.contains(box) ? box.dataset.slot : null;
  }

  function bindDrag(el, src) {
    el.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      if (drag && drag.hold) {
        e.preventDefault();
        return;
      }
      hideTip();
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const s = sizeOf(src.it);
      const m = els.invGrid ? boardMetrics() : null;
      const w = m && m.cell > 0 ? s.w * m.cell + (s.w - 1) * m.gap : r.width;
      const h = m && m.cell > 0 ? s.h * m.cell + (s.h - 1) * m.gap : r.height;
      drag = {
        it: src.it,
        from: src.from,
        slot: src.slot,
        el: el,
        offX: r.width ? (e.clientX - r.left) * (w / r.width) : w / 2,
        offY: r.height ? (e.clientY - r.top) * (h / r.height) : h / 2,
        w: w,
        h: h,
        moved: false,
        x: e.clientX,
        y: e.clientY
      };
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
  }

  function clearDropPaint() {
    document.querySelectorAll(".is-drop, .is-bad").forEach(function (n) {
      n.classList.remove("is-drop");
      n.classList.remove("is-bad");
    });
  }

  function paintDrop(cx, cy) {
    clearDropPaint();
    const cell = cellAtPoint(cx, cy);
    if (cell) {
      const preview = bagPreview(cell.gx, cell.gy);
      const s = sizeOf(drag.it);
      for (let y = 0; y < s.h; y += 1) {
        for (let x = 0; x < s.w; x += 1) {
          const n = els.invGrid.querySelector('[data-gx="' + (preview.gx + x) + '"][data-gy="' + (preview.gy + y) + '"]');
          if (n) n.classList.add(preview.ok ? "is-drop" : "is-bad");
        }
      }
      return;
    }
    const slot = slotAtPoint(cx, cy);
    if (slot) {
      const box = els.invEq.querySelector('[data-slot="' + slot + '"]');
      const ok = slotMatches(drag.it, slot);
      if (box) box.classList.add(ok ? "is-drop" : "is-bad");
      if (ok && slot === "weapon" && isTwoHand(drag.it)) {
        const sh = els.invEq.querySelector('[data-slot="shield"]');
        if (sh) sh.classList.add("is-drop");
      }
    }
  }

  function moveDrag(e) {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && dx * dx + dy * dy < 25) return;
    drag.moved = true;
    const g = els.drag;
    if (g && g.parentNode !== document.body) document.body.appendChild(g);
    if (g) {
      g.hidden = false;
      g.style.width = drag.w + "px";
      g.style.height = drag.h + "px";
      g.style.left = (e.clientX - drag.offX) + "px";
      g.style.top = (e.clientY - drag.offY) + "px";
      g.innerHTML = iconSvg(spriteId(drag.it));
    }
    drag.el.classList.add("is-dragging");
    paintDrop(e.clientX, e.clientY);
  }

  function beginHold(it, e) {
    const s = sizeOf(it);
    const m = els.invGrid ? boardMetrics() : null;
    const w = m && m.cell > 0 ? s.w * m.cell + (s.w - 1) * m.gap : 36;
    const h = m && m.cell > 0 ? s.h * m.cell + (s.h - 1) * m.gap : 36;
    drag = {
      it: it,
      from: "held",
      slot: null,
      el: els.drag,
      offX: w / 2,
      offY: h / 2,
      w: w,
      h: h,
      moved: true,
      hold: true,
      x: e.clientX,
      y: e.clientY
    };
    const g = els.drag;
    if (g && g.parentNode !== document.body) document.body.appendChild(g);
    if (g) {
      g.hidden = false;
      g.style.width = w + "px";
      g.style.height = h + "px";
      g.style.left = (e.clientX - w / 2) + "px";
      g.style.top = (e.clientY - h / 2) + "px";
      g.innerHTML = iconSvg(spriteId(it));
    }
  }

  function endDrag(e) {
    if (!drag) return;
    const src = drag;
    const moved = src.moved;
    const holding = src.hold || src.from === "held";
    if (src.el && src.el.classList) src.el.classList.remove("is-dragging");
    clearDropPaint();
    if (!moved && !holding) {
      hideDragGhost();
      drag = null;
      if (src.from === "inv" && (src.it.kind === "heal" || src.it.kind === "mana")) drinkInv(src.it);
      return;
    }
    const cell = cellAtPoint(e.clientX, e.clientY);
    const slot = cell ? null : slotAtPoint(e.clientX, e.clientY);
    drag = null;
    hideDragGhost();
    let ok = false;
    if (cell) ok = tryPlace(src.it, cell.gx, cell.gy, src);
    else if (slot) ok = tryEquip(src.it, slot, src);
    const grabbed = ok && ok.grabbed;
    if (!ok && holding) {
      if (mode === "inv") openInv();
      beginHold(src.it, e);
      return;
    }
    if (ok) {
      save();
      refreshHud();
    }
    if (mode === "inv") openInv();
    if (grabbed) beginHold(grabbed, e);
  }

  function openInv() {
    if (!hero) return;
    showMap = false;
    mode = "inv";
    showOverlay("inv");
    els.invTitle.textContent = t("inventory");
    els.invGold.textContent = t("gold") + "  " + (hero.gold || 0);
    fillGear(els.invEq, true);
    els.invGrid.innerHTML = "";
    if (els.invItems) els.invItems.innerHTML = "";
    for (let y = 0; y < invH(); y += 1) {
      for (let x = 0; x < invW(); x += 1) {
        const cell = document.createElement("div");
        cell.className = "hell-inv-cell";
        cell.dataset.gx = String(x);
        cell.dataset.gy = String(y);
        els.invGrid.appendChild(cell);
      }
    }
    hero.inv.forEach(function (it) {
      if (!it) return;
      const s = sizeOf(it);
      const tile = document.createElement("div");
      tile.className = "hell-inv-item" + (isMagic(it) ? " is-magic" : "");
      tile.style.gridColumn = ((it.gx || 0) + 1) + " / span " + s.w;
      tile.style.gridRow = ((it.gy || 0) + 1) + " / span " + s.h;
      tile.appendChild(iconEl(it));
      bindTip(tile, it);
      bindDrag(tile, { from: "inv", it: it });
      (els.invItems || els.invGrid).appendChild(tile);
    });
  }

  function applyStaticUi() {
    refreshHud();
    statBlock(els.createStats, false);
    if (els.createKit) {
      els.createKit.innerHTML = "";
      [DATA.weapon.name, DATA.shield.name, "2× " + t("healPot")].forEach(function (label) {
        const li = document.createElement("li");
        li.textContent = label;
        els.createKit.appendChild(li);
      });
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(640, Math.floor(rect.width * dpr));
    canvas.height = Math.max(360, Math.floor(rect.height * dpr));
    zoom = zoomSteps()[nearestZoomIndex()];
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
    last = ts;
    if (walkCool > 0) walkCool -= dt;
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) els.toast.hidden = true;
    }
    if (mode === "play" && level) {
      if (hold) {
        if (showMap) clickWorld(mouse.x, mouse.y);
        else {
          const isoT = screenToIso(mouse.x, mouse.y);
          path = pathTo(Math.round(isoT.x), Math.round(isoT.y));
          hero.moving = path.length > 0;
        }
      }
      stepWalk(dt);
      stepMonsters(dt);
      if (hero.hurt > 0) hero.hurt -= dt;
      if (hero.miss > 0) hero.miss -= dt;
      if (hero.shake > 0) hero.shake -= dt;
      fx = fx.filter(function (f) {
        f.life -= dt;
        return f.life > 0;
      });
    }
    render();
    window.requestAnimationFrame(loop);
  }

  canvas.addEventListener("mousedown", function (e) {
    unlockAudio();
    if (e.button === 0) {
      hold = true;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      clickWorld(e.clientX, e.clientY);
    }
  });
  window.addEventListener("mouseup", function () { hold = false; });
  canvas.addEventListener("mousemove", function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  canvas.addEventListener("mouseleave", function () {
    mouse.x = -1;
    mouse.y = -1;
  });
  canvas.addEventListener("contextmenu", function (e) {
    e.preventDefault();
    unlockAudio();
    readySpell();
  });
  window.addEventListener("keydown", function (e) {
    unlockAudio();
    onKey(e);
  });
  window.addEventListener("blur", function () {
    if (mode === "play") hold = false;
  });
  window.addEventListener("pointermove", function (e) {
    if (drag) moveDrag(e);
  });
  window.addEventListener("pointerup", function (e) {
    if (drag) endDrag(e);
  });
  window.addEventListener("pointercancel", function (e) {
    if (drag && drag.hold) return;
    if (drag) endDrag(e);
  });
  window.addEventListener("resize", resize);
  window.addEventListener("rjca:langchange", applyStaticUi);

  document.getElementById("btn-new").addEventListener("click", function () {
    unlockAudio();
    showOverlay("create");
    statBlock(els.createStats, false);
    els.name.focus();
  });
  document.getElementById("btn-create-back").addEventListener("click", function () {
    showOverlay("title");
  });
  document.getElementById("btn-create").addEventListener("click", function () {
    unlockAudio();
    hero = newHero(els.name.value);
    enterLevel(0);
  });
  document.getElementById("btn-continue").addEventListener("click", function () {
    unlockAudio();
    hero = loadSave();
    if (!hero) return;
    if (hero.dlvl > 0) {
      const px = hero.x;
      const py = hero.y;
      enterLevel(hero.dlvl, "up", hero.seed);
      if (py >= 0 && px >= 0 && py < level.h && px < level.w && tileWalkable(px, py, true)) {
        hero.moving = false;
        path = [];
        setTile(px, py);
        hero.px = px;
        hero.py = py;
      }
    } else enterLevel(0, { x: hero.x, y: hero.y });
  });
  els.mute.addEventListener("click", function () {
    unlockAudio();
    setMute(!muted);
  });
  els.zoomOut.addEventListener("click", function () { cycleZoom(1); });
  els.zoomIn.addEventListener("click", function () { cycleZoom(-1); });
  els.mapBtn.addEventListener("click", toggleMap);
  els.charBtn.addEventListener("click", openChar);
  els.invBtn.addEventListener("click", openInv);
  if (els.bookBtn) els.bookBtn.addEventListener("click", openBook);
  if (els.bestiaryBtn) els.bestiaryBtn.addEventListener("click", openBestiary);
  const btnBookClose = document.getElementById("btn-book-close");
  if (btnBookClose) btnBookClose.addEventListener("click", function () {
    mode = "play";
    showOverlay(null);
    refreshHud();
  });
  const btnBestiaryClose = document.getElementById("btn-bestiary-close");
  if (btnBestiaryClose) btnBestiaryClose.addEventListener("click", function () {
    mode = "play";
    showOverlay(null);
    refreshHud();
  });
  els.spell.addEventListener("click", readySpell);
  document.getElementById("btn-char-close").addEventListener("click", function () {
    mode = "play";
    showOverlay(null);
    refreshHud();
  });
  document.getElementById("btn-inv-close").addEventListener("click", function () {
    if (!parkHeld()) return;
    mode = "play";
    showOverlay(null);
    refreshHud();
  });
  document.getElementById("btn-talk-close").addEventListener("click", function () {
    mode = "play";
    shopView = "menu";
    if (els.talkBody) els.talkBody.hidden = false;
    showOverlay(null);
    refreshHud();
  });
  document.getElementById("btn-town").addEventListener("click", function () {
    fillHero(hero);
    hero.life = hero.maxLife;
    hero.mana = hero.maxMana;
    enterLevel(0, { x: hero.townX, y: hero.townY });
  });

  const saved = loadSave();
  document.getElementById("btn-continue").hidden = !saved;
  const params = new URLSearchParams(window.location.search);
  const qLvl = Number(params.get("dlvl") || 0);
  const qSeed = params.get("seed");
  resize();
  applyStaticUi();
  setMute(muted);
  window.requestAnimationFrame(function (ts) {
    last = ts;
    window.requestAnimationFrame(loop);
  });
  if (qLvl >= 1 && qLvl <= 2) {
    hero = saved || newHero("Hero");
    hero.seed = qSeed ? (Number(qSeed) >>> 0) : hero.seed;
    enterLevel(qLvl, "up", hero.seed);
  }
})();
