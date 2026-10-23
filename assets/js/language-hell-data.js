/* Ported and modified from DevilutionX (Sustainable Use License 1.0). */
window.LANGUAGE_HELL_DATA = {
  tuning: {
    hpMul: 3,
    damageScale: 1,
    walkSpeed: 5.2,
    lightRadius: 10,
    monsterDivisor: 30,
    meleeCooldown: 1.2,
    manaCostSimplify: 6,
    swapBase: [0, 0, 30],
    dexRef: 15,
    stairMinDist: 28,
    spawnSight: 15,
    maxDlvl: 2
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
    reach: 2,
    min: 2,
    max: 6,
    reqStr: 18
  },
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
  themes: {
    1: {
      name: "Introductions",
      swap: 0,
      words: ["hello", "hi", "name", "nice", "meet", "you", "please", "thanks", "friend", "morning"],
      sentences: [
        "Hi, my name is {name}.",
        "Nice to meet you.",
        "Hello, how are you?",
        "I am a warrior.",
        "My name is {name}.",
        "I am glad to meet you.",
        "Good morning.",
        "Please call me {name}."
      ]
    },
    2: {
      name: "Daily routine",
      swap: 30,
      words: ["wake", "eat", "walk", "work", "sleep", "drink", "wash", "read", "home", "town"],
      sentences: [
        "I wake up at seven.",
        "I eat breakfast.",
        "I walk to town.",
        "I go to work.",
        "I drink water.",
        "I read a book.",
        "I go home at night.",
        "I sleep at ten."
      ]
    }
  },
  monsters: [
    { id: "zombie", name: "Zombie", minDun: 1, maxDun: 2, level: 1, hpMin: 4, hpMax: 7, ai: "zombie", toHit: 10, dmgMin: 2, dmgMax: 5, image: 799, exp: 54, text: "sentence", color: "#6b8f4e", resist: { magic: "immune" } },
    { id: "ghoul", name: "Ghoul", minDun: 2, maxDun: 3, level: 2, hpMin: 7, hpMax: 11, ai: "zombie", toHit: 10, dmgMin: 3, dmgMax: 10, image: 799, exp: 58, text: "sentence", color: "#3d6b8a", resist: { magic: "immune" } },
    { id: "fallen-spear", name: "Fallen One", minDun: 1, maxDun: 2, level: 1, hpMin: 1, hpMax: 4, ai: "melee", toHit: 15, dmgMin: 1, dmgMax: 3, image: 543, exp: 46, text: "word", color: "#c45c26" },
    { id: "carver-spear", name: "Carver", minDun: 2, maxDun: 3, level: 3, hpMin: 4, hpMax: 8, ai: "melee", toHit: 20, dmgMin: 2, dmgMax: 5, image: 543, exp: 80, text: "word", color: "#5c3d2e" },
    { id: "skeleton", name: "Skeleton", minDun: 1, maxDun: 2, level: 1, hpMin: 2, hpMax: 4, ai: "melee", toHit: 20, dmgMin: 1, dmgMax: 4, image: 553, exp: 64, text: "word", color: "#d9d0c4", resist: { magic: "immune" } },
    { id: "corpse-axe", name: "Corpse Axe", minDun: 2, maxDun: 3, level: 2, hpMin: 4, hpMax: 7, ai: "melee", toHit: 25, dmgMin: 3, dmgMax: 5, image: 553, exp: 68, text: "word", color: "#b7a394", resist: { magic: "immune" } },
    { id: "fallen-sword", name: "Fallen One", minDun: 1, maxDun: 2, level: 1, hpMin: 2, hpMax: 5, ai: "melee", toHit: 15, dmgMin: 1, dmgMax: 4, image: 623, exp: 52, text: "word", color: "#e07a3d" },
    { id: "carver-sword", name: "Carver", minDun: 2, maxDun: 3, level: 3, hpMin: 5, hpMax: 9, ai: "melee", toHit: 20, dmgMin: 2, dmgMax: 7, image: 623, exp: 90, text: "word", color: "#7a4a32" },
    { id: "scavenger", name: "Scavenger", minDun: 1, maxDun: 3, level: 2, hpMin: 3, hpMax: 6, ai: "melee", toHit: 20, dmgMin: 1, dmgMax: 5, image: 410, exp: 80, text: "sentence", color: "#8a9a4a" },
    { id: "skeleton-bow", name: "Skeleton", minDun: 2, maxDun: 3, level: 3, hpMin: 2, hpMax: 4, ai: "ranged", toHit: 15, dmgMin: 1, dmgMax: 2, image: 567, exp: 110, text: "word", color: "#eee6da", resist: { magic: "immune" } },
    { id: "captain", name: "Skeleton Captain", minDun: 1, maxDun: 3, level: 2, hpMin: 3, hpMax: 6, ai: "melee", toHit: 20, dmgMin: 2, dmgMax: 7, image: 575, exp: 90, text: "sentence", color: "#cfc4b0", resist: { magic: "immune" } },
    { id: "fiend", name: "Fiend", minDun: 2, maxDun: 3, level: 3, hpMin: 3, hpMax: 6, ai: "melee", toHit: 35, dmgMin: 1, dmgMax: 6, image: 364, exp: 102, text: "word", color: "#a33b3b", speed: 1.35 }
  ]
};
