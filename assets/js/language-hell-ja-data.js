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
 * talks mirrors LANGUAGE_HELL_DATA.talks (same monsters and floors) but is built from scenes:
 * each entry has scene: n, and the scenes follow the order of a beginner course (Basic
 * Japanese 1, Minna no Nihongo lessons 1-5): 1 new in town (です, じゃ ありません, jobs),
 * 2 who's who (だれ, の, も, なんさい), 3 what's this (これ, なんの, だれの), 4 a small gift (この,
 * ちがいます), 5 the market (どこ, いくら), 6 upstairs (なんがい, どちら), 7 what time (なんじ,
 * ようび, から/まで), 8 a long day (ます/ました/ません), 9 going places (へ いきます), 10 by train
 * (で, と), 11 when (いつ, dates). Every line is original (no textbook dialogue or cast).
 * Within one monster, floor and scene the lines pair up into a short exchange, in order, and
 * start with different romaji letters; word monsters say one word as a short polite line.
 * talkScript() serves one unlocked scene's lines (the newest most often). Every monster has
 * scene 1 lines on each of its floors, and within a scene the first lines of the monsters on
 * a floor never start one another (tools/language-hell-check.mjs checks these). Bub, the
 * boss, says every unlocked line of his, in order.
 */
window.LANGUAGE_HELL_DATA_JA = {
  talks: {
    zombie: {
      1: [
        { scene: 1, ja: "こんにちは。わたしは ボブです。", romaji: "konnichiwa watashi wa bobu desu", en: "Hello. I am Bob.", kr: "안녕하세요. 저는 밥이에요." },
        { scene: 1, ja: "ボブさんは がくせいですか。", romaji: "bobu san wa gakusei desu ka", en: "Bob, are you a student?", kr: "밥 씨는 학생이에요?" },
        { scene: 1, ja: "いいえ、がくせいじゃ ありません。", romaji: "iie gakusei ja arimasen", en: "No, I am not a student.", kr: "아니요, 학생이 아니에요." },
        { scene: 1, ja: "ゾンビです。どうぞ よろしく。", romaji: "zonbi desu douzo yoroshiku", en: "I am a zombie. Nice to meet you.", kr: "좀비예요. 잘 부탁해요." },
        { scene: 3, ja: "これは なんですか。", romaji: "kore wa nan desu ka", en: "What is this?", kr: "이건 뭐예요?" },
        { scene: 3, ja: "それは かぎです。", romaji: "sore wa kagi desu", en: "That is a key.", kr: "그건 열쇠예요." },
        { scene: 3, ja: "なんの かぎですか。", romaji: "nan no kagi desu ka", en: "A key to what?", kr: "무슨 열쇠예요?" },
        { scene: 3, ja: "ドアの かぎです。", romaji: "doa no kagi desu", en: "The key to the door.", kr: "문 열쇠예요." },
        { scene: 6, ja: "くつうりばは なんがいですか。", romaji: "kutsuuriba wa nangai desu ka", en: "Which floor are the shoes on?", kr: "신발 매장은 몇 층이에요?" },
        { scene: 6, ja: "ちかです。", romaji: "chika desu", en: "In the basement.", kr: "지하예요." },
        { scene: 6, ja: "おくには どちらですか。", romaji: "okuni wa dochira desu ka", en: "Which country are you from?", kr: "고향은 어디세요?" },
        { scene: 6, ja: "タイです。", romaji: "tai desu", en: "Thailand.", kr: "태국이에요." },
        { scene: 9, ja: "あした どこへ いきますか。", romaji: "ashita doko e ikimasu ka", en: "Where are you going tomorrow?", kr: "내일 어디에 가요?" },
        { scene: 9, ja: "やまへ いきます。", romaji: "yama e ikimasu", en: "I am going to the mountains.", kr: "산에 가요." },
        { scene: 9, ja: "きのうは どこへ いきましたか。", romaji: "kinou wa doko e ikimashita ka", en: "Where did you go yesterday?", kr: "어제는 어디에 갔어요?" },
        { scene: 9, ja: "どこも いきませんでした。", romaji: "doko mo ikimasen deshita", en: "I did not go anywhere.", kr: "아무 데도 안 갔어요." }
      ],
      2: [
        { scene: 1, ja: "こんにちは。また ボブです。", romaji: "konnichiwa mata bobu desu", en: "Hello. It's Bob again.", kr: "안녕하세요. 또 밥이에요." },
        { scene: 1, ja: "わたしは 学生[がくせい]じゃ ありません。", romaji: "watashi wa gakusei ja arimasen", en: "I am not a student.", kr: "저는 학생이 아니에요." },
        { scene: 1, ja: "医者[いしゃ]です。", romaji: "isha desu", en: "I am a doctor.", kr: "의사예요." },
        { scene: 1, ja: "あなたは 先生[せんせい]ですか。", romaji: "anata wa sensei desu ka", en: "Are you a teacher?", kr: "당신은 선생님이에요?" },
        { scene: 2, ja: "ボブさんは なんさいですか。", romaji: "bobu san wa nansai desu ka", en: "Bob, how old are you?", kr: "밥 씨는 몇 살이에요?" },
        { scene: 2, ja: "百[ひゃく]さいです。", romaji: "hyakusai desu", en: "I am a hundred.", kr: "백 살이에요." },
        { scene: 2, ja: "ゴブリンさんも 百[ひゃく]さいですか。", romaji: "goburin san mo hyakusai desu ka", en: "Is the goblin a hundred too?", kr: "고블린 씨도 백 살이에요?" },
        { scene: 2, ja: "いいえ、九[きゅう]さいです。", romaji: "iie kyuusai desu", en: "No, he is nine.", kr: "아니요, 아홉 살이에요." },
        { scene: 4, ja: "その かぎは あなたのですか。", romaji: "sono kagi wa anata no desu ka", en: "Is that key yours?", kr: "그 열쇠는 당신 거예요?" },
        { scene: 4, ja: "いいえ、ちがいます。", romaji: "iie chigaimasu", en: "No, it is not.", kr: "아니요, 아니에요." },
        { scene: 4, ja: "あの 人[ひと]のですか。", romaji: "ano hito no desu ka", en: "Is it that person's?", kr: "저 사람 거예요?" },
        { scene: 4, ja: "はい、そうです。", romaji: "hai sou desu", en: "Yes, it is.", kr: "네, 맞아요." },
        { scene: 6, ja: "ボブさんの かいしゃは どちらですか。", romaji: "bobu san no kaisha wa dochira desu ka", en: "Bob, which company are you with?", kr: "밥 씨 회사는 어디예요?" },
        { scene: 6, ja: "まちの ぎんこうです。", romaji: "machi no ginkou desu", en: "The town bank.", kr: "마을 은행이에요." },
        { scene: 6, ja: "会社[かいしゃ]は 何[なん]がいですか。", romaji: "kaisha wa nangai desu ka", en: "Which floor is the office on?", kr: "회사는 몇 층이에요?" },
        { scene: 6, ja: "ちか いっかいです。", romaji: "chika ikkai desu", en: "The first basement floor.", kr: "지하 일 층이에요." },
        { scene: 8, ja: "きのう はたらきましたか。", romaji: "kinou hatarakimashita ka", en: "Did you work yesterday?", kr: "어제 일했어요?" },
        { scene: 8, ja: "はい、朝[あさ]から 晩[ばん]まで はたらきました。", romaji: "hai asa kara ban made hatarakimashita", en: "Yes, I worked from morning till night.", kr: "네, 아침부터 밤까지 일했어요." },
        { scene: 8, ja: "たいへんですね。", romaji: "taihen desu ne", en: "That's tough.", kr: "힘들겠네요." },
        { scene: 8, ja: "あしたは やすみます。", romaji: "ashita wa yasumimasu", en: "Tomorrow I will rest.", kr: "내일은 쉬어요." },
        { scene: 10, ja: "だれと 山[やま]へ 行[い]きましたか。", romaji: "dare to yama e ikimashita ka", en: "Who did you go to the mountains with?", kr: "누구랑 산에 갔어요?" },
        { scene: 10, ja: "ともだちと 行[い]きました。", romaji: "tomodachi to ikimashita", en: "I went with a friend.", kr: "친구랑 갔어요." },
        { scene: 10, ja: "ゴブリンさんは？", romaji: "goburin san wa", en: "And the goblin?", kr: "고블린 씨는요?" },
        { scene: 10, ja: "ひとりで 行[い]きました。", romaji: "hitori de ikimashita", en: "He went alone.", kr: "혼자 갔어요." }
      ]
    },
    bub: {
      2: [
        { scene: 1, ja: "さあ、しごとです！", romaji: "saa shigoto desu", en: "Come on, it is work time!", kr: "자, 일할 시간이에요!" },
        { scene: 1, ja: "わたしは ブブです。", romaji: "watashi wa bubu desu", en: "I am Bub.", kr: "저는 부브예요." },
        { scene: 1, ja: "会社員[かいしゃいん]じゃ ありません。", romaji: "kaishain ja arimasen", en: "I am not an office worker.", kr: "회사원이 아니에요." },
        { scene: 1, ja: "ボスです！", romaji: "bosu desu", en: "I am the boss!", kr: "보스예요!" },
        { scene: 2, ja: "あなたは だれですか。", romaji: "anata wa dare desu ka", en: "Who are you?", kr: "당신은 누구예요?" },
        { scene: 1, ja: "あなたは しゃいんですか。", romaji: "anata wa shain desu ka", en: "Are you an employee?", kr: "당신은 사원이에요?" },
        { scene: 1, ja: "はい、この かいしゃの しゃいんです。", romaji: "hai kono kaisha no shain desu", en: "Yes, I work for this company.", kr: "네, 이 회사 사원이에요." },
        { scene: 3, ja: "これは だれの 本[ほん]ですか。", romaji: "kore wa dare no hon desu ka", en: "Whose book is this?", kr: "이건 누구 책이에요?" },
        { scene: 4, ja: "この ペンも わたしのです。", romaji: "kono pen mo watashi no desu", en: "This pen is mine too.", kr: "이 펜도 제 거예요." },
        { scene: 5, ja: "この 本[ほん]は 千円[せんえん]です。", romaji: "kono hon wa sen'en desu", en: "This book is a thousand yen.", kr: "이 책은 천 엔이에요." },
        { scene: 6, ja: "わたしの へやは じゅっかいです。", romaji: "watashi no heya wa jukkai desu", en: "My office is on the tenth floor.", kr: "제 방은 십 층이에요." },
        { scene: 7, ja: "しごとは 月曜日[げつようび]から 土曜日[どようび]までです。", romaji: "shigoto wa getsuyoubi kara doyoubi made desu", en: "Work is from Monday to Saturday.", kr: "일은 월요일부터 토요일까지예요." },
        { scene: 8, ja: "きのう 七[しち]じから 十[じゅう]じまで はたらきました。", romaji: "kinou shichiji kara juuji made hatarakimashita", en: "Yesterday I worked from seven to ten.", kr: "어제 일곱 시부터 열 시까지 일했어요." },
        { scene: 8, ja: "あなたは はたらきませんでした。", romaji: "anata wa hatarakimasen deshita", en: "You did not work.", kr: "당신은 일하지 않았어요." },
        { scene: 9, ja: "あしたも 会社[かいしゃ]へ 来[き]ます！", romaji: "ashita mo kaisha e kimasu", en: "Tomorrow you come to the office too!", kr: "내일도 회사에 와요!" },
        { scene: 10, ja: "わたしは 電車[でんしゃ]で 来[き]ます。", romaji: "watashi wa densha de kimasu", en: "I come by train.", kr: "저는 전철로 와요." },
        { scene: 11, ja: "来週[らいしゅう]の 月曜日[げつようび]も しごとです。", romaji: "raishuu no getsuyoubi mo shigoto desu", en: "Next Monday is a workday too.", kr: "다음 주 월요일도 일이에요." },
        { scene: 1, ja: "いまから クビです！", romaji: "ima kara kubi desu", en: "As of now, you are fired!", kr: "지금부터 해고예요!" }
      ]
    },
    ghoul: {
      2: [
        { scene: 1, ja: "はじめまして、グールです。", romaji: "hajimemashite gu-ru desu", en: "Nice to meet you. I am a ghoul.", kr: "처음 뵙겠습니다. 구울이에요." },
        { scene: 1, ja: "わたしは 医者[いしゃ]です。", romaji: "watashi wa isha desu", en: "I am a doctor.", kr: "저는 의사예요." },
        { scene: 1, ja: "日本[にほん]から きました。", romaji: "nihon kara kimashita", en: "I came from Japan.", kr: "일본에서 왔어요." },
        { scene: 1, ja: "どうぞ よろしく おねがいします。", romaji: "douzo yoroshiku onegaishimasu", en: "Nice to meet you. (Please be kind to me.)", kr: "잘 부탁드립니다." },
        { scene: 2, ja: "あの 人[ひと]は どなたですか。", romaji: "ano hito wa donata desu ka", en: "Who is that person?", kr: "저분은 누구세요?" },
        { scene: 2, ja: "山田[やまだ]さんです。", romaji: "yamada san desu", en: "That is Yamada-san.", kr: "야마다 씨예요." },
        { scene: 2, ja: "会社[かいしゃ]の 人[ひと]ですか。", romaji: "kaisha no hito desu ka", en: "Is he from a company?", kr: "회사 사람이에요?" },
        { scene: 2, ja: "いいえ、学校[がっこう]の 先生[せんせい]です。", romaji: "iie gakkou no sensei desu", en: "No, he is a school teacher.", kr: "아니요, 학교 선생님이에요." },
        { scene: 4, ja: "ごめんください。", romaji: "gomen kudasai", en: "Hello, anyone home?", kr: "계세요?" },
        { scene: 4, ja: "これから よろしく おねがいします。", romaji: "korekara yoroshiku onegaishimasu", en: "I look forward to being your neighbor.", kr: "앞으로 잘 부탁드립니다." },
        { scene: 4, ja: "日本[にほん]の おかしです。どうぞ。", romaji: "nihon no okashi desu douzo", en: "These are Japanese sweets. Please take them.", kr: "일본 과자예요. 받으세요." },
        { scene: 4, ja: "どうも ありがとう ございます。", romaji: "doumo arigatou gozaimasu", en: "Thank you very much.", kr: "정말 감사합니다." },
        { scene: 6, ja: "かいぎしつは どこですか。", romaji: "kaigishitsu wa doko desu ka", en: "Where is the meeting room?", kr: "회의실은 어디예요?" },
        { scene: 6, ja: "三[さん]がいです。", romaji: "sangai desu", en: "On the third floor.", kr: "삼 층이에요." },
        { scene: 6, ja: "エレベーターは どちらですか。", romaji: "erebe-ta- wa dochira desu ka", en: "Which way is the elevator?", kr: "엘리베이터는 어느 쪽이에요?" },
        { scene: 6, ja: "あちらです。", romaji: "achira desu", en: "That way.", kr: "저쪽이에요." },
        { scene: 8, ja: "毎日[まいにち] 何時[なんじ]に おきますか。", romaji: "mainichi nanji ni okimasu ka", en: "What time do you get up every day?", kr: "매일 몇 시에 일어나요?" },
        { scene: 8, ja: "六[ろく]じに おきます。", romaji: "rokuji ni okimasu", en: "I get up at six.", kr: "여섯 시에 일어나요." },
        { scene: 8, ja: "何時[なんじ]に ねますか。", romaji: "nanji ni nemasu ka", en: "What time do you go to bed?", kr: "몇 시에 자요?" },
        { scene: 8, ja: "十[じゅう]一[いち]じに ねます。", romaji: "juuichiji ni nemasu", en: "I go to bed at eleven.", kr: "열한 시에 자요." },
        { scene: 10, ja: "何[なん]で 学校[がっこう]へ 行[い]きますか。", romaji: "nan de gakkou e ikimasu ka", en: "How do you get to school?", kr: "뭘 타고 학교에 가요?" },
        { scene: 10, ja: "自転車[じてんしゃ]で 行[い]きます。", romaji: "jitensha de ikimasu", en: "I go by bicycle.", kr: "자전거로 가요." },
        { scene: 10, ja: "先生[せんせい]は？", romaji: "sensei wa", en: "And the teacher?", kr: "선생님은요?" },
        { scene: 10, ja: "電車[でんしゃ]で 来[き]ます。", romaji: "densha de kimasu", en: "The teacher comes by train.", kr: "전철로 와요." }
      ]
    },
    fallen: {
      1: [
        { scene: 1, ja: "せんせいです。", romaji: "sensei desu", en: "Teacher.", kr: "선생님이에요." },
        { scene: 1, ja: "がくせいです。", romaji: "gakusei desu", en: "Student.", kr: "학생이에요." },
        { scene: 1, ja: "いしゃです。", romaji: "isha desu", en: "Doctor.", kr: "의사예요." },
        { scene: 1, ja: "エンジニアです。", romaji: "enjinia desu", en: "Engineer.", kr: "엔지니어예요." },
        { scene: 3, ja: "ほんです。", romaji: "hon desu", en: "Book.", kr: "책이에요." },
        { scene: 3, ja: "かばんです。", romaji: "kaban desu", en: "Bag.", kr: "가방이에요." },
        { scene: 3, ja: "とけいです。", romaji: "tokei desu", en: "Watch, clock.", kr: "시계예요." },
        { scene: 3, ja: "ペンです。", romaji: "pen desu", en: "Pen.", kr: "펜이에요." },
        { scene: 5, ja: "ここです。", romaji: "koko desu", en: "Here.", kr: "여기예요." },
        { scene: 5, ja: "そこです。", romaji: "soko desu", en: "There (near you).", kr: "거기예요." },
        { scene: 5, ja: "やさいです。", romaji: "yasai desu", en: "Vegetables.", kr: "채소예요." },
        { scene: 5, ja: "ななひゃくえんです。", romaji: "nanahyakuen desu", en: "Seven hundred yen.", kr: "칠백 엔이에요." },
        { scene: 7, ja: "げつようびです。", romaji: "getsuyoubi desu", en: "Monday.", kr: "월요일이에요." },
        { scene: 7, ja: "やすみです。", romaji: "yasumi desu", en: "Day off, break.", kr: "휴일이에요." },
        { scene: 7, ja: "にちようびです。", romaji: "nichiyoubi desu", en: "Sunday.", kr: "일요일이에요." },
        { scene: 7, ja: "さんじです。", romaji: "sanji desu", en: "Three o'clock.", kr: "세 시예요." },
        { scene: 9, ja: "えきです。", romaji: "eki desu", en: "Station.", kr: "역이에요." },
        { scene: 9, ja: "うちです。", romaji: "uchi desu", en: "Home.", kr: "집이에요." },
        { scene: 9, ja: "かえります。", romaji: "kaerimasu", en: "Go home.", kr: "돌아가요" },
        { scene: 9, ja: "いきます。", romaji: "ikimasu", en: "Go.", kr: "가요" },
        { scene: 11, ja: "ふつかです。", romaji: "futsuka desu", en: "The 2nd (of the month).", kr: "이일이에요." },
        { scene: 11, ja: "はつかです。", romaji: "hatsuka desu", en: "The 20th (of the month).", kr: "이십일이에요." },
        { scene: 11, ja: "らいしゅうです。", romaji: "raishuu desu", en: "Next week.", kr: "다음 주예요." },
        { scene: 11, ja: "せんげつです。", romaji: "sengetsu desu", en: "Last month.", kr: "지난달이에요." }
      ],
      2: [
        { scene: 1, ja: "学生[がくせい]です。", romaji: "gakusei desu", en: "Student.", kr: "학생이에요." },
        { scene: 1, ja: "先生[せんせい]です。", romaji: "sensei desu", en: "Teacher.", kr: "선생님이에요." },
        { scene: 1, ja: "医者[いしゃ]です。", romaji: "isha desu", en: "Doctor.", kr: "의사예요." },
        { scene: 1, ja: "会社員[かいしゃいん]です。", romaji: "kaishain desu", en: "Office worker.", kr: "회사원이에요." },
        { scene: 7, ja: "月曜日[げつようび]です。", romaji: "getsuyoubi desu", en: "Monday.", kr: "월요일이에요." },
        { scene: 7, ja: "火曜日[かようび]です。", romaji: "kayoubi desu", en: "Tuesday.", kr: "화요일이에요." },
        { scene: 7, ja: "水曜日[すいようび]です。", romaji: "suiyoubi desu", en: "Wednesday.", kr: "수요일이에요." },
        { scene: 7, ja: "土曜日[どようび]です。", romaji: "doyoubi desu", en: "Saturday.", kr: "토요일이에요." }
      ]
    },
    carver: {
      2: [
        { scene: 1, ja: "日本[にほん]です。", romaji: "nihon desu", en: "Japan.", kr: "일본이에요." },
        { scene: 1, ja: "アメリカです。", romaji: "amerika desu", en: "America.", kr: "미국이에요." },
        { scene: 1, ja: "ブラジルです。", romaji: "burajiru desu", en: "Brazil.", kr: "브라질이에요." },
        { scene: 1, ja: "中国[ちゅうごく]です。", romaji: "chuugoku desu", en: "China.", kr: "중국이에요." },
        { scene: 3, ja: "ノートです。", romaji: "no-to desu", en: "Notebook.", kr: "노트예요." },
        { scene: 3, ja: "えんぴつです。", romaji: "enpitsu desu", en: "Pencil.", kr: "연필이에요." },
        { scene: 3, ja: "つくえです。", romaji: "tsukue desu", en: "Desk.", kr: "책상이에요." },
        { scene: 3, ja: "いすです。", romaji: "isu desu", en: "Chair.", kr: "의자예요." },
        { scene: 9, ja: "駅[えき]です。", romaji: "eki desu", en: "Station.", kr: "역이에요." },
        { scene: 9, ja: "学校[がっこう]です。", romaji: "gakkou desu", en: "School.", kr: "학교예요." },
        { scene: 9, ja: "びょういんです。", romaji: "byouin desu", en: "Hospital.", kr: "병원이에요." },
        { scene: 9, ja: "ゆうびんきょくです。", romaji: "yuubinkyoku desu", en: "Post office.", kr: "우체국이에요." }
      ]
    },
    skeleton: {
      1: [
        { scene: 1, ja: "かいしゃいんです。", romaji: "kaishain desu", en: "Office worker.", kr: "회사원이에요." },
        { scene: 1, ja: "ぎんこういんです。", romaji: "ginkouin desu", en: "Bank clerk.", kr: "은행원이에요." },
        { scene: 1, ja: "にほんじんです。", romaji: "nihonjin desu", en: "Japanese (person).", kr: "일본 사람이에요." },
        { scene: 1, ja: "タイじんです。", romaji: "taijin desu", en: "Thai (person).", kr: "태국 사람이에요." },
        { scene: 2, ja: "どなたです。", romaji: "donata desu", en: "Who (polite).", kr: "어느 분이에요." },
        { scene: 2, ja: "なんさいです。", romaji: "nansai desu", en: "How old.", kr: "몇 살이에요." },
        { scene: 2, ja: "はっさいです。", romaji: "hassai desu", en: "Eight years old.", kr: "여덟 살이에요." },
        { scene: 2, ja: "じゅっさいです。", romaji: "jussai desu", en: "Ten years old.", kr: "열 살이에요." },
        { scene: 4, ja: "おみやげです。", romaji: "omiyage desu", en: "Souvenir, small gift.", kr: "선물이에요." },
        { scene: 4, ja: "ちがいます。", romaji: "chigaimasu", en: "That's not right.", kr: "아니에요." },
        { scene: 4, ja: "そうです。", romaji: "sou desu", en: "That's right.", kr: "맞아요." },
        { scene: 4, ja: "どうも。", romaji: "doumo", en: "Thanks.", kr: "고마워요." },
        { scene: 6, ja: "いっかいです。", romaji: "ikkai desu", en: "First floor.", kr: "일 층이에요." },
        { scene: 6, ja: "さんがいです。", romaji: "sangai desu", en: "Third floor.", kr: "삼 층이에요." },
        { scene: 6, ja: "こちらです。", romaji: "kochira desu", en: "This way (polite).", kr: "이쪽이에요." },
        { scene: 6, ja: "エレベーターです。", romaji: "erebe-ta- desu", en: "Elevator.", kr: "엘리베이터예요." },
        { scene: 8, ja: "ねます。", romaji: "nemasu", en: "Sleep, go to bed.", kr: "자요" },
        { scene: 8, ja: "はたらきます。", romaji: "hatarakimasu", en: "Work.", kr: "일해요" },
        { scene: 8, ja: "けさです。", romaji: "kesa desu", en: "This morning.", kr: "오늘 아침이에요." },
        { scene: 8, ja: "たいへんですね。", romaji: "taihen desu ne", en: "That's tough.", kr: "힘들겠네요." },
        { scene: 10, ja: "でんしゃです。", romaji: "densha desu", en: "Train.", kr: "전철이에요." },
        { scene: 10, ja: "バスです。", romaji: "basu desu", en: "Bus.", kr: "버스예요." },
        { scene: 10, ja: "じてんしゃです。", romaji: "jitensha desu", en: "Bicycle.", kr: "자전거예요." },
        { scene: 10, ja: "ともだちです。", romaji: "tomodachi desu", en: "Friend.", kr: "친구예요." }
      ],
      2: [
        { scene: 1, ja: "エンジニアです。", romaji: "enjinia desu", en: "Engineer.", kr: "엔지니어예요." },
        { scene: 1, ja: "ぎんこういんです。", romaji: "ginkouin desu", en: "Bank clerk.", kr: "은행원이에요." },
        { scene: 1, ja: "けんきゅうしゃです。", romaji: "kenkyuusha desu", en: "Researcher.", kr: "연구원이에요." },
        { scene: 1, ja: "だいがくです。", romaji: "daigaku desu", en: "University.", kr: "대학교예요." },
        { scene: 6, ja: "うけつけです。", romaji: "uketsuke desu", en: "Reception desk.", kr: "접수처예요." },
        { scene: 6, ja: "しょくどうです。", romaji: "shokudou desu", en: "Cafeteria.", kr: "식당이에요." },
        { scene: 6, ja: "かいだんです。", romaji: "kaidan desu", en: "Stairs.", kr: "계단이에요." },
        { scene: 6, ja: "じむしょです。", romaji: "jimusho desu", en: "Office.", kr: "사무실이에요." }
      ]
    },
    corpse: {
      2: [
        { scene: 1, ja: "人[ひと]です。", romaji: "hito desu", en: "Person.", kr: "사람이에요." },
        { scene: 1, ja: "なまえです。", romaji: "namae desu", en: "Name.", kr: "이름이에요." },
        { scene: 1, ja: "ともだちです。", romaji: "tomodachi desu", en: "Friend.", kr: "친구예요." },
        { scene: 1, ja: "いいえ。", romaji: "iie", en: "No.", kr: "아니요" },
        { scene: 2, ja: "どなたです。", romaji: "donata desu", en: "Who (polite).", kr: "어느 분이에요." },
        { scene: 2, ja: "七[なな]さいです。", romaji: "nanasai desu", en: "Seven years old.", kr: "일곱 살이에요." },
        { scene: 2, ja: "はたちです。", romaji: "hatachi desu", en: "Twenty years old.", kr: "스무 살이에요." },
        { scene: 2, ja: "五[ご]さいです。", romaji: "gosai desu", en: "Five years old.", kr: "다섯 살이에요." },
        { scene: 8, ja: "おきました。", romaji: "okimashita", en: "Got up.", kr: "일어났어요" },
        { scene: 8, ja: "ねました。", romaji: "nemashita", en: "Went to bed.", kr: "잤어요" },
        { scene: 8, ja: "べんきょうしました。", romaji: "benkyou shimashita", en: "Studied.", kr: "공부했어요" },
        { scene: 8, ja: "昼[ひる]やすみです。", romaji: "hiruyasumi desu", en: "Lunch break.", kr: "점심시간이에요." }
      ]
    },
    "skel-bow": {
      2: [
        { scene: 1, ja: "めいしです。", romaji: "meishi desu", en: "Business card.", kr: "명함이에요." },
        { scene: 1, ja: "会社[かいしゃ]です。", romaji: "kaisha desu", en: "Company.", kr: "회사예요." },
        { scene: 1, ja: "しゃいんです。", romaji: "shain desu", en: "Employee.", kr: "사원이에요." },
        { scene: 1, ja: "びょういんです。", romaji: "byouin desu", en: "Hospital.", kr: "병원이에요." },
        { scene: 4, ja: "おかしです。", romaji: "okashi desu", en: "Sweets.", kr: "과자예요." },
        { scene: 4, ja: "ありがとう。", romaji: "arigatou", en: "Thanks.", kr: "고마워요." },
        { scene: 4, ja: "こちらこそ。", romaji: "kochirakoso", en: "Likewise.", kr: "저야말로요." },
        { scene: 4, ja: "ちがいます。", romaji: "chigaimasu", en: "That's not right.", kr: "아니에요." },
        { scene: 10, ja: "タクシーです。", romaji: "takushi- desu", en: "Taxi.", kr: "택시예요." },
        { scene: 10, ja: "ちかてつです。", romaji: "chikatetsu desu", en: "Subway.", kr: "지하철이에요." },
        { scene: 10, ja: "あるいて いきます。", romaji: "aruite ikimasu", en: "I go on foot.", kr: "걸어서 가요." },
        { scene: 10, ja: "かぞくです。", romaji: "kazoku desu", en: "Family.", kr: "가족이에요." }
      ]
    },
    scavenger: {
      1: [
        { scene: 1, ja: "はじめまして。", romaji: "hajimemashite", en: "Nice to meet you.", kr: "처음 뵙겠습니다." },
        { scene: 1, ja: "ゆうしゃさんですか。", romaji: "yuusha san desu ka", en: "Are you the hero?", kr: "용사님이세요?" },
        { scene: 1, ja: "わたしは タイじんです。", romaji: "watashi wa taijin desu", en: "I am Thai.", kr: "저는 태국 사람이에요." },
        { scene: 1, ja: "あなたは アメリカじんですか。", romaji: "anata wa amerikajin desu ka", en: "Are you American?", kr: "당신은 미국 사람이에요?" },
        { scene: 4, ja: "これを どうぞ。", romaji: "kore wo douzo", en: "This is for you.", kr: "이거 받으세요." },
        { scene: 4, ja: "ありがとう ございます。", romaji: "arigatou gozaimasu", en: "Thank you.", kr: "감사합니다." },
        { scene: 4, ja: "その かさは だれのですか。", romaji: "sono kasa wa dare no desu ka", en: "Whose umbrella is that?", kr: "그 우산은 누구 거예요?" },
        { scene: 4, ja: "わたしのじゃ ありません。", romaji: "watashi no ja arimasen", en: "It is not mine.", kr: "제 것이 아니에요." },
        { scene: 7, ja: "いま なんじですか。", romaji: "ima nanji desu ka", en: "What time is it now?", kr: "지금 몇 시예요?" },
        { scene: 7, ja: "くじ はんです。", romaji: "kuji han desu", en: "It is half past nine.", kr: "아홉 시 반이에요." },
        { scene: 7, ja: "みせは なんじまでですか。", romaji: "mise wa nanji made desu ka", en: "Until what time is the shop open?", kr: "가게는 몇 시까지예요?" },
        { scene: 7, ja: "ごご ろくじまでです。", romaji: "gogo rokuji made desu", en: "Until six p.m.", kr: "오후 여섯 시까지예요." },
        { scene: 10, ja: "なんで まちへ きましたか。", romaji: "nan de machi e kimashita ka", en: "How did you come to town?", kr: "뭘 타고 마을에 왔어요?" },
        { scene: 10, ja: "あるいて きました。", romaji: "aruite kimashita", en: "I came on foot.", kr: "걸어서 왔어요." },
        { scene: 10, ja: "だれと きましたか。", romaji: "dare to kimashita ka", en: "Who did you come with?", kr: "누구랑 왔어요?" },
        { scene: 10, ja: "ひとりで きました。", romaji: "hitori de kimashita", en: "I came alone.", kr: "혼자 왔어요." }
      ],
      2: [
        { scene: 1, ja: "しつれいですが、どなたですか。", romaji: "shitsurei desu ga donata desu ka", en: "Excuse me, but who are you?", kr: "실례지만, 누구세요?" },
        { scene: 1, ja: "わたしは スカベンジャーです。", romaji: "watashi wa sukabenja- desu", en: "I am a scavenger.", kr: "저는 스캐빈저예요." },
        { scene: 1, ja: "かんこくじんですか。", romaji: "kankokujin desu ka", en: "Are you Korean?", kr: "한국 사람이에요?" },
        { scene: 1, ja: "いいえ、かんこくじんじゃ ありません。", romaji: "iie kankokujin ja arimasen", en: "No, I am not Korean.", kr: "아니요, 한국 사람이 아니에요." },
        { scene: 3, ja: "それは なんの ほんですか。", romaji: "sore wa nan no hon desu ka", en: "What book is that?", kr: "그건 무슨 책이에요?" },
        { scene: 3, ja: "これですか。日本[にほん]の 本[ほん]です。", romaji: "kore desu ka nihon no hon desu", en: "This? It is a Japanese book.", kr: "이거요? 일본 책이에요." },
        { scene: 3, ja: "なんの 本[ほん]ですか。", romaji: "nan no hon desu ka", en: "What is the book about?", kr: "무슨 책이에요?" },
        { scene: 3, ja: "ゲームの 本[ほん]です。", romaji: "ge-mu no hon desu", en: "It is a book about games.", kr: "게임 책이에요." },
        { scene: 5, ja: "いらっしゃいませ。", romaji: "irasshaimase", en: "Welcome. (in a shop)", kr: "어서 오세요." },
        { scene: 5, ja: "この かばんは いくらですか。", romaji: "kono kaban wa ikura desu ka", en: "How much is this bag?", kr: "이 가방은 얼마예요?" },
        { scene: 5, ja: "さんぜんえんです。", romaji: "sanzen'en desu", en: "It is three thousand yen.", kr: "삼천 엔이에요." },
        { scene: 5, ja: "じゃ、これを ください。", romaji: "ja kore wo kudasai", en: "Then I will take this.", kr: "그럼 이거 주세요." },
        { scene: 7, ja: "今[いま] 何時[なんじ]ですか。", romaji: "ima nanji desu ka", en: "What time is it now?", kr: "지금 몇 시예요?" },
        { scene: 7, ja: "午前[ごぜん] 八[はち]じです。", romaji: "gozen hachiji desu", en: "It is eight a.m.", kr: "오전 여덟 시예요." },
        { scene: 7, ja: "みせは 何時[なんじ]までですか。", romaji: "mise wa nanji made desu ka", en: "Until what time is the shop open?", kr: "가게는 몇 시까지예요?" },
        { scene: 7, ja: "よる 九[く]じまでです。", romaji: "yoru kuji made desu", en: "Until nine at night.", kr: "밤 아홉 시까지예요." },
        { scene: 9, ja: "来週[らいしゅう] どこへ 行[い]きますか。", romaji: "raishuu doko e ikimasu ka", en: "Where are you going next week?", kr: "다음 주에 어디에 가요?" },
        { scene: 9, ja: "川[かわ]へ 行[い]きます。", romaji: "kawa e ikimasu", en: "I am going to the river.", kr: "강에 가요." },
        { scene: 9, ja: "あなたは？", romaji: "anata wa", en: "And you?", kr: "당신은요?" },
        { scene: 9, ja: "どこも 行[い]きません。", romaji: "doko mo ikimasen", en: "I am not going anywhere.", kr: "아무 데도 안 가요." },
        { scene: 11, ja: "たんじょうびは いつですか。", romaji: "tanjoubi wa itsu desu ka", en: "When is your birthday?", kr: "생일은 언제예요?" },
        { scene: 11, ja: "九月[くがつ] 一日[ついたち]です。", romaji: "kugatsu tsuitachi desu", en: "It is September 1st.", kr: "구월 일일이에요." },
        { scene: 11, ja: "あしたは なんにちですか。", romaji: "ashita wa nannichi desu ka", en: "What is the date tomorrow?", kr: "내일은 며칠이에요?" },
        { scene: 11, ja: "二十日[はつか]です。", romaji: "hatsuka desu", en: "It is the 20th.", kr: "이십일이에요." }
      ]
    },
    captain: {
      1: [
        { scene: 1, ja: "おなまえは なんですか。", romaji: "onamae wa nan desu ka", en: "What is your name?", kr: "이름이 뭐예요?" },
        { scene: 1, ja: "わたしは ナイトです。", romaji: "watashi wa naito desu", en: "I am a knight.", kr: "저는 기사예요." },
        { scene: 1, ja: "いしゃじゃ ありません。", romaji: "isha ja arimasen", en: "I am not a doctor.", kr: "의사가 아니에요." },
        { scene: 1, ja: "あなたは いしゃですか。", romaji: "anata wa isha desu ka", en: "Are you a doctor?", kr: "당신은 의사예요?" },
        { scene: 2, ja: "あの ひとは だれですか。", romaji: "ano hito wa dare desu ka", en: "Who is that person?", kr: "저 사람은 누구예요?" },
        { scene: 2, ja: "まちの いしゃです。", romaji: "machi no isha desu", en: "The town doctor.", kr: "마을 의사예요." },
        { scene: 2, ja: "ボブさんも いしゃですか。", romaji: "bobu san mo isha desu ka", en: "Is Bob a doctor too?", kr: "밥 씨도 의사예요?" },
        { scene: 2, ja: "そうですか。", romaji: "sou desu ka", en: "I see.", kr: "그래요?" },
        { scene: 5, ja: "すみません、トイレは どこですか。", romaji: "sumimasen toire wa doko desu ka", en: "Excuse me, where is the toilet?", kr: "실례합니다, 화장실은 어디예요?" },
        { scene: 5, ja: "あそこです。", romaji: "asoko desu", en: "Over there.", kr: "저기예요." },
        { scene: 5, ja: "これは どこの ワインですか。", romaji: "kore wa doko no wain desu ka", en: "Where is this wine from?", kr: "이건 어디 와인이에요?" },
        { scene: 5, ja: "いくらですか。", romaji: "ikura desu ka", en: "How much is it?", kr: "얼마예요?" },
        { scene: 8, ja: "まいあさ なんじに おきますか。", romaji: "maiasa nanji ni okimasu ka", en: "What time do you get up every morning?", kr: "매일 아침 몇 시에 일어나요?" },
        { scene: 8, ja: "しちじに おきます。", romaji: "shichiji ni okimasu", en: "I get up at seven.", kr: "일곱 시에 일어나요." },
        { scene: 8, ja: "きのう べんきょうしましたか。", romaji: "kinou benkyou shimashita ka", en: "Did you study yesterday?", kr: "어제 공부했어요?" },
        { scene: 8, ja: "いいえ、べんきょうしませんでした。", romaji: "iie benkyou shimasen deshita", en: "No, I did not study.", kr: "아니요, 공부하지 않았어요." },
        { scene: 11, ja: "いつ まちへ きましたか。", romaji: "itsu machi e kimashita ka", en: "When did you come to town?", kr: "언제 마을에 왔어요?" },
        { scene: 11, ja: "さんがつ とおかに きました。", romaji: "sangatsu tooka ni kimashita", en: "I came on March 10th.", kr: "삼월 십일에 왔어요." },
        { scene: 11, ja: "たんじょうびは いつですか。", romaji: "tanjoubi wa itsu desu ka", en: "When is your birthday?", kr: "생일은 언제예요?" },
        { scene: 11, ja: "ろくがつ ようかです。", romaji: "rokugatsu youka desu", en: "It is June 8th.", kr: "유월 팔일이에요." }
      ],
      2: [
        { scene: 1, ja: "どうも、ナイトです。", romaji: "doumo naito desu", en: "Hi, I am a knight.", kr: "안녕하세요, 기사예요." },
        { scene: 1, ja: "ゆうしゃさんは 学生[がくせい]ですか。", romaji: "yuusha san wa gakusei desu ka", en: "Hero, are you a student?", kr: "용사님은 학생이에요?" },
        { scene: 1, ja: "わたしは 先生[せんせい]です。", romaji: "watashi wa sensei desu", en: "I am a teacher.", kr: "저는 선생님이에요." },
        { scene: 1, ja: "アメリカじんですか。", romaji: "amerikajin desu ka", en: "Are you American?", kr: "미국 사람이에요?" },
        { scene: 3, ja: "あれは だれの かばんですか。", romaji: "are wa dare no kaban desu ka", en: "Whose bag is that over there?", kr: "저건 누구 가방이에요?" },
        { scene: 3, ja: "田中[たなか]先生[せんせい]のです。", romaji: "tanaka sensei no desu", en: "It is Tanaka-sensei's.", kr: "다나카 선생님 거예요." },
        { scene: 3, ja: "それも 先生[せんせい]のですか。", romaji: "sore mo sensei no desu ka", en: "Is that the teacher's too?", kr: "그것도 선생님 거예요?" },
        { scene: 3, ja: "いいえ、わたしのです。", romaji: "iie watashi no desu", en: "No, it is mine.", kr: "아니요, 제 거예요." },
        { scene: 5, ja: "すみません、ここは どこですか。", romaji: "sumimasen koko wa doko desu ka", en: "Excuse me, where is this?", kr: "실례합니다, 여기는 어디예요?" },
        { scene: 5, ja: "いちばです。", romaji: "ichiba desu", en: "It is the market.", kr: "시장이에요." },
        { scene: 5, ja: "これは どこの コーヒーですか。", romaji: "kore wa doko no ko-hi- desu ka", en: "Where is this coffee from?", kr: "이건 어디 커피예요?" },
        { scene: 5, ja: "ブラジルのです。百円[ひゃくえん]です。", romaji: "burajiru no desu hyakuen desu", en: "It is from Brazil. It is a hundred yen.", kr: "브라질 거예요. 백 엔이에요." },
        { scene: 7, ja: "やすみは なんようびですか。", romaji: "yasumi wa nan'youbi desu ka", en: "What day is your day off?", kr: "휴일은 무슨 요일이에요?" },
        { scene: 7, ja: "日曜日[にちようび]です。", romaji: "nichiyoubi desu", en: "Sunday.", kr: "일요일이에요." },
        { scene: 7, ja: "しけんは 金曜日[きんようび]ですか。", romaji: "shiken wa kin'youbi desu ka", en: "Is the exam on Friday?", kr: "시험은 금요일이에요?" },
        { scene: 7, ja: "いいえ、木曜日[もくようび]の 午後[ごご]です。", romaji: "iie mokuyoubi no gogo desu", en: "No, on Thursday afternoon.", kr: "아니요, 목요일 오후예요." },
        { scene: 9, ja: "去年[きょねん] 日本[にほん]へ 行[い]きました。", romaji: "kyonen nihon e ikimashita", en: "I went to Japan last year.", kr: "작년에 일본에 갔어요." },
        { scene: 9, ja: "いつ くにへ かえりますか。", romaji: "itsu kuni e kaerimasu ka", en: "When will you go back to your country?", kr: "언제 고국에 돌아가요?" },
        { scene: 9, ja: "らいげつ かえります。", romaji: "raigetsu kaerimasu", en: "I will go back next month.", kr: "다음 달에 돌아가요." },
        { scene: 9, ja: "あしたも 学校[がっこう]へ 来[き]ますか。", romaji: "ashita mo gakkou e kimasu ka", en: "Are you coming to school tomorrow too?", kr: "내일도 학교에 와요?" },
        { scene: 11, ja: "いつ まちへ 来[き]ましたか。", romaji: "itsu machi e kimashita ka", en: "When did you come to town?", kr: "언제 마을에 왔어요?" },
        { scene: 11, ja: "去年[きょねん]の 四月[しがつ]に 来[き]ました。", romaji: "kyonen no shigatsu ni kimashita", en: "I came in April last year.", kr: "작년 사월에 왔어요." },
        { scene: 11, ja: "らいねんの 一月[いちがつ]に かえります。", romaji: "rainen no ichigatsu ni kaerimasu", en: "I will go back home in January next year.", kr: "내년 일월에 돌아가요." },
        { scene: 11, ja: "そうですか。", romaji: "sou desu ka", en: "I see.", kr: "그래요?" }
      ]
    },
    fiend: {
      2: [
        { scene: 1, ja: "ゴブリンです。", romaji: "goburin desu", en: "Goblin.", kr: "고블린이에요." },
        { scene: 1, ja: "スケルトンです。", romaji: "sukeruton desu", en: "Skeleton.", kr: "스켈레톤이에요." },
        { scene: 1, ja: "ゾンビです。", romaji: "zonbi desu", en: "Zombie.", kr: "좀비예요." },
        { scene: 1, ja: "デーモンです。", romaji: "de-mon desu", en: "Demon.", kr: "악마예요." },
        { scene: 5, ja: "百円[ひゃくえん]です。", romaji: "hyakuen desu", en: "A hundred yen.", kr: "백 엔이에요." },
        { scene: 5, ja: "二[に]千[せん]円[えん]です。", romaji: "nisen'en desu", en: "Two thousand yen.", kr: "이천 엔이에요." },
        { scene: 5, ja: "四[よん]万[まん]円[えん]です。", romaji: "yonman'en desu", en: "Forty thousand yen.", kr: "사만 엔이에요." },
        { scene: 5, ja: "いくらですか。", romaji: "ikura desu ka", en: "How much is it?", kr: "얼마예요?" },
        { scene: 11, ja: "一月[いちがつ]です。", romaji: "ichigatsu desu", en: "January.", kr: "일월이에요." },
        { scene: 11, ja: "四月[しがつ]です。", romaji: "shigatsu desu", en: "April.", kr: "사월이에요." },
        { scene: 11, ja: "なのかです。", romaji: "nanoka desu", en: "The 7th (of the month).", kr: "칠일이에요." },
        { scene: 11, ja: "ようかです。", romaji: "youka desu", en: "The 8th (of the month).", kr: "팔일이에요." }
      ]
    }
  },

  // The Kanji tab's words, in the course's kanji order (numbers, money, weekdays, names and
  // dates, then people, time and travel; sets in language-hell-kana.js KANJI_SETS). Floor 2
  // lines write them 本[ほん] (base kanji, then the kana reading); a line shows the kanji only
  // once the player has learned it, else its reading. One entry per (base, reading) pair;
  // verbs list only the kanji part (行[い]きます). Floor 1, tutor, town and words stay kana only.
  // ex: one short beginner sentence using that word (kanji only from its own entry), for the
  // Kanji tab and the first-meeting toast.
  kanji: [
    { word: "一", reading: "いち", en: "one", kr: "일, 하나",
      ex: { ja: "一[いち]ねんせいです。", romaji: "ichinensei desu", en: "I am a first-year student.", kr: "일 학년이에요." } },
    { word: "二", reading: "に", en: "two", kr: "이, 둘",
      ex: { ja: "二[に]かいです。", romaji: "nikai desu", en: "It is on the second floor.", kr: "이 층이에요." } },
    { word: "三", reading: "さん", en: "three", kr: "삼, 셋",
      ex: { ja: "三[さん]じに きます。", romaji: "sanji ni kimasu", en: "I will come at three.", kr: "세 시에 와요." } },
    { word: "四", reading: "よん", en: "four", kr: "사, 넷",
      ex: { ja: "四[よん]さいです。", romaji: "yonsai desu", en: "She is four years old.", kr: "네 살이에요." } },
    { word: "五", reading: "ご", en: "five", kr: "오, 다섯",
      ex: { ja: "五[ご]じに おきます。", romaji: "goji ni okimasu", en: "I get up at five.", kr: "다섯 시에 일어나요." } },
    { word: "六", reading: "ろく", en: "six", kr: "육, 여섯",
      ex: { ja: "六[ろく]じに かえります。", romaji: "rokuji ni kaerimasu", en: "I go home at six.", kr: "여섯 시에 돌아가요." } },
    { word: "七", reading: "なな", en: "seven", kr: "칠, 일곱",
      ex: { ja: "七[なな]さいです。", romaji: "nanasai desu", en: "He is seven years old.", kr: "일곱 살이에요." } },
    { word: "七", reading: "しち", en: "seven", kr: "칠, 일곱",
      ex: { ja: "七[しち]じに おきます。", romaji: "shichiji ni okimasu", en: "I get up at seven.", kr: "일곱 시에 일어나요." } },
    { word: "八", reading: "はち", en: "eight", kr: "팔, 여덟",
      ex: { ja: "八[はち]じから べんきょうします。", romaji: "hachiji kara benkyou shimasu", en: "I study from eight.", kr: "여덟 시부터 공부해요." } },
    { word: "九", reading: "きゅう", en: "nine", kr: "구, 아홉",
      ex: { ja: "九[きゅう]さいです。", romaji: "kyuusai desu", en: "She is nine years old.", kr: "아홉 살이에요." } },
    { word: "九", reading: "く", en: "nine", kr: "구, 아홉",
      ex: { ja: "九[く]じに ねます。", romaji: "kuji ni nemasu", en: "I go to bed at nine.", kr: "아홉 시에 자요." } },
    { word: "十", reading: "じゅう", en: "ten", kr: "십, 열",
      ex: { ja: "十[じゅう]じまで はたらきます。", romaji: "juuji made hatarakimasu", en: "I work until ten.", kr: "열 시까지 일해요." } },
    { word: "百", reading: "ひゃく", en: "hundred", kr: "백",
      ex: { ja: "百[ひゃく]さいの ゾンビです。", romaji: "hyakusai no zonbi desu", en: "It is a hundred-year-old zombie.", kr: "백 살 된 좀비예요." } },
    { word: "千", reading: "せん", en: "thousand", kr: "천",
      ex: { ja: "千[せん]ねんの しろです。", romaji: "sennen no shiro desu", en: "It is a thousand-year-old castle.", kr: "천 년 된 성이에요." } },
    { word: "万", reading: "まん", en: "ten thousand", kr: "만",
      ex: { ja: "いち万[まん]えんです。", romaji: "ichiman'en desu", en: "It is ten thousand yen.", kr: "만 엔이에요." } },
    { word: "円", reading: "えん", en: "yen", kr: "엔",
      ex: { ja: "おちゃは ごひゃく円[えん]です。", romaji: "ocha wa gohyakuen desu", en: "The tea is five hundred yen.", kr: "차는 오백 엔이에요." } },
    { word: "百円", reading: "ひゃくえん", en: "one hundred yen", kr: "백 엔",
      ex: { ja: "この ペンは 百円[ひゃくえん]です。", romaji: "kono pen wa hyakuen desu", en: "This pen is one hundred yen.", kr: "이 펜은 백 엔이에요." } },
    { word: "千円", reading: "せんえん", en: "one thousand yen", kr: "천 엔",
      ex: { ja: "この ほんは 千円[せんえん]です。", romaji: "kono hon wa sen'en desu", en: "This book is one thousand yen.", kr: "이 책은 천 엔이에요." } },
    { word: "月曜日", reading: "げつようび", en: "Monday", kr: "월요일",
      ex: { ja: "あしたは 月曜日[げつようび]です。", romaji: "ashita wa getsuyoubi desu", en: "Tomorrow is Monday.", kr: "내일은 월요일이에요." } },
    { word: "火曜日", reading: "かようび", en: "Tuesday", kr: "화요일",
      ex: { ja: "やすみは 火曜日[かようび]です。", romaji: "yasumi wa kayoubi desu", en: "My day off is Tuesday.", kr: "휴일은 화요일이에요." } },
    { word: "水曜日", reading: "すいようび", en: "Wednesday", kr: "수요일",
      ex: { ja: "きょうは 水曜日[すいようび]です。", romaji: "kyou wa suiyoubi desu", en: "Today is Wednesday.", kr: "오늘은 수요일이에요." } },
    { word: "木曜日", reading: "もくようび", en: "Thursday", kr: "목요일",
      ex: { ja: "かいぎは 木曜日[もくようび]です。", romaji: "kaigi wa mokuyoubi desu", en: "The meeting is on Thursday.", kr: "회의는 목요일이에요." } },
    { word: "金曜日", reading: "きんようび", en: "Friday", kr: "금요일",
      ex: { ja: "金曜日[きんようび]まで はたらきます。", romaji: "kin'youbi made hatarakimasu", en: "I work until Friday.", kr: "금요일까지 일해요." } },
    { word: "土曜日", reading: "どようび", en: "Saturday", kr: "토요일",
      ex: { ja: "土曜日[どようび]は やすみです。", romaji: "doyoubi wa yasumi desu", en: "Saturday is a day off.", kr: "토요일은 휴일이에요." } },
    { word: "日曜日", reading: "にちようび", en: "Sunday", kr: "일요일",
      ex: { ja: "日曜日[にちようび]に やまへ いきます。", romaji: "nichiyoubi ni yama e ikimasu", en: "On Sunday I go to the mountains.", kr: "일요일에 산에 가요." } },
    { word: "山", reading: "やま", en: "mountain", kr: "산",
      ex: { ja: "山[やま]へ いきます。", romaji: "yama e ikimasu", en: "I am going to the mountains.", kr: "산에 가요." } },
    { word: "川", reading: "かわ", en: "river", kr: "강",
      ex: { ja: "川[かわ]へ いきました。", romaji: "kawa e ikimashita", en: "I went to the river.", kr: "강에 갔어요." } },
    { word: "田中", reading: "たなか", en: "Tanaka (family name)", kr: "다나카 (성)",
      ex: { ja: "田中[たなか]さんは せんせいです。", romaji: "tanaka san wa sensei desu", en: "Tanaka-san is a teacher.", kr: "다나카 씨는 선생님이에요." } },
    { word: "山田", reading: "やまだ", en: "Yamada (family name)", kr: "야마다 (성)",
      ex: { ja: "山田[やまだ]さんは いしゃです。", romaji: "yamada san wa isha desu", en: "Yamada-san is a doctor.", kr: "야마다 씨는 의사예요." } },
    { word: "一月", reading: "いちがつ", en: "January", kr: "일월",
      ex: { ja: "一月[いちがつ]に にほんへ いきます。", romaji: "ichigatsu ni nihon e ikimasu", en: "I go to Japan in January.", kr: "일월에 일본에 가요." } },
    { word: "四月", reading: "しがつ", en: "April", kr: "사월",
      ex: { ja: "たんじょうびは 四月[しがつ]です。", romaji: "tanjoubi wa shigatsu desu", en: "My birthday is in April.", kr: "생일은 사월이에요." } },
    { word: "九月", reading: "くがつ", en: "September", kr: "구월",
      ex: { ja: "九月[くがつ]に くにへ かえります。", romaji: "kugatsu ni kuni e kaerimasu", en: "I go back to my country in September.", kr: "구월에 고국에 돌아가요." } },
    { word: "一日", reading: "ついたち", en: "the 1st (of the month)", kr: "일일",
      ex: { ja: "一日[ついたち]は やすみです。", romaji: "tsuitachi wa yasumi desu", en: "The 1st is a day off.", kr: "일일은 휴일이에요." } },
    { word: "二十日", reading: "はつか", en: "the 20th (of the month)", kr: "이십일",
      ex: { ja: "テストは 二十日[はつか]です。", romaji: "tesuto wa hatsuka desu", en: "The test is on the 20th.", kr: "시험은 이십일이에요." } },
    { word: "学生", reading: "がくせい", en: "student", kr: "학생",
      ex: { ja: "いもうとは 学生[がくせい]です。", romaji: "imouto wa gakusei desu", en: "My younger sister is a student.", kr: "여동생은 학생이에요." } },
    { word: "先生", reading: "せんせい", en: "teacher, doctor", kr: "선생님",
      ex: { ja: "先生[せんせい]は やさしいです。", romaji: "sensei wa yasashii desu", en: "The teacher is kind.", kr: "선생님은 친절해요." } },
    { word: "会社", reading: "かいしゃ", en: "company", kr: "회사",
      ex: { ja: "会社[かいしゃ]は とうきょうに あります。", romaji: "kaisha wa toukyou ni arimasu", en: "The company is in Tokyo.", kr: "회사는 도쿄에 있어요." } },
    { word: "会社員", reading: "かいしゃいん", en: "office worker", kr: "회사원",
      ex: { ja: "かれは 会社員[かいしゃいん]です。", romaji: "kare wa kaishain desu", en: "He is an office worker.", kr: "그는 회사원이에요." } },
    { word: "医者", reading: "いしゃ", en: "doctor", kr: "의사",
      ex: { ja: "ともだちは 医者[いしゃ]です。", romaji: "tomodachi wa isha desu", en: "My friend is a doctor.", kr: "친구는 의사예요." } },
    { word: "日本", reading: "にほん", en: "Japan", kr: "일본",
      ex: { ja: "日本[にほん]から きました。", romaji: "nihon kara kimashita", en: "I came from Japan.", kr: "일본에서 왔어요." } },
    { word: "中国", reading: "ちゅうごく", en: "China", kr: "중국",
      ex: { ja: "中国[ちゅうごく]へ いきます。", romaji: "chuugoku e ikimasu", en: "I am going to China.", kr: "중국에 가요." } },
    { word: "人", reading: "ひと", en: "person", kr: "사람",
      ex: { ja: "あの 人[ひと]は だれですか。", romaji: "ano hito wa dare desu ka", en: "Who is that person?", kr: "저 사람은 누구예요?" } },
    { word: "本", reading: "ほん", en: "book", kr: "책",
      ex: { ja: "これは わたしの 本[ほん]です。", romaji: "kore wa watashi no hon desu", en: "This is my book.", kr: "이건 제 책이에요." } },
    { word: "今", reading: "いま", en: "now", kr: "지금",
      ex: { ja: "今[いま] なんじですか。", romaji: "ima nanji desu ka", en: "What time is it now?", kr: "지금 몇 시예요?" } },
    { word: "朝", reading: "あさ", en: "morning", kr: "아침",
      ex: { ja: "朝[あさ] コーヒーを のみます。", romaji: "asa ko-hi- wo nomimasu", en: "I drink coffee in the morning.", kr: "아침에 커피를 마셔요." } },
    { word: "昼", reading: "ひる", en: "noon, daytime", kr: "낮, 점심",
      ex: { ja: "昼[ひる]やすみは いちじまでです。", romaji: "hiruyasumi wa ichiji made desu", en: "Lunch break is until one.", kr: "점심시간은 한 시까지예요." } },
    { word: "晩", reading: "ばん", en: "evening, night", kr: "밤, 저녁",
      ex: { ja: "まい晩[ばん] べんきょうします。", romaji: "maiban benkyou shimasu", en: "I study every evening.", kr: "매일 밤 공부해요." } },
    { word: "何", reading: "なん", en: "what", kr: "무엇",
      ex: { ja: "これは 何[なん]ですか。", romaji: "kore wa nan desu ka", en: "What is this?", kr: "이건 뭐예요?" } },
    { word: "何時", reading: "なんじ", en: "what time", kr: "몇 시",
      ex: { ja: "何時[なんじ]に おきますか。", romaji: "nanji ni okimasu ka", en: "What time do you get up?", kr: "몇 시에 일어나요?" } },
    { word: "午前", reading: "ごぜん", en: "a.m., morning", kr: "오전",
      ex: { ja: "午前[ごぜん] くじから はたらきます。", romaji: "gozen kuji kara hatarakimasu", en: "I work from nine a.m.", kr: "오전 아홉 시부터 일해요." } },
    { word: "午後", reading: "ごご", en: "p.m., afternoon", kr: "오후",
      ex: { ja: "午後[ごご] さんじに かえります。", romaji: "gogo sanji ni kaerimasu", en: "I go home at three p.m.", kr: "오후 세 시에 돌아가요." } },
    { word: "毎日", reading: "まいにち", en: "every day", kr: "매일",
      ex: { ja: "毎日[まいにち] べんきょうします。", romaji: "mainichi benkyou shimasu", en: "I study every day.", kr: "매일 공부해요." } },
    { word: "行", reading: "い", en: "go (行く)", kr: "가다",
      ex: { ja: "あした うみへ 行[い]きます。", romaji: "ashita umi e ikimasu", en: "I will go to the sea tomorrow.", kr: "내일 바다에 가요." } },
    { word: "来", reading: "き", en: "come (来る)", kr: "오다",
      ex: { ja: "ともだちが 来[き]ました。", romaji: "tomodachi ga kimashita", en: "My friend came.", kr: "친구가 왔어요." } },
    { word: "学校", reading: "がっこう", en: "school", kr: "학교",
      ex: { ja: "学校[がっこう]は ちかいです。", romaji: "gakkou wa chikai desu", en: "The school is near.", kr: "학교는 가까워요." } },
    { word: "来週", reading: "らいしゅう", en: "next week", kr: "다음 주",
      ex: { ja: "来週[らいしゅう] テストが あります。", romaji: "raishuu tesuto ga arimasu", en: "There is a test next week.", kr: "다음 주에 시험이 있어요." } },
    { word: "去年", reading: "きょねん", en: "last year", kr: "작년",
      ex: { ja: "去年[きょねん] にほんへ いきました。", romaji: "kyonen nihon e ikimashita", en: "I went to Japan last year.", kr: "작년에 일본에 갔어요." } },
    { word: "駅", reading: "えき", en: "station", kr: "역",
      ex: { ja: "駅[えき]は あちらです。", romaji: "eki wa achira desu", en: "The station is over there.", kr: "역은 저쪽이에요." } },
    { word: "電車", reading: "でんしゃ", en: "train", kr: "전철",
      ex: { ja: "電車[でんしゃ]で いきます。", romaji: "densha de ikimasu", en: "I go by train.", kr: "전철로 가요." } },
    { word: "自転車", reading: "じてんしゃ", en: "bicycle", kr: "자전거",
      ex: { ja: "自転車[じてんしゃ]で がっこうへ いきます。", romaji: "jitensha de gakkou e ikimasu", en: "I go to school by bicycle.", kr: "자전거로 학교에 가요." } }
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
