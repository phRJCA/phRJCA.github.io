/* Language Hell: English talk scenes (study = "en"), in the order of a gentle beginner course.
 *
 * Scene 1 is every line of LANGUAGE_HELL_DATA.talks (greetings on floor 1, jobs on floor 2). The scenes
 * here open one after another, as in the Japanese course (language-hell.js sceneScript):
 *   2 What's this?     this / that / these, my / your / whose, a / an
 *   3 Do you like it?  like, do / do not, favorite
 *   4 Where is it?     in / on / under / behind / next to, there is
 * talks[talk][floor][scene] = [[English, Japanese, Korean], ...]. The lines of one monster make a small
 * exchange, in order. "word" monsters (Imp, Goblin, Skeleton...) keep to a few words. No contractions
 * and no digits, as in DATA.talks. Every line is original. Meanings join LANGUAGE_HELL_I18N.gloss.
 * Checked by tools/language-hell-en-scenes-check.mjs. Each line needs a clip by its monster and an echo
 * by the hero (voice-lines/).
 */
(function () {
  const names = {
    2: { en: "What's this?", jp: "これは何？", kr: "이게 뭐예요?" },
    3: { en: "Do you like it?", jp: "これ、好き？", kr: "좋아해요?" },
    4: { en: "Where is it?", jp: "どこにある？", kr: "어디 있어요?" }
  };
  const talks = {
    zombie: { 1: {
      2: [["Is this your arm?", "これはあなたの腕ですか。", "이거 당신 팔이에요?"],
        ["Yes, that is my arm.", "はい、それは私の腕です。", "네, 그건 제 팔이에요."],
        ["Is this your hat, too?", "これもあなたの帽子ですか。", "이것도 당신 모자예요?"],
        ["No, that is not my hat.", "いいえ、私の帽子ではありません。", "아니요, 제 모자가 아니에요."]],
      3: [["Do you like music?", "音楽は好きですか。", "음악 좋아해요?"],
        ["Yes, I like slow songs.", "はい、ゆっくりな歌が好きです。", "네, 느린 노래를 좋아해요."],
        ["Do you like dancing?", "踊るのは好きですか。", "춤추는 거 좋아해요?"],
        ["No, my legs fall off.", "いいえ、足が取れてしまいます。", "아니요, 다리가 떨어져요."]],
      4: [["Where is my head?", "私の頭はどこですか。", "제 머리는 어디 있어요?"],
        ["It is under the table.", "テーブルの下にあります。", "탁자 밑에 있어요."],
        ["Is my hat there, too?", "帽子もそこにありますか。", "모자도 거기 있어요?"],
        ["Yes, it is on your head.", "はい、頭にのっています。", "네, 머리 위에 있어요."]]
    } },
    fallen: { 1: {
      2: [["A key!", "かぎだ！", "열쇠다!"],
        ["My hat!", "ぼくの帽子！", "내 모자!"],
        ["Your bag.", "きみのかばん。", "네 가방."],
        ["An umbrella!", "かさだ！", "우산이다!"]],
      3: [["Cake, please!", "ケーキをください！", "케이크 주세요!"],
        ["I love cake.", "ケーキが大好き。", "케이크를 정말 좋아해."],
        ["No milk, thank you.", "牛乳はいりません。", "우유는 괜찮아요."],
        ["More cake!", "ケーキをもっと！", "케이크 더!"]],
      4: [["In the box!", "箱の中！", "상자 안!"],
        ["On the roof!", "屋根の上！", "지붕 위!"],
        ["Under the bed!", "ベッドの下！", "침대 밑!"],
        ["Not here.", "ここじゃない。", "여기 아니야."]]
    } },
    skeleton: { 1: {
      2: [["This is a bone.", "これは骨です。", "이건 뼈예요."],
        ["That is my bone.", "それは私の骨です。", "그건 제 뼈예요."],
        ["It is very old.", "とても古いです。", "아주 오래됐어요."],
        ["Give it to me.", "私にください。", "저한테 주세요."]],
      3: [["I like dogs.", "犬が好きです。", "개를 좋아해요."],
        ["Dogs like me.", "犬も私が好きです。", "개도 저를 좋아해요."],
        ["They like bones.", "犬は骨が好きです。", "개는 뼈를 좋아해요."],
        ["Oh, I see.", "ああ、なるほど。", "아, 그렇군요."]],
      4: [["Behind you!", "うしろ！", "뒤에!"],
        ["Next to the door.", "ドアのとなりです。", "문 옆이에요."],
        ["There is no door.", "ドアはありません。", "문이 없어요."],
        ["Look up.", "上を見て。", "위를 봐요."]]
    } },
    scavenger: { 1: {
      2: [["What is this?", "これは何ですか。", "이게 뭐예요?"],
        ["It is a fish.", "魚です。", "물고기예요."],
        ["Whose fish is it?", "だれの魚ですか。", "누구 물고기예요?"],
        ["It is my fish now.", "もう私の魚です。", "이제 제 물고기예요."]],
      3: [["What food do you like?", "どんな食べ物が好きですか。", "어떤 음식을 좋아해요?"],
        ["I like old cheese.", "古いチーズが好きです。", "오래된 치즈를 좋아해요."],
        ["Do you like fish?", "魚は好きですか。", "생선 좋아해요?"],
        ["Yes, but only the head.", "はい、でも頭だけです。", "네, 하지만 머리만요."]],
      4: [["Is there a cat in here?", "この中に猫がいますか。", "이 안에 고양이가 있어요?"],
        ["Yes, it is behind the barrel.", "はい、たるのうしろにいます。", "네, 나무통 뒤에 있어요."],
        ["Are there any mice?", "ねずみはいますか。", "쥐도 있어요?"],
        ["No, the cat was hungry.", "いいえ、猫がおなかをすかせていました。", "아니요, 고양이가 배고팠거든요."]]
    } },
    captain: { 1: {
      2: [["That is a nice sword.", "すてきな剣ですね。", "멋진 검이네요."],
        ["Thank you. It is my father's.", "ありがとう。父のです。", "고마워요. 아버지 거예요."],
        ["Are these your shoes?", "これはあなたの靴ですか。", "이거 당신 신발이에요?"],
        ["No, they are his shoes.", "いいえ、彼の靴です。", "아니요, 그 사람 신발이에요."]],
      3: [["My favorite season is winter.", "一番好きな季節は冬です。", "가장 좋아하는 계절은 겨울이에요."],
        ["Why do you like winter?", "どうして冬が好きですか。", "왜 겨울을 좋아해요?"],
        ["This armor is hot in summer.", "このよろいは夏に暑いです。", "이 갑옷은 여름에 더워요."],
        ["That is a good reason.", "それはいい理由ですね。", "좋은 이유네요."]],
      4: [["Can you show me the stairs?", "階段を教えてくれますか。", "계단이 어딘지 알려 줄래요?"],
        ["They are at the end of the hall.", "廊下の突き当たりです。", "복도 끝에 있어요."],
        ["Is the exit near here?", "出口はこの近くですか。", "출구가 이 근처예요?"],
        ["Yes, it is on the left.", "はい、左側にあります。", "네, 왼쪽에 있어요."]]
    } },
    ghoul: { 2: {
      2: [["What are these?", "これらは何ですか。", "이것들은 뭐예요?"],
        ["They are your teeth.", "あなたの歯です。", "당신 이예요."],
        ["Are they good teeth?", "いい歯ですか。", "좋은 이예요?"],
        ["Yes, all three are good.", "はい、三本ともいい歯です。", "네, 세 개 다 좋아요."]],
      3: [["What is your favorite color?", "一番好きな色は何ですか。", "가장 좋아하는 색이 뭐예요?"],
        ["I like green.", "緑が好きです。", "초록색을 좋아해요."],
        ["Your face is green, too.", "あなたの顔も緑ですね。", "당신 얼굴도 초록색이네요."],
        ["Thank you. You are kind.", "ありがとう。やさしいですね。", "고마워요. 친절하시네요."]],
      4: [["Where does it hurt?", "どこが痛いですか。", "어디가 아파요?"],
        ["It hurts here, in my back.", "ここ、背中が痛いです。", "여기, 등이 아파요."],
        ["There is an arrow in it.", "矢がささっています。", "화살이 박혀 있네요."],
        ["Oh, that is the problem.", "ああ、それが原因ですね。", "아, 그게 문제군요."]]
    } },
    carver: { 2: {
      2: [["Your ticket, please.", "切符をお願いします。", "표를 보여 주세요."],
        ["Is this a ticket?", "これは切符ですか。", "이게 표예요?"],
        ["That is a stamp.", "それは切手です。", "그건 우표예요."],
        ["Oh, sorry.", "あ、すみません。", "아, 미안해요."]],
      3: [["Tea or coffee?", "お茶ですか、コーヒーですか。", "차예요, 커피예요?"],
        ["Tea, please.", "お茶をお願いします。", "차 주세요."],
        ["With milk?", "ミルクは入れますか。", "우유 넣을까요?"],
        ["No, with lemon.", "いいえ、レモンで。", "아니요, 레몬으로요."]],
      4: [["Go upstairs, please.", "上の階へどうぞ。", "위층으로 가세요."],
        ["Where is the bank?", "銀行はどこですか。", "은행은 어디예요?"],
        ["Across the street.", "道の向かいです。", "길 건너편이에요."],
        ["Then turn right.", "それから右に曲がります。", "그다음 오른쪽으로 도세요."]]
    } },
    corpse: { 2: {
      2: [["Hot soup!", "熱いスープです！", "뜨거운 수프예요!"],
        ["Is it fish?", "魚ですか。", "생선이에요?"],
        ["It is a shoe.", "靴です。", "신발이에요."],
        ["It is good.", "おいしいです。", "맛있어요."]],
      3: [["Too much salt?", "塩が多すぎますか。", "소금이 너무 많아요?"],
        ["No, I like salt.", "いいえ、塩は好きです。", "아니요, 소금 좋아해요."],
        ["Do you like rice?", "ご飯は好きですか。", "밥 좋아해요?"],
        ["Yes, a lot.", "はい、とても。", "네, 아주요."]],
      4: [["There is a fly in it.", "ハエが入っています。", "파리가 들어 있어요."],
        ["Where is the fly?", "ハエはどこですか。", "파리가 어디 있어요?"],
        ["In my soup.", "私のスープの中です。", "제 수프 안에요."],
        ["It can swim.", "泳げますね。", "수영을 할 줄 아네요."]]
    } },
    "skel-bow": { 2: {
      2: [["An arrow!", "矢だ！", "화살이다!"],
        ["Is it yours?", "あなたのですか。", "당신 거예요?"],
        ["Yes, it is mine.", "はい、私のです。", "네, 제 거예요."],
        ["Here, take it.", "はい、どうぞ。", "자, 받으세요."]],
      3: [["Sunny days are nice.", "晴れの日はいいですね。", "맑은 날은 좋네요."],
        ["I like rain.", "私は雨が好きです。", "저는 비를 좋아해요."],
        ["I do not like wind.", "風は好きじゃないです。", "바람은 안 좋아해요."],
        ["Me, too.", "私もです。", "저도요."]],
      4: [["Stop at the station.", "駅で止まってください。", "역에서 세워 주세요."],
        ["Which station?", "どの駅ですか。", "어느 역이요?"],
        ["The one by the river.", "川のそばの駅です。", "강가에 있는 역이요."],
        ["We are here.", "着きましたよ。", "다 왔어요."]]
    } },
    fiend: { 2: {
      2: [["Oh no, my bag!", "あっ、かばんが！", "앗, 내 가방!"],
        ["Is it this one?", "これですか。", "이거예요?"],
        ["No, that one.", "いいえ、あれです。", "아니요, 저거요."],
        ["Run!", "走って！", "뛰어!"]],
      3: [["Mondays are bad.", "月曜日はいやだ。", "월요일은 싫어."],
        ["I like Fridays.", "金曜日が好き。", "금요일이 좋아."],
        ["Today is Monday.", "今日は月曜日です。", "오늘은 월요일이에요."],
        ["Oh no.", "そんな。", "이런."]],
      4: [["Look, my desk is gone!", "見て、机がない！", "봐, 내 책상이 없어!"],
        ["It was right here.", "ここにあったのに。", "바로 여기 있었는데."],
        ["Is it outside?", "外にありますか。", "밖에 있어요?"],
        ["Yes, in the rain.", "はい、雨の中に。", "네, 빗속에요."]]
    } },
    // The boss says every open line, in order.
    bub: { 2: {
      2: [["This desk is mine.", "この机は私のだ。", "이 책상은 내 거다."],
        ["That chair is mine, too.", "あのいすも私のだ。", "저 의자도 내 거다."]],
      3: [["I like long meetings.", "私は長い会議が好きだ。", "나는 긴 회의를 좋아한다."],
        ["Do you like them, too?", "きみも好きか。", "자네도 좋아하나?"]],
      4: [["My office is on the top floor.", "私の部屋は最上階だ。", "내 방은 맨 위층이다."],
        ["Yours is under the stairs.", "きみの部屋は階段の下だ。", "자네 방은 계단 밑이다."]]
    } }
  };
  const S = window.LANGUAGE_HELL_EN_SCENES = { names: names, max: 4, talks: talks };
  // Every line of the scenes: f(line, talk, floor, scene).
  S.each = function (f) {
    Object.keys(talks).forEach(function (who) {
      Object.keys(talks[who]).forEach(function (fl) {
        Object.keys(talks[who][fl]).forEach(function (n) {
          talks[who][fl][n].forEach(function (l) { f(l, who, +fl, +n); });
        });
      });
    });
  };
  const I18N = window.LANGUAGE_HELL_I18N;
  if (I18N && I18N.gloss) S.each(function (l) { if (!I18N.gloss[l[0]]) I18N.gloss[l[0]] = { jp: l[1], kr: l[2] }; });
})();
