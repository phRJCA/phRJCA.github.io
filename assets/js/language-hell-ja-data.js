/* Language Hell: Japanese lines for the "Learn Japanese" study mode.
 *
 * STUB: a few lines per monster so the typing engine can be played and tested.
 * The ja-content session replaces this whole file with the real curriculum.
 *
 * Shape (read by language-hell.js, checked by tools/language-hell-check.mjs):
 *   talks[talk][floor] = [{ ja, romaji, en, kr }]   same talk ids and floors as DATA.talks
 *   tutor              = { ja, romaji, en, kr }       the Chronicler's practice line ({name} allowed)
 *   words[English]     = { ja, romaji, en, kr }       object words (Open, Smash, Close, Drink, Pray) and
 *                                                    the Simplify spell chant
 * ja: kana only on floor 1 (spaces between words are fine, punctuation is skipped).
 * romaji: Hepburn as the learner types it (spaces allowed); it must complete the kana line.
 * en / kr: the meaning shown in the UI language.
 */
window.LANGUAGE_HELL_DATA_JA = {
  stub: true,
  tutor: { ja: "こんにちは。わたしは {name} です。", romaji: "konnichiha. watashiha {name} desu.", en: "Hello. I am {name}.", kr: "안녕하세요. 저는 {name}입니다." },
  words: {
    Open: { ja: "あける", romaji: "akeru", en: "open", kr: "열다" },
    Close: { ja: "しめる", romaji: "shimeru", en: "close", kr: "닫다" },
    Smash: { ja: "わる", romaji: "waru", en: "smash", kr: "부수다" },
    Drink: { ja: "のむ", romaji: "nomu", en: "drink", kr: "마시다" },
    Pray: { ja: "いのる", romaji: "inoru", en: "pray", kr: "기도하다" },
    Simplify: { ja: "かんたんに", romaji: "kantanni", en: "simply", kr: "간단하게" }
  },
  talks: {
    zombie: {
      1: [
        { ja: "こんにちは。", romaji: "konnichiha", en: "Hello.", kr: "안녕하세요." },
        { ja: "はじめまして。", romaji: "hajimemashite", en: "Nice to meet you.", kr: "처음 뵙겠습니다." },
        { ja: "わたしは ボブです。", romaji: "watashiha bobu desu", en: "I am Bob.", kr: "저는 밥입니다." }
      ],
      2: [
        { ja: "しごとは なんですか。", romaji: "shigotoha nan desuka", en: "What is your job?", kr: "직업이 무엇입니까?" },
        { ja: "せんせいです。", romaji: "sensei desu", en: "I am a teacher.", kr: "선생님입니다." },
        { ja: "がっこうで はたらきます。", romaji: "gakkoude hatarakimasu", en: "I work at a school.", kr: "학교에서 일합니다." }
      ]
    },
    bub: {
      2: [
        { ja: "ボスは わたしです。", romaji: "bosuha watashi desu", en: "I am the boss.", kr: "사장은 저입니다." },
        { ja: "また ちこくですか。", romaji: "mata chikoku desuka", en: "Late again?", kr: "또 지각입니까?" },
        { ja: "しごとに もどって ください。", romaji: "shigotoni modotte kudasai", en: "Please get back to work.", kr: "일로 돌아가 주세요." }
      ]
    },
    fallen: {
      1: [
        { ja: "はい。", romaji: "hai", en: "Yes.", kr: "네." },
        { ja: "ありがとう。", romaji: "arigatou", en: "Thank you.", kr: "고마워요." },
        { ja: "じゃあね。", romaji: "jaane", en: "See you.", kr: "또 봐요." }
      ],
      2: [
        { ja: "がくせいです。", romaji: "gakusei desu", en: "I am a student.", kr: "학생입니다." },
        { ja: "えいごを べんきょうします。", romaji: "eigowo benkyoushimasu", en: "I study English.", kr: "영어를 공부합니다." }
      ]
    },
    skeleton: {
      1: [
        { ja: "すみません。", romaji: "sumimasen", en: "Excuse me.", kr: "실례합니다." },
        { ja: "ごめんなさい。", romaji: "gomennasai", en: "I am sorry.", kr: "미안합니다." },
        { ja: "さようなら。", romaji: "sayounara", en: "Goodbye.", kr: "안녕히 가세요." }
      ],
      2: [
        { ja: "かいしゃいんです。", romaji: "kaishain desu", en: "I am an office worker.", kr: "회사원입니다." },
        { ja: "くじに はじめます。", romaji: "kujini hajimemasu", en: "I start at nine.", kr: "아홉 시에 시작합니다." }
      ]
    },
    scavenger: {
      1: [
        { ja: "おげんきですか。", romaji: "ogenki desuka", en: "How are you?", kr: "잘 지내세요?" },
        { ja: "げんきです。", romaji: "genki desu", en: "I am fine.", kr: "잘 지냅니다." },
        { ja: "またね。", romaji: "matane", en: "See you later.", kr: "나중에 봐요." }
      ],
      2: [
        { ja: "みせで はたらきます。", romaji: "misede hatarakimasu", en: "I work at a store.", kr: "가게에서 일합니다." },
        { ja: "これは いくらですか。", romaji: "koreha ikura desuka", en: "How much is this?", kr: "이것은 얼마입니까?" }
      ]
    },
    captain: {
      1: [
        { ja: "こんばんは。", romaji: "konbanha", en: "Good evening.", kr: "안녕하세요. (저녁)" },
        { ja: "ようこそ。", romaji: "youkoso", en: "Welcome.", kr: "어서 오세요." },
        { ja: "おやすみなさい。", romaji: "oyasuminasai", en: "Good night.", kr: "안녕히 주무세요." }
      ],
      2: [
        { ja: "だいがくで おしえます。", romaji: "daigakude oshiemasu", en: "I teach at a university.", kr: "대학교에서 가르칩니다." },
        { ja: "すわって ください。", romaji: "suwatte kudasai", en: "Please sit down.", kr: "앉아 주세요." }
      ]
    },
    ghoul: {
      2: [
        { ja: "いしゃです。", romaji: "isha desu", en: "I am a doctor.", kr: "의사입니다." },
        { ja: "びょういんで はたらきます。", romaji: "byouinde hatarakimasu", en: "I work at a hospital.", kr: "병원에서 일합니다." }
      ]
    },
    carver: {
      2: [
        { ja: "ぎんこういんです。", romaji: "ginkouin desu", en: "I am a bank clerk.", kr: "은행원입니다." },
        { ja: "おまちください。", romaji: "omachikudasai", en: "Please wait.", kr: "기다려 주세요." }
      ]
    },
    corpse: {
      2: [
        { ja: "コックです。", romaji: "kokku desu", en: "I am a cook.", kr: "요리사입니다." },
        { ja: "どうぞ。", romaji: "douzo", en: "Here you are.", kr: "여기 있습니다." }
      ]
    },
    "skel-bow": {
      2: [
        { ja: "うんてんしゅです。", romaji: "untenshu desu", en: "I am a driver.", kr: "운전기사입니다." },
        { ja: "どこへ いきますか。", romaji: "dokohe ikimasuka", en: "Where do you go?", kr: "어디에 갑니까?" }
      ]
    },
    fiend: {
      2: [
        { ja: "ちこくです！", romaji: "chikoku desu", en: "I am late!", kr: "지각입니다!" },
        { ja: "いそがしいです。", romaji: "isogashii desu", en: "I am busy.", kr: "바쁩니다." }
      ]
    }
  }
};
