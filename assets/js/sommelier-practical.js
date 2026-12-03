// 실기시험 (practical exam) views for the sommelier app.
// sommelier-quiz.js hands over rendering when the URL has ?exam=practical.
(function () {
  const DATA = window.SOMMELIER_PRACTICAL;
  if (!DATA) return;

  const UI = {
    en: {
      written: "Written exam",
      practical: "Practical exam",
      title: "Practical exam",
      lead: "Oral questions and customer-service pairing practice. Blind tasting isn't covered here.",
      formatTitle: "Exam format",
      blind: "Blind tasting",
      blindBody: "2 white + 2 red from the 10 wines announced in advance, 10 points each.",
      notStudied: "Not covered",
      oral: "Oral exam",
      oralBody: "The judge picks 2 of the 30 published questions at random.",
      service: "Customer service",
      serviceBody: "Draw a menu, choose and justify a wine, then serve it.",
      pts: "{n} pts",
      timeNote: "No time limit for the oral exam and blind tasting; wine service must finish within 10 minutes.",
      oralCount: "30 questions",
      serviceCount: "20 menus · 22 wines",
      study: "Study",
      practice: "Practice",
      back: "Practical exam",
      oralStudyLead: "All 30 published questions with the model answers. Answer in Korean on the day.",
      oralPracticeLead: "Say your answer out loud, reveal the model answer, then mark yourself honestly.",
      serviceStudyLead: "The 10 service steps, every menu with a suggested wine and what to tell the judge, and the wine list.",
      servicePracticeLead: "A random menu, as on exam day. Pick a wine from the list, then compare with the suggestion.",
      questionOf: "Question {n} of {total}",
      reveal: "Show answer",
      knewIt: "I knew it",
      missed: "Missed it",
      draw2: "Draw 2 (like the judge)",
      drawAll: "All 30 shuffled",
      done: "Round complete",
      scored: "You knew {score} of {total}.",
      reviewMissed: "Review these",
      noteLabel: "AI Correction",
      tipLabel: "Memory tip",
      sourceLabel: "Source:",
      aiLabel: "AI note",
      keyLabel: "Answer key (original Korean)",
      moduleN: "Module {n}",
      studyOrder: "Suggested study order:",
      steps: "Service steps",
      wineList: "Wine list",
      suggested: "Suggested",
      verified: "Verified",
      verifiedBy: "Verified by written exam No. {n}",
      relatedBy: "Related written-exam question No. {n}",
      supported: "Supported",
      supportedBy: "Supported by written exam No. {n}",
      all: "All",
      alsoGood: "Also works",
      tellJudge: "What to tell the judge",
      pickWine: "Choose a wine for this menu",
      best: "Best match",
      okPick: "Good choice too",
      notIdeal: "Not the best fit",
      nextMenu: "Next menu",
      tally: "{score} / {n} good picks",
      pairNote: "Verified = a written-exam answer pairs this dish or food type with this wine. Supported = the written exam confirms the wine trait the reason relies on. Suggested = written for study; the book has no answer key.",
      menuNo: "{cat} {n}",
      item: "Item",
      wine: "Wine",
      country: "Country",
      stepNote: "The book says 30 menus here, but it lists 20.",
      keys: "Keys: Space = reveal · ← / → = mark",
      peekNote: "Representative bottle · photo: Wikimedia Commons",
      shortTab: "Short list ({n})",
      fullTab: "Full list ({n})",
      shortHint: "The fewest wines that still give an accepted answer for all {m} menus: memorize these {n}. ★ = that menu's best match; the rest are accepted \"also works\" picks, with what to tell the judge.",
      fullHint: "All 22 wines on the exam list. ● = in the {n}-wine short list.",
      sayFor: "Say it for",
      whichWine: "Which wine for which menu",
      menusN: "{n} menus",
      lblRule: "① Rule",
      lblTemplate: "① Template (say this for the whole group)",
      templatesHint: "Red only uses {n} sentences: put the dish name in the [brackets]. Open a group for the reasons and a sentence made for each menu.",
      lblWhy: "② Why",
      lblSay: "③ What to say to the judge",
      shortRight: "Correct",
      redTab: "Red only ({n})",
      redName: "Red list",
      redHint: "A red wine for all {m} menus: the prof's rule is to find a good comment for every dish. Memorize these {n} reds. For fish, foie gras and desserts the comment justifies a red (the classic picks there would be white or sweet).",
      redFreeNote: "Red only: a red wine for every menu, with a comment to justify it.",
      redComment: "red-only comment",
      pickTab: "Pick a wine",
      skip: "Skip",
      freeTab: "Free form",
      freeLead: "A random menu. Say (or write) the wine and why, then show the answer and mark yourself.",
      freeTitle: "Say the wine and why",
      freePrompt: "Your answer (optional: write it to get a quick check)",
      freePlaceholder: "Name the wine, then say why it suits this dish, as you would to the judge.",
      freeNote: "Answers use the {n}-wine short list.",
      yourAnswer: "Your answer",
      youMentioned: "Key points you mentioned",
      freeRight: "You named {w}: right wine.",
      freeOk: "You named {w}: that also works, but the short-list answer is below.",
      freeWrong: "You named {w}: not the pick for this menu.",
      freeNoWine: "No wine from the list found in your answer.",
      knew: "I had it",
      miss: "I missed it",
      knewTally: "{score} / {n} known",
      shortWrong: "Say {w}",
      thisMenu: "This menu",
      fullNotes: "Full pairing notes (book's best match, photos)",
      showEach: "Show ② why and ③ what to say for each menu",
      expandAll: "Expand all",
      collapseAll: "Collapse all",
      openCard: "Open the {w} card",
      shortPick: "{n}-wine list",
      sameAsBest: "best match",
      altPick: "accepted alternative",
      shortSay: "In the {n}-wine list, say it for",
      notNeeded: "Also works with (not needed for the short list)",
      inShortTitle: "In the {n}-wine short list",
      notInShort: "Not in the {n}-wine short list",
      sayInstead: "{n}-wine list: say {w}",
      bestFor: "Best match for",
      alsoFor: "Also works with",
      bestThere: "Best there: {w}",
      noBest: "Not the best match for any menu.",
      noAlso: "Not listed as an alternative for any menu.",
      wpTally: "Best ×{b} · Also ×{a}",
      bottleNote: "Representative bottle"
    },
    jp: {
      written: "筆記試験",
      practical: "実技試験",
      title: "実技試験",
      lead: "口述問題と接客サービスのペアリング練習です。ブラインドテイスティングは扱いません。",
      formatTitle: "試験の形式",
      blind: "ブラインドテイスティング",
      blindBody: "事前公開の10種から白2・赤2、各10点。",
      notStudied: "対象外",
      oral: "口述試験",
      oralBody: "公開30問から審査員が無作為に2問を出題。",
      service: "接客サービス",
      serviceBody: "メニューを引き、ワインを選んで理由を説明し、サービスする。",
      pts: "{n}点",
      timeNote: "口述とブラインドは時間制限なし、ワインサービスは10分以内。",
      oralCount: "30問",
      serviceCount: "20メニュー・22ワイン",
      study: "学習",
      practice: "練習",
      back: "実技試験",
      oralStudyLead: "公開30問と模範解答です。本番は韓国語で答えます。",
      oralPracticeLead: "声に出して答え、模範解答を見て、自己採点します。",
      serviceStudyLead: "サービス10手順、各メニューの推奨ワインと説明、ワインリストです。",
      servicePracticeLead: "本番と同じくランダムにメニューを引きます。リストからワインを選んで推奨と比べます。",
      questionOf: "{n} / {total} 問",
      reveal: "答えを見る",
      knewIt: "できた",
      missed: "できなかった",
      draw2: "2問を引く（本番形式）",
      drawAll: "30問すべてシャッフル",
      done: "終了",
      scored: "{total}問中 {score}問できました。",
      reviewMissed: "復習",
      noteLabel: "AI訂正",
      tipLabel: "覚え方",
      sourceLabel: "出典:",
      aiLabel: "AI補足",
      keyLabel: "解答原文（韓国語）",
      moduleN: "モジュール{n}",
      studyOrder: "おすすめの学習順:",
      steps: "サービス手順",
      wineList: "ワインリスト",
      suggested: "推奨",
      verified: "確認済み",
      verifiedBy: "筆記 第{n}問で確認済み",
      relatedBy: "関連する筆記問題 第{n}問",
      supported: "根拠あり",
      supportedBy: "筆記 第{n}問が根拠",
      all: "全体",
      alsoGood: "こちらも可",
      tellJudge: "審査員への説明",
      pickWine: "このメニューに合うワインを選ぶ",
      best: "ベストマッチ",
      okPick: "こちらも良い選択",
      notIdeal: "ベストではありません",
      nextMenu: "次のメニュー",
      tally: "{n}回中 {score}回 良い選択",
      pairNote: "確認済み = 筆記の正解がこの料理・食材の種類とワインを組み合わせています。根拠あり = 説明で使うワインの特徴が筆記で確認できます。推奨 = 学習用に作成（教材に正解はありません）。",
      menuNo: "{cat} {n}",
      item: "区分",
      wine: "ワイン",
      country: "国",
      stepNote: "教材ではここが30メニューとなっていますが、掲載は20です。",
      keys: "キー: Space = 答え · ← / → = 採点",
      peekNote: "代表的なボトル · 写真: Wikimedia Commons",
      shortTab: "ショートリスト（{n}）",
      fullTab: "全リスト（{n}）",
      shortHint: "全{m}メニューに通用する答えが出せる最少のワインです。この{n}本を覚えましょう。★ = そのメニューのベストマッチ、それ以外は「こちらも合う」の候補で、審査員への説明付きです。",
      fullHint: "試験リストの全22本。● = {n}本のショートリストに入っているワイン。",
      sayFor: "答えるメニュー",
      whichWine: "メニューごとのワイン",
      menusN: "{n}メニュー",
      lblRule: "① ルール",
      lblTemplate: "① テンプレート（グループ共通）",
      templatesHint: "赤のみは{n}つの文で答えます。[ ]に料理名を入れてください。グループを開くと理由とメニューごとの文が見られます。",
      lblWhy: "② 理由",
      lblSay: "③ 審査員への説明",
      shortRight: "正解",
      redTab: "赤のみ（{n}）",
      redName: "赤リスト",
      redHint: "全{m}メニューを赤ワインで答えます。教授のルール：どの料理にも良いコメントを見つけること。この{n}本の赤を覚えましょう。魚・フォアグラ・デザートは赤を選ぶ理由をコメントで説明します（本来は白や甘口が定番）。",
      redFreeNote: "赤のみ：すべてのメニューに赤ワインと、その理由のコメント。",
      redComment: "赤のみのコメント",
      pickTab: "ワインを選ぶ",
      skip: "スキップ",
      freeTab: "自由回答",
      freeLead: "ランダムにメニューを引きます。ワインと理由を言って（書いて）から答えを見て、自己採点します。",
      freeTitle: "ワインと理由を答える",
      freePrompt: "あなたの答え（任意：書くと簡単なチェックができます）",
      freePlaceholder: "ワイン名と、この料理に合う理由を審査員に話すように書いてください。",
      freeNote: "答えは{n}本のショートリストから。",
      yourAnswer: "あなたの答え",
      youMentioned: "触れたポイント",
      freeRight: "{w}：正しいワインです。",
      freeOk: "{w}：これも合いますが、ショートリストの答えは下です。",
      freeWrong: "{w}：このメニューの答えではありません。",
      freeNoWine: "リストのワインが見つかりませんでした。",
      knew: "できた",
      miss: "できなかった",
      knewTally: "{score} / {n} 正解",
      shortWrong: "答えは{w}",
      thisMenu: "このメニュー",
      fullNotes: "詳しいペアリング（ベストマッチ・写真）",
      showEach: "② 理由と ③ メニューごとの説明を見る",
      expandAll: "すべて開く",
      collapseAll: "すべて閉じる",
      openCard: "{w}のカードを開く",
      shortPick: "{n}本リスト",
      sameAsBest: "ベストマッチ",
      altPick: "代替として可",
      shortSay: "{n}本リストでこのワインを答えるメニュー",
      notNeeded: "こちらにも合う（ショートリストでは不要）",
      inShortTitle: "{n}本のショートリストに入っています",
      notInShort: "{n}本のショートリストには入っていません",
      sayInstead: "{n}本リストでは: {w}",
      bestFor: "ベストマッチの料理",
      alsoFor: "こちらにも合う",
      bestThere: "その料理のベスト: {w}",
      noBest: "ベストマッチになる料理はありません。",
      noAlso: "代替として挙がる料理はありません。",
      wpTally: "ベスト×{b} · 代替×{a}",
      bottleNote: "代表的なボトル"
    },
    kr: {
      written: "필기시험",
      practical: "실기시험",
      title: "실기시험",
      lead: "구술시험과 고객서비스(와인 매칭) 연습입니다. 블라인드 테이스팅은 다루지 않습니다.",
      formatTitle: "시험 구성",
      blind: "블라인드 테이스팅",
      blindBody: "사전 공지된 10종 중 화이트 2·레드 2, 한 종류당 10점.",
      notStudied: "학습 제외",
      oral: "구술시험",
      oralBody: "예상문제 30문항 중 심사위원이 무작위로 2문항을 질문.",
      service: "고객서비스",
      serviceBody: "메뉴를 뽑고, 와인을 골라 이유를 설명한 뒤 서비스.",
      pts: "{n}점",
      timeNote: "구술시험과 블라인드는 시간 제한 없음, 와인서비스는 10분 이내.",
      oralCount: "30문항",
      serviceCount: "메뉴 20 · 와인 22",
      study: "학습",
      practice: "연습",
      back: "실기시험",
      oralStudyLead: "공지된 30문항과 모범 답안입니다.",
      oralPracticeLead: "소리 내어 답하고, 답을 확인한 뒤 스스로 채점하세요.",
      serviceStudyLead: "서비스 10단계, 메뉴별 추천 와인과 설명, 와인리스트입니다.",
      servicePracticeLead: "시험처럼 메뉴를 무작위로 뽑습니다. 와인리스트에서 고른 뒤 추천과 비교하세요.",
      questionOf: "{n} / {total}문",
      reveal: "답 보기",
      knewIt: "맞혔다",
      missed: "못 맞혔다",
      draw2: "2문항 뽑기 (시험 방식)",
      drawAll: "30문항 전체 섞기",
      done: "완료",
      scored: "{total}문항 중 {score}문항을 맞혔습니다.",
      reviewMissed: "다시 볼 문항",
      noteLabel: "AI 정정",
      tipLabel: "암기 팁",
      sourceLabel: "출처:",
      aiLabel: "AI 참고",
      keyLabel: "답안 원문",
      moduleN: "모듈 {n}",
      studyOrder: "추천 학습 순서:",
      steps: "서비스 진행 순서",
      wineList: "와인리스트",
      suggested: "추천",
      verified: "검증됨",
      verifiedBy: "필기 {n}번으로 검증",
      relatedBy: "관련 필기 문제 {n}번",
      supported: "근거 있음",
      supportedBy: "필기 {n}번이 근거",
      all: "전체",
      alsoGood: "대안",
      tellJudge: "심사위원에게 설명하기",
      pickWine: "이 메뉴에 어울리는 와인을 고르세요",
      best: "최적 매칭",
      okPick: "좋은 선택입니다",
      notIdeal: "최선은 아닙니다",
      nextMenu: "다음 메뉴",
      tally: "{n}번 중 {score}번 적합",
      pairNote: "검증됨 = 필기 정답이 이 요리 또는 같은 종류의 음식과 이 와인을 짝짓습니다. 근거 있음 = 설명에 쓰는 와인의 특징이 필기에 나옵니다. 추천 = 학습용으로 작성(교재에는 정답이 없습니다).",
      menuNo: "{cat} {n}",
      item: "구분",
      wine: "와인",
      country: "국가",
      stepNote: "교재에는 30가지 메뉴라고 되어 있지만 실제 공지된 메뉴는 20가지입니다.",
      keys: "키: Space = 답 보기 · ← / → = 채점",
      peekNote: "대표 예시 병 · 사진: Wikimedia Commons",
      shortTab: "최소 목록 ({n})",
      fullTab: "전체 목록 ({n})",
      shortHint: "{m}개 메뉴 모두에 인정되는 답을 낼 수 있는 가장 적은 와인입니다. 이 {n}개만 외우세요. ★ = 그 메뉴의 최고 매칭, 나머지는 '이것도 어울림' 답으로 심사위원에게 할 설명이 함께 있습니다.",
      fullHint: "시험 와인리스트 22개 전체. ● = {n}개 최소 목록에 든 와인.",
      sayFor: "답하는 메뉴",
      whichWine: "메뉴별 와인",
      menusN: "메뉴 {n}개",
      lblRule: "① 규칙",
      lblTemplate: "① 기본 문장 (그룹 전체에 사용)",
      templatesHint: "레드만은 문장 {n}개로 답합니다. [ ]에 요리 이름을 넣으세요. 그룹을 열면 이유와 메뉴별 문장을 볼 수 있습니다.",
      lblWhy: "② 이유",
      lblSay: "③ 심사위원에게 할 말",
      shortRight: "정답",
      redTab: "레드만 ({n})",
      redName: "레드 목록",
      redHint: "{m}개 메뉴 모두 레드 와인으로 답합니다. 교수님 규칙: 모든 요리에 좋은 코멘트를 찾기. 이 레드 {n}개만 외우세요. 생선·푸아그라·디저트는 레드를 고른 이유를 코멘트로 설명합니다 (원래 정석은 화이트나 스위트 와인).",
      redFreeNote: "레드만: 모든 메뉴에 레드 와인과 그 이유 코멘트.",
      redComment: "레드 전용 코멘트",
      pickTab: "와인 고르기",
      skip: "건너뛰기",
      freeTab: "서술형",
      freeLead: "메뉴를 무작위로 뽑습니다. 와인과 이유를 말하거나 쓴 뒤, 답을 보고 스스로 채점하세요.",
      freeTitle: "와인과 이유 말하기",
      freePrompt: "내 답 (선택: 쓰면 간단히 확인해 줍니다)",
      freePlaceholder: "와인 이름과 이 요리에 어울리는 이유를 심사위원에게 말하듯 써 보세요.",
      freeNote: "답은 {n}개 최소 목록 기준입니다.",
      yourAnswer: "내 답",
      youMentioned: "언급한 핵심",
      freeRight: "{w}: 맞는 와인입니다.",
      freeOk: "{w}: 이것도 어울리지만, 최소 목록의 답은 아래에 있습니다.",
      freeWrong: "{w}: 이 메뉴의 답이 아닙니다.",
      freeNoWine: "와인리스트의 와인을 찾지 못했습니다.",
      knew: "알았음",
      miss: "몰랐음",
      knewTally: "{score} / {n} 알았음",
      shortWrong: "답: {w}",
      thisMenu: "이 메뉴",
      fullNotes: "전체 페어링 설명 (최고 매칭·사진)",
      showEach: "② 이유와 ③ 메뉴별로 할 말 보기",
      expandAll: "모두 펼치기",
      collapseAll: "모두 접기",
      openCard: "{w} 카드 열기",
      shortPick: "{n}개 목록",
      sameAsBest: "최고 매칭",
      altPick: "인정되는 대안",
      shortSay: "{n}개 목록에서 이 와인으로 답하는 메뉴",
      notNeeded: "이 메뉴에도 어울림 (최소 목록에서는 불필요)",
      inShortTitle: "{n}개 최소 목록에 포함",
      notInShort: "{n}개 최소 목록에 없음",
      sayInstead: "{n}개 목록에서는: {w}",
      bestFor: "최고의 매칭 메뉴",
      alsoFor: "이 메뉴에도 어울림",
      bestThere: "이 메뉴의 최고 매칭: {w}",
      noBest: "최고의 매칭인 메뉴가 없습니다.",
      noAlso: "대안으로 나온 메뉴가 없습니다.",
      wpTally: "최고 ×{b} · 대안 ×{a}",
      bottleNote: "대표 예시 병"
    }
  };

  const state = {
    oral: { queue: [], index: 0, revealed: false, marks: [], finished: false },
    service: { menu: null, picked: null, score: 0, count: 0, last: null, text: "", shown: false, marked: false, fScore: 0, fCount: 0 }
  };

  let ctx = null;

  function L() {
    return ctx.lang();
  }

  function t(key, vars) {
    const pack = UI[L()] || UI.en;
    let s = pack[key] || UI.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.replace("{" + k + "}", String(vars[k]));
      });
    }
    return s;
  }

  const esc = function (s) {
    return ctx.escapeHtml(s);
  };

  function href(extra) {
    return ctx.appHref(Object.assign({ exam: "practical" }, extra));
  }

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function wine(id) {
    return DATA.wines.find(function (w) {
      return w.id === id;
    });
  }

  function groupLabel(list, id) {
    const g = list.find(function (x) {
      return x.id === id;
    });
    if (!g) return id;
    return L() === "kr" ? g.kr : g.en;
  }

  function wineName(id) {
    const w = wine(id);
    return w ? w.name : id;
  }

  function wineLine(id) {
    const w = wine(id);
    if (!w) return esc(id);
    return (
      '<span class="pr-wine-name">' +
      esc(w.name) +
      '</span><span class="pr-wine-country">' +
      esc(w.country + (w.other ? " · " + w.other : "")) +
      "</span>"
    );
  }

  function route() {
    const q = new URLSearchParams(window.location.search);
    const sec = q.get("sec");
    const mode = q.get("mode") === "practice" ? "practice" : "study";
    if (sec === "oral" || sec === "service") return { sec: sec, mode: mode, count: q.get("count"), view: q.get("view"), mod: q.get("mod"), kind: q.get("kind") === "free" ? "free" : "pick" };
    return { sec: null, mode: "hub" };
  }

  function setHeader(title, lead) {
    const h = document.getElementById("app-title");
    const p = document.getElementById("app-lead");
    if (h) h.textContent = title;
    if (p) p.textContent = lead;
  }

  function toolbar(r) {
    const bits = ['<a class="quiz-btn" href="' + href({}) + '">' + esc(t("back")) + "</a>"];
    bits.push(
      '<div class="mode-tabs"><a href="' +
        href({ sec: r.sec, mode: "study" }) +
        '"' +
        (r.mode === "study" ? ' aria-current="true"' : "") +
        ">" +
        esc(t("study")) +
        '</a><a href="' +
        href({ sec: r.sec, mode: "practice" }) +
        '"' +
        (r.mode === "practice" ? ' aria-current="true"' : "") +
        ">" +
        esc(t("practice")) +
        "</a></div>"
    );
    return '<div class="app-toolbar">' + bits.join("") + "</div>";
  }

  // ---------- hub ----------

  function renderHub(root) {
    setHeader(t("title"), t("lead"));
    const rows = [
      { name: t("blind"), body: t("blindBody"), pts: 40, off: true },
      { name: t("oral"), body: t("oralBody"), pts: 20 },
      { name: t("service"), body: t("serviceBody"), pts: 40 }
    ]
      .map(function (r) {
        return (
          '<li class="pr-format-row' +
          (r.off ? " is-off" : "") +
          '"><span class="pr-format-pts">' +
          esc(t("pts", { n: r.pts })) +
          '</span><span class="pr-format-copy"><strong>' +
          esc(r.name) +
          "</strong>" +
          (r.off ? ' <span class="pr-badge is-muted">' + esc(t("notStudied")) + "</span>" : "") +
          "<span>" +
          esc(r.body) +
          "</span></span></li>"
        );
      })
      .join("");

    function card(sec, kicker, title, meta) {
      return (
        '<article class="hub-card"><a class="hub-card-link" href="' +
        href({ sec: sec, mode: "study" }) +
        '"><span class="hub-kicker">' +
        esc(kicker) +
        '</span><span class="hub-title">' +
        esc(title) +
        '</span><span class="hub-meta">' +
        esc(meta) +
        '</span></a><div class="quiz-actions"><a class="quiz-btn primary" href="' +
        href({ sec: sec, mode: "study" }) +
        '">' +
        esc(t("study")) +
        '</a><a class="quiz-btn" href="' +
        href({ sec: sec, mode: "practice" }) +
        '">' +
        esc(t("practice")) +
        "</a></div></article>"
      );
    }

    root.innerHTML =
      '<section class="explain-card pr-format"><h2>' +
      esc(t("formatTitle")) +
      '</h2><ul class="pr-format-list">' +
      rows +
      '</ul><p class="pr-muted">' +
      esc(t("timeNote")) +
      "</p></section>" +
      '<div class="hub-grid">' +
      card("oral", t("pts", { n: 20 }), t("oral"), t("oralCount")) +
      card("service", t("pts", { n: 40 }), t("service"), t("serviceCount")) +
      "</div>";
  }

  // ---------- oral ----------

  // ---------- oral: module study (SOMMELIER_ORAL_STUDY) ----------

  const STUDY = window.SOMMELIER_ORAL_STUDY || { modules: [], q: {}, order: [] };
  // Optional ChatGPT-reviewer images with source credits; each falls back to the Commons photo.
  const GPT = window.SOMMELIER_ORAL_GPT || { q: {}, cards: {}, photos11: [] };
  function withGpt(gpt, fallback) {
    return [gpt].concat(fallback || []).filter(Boolean);
  }

  // The language you're reading in leads; the other one follows in parentheses.
  function pri(o) {
    return L() === "kr" ? o.kr : o.en;
  }
  function sec(o) {
    return L() === "kr" ? o.en : o.kr;
  }
  function pair(o, cls) {
    const second = sec(o);
    return (
      '<span class="pr-pri' + (cls ? " " + cls : "") + '">' + esc(pri(o)) + "</span>" +
      (second && second !== pri(o) ? '<span class="pr-sec">(' + esc(second) + ")</span>" : "")
    );
  }

  function moduleOf(n) {
    return STUDY.modules.find(function (m) {
      return m.qs.indexOf(n) !== -1;
    });
  }

  function oralItem(n) {
    return DATA.oral.find(function (o) {
      return o.n === n;
    });
  }

  const TRAINING_SVG = {
    "double-guyot": '<line x1="10" y1="44" x2="110" y2="44" class="w"/><line x1="10" y1="30" x2="110" y2="30" class="w"/><line x1="60" y1="72" x2="60" y2="44" class="t"/><path d="M60 44 H18 M60 44 H102" class="c"/><path d="M26 44v-16M36 44v-18M46 44v-16M74 44v-16M84 44v-18M94 44v-16" class="s"/>',
    "single-guyot": '<line x1="10" y1="44" x2="110" y2="44" class="w"/><line x1="10" y1="30" x2="110" y2="30" class="w"/><line x1="40" y1="72" x2="40" y2="44" class="t"/><path d="M40 44 H100" class="c"/><path d="M52 44v-16M64 44v-18M76 44v-16M88 44v-18" class="s"/>',
    "goblet": '<line x1="60" y1="72" x2="60" y2="50" class="t"/><path d="M60 50 L38 28 M60 50 L50 22 M60 50 L70 22 M60 50 L82 28" class="c"/><path d="M38 28l-6-10M50 22l-3-11M70 22l3-11M82 28l6-10" class="s"/>',
    "all-back": '<line x1="10" y1="60" x2="110" y2="60" class="w"/><line x1="10" y1="48" x2="110" y2="48" class="w"/><line x1="10" y1="38" x2="110" y2="38" class="w"/><line x1="30" y1="72" x2="30" y2="60" class="t"/><path d="M30 60 H98" class="c"/><path d="M38 60v-26M46 60v-28M54 60v-26M62 60v-28M70 60v-26M78 60v-28M86 60v-26M94 60v-28" class="s"/>',
    "fence": '<line x1="10" y1="48" x2="110" y2="48" class="w"/><line x1="10" y1="34" x2="110" y2="34" class="w"/><line x1="10" y1="20" x2="110" y2="20" class="w"/><line x1="60" y1="72" x2="60" y2="48" class="t"/><path d="M60 48 H20 M60 48 H100" class="c"/><path d="M28 48v-32M40 48v-34M52 48v-32M68 48v-32M80 48v-34M92 48v-32" class="s"/>',
    "y-shape": '<line x1="60" y1="72" x2="60" y2="50" class="t"/><path d="M60 50 L30 18 M60 50 L90 18" class="c"/><path d="M38 26 l-8 -8 M46 34 l-8 -8 M82 26 l8 -8 M74 34 l8 -8" class="s"/><line x1="24" y1="18" x2="40" y2="18" class="w"/><line x1="80" y1="18" x2="96" y2="18" class="w"/>',
    "umbrella": '<line x1="10" y1="22" x2="110" y2="22" class="w"/><line x1="14" y1="72" x2="14" y2="22" class="p"/><line x1="106" y1="72" x2="106" y2="22" class="p"/><line x1="60" y1="72" x2="60" y2="22" class="t"/><path d="M60 22 H22 M60 22 H98" class="c"/><path d="M28 22q-4 12 -8 18M42 22q-4 12 -8 18M78 22q4 12 8 18M92 22q4 12 8 18" class="s"/>'
  };

  function stepPhotos(photos, qn) {
    if (qn === 11 && GPT.photos11 && GPT.photos11.length) {
      const fallback = { 1: photos[0] && photos[0].file, 2: photos[1] && photos[1].file };
      return GPT.photos11.map(function (g, i) {
        return { srcs: withGpt(g, fallback[i]), caption: pri(g) };
      });
    }
    return photos.map(function (ph) {
      return { srcs: [ph.file], caption: pri(ph) };
    });
  }

  function vizHtml(v, qn) {
    if (!v) return "";
    const items = v.items || [];
    if (v.type === "pyramid") {
      return '<div class="pr-pyramid">' + items.map(function (it, i) {
        const w = 58 + (42 * i) / Math.max(1, items.length - 1);
        return '<div class="pr-tier" style="width:' + w.toFixed(0) + '%;--tier:' + (items.length - i) + '">' + pair(it) + "</div>";
      }).join("") + "</div>";
    }
    if (v.type === "steps") {
      return '<ol class="pr-steps-flow">' + items.map(function (it, i) {
        return '<li class="' + (it.key ? "is-key" : "") + '"><span class="pr-step-n">' + (i + 1) + '</span><span class="pr-step-icon" aria-hidden="true">' + it.icon + "</span>" + pair(it) + "</li>";
      }).join("") + "</ol>" + (v.photos ? '<div class="pr-step-photos">' + stepPhotos(v.photos, qn).map(function (ph) {
        return '<div class="pr-photos is-single" data-pr-photos="1">' + figureHtml(ph.srcs, ph.caption) + "</div>";
      }).join("") + "</div>" : "");
    }
    if (v.type === "ladder") {
      return '<ol class="pr-ladder">' + items.map(function (it, i) {
        return '<li><span class="pr-rung">' + (i + 1) + '</span><span class="pr-ladder-copy">' + pair(it, "pr-strong") + (it.note ? '<span class="pr-ladder-note">' + esc(pri(it.note)) + "</span>" : "") + "</span></li>";
      }).join("") + "</ol>";
    }
    if (v.type === "puttonyos") {
      return '<div class="pr-putt"><div class="pr-putt-row">' + items.map(function (it, i) {
        return '<div class="pr-putt-box" style="--lvl:' + (i + 1) + '"><span class="pr-putt-n">' + esc(it.en) + '</span><span class="pr-sec">' + esc(it.kr) + "</span></div>";
      }).join("") + '</div><div class="pr-putt-arrow" aria-hidden="true">↓</div><div class="pr-putt-top">' + pair(v.top, "pr-strong") + "</div></div>";
    }
    if (v.type === "grid") {
      return '<ol class="pr-chipgrid' + (v.ordered ? " is-ordered" : "") + '">' + items.map(function (it) {
        return "<li>" + pair(it) + "</li>";
      }).join("") + "</ol>";
    }
    if (v.type === "table") {
      return '<div class="pr-table-wrap"><table class="pr-table pr-table-study"><thead><tr>' + v.head.map(function (h) {
        return "<th>" + pair(h) + "</th>";
      }).join("") + "</tr></thead><tbody>" + v.rows.map(function (row) {
        return "<tr>" + row.map(function (c) { return "<td>" + pair(c) + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>";
    }
    if (v.type === "cards" || v.type === "soils" || v.type === "training") {
      return '<div class="pr-cards">' + items.map(function (it, i) {
        const gpt = GPT.cards[qn + "-" + i];
        let media = "";
        if (v.type === "cards") media = '<div class="pr-photos is-single" data-pr-photos="1">' + figureHtml(withGpt(gpt, it.photo), pri(it)) + "</div>";
        let drawing = "";
        if (v.type === "soils") drawing = '<div class="pr-soil is-' + it.soil + '" aria-hidden="true"></div>';
        if (v.type === "training") drawing = '<svg class="pr-train" viewBox="0 0 120 80" aria-hidden="true"><line x1="4" y1="72" x2="116" y2="72" class="g"/>' + TRAINING_SVG[it.shape] + "</svg>";
        // Soils and training: show the sourced photo when it loads, the drawing when it doesn't.
        if (drawing) media = gpt ? '<div class="pr-media"><div class="pr-photos is-single" data-pr-photos="1">' + figureHtml([gpt], pri(it)) + "</div>" + drawing + "</div>" : drawing;
        return '<div class="pr-card">' + media + '<div class="pr-card-copy">' + pair(it, "pr-strong") + (it.sub ? '<span class="pr-card-sub">' + esc(pri(it.sub)) + "</span>" + (sec(it.sub) ? '<span class="pr-sec">(' + esc(sec(it.sub)) + ")</span>" : "") : "") + "</div></div>";
      }).join("") + "</div>";
    }
    const tag = v.ordered ? "ol" : "ul";
    return "<" + tag + ' class="pr-blist">' + items.map(function (it) {
      return "<li>" + pair(it) + "</li>";
    }).join("") + "</" + tag + ">";
  }

  // Full study body for one oral question: diagram/answer, tip, notes, original answer key.
  function oralAnswerHtml(item) {
    const st = STUDY.q[item.n];
    let html = "";
    if (st) {
      const qSrcs = withGpt(GPT.q[item.n], st.photo);
      html += '<div class="pr-qbody' + (qSrcs.length ? " has-photo" : "") + '"><div class="pr-qmain">' + vizHtml(st.viz, item.n) + "</div>" +
        (qSrcs.length ? '<div class="pr-photos is-single pr-qphoto" data-pr-photos="1">' + figureHtml(qSrcs, "Q" + item.n) + "</div>" : "") + "</div>";
      if (st.tip) html += '<p class="pr-tip"><strong>' + esc(t("tipLabel")) + "</strong> " + esc(pri(st.tip)) + "</p>";
    }
    if (item.note) {
      html += '<p class="pr-note"><strong>' + esc(t("noteLabel")) + ":</strong> " + esc(L() === "kr" ? item.note.kr : item.note.en) + "</p>";
    }
    if (st && st.ai) {
      html += '<p class="pr-ai"><strong>' + esc(t("aiLabel")) + ":</strong> " + esc(pri(st.ai)) + "</p>";
    }
    html += '<details class="pr-key"' + (st ? "" : " open") + "><summary>" + esc(t("keyLabel")) + '</summary><ul class="pr-answer">' +
      item.a.map(function (line) { return "<li>" + esc(line) + "</li>"; }).join("") + "</ul>" +
      (L() !== "kr" ? '<p class="pr-gloss">' + esc(item.en.a) + "</p>" : "") + "</details>";
    return html;
  }

  function oralQuestionHtml(item, tag) {
    const q = { en: item.en.q, kr: item.q };
    const mod = moduleOf(item.n);
    return (
      '<span class="quiz-part-tag">Q' + item.n + (mod ? " · " + esc(t("moduleN", { n: mod.id })) : "") + "</span>" +
      "<" + tag + ' class="pr-q">' + esc(pri(q)) + "</" + tag + ">" +
      '<p class="explain-original">(' + esc(sec(q)) + ")</p>"
    );
  }

  function oralCard(item) {
    return '<article class="explain-card pr-qcard">' + oralQuestionHtml(item, "h2") + oralAnswerHtml(item) + "</article>";
  }

  function renderOralStudy(root, r) {
    const modId = Number(r.mod) || 0;
    const mod = STUDY.modules.find(function (m) { return m.id === modId; });
    setHeader(mod ? t("moduleN", { n: mod.id }) + " · " + pri(mod) + " [" + mod.qs.length + "]" : t("oral") + " [30]", mod ? pri(mod.lead) : t("oralStudyLead"));
    const tabs = '<nav class="part-tabs" role="tablist"><a href="' + href({ sec: "oral", mode: "study" }) + '"' + (mod ? "" : ' aria-current="true"') + ">" + esc(t("all")) + " [30]</a>" +
      STUDY.modules.map(function (m) {
        return '<a href="' + href({ sec: "oral", mode: "study", mod: m.id }) + '"' + (m.id === modId ? ' aria-current="true"' : "") + ">" + esc(t("moduleN", { n: m.id })) + " · " + esc(pri(m)) + " [" + m.qs.length + "]</a>";
      }).join("") + "</nav>";
    const orderNote = '<p class="image-note">' + esc(t("studyOrder")) + " " + STUDY.order.map(function (n) { return t("moduleN", { n: n }); }).join(" → ") + "</p>";
    let body;
    if (mod) {
      body = '<div class="explain-list">' + mod.qs.map(function (n) { return oralCard(oralItem(n)); }).join("") + "</div>";
    } else if (STUDY.modules.length) {
      body = STUDY.modules.map(function (m) {
        return '<h2 class="pr-h2">' + esc(t("moduleN", { n: m.id })) + " · " + esc(pri(m)) + '</h2><p class="pr-muted pr-mod-lead">' + esc(pri(m.sub)) + " — " + esc(pri(m.lead)) + '</p><div class="explain-list">' +
          m.qs.map(function (n) { return oralCard(oralItem(n)); }).join("") + "</div>";
      }).join("");
    } else {
      body = '<div class="explain-list">' + DATA.oral.map(oralCard).join("") + "</div>";
    }
    root.innerHTML = toolbar(r) + tabs + orderNote + body;
    mountPhotos(root);
  }

  // count: "2" (like the judge), "all", or "m1".."m4" (one module, shuffled).
  function startOral(count) {
    let deck = shuffle(DATA.oral);
    let queue = deck.slice(0, 2);
    if (count === "all") queue = deck;
    const mm = /^m(\d)$/.exec(count || "");
    if (mm) {
      const mod = STUDY.modules.find(function (m) { return m.id === Number(mm[1]); });
      if (mod) queue = shuffle(mod.qs.map(oralItem));
    }
    state.oral = {
      queue: queue,
      count: count === "all" || mm ? count : "2",
      index: 0,
      revealed: false,
      marks: [],
      finished: false
    };
  }

  function renderOralPractice(root, r) {
    setHeader(t("oral"), t("oralPracticeLead"));
    const want = r.count === "all" || /^m\d$/.test(r.count || "") ? r.count : "2";
    if (!state.oral.queue.length || state.oral.count !== want) startOral(want);
    const s = state.oral;
    const drawBtns =
      '<div class="quiz-actions"><button type="button" class="quiz-btn' +
      (want === "2" ? " primary" : "") +
      '" data-pr="draw2">' +
      esc(t("draw2")) +
      '</button><button type="button" class="quiz-btn' +
      (want === "all" ? " primary" : "") +
      '" data-pr="drawAll">' +
      esc(t("drawAll")) +
      "</button>" +
      STUDY.modules.map(function (m) {
        return '<button type="button" class="quiz-btn' + (want === "m" + m.id ? " primary" : "") + '" data-pr="drawMod" data-mod="' + m.id + '">' + esc(t("moduleN", { n: m.id })) + " · " + m.qs.length + "</button>";
      }).join("") +
      "</div>";

    if (s.finished) {
      const score = s.marks.filter(Boolean).length;
      const missed = s.queue.filter(function (_q, i) {
        return !s.marks[i];
      });
      root.innerHTML =
        toolbar(r) +
        '<section class="quiz-card quiz-result"><p class="hero-badge">' +
        esc(t("done")) +
        '</p><p class="score-num">' +
        score +
        " / " +
        s.queue.length +
        "</p><p>" +
        esc(t("scored", { score: score, total: s.queue.length })) +
        "</p>" +
        drawBtns +
        "</section>" +
        (missed.length
          ? '<h2 class="pr-h2">' +
            esc(t("reviewMissed")) +
            '</h2><div class="explain-list">' +
            missed
              .map(function (item) {
                return '<article class="explain-card">' + oralQuestionHtml(item, "h2") + oralAnswerHtml(item) + "</article>";
              })
              .join("") +
            "</div>"
          : "");
      mountPhotos(root);
      return;
    }

    const item = s.queue[s.index];
    const n = s.index + 1;
    const total = s.queue.length;
    root.innerHTML =
      toolbar(r) +
      '<section class="quiz-card"><div class="quiz-progress"><span>' +
      esc(t("questionOf", { n: n, total: total })) +
      "</span><span>" +
      s.marks.filter(Boolean).length +
      " / " +
      s.marks.length +
      '</span></div><div class="quiz-progress-bar" aria-hidden="true"><span style="width:' +
      (n / total) * 100 +
      '%"></span></div>' +
      oralQuestionHtml(item, "p") +
      (s.revealed
        ? '<div class="pr-reveal">' +
          oralAnswerHtml(item) +
          '</div><div class="quiz-actions"><button type="button" class="quiz-btn pr-miss" data-pr="miss">✗ ' +
          esc(t("missed")) +
          '</button><button type="button" class="quiz-btn primary" data-pr="knew">✓ ' +
          esc(t("knewIt")) +
          "</button></div>"
        : '<div class="quiz-actions"><button type="button" class="quiz-btn primary" data-pr="reveal">' +
          esc(t("reveal")) +
          "</button></div>") +
      '<p class="pr-muted pr-keys">' +
      esc(t("keys")) +
      "</p></section>" +
      drawBtns;
    mountPhotos(root);
  }

  function markOral(ok) {
    const s = state.oral;
    if (!s.revealed || s.finished) return;
    s.marks[s.index] = ok;
    if (s.index >= s.queue.length - 1) s.finished = true;
    else {
      s.index += 1;
      s.revealed = false;
    }
  }

  // ---------- service ----------

  function bankQuestion(id) {
    const bank = window.SOMMELIER_BANK;
    if (!bank) return null;
    return bank.questions.find(function (q) {
      return q.id === id;
    });
  }

  const STRONG = { dish: 3, type: 3, trait: 2 };

  // Strongest 필기 evidence for one wine on this menu: "verified", "supported" or "".
  function wineStatus(menu, wineId) {
    let best = 0;
    (menu.evidence || []).forEach(function (e) {
      if (e.wine === wineId) best = Math.max(best, STRONG[e.level] || 0);
    });
    return best === 3 ? "verified" : best === 2 ? "supported" : "";
  }

  function badge(menu) {
    const status = wineStatus(menu, menu.best);
    if (status === "verified") return '<span class="pr-badge is-verified">✓ ' + esc(t("verified")) + "</span>";
    if (status === "supported") return '<span class="pr-badge is-supported">' + esc(t("supported")) + "</span>";
    return '<span class="pr-badge">' + esc(t("suggested")) + "</span>";
  }

  function evidenceHtml(menu) {
    return (menu.evidence || [])
      .map(function (e) {
        const q = bankQuestion(e.q);
        if (!q) return "";
        let label;
        if (e.level === "related") label = t("relatedBy", { n: q.n });
        else if (e.level === "trait") label = t("supportedBy", { n: q.n });
        else label = t("verifiedBy", { n: q.n });
        if (e.wine && e.wine !== menu.best) label = wineName(e.wine) + " · " + label;
        const fact = e.fact ? (L() === "kr" ? e.fact.kr : e.fact.en) : "";
        // "Which is NOT…" questions: their answer is the odd one out, so show the fact instead.
        const negative = /아닌 것|않은 것|않는 것|잘못/.test(q.q);
        const showAnswer = e.level !== "trait" && !negative;
        return (
          '<div class="pr-ref is-' +
          e.level +
          '"><span class="pr-ref-label">' +
          esc(label) +
          '</span><span class="pr-ref-q">' +
          esc(q.q) +
          "</span>" +
          (showAnswer ? '<span class="pr-ref-a">→ ' + esc(q.choices[q.a]) + "</span>" : "") +
          (fact ? '<span class="pr-ref-fact">' + esc(fact) + "</span>" : "") +
          "</div>"
        );
      })
      .join("");
  }

  // A photo source is a Commons file ("File:…") or a Wikipedia search; lists are tried in order.
  function sources(list) {
    return [].concat(list || []);
  }

  function figureHtml(srcs, caption) {
    return (
      '<figure data-src="' +
      esc(JSON.stringify(sources(srcs))) +
      '"><div class="pr-photo-frame"></div><figcaption><span class="pr-cap">' +
      esc(caption) +
      "</span></figcaption></figure>"
    );
  }

  // One photo with both dish and wine when we have one; otherwise the plated dish + the wine.
  function photosHtml(menu) {
    if (menu.pairPhoto) {
      const cap = L() === "kr" ? menu.pairPhoto.caption.kr : menu.pairPhoto.caption.en;
      return '<div class="pr-photos is-pair" data-pr-photos="1">' + figureHtml(menu.pairPhoto.file, cap) + "</div>";
    }
    const w = wine(menu.best);
    return (
      '<div class="pr-photos" data-pr-photos="1">' +
      figureHtml(menu.photo, groupLabel(DATA.menuGroups, menu.group) + " " + menu.n) +
      '<span class="pr-photo-plus" aria-hidden="true">+</span>' +
      figureHtml(w && (w.photo || w.img), w ? w.label || w.name : "") +
      "</div>"
    );
  }

  // A direct image URL counts only if the image actually loads (ChatGPT links can expire).
  function probe(url) {
    return new Promise(function (resolve) {
      const im = new Image();
      im.referrerPolicy = "no-referrer";
      im.onload = function () { resolve(im.naturalWidth ? url : ""); };
      im.onerror = function () { resolve(""); };
      im.src = url;
      setTimeout(function () { resolve(""); }, 12000);
    });
  }

  function loadSource(src) {
    if (src && typeof src === "object") return probe(src.src);
    if (/^File:/.test(src)) return ctx.commonsFileThumb ? ctx.commonsFileThumb(src) : Promise.resolve("");
    return ctx.wikiThumb ? ctx.wikiThumb(src) : Promise.resolve("");
  }

  function mountPhotos(scope) {
    scope.querySelectorAll("[data-pr-photos]").forEach(function (box) {
      box.removeAttribute("data-pr-photos");
      box.querySelectorAll("figure[data-src]").forEach(function (fig) {
        let list = [];
        try {
          list = JSON.parse(fig.getAttribute("data-src") || "[]");
        } catch (err) {
          list = [];
        }
        let used = "";
        const firstHit = list.reduce(function (chain, src) {
          return chain.then(function (found) {
            if (found) return found;
            return loadSource(src)
              .then(function (url) {
                if (url) used = src;
                return url;
              })
              .catch(function () {
                return "";
              });
          });
        }, Promise.resolve(""));
        firstHit.then(function (url) {
          if (!fig.isConnected) return;
          if (!url) {
            fig.classList.add("is-empty");
            return;
          }
          const img = document.createElement("img");
          img.src = url;
          img.alt = (used && used.credit) || fig.querySelector("figcaption").textContent;
          img.loading = "lazy";
          img.referrerPolicy = "no-referrer";
          let holder = img;
          if (used && typeof used === "object") {
            // ChatGPT-reviewer image: credit the page it came from.
            const credit = document.createElement("span");
            credit.className = "pr-credit";
            credit.textContent = t("sourceLabel") + " " + used.credit;
            fig.querySelector("figcaption").appendChild(credit);
            if (used.link) {
              holder = document.createElement("a");
              holder.href = used.link;
              holder.target = "_blank";
              holder.rel = "noopener noreferrer";
              holder.title = used.credit;
              holder.appendChild(img);
            }
          } else if (/^File:/.test(used)) {
            holder = document.createElement("a");
            holder.href = "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(used.replace(/^File:/, "").replace(/ /g, "_"));
            holder.target = "_blank";
            holder.rel = "noopener noreferrer";
            holder.title = used.replace(/^File:/, "") + " — Wikimedia Commons";
            holder.appendChild(img);
          }
          fig.querySelector(".pr-photo-frame").appendChild(holder);
        });
      });
    });
  }

  function reasonHtml(menu) {
    let html = '<p class="pr-why">' + esc(L() === "kr" ? menu.why.kr : menu.why.en) + "</p>";
    if (L() !== "kr") html += '<p class="pr-why pr-why-kr">' + esc(menu.why.kr) + "</p>";
    return html;
  }

  function menuHeadHtml(menu, tag) {
    return (
      '<span class="quiz-part-tag">' +
      esc(t("menuNo", { cat: groupLabel(DATA.menuGroups, menu.group), n: menu.n })) +
      "</span><" +
      tag +
      ' class="pr-menu-en">' +
      esc(menu.en) +
      "</" +
      tag +
      '><p class="pr-menu-kr">' +
      esc(menu.kr) +
      "</p>"
    );
  }

  function pairingHtml(menu) {
    return (
      photosHtml(menu) +
      '<div class="pr-pair"><div class="pr-pair-main">' +
      badge(menu) +
      wineLine(menu.best) +
      '</div><div class="pr-alts"><span>' +
      esc(t("alsoGood")) +
      ":</span> " +
      menu.alts
        .map(function (id) {
          return esc(wineName(id)) + (wineStatus(menu, id) === "verified" ? " ✓" : "");
        })
        .join(" · ") +
      "</div>" +
      shortPickHtml(menu) +
      '</div><p class="pr-label">' +
      esc(t("tellJudge")) +
      "</p>" +
      reasonHtml(menu) +
      evidenceHtml(menu)
    );
  }

  // ---------- short list: the fewest wines that answer every menu ----------
  // A wine "answers" a menu when it is that menu's best match or one of its "also works" picks.
  // shortList() tries every combination of wines, smallest first, and keeps the covering set whose
  // answers are most often verified by the written exam, then most often the best match.
  const LIST_KEY = "rjca-sommelier-wine-list";
  let shortCache = null;

  function answers(m, id) {
    return m.best === id || m.alts.indexOf(id) !== -1;
  }

  function hasEvidence(m, id, levels) {
    return (m.evidence || []).some(function (e) {
      return e.wine === id && levels.indexOf(e.level) !== -1;
    });
  }

  // The wine from `set` to say for menu m: its best match if listed, else the best-supported alternative.
  function pickFrom(m, set) {
    const options = set.filter(function (id) {
      return answers(m, id);
    });
    const rank = function (id) {
      return [
        id === m.best ? 1 : 0,
        hasEvidence(m, id, ["dish", "type"]) ? 1 : 0,
        hasEvidence(m, id, ["trait"]) ? 1 : 0,
        -m.alts.indexOf(id)
      ];
    };
    options.sort(function (a, b) {
      return compareScores(rank(b), rank(a));
    });
    return options[0];
  }

  function compareScores(a, b) {
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
    return 0;
  }

  function setScore(set, menuPool) {
    let verified = 0;
    let best = 0;
    let supported = 0;
    let altRank = 0;
    (menuPool || DATA.menus).forEach(function (m) {
      const id = pickFrom(m, set);
      if (id === m.best) best++;
      else altRank += m.alts.indexOf(id) + 1;
      if (hasEvidence(m, id, ["dish", "type"])) verified++;
      else if (hasEvidence(m, id, ["trait"])) supported++;
    });
    return [verified, best, supported, -altRank];
  }

  function shortList() {
    if (!shortCache) shortCache = buildList(DATA.wines, DATA.menus, "short");
    return shortCache;
  }

  // Red only, for every menu: the fewest reds for the menus a red already answers, then the red
  // pick and comment from the data (shortList.red.why) for fish, foie gras and desserts.
  let redCache = null;
  function redList() {
    if (redCache) return redCache;
    const reds = DATA.wines.filter(function (w) {
      return w.group === "red";
    });
    const answerable = DATA.menus.filter(function (m) {
      return reds.some(function (w) {
        return answers(m, w.id);
      });
    });
    const base = buildList(reds, answerable, "red");
    const picks = Object.assign({}, base.picks);
    const wines = base.wines.slice();
    const extra = (DATA.shortList && DATA.shortList.red && DATA.shortList.red.why) || {};
    DATA.menus.forEach(function (m) {
      if (picks[m.id] || !extra[m.id]) return;
      picks[m.id] = extra[m.id].wine;
      if (wines.indexOf(extra[m.id].wine) === -1) wines.push(extra[m.id].wine);
    });
    redCache = {
      kind: "red",
      wines: wines,
      picks: picks,
      menus: DATA.menus.filter(function (m) {
        return picks[m.id];
      })
    };
    return redCache;
  }

  // The list the page is showing: red only, or the short list (also used under "Full list").
  function activeList() {
    return listMode() === "red" ? redList() : shortList();
  }

  function buildList(pool, menuPool, kind) {
    const ids = pool.map(function (w) {
      return w.id;
    });
    let found = null;
    let foundScore = null;
    const set = [];
    const covers = function () {
      return menuPool.every(function (m) {
        return set.some(function (id) {
          return answers(m, id);
        });
      });
    };
    const walk = function (start, k) {
      if (set.length === k) {
        if (!covers()) return;
        const score = setScore(set, menuPool);
        if (!found || compareScores(score, foundScore) > 0) {
          found = set.slice();
          foundScore = score;
        }
        return;
      }
      for (let i = start; i <= ids.length - (k - set.length); i++) {
        set.push(ids[i]);
        walk(i + 1, k);
        set.pop();
      }
    };
    for (let k = 1; k <= ids.length && !found; k++) walk(0, k);
    const picks = {};
    menuPool.forEach(function (m) {
      picks[m.id] = pickFrom(m, found);
    });
    return { kind: kind, wines: found, picks: picks, menus: menuPool };
  }

  function inShort(id) {
    return activeList().wines.indexOf(id) !== -1;
  }

  // "6-wine list" or "Red list", for labels.
  function listName() {
    const sl = activeList();
    return sl.kind === "red" ? t("redName") : t("shortPick", { n: sl.wines.length });
  }

  function listMode() {
    try {
      const v = localStorage.getItem(LIST_KEY);
      return v === "full" || v === "red" ? v : "short";
    } catch (err) {
      return memListMode || "short";
    }
  }
  let memListMode = null;

  function setListMode(mode) {
    memListMode = mode;
    try {
      localStorage.setItem(LIST_KEY, mode);
    } catch (err) {
      /* private window: lasts until reload */
    }
  }

  function menuTag(m) {
    return t("menuNo", { cat: groupLabel(DATA.menuGroups, m.group), n: m.n });
  }

  // What to tell the judge for menu m when answering with wine id.
  function reasonFor(m, id) {
    const red = redOverride(m, id, "why");
    if (red) return L() === "kr" ? red.kr : red.en;
    if (id === m.best) return L() === "kr" ? m.why.kr : m.why.en;
    const r = altWhy(m, id);
    return r ? (L() === "kr" ? r.kr : r.en) : "";
  }

  // In Red only, the red comment / link for menu m when it names wine id (it wins over the book's
  // reason too, so the red comments stay free of "low tannin").
  function redOverride(m, id, kind) {
    if (activeList().kind !== "red") return null;
    const r = DATA.shortList && DATA.shortList.red && DATA.shortList.red[kind][m.id];
    return r && r.wine === id ? r : null;
  }

  // The short list's "also works" reason for menu m.
  function altWhy(m, id) {
    return DATA.shortList && DATA.shortList.why[m.id];
  }

  // "Wine trait ↔ dish trait" memory hook; Korean underneath unless the page is already Korean.
  function linkHtml(m, id) {
    const link = redOverride(m, id, "link") || (DATA.shortList && DATA.shortList.link && DATA.shortList.link[m.id]);
    if (!link || link.wine !== id) return "";
    const line = function (pair, cls) {
      return (
        '<span class="pr-link' +
        cls +
        '"><span class="pr-link-wine">' +
        esc(pair[0]) +
        '</span><span class="pr-link-arrow" aria-hidden="true">↔</span><span class="pr-link-dish">' +
        esc(pair[1]) +
        "</span></span>"
      );
    };
    if (L() === "kr") return line(link.kr, "");
    return line(link.en, "") + line(link.kr, " pr-link-kr");
  }

  // "Which wine for which menu", grouped by wine: one rule to remember per wine, each menu on click.
  function compactMenus(menus, id) {
    const parts = [];
    menus.forEach(function (m) {
      const cat = groupLabel(DATA.menuGroups, m.group);
      const last = parts[parts.length - 1];
      const n = m.n + (m.best === id ? "★" : "");
      if (last && last.cat === cat) last.ns.push(n);
      else parts.push({ cat: cat, ns: [n] });
    });
    return parts
      .map(function (p) {
        return p.cat + " " + p.ns.join(" · ");
      })
      .join("  /  ");
  }

  // Short-list wines with the menus each one answers, in study order.
  function shortGroups() {
    const sl = activeList();
    return sl.wines
      .map(function (id) {
        return {
          id: id,
          menus: DATA.menus.filter(function (m) {
            return sl.picks[m.id] === id;
          })
        };
      })
      .map(function (g) {
        g.savory = g.menus.some(function (m) {
          return m.group !== "dessert";
        });
        g.stars = g.menus.filter(function (m) {
          return m.best === g.id;
        }).length;
        return g;
      })
      // The study order from the data (red meat → in-between → rich white → herby → light sweet →
      // very sweet); any other wine falls back to most menus first.
      .sort(function (a, b) {
        const order = (DATA.shortList && DATA.shortList.order) || [];
        const ia = order.indexOf(a.id);
        const ib = order.indexOf(b.id);
        if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
        return b.menus.length - a.menus.length || b.savory - a.savory || b.stars - a.stars;
      });
  }

  function wineType(id) {
    return groupLabel(DATA.wineGroups, wine(id).group);
  }

  // English line with the Korean underneath (Korean only on the Korean page).
  function biHtml(en, kr, cls) {
    if (L() === "kr") return '<p class="' + cls + '">' + esc(kr || en) + "</p>";
    return '<p class="' + cls + '">' + esc(en) + "</p>" + (kr ? '<p class="' + cls + ' pr-kr-line">' + esc(kr) + "</p>" : "");
  }

  // ① the one-line rule for a short-list wine.
  function ruleHtml(id) {
    const red = activeList().kind === "red" && DATA.shortList.red && DATA.shortList.red.rule[id];
    const rule = red || (DATA.shortList && DATA.shortList.rule && DATA.shortList.rule[id]);
    return rule ? biHtml(rule.en, rule.kr, "pr-rule-line") : "";
  }

  // ② why the menus split this way, as bullets.
  function explainHtml(id) {
    let list = (DATA.shortList && DATA.shortList.explain && DATA.shortList.explain[id]) || [];
    if (activeList().kind === "red" && DATA.shortList.red && DATA.shortList.red.explain[id]) list = DATA.shortList.red.explain[id];
    if (!list.length) return "";
    return (
      '<ul class="pr-explain">' +
      list
        .map(function (b) {
          return "<li>" + biHtml(b.en, b.kr, "pr-explain-line") + "</li>";
        })
        .join("") +
      "</ul>"
    );
  }

  // ③ the full sentence to say for menu m with wine id.
  function reasonKr(m, id) {
    const red = redOverride(m, id, "why");
    if (red) return red.kr;
    if (id === m.best) return m.why.kr;
    const r = altWhy(m, id);
    return r ? r.kr : "";
  }

  function judgeHtml(m, id) {
    if (L() === "kr") return '<p class="pr-why">' + esc(reasonFor(m, id)) + "</p>";
    const kr = reasonKr(m, id);
    return '<p class="pr-why">' + esc(reasonFor(m, id)) + "</p>" + (kr ? '<p class="pr-why pr-why-kr">' + esc(kr) + "</p>" : "");
  }

  // Practice feedback: the wine, its rule, this menu's traits and the sentence to say.
  function ruleBlockHtml(menu, id) {
    const tpl = templateFor(menu);
    if (tpl && tpl.wine === id) {
      return (
        '<div class="pr-rule-block"><p class="pr-rule-wine"><strong>' +
        esc(wineName(id)) +
        '</strong> <span class="pr-group-type">(' +
        esc(wineType(id)) +
        ")</span> · " +
        esc(L() === "kr" ? tpl.label.kr : tpl.label.en) +
        '</p><p class="pr-label">' +
        esc(t("lblTemplate")) +
        "</p>" +
        templateSayHtml(tpl) +
        '<p class="pr-label">' +
        esc(t("lblWhy")) +
        "</p>" +
        bulletsHtml(tpl.why) +
        '<p class="pr-label">' +
        esc(t("thisMenu")) +
        '</p><div class="pr-group-link">' +
        linkHtml(menu, id) +
        '</div><p class="pr-label">' +
        esc(t("lblSay")) +
        "</p>" +
        judgeHtml(menu, id) +
        "</div>"
      );
    }
    return (
      '<div class="pr-rule-block"><p class="pr-rule-wine"><strong>' +
      esc(wineName(id)) +
      '</strong> <span class="pr-group-type">(' +
      esc(wineType(id)) +
      ")</span>" +
      (id === menu.best ? ' <span class="pr-star">★ ' + esc(t("sameAsBest")) + "</span>" : "") +
      '</p><p class="pr-label">' +
      esc(t("lblRule")) +
      "</p>" +
      ruleHtml(id) +
      '<p class="pr-label">' +
      esc(t("lblWhy")) +
      "</p>" +
      explainHtml(id) +
      '<p class="pr-label">' +
      esc(t("thisMenu")) +
      '</p><div class="pr-group-link">' +
      linkHtml(menu, id) +
      '</div><p class="pr-label">' +
      esc(t("lblSay")) +
      "</p>" +
      judgeHtml(menu, id) +
      "</div>"
    );
  }

  function listToggleHtml(noFull) {
    const mode = listMode();
    const btn = function (action, on, label) {
      return '<button type="button" data-pr="' + action + '" aria-pressed="' + on + '">' + esc(label) + "</button>";
    };
    return (
      '<div class="pr-list-toggle" role="group">' +
      btn("listShort", mode === "short" || (!!noFull && mode === "full"), t("shortTab", { n: shortList().wines.length })) +
      btn("listRed", mode === "red", t("redTab", { n: redList().wines.length })) +
      (noFull ? "" : btn("listFull", mode === "full", t("fullTab", { n: DATA.wines.length }))) +
      "</div>"
    );
  }

  // Red only: the 4 templates (beef / veal + poultry / fish / dessert), one sentence per group.
  function redTemplates() {
    return (activeList().kind === "red" && DATA.shortList.red && DATA.shortList.red.templates) || null;
  }

  function templateFor(menu) {
    const list = redTemplates();
    if (!list) return null;
    for (let i = 0; i < list.length; i++) if (list[i].menus.indexOf(menu.id) !== -1) return list[i];
    return null;
  }

  function templateSayHtml(tpl) {
    return biHtml(tpl.say.en, tpl.say.kr, "pr-rule-line");
  }

  function bulletsHtml(list) {
    return (
      '<ul class="pr-explain">' +
      list
        .map(function (b) {
          return "<li>" + biHtml(b.en, b.kr, "pr-explain-line") + "</li>";
        })
        .join("") +
      "</ul>"
    );
  }

  function templateGroupsHtml(list) {
    const sl = activeList();
    return (
      '<div class="pr-groups-head"><h3 class="pr-h3">' +
      esc(t("whichWine")) +
      '</h3><button type="button" class="pr-linkbtn" data-pr="groupsToggle">' +
      esc(t("expandAll")) +
      "</button></div>" +
      '<p class="pr-muted pr-list-hint">' +
      esc(t("templatesHint", { n: list.length })) +
      "</p>" +
      '<div class="pr-groups">' +
      list
        .map(function (tpl) {
          const menus = tpl.menus
            .map(function (id) {
              return DATA.menus.find(function (m) {
                return m.id === id;
              });
            })
            .filter(Boolean);
          const items = menus
            .map(function (m) {
              const id = sl.picks[m.id] || tpl.wine;
              return (
                '<li class="pr-group-item"><span class="pr-cheat-tag">' +
                esc(menuTag(m)) +
                (m.best === id ? ' <span class="pr-star">★</span>' : "") +
                '</span><span class="pr-cheat-dish">' +
                esc(L() === "kr" ? m.kr : m.en) +
                "</span>" +
                (L() !== "kr" ? '<span class="pr-cheat-dish pr-cheat-kr">' + esc(m.kr) + "</span>" : "") +
                '<div class="pr-group-link">' +
                linkHtml(m, id) +
                "</div>" +
                judgeHtml(m, id) +
                "</li>"
              );
            })
            .join("");
          return (
            '<details class="pr-group"><summary><span class="pr-group-top"><span class="pr-group-wine"><strong>' +
            esc(L() === "kr" ? tpl.label.kr : tpl.label.en) +
            "</strong> → " +
            esc(wineName(tpl.wine)) +
            ' <span class="pr-group-type">(' +
            esc(wineType(tpl.wine)) +
            ')</span></span><span class="pr-group-count">' +
            esc(t("menusN", { n: menus.length })) +
            '</span></span><span class="pr-group-menus">' +
            esc(compactMenus(menus, tpl.wine)) +
            '</span><span class="pr-group-rule"><span class="pr-step">' +
            esc(t("lblTemplate")) +
            "</span>" +
            templateSayHtml(tpl) +
            '</span><span class="pr-group-more">' +
            esc(t("showEach")) +
            "</span></summary>" +
            '<div class="pr-group-body"><p class="pr-step">' +
            esc(t("lblWhy")) +
            "</p>" +
            bulletsHtml(tpl.why) +
            '<p class="pr-step">' +
            esc(t("lblSay")) +
            '</p></div><ul class="pr-group-list">' +
            items +
            '</ul><button type="button" class="pr-wine-peek pr-group-card" data-wine-peek="' +
            tpl.wine +
            '" aria-describedby="pr-peek">' +
            esc(t("openCard", { w: wineName(tpl.wine) })) +
            "</button></details>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function groupsHtml() {
    const templates = redTemplates();
    if (templates) return templateGroupsHtml(templates);
    const groups = shortGroups();
    return (
      '<div class="pr-groups-head"><h3 class="pr-h3">' +
      esc(t("whichWine")) +
      '</h3><button type="button" class="pr-linkbtn" data-pr="groupsToggle">' +
      esc(t("expandAll")) +
      "</button></div>" +
      '<div class="pr-groups">' +
      groups
        .map(function (g) {
          const items = g.menus
            .map(function (m) {
              return (
                '<li class="pr-group-item"><span class="pr-cheat-tag">' +
                esc(menuTag(m)) +
                (m.best === g.id ? ' <span class="pr-star">★</span>' : "") +
                '</span><span class="pr-cheat-dish">' +
                esc(L() === "kr" ? m.kr : m.en) +
                "</span>" +
                (L() !== "kr" ? '<span class="pr-cheat-dish pr-cheat-kr">' + esc(m.kr) + "</span>" : "") +
                '<div class="pr-group-link">' +
                linkHtml(m, g.id) +
                "</div>" +
                judgeHtml(m, g.id) +
                "</li>"
              );
            })
            .join("");
          return (
            '<details class="pr-group"><summary><span class="pr-group-top"><span class="pr-group-wine"><strong>' +
            esc(wineName(g.id)) +
            '</strong> <span class="pr-group-type">(' +
            esc(groupLabel(DATA.wineGroups, wine(g.id).group)) +
            ')</span></span><span class="pr-group-count">' +
            esc(t("menusN", { n: g.menus.length })) +
            '</span></span><span class="pr-group-menus">' +
            esc(compactMenus(g.menus, g.id)) +
            '</span><span class="pr-group-rule"><span class="pr-step">' +
            esc(t("lblRule")) +
            "</span>" +
            ruleHtml(g.id) +
            '</span><span class="pr-group-more">' +
            esc(t("showEach")) +
            "</span></summary>" +
            '<div class="pr-group-body"><p class="pr-step">' +
            esc(t("lblWhy")) +
            "</p>" +
            explainHtml(g.id) +
            '<p class="pr-step">' +
            esc(t("lblSay")) +
            '</p></div><ul class="pr-group-list">' +
            items +
            '</ul><button type="button" class="pr-wine-peek pr-group-card" data-wine-peek="' +
            g.id +
            '" aria-describedby="pr-peek">' +
            esc(t("openCard", { w: wineName(g.id) })) +
            "</button></details>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function shortPickHtml(menu) {
    const sl = activeList();
    const id = sl.picks[menu.id];
    if (!id) return "";
    const same = id === menu.best;
    return (
      '<div class="pr-shortpick"><span class="pr-shortpick-label">' +
      esc(listName()) +
      ":</span> <strong>" +
      esc(wineName(id)) +
      "</strong> " +
      (same
        ? '<span class="pr-star">★ ' + esc(t("sameAsBest")) + "</span>"
        : '<span class="pr-muted">(' + esc(answers(menu, id) ? t("altPick") : t("redComment")) + ")</span>") +
      (same && !redOverride(menu, id, "why") ? "" : '<p class="pr-shortpick-why">' + esc(reasonFor(menu, id)) + "</p>") +
      "</div>"
    );
  }

  function wineTableHtml() {
    const sl = activeList();
    const mode = listMode();
    const short = mode !== "full";
    const rows = short
      ? DATA.wines.filter(function (w) {
          return inShort(w.id);
        })
      : DATA.wines;
    const sayFor = function (id) {
      return DATA.menus
        .filter(function (m) {
          return sl.picks[m.id] === id;
        })
        .map(function (m) {
          return '<span class="pr-chip' + (m.best === id ? " is-best" : "") + '">' + (m.best === id ? "★ " : "") + esc(menuTag(m)) + "</span>";
        })
        .join("");
    };
    const toggle = listToggleHtml();
    const table =
      '<div class="pr-table-wrap"><table class="pr-table' +
      (short ? " is-short" : "") +
      '"><thead><tr><th>' +
      esc(t("item")) +
      "</th><th>" +
      esc(t("wine")) +
      "</th><th>" +
      esc(t("country")) +
      "</th>" +
      (short ? "<th>" + esc(t("sayFor")) + "</th>" : "") +
      "</tr></thead><tbody>" +
      rows
        .map(function (w) {
          return (
            "<tr><td>" +
            esc(groupLabel(DATA.wineGroups, w.group)) +
            '</td><td><button type="button" class="pr-wine-peek" data-wine-peek="' +
            w.id +
            '" aria-describedby="pr-peek">' +
            esc(w.name) +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/></svg>' +
            "</button>" +
            (!short && sl.wines.indexOf(w.id) !== -1 ? ' <span class="pr-in-short" title="' + esc(t("inShortTitle", { n: sl.wines.length })) + '">●</span>' : "") +
            "</td><td>" +
            esc(w.country + (w.other ? " (" + w.other + ")" : "")) +
            "</td>" +
            (short ? '<td class="pr-chips">' + sayFor(w.id) + "</td>" : "") +
            "</tr>"
          );
        })
        .join("") +
      "</tbody></table></div>";
    const cheat = short ? groupsHtml() : "";
    return (
      '<div class="pr-wine-list">' +
      toggle +
      '<p class="pr-muted pr-list-hint">' +
      esc(mode === "red" ? t("redHint", { n: sl.wines.length, m: sl.menus.length, all: DATA.menus.length }) : short ? t("shortHint", { n: sl.wines.length, m: DATA.menus.length }) : t("fullHint", { n: sl.wines.length })) +
      "</p>" +
      table +
      cheat +
      "</div>"
    );
  }

  // ---------- wine card: which menus it goes with, and why ----------
  function winePanelHtml(id) {
    const w = wine(id);
    const sl = activeList();
    const listed = inShort(id);
    const dish = function (m) {
      return (
        '<span class="quiz-part-tag">' +
        esc(menuTag(m)) +
        '</span><p class="pr-menu-en">' +
        esc(L() === "kr" ? m.kr : m.en) +
        "</p>" +
        (L() !== "kr" ? '<p class="pr-menu-kr">' + esc(m.kr) + "</p>" : "")
      );
    };
    const item = function (m, withReason) {
      const isBest = m.best === id;
      return (
        '<li class="pr-wp-item' +
        (isBest ? "" : " is-alt") +
        '">' +
        dish(m) +
        (isBest ? badge(m) : "") +
        (withReason ? judgeHtml(m, id) : "") +
        (!isBest ? '<p class="pr-wp-best">' + esc(t("bestThere", { w: wineName(m.best) })) + "</p>" : "") +
        (!listed && sl.picks[m.id] ? '<p class="pr-wp-best">' + esc(t("sayInstead", { n: sl.wines.length, w: wineName(sl.picks[m.id]) })) + "</p>" : "") +
        "</li>"
      );
    };
    const section = function (title, menus, withReason, empty) {
      return (
        '<h3 class="pr-wp-h">' +
        esc(title) +
        " [" +
        menus.length +
        ']</h3><ul class="pr-wp-list">' +
        (menus.length
          ? menus
              .map(function (m) {
                return item(m, withReason);
              })
              .join("")
          : '<li class="pr-muted">' + esc(empty) + "</li>") +
        "</ul>"
      );
    };
    const best = DATA.menus.filter(function (m) {
      return m.best === id;
    });
    const also = DATA.menus.filter(function (m) {
      return m.alts.indexOf(id) !== -1;
    });
    let body;
    if (listed) {
      const say = DATA.menus.filter(function (m) {
        return sl.picks[m.id] === id;
      });
      const rest = also.filter(function (m) {
        return sl.picks[m.id] !== id;
      });
      body =
        '<h3 class="pr-wp-h">' +
        esc(t("lblRule")) +
        "</h3>" +
        ruleHtml(id) +
        '<h3 class="pr-wp-h">' +
        esc(t("lblWhy")) +
        "</h3>" +
        explainHtml(id) +
        section(t("lblSay") + " · " + t("shortSay", { n: sl.wines.length }), say, true, "") +
        (rest.length ? section(t("notNeeded"), rest, false, "") : "");
    } else {
      body = section("★ " + t("bestFor"), best, true, t("noBest")) + section(t("alsoFor"), also, false, t("noAlso"));
    }
    return (
      '<div class="pr-wp">' +
      '<div class="pr-wp-head"><div class="pr-wp-bottle"><figure><div class="pr-photo-frame is-loading" data-wp-bottle></div><figcaption><span class="pr-cap">' +
      esc(w.label || w.name) +
      '</span><span class="pr-credit">' +
      esc(t("bottleNote")) +
      '</span></figcaption></figure></div><div class="pr-wp-title"><span class="quiz-part-tag">' +
      esc(groupLabel(DATA.wineGroups, w.group)) +
      '</span><h2 class="pr-wp-name">' +
      esc(w.name) +
      '</h2><p class="pr-muted">' +
      esc(w.country + (w.other ? " · " + w.other : "")) +
      '</p><p class="pr-wp-tally">' +
      esc(t("wpTally", { b: best.length, a: also.length })) +
      '</p><p class="pr-wp-status' +
      (listed ? " is-in" : "") +
      '">' +
      esc(listed ? t("inShortTitle", { n: sl.wines.length }) : t("notInShort", { n: sl.wines.length })) +
      "</p></div></div>" +
      body +
      "</div>"
    );
  }

  function openWinePanel(id) {
    const w = wine(id);
    if (!w || !window.RJCA_LIGHTBOX || !window.RJCA_LIGHTBOX.openPanel) return;
    const panel = window.RJCA_LIGHTBOX.openPanel(winePanelHtml(id), w.name);
    const frame = panel.querySelector("[data-wp-bottle]");
    const pending = peekCache[w.id] || (peekCache[w.id] = loadSource(w.photo || w.img).catch(function () {
      return "";
    }));
    pending.then(function (url) {
      if (!frame.isConnected) return;
      frame.classList.remove("is-loading");
      if (!url) return;
      const a = document.createElement("a");
      if (/^File:/.test(w.photo || "")) {
        a.href = "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(w.photo.replace(/^File:/, "").replace(/ /g, "_"));
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      const img = document.createElement("img");
      img.src = url;
      img.alt = w.label || w.name;
      img.referrerPolicy = "no-referrer";
      a.appendChild(img);
      frame.appendChild(a);
    });
  }

  function stepsHtml() {
    const marks = "①②③④⑤⑥⑦⑧⑨⑩";
    return (
      '<ol class="pr-steps">' +
      DATA.steps
        .map(function (s, i) {
          return (
            '<li><span class="pr-step-no">' +
            marks[i] +
            '</span><span class="pr-step-copy"><span class="pr-step-kr">' +
            esc(s.kr) +
            "</span>" +
            (L() !== "kr" ? '<span class="pr-step-en">' + esc(s.en) + "</span>" : "") +
            (i === 1 ? '<span class="pr-step-en">* ' + esc(t("stepNote")) + "</span>" : "") +
            "</span></li>"
          );
        })
        .join("") +
      '</ol><p class="pr-muted">' +
      esc(t("timeNote")) +
      "</p>"
    );
  }

  const SERVICE_VIEWS = ["all", "steps", "beef", "fish", "poultry", "dessert", "wines"];

  function serviceViewLabel(id) {
    if (id === "all") return t("all");
    if (id === "steps") return t("steps");
    if (id === "wines") return t("wineList");
    return groupLabel(DATA.menuGroups, id);
  }

  function renderServiceStudy(root, r) {
    const view = SERVICE_VIEWS.indexOf(r.view) !== -1 ? r.view : "all";
    const counts = { steps: DATA.steps.length, wines: DATA.wines.length, all: DATA.menus.length };
    DATA.menuGroups.forEach(function (g) {
      counts[g.id] = DATA.menus.filter(function (m) {
        return m.group === g.id;
      }).length;
    });
    setHeader(
      (view === "all" ? t("service") : t("service") + " · " + serviceViewLabel(view)) + " [" + counts[view] + "]",
      t("serviceStudyLead")
    );
    const show = function (id) {
      return view === "all" || view === id;
    };
    const tabs = SERVICE_VIEWS.map(function (id) {
      return (
        '<a href="' +
        href({ sec: "service", mode: "study", view: id === "all" ? null : id }) +
        '"' +
        (id === view ? ' aria-current="true"' : "") +
        ">" +
        esc(serviceViewLabel(id)) +
        " [" +
        counts[id] +
        "]</a>"
      );
    }).join("");
    const sections = DATA.menuGroups
      .filter(function (g) {
        return show(g.id);
      })
      .map(function (g) {
        const cards = DATA.menus
          .filter(function (m) {
            return m.group === g.id;
          })
          .map(function (m) {
            return '<article class="explain-card">' + menuHeadHtml(m, "h3") + pairingHtml(m) + "</article>";
          })
          .join("");
        return (
          (view === "all" ? '<h2 class="pr-h2">' + esc(groupLabel(DATA.menuGroups, g.id)) + "</h2>" : "") +
          '<div class="explain-list">' +
          cards +
          "</div>"
        );
      })
      .join("");
    root.innerHTML =
      toolbar(r) +
      '<nav class="part-tabs" role="tablist">' +
      tabs +
      "</nav>" +
      (view === "steps" || view === "wines" ? "" : '<p class="image-note">' + esc(t("pairNote")) + "</p>") +
      (show("steps")
        ? (view === "all" ? '<h2 class="pr-h2">' + esc(t("steps")) + "</h2>" : "") +
          '<section class="explain-card">' +
          stepsHtml() +
          "</section>"
        : "") +
      sections +
      (show("wines")
        ? (view === "all" ? '<h2 class="pr-h2">' + esc(t("wineList")) + "</h2>" : "") + wineTableHtml()
        : "");
    mountPhotos(root);
  }

  function drawMenu() {
    const s = state.service;
    const base = listMode() === "red" ? redList().menus : DATA.menus;
    const pool = base.filter(function (m) {
      return m !== s.last;
    });
    s.menu = pool[Math.floor(Math.random() * pool.length)];
    s.last = s.menu;
    s.picked = null;
    s.text = "";
    s.shown = false;
    s.marked = false;
  }

  function practiceTabsHtml(kind) {
    return (
      '<nav class="part-tabs" role="tablist"><a href="' +
      href({ sec: "service", mode: "practice" }) +
      '"' +
      (kind === "pick" ? ' aria-current="true"' : "") +
      ">" +
      esc(t("pickTab")) +
      '</a><a href="' +
      href({ sec: "service", mode: "practice", kind: "free" }) +
      '"' +
      (kind === "free" ? ' aria-current="true"' : "") +
      ">" +
      esc(t("freeTab")) +
      "</a></nav>"
    );
  }

  // ---------- free form: say the wine and why, then Show answer ----------
  const WINE_ALIASES = {
    "champagne-brut": ["champagne", "샴페인"],
    "sekt-trocken": ["sekt", "젝트", "섹트"],
    "moscato-dasti": ["moscato", "모스카토"],
    "asti-spumante": ["asti spumante", "spumante", "스푸만테"],
    "bourgogne-chardonnay": ["chardonnay", "샤르도네", "샤도네이", "샤르도네이"],
    "sauvignon-blanc": ["sauvignon blanc", "소비뇽 블랑", "소비뇽블랑", "쇼비뇽 블랑"],
    "riesling-kabinett": ["riesling", "리슬링"],
    "fino-sherry": ["sherry", "fino", "셰리", "쉐리"],
    "cabernet-sauvignon": ["cabernet", "카베르네", "까베르네", "카버네"],
    "bourgogne-pinot-noir": ["pinot noir", "피노 누아", "피노누아", "피노 누와"],
    "shiraz": ["shiraz", "syrah", "쉬라즈", "시라즈"],
    "carmenere": ["carmenere", "카르메네르", "까르메네르"],
    "malbec": ["malbec", "말벡"],
    "pinotage": ["pinotage", "피노타주", "피노타지"],
    "nebbiolo": ["nebbiolo", "네비올로"],
    "sangiovese": ["sangiovese", "산지오베제"],
    "tempranillo": ["tempranillo", "템프라니요", "뗌쁘라니요"],
    "white-zinfandel": ["zinfandel", "진판델"],
    "eiswein-silvaner": ["eiswein", "silvaner", "아이스바인", "실바너"],
    "tokaji-aszu": ["tokaji", "tokay", "토카이", "토까이"],
    "sauternes": ["sauternes", "소테른", "소떼른"],
    "tawny-port": ["port", "porto", "포트 와인", "포르토"]
  };

  function plain(text) {
    return String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  // The first wine named in the text (by position), or null.
  function wineInText(text) {
    const hay = plain(text);
    let found = null;
    let at = Infinity;
    Object.keys(WINE_ALIASES).forEach(function (id) {
      WINE_ALIASES[id].forEach(function (alias) {
        const a = plain(alias);
        const re = /^[a-z ]+$/.test(a) ? new RegExp("(^|[^a-z])" + a.replace(/ /g, "\\s*") + "($|[^a-z])") : null;
        const m = re ? re.exec(hay) : null;
        const i = re ? (m ? m.index + m[1].length : -1) : hay.indexOf(a);
        // "moscato d'asti" names Moscato, not Asti Spumante: a longer earlier match wins.
        if (i !== -1 && i < at) {
          at = i;
          found = id;
        }
      });
    });
    return found;
  }

  // Key points per short-list wine, with words that count as mentioning them (English / Korean).
  const POINTS = {
    "cabernet-sauvignon": [
      { en: "Tannin", kr: "타닌", k: ["tannin", "타닌", "탄닌"] },
      { en: "Full body", kr: "풀바디", k: ["full", "body", "heavy", "바디", "묵직"] },
      { en: "Meat fat / protein", kr: "고기의 지방·단백질", k: ["fat", "protein", "marbl", "juic", "지방", "단백질", "기름", "마블링", "육즙"] }
    ],
    "bourgogne-chardonnay": [
      { en: "Rich, round body", kr: "풍부하고 둥근 바디", k: ["body", "rich", "round", "cream", "butter", "바디", "크리미", "버터", "풍부", "둥근"] },
      { en: "Acidity", kr: "산도", k: ["acid", "fresh", "산도", "산미", "신선"] },
      { en: "Chablis / Champagne / sauce link", kr: "샤블리·샴페인·소스 연결", k: ["chablis", "champagne", "sauce", "샤블리", "샴페인", "소스"] }
    ],
    "bourgogne-pinot-noir": [
      { en: "Light, elegant body", kr: "가볍고 우아한 바디", k: ["light", "elegant", "silky", "finesse", "가벼", "가볍", "우아", "실키", "섬세", "라이트"] },
      { en: "Acidity", kr: "산도", k: ["acid", "산도", "산미"] },
      { en: "Earthy / red fruit", kr: "흙내음·붉은 과일", k: ["earth", "mushroom", "red fruit", "berry", "cherry", "흙", "버섯", "붉은 과일", "베리", "체리"] }
    ],
    "sauvignon-blanc": [
      { en: "Zesty acidity", kr: "상큼한 산도", k: ["acid", "zest", "crisp", "산도", "산미", "상큼", "산뜻"] },
      { en: "Herbal / grassy", kr: "허브·풀 향", k: ["herb", "grass", "green", "dill", "허브", "풀", "딜"] },
      { en: "Light seafood", kr: "가벼운 해산물", k: ["light", "delicate", "seafood", "fish", "prawn", "가벼", "가볍", "섬세", "해산물", "생선", "새우"] }
    ],
    "moscato-dasti": [
      { en: "Sweet", kr: "단맛", k: ["sweet", "달콤", "단맛", "당도", "달다"] },
      { en: "Light, gently fizzy", kr: "가볍고 약한 기포", k: ["fizz", "sparkl", "bubble", "light", "기포", "스파클링", "발포", "가벼", "가볍"] },
      { en: "Fruity (peach, grape)", kr: "과일 향 (복숭아·포도)", k: ["fruit", "peach", "grape", "과일", "복숭아", "포도"] }
    ],
    "tokaji-aszu": [
      { en: "Sweet", kr: "단맛", k: ["sweet", "달콤", "단맛", "당도", "달다"] },
      { en: "High acidity", kr: "높은 산도", k: ["acid", "산도", "산미"] },
      { en: "Honey / apricot", kr: "꿀·살구 향", k: ["honey", "apricot", "꿀", "살구"] }
    ]
  };

  function pointsHtml(id, text) {
    const list = POINTS[id];
    if (!list || !String(text || "").trim()) return "";
    const hay = plain(text);
    return (
      '<p class="pr-label">' +
      esc(t("youMentioned")) +
      '</p><ul class="pr-points">' +
      list
        .map(function (pt) {
          const hit = pt.k.some(function (k) {
            return hay.indexOf(plain(k)) !== -1;
          });
          return (
            '<li class="' +
            (hit ? "is-hit" : "is-miss") +
            '"><span aria-hidden="true">' +
            (hit ? "✓" : "○") +
            "</span> " +
            esc(L() === "kr" ? pt.kr : pt.en) +
            (L() !== "kr" ? ' <span class="pr-points-kr">' + esc(pt.kr) + "</span>" : "") +
            "</li>"
          );
        })
        .join("") +
      "</ul>"
    );
  }

  function renderFreeForm(root, r) {
    setHeader(t("service"), t("freeLead"));
    const s = state.service;
    if (!s.menu) drawMenu();
    const menu = s.menu;
    const pick = (listMode() === "red" ? redList() : shortList()).picks[menu.id];
    let body;
    if (!s.shown) {
      body =
        '<label class="pr-label" for="pr-free-text">' +
        esc(t("freePrompt")) +
        '</label><textarea id="pr-free-text" class="pr-free-text" rows="4" placeholder="' +
        esc(t("freePlaceholder")) +
        '">' +
        esc(s.text) +
        '</textarea><div class="quiz-actions"><button type="button" class="quiz-btn" data-pr="nextMenu">' +
        esc(t("skip")) +
        '</button><button type="button" class="quiz-btn primary" data-pr="freeShow">' +
        esc(t("reveal")) +
        "</button></div>";
    } else {
      const named = wineInText(s.text);
      let verdict = "";
      if (String(s.text).trim()) {
        if (named === pick) verdict = '<p class="pr-free-verdict is-right">✓ ' + esc(t("freeRight", { w: wineName(pick) })) + "</p>";
        else if (named && answers(menu, named)) verdict = '<p class="pr-free-verdict is-ok">' + esc(t("freeOk", { w: wineName(named) })) + "</p>";
        else if (named) verdict = '<p class="pr-free-verdict is-wrong">✗ ' + esc(t("freeWrong", { w: wineName(named) })) + "</p>";
        else verdict = '<p class="pr-free-verdict">' + esc(t("freeNoWine")) + "</p>";
      }
      body =
        (String(s.text).trim() ? '<p class="pr-label">' + esc(t("yourAnswer")) + '</p><p class="pr-free-echo">' + esc(s.text) + "</p>" : "") +
        verdict +
        pointsHtml(pick, s.text) +
        '<div class="pr-free-answer">' +
        ruleBlockHtml(menu, pick) +
        "</div>" +
        '<details class="pr-more"><summary>' +
        esc(t("fullNotes")) +
        "</summary>" +
        pairingHtml(menu) +
        "</details>" +
        '<div class="quiz-actions">' +
        (s.marked
          ? '<button type="button" class="quiz-btn primary" data-pr="nextMenu">' + esc(t("nextMenu")) + "</button>"
          : '<button type="button" class="quiz-btn" data-pr="nextMenu">' +
            esc(t("skip")) +
            '</button><button type="button" class="quiz-btn" data-pr="freeMiss">' +
            esc(t("miss")) +
            '</button><button type="button" class="quiz-btn primary" data-pr="freeKnew">' +
            esc(t("knew")) +
            "</button>") +
        "</div>";
    }
    root.innerHTML =
      toolbar(r) +
      practiceTabsHtml("free") +
      listToggleHtml(true) +
      '<p class="pr-muted pr-list-hint">' +
      esc(listMode() === "red" ? t("redFreeNote", { m: redList().menus.length }) : t("freeNote", { n: shortList().wines.length })) +
      "</p>" +
      '<section class="quiz-card"><div class="quiz-progress"><span>' +
      esc(t("freeTitle")) +
      "</span><span>" +
      (s.fCount ? esc(t("knewTally", { score: s.fScore, n: s.fCount })) : "") +
      "</span></div>" +
      menuHeadHtml(menu, "p") +
      body +
      "</section>";
    mountPhotos(root);
  }

  // Keep what's typed across re-renders (tab switches, toggles).
  document.addEventListener("input", function (e) {
    if (e.target && e.target.id === "pr-free-text") state.service.text = e.target.value;
  });

  function renderServicePractice(root, r) {
    if (r.kind === "free") return renderFreeForm(root, r);
    setHeader(t("service"), t("servicePracticeLead"));
    const s = state.service;
    if (!s.menu) drawMenu();
    const menu = s.menu;
    const answered = s.picked !== null;
    const mode = listMode();
    const short = mode !== "full";
    const pick = activeList().picks[menu.id];
    const choiceIds =
      mode === "red"
        ? shortGroups()
            .map(function (g) {
              return g.id;
            })
            .concat(
              DATA.wines
                .filter(function (w) {
                  return w.group === "red" && !inShort(w.id);
                })
                .map(function (w) {
                  return w.id;
                })
            )
        : shortGroups().map(function (g) {
            return g.id;
          });

    const groups = short
      ? '<div class="pr-wine-group"><div class="pr-wine-grid">' +
        choiceIds
          .map(function (gid) {
            const g = { id: gid };
            const w = wine(g.id);
            let cls = "quiz-choice pr-wine-btn";
            if (answered && g.id === pick) cls += " is-correct";
            else if (answered && answers(menu, g.id)) cls += " is-ok";
            if (answered && g.id === s.picked && !answers(menu, g.id)) cls += " is-wrong";
            return (
              '<button type="button" class="' +
              cls +
              '" data-wine="' +
              g.id +
              '"' +
              (answered ? " disabled" : "") +
              '><span class="pr-wine-name">' +
              esc(w.name) +
              ' <span class="pr-group-type">(' +
              esc(wineType(g.id)) +
              ')</span></span><span class="pr-wine-country">' +
              esc(w.country + (w.other ? " · " + w.other : "")) +
              "</span></button>"
            );
          })
          .join("") +
        "</div></div>"
      : DATA.wineGroups
      .map(function (g) {
        const buttons = DATA.wines
          .filter(function (w) {
            return w.group === g.id;
          })
          .map(function (w) {
            let cls = "quiz-choice pr-wine-btn";
            if (answered && w.id === menu.best) cls += " is-correct";
            else if (answered && menu.alts.indexOf(w.id) !== -1) cls += " is-ok";
            if (answered && w.id === s.picked && w.id !== menu.best && menu.alts.indexOf(w.id) === -1) cls += " is-wrong";
            return (
              '<button type="button" class="' +
              cls +
              '" data-wine="' +
              w.id +
              '"' +
              (answered ? " disabled" : "") +
              ">" +
              wineLine(w.id) +
              "</button>"
            );
          })
          .join("");
        return (
          '<div class="pr-wine-group"><p class="pr-label">' +
          esc(groupLabel(DATA.wineGroups, g.id)) +
          '</p><div class="pr-wine-grid">' +
          buttons +
          "</div></div>"
        );
      })
      .join("");

    let feedback = "";
    if (answered && short) {
      const right = s.picked === pick;
      const ok = !right && answers(menu, s.picked);
      feedback =
        '<div class="quiz-feedback ' +
        (right || ok ? "is-correct" : "is-wrong") +
        '" role="status"><div class="feedback-label">' +
        esc(right ? t("shortRight") : ok ? t("okPick") : t("shortWrong", { w: wineName(pick) })) +
        "</div>" +
        ruleBlockHtml(menu, pick) +
        '<details class="pr-more"><summary>' +
        esc(t("fullNotes")) +
        "</summary>" +
        pairingHtml(menu) +
        "</details>" +
        '<div class="quiz-actions"><button type="button" class="quiz-btn primary" data-pr="nextMenu">' +
        esc(t("nextMenu")) +
        "</button></div></div>";
    } else if (answered) {
      const best = s.picked === menu.best;
      const ok = !best && menu.alts.indexOf(s.picked) !== -1;
      const cls = best || ok ? "is-correct" : "is-wrong";
      feedback =
        '<div class="quiz-feedback ' +
        cls +
        '" role="status"><div class="feedback-label">' +
        esc(best ? t("best") : ok ? t("okPick") : t("notIdeal")) +
        "</div>" +
        pairingHtml(menu) +
        '<div class="quiz-actions"><button type="button" class="quiz-btn primary" data-pr="nextMenu">' +
        esc(t("nextMenu")) +
        "</button></div></div>";
    }

    root.innerHTML =
      toolbar(r) +
      practiceTabsHtml("pick") +
      listToggleHtml() +
      '<section class="quiz-card"><div class="quiz-progress"><span>' +
      esc(t("pickWine")) +
      "</span><span>" +
      (s.count ? esc(t("tally", { score: s.score, n: s.count })) : "") +
      "</span></div>" +
      menuHeadHtml(menu, "p") +
      feedback +
      groups +
      "</section>";
    mountPhotos(root);
  }

  // ---------- wine list photo peek ----------
  // One floating card, shown on hover/focus (desktop) or tap (touch), placed next to the wine name.

  let peekEl = null;
  let peekFor = null;
  const peekCache = {};

  function peekCard() {
    if (peekEl) return peekEl;
    peekEl = document.createElement("div");
    peekEl.id = "pr-peek";
    peekEl.className = "pr-peek";
    peekEl.setAttribute("role", "tooltip");
    peekEl.hidden = true;
    peekEl.innerHTML = '<div class="pr-peek-frame"></div><p class="pr-peek-label"></p><p class="pr-peek-note"></p>';
    document.body.appendChild(peekEl);
    return peekEl;
  }

  function placePeek(btn) {
    const card = peekCard();
    const r = btn.getBoundingClientRect();
    const w = card.offsetWidth;
    const h = card.offsetHeight;
    const gap = 8;
    let left = Math.min(Math.max(8, r.left), window.innerWidth - w - 8);
    let top = r.bottom + gap;
    if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - gap);
    card.style.left = left + "px";
    card.style.top = top + "px";
  }

  function showPeek(btn) {
    const w = wine(btn.getAttribute("data-wine-peek"));
    if (!w) return;
    const card = peekCard();
    peekFor = btn;
    card.querySelector(".pr-peek-label").textContent = w.label || w.name;
    card.querySelector(".pr-peek-note").textContent = t("peekNote");
    const frame = card.querySelector(".pr-peek-frame");
    frame.innerHTML = "";
    frame.classList.add("is-loading");
    card.hidden = false;
    placePeek(btn);
    const src = w.photo || w.img;
    const pending = peekCache[w.id] || (peekCache[w.id] = loadSource(src).catch(function () {
      return "";
    }));
    pending.then(function (url) {
      if (peekFor !== btn) return;
      frame.classList.remove("is-loading");
      if (!url) return;
      const img = document.createElement("img");
      img.src = url;
      img.alt = w.label || w.name;
      img.onload = function () {
        if (peekFor === btn) placePeek(btn);
      };
      frame.appendChild(img);
    });
  }

  function hidePeek() {
    peekFor = null;
    if (peekEl) peekEl.hidden = true;
  }

  document.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse") return;
    const btn = e.target.closest && e.target.closest(".pr-wine-peek");
    if (btn && btn !== peekFor) showPeek(btn);
  });
  document.addEventListener("pointerout", function (e) {
    if (e.pointerType !== "mouse" || !peekFor) return;
    const to = e.relatedTarget;
    if (to && peekFor.contains(to)) return;
    if (e.target.closest && e.target.closest(".pr-wine-peek") === peekFor) hidePeek();
  });
  document.addEventListener("focusin", function (e) {
    const btn = e.target.closest && e.target.closest(".pr-wine-peek");
    if (btn) showPeek(btn);
  });
  document.addEventListener("focusout", function (e) {
    if (e.target.closest && e.target.closest(".pr-wine-peek")) hidePeek();
  });
  document.addEventListener("click", function (e) {
    const btn = e.target.closest && e.target.closest(".pr-wine-peek");
    if (btn) {
      // Hover (mouse) previews the bottle; a click or tap opens the wine's full-screen pairing card.
      hidePeek();
      openWinePanel(btn.getAttribute("data-wine-peek"));
      return;
    }
    if (peekFor) hidePeek();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") hidePeek();
  });
  window.addEventListener("scroll", function () {
    if (peekFor) placePeek(peekFor);
  }, { passive: true });

  // ---------- dispatch ----------

  function render(root, context) {
    ctx = context;
    hidePeek();
    const r = route();
    if (!r.sec) return renderHub(root);
    if (r.sec === "oral") return r.mode === "practice" ? renderOralPractice(root, r) : renderOralStudy(root, r);
    return r.mode === "practice" ? renderServicePractice(root, r) : renderServiceStudy(root, r);
  }

  function rerender() {
    if (ctx) ctx.rerender();
  }

  function pickWine(id) {
    const s = state.service;
    if (!s.menu || s.picked !== null) return;
    s.picked = id;
    s.count += 1;
    const listPick = listMode() === "full" ? null : activeList().picks[s.menu.id];
    if (id === listPick || answers(s.menu, id)) s.score += 1;
  }

  function onClick(e, root) {
    const wineBtn = e.target.closest("[data-wine]");
    if (wineBtn) {
      pickWine(wineBtn.getAttribute("data-wine"));
      rerender();
      const fb = root.querySelector(".quiz-feedback");
      if (fb) fb.scrollIntoView({ block: "nearest", behavior: "smooth" });
      return true;
    }
    const btn = e.target.closest("[data-pr]");
    if (!btn) return false;
    const action = btn.getAttribute("data-pr");
    if (action === "groupsToggle") {
      const all = Array.prototype.slice.call(root.querySelectorAll(".pr-group"));
      const open = all.some(function (d) {
        return !d.open;
      });
      all.forEach(function (d) {
        d.open = open;
      });
      btn.textContent = open ? t("collapseAll") : t("expandAll");
      return true;
    }
    if (action === "listShort" || action === "listFull" || action === "listRed") {
      const next = action === "listShort" ? "short" : action === "listRed" ? "red" : "full";
      const sv = state.service;
      const was = listMode();
      setListMode(next);
      // A fresh menu when the answer was showing, or the menu isn't in the new list.
      const allowed = next !== "red" || (sv.menu && redList().menus.indexOf(sv.menu) !== -1);
      if (sv.menu && (next !== was) && (sv.picked !== null || sv.shown || !allowed)) drawMenu();
      rerender();
      return true;
    }
    if (action === "reveal") state.oral.revealed = true;
    else if (action === "knew") markOral(true);
    else if (action === "miss") markOral(false);
    else if (action === "freeShow") {
      const box = root.querySelector("#pr-free-text");
      if (box) state.service.text = box.value;
      state.service.shown = true;
    } else if (action === "freeKnew" || action === "freeMiss") {
      const sv = state.service;
      if (!sv.marked) {
        sv.marked = true;
        sv.fCount += 1;
        if (action === "freeKnew") sv.fScore += 1;
      }
    } else if (action === "nextMenu") {
      drawMenu();
      rerender();
      root.scrollIntoView({ block: "start", behavior: "smooth" });
      return true;
    } else if (action === "draw2" || action === "drawAll" || action === "drawMod") {
      const count = action === "drawAll" ? "all" : action === "drawMod" ? "m" + btn.getAttribute("data-mod") : "2";
      startOral(count);
      history.replaceState(null, "", href({ sec: "oral", mode: "practice", count: count === "2" ? null : count }));
    }
    rerender();
    return true;
  }

  function onKey(e) {
    const r = route();
    if (r.sec !== "oral" || r.mode !== "practice") return false;
    const s = state.oral;
    if (s.finished || !s.queue.length) return false;
    if (!s.revealed && (e.key === " " || e.key === "Enter")) {
      s.revealed = true;
    } else if (s.revealed && e.key === "ArrowRight") {
      markOral(true);
    } else if (s.revealed && e.key === "ArrowLeft") {
      markOral(false);
    } else return false;
    e.preventDefault();
    rerender();
    return true;
  }

  window.SOMMELIER_PRACTICAL_APP = { render: render, onClick: onClick, onKey: onKey };
})();
