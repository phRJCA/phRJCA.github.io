// 소믈리에 1급 실기시험 (practical exam) data.
// Sources: 한국식음료교육협회 소믈리에(1급) 자격시험 교재 p.130–138 (규정, 단품메뉴, Wine List)
// and 「소믈리에 1급 실기 구술문제 30」 PDF. Korean text follows the sources; `en` is a study translation.
// Menu → wine pairings are suggestions written for study (the book gives no answer key).
// evidence points at 필기 questions (SOMMELIER_BANK ids):
//   dish    = the 필기 answer pairs this exact dish with this wine            → "Verified"
//   type    = the 필기 answer pairs this food type with this wine/grape       → "Verified"
//   trait   = the 필기 confirms the wine trait the pairing reason relies on  → "Supported"
//   related = a similar 필기 question whose answer isn't on this wine list (shown for reference)
// photo / pairPhoto = hand-picked Wikimedia Commons files (plated dish, real bottle or glass,
// or one photo with both). Each wine's `label` names the actual bottle in its photo; the book's
// list gives no producers, so these are representative bottles of each wine. Each label was checked with
// Apple Vision OCR to contain the list's exact wording, then confirmed by eye.
window.SOMMELIER_PRACTICAL = {
  wineGroups: [
    { id: "champagne", en: "Champagne", kr: "샴페인" },
    { id: "sparkling", en: "Sparkling Wine", kr: "스파클링 와인" },
    { id: "white", en: "White Wine", kr: "화이트 와인" },
    { id: "red", en: "Red Wine", kr: "레드 와인" },
    { id: "rose", en: "Rosé Wine", kr: "로제 와인" },
    { id: "dessert", en: "Dessert Wine", kr: "디저트 와인" }
  ],

  // Wine List p.137–138, in book order.
  wines: [
    { id: "champagne-brut", group: "champagne", name: "Champagne Brut", country: "France", photo: "File:Champagne Veuve Clicquot Brut.jpg", label: "Veuve Clicquot Brut" },
    { id: "sekt-trocken", group: "sparkling", name: "Sekt Trocken", country: "Germany", photo: "File:Rotkäppchen Sekt rose trocken Piccoloflasche 2253.JPG", label: "Rotkäppchen Sekt Rosé Trocken (piccolo bottle)" },
    { id: "moscato-dasti", group: "sparkling", name: "Moscato d'Asti DOCG", country: "Italy", photo: "File:Moscato d'Asti.jpg", label: "Castello al Poggio Moscato d'Asti DOCG 2005" },
    { id: "asti-spumante", group: "sparkling", name: "Asti Spumante", country: "Italy", photo: "File:Cinzano Asti Spumante, 2012.jpg", label: "Cinzano Asti Spumante" },
    { id: "bourgogne-chardonnay", group: "white", name: "Bourgogne Chardonnay", country: "France", photo: "File:Domaine des Crets Mâcon-Chardonnay.jpg", label: "Domaine des Crêts Mâcon-Chardonnay 2016 — Grand Vin de Bourgogne" },
    { id: "sauvignon-blanc", group: "white", name: "Sauvignon Blanc", country: "New Zealand", photo: "File:Jackson Estate Sauvignon blanc.jpg", label: "Jackson Estate Sauvignon Blanc 2006, Marlborough" },
    { id: "riesling-kabinett", group: "white", name: "Riesling Kabinett", country: "Germany", other: "Rheingau", photo: "File:Schloss Vollrads Riesling Kabinett Trocken.jpg", label: "Schloss Vollrads Riesling Kabinett Trocken 2011, Rheingau" },
    { id: "fino-sherry", group: "white", name: "Fino Sherry", country: "Spain", photo: "File:Gutierrez Colosia Fino Sherry.jpg", label: "Gutiérrez Colosía Fino, Jerez" },
    { id: "cabernet-sauvignon", group: "red", name: "Cabernet Sauvignon", country: "France", photo: "File:2002 Stag's Leap Wine Cellars Cask 23.jpg", label: "Stag's Leap Cask 23 Cabernet Sauvignon 2002, Napa — no French Cabernet Sauvignon label exists on Commons" },
    { id: "bourgogne-pinot-noir", group: "red", name: "Bourgogne Pinot Noir", country: "France", photo: "File:Pinot noir DSC 9092.jpg", label: "Bourgogne Pinot Noir" },
    { id: "shiraz", group: "red", name: "Shiraz", country: "Australia", photo: "File:Goose-yard Block Shiraz.jpg", label: "Schubert Goose-yard Block Shiraz 2014, Barossa Valley" },
    { id: "carmenere", group: "red", name: "Carmenere", country: "Chile", photo: "File:Apaltagua Carmenere wine - Santiago, Chile (5278064260).jpg", label: "Apaltagua Reserva Carmenère 2009, Colchagua" },
    { id: "malbec", group: "red", name: "Malbec", country: "Argentina", photo: "File:Graffigna Centenario Malbec Reserva 2008.jpg", label: "Graffigna Centenario Malbec Reserva 2008" },
    { id: "pinotage", group: "red", name: "Pinotage", country: "South Africa", photo: "File:Simonsig Stellenbosch Pinotage Redhill 2008 à Stellenbosch.jpg", label: "Simonsig Redhill Pinotage 2008, Stellenbosch" },
    { id: "nebbiolo", group: "red", name: "Nebbiolo", country: "Italy", photo: "File:Nebbiolo d'Alba 2003 - BACK.jpg", label: "F.lli Moscone Nebbiolo d'Alba" },
    { id: "sangiovese", group: "red", name: "Sangiovese", country: "Italy", photo: "File:Sangiovese wine.jpg", label: "Sangiovese di Romagna" },
    { id: "tempranillo", group: "red", name: "Tempranillo", country: "Spain", photo: "File:Tempranillo de Faustino V (Oyón, Rioja DOCa).jpg", label: "Faustino V Tempranillo, Rioja" },
    { id: "white-zinfandel", group: "rose", name: "White Zinfandel", country: "U.S.A.", photo: "File:Bottle and glass of Barefoot white zinfandel wine, 2012.jpg", label: "Barefoot White Zinfandel" },
    { id: "eiswein-silvaner", group: "dessert", name: "Eiswein Silvaner", country: "Germany", photo: "File:Dr Loosen and Robert Weil wine bottles.jpg", label: "Dr. Loosen Riesling Eiswein 2002 — no Silvaner Eiswein photo exists on Commons" },
    { id: "tokaji-aszu", group: "dessert", name: "Tokaji Aszú, 5 Puttonyos", country: "Hungary", photo: "File:Tokaji Aszu.JPG", label: "Vivamus Tokaji Aszú 5 Puttonyos" },
    { id: "sauternes", group: "dessert", name: "Sauternes", country: "France", photo: "File:Clos Haut Peyraguey 1986.jpg", label: "Château Clos Haut-Peyraguey 1986, Sauternes 1er Cru" },
    { id: "tawny-port", group: "dessert", name: "Douro Reserve Tawny Port", country: "Portugal", photo: "File:Niepoort 10 Year Old Tawny Port (14433366219).jpg", label: "Niepoort 10 Year Old Tawny Port" }
  ],

  menuGroups: [
    { id: "beef", en: "Beef", kr: "Beef MENU" },
    { id: "fish", en: "Fish", kr: "Fish MENU" },
    { id: "poultry", en: "Poultry", kr: "Poultry" },
    { id: "dessert", en: "Dessert", kr: "Dessert MENU" }
  ],

  // 단품메뉴 p.132–136. best = suggested wine id, alts = also acceptable.
  menus: [
    {
      id: "beef-1", group: "beef", n: 1,
      photo: "File:Chateaubriand (1).jpg",
      en: "Grilled Chateau Briand Beef Medallion with Shallot Compote and Cepe Mushroom Sauce, Truffle flavored Duchesse, grilled Asparagus and baked Cherry Tomato",
      kr: "송로 버섯 향의 감자, 아스파라거스와 체리 토마토를 곁들인 샬롯 졸임과 세페 버섯소스의 샤또브리앙스테이크",
      best: "cabernet-sauvignon", alts: ["bourgogne-pinot-noir", "nebbiolo"],
      evidence: [
        { q: "rec-54", wine: "cabernet-sauvignon", level: "type" }
      ],
      why: {
        kr: "최상급 안심 부위인 샤또브리앙에는 보르도 스타일의 카베르네 소비뇽이 클래식한 매칭입니다. 탄탄한 타닌과 블랙커런트·삼나무 향이 고기의 육즙과 균형을 이루고, 숙성에서 오는 흙내음이 세페 버섯과 트러플 향을 살려 줍니다.",
        en: "Chateaubriand is the prime centre of the tenderloin, and Bordeaux-style Cabernet Sauvignon is the classic partner. Its firm tannins and cassis/cedar notes balance the juicy meat, and its earthy, aged character lifts the cèpe and truffle."
      }
    },
    {
      id: "beef-2", group: "beef", n: 2,
      pairPhoto: { file: "File:Zinfandel paired with Angus Ribeye.jpg", caption: { en: "Rib eye steak with red wine", kr: "레드와인을 곁들인 립아이 스테이크" } },
      en: "Grilled Australian Beef Rib Eye Steak with Peppercorn Sauce, Steamed Rice and Seasonal Vegetables",
      kr: "감자, 흰밥과 야채를 곁들인 통 후추 소스의 잣가루를 입힌 호주 산 쇠고기 립아이 스테이크",
      best: "shiraz", alts: ["malbec", "cabernet-sauvignon"],
      evidence: [
        { q: "cls-20", wine: "shiraz", level: "trait", fact: {kr: "필기: 호주를 대표하는 품종은 쉬라즈입니다.", en: "Written exam: Shiraz is Australia's signature grape."} },
        { q: "rec-54", wine: "cabernet-sauvignon", level: "type" }
      ],
      why: {
        kr: "호주산 립아이에는 같은 호주의 쉬라즈를 추천합니다. 쉬라즈 특유의 검은 후추 향이 페퍼콘 소스와 어우러지고, 풍부한 과일 맛과 바디감이 마블링이 많은 립아이의 지방을 받쳐 줍니다.",
        en: "Australian rib eye with Australian Shiraz: Shiraz's signature black-pepper spice echoes the peppercorn sauce, and its ripe fruit and full body stand up to the well-marbled, fatty cut."
      }
    },
    {
      id: "beef-3", group: "beef", n: 3,
      photo: "File:T-Bone Steak (9417095101).jpg",
      en: "Grilled Beef T-Bone Steak under Pine Nut Cover with Peppercorn Sauce, Pan Fried Potatoes and Seasonal Vegetables",
      kr: "감자와 야채를 곁들인 후추 소스의 잣가루를 입힌 T-bone 스테이크",
      best: "sangiovese", alts: ["malbec", "shiraz", "cabernet-sauvignon"],
      evidence: [
        { q: "rec-54", wine: "cabernet-sauvignon", level: "type" }
      ],
      why: {
        kr: "T-본 스테이크는 토스카나의 '비스테카 알라 피오렌티나'로 유명하며, 같은 지역의 산지오베제(키안티)와 전통적으로 함께합니다. 높은 산도가 지방을 정리해 주고, 체리와 허브 향이 잣의 고소함과 잘 어울립니다.",
        en: "T-bone is Tuscany's bistecca alla fiorentina, traditionally served with the region's Sangiovese (Chianti). Its high acidity cuts the fat, and its cherry and herb notes suit the nutty pine-nut crust."
      }
    },
    {
      id: "beef-4", group: "beef", n: 4,
      pairPhoto: { file: "File:Malbec and steak.jpg", caption: { en: "Steak with Malbec", kr: "말벡을 곁들인 스테이크" } },
      en: "Grilled Beef Sirloin Steak with Demi-glace Sauce, Steamed Rice and Seasonal Vegetables",
      kr: "흰밥과 야채를 곁들인 버섯 소스의 쇠고기 등심스테이크",
      best: "malbec", alts: ["tempranillo", "cabernet-sauvignon"],
      evidence: [
        { q: "rec-54", wine: "cabernet-sauvignon", level: "type" }
      ],
      why: {
        kr: "아르헨티나 말벡은 소고기 그릴 요리(아사도)와 함께 발달한 와인입니다. 진한 자두·블랙베리 과일 맛과 부드러운 타닌이 진한 데미글라스 소스와 등심의 풍미를 감싸 줍니다.",
        en: "Argentine Malbec grew up alongside grilled beef (asado). Its dark plum and blackberry fruit and soft tannins wrap around the rich demi-glace and the savoury sirloin."
      }
    },
    {
      id: "beef-5", group: "beef", n: 5,
      photo: "File:Veal scallopini with polenta crescents.jpg",
      en: "Grilled Veal Tenderloin Steak Medallion with Tarragon Sauce, Potato Cake and Root Vegetables",
      kr: "감자 케익과 야채를 곁들인 타라곤 소스의 송아지안심스테이크",
      best: "white-zinfandel", alts: ["bourgogne-pinot-noir", "sangiovese", "bourgogne-chardonnay"],
      evidence: [
        { q: "rec-13", wine: "white-zinfandel", level: "type", fact: {kr: "화이트 진판델은 미국의 대표적인 블러시 와인입니다.", en: "White Zinfandel is the classic American blush wine."} },
        { q: "cls-22", wine: "bourgogne-pinot-noir", level: "trait", fact: {kr: "필기: 피노 누아는 껍질이 얇고 타닌이 적은 품종입니다.", en: "Written exam: Pinot Noir is thin-skinned and low in tannin."} }
      ],
      why: {
        kr: "필기 기출(13번)에서 블러시 와인에 가장 적합한 음식은 '라이트 소스의 소고기 요리'입니다. 화이트 진판델은 미국의 대표적인 블러시(로제) 와인으로, 가벼운 바디와 딸기·수박 같은 붉은 과일 향, 은은한 단맛이 섬세한 송아지 안심과 가벼운 타라곤 소스를 누르지 않고 감싸 줍니다.",
        en: "The written exam (No. 13) pairs blush wine with a light-sauced beef dish. White Zinfandel, America's classic blush, has a light body, strawberry and watermelon fruit and a touch of sweetness, so it flatters delicate veal and a light tarragon sauce instead of overpowering them."
      }
    },
    {
      id: "beef-6", group: "beef", n: 6,
      photo: "File:Herb Crusted Venison Medallions (3084102528).jpg",
      en: "Marinated Venison Tenderloin on Pine Reduction, Braised Endive, Caramelized Tomato and Brussel Sprouts",
      kr: "앤다이브, 체리토마토와 꽃 양배추를 곁들인 솔잎향의 소스로 맛을 낸 절인 사슴고기안심",
      best: "nebbiolo", alts: ["shiraz", "carmenere", "cabernet-sauvignon"],
      evidence: [
        { q: "tas-28", wine: "nebbiolo", level: "trait", fact: {kr: "필기: 풀바디 와인을 만드는 곳은 바롤로(네비올로)입니다.", en: "Written exam: Barolo (Nebbiolo) makes full-bodied wine."} },
        { q: "rec-54", wine: "cabernet-sauvignon", level: "type" }
      ],
      why: {
        kr: "사슴고기 같은 야생육(게임)에는 산도와 타닌이 강한 네비올로가 좋습니다. 장미·타르·가죽 같은 복합적인 향이 사슴고기의 야생 풍미와 솔잎 소스의 향을 받쳐 주고, 엔다이브의 쌉쌀함과도 균형을 이룹니다.",
        en: "Game like venison wants a high-acid, high-tannin red such as Nebbiolo. Its complex rose, tar and leather notes match the wild flavour and the pine reduction, and balance the bitterness of the endive."
      }
    },
    {
      id: "beef-7", group: "beef", n: 7,
      photo: "File:Prime Rib in Indianapolis.jpg",
      en: "Roasted Beef Prime Rib with Mixed Mushroom Sauce, Herb Mashed Potatoes and Vegetables",
      kr: "감자와 야채를 곁들인 버섯 소스의 로스트비프프라임립",
      best: "carmenere", alts: ["cabernet-sauvignon", "tempranillo"],
      evidence: [
        { q: "rec-54", wine: "cabernet-sauvignon", level: "type" },
        { q: "rec-23", wine: null, level: "related", fact: {kr: "필기 정답 가메(Gamay)는 이 와인리스트에 없습니다.", en: "The written answer, Gamay, is not on this wine list."} }
      ],
      why: {
        kr: "칠레 까르메네르는 진한 과일 맛과 부드러운 타닌, 그리고 허브·피망·스모키한 향이 특징입니다. 로스트한 프라임립의 구운 풍미, 버섯 소스, 허브 매쉬드 포테이토와 자연스럽게 어울립니다.",
        en: "Chilean Carmenere has dark fruit, soft tannins and herbal, green-pepper and smoky notes. These follow the roasted crust of the prime rib, the mushroom sauce and the herb mashed potatoes."
      }
    },
    {
      id: "fish-1", group: "fish", n: 1,
      photo: "File:Prawn salad with garlic croutons.jpg",
      en: "Prawns and Seasonal Salad with Honey Dill Mustard Sauce",
      kr: "야채를 곁들인 꿀과 겨자소스로 맛을 낸 딜 향의 새우",
      best: "sauvignon-blanc", alts: ["riesling-kabinett", "fino-sherry"],
      evidence: [
        { q: "cls-85", wine: "sauvignon-blanc", level: "trait", fact: {kr: "필기: 소비뇽 블랑의 아로마는 연기향, 허브향, 자몽입니다.", en: "Written exam: Sauvignon Blanc smells of smoke, herbs and grapefruit."} }
      ],
      why: {
        kr: "뉴질랜드 소비뇽 블랑의 상큼한 산도와 풀·허브 향이 샐러드와 딜 향에 잘 맞고, 산도가 머스터드 소스의 맛을 깔끔하게 정리해 줍니다. 새우의 단맛과도 잘 어울립니다.",
        en: "New Zealand Sauvignon Blanc's zesty acidity and grassy, herbal aromas match the salad and the dill, and the acidity freshens the mustard dressing while flattering the sweet prawns."
      }
    },
    {
      id: "fish-2", group: "fish", n: 2,
      photo: "File:Tuna na žaru - Konoba Kolona (14982130756).jpg",
      en: "Grilled Mero Fish on Sautéed Spinach Served with Noilly Prat Sauce",
      kr: "와인 소스의 시금치 볶음 위에 얹은 메로구이",
      best: "bourgogne-chardonnay", alts: ["riesling-kabinett", "fino-sherry"],
      why: {
        kr: "메로는 기름지고 살이 풍부한 생선이고 누알리 프라 소스는 크리미합니다. 바디감 있는 부르고뉴 샤르도네의 버터·견과 향과 적당한 산도가 생선의 기름짐과 소스의 무게를 잘 받쳐 줍니다.",
        en: "Mero (toothfish) is rich and oily, and the Noilly Prat (dry vermouth) sauce is creamy. Fuller-bodied Bourgogne Chardonnay, with buttery, nutty notes and good acidity, matches that weight."
      }
    },
    {
      id: "fish-3", group: "fish", n: 3,
      photo: "File:-2021-12-19 Fillet of sea bass, sautéed new potatoes, braised fennel, broccoli, white wine and dill cream sauce, Trimingham, Norfolk (2).jpg",
      en: "Poached Sea Bass with Braised Rucola and Tagliatelle",
      kr: "루꼴라와 파스타를 곁들인 농어포치드",
      best: "riesling-kabinett", alts: ["sauvignon-blanc", "bourgogne-chardonnay"],
      why: {
        kr: "포치드(데친) 농어는 맛이 섬세하므로 알코올이 낮고 가벼운 라인가우 리슬링 카비넷이 좋습니다. 산뜻한 산도와 시트러스·흰꽃 향이 생선을 압도하지 않고, 루꼴라의 쌉쌀함을 부드럽게 해 줍니다.",
        en: "Poached sea bass is delicate, so a light, low-alcohol Rheingau Riesling Kabinett fits. Its bright acidity and citrus/white-flower notes don't overpower the fish and soften the bitter rocket."
      }
    },
    {
      id: "fish-4", group: "fish", n: 4,
      photo: "File:Carpaccio Dicentrarchus labrax.jpg",
      en: "Fresh Sea Bream Carpaccio with Green Peppercorn & Wasabi Mayonnaise",
      kr: "와사비 마요네즈소스의 도미카파치오",
      best: "bourgogne-chardonnay", alts: ["sekt-trocken", "champagne-brut", "sauvignon-blanc", "fino-sherry"],
      evidence: [
        { q: "rec-33", wine: "bourgogne-chardonnay", level: "type", fact: {kr: "필기: 흰살 생선 회에 어울리는 품종 = 세미용, 샤르도네, 피노 그리 (코르비나는 적포도라 제외). 카르파치오 = 흰살 생선(도미)을 날로 얇게 저민 요리.", en: "Written exam: Semillon, Chardonnay and Pinot Gris suit raw white fish (Corvina, a red grape, is the odd one out). Carpaccio is raw, thinly sliced sea bream."} }
      ],
      why: {
        kr: "필기 기출(33번)에서 흰살 생선 회 요리에 어울리는 품종으로 샤르도네가 제시됩니다. 도미 카르파치오는 흰살 생선을 날로 얇게 저민 요리이므로, 부르고뉴 샤르도네의 사과·레몬 향과 산도, 미네랄이 도미의 담백함을 살리고 와사비 마요네즈의 크리미함과도 균형을 이룹니다.",
        en: "The written exam (No. 33) lists Chardonnay for raw white-fish dishes. Sea-bream carpaccio is raw, thinly sliced white fish, so Bourgogne Chardonnay's apple and lemon notes, acidity and minerality lift the delicate fish and balance the creamy wasabi mayonnaise."
      }
    },
    {
      id: "fish-5", group: "fish", n: 5,
      photo: "File:Grilled salmon.jpg",
      en: "Cajun Spiced Salmon Steak with Broccoli and Almonds, Served with Black Bean Rice and Sweet Corn",
      kr: "스위트 콘과 검은 콩 밥, 브로컬리와 알몬드를 곁들인 케이준 양념의 연어스테이크",
      best: "bourgogne-pinot-noir", alts: ["white-zinfandel", "riesling-kabinett"],
      evidence: [
        { q: "cls-22", wine: "bourgogne-pinot-noir", level: "trait", fact: {kr: "필기: 피노 누아는 껍질이 얇고 타닌이 적은 품종입니다.", en: "Written exam: Pinot Noir is thin-skinned and low in tannin."} }
      ],
      why: {
        kr: "연어는 레드와인과 어울리는 대표적인 생선으로, 타닌이 적고 산도가 좋은 피노 누아가 클래식한 매칭입니다. 붉은 과일 향이 케이준 향신료와 어울리고, 연어의 기름진 맛을 산도가 정리해 줍니다.",
        en: "Salmon is the classic fish for red wine, and low-tannin, high-acid Pinot Noir is the textbook match. Its red fruit works with the Cajun spice, and its acidity cuts the oily salmon."
      }
    },
    {
      id: "fish-6", group: "fish", n: 6,
      pairPhoto: { file: "File:Brie caviar duck pate and champagne.jpg", caption: { en: "Caviar with Champagne", kr: "샴페인을 곁들인 캐비어" } },
      en: "Pink Pepper Corn Crusted Halibut on Sautéed Mustard Cress, Sea Urchin and Champagne Emulsion with Beluga Caviar",
      kr: "철갑상어 알을 곁들인 성게와 샴페인소스 무순 볶음과 핑크 페퍼콘 입힌 크러스터 광어",
      best: "champagne-brut", alts: ["bourgogne-chardonnay"],
      evidence: [
        { q: "rec-24", wine: "champagne-brut", level: "dish" }
      ],
      why: {
        kr: "샴페인 소스와 벨루가 캐비어가 들어간 요리이므로 샴페인 브뤼가 가장 자연스럽습니다. 섬세한 기포와 높은 산도, 효모·브리오슈 향이 캐비어와 성게의 짠맛·감칠맛을 돋우는 고전적인 조합입니다.",
        en: "With a Champagne emulsion and Beluga caviar, Champagne Brut is the natural choice. Fine bubbles, high acidity and brioche notes lift the salty, savoury caviar and sea urchin — a classic luxury pairing."
      }
    },
    {
      id: "fish-7", group: "fish", n: 7,
      photo: "File:Lobster Thermidor.jpg",
      en: "Fresh Lobster Ragout, Green Asparagus and Chablis Sauce",
      kr: "그린 아스파라거스와 샤블리 소스의 바다가재라고트",
      best: "bourgogne-chardonnay", alts: ["champagne-brut", "sauvignon-blanc"],
      evidence: [
        { q: "rec-96", wine: "bourgogne-chardonnay", level: "type", fact: {kr: "샤블리는 부르고뉴의 샤르도네이고, 바닷가재도 굴과 같은 갑각·패류 해산물입니다.", en: "Chablis is Burgundy Chardonnay, and lobster is shellfish like oysters."} }
      ],
      why: {
        kr: "샤블리는 부르고뉴의 샤르도네로 만든 와인이므로, 샤블리 소스에는 부르고뉴 샤르도네가 가장 잘 맞습니다. 미네랄과 산도가 바닷가재의 단맛을 살리고, 바디감이 라구의 풍부함을 받쳐 줍니다.",
        en: "Chablis is Burgundian Chardonnay, so a Chablis sauce calls for Bourgogne Chardonnay. Its minerality and acidity bring out the sweet lobster, and its body supports the rich ragout."
      }
    },
    {
      id: "poultry-1", group: "poultry", n: 1,
      photo: "File:Duck breast, mixed vegetables, mashed potatoes, and trumpet and shiitake mushrooms - Massachusetts.jpg",
      en: "Grilled Duck Breast with Mushroom Ragout and Coffee Sauce",
      kr: "버섯요리와 커피 소스로 맛을 낸 오리가슴살",
      best: "pinotage", alts: ["bourgogne-pinot-noir", "tempranillo"],
      why: {
        kr: "피노타지는 피노 누아와 생소(Cinsault)를 교배한 남아공 품종으로, 오리와 잘 맞는 피노 누아의 성격에 커피·모카·스모키한 향이 더해집니다. 이 향이 커피 소스와 직접 연결되고, 흙내음이 버섯 라구와 어울립니다.",
        en: "Pinotage, South Africa's Pinot Noir × Cinsault cross, has Pinot's affinity for duck plus coffee, mocha and smoky notes. Those link straight to the coffee sauce, and its earthiness suits the mushroom ragout."
      }
    },
    {
      id: "poultry-2", group: "poultry", n: 2,
      pairPhoto: { file: "File:Pate de foie gras with Sauternes and bread.jpg", caption: { en: "Foie gras with Sauternes", kr: "소테른을 곁들인 푸아그라" } },
      en: "Flamed Foie-Gras and Green Apple Stir Fry on Blueberry Toast with Camus XO Mousse and Marsalas Reduction",
      kr: "마살라 와인 소스와 골든 까뮤XO 무스을 곁들인 그린사과 졸임과 블루베리 토스트의 거위간",
      best: "sauternes", alts: ["tokaji-aszu", "eiswein-silvaner"],
      evidence: [
        { q: "rec-75", wine: "sauternes", level: "dish" }
      ],
      why: {
        kr: "푸아그라와 소테른은 가장 유명한 클래식 매칭입니다. 귀부와인의 꿀·살구 향과 단맛이 푸아그라의 진한 기름짐과 대조를 이루고, 높은 산도가 입안을 정리해 줍니다. 그린 애플과 마살라 소스의 단맛과도 잘 맞습니다.",
        en: "Foie gras with Sauternes is the most famous classic pairing. The noble-rot honey and apricot sweetness contrasts the rich fat, high acidity cleans the palate, and it suits the green apple and Marsala reduction."
      }
    },
    {
      id: "poultry-3", group: "poultry", n: 3,
      photo: "File:The Food at Davids Kitchen 022.jpg",
      en: "Smoked Chicken Breast on Sautéed Spinach Served with Sun Dried Tomato and Chablis Sauce",
      kr: "태양에 말린 토마토, 와인 소스와 볶음시금치를 곁들인 훈제 닭가슴살",
      best: "bourgogne-chardonnay", alts: ["sangiovese", "bourgogne-pinot-noir"],
      why: {
        kr: "샤블리 소스를 사용하므로 같은 부르고뉴 샤르도네를 추천합니다. 오크 숙성에서 오는 은은한 스모키·바닐라 향이 훈제 닭가슴살과 어울리고, 산도가 선드라이 토마토의 진한 맛과 균형을 이룹니다.",
        en: "The Chablis sauce points to Bourgogne Chardonnay. Light oak-derived smoky/vanilla notes echo the smoked chicken, and its acidity balances the intense sun-dried tomato."
      }
    },
    {
      id: "dessert-1", group: "dessert", n: 1,
      photo: "File:Carrot cake - Milfey Patisserie 2026-09-07.jpg",
      en: "Coconut flavored Carrot Cake with Yogurt Ice Cream and Raspberry Sauce",
      kr: "요구르트 아이스크림과 산딸기 소스의 코코넛 향의 당근 케익",
      best: "moscato-dasti", alts: ["eiswein-silvaner", "asti-spumante"],
      why: {
        kr: "디저트 와인은 디저트보다 단맛이 같거나 더 높아야 합니다. 모스카토 다스티는 알코올이 낮고(약 5%) 은은한 기포와 복숭아·꽃 향이 있어, 가벼운 당근 케이크와 요거트 아이스크림, 산딸기 소스에 상큼하게 어울립니다.",
        en: "A dessert wine should be at least as sweet as the dessert. Moscato d'Asti is low in alcohol (about 5%), gently fizzy and peachy-floral, a fresh match for carrot cake, yogurt ice cream and raspberry."
      }
    },
    {
      id: "dessert-2", group: "dessert", n: 2,
      photo: "File:Parfait samples by pinguino in Osaka, Japan.jpg",
      en: "Berry Parfait with a Pecan & Chocolate Pudding",
      kr: "베리 파르페와 초코렛 푸딩",
      best: "tawny-port", alts: ["tokaji-aszu"],
      why: {
        kr: "토니 포트는 오크통에서 오래 숙성되어 견과류·캐러멜·건과일 향이 납니다. 이 향이 피칸과 초콜릿 푸딩과 잘 어울리고, 주정강화 와인의 단맛과 무게감이 진한 초콜릿에 밀리지 않습니다.",
        en: "Tawny Port is long-aged in cask and tastes of nuts, caramel and dried fruit, which suit the pecan and chocolate pudding. Its fortified sweetness and weight aren't overwhelmed by rich chocolate."
      }
    },
    {
      id: "dessert-3", group: "dessert", n: 3,
      photo: "File:Charlotte aux fraises.JPG",
      en: "Strawberry Charlotte with Fresh Fruits and Sabayon Sauce",
      kr: "과일과 샤바욘 소스를 곁들인 딸기 샤롯데",
      best: "asti-spumante", alts: ["moscato-dasti", "eiswein-silvaner"],
      why: {
        kr: "아스티 스푸만테는 모스카토 품종으로 만든 달콤한 스파클링으로, 신선한 과일 향과 기포가 딸기와 생과일에 잘 어울립니다. 가벼운 단맛과 기포가 사바용 소스의 크리미함을 산뜻하게 정리해 줍니다.",
        en: "Asti Spumante is a sweet Moscato sparkling wine; its fresh fruit aromas and bubbles suit strawberries and fresh fruit, and lighten the creamy sabayon."
      }
    }
  ],

  // 고객서비스 진행 순서 (p.130–131). ① is an announcement, not a step at the table.
  // Short list: the fewest wines that still give an accepted answer (best or "also works") for all
  // 20 menus. The set itself is worked out in sommelier-practical.js (search over all wine
  // combinations, ties broken by verified answers, then best matches). `why` is what to tell the
  // judge where the short-list wine is an "also works" pick rather than the menu's best match.
  shortList: {
    // Red only, for all 20 menus (prof: find a good comment for every dish). Menus a red already
    // answers keep the computed pick; `why` / `link` give the red pick and comment for the rest
    // (fish, foie gras, desserts) and, in red mode, replace the usual comment for veal, salmon
    // and duck. The comments avoid "low/soft tannin" (it invites "then why not white?").
    // `rule` / `explain` replace the short-list ones in red mode.
    red: {
      "why": {
        "beef-5": {
          "wine": "bourgogne-pinot-noir",
          "en": "Veal is pale, elegant meat, so it suits an elegant red: Bourgogne Pinot Noir's light body lets the veal lead, and its herbal, forest-floor notes echo the tarragon sauce.",
          "kr": "송아지는 옅고 우아한 고기라 우아한 레드가 어울립니다. 부르고뉴 피노 누아의 가벼운 바디가 송아지 맛을 살리고, 허브·숲 향이 타라곤 소스와 이어집니다."
        },
        "fish-1": {
          "wine": "bourgogne-pinot-noir",
          "en": "Bourgogne Pinot Noir's light body and silky texture keep the sweet prawns in front, and its bright acidity and fresh red fruit lift the honey-mustard dressing like a squeeze of lemon.",
          "kr": "부르고뉴 피노 누아의 가벼운 바디와 실키한 질감이 달큰한 새우를 살려 주고, 생기 있는 산도와 신선한 붉은 과일 향이 레몬즙처럼 꿀 겨자 드레싱을 살려 줍니다."
        },
        "fish-2": {
          "wine": "bourgogne-pinot-noir",
          "en": "Mero is a rich, meaty fish, so it can take an elegant red: Pinot Noir's silky texture matches the buttery flesh, and its acidity cuts the creamy Noilly Prat sauce.",
          "kr": "메로는 기름지고 살이 두툼한 생선이라 우아한 레드와도 어울립니다. 피노 누아의 실키한 질감이 버터 같은 살과 맞고, 산도가 크리미한 누아이 프라 소스를 정리해 줍니다."
        },
        "fish-3": {
          "wine": "bourgogne-pinot-noir",
          "en": "An elegant, light-bodied Pinot Noir is gentle with poached sea bass, and its earthy, herbal notes pick up the peppery rucola.",
          "kr": "우아하고 가벼운 피노 누아는 포치드 농어와 부드럽게 어울리고, 흙·허브 향이 쌉쌀한 루꼴라와 이어집니다."
        },
        "fish-4": {
          "wine": "bourgogne-pinot-noir",
          "en": "Raw sea bream calls for finesse: Pinot Noir's delicate, fresh red fruit sits lightly on the fish like a garnish, and its acidity balances the creamy wasabi mayonnaise and green peppercorn.",
          "kr": "날 도미에는 섬세함이 필요합니다. 피노 누아의 섬세하고 신선한 붉은 과일 향이 가니시처럼 생선을 가볍게 받쳐 주고, 산도가 크리미한 와사비 마요네즈와 그린 페퍼콘과 균형을 이룹니다."
        },
        "fish-5": {
          "wine": "bourgogne-pinot-noir",
          "en": "Salmon is the 'meatiest' fish and a classic match for Pinot Noir: its red-cherry fruit works with the Cajun spice, and its acidity cuts the oily salmon.",
          "kr": "연어는 가장 '고기 같은' 생선으로 피노 누아와 클래식한 짝입니다. 붉은 체리 향이 케이준 양념과 어울리고, 산도가 기름진 연어를 정리해 줍니다."
        },
        "fish-6": {
          "wine": "bourgogne-pinot-noir",
          "en": "Pinot Noir is also a Champagne grape, so it ties in with the Champagne emulsion, and its silky, elegant texture suits the rich halibut, sea urchin and caviar.",
          "kr": "피노 누아는 샴페인 품종이기도 해서 샴페인 소스와 연결되고, 실키하고 우아한 질감이 진한 광어·성게·캐비아와 어울립니다."
        },
        "fish-7": {
          "wine": "bourgogne-pinot-noir",
          "en": "Lobster is sweet and rich, and Bourgogne Pinot Noir comes from Burgundy, the same region as Chablis: its silky red fruit flatters the sweet lobster, and its acidity cuts the creamy sauce.",
          "kr": "바닷가재는 달고 풍부하며, 부르고뉴 피노 누아는 샤블리와 같은 부르고뉴 지방 와인입니다. 실키한 붉은 과일 향이 달큰한 바닷가재를 살리고, 산도가 크리미한 소스를 정리해 줍니다."
        },
        "poultry-1": {
          "wine": "bourgogne-pinot-noir",
          "en": "Duck and Pinot Noir is a classic: cherry is the traditional garnish for duck, the acidity cuts its fat, and Burgundy's earthy notes match the mushroom ragout and coffee sauce.",
          "kr": "오리와 피노 누아는 클래식한 짝입니다. 체리는 오리 요리의 전통적인 가니시이고, 산도가 기름기를 정리하며, 부르고뉴의 흙내음이 버섯 라구와 커피 소스에 어울립니다."
        },
        "poultry-2": {
          "wine": "bourgogne-pinot-noir",
          "en": "Pinot Noir's red-berry fruit works like a berry compote with the foie gras, matching the blueberry toast and Marsala reduction, and its bright acidity cuts the richness.",
          "kr": "피노 누아의 붉은 베리 향이 베리 콤포트처럼 푸아그라와 어울리며 블루베리 토스트·마살라 소스와 이어지고, 생기 있는 산도가 진한 맛을 정리해 줍니다."
        },
        "poultry-3": {
          "wine": "bourgogne-pinot-noir",
          "en": "Smoked chicken has a smoky, woodsy edge: Bourgogne Pinot Noir's light body lets the chicken lead, its earthy, forest-floor notes echo the smoke and the sun-dried tomato, and its acidity balances the sauce.",
          "kr": "훈제 닭가슴살에는 훈연·나무 향이 있습니다. 부르고뉴 피노 누아의 가벼운 바디가 닭고기를 살리고, 흙·숲 향이 훈연 향과 말린 토마토에 이어지며, 산도가 소스와 균형을 이룹니다."
        },
        "dessert-1": {
          "wine": "bourgogne-pinot-noir",
          "en": "Pinot Noir's raspberry and cherry notes echo the raspberry sauce, and its light body and acidity keep the carrot cake and yogurt ice cream fresh.",
          "kr": "피노 누아의 산딸기·체리 향이 산딸기 소스와 이어지고, 가벼운 바디와 산도가 당근 케이크와 요구르트 아이스크림을 산뜻하게 해 줍니다."
        },
        "dessert-2": {
          "wine": "bourgogne-pinot-noir",
          "en": "Bourgogne Pinot Noir's red-berry aromas echo the berry parfait like a fruit sauce, its cherry notes pair with the chocolate pudding, and its light body keeps the dessert fresh.",
          "kr": "부르고뉴 피노 누아의 붉은 베리 향이 베리 파르페와 과일 소스처럼 어울리고, 체리 향이 초콜릿 푸딩과 맞으며, 가벼운 바디가 디저트를 산뜻하게 해 줍니다."
        },
        "dessert-3": {
          "wine": "bourgogne-pinot-noir",
          "en": "Pinot Noir's strawberry and red-cherry aromas echo the fresh strawberries, and its light body suits the airy charlotte and sabayon.",
          "kr": "피노 누아의 딸기·붉은 체리 향이 신선한 딸기와 이어지고, 가벼운 바디가 부드러운 샤를로트와 사바욘에 어울립니다."
        }
      },
      "link": {
        "beef-5": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Elegant, light body; herbal forest notes",
            "Pale veal, tarragon"
          ],
          "kr": [
            "우아하고 가벼운 바디, 허브·숲 향",
            "옅은 송아지, 타라곤"
          ]
        },
        "fish-1": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Silky, bright acidity",
            "Sweet prawns, honey-mustard"
          ],
          "kr": [
            "실키함, 생기 있는 산도",
            "달큰한 새우, 꿀 겨자"
          ]
        },
        "fish-2": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Silky texture, acidity",
            "Meaty mero, creamy sauce"
          ],
          "kr": [
            "실키한 질감, 산도",
            "두툼한 메로, 크리미한 소스"
          ]
        },
        "fish-3": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Light & elegant, earthy-herbal",
            "Poached sea bass, rucola"
          ],
          "kr": [
            "가볍고 우아함, 흙·허브 향",
            "포치드 농어, 루꼴라"
          ]
        },
        "fish-4": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Finesse, fresh red fruit",
            "Raw sea bream, wasabi mayo"
          ],
          "kr": [
            "섬세함, 신선한 붉은 과일",
            "날 도미, 와사비 마요"
          ]
        },
        "fish-5": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Red cherry, bright acidity",
            "Oily salmon, Cajun spice"
          ],
          "kr": [
            "붉은 체리 향, 생기 있는 산도",
            "기름진 연어, 케이준 양념"
          ]
        },
        "fish-6": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Champagne grape, silky texture",
            "Champagne emulsion, sea urchin & caviar"
          ],
          "kr": [
            "샴페인 품종, 실키한 질감",
            "샴페인 소스, 성게·캐비아"
          ]
        },
        "fish-7": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Burgundy (like Chablis), silky red fruit",
            "Sweet lobster, Chablis sauce"
          ],
          "kr": [
            "부르고뉴(샤블리와 같은 지방), 실키한 붉은 과일",
            "달큰한 바닷가재, 샤블리 소스"
          ]
        },
        "poultry-1": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Cherry fruit, earthy notes",
            "Fatty duck, mushroom & coffee"
          ],
          "kr": [
            "체리 향, 흙내음",
            "기름진 오리, 버섯·커피 소스"
          ]
        },
        "poultry-2": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Red-berry 'compote', bright acidity",
            "Rich foie gras, blueberry & Marsala"
          ],
          "kr": [
            "붉은 베리 '콤포트', 생기 있는 산도",
            "진한 푸아그라, 블루베리·마살라"
          ]
        },
        "poultry-3": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Light body, earthy forest notes",
            "Smoked chicken, sun-dried tomato"
          ],
          "kr": [
            "가벼운 바디, 흙·숲 향",
            "훈제 닭가슴살, 말린 토마토"
          ]
        },
        "dessert-1": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Raspberry & cherry, light body",
            "Raspberry sauce, carrot cake"
          ],
          "kr": [
            "산딸기·체리 향, 가벼운 바디",
            "산딸기 소스, 당근 케이크"
          ]
        },
        "dessert-2": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Red berry & cherry, light body",
            "Berry parfait, chocolate pudding"
          ],
          "kr": [
            "붉은 베리·체리 향, 가벼운 바디",
            "베리 파르페, 초콜릿 푸딩"
          ]
        },
        "dessert-3": {
          "wine": "bourgogne-pinot-noir",
          "en": [
            "Strawberry & red cherry, light body",
            "Fresh strawberries, sabayon"
          ],
          "kr": [
            "딸기·붉은 체리 향, 가벼운 바디",
            "신선한 딸기, 사바욘"
          ]
        }
      },
      "rule": {
        "cabernet-sauvignon": {
          "en": "Beef (steak, roast, venison) = heavy → Cabernet Sauvignon (Red Wine): firm tannin + the meat's fat & protein; blackcurrant & cedar.",
          "kr": "소고기(스테이크·로스트·사슴) = 묵직함 → 카베르네 소비뇽 (레드 와인): 탄탄한 타닌 + 고기의 지방·단백질, 블랙커런트·삼나무 향."
        },
        "bourgogne-pinot-noir": {
          "en": "Everything else (veal, poultry, fish, desserts) = light, elegant red → Bourgogne Pinot Noir (Red Wine): light body, silky texture, bright acidity, red-berry fruit.",
          "kr": "그 밖의 모든 것(송아지·가금류·생선·디저트) = 가볍고 우아한 레드 → 부르고뉴 피노 누아 (레드 와인): 가벼운 바디, 실키한 질감, 생기 있는 산도, 붉은 베리 향."
        }
      },
      "explain": {
        "cabernet-sauvignon": [
          {
            "en": "The steaks, roasts and venison are fatty and charred, and Cabernet's firm tannin needs that fat and protein to soften against.",
            "kr": "스테이크·로스트·사슴고기는 기름지고 그릴에 구워져, 카베르네의 탄탄한 타닌이 이 지방과 단백질을 만나 부드러워집니다."
          },
          {
            "en": "Exception: Beef 5 is veal (pale, elegant), so it goes to Pinot Noir.",
            "kr": "예외: Beef 5는 송아지(옅고 우아한 고기)라서 피노 누아로 갑니다."
          }
        ],
        "bourgogne-pinot-noir": [
          {
            "en": "Pinot Noir is the most elegant, food-friendly red: light body, silky texture and bright acidity, so it lifts delicate food instead of covering it.",
            "kr": "피노 누아는 가장 우아하고 음식 친화적인 레드입니다. 가벼운 바디, 실키한 질감, 생기 있는 산도로 섬세한 음식을 덮지 않고 살려 줍니다."
          },
          {
            "en": "Fish and seafood: its acidity works like a squeeze of lemon on rich sauces (Noilly Prat, Champagne, Chablis), and its red-berry fruit acts like a garnish.",
            "kr": "생선·해산물: 산도가 진한 소스(누아이 프라·샴페인·샤블리)에 레몬즙처럼 작용하고, 붉은 베리 향이 가니시 역할을 합니다."
          },
          {
            "en": "Veal, salmon, duck and smoked chicken: cherry is a classic duck garnish, salmon is the 'meatiest' fish, and Burgundy's earthy, forest-floor notes match mushrooms, herbs and smoke.",
            "kr": "송아지·연어·오리·훈제 닭: 체리는 오리의 전통 가니시이고, 연어는 가장 '고기 같은' 생선이며, 부르고뉴의 흙·숲 향이 버섯·허브·훈연 향과 어울립니다."
          },
          {
            "en": "Foie gras and desserts: strawberry, raspberry and cherry aromas echo the blueberry, berries and strawberries, like a fruit sauce.",
            "kr": "푸아그라·디저트: 딸기·산딸기·체리 향이 블루베리·베리·딸기와 과일 소스처럼 이어집니다."
          }
        ]
      },
      "templates": [
        {
          "id": "beef",
          "wine": "cabernet-sauvignon",
          "label": {
            "en": "Beef (steak, roast, venison)",
            "kr": "소고기 (스테이크·로스트·사슴)"
          },
          "menus": [
            "beef-1",
            "beef-2",
            "beef-3",
            "beef-4",
            "beef-6",
            "beef-7"
          ],
          "say": {
            "en": "For this [steak], I recommend Cabernet Sauvignon. Its firm tannin and full body match the fat and protein of the beef, and its blackcurrant and cedar notes bring out the grilled flavor and the sauce.",
            "kr": "이 [스테이크]에는 카베르네 소비뇽을 추천합니다. 탄탄한 타닌과 풀바디가 소고기의 지방·단백질과 어울리고, 블랙커런트와 삼나무 향이 그릴 풍미와 소스를 살려 줍니다."
          },
          "why": [
            {
              "en": "Steaks, roasts and venison are fatty and charred; Cabernet's firm tannin needs that fat and protein to soften against.",
              "kr": "스테이크·로스트·사슴고기는 기름지고 그릴에 구워져, 카베르네의 탄탄한 타닌이 이 지방과 단백질을 만나 부드러워집니다."
            },
            {
              "en": "Exception: Beef 5 is veal, so it uses the veal + poultry template.",
              "kr": "예외: Beef 5는 송아지라서 송아지 + 가금류 문장을 씁니다."
            }
          ]
        },
        {
          "id": "veal-poultry",
          "wine": "bourgogne-pinot-noir",
          "label": {
            "en": "Veal + poultry (veal, chicken, duck, foie gras)",
            "kr": "송아지 + 가금류 (송아지·닭·오리·푸아그라)"
          },
          "menus": [
            "beef-5",
            "poultry-1",
            "poultry-2",
            "poultry-3"
          ],
          "say": {
            "en": "For this [dish], I recommend Bourgogne Pinot Noir. Its light, elegant body lets the delicate meat lead, its red-cherry fruit works like a garnish, and its bright acidity cuts the richness of the sauce.",
            "kr": "이 [요리]에는 부르고뉴 피노 누아를 추천합니다. 가볍고 우아한 바디가 섬세한 고기 맛을 살리고, 붉은 체리 향이 가니시처럼 어울리며, 생기 있는 산도가 소스의 진한 맛을 정리해 줍니다."
          },
          "why": [
            {
              "en": "Veal, chicken, duck and foie gras are paler or richer meats that suit an elegant red: Pinot Noir's light body lets them lead.",
              "kr": "송아지·닭·오리·푸아그라는 색이 옅거나 진한 고기라 우아한 레드가 어울립니다. 피노 누아의 가벼운 바디가 고기 맛을 살려 줍니다."
            },
            {
              "en": "Cherry is a classic garnish for duck, and red berries work like a compote with foie gras.",
              "kr": "체리는 오리의 전통 가니시이고, 붉은 베리 향은 푸아그라와 콤포트처럼 어울립니다."
            },
            {
              "en": "Bright acidity cuts the richness of the sauces (tarragon, mushroom, Chablis, Marsala).",
              "kr": "생기 있는 산도가 소스(타라곤·버섯·샤블리·마살라)의 진한 맛을 정리해 줍니다."
            }
          ]
        },
        {
          "id": "fish",
          "wine": "bourgogne-pinot-noir",
          "label": {
            "en": "Fish & seafood",
            "kr": "생선·해산물"
          },
          "menus": [
            "fish-1",
            "fish-2",
            "fish-3",
            "fish-4",
            "fish-5",
            "fish-6",
            "fish-7"
          ],
          "say": {
            "en": "For this [fish], I recommend Bourgogne Pinot Noir. Its silky texture suits the fish, and its bright acidity works like a squeeze of lemon on the sauce.",
            "kr": "이 [생선 요리]에는 부르고뉴 피노 누아를 추천합니다. 실키한 질감이 생선과 어울리고, 생기 있는 산도가 소스에 레몬즙처럼 작용합니다."
          },
          "why": [
            {
              "en": "Pinot Noir's silky texture suits fish and seafood, from prawns to lobster.",
              "kr": "피노 누아의 실키한 질감은 새우부터 바닷가재까지 생선·해산물과 어울립니다."
            },
            {
              "en": "Its acidity works like a squeeze of lemon on rich sauces (Noilly Prat, Champagne, Chablis).",
              "kr": "산도가 진한 소스(누아이 프라·샴페인·샤블리)에 레몬즙처럼 작용합니다."
            },
            {
              "en": "Extra hooks: salmon is the 'meatiest' fish (Fish 5), Pinot Noir is a Champagne grape (Fish 6), and Burgundy is where Chablis comes from (Fish 7).",
              "kr": "추가 포인트: 연어는 가장 '고기 같은' 생선(Fish 5), 피노 누아는 샴페인 품종(Fish 6), 부르고뉴는 샤블리의 고향(Fish 7)입니다."
            }
          ]
        },
        {
          "id": "dessert",
          "wine": "bourgogne-pinot-noir",
          "label": {
            "en": "Dessert",
            "kr": "디저트"
          },
          "menus": [
            "dessert-1",
            "dessert-2",
            "dessert-3"
          ],
          "say": {
            "en": "For this [dessert], I recommend Bourgogne Pinot Noir. Its strawberry, raspberry and cherry aromas echo the fruit in the dessert like a fruit sauce, and its light body keeps it fresh.",
            "kr": "이 [디저트]에는 부르고뉴 피노 누아를 추천합니다. 딸기·산딸기·체리 향이 디저트의 과일과 과일 소스처럼 어울리고, 가벼운 바디가 산뜻함을 지켜 줍니다."
          },
          "why": [
            {
              "en": "Every dessert has fruit: raspberry sauce (Dessert 1), berry parfait (Dessert 2), fresh strawberries (Dessert 3). Pinot's red-berry aromas echo it.",
              "kr": "모든 디저트에 과일이 있습니다: 산딸기 소스(Dessert 1), 베리 파르페(Dessert 2), 신선한 딸기(Dessert 3). 피노의 붉은 베리 향이 이와 이어집니다."
            },
            {
              "en": "Its light body keeps cake, parfait and charlotte fresh.",
              "kr": "가벼운 바디가 케이크·파르페·샤를로트를 산뜻하게 해 줍니다."
            }
          ]
        }
      ]
    },
    // Study order for the short-list groups.
    order: ["cabernet-sauvignon", "bourgogne-pinot-noir", "bourgogne-chardonnay", "sauvignon-blanc", "moscato-dasti", "tokaji-aszu"],
    // ① Rule per short-list wine (one line to memorize).
    rule: {
      "cabernet-sauvignon": { en: "Red meat (steak, venison) = heavy → Cabernet Sauvignon (Red Wine): firm tannin + the meat's fat & protein.", kr: "붉은 고기(스테이크·사슴) = 묵직함 → 카베르네 소비뇽 (레드 와인): 탄탄한 타닌 + 고기의 지방·단백질." },
      "bourgogne-pinot-noir": { en: "In-between meat (veal, salmon, duck) = light red → Bourgogne Pinot Noir (Red Wine): light body, soft tannin, acidity.", kr: "중간 고기(송아지·연어·오리) = 가벼운 레드 → 부르고뉴 피노 누아 (레드 와인): 가벼운 바디, 부드러운 타닌, 산도." },
      "bourgogne-chardonnay": { en: "Rich white fish / chicken with a creamy or wine sauce = rich white → Bourgogne Chardonnay (White Wine): round body; the Chablis & Champagne grape.", kr: "크림·와인 소스의 진한 흰살생선·닭고기 = 풍부한 화이트 → 부르고뉴 샤르도네 (화이트 와인): 둥근 바디, 샤블리·샴페인과 같은 품종." },
      "sauvignon-blanc": { en: "Light, herby seafood = grassy → Sauvignon Blanc (White Wine): zesty acidity, herbal.", kr: "가볍고 허브가 많은 해산물 = 풀 향 → 소비뇽 블랑 (화이트 와인): 상큼한 산도, 허브 향." },
      "moscato-dasti": { en: "Light, fruity desserts = sweet → Moscato d'Asti DOCG (Sparkling Wine, lightly fizzy).", kr: "가볍고 과일이 들어간 디저트 = 달콤함 → 모스카토 다스티 DOCG (스파클링 와인, 약한 기포)." },
      "tokaji-aszu": { en: "Heavy sweets & foie gras = very sweet → Tokaji Aszú 5 Puttonyos (Dessert Wine): very sweet, high acidity, honey & apricot.", kr: "진한 디저트·푸아그라 = 아주 달콤함 → 토카이 아수 5 푸토뇨스 (디저트 와인): 아주 단맛, 높은 산도, 꿀·살구 향." }
    },
    // ② Why: how the menus split between wines, and the exceptions.
    explain: {
      "cabernet-sauvignon": [
        { en: "The beef dishes are steaks or roasts (rib eye, T-bone, sirloin, prime rib), plus venison: fatty, charred, often with pepper sauce.", kr: "소고기 메뉴는 스테이크·로스트(립아이, 티본, 등심, 프라임립)와 사슴고기입니다. 기름지고 그릴에 구웠으며 후추 소스가 많습니다." },
        { en: "Cabernet's firm tannin needs that fat and protein to soften against.", kr: "카베르네의 탄탄한 타닌은 이런 지방과 단백질을 만나야 부드러워집니다." },
        { en: "Exception: Beef 5 is veal (pale, lean, delicate), so it goes to Pinot Noir.", kr: "예외: Beef 5는 송아지(옅은 색, 적은 기름, 섬세함)라서 피노 누아로 갑니다." }
      ],
      "bourgogne-pinot-noir": [
        { en: "Veal (Beef 5) is young, pale, lean and delicate. With little fat, Cabernet's tannin would taste harsh and drown the meat, so it takes a light, soft-tannin red. (The book's best match is even lighter: White Zinfandel, a rosé.)", kr: "송아지(Beef 5)는 어리고, 색이 옅고, 기름기가 적고 섬세합니다. 지방이 적어 카베르네의 타닌이 거칠게 느껴지고 고기 맛을 덮으므로, 가볍고 타닌이 부드러운 레드를 씁니다. (교재의 최고 매칭은 더 가벼운 화이트 진판델, 로제입니다.)" },
        { en: "Salmon (Fish 5) is oily enough for a low-tannin red, a classic pairing.", kr: "연어(Fish 5)는 기름져서 타닌이 낮은 레드와 어울리는 클래식한 매칭입니다." },
        { en: "Duck (Poultry 1) is dark, fatty meat, so treat it like red meat: Pinot's acidity cuts the fat and its earthiness matches the mushrooms.", kr: "오리(Poultry 1)는 색이 진하고 기름진 고기라 붉은 고기처럼 다룹니다. 피노의 산도가 기름기를 정리하고 흙내음이 버섯과 어울립니다." }
      ],
      "bourgogne-chardonnay": [
        { en: "Each Chardonnay dish has something rich: oily mero in a creamy vermouth sauce, halibut in a Champagne sauce with sea urchin and caviar, lobster or smoked chicken in a Chablis sauce.", kr: "샤르도네 메뉴에는 모두 진한 요소가 있습니다. 크리미한 베르무트 소스의 기름진 메로, 성게·캐비아를 곁들인 샴페인 소스의 광어, 샤블리 소스의 바닷가재·훈제 닭가슴살입니다." },
        { en: "Chablis is Chardonnay, so a Chablis sauce gives the answer.", kr: "샤블리가 곧 샤르도네라서 샤블리 소스가 답을 알려 줍니다." },
        { en: "Fish 4 (raw sea-bream carpaccio) is light, but 필기 Q33 pairs Chardonnay with raw white fish.", kr: "Fish 4(도미 카르파치오)는 가볍지만, 필기 33번이 날 흰살생선에 샤르도네를 짝지어 줍니다." }
      ],
      "sauvignon-blanc": [
        { en: "Fish 1 (prawns, dill, honey-mustard salad) and Fish 3 (poached sea bass with rucola) are light and green.", kr: "Fish 1(새우, 딜, 꿀 겨자 샐러드)과 Fish 3(루꼴라를 곁들인 포치드 농어)은 가볍고 채소가 많습니다." },
        { en: "Sauvignon Blanc's sharp acidity and grassy, herbal taste match the dill and rucola and cut the mustard dressing. A round Chardonnay would feel heavy.", kr: "소비뇽 블랑의 상큼한 산도와 풀·허브 향이 딜과 루꼴라에 어울리고 겨자 드레싱을 정리해 줍니다. 둥근 샤르도네는 무겁게 느껴집니다." }
      ],
      "moscato-dasti": [
        { en: "Rule: the wine must be at least as sweet as the dessert, and match its weight.", kr: "규칙: 와인은 디저트만큼 달거나 더 달아야 하고, 무게감도 맞아야 합니다." },
        { en: "Dessert 1 (carrot cake with raspberry and yogurt ice cream) and Dessert 3 (strawberry charlotte with sabayon) are light and fruity; Moscato d'Asti is light, gently fizzy and fruity, a natural fit.", kr: "Dessert 1(산딸기·요구르트 아이스크림을 곁들인 당근 케이크)과 Dessert 3(사바욘 소스의 딸기 샤를로트)은 가볍고 과일 맛입니다. 가볍고 약한 기포에 과일 향이 있는 모스카토 다스티가 잘 맞습니다." }
      ],
      "tokaji-aszu": [
        { en: "Dessert 2 (berry parfait with pecan and chocolate pudding) is heavy; next to it, a light Moscato would taste thin and sour. Tokaji is much sweeter and fuller, with honey, dried-apricot and nutty flavors that stand up to it.", kr: "Dessert 2(피칸·초콜릿 푸딩을 곁들인 베리 파르페)는 진합니다. 가벼운 모스카토는 옆에서 묽고 시게 느껴집니다. 토카이는 훨씬 달고 풍부하며, 꿀·말린 살구·견과 향이 디저트를 받쳐 줍니다." },
        { en: "Foie gras (Poultry 2) is the classic exception: very rich, served with fruit, and always paired with a sweet wine (Sauternes or Tokaji).", kr: "푸아그라(Poultry 2)는 대표적인 예외입니다. 아주 진하고 과일과 함께 나오며, 항상 스위트 와인(소테른 또는 토카이)과 짝을 이룹니다." }
      ]
    },
    // Memory hook per menu: [the wine's trait, the dish's trait it meets]. Shown only while the
    // computed short-list pick for that menu is still `wine`.
    link: {
      "beef-1": { wine: "cabernet-sauvignon", en: ["Firm tannin, earthy cedar notes", "Juicy prime tenderloin, cèpe & truffle"], kr: ["탄탄한 타닌, 삼나무·흙내음", "육즙 많은 안심, 세페 버섯·트러플"] },
      "beef-2": { wine: "cabernet-sauvignon", en: ["Firm tannin, green-pepper note", "Marbled rib eye, peppercorn sauce"], kr: ["탄탄한 타닌, 피망·후추 향", "마블링 립아이, 통후추 소스"] },
      "beef-3": { wine: "cabernet-sauvignon", en: ["Structured tannin, spicy-herbal notes", "Charred T-bone, peppercorn & pine-nut crust"], kr: ["구조감 있는 타닌, 스파이시한 허브 향", "그릴에 구운 티본, 후추 소스·잣 크러스트"] },
      "beef-4": { wine: "cabernet-sauvignon", en: ["Full body, firm tannin", "Sirloin protein, rich demi-glace"], kr: ["풀바디, 탄탄한 타닌", "등심의 단백질, 진한 데미글라스"] },
      "beef-5": { wine: "bourgogne-pinot-noir", en: ["Light body, soft tannin, herbal notes", "Lean, delicate veal, tarragon"], kr: ["가벼운 바디, 부드러운 타닌, 허브 향", "담백하고 섬세한 송아지, 타라곤"] },
      "beef-6": { wine: "cabernet-sauvignon", en: ["Cassis, cedar & herbal notes", "Rich, gamey venison, pine reduction"], kr: ["카시스·삼나무·허브 향", "진하고 야생적인 사슴고기, 솔잎 소스"] },
      "beef-7": { wine: "cabernet-sauvignon", en: ["Firm tannin, cedar & aged earthiness", "Fatty prime rib, mushroom sauce"], kr: ["탄탄한 타닌, 삼나무·숙성된 흙내음", "기름진 프라임립, 버섯 소스"] },
      "fish-1": { wine: "sauvignon-blanc", en: ["Zesty acidity, grassy-herbal aroma", "Sweet prawns, dill & honey-mustard"], kr: ["상큼한 산도, 풀·허브 향", "달큰한 새우, 딜·꿀 겨자 소스"] },
      "fish-2": { wine: "bourgogne-chardonnay", en: ["Fuller body, buttery & nutty", "Oily mero, creamy Noilly Prat sauce"], kr: ["풍부한 바디, 버터·견과 향", "기름진 메로, 크리미한 누아이 프라 소스"] },
      "fish-3": { wine: "sauvignon-blanc", en: ["Crisp acidity, green & herbal", "Delicate poached sea bass, peppery rucola"], kr: ["산뜻한 산도, 풀·허브 향", "섬세한 포치드 농어, 쌉쌀한 루꼴라"] },
      "fish-4": { wine: "bourgogne-chardonnay", en: ["Apple-lemon acidity, minerality", "Raw white fish, creamy wasabi mayo"], kr: ["사과·레몬 산도, 미네랄", "날 흰살생선, 크리미한 와사비 마요"] },
      "fish-5": { wine: "bourgogne-pinot-noir", en: ["Low tannin, high acidity, red fruit", "Oily salmon, Cajun spice"], kr: ["낮은 타닌, 높은 산도, 붉은 과일", "기름진 연어, 케이준 양념"] },
      "fish-6": { wine: "bourgogne-chardonnay", en: ["Round body, Champagne's own grape", "Champagne emulsion, sea urchin & caviar"], kr: ["둥근 바디, 샴페인과 같은 품종", "샴페인 소스, 성게·캐비아"] },
      "fish-7": { wine: "bourgogne-chardonnay", en: ["Chardonnay = the Chablis grape, creamy body", "Lobster ragout, Chablis sauce"], kr: ["샤르도네 = 샤블리 품종, 크리미한 바디", "바닷가재 라구, 샤블리 소스"] },
      "poultry-1": { wine: "bourgogne-pinot-noir", en: ["Bright acidity, earthy forest-floor notes", "Fatty duck breast, mushroom ragout"], kr: ["생기 있는 산도, 흙·버섯 향", "기름진 오리가슴살, 버섯 라구"] },
      "poultry-2": { wine: "tokaji-aszu", en: ["Sweet, high acidity, apricot & apple", "Rich foie gras, green apple & blueberry"], kr: ["단맛, 높은 산도, 살구·사과 향", "진한 푸아그라, 그린 사과·블루베리"] },
      "poultry-3": { wine: "bourgogne-chardonnay", en: ["The Chablis grape, light smoky-vanilla oak", "Smoked chicken, Chablis sauce"], kr: ["샤블리 품종, 은은한 훈연·바닐라 오크", "훈제 닭가슴살, 샤블리 소스"] },
      "dessert-1": { wine: "moscato-dasti", en: ["Sweet, gently fizzy, peach & floral", "Carrot cake, raspberry, yogurt ice cream"], kr: ["달콤함, 약한 기포, 복숭아·꽃 향", "당근 케이크, 산딸기, 요구르트 아이스크림"] },
      "dessert-2": { wine: "tokaji-aszu", en: ["Very sweet, honey, dried apricot & nuts", "Berry parfait, pecan & chocolate pudding"], kr: ["아주 달콤함, 꿀·말린 살구·견과 향", "베리 파르페, 피칸·초콜릿 푸딩"] },
      "dessert-3": { wine: "moscato-dasti", en: ["Sweet, gently fizzy, peach & grape", "Fresh strawberries, sabayon (made with sweet wine)"], kr: ["달콤함, 약한 기포, 복숭아·청포도 향", "신선한 딸기, 사바욘(스위트 와인으로 만듦)"] }
    },
    why: {
      "beef-2": {
        en: "Cabernet Sauvignon's firm tannins cut through the marbled fat of rib eye, and its blackcurrant and green-pepper notes echo the peppercorn sauce.",
        kr: "카베르네 소비뇽의 탄탄한 타닌이 립아이의 마블링 지방을 정리해 주고, 블랙커런트와 피망·후추 향이 통후추 소스와 어울립니다."
      },
      "beef-3": {
        en: "A grilled T-bone is classic Cabernet territory: the structured tannins match the charred, juicy meat, and the wine's spicy, herbal edge suits the peppercorn sauce and pine-nut crust.",
        kr: "그릴에 구운 티본 스테이크는 카베르네 소비뇽의 대표적인 짝입니다. 구조감 있는 타닌이 육즙 많은 고기와 맞고, 스파이시하고 허브 같은 향이 후추 소스와 잣가루 크러스트를 살려 줍니다."
      },
      "beef-4": {
        en: "Sirloin with demi-glace is the textbook Cabernet match: the meat's protein softens the tannins, and the deep, savoury sauce stands up to a full-bodied red.",
        kr: "데미글라스 소스의 등심 스테이크는 카베르네 소비뇽의 교과서적인 매칭입니다. 고기의 단백질이 타닌을 부드럽게 하고, 진한 소스가 풀바디 레드와 균형을 이룹니다."
      },
      "beef-5": {
        en: "Veal is lean and delicate, so a light-bodied, soft-tannin Bourgogne Pinot Noir won't overpower it, and its red-fruit and herbal notes suit the tarragon sauce.",
        kr: "송아지 고기는 지방이 적고 섬세해서, 가볍고 타닌이 부드러운 부르고뉴 피노 누아가 고기를 누르지 않습니다. 붉은 과일과 허브 향이 타라곤 소스와도 어울립니다."
      },
      "beef-6": {
        en: "Venison is rich and gamey, a classic match for Cabernet Sauvignon; its cassis and cedar, slightly herbal notes echo the pine reduction.",
        kr: "사슴고기는 풍미가 진하고 야생적인 맛이 있어 카베르네 소비뇽과 클래식한 짝입니다. 카시스와 삼나무, 허브 향이 솔잎 소스와 어울립니다."
      },
      "beef-7": {
        en: "Roast prime rib is rich and fatty, which Cabernet's tannins cut neatly, and the earthy mushroom sauce matches the wine's cedar and aged notes.",
        kr: "로스트 프라임립은 지방이 많아 카베르네 소비뇽의 타닌이 깔끔하게 정리해 주고, 흙내음 나는 버섯 소스가 와인의 삼나무·숙성 향과 어울립니다."
      },
      "fish-3": {
        en: "Poached sea bass is delicate, so it needs a crisp, light white: Sauvignon Blanc's high acidity and green, herbal notes also match the peppery rucola.",
        kr: "포치드 농어는 섬세해서 산뜻하고 가벼운 화이트가 좋습니다. 소비뇽 블랑의 높은 산도와 풀·허브 향이 쌉쌀한 루꼴라와도 잘 맞습니다."
      },
      "fish-6": {
        en: "The champagne emulsion, sea urchin and caviar are rich and creamy; Bourgogne Chardonnay (the same grape as Blanc de Blancs Champagne) has the body to match, with acidity to keep it fresh.",
        kr: "샴페인 소스, 성게, 캐비아는 진하고 크리미합니다. 부르고뉴 샤르도네(블랑 드 블랑 샴페인과 같은 품종)는 이를 받쳐 줄 바디감과 신선함을 주는 산도를 갖췄습니다."
      },
      "poultry-1": {
        en: "Duck and Pinot Noir is a classic pairing: the acidity cuts the duck fat, and Burgundy's earthy, forest-floor notes match the mushroom ragout.",
        kr: "오리와 피노 누아는 클래식한 매칭입니다. 산도가 오리의 기름기를 정리하고, 부르고뉴 특유의 흙·버섯 향이 버섯 라구와 어울립니다."
      },
      "poultry-2": {
        en: "Foie gras goes with a noble sweet wine (Sauternes or Tokaji): Tokaji Aszú's sweetness matches the richness, its high acidity cuts the fat, and its apricot and apple notes echo the green apple.",
        kr: "푸아그라에는 귀부 스위트 와인(소테른 또는 토카이)이 정석입니다. 토카이 아수의 단맛이 풍부함과 어울리고, 높은 산도가 기름기를 잡아 주며, 살구·사과 향이 그린 사과와 이어집니다."
      },
      "dessert-2": {
        en: "A dessert wine should be at least as sweet as the dessert. Tokaji Aszú's honeyed, dried-apricot and nutty notes suit the pecan and chocolate, and its acidity refreshes after the rich pudding.",
        kr: "디저트 와인은 디저트보다 같거나 더 달아야 합니다. 토카이 아수의 꿀·말린 살구·견과 향이 피칸과 초콜릿에 어울리고, 산도가 진한 푸딩 뒤를 개운하게 해 줍니다."
      },
      "dessert-3": {
        en: "Moscato d'Asti is lightly sparkling, sweet and low in alcohol, with peach and grape aromas that suit fresh strawberries; Italian sabayon (zabaione) is itself made with sweet wine.",
        kr: "모스카토 다스티는 약하게 발포성이 있고 달며 알코올이 낮습니다. 복숭아·청포도 향이 신선한 딸기와 어울리고, 이탈리아의 사바욘(자바이오네)도 스위트 와인으로 만듭니다."
      }
    }
  },

  steps: [
    { kr: "단품메뉴 20가지 홈페이지에 사전 공지", en: "The 20 single-dish menus are posted on the association website in advance." },
    { kr: "수험생 테이블 위에 비치되어 있는 30가지 메뉴 중에서 하나를 수험생이 뽑는다.", en: "Draw one menu from those laid out on your table." },
    { kr: "뽑은 메뉴와 매칭되는 와인을 협회에서 제공하는 와인리스트에서 선택한다.", en: "Choose a matching wine from the association's wine list." },
    { kr: "심사위원에게 선택한 와인을 추천한 이유에 대해서 설명한다.", en: "Explain to the judge why you recommend that wine." },
    { kr: "사이드 테이블로 이동하여 서비스트롤리 위에 와인서비스 기물을 세팅한다.", en: "Go to the side table and set up the wine-service tools on the trolley." },
    { kr: "심사위원 테이블로 와인을 서비스 할 수 있도록 트롤리를 이동한다.", en: "Move the trolley to the judge's table, ready to serve." },
    { kr: "심사위원에게 와인을 확인 시킨다.", en: "Present the bottle to the judge to confirm it." },
    { kr: "서비스 규정에 맞게 와인 오픈하기", en: "Open the wine according to service rules." },
    { kr: "와인 테이스팅 절차 진행", en: "Carry out the tasting procedure." },
    { kr: "와인 서비스", en: "Serve the wine." }
  ],

  // 구술시험 30문항. a = Korean answer lines from the PDF. note = correction of the source.
  oral: [
    {
      n: 1,
      q: "프랑스 보르도 1등급(Premier Grand Cru Classé) 와인 5종류는?",
      a: [
        "① 샤또 라피뜨-로칠드 (Château Lafite-Rothschild)",
        "② 샤또 마르고 (Château Margaux)",
        "③ 샤또 라뚜르 (Château Latour)",
        "④ 샤또 오-브리옹 (Château Haut-Brion)",
        "⑤ 샤또 무똥-로칠드 (Château Mouton-Rothschild)"
      ],
      en: {
        q: "Name the five Bordeaux First Growths (Premier Grand Cru Classé).",
        a: "Lafite-Rothschild, Margaux, Latour, Haut-Brion, Mouton-Rothschild."
      }
    },
    {
      n: 2,
      q: "화이트와인(White Wine)과 레드와인(Red Wine)의 제조상의 가장 큰 차이는?",
      a: [
        "화이트와인은 White Grape 또는 Black Grape를 파쇄하고 압착하여 주스를 만들어 포도껍질과 씨를 제거한 상태에서 발효시켜 제조하고,",
        "레드와인은 Black Grape를 파쇄하고 포도껍질과 씨를 포함한 상태로 발효시키고 압착하여 제조한다."
      ],
      en: {
        q: "What is the biggest production difference between white and red wine?",
        a: "White wine: white or black grapes are crushed and pressed first, and only the juice (no skins or seeds) is fermented. Red wine: black grapes are crushed and fermented with skins and seeds, then pressed."
      }
    },
    {
      n: 3,
      q: "가장 유명한 주정 강화와인(Fortified Wine) 3종류는?",
      a: ["쉐리와인 (Sherry Wine), 포트와인 (Port Wine), 마데이라와인 (Madeira Wine)"],
      en: { q: "Name the three most famous fortified wines.", a: "Sherry, Port, Madeira." }
    },
    {
      n: 4,
      q: "보르도 와인(Bordeaux Wine)과 부르고뉴 와인(Bourgogne Wine)의 제조상의 가장 큰 차이는?",
      a: [
        "보르도 와인은 2가지 이상의 포도품종으로 블렌딩(Blending)하여 제조하고,",
        "부르고뉴 와인은 단일 포도품종으로 제조한다."
      ],
      en: {
        q: "What is the biggest production difference between Bordeaux and Burgundy wine?",
        a: "Bordeaux is blended from two or more grape varieties; Burgundy is made from a single variety."
      }
    },
    {
      n: 5,
      q: "스위트와인, 스파클링와인, 화이트와인, 레드와인의 가장 적정한 서비스 온도는?",
      a: [
        "스위트와인 (Sweet Wine), 스파클링와인 (Sparkling Wine): 6–8℃",
        "화이트와인 (White Wine): 8–12℃",
        "레드와인 (Red Wine): 14–19℃"
      ],
      en: {
        q: "What are the ideal serving temperatures for sweet, sparkling, white and red wine?",
        a: "Sweet & sparkling 6–8 °C · White 8–12 °C · Red 14–19 °C."
      }
    },
    {
      n: 6,
      q: "가장 유명한 브랜디(Brandy) 3종류와 원료는?",
      a: ["꼬냑 (Cognac), 알마냑 (Armagnac), 칼바도스 (Calvados)"],
      en: { q: "Name the three most famous brandies and their raw materials.", a: "Cognac, Armagnac, Calvados." },
      note: {
        kr: "PDF에는 원료가 빠져 있습니다: 꼬냑·알마냑 = 포도(와인), 칼바도스 = 사과(사과주, 일부 배).",
        en: "The PDF leaves out the raw materials: Cognac and Armagnac are made from grapes (wine); Calvados from apples (cider, sometimes with pears)."
      }
    },
    {
      n: 7,
      q: "귀부포도(Noble Rot Grape)로 만든 스위트와인인 세계 3대 귀부와인(Noble Rot Wine)은?",
      a: ["프랑스 쏘떼른 (Sauternes), 헝가리 토카이 (Tokaji), 독일 트로켄베렌아우스레제 (Trockenbeerenauslese)"],
      en: {
        q: "Name the world's three great noble-rot sweet wines.",
        a: "Sauternes (France), Tokaji (Hungary), Trockenbeerenauslese (Germany)."
      }
    },
    {
      n: 8,
      q: "프랑스어인 떼루아(Terroir)의 의미는?",
      a: ["프랑스어로 흙이라는 뜻이며 와인의 품질에 영향을 주는 기후, 토양, 강우량, 일조량 등 모든 환경적 요인을 의미한다."],
      en: {
        q: "What does the French word terroir mean?",
        a: "Literally 'soil'; it means every environmental factor that affects wine quality — climate, soil, rainfall, sunshine and so on."
      }
    },
    {
      n: 9,
      q: "레드와인(Red Wine)의 제조과정은?",
      a: ["포도수확 (Harvesting Black Grape) ⇒ 분쇄 (Crushing) ⇒ 발효 (Fermenting) ⇒ 압착 (Pressing) ⇒ 숙성 (Barrel Aging) ⇒ 여과 (Filtering) ⇒ 병입 (Bottling) ⇒ 병숙성 (Bottle Aging)"],
      en: {
        q: "Describe the red-wine production process.",
        a: "Harvest black grapes → crush → ferment → press → barrel age → filter → bottle → bottle age."
      }
    },
    {
      n: 10,
      q: "화이트와인(White Wine)의 제조과정은?",
      a: ["포도수확 (Harvesting White or Black Grape) ⇒ 분쇄 (Crushing) ⇒ 압착 (Pressing) ⇒ 발효 (Fermenting) ⇒ 숙성 (Barrel Aging) ⇒ 여과 (Filtering) ⇒ 병입 (Bottling) ⇒ 병숙성 (Bottle Aging)"],
      en: {
        q: "Describe the white-wine production process.",
        a: "Harvest white or black grapes → crush → press → ferment → barrel age → filter → bottle → bottle age."
      }
    },
    {
      n: 11,
      q: "스파클링와인(Sparkling Wine)의 제조과정은?",
      a: ["포도수확 (Harvesting Grape) ⇒ 분쇄 (Crushing) ⇒ 압착 (Pressing) ⇒ 1차발효 (Initial Fermenting) ⇒ 병입 (Bottling) ⇒ 2차발효 (Second Fermenting) ⇒ 숙성 (Aging) ⇒ 리들링 (Riddling) ⇒ 찌꺼기 제거 (Disgorging) ⇒ 주정첨가 (Dosaging) ⇒ 코르크 막기 (Corking) ⇒ 병숙성 (Bottle Aging)"],
      en: {
        q: "Describe the sparkling-wine production process.",
        a: "Harvest → crush → press → first fermentation → bottle → second fermentation → age → riddle → disgorge → dosage → cork → bottle age."
      }
    },
    {
      n: 12,
      q: "프랑스를 대표하는 8대 와인산지는?",
      a: ["보르도 (Bordeaux), 부르고뉴 (Bourgogne), 샹파뉴 (Champagne), 루아르 (Loire), 론 (Rhône), 알자스 (Alsace), 프로방스 (Provence), 랑그독 루씨용 (Languedoc-Roussillon)"],
      en: {
        q: "Name France's eight main wine regions.",
        a: "Bordeaux, Burgundy, Champagne, Loire, Rhône, Alsace, Provence, Languedoc-Roussillon."
      }
    },
    {
      n: 13,
      q: "프랑스 샤블리 와인(Chablis Wine)의 등급은 어떻게 분류되는가?",
      a: ["샤블리 그랑 크뤼 (Chablis Grand Cru), 샤블리 프리미에 크뤼 (Chablis Premier Cru), 샤블리 (Chablis), 쁘띠 샤블리 (Petit Chablis)"],
      en: {
        q: "How are Chablis wines classified?",
        a: "Chablis Grand Cru, Chablis Premier Cru, Chablis, Petit Chablis (highest to lowest)."
      }
    },
    {
      n: 14,
      q: "부르고뉴 꼬뜨 드 뉘(Côte de Nuits)의 도멘 드 라 로마네 꽁띠(Domaine de la Romanée-Conti)에서 생산되는 세계 최고의 레드와인 6종류는?",
      a: ["로마네 꽁띠 (Romanée-Conti), 라 따슈 (La Tâche), 리쉬부르 (Richebourg), 에세조 (Échezeaux), 그랑 에세조 (Grands Échezeaux), 로마네 생비방 (Romanée-St-Vivant)"],
      en: {
        q: "Name the six great red wines of Domaine de la Romanée-Conti (Côte de Nuits).",
        a: "Romanée-Conti, La Tâche, Richebourg, Échezeaux, Grands Échezeaux, Romanée-St-Vivant."
      }
    },
    {
      n: 15,
      q: "알자스 그랑 크뤼(Alsace Grand Cru)에서 재배·생산하도록 규정한 4종류 포도품종은?",
      a: ["리슬링 (Riesling), 게뷔르츠트라미너 (Gewürztraminer), 피노 그리 (Pinot Gris), 뮈스까 (Muscat)"],
      en: {
        q: "Which four grape varieties are permitted for Alsace Grand Cru?",
        a: "Riesling, Gewürztraminer, Pinot Gris, Muscat."
      },
      note: {
        kr: "PDF에는 '무스카데(Muscadet)'라고 되어 있지만, 알자스 그랑 크뤼의 품종은 뮈스까(Muscat)입니다. 무스카데는 루아르 지방 와인입니다. 시험에서는 Muscat으로 답하세요.",
        en: "The PDF says Muscadet, but the Alsace Grand Cru grape is Muscat; Muscadet is a Loire wine. Answer Muscat."
      }
    },
    {
      n: 16,
      q: "이태리 베네토 지방에서 생산되는 아마로네(Amarone) 와인이란?",
      a: ["이탈리아 베로나(Verona) 북쪽의 발폴리첼라(Valpolicella)의 고급 와인으로 아파시멘토(Appassimento)라는 독특한 제조방법으로 만들어지며 알코올도수가 높고 강한 맛의 레드와인이다."],
      en: {
        q: "What is Amarone, from Italy's Veneto?",
        a: "A premium red from Valpolicella, north of Verona, made by the appassimento method (drying the grapes); high in alcohol and powerful in flavour."
      }
    },
    {
      n: 17,
      q: "이태리 토스카나(Toscana) 지역의 키안티(Chianti) 와인의 등급은 어떻게 분류되는가?",
      a: ["키안티 (Chianti), 키안티 클라시코 (Chianti Classico), 키안티 클라시코 리제르바 (Chianti Classico Riserva)"],
      en: {
        q: "How are Tuscany's Chianti wines classified?",
        a: "Chianti, Chianti Classico, Chianti Classico Riserva."
      }
    },
    {
      n: 18,
      q: "독일의 최고급 품질와인(Prädikatswein)은 당도를 기준으로 6단계로 분류되는데 그 6단계의 와인은?",
      a: ["카비넷 (Kabinett) ➡ 슈페트레제 (Spätlese) ➡ 아우스레제 (Auslese) ➡ 베렌아우스레제 (Beerenauslese) ➡ 아이스바인 (Eiswein) ➡ 트로켄베렌아우스레제 (Trockenbeerenauslese)"],
      en: {
        q: "Name the six sugar-based levels of German Prädikatswein.",
        a: "Kabinett → Spätlese → Auslese → Beerenauslese → Eiswein → Trockenbeerenauslese."
      }
    },
    {
      n: 19,
      q: "프랑스 보르도 오메독(Haut-Médoc)의 유명한 AOC 와인산지 6곳은?",
      a: ["쌩떼스테프 (Saint-Estèphe), 뽀이약 (Pauillac), 생쥘리앙 (Saint-Julien), 물리 (Moulis), 리스트락 (Listrac), 마고 (Margaux)"],
      en: {
        q: "Name the six famous communal AOCs of Bordeaux's Haut-Médoc.",
        a: "Saint-Estèphe, Pauillac, Saint-Julien, Moulis, Listrac, Margaux."
      }
    },
    {
      n: 20,
      q: "샴페인(Champagne)의 세 가지 분류(종류)는?",
      a: ["넌 빈티지 샴페인 (Non-Vintage Champagne), 빈티지 샴페인 (Vintage Champagne), 프레스티지 퀴베 (Prestige Cuvée)"],
      en: {
        q: "What are the three categories of Champagne?",
        a: "Non-vintage, vintage, prestige cuvée."
      }
    },
    {
      n: 21,
      q: "당분함량에 따른 헝가리 토카이 와인(Tokaji Wine)의 종류는?",
      a: ["3 푸토뇨쉬 (Puttonyos), 4 푸토뇨쉬, 5 푸토뇨쉬, 6 푸토뇨쉬, 아수 에센시아 (Aszú Eszencia)"],
      en: {
        q: "What are the types of Hungarian Tokaji by sugar content?",
        a: "3, 4, 5 and 6 puttonyos, and Aszú Eszencia."
      },
      note: {
        kr: "PDF 철자 'Aszu Essencia' → 정확한 철자는 Aszú Eszencia입니다.",
        en: "The PDF spells it \"Aszu Essencia\"; the correct spelling is Aszú Eszencia."
      }
    },
    {
      n: 22,
      q: "컬트와인이란?",
      a: ["컬트와인(Cult Wine)은 최고의 포도원에서 최고의 포도만 선별하여 한정 수량만 생산하는 최고의 명품와인으로 Boutique Wine이라고도 부른다."],
      en: {
        q: "What is a cult wine?",
        a: "A top luxury wine made in tiny quantities from only the best grapes of the best vineyards; also called a boutique wine."
      }
    },
    {
      n: 23,
      q: "코르키지 차지(Corkage Charge)란?",
      a: ["레스토랑에 손님이 와인을 직접 가지고 가서 마시는 경우 와인을 마시는데 필요한 부대 서비스를 제공하고 가져온 와인에 대해 부과하는 요금을 말한다."],
      en: {
        q: "What is a corkage charge?",
        a: "The fee a restaurant charges when guests bring their own wine, in exchange for providing the service needed to drink it."
      }
    },
    {
      n: 24,
      q: "와인의 아로마(Aroma)와 부케(Bouquet)를 설명하시오.",
      a: [
        "아로마: 포도 자체에서 우러나온 향과 포도즙이 와인으로 변해가는 발효과정 중에 생겨난 와인의 향을 말한다.",
        "부케: 와인의 숙성과정 중에 형성되는 여러 가지 변화무쌍한 독특한 와인의 향기를 말한다."
      ],
      en: {
        q: "Explain a wine's aroma and bouquet.",
        a: "Aroma: scents from the grape itself and from fermentation. Bouquet: the varied, complex scents that develop during ageing."
      }
    },
    {
      n: 25,
      q: "포도품종 중 유럽원종과 미국원종의 일반적인 특징에 대해 설명하시오.",
      a: [
        "유럽종 (Vitis Vinifera, 비티스 비니페라): 지중해성 기후에 적합하도록 개량되어 고온 건조한 지역과 척박한 땅에서도 잘 자라고, 병충해와 추위에 약하며 당도가 높고 과피가 얇고 과육과 잘 분리되지 않아 와인 양조용으로 가장 적합하다. 잎이 3~5 갈래의 톱니모양으로 뒷면에 털이 적게 나 있다.",
        "미국종 (Vitis Labrusca, 비티스 라브루스카): 추위와 병충해에 강하고, 토양 적응력도 강하며 당도는 유럽종보다 낮고 과피가 두껍고 과육과 잘 분리되기 때문에 주로 식용이나 주스용으로 사용된다. 잎은 3 갈래로 끝이 부드러우며 두껍고, 뒷면에 흰털이 많다."
      ],
      en: {
        q: "Describe the general traits of European and American grape species.",
        a: "Vitis vinifera (European): bred for Mediterranean climates, grows in hot, dry, poor soil; weak against pests and cold; high sugar, thin skin, flesh clings to skin — best for wine. Leaves 3–5 lobed and toothed, few hairs underneath. Vitis labrusca (American): resists cold and pests, adapts to many soils; lower sugar, thick skin, flesh slips from skin — mainly for eating and juice. Leaves 3-lobed, thick, soft-edged, many white hairs underneath."
      },
      note: {
        kr: "PDF 철자 'Laburusca' → 정확한 학명은 Vitis labrusca입니다.",
        en: "The PDF spells it \"Laburusca\"; the correct name is Vitis labrusca."
      }
    },
    {
      n: 26,
      q: "포도는 지중해성 기후의 대표적 과일인데 지중해성 기후의 특징에 대해 설명하시오.",
      a: ["지중해성 기후는 남북위 30–40도 사이의 지중해 연안과 대륙서안지역의 기후로써 연평균 기온은 16–18도, 연강수량은 600mm 내외이며, 여름철은 건조하고 기온이 높고 겨울철에는 온화하고 일조량이 많다."],
      en: {
        q: "Describe the Mediterranean climate.",
        a: "Found at 30–40° latitude on the Mediterranean and continental west coasts: average 16–18 °C, about 600 mm of rain a year, hot dry summers, mild sunny winters."
      }
    },
    {
      n: 27,
      q: "주요 포도품종과 이에 잘 어울리는 토양에 관하여 설명하시오.",
      a: ["Cabernet Sauvignon은 자갈토양, Pinot Noir는 석회암, Chardonnay는 석회암, Gamay는 화강암, Merlot는 석회암, Riesling은 편암"],
      en: {
        q: "Which soils suit the main grape varieties?",
        a: "Cabernet Sauvignon – gravel; Pinot Noir – limestone; Chardonnay – limestone; Gamay – granite; Merlot – limestone; Riesling – slate (schist)."
      },
      note: {
        kr: "PDF 답 그대로 외우세요. 참고로 메를로는 일반적으로 점토(clay) 토양과도 많이 연결됩니다.",
        en: "Learn the PDF answer as given. For reference, Merlot is also commonly linked with clay soils."
      }
    },
    {
      n: 28,
      q: "포도수확에서 기계수확의 장, 단점을 설명하시오.",
      a: [
        "장점: 빠르고 대량 수확할 수 있으므로 시간과 인력을 절감할 수 있다.",
        "단점: 포도가 터지고 이물질이 들어갈 수 있고 양질의 포도만 수확하기 힘들어 고품질의 와인을 만드는데 한계가 있으며 경사가 급하거나 좁은 지역에서는 수확이 불가능하다."
      ],
      en: {
        q: "What are the pros and cons of machine harvesting?",
        a: "Pros: fast, large-scale, saves time and labour. Cons: grapes burst, debris gets in, can't select only the best grapes (limits quality), and impossible on steep or narrow sites."
      }
    },
    {
      n: 29,
      q: "각 나라와 산지별 포도나무의 주요 수형에 대해 설명하시오.",
      a: [
        "① 프랑스 보르도 Médoc >>> Double Guyot (더블 기요형)",
        "② 프랑스 보르도 St. Émilion >>> Simple Guyot (심플 기요형)",
        "③ 프랑스 Beaujolais >>> Goblet (고블렛형)",
        "④ 프랑스 Champagne >>> All Back (올백형)",
        "⑤ 독일 >>> 울타리형",
        "⑥ 스페인 >>> Y자형",
        "⑦ 한국 >>> 웨이크만식, 우산형",
        "* 수형법은 밭의 지세, 기상조건, 토지의 전통, 재배품종 등의 요인에 따라 산지별 최적의 방법을 선택함"
      ],
      en: {
        q: "Describe the main vine-training systems by country and region.",
        a: "Médoc – double Guyot; St-Émilion – single Guyot; Beaujolais – goblet; Champagne – 'all back'; Germany – trellis (fence); Spain – Y-shape; Korea – Wakeman and umbrella. The system is chosen to suit terrain, climate, local tradition and variety."
      }
    },
    {
      n: 30,
      q: "와인제조 시 와인을 블렌딩하는 방법에 대해 설명하시오.",
      a: [
        "* 블렌딩은 각 포도원에서 생산하는 와인의 특성을 살리고 그 질을 극대화시키는 데 가장 큰 의의가 있다.",
        "① 한 포도밭에서 생산된 두 가지 이상의 포도를 착즙하여 혼합한 후 와인을 제조하는 방법",
        "② 여러 포도밭에서 생산된 한 가지 또는 두 가지 이상의 포도를 착즙한 후 혼합하여 와인을 제조하는 방법",
        "③ 햇 포도주와 1년 이상 숙성시킨 포도주를 혼합하는 방법",
        "④ 여러 오크통에서 숙성된 와인의 품질을 균일하게 하기 위해 병입하기 전 혼합하는 방법"
      ],
      en: {
        q: "Explain the methods of blending wine.",
        a: "Blending brings out each estate's character and maximises quality. ① Press and mix two or more varieties from one vineyard, then make wine. ② Press one or more varieties from several vineyards, mix, then make wine. ③ Mix new wine with wine aged a year or more. ④ Mix wine from different barrels before bottling for consistent quality."
      }
    }
  ]
};
