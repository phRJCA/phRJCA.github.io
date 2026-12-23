/* Language Hell, errands in the English town. A townsperson asks for something in simple English and
   the player does it by walking: stop on a thing (or beside it) to take it, go to a person to give it. Nothing is
   marked as right; a mistake costs a few steps and gets a funny answer. Ten errands, one on offer at
   a time (a "!" over the head of the one who asks), and each leaves something behind in town. All of
   them prepare one secret: the last is a party for the player.

   Kept in the save as hero.kana.en.er = { n: errands done, on: 1 while one is accepted,
   h: things in hand, g: things delivered (places in the errand's own list) }.
   language-hell.js calls talk(), actors(), frame() and under() in the town of every course; which
   courses have errands is decided here (COURSES).
   The data and rules run without a page (tools/language-hell-errands-check.mjs). */
(function () {
  "use strict";

  // --- Things: a / many = how people say it, pic = its name in the word pictures or own drawing ----
  // [English, Japanese, Korean] everywhere below.
  const THINGS = {
    umbrella: { a: ["an umbrella", "かさ", "우산"], pic: "かさ" },
    bread: { a: ["bread", "パン", "빵"], pic: "パン" },
    milk: { a: ["milk", "牛乳", "우유"], pic: "ぎゅうにゅう" },
    jam: { a: ["jam", "ジャム", "잼"], pic: "ジャム" },
    fish: { a: ["a fish", "魚", "물고기"], pic: "さかな" },
    "white cat": { a: ["a white cat", "白いねこ", "하얀 고양이"], own: "cat-white" },
    "black cat": { a: ["a black cat", "黒いねこ", "검은 고양이"], own: "cat-black" },
    "orange cat": { a: ["an orange cat", "オレンジのねこ", "주황색 고양이"], own: "cat-orange" },
    "gray cat": { a: ["a gray cat", "灰色のねこ", "회색 고양이"], own: "cat-gray" },
    tomato: { a: ["a tomato", "トマト", "토마토"], many: ["tomatoes", "トマト", "토마토"], pic: "トマト" },
    melon: { a: ["a melon", "メロン", "멜론"], many: ["melons", "メロン", "멜론"], pic: "メロン" },
    "school key": { a: ["a key", "かぎ", "열쇠"], pic: "かぎ" },
    "front key": { a: ["a key", "かぎ", "열쇠"], pic: "かぎ" },
    "smith key": { a: ["a key", "かぎ", "열쇠"], pic: "かぎ" },
    "well key": { a: ["a key", "かぎ", "열쇠"], pic: "かぎ" },
    "chapel key": { a: ["a key", "かぎ", "열쇠"], pic: "かぎ" },
    "big red hat": { a: ["a big red hat", "大きな赤いぼうし", "큰 빨간 모자"], own: "hat-red" },
    "small red hat": { a: ["a small red hat", "小さな赤いぼうし", "작은 빨간 모자"], own: "hat-red", small: true },
    "big blue hat": { a: ["a big blue hat", "大きな青いぼうし", "큰 파란 모자"], own: "hat-blue" },
    "small blue hat": { a: ["a small blue hat", "小さな青いぼうし", "작은 파란 모자"], own: "hat-blue", small: true },
    cake: { a: ["a cake", "ケーキ", "케이크"], many: ["cakes", "ケーキ", "케이크"], pic: "ケーキ" },
    "red letter": { a: ["a red letter", "赤い手紙", "빨간 편지"], own: "letter-red" },
    "blue letter": { a: ["a blue letter", "青い手紙", "파란 편지"], own: "letter-blue" },
    lamp: { a: ["a lamp", "ランプ", "램프"], own: "lamp" },
    tea: { a: ["tea", "お茶", "차"], pic: "おちゃ" },
    coffee: { a: ["coffee", "コーヒー", "커피"], pic: "コーヒー" }
  };

  // What each person says to a thing that is not for them ({a}: the thing).
  const NOT_MINE = {
    smith: ["{A}? I can't hit that with a hammer.", "{a}？ハンマーで たたけないな。", "{a}? 그건 망치로 못 두드려."],
    healer: ["{A}? That is not medicine.", "{a}？それは 薬じゃ ありません。", "{a}? 그건 약이 아니에요."],
    inn: ["{A}? No, thank you. My inn is full.", "{a}？けっこうです。宿は もう いっぱい。", "{a}? 괜찮아요. 여관이 꽉 찼어요."],
    chronicler: ["{A}? My book says no.", "{a}？わしの本には「いらない」と ある。", "{a}? 내 책에는 '아니요'라고 쓰여 있네."],
    herbalist: ["{A}? Not in my soup!", "{a}？スープには 入れないよ！", "{a}? 내 수프에는 안 넣어!"],
    scribe: ["{A}? Good English. Wrong person.", "{a}？英語は上手。でも 人ちがい。", "{a}? 영어는 훌륭해요. 사람이 틀렸네요."],
    jester: ["{A}? For me? No? You are funnier than me!", "{a}？ぼくに？ちがう？ぼくより おもしろい人だ！", "{a}? 나한테? 아니야? 너 나보다 웃긴다!"]
  };

  /* The errands. from: who asks; ask: the request. hold: put straight into the hands; things:
     [thing, x, y] on the ground. max: how many can be carried.
     The goal: to (a person) or spots (places on the ground: the one with ok), with want { thing: how
     many }; or each { thing: person }. no: answers to a wrong thing (or spot); few / many: to a wrong
     number. done: what is said at the end, by whom; fx: what happens with that line. next: who asks next,
     said by the last speaker and again when the slip is tapped. */
  const ERRANDS = [
    {
      id: "umbrella", from: "chronicler", hold: ["umbrella"], to: "healer", want: { umbrella: 1 },
      ask: ["My book says: rain! Please take this umbrella to the healer.", "わしの本に「雨」と ある！この かさを 治療師に 持っていって おくれ。", "내 책에 '비'라고 쓰여 있네! 이 우산을 치유사에게 가져다주게."],
      done: [
        ["healer", ["An umbrella? But it is not raining.", "かさ？でも 雨は ふっていませんよ。", "우산이요? 그런데 비가 안 오는데요."]],
        ["healer", ["Oh. Now it is. Only on me. Thank you!", "あら。ふってきました。私にだけ。ありがとう！", "어머. 이제 오네요. 저한테만요. 고마워요!"], "rain"]
      ],
      next: ["The smith is hungry, and very loud.", "鍛冶師が おなかを すかせています。とても うるさいです。", "대장장이가 배고파해요. 아주 시끄러워요."]
    },
    {
      id: "bread", from: "smith", to: "smith", want: { bread: 1 }, max: 1,
      things: [["bread", 30, 25], ["milk", 19, 27], ["jam", 14, 19], ["fish", 16, 27]],
      ask: ["I am so hungry! Please bring me some bread.", "はらが へった！パンを 持ってきて くれ。", "너무 배고파! 빵 좀 가져다줘."],
      no: {
        milk: ["Milk? I am not a baby. I want something to eat!", "牛乳？赤んぼうじゃ ないぞ。食べるものが ほしい！", "우유? 난 아기가 아니야. 먹을 게 필요해!"],
        jam: ["Jam on what? On my hand?", "ジャムを 何に ぬるんだ？手にか？", "잼을 어디에 발라? 내 손에?"],
        fish: ["The fish is looking at me. Take it away!", "魚が こっちを 見てる。あっちへ やってくれ！", "물고기가 날 쳐다봐. 치워 줘!"]
      },
      done: [
        ["smith", ["Bread! ... CLANG! It is as hard as iron!", "パンだ！…カーン！鉄みたいに かたい！", "빵이다! … 깡! 쇠처럼 딱딱해!"], "clang"],
        ["smith", ["This is not food. This is a sword!", "これは 食べものじゃない。剣だ！", "이건 음식이 아니야. 검이야!"], "sword"]
      ],
      next: ["The scribe is looking for a cat. Good luck!", "書記が ねこを さがしてるぞ。がんばれよ！", "서기가 고양이를 찾고 있어. 행운을 빌어!"]
    },
    {
      id: "cat", from: "scribe", to: "scribe", want: { "white cat": 1 }, max: 1,
      things: [["white cat", 29, 19], ["black cat", 18, 27], ["orange cat", 14, 22], ["gray cat", 15, 19]],
      ask: ["My cat is late for school. She is white. Please bring her here.", "うちの ねこが 学校に ちこくです。白い ねこです。つれてきて ください。", "제 고양이가 학교에 지각이에요. 하얀 고양이예요. 데려와 주세요."],
      no: {
        "black cat": ["That cat is black. It is a good cat, but not my cat.", "その ねこは 黒です。いい ねこですが、うちの ねこじゃ ありません。", "그 고양이는 검은색이에요. 좋은 고양이지만 제 고양이는 아니에요."],
        "orange cat": ["Orange? Did you find my cat, or a pumpkin?", "オレンジ？ねこですか、それとも かぼちゃですか？", "주황색? 고양이예요, 호박이에요?"],
        "gray cat": ["Gray is not white. Please wash your eyes, not the cat.", "灰色は 白じゃ ありません。ねこじゃなくて 目を あらって ください。", "회색은 하얀색이 아니에요. 고양이 말고 눈을 씻으세요."]
      },
      done: [
        ["scribe", ["There you are! Why are you on a head?", "いましたね！どうして 頭の上に いるの？", "여기 있었구나! 왜 머리 위에 있니?"], "cat"],
        ["scribe", ["Sit down, please. Today we learn 'meow'.", "すわって ください。今日は「ニャー」を 勉強します。", "앉으세요. 오늘은 '야옹'을 배워요."]]
      ],
      next: ["The herbalist is cooking. Be careful.", "薬草師が 料理を しています。気をつけて。", "약초상이 요리를 하고 있어요. 조심하세요."]
    },
    {
      id: "soup", from: "herbalist", to: "herbalist", want: { tomato: 3 }, max: 7,
      things: [["tomato", 14, 21], ["tomato", 17, 27], ["tomato", 20, 27], ["tomato", 22, 27], ["tomato", 15, 19], ["melon", 19, 28], ["melon", 23, 28]],
      ask: ["I am making red soup. Please bring me three tomatoes. Only three!", "赤い スープを 作ってるの。トマトを 3つ 持ってきて。3つだけよ！", "빨간 수프를 만들고 있어. 토마토를 세 개 가져다줘. 딱 세 개만!"],
      no: { melon: ["A melon? Then it is a bath, not a soup!", "メロン？それじゃ スープじゃなくて おふろだよ！", "멜론? 그럼 수프가 아니라 목욕탕이잖아!"] },
      few: [["That is not enough. The soup is still sad.", "足りないよ。スープが まだ さびしそう。", "모자라. 수프가 아직 슬퍼해."]],
      many: ["Too many! Now it is a salad. Start again!", "多すぎ！これじゃ サラダだよ。やりなおし！", "너무 많아! 이건 샐러드잖아. 다시!"],
      done: [
        ["herbalist", ["One, two, three. And a little salt ...", "1、2、3。それから 塩を 少し…", "하나, 둘, 셋. 그리고 소금 조금 …"]],
        ["herbalist", ["BOOM! Hmm. That was not salt.", "ドカン！うーん。塩じゃ なかった。", "펑! 음. 소금이 아니었네."], "boom"]
      ],
      next: ["The jester can't open a box. Go east!", "道化師が 箱を 開けられないって。東へ 行って！", "광대가 상자를 못 열고 있대. 동쪽으로 가 봐!"]
    },
    {
      id: "key", from: "jester", to: "jester", want: { "school key": 1 }, max: 1,
      things: [["school key", 24, 24], ["front key", 25, 28], ["smith key", 18, 16], ["well key", 21, 23], ["chapel key", 28, 21]],
      ask: ["I can't open my box! The key is behind the school.", "箱が 開かない！かぎは 学校の うしろに あるよ。", "상자가 안 열려! 열쇠는 학교 뒤에 있어."],
      no: {
        "front key": ["This key was in front of the school. My key is behind it!", "これは 学校の 前に あった かぎ。ぼくのは うしろ！", "이건 학교 앞에 있던 열쇠야. 내 건 뒤에 있어!"],
        "smith key": ["Click! ... It opened the smith's lunch box. Yum! But no.", "カチャ！…鍛冶師の おべんとう箱が 開いた。おいしそう！でも ちがう。", "찰칵! … 대장장이 도시락이 열렸네. 맛있겠다! 그런데 아니야."],
        "well key": ["This is the key to the well. Who locks a well?", "これは 井戸の かぎ。だれが 井戸に かぎを かけるの？", "이건 우물 열쇠야. 누가 우물을 잠가?"],
        "chapel key": ["Too big! This key can open a mountain.", "大きすぎ！山でも 開けられそう。", "너무 커! 산도 열겠다."]
      },
      done: [
        ["jester", ["Click! It is open! Look, ninety-nine balloons!", "カチャ！開いた！見て、風船が 99こ！", "찰칵! 열렸다! 봐, 풍선 아흔아홉 개야!"], "balloons"],
        ["jester", ["They are for the par... for nothing! Shh!", "これは パー…なんでもない！しーっ！", "이건 파… 아무것도 아니야! 쉿!"]]
      ],
      next: ["The chronicler has a cold head.", "記録者の 頭が 寒いんだって。", "기록가 머리가 춥대."]
    },
    {
      id: "hat", from: "chronicler", to: "chronicler", want: { "big red hat": 1 }, max: 1,
      things: [["big red hat", 14, 19], ["small red hat", 29, 26], ["big blue hat", 21, 27], ["small blue hat", 30, 20]],
      ask: ["My head is cold. Please bring me a big hat. Not the blue one!", "頭が 寒い。大きい ぼうしを 持ってきて おくれ。青いのは だめじゃ！", "머리가 춥구나. 큰 모자를 가져다주게. 파란 건 말고!"],
      no: {
        "small red hat": ["Too small! This is a hat for an egg.", "小さすぎる！たまごの ぼうしじゃ。", "너무 작아! 이건 달걀 모자야."],
        "big blue hat": ["Not blue! In blue I look like a fish.", "青は だめ！青だと 魚に 見える。", "파란색은 안 돼! 파란 걸 쓰면 물고기 같아."],
        "small blue hat": ["Small and blue! Do you listen with your feet?", "小さくて 青い！足で 聞いておるのか？", "작고 파랗잖아! 발로 듣는 건가?"]
      },
      done: [
        ["chronicler", ["Big, red and warm. How do I look?", "大きくて、赤くて、あたたかい。にあうかな？", "크고 빨갛고 따뜻하군. 어떤가?"], "hat"],
        ["chronicler", ["No, don't say it. Now I am ready for tonight. Oh! Shh!", "いや、言わんでいい。これで 今夜の じゅんびが できた。おっと！しーっ！", "아니, 말하지 말게. 이제 오늘 밤 준비가 됐군. 앗! 쉿!"]]
      ],
      next: ["The innkeeper has a cake. I said nothing!", "宿屋の主人が ケーキを 持っておる。わしは 何も 言っとらん！", "여관주인이 케이크를 갖고 있네. 난 아무 말도 안 했어!"]
    },
    {
      id: "cake", from: "inn", hold: ["cake"], to: "scribe", want: { cake: 1 }, keepAway: "smith",
      ask: ["Take this cake to the scribe, please. Don't go near the smith!", "この ケーキを 書記に とどけて ください。鍛冶師の 近くは 通らないで！", "이 케이크를 서기에게 가져다주세요. 대장장이 근처로는 가지 마세요!"],
      eaten: ["Cake! Yum, yum, yum! ... Oh. Was it not for me?", "ケーキだ！もぐもぐ！…あれ。おれのじゃ なかった？", "케이크다! 냠냠냠! … 어. 내 게 아니었어?"],
      again: ["The smith ate it? Of course. Here is one more cake. Don't go near the smith!", "鍛冶師が 食べた？やっぱり。はい、もう一つ。鍛冶師の 近くは 通らないで！", "대장장이가 먹었다고요? 그럴 줄 알았어요. 여기 하나 더요. 대장장이 근처로는 가지 마세요!"],
      done: [
        ["scribe", ["A cake! Good. I will hide it under my desk.", "ケーキ！よろしい。机の 下に かくします。", "케이크! 좋아요. 제 책상 밑에 숨길게요."], "hide"],
        ["scribe", ["It is not for you. Don't ask questions!", "あなたのじゃ ありません。質問は なし！", "당신 게 아니에요. 질문은 금지!"]]
      ],
      next: ["The healer has two letters. And wet shoes.", "治療師が 手紙を 2通 持っています。くつも ぬれています。", "치유사가 편지 두 통을 갖고 있어요. 신발도 젖었고요."]
    },
    {
      id: "letters", from: "healer", hold: ["red letter", "blue letter"], each: { "red letter": "inn", "blue letter": "jester" },
      ask: ["The red letter is for the innkeeper. The blue letter is for the jester.", "赤い 手紙は 宿屋の主人に。青い 手紙は 道化師に。", "빨간 편지는 여관주인에게, 파란 편지는 광대에게 전해 주세요."],
      no: {
        "red letter": ["'Dear innkeeper, make a big dinner.' This is not my letter!", "「宿屋の主人へ。ごちそうを たくさん 作って。」これ、ぼくのじゃ ない！", "'여관주인에게. 저녁을 많이 만들어 주세요.' 이건 제 편지가 아니에요!"],
        "blue letter": ["'Dear jester, bring your balloons.' This is not my letter!", "「道化師へ。風船を 持ってきて。」これ、私のじゃ ない！", "'광대에게. 풍선을 가져오세요.' 이건 제 편지가 아니에요!"]
      },
      part: {
        "red letter": ["inn", ["'Make a big dinner.' For how many people? For everyone?!", "「ごちそうを たくさん 作って。」何人分？みんなの分？！", "'저녁을 많이 만들어 주세요.' 몇 명이요? 모두 다요?!"], "dinner"],
        "blue letter": ["jester", ["'Bring your balloons. Don't be loud.' I am never loud! HA HA HA!", "「風船を 持ってきて。うるさくしないで。」うるさくなんか ないよ！ハハハ！", "'풍선을 가져오세요. 시끄럽게 하지 마세요.' 난 절대 안 시끄러워! 하하하!"], "loud"]
      },
      done: [],
      next: ["The herbalist can't see in the dark. Poor frog!", "薬草師は 暗くて 見えないんだって。カエルが かわいそう！", "약초상이 어두워서 안 보인대요. 불쌍한 개구리!"]
    },
    {
      id: "lamp", from: "herbalist", hold: ["lamp"], want: { lamp: 1 },
      spots: [[22, 24, "mid", 1], [22, 21, "chapel"], [18, 21, "smithy"], [10, 21, "inn"], [30, 24, "road"]],
      ask: ["It is too dark! Put this lamp between the well and the school, please.", "暗すぎるよ！この ランプを 井戸と 学校の 間に おいて ちょうだい。", "너무 어두워! 이 램프를 우물과 학교 사이에 놓아 줘."],
      no: {
        chapel: ["That is next to the chapel. The healer has a cloud there. No good!", "そこは 礼拝堂の となり。治療師の 雲が あるから だめ！", "거긴 예배당 옆이잖아. 치유사 구름이 있어서 안 돼!"],
        smithy: ["In front of the smithy? The smith has a big fire. No lamp!", "鍛冶屋の 前？あそこには 大きい 火が あるよ。ランプは いらない！", "대장간 앞? 거긴 큰 불이 있잖아. 램프는 필요 없어!"],
        inn: ["At the inn? People sleep there. Lamps don't help!", "宿屋に？みんな ねてるよ。ランプは いらない！", "여관에? 거긴 다들 자. 램프는 필요 없어!"],
        road: ["On the road to the jester? The jester is bright enough!", "道化師への 道？あの人は もう じゅうぶん 明るいよ！", "광대한테 가는 길에? 걔는 이미 충분히 밝아!"]
      },
      done: [
        ["herbalist", ["Light! Now I can see the frog. Hello, frog.", "明るい！カエルが 見える。こんにちは、カエルさん。", "밝다! 이제 개구리가 보여. 안녕, 개구리야."], "light"],
        ["herbalist", ["It likes the lamp. I am sorry about your foot.", "ランプが 気に入ったみたい。足、ごめんね。", "램프가 마음에 드나 봐. 발 밟아서 미안해."], "frog"]
      ],
      next: ["The innkeeper is calling you. Hurry!", "宿屋の主人が 呼んでるよ。急いで！", "여관주인이 불러. 서둘러!"]
    },
    {
      id: "party", from: "inn", want: { cake: 2, tea: 1 }, max: 4,
      spots: [[18, 22, "table", 1]], // not beside the herbalist: an arrow towards a person talks to them
      things: [["cake", 19, 27], ["cake", 29, 25], ["cake", 14, 22], ["tea", 15, 19], ["tea", 22, 27], ["coffee", 17, 27], ["coffee", 29, 20]],
      ask: ["It is time! Put two cakes and one tea on the table next to the well. No coffee!", "時間です！井戸の となりの テーブルに ケーキ 2つと お茶 1つを おいて。コーヒーは だめ！", "시간이 됐어요! 우물 옆 탁자에 케이크 두 개와 차 한 잔을 놓아 주세요. 커피는 안 돼요!"],
      no: { coffee: ["Coffee?! Then the chronicler talks all night. Start again!", "コーヒー？！記録者が 一晩中 しゃべりますよ。やりなおし！", "커피요?! 그럼 기록가가 밤새 떠들어요. 다시요!"] },
      few: [["Not yet! Something is missing on the table.", "まだです！テーブルに 何か 足りません。", "아직이에요! 탁자에 뭔가 모자라요."]],
      many: ["Too much! The table can't stand. Start again!", "多すぎ！テーブルが つぶれます。やりなおし！", "너무 많아요! 탁자가 무너져요. 다시요!"],
      done: [
        ["inn", ["Perfect. Everybody, now! One, two, three ...", "ばっちり。みんな、今です！1、2、3…", "완벽해요. 여러분, 지금이에요! 하나, 둘, 셋 …"]],
        ["jester", ["SURPRISE!", "サプラーイズ！", "서프라이즈!"], "party"],
        ["smith", ["The cake is for you. I only ate three. I am sorry.", "ケーキは おまえのだ。おれは 3つしか 食べてない。すまん。", "케이크는 네 거야. 난 세 개밖에 안 먹었어. 미안."]],
        ["chronicler", ["You help everyone here. So this party is for you!", "おまえさんは みんなを 助けてくれた。だから、これは おまえさんの パーティーじゃ！", "자네는 모두를 도와줬지. 그래서 이 파티는 자네를 위한 거라네!"]],
        ["inn", ["You are not a guest now. You are home. Welcome!", "もう お客さんじゃ ありません。ここが あなたの 家です。おかえりなさい！", "이제 손님이 아니에요. 여기가 당신 집이에요. 환영해요!"]]
      ],
      next: null
    }
  ];
  const GOLD = 15;

  // --- Rules (no page needed) ------------------------------------------------------------------------
  function tally(list) {
    const n = {};
    list.forEach(function (k) { n[k] = (n[k] || 0) + 1; });
    return n;
  }
  // The things of an errand, in one list: what is put into the hands, or lies on the ground.
  function goods(E) { return E.hold ? E.hold.map(function (k) { return [k]; }) : E.things; }
  // How the things in hand compare with what was asked for: "ok", "thing" (with the wrong one), "few", "many".
  function compare(E, kinds) {
    const have = tally(kinds);
    const odd = Object.keys(have).filter(function (k) { return !E.want[k]; })[0];
    if (odd) return { is: "thing", thing: odd };
    const keys = Object.keys(E.want);
    if (keys.some(function (k) { return (have[k] || 0) > E.want[k]; })) return { is: "many" };
    return { is: keys.some(function (k) { return (have[k] || 0) < E.want[k]; }) ? "few" : "ok" };
  }
  // A saved record, made safe: whatever is wrong with it, the errands go on.
  function tidy(r) {
    const out = { n: 0, on: 0, h: [], g: [] };
    if (!r || typeof r !== "object") return out;
    if (Number.isInteger(r.n) && r.n >= 0) out.n = Math.min(r.n, ERRANDS.length);
    const E = ERRANDS[out.n];
    if (!E || !r.on) return out;
    out.on = 1;
    const list = goods(E);
    const good = function (a) {
      return Array.isArray(a) ? a.filter(function (i, at) { return Number.isInteger(i) && i >= 0 && i < list.length && a.indexOf(i) === at; }) : [];
    };
    out.g = E.each ? good(r.g) : [];
    out.h = good(r.h).filter(function (i) { return out.g.indexOf(i) < 0; }).slice(0, E.max || list.length);
    // Each letter delivered, but the end not reached (cannot happen in play): start it again.
    if (E.each && out.g.length >= list.length) out.g = [];
    return out;
  }

  const API = { ERRANDS: ERRANDS, THINGS: THINGS, NOT_MINE: NOT_MINE, compare: compare, tidy: tidy, goods: goods };
  window.LANGUAGE_HELL_ERRANDS = API;
  if (typeof document === "undefined") return;

  // --- Drawings --------------------------------------------------------------------------------------
  const INK = "#1a1208";
  const CATS = { white: ["#fbf6ea", "#8c826c"], black: ["#3b3844", "#15131a"], orange: ["#ea8a3a", "#8a4a16"], gray: ["#98a0ac", "#4c535f"] };
  function catArt(c) {
    const f = CATS[c][0], s = CATS[c][1];
    return '<path d="M74 82q22 2 18-24" fill="none" stroke="' + s + '" stroke-width="13" stroke-linecap="round"/><path d="M74 82q22 2 18-24" fill="none" stroke="' + f + '" stroke-width="8" stroke-linecap="round"/>' +
      '<g fill="' + f + '" stroke="' + s + '" stroke-width="3" stroke-linejoin="round"><path d="M26 92q-6-40 24-42 30 2 26 42Z"/><path d="M22 38L24 8 42 22H58L76 8 78 38Q78 62 50 62T22 38Z"/></g>' +
      '<g fill="' + (c === "black" ? "#ffd766" : INK) + '"><ellipse cx="39" cy="38" rx="4" ry="6"/><ellipse cx="61" cy="38" rx="4" ry="6"/></g><path d="M46 47h8l-4 4Z" fill="#e06a86"/>' +
      '<path d="M50 51q-4 6-9 2M50 51q4 6 9 2" fill="none" stroke="' + (c === "black" ? "#cfc6d8" : INK) + '" stroke-width="2.4" stroke-linecap="round"/>';
  }
  function hatArt(f, d) {
    return '<path d="M22 66Q18 16 50 14Q82 16 78 66Z" fill="' + f + '" stroke="' + d + '" stroke-width="3"/><ellipse cx="50" cy="68" rx="46" ry="15" fill="' + f + '" stroke="' + d + '" stroke-width="3"/>' +
      '<path d="M22 62Q50 76 78 62L77 50Q50 63 23 50Z" fill="#f3dfae"/><path d="M34 26q6-7 14-7" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>';
  }
  function letterArt(f, d) {
    return '<g stroke="' + d + '" stroke-width="3" stroke-linejoin="round"><rect x="6" y="22" width="88" height="58" rx="5" fill="' + f + '"/><path d="M8 25L50 58 92 25" fill="none"/></g><circle cx="50" cy="56" r="10" fill="#f7e6b8" stroke="' + d + '" stroke-width="2.5"/><path d="M50 61l-5-5a3 3 0 015-3 3 3 0 015 3Z" fill="#c23a44"/>';
  }
  function lampArt(lit) {
    return (lit ? '<circle cx="50" cy="52" r="46" fill="#ffd766" fill-opacity=".28"/>' : "") + '<path d="M34 22Q50 0 66 22" fill="none" stroke="#5d6780" stroke-width="5"/><path d="M26 34L50 16 74 34Z" fill="#5d6780" stroke="#2c3344" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="30" y="34" width="40" height="42" fill="' + (lit ? "#fff0b0" : "#b9c7d6") + '" stroke="#2c3344" stroke-width="4"/><path d="M50 70q-12-10 0-28 12 18 0 28Z" fill="' + (lit ? "#f08a24" : "#8a93a0") + '"/><rect x="24" y="76" width="52" height="12" rx="3" fill="#5d6780" stroke="#2c3344" stroke-width="3"/>';
  }
  const ART = {
    "cat-white": catArt("white"), "cat-black": catArt("black"), "cat-orange": catArt("orange"), "cat-gray": catArt("gray"),
    "hat-red": hatArt("#cf3f3c", "#6e1c1f"), "hat-blue": hatArt("#3d80c4", "#1c4470"),
    "letter-red": letterArt("#e0574f", "#7c1f22"), "letter-blue": letterArt("#5b9ad8", "#1f4a78"),
    lamp: lampArt(false), "lamp-lit": lampArt(true),
    sword: '<ellipse cx="50" cy="90" rx="30" ry="8" fill="#5d6780"/><path d="M24 88Q28 66 50 66T76 88Z" fill="#8a93a0" stroke="#4c535f" stroke-width="3"/><path d="M42 72V20Q42 4 50 4T58 20V72Z" fill="#d9964a" stroke="#7a4a1c" stroke-width="3"/><path d="M45 20l10 7M45 34l10 7M45 48l10 7" stroke="#7a4a1c" stroke-width="3" stroke-linecap="round"/>',
    frog: '<g stroke="#2c6a2c" stroke-width="3"><ellipse cx="22" cy="76" rx="16" ry="10" fill="#5aa448"/><ellipse cx="78" cy="76" rx="16" ry="10" fill="#5aa448"/><ellipse cx="50" cy="62" rx="32" ry="25" fill="#6fbf58"/><circle cx="32" cy="36" r="12" fill="#6fbf58"/><circle cx="68" cy="36" r="12" fill="#6fbf58"/></g><circle cx="32" cy="35" r="6" fill="#1a1208"/><circle cx="68" cy="35" r="6" fill="#1a1208"/><path d="M32 62q18 14 36 0" fill="none" stroke="#2c6a2c" stroke-width="4" stroke-linecap="round"/><path d="M12 88l14-6M88 88l-14-6" stroke="#fffdf6" stroke-width="6" stroke-linecap="round"/>',
    balloons: '<g fill="none" stroke="#e8dcc0" stroke-width="1.6"><path d="M28 40Q40 70 50 98M52 30Q54 70 50 98M76 42Q62 70 50 98"/></g><g stroke="#1a1208" stroke-opacity=".35" stroke-width="2"><ellipse cx="28" cy="26" rx="15" ry="18" fill="#d4483a"/><ellipse cx="76" cy="28" rx="15" ry="18" fill="#3d80c4"/><ellipse cx="52" cy="17" rx="15" ry="17" fill="#f7cf4f"/></g><g fill="#fff" fill-opacity=".6"><ellipse cx="23" cy="19" rx="3" ry="5"/><ellipse cx="71" cy="21" rx="3" ry="5"/><ellipse cx="47" cy="10" rx="3" ry="5"/></g>',
    hidden: '<path d="M14 82Q12 34 50 34T86 82Z" fill="#f3e6d2" stroke="#8c826c" stroke-width="3"/><path d="M30 80q2-24 8-34M52 80V44M72 80q-2-24-8-34" fill="none" stroke="#d2bf9f" stroke-width="3"/><path d="M8 82h84l-6 10H14Z" fill="#c08a52" stroke="#6b4423" stroke-width="3"/>',
    table: '<path d="M16 66v28M84 66v28" stroke="#6b4423" stroke-width="8"/><ellipse cx="50" cy="62" rx="46" ry="17" fill="#f3e6d2" stroke="#8c826c" stroke-width="3"/><path d="M4 62Q10 84 22 78T50 84 78 78 96 62" fill="#f3e6d2" stroke="#8c826c" stroke-width="3"/>',
    cone: '<path d="M50 6L78 86Q50 98 22 86Z" fill="#e0574f" stroke="#7c1f22" stroke-width="3"/><path d="M42 30l16 8M35 50l28 13M28 70l40 18" stroke="#f7cf4f" stroke-width="7"/><circle cx="50" cy="8" r="8" fill="#fffdf6"/>',
    parasol: '<path d="M50 40V92" stroke="#6b4423" stroke-width="5"/><path d="M4 52Q8 10 50 10T96 52Q85 42 73 52 61 42 50 52 39 42 27 52 15 42 4 52Z" fill="#3d80c4" stroke="#1c4470" stroke-width="3"/>',
    cloud: '<path d="M18 74a18 18 0 01-1-36 24 24 0 0145-9 19 19 0 0121 45Z" fill="#b9c3d8" stroke="#7d88a4" stroke-width="3"/><path d="M26 46q6-14 20-14" fill="none" stroke="#eef2fa" stroke-width="6" stroke-linecap="round"/>'
  };
  const EXTRA = { pot: "なべ" };
  function svgOf(name) { // an own drawing or a thing's picture, as <svg> text
    const T = THINGS[name];
    const own = ART[T ? T.own : name];
    if (own) return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">' + own + "</svg>";
    const P = window.LANGUAGE_HELL_WORD_PICS;
    const pic = P && P.get(T ? T.pic : EXTRA[name], "en", { quiet: true });
    return pic ? pic.svg.replace(' width="100%" height="100%"', "") : "";
  }
  const pics = {};
  function picture(name) {
    if (pics[name]) return pics[name];
    const im = new Image(128, 128);
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgOf(name).replace("<svg ", '<svg width="128" height="128" '));
    pics[name] = im;
    return im;
  }

  // --- State ----------------------------------------------------------------------------------------
  let H = null;     // the game: see language-hell.js errands()
  let els = null;
  let card = null;  // { who, lines, i, from: [x, y], mean, picks, offer, end }
  let rest = "";    // the tile the hero last stood still on
  let stood = 0;    // how long they stand on this one (s)
  let sparks = [];  // small things in the air
  let shows = {};   // effect -> when it started (s)
  let floats = [];  // words rising over the hero
  let lastT = 0;
  let mem = { hero: null, r: null };

  // Which courses have errands: only the English one so far. The game's hook asks in every course and
  // gets silence here; nothing is built, saved or drawn then.
  const COURSES = { en: true };
  let picsAt = -1e9; // drawings last asked for (ms)
  function off() {
    if (!H || !COURSES[H.course()] || H.busy()) return true;
    if (window.LANGUAGE_HELL_WORD_PICS) return false;
    if (performance.now() - picsAt > 30000) {
      picsAt = performance.now();
      window.LANGUAGE_HELL_LATE.load("errands-pics").catch(function () { /* asked for again */ });
    }
    return true;
  }

  function rec() {
    const h = H.hero();
    if (mem.hero === h && mem.r === (h.kana && h.kana.en && h.kana.en.er)) return mem.r;
    // In the schools' own shape: a record without p they would start anew, and the errands with it.
    if (!h.kana || typeof h.kana !== "object" || !h.kana.p || typeof h.kana.p !== "object") h.kana = { v: 1, u: 0, p: {} };
    if (!h.kana.en || typeof h.kana.en !== "object") h.kana.en = {};
    h.kana.en.er = tidy(h.kana.en.er);
    mem = { hero: h, r: h.kana.en.er };
    card = null;
    party(false);
    shows = {};
    sparks = [];
    floats = [];
    rest = h.x + "," + h.y;
    paint();
    return mem.r;
  }
  function now() { return H.still() ? 1e6 : performance.now() / 1000; }
  function cur() { return ERRANDS[rec().n] || null; }
  function active() { return rec().on ? cur() : null; }
  function kinds() { const l = goods(cur()); return rec().h.map(function (i) { return l[i][0]; }); }
  function npc(id) { return H.level().npcs.filter(function (n) { return n.id === id; })[0]; }
  function far(a, x, y) { return Math.max(Math.abs(a.x - x), Math.abs(a.y - y)); }
  function text(l) { return l[{ jp: 1, kr: 2 }[H.lang()] || 0]; }
  function big(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function fill(line, kind, n) {
    const T = THINGS[kind];
    const a = n > 1 && T.many ? T.many : T.a;
    return line.map(function (s, i) { return s.replace("{A}", big(a[i])).replace("{a}", a[i]); });
  }

  // --- What happens ---------------------------------------------------------------------------------
  function say(who, lines, more) {
    const h = H.hero();
    card = Object.assign({ who: who, lines: lines, i: 0, from: [h.x, h.y], mean: false }, more || {});
    play(lines[0]);
    paint();
  }
  // A line is [who, words, fx].
  function play(line) { if (card) card.shown = performance.now(); if (line && line[2] && !line.done) { line.done = true; effect(line[2]); } }
  function one(who, words, more) { say(who, [[who, words]], more); }
  function nextLine() {
    if (!card) return;
    if (card.offer) return accept();
    if (card.i < card.lines.length - 1) {
      card.i += 1;
      card.mean = false;
      play(card.lines[card.i]);
      paint();
    } else close();
  }
  function close() {
    const c = card;
    if (!c) return;
    card = null;
    c.lines.forEach(play); // walked off early: what was to happen happens
    if (c.end) party(false);
    paint();
  }
  function accept() {
    const r = rec();
    r.on = 1;
    r.g = [];
    r.h = cur().hold ? cur().hold.map(function (k, i) { return i; }) : [];
    rest = H.hero().x + "," + H.hero().y;
    H.save();
    H.sfx(r.h.length ? "item" : "talkOpen");
    card = null;
    paint();
  }
  function finish(lines) {
    const r = rec();
    const E = cur();
    const last = lines[lines.length - 1][0];
    r.n += 1;
    r.on = 0;
    r.h = [];
    r.g = [];
    H.pay(GOLD);
    H.save();
    // Copies, so that an effect's mark is not kept in the data.
    say(lines[0][0], lines.map(function (l) { return l.slice(); }).concat(E.next ? [[last, E.next]] : []), { end: true });
    H.sfx("kill");
  }
  function give(n) {
    const r = rec();
    const E = cur();
    const k = kinds();
    if (E.each) {
      if (r.h.length > 1) {
        one(n.id, ["For me? Which one?", "わたしに？どっち？", "저한테요? 어느 거요?"], { picks: r.h.slice() });
        return;
      }
      hand(n, r.h[0]);
      return;
    }
    if (n.id !== E.to) {
      if (n.id === E.keepAway) return eat();
      wrong(n.id, fill(NOT_MINE[n.id], k[0], tally(k)[k[0]]));
      return;
    }
    const c = compare(E, k);
    if (c.is === "ok") finish(E.done);
    else refuse(E, n.id, c);
  }
  function hand(n, i) {
    const r = rec();
    const E = cur();
    const k = goods(E)[i][0];
    if (E.each[k] !== n.id) {
      const other = Object.keys(E.each).some(function (q) { return E.each[q] === n.id; });
      wrong(n.id, other ? E.no[k] : fill(NOT_MINE[n.id], k, 1));
      return;
    }
    r.h = r.h.filter(function (q) { return q !== i; });
    r.g.push(i);
    if (r.g.length === goods(E).length) return finish([E.part[k]]);
    H.save();
    H.sfx("item");
    say(n.id, [E.part[k].slice()]);
  }
  function refuse(E, who, c) {
    if (c.is === "many" || (c.is === "thing" && (E.max || 1) > 1)) {
      rec().h = []; // all of it goes back to where it was
      H.save();
    }
    wrong(who, c.is === "thing" ? E.no[c.thing] : c.is === "many" ? E.many : E.few[0]);
  }
  function wrong(who, words) {
    shows.no = now();
    shows.noWho = who;
    H.sfx("evade");
    one(who, words);
  }
  function eat() {
    rec().h = [];
    H.save();
    H.sfx("potion");
    const s = npc("smith");
    burst(s.x, s.y, 10, ["#fbe3b0", "#ea8fa9", "#fffdf6"]);
    H.stop();
    one("smith", cur().eaten);
  }
  function put(spot) {
    const E = cur();
    if (!spot[3]) return wrong(E.from, E.no[spot[2]]);
    const c = compare(E, kinds());
    if (c.is === "ok") finish(E.done);
    else refuse(E, E.from, c);
  }
  // The hero stands still on a new tile: take the thing there, or put down what is in hand.
  function stopped(h) {
    const E = active();
    if (!E) return;
    const r = rec();
    // Which of some things or places the hero stopped at: the one stood on, or the only one right beside
    // (arrow keys easily stop a step off).
    const which = function (list, x) { // x: places, else things not in hand
      const by = function (d) {
        return list.map(function (q, i) { return i; }).filter(function (i) {
          return (x || r.h.indexOf(i) < 0) && Math.abs(list[i][x ? 0 : 1] - h.x) + Math.abs(list[i][x ? 1 : 2] - h.y) === d;
        });
      };
      // A ring on the road is only meant when it is stood on; a table is used from beside it.
      const near = by(1).filter(function (i) { return !x || list[i][2] === "table"; });
      return by(0).concat(near.length === 1 ? near : [])[0];
    };
    const spot = E.spots && r.h.length ? which(E.spots, true) : undefined;
    if (E.things) {
      const at = which(E.things);
      if (at !== undefined && spot === undefined) {
        r.h.push(at);
        while (r.h.length > (E.max || 1)) r.h.shift(); // hands full: the oldest goes back to its place
        floats.push({ s: THINGS[E.things[at][0]].a[0], t: now() });
        shows.took = now();
        H.sfx("item");
        H.save();
        paint();
        return;
      }
    }
    if (spot !== undefined) put(E.spots[spot]);
  }
  function repeat() {
    const E = active();
    if (E) { one(E.from, E.ask); return; }
    const last = ERRANDS[rec().n - 1];
    if (last && last.next) one(last.each ? "healer" : last.done[last.done.length - 1][0], last.next);
  }
  let talked = -1e9; // when somebody was last talked to (ms)
  // A person was clicked or walked up to. True: the errand answers; false: their usual business.
  function talk(n) {
    if (off() || !H.town()) return false;
    const E = cur();
    if (!E || !NOT_MINE[n.id]) return false;
    // An arrow held towards somebody talks to them again every frame: that is one talk, not many.
    const again = performance.now() - talked > 400;
    talked = performance.now();
    if (card && card.lines[card.i][0] === n.id) {
      // Not by a double tap or a held arrow: it would skip a line nobody has read.
      if (again && !card.picks && !card.offer && performance.now() - card.shown > 700) nextLine();
      return true;
    }
    const r = rec();
    if (!r.on) {
      if (n.id !== E.from) return false;
      H.sfx("talkOpen");
      one(n.id, E.ask, { offer: true });
      return true;
    }
    if (n.id === E.from && E.hold && !r.h.length && !r.g.length) {
      r.h = E.hold.map(function (k, i) { return i; });
      H.save();
      H.sfx("item");
      one(n.id, E.again || E.ask);
      return true;
    }
    if (r.h.length && !(n.id === E.from && E.to !== E.from)) {
      give(n);
      return true;
    }
    if (n.id !== E.from) return false;
    one(n.id, E.ask);
    return true;
  }

  // --- Effects --------------------------------------------------------------------------------------
  function burst(x, y, n, cols, up) {
    if (H.still()) return;
    for (let i = 0; i < n; i += 1) {
      const a = Math.random() * 6.28;
      const v = 20 + Math.random() * 50;
      sparks.push({ x: x, y: y, dx: 0, dy: -14, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - (up || 55), c: cols[i % cols.length], t: 0, life: 0.8 + Math.random() * 0.9, r: 1.4 + Math.random() * 1.8 });
    }
  }
  const PARTY = ["#d4483a", "#f7cf4f", "#3d80c4", "#5aa448", "#ea8fa9", "#fffdf6"];
  // For the surprise everyone stands round the table; when it is told, they go back to their places.
  const GUESTS = { inn: [17, 21], smith: [19, 21], healer: [16, 22], scribe: [18, 24], jester: [19, 24] };
  let homes = null;
  function party(on) {
    if (on === !!homes) return;
    const all = H.level().npcs;
    if (on) homes = { npcs: all.slice(), at: all.map(function (n) { return [n.x, n.y]; }) };
    else homes.npcs.forEach(function (n, i) { n.x = homes.at[i][0]; n.y = homes.at[i][1]; });
    if (on) all.forEach(function (n) { const g = GUESTS[n.id]; if (g) { n.x = g[0]; n.y = g[1]; } });
    else homes = null;
  }
  function effect(id) {
    shows[id] = now();
    const at = { clang: "smith", boom: "herbalist", balloons: "jester", loud: "jester", hat: "chronicler", dinner: "inn", cat: "scribe", hide: "scribe" }[id];
    const n = at && npc(at);
    if (id === "clang") { burst(n.x, n.y, 16, ["#ffd766", "#fff6d8", "#ff9a3c"]); H.shake(); H.sfx("crit"); }
    if (id === "boom") { burst(n.x, n.y, 40, ["#ff8fc0", "#ffc2dd", "#e0578e", "#fff0f6"], 80); H.shake(); H.sfx("barrel"); }
    if (id === "balloons" || id === "loud") { burst(n.x, n.y, 18, PARTY, 90); H.sfx("chest"); }
    if (id === "rain") H.sfx("potion");
    if (id === "light") { burst(22, 24, 12, ["#ffe58a", "#fff6d8"]); H.sfx("shrine"); }
    if (id === "frog") H.sfx("evade");
    if (id === "party" && card) party(true);
    if (id === "party") {
      H.level().npcs.forEach(function (q) { burst(q.x, q.y, 14, PARTY, 100); });
      burst(18, 22, 40, PARTY, 120);
      burst(H.hero().x, H.hero().y, 30, PARTY, 110);
      H.sfx("level");
    }
  }
  function since(id) { return shows[id] === undefined || H.still() ? 1e9 : now() - shows[id]; }
  // What an errand left in town is there once it is done, from the moment it is told on.
  function left(id, fx) {
    const at = ERRANDS.findIndex(function (E) { return E.id === id; });
    const r = rec();
    if (r.n <= at) return id === "letters" && r.on && r.n === at && fx === "dinner" && r.g.indexOf(0) >= 0;
    return !(card && card.end && r.n === at + 1 && card.lines.some(function (l) { return l[2] === fx && !l.done; }));
  }

  // --- On the canvas --------------------------------------------------------------------------------
  function draw(name, x, y, size) {
    const im = picture(name);
    if (im.complete && im.naturalWidth) H.ctx.drawImage(im, x - size / 2, y - size, size, size);
  }
  function shade(x, y, w) {
    const c = H.ctx;
    c.fillStyle = "rgba(0,0,0,0.32)";
    c.beginPath();
    c.ellipse(x, y, w, w * 0.4, 0, 0, 7);
    c.fill();
  }
  function sizeOf(k) { return THINGS[k].small ? 15 : k.indexOf("cat") > 0 ? 25 : 23; }
  function hop(i) { return H.still() ? 0 : Math.max(0, Math.sin(now() * 2.4 + i * 1.7)) * 2.4; }
  function thingAt(k, x, y, i) {
    const s = H.at(x, y);
    shade(s.x, s.y + 18, sizeOf(k) * 0.36);
    draw(k, s.x, s.y + 19 - hop(i), sizeOf(k));
  }
  function deco(add, id, fx, name, x, y, size, lift) {
    if (!left(id, fx)) return;
    add(x + y, 2, function () {
      const s = H.at(x, y);
      const t = since(fx);
      const pop = t < 0.35 ? 0.3 + t * 2 : 1;
      shade(s.x, s.y + 18, size * 0.36);
      draw(name, s.x, s.y + 19 - (lift || 0), size * pop);
    }, x, y);
  }
  // What stands on the ground, sorted in with the townspeople by the game.
  function actors(add) {
    if (off()) return;
    const r = rec();
    const E = active();
    if (E && E.things) {
      E.things.forEach(function (t, i) {
        if (r.h.indexOf(i) < 0) add(t[1] + t[2], 2, function () { thingAt(t[0], t[1], t[2], i); }, t[1], t[2]);
      });
    }
    if (E && E.spots) {
      E.spots.forEach(function (q) {
        add(q[0] + q[1] - 0.5, 1, function () {
          const s = H.at(q[0], q[1]);
          if (q[2] === "table") {
            shade(s.x, s.y + 18, 15);
            draw("table", s.x, s.y + 21, 38);
            return;
          }
          const c = H.ctx;
          c.save();
          c.strokeStyle = "rgba(255,229,138,0.9)";
          c.lineWidth = 1.8;
          c.setLineDash([5, 4]);
          c.lineDashOffset = H.still() ? 0 : -now() * 6;
          c.beginPath();
          c.ellipse(s.x, s.y + 16, 17, 8.5, 0, 0, 7);
          c.stroke();
          c.restore();
        }, q[0], q[1]);
      });
    }
    deco(add, "bread", "sword", "sword", 18, 20, 30);
    deco(add, "cat", "cat", "white cat", 28, 26, 23);
    deco(add, "key", "balloons", "balloons", 36, 22, 40, since("balloons") < 2 ? 0 : (H.still() ? 0 : Math.sin(now() * 1.3) * 1.5));
    deco(add, "cake", "hide", "hidden", 28, 25, 22);
    deco(add, "lamp", "light", "lamp-lit", 22, 24, 27);
    if (left("letters", "dinner")) deco(add, "letters", "dinner", "pot", 10, 19, 26);
    if (left("lamp", "frog")) {
      add(47, 3, function () {
        const s = H.at(23, 24);
        const t = since("frog");
        const hop = H.still() ? 0 : t < 1.2 ? Math.abs(Math.sin(t * 7.8)) * 12 : Math.max(0, Math.sin(now() * 0.7) - 0.96) * 200;
        shade(s.x - 8, s.y + 18, 7);
        draw("frog", s.x - 8, s.y + 19 - hop, 16);
      }, 23, 24);
    }
    if (r.n >= ERRANDS.length) {
      add(40, 2, function () {
        const s = H.at(18, 22);
        shade(s.x, s.y + 18, 15);
        draw("table", s.x, s.y + 21, 38);
        draw("cake", s.x - 9, s.y + 5, 17);
        draw("cake", s.x + 9, s.y + 5, 17);
        draw("tea", s.x, s.y + 8, 12);
      }, 18, 22);
    }
    // A hat for the chronicler, party hats for the player and, while it lasts, for all.
    const wear = function (n, dx, dy) {
      add(n.x + n.y, 6.5, function () {
        const s = H.at(n.x, n.y);
        draw("cone", s.x + (dx || 0), s.y - 1 + (dy || 0), 15);
      }, n.x, n.y);
    };
    if (left("hat", "hat")) add(43, 6.4, function () { const s = H.at(20, 23); draw("hat-red", s.x, s.y + 2, 21); }, 20, 23);
    if (left("party", "party")) H.level().npcs.forEach(function (n) { if (n.id !== "chronicler" && n.id !== "healer") wear(n); });
    if (left("party", "party")) wear({ x: H.hero().px, y: H.hero().py });
  }
  // Over the evening light and the names: the "!", the healer's own cloud, sparks, words.
  function air(dt) {
    const c = H.ctx;
    const t = now();
    const r = rec();
    const E = cur();
    const act = active();
    const h = H.hero();
    // Things once more over the evening light, so that red stays red and blue blue (the words may ask
    // for it). One behind a house shows through it faintly: looking there pays.
    if (act && act.things) {
      act.things.forEach(function (q, i) {
        if (r.h.indexOf(i) >= 0 || far(h, q[1], q[2]) < 2) return;
        c.globalAlpha = H.hidden(q[1], q[2]) ? 0.5 : 0.65;
        const s = H.at(q[1], q[2]);
        draw(q[0], s.x, s.y + 19 - hop(i), sizeOf(q[0]));
      });
      c.globalAlpha = 1;
    }
    // In the hands: over the head, a cat most of all.
    if (act && r.h.length) {
      const s = H.at(h.px, h.py);
      const k = kinds();
      const pop = since("took") < 0.18 ? 0.4 + since("took") * 3.3 : 1;
      const step = h.moving && !H.still() ? Math.abs(Math.sin(t * 11)) * 1.8 : 0;
      const w = k.length > 3 ? 46 / k.length : 19;
      k.forEach(function (q, i) { draw(q, s.x + (i - (k.length - 1) / 2) * w, s.y - 6 - step, sizeOf(q) * 0.92 * pop); });
    }
    if (left("umbrella", "rain")) {
      const n = npc("healer");
      const s = H.at(n.x, n.y);
      const come = Math.min(1, since("rain") / 1.2);
      const x = s.x + (1 - come) * 90 + (H.still() ? 0 : Math.sin(t * 0.6) * 2);
      if (come === 1) {
        c.strokeStyle = "rgba(150,200,240,0.85)";
        c.lineWidth = 1.2;
        c.beginPath();
        for (let i = 0; i < 9; i += 1) {
          const f = ((H.still() ? i * 0.13 : t * 1.5) + i * 0.37) % 1;
          const dx = (i - 4) * 5;
          const y = s.y - 40 + f * (Math.abs(dx) < 13 ? 24 : 56);
          c.moveTo(x + dx, y);
          c.lineTo(x + dx - 1, y + 5);
        }
        c.stroke();
      }
      draw("cloud", x, s.y - 28, 46);
      if (come > 0.7) draw("parasol", s.x + 11, s.y + 11, 30);
    }
    if (left("soup", "boom")) {
      const s = H.at(17.6, 23.3);
      for (let i = 0; i < 4; i += 1) {
        const f = H.still() ? i / 4 : (t * 0.35 + i / 4) % 1;
        c.globalAlpha = 0.85 * (1 - f);
        c.fillStyle = "#ff8fc0";
        c.beginPath();
        c.arc(s.x + Math.sin(i * 2.1 + f * 5) * 6, s.y - 2 - f * 34, 2 + f * 3, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    if (left("lamp", "light")) {
      const s = H.at(22, 24);
      const g = c.createRadialGradient(s.x, s.y + 6, 2, s.x, s.y + 6, 80);
      g.addColorStop(0, "rgba(255,206,110,0.42)");
      g.addColorStop(1, "rgba(255,170,70,0)");
      c.save();
      c.globalCompositeOperation = "lighter";
      c.fillStyle = g;
      c.fillRect(s.x - 80, s.y - 74, 160, 160);
      c.restore();
    }
    if (since("no") < 0.7 && !H.still()) {
      const n = npc(shows.noWho);
      const s = H.at(n.x, n.y);
      c.strokeStyle = "#ffb3a0";
      c.lineWidth = 2;
      c.beginPath();
      [-1, 1].forEach(function (d) { for (let i = 0; i < 2; i += 1) { c.moveTo(s.x + d * 11, s.y - 2 + i * 6); c.lineTo(s.x + d * (15 + 4 * Math.sin(since("no") * 20)), s.y - 5 + i * 9); } });
      c.stroke();
    }
    if (E && !r.on && !card) {
      const n = npc(E.from);
      const s = H.at(n.x, n.y);
      const y = s.y - (far(H.hero(), n.x, n.y) <= 2 ? 53 : 36) - (E.from === "healer" ? 40 : 0) - (H.still() ? 0 : Math.abs(Math.sin(t * 2.6)) * 3);
      c.fillStyle = "#fffaf0";
      c.strokeStyle = "#2a1a10";
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(s.x, y - 11, 9, 1.95, 1.19 + 6.283);
      c.lineTo(s.x, y + 3);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "#c2412d";
      c.fillRect(s.x - 1.5, y - 17, 3, 8);
      c.fillRect(s.x - 1.5, y - 7.5, 3, 3);
    }
    sparks = sparks.filter(function (p) {
      p.t += dt;
      p.vy += 130 * dt;
      p.dx += p.vx * dt;
      p.dy = Math.min(20, p.dy + p.vy * dt);
      if (p.t > p.life) return false;
      const s = H.at(p.x, p.y);
      c.globalAlpha = Math.min(1, (p.life - p.t) * 3);
      c.fillStyle = p.c;
      c.fillRect(s.x + p.dx - p.r, s.y + p.dy - p.r, p.r * 2, p.r * 2);
      return true;
    });
    c.globalAlpha = 1;
    floats = floats.filter(function (f) {
      const a = H.still() ? 0 : t - f.t;
      if (a > 1.5 || (H.still() && card)) return false;
      const s = H.at(H.hero().px, H.hero().py);
      c.globalAlpha = Math.min(1, (1.5 - a) * 2);
      c.font = "700 12px \"DM Sans\", sans-serif";
      c.textAlign = "center";
      c.textBaseline = "alphabetic";
      c.lineWidth = 3;
      c.strokeStyle = "rgba(10,8,12,0.85)";
      const y = s.y - 34 - a * 9;
      c.strokeText(f.s, s.x, y);
      c.fillStyle = "#ffe9b0";
      c.fillText(f.s, s.x, y);
      return true;
    });
    c.globalAlpha = 1;
  }
  // Once a frame, with everything else drawn. on: the hero is in town.
  function frame(on) {
    if (!H) return;
    const time = performance.now() / 1000;
    const dt = Math.min(0.05, time - lastT);
    lastT = time;
    const here = !!on && !off();
    if (here && !els) {
      build(H.hud);
      paint();
    }
    const show = here && H.town();
    if (els && els.box.hidden === show) els.box.hidden = !show;
    if (!here) { // not in town: nothing more is said, or happens
      if (card) { card = null; party(false); paint(); }
      return;
    }
    rec();
    air(dt);
    if (!show) return;
    const h = H.hero();
    // Walked away: the card goes, but not before its line could be read.
    if (card && performance.now() - card.shown > 2500 && Math.max(Math.abs(h.x - card.from[0]), Math.abs(h.y - card.from[1])) > 3) close();
    const E = active();
    if (E && E.keepAway && rec().h.length) {
      const s = npc(E.keepAway);
      if (far(h, s.x, s.y) <= 2) { eat(); return; }
    }
    // A real stop, not the moment between two arrow keys: else things are taken in passing.
    const tile = h.x + "," + h.y;
    if (h.moving || h.px !== h.x || h.py !== h.y) {
      stood = 0;
      if (rest !== tile) rest = "";
    } else if (rest !== tile) {
      stood += dt;
      if (stood >= 0.25) {
        rest = tile;
        stopped(h);
      }
    }
  }
  // The tile of a thing drawn under a canvas point (unzoomed), so that a tap on the picture goes there.
  function under(x, y) {
    if (off()) return null;
    const E = active();
    if (!E) return null;
    let best = null;
    const near = function (tx, ty, size) {
      const s = H.at(tx, ty);
      const d = Math.hypot(x - s.x, y - (s.y + 19 - size / 2));
      if (d < Math.max(13, size * 0.62) && (!best || d < best.d)) best = { x: tx, y: ty, d: d };
    };
    (E.things || []).forEach(function (t, i) { if (rec().h.indexOf(i) < 0) near(t[1], t[2], sizeOf(t[0])); });
    (E.spots || []).forEach(function (q) { near(q[0], q[1], q[2] === "table" ? 34 : 12); });
    return best && { x: best.x, y: best.y };
  }

  // --- The card and the slip -------------------------------------------------------------------------
  const HEAR = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const TALK = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 4h16v12H11l-5 5v-5H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 8.5h8M8 12h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const SHOP = { scribe: "schoolSign", jester: "hallSign", smith: "smithSign", healer: "healerSign", inn: "innSign", herbalist: "herbalistSign", chronicler: "identify" };
  function make(tag, cls, parent) {
    const e = document.createElement(tag);
    if (tag === "button") e.type = "button";
    e.className = cls;
    parent.appendChild(e);
    return e;
  }
  function button(cls, parent, fn) {
    const b = make("button", cls, parent);
    b.addEventListener("click", function () { fn(); b.blur(); });
    return b;
  }
  function build(hud) {
    const box = make("div", "hell-er", hud);
    els = { box: box };
    els.slip = button("hell-er-slip", box, repeat);
    els.card = make("div", "hell-er-card", box);
    els.card.setAttribute("role", "group");
    els.who = make("p", "hell-er-who", els.card);
    els.x = button("hell-er-x", els.card, close);
    els.x.textContent = "×";
    els.line = make("p", "hell-er-line", els.card);
    els.line.lang = "en";
    els.line.setAttribute("role", "status");
    els.mean = make("p", "hell-er-mean", els.card);
    els.picks = make("div", "hell-er-picks", els.card);
    const row = make("div", "hell-er-row", els.card);
    els.hear = button("hell-er-tool", row, hear);
    els.hear.innerHTML = HEAR;
    els.ask = button("hell-er-tool is-text", row, meaning);
    els.shop = button("hell-er-tool is-text is-shop", row, shop);
    els.go = button("hell-er-go", row, nextLine);
    window.addEventListener("keydown", key, true);
    window.addEventListener("rjca:langchange", paint);
  }
  function hear() { if (card) H.say(card.lines[card.i][1][0], card.lines[card.i][0]); }
  function meaning() {
    if (!card || H.lang() === "en") return;
    card.mean = !card.mean;
    paint();
  }
  function shop() {
    if (!card) return;
    const n = npc(card.who);
    close();
    H.business(n);
  }
  function choose(i) {
    const n = npc(card.who);
    const it = card.picks[i];
    card = null;
    hand(n, it);
  }
  function paint() {
    if (!els || !H.hero()) return;
    const r = mem.r;
    if (!r) return;
    const E = r.on ? ERRANDS[r.n] : null;
    // The slip: what is in hand while an errand is on; between two, a quiet reminder of who asks next.
    els.slip.hidden = !!card || (!E && !(r.n > 0 && ERRANDS[r.n]));
    els.slip.classList.toggle("is-idle", !E);
    els.slip.setAttribute("aria-label", H.t(E ? "erAgain" : "erNextUp"));
    els.slip.title = H.t(E ? "erAgain" : "erNextUp") + " (E)";
    els.slip.innerHTML = TALK + (E ? r.h.map(function (i) { return '<span class="hell-er-pic">' + svgOf(goods(E)[i][0]) + "</span>"; }).join("") : "");
    els.card.hidden = !card;
    if (!card) return;
    const line = card.lines[card.i];
    const own = H.lang() !== "en";
    els.who.textContent = H.t(line[0] + "Name");
    els.line.textContent = line[1][0];
    els.mean.hidden = !card.mean || !own;
    els.mean.textContent = own ? text(line[1]) : "";
    els.ask.hidden = !own;
    els.ask.textContent = H.t("erMean");
    els.ask.setAttribute("aria-pressed", card.mean ? "true" : "false");
    els.ask.title = H.t("erMean") + " (T)";
    els.hear.setAttribute("aria-label", H.t("erHear"));
    els.hear.title = H.t("erHear") + " (R)";
    els.x.setAttribute("aria-label", H.t("erClose"));
    // Someone's usual business stays one tap away (not when their words are heard from afar).
    const n = npc(card.who);
    els.shop.hidden = !!card.end || !!card.picks || !n || far(H.hero(), n.x, n.y) > 2;
    els.shop.textContent = H.t(SHOP[card.who]);
    els.go.hidden = !!card.picks;
    els.go.textContent = H.t(card.offer ? "erYes" : card.i < card.lines.length - 1 ? "erMore" : "erOk");
    els.picks.hidden = !card.picks;
    els.picks.textContent = "";
    (card.picks || []).forEach(function (it, i) {
      const k = goods(ERRANDS[r.n])[it][0];
      const b = button("hell-er-pick", els.picks, function () { choose(i); });
      b.innerHTML = svgOf(k);
      b.setAttribute("aria-label", THINGS[k].a[0]);
    });
  }
  function key(e) {
    if (off() || els.box.hidden || !H.town() || e.ctrlKey || e.metaKey || e.altKey) return;
    const g = e.target;
    if (g && /^(INPUT|TEXTAREA|SELECT)$/.test(g.tagName) && g.id !== "hell-type-in") return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    let used = true;
    if (card && k === "Escape") close();
    else if (card && card.picks && (k === "1" || k === "2")) choose(Number(k) - 1);
    else if (card && !card.picks && (k === "Enter" || k === " ")) { if (!e.repeat) nextLine(); }
    else if (card && k === "t") meaning();
    else if (card && k === "r") hear();
    else if (k === "e" && (card || !els.slip.hidden)) { if (card) close(); else repeat(); }
    else used = false;
    if (!used) return;
    e.preventDefault();
    e.stopPropagation();
  }

  API.init = function (host) {
    if (H) return;
    H = host;
    API.on = true;
  };
  API.talk = talk;
  API.actors = actors;
  API.frame = frame;
  API.under = under;
  API.talking = function () { return !!card; };
  API.party = function () { return !!homes; };
})();
