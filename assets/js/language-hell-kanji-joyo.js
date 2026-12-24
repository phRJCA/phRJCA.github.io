// Language Hell: a word for every joyo kanji (the 2,136 of the 2010 list), for the kanji school
// (language-hell-kana.js, the Kanji tab) and for Brush Lantern (language-hell-kana-games.js). Ten steps:
// the kanji of the six years of primary school (the list in force since 2020), then those of secondary
// school in four steps, everyday words first. Loaded when somebody opens one of them
// (language-hell-late.js, parts joyo and brush6 to brush15). Held by tools/language-hell-brush-check.mjs.
(function () {
  // A line: word, reading, English, Korean and, where the reading alone could be another word, a hint
  // for a player who reads the game in Japanese. The reading is the word's only common one.
  const WORDS = [
// --- Year 1 ---
`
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
中|なか|inside|안, 속
お金|おかね|money|돈
学生|がくせい|student|학생
先生|せんせい|teacher|선생님
学校|がっこう|school|학교
日本|にほん|Japan|일본
日本人|にほんじん|Japanese person|일본 사람
人生|じんせい|life (from birth to death)|인생
火山|かざん|volcano|화산|ようがんが出る
生きる|いきる|live|살다
見る|みる|see, look|보다
休む|やすむ|rest|쉬다
大きい|おおきい|big|크다
小さい|ちいさい|small|작다
天気|てんき|weather|날씨|空もよう
花火|はなび|fireworks|불꽃놀이
空|そら|sky|하늘
雨|あめ|rain|비|空から
右|みぎ|right|오른쪽
左|ひだり|left|왼쪽
上|うえ|up, above|위
下|した|down, below|아래|上の反対
口|くち|mouth|입
目|め|eye|눈|見るところ
耳|みみ|ear|귀
足|あし|foot, leg|발, 다리
男|おとこ|man|남자
女|おんな|woman|여자
犬|いぬ|dog|개
貝|かい|shell|조개|海の生き物
竹|たけ|bamboo|대나무
森|もり|forest|숲
糸|いと|thread|실
村|むら|village|마을
町|まち|town|마을, 동네|村より大きい
文|ぶん|sentence|문장|ことばのまとまり
名前|なまえ|name|이름
青い|あおい|blue|파랗다
赤い|あかい|red|빨갛다
白い|しろい|white|하얗다
早い|はやい|early|이르다|時間が
正しい|ただしい|right, correct|옳다
立つ|たつ|stand|서다|人が
出る|でる|go out, come out|나가다, 나오다
夕日|ゆうひ|evening sun|석양
王子|おうじ|prince|왕자
水玉|みずたま|polka dots|물방울무늬
林|はやし|small woods|수풀, 숲
`,
// --- Year 2 ---
`
一万円|いちまんえん|10,000 yen|만 엔|おさつでいちばん大きい
月曜日|げつようび|Monday|월요일
火曜日|かようび|Tuesday|화요일
水曜日|すいようび|Wednesday|수요일
木曜日|もくようび|Thursday|목요일
金曜日|きんようび|Friday|금요일
土曜日|どようび|Saturday|토요일
日曜日|にちようび|Sunday|일요일
国|くに|country|나라
朝|あさ|morning|아침
昼|ひる|noon, daytime|낮
今|いま|now|지금
前|まえ|front, before|앞, 전
後ろ|うしろ|behind|뒤
会社|かいしゃ|company|회사
中国|ちゅうごく|China|중국
何|なに|what|무엇
何時|なんじ|what time|몇 시
午前|ごぜん|morning, a.m.|오전
午後|ごご|afternoon, p.m.|오후
毎日|まいにち|every day|매일
毎朝|まいあさ|every morning|매일 아침
毎週|まいしゅう|every week|매주
今日|きょう|today|오늘
今朝|けさ|this morning|오늘 아침
今週|こんしゅう|this week|이번 주
今月|こんげつ|this month|이번 달
今年|ことし|this year|올해
来週|らいしゅう|next week|다음 주
来年|らいねん|next year|내년
先週|せんしゅう|last week|지난주
電車|でんしゃ|train|전철
行く|いく|go|가다
来る|くる|come|오다
会う|あう|meet|만나다|人に
食べる|たべる|eat|먹다
聞く|きく|listen, ask|듣다, 묻다|音楽を
書く|かく|write|쓰다
読む|よむ|read|읽다|本を
話す|はなす|speak|말하다|ことばを
買う|かう|buy|사다|店で
歩く|あるく|walk|걷다
走る|はしる|run|달리다
帰る|かえる|go home|돌아가다|家に
教える|おしえる|teach|가르치다
作る|つくる|make|만들다
思う|おもう|think|생각하다
新しい|あたらしい|new|새롭다
古い|ふるい|old (of things)|오래되다
高い|たかい|high, expensive|높다, 비싸다
長い|ながい|long|길다
明るい|あかるい|bright|밝다
楽しい|たのしい|fun|즐겁다
少ない|すくない|few, little|적다
元気|げんき|well, lively|건강함, 활기참
電話|でんわ|telephone|전화
電気|でんき|electricity, light|전기, 불|明かり
手紙|てがみ|letter|편지
音楽|おんがく|music|음악
牛肉|ぎゅうにく|beef|소고기
お茶|おちゃ|tea|차
海|うみ|sea|바다
雪|ゆき|snow|눈
風|かぜ|wind|바람|ふく
春|はる|spring|봄|夏の前
夏|なつ|summer|여름
秋|あき|autumn|가을
冬|ふゆ|winter|겨울
東京|とうきょう|Tokyo|도쿄
公園|こうえん|park|공원|遊ぶところ
教室|きょうしつ|classroom|교실
時間|じかん|time, hour|시간
地図|ちず|map|지도
計画|けいかく|plan|계획
父|ちち|(my) father|아버지|家族の
母|はは|(my) mother|어머니
兄|あに|older brother|형, 오빠
姉|あね|older sister|누나, 언니
弟|おとうと|younger brother|남동생
妹|いもうと|younger sister|여동생
親切|しんせつ|kind|친절
体|からだ|body|몸
顔|かお|face|얼굴
首|くび|neck|목
声|こえ|voice|목소리
心|こころ|heart, mind|마음
魚|さかな|fish|물고기
羽|はね|wing, feather|날개, 깃털
米|こめ|rice (uncooked)|쌀
小麦|こむぎ|wheat|밀
星|ほし|star|별
光|ひかり|light|빛
岩|いわ|rock|바위
池|いけ|pond|연못
野原|のはら|field|들판
道|みち|road|길|人や車が通る
里|さと|hometown, village|고향, 마을
北|きた|north|북쪽
外|そと|outside|밖
国内|こくない|inside the country|국내
門|もん|gate|문|出入り口
戸|と|door|문|とびら
店|みせ|shop|가게
お寺|おてら|temple|절
船|ふね|ship|배|海を行く大きな
汽車|きしゃ|steam train|기차|線路を走る
交通|こうつう|traffic|교통
弓|ゆみ|bow (weapon)|활
矢|や|arrow|화살|弓で飛ばす
刀|かたな|sword|칼
絵|え|picture|그림
歌う|うたう|sing|노래하다
日記|にっき|diary|일기
人形|にんぎょう|doll|인형
番組|ばんぐみ|TV program|방송 프로그램
科学|かがく|science|과학|サイエンス
計算|けいさん|calculation|계산
数える|かぞえる|count|세다
三角|さんかく|triangle|삼각형
百点|ひゃくてん|100 points|백 점
一回|いっかい|once|한 번|いちどだけ
半分|はんぶん|half|절반
夜|よる|night|밤|昼のあと
晴れ|はれ|clear weather|맑음|天気が
台風|たいふう|typhoon|태풍
生活|せいかつ|daily life|생활
市長|しちょう|mayor|시장(시의 대표)|まちの代表
大工|だいく|carpenter|목수
天才|てんさい|genius|천재|とても頭がいい人
本当|ほんとう|really, true|정말
方角|ほうがく|direction|방위, 방향
合図|あいず|signal|신호
用心|ようじん|caution|조심
答え|こたえ|answer|답|問題の
同じ|おなじ|same|같다
多い|おおい|many|많다
広い|ひろい|wide|넓다
近い|ちかい|near|가깝다
丸い|まるい|round|둥글다|ボールのように
太い|ふとい|thick|굵다
弱い|よわい|weak|약하다
黒い|くろい|black|검다
言う|いう|say|말하다
知る|しる|know|알다|ニュースを
分かる|わかる|understand|알다, 이해하다
考える|かんがえる|think, consider|생각하다
引く|ひく|pull|당기다|おすの反対
切る|きる|cut|자르다|はさみで
売る|うる|sell|팔다
直す|なおす|fix|고치다|まちがいを
止まる|とまる|stop|멈추다|車が
通る|とおる|pass through|지나가다
鳴く|なく|(animals) cry, sing|(동물이) 울다|鳥が
雲|くも|cloud|구름|空の
鳥|とり|bird|새
馬|うま|horse|말
黄色|きいろ|yellow|노란색
`,
// --- Year 3 ---
`
駅|えき|station|역
会社員|かいしゃいん|office worker|회사원
医者|いしゃ|doctor|의사
去年|きょねん|last year|작년
自転車|じてんしゃ|bicycle|자전거
飲む|のむ|drink|마시다
泳ぐ|およぐ|swim|헤엄치다
起きる|おきる|get up|일어나다
待つ|まつ|wait|기다리다|バスを
持つ|もつ|hold, have|들다, 가지다
使う|つかう|use|사용하다
開ける|あける|open (a door)|열다|とびらを
始める|はじめる|begin|시작하다
安い|やすい|cheap|싸다
暗い|くらい|dark|어둡다
美しい|うつくしい|beautiful|아름답다
家族|かぞく|family|가족
写真|しゃしん|photograph|사진
京都|きょうと|Kyoto|교토
銀行|ぎんこう|bank|은행
病院|びょういん|hospital|병원
図書館|としょかん|library|도서관
空港|くうこう|airport|공항
動物|どうぶつ|animal|동물
旅行|りょこう|trip, travel|여행
仕事|しごと|work, job|일
勉強|べんきょう|study|공부
宿題|しゅくだい|homework|숙제
問題|もんだい|problem|문제
世界|せかい|world|세계
漢字|かんじ|kanji|한자|中国から来たもじ
地球|ちきゅう|the Earth|지구
湖|みずうみ|lake|호수
運動|うんどう|exercise|운동
体育|たいいく|P.E.|체육
練習|れんしゅう|practice|연습
勝負|しょうぶ|match, contest|승부
研究|けんきゅう|research|연구
発表|はっぴょう|presentation|발표
文章|ぶんしょう|writing, text|글, 문장
感想|かんそう|impressions|감상|本を読んだあとの
意味|いみ|meaning|의미
注意|ちゅうい|attention, care|주의
委員|いいん|committee member|위원|クラスの
黒板|こくばん|blackboard|칠판
手帳|てちょう|pocket notebook|수첩
筆|ふで|brush|붓
道具|どうぐ|tool|도구
童話|どうわ|fairy tale|동화
詩人|しじん|poet|시인
学期|がっき|school term|학기
予定|よてい|plan, schedule|예정
時代|じだい|era|시대
昭和|しょうわ|the Showa era|쇼와 (시대)
昔|むかし|long ago|옛날
一秒|いちびょう|one second|일 초
温度|おんど|temperature|온도
暑い|あつい|hot (weather)|덥다|夏は
寒い|さむい|cold (weather)|춥다
氷|こおり|ice|얼음
波|なみ|wave|파도|海の
岸|きし|shore, bank|물가, 기슭|川や海の
島|しま|island|섬
坂|さか|slope|비탈길
橋|はし|bridge|다리|川をわたる
道路|どうろ|road|도로
中央|ちゅうおう|center|중앙
地区|ちく|district|지구, 구역
県立|けんりつ|prefectural|현립
九州|きゅうしゅう|Kyushu|규슈
西洋|せいよう|the West|서양
住所|じゅうしょ|address|주소
番号|ばんごう|number|번호
役所|やくしょ|public office|관공서
薬局|やっきょく|pharmacy|약국
商店|しょうてん|store|상점|買い物をする
商品|しょうひん|goods|상품|店で売る物
高級|こうきゅう|high-class|고급|上等な
農業|のうぎょう|farming|농업
畑|はたけ|field (of crops)|밭
植物|しょくぶつ|plant|식물
葉|は|leaf|잎|木の
大根|だいこん|daikon radish|무
豆|まめ|bean|콩
羊|ひつじ|sheep|양
化石|かせき|fossil|화석
石炭|せきたん|coal|석탄
庭|にわ|garden|정원
屋根|やね|roof|지붕
柱|はしら|pillar|기둥
二階|にかい|second floor|이 층|建物の
荷物|にもつ|luggage|짐
箱|はこ|box|상자
皿|さら|plate|접시
湯|ゆ|hot water|뜨거운 물
薬|くすり|medicine|약
日本酒|にほんしゅ|sake|일본 술, 사케
服|ふく|clothes|옷|着る物
笛|ふえ|flute, whistle|피리
祭り|まつり|festival|축제
神社|じんじゃ|shrine|신사
王宮|おうきゅう|royal palace|왕궁|キングの住まい
王様|おうさま|king|임금님
主人|しゅじん|master, husband|주인, 남편
客|きゃく|guest, customer|손님
君|きみ|you|너|「ぼく」の相手
他人|たにん|other people|남, 타인
相手|あいて|partner, opponent|상대
身長|しんちょう|height (body)|키, 신장|せの高さ
鼻|はな|nose|코|顔の
歯|は|tooth|이, 치아|口の中の
血|ち|blood|피|けがをすると出る
皮|かわ|skin, peel|껍질, 가죽|くだものの
息|いき|breath|숨|すったりはいたり
命|いのち|life|목숨
緑|みどり|green|초록
横|よこ|side|옆, 가로
次|つぎ|next|다음
両方|りょうほう|both|양쪽
全部|ぜんぶ|all|전부
第一|だいいち|number one, first|제일, 첫째
二倍|にばい|double|두 배
平等|びょうどう|equality|평등
平和|へいわ|peace|평화
幸福|こうふく|happiness|행복|ハッピーなこと
幸せ|しあわせ|happy|행복
事実|じじつ|fact|사실
理由|りゆう|reason|이유
反対|はんたい|opposite, against|반대
整理|せいり|tidying, sorting|정리|かたづけ
行列|ぎょうれつ|line of people|행렬, 줄
お礼|おれい|thanks|감사 인사
放送|ほうそう|broadcast|방송|テレビやラジオの
有名|ゆうめい|famous|유명
面白い|おもしろい|interesting, funny|재미있다
短い|みじかい|short|짧다
深い|ふかい|deep|깊다|海が
苦い|にがい|bitter|쓰다
速い|はやい|fast|빠르다|スピードが
遊ぶ|あそぶ|play|놀다
急ぐ|いそぐ|hurry|서두르다
進む|すすむ|go forward|나아가다
登る|のぼる|climb|오르다|山に
乗る|のる|ride|타다|電車に
曲がる|まがる|turn, bend|돌다, 굽다
追う|おう|chase|쫓다|にげる人を
落ちる|おちる|fall|떨어지다
流れる|ながれる|flow|흐르다
投げる|なげる|throw|던지다
打つ|うつ|hit|치다|バットで
取る|とる|take|잡다, 집다|手に
拾う|ひろう|pick up|줍다|ごみを
集める|あつめる|collect|모으다
配る|くばる|hand out|나누어 주다
送る|おくる|send|보내다|荷物を
返す|かえす|give back|돌려주다|借りた物を
受ける|うける|receive, take (a test)|받다
着る|きる|wear, put on|입다|服を
消す|けす|turn off, erase|끄다, 지우다
守る|まもる|protect|지키다
助ける|たすける|help, save|돕다
決める|きめる|decide|정하다
調べる|しらべる|look up, check|알아보다, 조사하다
習う|ならう|learn|배우다|ピアノを
終わる|おわる|end|끝나다
勝つ|かつ|win|이기다|試合に
負ける|まける|lose (a game)|지다
死ぬ|しぬ|die|죽다
申す|もうす|say (humbly)|말씀드리다
方向|ほうこう|direction|방향|北や南など
石油|せきゆ|oil, petroleum|석유
`,
// --- Year 4 ---
`
友達|ともだち|friend|친구
料理|りょうり|cooking, dish|요리
野菜|やさい|vegetable|채소
英語|えいご|English|영어
約束|やくそく|promise|약속
健康|けんこう|health|건강
関係|かんけい|relationship|관계
説明|せつめい|explanation|설명
成功|せいこう|success|성공|うまくいく
失敗|しっぱい|failure|실패
機械|きかい|machine|기계|マシン
観察|かんさつ|observation|관찰|よく見る
卒業式|そつぎょうしき|graduation ceremony|졸업식
博物館|はくぶつかん|museum|박물관
鏡|かがみ|mirror|거울
愛|あい|love|사랑
希望|きぼう|hope|희망
勇気|ゆうき|courage|용기
努力|どりょく|effort|노력
満足|まんぞく|satisfaction|만족
目的|もくてき|purpose|목적
目標|もくひょう|goal|목표
結果|けっか|result|결과
最初|さいしょ|first, beginning|처음
週末|しゅうまつ|weekend|주말|土曜日と日曜日
未来|みらい|future|미래
昨年|さくねん|last year|작년
季節|きせつ|season|계절
気候|きこう|climate|기후|あつさやさむさ
自然|しぜん|nature|자연
景色|けしき|scenery|경치
大陸|たいりく|continent|대륙
海底|かいてい|bottom of the sea|해저|うみのそこ
南極|なんきょく|Antarctica, South Pole|남극
周辺|しゅうへん|surrounding area|주변
位置|いち|position|위치|物がある場所
内側|うちがわ|the inside|안쪽
街角|まちかど|street corner|길모퉁이
各地|かくち|various places|각지
建物|たてもの|building|건물
倉庫|そうこ|warehouse|창고
城|しろ|castle|성|とのさまの
百貨店|ひゃっかてん|department store|백화점
牧草|ぼくそう|pasture grass|목초
松|まつ|pine|소나무|木の名前
梅|うめ|plum tree|매화, 매실
芽|め|bud, sprout|싹|草や木の
種|たね|seed|씨
種類|しゅるい|kind, sort|종류
巣|す|nest|둥지|鳥の
害虫|がいちゅう|harmful insect|해충
漁業|ぎょぎょう|fishing industry|어업
生産|せいさん|production|생산|物を作る
材料|ざいりょう|ingredients, materials|재료
塩|しお|salt|소금
ご飯|ごはん|meal, cooked rice|밥
栄養|えいよう|nutrition|영양
給食|きゅうしょく|school lunch|급식
食器|しょっき|tableware|식기
衣服|いふく|clothing|의복
包帯|ほうたい|bandage|붕대
熱|ねつ|fever, heat|열
車輪|しゃりん|wheel|바퀴
水道管|すいどうかん|water pipe|수도관
印刷|いんさつ|printing|인쇄
矢印|やじるし|arrow (sign)|화살표
国旗|こっき|national flag|국기
千円札|せんえんさつ|1,000-yen bill|천 엔짜리 지폐
一億|いちおく|100 million|일억
一兆|いっちょう|one trillion|일조
大量|たいりょう|a large amount|대량
面積|めんせき|area (size)|면적
直径|ちょっけい|diameter|지름
時差|じさ|time difference|시차
以上|いじょう|or more, above|이상|それより多い
記録|きろく|record|기록
記念|きねん|commemoration|기념
辞典|じてん|dictionary|사전|ことばの
課題|かだい|task, assignment|과제
清書|せいしょ|clean copy|정서, 깨끗이 옮겨 쓰기|きれいにうつす
試合|しあい|match, game|시합
競争|きょうそう|competition|경쟁|勝ち負けをあらそう
参加|さんか|taking part|참가
司会|しかい|host, MC|사회(자)|番組を進める人
合唱|がっしょう|chorus|합창|みんなで歌う
芸人|げいにん|entertainer, comedian|예능인, 개그맨
灯台|とうだい|lighthouse|등대|海をてらす
案内|あんない|showing around, guiding|안내
散歩|さんぽ|a walk|산책
順番|じゅんばん|order, turn|순서, 차례
席|せき|seat|자리|すわるところ
欠席|けっせき|absence|결석
反省|はんせい|reflecting on mistakes|반성
訓練|くんれん|training|훈련
生徒|せいと|pupil|(중고등)학생
児童|じどう|child|아동|小学生など
仲間|なかま|companion|동료, 친구
孫|まご|grandchild|손주
夫|おっと|husband|남편
老人|ろうじん|elderly person|노인
氏名|しめい|full name|성명|フルネーム
国民|こくみん|citizens|국민
大臣|だいじん|minister|장관, 대신
長官|ちょうかん|agency head, secretary|장관, 청장|役所のトップ
選挙|せんきょ|election|선거
投票|とうひょう|voting|투표
戦争|せんそう|war|전쟁
海軍|かいぐん|navy|해군
兵隊|へいたい|soldier|병사, 군대
命令|めいれい|order, command|명령
道徳|どうとく|morals|도덕
良心|りょうしん|conscience|양심|悪いことを止める気持ち
共通|きょうつう|common, shared|공통
特別|とくべつ|special|특별
必要|ひつよう|necessary|필요
便利|べんり|convenient|편리
不便|ふべん|inconvenient|불편
無料|むりょう|free of charge|무료
副業|ふくぎょう|side job|부업
一周|いっしゅう|one lap|한 바퀴|ぐるっと回る
群れ|むれ|herd, flock|무리
郡|ぐん|county|군(행정 구역)|県の中の区分
香り|かおり|scent|향기
静か|しずか|quiet|조용함
低い|ひくい|low|낮다
浅い|あさい|shallow|얕다
好む|このむ|like, prefer|좋아하다
願う|ねがう|wish|바라다
求める|もとめる|seek, ask for|구하다, 요구하다
祝う|いわう|celebrate|축하하다
笑う|わらう|laugh|웃다
泣く|なく|cry|울다|なみだを流して
信じる|しんじる|believe|믿다
覚える|おぼえる|memorize|외우다
伝える|つたえる|tell, pass on|전하다
選ぶ|えらぶ|choose|고르다
借りる|かりる|borrow|빌리다
働く|はたらく|work|일하다
続ける|つづける|continue|계속하다
変わる|かわる|change|변하다|色が
改める|あらためる|revise, change|고치다, 바로잡다
残る|のこる|remain|남다
付ける|つける|attach|붙이다|ボタンを
包む|つつむ|wrap|싸다
結ぶ|むすぶ|tie|묶다
焼く|やく|bake, grill|굽다
照らす|てらす|light up|비추다
浴びる|あびる|bathe in|쐬다, 뒤집어쓰다
飛ぶ|とぶ|fly|날다|空を
連れる|つれる|take along|데리고 가다
例えば|たとえば|for example|예를 들면
大阪|おおさか|Osaka|오사카
京都府|きょうとふ|Kyoto Prefecture|교토부
奈良|なら|Nara|나라(지명)
滋賀|しが|Shiga|시가
岐阜|ぎふ|Gifu|기후(지명)|県の名前
新潟|にいがた|Niigata|니가타
富山|とやま|Toyama|도야마
福井|ふくい|Fukui|후쿠이
山梨|やまなし|Yamanashi|야마나시
茨城|いばらき|Ibaraki|이바라키
栃木|とちぎ|Tochigi|도치기
埼玉|さいたま|Saitama|사이타마
岡山|おかやま|Okayama|오카야마
愛媛|えひめ|Ehime|에히메
佐賀|さが|Saga|사가
長崎|ながさき|Nagasaki|나가사키
熊本|くまもと|Kumamoto|구마모토
鹿児島|かごしま|Kagoshima|가고시마
沖縄|おきなわ|Okinawa|오키나와
`,
// --- Year 5 ---
`
質問|しつもん|question|질문
経験|けいけん|experience|경험
準備|じゅんび|preparation|준비
技術|ぎじゅつ|technology, skill|기술
複雑|ふくざつ|complicated|복잡함
貿易|ぼうえき|trade between countries|무역
輸入|ゆにゅう|import|수입
政治|せいじ|politics|정치
歴史|れきし|history|역사
感謝|かんしゃ|gratitude|감사
新幹線|しんかんせん|bullet train|신칸센
虫眼鏡|むしめがね|magnifying glass|돋보기
提案|ていあん|proposal|제안
夢|ゆめ|dream|꿈
桜|さくら|cherry blossom|벚꽃
枝|えだ|branch|가지
布|ぬの|cloth|천
粉|こな|powder|가루
墓|はか|grave|무덤
毒|どく|poison|독
逆|ぎゃく|reverse|반대, 거꾸로
原因|げんいん|cause|원인
理解|りかい|understanding|이해
知識|ちしき|knowledge|지식
興味|きょうみ|interest|흥미
想像|そうぞう|imagination|상상|頭の中で
表現|ひょうげん|expression|표현
情報|じょうほう|information|정보
資料|しりょう|materials, data|자료|調べるための
内容|ないよう|content|내용
基本|きほん|basics|기본
規則|きそく|rule|규칙
条件|じょうけん|condition|조건
義務|ぎむ|duty|의무
責任|せきにん|responsibility|책임
制限|せいげん|limit|제한
禁止|きんし|prohibition|금지
許す|ゆるす|forgive, allow|용서하다, 허락하다
賛成|さんせい|agreement|찬성
授業|じゅぎょう|class, lesson|수업
講義|こうぎ|lecture|강의|大学の
成績|せいせき|grades|성적
得意|とくい|being good at|잘하는 것
指導|しどう|guidance|지도|教えみちびく
教師|きょうし|teacher|교사
校舎|こうしゃ|school building|학교 건물|教室がある建物
制服|せいふく|uniform|교복, 제복|学校や会社で着る
留学|りゅうがく|studying abroad|유학
志望|しぼう|wish, ambition|지망|行きたい、なりたい
職業|しょくぎょう|occupation|직업
営業|えいぎょう|(open for) business|영업
採用|さいよう|hiring|채용
製品|せいひん|product|제품
広告|こうこく|advertisement|광고
価格|かかく|price|가격
費用|ひよう|cost|비용
金額|きんがく|amount of money|금액
税金|ぜいきん|tax|세금
貯金|ちょきん|savings|저금
財産|ざいさん|property, fortune|재산
利益|りえき|profit|이익
損害|そんがい|damage, loss|손해
寄付|きふ|donation|기부
賞品|しょうひん|prize|상품, 경품|勝ってもらう物
建築|けんちく|architecture|건축
設計|せっけい|design, plan|설계
構造|こうぞう|structure|구조
住居|じゅうきょ|dwelling|주거
食堂|しょくどう|cafeteria|식당
非常口|ひじょうぐち|emergency exit|비상구
弁当|べんとう|boxed lunch|도시락
織物|おりもの|textile|직물
木綿|もめん|cotton|무명, 면
大型|おおがた|large-size|대형
銅像|どうぞう|bronze statue|동상
大仏|だいぶつ|great Buddha statue|대불
武士|ぶし|samurai|무사
総理大臣|そうりだいじん|prime minister|총리
独立|どくりつ|independence|독립
世紀|せいき|century|세기
過去|かこ|the past|과거
現在|げんざい|the present|현재
永遠|えいえん|eternity|영원
久しぶり|ひさしぶり|after a long time|오랜만
旧友|きゅうゆう|old friend|옛 친구|むかしからの
祖父|そふ|grandfather|할아버지
主婦|しゅふ|housewife|주부
個人|こじん|individual|개인|団体ではなく
団体|だんたい|group|단체
国際|こくさい|international|국제
伝統|でんとう|tradition|전통
習慣|しゅうかん|custom, habit|습관|毎日のくりかえし
日常|にちじょう|everyday life|일상
性格|せいかく|personality|성격|その人らしさ
精神|せいしん|spirit, mind|정신
状態|じょうたい|state, condition|상태
清潔|せいけつ|clean|청결
快適|かいてき|comfortable|쾌적
可能|かのう|possible|가능
絶対|ぜったい|absolutely|절대로
直接|ちょくせつ|directly|직접
程度|ていど|degree, extent|정도
平均|へいきん|average|평균
確率|かくりつ|probability|확률|おこりやすさ
仮定|かてい|assumption|가정(임시로 정함)|「もし」と考える
証明|しょうめい|proof|증명|正しいことを
検査|けんさ|inspection|검사
効果|こうか|effect|효과|ききめ
応用|おうよう|application (use)|응용
順序|じゅんじょ|order, sequence|순서
省略|しょうりゃく|omission|생략
文句|もんく|complaint|불평
評判|ひょうばん|reputation|평판
朝刊|ちょうかん|morning paper|조간|あさの新聞
出版|しゅっぱん|publishing|출판
修理|しゅうり|repair|수리
招待|しょうたい|invitation|초대|パーティーに
再会|さいかい|meeting again|재회|久しぶりに顔を見る
保護|ほご|protection|보호
事故|じこ|accident|사고|車などの
災害|さいがい|disaster|재해
犯人|はんにん|culprit|범인
殺虫剤|さっちゅうざい|insecticide|살충제
移動|いどう|moving|이동|場所を変える
往復|おうふく|round trip|왕복
停止|ていし|stop|정지
航海|こうかい|voyage|항해|船の旅
運河|うんが|canal|운하
山脈|さんみゃく|mountain range|산맥
衛星|えいせい|satellite|위성|地球を回る
圧力|あつりょく|pressure|압력
液体|えきたい|liquid|액체
酸素|さんそ|oxygen|산소
金属|きんぞく|metal|금속
鉱物|こうぶつ|mineral|광물|土の中の石など
肥料|ひりょう|fertilizer|비료
勢い|いきおい|force, momentum|기세
豊か|ゆたか|rich, abundant|풍부함
厚い|あつい|thick|두껍다|本が
貧しい|まずしい|poor|가난하다
喜ぶ|よろこぶ|be glad|기뻐하다
迷う|まよう|get lost, hesitate|헤매다, 망설이다
救う|すくう|rescue|구하다
防ぐ|ふせぐ|prevent|막다
支える|ささえる|support|받치다, 지탱하다
囲む|かこむ|surround|둘러싸다
耕す|たがやす|plow|(밭을) 갈다
飼う|かう|keep (a pet)|기르다|犬やねこを
編む|あむ|knit|뜨다, 엮다
混ぜる|まぜる|mix|섞다
比べる|くらべる|compare|비교하다
測る|はかる|measure|재다|長さを
確かめる|たしかめる|make sure|확인하다
示す|しめす|show, point out|나타내다, 보이다
述べる|のべる|state|말하다, 진술하다
断る|ことわる|refuse|거절하다
貸す|かす|lend|빌려주다
似る|にる|resemble|닮다|親子が
増える|ふえる|increase|늘다
減る|へる|decrease|줄다
余る|あまる|be left over|남다
燃える|もえる|burn|타다
暴れる|あばれる|rampage|날뛰다
罪|つみ|crime, sin|죄
`,
// --- Year 6 ---
`
晩|ばん|evening|저녁, 밤
毎晩|まいばん|every evening|매일 밤
映画|えいが|film, movie|영화
警察|けいさつ|police|경찰
簡単|かんたん|simple|간단함
経済|けいざい|economy|경제
法律|ほうりつ|law|법률
宇宙|うちゅう|universe, space|우주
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
冷蔵庫|れいぞうこ|refrigerator|냉장고
展覧会|てんらんかい|exhibition|전람회
牛乳|ぎゅうにゅう|milk|우유
砂糖|さとう|sugar|설탕
卵|たまご|egg|달걀, 알
傷|きず|wound, scratch|상처
絹|きぬ|silk|비단
領収書|りょうしゅうしょ|receipt|영수증
頭痛|ずつう|headache|두통
子供|こども|child|아이, 어린이
私立|しりつ|private (school)|사립|国や市がつくったのではない
机|つくえ|desk|책상
窓|まど|window|창문
針|はり|needle|바늘
宝|たから|treasure|보물
穴|あな|hole|구멍
胸|むね|chest|가슴
背中|せなか|back (body)|등
肺|はい|lung|폐|息をする
心臓|しんぞう|heart (organ)|심장
筋肉|きんにく|muscle|근육
頭脳|ずのう|brains, intellect|두뇌
視力|しりょく|eyesight|시력
空腹|くうふく|hunger|공복
食欲|しょくよく|appetite|식욕
姿|すがた|figure, appearance|모습
服装|ふくそう|clothes, dress|복장
口紅|くちべに|lipstick|립스틱
裏|うら|back side|뒤, 뒷면|表の反対
縦|たて|vertical, lengthwise|세로|横の反対
片方|かたほう|one of a pair|한쪽
階段|かいだん|stairs|계단
値段|ねだん|price|값
家賃|やちん|rent|집세
住宅|じゅうたく|housing|주택
看護師|かんごし|nurse|간호사
退院|たいいん|leaving the hospital|퇴원|病気がなおって帰る
消防署|しょうぼうしょ|fire station|소방서
県庁|けんちょう|prefectural office|현청
定期券|ていきけん|commuter pass|정기권
時刻|じこく|time (on the clock)|시각
臨時|りんじ|temporary, special|임시
翌日|よくじつ|the next day|다음 날
将来|しょうらい|the future|장래
就職|しゅうしょく|getting a job|취직
専門|せんもん|specialty|전문
担当|たんとう|being in charge|담당
株式会社|かぶしきがいしゃ|corporation|주식회사
金銭|きんせん|money|금전
資源|しげん|resources|자원
遺産|いさん|heritage, inheritance|유산
雑誌|ざっし|magazine|잡지
一冊|いっさつ|one book|책 한 권
一枚|いちまい|one sheet|한 장
著者|ちょしゃ|author|저자
歌詞|かし|lyrics|가사|うたの
朗読|ろうどく|reading aloud|낭독
字幕|じまく|subtitles|자막
模型|もけい|model|모형
縮尺|しゅくしゃく|scale (of a map)|축척
寸法|すんぽう|measurements|치수
拡大|かくだい|enlargement|확대
延長|えんちょう|extension|연장
沿岸|えんがん|coast|연안
地域|ちいき|area, region|지역
地層|ちそう|layer of earth|지층
満潮|まんちょう|high tide|만조
太陽系|たいようけい|solar system|태양계
樹木|じゅもく|trees|수목
蚕|かいこ|silkworm|누에
米俵|こめだわら|straw rice bag|쌀가마니
頂上|ちょうじょう|summit|정상
郷土|きょうど|hometown, local area|향토|ふるさと
鉄棒|てつぼう|horizontal bar (gym)|철봉
発射|はっしゃ|launch, firing|발사|ロケットを
操作|そうさ|operation (of a machine)|조작
故障|こしょう|breakdown|고장|きかいの
処理|しょり|processing|처리
対策|たいさく|measures (against)|대책
検討|けんとう|consideration|검토|よく考える
推理|すいり|deduction|추리
納得|なっとく|being convinced|납득
承知|しょうち|consent, knowing|승낙, 알고 있음
否定|ひてい|denial|부정(아니라고 함)
誤解|ごかい|misunderstanding|오해|かんちがい
混乱|こんらん|confusion|혼란
興奮|こうふん|excitement|흥분
秘密|ひみつ|secret|비밀
単純|たんじゅん|simple|단순
誠実|せいじつ|sincere|성실
成熟|せいじゅく|maturity|성숙
派手|はで|flashy|화려함
忠告|ちゅうこく|advice, warning|충고
宣伝|せんでん|publicity|선전, 홍보
創立|そうりつ|founding|창립
存在|そんざい|existence|존재
自己|じこ|oneself|자기|じぶんのこと
恩人|おんじん|benefactor|은인
敵|てき|enemy|적
親孝行|おやこうこう|being good to one's parents|효도
班長|はんちょう|group leader|반장
観衆|かんしゅう|spectators|관중|スポーツを見る人たち
権利|けんり|right (legal)|권리
憲法|けんぽう|constitution|헌법
内閣|ないかく|cabinet (government)|내각
政党|せいとう|political party|정당|選挙に出るグループ
革命|かくめい|revolution|혁명
同盟|どうめい|alliance|동맹
諸国|しょこく|various countries|여러 나라
天皇|てんのう|emperor (of Japan)|천황
皇后|こうごう|empress|황후
陛下|へいか|Your (His) Majesty|폐하
宗教|しゅうきょう|religion|종교
聖書|せいしょ|the Bible|성서|教会で読む
仁義|じんぎ|humanity and justice|인의
善悪|ぜんあく|good and evil|선악
盛ん|さかん|thriving, popular|왕성함, 번성함
若い|わかい|young|젊다|年が
異なる|ことなる|differ|다르다
座る|すわる|sit|앉다
並ぶ|ならぶ|line up|줄 서다
降りる|おりる|get off|내리다|電車を
割る|わる|break, divide|깨다, 나누다
巻く|まく|roll, wind|감다|マフラーを
干す|ほす|hang out to dry|말리다, 널다
垂れる|たれる|hang down, drip|늘어지다, 흘러내리다
閉める|しめる|close|닫다|ドアを
捨てる|すてる|throw away|버리다
探す|さがす|look for|찾다|ほしい物を
訪ねる|たずねる|visit|방문하다|家を
勤める|つとめる|work for|근무하다|会社に
従う|したがう|obey, follow|따르다
認める|みとめる|admit, recognize|인정하다
拝む|おがむ|pray, worship|절하다, 빌다
困る|こまる|be in trouble|곤란하다
忘れる|わすれる|forget|잊다
亡くなる|なくなる|pass away|돌아가시다|人が
至る|いたる|lead to, reach|이르다
舌|した|tongue|혀|口の中の
`,
// --- Secondary 1 ---
`
環境|かんきょう|environment|환경
冒険|ぼうけん|adventure|모험
豚|ぶた|pig|돼지
紫|むらさき|purple|보라색
炎|ほのお|flame|불꽃, 불길
握手|あくしゅ|handshake|악수
扱う|あつかう|handle, treat|다루다
嵐|あらし|storm|폭풍
偉い|えらい|great, admirable|훌륭하다, 위대하다
椅子|いす|chair|의자
違う|ちがう|be different, wrong|다르다, 틀리다
芋|いも|potato, yam|감자, 고구마류
日陰|ひかげ|shade|그늘, 응달
隠す|かくす|hide (something)|숨기다
影|かげ|shadow|그림자|光が当たるとできる
引っ越し|ひっこし|moving house|이사
応援|おうえん|cheering, support|응원
煙|けむり|smoke|연기
猿|さる|monkey|원숭이|木登りがうまい動物
鉛筆|えんぴつ|pencil|연필
汚い|きたない|dirty|더럽다
押す|おす|push|밀다, 누르다|ドアを
奥さん|おくさん|(someone's) wife|부인
俺|おれ|I (casual, male)|나 (남자가 쓰는 말)
お菓子|おかし|sweets, snack|과자
嫁|よめ|bride, wife|며느리, 신부
暇|ひま|free time|한가한 시간, 틈
靴下|くつした|socks|양말
蚊|か|mosquito|모기|夏に血をすう虫
紹介|しょうかい|introduction|소개|友だちを
怪獣|かいじゅう|monster|괴수
悔しい|くやしい|frustrating|분하다, 억울하다
皆さん|みなさん|everyone|여러분
蓋|ふた|lid|뚜껑|なべの
崖|がけ|cliff|벼랑, 절벽
柿|かき|persimmon|감|秋の果物
掛ける|かける|hang (something)|걸다|壁に絵を
甘い|あまい|sweet|달다
汗|あせ|sweat|땀
缶詰|かんづめ|canned food|통조림
乾く|かわく|become dry|마르다|洗った服が
勘違い|かんちがい|misunderstanding|착각
交換|こうかん|exchange|교환|プレゼントを
緩い|ゆるい|loose|느슨하다, 헐겁다
韓国|かんこく|South Korea|한국
図鑑|ずかん|illustrated guidebook|도감
祈る|いのる|pray|빌다, 기도하다
鬼|おに|ogre, demon|도깨비
将棋|しょうぎ|shogi, Japanese chess|일본 장기
偽物|にせもの|fake|가짜
大吉|だいきち|great luck (fortune slip)|대길
喫茶店|きっさてん|coffee shop|찻집, 카페
丘|おか|hill|언덕
巨大|きょだい|gigantic|거대
距離|きょり|distance|거리
挟む|はさむ|put between, pinch|끼우다, 집다
狭い|せまい|narrow, small|좁다
雑巾|ぞうきん|cleaning rag|걸레
緊張|きんちょう|tension, nervousness|긴장
偶然|ぐうぜん|by chance|우연
隅|すみ|corner|구석|部屋の
串|くし|skewer|꼬치, 꼬챙이|焼き鳥の
掘る|ほる|dig|파다|穴を
繰り返す|くりかえす|repeat|되풀이하다
知恵|ちえ|wisdom|지혜
蛍|ほたる|firefly|반딧불이
携帯|けいたい|mobile phone, carrying|휴대, 휴대폰|スマホなど
初詣|はつもうで|New Year shrine visit|새해 첫 참배
稽古|けいこ|practice, training|연습, 수련
休憩|きゅうけい|a break, rest|휴식, 휴게
鶏|にわとり|chicken|닭
迎える|むかえる|welcome, go to meet|맞이하다, 마중하다
隙間|すきま|gap|틈, 틈새
肩|かた|shoulder|어깨|体の
嫌い|きらい|disliked, hated|싫어함
真剣|しんけん|serious, earnest|진지함
賢い|かしこい|clever|영리하다, 현명하다
一生懸命|いっしょうけんめい|with all one's might|열심히
玄関|げんかん|entrance hall|현관
虎|とら|tiger|호랑이
枯れる|かれる|wither|시들다, 마르다|花が
太鼓|たいこ|drum|북|たたいて鳴らす
お互い|おたがい|each other|서로
江戸|えど|Edo (old Tokyo)|에도 (도쿄의 옛 이름)
洪水|こうずい|flood|홍수
申し込む|もうしこむ|apply, sign up|신청하다
日頃|ひごろ|usually, everyday|평소
昆虫|こんちゅう|insect|곤충
結婚|けっこん|marriage|결혼
紺色|こんいろ|navy blue|감색, 남색
洗剤|せんざい|detergent|세제|食器や服をあらうときの
削る|けずる|shave, sharpen|깎다
咲く|さく|bloom|(꽃이) 피다|花が
撮る|とる|take (a photo)|(사진을) 찍다|写真を
刺身|さしみ|sashimi, sliced raw fish|생선회
侍|さむらい|samurai|사무라이, 무사
餌|えさ|animal food, bait|먹이, 미끼
叱る|しかる|scold|꾸짖다, 혼내다
芝生|しばふ|lawn|잔디밭
斜め|ななめ|diagonal, slanting|비스듬함, 대각선
煮る|にる|boil, simmer|삶다, 조리다|おなべで
蛇|へび|snake|뱀
寂しい|さびしい|lonely|외롭다, 쓸쓸하다
趣味|しゅみ|hobby|취미
寿司|すし|sushi|초밥
半袖|はんそで|short sleeves|반소매
蹴る|ける|kick|차다
果汁|かじゅう|fruit juice|과즙
充電|じゅうでん|charging (a battery)|충전
柔道|じゅうどう|judo|유도
お巡りさん|おまわりさん|police officer|순경 아저씨
一緒|いっしょ|together|함께, 같이
化粧|けしょう|makeup|화장
詳しい|くわしい|detailed|자세하다
大丈夫|だいじょうぶ|all right, OK|괜찮음
畳|たたみ|tatami mat|다다미
お嬢さん|おじょうさん|young lady, daughter|아가씨, 따님
拭く|ふく|wipe|닦다|タオルで
飾る|かざる|decorate|장식하다, 꾸미다
触る|さわる|touch|만지다|手で
塩辛い|しおからい|salty|짜다
津波|つなみ|tsunami|쓰나미, 지진 해일
唇|くちびる|lips|입술
振る|ふる|wave, shake|흔들다|手を
寝る|ねる|sleep, lie down|자다, 눕다
地震|じしん|earthquake|지진|家がゆれる
刃物|はもの|knife, blade|칼, 날붙이
吹く|ふく|blow|불다|風が
酔う|よう|get drunk|취하다|お酒に
誰|だれ|who|누구
彼|かれ|he; boyfriend|그, 남자 친구
僕|ぼく|I (boys, men)|나 (남자)
娘|むすめ|daughter|딸
猫|ねこ|cat|고양이
姫|ひめ|princess|공주
桃|もも|peach|복숭아|あまいくだもの
爪|つめ|nail, claw|손톱, 발톱
髪|かみ|hair (on the head)|머리카락|頭に生える
肌|はだ|skin|피부, 살결
肘|ひじ|elbow|팔꿈치
腰|こし|lower back, waist|허리
腕|うで|arm|팔
脇|わき|side; armpit|옆, 겨드랑이
裸|はだか|naked|알몸
瞳|ひとみ|pupil, eyes|눈동자
涙|なみだ|tear|눈물
泥|どろ|mud|진흙
雷|かみなり|thunder|천둥, 벼락
杉|すぎ|Japanese cedar|삼나무|春に花粉がとぶ木
泡|あわ|bubble, foam|거품
棚|たな|shelf|선반
袋|ふくろ|bag, sack|봉지, 자루
扉|とびら|door|문
壁|かべ|wall|벽
瓶|びん|bottle|병|ガラスの
鈴|すず|small bell|방울
網|あみ|net|그물
籠|かご|basket|바구니
隣|となり|next to; next door|옆, 이웃
丼|どんぶり|rice bowl dish|덮밥
麺|めん|noodles|면, 국수|ラーメンやうどん
謎|なぞ|mystery, riddle|수수께끼
恋|こい|love, romance|사랑|人を好きになること
闇|やみ|darkness|어둠
お盆|おぼん|Bon festival; tray|오봉, 쟁반
帽子|ぼうし|hat, cap|모자|頭にかぶる
豆腐|とうふ|tofu|두부
切符|きっぷ|ticket|표
漫画|まんが|manga, comic|만화
廊下|ろうか|hallway|복도|教室の前の長い
お風呂|おふろ|bath|목욕, 욕조
普通|ふつう|normal, usual|보통
連絡|れんらく|contact|연락
先輩|せんぱい|senior (school, work)|선배
年齢|ねんれい|age|나이, 연령
途中|とちゅう|on the way, midway|도중
到着|とうちゃく|arrival|도착
突然|とつぜん|suddenly|갑자기
無駄|むだ|waste, useless|쓸데없음, 낭비
親戚|しんせき|relatives|친척
双子|ふたご|twins|쌍둥이
駐車|ちゅうしゃ|parking|주차|くるまをとめること
拍手|はくしゅ|applause|박수
乾杯|かんぱい|cheers, toast|건배|お酒を飲む前の
冷房|れいぼう|air conditioning|냉방
扇風機|せんぷうき|electric fan|선풍기
漬物|つけもの|pickles|절임, 장아찌
唐揚げ|からあげ|fried chicken|닭튀김, 가라아게
抹茶|まっちゃ|matcha|말차
忍者|にんじゃ|ninja|닌자
封筒|ふうとう|envelope|봉투
一匹|いっぴき|one (small animal)|한 마리
釣り|つり|fishing|낚시
曇り|くもり|cloudy|흐림
匂い|におい|smell|냄새|花のいい
見舞い|みまい|visit to a sick person|병문안
遅い|おそい|slow; late|느리다, 늦다
薄い|うすい|thin; weak, pale|얇다, 연하다
濃い|こい|strong, thick, dark|진하다|味や色が
怖い|こわい|scary|무섭다
凄い|すごい|amazing|굉장하다
忙しい|いそがしい|busy|바쁘다
珍しい|めずらしい|rare, unusual|드물다, 희귀하다
涼しい|すずしい|cool (weather)|시원하다, 선선하다
惜しい|おしい|so close; regrettable|아깝다, 아쉽다
羨ましい|うらやましい|envious|부럽다
騒ぐ|さわぐ|make noise|떠들다
占う|うらなう|tell fortunes|점치다
狙う|ねらう|aim at|노리다, 겨누다
贈る|おくる|give (a present)|선물하다, 보내다|花やプレゼントを
脱ぐ|ぬぐ|take off (clothes)|벗다
抜く|ぬく|pull out|뽑다, 빼다
貼る|はる|stick, paste|붙이다|切手やポスターを
塗る|ぬる|paint, spread on|칠하다, 바르다
踏む|ふむ|step on|밟다
盗む|ぬすむ|steal|훔치다
渡る|わたる|cross over|건너다
払う|はらう|pay|지불하다
敷く|しく|spread, lay out|깔다
磨く|みがく|polish, brush|닦다, 갈다
頼む|たのむ|ask, request|부탁하다
悩む|なやむ|worry|고민하다
黙る|だまる|fall silent|입을 다물다
戻る|もどる|go back, return|되돌아가다
沈む|しずむ|sink|가라앉다, 지다
浮く|うく|float|뜨다
揺れる|ゆれる|shake, sway|흔들리다
溶ける|とける|melt, dissolve|녹다|氷やバターが
離れる|はなれる|move away from|떨어지다, 멀어지다
逃げる|にげる|run away|도망치다
倒れる|たおれる|fall over|쓰러지다
泊まる|とまる|stay overnight|묵다, 숙박하다|ホテルに
痩せる|やせる|lose weight|살이 빠지다, 마르다
褒める|ほめる|praise|칭찬하다
飽きる|あきる|get tired of|질리다, 싫증 나다
埋める|うめる|bury, fill in|묻다, 메우다
着替える|きがえる|change clothes|옷을 갈아입다
与える|あたえる|give|주다
苗|なえ|seedling|모종
幅|はば|width|폭, 너비
癖|くせ|habit|버릇
翼|つばさ|wing|날개
粒|つぶ|grain, drop|알, 알갱이
枠|わく|frame, limit|틀, 테두리|窓の
寮|りょう|dormitory|기숙사|学生がいっしょに住む
妊婦|にんぷ|pregnant woman|임신부
湧く|わく|gush out, well up|솟다|温泉が
旦那|だんな|husband|남편
`,
// --- Secondary 2 ---
`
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
睡眠|すいみん|sleep|수면
疲労|ひろう|fatigue|피로|つかれ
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
瓦|かわら|roof tile|기와
沢|さわ|mountain stream|얕은 계곡물, 습지
宛先|あてさき|address (on mail)|수신처, 받는 사람 주소
依頼|いらい|request|의뢰|仕事をたのむこと
行為|こうい|act, deed|행위|人がすること
語彙|ごい|vocabulary|어휘
維持|いじ|maintenance|유지|今のままにしておくこと
慰める|なぐさめる|comfort, console|위로하다
緯度|いど|latitude|위도|地図の横の線
鋭い|するどい|sharp|날카롭다
免疫|めんえき|immunity|면역
閲覧|えつらん|reading, browsing|열람
宴会|えんかい|banquet, party|연회
縁側|えんがわ|Japanese veranda|툇마루
凹む|へこむ|be dented|움푹 들어가다
殴る|なぐる|punch, hit|때리다
記憶|きおく|memory|기억
臆病|おくびょう|cowardly, timid|겁이 많음
十字架|じゅうじか|cross|십자가
渦|うず|whirlpool, swirl|소용돌이
箇所|かしょ|place, spot|곳, 군데
稼ぐ|かせぐ|earn money|(돈을) 벌다
牙|きば|fang|송곳니, 엄니
優雅|ゆうが|elegant|우아
警戒|けいかい|caution, guard|경계|あぶないので気をつける
塊|かたまり|lump|덩어리
潰す|つぶす|crush|으깨다, 부수다
生涯|しょうがい|one's lifetime|생애, 일생|うまれてから死ぬまで
垣根|かきね|hedge, fence|울타리
貝殻|かいがら|seashell|조가비, 조개껍데기
比較|ひかく|comparison|비교|くらべること
輪郭|りんかく|outline|윤곽
収穫|しゅうかく|harvest|수확|野菜やくだものを
顎|あご|chin, jaw|턱
括弧|かっこ|brackets|괄호|( ) の記号
渇く|かわく|be thirsty|(목이) 마르다|のどが
鎌倉|かまくら|Kamakura (old capital)|가마쿠라
刈る|かる|cut (grass), mow|베다, 깎다|草を
肝臓|かんぞう|liver|간
冠|かんむり|crown|관, 왕관
欠陥|けっかん|defect|결함|悪いところ
患者|かんじゃ|patient|환자
勇敢|ゆうかん|brave|용감|こわがらない
勧める|すすめる|recommend|권하다|良いと思う物を
歓迎|かんげい|welcome|환영
含む|ふくむ|contain, include|포함하다
企業|きぎょう|company, business|기업|会社など
歌舞伎|かぶき|kabuki theater|가부키
既に|すでに|already|이미
幾つ|いくつ|how many|몇 개
騎士|きし|knight|기사|馬に乗ってたたかう人
詐欺|さぎ|fraud, scam|사기
行儀|ぎょうぎ|manners|예의범절
菊|きく|chrysanthemum|국화|秋の花
返却|へんきゃく|return (of an item)|반납, 반환
脚本|きゃくほん|script, screenplay|각본
嗅ぐ|かぐ|smell, sniff|냄새를 맡다|鼻で
拒否|きょひ|refusal|거부
証拠|しょうこ|evidence|증거
狂う|くるう|go mad, go wrong|미치다, 이상해지다
状況|じょうきょう|situation|상황|今のようす
恐ろしい|おそろしい|terrifying|무섭다, 두렵다
細菌|さいきん|bacteria|세균|目に見えない小さな生物
駆ける|かける|run, dash|달리다, 뛰다|馬が野原を
刑事|けいじ|police detective|형사|犯人をさがす人
茎|くき|stem|줄기
傾く|かたむく|lean, tilt|기울다
派遣|はけん|dispatch (of staff)|파견
雇う|やとう|hire|고용하다
娯楽|ごらく|entertainment|오락
囲碁|いご|go (board game)|바둑|白と黒の石のゲーム
甲羅|こうら|(turtle's) shell|등딱지
攻める|せめる|attack|공격하다|敵のしろを
変更|へんこう|change, alteration|변경
肯定|こうてい|affirmation|긍정|「はい」と言うこと
荒れる|あれる|be rough, stormy|거칠어지다, 사나워지다
郊外|こうがい|suburbs|교외|都市のまわり
硬い|かたい|hard, stiff|단단하다, 딱딱하다|石のように
溝|みぞ|ditch, groove|도랑, 홈
綱引き|つなひき|tug of war|줄다리기
原稿|げんこう|manuscript, draft|원고|作文や本の
購入|こうにゅう|purchase|구입
豪雨|ごうう|torrential rain|호우
残酷|ざんこく|cruel|잔혹
鎖|くさり|chain|쇠사슬
盆栽|ぼんさい|bonsai|분재
色彩|しきさい|color, hue|색채
開催|かいさい|holding (an event)|개최
万歳|ばんざい|hurray!|만세
検索|けんさく|search (online)|검색
酢|す|vinegar|식초|すっぱい調味料
伺う|うかがう|ask, visit (humble)|여쭙다, 찾아뵙다
福祉|ふくし|welfare|복지
選択肢|せんたくし|choices, options|선택지
施設|しせつ|facility|시설
雌|めす|female (animal)|암컷
湿度|しつど|humidity|습도
狩り|かり|hunting|사냥|動物をとる
特殊|とくしゅ|special, particular|특수
真珠|しんじゅ|pearl|진주
呪文|じゅもん|magic spell|주문
優秀|ゆうしゅう|excellent|우수
悪臭|あくしゅう|bad smell|악취
渋い|しぶい|bitter, astringent|떫다
叔父|おじ|uncle|삼촌, 외삼촌|親の弟
塾|じゅく|cram school|학원
上旬|じょうじゅん|first ten days of a month|상순, 초순
召し上がる|めしあがる|eat, drink (honorific)|드시다
起床|きしょう|getting up|기상|朝、目がさめて
上昇|じょうしょう|rise, increase|상승
沼|ぬま|swamp|늪
症状|しょうじょう|symptom|증상|病気の
交渉|こうしょう|negotiation|교섭, 협상|相手と話し合う
車掌|しゃしょう|train conductor|(열차) 차장
焦げる|こげる|get burned, scorched|타다, 눋다
憧れる|あこがれる|long for, admire|동경하다
鐘|かね|bell|종|お寺で鳴らす
譲る|ゆずる|give up (a seat), yield|양보하다, 물려주다
伸びる|のびる|grow longer, stretch|자라다, 늘어나다|かみの毛が
芯|しん|core, pencil lead|심|えんぴつの中の黒い所
紳士|しんし|gentleman|신사|上品な男の人
診察|しんさつ|medical examination|진찰
審判|しんぱん|referee, umpire|심판
尋ねる|たずねる|ask, inquire|묻다|道を
炊く|たく|cook (rice)|(밥을) 짓다|ごはんを
妊娠|にんしん|pregnancy|임신
是非|ぜひ|by all means|꼭, 부디
一斉|いっせい|all at once|일제히|みんな同時に
姓名|せいめい|full name|성명|山田太郎など
花婿|はなむこ|bridegroom|신랑
国籍|こくせき|nationality|국적
申請|しんせい|application, request|신청|役所などに
分析|ぶんせき|analysis|분석
仙人|せんにん|mountain hermit|신선|山にすむふしぎなおじいさん
便箋|びんせん|letter paper|편지지
推薦|すいせん|recommendation|추천|いいと思う人をえらんで
基礎|きそ|basis, basics|기초|ものごとの土台
別荘|べっそう|holiday house|별장
遭難|そうなん|accident (sea or mountain)|조난
葬式|そうしき|funeral|장례식
水槽|すいそう|fish tank|수조, 어항
乾燥|かんそう|dryness|건조|水分がないこと
海藻|かいそう|seaweed|해조, 해초|わかめやこんぶなど
海賊|かいぞく|pirate|해적
滞在|たいざい|stay (in a place)|체류
頂戴|ちょうだい|please give me|주세요
選択|せんたく|choice|선택|いくつかの中からえらぶこと
食卓|しょくたく|dining table|식탁|ごはんのテーブル
大胆|だいたん|bold|대담함
冷淡|れいたん|cold, indifferent|냉담함
極端|きょくたん|extreme|극단적임
花壇|かだん|flower bed|화단
一致|いっち|match, agreement|일치
幼稚|ようち|childish|유치함
愚痴|ぐち|complaint, grumbling|푸념
貯蓄|ちょちく|savings|저축
抽選|ちゅうせん|drawing lots|추첨
彫刻|ちょうこく|sculpture|조각
聴衆|ちょうしゅう|audience|청중
墜落|ついらく|(plane) crash|추락
抵抗|ていこう|resistance|저항
皇帝|こうてい|emperor|황제|ナポレオンなどの位
訂正|ていせい|correction|정정
探偵|たんてい|detective|탐정
堤防|ていぼう|embankment|제방, 둑
指摘|してき|pointing out|지적|まちがいを教えること
一滴|いってき|one drop|한 방울
哲学|てつがく|philosophy|철학
徹夜|てつや|all-nighter|밤샘
宮殿|きゅうでん|palace|궁전
激怒|げきど|rage|격노
透明|とうめい|transparent|투명
塔|とう|tower|탑|五重の
戦闘|せんとう|battle|전투|てきとたたかうこと
監督|かんとく|director; coach|감독
整頓|せいとん|tidying|정돈
鈍感|どんかん|insensitive, dull|둔감함
柔軟|じゅうなん|flexible|유연함
排除|はいじょ|removal, exclusion|배제
廃止|はいし|abolition|폐지
栽培|さいばい|growing (plants)|재배
罰金|ばっきん|fine (money)|벌금
伴奏|ばんそう|accompaniment|반주
一般|いっぱん|general|일반
販売|はんばい|sales|판매
運搬|うんぱん|transport|운반
範囲|はんい|range|범위
繁栄|はんえい|prosperity|번영|国や町がさかんになること
円盤|えんばん|disc|원반
被害|ひがい|damage, harm|피해
描写|びょうしゃ|description, depiction|묘사
砂浜|すなはま|sandy beach|모래사장
敏感|びんかん|sensitive|민감함
皮膚|ひふ|skin (medical)|피부
楽譜|がくふ|sheet music|악보
紛失|ふんしつ|loss (of a thing)|분실
雰囲気|ふんいき|atmosphere, mood|분위기
人柄|ひとがら|personality|인품
逮捕|たいほ|arrest|체포
募集|ぼしゅう|recruitment|모집
名簿|めいぼ|name list|명부, 명단
細胞|さいぼう|cell (biology)|세포
貧乏|びんぼう|poor|가난함
寝坊|ねぼう|oversleeping|늦잠
素朴|そぼく|simple, unaffected|소박함
平凡|へいぼん|ordinary|평범함
指紋|しもん|fingerprint|지문|ゆび先のもよう
免許|めんきょ|license|면허
活躍|かつやく|active success|활약
愉快|ゆかい|pleasant, fun|유쾌함
唯一|ゆいいつ|the only one|유일
余裕|よゆう|room to spare|여유
英雄|えいゆう|hero|영웅
名誉|めいよ|honor|명예
妖怪|ようかい|yokai, monster|요괴
空欄|くうらん|blank (to fill in)|빈칸, 공란
恐竜|きょうりゅう|dinosaur|공룡
終了|しゅうりょう|end|종료|試合や番組がおわること
同僚|どうりょう|colleague|동료
治療|ちりょう|treatment|치료
破裂|はれつ|burst|파열
暖炉|だんろ|fireplace|벽난로
新郎|しんろう|groom (at a wedding)|신랑|結婚する男の人
粗い|あらい|rough, coarse|거칠다, 성기다|粉のつぶやあみの目が
憎い|にくい|hateful|밉다
爽やか|さわやか|refreshing|상쾌함, 산뜻함
潜る|もぐる|dive|잠수하다|海の中に
誓う|ちかう|swear, vow|맹세하다
耐える|たえる|endure|견디다|痛みや寒さに
濁る|にごる|get cloudy, muddy|탁해지다, 흐려지다
奪う|うばう|take by force|빼앗다
嘆く|なげく|lament|한탄하다
弾む|はずむ|bounce|튀다
鍛える|きたえる|train, strengthen|단련하다
挑む|いどむ|take on (a challenge)|도전하다
超える|こえる|exceed|넘다, 초과하다|人口が百万人を
跳ねる|はねる|jump, splash|뛰다, 튀다
締める|しめる|tighten, tie|죄다, 매다|ネクタイやベルトを
溺れる|おぼれる|drown|물에 빠지다
添える|そえる|add, attach|곁들이다
賭ける|かける|bet|걸다, 내기하다|お金を
凍る|こおる|freeze|얼다
粘る|ねばる|be sticky; persist|끈적거리다, 끈기 있게 버티다
迫る|せまる|draw near, press|다가오다, 닥치다
剥がす|はがす|peel off|벗기다, 떼다
縛る|しばる|tie up|묶다
茂る|しげる|grow thick|우거지다
唾液|だえき|saliva|침, 타액
`,
// --- Secondary 3 ---
`
咽頭|いんとう|pharynx|인두(목구멍)
戯曲|ぎきょく|drama, play|희곡
逸話|いつわ|anecdote|일화
余韻|よいん|lingering feeling|여운
怨念|おんねん|deep grudge|원한
艶|つや|gloss, shine|윤기, 광택|みがくと出る光
旺盛|おうせい|vigorous, full of|왕성
欧州|おうしゅう|Europe|유럽
乙女|おとめ|maiden|소녀, 처녀
苛立つ|いらだつ|get irritated|초조해하다, 짜증 나다
飢餓|きが|starvation|기아
誘拐|ゆうかい|kidnapping|유괴
該当|がいとう|corresponding, applicable|해당|条件に合う
概念|がいねん|concept|개념
骸骨|がいこつ|skeleton|해골
核兵器|かくへいき|nuclear weapon|핵무기
間隔|かんかく|interval, spacing|간격|物と物のあいだ
獲得|かくとく|gaining, winning|획득
威嚇|いかく|threat, intimidation|위협
山岳|さんがく|mountains|산악
葛藤|かっとう|inner conflict|갈등
釜|かま|iron pot, rice cooker|솥|ご飯をたく道具
貫く|つらぬく|pierce, carry through|꿰뚫다, 관철하다
召喚|しょうかん|summons|소환
寛大|かんだい|generous, tolerant|관대
還元|かんげん|giving back, restoring|환원
軍艦|ぐんかん|warship|군함
軌道|きどう|orbit, track|궤도|星や電車が通るところ
放棄|ほうき|abandonment|포기|権利などを捨てる
近畿|きんき|Kinki region|긴키 (지방)
便宜|べんぎ|convenience, accommodation|편의
模擬|もぎ|mock, simulated|모의
虐待|ぎゃくたい|abuse, mistreatment|학대
及ぶ|およぶ|reach, extend to|미치다, 이르다
臼|うす|mortar (for rice cakes)|절구|もちをつく道具
窮屈|きゅうくつ|cramped, tight|비좁음, 답답함
空虚|くうきょ|empty, hollow|공허
制御|せいぎょ|control|제어
凶悪|きょうあく|vicious, brutal|흉악
海峡|かいきょう|strait|해협
脅す|おどす|threaten|위협하다, 협박하다
信仰|しんこう|religious faith|신앙|神や仏を思う心
凝る|こる|get stiff, be absorbed in|뻐근하다, 열중하다
琴|こと|koto (Japanese harp)|고토(일본식 거문고)|つめではじく日本の楽器
僅か|わずか|only a little|조금, 불과
襟|えり|collar|옷깃
愚か|おろか|foolish|어리석음
待遇|たいぐう|treatment, pay|대우
勲章|くんしょう|medal, decoration|훈장
掲載|けいさい|publication (in print)|게재
継続|けいぞく|continuation|계속
桁|けた|digit|자릿수
傑作|けっさく|masterpiece|걸작
倹約|けんやく|thrift|검약, 절약
兼ねる|かねる|serve as both|겸하다
拳銃|けんじゅう|handgun|권총
軒|のき|eaves|처마
首都圏|しゅとけん|Tokyo metropolitan area|수도권
堅実|けんじつ|steady, reliable|견실
貢献|こうけん|contribution|공헌
顕微鏡|けんびきょう|microscope|현미경
幻|まぼろし|phantom, illusion|환상, 환영
孤独|こどく|loneliness, solitude|고독
誇る|ほこる|be proud of|자랑하다
顧問|こもん|adviser|고문
覚悟|かくご|resolve, readiness|각오
孔子|こうし|Confucius|공자|「論語」の思想家
巧み|たくみ|skillful|교묘함, 능숙함
反抗|はんこう|rebellion, defiance|반항|親や先生に逆らう
恒例|こうれい|annual custom|연례 행사|毎年決まって行う
控える|ひかえる|refrain from|삼가다
絞る|しぼる|wring, squeeze|짜다, 쥐어짜다|ぬれたタオルを
項目|こうもく|item, heading|항목
発酵|はっこう|fermentation|발효|みそやパンを作る時
克服|こくふく|overcoming|극복
駒|こま|(shogi) piece|(장기의) 말|将棋で動かす
恨む|うらむ|resent, bear a grudge|원망하다
魂|たましい|soul|혼, 영혼
音沙汰|おとさた|news (from someone)|소식, 연락
挫折|ざせつ|setback, failure|좌절
砕く|くだく|smash, crush|부수다, 깨뜨리다
書斎|しょさい|study (room)|서재
負債|ふさい|debt|부채, 빚|返すべきお金
柵|さく|fence, railing|울타리, 목책|牧場を囲む
錯覚|さっかく|illusion, misperception|착각
擦り傷|すりきず|scrape, graze|찰과상
悲惨|ひさん|tragic, miserable|비참
斬新|ざんしん|novel, original|참신
趣旨|しゅし|aim, gist|취지|話や会の目的
樹脂|じゅし|resin, plastic|수지
軸|じく|axis|축
疾患|しっかん|disease|질환
執筆|しっぴつ|writing (a book)|집필
漆|うるし|lacquer|옻, 옻칠
遮る|さえぎる|block, interrupt|가로막다, 차단하다
解釈|かいしゃく|interpretation|해석
腫れる|はれる|swell|붓다|虫にさされて
需要|じゅよう|demand|수요|供給の反対
囚人|しゅうじん|prisoner|죄수
報酬|ほうしゅう|reward, pay|보수
醜い|みにくい|ugly|추하다, 못생기다|美しくない
襲う|おそう|attack|덮치다, 습격하다
自粛|じしゅく|self-restraint|자숙
循環|じゅんかん|circulation, cycle|순환
潤う|うるおう|be moistened|촉촉해지다
庶民|しょみん|ordinary people|서민
師匠|ししょう|master, teacher|스승|弟子に教える人
肖像|しょうぞう|portrait|초상
和尚|おしょう|Buddhist priest|스님
不祥事|ふしょうじ|scandal|불상사
名称|めいしょう|name, title|명칭
訴訟|そしょう|lawsuit|소송
結晶|けっしょう|crystal|결정체|雪の
奨学金|しょうがくきん|scholarship|장학금
表彰|ひょうしょう|official commendation|표창
弁償|べんしょう|compensation (for damage)|변상
浄化|じょうか|purification|정화
過剰|かじょう|excess|과잉|多すぎる
錠剤|じょうざい|tablet, pill|알약, 정제
増殖|ぞうしょく|multiplication, spread|증식
屈辱|くつじょく|humiliation|굴욕
目尻|めじり|outer corner of the eye|눈꼬리
侵略|しんりゃく|invasion|침략
浸す|ひたす|soak, dip|담그다, 적시다
慎重|しんちょう|careful, prudent|신중|よく注意して
尽くす|つくす|devote oneself, exhaust|다하다
陣地|じんち|military position|진지
腎臓|じんぞう|kidney|신장, 콩팥
純粋|じゅんすい|pure|순수
衰える|おとろえる|weaken, decline|쇠하다, 약해지다
遂げる|とげる|accomplish|이루다, 완수하다
穂|ほ|ear (of grain)|이삭|米や麦の
裾|すそ|hem|옷자락
塀|へい|wall, fence (outside)|담|家のまわりの
墨|すみ|(calligraphy) ink|먹|筆で書くときの
岬|みさき|cape (land)|곶
柳|やなぎ|willow|버드나무
藤|ふじ|wisteria|등나무|むらさきの花がたれる
霜|しも|frost|서리
峠|とうげ|mountain pass|고개
湾|わん|bay|만|陸に入りこんだ海
暦|こよみ|calendar|달력, 책력
堀|ほり|moat|해자|城のまわりの
麓|ふもと|foot of a mountain|산기슭
又は|または|or|또는
但し|ただし|however, provided that|단, 다만
征服|せいふく|conquest|정복|力で国をしたがえること
消火栓|しょうかせん|fire hydrant|소화전
実践|じっせん|practice (doing it)|실천|考えを行動にうつすこと
旋回|せんかい|circling, turning|선회
阻止|そし|stopping, blocking|저지
措置|そち|measures, steps|조치
挿絵|さしえ|(book) illustration|삽화
喪失|そうしつ|loss|상실
催促|さいそく|urging, reminder|재촉
即座|そくざ|on the spot|즉석, 즉각
俗語|ぞくご|slang|속어
胎児|たいじ|fetus|태아|お母さんのおなかの中の
怠惰|たいだ|lazy|나태함
開拓|かいたく|opening up (land)|개척
委託|いたく|entrusting|위탁
承諾|しょうだく|consent|승낙
破綻|はたん|collapse, failure|파탄
緻密|ちみつ|precise, detailed|치밀함
家畜|かちく|farm animals|가축
秩序|ちつじょ|order|질서
窒素|ちっそ|nitrogen|질소
折衷|せっちゅう|blend, compromise|절충
焼酎|しょうちゅう|shochu (spirit)|소주
陳列|ちんれつ|display|진열
貝塚|かいづか|shell mound|패총, 조개더미
贈呈|ぞうてい|presentation (of a gift)|선물로 드림, 증정
法廷|ほうてい|court of law|법정|裁判をする所
邸宅|ていたく|mansion|저택
料亭|りょうてい|fine Japanese restaurant|고급 요릿집
救命艇|きゅうめいてい|lifeboat|구명정
撤退|てったい|withdrawal|철수
吐息|といき|sigh, breath|한숨
奴隷|どれい|slave|노예
追悼|ついとう|mourning, memorial|추도
搭乗|とうじょう|boarding (a plane)|탑승|飛行機に
病棟|びょうとう|hospital ward|병동
沸騰|ふっとう|boiling|끓어오름, 비등
胴体|どうたい|torso, body|동체, 몸통
匿名|とくめい|anonymous|익명|だれが書いたかわからない
貪欲|どんよく|greedy|탐욕스러움
捻挫|ねんざ|sprain|염좌, 삠
把握|はあく|grasp, understanding|파악
制覇|せいは|conquest; winning it all|제패
老婆|ろうば|old woman (can sound rude)|노파 (낮추는 느낌)
罵声|ばせい|abuse, jeers|욕설, 욕하는 소리
媒体|ばいたい|medium, media|매체
賠償|ばいしょう|compensation|배상
船舶|せんぱく|ships, vessels|선박
植木鉢|うえきばち|flowerpot|화분
伐採|ばっさい|felling trees|벌채
派閥|はばつ|faction|파벌
氾濫|はんらん|flooding|범람|川の水があふれること
湖畔|こはん|lakeside|호반, 호숫가
斑点|はんてん|spots|반점
野蛮|やばん|savage|야만
王妃|おうひ|queen (king's wife)|왕비
披露|ひろう|showing, announcing|공개함, 선보임|人に見せること
石碑|せきひ|stone monument|비석
尾行|びこう|tailing, shadowing|미행
頻繁|ひんぱん|frequent|빈번함
扶養|ふよう|supporting (family)|부양|家族をやしなうこと
訃報|ふほう|news of a death|부고|人がなくなった知らせ
古墳|こふん|ancient burial mound|고분
合併|がっぺい|merger|합병
貨幣|かへい|money, currency|화폐
隠蔽|いんぺい|cover-up|은폐
普遍|ふへん|universal|보편|どこでもだれにでも当てはまること
店舗|てんぽ|store|점포|デパートやコンビニなど
奉仕|ほうし|service|봉사
年俸|ねんぽう|annual salary|연봉
模倣|もほう|imitation|모방
大砲|たいほう|cannon|대포
脂肪|しぼう|fat|지방(기름)|体につくあぶら
解剖|かいぼう|dissection|해부
傍聴|ぼうちょう|attending (a trial)|방청|裁判を見て聞くこと
陰謀|いんぼう|plot, conspiracy|음모
沈没|ちんぼつ|sinking (of a ship)|침몰
麻酔|ますい|anesthesia|마취
摩擦|まさつ|friction|마찰
鼓膜|こまく|eardrum|고막
消耗|しょうもう|wearing out, using up|소모
猛烈|もうれつ|fierce, intense|맹렬함
鍛冶屋|かじや|blacksmith|대장장이, 대장간
厄介|やっかい|troublesome|성가심, 귀찮음
比喩|ひゆ|figure of speech|비유
金融|きんゆう|finance|금융
歌謡曲|かようきょく|(older) Japanese pop song|가요
藍色|あいいろ|indigo blue|남색, 쪽빛
僧侶|そうりょ|Buddhist monk|승려
捕虜|ほりょ|prisoner of war|포로
猟師|りょうし|hunter|사냥꾼|山で鳥やけものをとる人
倫理|りんり|ethics|윤리
浪費|ろうひ|waste (of money)|낭비
励ます|はげます|encourage|격려하다
漏れる|もれる|leak|새다
崩れる|くずれる|crumble, collapse|무너지다
膨らむ|ふくらむ|swell|부풀다
抱える|かかえる|hold in one's arms|껴안다, 떠안다
縫う|ぬう|sew|꿰매다, 바느질하다
滅びる|ほろびる|be ruined, die out|멸망하다
漂う|ただよう|drift, float|떠돌다, 감돌다
覆う|おおう|cover|덮다
偏る|かたよる|be unbalanced, lean|치우치다
据える|すえる|set in place|설치하다, 앉히다
捜す|さがす|search for (missing)|찾다|いなくなった人を
捉える|とらえる|grasp, capture|파악하다, 포착하다|意味や特ちょうを
訴える|うったえる|sue; appeal|고소하다, 호소하다
澄む|すむ|become clear|맑아지다|水や空気が
伏せる|ふせる|lay face down|엎다, 엎드리다
癒やす|いやす|heal, soothe|치유하다, 달래다
抑える|おさえる|hold back, control|억누르다, 억제하다|気持ちや数を
`,
// --- Secondary 4 ---
`
憂鬱|ゆううつ|gloom|우울
曖昧|あいまい|vague|애매함
煎餅|せんべい|rice cracker|센베이
鬱陶しい|うっとうしい|gloomy, tiresome|성가시다
硝酸|しょうさん|nitric acid|질산|薬品の名前
楼閣|ろうかく|tower, palace building|누각
亜熱帯|あねったい|subtropics|아열대
哀愁|あいしゅう|sorrow, melancholy|애수
畏敬|いけい|awe, reverence|경외
大尉|たいい|captain (army)|대위|軍人の位
萎縮|いしゅく|shrinking, withering|위축
壱万円|いちまんえん|10,000 yen (on banknotes)|일만 엔|お札に書いてある字で
婚姻|こんいん|marriage (legal)|혼인
淫雨|いんう|long, unwelcome rain|궂은비, 음우|いつまでもふりつづく
小唄|こうた|short shamisen song|고우타 (샤미센 반주의 짧은 노래)
畝|うね|ridge (in a field)|밭이랑
浦|うら|inlet, bay|포구|海が陸に入りこんだ所
詠む|よむ|compose (a poem)|(시를) 읊다, 짓다|和歌を
満悦|まんえつ|great satisfaction|매우 만족함
謁見|えっけん|audience (with a king)|알현
翁|おきな|old man|노인, 영감
虞|おそれ|risk, fear (legal)|우려|悪いことが起こる心配
卸値|おろしね|wholesale price|도매가
佳作|かさく|honorable mention|가작
災禍|さいか|disaster|재앙, 재난
寡黙|かもく|taciturn|과묵|口数が少ない
楷書|かいしょ|block-style script|해서
俳諧|はいかい|haikai (comic linked verse)|하이카이 (일본의 해학적 시가)
弾劾|だんがい|impeachment|탄핵
感慨|かんがい|deep emotion|감개
喝采|かっさい|applause, cheers|갈채
褐色|かっしょく|brown|갈색
管轄|かんかつ|jurisdiction|관할
且つ|かつ|and also, moreover|또한, 동시에|「その上」の意味
堪忍|かんにん|patience, forgiveness|참고 용서함
納棺|のうかん|placing in a coffin|입관
約款|やっかん|contract terms|약관
閑散|かんさん|quiet, deserted|한산|客が少ない様子
遺憾|いかん|regret|유감
愛玩|あいがん|loving (as a pet)|애완
一周忌|いっしゅうき|first anniversary of a death|일주기
毀損|きそん|damage, defamation|훼손
朽ちる|くちる|rot, decay|썩다
糾弾|きゅうだん|denunciation|규탄|罪を責めること
享受|きょうじゅ|enjoyment (of benefits)|누림, 향유|自由や利益を
恭しい|うやうやしい|respectful, reverent|공손하다
矯正|きょうせい|correction, straightening|교정|歯ならびを直す
暁|あかつき|dawn|새벽
一斤|いっきん|one loaf (of bread)|식빵 한 덩어리
錦|にしき|brocade|비단
謹賀新年|きんがしんねん|Happy New Year (on cards)|근하신년
吟味|ぎんみ|close examination|음미, 잘 살펴봄
危惧|きぐ|misgivings, fear|우려, 걱정|悪い結果を心配する
薫風|くんぷう|balmy early-summer breeze|훈풍
拝啓|はいけい|Dear ... (letter opening)|배계 (편지 첫머리 인사말)|手紙の始めの言葉
慶祝|けいしゅく|celebration|경축
憧憬|しょうけい|longing, yearning|동경
繭|まゆ|cocoon|고치|絹の糸をとる
弦楽器|げんがっき|string instrument|현악기
右舷|うげん|starboard|우현
股関節|こかんせつ|hip joint|고관절
禁錮|きんこ|imprisonment|금고 (형벌)|刑務所に入れる刑
呉服|ごふく|kimono fabric|기모노용 옷감
勾配|こうばい|slope, gradient|경사, 기울기
坑道|こうどう|mine tunnel|갱도|地下で石炭などをほるところ
拘束|こうそく|restraint, detention|구속|自由をうばう
侯爵|こうしゃく|marquis|후작|貴族の二番目の位
脳梗塞|のうこうそく|stroke (blocked artery)|뇌경색
均衡|きんこう|balance, equilibrium|균형|つり合い
雨乞い|あまごい|praying for rain|기우
拷問|ごうもん|torture|고문
剛健|ごうけん|strong and sturdy|강건
痕跡|こんせき|trace, vestige|흔적
開墾|かいこん|clearing land for farming|개간
懇願|こんがん|earnest entreaty|간청, 애원
示唆|しさ|hint, suggestion|시사
宰相|さいしょう|prime minister|재상
搾取|さくしゅ|exploitation|착취
刹那|せつな|an instant|찰나
桟橋|さんばし|pier|잔교, 부두
暫定|ざんてい|provisional|잠정
恣意的|しいてき|arbitrary|자의적
嗣子|しし|heir|대를 이을 아들|家をつぐ人
真摯|しんし|sincere, earnest|진지함|まじめで熱心な
賜る|たまわる|be given (humble)|(윗사람에게) 받다
諮問|しもん|consultation (of experts)|자문|専門家に意見を求める
国璽|こくじ|seal of state|국새|くにが使う大きなはんこ
容赦|ようしゃ|mercy, pardon|용서
晩酌|ばんしゃく|evening drink at home|저녁 반주
朱色|しゅいろ|vermilion|주홍색
儒教|じゅきょう|Confucianism|유교
小舟|こぶね|small boat|작은 배, 쪽배
羞恥心|しゅうちしん|sense of shame|수치심
淑女|しゅくじょ|lady|숙녀
俊足|しゅんそく|fast runner|발이 빠름, 준족
批准|ひじゅん|ratification|비준
殉職|じゅんしょく|dying on duty|순직
遵守|じゅんしゅ|compliance|준수
欠如|けつじょ|lack|결여
叙述|じょじゅつ|description|서술
徐行|じょこう|going slowly (vehicles)|서행|車がゆっくり走る
升|ます|square measuring box|되|米や酒をはかる箱
抄本|しょうほん|extract, abridged copy|초본
宵|よい|early evening|초저녁|日がくれて間もないころ
詔|みことのり|imperial edict|조서, 조칙
座礁|ざしょう|running aground|좌초
土壌|どじょう|soil|토양|植物が育つ地面
醸造|じょうぞう|brewing|양조
嘱託|しょくたく|contract (non-regular) employee|촉탁|正社員でない働き方
薪能|たきぎのう|Noh by firelight|다키기노 (횃불을 켜고 하는 노)
迅速|じんそく|swift, prompt|신속
甚だ|はなはだ|extremely|매우, 몹시
必須|ひっす|essential, required|필수
元帥|げんすい|(field) marshal|원수|軍人のいちばん上の位
随筆|ずいひつ|essay|수필
骨髄|こつずい|bone marrow|골수
中枢|ちゅうすう|center, core|중추
崇拝|すうはい|worship|숭배
浅瀬|あさせ|shallows|여울, 얕은 곳
逝去|せいきょ|passing away|서거
覚醒|かくせい|awakening|각성
排斥|はいせき|exclusion, boycott|배척
脊椎|せきつい|spine|척추
一隻|いっせき|one (ship)|한 척|船を数えて
稚拙|ちせつ|crude, unskilled|치졸함, 서투름
窃盗|せっとう|theft|절도
摂取|せっしゅ|intake|섭취|栄養を体に入れること
涙腺|るいせん|tear gland|눈물샘
詮索|せんさく|prying|꼬치꼬치 캐물음
変遷|へんせん|changes over time|변천
座禅|ざぜん|Zen meditation|좌선
漸次|ぜんじ|gradually|점차
配膳|はいぜん|serving a meal|상차림, 배식
修繕|しゅうぜん|repair|수선
租税|そぜい|taxes|조세
疎遠|そえん|out of touch|소원함
彫塑|ちょうそ|carving and modeling|조소
遡る|さかのぼる|go back, go upstream|거슬러 올라가다
壮大|そうだい|grand|장대함
桑|くわ|mulberry|뽕나무|かいこが葉を食べる木
法曹|ほうそう|the legal profession|법조|弁護士や裁判官など
曽祖父|そうそふ|great-grandfather|증조할아버지
失踪|しっそう|disappearance|실종|人がいなくなること
ご無沙汰|ごぶさた|long silence, no contact|오랫동안 연락 못 함
堕落|だらく|corruption, decline|타락
安泰|あんたい|safe and secure|평안함, 무사함
堆積|たいせき|piling up, sediment|퇴적|土や砂がつもること
丹念|たんねん|painstaking, careful|꼼꼼함, 정성스러움
駆逐|くちく|driving out|몰아냄
嫡子|ちゃくし|heir|대를 이을 아들, 적자
鋳造|ちゅうぞう|casting (metal)|주조
弔う|とむらう|mourn, hold a funeral|조문하다, 애도하다
嘲笑|ちょうしょう|scornful laughter|조소, 비웃음
懲りる|こりる|learn one's lesson|데다, 질리다
勅語|ちょくご|imperial message|칙어|天皇のおことば
進捗|しんちょく|progress|진척
朕|ちん|I (an emperor)|짐|皇帝が自分を言う
鎮める|しずめる|calm, suppress|가라앉히다, 진압하다|痛みやさわぎを
坪|つぼ|tsubo (3.3 square meters)|평|土地の広さの単位
貞節|ていせつ|faithfulness|정절|妻や夫をうらぎらないこと
逓減|ていげん|gradual decrease|체감, 점차 줄어듦|だんだんへること
更迭|こうてつ|dismissal, reshuffle|경질|大臣などをかえること
補填|ほてん|making up (a loss)|보전, 메움
北斗七星|ほくとしちせい|the Big Dipper|북두칠성
天然痘|てんねんとう|smallpox|천연두
謄本|とうほん|certified copy|등본
危篤|きとく|critical condition|위독
凹凸|おうとつ|unevenness|요철
駐屯|ちゅうとん|stationing (troops)|주둔
尼寺|あまでら|Buddhist convent|비구니 절
弐|に|two (on documents)|이, 둘(공식 문서의 숫자)|お札や領収書の２
陪審員|ばいしんいん|juror|배심원
画伯|がはく|great painter|화백
帆|ほ|sail|돛|ヨットの
汎用|はんよう|general-purpose|범용
煩悩|ぼんのう|worldly desires|번뇌
頒布|はんぷ|distribution|반포, 배포
藩|はん|feudal domain|번(에도 시대 영지)|江戸時代の大名の領地
卑劣|ひれつ|mean, cowardly|비열함
罷免|ひめん|dismissal from office|파면
泌尿器|ひにょうき|urinary organs|비뇨기
来賓|らいひん|guest of honor|내빈
附属|ふぞく|attached (school)|부속|大学などの学校名で
赴任|ふにん|taking up a post|부임|仕事で新しい土地へ行くこと
天賦|てんぷ|inborn (gift)|타고남, 천부적|生まれつきの才能
侮る|あなどる|look down on|얕보다
憤慨|ふんがい|indignation|분개
丙|へい|third, grade C|병(갑, 을 다음)|甲、乙の次
弊害|へいがい|harmful effect|폐해
哺乳類|ほにゅうるい|mammals|포유류
慕う|したう|adore, look up to|따르다, 사모하다
芳香|ほうこう|fragrance|향기, 좋은 냄새|とてもいいにおい
連邦|れんぽう|federation|연방
峰|みね|peak|봉우리
妨げる|さまたげる|hinder|방해하다
某所|ぼうしょ|a certain place|모처
紡績|ぼうせき|spinning (yarn)|방적
変貌|へんぼう|transformation|변모
頬張る|ほおばる|stuff one's mouth|볼이 미어지게 먹다
親睦|しんぼく|friendship|친목
撲滅|ぼくめつ|eradication|박멸
勃発|ぼっぱつ|outbreak|발발
奔走|ほんそう|running about, efforts|분주히 뛰어다님
冥福|めいふく|peace after death|명복
銘柄|めいがら|brand; stock name|상표, (주식) 종목
妄想|もうそう|delusion|망상
盲導犬|もうどうけん|guide dog|안내견
弥生|やよい|Yayoi period; March|야요이 (시대)
教諭|きょうゆ|(licensed) teacher|교사
悠長|ゆうちょう|leisurely, too slow|느긋함, 태평함
猶予|ゆうよ|grace period|유예
凡庸|ぼんよう|mediocre|평범함, 그저 그럼
腫瘍|しゅよう|tumor|종양
窯|かま|kiln|가마|皿や茶わんを焼く
擁護|ようご|protection, defense|옹호|人権などを守ること
肥沃|ひよく|fertile|비옥함
拉致|らち|abduction|납치
網羅|もうら|covering everything|망라
酪農|らくのう|dairy farming|낙농
辛辣|しんらつ|harsh, biting|신랄함
官吏|かんり|government official|관리, 공무원|役人のこと
下痢|げり|diarrhea|설사
瑠璃色|るりいろ|deep blue|유리색, 짙은 청색
戦慄|せんりつ|shudder, horror|전율|おそろしくてふるえること
隆起|りゅうき|rise, upheaval|융기
硫酸|りゅうさん|sulfuric acid|황산
丘陵|きゅうりょう|hills|구릉
明瞭|めいりょう|clear|명료함
食糧|しょくりょう|food, provisions|식량|米や麦など
九分九厘|くぶくりん|almost certainly|십중팔구
累計|るいけい|running total|누계|今までぜんぶ足した数
満塁|まんるい|bases loaded|만루
零下|れいか|below zero|영하|０度より寒い
廉価|れんか|low price|염가
錬金術|れんきんじゅつ|alchemy|연금술
賄賂|わいろ|bribe|뇌물
翻弄|ほんろう|toying with|농락, 희롱
`
  ];
  // The kanji each step brings.
  const KANJI = [
    "一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六",
    "引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋週春書少場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話",
    "悪安暗医委意育員院飲運泳駅央横屋温化荷界開階寒感漢館岸起期客究急級宮球去橋業曲局銀区苦具君係軽血決研県庫湖向幸港号根祭皿仕死使始指歯詩次事持式実写者主守取酒受州拾終習集住重宿所暑助昭消商章勝乗植申身神真深進世整昔全相送想息速族他打対待代第題炭短談着注柱丁帳調追定庭笛鉄転都度投豆島湯登等動童農波配倍箱畑発反坂板皮悲美鼻筆氷表秒病品負部服福物平返勉放味命面問役薬由油有遊予羊洋葉陽様落流旅両緑礼列練路和",
    "愛案以衣位茨印英栄媛塩岡億加果貨課芽賀改械害街各覚潟完官管関観願岐希季旗器機議求泣給挙漁共協鏡競極熊訓軍郡群径景芸欠結建健験固功好香候康佐差菜最埼材崎昨札刷察参産散残氏司試児治滋辞鹿失借種周祝順初松笑唱焼照城縄臣信井成省清静席積折節説浅戦選然争倉巣束側続卒孫帯隊達単置仲沖兆低底的典伝徒努灯働特徳栃奈梨熱念敗梅博阪飯飛必票標不夫付府阜富副兵別辺変便包法望牧末満未民無約勇要養浴利陸良料量輪類令冷例連老労録",
    "圧囲移因永営衛易益液演応往桜可仮価河過快解格確額刊幹慣眼紀基寄規喜技義逆久旧救居許境均禁句型経潔件険検限現減故個護効厚耕航鉱構興講告混査再災妻採際在財罪殺雑酸賛士支史志枝師資飼示似識質舎謝授修述術準序招証象賞条状常情織職制性政勢精製税責績接設絶祖素総造像増則測属率損貸態団断築貯張停提程適統堂銅導得毒独任燃能破犯判版比肥非費備評貧布婦武復複仏粉編弁保墓報豊防貿暴脈務夢迷綿輸余容略留領歴",
    "胃異遺域宇映延沿恩我灰拡革閣割株干巻看簡危机揮貴疑吸供胸郷勤筋系敬警劇激穴券絹権憲源厳己呼誤后孝皇紅降鋼刻穀骨困砂座済裁策冊蚕至私姿視詞誌磁射捨尺若樹収宗就衆従縦縮熟純処署諸除承将傷障蒸針仁垂推寸盛聖誠舌宣専泉洗染銭善奏窓創装層操蔵臓存尊退宅担探誕段暖値宙忠著庁頂腸潮賃痛敵展討党糖届難乳認納脳派拝背肺俳班晩否批秘俵腹奮並陛閉片補暮宝訪亡忘棒枚幕密盟模訳郵優預幼欲翌乱卵覧裏律臨朗論",
    "環冒豚紫炎握扱嵐偉椅違芋陰隠影越援煙猿鉛汚押奥俺菓嫁暇靴蚊紹介怪獣悔皆蓋崖柿掛甘汗缶詰乾勘換緩韓鑑祈鬼棋偽吉喫丘巨距離挟狭巾緊偶隅串掘繰恵蛍携詣稽憩鶏迎隙肩嫌剣賢懸玄虎枯鼓互江洪込頃昆婚紺剤削咲撮刺侍餌叱芝斜煮蛇寂趣寿袖蹴汁充柔巡緒粧詳丈畳嬢拭飾触辛津唇振寝震刃吹酔誰彼僕娘猫姫桃爪髪肌肘腰腕脇裸瞳涙泥雷杉泡棚袋扉壁瓶鈴網籠隣丼麺謎恋闇盆帽腐符漫廊呂普絡輩齢途到突駄戚双駐拍杯房扇漬唐揚抹忍封筒匹釣曇匂舞遅薄濃怖凄忙珍涼惜羨騒占狙贈脱抜貼塗踏盗渡払敷磨頼悩黙戻沈浮揺溶逃倒泊痩褒飽埋替与苗幅癖翼粒枠寮妊湧旦那",
    "挨拶掃濯冗慢慮邪魔頑寧璧奇跡徴微妙矛盾妥繊華麗幽霊魅誘惑嫉妬蔑謙遜傲慈壊爆衝撃監獄犠牲漠洞窟渓稲噴避瞬翻契履睡眠疲膝眉喉鍋箸枕鍵傘虹霧滝鶴亀鯨蜂蜜輝響驚踊眺叫諦慌懐恥穏鮮滑瓦沢宛依為彙維慰緯鋭免疫閲宴縁凹殴憶臆架渦箇稼牙雅戒塊潰涯垣殻較郭穫顎括弧渇鎌刈肝冠陥患敢勧歓含企伎既幾騎詐欺儀菊却脚嗅拒拠狂況恐菌駆刑茎傾遣雇娯碁甲羅攻更肯荒郊硬溝綱稿購豪酷鎖栽彩催歳索酢伺祉択肢施雌湿狩殊珠呪秀臭渋叔塾旬召床昇沼症渉掌焦憧鐘譲伸芯紳診審尋炊娠是斉姓婿籍請析仙箋薦礎荘遭葬槽燥藻賊滞戴卓胆淡端壇致稚愚痴蓄抽彫聴墜抵抗帝訂偵堤摘滴哲徹殿怒透塔闘督頓鈍軟排廃培罰伴般販搬範繁盤被描浜敏膚譜紛雰柄逮捕募簿胞乏坊朴凡紋躍愉唯裕雄誉妖欄竜了僚療裂炉郎粗憎爽潜誓耐濁奪嘆弾鍛挑超跳締溺添賭凍粘迫剥縛茂唾",
    "咽戯逸韻怨艶旺欧乙苛飢餓拐該概骸核隔獲威嚇岳葛藤釜貫喚寛還艦軌棄畿宜擬虐及臼窮屈虚御凶峡脅仰凝琴僅襟遇勲掲載継桁傑倹兼拳銃軒圏堅貢献顕幻孤誇顧悟孔巧恒控絞項酵克駒恨魂沙汰挫砕斎債柵錯擦惨斬旨脂軸疾執漆遮釈腫需囚酬醜襲粛循潤庶匠肖尚祥称訴訟晶奨彰償浄剰錠殖辱尻侵浸慎尽陣腎粋衰遂穂裾塀墨岬柳霜峠湾暦堀麓又但征栓践旋阻措挿喪促即俗胎怠惰拓託諾綻緻畜秩窒衷酎陳塚呈廷邸亭艇撤吐奴隷悼搭棟沸騰胴匿貪捻把覇婆罵媒賠舶鉢伐閥氾濫畔斑蛮妃披露碑尾頻扶訃墳併幣蔽遍舗奉俸倣砲肪剖傍謀没麻摩膜耗猛烈冶厄喩融謡藍僧侶虜猟倫浪励漏崩膨抱縫滅漂覆偏据捜捉澄伏癒抑",
    "憂鬱曖昧煎餅陶硝楼亜哀愁畏尉萎壱姻淫唄畝浦詠悦謁翁虞卸佳禍寡楷諧劾慨喝采褐轄且堪棺款閑憾玩忌毀朽糾享恭矯暁斤錦謹吟惧薫啓慶憬繭弦舷股錮呉勾坑拘侯爵梗塞衡乞拷剛痕墾懇唆宰搾刹桟暫恣嗣摯賜諮璽赦酌朱儒舟羞淑俊准殉遵如叙徐升抄宵詔礁壌醸嘱薪迅甚須帥随髄枢崇瀬逝醒斥脊椎隻拙窃摂腺詮遷禅漸膳繕租疎塑遡壮桑曹曽踪堕泰堆丹逐嫡鋳弔嘲懲勅捗朕鎮坪貞逓迭填斗痘謄篤凸屯尼弐陪伯帆汎煩頒藩卑劣罷泌尿賓附赴賦侮憤丙弊哺慕芳邦峰妨某紡貌頬睦撲勃奔冥銘妄盲弥諭悠猶庸瘍窯擁沃拉酪辣吏痢瑠璃慄隆硫陵瞭糧厘累塁零廉錬賄賂弄"
  ];
  const SET = 8; // words a set of the kanji school has, more or less
  const LEVELS = WORDS.map(function (text) {
    return text.trim().split("\n").map(function (line) {
      const p = line.split("|");
      return { w: p[0], r: p[1], en: p[2], kr: p[3], jp: p[4] || "" };
    });
  });
  // A step's words in sets of about eight, in order: [[word, ...], ...].
  function sets(year) {
    const all = LEVELS[year - 1], n = Math.max(1, Math.round(all.length / SET)), out = [];
    for (let i = 0; i < n; i += 1) out.push(all.slice(Math.round(all.length * i / n), Math.round(all.length * (i + 1) / n)));
    return out;
  }
  const BY = {};
  LEVELS.forEach(function (list) { list.forEach(function (x) { BY[x.w] = x; }); });

  window.LANGUAGE_HELL_KANJI_JOYO = { LEVELS: LEVELS, KANJI: KANJI, BY: BY, sets: sets };
})();
