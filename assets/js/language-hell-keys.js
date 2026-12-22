/* Language Hell: a small on-screen romaji keyboard for touch screens, so typing kana needs no text
 * field (and no phone keyboard with its corrections and suggestions). Knows nothing about answers.
 *
 *   const pad = window.LANGUAGE_HELL_KEYS.create({
 *     parent: element,           // the keyboard is added at its end
 *     rows: ["wertyuiop", …],    // optional: letters per row; "<" Backspace, ">" Enter
 *     label: "Romaji keys",      // for screen readers, with names: { "<": …, ">": …, "-": …, "'": … }
 *     onKey: function (key) {}   // "a", "-", "'", "Backspace" or "Enter", as the finger goes down
 *   });
 *   pad.show(on)       pad.enter(on)       Enter shares Backspace's double place
 *   pad.next(letter)   rings a key (teaching only; "" for none)
 *   pad.names(label, names)   pad.el
 *
 * The rows leave out q, l and x: every romaji answer has a spelling without them (ku, xa = small ぁ…).
 */
(function () {
  "use strict";

  const ROWS = ["wertyuiop", "asdfghjk-", "'zcvbnm<>"];
  const ICON_BACK = '<svg viewBox="0 0 26 20" width="26" height="20" aria-hidden="true"><path d="M8.5 2H23a1.6 1.6 0 0 1 1.6 1.6v12.8A1.6 1.6 0 0 1 23 18H8.5L1.5 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12.5 6.8l6 6.4M18.5 6.8l-6 6.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const ICON_ENTER = '<svg viewBox="0 0 24 20" width="24" height="20" aria-hidden="true"><path d="M4 10.5l5.2 5.2L20 4.6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const HOLD = 420;    // Backspace held: goes on after this…
  const REPEAT = 75;   // …at this pace

  function create(o) {
    const el = document.createElement("div");
    el.className = "hell-pad";
    el.setAttribute("role", "group");
    el.hidden = true;
    const keys = [];
    (o.rows || ROWS).forEach(function (letters) {
      const row = el.appendChild(document.createElement("div"));
      row.className = "hell-pad-row";
      letters.split("").forEach(function (ch) {
        const b = row.appendChild(document.createElement("button"));
        b.type = "button";
        b.className = "hell-pad-key" + (ch === "<" ? " is-back" : ch === ">" ? " is-enter" : "");
        b.setAttribute("data-key", ch === "<" ? "Backspace" : ch === ">" ? "Enter" : ch);
        if (ch === "<") b.innerHTML = ICON_BACK;
        else if (ch === ">") b.innerHTML = ICON_ENTER;
        else b.textContent = ch;
        if (ch === ">") b.hidden = true;
        b.lang = "en";
        keys.push(b);
      });
    });
    const pop = el.appendChild(document.createElement("span"));
    pop.className = "hell-pad-pop";
    pop.setAttribute("aria-hidden", "true");
    pop.hidden = true;
    o.parent.appendChild(el);

    function press(k) { o.onKey(k); }
    // The key under a point; between two keys, the nearer one: no spot on the keyboard is dead.
    function keyAt(x, y) {
      let best = null;
      let far = Infinity;
      keys.forEach(function (b) {
        if (b.hidden) return;
        const r = b.getBoundingClientRect();
        const dx = Math.max(r.left - x, 0, x - r.right);
        const dy = Math.max(r.top - y, 0, y - r.bottom);
        const d = dx * dx + dy * dy;
        if (d < far) {
          far = d;
          best = b;
        }
      });
      return best;
    }
    // Fingers on the keyboard: pointer id -> { key, timer }.
    const held = new Map();
    let mouseAt = -1e9;
    function popOver(b) {
      if (!b || b.classList.contains("is-back") || b.classList.contains("is-enter")) {
        pop.hidden = true;
        return;
      }
      const r = b.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      pop.textContent = b.textContent;
      pop.hidden = false;
      pop.style.left = Math.max(26, Math.min(box.width - 26, r.left - box.left + r.width / 2)) + "px";
      pop.style.top = (r.top - box.top) + "px";
    }
    function letGo(id) {
      const h = held.get(id);
      if (!h) return;
      clearTimeout(h.timer);
      held.delete(id);
      let still = false;
      held.forEach(function (x) { if (x.key === h.key) still = true; });
      if (!still) h.key.classList.remove("is-down");
      if (!held.size) pop.hidden = true;
    }
    el.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse") {
        if (e.button) return;
        mouseAt = e.timeStamp;
      }
      e.preventDefault();  // no focus change
      const b = keyAt(e.clientX, e.clientY);
      if (!b) return;
      letGo(e.pointerId);
      const h = { key: b, timer: 0 };
      held.set(e.pointerId, h);
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* a made-up pointer */ }
      b.classList.add("is-down");
      popOver(b);
      const k = b.getAttribute("data-key");
      if (k === "Backspace") {
        const again = function () {
          if (held.get(e.pointerId) !== h) return;
          press(k);
          h.timer = setTimeout(again, REPEAT);
        };
        h.timer = setTimeout(again, HOLD);
      }
      press(k);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) {
      el.addEventListener(n, function (e) { letGo(e.pointerId); });
    });
    // No scroll, zoom, selection, long-press menu, or clicks made from touches.
    ["touchstart", "touchmove", "touchend"].forEach(function (n) {
      el.addEventListener(n, function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
    });
    ["contextmenu", "selectstart", "dragstart", "mousedown"].forEach(function (n) {
      el.addEventListener(n, function (e) { e.preventDefault(); });
    });
    // A click with no finger or mouse button behind it: a screen reader, a switch, Enter on a key.
    el.addEventListener("click", function (e) {
      const b = e.target.closest ? e.target.closest(".hell-pad-key") : null;
      if (!b || (e.detail && e.timeStamp - mouseAt < 1500)) return;
      press(b.getAttribute("data-key"));
    });

    function names(label, by) {
      el.setAttribute("aria-label", label || "");
      keys.forEach(function (b) {
        const k = b.getAttribute("data-key");
        const n = (by || {})[k === "Backspace" ? "<" : k === "Enter" ? ">" : k];
        if (n) b.setAttribute("aria-label", n);
        else b.removeAttribute("aria-label");
      });
    }
    names(o.label, o.names);
    return {
      el: el,
      names: names,
      show: function (on) {
        if (el.hidden === !on) return;
        if (!on) Array.from(held.keys()).forEach(letGo);
        el.hidden = !on;
      },
      enter: function (on) {
        keys.forEach(function (b) { if (b.classList.contains("is-enter")) b.hidden = !on; });
      },
      next: function (ch) {
        keys.forEach(function (b) { b.classList.toggle("is-next", !!ch && b.getAttribute("data-key") === ch); });
      }
    };
  }

  window.LANGUAGE_HELL_KEYS = { create: create, ROWS: ROWS };
})();
