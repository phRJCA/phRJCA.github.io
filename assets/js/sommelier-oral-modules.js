// 구술시험 study modules: the 30 oral questions grouped into 4 modules (the user's grouping, built with
// ChatGPT), with English answers + Korean from the answer key, memory tips, diagrams and photos.
// The official answer is always the Korean PDF answer (SOMMELIER_PRACTICAL.oral). `ai` notes are
// extra context from the AI reviewer, shown under the answer and labelled as such.
//
// viz types: list (default), pyramid, steps, ladder, puttonyos, cards, grid, table, soils, training.
// photo / card photo = Wikimedia Commons file, checked by eye.
window.SOMMELIER_ORAL_STUDY = {
  order: [3, 4, 2, 1],
  modules: [
    {
      id: 1,
      en: "Wine names & classifications",
      kr: "와인 이름 · 등급",
      sub: { en: "Pure memorization", kr: "순수 암기" },
      lead: {
        en: "Recall the correct names, categories and order. Learn the Korean pronunciation alongside the original names.",
        kr: "정확한 이름, 분류, 순서를 떠올리는 모듈입니다. 원어 이름과 한국어 발음을 함께 외우세요."
      },
      qs: [1, 3, 6, 7, 13, 14, 17, 19, 20]
    },
    {
      id: 2,
      en: "Regions, grapes & terroir",
      kr: "산지 · 품종 · 떼루아",
      sub: { en: "Geography and environment", kr: "지리와 환경" },
      lead: {
        en: "Easier through geography: soils, climate and where each vineyard sits.",
        kr: "토양, 기후, 포도밭의 위치 등 지리로 이해하면 쉬운 모듈입니다."
      },
      qs: [4, 12, 25, 26, 27, 29]
    },
    {
      id: 3,
      en: "Winemaking & viticulture",
      kr: "양조 · 재배",
      sub: { en: "Understand the sequence", kr: "과정의 순서 이해" },
      lead: {
        en: "The most logic-based module. Understand what happens at each stage instead of memorizing a bare list.",
        kr: "가장 논리적인 모듈입니다. 단계만 외우지 말고 각 단계에서 무슨 일이 일어나는지 이해하세요."
      },
      qs: [2, 9, 10, 11, 16, 28, 30]
    },
    {
      id: 4,
      en: "Meaningful vocabulary & service",
      kr: "의미 있는 용어 · 서비스",
      sub: { en: "Use the meaning of words", kr: "단어의 뜻으로 기억" },
      lead: {
        en: "Words you can translate and practical service concepts. German, French and Hungarian meanings are your memory cues.",
        kr: "뜻을 풀 수 있는 용어와 실무 개념입니다. 독일어·프랑스어·헝가리어 단어의 뜻이 기억의 단서가 됩니다."
      },
      qs: [5, 8, 15, 18, 21, 22, 23, 24]
    }
  ],

  q: {
    1: {
      photo: "File:Bouteille de château Lafite Rothschild 2002..jpg",
      viz: { type: "list", ordered: true, items: [
        { en: "Château Lafite Rothschild", kr: "샤또 라피뜨-로칠드" },
        { en: "Château Margaux", kr: "샤또 마르고" },
        { en: "Château Latour", kr: "샤또 라뚜르" },
        { en: "Château Haut-Brion", kr: "샤또 오-브리옹" },
        { en: "Château Mouton Rothschild", kr: "샤또 무똥-로칠드" }
      ] },
      tip: { en: "Lafite · Margaux · Latour · Haut-Brion · Mouton — the five Bordeaux First Growths.", kr: "라피뜨 · 마르고 · 라뚜르 · 오-브리옹 · 무똥 — 보르도 1등급 다섯." }
    },
    3: {
      photo: "File:Sherry cellar, Solera system, 2003.jpg",
      viz: { type: "list", items: [
        { en: "Sherry — Spain", kr: "쉐리와인 — 스페인" },
        { en: "Port — Portugal", kr: "포트와인 — 포르투갈" },
        { en: "Madeira — Portugal", kr: "마데이라와인 — 포르투갈" }
      ] },
      tip: { en: "Fortified = wine with distilled spirit added. Spain · Portugal · Portugal.", kr: "주정강화 = 증류주를 첨가한 와인. 스페인 · 포르투갈 · 포르투갈." }
    },
    6: {
      photo: "File:Bottles of Calvados of Clos du Bourg (20249708670).jpg",
      viz: { type: "list", items: [
        { en: "Cognac — grapes", kr: "꼬냑 — 포도" },
        { en: "Armagnac — grapes", kr: "알마냑 — 포도" },
        { en: "Calvados — apples (sometimes pears)", kr: "칼바도스 — 사과 (경우에 따라 배 포함)" }
      ] },
      tip: { en: "Two grape brandies + one apple brandy.", kr: "포도 브랜디 둘 + 사과 브랜디 하나." }
    },
    7: {
      photo: "File:Château Doisy-Védrines, Barsac, Sauternes noble rot grapes.jpg",
      viz: { type: "list", items: [
        { en: "Sauternes — France", kr: "쏘떼른 — 프랑스" },
        { en: "Tokaji — Hungary", kr: "토카이 — 헝가리" },
        { en: "Trockenbeerenauslese — Germany", kr: "트로켄베렌아우스레제 — 독일" }
      ] },
      tip: { en: "Noble rot (귀부균) = Botrytis cinerea, which concentrates the grapes' sugar and flavour.", kr: "귀부균(보트리티스 시네레아)이 포도의 당분과 풍미를 농축시킵니다." }
    },
    13: {
      photo: "File:Chablis Grand Crus Bougros and Vaudesir.jpg",
      viz: { type: "pyramid", items: [
        { en: "Chablis Grand Cru", kr: "샤블리 그랑 크뤼" },
        { en: "Chablis Premier Cru", kr: "샤블리 프리미에 크뤼" },
        { en: "Chablis", kr: "샤블리" },
        { en: "Petit Chablis", kr: "쁘띠 샤블리" }
      ] },
      tip: { en: "Grand → Premier → Chablis → Petit. Grand = great, Premier = first, Petit = small.", kr: "그랑 → 프리미에 → 샤블리 → 쁘띠. 그랑 = 위대한, 프리미에 = 첫째, 쁘띠 = 작은." }
    },
    14: {
      photo: "File:Vigne Romanée-Conti 001.JPG",
      viz: { type: "grid", items: [
        { en: "Romanée-Conti", kr: "로마네 꽁띠" },
        { en: "La Tâche", kr: "라 따슈" },
        { en: "Richebourg", kr: "리쉬부르" },
        { en: "Échézeaux", kr: "에세조" },
        { en: "Grands Échézeaux", kr: "그랑 에세조" },
        { en: "Romanée-Saint-Vivant", kr: "로마네 생비방" }
      ] },
      tip: { en: "Two Romanées, two Échézeaux, plus La Tâche and Richebourg.", kr: "로마네 둘, 에세조 둘, 그리고 라 따슈와 리쉬부르." }
    },
    17: {
      photo: "File:Chianti Classico example bottle - Riserva type.jpg",
      viz: { type: "pyramid", items: [
        { en: "Chianti Classico Riserva", kr: "키안티 클라시코 리제르바" },
        { en: "Chianti Classico", kr: "키안티 클라시코" },
        { en: "Chianti", kr: "키안티" }
      ] },
      tip: { en: "Classico = the historic heartland; Riserva = longer ageing.", kr: "클라시코 = 역사적인 중심 지역, 리제르바 = 더 긴 숙성." },
      ai: { en: "Classico marks the original zone and Riserva an ageing rule, so they aren't strictly three quality ranks.", kr: "클라시코는 원래 산지, 리제르바는 숙성 규정을 뜻하므로 엄밀히 세 개의 품질 등급은 아닙니다." }
    },
    19: {
      photo: "File:Vignobles medoc.png",
      viz: { type: "grid", items: [
        { en: "Saint-Estèphe", kr: "쌩떼스테프" },
        { en: "Pauillac", kr: "뽀이약" },
        { en: "Saint-Julien", kr: "생쥘리앙" },
        { en: "Moulis", kr: "물리" },
        { en: "Listrac", kr: "리스트락" },
        { en: "Margaux", kr: "마고" }
      ] },
      tip: { en: "Picture them along the Médoc peninsula, north to south, instead of six loose words.", kr: "여섯 단어를 따로 외우지 말고 메독 반도 위에 북쪽부터 남쪽으로 떠올리세요." }
    },
    20: {
      photo: "File:Champagne Veuve Clicquot Brut.jpg",
      viz: { type: "list", items: [
        { en: "Non-Vintage — a blend of several years", kr: "넌 빈티지 샴페인" },
        { en: "Vintage — one stated harvest year", kr: "빈티지 샴페인" },
        { en: "Prestige Cuvée — the house's top selection", kr: "프레스티지 퀴베" }
      ] },
      tip: { en: "No single year · one year · prestige bottling.", kr: "여러 해 · 한 해 · 최고급 퀴베." },
      ai: { en: "A Prestige Cuvée can itself be vintage or non-vintage.", kr: "프레스티지 퀴베는 빈티지일 수도, 넌 빈티지일 수도 있습니다." }
    },

    4: {
      viz: { type: "cards", items: [
        { photo: "File:Chateau Lynch-Moussas Pauillac 2000.jpg", en: "Bordeaux", kr: "보르도 와인", sub: { en: "Blended from two or more grape varieties", kr: "2가지 이상의 포도품종으로 블렌딩하여 제조" } },
        { photo: "File:Pinot noir DSC 9092.jpg", en: "Burgundy", kr: "부르고뉴 와인", sub: { en: "Made from a single grape variety", kr: "단일 포도품종으로 제조" } }
      ] },
      tip: { en: "Bordeaux = blend; Burgundy = single variety (Pinot Noir or Chardonnay).", kr: "보르도 = 블렌딩, 부르고뉴 = 단일 품종(피노 누아 또는 샤르도네)." },
      ai: { en: "Real production has exceptions, but answer the exam as above.", kr: "실제로는 예외가 있지만 시험에서는 위와 같이 답하세요." }
    },
    12: {
      photo: "File:Viticulture France.svg",
      viz: { type: "grid", ordered: true, items: [
        { en: "Bordeaux", kr: "보르도" },
        { en: "Bourgogne", kr: "부르고뉴" },
        { en: "Champagne", kr: "샹파뉴" },
        { en: "Loire", kr: "루아르" },
        { en: "Rhône", kr: "론" },
        { en: "Alsace", kr: "알자스" },
        { en: "Provence", kr: "프로방스" },
        { en: "Languedoc-Roussillon", kr: "랑그독 루씨용" }
      ] },
      tip: { en: "Learn where each sits on the map first, then link it to its climate or style.", kr: "먼저 지도에서 위치를 익히고, 그다음 기후나 와인 스타일과 연결하세요." }
    },
    25: {
      photo: "File:Concord grape.jpg",
      viz: { type: "table",
        head: [{ en: "European (Vitis vinifera)", kr: "유럽종 (비티스 비니페라)" }, { en: "American (Vitis labrusca)", kr: "미국종 (비티스 라브루스카)" }],
        rows: [
          [{ en: "Best for winemaking", kr: "와인 양조용으로 가장 적합" }, { en: "Mainly for eating and juice", kr: "주로 식용·주스용" }],
          [{ en: "High sugar, thin skin, flesh clings to skin", kr: "당도가 높고 과피가 얇으며 과육과 잘 분리되지 않음" }, { en: "Lower sugar, thick skin, flesh slips free", kr: "당도가 낮고 과피가 두꺼우며 과육과 잘 분리됨" }],
          [{ en: "Weak against pests and cold", kr: "병충해와 추위에 약함" }, { en: "Strong against cold and pests", kr: "추위와 병충해에 강함" }],
          [{ en: "Leaves 3–5 lobed, toothed, few hairs underneath", kr: "잎이 3~5 갈래 톱니모양, 뒷면에 털이 적음" }, { en: "Leaves 3-lobed, thick, many white hairs underneath", kr: "잎이 3 갈래로 두껍고 뒷면에 흰털이 많음" }]
        ] },
      tip: { en: "Vinifera = wine; labrusca = table grapes and juice (e.g. Concord, Campbell).", kr: "비니페라 = 와인용, 라브루스카 = 식용·주스용(예: 콩코드, 캠벨)." }
    },
    26: {
      photo: "File:Santorini vineyard.jpg",
      viz: { type: "list", items: [
        { en: "30–40° latitude, Mediterranean coasts and west coasts of continents", kr: "남북위 30~40도 사이의 지중해 연안과 대륙 서안 지역" },
        { en: "Average 16–18 °C, about 600 mm of rain a year", kr: "연평균 기온 16~18도, 연강수량 600mm 내외" },
        { en: "Summers dry and hot", kr: "여름철은 건조하고 기온이 높음" },
        { en: "Winters mild with lots of sunshine", kr: "겨울철에는 온화하고 일조량이 많음" }
      ] },
      tip: { en: "Hot, dry summer + mild, sunny winter — southern France, Italy, Spain, California.", kr: "덥고 건조한 여름 + 온화하고 햇볕 많은 겨울 — 남프랑스, 이탈리아, 스페인, 캘리포니아." },
      ai: { en: "Geography books describe Mediterranean winters as the wetter season. For the exam, use the answer key: mild and sunny.", kr: "지리학에서는 지중해성 겨울을 비가 더 많은 계절로 설명하지만, 시험에서는 답안대로 '온화하고 일조량이 많다'고 답하세요." }
    },
    27: {
      viz: { type: "soils", items: [
        { soil: "gravel", en: "Gravel", kr: "자갈 토양", sub: { en: "Cabernet Sauvignon", kr: "카베르네 소비뇽" } },
        { soil: "limestone", en: "Limestone", kr: "석회암", sub: { en: "Pinot Noir · Chardonnay · Merlot", kr: "피노 누아 · 샤르도네 · 메를로" } },
        { soil: "granite", en: "Granite", kr: "화강암", sub: { en: "Gamay", kr: "가메" } },
        { soil: "slate", en: "Slate (schist)", kr: "편암", sub: { en: "Riesling", kr: "리슬링" } }
      ] },
      tip: { en: "Cabernet → gravel; the Burgundy grapes + Merlot → limestone; Gamay → granite; Riesling → slate.", kr: "카베르네 → 자갈, 부르고뉴 품종 + 메를로 → 석회암, 가메 → 화강암, 리슬링 → 편암." }
    },
    29: {
      viz: { type: "training", items: [
        { shape: "double-guyot", en: "Double Guyot", kr: "더블 기요형", sub: { en: "Bordeaux Médoc", kr: "프랑스 보르도 메독" } },
        { shape: "single-guyot", en: "Single Guyot", kr: "심플 기요형", sub: { en: "Bordeaux St-Émilion", kr: "프랑스 보르도 생테밀리옹" } },
        { shape: "goblet", en: "Goblet (bush vine)", kr: "고블렛형", sub: { en: "Beaujolais", kr: "프랑스 보졸레" } },
        { shape: "all-back", en: "All Back", kr: "올백형", sub: { en: "Champagne", kr: "프랑스 샹파뉴" } },
        { shape: "fence", en: "Fence (trellis)", kr: "울타리형", sub: { en: "Germany", kr: "독일" } },
        { shape: "y-shape", en: "Y-shape", kr: "Y자형", sub: { en: "Spain", kr: "스페인" } },
        { shape: "umbrella", en: "Wakeman · umbrella", kr: "웨이크만식 · 우산형", sub: { en: "Korea", kr: "한국" } }
      ] },
      tip: { en: "The training system is chosen for terrain, climate, local tradition and variety.", kr: "수형은 밭의 지세, 기상조건, 토지의 전통, 재배품종에 따라 산지별 최적의 방법을 선택합니다." }
    },

    2: {
      viz: { type: "cards", items: [
        { photo: "File:Fermentation tank and cap management Smith-Madrone.jpg", en: "Red wine", kr: "레드와인", sub: { en: "Crush black grapes and ferment with skins and seeds, then press", kr: "Black Grape를 파쇄하고 포도껍질과 씨를 포함한 상태로 발효시키고 압착" } },
        { photo: "File:Loading a membrane wine press with whole cluster fruit.jpg", en: "White wine", kr: "화이트와인", sub: { en: "Crush and press first, then ferment the juice without skins and seeds", kr: "파쇄하고 압착하여 포도껍질과 씨를 제거한 상태에서 발효" } }
      ] },
      tip: { en: "Skin contact. Red: ferment → press. White: press → ferment.", kr: "핵심은 껍질 접촉. 레드: 발효 → 압착, 화이트: 압착 → 발효." }
    },
    9: {
      viz: { type: "steps", items: [
        { icon: "🍇", en: "Harvest", kr: "포도수확" },
        { icon: "⚙️", en: "Crush", kr: "분쇄" },
        { icon: "🫧", en: "Ferment", kr: "발효", key: true },
        { icon: "💧", en: "Press", kr: "압착", key: true },
        { icon: "🛢️", en: "Barrel age", kr: "숙성" },
        { icon: "⚗️", en: "Filter", kr: "여과" },
        { icon: "🍷", en: "Bottle", kr: "병입" },
        { icon: "⏳", en: "Bottle age", kr: "병숙성" }
      ] },
      tip: { en: "Critical order: Ferment → Press. Skin contact gives colour and tannin.", kr: "핵심 순서: 발효 → 압착. 껍질 접촉으로 색과 타닌이 나옵니다." }
    },
    10: {
      viz: { type: "steps", items: [
        { icon: "🍇", en: "Harvest", kr: "포도수확" },
        { icon: "⚙️", en: "Crush", kr: "분쇄" },
        { icon: "💧", en: "Press", kr: "압착", key: true },
        { icon: "🫧", en: "Ferment", kr: "발효", key: true },
        { icon: "🛢️", en: "Barrel age", kr: "숙성" },
        { icon: "⚗️", en: "Filter", kr: "여과" },
        { icon: "🍾", en: "Bottle", kr: "병입" },
        { icon: "⏳", en: "Bottle age", kr: "병숙성" }
      ] },
      tip: { en: "Critical order: Press → Ferment. Compare it directly with Q9.", kr: "핵심 순서: 압착 → 발효. 9번과 바로 비교하세요." }
    },
    11: {
      viz: { type: "steps", items: [
        { icon: "🍇", en: "Harvest", kr: "포도수확" },
        { icon: "⚙️", en: "Crush", kr: "분쇄" },
        { icon: "💧", en: "Press", kr: "압착" },
        { icon: "🫧", en: "1st fermentation", kr: "1차발효" },
        { icon: "🍾", en: "Bottle", kr: "병입" },
        { icon: "✨", en: "2nd fermentation", kr: "2차발효", key: true },
        { icon: "⌛", en: "Age", kr: "숙성" },
        { icon: "🔄", en: "Riddling", kr: "리들링" },
        { icon: "🧊", en: "Disgorging", kr: "찌꺼기 제거" },
        { icon: "🥄", en: "Dosage", kr: "주정첨가" },
        { icon: "🍾", en: "Corking", kr: "코르크 막기" },
        { icon: "⏳", en: "Bottle age", kr: "병숙성" }
      ], photos: [
        { file: "File:Pol Roger pupitre 2.jpg", en: "Riddling rack", kr: "리들링" },
        { file: "File:Les merveilles de l'industrie, 1873 \"Le dégorgement d'une bouteille de vin de Champagne\". (4306310980).jpg", en: "Disgorging", kr: "찌꺼기 제거" }
      ] },
      tip: { en: "The key: the 2nd fermentation happens inside the bottle and makes the bubbles.", kr: "핵심: 2차 발효가 병 안에서 일어나 기포가 생깁니다." },
      ai: { en: "Dosage is usually wine with some sugar, not pure spirit, even though the answer key says 주정첨가. Answer the exam with 주정첨가 (Dosaging).", kr: "도사주는 보통 와인과 당분이며 순수한 주정은 아니지만, 시험에서는 답안대로 '주정첨가(Dosaging)'라고 답하세요." }
    },
    16: {
      photo: "File:Grappoli di uva vespaiola in appassimento tradizionale.jpg",
      viz: { type: "list", items: [
        { en: "Premium red from Valpolicella, north of Verona (Veneto, Italy)", kr: "이탈리아 베로나 북쪽 발폴리첼라의 고급 와인" },
        { en: "Made by appassimento — the grapes are dried before fermenting", kr: "아파시멘토라는 독특한 제조방법으로 만들어짐" },
        { en: "High in alcohol and powerful in flavour", kr: "알코올도수가 높고 강한 맛의 레드와인" }
      ] },
      tip: { en: "Appassimento = drying the grapes: harvest → dry → ferment. Less water, more concentration.", kr: "아파시멘토 = 포도 건조: 수확 → 건조 → 발효. 수분이 줄어 농축됩니다." }
    },
    28: {
      viz: { type: "cards", items: [
        { photo: "File:Mechanical Grape Harvester3.JPG", en: "Advantages", kr: "장점", sub: { en: "Fast, large-scale harvest that saves time and labour", kr: "빠르고 대량 수확할 수 있으므로 시간과 인력을 절감" } },
        { photo: "File:Beste Weinlagen an der Mosel. 04.jpg", en: "Disadvantages", kr: "단점", sub: { en: "Grapes burst and debris gets in; can't pick only the best; impossible on steep or narrow slopes", kr: "포도가 터지고 이물질이 들어갈 수 있으며, 양질의 포도만 수확이 힘들고, 경사가 급하거나 좁은 지역에서는 수확 불가" } }
      ] },
      tip: { en: "Machine = speed and cost; hand = selection and steep slopes.", kr: "기계 = 속도와 비용, 손 = 선별과 급경사." }
    },
    30: {
      photo: "File:Barriques Figeac.jpg",
      viz: { type: "list", ordered: true, items: [
        { en: "Two or more varieties from one vineyard, pressed and mixed", kr: "한 포도밭에서 생산된 두 가지 이상의 포도를 착즙하여 혼합" },
        { en: "Grapes from several vineyards, pressed and then mixed", kr: "여러 포도밭에서 생산된 포도를 착즙한 후 혼합" },
        { en: "New wine mixed with wine aged a year or more", kr: "햇 포도주와 1년 이상 숙성시킨 포도주를 혼합" },
        { en: "Wines from different barrels mixed before bottling", kr: "여러 오크통에서 숙성된 와인을 병입하기 전 혼합" }
      ] },
      tip: { en: "Grapes · vineyards · years · barrels.", kr: "품종 · 포도밭 · 연도 · 오크통." }
    },

    5: {
      viz: { type: "table",
        head: [{ en: "Wine", kr: "와인" }, { en: "Serving temperature", kr: "서비스 온도" }],
        rows: [
          [{ en: "Sweet · Sparkling", kr: "스위트와인 · 스파클링와인" }, { en: "6–8 °C", kr: "6~8℃" }],
          [{ en: "White", kr: "화이트와인" }, { en: "8–12 °C", kr: "8~12℃" }],
          [{ en: "Red", kr: "레드와인" }, { en: "14–19 °C", kr: "14~19℃" }]
        ] },
      tip: { en: "Colder the sweeter and fizzier; warmest for reds. 6–8 · 8–12 · 14–19.", kr: "달고 기포 있을수록 차갑게, 레드는 가장 따뜻하게. 6~8 · 8~12 · 14~19." }
    },
    8: {
      photo: "File:Beaujolais Vineyard (26177549432).jpg",
      viz: { type: "list", items: [
        { en: "French for 'soil' (terre = earth)", kr: "프랑스어로 흙이라는 뜻" },
        { en: "All environmental factors that shape wine quality: climate, soil, rainfall, sunshine", kr: "와인의 품질에 영향을 주는 기후, 토양, 강우량, 일조량 등 모든 환경적 요인" }
      ] },
      tip: { en: "Same grape, different place, different wine — that difference is terroir.", kr: "같은 포도라도 장소가 다르면 와인이 달라진다 — 그 차이가 떼루아." }
    },
    15: {
      viz: { type: "cards", items: [
        { photo: "File:Riesling grapes leaves.jpg", en: "Riesling", kr: "리슬링", sub: { en: "German-origin; high acidity, aromatic", kr: "독일 원산, 산도가 높고 향이 풍부" } },
        { photo: "File:Gewürztraminer P1120136.jpg", en: "Gewürztraminer", kr: "게뷔르츠트라미너", sub: { en: "Gewürz = spice; Traminer = grape family", kr: "Gewürz = 향신료, Traminer = 품종 계열" } },
        { photo: "File:Pinot Gris close.JPG", en: "Pinot Gris", kr: "피노 그리", sub: { en: "Pinot = pine-cone bunch; gris = grey", kr: "Pinot = 솔방울 모양 송이, gris = 회색" } },
        { photo: "File:マスカット・オブ・アレキサンドリア.jpg", en: "Muscat", kr: "뮈스까", sub: { en: "Musky, perfumed aroma", kr: "사향 같은 향긋한 향" } }
      ] },
      tip: { en: "Spice, grey and musk — each name tells you something about the grape.", kr: "향신료, 회색, 사향 — 이름마다 포도의 특징이 담겨 있습니다." }
    },
    18: {
      photo: "File:Beste Weinlagen an der Mosel. 02.jpg",
      viz: { type: "ladder", items: [
        { en: "Kabinett", kr: "카비넷", note: { en: "Lightest level", kr: "가장 가벼운 단계" } },
        { en: "Spätlese", kr: "슈페트레제", note: { en: "Spät = late, Lese = harvest", kr: "Spät = 늦은, Lese = 수확" } },
        { en: "Auslese", kr: "아우스레제", note: { en: "Aus = out — selected bunches", kr: "Aus = 골라낸 — 선별한 송이" } },
        { en: "Beerenauslese", kr: "베렌아우스레제", note: { en: "Beeren = berries — selected berries", kr: "Beeren = 알갱이 — 선별한 포도알" } },
        { en: "Eiswein", kr: "아이스바인", note: { en: "Eis = ice — frozen grapes", kr: "Eis = 얼음 — 언 포도" } },
        { en: "Trockenbeerenauslese", kr: "트로켄베렌아우스레제", note: { en: "Trocken = dry — shrivelled berries", kr: "Trocken = 마른 — 쪼그라든 포도알" } }
      ] },
      tip: { en: "Read the German: late → selected → berries → ice → dried berries.", kr: "독일어 뜻대로: 늦은 수확 → 선별 → 포도알 → 얼음 → 마른 포도알." }
    },
    21: {
      photo: "File:Tokaji Aszu 5 puttonyos.jpg",
      viz: { type: "puttonyos", items: [
        { en: "3", kr: "3 푸토뇨쉬" }, { en: "4", kr: "4 푸토뇨쉬" }, { en: "5", kr: "5 푸토뇨쉬" }, { en: "6", kr: "6 푸토뇨쉬" }
      ], top: { en: "Aszú Eszencia", kr: "아수 에센시아" } },
      tip: { en: "A puttony is a harvest basket of aszú (noble-rot) berries: more baskets, sweeter wine.", kr: "푸토뇨는 귀부 포도를 담는 바구니: 바구니가 많을수록 더 달콤합니다." },
      ai: { en: "Hungary changed the rules in 2013 (3–4 puttonyos dropped), but the exam uses this traditional list.", kr: "헝가리는 2013년에 규정을 바꿨지만(3~4 푸토뇨쉬 폐지) 시험은 이 전통 분류를 따릅니다." }
    },
    22: {
      photo: "File:Vineyards in Napa Valley 7.jpg",
      viz: { type: "list", items: [
        { en: "A top luxury wine from the best grapes of the best vineyards", kr: "최고의 포도원에서 최고의 포도만 선별한 최고의 명품와인" },
        { en: "Made only in limited quantities; also called a boutique wine", kr: "한정 수량만 생산하며 Boutique Wine이라고도 부름" }
      ] },
      tip: { en: "Cult = a devoted following; boutique = a small specialist producer.", kr: "컬트 = 열성적인 추종자, 부티크 = 소규모 전문 생산자." }
    },
    23: {
      photo: "File:W2346-TireBouchonPoop 95957.2.JPG",
      viz: { type: "list", items: [
        { en: "A fee charged when guests bring their own wine to a restaurant", kr: "레스토랑에 손님이 와인을 직접 가지고 가서 마시는 경우 부과하는 요금" },
        { en: "Covers the service needed to drink it (glasses, opening, pouring)", kr: "와인을 마시는데 필요한 부대 서비스를 제공한 대가" }
      ] },
      tip: { en: "Cork = the stopper. BYO wine + service fee.", kr: "코르크 = 마개. 가져온 와인 + 서비스 요금." }
    },
    24: {
      viz: { type: "cards", items: [
        { photo: "File:Smelling wine.jpg", en: "Aroma", kr: "아로마", sub: { en: "From the grape itself and from fermentation", kr: "포도 자체에서 우러나온 향과 발효과정 중에 생겨난 향" } },
        { photo: "File:Fut bourguignon barrique bordelaise.jpg", en: "Bouquet", kr: "부케", sub: { en: "The complex scents that develop during ageing", kr: "숙성과정 중에 형성되는 변화무쌍한 독특한 향기" } }
      ] },
      tip: { en: "Aroma = grape + fermentation; Bouquet = ageing.", kr: "아로마 = 포도 + 발효, 부케 = 숙성." }
    }
  }
};
