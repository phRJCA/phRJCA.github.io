/* Ported and modified from DevilutionX (Sustainable Use License 1.0). */
window.LANGUAGE_HELL_DATA = {
  tuning: {
    hpMul: 3,
    damageScale: 1,
    walkSpeed: 5.2,
    lightRadius: 10,
    monsterDivisor: 30,
    // Seconds between monster attacks; tuned so a 20 WPM typist survives floor 1
    // on the starting potions (Diablo's 1.2s outpaces one hit per typed line).
    meleeCooldown: 3,
    // Diablo Warrior hit recovery (Jarulf / DevilutionX StartPlrHit): 0.30s when dam >= clvl
    hitRecovery: 0.3,
    manaCostSimplify: 6,
    dexRef: 15,
    stairMinDist: 28,
    spawnSight: 15,
    maxDlvl: 3,
    dropChance: 0.4,
    goldShare: 0.75,
    invW: 10,
    invH: 4
  },
  warrior: {
    id: "warrior",
    name: "Warrior",
    str: 30,
    mag: 10,
    dex: 20,
    vit: 25,
    maxStr: 250,
    maxMag: 50,
    maxDex: 60,
    maxVit: 100,
    adjLife: 18,
    adjMana: -1,
    lvlLife: 2,
    lvlMana: 1,
    chrLife: 2,
    chrMana: 1,
    potLife: 2,
    potMana: 1
  },
  weapon: {
    id: "short-sword",
    name: "Short Sword",
    kind: "sword",
    hands: 1,
    min: 2,
    max: 6,
    reqStr: 18,
    reqDex: 0,
    minLvl: 1,
    dur: 24,
    gw: 1,
    gh: 3
  },
  shield: {
    id: "buckler",
    name: "Buckler",
    ac: 1,
    reqStr: 0,
    minLvl: 1,
    dur: 16,
    gw: 2,
    gh: 2
  },
  shields: [
    { id: "buckler", name: "Buckler", ac: 1, reqStr: 0, minLvl: 1, dur: 16, gw: 2, gh: 2 },
    { id: "small-shield", name: "Small Shield", ac: 3, reqStr: 18, minLvl: 1, dur: 32, gw: 2, gh: 3 },
    { id: "large-shield", name: "Large Shield", ac: 5, reqStr: 36, minLvl: 2, dur: 40, gw: 2, gh: 3 }
  ],
  helms: [
    { id: "cap", name: "Cap", ac: 1, reqStr: 0, minLvl: 1, dur: 15, gw: 2, gh: 2 },
    { id: "skull-cap", name: "Skull Cap", ac: 2, reqStr: 0, minLvl: 2, dur: 20, gw: 2, gh: 2 }
  ],
  armors: [
    { id: "rags", name: "Rags", ac: 2, reqStr: 0, minLvl: 1, dur: 6, gw: 2, gh: 3 },
    { id: "cape", name: "Cape", ac: 3, reqStr: 0, minLvl: 1, dur: 12, gw: 2, gh: 3 },
    { id: "cloak", name: "Cloak", ac: 4, reqStr: 0, minLvl: 2, dur: 18, gw: 2, gh: 3 }
  ],
  rings: [
    { id: "ring", name: "Ring", minLvl: 1, gw: 1, gh: 1 }
  ],
  amulets: [
    { id: "amulet", name: "Amulet", minLvl: 1, gw: 1, gh: 1 }
  ],
  weapons: [
    { id: "dagger", name: "Dagger", kind: "sword", hands: 1, min: 1, max: 4, reqStr: 0, reqDex: 0, minLvl: 1, dur: 16, gw: 1, gh: 3 },
    { id: "club", name: "Club", kind: "mace", hands: 1, min: 1, max: 6, reqStr: 0, reqDex: 0, minLvl: 1, dur: 20, gw: 1, gh: 3 },
    { id: "short-sword", name: "Short Sword", kind: "sword", hands: 1, min: 2, max: 6, reqStr: 18, reqDex: 0, minLvl: 1, dur: 24, gw: 1, gh: 3 },
    { id: "sabre", name: "Sabre", kind: "sword", hands: 1, min: 1, max: 8, reqStr: 17, reqDex: 0, minLvl: 1, dur: 24, gw: 1, gh: 3 },
    { id: "short-bow", name: "Short Bow", kind: "bow", hands: 2, min: 1, max: 4, reqStr: 0, reqDex: 0, minLvl: 1, weight: 2, dur: 30, gw: 2, gh: 3 },
    { id: "small-axe", name: "Small Axe", kind: "axe", hands: 2, min: 2, max: 10, reqStr: 0, reqDex: 0, minLvl: 2, dur: 24, gw: 2, gh: 3 },
    { id: "mace", name: "Mace", kind: "mace", hands: 1, min: 1, max: 8, reqStr: 16, reqDex: 0, minLvl: 2, dur: 32, gw: 1, gh: 3 },
    { id: "falchion", name: "Falchion", kind: "sword", hands: 1, min: 4, max: 8, reqStr: 30, reqDex: 0, minLvl: 2, dur: 28, gw: 1, gh: 3 }
  ],
  /* Vanilla Diablo affixes from DevilutionX itemdat. t: W weapon, B bow, S shield, A armor/helm. */
  prefixes: [
    { name: "Tin", min: 3, t: "WBM", ok: 0, dbl: 1, tohit: [-10, -6], add: [0, 0], mul: -3 },
    { name: "Brass", min: 1, t: "WBM", ok: 0, dbl: 1, tohit: [-5, -1], add: [0, 0], mul: -2 },
    { name: "Bronze", min: 1, t: "WBM", ok: 1, dbl: 1, tohit: [1, 5], add: [100, 500], mul: 2 },
    { name: "Iron", min: 4, t: "WBM", ok: 1, dbl: 1, tohit: [6, 10], add: [600, 1000], mul: 3 },
    { name: "Steel", min: 6, t: "WBM", ok: 1, dbl: 1, tohit: [11, 15], add: [1100, 1500], mul: 5 },
    { name: "Silver", min: 9, t: "WBM", ok: 1, dbl: 1, goe: "g", tohit: [16, 20], add: [1600, 2000], mul: 7 },
    { name: "Gold", min: 12, t: "WBM", ok: 1, dbl: 1, goe: "g", tohit: [21, 30], add: [2100, 3000], mul: 9 },
    { name: "Platinum", min: 16, t: "WB", ok: 1, dbl: 1, goe: "g", tohit: [31, 40], add: [3100, 4000], mul: 11 },
    { name: "Mithril", min: 20, t: "WB", ok: 1, dbl: 1, goe: "g", tohit: [41, 60], add: [4100, 6000], mul: 13 },
    { name: "Meteoric", min: 23, t: "WB", ok: 1, dbl: 1, tohit: [61, 80], add: [6100, 10000], mul: 15 },
    { name: "Weird", min: 35, t: "WB", ok: 1, dbl: 1, tohit: [81, 100], add: [10100, 14000], mul: 17 },
    { name: "Strange", min: 60, t: "WB", ok: 1, dbl: 1, tohit: [101, 150], add: [14100, 20000], mul: 20 },
    { name: "Useless", min: 5, t: "WB", ok: 0, dbl: 1, damp: [-100, -100], add: [0, 0], mul: -8 },
    { name: "Bent", min: 3, t: "WB", ok: 0, dbl: 1, damp: [-75, -50], add: [0, 0], mul: -4 },
    { name: "Weak", min: 1, t: "WB", ok: 0, dbl: 1, damp: [-45, -25], add: [0, 0], mul: -3 },
    { name: "Jagged", min: 4, t: "WB", ok: 1, dbl: 1, damp: [20, 35], add: [250, 450], mul: 3 },
    { name: "Deadly", min: 6, t: "WB", ok: 1, dbl: 1, damp: [36, 50], add: [500, 700], mul: 4 },
    { name: "Heavy", min: 9, t: "WB", ok: 1, dbl: 1, damp: [51, 65], add: [750, 950], mul: 5 },
    { name: "Vicious", min: 12, t: "WB", ok: 1, dbl: 1, goe: "e", damp: [66, 80], add: [1000, 1450], mul: 8 },
    { name: "Brutal", min: 16, t: "WB", ok: 1, dbl: 1, damp: [81, 95], add: [1500, 1950], mul: 10 },
    { name: "Massive", min: 20, t: "WB", ok: 1, dbl: 1, damp: [96, 110], add: [2000, 2450], mul: 13 },
    { name: "Savage", min: 23, t: "WB", ok: 1, dbl: 1, damp: [111, 125], add: [2500, 3000], mul: 15 },
    { name: "Ruthless", min: 35, t: "WB", ok: 1, dbl: 1, damp: [126, 150], add: [10100, 15000], mul: 17 },
    { name: "Merciless", min: 60, t: "WB", ok: 1, dbl: 1, damp: [151, 175], add: [15000, 20000], mul: 20 },
    { name: "Clumsy", min: 5, t: "WB", ok: 0, dbl: 1, both: [-75, -50], add: [0, 0], mul: -7 },
    { name: "Dull", min: 1, t: "WB", ok: 0, dbl: 1, both: [-45, -25], add: [0, 0], mul: -5 },
    { name: "Sharp", min: 1, t: "WB", ok: 0, dbl: 1, both: [20, 35], add: [350, 950], mul: 5 },
    { name: "Fine", min: 6, t: "WB", ok: 1, dbl: 1, both: [36, 50], add: [1100, 1700], mul: 7 },
    { name: "Warrior's", min: 10, t: "WB", ok: 1, dbl: 1, both: [51, 65], add: [1850, 2450], mul: 13 },
    { name: "Soldier's", min: 15, t: "W", ok: 1, dbl: 1, both: [66, 80], add: [2600, 3950], mul: 17 },
    { name: "Lord's", min: 19, t: "W", ok: 1, dbl: 1, both: [81, 95], add: [4100, 5950], mul: 21 },
    { name: "Knight's", min: 23, t: "W", ok: 1, dbl: 1, both: [96, 110], add: [6100, 8450], mul: 26 },
    { name: "Master's", min: 28, t: "W", ok: 1, dbl: 1, both: [111, 125], add: [8600, 13000], mul: 30 },
    { name: "Champion's", min: 40, t: "W", ok: 1, dbl: 1, both: [126, 150], add: [15200, 24000], mul: 33 },
    { name: "King's", min: 28, t: "W", ok: 1, dbl: 1, both: [151, 175], add: [24100, 35000], mul: 38 },
    { name: "Vulnerable", min: 3, t: "AS", ok: 0, dbl: 1, acp: [-100, -51], add: [0, 0], mul: -3 },
    { name: "Rusted", min: 1, t: "AS", ok: 0, dbl: 1, acp: [-50, -25], add: [0, 0], mul: -2 },
    { name: "Fine", min: 1, t: "AS", ok: 1, dbl: 1, acp: [20, 30], add: [20, 100], mul: 2 },
    { name: "Strong", min: 3, t: "AS", ok: 1, dbl: 1, acp: [31, 40], add: [120, 200], mul: 3 },
    { name: "Grand", min: 6, t: "AS", ok: 1, dbl: 1, acp: [41, 55], add: [220, 300], mul: 5 },
    { name: "Valiant", min: 10, t: "AS", ok: 1, dbl: 1, acp: [56, 70], add: [320, 400], mul: 7 },
    { name: "Glorious", min: 14, t: "AS", ok: 1, dbl: 1, goe: "g", acp: [71, 90], add: [420, 600], mul: 9 },
    { name: "Blessed", min: 19, t: "AS", ok: 1, dbl: 1, goe: "g", acp: [91, 110], add: [620, 800], mul: 11 },
    { name: "Saintly", min: 24, t: "AS", ok: 1, dbl: 1, goe: "g", acp: [111, 130], add: [820, 1200], mul: 13 },
    { name: "Awesome", min: 28, t: "AS", ok: 1, dbl: 1, goe: "g", acp: [131, 150], add: [1220, 2000], mul: 15 },
    { name: "Holy", min: 35, t: "AS", ok: 1, dbl: 1, goe: "g", acp: [151, 170], add: [5200, 6000], mul: 17 },
    { name: "Godly", min: 60, t: "AS", ok: 1, dbl: 1, goe: "g", acp: [171, 200], add: [6200, 7000], mul: 20 }
  ],
  suffixes: [
    { name: "quality", min: 2, t: "WB", ok: 1, dam: [1, 2], add: [100, 200], mul: 2 },
    { name: "maiming", min: 7, t: "WB", ok: 1, dam: [3, 5], add: [1300, 1500], mul: 3 },
    { name: "slaying", min: 15, t: "W", ok: 1, dam: [6, 8], add: [2600, 3000], mul: 5 },
    { name: "gore", min: 25, t: "W", ok: 1, dam: [9, 12], add: [4100, 5000], mul: 8 },
    { name: "carnage", min: 35, t: "W", ok: 1, dam: [13, 16], add: [5100, 10000], mul: 10 },
    { name: "slaughter", min: 60, t: "W", ok: 1, dam: [17, 20], add: [10100, 15000], mul: 13 },
    { name: "pain", min: 4, t: "ASM", ok: 0, goe: "e", gethit: [2, 4], add: [0, 0], mul: -4 },
    { name: "tears", min: 2, t: "ASM", ok: 0, goe: "e", gethit: [1, 1], add: [0, 0], mul: -2 },
    { name: "health", min: 2, t: "ASM", ok: 1, goe: "g", gethit: [-1, -1], add: [200, 200], mul: 2 },
    { name: "protection", min: 6, t: "AS", ok: 1, goe: "g", gethit: [-2, -2], add: [400, 800], mul: 4 },
    { name: "absorption", min: 12, t: "AS", ok: 1, goe: "g", gethit: [-3, -3], add: [1001, 2500], mul: 10 },
    { name: "deflection", min: 20, t: "A", ok: 1, goe: "g", gethit: [-4, -4], add: [2500, 6500], mul: 15 },
    { name: "osmosis", min: 50, t: "A", ok: 1, goe: "g", gethit: [-6, -5], add: [7500, 10000], mul: 20 },
    { name: "frailty", min: 3, t: "WASBM", ok: 0, goe: "e", str: [-10, -6], add: [0, 0], mul: -3 },
    { name: "weakness", min: 1, t: "WASBM", ok: 0, goe: "e", str: [-5, -1], add: [0, 0], mul: -2 },
    { name: "strength", min: 1, t: "WASBM", ok: 1, str: [1, 5], add: [200, 1000], mul: 2 },
    { name: "might", min: 5, t: "WASBM", ok: 1, str: [6, 10], add: [1200, 2000], mul: 3 },
    { name: "power", min: 11, t: "WASBM", ok: 1, str: [11, 15], add: [2200, 3000], mul: 4 },
    { name: "giants", min: 17, t: "WABM", ok: 1, str: [16, 20], add: [3200, 5000], mul: 7 },
    { name: "titans", min: 23, t: "WM", ok: 1, str: [21, 30], add: [5200, 10000], mul: 10 },
    { name: "paralysis", min: 3, t: "WASBM", ok: 0, goe: "e", dex: [-10, -6], add: [0, 0], mul: -3 },
    { name: "atrophy", min: 1, t: "WASBM", ok: 0, goe: "e", dex: [-5, -1], add: [0, 0], mul: -2 },
    { name: "dexterity", min: 1, t: "WASBM", ok: 1, dex: [1, 5], add: [200, 1000], mul: 2 },
    { name: "skill", min: 5, t: "WASBM", ok: 1, dex: [6, 10], add: [1200, 2000], mul: 3 },
    { name: "accuracy", min: 11, t: "WASBM", ok: 1, dex: [11, 15], add: [2200, 3000], mul: 4 },
    { name: "precision", min: 17, t: "WABM", ok: 1, dex: [16, 20], add: [3200, 5000], mul: 7 },
    { name: "perfection", min: 23, t: "BM", ok: 1, dex: [21, 30], add: [5200, 10000], mul: 10 },
    { name: "the fool", min: 3, t: "WASBM", ok: 0, goe: "e", mag: [-10, -6], add: [0, 0], mul: -3 },
    { name: "dyslexia", min: 1, t: "WASBM", ok: 0, goe: "e", mag: [-5, -1], add: [0, 0], mul: -2 },
    { name: "magic", min: 1, t: "WASBM", ok: 1, mag: [1, 5], add: [200, 1000], mul: 2 },
    { name: "the mind", min: 5, t: "WASBM", ok: 1, mag: [6, 10], add: [1200, 2000], mul: 3 },
    { name: "brilliance", min: 11, t: "WASBM", ok: 1, mag: [11, 15], add: [2200, 3000], mul: 4 },
    { name: "sorcery", min: 17, t: "WABM", ok: 1, mag: [16, 20], add: [3200, 5000], mul: 7 },
    { name: "wizardry", min: 23, t: "WM", ok: 1, mag: [21, 30], add: [5200, 10000], mul: 10 },
    { name: "illness", min: 3, t: "WASBM", ok: 0, goe: "e", vit: [-10, -6], add: [0, 0], mul: -3 },
    { name: "disease", min: 1, t: "WASBM", ok: 0, goe: "e", vit: [-5, -1], add: [0, 0], mul: -2 },
    { name: "vitality", min: 1, t: "WASBM", ok: 1, goe: "g", vit: [1, 5], add: [200, 1000], mul: 2 },
    { name: "zest", min: 5, t: "WASBM", ok: 1, goe: "g", vit: [6, 10], add: [1200, 2000], mul: 3 },
    { name: "vim", min: 11, t: "WASBM", ok: 1, goe: "g", vit: [11, 15], add: [2200, 3000], mul: 4 },
    { name: "vigor", min: 17, t: "WABM", ok: 1, goe: "g", vit: [16, 20], add: [3200, 5000], mul: 7 },
    { name: "trouble", min: 12, t: "WASBM", ok: 0, goe: "e", all: [-10, -6], add: [0, 0], mul: -10 },
    { name: "the pit", min: 5, t: "WASBM", ok: 0, goe: "e", all: [-5, -1], add: [0, 0], mul: -5 },
    { name: "the sky", min: 5, t: "WASBM", ok: 1, all: [1, 3], add: [800, 4000], mul: 5 },
    { name: "the moon", min: 11, t: "WASBM", ok: 1, all: [4, 7], add: [4800, 8000], mul: 10 },
    { name: "the stars", min: 17, t: "WABM", ok: 1, all: [8, 11], add: [8800, 12000], mul: 15 },
    { name: "the heavens", min: 25, t: "WBM", ok: 1, all: [12, 15], add: [12800, 20000], mul: 20 },
    { name: "the vulture", min: 4, t: "ASM", ok: 0, goe: "e", life: [-25, -11], add: [0, 0], mul: -4 },
    { name: "the jackal", min: 1, t: "ASM", ok: 0, goe: "e", life: [-10, -1], add: [0, 0], mul: -2 },
    { name: "the fox", min: 1, t: "ASM", ok: 1, life: [10, 15], add: [100, 1000], mul: 2 },
    { name: "the jaguar", min: 5, t: "ASM", ok: 1, life: [16, 20], add: [1100, 2000], mul: 3 },
    { name: "the eagle", min: 9, t: "ASM", ok: 1, life: [21, 30], add: [2100, 4000], mul: 5 },
    { name: "the wolf", min: 15, t: "ASM", ok: 1, life: [30, 40], add: [4100, 6000], mul: 7 },
    { name: "the tiger", min: 21, t: "ASM", ok: 1, life: [41, 50], add: [6100, 10000], mul: 9 },
    { name: "the lion", min: 27, t: "A", ok: 1, life: [51, 60], add: [10100, 15000], mul: 11 },
    { name: "the mammoth", min: 35, t: "A", ok: 1, life: [61, 80], add: [15100, 19000], mul: 12 },
    { name: "the whale", min: 60, t: "A", ok: 1, life: [81, 100], add: [19100, 30000], mul: 13 }
  ],
  xp: [
    0, 2000, 4620, 8040, 12489, 18258, 25712, 35309, 47622, 63364,
    83313, 108338, 139744, 179653, 230067, 294473, 377596, 485232, 623331, 798644
  ],
  spells: {
    simplify: {
      id: "simplify",
      name: "Simplify",
      mana: 6,
      lines: ["Hi.", "Yes.", "I am OK.", "Thank you.", "I see.", "I can.", "It is OK."]
    }
  },
  containers: {
    chest: "Open",
    barrel: "Smash",
    door: "Open",
    doorClose: "Close"
  },
  shrines: [
    { id: "drink", word: "Drink" },
    { id: "pray", word: "Pray" }
  ],
  themes: {
    1: { name: "Introductions", swap: 0 },
    2: { name: "Jobs", swap: 30 },
    // Floor 3 has floor 2's kinds without the weak ones, tougher: health, damage and experience times
    // these (tools/language-hell-deal-check.mjs prints what the floors ask of a hero).
    3: { name: "Night Garden", swap: 28, hp: 1.4, dmg: 1.1, exp: 1.4 }
  },
  talks: {
    zombie: {
      1: [
        "Hello.",
        "Good morning.",
        "How are you?",
        "I am fine, thank you.",
        "What is your name?",
        "My name is Bob.",
        "Nice to meet you.",
        "See you later."
      ],
      2: [
        "What is your job?",
        "I am a teacher.",
        "Where do you work?",
        "I work at a school.",
        "I teach English.",
        "Do you like your job?",
        "Yes, I like it.",
        "See you at school."
      ]
    },
    // Boss Bub — a bad boss at work (Jobs floor). Longer lines; opens with "B" so prefix targeting is unambiguous.
    bub: {
      2: [
        "Back to work, everyone!",
        "I am the boss here.",
        "You are late again.",
        "Where is your report?",
        "I need it by five o'clock.",
        "Do not take a long lunch.",
        "Please answer the phone.",
        "We have a big meeting today.",
        "Nobody goes home before me.",
        "My name is Bub. You are fired!"
      ]
    },
    // Boss Mimo, the moth who keeps the garden on floor 3. In English she says Bub's lines for now
    // (in his voice clips: VOICE in language-hell.js), all but the one with his name.
    mimo: {
      3: [
        "Back to work, everyone!",
        "I am the boss here.",
        "You are late again.",
        "Where is your report?",
        "I need it by five o'clock.",
        "Do not take a long lunch.",
        "Please answer the phone.",
        "We have a big meeting today.",
        "Nobody goes home before me."
      ]
    },
    ghoul: {
      2: [
        "What do you do?",
        "I am a doctor.",
        "Where do you work?",
        "I work at a hospital.",
        "I help people.",
        "I work in the morning.",
        "Thank you, doctor.",
        "Good night."
      ]
    },
    fallen: {
      1: [
        "Hi.",
        "Good morning.",
        "Good afternoon.",
        "Good evening.",
        "Thank you.",
        "Bye."
      ],
      2: [
        "I am a student.",
        "I go to school.",
        "I study English.",
        "I like my class.",
        "See you.",
        "Bye."
      ]
    },
    carver: {
      2: [
        "I work at a bank.",
        "I am a clerk.",
        "Can I help you?",
        "Please wait.",
        "Next, please.",
        "Thank you.",
        "Have a nice day."
      ]
    },
    skeleton: {
      1: [
        "Excuse me.",
        "Hello.",
        "I am sorry.",
        "That is OK.",
        "Thank you.",
        "You are welcome.",
        "Nice to meet you.",
        "Goodbye."
      ],
      2: [
        "Good morning, everyone.",
        "I work at a company.",
        "I am an office worker.",
        "I start at nine.",
        "I finish at five.",
        "Nice to work with you.",
        "Goodbye."
      ]
    },
    corpse: {
      2: [
        "I am a cook.",
        "I work at a restaurant.",
        "Are you ready to order?",
        "Here you are.",
        "Thank you.",
        "Enjoy your meal.",
        "See you."
      ]
    },
    "skel-bow": {
      2: [
        "I am a driver.",
        "I work at a station.",
        "Please get in.",
        "Where do you go?",
        "Have a good trip.",
        "Goodbye."
      ]
    },
    scavenger: {
      1: [
        "Hey there.",
        "How are you?",
        "I am fine, thank you.",
        "Excuse me.",
        "I am sorry.",
        "Nice to meet you.",
        "See you later."
      ],
      2: [
        "I work at a store.",
        "Can I help you?",
        "How much is this?",
        "It is ten dollars.",
        "Here you are.",
        "Thank you very much.",
        "Have a nice day."
      ]
    },
    captain: {
      1: [
        "Good evening.",
        "How do you do?",
        "I am well, thank you.",
        "Welcome.",
        "Excuse me.",
        "Good night.",
        "Goodbye."
      ],
      2: [
        "I am a professor.",
        "I work at a university.",
        "What do you study?",
        "Please sit down.",
        "Any questions?",
        "Class is over.",
        "Goodbye."
      ]
    },
    fiend: {
      2: [
        "I am late.",
        "I have a job.",
        "I work fast.",
        "See you at work.",
        "Bye."
      ]
    }
  },
  monsters: [
    { id: "zombie", name: "Bob", minDun: 1, maxDun: 2, level: 1, hpMin: 4, hpMax: 7, ai: "zombie", toHit: 10, dmgMin: 2, dmgMax: 5, image: 799, exp: 54, text: "sentence", talk: "zombie", color: "#6b8f4e", resist: { magic: "immune" }, speed: 0.38 },
    { id: "bub", name: "Bub", minDun: 2, maxDun: 2, level: 10, hpMin: 160, hpMax: 200, ai: "zombie", toHit: 40, dmgMin: 5, dmgMax: 9, attackCd: 8, image: 0, exp: 1200, text: "sentence", talk: "bub", color: "#2a5018", resist: { magic: "immune" }, speed: 0.32, swap: 14, unique: true, boss: true },
    // attack "dust": no blow of her own, bright dust falls on tiles round the hero and bursts (dropDust in language-hell.js).
    { id: "mimo", name: "Mimo", minDun: 3, maxDun: 3, level: 12, hpMin: 220, hpMax: 260, ai: "zombie", attack: "dust", toHit: 0, dmgMin: 8, dmgMax: 12, attackCd: 9, image: 0, exp: 1800, text: "sentence", talk: "mimo", color: "#cdbfe6", resist: { magic: "immune" }, speed: 0.36, swap: 18, unique: true, boss: true },
    { id: "ghoul", name: "Ghoul", minDun: 2, maxDun: 3, level: 2, hpMin: 7, hpMax: 11, ai: "zombie", toHit: 10, dmgMin: 3, dmgMax: 10, image: 799, exp: 58, text: "sentence", talk: "ghoul", color: "#3d6b8a", resist: { magic: "immune" }, speed: 0.45 },
    { id: "fallen-spear", name: "Imp", minDun: 1, maxDun: 2, level: 1, hpMin: 1, hpMax: 4, ai: "melee", toHit: 15, dmgMin: 1, dmgMax: 3, image: 543, exp: 46, text: "word", talk: "fallen", color: "#c45c26", speed: 0.82 },
    { id: "carver-spear", name: "Goblin", minDun: 2, maxDun: 3, level: 3, hpMin: 4, hpMax: 8, ai: "melee", toHit: 20, dmgMin: 2, dmgMax: 5, image: 543, exp: 80, text: "word", talk: "carver", color: "#5c3d2e", speed: 0.75 },
    { id: "skeleton", name: "Skeleton", minDun: 1, maxDun: 2, level: 1, hpMin: 2, hpMax: 4, ai: "melee", toHit: 20, dmgMin: 1, dmgMax: 4, image: 553, exp: 64, text: "word", talk: "skeleton", color: "#d9d0c4", resist: { magic: "immune" }, speed: 0.55 },
    { id: "corpse-axe", name: "Axe Skeleton", minDun: 2, maxDun: 3, level: 2, hpMin: 4, hpMax: 7, ai: "melee", toHit: 25, dmgMin: 3, dmgMax: 5, image: 553, exp: 68, text: "word", talk: "corpse", color: "#b7a394", resist: { magic: "immune" }, speed: 0.52 },
    { id: "fallen-sword", name: "Imp", minDun: 1, maxDun: 2, level: 1, hpMin: 2, hpMax: 5, ai: "melee", toHit: 15, dmgMin: 1, dmgMax: 4, image: 623, exp: 52, text: "word", talk: "fallen", color: "#e07a3d", speed: 0.82 },
    { id: "carver-sword", name: "Goblin", minDun: 2, maxDun: 3, level: 3, hpMin: 5, hpMax: 9, ai: "melee", toHit: 20, dmgMin: 2, dmgMax: 7, image: 623, exp: 90, text: "word", talk: "carver", color: "#7a4a32", speed: 0.75 },
    { id: "scavenger", name: "Scavenger", minDun: 1, maxDun: 3, level: 2, hpMin: 3, hpMax: 6, ai: "melee", toHit: 20, dmgMin: 1, dmgMax: 5, image: 410, exp: 80, text: "sentence", talk: "scavenger", color: "#8a9a4a", speed: 0.85 },
    { id: "skeleton-bow", name: "Skeleton", minDun: 2, maxDun: 3, level: 3, hpMin: 2, hpMax: 4, ai: "ranged", toHit: 15, dmgMin: 1, dmgMax: 2, image: 567, exp: 110, text: "word", talk: "skel-bow", color: "#eee6da", resist: { magic: "immune" }, speed: 0.5 },
    { id: "captain", name: "Skeleton Knight", minDun: 1, maxDun: 3, level: 2, hpMin: 3, hpMax: 6, ai: "melee", toHit: 20, dmgMin: 2, dmgMax: 7, image: 575, exp: 90, text: "sentence", talk: "captain", color: "#cfc4b0", resist: { magic: "immune" }, speed: 0.58 },
    { id: "fiend", name: "Fiend", minDun: 2, maxDun: 3, level: 3, hpMin: 3, hpMax: 6, ai: "melee", toHit: 35, dmgMin: 1, dmgMax: 6, image: 364, exp: 102, text: "word", talk: "fiend", color: "#a33b3b", speed: 1 }
  ]
};
