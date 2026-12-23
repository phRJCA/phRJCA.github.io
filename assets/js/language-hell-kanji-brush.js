// Language Hell: Brush Lantern's kanji (the mini game is in language-hell-kana-games.js). Its words in
// five levels, which words a round takes, and how a written stroke is judged. The strokes themselves
// are in language-hell-kanji-strokes-1.js to -5.js, one file a level, made by
// tools/language-hell-build-strokes.mjs from this file's words. Loaded when somebody opens kanji in
// the game (language-hell-late.js, parts brush1 to brush5). No page needed: the node check runs it.
(function () {
  // A line: word, reading, English, Korean and, where the reading alone could be another word, a hint
  // for a player who reads the game in Japanese. The reading is the word's only common one.
  const L1 = `
一つ|ひとつ|one (thing)|하나
二つ|ふたつ|two (things)|둘
三つ|みっつ|three (things)|셋
四つ|よっつ|four (things)|넷
五つ|いつつ|five (things)|다섯
六つ|むっつ|six (things)|여섯
七つ|ななつ|seven (things)|일곱
八つ|やっつ|eight (things)|여덟
九つ|ここのつ|nine (things)|아홉
百円|ひゃくえん|100 yen|백 엔
千円|せんえん|1,000 yen|천 엔
一万円|いちまんえん|10,000 yen|만 엔|おさつでいちばん大きい
月曜日|げつようび|Monday|월요일
火曜日|かようび|Tuesday|화요일
水曜日|すいようび|Wednesday|수요일
木曜日|もくようび|Thursday|목요일
金曜日|きんようび|Friday|금요일
土曜日|どようび|Saturday|토요일
日曜日|にちようび|Sunday|일요일
一月|いちがつ|January|1월
四月|しがつ|April|4월
九月|くがつ|September|9월
十月|じゅうがつ|October|10월
二十日|はつか|the 20th|20일
人|ひと|person|사람
山|やま|mountain|산
田|た|rice field|논|米を作るところ
川|かわ|river|강|水が流れる
木|き|tree|나무
水|みず|water|물
火|ひ|fire|불|燃える
土|つち|earth, soil|흙
月|つき|moon|달
本|ほん|book|책
車|くるま|car|차
国|くに|country|나라
駅|えき|station|역
朝|あさ|morning|아침
昼|ひる|noon, daytime|낮
晩|ばん|evening|저녁, 밤
今|いま|now|지금
前|まえ|front, before|앞, 전
後ろ|うしろ|behind|뒤
中|なか|inside|안, 속
お金|おかね|money|돈
学生|がくせい|student|학생
先生|せんせい|teacher|선생님
学校|がっこう|school|학교
会社|かいしゃ|company|회사
会社員|かいしゃいん|office worker|회사원
医者|いしゃ|doctor|의사
日本|にほん|Japan|일본
日本人|にほんじん|Japanese person|일본 사람
中国|ちゅうごく|China|중국
人生|じんせい|life (from birth to death)|인생
火山|かざん|volcano|화산|ようがんが出る
何|なに|what|무엇
何時|なんじ|what time|몇 시
午前|ごぜん|morning, a.m.|오전
午後|ごご|afternoon, p.m.|오후
毎日|まいにち|every day|매일
毎朝|まいあさ|every morning|매일 아침
毎晩|まいばん|every evening|매일 밤
毎週|まいしゅう|every week|매주
今日|きょう|today|오늘
今朝|けさ|this morning|오늘 아침
今週|こんしゅう|this week|이번 주
今月|こんげつ|this month|이번 달
今年|ことし|this year|올해
来週|らいしゅう|next week|다음 주
来年|らいねん|next year|내년
先週|せんしゅう|last week|지난주
去年|きょねん|last year|작년
電車|でんしゃ|train|전철
自転車|じてんしゃ|bicycle|자전거
行く|いく|go|가다
来る|くる|come|오다
会う|あう|meet|만나다|人に
生きる|いきる|live|살다
`;
  const L2 = `
食べる|たべる|eat|먹다
飲む|のむ|drink|마시다
見る|みる|see, look|보다
聞く|きく|listen, ask|듣다, 묻다|音楽を
書く|かく|write|쓰다
読む|よむ|read|읽다|本を
話す|はなす|speak|말하다|ことばを
買う|かう|buy|사다|店で
歩く|あるく|walk|걷다
走る|はしる|run|달리다
泳ぐ|およぐ|swim|헤엄치다
起きる|おきる|get up|일어나다
休む|やすむ|rest|쉬다
待つ|まつ|wait|기다리다|バスを
持つ|もつ|hold, have|들다, 가지다
帰る|かえる|go home|돌아가다|家に
教える|おしえる|teach|가르치다
使う|つかう|use|사용하다
作る|つくる|make|만들다
開ける|あける|open (a door)|열다|とびらを
思う|おもう|think|생각하다
始める|はじめる|begin|시작하다
新しい|あたらしい|new|새롭다
古い|ふるい|old (of things)|오래되다
高い|たかい|high, expensive|높다, 비싸다
安い|やすい|cheap|싸다
長い|ながい|long|길다
明るい|あかるい|bright|밝다
暗い|くらい|dark|어둡다
楽しい|たのしい|fun|즐겁다
美しい|うつくしい|beautiful|아름답다
大きい|おおきい|big|크다
小さい|ちいさい|small|작다
少ない|すくない|few, little|적다
元気|げんき|well, lively|건강함, 활기참
電話|でんわ|telephone|전화
電気|でんき|electricity, light|전기, 불|明かり
天気|てんき|weather|날씨|空もよう
花火|はなび|fireworks|불꽃놀이
友達|ともだち|friend|친구
家族|かぞく|family|가족
手紙|てがみ|letter|편지
写真|しゃしん|photograph|사진
音楽|おんがく|music|음악
映画|えいが|film, movie|영화
料理|りょうり|cooking, dish|요리
野菜|やさい|vegetable|채소
牛肉|ぎゅうにく|beef|소고기
お茶|おちゃ|tea|차
海|うみ|sea|바다
空|そら|sky|하늘
雨|あめ|rain|비|空から
雪|ゆき|snow|눈
風|かぜ|wind|바람|ふく
春|はる|spring|봄|夏の前
夏|なつ|summer|여름
秋|あき|autumn|가을
冬|ふゆ|winter|겨울
東京|とうきょう|Tokyo|도쿄
京都|きょうと|Kyoto|교토
銀行|ぎんこう|bank|은행
病院|びょういん|hospital|병원
図書館|としょかん|library|도서관
公園|こうえん|park|공원|遊ぶところ
教室|きょうしつ|classroom|교실
空港|くうこう|airport|공항
動物|どうぶつ|animal|동물
旅行|りょこう|trip, travel|여행
仕事|しごと|work, job|일
勉強|べんきょう|study|공부
宿題|しゅくだい|homework|숙제
質問|しつもん|question|질문
問題|もんだい|problem|문제
時間|じかん|time, hour|시간
世界|せかい|world|세계
漢字|かんじ|kanji|한자|中国から来たもじ
英語|えいご|English|영어
地図|ちず|map|지도
`;
  const L3 = `
約束|やくそく|promise|약속
経験|けいけん|experience|경험
環境|かんきょう|environment|환경
準備|じゅんび|preparation|준비
健康|けんこう|health|건강
関係|かんけい|relationship|관계
説明|せつめい|explanation|설명
成功|せいこう|success|성공|うまくいく
失敗|しっぱい|failure|실패
計画|けいかく|plan|계획
技術|ぎじゅつ|technology, skill|기술
機械|きかい|machine|기계|マシン
観察|かんさつ|observation|관찰|よく見る
警察|けいさつ|police|경찰
複雑|ふくざつ|complicated|복잡함
簡単|かんたん|simple|간단함
貿易|ぼうえき|trade between countries|무역
輸入|ゆにゅう|import|수입
政治|せいじ|politics|정치
経済|けいざい|economy|경제
法律|ほうりつ|law|법률
歴史|れきし|history|역사
宇宙|うちゅう|universe, space|우주
地球|ちきゅう|the Earth|지구
磁石|じしゃく|magnet|자석
温泉|おんせん|hot spring|온천
郵便|ゆうびん|mail, post|우편
劇場|げきじょう|theatre|극장
俳優|はいゆう|actor|배우
演奏|えんそう|musical performance|연주
指揮者|しきしゃ|conductor|지휘자
裁判|さいばん|trial in court|재판
議論|ぎろん|discussion, argument|논의
貴重|きちょう|precious|귀중함
尊敬|そんけい|respect|존경
感謝|かんしゃ|gratitude|감사
冒険|ぼうけん|adventure|모험
危険|きけん|danger|위험|あぶない
骨折|こっせつ|broken bone|골절
胃腸|いちょう|stomach and bowels|위장|おなかの中
呼吸|こきゅう|breathing|호흡
批判|ひはん|criticism|비판
穀物|こくもつ|grain, cereals|곡물
蒸気|じょうき|steam|증기|ゆげ
鋼鉄|こうてつ|steel|강철|かたい金属
灰色|はいいろ|grey|회색
縮む|ちぢむ|shrink|줄어들다
届ける|とどける|deliver|전하다, 배달하다
染める|そめる|dye|물들이다
預ける|あずける|leave with, deposit|맡기다
疑う|うたがう|doubt|의심하다
敬う|うやまう|revere|공경하다
補う|おぎなう|make up for|보충하다
暮らす|くらす|live, spend one's days|생활하다
厳しい|きびしい|strict|엄격하다
優しい|やさしい|kind|상냥하다|思いやりがある
難しい|むずかしい|difficult|어렵다
激しい|はげしい|fierce|격렬하다
幼い|おさない|very young|어리다
暖かい|あたたかい|warm (weather)|따뜻하다 (날씨)|気温
誕生日|たんじょうび|birthday|생일
卒業式|そつぎょうしき|graduation ceremony|졸업식
新幹線|しんかんせん|bullet train|신칸센
冷蔵庫|れいぞうこ|refrigerator|냉장고
展覧会|てんらんかい|exhibition|전람회
博物館|はくぶつかん|museum|박물관
虫眼鏡|むしめがね|magnifying glass|돋보기
牛乳|ぎゅうにゅう|milk|우유
砂糖|さとう|sugar|설탕
卵|たまご|egg|달걀, 알
湖|みずうみ|lake|호수
鏡|かがみ|mirror|거울
傷|きず|wound, scratch|상처
絹|きぬ|silk|비단
`;
  const L4 = `
挨拶|あいさつ|greeting|인사
掃除|そうじ|cleaning|청소|部屋をきれいに
洗濯|せんたく|laundry|세탁, 빨래|ふくをきれいにする
冗談|じょうだん|joke|농담|ジョーク
我慢|がまん|patience, holding out|참음
遠慮|えんりょ|holding back out of politeness|사양
邪魔|じゃま|being in the way|방해
頑固|がんこ|stubborn|완고함
丁寧|ていねい|polite, careful|정중함
完璧|かんぺき|perfect|완벽
奇跡|きせき|miracle|기적|ミラクル
象徴|しょうちょう|symbol|상징|シンボル
微妙|びみょう|subtle, doubtful|미묘함
矛盾|むじゅん|contradiction|모순
妥協|だきょう|compromise|타협
繊細|せんさい|delicate|섬세함
華麗|かれい|splendid|화려함|はなやか
幽霊|ゆうれい|ghost|유령
悪魔|あくま|devil|악마
魅力|みりょく|charm|매력
誘惑|ゆうわく|temptation|유혹
嫉妬|しっと|jealousy|질투
軽蔑|けいべつ|contempt|경멸
謙遜|けんそん|modesty|겸손
傲慢|ごうまん|arrogant|거만함
慈悲|じひ|mercy|자비|なさけ
破壊|はかい|destruction|파괴
爆発|ばくはつ|explosion|폭발
衝撃|しょうげき|shock, impact|충격
監獄|かんごく|prison|감옥
犠牲|ぎせい|sacrifice|희생
砂漠|さばく|desert|사막
洞窟|どうくつ|cave|동굴
渓谷|けいこく|gorge|계곡|山のあいだの川
稲妻|いなずま|flash of lightning|번개
噴火|ふんか|volcanic eruption|분화
避難|ひなん|evacuation|피난|にげる
瞬間|しゅんかん|moment, instant|순간
翻訳|ほんやく|translation|번역
契約|けいやく|contract|계약
履歴書|りれきしょ|CV, résumé|이력서
領収書|りょうしゅうしょ|receipt|영수증
睡眠|すいみん|sleep|수면
疲労|ひろう|fatigue|피로|つかれ
頭痛|ずつう|headache|두통
膝|ひざ|knee|무릎
眉毛|まゆげ|eyebrow|눈썹
喉|のど|throat|목구멍
鍋|なべ|cooking pot|냄비
箸|はし|chopsticks|젓가락|食事で使う
枕|まくら|pillow|베개
鍵|かぎ|key|열쇠
傘|かさ|umbrella|우산|雨の日
虹|にじ|rainbow|무지개
霧|きり|fog|안개|白くてよく見えない
滝|たき|waterfall|폭포
鶴|つる|crane (bird)|두루미|鳥
亀|かめ|turtle|거북|動物
鯨|くじら|whale|고래
蜂蜜|はちみつ|honey|벌꿀
頑張る|がんばる|do one's best|힘내다
輝く|かがやく|shine|빛나다
響く|ひびく|resound|울리다
驚く|おどろく|be surprised|놀라다
踊る|おどる|dance|춤추다
眺める|ながめる|gaze at|바라보다
叫ぶ|さけぶ|shout|외치다
諦める|あきらめる|give up|포기하다
慌てる|あわてる|panic, be flustered|허둥대다
懐かしい|なつかしい|fondly remembered|그립다
恥ずかしい|はずかしい|embarrassed|부끄럽다
穏やか|おだやか|calm, gentle|온화함
鮮やか|あざやか|vivid|선명함
滑らか|なめらか|smooth|매끄러움
`;
  const L5 = `
憂鬱|ゆううつ|gloom|우울
薔薇|ばら|rose|장미
檸檬|レモン|lemon|레몬
躊躇|ちゅうちょ|hesitation|주저
曖昧|あいまい|vague|애매함
麒麟|きりん|kirin, giraffe|기린
醤油|しょうゆ|soy sauce|간장
顰蹙|ひんしゅく|frowns of disapproval|빈축
魑魅魍魎|ちみもうりょう|evil spirits of every kind|이매망량, 온갖 도깨비
蝋燭|ろうそく|candle|양초
提灯|ちょうちん|paper lantern|초롱, 제등
蝙蝠|こうもり|bat (animal)|박쥐
蜘蛛|くも|spider|거미|虫
蛞蝓|なめくじ|slug|민달팽이
海豚|いるか|dolphin|돌고래
栗鼠|りす|squirrel|다람쥐
駱駝|らくだ|camel|낙타
驢馬|ろば|donkey|당나귀
鸚鵡|おうむ|parrot|앵무새
鳳凰|ほうおう|phoenix|봉황|伝説の鳥
啄木鳥|きつつき|woodpecker|딱따구리
雲雀|ひばり|skylark|종달새
鶯|うぐいす|bush warbler|휘파람새
梟|ふくろう|owl|올빼미
狼|おおかみ|wolf|늑대
鰻|うなぎ|eel|장어
鮪|まぐろ|tuna|참치
鰯|いわし|sardine|정어리
葡萄|ぶどう|grapes|포도|果物
林檎|りんご|apple|사과
苺|いちご|strawberry|딸기
蜜柑|みかん|mandarin orange|귤|果物
西瓜|すいか|watermelon|수박|果物
胡瓜|きゅうり|cucumber|오이
南瓜|かぼちゃ|pumpkin|호박
牛蒡|ごぼう|burdock root|우엉
蒟蒻|こんにゃく|konjac|곤약
饅頭|まんじゅう|steamed sweet bun|만주
煎餅|せんべい|rice cracker|센베이
珈琲|コーヒー|coffee|커피
紫陽花|あじさい|hydrangea|수국
向日葵|ひまわり|sunflower|해바라기
蒲公英|たんぽぽ|dandelion|민들레
絨毯|じゅうたん|carpet|양탄자
硝子|ガラス|glass|유리
箪笥|たんす|chest of drawers|장롱
炬燵|こたつ|heated table|고타쓰
草履|ぞうり|zori, Japanese sandals|조리 (일본 짚신)
簪|かんざし|ornamental hairpin|비녀
喧嘩|けんか|quarrel, fight|싸움
贅沢|ぜいたく|luxury|사치
悪戯|いたずら|prank|장난
冤罪|えんざい|false charge|억울한 누명
齟齬|そご|discrepancy|어긋남
軋轢|あつれき|friction between people|알력
咀嚼|そしゃく|chewing|씹기
嗚咽|おえつ|sobbing|오열
饒舌|じょうぜつ|talkative|수다스러움
辟易|へきえき|being fed up|질림
邂逅|かいこう|chance meeting|해후|思いがけず会う
揶揄|やゆ|teasing, mockery|야유
瓦礫|がれき|rubble|잔해
坩堝|るつぼ|crucible, melting pot|도가니
黄昏|たそがれ|dusk|황혼
陽炎|かげろう|shimmer of hot air|아지랑이|春の空気がゆれる
蜃気楼|しんきろう|mirage|신기루
絢爛|けんらん|gorgeous|현란함
瞼|まぶた|eyelid|눈꺼풀
踵|かかと|heel|발뒤꿈치
囁く|ささやく|whisper|속삭이다
呟く|つぶやく|mutter|중얼거리다
頷く|うなずく|nod|고개를 끄덕이다
躓く|つまずく|stumble|발이 걸리다
跪く|ひざまずく|kneel|무릎 꿇다
蠢く|うごめく|squirm|꿈틀거리다
轟く|とどろく|roar, thunder|울려 퍼지다
彷徨う|さまよう|wander|헤매다
儚い|はかない|fleeting|덧없다
鬱陶しい|うっとうしい|gloomy, tiresome|성가시다
`;
  const LEVELS = [L1, L2, L3, L4, L5].map(function (s) {
    return s.trim().split("\n").map(function (l) {
      const v = l.split("|");
      return { w: v[0], r: v[1], en: v[2], kr: v[3], jp: v[4] || "" };
    });
  });
  // How many words a round takes on each level (the hard ones have two to four times the strokes).
  const ROUND = [5, 5, 4, 4, 3];
  function isKanji(c) { return /[\u4e00-\u9fff\u3400-\u4dbf]/.test(c); }
  function kanjiOf(w) { return Array.from(w).filter(isKanji); }

  // --- Strokes --------------------------------------------------------------------
  // Paper is 100 x 100, as for the hiragana.
  function far(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function lengthOf(p) {
    let n = 0;
    for (let i = 1; i < p.length; i += 1) n += far(p[i], p[i - 1]);
    return n;
  }
  // n points evenly along a line.
  function even(p, n) {
    const all = lengthOf(p) || 1;
    const out = [p[0]];
    let i = 1, gone = 0;
    for (let k = 1; k < n - 1; k += 1) {
      const want = all * k / (n - 1);
      while (i < p.length - 1 && gone + far(p[i], p[i - 1]) < want) {
        gone += far(p[i], p[i - 1]);
        i += 1;
      }
      const f = Math.min(1, (want - gone) / (far(p[i], p[i - 1]) || 1));
      out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]);
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // A kanji's strokes from the data file's text (numbers in steps of half a hundredth: the start, then
  // each curve's three points as steps from the point before): close, even points, 2 apart, on short
  // strokes 1 apart.
  function paths(code) {
    return code.split("/").map(function (s) {
      const v = s.match(/-?\d+/g).map(Number);
      const q = [];
      let x = 0, y = 0;
      for (let i = 0; i < v.length; i += 2) {
        x += v[i];
        y += v[i + 1];
        q.push([x / 2, y / 2]);
      }
      const fine = [q[0]];
      for (let i = 1; i + 2 < q.length; i += 3) {
        const a = q[i - 1], b = q[i], c = q[i + 1], d = q[i + 2];
        for (let k = 1; k <= 12; k += 1) {
          const t = k / 12, u = 1 - t;
          fine.push([0, 1].map(function (j) { return u * u * u * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t * t * t * d[j]; }));
        }
      }
      const len = lengthOf(fine);
      return even(fine, Math.max(4, Math.round(len / (len < 24 ? 1 : 2)) + 1));
    });
  }
  // How much room each stroke has: to the nearest start of a stroke still to come (gap), and to the
  // nearest whole other stroke (side). The finer the kanji, the smaller both are, and with them how
  // far off counts as another stroke. A finger still gets the room a finger needs.
  function rooms(ps) {
    const mid = ps.map(function (p) { return even(p, 9); });
    return ps.map(function (p, i) {
      let gap = 99, side = 99;
      ps.forEach(function (o, k) {
        if (k > i) gap = Math.min(gap, far(p[0], o[0]));
        if (k !== i) side = Math.min(side, apart(mid[i], mid[k]));
      });
      return { gap: gap, side: side, len: lengthOf(p) };
    });
  }
  function apart(a, b) { return a.reduce(function (n, p, i) { return n + far(p, b[i]); }, 0) / a.length; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // Where a stroke may begin, as brushDown for the kana: "go", "back" (its other end), "order" (a stroke
  // still to come) or "". Near its start it always goes; a little farther off it goes too, unless
  // another place to begin is closer. mouse: a finger covers what it points at, a mouse does not.
  function down(ps, rs, si, at, p, mouse) {
    const path = ps[si], d = far(p, path[at || 0]);
    const wide = mouse ? 13 : 17;
    if (at) return d <= wide ? "go" : "";
    const near = clamp(rs[si].gap * 0.7, mouse ? 5 : 8, wide);
    if (d <= near) return "go";
    let best = d <= wide ? d : Infinity, how = d <= wide ? "go" : "";
    const e = far(p, path[path.length - 1]);
    if (e <= wide && e < best) {
      best = e;
      how = "back";
    }
    for (let k = si + 1; k < ps.length; k += 1) {
      const o = far(p, ps[k][0]);
      if (o <= clamp(rs[k].gap * 0.7, mouse ? 5 : 8, wide * 0.8) && o < best && o < d - 2) {
        best = o;
        how = "order";
      }
    }
    return how;
  }
  // How far beside the line the brush may run (brushMove's tol; it has left the line at 1.7 times that).
  function tol(r, mouse) { return mouse ? clamp(r.side, 7, 11) : clamp(r.side * 1.2, 9, 14); }
  // At its end, and lifted just short of it (most hooks can be left out).
  function done(path, at) { return at >= path.length - 1 - Math.min(2, Math.floor(path.length * 0.12)); }
  function lift(path, at, pen) {
    const left = path.length - 1 - at;
    return left <= clamp(path.length * 0.25, 1, 5) || !!pen && left < path.length * 0.5 && far(pen, path[path.length - 1]) <= 9;
  }

  // --- From memory ------------------------------------------------------------------
  // How far a freely written stroke (its points) is from the stroke meant, 0 the same, 1 just good
  // enough: its place, its shape, its way and its length, each with a limit of its own.
  function off(drawn, path, r, first) {
    const n = 13;
    const a = even(drawn, n), b = even(path, n);
    const la = lengthOf(drawn), lb = r.len;
    const c = function (p, j) { return p.reduce(function (s, q) { return s + q[j]; }, 0) / n; };
    const dx = c(a, 0) - c(b, 0), dy = c(a, 1) - c(b, 1);
    // The first stroke has nothing beside it to go by.
    const place = Math.hypot(dx, dy) / (first ? 26 : clamp(r.side * 1.7, 15, 21));
    const shape = apart(a.map(function (q) { return [q[0] - dx, q[1] - dy]; }), b) / clamp(lb * 0.17, 4.5, 12);
    let way = 0;
    const ax = a[n - 1][0] - a[0][0], ay = a[n - 1][1] - a[0][1], bx = b[n - 1][0] - b[0][0], by = b[n - 1][1] - b[0][1];
    if (Math.hypot(bx, by) > lb * 0.5) {
      const w = Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
      way = Math.abs(w) / (lb < 14 ? 1.25 : 0.95);
    }
    const long = Math.abs(la - lb) < 7 ? 0 : la > lb ? (la / lb - 1) / 1.1 : (lb / Math.max(la, 0.1) - 1) / 1.1;
    return { all: Math.max(place, shape, way, long), place: Math.hypot(dx, dy) + shape * 4 };
  }
  // A freely written stroke, judged when the brush lifts: "go", "back" (written the other way),
  // "order" (clearly a stroke still to come), "tap" (no stroke at all) or "off".
  function judge(drawn, ps, rs, si) {
    if (lengthOf(drawn) < Math.min(4, rs[si].len * 0.4)) return "tap";
    const first = si === 0;
    const mine = off(drawn, ps[si], rs[si], first);
    let near = null;
    for (let k = si + 1; k < ps.length; k += 1) {
      const o = off(drawn, ps[k], rs[k], first);
      if (o.all <= 1 && (!near || o.place < near.place)) near = o;
    }
    if (mine.all <= 1) return near && near.place + 7 < mine.place ? "order" : "go";
    if (off(drawn.slice().reverse(), ps[si], rs[si], first).all <= 1) return "back";
    return near ? "order" : "off";
  }

  // --- The guide and the round --------------------------------------------------------
  // A slip now and then is no shame in a kanji of many strokes: it still counts as written well.
  function clean(strokes, slips) { return slips <= Math.floor(strokes / 10); }
  // The words of a round: up to two with a kanji that was written once or twice before and is still
  // guided (known: kanji -> 0 the line, 1 the faint shape, 2 from memory), the others new ones first.
  // last: the words of the round before, left out while there are enough others.
  // Levels 6 to 15 are the joyo kanji, school year by school year (language-hell-kanji-joyo.js): there
  // the new ones come in the list's order. only: just these words (a set of the kanji school).
  function joyo() { return window.LANGUAGE_HELL_KANJI_JOYO || null; }
  function wordsOf(level) { return level <= LEVELS.length ? LEVELS[level - 1] : joyo() ? joyo().LEVELS[level - LEVELS.length - 1] : []; }
  function roundOf(level) { return level <= LEVELS.length ? ROUND[level - 1] : level <= LEVELS.length + 3 ? 5 : 4; }
  function pick(level, known, last, easy, rnd, only) {
    rnd = rnd || Math.random;
    const all = only || wordsOf(level), n = Math.min(all.length, roundOf(level));
    const mix = all.map(function (x) { return { x: x, k: rnd() }; }).sort(function (a, b) { return a.k - b.k; }).map(function (o) { return o.x; });
    const at = function (x) { return kanjiOf(x.w).map(function (c) { return known[c] | 0; }); };
    const spare = mix.filter(function (x) { return last.indexOf(x.w) < 0; });
    const fresh = spare.length >= n ? spare : mix;
    const back = mix.filter(function (x) { return at(x).some(function (v) { return v === 1; }); }).slice(0, 2);
    const rest = fresh.filter(function (x) { return back.indexOf(x) < 0; });
    const unseen = rest.filter(function (x) { return at(x).indexOf(0) >= 0; });
    if (level > LEVELS.length) unseen.sort(function (a, b) { return all.indexOf(a) - all.indexOf(b); });
    // A strong writer's known ones come up too: one in three of the others.
    const old = rest.filter(function (x) { return at(x).indexOf(0) < 0; });
    const out = back.slice();
    while (out.length < n) {
      const from = unseen.length && (!old.length || rnd() < 0.67) ? unseen : old;
      if (!from.length) break;
      out.push(from.shift());
    }
    if (easy) {
      const least = Math.min.apply(null, all.map(function (x) { return x.w.length; }));
      const e = all.filter(function (x) { return x.w.length === least; })[0];
      return [e].concat(out.filter(function (x) { return x !== e; })).slice(0, n);
    }
    return out.map(function (x) { return { x: x, k: rnd() }; }).sort(function (a, b) { return a.k - b.k; }).map(function (o) { return o.x; });
  }
  function find(w) {
    const lists = LEVELS.concat(joyo() ? joyo().LEVELS : []);
    for (let i = 0; i < lists.length; i += 1) for (let j = 0; j < lists[i].length; j += 1) if (lists[i][j].w === w) return lists[i][j];
    return null;
  }
  // Points for a kanji: by its strokes, more without the line and more again from memory.
  function points(strokes, guide) { return Math.round((10 + 5 * strokes) * [1, 1.25, 1.5][guide]); }
  // How thick the ink is: a kanji of many strokes needs a finer brush.
  function width(strokes) { return Math.round(105 / Math.pow(strokes, 0.3)) / 10; }

  window.LANGUAGE_HELL_KANJI_BRUSH = {
    LEVELS: LEVELS, ROUND: ROUND, wordsOf: wordsOf, roundOf: roundOf, isKanji: isKanji, kanjiOf: kanjiOf, paths: paths, rooms: rooms, down: down, tol: tol,
    done: done, lift: lift, judge: judge, clean: clean, pick: pick, find: find, points: points, width: width, even: even, lengthOf: lengthOf
  };
})();
