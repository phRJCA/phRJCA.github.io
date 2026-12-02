/* Language Hell: Japanese study content (study = "ja"). Original lines, beginner level.
 *
 * Every typed line is { ja, romaji, en, kr }:
 *   ja     - what is shown: kana only (hiragana + katakana), polite form, spaces between
 *            words like beginner readers, Japanese punctuation. "{name}" is the hero's name.
 *   romaji - canonical Hepburn as ja-mode/PLAN.md defines it, lowercase, words split by
 *            spaces, no punctuation: particles as written (は ha, へ he, を wo), long vowels as
 *            written (おう ou, ええ ee), small っ doubles the next consonant (っち tchi),
 *            katakana ー is "-", ん is "n" and "n'" before a vowel or y.
 *            Typed form = romaji without spaces; clip slug = romaji with spaces as "-".
 *   en, kr - meaning shown in the UI language.
 *
 * Shape read by language-hell.js (ja-engine): talks[talk][floor], tutor, words[English].
 * town[npc + "Talk"] holds the town greetings for when the town speaks Japanese.
 *
 * talks mirrors LANGUAGE_HELL_DATA.talks: same monsters and floors, floor 1 introductions,
 * floor 2 jobs, Bub a bad boss at work with longer lines. Within one monster and floor the
 * lines start with different romaji letters where possible, and the first lines of the
 * monsters on a floor never start one another (tools/language-hell-check.mjs checks both).
 */
window.LANGUAGE_HELL_DATA_JA = {
  talks: {
    zombie: {
      1: [
        { ja: "こんにちは。", romaji: "konnichiwa", en: "Hello.", kr: "안녕하세요." },
        { ja: "おはよう ございます。", romaji: "ohayou gozaimasu", en: "Good morning.", kr: "좋은 아침이에요." },
        { ja: "げんきですか。", romaji: "genki desu ka", en: "How are you?", kr: "잘 지내세요?" },
        { ja: "はい、げんきです。", romaji: "hai genki desu", en: "Yes, I am fine.", kr: "네, 잘 지내요." },
        { ja: "あなたの なまえは なんですか。", romaji: "anata no namae wa nan desu ka", en: "What is your name?", kr: "이름이 뭐예요?" },
        { ja: "わたしは ボブです。", romaji: "watashi wa bobu desu", en: "I am Bob.", kr: "저는 밥이에요." },
        { ja: "よろしく おねがいします。", romaji: "yoroshiku onegaishimasu", en: "Nice to meet you. (Please be kind to me.)", kr: "잘 부탁드려요." },
        { ja: "また あいましょう。", romaji: "mata aimashou", en: "Let's meet again.", kr: "또 만나요." }
      ],
      2: [
        { ja: "お仕事[しごと]は 何[なん]ですか。", romaji: "oshigoto wa nan desu ka", en: "What is your job?", kr: "직업이 뭐예요?" },
        { ja: "私[わたし]は 先生[せんせい]です。", romaji: "watashi wa sensei desu", en: "I am a teacher.", kr: "저는 선생님이에요." },
        { ja: "どこで 働[はたら]いて いますか。", romaji: "doko de hataraite imasu ka", en: "Where do you work?", kr: "어디에서 일해요?" },
        { ja: "学校[がっこう]で 働[はたら]いて います。", romaji: "gakkou de hataraite imasu", en: "I work at a school.", kr: "학교에서 일해요." },
        { ja: "英語[えいご]を おしえて います。", romaji: "eigo wo oshiete imasu", en: "I teach English.", kr: "영어를 가르쳐요." },
        { ja: "仕事[しごと]は 好[す]きですか。", romaji: "shigoto wa suki desu ka", en: "Do you like your job?", kr: "일이 좋아요?" },
        { ja: "はい、好[す]きです。", romaji: "hai suki desu", en: "Yes, I like it.", kr: "네, 좋아해요." },
        { ja: "また 学校[がっこう]で あいましょう。", romaji: "mata gakkou de aimashou", en: "See you at school.", kr: "학교에서 또 만나요." }
      ]
    },
    // Boss Bub, a bad boss at work. Longer lines; opens with "saa" (no other floor 2 opening starts with s).
    bub: {
      2: [
        { ja: "さあ、仕事[しごと]に もどって ください！", romaji: "saa shigoto ni modotte kudasai", en: "Come on, back to work!", kr: "자, 일하러 돌아가세요!" },
        { ja: "ここの ボスは 私[わたし]です。", romaji: "koko no bosu wa watashi desu", en: "I am the boss here.", kr: "여기 보스는 저예요." },
        { ja: "あなたは また ちこくですね。", romaji: "anata wa mata chikoku desu ne", en: "You are late again.", kr: "또 지각이군요." },
        { ja: "レポートは どこですか。", romaji: "repo-to wa doko desu ka", en: "Where is your report?", kr: "보고서는 어디 있어요?" },
        { ja: "五時[ごじ]までに 出[だ]して ください。", romaji: "goji made ni dashite kudasai", en: "Hand it in by five o'clock, please.", kr: "다섯 시까지 내세요." },
        { ja: "長[なが]い ひるやすみは だめです。", romaji: "nagai hiruyasumi wa dame desu", en: "No long lunch breaks.", kr: "긴 점심시간은 안 돼요." },
        { ja: "電話[でんわ]に 出[で]て ください。", romaji: "denwa ni dete kudasai", en: "Please answer the phone.", kr: "전화 좀 받으세요." },
        { ja: "本日[ほんじつ]は 大[おお]きな かいぎが あります。", romaji: "honjitsu wa ookina kaigi ga arimasu", en: "Today we have a big meeting.", kr: "오늘은 큰 회의가 있어요." },
        { ja: "みなさん、私[わたし]より さきに かえらないで ください。", romaji: "minasan watashi yori saki ni kaeranaide kudasai", en: "Everyone, do not go home before me.", kr: "여러분, 저보다 먼저 퇴근하지 마세요." },
        { ja: "私[わたし]は ブブです。あなたは クビです！", romaji: "watashi wa bubu desu anata wa kubi desu", en: "I am Bub. You are fired!", kr: "저는 부브예요. 당신은 해고예요!" }
      ]
    },
    ghoul: {
      2: [
        { ja: "何[なん]の お仕事[しごと]ですか。", romaji: "nan no oshigoto desu ka", en: "What kind of work do you do?", kr: "무슨 일을 하세요?" },
        { ja: "私[わたし]は 医者[いしゃ]です。", romaji: "watashi wa isha desu", en: "I am a doctor.", kr: "저는 의사예요." },
        { ja: "どちらで 働[はたら]いて いますか。", romaji: "dochira de hataraite imasu ka", en: "Where do you work?", kr: "어디에서 일하세요?" },
        { ja: "病院[びょういん]で 働[はたら]いて います。", romaji: "byouin de hataraite imasu", en: "I work at a hospital.", kr: "병원에서 일해요." },
        { ja: "人[ひと]を たすけます。", romaji: "hito wo tasukemasu", en: "I help people.", kr: "사람들을 도와요." },
        { ja: "朝[あさ]から 働[はたら]きます。", romaji: "asa kara hatarakimasu", en: "I start work in the morning.", kr: "아침부터 일해요." },
        { ja: "先生[せんせい]、ありがとう ございます。", romaji: "sensei arigatou gozaimasu", en: "Thank you, doctor. (Doctors are called sensei.)", kr: "선생님, 감사합니다." },
        { ja: "おやすみなさい。", romaji: "oyasuminasai", en: "Good night.", kr: "안녕히 주무세요." }
      ]
    },
    fallen: {
      1: [
        { ja: "どうも。", romaji: "doumo", en: "Hi. Thanks.", kr: "안녕하세요. 고마워요." },
        { ja: "おはよう ございます。", romaji: "ohayou gozaimasu", en: "Good morning.", kr: "좋은 아침이에요." },
        { ja: "いい てんきですね。", romaji: "ii tenki desu ne", en: "Nice weather, isn't it?", kr: "날씨가 좋네요." },
        { ja: "こんばんは。", romaji: "konbanwa", en: "Good evening.", kr: "안녕하세요. (저녁 인사)" },
        { ja: "ありがとう ございます。", romaji: "arigatou gozaimasu", en: "Thank you.", kr: "감사합니다." },
        { ja: "さようなら。", romaji: "sayounara", en: "Goodbye.", kr: "안녕히 가세요." }
      ],
      2: [
        { ja: "私[わたし]は 学生[がくせい]です。", romaji: "watashi wa gakusei desu", en: "I am a student.", kr: "저는 학생이에요." },
        { ja: "学校[がっこう]に 行[い]きます。", romaji: "gakkou ni ikimasu", en: "I go to school.", kr: "학교에 가요." },
        { ja: "英語[えいご]を 勉強[べんきょう]します。", romaji: "eigo wo benkyou shimasu", en: "I study English.", kr: "영어를 공부해요." },
        { ja: "クラスが 好[す]きです。", romaji: "kurasu ga suki desu", en: "I like the class.", kr: "수업이 좋아요." },
        { ja: "また あした。", romaji: "mata ashita", en: "See you tomorrow.", kr: "내일 봐요." },
        { ja: "さようなら。", romaji: "sayounara", en: "Bye.", kr: "안녕히 가세요." }
      ]
    },
    carver: {
      2: [
        { ja: "銀行[ぎんこう]で 働[はたら]いて います。", romaji: "ginkou de hataraite imasu", en: "I work at a bank.", kr: "은행에서 일해요." },
        { ja: "私[わたし]は 銀行員[ぎんこういん]です。", romaji: "watashi wa ginkouin desu", en: "I am a bank clerk.", kr: "저는 은행원이에요." },
        { ja: "いらっしゃいませ。", romaji: "irasshaimase", en: "Welcome. (Can I help you?)", kr: "어서 오세요." },
        { ja: "しょうしょう おまちください。", romaji: "shoushou omachi kudasai", en: "Please wait a moment.", kr: "잠시만 기다려 주세요." },
        { ja: "つぎの かた、どうぞ。", romaji: "tsugi no kata douzo", en: "Next, please.", kr: "다음 분 오세요." },
        { ja: "ありがとう ございます。", romaji: "arigatou gozaimasu", en: "Thank you.", kr: "감사합니다." },
        { ja: "よい 一日[いちにち]を。", romaji: "yoi ichinichi wo", en: "Have a nice day.", kr: "좋은 하루 보내세요." }
      ]
    },
    skeleton: {
      1: [
        { ja: "すみません。", romaji: "sumimasen", en: "Excuse me.", kr: "실례합니다." },
        { ja: "はじめまして。", romaji: "hajimemashite", en: "Nice to meet you.", kr: "처음 뵙겠습니다." },
        { ja: "ごめんなさい。", romaji: "gomennasai", en: "I am sorry.", kr: "미안해요." },
        { ja: "いいですよ。", romaji: "ii desu yo", en: "That is OK.", kr: "괜찮아요." },
        { ja: "ありがとう ございます。", romaji: "arigatou gozaimasu", en: "Thank you.", kr: "감사합니다." },
        { ja: "どういたしまして。", romaji: "douitashimashite", en: "You are welcome.", kr: "천만에요." },
        { ja: "こんにちは。", romaji: "konnichiwa", en: "Hello.", kr: "안녕하세요." },
        { ja: "おげんきで。", romaji: "ogenki de", en: "Take care. (Goodbye.)", kr: "잘 지내세요." }
      ],
      2: [
        { ja: "みなさん、おはよう ございます。", romaji: "minasan ohayou gozaimasu", en: "Good morning, everyone.", kr: "여러분, 좋은 아침이에요." },
        { ja: "会社[かいしゃ]に つとめて います。", romaji: "kaisha ni tsutomete imasu", en: "I work for a company.", kr: "회사에 다녀요." },
        { ja: "私[わたし]は 会社員[かいしゃいん]です。", romaji: "watashi wa kaishain desu", en: "I am an office worker.", kr: "저는 회사원이에요." },
        { ja: "仕事[しごと]は 九時[くじ]からです。", romaji: "shigoto wa kuji kara desu", en: "Work starts at nine.", kr: "일은 아홉 시부터예요." },
        { ja: "五時[ごじ]に おわります。", romaji: "goji ni owarimasu", en: "I finish at five.", kr: "다섯 시에 끝나요." },
        { ja: "いっしょに がんばりましょう。", romaji: "issho ni ganbarimashou", en: "Let's do our best together.", kr: "함께 힘내요." },
        { ja: "おつかれさまでした。", romaji: "otsukaresama deshita", en: "Thanks for your hard work. (Said when leaving.)", kr: "수고하셨습니다." }
      ]
    },
    corpse: {
      2: [
        { ja: "コックです。", romaji: "kokku desu", en: "I am a cook.", kr: "요리사예요." },
        { ja: "レストランで 働[はたら]いて います。", romaji: "resutoran de hataraite imasu", en: "I work at a restaurant.", kr: "식당에서 일해요." },
        { ja: "ごちゅうもんは おきまりですか。", romaji: "gochuumon wa okimari desu ka", en: "Are you ready to order?", kr: "주문하시겠어요?" },
        { ja: "おまたせしました。", romaji: "omatase shimashita", en: "Here is your food. (Sorry to keep you waiting.)", kr: "오래 기다리셨습니다." },
        { ja: "ありがとう ございます。", romaji: "arigatou gozaimasu", en: "Thank you.", kr: "감사합니다." },
        { ja: "どうぞ めしあがって ください。", romaji: "douzo meshiagatte kudasai", en: "Enjoy your meal.", kr: "맛있게 드세요." },
        { ja: "また 来[き]て ください。", romaji: "mata kite kudasai", en: "Please come again.", kr: "또 오세요." }
      ]
    },
    "skel-bow": {
      2: [
        { ja: "タクシーの うんてんしゅです。", romaji: "takushi- no untenshu desu", en: "I am a taxi driver.", kr: "택시 기사예요." },
        { ja: "駅[えき]で 待[ま]って います。", romaji: "eki de matte imasu", en: "I am waiting at the station.", kr: "역에서 기다리고 있어요." },
        { ja: "のって ください。", romaji: "notte kudasai", en: "Please get in.", kr: "타세요." },
        { ja: "どちらまで ですか。", romaji: "dochira made desu ka", en: "Where to?", kr: "어디까지 가세요?" },
        { ja: "よい たびを。", romaji: "yoi tabi wo", en: "Have a good trip.", kr: "좋은 여행 되세요." },
        { ja: "さようなら。", romaji: "sayounara", en: "Goodbye.", kr: "안녕히 가세요." }
      ]
    },
    scavenger: {
      1: [
        { ja: "おや、こんにちは。", romaji: "oya konnichiwa", en: "Oh, hello there.", kr: "어, 안녕하세요." },
        { ja: "ごきげん いかがですか。", romaji: "gokigen ikaga desu ka", en: "How are you?", kr: "잘 지내세요?" },
        { ja: "はい、げんきです。ありがとう。", romaji: "hai genki desu arigatou", en: "I am fine, thank you.", kr: "네, 잘 지내요. 고마워요." },
        { ja: "すみません。", romaji: "sumimasen", en: "Excuse me.", kr: "실례합니다." },
        { ja: "もうしわけ ありません。", romaji: "moushiwake arimasen", en: "I am sorry.", kr: "죄송합니다." },
        { ja: "よろしく おねがいします。", romaji: "yoroshiku onegaishimasu", en: "Nice to meet you. (Please be kind to me.)", kr: "잘 부탁드려요." },
        { ja: "のちほど。", romaji: "nochihodo", en: "See you later.", kr: "이따 봬요." }
      ],
      2: [
        { ja: "いらっしゃいませ。", romaji: "irasshaimase", en: "Welcome. (Can I help you?)", kr: "어서 오세요." },
        { ja: "パンやで 働[はたら]いて います。", romaji: "pan'ya de hataraite imasu", en: "I work at a bakery.", kr: "빵집에서 일해요." },
        { ja: "これは いくらですか。", romaji: "kore wa ikura desu ka", en: "How much is this?", kr: "이거 얼마예요?" },
        { ja: "百円[ひゃくえん]です。", romaji: "hyakuen desu", en: "It is one hundred yen.", kr: "백 엔이에요." },
        { ja: "おつりです。どうぞ。", romaji: "otsuri desu douzo", en: "Here is your change.", kr: "거스름돈이에요. 여기요." },
        { ja: "どうも ありがとう ございます。", romaji: "doumo arigatou gozaimasu", en: "Thank you very much.", kr: "정말 감사합니다." },
        { ja: "よい 一日[いちにち]を。", romaji: "yoi ichinichi wo", en: "Have a nice day.", kr: "좋은 하루 보내세요." }
      ]
    },
    captain: {
      1: [
        { ja: "はじめまして。", romaji: "hajimemashite", en: "How do you do?", kr: "처음 뵙겠습니다." },
        { ja: "こんばんは。", romaji: "konbanwa", en: "Good evening.", kr: "안녕하세요. (저녁 인사)" },
        { ja: "ええ、げんきです。ありがとう。", romaji: "ee genki desu arigatou", en: "I am well, thank you.", kr: "네, 잘 지냅니다. 고마워요." },
        { ja: "ようこそ。", romaji: "youkoso", en: "Welcome.", kr: "환영합니다." },
        { ja: "しつれいします。", romaji: "shitsurei shimasu", en: "Excuse me. (Pardon me.)", kr: "실례합니다." },
        { ja: "おやすみなさい。", romaji: "oyasuminasai", en: "Good night.", kr: "안녕히 주무세요." },
        { ja: "ごきげんよう。", romaji: "gokigen'you", en: "Good day. (A very polite goodbye.)", kr: "안녕히 가십시오." }
      ],
      2: [
        { ja: "大学[だいがく]で おしえて います。", romaji: "daigaku de oshiete imasu", en: "I teach at a university.", kr: "대학교에서 가르쳐요." },
        { ja: "きょうじゅです。", romaji: "kyouju desu", en: "I am a professor.", kr: "교수예요." },
        { ja: "何[なに]を 勉強[べんきょう]して いますか。", romaji: "nani wo benkyou shite imasu ka", en: "What do you study?", kr: "무엇을 공부하고 있어요?" },
        { ja: "おかけ ください。", romaji: "okake kudasai", en: "Please have a seat.", kr: "앉으세요." },
        { ja: "しつもんは ありますか。", romaji: "shitsumon wa arimasu ka", en: "Any questions?", kr: "질문 있어요?" },
        { ja: "じゅぎょうは おわりです。", romaji: "jugyou wa owari desu", en: "Class is over.", kr: "수업은 끝났어요." },
        { ja: "また 来週[らいしゅう]。", romaji: "mata raishuu", en: "See you next week.", kr: "다음 주에 봐요." }
      ]
    },
    fiend: {
      2: [
        { ja: "ちこくです。", romaji: "chikoku desu", en: "I am late.", kr: "지각이에요." },
        { ja: "いそがしいです。", romaji: "isogashii desu", en: "I am busy.", kr: "바빠요." },
        { ja: "仕事[しごと]が はやいです。", romaji: "shigoto ga hayai desu", en: "I work fast.", kr: "일이 빨라요." },
        { ja: "また 会社[かいしゃ]で。", romaji: "mata kaisha de", en: "See you at work.", kr: "회사에서 봐요." },
        { ja: "バイバイ。", romaji: "baibai", en: "Bye.", kr: "바이바이." }
      ]
    }
  },

  // Kanji words floor 2 may use, written 仕事[しごと] in a line (base kanji, then the kana reading).
  // One entry per (base, reading) pair; verbs and adjectives list only the kanji part (働[はたら]いて).
  // Floor 1, tutor, town and words stay kana only. See ja-mode/KANJI.md.
  // ex: one short beginner sentence using that word (kanji only from its own entry), for the
  // Kanji tab and the first-meeting toast.
  kanji: [
    { word: "私", reading: "わたし", en: "I", kr: "나, 저",
      ex: { ja: "私[わたし]の なまえは ケンです。", romaji: "watashi no namae wa ken desu", en: "My name is Ken.", kr: "제 이름은 켄이에요." } },
    { word: "仕事", reading: "しごと", en: "work, job", kr: "일",
      ex: { ja: "仕事[しごと]は たのしいです。", romaji: "shigoto wa tanoshii desu", en: "My work is fun.", kr: "일은 즐거워요." } },
    { word: "会社", reading: "かいしゃ", en: "company", kr: "회사",
      ex: { ja: "会社[かいしゃ]は とうきょうに あります。", romaji: "kaisha wa toukyou ni arimasu", en: "The company is in Tokyo.", kr: "회사는 도쿄에 있어요." } },
    { word: "会社員", reading: "かいしゃいん", en: "office worker", kr: "회사원",
      ex: { ja: "かれは 会社員[かいしゃいん]です。", romaji: "kare wa kaishain desu", en: "He is an office worker.", kr: "그는 회사원이에요." } },
    { word: "先生", reading: "せんせい", en: "teacher, doctor", kr: "선생님",
      ex: { ja: "先生[せんせい]は やさしいです。", romaji: "sensei wa yasashii desu", en: "The teacher is kind.", kr: "선생님은 친절해요." } },
    { word: "学生", reading: "がくせい", en: "student", kr: "학생",
      ex: { ja: "いもうとは 学生[がくせい]です。", romaji: "imouto wa gakusei desu", en: "My younger sister is a student.", kr: "여동생은 학생이에요." } },
    { word: "学校", reading: "がっこう", en: "school", kr: "학교",
      ex: { ja: "学校[がっこう]は ちかいです。", romaji: "gakkou wa chikai desu", en: "The school is near.", kr: "학교는 가까워요." } },
    { word: "大学", reading: "だいがく", en: "university", kr: "대학교",
      ex: { ja: "大学[だいがく]は おおきいです。", romaji: "daigaku wa ookii desu", en: "The university is big.", kr: "대학교는 커요." } },
    { word: "何", reading: "なに", en: "what", kr: "무엇",
      ex: { ja: "何[なに]を たべますか。", romaji: "nani wo tabemasu ka", en: "What will you eat?", kr: "뭘 먹을 거예요?" } },
    { word: "何", reading: "なん", en: "what", kr: "무엇",
      ex: { ja: "これは 何[なん]ですか。", romaji: "kore wa nan desu ka", en: "What is this?", kr: "이건 뭐예요?" } },
    { word: "人", reading: "ひと", en: "person", kr: "사람",
      ex: { ja: "あの 人[ひと]は だれですか。", romaji: "ano hito wa dare desu ka", en: "Who is that person?", kr: "저 사람은 누구예요?" } },
    { word: "九時", reading: "くじ", en: "nine o'clock", kr: "아홉 시",
      ex: { ja: "九時[くじ]に ねます。", romaji: "kuji ni nemasu", en: "I go to bed at nine.", kr: "아홉 시에 자요." } },
    { word: "五時", reading: "ごじ", en: "five o'clock", kr: "다섯 시",
      ex: { ja: "五時[ごじ]に おきます。", romaji: "goji ni okimasu", en: "I get up at five.", kr: "다섯 시에 일어나요." } },
    { word: "銀行", reading: "ぎんこう", en: "bank", kr: "은행",
      ex: { ja: "銀行[ぎんこう]は どこですか。", romaji: "ginkou wa doko desu ka", en: "Where is the bank?", kr: "은행은 어디예요?" } },
    { word: "銀行員", reading: "ぎんこういん", en: "bank clerk", kr: "은행원",
      ex: { ja: "ちちは 銀行員[ぎんこういん]です。", romaji: "chichi wa ginkouin desu", en: "My father is a bank clerk.", kr: "아버지는 은행원이에요." } },
    { word: "病院", reading: "びょういん", en: "hospital", kr: "병원",
      ex: { ja: "病院[びょういん]へ いきます。", romaji: "byouin he ikimasu", en: "I am going to the hospital.", kr: "병원에 가요." } },
    { word: "医者", reading: "いしゃ", en: "doctor", kr: "의사",
      ex: { ja: "ともだちは 医者[いしゃ]です。", romaji: "tomodachi wa isha desu", en: "My friend is a doctor.", kr: "친구는 의사예요." } },
    { word: "英語", reading: "えいご", en: "English", kr: "영어",
      ex: { ja: "英語[えいご]が すこし わかります。", romaji: "eigo ga sukoshi wakarimasu", en: "I understand a little English.", kr: "영어를 조금 알아요." } },
    { word: "勉強", reading: "べんきょう", en: "study", kr: "공부",
      ex: { ja: "まいにち 勉強[べんきょう]します。", romaji: "mainichi benkyou shimasu", en: "I study every day.", kr: "매일 공부해요." } },
    { word: "駅", reading: "えき", en: "station", kr: "역",
      ex: { ja: "駅[えき]は あちらです。", romaji: "eki wa achira desu", en: "The station is over there.", kr: "역은 저쪽이에요." } },
    { word: "電話", reading: "でんわ", en: "telephone", kr: "전화",
      ex: { ja: "あとで 電話[でんわ]します。", romaji: "ato de denwa shimasu", en: "I will call you later.", kr: "나중에 전화할게요." } },
    { word: "百円", reading: "ひゃくえん", en: "one hundred yen", kr: "백 엔",
      ex: { ja: "この ペンは 百円[ひゃくえん]です。", romaji: "kono pen wa hyakuen desu", en: "This pen is one hundred yen.", kr: "이 펜은 백 엔이에요." } },
    { word: "来週", reading: "らいしゅう", en: "next week", kr: "다음 주",
      ex: { ja: "来週[らいしゅう] テストが あります。", romaji: "raishuu tesuto ga arimasu", en: "There is a test next week.", kr: "다음 주에 시험이 있어요." } },
    { word: "朝", reading: "あさ", en: "morning", kr: "아침",
      ex: { ja: "朝[あさ] コーヒーを のみます。", romaji: "asa ko-hi- wo nomimasu", en: "I drink coffee in the morning.", kr: "아침에 커피를 마셔요." } },
    { word: "本日", reading: "ほんじつ", en: "today (formal)", kr: "오늘",
      ex: { ja: "本日[ほんじつ]は やすみです。", romaji: "honjitsu wa yasumi desu", en: "We are closed today.", kr: "오늘은 휴무입니다." } },
    { word: "一日", reading: "いちにち", en: "a day", kr: "하루",
      ex: { ja: "一日[いちにち] いえに いました。", romaji: "ichinichi ie ni imashita", en: "I was at home all day.", kr: "하루 종일 집에 있었어요." } },
    { word: "働", reading: "はたら", en: "work (働く)", kr: "일하다",
      ex: { ja: "ははは みせで 働[はたら]いて います。", romaji: "haha wa mise de hataraite imasu", en: "My mother works at a shop.", kr: "어머니는 가게에서 일해요." } },
    { word: "行", reading: "い", en: "go (行く)", kr: "가다",
      ex: { ja: "あした うみへ 行[い]きます。", romaji: "ashita umi e ikimasu", en: "I will go to the sea tomorrow.", kr: "내일 바다에 가요." } },
    { word: "来", reading: "き", en: "come (来る)", kr: "오다",
      ex: { ja: "ともだちが 来[き]ました。", romaji: "tomodachi ga kimashita", en: "My friend came.", kr: "친구가 왔어요." } },
    { word: "長", reading: "なが", en: "long (長い)", kr: "길다",
      ex: { ja: "かみが 長[なが]いです。", romaji: "kami ga nagai desu", en: "My hair is long.", kr: "머리가 길어요." } },
    { word: "大", reading: "おお", en: "big (大きな)", kr: "큰 (크다)",
      ex: { ja: "大[おお]きな いぬが います。", romaji: "ookina inu ga imasu", en: "There is a big dog.", kr: "큰 개가 있어요." } },
    { word: "出", reading: "で", en: "answer, go out (出る)", kr: "나가다, 받다",
      ex: { ja: "はちじに いえを 出[で]ます。", romaji: "hachiji ni ie wo demasu", en: "I leave home at eight.", kr: "여덟 시에 집을 나서요." } },
    { word: "出", reading: "だ", en: "hand in (出す)", kr: "내다",
      ex: { ja: "しゅくだいを 出[だ]して ください。", romaji: "shukudai wo dashite kudasai", en: "Please hand in your homework.", kr: "숙제를 내 주세요." } },
    { word: "待", reading: "ま", en: "wait (待つ)", kr: "기다리다",
      ex: { ja: "ちょっと 待[ま]って ください。", romaji: "chotto matte kudasai", en: "Please wait a moment.", kr: "잠깐 기다려 주세요." } },
    { word: "好", reading: "す", en: "like (好き)", kr: "좋아하다",
      ex: { ja: "ねこが 好[す]きです。", romaji: "neko ga suki desu", en: "I like cats.", kr: "고양이를 좋아해요." } }
  ],

  // Town NPC greetings, keyed like ui.en[npc + "Talk"] (shown and spoken, not typed).
  town: {
    smithTalk: { ja: "あたらしい けんは いりますか。", romaji: "atarashii ken wa irimasu ka", en: "Do you need a new sword?", kr: "새 검이 필요해요?" },
    healerTalk: { ja: "おだいじに！", romaji: "odaiji ni", en: "Take care of yourself! (Get well.)", kr: "몸조리 잘하세요!" },
    herbalistTalk: { ja: "やくそうを どうぞ！", romaji: "yakusou wo douzo", en: "Have some herbs!", kr: "약초 좀 드세요!" },
    innTalk: { ja: "いらっしゃいませ！ ゆっくり やすんで ください。", romaji: "irasshaimase yukkuri yasunde kudasai", en: "Welcome! Have a good rest.", kr: "어서 오세요! 푹 쉬세요." },
    chroniclerTalk: { ja: "ようこそ、たびびとさん！", romaji: "youkoso tabibito san", en: "Welcome, traveler!", kr: "어서 오세요, 나그네님!" }
  },

  // First-time town tutorial: the practice line (English: "Hello. My name is {name}.").
  // {name} is typed as the hero's name in English letters.
  tutor: { ja: "こんにちは。わたしの なまえは {name}です。", romaji: "konnichiwa watashi no namae wa {name} desu", en: "Hello. My name is {name}.", kr: "안녕하세요. 제 이름은 {name}입니다." },

  // Words the player types on objects and the Simplify chant, keyed by the English word the
  // game uses (DATA.containers, DATA.shrines[].word, "Simplify"); read by objWord().
  words: {
    Open: { ja: "あける", romaji: "akeru", en: "open", kr: "열다" },
    Close: { ja: "しめる", romaji: "shimeru", en: "close", kr: "닫다" },
    Smash: { ja: "こわす", romaji: "kowasu", en: "smash, break", kr: "부수다" },
    Drink: { ja: "のむ", romaji: "nomu", en: "drink", kr: "마시다" },
    Pray: { ja: "いのる", romaji: "inoru", en: "pray", kr: "기도하다" },
    Simplify: { ja: "かんたんに", romaji: "kantan ni", en: "simply, make it easy", kr: "간단하게" }
  }
};
