(function () {
  const canvas = document.getElementById("hell-canvas");
  const stage = document.getElementById("hell-stage");
  if (!canvas || !stage || !window.LANGUAGE_HELL_DATA || !window.LANGUAGE_HELL_GEN) return;

  const DATA = window.LANGUAGE_HELL_DATA;
  const GEN = window.LANGUAGE_HELL_GEN;
  const KIND = GEN.KIND;
  const T = DATA.tuning;
  const SAVE = "rjca-language-hell";
  const TW = 64;
  const TH = 32;
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const UI = {
    en: {
      character: "Character",
      close: "Close",
      continue: "Continue",
      newHero: "New hero",
      enterTown: "Enter town",
      back: "Back",
      points: "{n} stat points",
      died: "You have died",
      diedLead: "Experience is kept. You return to town.",
      returnTown: "Return to town",
      trial: "The rest of Language Hell is not in this trial.",
      healed: "The healer restores your life and mana.",
      town: "Town",
      floor: "Cathedral {n}: {theme}",
      simplify: "Simplify",
      warriorLead: "Strength deals more damage per sentence. This trial has no Rogue or Sorcerer.",
      level: "Level",
      life: "Life",
      mana: "Mana",
      noMana: "Not enough mana.",
      str: "Strength",
      mag: "Magic",
      dex: "Dexterity",
      vit: "Vitality"
    },
    jp: {
      character: "ステータス",
      close: "閉じる",
      continue: "つづける",
      newHero: "新しい戦士",
      enterTown: "町へ",
      back: "戻る",
      points: "ステータスポイント {n}",
      died: "力尽きた",
      diedLead: "経験値は残ります。町に戻ります。",
      returnTown: "町に戻る",
      trial: "体験版ではここから先へは進めません。",
      healed: "治療師が生命とマナを回復してくれた。",
      town: "町",
      floor: "聖堂 {n}: {theme}",
      simplify: "簡略",
      warriorLead: "力が高いほど一文のダメージが大きい。体験版にローグと魔術師はいません。",
      level: "レベル",
      life: "ライフ",
      mana: "マナ",
      noMana: "マナが足りない。",
      str: "力",
      mag: "魔力",
      dex: "俊敏",
      vit: "体力"
    },
    kr: {
      character: "능력치",
      close: "닫기",
      continue: "이어하기",
      newHero: "새 전사",
      enterTown: "마을로",
      back: "뒤로",
      points: "능력치 포인트 {n}",
      died: "쓰러졌다",
      diedLead: "경험치는 남습니다. 마을로 돌아갑니다.",
      returnTown: "마을로",
      trial: "체험판에서는 더 내려갈 수 없습니다.",
      healed: "치유사가 생명과 마나를 회복해 주었다.",
      town: "마을",
      floor: "대성당 {n}: {theme}",
      simplify: "간단히",
      warriorLead: "힘이 셀수록 문장 피해가 큽니다. 체험판에는 도적과 마법사가 없습니다.",
      level: "레벨",
      life: "생명",
      mana: "마나",
      noMana: "마나가 부족합니다.",
      str: "힘",
      mag: "마력",
      dex: "민첩",
      vit: "활력"
    }
  };

  function lang() {
    return window.RJCA_I18N ? window.RJCA_I18N.getLang() : "en";
  }
  function t(key, vars) {
    const pack = UI[lang()] || UI.en;
    let s = pack[key] || UI.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace("{" + k + "}", vars[k]); });
    return s;
  }

  const els = {
    hud: document.getElementById("hell-hud"),
    place: document.getElementById("hell-place"),
    xp: document.getElementById("hell-xp"),
    xpBar: document.getElementById("hell-xp-bar"),
    xpText: document.getElementById("hell-xp-text"),
    life: document.getElementById("hell-life-text"),
    mana: document.getElementById("hell-mana-text"),
    belt: document.getElementById("hell-belt"),
    spell: document.getElementById("hell-spell-btn"),
    charBtn: document.getElementById("hell-char-btn"),
    toast: document.getElementById("hell-toast"),
    title: document.getElementById("overlay-title"),
    create: document.getElementById("overlay-create"),
    char: document.getElementById("overlay-char"),
    dead: document.getElementById("overlay-dead"),
    createStats: document.getElementById("create-stats"),
    charStats: document.getElementById("char-stats"),
    charTitle: document.getElementById("char-title"),
    charPoints: document.getElementById("char-points"),
    name: document.getElementById("hero-name")
  };

  let hero = null;
  let level = null;
  let monsters = [];
  let mode = "title";
  let path = [];
  let hold = false;
  let mouse = { x: 0, y: 0, tileX: 0, tileY: 0 };
  let cam = { x: 0, y: 0 };
  let typed = "";
  let target = null;
  let casting = false;
  let chant = "";
  let toastTimer = 0;
  let last = 0;
  let fx = [];
  let explored = [];
  let lit = [];
  let distMap = [];

  function maxLife(h) {
    const w = DATA.warrior;
    return w.chrLife * h.vit + w.lvlLife * h.level + w.adjLife;
  }
  function maxMana(h) {
    const w = DATA.warrior;
    return Math.max(0, w.chrMana * h.mag + w.lvlMana * h.level + w.adjMana);
  }
  function xpNeed(level) {
    return DATA.xp[Math.min(level, DATA.xp.length - 1)] || DATA.xp[DATA.xp.length - 1];
  }
  function avgHit(h) {
    const wpn = DATA.weapon;
    const bonus = (h.level * h.str) / 100;
    return ((wpn.min + wpn.max) / 2 + bonus) * T.damageScale;
  }
  function rollHit(h) {
    const wpn = DATA.weapon;
    const roll = wpn.min + Math.floor(Math.random() * (wpn.max - wpn.min + 1));
    const bonus = (h.level * h.str) / 100;
    let dmg = (roll + bonus) * T.damageScale;
    if (Math.random() * 100 < h.level) dmg *= 2;
    return Math.max(1, Math.round(dmg));
  }

  function fillHero(h) {
    h.maxLife = maxLife(h);
    h.maxMana = maxMana(h);
    if (h.life == null || h.life > h.maxLife) h.life = h.maxLife;
    if (h.mana == null || h.mana > h.maxMana) h.mana = h.maxMana;
  }

  function newHero(name) {
    const w = DATA.warrior;
    const h = {
      name: String(name || "Hero").replace(/[0-9]/g, "").trim().slice(0, 16) || "Hero",
      cls: "warrior",
      str: w.str,
      mag: w.mag,
      dex: w.dex,
      vit: w.vit,
      level: 1,
      xp: 0,
      points: 0,
      life: 0,
      mana: 0,
      belt: [{ id: "heal" }, { id: "heal" }, null, null, null, null, null, null],
      spells: { simplify: 1 },
      dlvl: 0,
      seed: (Math.random() * 0xffffffff) >>> 0,
      x: 20,
      y: 20,
      px: 20,
      py: 20,
      townX: 20,
      townY: 20
    };
    fillHero(h);
    h.life = h.maxLife;
    h.mana = h.maxMana;
    return h;
  }

  function save() {
    if (!hero) return;
    try {
      localStorage.setItem(SAVE, JSON.stringify({
        name: hero.name,
        str: hero.str, mag: hero.mag, dex: hero.dex, vit: hero.vit,
        level: hero.level, xp: hero.xp, points: hero.points,
        life: hero.life, mana: hero.mana, belt: hero.belt,
        spells: hero.spells, dlvl: hero.dlvl, seed: hero.seed,
        x: hero.x, y: hero.y, townX: hero.townX, townY: hero.townY
      }));
    } catch (err) { /* ignore */ }
  }

  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE) || "null");
      if (!raw || typeof raw !== "object") return null;
      const h = newHero(raw.name);
      ["str", "mag", "dex", "vit", "level", "xp", "points", "life", "mana", "dlvl", "seed", "x", "y", "townX", "townY"].forEach(function (k) {
        if (typeof raw[k] === "number") h[k] = raw[k];
      });
      if (Array.isArray(raw.belt)) h.belt = raw.belt;
      if (raw.spells) h.spells = raw.spells;
      fillHero(h);
      return h;
    } catch (err) {
      return null;
    }
  }

  function showOverlay(id) {
    ["title", "create", "char", "dead"].forEach(function (k) {
      els[k].hidden = k !== id;
    });
    els.hud.hidden = id !== null && id !== "char";
    if (id === "char") els.hud.hidden = false;
  }

  function toast(msg) {
    els.toast.hidden = false;
    els.toast.textContent = msg;
    toastTimer = 3.2;
  }

  function norm(text, name) {
    return String(text || "")
      .replace(/\{name\}/g, name || "Hero")
      .toLowerCase()
      .replace(/[^a-z'\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function pickText(mon) {
    const theme = DATA.themes[level.dlvl] || DATA.themes[1];
    const pool = mon.type.text === "word" ? theme.words : theme.sentences;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function byId(id) {
    for (let i = 0; i < DATA.monsters.length; i += 1) {
      if (DATA.monsters[i].id === id) return DATA.monsters[i];
    }
    return DATA.monsters[0];
  }

  function spawnMonsters(list) {
    monsters = list.map(function (m, i) {
      const type = byId(m.type);
      const hp = Math.max(1, Math.floor((type.hpMin + Math.random() * (type.hpMax - type.hpMin + 1)) / 2)) * T.hpMul;
      const raw = pickText({ type: type });
      return {
        id: i,
        type: type,
        x: m.x,
        y: m.y,
        px: m.x,
        py: m.y,
        hp: hp,
        maxHp: hp,
        raw: raw,
        goal: norm(raw, hero.name),
        typed: "",
        awake: false,
        cooldown: 0.4 + Math.random(),
        swap: type.text === "word" ? 0 : ((DATA.themes[level.dlvl] || {}).swap || 0),
        swapLeft: 0,
        hurt: 0
      };
    });
    monsters.forEach(function (m) {
      m.swapLeft = m.swap ? m.swap * (hero.dex / T.dexRef) : 0;
    });
  }

  function makeExplored() {
    explored = [];
    lit = [];
    for (let y = 0; y < level.h; y += 1) {
      explored[y] = new Array(level.w);
      lit[y] = new Array(level.w);
      for (let x = 0; x < level.w; x += 1) {
        explored[y][x] = level.dlvl === 0;
        lit[y][x] = level.dlvl === 0;
      }
    }
  }

  function los(x0, y0, x1, y1) {
    let dx = Math.abs(x1 - x0);
    let dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1;
    let sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let x = x0;
    let y = y0;
    while (x !== x1 || y !== y1) {
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
      if (x === x1 && y === y1) return true;
      if (y < 0 || x < 0 || y >= level.h || x >= level.w) return false;
      const k = level.kind[y][x];
      if (k === KIND.wall || k === KIND.pillar || k === KIND.building || k === KIND.dirt) return false;
    }
    return true;
  }

  function updateLight() {
    const r = T.lightRadius;
    const hx = hero.x;
    const hy = hero.y;
    if (level.dlvl === 0) {
      for (let y = 0; y < level.h; y += 1) for (let x = 0; x < level.w; x += 1) lit[y][x] = true;
      return;
    }
    for (let y = 0; y < level.h; y += 1) for (let x = 0; x < level.w; x += 1) lit[y][x] = false;
    for (let y = hy - r; y <= hy + r; y += 1) {
      for (let x = hx - r; x <= hx + r; x += 1) {
        if (y < 0 || x < 0 || y >= level.h || x >= level.w) continue;
        const ddx = x - hx;
        const ddy = y - hy;
        if (ddx * ddx + ddy * ddy > r * r) continue;
        if (!los(hx, hy, x, y)) continue;
        lit[y][x] = true;
        explored[y][x] = true;
      }
    }
  }

  function rebuildDist() {
    distMap = GEN.bfs(level.kind, hero.x, hero.y);
  }

  function setTile(x, y) {
    hero.x = x;
    hero.y = y;
    if (!hero.moving) {
      hero.px = x;
      hero.py = y;
    }
    updateLight();
    rebuildDist();
    save();
  }

  function enterLevel(dlvl, at, seed) {
    if (dlvl === 0) {
      level = GEN.createTown();
      hero.dlvl = 0;
      const sx = at && at.x != null ? at.x : (hero.townX || level.start.x);
      const sy = at && at.y != null ? at.y : (hero.townY || level.start.y);
      hero.moving = false;
      path = [];
      makeExplored();
      spawnMonsters([]);
      setTile(sx, sy);
      hero.px = sx;
      hero.py = sy;
      mode = "play";
      showOverlay(null);
      refreshHud();
      return;
    }
    const used = seed != null ? seed : hero.seed + dlvl * 104729;
    let built = GEN.createLevel(dlvl, used, DATA);
    if (!built) built = GEN.createLevel(dlvl, (used + 17) >>> 0, DATA);
    if (!built) {
      toast("Could not build this floor. Try again.");
      return;
    }
    level = built;
    hero.dlvl = dlvl;
    hero.seed = seed != null ? (hero.seed || used) : hero.seed;
    const tile = at === "up" ? level.up : (at === "down" ? level.down : level.up);
    hero.moving = false;
    path = [];
    typed = "";
    target = null;
    makeExplored();
    spawnMonsters(level.monsters);
    setTile(tile.x, tile.y);
    hero.px = tile.x;
    hero.py = tile.y;
    mode = "play";
    showOverlay(null);
    refreshHud();
  }

  function chebyshev(ax, ay, bx, by) {
    return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
  }

  function inReach(mon) {
    if (!lit[mon.y] || !lit[mon.y][mon.x]) return false;
    return chebyshev(hero.x, hero.y, mon.x, mon.y) <= DATA.weapon.reach;
  }

  function addFx(kind, x, y, text) {
    fx.push({ kind: kind, x: x, y: y, text: text || "", life: 0.7 });
  }

  function kill(mon) {
    const gained = Math.round(mon.type.exp * (1 + (mon.type.level - hero.level) / 10));
    hero.xp += Math.max(1, gained);
    while (hero.level < DATA.xp.length && hero.xp >= xpNeed(hero.level)) {
      hero.xp -= xpNeed(hero.level);
      hero.level += 1;
      hero.points += 5;
      fillHero(hero);
      hero.life = hero.maxLife;
      hero.mana = hero.maxMana;
      toast(t("level") + " " + hero.level);
    }
    addFx("dead", mon.px, mon.py, "+" + gained);
    monsters = monsters.filter(function (m) { return m !== mon; });
    if (target === mon) target = null;
    typed = "";
    save();
    refreshHud();
  }

  function hitMonster(mon) {
    const dmg = rollHit(hero);
    mon.hp -= dmg;
    mon.hurt = 0.18;
    addFx("dmg", mon.px, mon.py, String(dmg));
    if (mon.hp <= 0) kill(mon);
    else {
      mon.raw = pickText(mon);
      mon.goal = norm(mon.raw, hero.name);
      mon.typed = "";
    }
  }

  function drink(i) {
    const item = hero.belt[i];
    if (!item || item.id !== "heal") return;
    const w = DATA.warrior;
    const extra = hero.maxLife / 8 + Math.random() * (hero.maxLife / 4);
    hero.life = Math.min(hero.maxLife, hero.life + extra * w.potLife);
    hero.belt[i] = null;
    save();
    refreshHud();
  }

  function healFull() {
    fillHero(hero);
    hero.life = hero.maxLife;
    hero.mana = hero.maxMana;
    toast(t("healed"));
    save();
    refreshHud();
  }

  function useStairs(kind) {
    if (level.dlvl === 0 && kind === KIND.stairsDown) {
      hero.townX = hero.x;
      hero.townY = hero.y;
      enterLevel(1, "up", hero.seed);
      return;
    }
    if (kind === KIND.stairsUp) {
      if (level.dlvl === 1) enterLevel(0, { x: hero.townX, y: hero.townY });
      else if (level.dlvl === 2) enterLevel(1, "down", hero.seed);
      return;
    }
    if (kind === KIND.stairsDown) {
      if (level.dlvl === 1) enterLevel(2, "up", hero.seed);
      else if (level.dlvl >= T.maxDlvl) {
        toast(t("trial"));
        const step = neighborsWalk(hero.x, hero.y);
        if (step) {
          path = [step];
          hero.moving = true;
        }
      }
    }
  }

  function neighborsWalk(x, y) {
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    for (let i = 0; i < dirs.length; i += 1) {
      const nx = x + dirs[i][0];
      const ny = y + dirs[i][1];
      if (ny >= 0 && nx >= 0 && ny < level.h && nx < level.w && GEN.walkable(level.kind[ny][nx])) return { x: nx, y: ny };
    }
    return null;
  }

  function pathTo(tx, ty) {
    if (ty < 0 || tx < 0 || ty >= level.h || tx >= level.w) return [];
    if (!GEN.walkable(level.kind[ty][tx]) && level.kind[ty][tx] !== KIND.building) return [];
    if (!GEN.walkable(level.kind[ty][tx])) {
      const around = neighborsWalk(tx, ty);
      if (!around) return [];
      tx = around.x;
      ty = around.y;
    }
    const dist = GEN.bfs(level.kind, hero.x, hero.y);
    if (dist[ty][tx] < 0) return [];
    const out = [];
    let x = tx;
    let y = ty;
    while (x !== hero.x || y !== hero.y) {
      out.push({ x: x, y: y });
      let best = dist[y][x];
      let nx = x;
      let ny = y;
      const nbs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (let i = 0; i < 4; i += 1) {
        const ax = x + nbs[i][0];
        const ay = y + nbs[i][1];
        if (ay < 0 || ax < 0 || ay >= level.h || ax >= level.w) continue;
        if (dist[ay][ax] >= 0 && dist[ay][ax] < best) {
          best = dist[ay][ax];
          nx = ax;
          ny = ay;
        }
      }
      if (nx === x && ny === y) break;
      x = nx;
      y = ny;
    }
    out.reverse();
    return out;
  }

  function clickWorld(sx, sy) {
    const iso = screenToIso(sx, sy);
    const tx = Math.round(iso.x);
    const ty = Math.round(iso.y);
    if (mode !== "play") return;
    if (level.npcs) {
      for (let i = 0; i < level.npcs.length; i += 1) {
        const n = level.npcs[i];
        if (Math.abs(n.x - tx) <= 1 && Math.abs(n.y - ty) <= 1 && n.id === "healer") {
          if (chebyshev(hero.x, hero.y, n.x, n.y) <= 2) { healFull(); return; }
        }
      }
    }
    path = pathTo(tx, ty);
    hero.moving = path.length > 0;
  }

  function iso(x, y) {
    return { x: (x - y) * (TW / 2), y: (x + y) * (TH / 2) };
  }
  function screenToIso(sx, sy) {
    const rect = canvas.getBoundingClientRect();
    const px = (sx - rect.left) * (canvas.width / rect.width) + cam.x - canvas.width / 2;
    const py = (sy - rect.top) * (canvas.height / rect.height) + cam.y - canvas.height / 2;
    return { x: (px / (TW / 2) + py / (TH / 2)) / 2, y: (py / (TH / 2) - px / (TW / 2)) / 2 };
  }

  function readySpell() {
    if (mode !== "play") return;
    if (hero.mana < T.manaCostSimplify) { toast(t("noMana")); return; }
    casting = !casting;
    chant = "";
    typed = "";
    els.spell.classList.toggle("is-ready", casting);
  }

  function castSimplify(mon) {
    if (!mon || hero.mana < T.manaCostSimplify) return;
    hero.mana -= T.manaCostSimplify;
    const lines = DATA.spells.simplify.lines;
    mon.raw = lines[Math.floor(Math.random() * lines.length)];
    mon.goal = norm(mon.raw, hero.name);
    mon.typed = "";
    mon.swapLeft = mon.swap ? mon.swap * (hero.dex / T.dexRef) : 0;
    casting = false;
    chant = "";
    els.spell.classList.remove("is-ready");
    addFx("spell", mon.px, mon.py, "!");
    save();
    refreshHud();
  }

  function nearestPrefix(ch) {
    const next = (typed + ch);
    let best = null;
    let bestD = 1e9;
    monsters.forEach(function (m) {
      if (!inReach(m)) return;
      if (m.goal.indexOf(next) !== 0) return;
      const d = (m.px - hero.px) * (m.px - hero.px) + (m.py - hero.py) * (m.py - hero.py);
      if (d < bestD) { bestD = d; best = m; }
    });
    return best;
  }

  function onKey(e) {
    if (mode === "dead" || els.create.hidden === false || els.title.hidden === false) return;
    if (els.char.hidden === false) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Tab" || e.key === " " || e.key === "'" || e.key === "/" || e.key === "Enter") e.preventDefault();
    if (e.key === "Enter") { readySpell(); return; }
    if (e.key >= "1" && e.key <= "8") { drink(Number(e.key) - 1); return; }
    if (e.key === "Backspace") {
      if (casting) chant = chant.slice(0, -1);
      else {
        typed = typed.slice(0, -1);
        if (target && target.typed) target.typed = target.typed.slice(0, -1);
      }
      return;
    }
    let ch = e.key;
    if (ch === " ") ch = " ";
    else if (ch.length !== 1) return;
    if (!/[a-zA-Z' ]/.test(ch)) return;
    ch = ch.toLowerCase();
    if (casting) {
      chant += ch;
      const hit = DATA.spells.simplify.lines.find(function (line) {
        return norm(chant, hero.name) === norm(line, hero.name);
      });
      if (hit) {
        let mon = target && inReach(target) ? target : null;
        if (!mon) {
          let best = null;
          let bestD = 1e9;
          monsters.forEach(function (m) {
            if (!lit[m.y] || !lit[m.y][m.x]) return;
            const d = chebyshev(hero.x, hero.y, m.x, m.y);
            if (d < bestD) { bestD = d; best = m; }
          });
          mon = best;
        }
        if (mon) castSimplify(mon);
        else { casting = false; chant = ""; els.spell.classList.remove("is-ready"); }
      }
      return;
    }
    const mon = nearestPrefix(ch);
    if (!mon) {
      if (target) target.hurt = 0.12;
      return;
    }
    target = mon;
    typed += ch;
    mon.typed = typed;
    addFx("spark", mon.px, mon.py, "");
    if (typed === mon.goal) {
      typed = "";
      mon.typed = "";
      hitMonster(mon);
    }
  }

  function stepWalk(dt) {
    if (!path.length) {
      hero.moving = false;
      return;
    }
    const next = path[0];
    const dx = next.x - hero.px;
    const dy = next.y - hero.py;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const step = T.walkSpeed * dt;
    if (dist <= step || dist < 0.02) {
      hero.px = next.x;
      hero.py = next.y;
      path.shift();
      const changed = hero.x !== next.x || hero.y !== next.y;
      hero.x = next.x;
      hero.y = next.y;
      if (changed) {
        updateLight();
        rebuildDist();
        const k = level.kind[hero.y][hero.x];
        if (k === KIND.stairsUp || k === KIND.stairsDown) useStairs(k);
      }
      if (!path.length) hero.moving = false;
    } else {
      hero.px += (dx / dist) * step;
      hero.py += (dy / dist) * step;
      hero.moving = true;
    }
  }

  function speedOf(mon) {
    if (mon.type.speed) return mon.type.speed;
    if (mon.type.ai === "zombie") return 0.55;
    if (mon.type.ai === "ranged") return 0.85;
    return 1;
  }

  function occupy(x, y, self) {
    if (x === hero.x && y === hero.y) return true;
    for (let i = 0; i < monsters.length; i += 1) {
      const m = monsters[i];
      if (m !== self && m.x === x && m.y === y) return true;
    }
    return false;
  }

  function monsterHitHero(mon) {
    const chance = Math.max(15, 30 + mon.type.toHit + 2 * (mon.type.level - hero.level));
    if (Math.random() * 100 > chance) return;
    const dmg = mon.type.dmgMin + Math.floor(Math.random() * (mon.type.dmgMax - mon.type.dmgMin + 1));
    hero.life -= dmg;
    addFx("hurt", hero.px, hero.py, String(dmg));
    if (hero.life <= 0) {
      hero.life = 0;
      mode = "dead";
      path = [];
      showOverlay("dead");
      save();
    }
    refreshHud();
  }

  function stepMonsters(dt) {
    monsters.forEach(function (m) {
      if (m.hurt > 0) m.hurt -= dt;
      if (m.swap && lit[m.y] && lit[m.y][m.x]) {
        m.swapLeft -= dt;
        if (m.swapLeft <= 0) {
          m.raw = pickText(m);
          m.goal = norm(m.raw, hero.name);
          m.typed = "";
          if (target === m) typed = "";
          m.swapLeft = m.swap * (hero.dex / T.dexRef);
        }
      }
      if (lit[m.y] && lit[m.y][m.x]) m.awake = true;
      if (!m.awake) return;
      m.cooldown -= dt;
      const range = chebyshev(m.x, m.y, hero.x, hero.y);
      if (m.type.ai === "ranged" && range <= 8 && range > 1 && los(m.x, m.y, hero.x, hero.y)) {
        if (m.cooldown <= 0) {
          monsterHitHero(m);
          m.cooldown = T.meleeCooldown;
        }
        return;
      }
      if (range <= 1) {
        if (m.cooldown <= 0) {
          monsterHitHero(m);
          m.cooldown = T.meleeCooldown;
        }
        return;
      }
      const spd = speedOf(m) * 2.4 * dt;
      let nx = m.x;
      let ny = m.y;
      let best = distMap[m.y] ? distMap[m.y][m.x] : -1;
      const nbs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (let i = 0; i < 4; i += 1) {
        const ax = m.x + nbs[i][0];
        const ay = m.y + nbs[i][1];
        if (ay < 0 || ax < 0 || ay >= level.h || ax >= level.w) continue;
        if (!GEN.walkable(level.kind[ay][ax])) continue;
        if (occupy(ax, ay, m)) continue;
        const d = distMap[ay] ? distMap[ay][ax] : -1;
        if (d >= 0 && (best < 0 || d < best)) { best = d; nx = ax; ny = ay; }
      }
      const tdx = nx - m.px;
      const tdy = ny - m.py;
      const td = Math.sqrt(tdx * tdx + tdy * tdy);
      if (td <= spd || td < 0.02) {
        m.px = nx;
        m.py = ny;
        m.x = nx;
        m.y = ny;
      } else {
        m.px += (tdx / td) * spd;
        m.py += (tdy / td) * spd;
      }
    });
  }

  function drawDiamond(x, y, color, h) {
    const p = iso(x, y);
    const sx = p.x - cam.x + canvas.width / 2;
    const sy = p.y - cam.y + canvas.height / 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + TW / 2, sy + TH / 2);
    ctx.lineTo(sx, sy + TH);
    ctx.lineTo(sx - TW / 2, sy + TH / 2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (h) {
      ctx.beginPath();
      ctx.moveTo(sx - TW / 2, sy + TH / 2);
      ctx.lineTo(sx - TW / 2, sy + TH / 2 - h);
      ctx.lineTo(sx, sy - h);
      ctx.lineTo(sx + TW / 2, sy + TH / 2 - h);
      ctx.lineTo(sx + TW / 2, sy + TH / 2);
      ctx.lineTo(sx, sy + TH);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(sx, sy - h);
      ctx.lineTo(sx + TW / 2, sy + TH / 2 - h);
      ctx.lineTo(sx, sy + TH - h);
      ctx.lineTo(sx - TW / 2, sy + TH / 2 - h);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
    return { sx: sx, sy: sy };
  }

  function tileColor(k, x, y, seen) {
    const shade = seen ? 1 : 0.38;
    let c = "#1a120c";
    if (k === KIND.floor) c = (x + y) % 2 ? "#c4b49a" : "#b7a68a";
    if (k === KIND.wall || k === KIND.building) c = "#5c4a3a";
    if (k === KIND.pillar) c = "#8a7358";
    if (k === KIND.dirt) c = "#241810";
    if (k === KIND.stairsUp) c = "#d4c48a";
    if (k === KIND.stairsDown) c = "#8a3030";
    if (k === KIND.door) c = "#6a5340";
    if (!seen) {
      c = "#0a0806";
    } else if (shade < 1) {
      c = "#3a3028";
    }
    return c;
  }

  function render() {
    ctx.fillStyle = "#070605";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!level) return;
    const hp = iso(hero.px, hero.py);
    cam.x = hp.x;
    cam.y = hp.y - 20;
    const order = [];
    for (let y = 0; y < level.h; y += 1) {
      for (let x = 0; x < level.w; x += 1) {
        if (!explored[y][x] && level.dlvl !== 0) continue;
        order.push({ x: x, y: y, s: x + y });
      }
    }
    order.sort(function (a, b) { return a.s - b.s; });
    order.forEach(function (t) {
      const k = level.kind[t.y][t.x];
      const seen = lit[t.y][t.x];
      const wall = k === KIND.wall || k === KIND.building || k === KIND.pillar;
      drawDiamond(t.x, t.y, tileColor(k, t.x, t.y, seen), wall ? (k === KIND.building ? 28 : 18) : 0);
    });
    if (level.buildings) {
      ctx.font = "600 11px DM Sans, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#f5e6c8";
      level.buildings.forEach(function (b) {
        const p = iso(b.x + b.w / 2, b.y + b.h / 2);
        ctx.fillText(b.label, p.x - cam.x + canvas.width / 2, p.y - cam.y + canvas.height / 2 - 30);
      });
    }
    monsters.forEach(function (m) {
      if (!explored[m.y][m.x]) return;
      const p = drawDiamond(m.px, m.py, lit[m.y][m.x] ? m.type.color : "#2a2420", 10);
      if (!lit[m.y][m.x]) return;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy + 6, 7, 0, Math.PI * 2);
      ctx.fillStyle = m.hurt > 0 ? "#fff" : m.type.color;
      ctx.fill();
    });
    const heroP = iso(hero.px, hero.py);
    const hsx = heroP.x - cam.x + canvas.width / 2;
    const hsy = heroP.y - cam.y + canvas.height / 2;
    ctx.beginPath();
    ctx.moveTo(hsx, hsy + 4);
    ctx.lineTo(hsx + 10, hsy + 18);
    ctx.lineTo(hsx - 10, hsy + 18);
    ctx.closePath();
    ctx.fillStyle = "#6ee7c5";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hsx, hsy + 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#f2d2b6";
    ctx.fill();

    ctx.textAlign = "center";
    ctx.font = "600 12px DM Sans, sans-serif";
    monsters.forEach(function (m) {
      if (!inReach(m)) return;
      const p = iso(m.px, m.py);
      const sx = p.x - cam.x + canvas.width / 2;
      const sy = p.y - cam.y + canvas.height / 2 - 28;
      const shown = m.goal;
      const chunks = Math.max(1, Math.ceil(m.hp / avgHit(hero)));
      const left = m.typed.length;
      ctx.fillStyle = "rgba(8,8,12,0.82)";
      const w = Math.min(280, 18 + shown.length * 7);
      ctx.fillRect(sx - w / 2, sy - 12, w, 20);
      ctx.textAlign = "left";
      ctx.fillStyle = "#9aa3b2";
      ctx.fillText(shown, sx - w / 2 + 6, sy + 3);
      ctx.fillStyle = "#6ee7c5";
      ctx.fillText(shown.slice(0, left), sx - w / 2 + 6, sy + 3);
      if (chunks > 1) {
        ctx.fillStyle = "#fbbf24";
        ctx.textAlign = "right";
        ctx.fillText(String(chunks), sx + w / 2 - 6, sy + 3);
      }
      if (m.swap && m.swapLeft > 0) {
        const tot = m.swap * (hero.dex / T.dexRef);
        ctx.fillStyle = "#7f1d1d";
        ctx.fillRect(sx - w / 2, sy + 8, w, 3);
        ctx.fillStyle = "#f87171";
        ctx.fillRect(sx - w / 2, sy + 8, w * Math.max(0, m.swapLeft / tot), 3);
      }
    });
    if (casting) {
      ctx.fillStyle = "rgba(30,58,138,0.9)";
      ctx.fillRect(hsx - 90, hsy - 46, 180, 22);
      ctx.fillStyle = "#dbeafe";
      ctx.textAlign = "center";
      ctx.fillText(chant || t("simplify"), hsx, hsy - 30);
    }
    fx.forEach(function (f) {
      const p = iso(f.x, f.y);
      const sx = p.x - cam.x + canvas.width / 2;
      const sy = p.y - cam.y + canvas.height / 2 - (1 - f.life) * 24;
      ctx.globalAlpha = Math.max(0, f.life / 0.7);
      ctx.fillStyle = f.kind === "hurt" ? "#fca5a5" : "#fde68a";
      ctx.textAlign = "center";
      ctx.fillText(f.text, sx, sy);
      if (f.kind === "spark") {
        ctx.fillStyle = "#6ee7c5";
        ctx.fillRect(sx, sy + 20, 3, 3);
      }
      ctx.globalAlpha = 1;
    });
  }

  function refreshHud() {
    if (!hero) return;
    els.hud.hidden = mode !== "play" && mode !== "char";
    const theme = DATA.themes[hero.dlvl];
    els.place.textContent = hero.dlvl === 0 ? t("town") : t("floor", { n: hero.dlvl, theme: theme ? theme.name : "" });
    const need = xpNeed(hero.level);
    const pct = need ? Math.min(100, (hero.xp / need) * 100) : 0;
    els.xpBar.style.width = pct + "%";
    els.xp.setAttribute("aria-valuenow", String(hero.xp));
    els.xp.setAttribute("aria-valuemax", String(need));
    els.xpText.textContent = t("level") + " " + hero.level + "  " + hero.xp + " / " + need;
    els.life.textContent = Math.max(0, Math.ceil(hero.life)) + "/" + hero.maxLife;
    els.mana.textContent = Math.max(0, Math.ceil(hero.mana)) + "/" + hero.maxMana;
    els.spell.textContent = t("simplify") + "  " + T.manaCostSimplify;
    els.charBtn.textContent = t("character");
    els.belt.innerHTML = "";
    hero.belt.forEach(function (item, i) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hell-slot";
      const kbd = document.createElement("kbd");
      kbd.textContent = String(i + 1);
      btn.appendChild(kbd);
      if (item && item.id === "heal") btn.appendChild(document.createTextNode("HP"));
      btn.addEventListener("click", function () { drink(i); });
      els.belt.appendChild(btn);
    });
    document.getElementById("btn-continue").textContent = t("continue");
    document.getElementById("btn-new").textContent = t("newHero");
    document.getElementById("btn-create").textContent = t("enterTown");
    document.getElementById("btn-create-back").textContent = t("back");
    document.getElementById("btn-char-close").textContent = t("close");
    document.getElementById("btn-town").textContent = t("returnTown");
    els.create.querySelector("h2").textContent = DATA.warrior.name;
    els.create.querySelector(".hell-card-lead").textContent = t("warriorLead");
    els.dead.querySelector("h2").textContent = t("died");
    els.dead.querySelector(".hell-card-lead").textContent = t("diedLead");
  }

  function statBlock(target, editable) {
    target.innerHTML = "";
    const rows = [
      ["str", hero ? hero.str : DATA.warrior.str, DATA.warrior.maxStr],
      ["mag", hero ? hero.mag : DATA.warrior.mag, DATA.warrior.maxMag],
      ["dex", hero ? hero.dex : DATA.warrior.dex, DATA.warrior.maxDex],
      ["vit", hero ? hero.vit : DATA.warrior.vit, DATA.warrior.maxVit]
    ];
    const life = hero ? hero.maxLife : maxLife(newHero("Hero"));
    const mana = hero ? hero.maxMana : maxMana(newHero("Hero"));
    function add(label, value, key, max) {
      const dt = document.createElement("dt");
      dt.textContent = t(label);
      const dd = document.createElement("dd");
      dd.textContent = String(value);
      if (editable && key && hero.points > 0 && hero[key] < max) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hell-plus";
        btn.textContent = "+";
        btn.addEventListener("click", function () {
          if (hero.points <= 0 || hero[key] >= max) return;
          hero[key] += 1;
          hero.points -= 1;
          const oldMaxL = hero.maxLife;
          const oldMaxM = hero.maxMana;
          fillHero(hero);
          hero.life += hero.maxLife - oldMaxL;
          hero.mana += hero.maxMana - oldMaxM;
          save();
          openChar();
        });
        dd.appendChild(btn);
      }
      target.appendChild(dt);
      target.appendChild(dd);
    }
    add("life", life);
    add("mana", mana);
    rows.forEach(function (r) { add(r[0], r[1], r[0], r[2]); });
  }

  function openChar() {
    if (!hero) return;
    mode = "char";
    showOverlay("char");
    els.charTitle.textContent = hero.name + " · " + t("level") + " " + hero.level;
    els.charPoints.textContent = t("points", { n: hero.points });
    statBlock(els.charStats, true);
  }

  function applyStaticUi() {
    refreshHud();
    statBlock(els.createStats, false);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(640, Math.floor(rect.width * dpr));
    canvas.height = Math.max(360, Math.floor(rect.height * dpr));
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
    last = ts;
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) els.toast.hidden = true;
    }
    if (mode === "play" && level) {
      if (hold) {
        const isoT = screenToIso(mouse.x, mouse.y);
        path = pathTo(Math.round(isoT.x), Math.round(isoT.y));
        hero.moving = path.length > 0;
      }
      stepWalk(dt);
      stepMonsters(dt);
      fx = fx.filter(function (f) {
        f.life -= dt;
        return f.life > 0;
      });
    }
    render();
    window.requestAnimationFrame(loop);
  }

  canvas.addEventListener("mousedown", function (e) {
    if (e.button === 0) {
      hold = true;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      clickWorld(e.clientX, e.clientY);
    }
  });
  window.addEventListener("mouseup", function () { hold = false; });
  canvas.addEventListener("mousemove", function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  canvas.addEventListener("contextmenu", function (e) {
    e.preventDefault();
    readySpell();
  });
  window.addEventListener("keydown", onKey);
  window.addEventListener("blur", function () {
    if (mode === "play") hold = false;
  });
  window.addEventListener("resize", resize);
  window.addEventListener("rjca:langchange", applyStaticUi);

  document.getElementById("btn-new").addEventListener("click", function () {
    showOverlay("create");
    statBlock(els.createStats, false);
    els.name.focus();
  });
  document.getElementById("btn-create-back").addEventListener("click", function () {
    showOverlay("title");
  });
  document.getElementById("btn-create").addEventListener("click", function () {
    hero = newHero(els.name.value);
    enterLevel(0);
  });
  document.getElementById("btn-continue").addEventListener("click", function () {
    hero = loadSave();
    if (!hero) return;
    if (hero.dlvl > 0) {
      const px = hero.x;
      const py = hero.y;
      enterLevel(hero.dlvl, "up", hero.seed);
      if (py >= 0 && px >= 0 && py < level.h && px < level.w && GEN.walkable(level.kind[py][px])) {
        hero.moving = false;
        path = [];
        setTile(px, py);
        hero.px = px;
        hero.py = py;
      }
    } else enterLevel(0, { x: hero.x, y: hero.y });
  });
  els.charBtn.addEventListener("click", openChar);
  els.spell.addEventListener("click", readySpell);
  document.getElementById("btn-char-close").addEventListener("click", function () {
    mode = "play";
    showOverlay(null);
    refreshHud();
  });
  document.getElementById("btn-town").addEventListener("click", function () {
    fillHero(hero);
    hero.life = hero.maxLife;
    hero.mana = hero.maxMana;
    enterLevel(0, { x: hero.townX, y: hero.townY });
  });

  const saved = loadSave();
  document.getElementById("btn-continue").hidden = !saved;
  const params = new URLSearchParams(window.location.search);
  const qLvl = Number(params.get("dlvl") || 0);
  const qSeed = params.get("seed");
  resize();
  applyStaticUi();
  window.requestAnimationFrame(function (ts) {
    last = ts;
    window.requestAnimationFrame(loop);
  });
  if (qLvl >= 1 && qLvl <= 2) {
    hero = saved || newHero("Hero");
    hero.seed = qSeed ? (Number(qSeed) >>> 0) : hero.seed;
    enterLevel(qLvl, "up", hero.seed);
  }
})();
