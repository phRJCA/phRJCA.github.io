/* Language Hell: the shelf of stories, opened from the pause card (Japanese course only).

   A picture card for every open scene: tapped, its story (language-hell-story.js) plays and the shelf
   is back. A story not watched yet has a golden dot. The scene to come is a dark silhouette, the ones
   after it are not mentioned. Loaded with the stories; the game lends its state through
   LANGUAGE_HELL_STORY_HOST (scenes(), saw(), enter(), leave()). The texts are here (TEXT). */
(function () {
  const TEXT = {
    en: { title: "Stories", close: "Close", next: "Story {n}: not open yet", fresh: "new" },
    jp: { title: "お話", close: "閉じる", next: "お話 {n}：まだ開いていません", fresh: "新しい" },
    kr: { title: "이야기", close: "닫기", next: "이야기 {n}: 아직 열리지 않았어요", fresh: "새 이야기" }
  };
  const A = window.LANGUAGE_HELL_STORY_ART;
  const SCENES = window.LANGUAGE_HELL_STORY_SCENES;
  const BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q8 3 2 4V19Q8 18 12 21Q16 18 22 19V4Q16 3 12 6ZM12 6V21"/></svg>';
  const CROSS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19"/></svg>';
  const card = document.getElementById("overlay-pause");
  let root = null, list = null, from = null, opener = null;

  function host() { return window.LANGUAGE_HELL_STORY_HOST; }
  function t(key, n) {
    const l = host() ? host().lang() : "en";
    return ((TEXT[l] || TEXT.en)[key] || TEXT.en[key]).replace("{n}", n);
  }
  function el(tag, cls, text) {
    const x = document.createElement(tag);
    if (cls) x.className = cls;
    if (text != null) x.textContent = text;
    return x;
  }

  // --- the cards -------------------------------------------------------------------------------
  const drawn = {}; // the pictures never change
  function picture(n) {
    if (!drawn[n]) {
      const d = SCENES[n];
      drawn[n] = '<span class="lhs-card-back">' + A.place(d.place) + "</span>" + d.cast.slice().reverse().map(function (k) {
        return '<span class="lhs-card-head is-' + ["left", "right", "third"][d.cast.indexOf(k)] + '">' + A.face(k, k === "hero" || k !== "bub" ? "happy" : "angry", k !== "hero") + "</span>";
      }).join("");
    }
    return drawn[n];
  }
  function fill() {
    const s = host().scenes();
    list.textContent = "";
    for (let n = 1; n <= s.top + 1; n += 1) {
      if (!SCENES[n]) continue;
      const open = n <= s.top, fresh = open && s.seen.indexOf(n) < 0;
      const b = el("button", "lhs-card" + (open ? "" : " is-next") + (fresh ? " is-fresh" : ""));
      b.type = "button";
      b.innerHTML = '<span class="lhs-card-pic">' + picture(n) + "</span>";
      b.appendChild(el("b", "", String(n)));
      if (open) {
        b.appendChild(el("span", "lhs-card-name", host().sceneName(n)));
        b.setAttribute("aria-label", n + ". " + host().sceneName(n) + (fresh ? " (" + t("fresh") + ")" : ""));
        b.addEventListener("click", function () { watch(n); });
      } else {
        b.disabled = true;
        b.setAttribute("aria-label", t("next", n));
      }
      list.appendChild(b);
    }
  }
  function watch(n) {
    window.LANGUAGE_HELL_STORY.play(n, {
      guest: true, // the game waits already
      onEnd: function () {
        host().saw(n);
        if (!root || root.hidden) return;
        fill();
        const b = list.children[n - 1];
        if (b) b.focus({ preventScroll: true });
      }
    });
  }

  // --- open and close --------------------------------------------------------------------------
  function build() {
    root = el("div", "lhs-shelf");
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.hidden = true;
    const head = el("div", "lhs-shelf-head");
    head.appendChild(el("h2", ""));
    const x = el("button", "lhs-shelf-close");
    x.type = "button";
    x.innerHTML = CROSS;
    x.addEventListener("click", close);
    head.appendChild(x);
    list = el("div", "lhs-shelf-list");
    root.appendChild(head);
    root.appendChild(list);
    host().stage.appendChild(root);
    window.addEventListener("keydown", onKey, true);
  }
  function open() {
    if (!host() || (root && !root.hidden)) return;
    if (!root) build();
    from = host().enter();
    root.setAttribute("aria-label", t("title"));
    root.querySelector("h2").textContent = t("title");
    root.querySelector(".lhs-shelf-close").setAttribute("aria-label", t("close"));
    root.querySelector(".lhs-shelf-close").title = t("close");
    fill();
    root.hidden = false;
    // The newest open story is the one looked for.
    const at = list.children[host().scenes().top - 1];
    if (at) {
      at.focus({ preventScroll: true });
      list.scrollTop = at.offsetTop - list.offsetTop - (list.clientHeight - at.offsetHeight) / 2; // the list alone, not the page
    }
  }
  function close() {
    if (!root || root.hidden) return;
    root.hidden = true;
    list.textContent = "";
    host().leave(from);
    // After the pause card has put the focus on its own first button.
    window.setTimeout(function () { if (opener && !card.hidden) opener.focus({ preventScroll: true }); }, 30);
  }
  function onKey(e) {
    if (!root || root.hidden || window.LANGUAGE_HELL_STORY.playing() || e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key)) return;
    e.stopPropagation(); // nothing typed here may reach the dungeon
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    const all = Array.prototype.filter.call(root.querySelectorAll("button"), function (b) { return !b.disabled; });
    const i = all.indexOf(document.activeElement);
    if (e.key === "Tab") {
      e.preventDefault();
      all[(i + (e.shiftKey ? (i < 0 ? 0 : all.length - 1) : 1)) % all.length].focus();
      return;
    }
    const cards = all.slice(1);
    const k = cards.indexOf(document.activeElement);
    const cols = cards.filter(function (b) { return b.offsetTop === cards[0].offsetTop; }).length;
    const go = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
    if (!go) return;
    e.preventDefault();
    if (k < 0) cards[0].focus();
    else if (cards[k + go]) cards[k + go].focus();
  }

  // --- the button on the pause card ------------------------------------------------------------
  // In the title row, a picture alone: beside "Progress" there is no room for more words.
  function label() {
    opener.hidden = !host().scenes();
    opener.title = t("title");
    opener.setAttribute("aria-label", t("title"));
  }
  const row = card && card.querySelector(".hell-pause-head");
  if (row && host() && !document.getElementById("btn-stories")) {
    opener = el("button", "lhs-open");
    opener.type = "button";
    opener.id = "btn-stories";
    opener.innerHTML = BOOK;
    opener.addEventListener("click", open);
    row.insertBefore(opener, row.querySelector(".hell-ui-lang"));
    label();
    new MutationObserver(label).observe(card, { attributes: true, attributeFilter: ["hidden"] });
    const langs = row.querySelector(".hell-ui-lang");
    if (langs) langs.addEventListener("click", function () { window.setTimeout(label, 0); });
  }

  window.LANGUAGE_HELL_STORY_SHELF = {
    open: open, close: close, TEXT: TEXT,
    isOpen: function () { return !!root && !root.hidden; }
  };
}());
