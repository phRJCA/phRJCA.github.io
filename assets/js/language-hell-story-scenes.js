/* Language Hell stories, the scenes: what happens in each (played by language-hell-story.js).

   Every spoken line is a line of language-hell-ja-data.js, written here exactly as there, and has a
   clip for the one who says it (tools/language-hell-story-check.mjs).

   A scene: { place, cast: [left, right, a third in the middle], third: { at, up, k } (where the third
   stands: aside, further back, smaller; tall: its size where the two stand close, on a phone), set: "table" | "desk" | "tea" | "mound", steps }.
   The third comes in with gone: 0. A step is one of
     { who, say, pics, mood, act, cues, ... }  a spoken line. pics: word number -> picture, or
                                               { pic, no: 1 } crossed out, { pic, q: 1 } with a "?".
                                               cues: word number -> changes, when that word is heard
     { beat: ms, ... }                         a moment without words
     { ask: [replies], pics: 1, of }           the hero answers (of: the line that asks, if it is
                                               not the last one). Each reply: { say, pic, mood, act }
                                               and ok: 1 with then: [steps], or oops: [steps]: what
                                               you just said, shown. After it all is as it was before.
                                               pics: 1 shows the replies' pictures from the start
   Changes, in any step: hero: {...}, mon: {...}, third: {...} ({ mood, act, hold, holdB, look, wear,
   marks, lost, gone }), put: [{ id, thing, x, y, k, how, z: "back" | "mid", by: who, at: "place" }],
   take: [ids], fx: [[kind, who]], sfx, shake, dark: 1 | 0. */
(function () {
  "use strict";

  const TOP = 126; // the table top, above the ground

  window.LANGUAGE_HELL_STORY_SCENES = {
    // New in town. Someone lives under the lawn.
    1: {
      place: "gate", cast: ["hero", "zombie"], set: "mound",
      steps: [
        { beat: 1500, hero: { act: "enter", mood: "happy" }, mon: { gone: 1 } },
        { beat: 700, mound: 1, sfx: "hit", shake: 1, hero: { act: "", mood: "worry", look: 1 } },
        { beat: 1300, sfx: "kill", mon: { gone: 0, act: "rise", mood: "sleepy" }, hero: { act: "shock", mood: "shock" }, fx: [["dirt", "mon"]] },
        {
          who: "zombie", say: "こんにちは。わたしは ボブです。", pics: { 0: "hello", 1: "me", 2: "bob" }, mood: "happy", act: "wave",
          cues: { 1: { mon: { act: "self" }, hero: { act: "", mood: "calm" } }, 2: { mon: { act: "tag" } } }
        },
        {
          pics: 1, mon: { act: "offer", mood: "happy" },
          ask: [
            {
              say: "ゆうしゃです。", pic: "hero", ok: 1, act: "sword", mood: "proud", hold: "sword",
              then: [{ beat: 1300, mon: { act: "clap", mood: "joy" }, fx: [["star", "hero"]], sfx: "item" }]
            },
            { say: "ボブです。", pic: "bob", act: "mask", hold: "mask", mood: "calm", oops: [{ beat: 900, mon: { mood: "shock", act: "jump" }, sfx: "miss" }, { beat: 1500, mon: { mood: "confused", act: "tag" } }] },
            { say: "ゾンビです。", pic: "zombie", act: "arms", mood: "sleepy", wear: "green", fx: [["puff", "hero"]], oops: [{ beat: 2100, mon: { act: "arms", mood: "love" }, fx: [["heart", "mon"]], sfx: "potionGet" }] }
          ]
        },
        { who: "hero", say: "ボブさんは がくせいですか。", pics: { 0: "bob", 1: { pic: "word:がくせい", q: 1 } }, mood: "calm", act: "offer", hold: "", mon: { act: "", mood: "calm" } },
        { who: "zombie", say: "いいえ、がくせいじゃ ありません。", pics: { 0: "no", 1: { pic: "word:がくせい", no: 1 } }, mood: "smug", act: "shake", hero: { act: "", mood: "calm" } },
        {
          who: "zombie", say: "ゾンビです。どうぞ よろしく。", pics: { 0: "zombie", 2: "friends" }, mood: "joy", act: "arms",
          cues: { 1: { mon: { act: "bow", mood: "happy" }, hero: { act: "bow", mood: "happy" } } }
        },
        { beat: 1500, mon: { act: "headoff", mood: "shock" }, hero: { act: "catch", mood: "shock" }, sfx: "miss" },
        {
          pics: 1, mon: { act: "headoff", mood: "happy" }, hero: { act: "catch", mood: "worry" },
          ask: [
            {
              say: "どうぞ よろしく おねがいします。", pic: "friends", ok: 1, act: "catch", mood: "happy",
              then: [
                { beat: 700, mon: { act: "", mood: "happy" }, hero: { act: "", mood: "happy" }, sfx: "potionGet" },
                { beat: 1400, mon: { act: "shakehand", mood: "joy" }, hero: { act: "shakehand", mood: "joy" } },
                { beat: 1500, mon: { act: "", mood: "shock", lost: 1 }, hero: { act: "lookhand", mood: "shock", hold: "bobarm" }, sfx: "hit", shake: 1 },
                { beat: 2100, mon: { act: "laugh", mood: "joy" }, hero: { act: "waveb", mood: "joy" } }
              ]
            },
            { say: "しつれいですが、どなたですか。", pic: "who", act: "catch", mood: "confused", oops: [{ beat: 1900, mon: { act: "headofftag", mood: "sad" }, sfx: "miss" }] },
            { say: "いまから クビです！", pic: "fired", act: "catch", mood: "angry", oops: [{ beat: 2200, mon: { act: "headoff", mood: "cry" }, put: [{ id: "box", thing: "box", x: 0, y: 0, k: 1, how: "drop" }], sfx: "hit" }] }
          ]
        }
      ]
    },

    // Who is who. Ghoul is curious, the teacher has very good aim.
    2: {
      place: "street", cast: ["hero", "ghoul"],
      steps: [
        { beat: 1300, hero: { act: "enter", mood: "happy" }, mon: { act: "lookround", mood: "calm" } },
        { beat: 700, put: [{ id: "man", thing: "yamada", x: 0, y: 46, k: 0.95, z: "back" }], hero: { act: "", mood: "calm" }, mon: { act: "", mood: "shock" }, sfx: "gold" },
        { who: "ghoul", say: "あの 人[ひと]は どなたですか。", pics: { 1: "thatman", 2: "who" }, mood: "confused", act: "point" },
        {
          mon: { act: "point", mood: "confused" },
          ask: [
            { say: "山田[やまだ]さんです。", pic: "yamada", ok: 1, act: "offer", mood: "happy", then: [{ beat: 1300, put: [{ id: "man", thing: "yamadawave", x: 0, y: 46, k: 0.95, z: "back", how: "none" }], mon: { act: "wave", mood: "happy" }, hero: { act: "wave", mood: "happy" } }] },
            { say: "ボブさんです。", pic: "bob", act: "point", mood: "smug", oops: [{ beat: 2100, put: [{ id: "man", thing: "yamabob", x: 0, y: 46, k: 0.95, z: "back" }], mon: { act: "jump", mood: "shock" }, fx: [["note", "mon"]], sfx: "miss" }] },
            { say: "学校[がっこう]です。", pic: "school", act: "offer", mood: "smug", oops: [{ beat: 2100, put: [{ id: "man", thing: "school", x: 0, y: 46, k: 1.15, z: "back", how: "drop" }], mon: { act: "shock", mood: "shock" }, sfx: "hit", shake: 1 }] }
          ]
        },
        { who: "ghoul", say: "会社[かいしゃ]の 人[ひと]ですか。", pics: { 0: "word:かいしゃ", 1: { pic: "alone", q: 1 } }, mood: "calm", act: "offer", hero: { act: "", mood: "calm" } },
        {
          mon: { act: "offer", mood: "calm" },
          ask: [
            {
              say: "いいえ、学校[がっこう]の 先生[せんせい]です。", pic: "school", ok: 1, act: "nod", mood: "proud",
              then: [
                { beat: 700, mon: { act: "", mood: "fear" }, sfx: "miss" },
                { beat: 1400, put: [{ id: "chalk", thing: "chalk", by: "mon", x: -10, y: 372, k: 0.7, how: "throw" }], mon: { act: "jump", mood: "out" }, hero: { act: "shock", mood: "shock" }, sfx: "hit", shake: 1 }
              ]
            },
            { say: "まちの いしゃです。", pic: "word:いしゃ", act: "offer", mood: "smug", oops: [{ beat: 2100, put: [{ id: "sy", thing: "syringe", x: 0, y: 60, k: 1.25, how: "drop" }], mon: { act: "hug", mood: "fear" }, sfx: "hit" }] },
            { say: "きゅうさいです。", pic: "nine", act: "offer", mood: "confused", oops: [{ beat: 2100, put: [{ id: "man", thing: "yamababy", x: 0, y: 46, k: 1.1, z: "back" }], mon: { act: "huglove", mood: "love" }, fx: [["heart", "mon"]], sfx: "potionGet" }] }
          ]
        },
        { beat: 1700, take: ["chalk"], mon: { act: "show", mood: "cry", hold: "test0" }, hero: { act: "", mood: "worry" }, sfx: "item" },
        { who: "hero", say: "そうですか。", pics: { 0: "isee" }, mood: "worry", act: "huglove" },
        { beat: 1500, hero: { act: "laugh", mood: "joy" }, mon: { act: "slump", mood: "sad", hold: "test0" } }
      ]
    },

    // The key. It fits, which is a pity for those behind the door.
    3: {
      place: "cellar", cast: ["hero", "zombie", "fallen"], third: { at: 0, up: 20, k: 0.8 },
      steps: [
        { beat: 1300, put: [{ id: "door", thing: "door", at: "place", x: 0, y: 20, k: 2, z: "mid", how: "none" }], hero: { act: "enter", mood: "happy" }, mon: { act: "show", hold: "key", mood: "confused" } },
        { who: "zombie", say: "これは なんですか。", pics: { 0: "key", 1: "what" }, mood: "confused", act: "show", hold: "key", hero: { act: "", mood: "calm" } },
        {
          mon: { act: "show", mood: "confused" },
          ask: [
            { say: "かぎです。", pic: "key", ok: 1, act: "point", mood: "happy", then: [{ beat: 900, mon: { act: "cheer", mood: "joy" }, fx: [["star", "mon"]], sfx: "item" }] },
            { say: "ペンです。", pic: "word:ペン", act: "offer", mood: "smug", oops: [{ beat: 1000, mon: { act: "write", mood: "effort" }, put: [{ id: "note", thing: "scribble", x: 0, y: 96, k: 0.95 }] }, { beat: 1300, mon: { act: "", mood: "sad" }, sfx: "miss" }] },
            { say: "ゲームです。", pic: "game", act: "offer", mood: "smug", oops: [{ beat: 2300, mon: { act: "play", mood: "effort" }, fx: [["note", "mon"]], sfx: "gold" }] }
          ]
        },
        { who: "zombie", say: "なんの かぎですか。", pics: { 0: "what", 1: "key" }, mood: "calm", act: "show", hero: { act: "", mood: "calm" } },
        {
          mon: { act: "think", mood: "calm" },
          ask: [
            {
              say: "ドアの かぎです。", pic: "key", ok: 1, act: "offer", mood: "happy",
              then: [
                { beat: 800, mon: { act: "point", mood: "happy" }, sfx: "gold" },
                { beat: 900, third: { gone: 0, act: "play", mood: "joy", hold: "game" }, put: [{ id: "door", thing: "dooropen", at: "place", x: 0, y: 20, k: 2, z: "back", how: "none" }], mon: { act: "shock", mood: "shock", hold: "key" }, hero: { act: "shock", mood: "shock" }, sfx: "hit" }
              ]
            },
            { say: "ゲームの 本[ほん]です。", pic: "gamebook", act: "show", hold: "gamebook", mood: "smug", oops: [{ beat: 2000, mon: { act: "stare", mood: "confused" }, sfx: "miss" }] },
            { say: "かばんです。", pic: "bag", act: "offer", mood: "smug", oops: [{ beat: 2100, put: [{ id: "bag", thing: "bagbite", x: 6, y: 20, k: 0.95, how: "drop" }], mon: { act: "jump", mood: "fear" }, hero: { act: "shock", mood: "fear" }, sfx: "hit", shake: 1 }] }
          ]
        },
        { who: "fallen", say: "ゲームです。", pics: { 0: "game" }, mood: "joy", act: "play", hold: "game", hero: { act: "", mood: "confused" }, mon: { act: "", mood: "confused" } },
        { who: "fallen", say: "かぎです。", pics: { 0: "key" }, mood: "smug", act: "show", hold: "key", mon: { act: "", mood: "shock", hold: "" }, sfx: "item" },
        { beat: 1300, third: { gone: 1, hold: "" }, put: [{ id: "door", thing: "door", at: "place", x: 0, y: 20, k: 2, z: "mid", how: "none" }], hero: { act: "shock", mood: "shock" }, mon: { act: "shock", mood: "shock" }, sfx: "kill", shake: 1 },
        { who: "zombie", say: "それは かぎです。", pics: { 1: "key" }, mood: "cry", act: "point", hero: { act: "", mood: "worry" } },
        { beat: 1700, hero: { act: "laugh", mood: "joy" }, mon: { act: "slump", mood: "cry" } }
      ]
    },

    // The new neighbour brings sweets. They are glad to be here too.
    4: {
      place: "home", cast: ["hero", "ghoul"],
      steps: [
        { beat: 1300, hero: { act: "", mood: "calm" }, mon: { act: "enter", mood: "happy", hold: "giftbox" }, sfx: "hit" },
        { who: "ghoul", say: "ごめんください。", pics: { 0: "knock" }, mood: "happy", act: "show", hold: "giftbox" },
        { who: "ghoul", say: "これから よろしく おねがいします。", pics: { 0: "neighbour", 1: "friends" }, mood: "happy", act: "bow", hero: { act: "", mood: "happy" } },
        {
          pics: 1, mon: { act: "show", mood: "happy" },
          ask: [
            { say: "どうぞ よろしく おねがいします。", pic: "friends", ok: 1, act: "bow", mood: "happy", then: [{ beat: 1000, mon: { act: "cheer", mood: "joy" }, hero: { act: "", mood: "happy" }, fx: [["heart", "mon"]], sfx: "potionGet" }] },
            { say: "あなたは だれですか。", pic: "who", act: "stare", mood: "calm", oops: [{ beat: 2000, mon: { act: "slump", mood: "cry" }, fx: [["rain", "mon"]], sfx: "miss" }] },
            { say: "いいえ、ちがいます。", pic: "no", act: "shake", mood: "smug", oops: [{ beat: 900, mon: { act: "lookround", mood: "confused" } }, { beat: 1400, mon: { act: "flee", mood: "cry" }, sfx: "miss" }] }
          ]
        },
        { who: "ghoul", say: "日本[にほん]の おかしです。どうぞ。", pics: { 0: "word:にほん", 1: "sweets", 2: "offer" }, mood: "happy", act: "show", hold: "sweets", hero: { act: "", mood: "hungry" }, cues: { 2: { mon: { act: "offer" } } } },
        {
          mon: { act: "offer", mood: "happy" },
          ask: [
            { say: "どうも ありがとう ございます。", pic: "thanks", ok: 1, act: "bow", mood: "love", then: [{ beat: 1000, mon: { act: "clap", mood: "joy", hold: "" }, hero: { act: "show", mood: "hungry", hold: "dango" }, sfx: "item" }] },
            { say: "かさです。", pic: "word:かさ", act: "offer", mood: "proud", oops: [{ beat: 2200, put: [{ id: "u", thing: "giftbox", by: "hero", x: 4, y: 376, k: 1.25, how: "drop" }], hero: { act: "cheer", mood: "proud" }, mon: { mood: "confused", act: "think", hold: "" }, fx: [["rain", "hero"]], sfx: "miss" }] },
            { say: "ペンです。", pic: "word:ペン", act: "write", hold: "dango", mood: "calm", oops: [{ beat: 2100, put: [{ id: "note", thing: "scribble", x: 0, y: 96, k: 0.95 }], mon: { mood: "shock", act: "shock", hold: "" }, sfx: "miss" }] }
          ]
        },
        { beat: 1200, hero: { act: "lookhand", mood: "shock", hold: "dango" }, mon: { act: "nod", mood: "happy" }, sfx: "miss" },
        { beat: 1300, hero: { act: "munch", mood: "worry", hold: "dango" }, mon: { act: "plate", mood: "hungry" } },
        { who: "hero", say: "ありがとう ございます。", pics: { 0: "thanks" }, mood: "love", act: "cheer", hold: "", mon: { act: "clap", mood: "joy" }, fx: [["heart", "hero"]] },
        { beat: 1600, hero: { act: "munch", mood: "joy", hold: "dango" }, mon: { act: "munch", mood: "joy", hold: "dango" }, sfx: "potion" }
      ]
    },

    // At the market. Captain has nothing inside, and still.
    5: {
      place: "market", cast: ["hero", "captain"], set: "desk",
      steps: [
        { beat: 1300, put: [{ id: "w", thing: "wine", x: -60, y: TOP + 8, k: 0.72, how: "none" }, { id: "t", thing: "tag1000", x: -4, y: TOP + 6, k: 0.62, how: "none" }], hero: { act: "", mood: "happy" }, mon: { act: "enter", mood: "effort" } },
        { who: "captain", say: "すみません、トイレは どこですか。", pics: { 1: "word:トイレ", 2: "where" }, mood: "worry", act: "hop", hero: { act: "", mood: "confused" } },
        {
          mon: { act: "hop", mood: "worry" },
          ask: [
            {
              say: "あそこです。", pic: "there", ok: 1, act: "point", mood: "happy",
              then: [
                { beat: 1300, put: [{ id: "wc", thing: "wc", x: 10, y: 108, k: 1.15, z: "back" }], mon: { act: "flee", mood: "effort" }, sfx: "potionGet" },
                { beat: 900, hero: { act: "", mood: "smug" }, take: ["wc"], sfx: "hit" },
                { beat: 1300, mon: { act: "enter", mood: "joy" }, fx: [["star", "mon"]], sfx: "gold" }
              ]
            },
            { say: "ワインです。", pic: "word:ワイン", act: "offer", mood: "happy", oops: [{ beat: 1000, mon: { act: "drink", mood: "worry", hold: "wine" }, sfx: "potion" }, { beat: 1500, mon: { act: "hop", mood: "shock", hold: "", marks: ["leak"] }, sfx: "miss" }] },
            { say: "いちばです。", pic: "market", act: "offer", mood: "happy", oops: [{ beat: 2100, mon: { act: "lookround", mood: "cry" }, sfx: "miss" }] }
          ]
        },
        { who: "captain", say: "いくらですか。", pics: { 0: "howmuch" }, mood: "happy", act: "point", hero: { act: "", mood: "calm" } },
        {
          mon: { act: "think", mood: "calm" },
          ask: [
            { say: "千円[せんえん]です。", pic: "y1000", ok: 1, act: "offer", mood: "happy", then: [{ beat: 1100, mon: { act: "show", mood: "happy", hold: "wine" }, put: [{ id: "c", thing: "coin", x: -70, y: TOP + 6, k: 0.8, how: "drop" }], take: ["w"], hero: { act: "cheer", mood: "joy" }, sfx: "gold" }] },
            { say: "二[に]万[まん]円[えん]です。", pic: "y20000", act: "offer", mood: "smug", oops: [{ beat: 2100, mon: { act: "faint", mood: "out" }, put: [{ id: "cc", thing: "coins", x: 40, y: TOP + 6, k: 0.9, how: "drop" }], sfx: "kill" }] },
            { say: "百[ひゃく]さいです。", pic: "hundred", act: "offer", mood: "happy", oops: [{ beat: 1900, mon: { act: "salute", mood: "shock" }, sfx: "miss" }] }
          ]
        },
        { beat: 1300, mon: { act: "drink", mood: "joy", hold: "wine" }, hero: { act: "", mood: "calm" }, sfx: "potion" },
        { beat: 1300, mon: { act: "lookdown", mood: "shock", hold: "wine", marks: ["leak"] }, hero: { act: "shock", mood: "shock" }, sfx: "miss" },
        { who: "captain", say: "すみません、トイレは どこですか。", pics: { 1: "word:トイレ", 2: "where" }, mood: "fear", act: "hop", hold: "", hero: { act: "", mood: "worry" } },
        { beat: 1800, hero: { act: "point", mood: "joy" }, mon: { act: "flee", mood: "effort" }, sfx: "hit" }
      ]
    },

    // In the department store. The lift knows best where you want to go.
    6: {
      place: "lift", cast: ["hero", "ghoul", "skeleton"], third: { at: 0, up: 24, k: 0.74, tall: 1 }, look: { skeleton: { cap: 1 } },
      steps: [
        { beat: 1300, put: [{ id: "lift", thing: "liftdoors", at: "place", x: 0, y: 24, k: 1.86, z: "mid", how: "none" }], hero: { act: "enter", mood: "happy" }, mon: { act: "lookround", mood: "worry" } },
        { who: "ghoul", say: "かいぎしつは どこですか。", pics: { 0: "meeting", 1: "where" }, mood: "worry", act: "offer", hero: { act: "show", mood: "calm", hold: "guide" } },
        {
          hero: { act: "show", mood: "calm", hold: "guide" }, mon: { act: "think", mood: "worry" },
          ask: [
            { say: "三[さん]がいです。", pic: "f3", ok: 1, act: "show", hold: "guide", mood: "happy", then: [{ beat: 900, mon: { act: "cheer", mood: "joy" }, sfx: "item" }] },
            { say: "ちかです。", pic: "fB", act: "point", hold: "", mood: "smug", oops: [{ beat: 1500, put: [{ id: "hole", thing: "hole", by: "mon", x: 0, y: 0, k: 1.2, z: "back" }], mon: { act: "sink", mood: "shock" }, sfx: "kill", shake: 1 }, { beat: 900, hero: { act: "lookdown", mood: "shock", hold: "" } }] },
            { say: "いっかいです。", pic: "f1", act: "point", hold: "", mood: "smug", oops: [{ beat: 2000, mon: { act: "lookround", mood: "confused" }, sfx: "miss" }] }
          ]
        },
        { who: "ghoul", say: "エレベーターは どちらですか。", pics: { 0: "word:エレベーター", 1: "where" }, mood: "calm", act: "offer", hero: { act: "", mood: "calm", hold: "" } },
        {
          mon: { act: "lookround", mood: "calm" },
          ask: [
            { say: "あちらです。", pic: "there", ok: 1, act: "point", mood: "happy", then: [{ beat: 700, take: ["lift"], third: { gone: 0, act: "", mood: "happy" }, mon: { act: "", mood: "happy" }, sfx: "gold" }] },
            { say: "タイです。", pic: "elephant", act: "offer", mood: "smug", oops: [{ beat: 2100, put: [{ id: "el", thing: "elephant", x: 0, y: 30, k: 1.35, how: "drop" }], mon: { act: "shock", mood: "shock" }, hero: { act: "shock", mood: "shock" }, sfx: "hit", shake: 1 }] },
            { say: "へやです。", pic: "word:へや", act: "offer", mood: "happy", oops: [{ beat: 2000, mon: { act: "nap", mood: "sleepy" }, sfx: "miss" }] }
          ]
        },
        { who: "skeleton", say: "エレベーターです。", pics: { 0: "word:エレベーター" }, mood: "happy", act: "offer", hero: { act: "", mood: "happy" } },
        { beat: 900, mon: { gone: 1 }, third: { act: "wave", mood: "joy" }, hero: { act: "wave", mood: "happy" }, fx: [["puff", "mon"]] },
        { beat: 1500, put: [{ id: "lift", thing: "liftdoors", at: "place", x: 0, y: 24, k: 1.86, z: "mid", how: "none" }], hero: { act: "lookup", mood: "calm" }, sfx: "hit", shake: 1 },
        { beat: 500, take: ["lift"], third: { act: "", mood: "calm" }, sfx: "gold" },
        { who: "skeleton", say: "くつうりばです。", pics: { 0: "shoes" }, mood: "smug", act: "offer", hero: { act: "", mood: "confused" } },
        { beat: 2300, put: [{ id: "gs", thing: "ghoulshoes", x: 40, y: 4, k: 1.3, how: "throw" }], hero: { act: "laugh", mood: "joy" }, third: { act: "salute", mood: "calm" }, sfx: "kill", shake: 1 }
      ]
    },

    // Is the shop still open? In a way.
    7: {
      place: "shopfront", cast: ["hero", "scavenger", "fallen"], third: { at: 0, up: 24, k: 0.6 },
      steps: [
        { beat: 1300, hero: { act: "enter", mood: "happy" }, mon: { act: "lookround", mood: "worry" } },
        { who: "scavenger", say: "いま なんじですか。", pics: { 0: "today", 1: { pic: "t930", q: 1 } }, mood: "worry", act: "offer", hero: { act: "", mood: "calm" } },
        {
          mon: { act: "think", mood: "worry" },
          ask: [
            { say: "くじ はんです。", pic: "t930", ok: 1, act: "point", mood: "happy", then: [{ beat: 900, mon: { act: "nod", mood: "happy" }, sfx: "item" }] },
            { say: "百円[ひゃくえん]です。", pic: "y100", act: "plate", mood: "smug", oops: [{ beat: 2100, put: [{ id: "c", thing: "coin", by: "hero", x: 74, y: 140, k: 0.8, how: "throw" }], mon: { act: "offer", mood: "sad" }, hero: { act: "plate", mood: "joy" }, sfx: "gold" }] },
            { say: "やすみです。", pic: "dayoff", act: "offer", mood: "happy", oops: [{ beat: 2300, put: [{ id: "mat", thing: "mat", by: "mon", x: 50, y: -6, k: 1.1, z: "back" }], mon: { act: "lie", mood: "joy" }, fx: [["note", "mon"]], sfx: "potionGet" }] }
          ]
        },
        { who: "scavenger", say: "みせは なんじまでですか。", pics: { 0: "shop", 1: { pic: "hoursign", q: 1 } }, mood: "calm", act: "offer", hero: { act: "show", mood: "calm", hold: "hoursign" } },
        {
          hero: { act: "show", mood: "calm", hold: "hoursign" }, mon: { act: "think", mood: "calm" },
          ask: [
            { say: "ごご ろくじまでです。", pic: "t6", ok: 1, act: "show", hold: "hoursign", mood: "happy", then: [{ beat: 1100, mon: { act: "cheer", mood: "joy" }, fx: [["star", "mon"]], sfx: "potionGet" }] },
            { say: "金曜日[きんようび]です。", pic: "friday", act: "offer", hold: "", mood: "calm", oops: [{ beat: 2300, put: [{ id: "sp", thing: "spider", by: "mon", x: -20, y: 330, k: 0.8, how: "none" }, { id: "wb", thing: "web", by: "mon", x: 0, y: 150, k: 0.8 }], mon: { act: "slump", mood: "sleepy" }, sfx: "miss" }] },
            { say: "トイレです。", pic: "word:トイレ", act: "offer", hold: "", mood: "smug", oops: [{ beat: 2100, put: [{ id: "h", thing: "wc", x: 0, y: 20, k: 1.15, z: "back", how: "drop" }], mon: { act: "hop", mood: "love" }, sfx: "hit" }] }
          ]
        },
        { beat: 900, third: { gone: 0, act: "", mood: "calm" }, mon: { act: "arms", mood: "hungry" }, hero: { act: "", mood: "happy", hold: "" }, sfx: "gold" },
        { who: "fallen", say: "やすみです。", pics: { 0: "dayoff" }, mood: "smug", act: "shake", mon: { act: "", mood: "shock" }, hero: { act: "", mood: "shock" } },
        { beat: 1500, third: { gone: 1 }, put: [{ id: "cl", thing: "closed", at: "place", x: 0, y: 116, k: 1.25, z: "mid", how: "drop" }], mon: { act: "faint", mood: "out" }, hero: { act: "shock", mood: "shock" }, sfx: "kill", shake: 1 },
        { who: "scavenger", say: "今[いま] 何時[なんじ]ですか。", pics: { 0: "today", 1: { pic: "t930", q: 1 } }, mood: "cry", hero: { act: "", mood: "worry" } },
        { beat: 1500, hero: { act: "laugh", mood: "worry" } }
      ]
    },

    // Late at the office. The boss has a photo.
    8: {
      place: "officenight", cast: ["hero", "zombie", "bub"], third: { at: 0, up: 0, k: 1, tall: 1.38 }, set: "desk",
      steps: [
        { beat: 1300, put: [{ id: "p2", thing: "papers", x: 84, y: TOP + 8, k: 0.6, how: "none" }], hero: { act: "enter", mood: "calm" }, mon: { act: "nap", mood: "sleepy" } },
        { who: "zombie", say: "きのう はたらきましたか。", pics: { 0: "yesterday", 1: { pic: "work", q: 1 } }, mood: "sleepy", act: "offer", hero: { act: "", mood: "calm" } },
        {
          mon: { act: "think", mood: "sleepy" },
          ask: [
            { say: "はい、朝[あさ]から 晩[ばん]まで はたらきました。", pic: "allday", ok: 1, act: "salute", mood: "proud", then: [{ beat: 1000, mon: { act: "clap", mood: "love" }, hero: { act: "sword", mood: "proud" }, fx: [["star", "hero"]], sfx: "item" }] },
            { say: "ねます。", pic: "sleep", act: "nap", mood: "sleepy", oops: [{ beat: 2000, put: [{ id: "bl", thing: "blanket", by: "hero", x: 4, y: 52, k: 1, how: "drop" }], mon: { act: "huglove", mood: "love" }, fx: [["heart", "mon"]], sfx: "potion" }] },
            { say: "朝[あさ]です。", pic: "morning", act: "offer", mood: "happy", oops: [{ beat: 2100, put: [{ id: "ro", thing: "rooster", x: -30, y: TOP + 8, k: 1, how: "drop" }], mon: { act: "shock", mood: "shock" }, fx: [["note", "hero"]], sfx: "hit" }] }
          ]
        },
        { beat: 900, third: { gone: 0, act: "rise", mood: "angry" }, mon: { act: "shock", mood: "fear" }, hero: { act: "", mood: "shock" }, sfx: "kill", shake: 1 },
        { who: "bub", say: "あなたは はたらきませんでした。", pics: { 0: { pic: "hero" }, 1: { pic: "work", no: 1 } }, mood: "angry", act: "point", cues: { 1: { put: [{ id: "ph", thing: "photo", x: 6, y: TOP + 6, k: 0.95, how: "drop" }], third: { act: "point", mood: "smug" }, hero: { mood: "fear", act: "shock" } } } },
        {
          third: { act: "", mood: "smug" }, hero: { act: "", mood: "worry" }, mon: { act: "", mood: "worry" },
          ask: [
            { say: "はい、そうです。", pic: "yes", ok: 1, act: "bow", mood: "sad", then: [{ beat: 1200, third: { act: "nod", mood: "smug" }, hero: { act: "slump", mood: "sad" }, sfx: "item" }] },
            { say: "いいえ、ちがいます。", pic: "no", act: "shake", mood: "smug", oops: [{ beat: 2100, put: [{ id: "ph", thing: "photo", x: -20, y: TOP + 20, k: 2, how: "drop" }], third: { mood: "joy", act: "laugh" }, hero: { act: "shock", mood: "shock" }, sfx: "hit", shake: 1 }] },
            { say: "百[ひゃく]さいです。", pic: "hundred", act: "slump", mood: "sad", oops: [{ beat: 2100, hero: { marks: ["beard"], act: "slump", mood: "sleepy" }, third: { act: "stare", mood: "confused" }, sfx: "miss" }] }
          ]
        },
        { beat: 1300, take: ["ph"], put: [{ id: "p1", thing: "mountainpapers", x: 0, y: TOP + 8, k: 0.56, how: "drop" }], third: { act: "clap", mood: "joy" }, hero: { act: "shock", mood: "shock" }, sfx: "hit", shake: 1 },
        { who: "zombie", say: "たいへんですね。", pics: { 0: "tough" }, mood: "sad", act: "huglove", third: { act: "", mood: "smug" }, hero: { act: "slump", mood: "cry" } },
        { who: "hero", say: "あしたは 昼[ひる]まで ねます。", pics: { 0: "tomorrow", 1: "noon", 2: "sleep" }, mood: "sleepy", act: "nap", mon: { act: "nod", mood: "sleepy" } },
        { beat: 1900, hero: { act: "nap", mood: "sleepy" }, mon: { act: "nap", mood: "sleepy" }, third: { act: "lookround", mood: "shock" } }
      ]
    },

    // Next week: the river. Tomorrow: that depends on what you answer.
    9: {
      place: "road", cast: ["hero", "scavenger", "bub"], third: { at: -10, up: 0, k: 0.96, tall: 1.4 },
      steps: [
        { beat: 1300, hero: { act: "enter", mood: "happy", hold: "ring" }, mon: { act: "wave", mood: "happy" } },
        { who: "scavenger", say: "来週[らいしゅう] どこへ 行[い]きますか。", pics: { 0: "nextweek", 1: "where", 2: "go" }, mood: "happy", act: "offer", hero: { act: "show", mood: "happy", hold: "ring" } },
        {
          hero: { act: "show", mood: "happy", hold: "ring" }, mon: { act: "think", mood: "calm" },
          ask: [
            { say: "川[かわ]へ 行[い]きます。", pic: "river", ok: 1, act: "show", hold: "ring", mood: "joy", then: [{ beat: 900, mon: { act: "clap", mood: "love" }, fx: [["splash2", "hero"]], sfx: "potionGet" }] },
            { say: "どこも 行[い]きません。", pic: "nowhere", act: "slump", hold: "ring", mood: "sleepy", oops: [{ beat: 2100, put: [{ id: "w", thing: "web", by: "hero", x: 0, y: 150, k: 0.9 }, { id: "sp", thing: "spider", by: "hero", x: 34, y: 330, k: 0.8, how: "none" }], mon: { act: "stare", mood: "confused" }, sfx: "miss" }] },
            { say: "きのうです。", pic: "yesterday", act: "back", hold: "ring", mood: "confused", oops: [{ beat: 2000, hero: { act: "back" }, mon: { act: "shock", mood: "shock" }, sfx: "miss" }] }
          ]
        },
        { who: "hero", say: "あなたは？", pics: { 0: "scav" }, mood: "happy", act: "offer", hold: "", mon: { act: "", mood: "calm" } },
        { who: "scavenger", say: "どこも 行[い]きません。", pics: { 0: "nowhere", 1: { pic: "go", no: 1 } }, mood: "sad", act: "slump", hero: { act: "", mood: "sad" } },
        { beat: 1200, hero: { act: "offer", mood: "happy", hold: "ring" }, mon: { act: "jump", mood: "shock" }, sfx: "item" },
        { who: "scavenger", say: "川[かわ]へ 行[い]きます。", pics: { 0: "river", 1: "go" }, mood: "joy", act: "cheer", hold: "ring", hero: { act: "cheer", mood: "joy", hold: "" }, fx: [["heart", "mon"]] },
        { beat: 900, third: { gone: 0, act: "rise", mood: "angry" }, hero: { act: "shock", mood: "shock" }, mon: { act: "shock", mood: "fear" }, sfx: "kill", shake: 1 },
        { who: "bub", say: "あしたも 会社[かいしゃ]へ 来[き]ます！", pics: { 0: "tomorrow", 1: "word:かいしゃ", 2: "come" }, mood: "angry", act: "point", hero: { act: "", mood: "worry" }, mon: { act: "", mood: "worry" } },
        {
          pics: 1, third: { act: "point", mood: "angry" }, hero: { act: "think", mood: "worry" }, mon: { act: "", mood: "worry" },
          ask: [
            { say: "いいえ。", pic: "no", ok: 1, act: "shake", mood: "proud", then: [{ beat: 1300, third: { act: "shock", mood: "shock" }, mon: { act: "cheer", mood: "joy" }, hero: { act: "sword", mood: "proud" }, fx: [["smoke", "third"]], sfx: "item" }] },
            { say: "はい。", pic: "yes", act: "bow", mood: "sad", oops: [{ beat: 2100, put: [{ id: "p", thing: "mountainpapers", by: "hero", x: 0, y: 0, k: 1.5, how: "drop" }], third: { act: "clap", mood: "joy" }, mon: { act: "slump", mood: "cry" }, sfx: "hit", shake: 1 }] },
            { say: "山[やま]です。", pic: "mountain", act: "point", mood: "happy", oops: [{ beat: 2100, put: [{ id: "m", thing: "mountain", x: 0, y: 0, k: 2, how: "drop" }], third: { mood: "out", act: "" }, hero: { act: "jump", mood: "shock" }, mon: { act: "clap", mood: "joy" }, sfx: "kill", shake: 1 }] }
          ]
        },
        { beat: 1500, hero: { act: "run", mood: "joy", hold: "" }, mon: { act: "flee", mood: "joy", hold: "ring" }, third: { act: "", mood: "confused" }, sfx: "gold" },
        { beat: 1100, third: { act: "lookround", mood: "sad" } },
        { beat: 1900, third: { act: "dance", mood: "joy", hold: "ring" }, fx: [["note", "third"]], sfx: "potionGet" }
      ]
    },

    // By bicycle, by train, or on somebody's back.
    10: {
      place: "station", cast: ["hero", "ghoul"],
      steps: [
        { beat: 1300, put: [{ id: "b", thing: "bike", x: 0, y: 26, k: 1.05, z: "back", how: "none" }], hero: { act: "enter", mood: "happy" }, mon: { act: "lookround", mood: "calm" } },
        { who: "ghoul", say: "何[なん]で 学校[がっこう]へ 行[い]きますか。", pics: { 0: "how", 1: "school", 2: "go" }, mood: "calm", act: "offer", hero: { act: "", mood: "calm" } },
        {
          mon: { act: "think", mood: "calm" },
          ask: [
            { say: "自転車[じてんしゃ]で 行[い]きます。", pic: "bike", ok: 1, act: "point", mood: "proud", then: [{ beat: 1000, mon: { act: "clap", mood: "love" }, fx: [["star", "hero"]], sfx: "gold" }] },
            { say: "ともだちと 行[い]きました。", pic: "withfriend", act: "offer", mood: "happy", oops: [{ beat: 2200, mon: { act: "cling", mood: "love" }, hero: { act: "slump", mood: "effort" }, fx: [["heart", "mon"]], sfx: "hit" }] },
            { say: "山[やま]です。", pic: "mountain", act: "point", mood: "smug", oops: [{ beat: 2100, put: [{ id: "m", thing: "mountain", x: 0, y: 8, k: 1.9, how: "drop" }], mon: { act: "shock", mood: "shock" }, sfx: "kill", shake: 1 }] }
          ]
        },
        { who: "ghoul", say: "先生[せんせい]は？", pics: { 0: { pic: "word:せんせい", q: 1 } }, mood: "calm", act: "offer", hero: { act: "", mood: "calm" } },
        {
          pics: 1, mon: { act: "lookround", mood: "calm" }, put: [{ id: "tr", thing: "train", at: "place", x: 300, y: 34, k: 1.5, z: "back", how: "none" }],
          ask: [
            { say: "電車[でんしゃ]で 来[き]ます。", pic: "train", ok: 1, act: "point", mood: "happy", then: [{ beat: 2700, put: [{ id: "tr", thing: "train", at: "place", x: 0, y: 34, k: 1.5, z: "back", how: "pass" }], hero: { act: "wave", mood: "joy" }, mon: { act: "wave", mood: "joy" }, sfx: "potionGet" }] },
            { say: "あるいて きました。", pic: "walk", act: "offer", mood: "smug", oops: [{ beat: 2100, take: ["b", "tr"], put: [{ id: "t", thing: "tired", x: 0, y: 40, k: 1, z: "back" }], mon: { act: "huglove", mood: "sad" }, sfx: "miss" }] },
            { say: "ひとりです。", pic: "alone", act: "offer", mood: "sad", oops: [{ beat: 2200, take: ["b", "tr"], put: [{ id: "t", thing: "lonely", x: 0, y: 40, k: 1, z: "back" }], mon: { act: "slump", mood: "cry" }, sfx: "miss" }] }
          ]
        },
        { beat: 900, take: ["tr"], hero: { act: "point", mood: "happy" }, mon: { act: "cheer", mood: "joy" }, sfx: "item" },
        { beat: 2900, take: ["b"], hero: { gone: 1 }, mon: { gone: 1 }, put: [{ id: "r", thing: "riders", x: 0, y: 6, k: 1.7, how: "pass" }], sfx: "gold" },
        { beat: 800, take: ["r"], sfx: "kill", shake: 1 },
        { beat: 1700, put: [{ id: "w", thing: "wreck", x: 0, y: 10, k: 1.15, how: "throw" }], hero: { gone: 0, act: "enter", mood: "out" }, mon: { gone: 0, act: "enter", mood: "out" }, sfx: "hit" },
        { who: "hero", say: "どこも 行[い]きません。", pics: { 0: "nowhere", 1: { pic: "go", no: 1 } }, mood: "worry", act: "shake", mon: { act: "", mood: "sad" } },
        { beat: 1200, mon: { act: "nod", mood: "sad" }, hero: { act: "", mood: "calm" } }
      ]
    },

    // Nothing planned for the eighth of June. Nothing at all.
    11: {
      place: "party", cast: ["hero", "captain", "fiend"], third: { at: 0, up: 0, k: 0.96, tall: 1.38 }, set: "table",
      steps: [
        { beat: 1300, hero: { act: "enter", mood: "happy" }, mon: { act: "salute", mood: "smug" } },
        { who: "captain", say: "いつ まちへ 来[き]ましたか。", pics: { 0: "when", 1: "town", 2: "come" }, mood: "calm", act: "offer", hero: { act: "", mood: "calm" } },
        {
          mon: { act: "think", mood: "calm" },
          ask: [
            { say: "さんがつ とおかに きました。", pic: "march10", ok: 1, act: "offer", mood: "happy", then: [{ beat: 900, mon: { act: "nod", mood: "happy" }, sfx: "item" }] },
            { say: "らいねんの 一月[いちがつ]に かえります。", pic: "jan", act: "wave", mood: "calm", oops: [{ beat: 2200, mon: { act: "show", mood: "cry", hold: "suitcase" }, hero: { act: "shock", mood: "shock" }, sfx: "miss" }] },
            { say: "ともだちです。", pic: "friend", act: "offer", mood: "love", oops: [{ beat: 2100, mon: { act: "huglove", mood: "love" }, fx: [["heart", "mon"]], sfx: "potionGet" }] }
          ]
        },
        { who: "captain", say: "たんじょうびは いつですか。", pics: { 0: "birthday", 1: "when" }, mood: "happy", act: "offer", put: [{ id: "cal", thing: "calendar", x: 0, y: TOP + 8, k: 0.8 }], hero: { act: "", mood: "calm" } },
        {
          mon: { act: "think", mood: "smug" },
          ask: [
            { say: "ろくがつ ようかです。", pic: "june8", ok: 1, act: "point", mood: "happy", then: [{ beat: 500, mon: { act: "", mood: "shock" } }] },
            { say: "百[ひゃく]さいです。", pic: "hundred", act: "slump", mood: "happy", oops: [{ beat: 2100, hero: { marks: ["beard"], act: "slump", mood: "sleepy" }, mon: { act: "salute", mood: "shock" }, sfx: "miss" }] },
            { say: "コーヒーです。", pic: "word:コーヒー", act: "offer", mood: "happy", oops: [{ beat: 2100, mon: { act: "drink", mood: "joy", hold: "coffee", marks: ["leak"] }, hero: { act: "shock", mood: "shock" }, sfx: "potion" }] }
          ]
        },
        { who: "captain", say: "そうですか。", pics: { 0: "june8" }, mood: "smug", act: "nod", hero: { act: "", mood: "calm" } },
        { beat: 1300, dark: 1, hero: { act: "lookround", mood: "fear" }, sfx: "miss" },
        { beat: 700, dark: 0, take: ["cal"], put: [{ id: "cake", thing: "cake", x: 0, y: TOP + 8, k: 1, how: "pop" }], third: { gone: 0, act: "cheer", mood: "joy" }, mon: { act: "cheer", mood: "joy" }, hero: { act: "shock", mood: "shock" }, fx: [["confetti", "third"], ["confetti", "mon"]], sfx: "gold", shake: 1 },
        { who: "fiend", say: "たんじょうびです。", pics: { 0: "birthday" }, mood: "joy", act: "cheer", hero: { act: "", mood: "love" }, mon: { act: "clap", mood: "joy" } },
        { beat: 1500, hero: { act: "cheer", mood: "joy" }, third: { act: "clap", mood: "joy" }, mon: { act: "dance", mood: "joy", marks: ["fire"] }, fx: [["confetti", "hero"]], sfx: "potionGet" },
        { beat: 1700, mon: { act: "lookup", mood: "shock", marks: ["fire"] }, hero: { act: "shock", mood: "shock" }, third: { act: "laugh", mood: "joy" }, sfx: "miss" }
      ]
    },

    // Lunch with Bob. He does not eat what you think he eats.
    12: {
      place: "picnic", cast: ["hero", "zombie"], set: "table", look: { zombie: { bib: 1 } },
      steps: [
        { beat: 1400, hero: { act: "enter", mood: "happy" }, mon: { act: "ring", hold: "bell", mood: "happy" }, sfx: "gold" },
        { who: "zombie", say: "さあ、昼[ひる]ごはんです。", pics: { 1: "noon" }, mood: "joy", act: "ring", hero: { act: "", mood: "calm" } },
        {
          who: "zombie", say: "いっしょに たべませんか。", pics: { 0: "together", 1: { pic: "eat", q: 1 } }, mood: "happy", act: "offer", hold: "",
          put: [{ id: "p1", thing: "plate", x: -74, y: TOP, k: 0.9, how: "pop" }, { id: "p2", thing: "plate", x: 74, y: TOP, k: 0.9, how: "pop" }]
        },
        {
          mon: { act: "offer", mood: "happy" },
          ask: [
            { say: "はい。", pic: "yes", ok: 1, act: "cheer", mood: "joy", then: [{ beat: 900, mon: { act: "cheer", mood: "joy" }, sfx: "potionGet" }] },
            { say: "いいえ。", pic: "no", act: "shake", mood: "smug", oops: [{ beat: 2000, mon: { act: "slump", mood: "cry" }, sfx: "miss" }] }
          ]
        },
        { who: "zombie", say: "ゆうしゃさんは なにを たべますか。", pics: { 0: "hero", 1: "eatwhat", 2: "eat" }, mood: "calm", act: "offer", hero: { act: "", mood: "calm" } },
        {
          mon: { act: "", mood: "calm" },
          ask: [
            {
              say: "パンです。", pic: "bread", ok: 1, act: "offer", mood: "happy",
              then: [
                { beat: 900, put: [{ id: "bread", thing: "bread", x: -74, y: TOP + 12, k: 0.72, how: "drop" }], sfx: "item", hero: { act: "cheer", mood: "joy" }, mon: { mood: "happy", act: "clap" } },
                { beat: 1300, take: ["bread"], hero: { act: "munch", mood: "happy", hold: "bread" } }
              ]
            },
            { say: "ボブです。", pic: "bob", act: "point", mood: "hungry", oops: [{ beat: 2300, put: [{ id: "dish", thing: "dish", x: -74, y: TOP + 6, k: 0.95, how: "drop" }], mon: { act: "hug", mood: "fear" }, sfx: "hit" }] },
            { say: "みせです。", pic: "shop", act: "offer", mood: "hungry", oops: [{ beat: 800, put: [{ id: "shop", thing: "shop", x: -74, y: TOP + 6, k: 1, how: "drop" }], mon: { act: "", mood: "confused" }, sfx: "hit", shake: 1 }, { beat: 1700, hero: { act: "bite", mood: "hungry" }, mon: { mood: "shock" }, sfx: "miss" }] }
          ]
        },
        {
          who: "zombie", say: "わたしは やさいを たべます。", pics: { 0: "me", 1: "veg", 2: "eat" }, mood: "happy", act: "self", hero: { act: "", mood: "calm", hold: "" },
          cues: { 1: { mon: { act: "show", hold: "carrot" } }, 2: { mon: { act: "munch", hold: "carrotbit" } } }
        },
        {
          mon: { act: "plate", mood: "hungry", hold: "" }, hero: { act: "think", mood: "calm" },
          ask: [
            {
              say: "トマトです。", pic: "tomato", ok: 1, act: "offer", mood: "happy",
              then: [
                { beat: 800, put: [{ id: "tom", thing: "tomato", x: 74, y: TOP + 12, k: 0.78, how: "drop" }], mon: { act: "clap", mood: "love" }, sfx: "item" },
                { beat: 900, take: ["tom"], mon: { act: "squeeze", mood: "effort", hold: "tomato" }, hero: { act: "", mood: "worry" } },
                { beat: 1500, mon: { act: "drink", mood: "joy", hold: "juice", marks: ["stain"] }, fx: [["splash", "mon"]], sfx: "potion" },
                { beat: 1300, mon: { act: "show", mood: "joy" }, hero: { act: "shock", mood: "fear" }, sfx: "miss" }
              ]
            },
            {
              say: "にくです。", pic: "meat", act: "offer", mood: "happy",
              oops: [
                { beat: 900, put: [{ id: "steak", thing: "steak", x: 74, y: TOP + 12, k: 0.9, how: "drop" }], mon: { mood: "shock", act: "jump" }, sfx: "hit", shake: 1 },
                { who: "zombie", say: "にくですか。いいえ、たべません。", pics: { 0: { pic: "meat", q: 1 }, 1: "no", 2: { pic: "eat", no: 1 } }, mood: "fear", act: "shake" },
                { beat: 1900, mon: { act: "faint", mood: "out" }, hero: { mood: "shock", act: "shock" }, sfx: "kill" }
              ]
            }
          ]
        },
        { who: "zombie", say: "トマトジュースを のみます。", pics: { 0: "tomatojuice", 1: "drink" }, mood: "joy", act: "show", hold: "juice", cues: { 1: { mon: { act: "drink" }, hero: { act: "", mood: "calm" } } } },
        { who: "hero", say: "のみます。", pics: { 0: "drink" }, mood: "happy", act: "show", hold: "juice", mon: { act: "show", mood: "joy" }, sfx: "potionGet" },
        { beat: 1500, hero: { act: "drink", mood: "happy" }, mon: { act: "drink", mood: "joy" }, sfx: "potion" },
        { beat: 1300, hero: { act: "shock", mood: "shock", hold: "juice" }, mon: { act: "lookdown", mood: "shock", marks: ["stain", "leak"] }, sfx: "miss" },
        { beat: 2000, hero: { act: "laugh", mood: "joy", hold: "" }, mon: { act: "laugh", mood: "joy", hold: "" } }
      ]
    },

    // Football with Captain. The ball does not last; he has a spare.
    13: {
      place: "pitch", cast: ["hero", "captain"],
      steps: [
        { beat: 1300, hero: { act: "enter", mood: "happy", hold: "ball" }, mon: { act: "salute", mood: "happy" } },
        { who: "captain", say: "どようびに なにを しますか。", pics: { 0: "saturday", 1: "what" }, mood: "calm", act: "offer", hero: { act: "show", mood: "calm", hold: "ball" } },
        {
          hero: { act: "show", mood: "calm", hold: "ball" }, mon: { act: "think", mood: "calm" },
          ask: [
            { say: "サッカーです。", pic: "soccer", ok: 1, act: "show", hold: "ball", mood: "joy", then: [{ beat: 800, mon: { act: "cheer", mood: "joy" }, sfx: "item" }] },
            { say: "駅[えき]です。", pic: "word:えき", act: "offer", hold: "", mood: "calm", oops: [{ beat: 2700, put: [{ id: "tr", thing: "train", x: 0, y: 4, k: 1.15, how: "pass" }], mon: { act: "shock", mood: "shock" }, hero: { act: "shock", mood: "shock" }, sfx: "hit", shake: 1 }] },
            { say: "みます。", pic: "see", act: "stare", hold: "", mood: "calm", oops: [{ beat: 2200, hero: { act: "stare" }, mon: { act: "hug", mood: "worry" }, sfx: "miss" }] }
          ]
        },
        { who: "captain", say: "いっしょに サッカーを しませんか。", pics: { 0: "friend", 1: "soccer" }, mood: "happy", act: "offer", hero: { act: "", mood: "happy", hold: "" } },
        {
          pics: 1, mon: { act: "offer", mood: "happy" },
          ask: [
            {
              say: "はい。", pic: "yes", ok: 1, act: "cheer", mood: "joy",
              then: [
                { beat: 700, put: [{ id: "ball", thing: "ball", by: "hero", x: 86, y: 0, k: 0.8, how: "drop" }], hero: { act: "", mood: "effort" }, mon: { act: "clap", mood: "joy" } },
                { beat: 600, hero: { act: "kick", mood: "effort" }, sfx: "hit" },
                { beat: 1500, put: [{ id: "ball", thing: "flat", by: "hero", x: 92, y: 0, k: 0.8, how: "pop" }], hero: { act: "lookdown", mood: "shock" }, mon: { act: "shock", mood: "shock" }, fx: [["puff", "hero"]], sfx: "kill" }
              ]
            },
            { say: "いいえ。", pic: "no", act: "shake", mood: "smug", oops: [{ beat: 2000, mon: { act: "slump", mood: "cry" }, fx: [["rain", "mon"]], sfx: "miss" }] },
            { say: "のみます。", pic: "drink", act: "drink", hold: "ball", mood: "happy", oops: [{ beat: 2100, hero: { act: "bite", mood: "effort", hold: "" }, mon: { act: "shock", mood: "shock" }, sfx: "potion" }] }
          ]
        },
        { who: "captain", say: "ボールは わたしの あたまです。", pics: { 0: "ball", 1: "me", 2: "myhead" }, mood: "proud", act: "self", hero: { act: "", mood: "worry" }, cues: { 2: { mon: { act: "holdhead" }, hero: { act: "shock", mood: "shock" } } } },
        { beat: 900, mon: { act: "holdhead", mood: "happy" }, hero: { act: "think", mood: "worry" } },
        { beat: 450, take: ["ball"], hero: { act: "kick", mood: "effort" } },
        { beat: 1500, mon: { act: "headfly", mood: "joy" }, hero: { act: "cheer", mood: "joy" }, fx: [["star", "mon"]], sfx: "hit", shake: 1 },
        { who: "captain", say: "じゃ、まちで あいましょう。", pics: { 1: "town", 2: "meet" }, mood: "joy", hero: { act: "wave", mood: "happy" }, sfx: "gold" },
        { beat: 1700, hero: { act: "laugh", mood: "joy" } }
      ]
    },

    // Chopsticks, explained to someone with claws.
    14: {
      place: "noodles", cast: ["hero", "scavenger"], set: "desk",
      steps: [
        { beat: 1300, put: [{ id: "b1", thing: "bowl", x: -78, y: TOP + 6, k: 0.8, how: "none" }, { id: "b2", thing: "bowl", x: 78, y: TOP + 6, k: 0.8, how: "none" }], hero: { act: "enter", mood: "hungry" }, mon: { act: "stare", mood: "hungry" } },
        { who: "scavenger", say: "これは にほんごで なんですか。", pics: { 0: "hashi", 1: "japanese", 2: "what" }, mood: "confused", act: "show", hold: "hashi", hero: { act: "", mood: "calm" } },
        {
          mon: { act: "show", mood: "confused" },
          ask: [
            { say: "はしです。", pic: "hashi", ok: 1, act: "point", mood: "happy", then: [{ beat: 800, mon: { act: "nod", mood: "happy" }, sfx: "item" }] },
            { say: "てがみです。", pic: "letter", act: "offer", mood: "smug", oops: [{ beat: 2200, put: [{ id: "po", thing: "postbox", x: 0, y: TOP + 4, k: 1.05, how: "drop" }], mon: { act: "offer", mood: "happy" }, hero: { act: "", mood: "confused" }, sfx: "hit" }] },
            { say: "ボールです。", pic: "ball", act: "offer", mood: "smug", oops: [{ beat: 800, mon: { act: "kick", mood: "effort", hold: "" }, sfx: "hit" }, { beat: 1500, mon: { act: "hop", mood: "cry" }, fx: [["star", "mon"]], sfx: "miss" }] }
          ]
        },
        { who: "scavenger", say: "はしですか。ありがとう ございます。", pics: { 0: "hashi", 1: "thanksS" }, mood: "happy", act: "bow", cues: { 1: { mon: { hold: "", marks: ["sticks"], mood: "joy", act: "" }, hero: { act: "shock", mood: "shock" } } } },
        { who: "scavenger", say: "わたしは いつも てで たべます。", pics: { 0: "me", 2: "hand", 3: "eatS" }, mood: "proud", act: "self", hero: { act: "", mood: "worry" }, cues: { 2: { mon: { act: "wave" } }, 3: { mon: { act: "munch", hold: "slurp", mood: "joy" } } } },
        {
          mon: { act: "munch", mood: "joy", hold: "slurp" },
          ask: [
            { say: "じゃ、きょうは はしで たべましょう。", pic: "today", ok: 1, act: "offer", mood: "happy", then: [{ beat: 1000, mon: { act: "show", mood: "worry", hold: "hashi", marks: [] }, hero: { act: "nod", mood: "happy" }, sfx: "item" }] },
            { say: "かきます。", pic: "write", act: "write", mood: "calm", oops: [{ beat: 2200, put: [{ id: "n", thing: "wrote", x: 0, y: TOP + 6, k: 1 }], mon: { act: "write", mood: "effort", hold: "slurp" }, hero: { act: "", mood: "confused" }, sfx: "miss" }] },
            { say: "いいえ。", pic: "no", act: "shake", mood: "calm", oops: [{ beat: 2000, mon: { act: "slump", mood: "cry", hold: "" }, sfx: "miss" }] }
          ]
        },
        { beat: 1200, mon: { act: "squeeze", mood: "effort", hold: "hashi" }, hero: { act: "plate", mood: "happy" } },
        { beat: 1500, take: ["b2"], mon: { act: "shock", mood: "shock", hold: "broken" }, hero: { act: "shock", mood: "shock", marks: ["noodles"] }, fx: [["puff", "hero"]], sfx: "kill", shake: 1 },
        { who: "hero", say: "たいへんですね。", pics: { 0: "tough" }, mood: "worry", act: "slump", mon: { act: "", mood: "worry" } },
        { beat: 1900, mon: { act: "munch", mood: "joy", hold: "broken" }, hero: { act: "laugh", mood: "joy" }, sfx: "potion" }
      ]
    },

    // A present for Bob's mother. She is in.
    15: {
      place: "grave", cast: ["hero", "zombie"],
      steps: [
        { beat: 1300, put: [{ id: "st", thing: "stone", x: 0, y: 44, k: 1.15, z: "back", how: "none" }], hero: { act: "enter", mood: "happy" }, mon: { act: "show", mood: "happy", hold: "flowers" } },
        { who: "zombie", say: "きょうは たんじょうびです。", pics: { 0: "today", 1: "birthday" }, mood: "happy", act: "show", hold: "flowers", hero: { act: "", mood: "calm" } },
        { who: "zombie", say: "ははに はなを あげます。", pics: { 0: "mom", 1: "flower", 2: "give" }, mood: "love", act: "show", cues: { 0: { mon: { act: "offer" } }, 1: { mon: { act: "show" } } } },
        { who: "zombie", say: "もう プレゼントを かいましたか。", pics: { 1: "gift", 2: { pic: "buy", q: 1 } }, mood: "calm", act: "offer", hero: { act: "", mood: "shock" } },
        {
          hero: { act: "show", mood: "worry", hold: "wallet" }, mon: { act: "", mood: "calm" },
          ask: [
            { say: "まだです。", pic: "notyet", ok: 1, act: "show", hold: "wallet", mood: "worry", then: [{ beat: 900, mon: { act: "nod", mood: "happy" }, sfx: "item" }] },
            { say: "もらいます。", pic: "get", act: "show", hold: "flowers", mood: "joy", oops: [{ beat: 2000, mon: { act: "slump", mood: "cry", hold: "" }, sfx: "miss" }] },
            { say: "おかあさんです。", pic: "mom", act: "offer", hold: "", mood: "calm", oops: [{ beat: 2200, put: [{ id: "mh", thing: "momhand", x: 0, y: 34, k: 1.1, z: "back", how: "rise" }], mon: { act: "wave", mood: "joy" }, hero: { act: "shock", mood: "shock" }, sfx: "kill", shake: 1 }] }
          ]
        },
        { who: "zombie", say: "トマトを あげましょう。", pics: { 0: "tomato", 1: "give" }, mood: "joy", act: "offer", hold: "tomato", hero: { act: "", mood: "happy", hold: "" } },
        { who: "zombie", say: "おかあさんに なにを あげますか。", pics: { 0: "mom", 1: "givewhat" }, mood: "happy", act: "offer", hold: "", hero: { act: "show", mood: "calm", hold: "tomato" } },
        {
          hero: { act: "show", mood: "calm", hold: "tomato" }, mon: { act: "", mood: "calm" },
          ask: [
            {
              say: "トマトです。", pic: "tomato", ok: 1, act: "offer", hold: "tomato", mood: "happy",
              then: [
                { beat: 700, hero: { act: "", mood: "calm", hold: "" }, put: [{ id: "tm", thing: "tomato", x: 0, y: 30, k: 0.6, z: "back", how: "drop" }], sfx: "item" },
                { beat: 1500, take: ["tm"], put: [{ id: "mh", thing: "momtomato", x: 0, y: 34, k: 1.15, z: "back", how: "rise" }], hero: { act: "shock", mood: "shock" }, mon: { act: "clap", mood: "love" }, sfx: "kill", shake: 1 }
              ]
            },
            { say: "ボブです。", pic: "bob", act: "point", hold: "", mood: "smug", oops: [{ beat: 1000, put: [{ id: "mh", thing: "momhand", by: "mon", x: 0, y: 0, k: 1.3, how: "rise" }], mon: { act: "shock", mood: "shock" }, sfx: "kill" }, { beat: 1300, take: ["mh"], mon: { act: "sink", mood: "shock" }, hero: { act: "shock", mood: "shock" }, sfx: "miss", shake: 1 }] },
            { say: "みせです。", pic: "shop", act: "offer", hold: "", mood: "proud", oops: [{ beat: 2000, put: [{ id: "sh", thing: "shop", x: 0, y: 34, k: 1.35, z: "back", how: "drop" }], mon: { act: "jump", mood: "shock" }, sfx: "hit", shake: 1 }] }
          ]
        },
        { who: "zombie", say: "すてきな プレゼントですね。", pics: { 0: "pretty", 1: "gift" }, mood: "love", act: "huglove", hero: { act: "", mood: "happy" }, fx: [["heart", "mon"]] },
        { beat: 2000, put: [{ id: "mh", thing: "momhand", x: 0, y: 34, k: 1.15, z: "back", how: "pat" }], hero: { act: "wave", mood: "joy" }, mon: { act: "wave", mood: "joy" }, fx: [["heart", "hero"]], sfx: "potionGet" }
      ]
    },

    // How is work? Look behind you first.
    16: {
      place: "office", cast: ["hero", "captain", "bub"], third: { at: 52, up: 0, k: 1, tall: 1.3 }, set: "desk",
      steps: [
        { beat: 1300, put: [{ id: "p1", thing: "papers", x: -84, y: TOP + 8, k: 0.6, how: "none" }], hero: { act: "write", mood: "effort" }, mon: { act: "enter", mood: "happy" } },
        { who: "captain", say: "しごとは どうですか。", pics: { 0: "work", 1: "what" }, mood: "happy", act: "offer", hero: { act: "", mood: "worry" } },
        {
          hero: { act: "slump", mood: "worry" }, mon: { act: "think", mood: "calm" },
          ask: [
            { say: "いそがしいです。", pic: "busy", ok: 1, act: "slump", mood: "cry", then: [{ beat: 1000, put: [{ id: "p2", thing: "tower", x: -6, y: TOP + 8, k: 0.46, how: "drop" }], mon: { act: "nod", mood: "sad" }, sfx: "hit" }] },
            { say: "ちいさいです。", pic: "small", act: "offer", mood: "calm", oops: [{ beat: 2200, hero: { act: "tiny", mood: "shock" }, mon: { act: "stare", mood: "shock" }, sfx: "miss" }] },
            { say: "さむいです。", pic: "cold", act: "freeze", mood: "fear", oops: [{ beat: 2200, put: [{ id: "ice", thing: "ice", by: "hero", x: 0, y: 0, k: 1, how: "pop" }], hero: { act: "freeze", mood: "fear" }, mon: { act: "shock", mood: "shock" }, sfx: "hit" }] }
          ]
        },
        { who: "captain", say: "わたしは 毎日[まいにち] いそがしいです。", pics: { 0: "me", 1: "week7", 2: "busy" }, mood: "sad", act: "self", hero: { act: "", mood: "sad" } },
        { who: "captain", say: "ボスは あまり しんせつじゃ ありません。", pics: { 0: "boss", 2: { pic: "kind", no: 1 } }, mood: "smug", act: "show", hero: { act: "", mood: "calm" }, cues: { 2: { third: { gone: 0, act: "rise", mood: "angry" }, hero: { mood: "fear", act: "shock" } } } },
        { beat: 900, hero: { act: "point", mood: "fear" }, mon: { act: "laugh", mood: "joy" }, third: { act: "", mood: "angry" }, sfx: "miss" },
        { who: "bub", say: "わたしは とても しんせつな ボスです。", pics: { 0: "me", 2: "kind", 3: "boss" }, mood: "smug", act: "self", mon: { act: "jump", mood: "shock" }, hero: { act: "", mood: "fear" }, sfx: "hit" },
        { who: "captain", say: "あ、ボスです。しつれいします。", pics: { 1: "boss", 2: "sorrygo" }, mood: "fear", act: "salute", third: { act: "", mood: "angry" } },
        { beat: 1100, mon: { act: "flee", mood: "fear" }, third: { act: "", mood: "smug" }, sfx: "miss" },
        {
          of: { who: "bub", say: "わたしは とても しんせつな ボスです。", pics: { 0: "me", 2: "kind", 3: "boss" } },
          hero: { act: "think", mood: "worry" }, third: { act: "", mood: "smug" },
          ask: [
            { say: "しんせつです。", pic: "kind", ok: 1, act: "bow", mood: "worry", then: [{ beat: 1300, third: { act: "huglove", mood: "love" }, hero: { act: "", mood: "worry" }, fx: [["heart", "third"]], sfx: "potionGet" }] },
            { say: "ボスは あまり しんせつじゃ ありません。", pic: "boss", act: "point", mood: "smug", oops: [{ beat: 2100, third: { act: "point", mood: "angry" }, put: [{ id: "bx", thing: "fired", x: -40, y: TOP + 10, k: 0.95, how: "drop" }], hero: { act: "shock", mood: "shock" }, sfx: "kill", shake: 1 }] },
            { say: "あたらしいです。", pic: "word:en:new", act: "offer", mood: "calm", oops: [{ beat: 2100, third: { act: "lookround", mood: "confused" }, hero: { act: "", mood: "worry" }, fx: [["star", "third"]], sfx: "miss" }] }
          ]
        },
        { beat: 1900, put: [{ id: "p3", thing: "mountainpapers", x: -36, y: TOP + 8, k: 0.72, how: "drop" }], third: { act: "clap", mood: "joy" }, hero: { act: "shock", mood: "shock" }, sfx: "hit", shake: 1 },
        { beat: 1600, hero: { act: "slump", mood: "cry" }, third: { act: "wave", mood: "joy" } }
      ]
    },

    // Tea at Ghoul's. The house is old, the sweets are fresh. Very fresh.
    17: {
      place: "ghoulhome", cast: ["hero", "ghoul", "mimo"], third: { at: 0, up: 0, k: 0.96, tall: 1.34 }, set: "tea", look: { ghoul: { apron: 1 } },
      steps: [
        { beat: 1300, put: [{ id: "pot", thing: "pot", x: 0, y: TOP + 10, k: 0.72, how: "none" }], hero: { act: "enter", mood: "happy" }, mon: { act: "wave", mood: "joy" } },
        { who: "ghoul", say: "いらっしゃい。どうぞ。", pics: { 0: "welcome", 1: "offer" }, mood: "joy", act: "offer", hero: { act: "bow", mood: "happy" } },
        { who: "ghoul", say: "うちは ふるいですが、しずかです。", pics: { 0: "house", 1: "oldhouse", 2: "quiet" }, mood: "proud", act: "show", hero: { act: "lookround", mood: "calm" } },
        { beat: 1500, put: [{ id: "bat", thing: "bat", x: 0, y: 250, k: 1, how: "drop" }], hero: { act: "shock", mood: "shock" }, mon: { act: "", mood: "worry" }, sfx: "kill", shake: 1 },
        { who: "ghoul", say: "おちゃは いかがですか。", pics: { 0: { pic: "word:おちゃ", q: 1 } }, mood: "happy", act: "show", hold: "tea", take: ["bat"], hero: { act: "", mood: "calm" } },
        {
          pics: 1, mon: { act: "show", mood: "happy" },
          ask: [
            { say: "はい。", pic: "yes", ok: 1, act: "nod", mood: "happy", then: [{ beat: 1300, hero: { act: "drink", mood: "happy", hold: "tea" }, mon: { act: "drink", mood: "happy", hold: "tea" }, sfx: "potion" }] },
            { say: "ふるいです。", pic: "oldhouse", act: "point", mood: "smug", oops: [{ beat: 2200, put: [{ id: "oc", thing: "oldcup", x: -76, y: TOP + 8, k: 1, how: "drop" }], mon: { act: "sword", mood: "proud", hold: "" }, hero: { act: "shock", mood: "worry" }, sfx: "item" }] },
            { say: "ねます。", pic: "sleep", act: "nap", mood: "sleepy", oops: [{ beat: 2200, put: [{ id: "bl", thing: "blanket", by: "hero", x: 4, y: 52, k: 1, how: "drop" }], mon: { act: "huglove", mood: "love", hold: "" }, sfx: "potion" }] }
          ]
        },
        { who: "ghoul", say: "この おかしは おいしいですよ。", pics: { 1: "sweets", 2: "word:en:delicious" }, mood: "joy", act: "offer", hold: "", hero: { act: "", mood: "hungry", hold: "" }, put: [{ id: "sw", thing: "crawl", x: -70, y: TOP + 8, k: 0.8, how: "throw" }] },
        {
          hero: { act: "stare", mood: "calm" }, mon: { act: "", mood: "happy" },
          ask: [
            { say: "おいしいです。", pic: "word:en:delicious", ok: 1, act: "munch", hold: "dango", mood: "joy", then: [{ beat: 1300, take: ["sw"], hero: { act: "munch", mood: "joy", hold: "dango" }, mon: { act: "cheer", mood: "joy" }, fx: [["heart", "mon"]], sfx: "potionGet" }] },
            { say: "しずかです。", pic: "quiet", act: "offer", mood: "calm", oops: [{ beat: 2200, put: [{ id: "sw", thing: "sweetscream", x: -60, y: TOP + 8, k: 1.1, how: "pop" }], hero: { act: "shock", mood: "shock" }, mon: { act: "shock", mood: "shock" }, fx: [["note", "hero"]], sfx: "kill", shake: 1 }] },
            { say: "たかいです。", pic: "howmuch", act: "point", mood: "worry", oops: [{ beat: 2100, put: [{ id: "tg", thing: "tag1000", x: -10, y: TOP + 8, k: 0.8, how: "drop" }], mon: { act: "shake", mood: "cry" }, sfx: "gold" }] }
          ]
        },
        { who: "ghoul", say: "あしたも 来[き]ませんか。", pics: { 0: "tomorrow", 1: { pic: "comeq", q: 1 } }, mood: "love", act: "offer", hero: { act: "", mood: "happy", hold: "" } },
        {
          mon: { act: "offer", mood: "happy" },
          ask: [
            { say: "来[き]ます。", pic: "comeq", ok: 1, act: "cheer", mood: "joy", then: [{ beat: 1200, mon: { act: "dance", mood: "joy" }, hero: { act: "dance", mood: "joy" }, fx: [["heart", "mon"], ["heart", "hero"]], sfx: "potionGet" }] },
            { say: "うちです。", pic: "house", act: "show", hold: "suitcase", mood: "proud", oops: [{ beat: 2100, mon: { act: "shock", mood: "shock" }, hero: { act: "show", hold: "suitcase", mood: "proud" }, sfx: "hit" }] },
            { say: "いまから クビです！", pic: "fired", act: "point", mood: "angry", oops: [{ beat: 2200, put: [{ id: "bx", thing: "box", x: 76, y: TOP + 8, k: 0.9, how: "drop" }], mon: { act: "slump", mood: "cry" }, sfx: "hit" }] }
          ]
        },
        // Where a light burns there is a moth. She has brought her own cup.
        { beat: 900, third: { gone: 0, act: "rise", mood: "happy", hold: "tea" }, hero: { act: "shock", mood: "shock" }, mon: { act: "shock", mood: "shock" }, sfx: "miss" },
        { who: "mimo", say: "もう いっぱい いかがですか。", pics: { 1: { pic: "word:おちゃ", q: 1 } }, mood: "happy", act: "show", hold: "tea", hero: { act: "", mood: "worry" }, mon: { act: "", mood: "confused" } },
        { beat: 1900, put: [{ id: "sw", thing: "crawl", x: 0, y: 14, k: 1, how: "throw" }], hero: { act: "drink", mood: "joy", hold: "tea" }, mon: { act: "drink", mood: "joy", hold: "tea" }, third: { act: "drink", mood: "joy", hold: "tea" }, sfx: "gold" }
      ]
    }
  };
}());
