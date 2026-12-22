/* Language Hell stories, the scenes: what happens in each (played by language-hell-story.js).

   Every spoken line is a line of language-hell-ja-data.js, written here exactly as there, and has a
   clip for the one who says it (tools/language-hell-story-check.mjs).

   A scene: { place, cast: [left, right], set: "table" | "mound", steps }. A step is one of
     { who, say, pics, mood, act, cues, ... }  a spoken line. pics: word number -> picture, or
                                               { pic, no: 1 } crossed out, { pic, q: 1 } with a "?".
                                               cues: word number -> changes, when that word is heard
     { beat: ms, ... }                         a moment without words
     { ask: [replies], pics: 1 }               the hero answers. Each reply: { say, pic, mood, act }
                                               and ok: 1 with then: [steps], or oops: [steps]: what
                                               you just said, shown. After it all is as it was before.
                                               pics: 1 shows the replies' pictures from the start
   Changes, in any step: hero: {...}, mon: {...} ({ mood, act, hold, holdB, look, wear, marks, lost,
   gone }), put: [{ id, thing, x, y, k, how }], take: [ids], fx: [[kind, who]], sfx, shake. */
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
    }
  };
}());
