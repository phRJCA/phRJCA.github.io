/* Language Hell word school, the Sentences tab: a picture asks, the learner puts word tiles in order.
   Eight patterns of six sentences, made of the school's own words (language-hell-words.js) and a few small
   ones, each with its picture put together from the school's drawings. Data, drawing and the rules of the
   tiles only; language-hell-words.js loads this file with the pictures and runs the rounds.

   PATTERNS: { id, name, tip: {en, jp, kr}, list: [sentence] }
   sentence: { en, end, tiles, extra: [tiles that do not belong], also: [other right orders], jp, kr, scene }
   Checked by tools/language-hell-words-check.mjs. */
(function () {
  "use strict";
  // [id, name, scene, [tip en, jp, kr], sentences]; a sentence: [English, Japanese, Korean, picture's words, extra tiles].
  // Tiles are the words between spaces; "_" keeps two words on one tile.
  const RAW = [
    ["this", "This is", "this", [
      "Say a before one thing. Before a vowel sound, say an.",
      "is は物の前に来る。1つの物には a、母音の音の前では an をつける。",
      "is는 물건 앞에 와요. 하나일 때는 a, 모음 소리 앞에는 an을 붙여요."], [
      ["This is a cat.", "これはねこです。", "이것은 고양이예요.", "cat"],
      ["This is an umbrella.", "これはかさです。", "이것은 우산이에요.", "umbrella"],
      ["This is a key.", "これはかぎです。", "이것은 열쇠예요.", "key"],
      ["This is a camera.", "これはカメラです。", "이것은 카메라예요.", "camera"],
      ["This is an elevator.", "これはエレベーターです。", "이것은 엘리베이터예요.", "elevator"],
      ["This is a piano.", "これはピアノです。", "이것은 피아노예요.", "piano"]]],
    ["have", "I have", "have", [
      "First who, then have, then the thing.",
      "「持っています」は最後だが、have は I のすぐ後ろ。物の前に a か an。",
      "‘있어요’는 맨 끝이지만 have는 I 바로 뒤에 와요. 물건 앞에는 a나 an을 붙여요."], [
      ["I have a dog.", "私は犬を飼っています。", "저는 개를 키워요.", "dog"],
      ["I have an ice_cream.", "私はアイスクリームを持っています。", "저는 아이스크림이 있어요.", "ice cream"],
      ["I have a ticket.", "私は切符を持っています。", "저는 표가 있어요.", "ticket"],
      ["I have a watch.", "私は腕時計を持っています。", "저는 손목시계가 있어요.", "watch"],
      ["I have a computer.", "私はパソコンを持っています。", "저는 컴퓨터가 있어요.", "computer"],
      ["I have a pencil.", "私は鉛筆を持っています。", "저는 연필이 있어요.", "pencil"]]],
    ["like", "I like", "like", [
      "like comes before the thing. For all cats, say cats, with no a.",
      "like は好きな物の前。ねこ全体が好きなら、a をつけずに cats。",
      "like는 좋아하는 것 앞에 와요. 고양이 전체는 a 없이 cats라고 해요."], [
      ["I like cats.", "私はねこが好きです。", "저는 고양이를 좋아해요.", "cat*"],
      ["I like sushi.", "私はすしが好きです。", "저는 초밥을 좋아해요.", "sushi"],
      ["I like tomato juice.", "私はトマトジュースが好きです。", "저는 토마토 주스를 좋아해요.", "juice+tomato"],
      ["I like dogs.", "私は犬が好きです。", "저는 개를 좋아해요.", "dog*"],
      ["I like tennis.", "私はテニスが好きです。", "저는 테니스를 좋아해요.", "tennis"],
      ["I like chocolate cake.", "私はチョコレートケーキが好きです。", "저는 초콜릿 케이크를 좋아해요.", "cake+chocolate"]]],
    ["place", "on · in · under", "place", [
      "on, in and under come before the place: on the bed.",
      "「ベッドの上」は on the bed。on、in、under は場所の前に来る。",
      "‘침대 위’는 on the bed. on, in, under는 장소 앞에 와요."], [
      ["The cat is on the bed.", "ねこはベッドの上にいます。", "고양이는 침대 위에 있어요.", "cat on bed", "under"],
      ["The cat is in the bag.", "ねこはかばんの中にいます。", "고양이는 가방 안에 있어요.", "cat in bag", "under"],
      ["The cat is under the desk.", "ねこは机の下にいます。", "고양이는 책상 아래에 있어요.", "cat under desk", "on"],
      ["The cat is on the piano.", "ねこはピアノの上にいます。", "고양이는 피아노 위에 있어요.", "cat on piano", "in"],
      ["The dog is in the car.", "犬は車の中にいます。", "개는 자동차 안에 있어요.", "dog in car", "on"],
      ["The dog is under the umbrella.", "犬はかさの下にいます。", "개는 우산 아래에 있어요.", "dog under umbrella", "in"]]],
    ["isthis", "Is this…?", "ask", [
      "In a question, is moves to the front.",
      "質問では is が先頭に来る。「か」のような言葉は最後につけない。",
      "질문할 때는 is가 맨 앞으로 와요. 말끝은 바꾸지 않아요."], [
      ["Is this a melon?", "これはメロンですか。", "이것은 멜론이에요?", "melon", "an"],
      ["Is this an exit?", "ここは出口ですか。", "여기가 출구예요?", "exit", "a"],
      ["Is this a ticket?", "これは切符ですか。", "이것은 표예요?", "ticket", "an"],
      ["Is this a hospital?", "ここは病院ですか。", "여기가 병원이에요?", "hospital", "an"],
      ["Is this an elevator?", "これはエレベーターですか。", "이것은 엘리베이터예요?", "elevator", "a"],
      ["Is this a camera bag?", "これはカメラバッグですか。", "이것은 카메라 가방이에요?", "bag+camera", "an"]]],
    ["where", "Where is…?", "where", [
      "Where comes first, then is, then the thing.",
      "「どこ」の where がいつも先頭。次に is、物は最後に来る。",
      "‘어디’인 where가 맨 앞에 와요. 그다음이 is, 물건은 마지막이에요."], [
      ["Where is the key?", "かぎはどこですか。", "열쇠는 어디에 있어요?", "key", "are"],
      ["Where is the toilet?", "トイレはどこですか。", "화장실은 어디예요?", "toilet", "are"],
      ["Where is the cat?", "ねこはどこにいますか。", "고양이는 어디에 있어요?", "cat", "are"],
      ["Where is the exit?", "出口はどこですか。", "출구는 어디예요?", "exit", "are"],
      ["Where is the hospital?", "病院はどこですか。", "병원은 어디예요?", "hospital", "are"],
      ["Where is the subway station?", "地下鉄の駅はどこですか。", "지하철역은 어디예요?", "station+subway", "are"]]],
    ["goby", "go by bus", "go", [
      "First to + the place, then by + how. No a or the after by.",
      "行き先は to、乗り物は by。by bus のように、by の後ろに a や the はつけない。",
      "가는 곳은 to, 타는 것은 by. by bus처럼 by 뒤에는 a나 the가 없어요."], [
      ["I go to the station by bus.", "私はバスで駅に行きます。", "저는 버스로 역에 가요.", "bus > station", "on"],
      ["I go to the hospital by car.", "私は車で病院に行きます。", "저는 자동차로 병원에 가요.", "car > hospital", "in"],
      ["I go to the university by subway.", "私は地下鉄で大学に行きます。", "저는 지하철로 대학교에 가요.", "subway > university", "on"],
      ["I go to the sea by bus.", "私はバスで海に行きます。", "저는 버스로 바다에 가요.", "bus > sea", "on"],
      ["I go to the mountains by car.", "私は車で山に行きます。", "저는 자동차로 산에 가요.", "car > mountain", "in"],
      ["I go to the hotel by subway.", "私は地下鉄でホテルに行きます。", "저는 지하철로 호텔에 가요.", "subway > hotel", "on"]]],
    ["dont", "I don't have", "dont", [
      "don't goes before have. The thing still takes a or an.",
      "「ない」は最後だが、don't は have の前に置く。物には a か an が残る。",
      "‘없어요’는 맨 끝이지만 don't는 have 앞에 와요. a나 an은 그대로 있어요."], [
      ["I don't have a pen.", "私はペンを持っていません。", "저는 펜이 없어요.", "pen", "an"],
      ["I don't have an umbrella.", "私はかさを持っていません。", "저는 우산이 없어요.", "umbrella", "a"],
      ["I don't have a car.", "私は車を持っていません。", "저는 자동차가 없어요.", "car", "an"],
      ["I don't have a key.", "私はかぎを持っていません。", "저는 열쇠가 없어요.", "key", "an"],
      ["I don't have a stamp.", "私は切手を持っていません。", "저는 우표가 없어요.", "stamp", "an"],
      ["I don't have a bus ticket.", "私はバスの切符を持っていません。", "저는 버스표가 없어요.", "ticket+bus", "an"]]]
  ];
  // The words that are not the school's own.
  const SMALL = ["I", "this", "is", "are", "a", "an", "the", "have", "don't", "like", "on", "in", "under", "where", "go", "to", "by"];
  const PASS = 5; // of six, right the first time

  // Other right orders: "On the bed is the cat." "I go by bus to the station." "By bus I go to the station."
  const ALSO = {
    place: function (t) { return [t.slice(3).concat(t[2], t.slice(0, 2))]; },
    goby: function (t) { return [t.slice(0, 2).concat(t.slice(5), t.slice(2, 5)), t.slice(5).concat(t.slice(0, 5))]; }
  };
  const PATTERNS = RAW.map(function (p) {
    return {
      id: p[0], name: p[1], tip: { en: p[3][0], jp: p[3][1], kr: p[3][2] },
      list: p[4].map(function (s) {
        const tiles = s[0].slice(0, -1).split(" ").map(function (w, i) {
          w = w.replace(/_/g, " ");
          return i || w === "I" ? w : w.toLowerCase();
        });
        return {
          en: s[0].replace(/_/g, " "), end: s[0].slice(-1), tiles: tiles, extra: s[4] ? s[4].split(" ") : [],
          also: ALSO[p[0]] ? ALSO[p[0]](tiles) : [], jp: s[1], kr: s[2], kind: p[2], scene: s[3]
        };
      })
    };
  });

  // --- The rules of the tiles ------------------------------------------------------------------
  function shuffle(a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1)), x = b[i];
      b[i] = b[j];
      b[j] = x;
    }
    return b;
  }
  // A line of tiles against the sentence: { ok, hits: [true where the tile is right], order }. Any of the
  // right orders will do; a line that is not right yet is measured against the usual one.
  function judge(s, line) {
    const same = function (order) { return order.every(function (w, i) { return line[i] === w; }); };
    const order = [s.tiles].concat(s.also).filter(same)[0] || s.tiles;
    return { ok: same(order), hits: order.map(function (w, i) { return line[i] === w; }), order: order };
  }
  // The tiles on the table, never already in a right order.
  function deal(s) {
    const all = s.tiles.concat(s.extra);
    let out = all;
    do out = shuffle(all); while (judge(s, out).ok);
    return out;
  }
  function round(p) { return shuffle(p.list); }
  function plain(w) { return w.toLowerCase().replace(/[^a-z]/g, ""); }
  // One key of a typed word. free: the words still on the table, buf: the letters so far, ch: a letter, or
  // "" for a space or Enter. Returns { buf, put: a word that is finished, no: the letter fits nothing }.
  // "a" waits for a space (or the next word's letter) while "an" is there too.
  function type(free, buf, ch) {
    const at = function (b) { return free.filter(function (w) { return plain(w) === b; })[0] || ""; };
    if (!ch) return at(buf) ? { buf: "", put: at(buf) } : { buf: buf, put: "" };
    const next = buf + ch;
    if (free.some(function (w) { return plain(w).indexOf(next) === 0; })) {
      const longer = free.some(function (w) { return plain(w).indexOf(next) === 0 && plain(w) !== next; });
      return at(next) && !longer ? { buf: "", put: at(next) } : { buf: next, put: "" };
    }
    const done = buf && at(buf);
    if (!done) return { buf: buf, put: "", no: true };
    const rest = free.slice();
    rest.splice(rest.indexOf(done), 1);
    const more = type(rest, "", ch);
    // A one-letter word right after ("I" "a") waits for its own end.
    return more.put ? { buf: ch, put: done } : { buf: more.buf, put: done, no: more.no };
  }

  // --- Pictures: 150 x 100, the school's drawings put together -----------------------------------
  const INK = "#1a1208", SKIN = "#f0b184", RED = "#d4483a", BLUE = "#3d80c4", BROWN = "#8b5a33", WHITE = "#fffdf6", EDGE = "#8c826c", TEAL = "#23978b";
  function at(f, s, w) { return ' fill="' + (f || "none") + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2.5) + '" stroke-linecap="round" stroke-linejoin="round"' : "") + "/>"; }
  function c(x, y, r, f, s, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + at(f, s, w); }
  function p(d, f, s, w) { return '<path d="' + d + '"' + at(f, s, w); }
  function l(d, s, w) { return p(d, "", s || INK, w || 2.5); }
  function r(x, y, w, h, f, q, s, k) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (q || 0) + '"' + at(f, s, k); }
  function heart(x, y, k) { return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')">' + p("M0 9Q-12 1-9-6-5-11 0-5 5-11 9-6 12 1 0 9Z", RED) + "</g>"; }
  function mark(x, y, k, col) { return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')">' + l("M-7-6q0-9 8-9t8 8q0 6-8 9v5", col || BLUE, 5) + c(1, 14, 3.2, col || BLUE) + "</g>"; }
  // "I": the same child in every picture.
  function me(sad) {
    return p("M4 100V82q0-18 20-18t20 18v18Z", TEAL) + c(24, 44, 20, SKIN) + p("M4 44a20 20 0 0 1 40 0q-20-14-40 0Z", BROWN) +
      c(17, 45, 2.6, INK) + c(31, 45, 2.6, INK) + l(sad ? "M19 56q5-4 10 0" : "M18 53q6 6 12 0", INK, 2.4);
  }
  function arm(d) { return l(d, "#1a776e", 9); }

  // draw(word): a school drawing's markup. The svg around it is dropped: the page's rules for svg would size it.
  function scene(s, draw, name) {
    let lost = false;
    function put(w, x, y, k, opacity) {
      const art = String(draw(w) || "").replace(/^<svg[^>]*>|<\/svg>$/g, "");
      if (!art) lost = true;
      return '<g transform="translate(' + x + " " + y + ") scale(" + k / 100 + ')"' + (opacity ? ' opacity="' + opacity + '"' : "") + ">" + art + "</g>";
    }
    // "cat*": several of them; "juice+tomato": what kind, in a small round beside it.
    function thing(w, x, y, k, o) {
      if (/\*$/.test(w)) return put(w.slice(0, -1), x + k * 0.42, y - k * 0.02, k * 0.6) + put(w.slice(0, -1), x - k * 0.06, y + k * 0.3, k * 0.7);
      const two = w.split("+");
      return put(two[0], x, y, k, o) + (two[1] ? c(x + k * 0.1, y + k * 0.84, k * 0.27, WHITE, EDGE, 2) + put(two[1], x - k * 0.09, y + k * 0.65, k * 0.38, o) : "");
    }
    const w = s.scene;
    let art = "";
    if (s.kind === "this") {
      art = thing(w, 62, 10, 80) + r(0, 45, 16, 26, TEAL, 3) + p("M14 48h12q3-4 8-4h20q5 0 5 5t-5 5H40q5 1 5 5t-5 5q3 5-3 7-8 2-14-1l-9-2Z", SKIN, BROWN, 2.2);
    } else if (s.kind === "have") {
      art = me() + thing(w, 74, 12, 66) + arm("M34 84q18 10 46 2") + c(84, 85, 7, SKIN);
    } else if (s.kind === "like") {
      art = me() + thing(w, 74, 18, 68) + heart(56, 24, 1.2) + heart(70, 11, 0.7);
    } else if (s.kind === "ask") {
      art = me() + thing(w, 80, 21, 68) + p("M42 4h26q9 0 9 9v18q0 9-9 9H54l-8 8 0-9q-9-1-9-9V13q0-9 5-9Z", WHITE, EDGE, 2) + mark(56, 21, 0.95);
    } else if (s.kind === "where") {
      art = me() + c(50, 38, 3.5, WHITE, EDGE, 2) + c(57, 31, 4.5, WHITE, EDGE, 2) + r(62, 3, 85, 76, WHITE, 28, EDGE, 2) + thing(w, 68, 16, 48) + mark(127, 38, 1.35);
    } else if (s.kind === "go") {
      const two = w.split(" > ");
      art = put(two[0], 2, 40, 54) + put(two[1], 84, 8, 66) + l("M2 95h146", EDGE, 3) + l("M60 66h16M70 59l8 7-8 7", BLUE, 5);
    } else if (s.kind === "dont") {
      art = me(true) + thing(w, 74, 14, 68, 0.4) + l("M78 18L138 80M138 18L78 80", RED, 6);
    } else {
      const x = w.split(" ");
      const spot = {
        "on bed": [58, 6, 48], "on piano": [54, 5, 46], "in bag": [51, 0, 50], "in car": [58, 18, 34], "under desk": [57, 57, 38], "under umbrella": [50, 53, 46]
      }[x[1] + " " + x[2]];
      const big = { bed: [28, 6, 94], piano: [36, 38, 60], bag: [40, 28, 71], car: [22, -2, 104], desk: [26, 0, 98], umbrella: [20, 0, 106] }[x[2]];
      const a = put(x[0], spot[0], spot[1], spot[2]);
      const b = put(x[2], big[0], big[1], big[2]);
      art = x[1] === "in" && x[2] === "bag" ? a + b : b + a;
    }
    if (lost) return "";
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 100" focusable="false"' + (name ? ' role="img" aria-label="' + name + '"' : ' aria-hidden="true"') + ">" + art + "</svg>";
  }

  window.LANGUAGE_HELL_SENTENCES = { PATTERNS: PATTERNS, SMALL: SMALL, PASS: PASS, judge: judge, deal: deal, round: round, type: type, plain: plain, scene: scene };
})();
