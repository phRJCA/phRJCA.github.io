// Full-screen picture viewer. Click any photo box to open it; click outside the picture, press Esc,
// or use × to go back. Built on <dialog> so focus and Esc come for free.
// Other scripts can open it directly: window.RJCA_LIGHTBOX.open({ src, caption, link, linkLabel }).
(function () {
  let dialog = null;

  // Ask Wikimedia for a bigger (1920px) thumbnail than the page shows; fall back to the original src.
  function largerSrc(src) {
    const m = /^https:\/\/(upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/thumb\/.+\/(\d+)px-[^/?]+/.exec(src);
    if (!m || Number(m[2]) >= 1920) return null;
    return src.replace(/\/\d+px-/, "/1920px-");
  }

  function build() {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.className = "lb";
    dialog.innerHTML =
      '<button type="button" class="lb-close" aria-label="Close">×</button>' +
      '<figure class="lb-figure"><img class="lb-img" alt="" referrerpolicy="no-referrer">' +
      '<figcaption class="lb-cap"><span class="lb-text"></span><a class="lb-link" target="_blank" rel="noopener noreferrer"></a></figcaption></figure>' +
      '<div class="lb-panel" hidden></div>';
    document.body.appendChild(dialog);
    // Clicking the backdrop (the dialog itself, or empty space around the picture) closes it.
    dialog.addEventListener("click", function (e) {
      if (e.target.closest(".lb-img, .lb-cap, .lb-panel")) return;
      close();
    });
    dialog.addEventListener("close", function () {
      document.documentElement.classList.remove("lb-open");
    });
    return dialog;
  }

  function open(opts) {
    if (!opts || !opts.src) return;
    const d = build();
    showMode(d, "image");
    const img = d.querySelector(".lb-img");
    const big = largerSrc(opts.src);
    img.onerror = null;
    if (big) {
      img.onerror = function () {
        img.onerror = null;
        img.src = opts.src;
      };
    }
    img.src = big || opts.src;
    img.alt = opts.caption || "";
    d.querySelector(".lb-text").textContent = opts.caption || "";
    const link = d.querySelector(".lb-link");
    if (opts.link) {
      link.href = opts.link;
      link.textContent = opts.linkLabel || "Open source page ↗";
      link.hidden = false;
    } else {
      link.hidden = true;
    }
    document.documentElement.classList.add("lb-open");
    if (!d.open) d.showModal();
  }

  function showMode(d, mode) {
    d.classList.toggle("is-panel", mode === "panel");
    d.querySelector(".lb-figure").hidden = mode === "panel";
    d.querySelector(".lb-panel").hidden = mode !== "panel";
  }

  // Full-screen card with any HTML (for example a wine's pairings). Same close rules as a picture.
  function openPanel(html, label) {
    const d = build();
    showMode(d, "panel");
    const panel = d.querySelector(".lb-panel");
    panel.innerHTML = html;
    panel.setAttribute("aria-label", label || "");
    panel.scrollTop = 0;
    document.documentElement.classList.add("lb-open");
    if (!d.open) d.showModal();
    return panel;
  }

  function close() {
    if (dialog && dialog.open) dialog.close();
  }

  const SEARCH_LABEL = { en: "More images ↗", jp: "他の画像 ↗", kr: "이미지 더 보기 ↗" };
  const LINK_LABEL = { en: "Open source page ↗", jp: "出典ページを開く ↗", kr: "출처 페이지 열기 ↗" };

  function lang() {
    return window.RJCA_I18N ? window.RJCA_I18N.getLang() : "en";
  }

  // Any photo box on the page: the practical-exam frames and the written-exam quiz photos.
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const img = e.target.closest && e.target.closest(".pr-photo-frame img, .quiz-photos img");
    if (!img || !img.src) return;
    e.preventDefault();
    const box = img.closest("figure") || img.closest(".quiz-photos > *");
    const capEl = box && box.querySelector("figcaption, span");
    const anchor = img.closest("a");
    // Short captions ("Beef 1") read better with the card's heading (the dish) in front.
    let caption = img.alt;
    if (capEl) {
      // Caption pieces (label, source credit) sit in separate elements; keep them apart.
      const parts = capEl.children.length
        ? Array.prototype.map.call(capEl.children, function (c) { return c.textContent.trim(); })
        : [capEl.textContent.trim()];
      caption = parts.filter(Boolean).join(" · ");
    }
    const card = img.closest("article, .explain-card, section");
    const head = card && card.querySelector("h2, h3, h4");
    const title = head ? head.textContent.trim() : "";
    if (title && caption.length < 24 && caption.indexOf(title) < 0) caption = caption ? caption + " · " + title : title;
    open({
      src: img.currentSrc || img.src,
      caption: caption,
      link: anchor ? anchor.href : "",
      linkLabel: anchor && /google\./.test(anchor.hostname) ? SEARCH_LABEL[lang()] || SEARCH_LABEL.en : LINK_LABEL[lang()] || LINK_LABEL.en
    });
  });

  window.RJCA_LIGHTBOX = { open: open, openPanel: openPanel, close: close, linkLabel: function () { return LINK_LABEL[lang()] || LINK_LABEL.en; } };
})();
