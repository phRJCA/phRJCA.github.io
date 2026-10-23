/* Ported and modified from DevilutionX Source/levels/drlg_l1.cpp and engine/random.cpp
   (Sustainable Use License 1.0). */
(function () {
  const DMAX = 40;
  const WALK = 80;
  const KIND = {
    dirt: 0,
    floor: 1,
    wall: 2,
    door: 3,
    stairsUp: 4,
    stairsDown: 5,
    pillar: 6,
    building: 7
  };

  const Tile = { VWall: 1, HWall: 2, Corner: 3, DWall: 4, Floor: 13, Dirt: 22, HArch: 12, VArch: 11, HDoor: 26, VDoor: 25, Pillar: 15 };

  function Rng(seed) {
    this.seed = seed >>> 0;
  }
  Rng.prototype.next = function () {
    this.seed = (Math.imul(this.seed, 0x015A4E35) + 1) >>> 0;
    return this.seed;
  };
  Rng.prototype.advance = function () {
    const n = this.next() | 0;
    return n === -2147483648 ? n : Math.abs(n);
  };
  Rng.prototype.rnd = function (v) {
    if (v <= 0) return 0;
    if (v <= 0x7FFF) return ((this.advance() >> 16) % v + v) % v;
    return (this.advance() % v + v) % v;
  };
  Rng.prototype.flip = function (freq) {
    return this.rnd(freq == null ? 2 : freq) === 0;
  };
  Rng.prototype.between = function (a, b) {
    if (b <= a) return a;
    return a + this.rnd(b - a + 1);
  };

  function grid(n, fill) {
    const out = new Array(n);
    for (let y = 0; y < n; y += 1) {
      out[y] = new Array(n);
      for (let x = 0; x < n; x += 1) out[y][x] = fill;
    }
    return out;
  }

  function mapRoom(mask, room) {
    const x0 = Math.max(0, room.x);
    const y0 = Math.max(0, room.y);
    const x1 = Math.min(DMAX, room.x + room.w);
    const y1 = Math.min(DMAX, room.y + room.h);
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) mask[y][x] = 1;
    }
  }

  function checkRoom(mask, room) {
    for (let j = 0; j < room.h; j += 1) {
      for (let i = 0; i < room.w; i += 1) {
        const x = room.x + i;
        const y = room.y + j;
        if (x < 0 || x >= DMAX || y < 0 || y >= DMAX) return false;
        if (mask[y][x]) return false;
      }
    }
    return true;
  }

  function generateRoom(rng, mask, area, verticalLayout) {
    const rotate = rng.flip(4);
    verticalLayout = (!verticalLayout && rotate) || (verticalLayout && !rotate);

    let place1 = false;
    let room1 = { x: area.x, y: area.y, w: 2, h: 2 };
    for (let n = 0; n < 20; n += 1) {
      const w = (rng.rnd(5) + 2) & ~1;
      const h = (rng.rnd(5) + 2) & ~1;
      room1 = { x: area.x, y: area.y, w: w, h: h };
      if (verticalLayout) {
        room1.x += -w;
        room1.y += Math.floor(area.h / 2) - Math.floor(h / 2);
        place1 = checkRoom(mask, { x: room1.x - 1, y: room1.y - 1, w: h + 2, h: w + 1 });
      } else {
        room1.x += Math.floor(area.w / 2) - Math.floor(w / 2);
        room1.y += -h;
        place1 = checkRoom(mask, { x: room1.x - 1, y: room1.y - 1, w: w + 2, h: h + 1 });
      }
      if (place1) break;
    }
    if (place1) {
      mapRoom(mask, {
        x: room1.x,
        y: room1.y,
        w: Math.min(DMAX - room1.x, room1.w),
        h: Math.min(DMAX - room1.y, room1.h)
      });
    }

    const room2 = { x: room1.x, y: room1.y, w: room1.w, h: room1.h };
    let place2 = false;
    if (verticalLayout) {
      room2.x = area.x + area.w;
      place2 = checkRoom(mask, { x: room2.x, y: room2.y - 1, w: room2.w + 1, h: room2.h + 2 });
    } else {
      room2.y = area.y + area.h;
      place2 = checkRoom(mask, { x: room2.x - 1, y: room2.y, w: room2.w + 2, h: room2.h + 1 });
    }
    if (place2) mapRoom(mask, room2);
    if (place1) generateRoom(rng, mask, room1, !verticalLayout);
    if (place2) generateRoom(rng, mask, room2, !verticalLayout);
  }

  function firstRoom(rng) {
    const mask = grid(DMAX, 0);
    const vertical = rng.flip();
    let c1 = !rng.flip();
    let c2 = !rng.flip();
    let c3 = !rng.flip();
    if (!c1 || !c3) c2 = true;

    let chamber1 = { x: 1, y: 15, w: 10, h: 10 };
    const chamber2 = { x: 15, y: 15, w: 10, h: 10 };
    let chamber3 = { x: 29, y: 15, w: 10, h: 10 };
    let hallway = { x: 1, y: 17, w: 38, h: 6 };
    if (!c1) {
      hallway.x += 17;
      hallway.w -= 17;
    }
    if (!c3) hallway.w -= 16;
    if (vertical) {
      const swap = function (r) {
        const t = r.x; r.x = r.y; r.y = t;
        const s = r.w; r.w = r.h; r.h = s;
      };
      swap(chamber1);
      swap(chamber3);
      swap(hallway);
    }
    if (c1) mapRoom(mask, chamber1);
    if (c2) mapRoom(mask, chamber2);
    if (c3) mapRoom(mask, chamber3);
    mapRoom(mask, hallway);
    if (c1) generateRoom(rng, mask, chamber1, vertical);
    if (c2) generateRoom(rng, mask, chamber2, vertical);
    if (c3) generateRoom(rng, mask, chamber3, vertical);
    let area = 0;
    for (let y = 0; y < DMAX; y += 1) {
      for (let x = 0; x < DMAX; x += 1) if (mask[y][x]) area += 1;
    }
    return { mask: mask, area: area, vertical: vertical, c1: c1, c2: c2, c3: c3 };
  }

  function makeDmt(mask) {
    const dungeon = grid(DMAX, Tile.Dirt);
    for (let j = 0; j < DMAX - 1; j += 1) {
      for (let i = 0; i < DMAX - 1; i += 1) {
        if (mask[j][i]) dungeon[j][i] = Tile.Floor;
        else if (!mask[j + 1][i + 1] && mask[j + 1][i] && mask[j][i + 1]) dungeon[j][i] = Tile.Floor;
        else if (mask[j + 1][i + 1] && mask[j + 1][i] && mask[j][i + 1]) dungeon[j][i] = Tile.Corner;
        else if (mask[j + 1][i]) dungeon[j][i] = Tile.HWall;
        else if (mask[j][i + 1]) dungeon[j][i] = Tile.VWall;
        else if (mask[j + 1][i + 1]) dungeon[j][i] = Tile.DWall;
        else dungeon[j][i] = Tile.Dirt;
      }
    }
    return dungeon;
  }

  function fillChambers(dungeon, layout) {
    function chamber(x, y) {
      for (let j = 1; j < 11; j += 1) {
        for (let i = 1; i < 11; i += 1) dungeon[y + j][x + i] = Tile.Floor;
      }
      dungeon[y + 4][x + 4] = Tile.Pillar;
      dungeon[y + 4][x + 7] = Tile.Pillar;
      dungeon[y + 7][x + 4] = Tile.Pillar;
      dungeon[y + 7][x + 7] = Tile.Pillar;
    }
    let p1 = { x: 0, y: 14 };
    let p3 = { x: 28, y: 14 };
    if (layout.vertical) {
      p1 = { x: 14, y: 0 };
      p3 = { x: 14, y: 28 };
    }
    if (layout.c1) chamber(p1.x, p1.y);
    if (layout.c2) chamber(14, 14);
    if (layout.c3) chamber(p3.x, p3.y);
  }

  function addWalls(rng, dungeon) {
    function horizOk(x, y) {
      let len = 1;
      while (x + len < DMAX && dungeon[y][x + len] === Tile.Floor) {
        if (y < 1 || y + 1 >= DMAX) break;
        if (dungeon[y - 1][x + len] !== Tile.Floor || dungeon[y + 1][x + len] !== Tile.Floor) break;
        len += 1;
      }
      return len > 2 ? len : -1;
    }
    function vertOk(x, y) {
      let len = 1;
      while (y + len < DMAX && dungeon[y + len][x] === Tile.Floor) {
        if (x < 1 || x + 1 >= DMAX) break;
        if (dungeon[y + len][x - 1] !== Tile.Floor || dungeon[y + len][x + 1] !== Tile.Floor) break;
        len += 1;
      }
      return len > 2 ? len : -1;
    }
    function horiz(x, y, start, maxX) {
      let wall = rng.rnd(4) === 2 ? Tile.HArch : Tile.HWall;
      let door = wall === Tile.HArch ? Tile.HArch : Tile.HDoor;
      dungeon[y][x] = start === Tile.DWall ? Tile.DWall : (wall === Tile.HArch ? Tile.HArch : Tile.HWall);
      for (let i = 1; i < maxX; i += 1) dungeon[y][x + i] = wall;
      dungeon[y][x + rng.rnd(maxX - 1) + 1] = door;
    }
    function vert(x, y, start, maxY) {
      let wall = rng.rnd(4) === 2 ? Tile.VArch : Tile.VWall;
      let door = wall === Tile.VArch ? Tile.VArch : Tile.VDoor;
      dungeon[y][x] = start === Tile.DWall ? Tile.DWall : (wall === Tile.VArch ? Tile.VArch : Tile.VWall);
      for (let i = 1; i < maxY; i += 1) dungeon[y + i][x] = wall;
      dungeon[y + rng.rnd(maxY - 1) + 1][x] = door;
    }
    for (let j = 1; j < DMAX - 1; j += 1) {
      for (let i = 1; i < DMAX - 1; i += 1) {
        const t = dungeon[j][i];
        if (t === Tile.Corner || t === Tile.HWall) {
          const mx = horizOk(i, j);
          if (mx !== -1) horiz(i, j, Tile.HWall, mx);
        }
        if (dungeon[j][i] === Tile.Corner || dungeon[j][i] === Tile.VWall) {
          const my = vertOk(i, j);
          if (my !== -1) vert(i, j, Tile.VWall, my);
        }
      }
    }
  }

  function megaKind(tile) {
    if (tile === Tile.Floor || tile === Tile.HArch || tile === Tile.VArch || tile === Tile.HDoor || tile === Tile.VDoor) return KIND.floor;
    if (tile === Tile.Pillar) return KIND.pillar;
    if (tile === Tile.Dirt) return KIND.dirt;
    return KIND.wall;
  }

  function walkableKind(k) {
    return k === KIND.floor || k === KIND.door || k === KIND.stairsUp || k === KIND.stairsDown;
  }

  function expand(dungeon) {
    const kind = grid(WALK, KIND.dirt);
    for (let j = 0; j < DMAX; j += 1) {
      for (let i = 0; i < DMAX; i += 1) {
        const k = megaKind(dungeon[j][i]);
        kind[j * 2][i * 2] = k;
        kind[j * 2][i * 2 + 1] = k === KIND.pillar ? KIND.floor : k;
        kind[j * 2 + 1][i * 2] = k === KIND.pillar ? KIND.floor : k;
        kind[j * 2 + 1][i * 2 + 1] = k === KIND.pillar ? KIND.floor : k;
        if (k === KIND.pillar) kind[j * 2][i * 2] = KIND.pillar;
      }
    }
    return kind;
  }

  function neighbors(x, y) {
    return [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
  }

  function bfs(kind, sx, sy) {
    const dist = grid(WALK, -1);
    if (!walkableKind(kind[sy][sx])) return dist;
    const q = [[sx, sy]];
    dist[sy][sx] = 0;
    for (let i = 0; i < q.length; i += 1) {
      const x = q[i][0];
      const y = q[i][1];
      const d = dist[y][x] + 1;
      const nbs = neighbors(x, y);
      for (let n = 0; n < 4; n += 1) {
        const nx = nbs[n][0];
        const ny = nbs[n][1];
        if (nx < 0 || ny < 0 || nx >= WALK || ny >= WALK) continue;
        if (dist[ny][nx] !== -1) continue;
        if (!walkableKind(kind[ny][nx])) continue;
        dist[ny][nx] = d;
        q.push([nx, ny]);
      }
    }
    return dist;
  }

  function findPatch(kind, rng, w, h) {
    const spots = [];
    for (let y = 4; y < WALK - h - 4; y += 1) {
      for (let x = 4; x < WALK - w - 4; x += 1) {
        let ok = true;
        for (let j = 0; j < h && ok; j += 1) {
          for (let i = 0; i < w; i += 1) {
            if (kind[y + j][x + i] !== KIND.floor) { ok = false; break; }
          }
        }
        if (ok) spots.push({ x: x, y: y });
      }
    }
    if (!spots.length) return null;
    return spots[rng.rnd(spots.length)];
  }

  function placeStairs(kind, rng, minDist) {
    const upPatch = findPatch(kind, rng, 3, 3);
    if (!upPatch) return null;
    const up = { x: upPatch.x + 1, y: upPatch.y + 1 };
    kind[up.y][up.x] = KIND.stairsUp;
    const dist = bfs(kind, up.x, up.y);
    const downs = [];
    for (let y = 4; y < WALK - 5; y += 1) {
      for (let x = 4; x < WALK - 5; x += 1) {
        if (kind[y][x] !== KIND.floor) continue;
        if (dist[y][x] < minDist) continue;
        let ok = true;
        for (let j = 0; j < 3 && ok; j += 1) {
          for (let i = 0; i < 3; i += 1) {
            if (kind[y + j - 1][x + i - 1] !== KIND.floor && !(i === 1 && j === 1)) { ok = false; break; }
          }
        }
        if (ok) downs.push({ x: x, y: y, d: dist[y][x] });
      }
    }
    if (!downs.length) {
      kind[up.y][up.x] = KIND.floor;
      return null;
    }
    const down = downs[rng.rnd(downs.length)];
    kind[down.y][down.x] = KIND.stairsDown;
    return { up: up, down: down };
  }

  function pickTypes(rng, dlvl, data) {
    const pool = data.monsters.filter(function (m) {
      return m.minDun <= dlvl && m.maxDun >= dlvl;
    });
    const chosen = [];
    let images = 0;
    const bag = pool.slice();
    while (bag.length && chosen.length < 8 && images < 4000) {
      const i = rng.rnd(bag.length);
      const m = bag[i];
      bag.splice(i, 1);
      if (m.image > 4000 - images) continue;
      chosen.push(m);
      images += m.image;
    }
    if (!chosen.length && pool.length) chosen.push(pool[0]);
    return chosen;
  }

  function placeMonsters(rng, kind, stairs, types, dlvl, tuning) {
    const walk = [];
    for (let y = 0; y < WALK; y += 1) {
      for (let x = 0; x < WALK; x += 1) {
        if (kind[y][x] === KIND.floor) walk.push({ x: x, y: y });
      }
    }
    const dist = bfs(kind, stairs.up.x, stairs.up.y);
    const far = walk.filter(function (p) {
      return dist[p.y][p.x] >= tuning.spawnSight;
    });
    let want = Math.floor(walk.length / tuning.monsterDivisor);
    if (want < 8) want = 8;
    if (want > 40) want = 40;
    const placed = [];
    const used = {};
    let guard = 0;
    while (placed.length < want && guard < 400) {
      guard += 1;
      const type = types[rng.rnd(types.length)];
      let n = 1;
      if (dlvl === 2) n = rng.flip() ? 1 : rng.rnd(2) + 2;
      const origin = far[rng.rnd(far.length)];
      if (!origin) break;
      for (let i = 0; i < n; i += 1) {
        const spot = i === 0 ? origin : { x: origin.x + rng.rnd(7) - 3, y: origin.y + rng.rnd(7) - 3 };
        const key = spot.x + "," + spot.y;
        if (spot.x < 1 || spot.y < 1 || spot.x >= WALK - 1 || spot.y >= WALK - 1) continue;
        if (kind[spot.y][spot.x] !== KIND.floor || used[key]) continue;
        used[key] = true;
        placed.push({ type: type.id, x: spot.x, y: spot.y });
        if (placed.length >= want) break;
      }
    }
    return placed;
  }

  function createLevel(dlvl, seed, data) {
    const tuning = data.tuning;
    const minArea = dlvl === 1 ? 533 : 693;
    let rng = new Rng(seed >>> 0 || 1);
    for (let attempt = 0; attempt < 48; attempt += 1) {
      if (attempt) rng = new Rng((seed + attempt * 7919) >>> 0);
      const layout = firstRoom(rng);
      if (layout.area < minArea) continue;
      const dungeon = makeDmt(layout.mask);
      fillChambers(dungeon, layout);
      addWalls(rng, dungeon);
      const kind = expand(dungeon);
      const stairs = placeStairs(kind, rng, tuning.stairMinDist);
      if (!stairs) continue;
      const types = pickTypes(rng, dlvl, data);
      const monsters = placeMonsters(rng, kind, stairs, types, dlvl, tuning);
      return {
        w: WALK,
        h: WALK,
        kind: kind,
        up: stairs.up,
        down: stairs.down,
        monsters: monsters,
        dlvl: dlvl,
        seed: seed,
        types: types.map(function (t) { return t.id; })
      };
    }
    return fallbackLevel(dlvl, seed, data);
  }

  function fallbackLevel(dlvl, seed, data) {
    const kind = grid(WALK, KIND.dirt);
    rect(kind, 8, 8, 64, 64, KIND.floor);
    const up = { x: 16, y: 16 };
    const down = { x: 60, y: 60 };
    kind[up.y][up.x] = KIND.stairsUp;
    kind[down.y][down.x] = KIND.stairsDown;
    const rng = new Rng((seed || 1) >>> 0);
    const types = pickTypes(rng, dlvl, data);
    const stairs = { up: up, down: down };
    return {
      w: WALK,
      h: WALK,
      kind: kind,
      up: up,
      down: down,
      monsters: placeMonsters(rng, kind, stairs, types, dlvl, data.tuning),
      dlvl: dlvl,
      seed: seed,
      types: types.map(function (t) { return t.id; })
    };
  }

  function rect(kind, x, y, w, h, k) {
    for (let j = 0; j < h; j += 1) {
      for (let i = 0; i < w; i += 1) kind[y + j][x + i] = k;
    }
  }

  function createTown() {
    const w = 40;
    const h = 40;
    const kind = grid(w, KIND.dirt);
    rect(kind, 6, 8, 28, 24, KIND.floor);
    rect(kind, 16, 3, 8, 8, KIND.floor);
    rect(kind, 4, 14, 6, 8, KIND.building);
    rect(kind, 30, 12, 6, 8, KIND.building);
    rect(kind, 14, 26, 8, 6, KIND.building);
    rect(kind, 17, 2, 6, 5, KIND.building);
    kind[7][19] = KIND.stairsDown;
    kind[7][20] = KIND.floor;
    kind[18][7] = KIND.floor;
    kind[16][33] = KIND.floor;
    kind[18][16] = KIND.floor;
    return {
      w: w,
      h: h,
      kind: kind,
      up: null,
      down: { x: 19, y: 7 },
      start: { x: 20, y: 20 },
      npcs: [{ id: "healer", x: 33, y: 16, title: "Healer" }],
      buildings: [
        { x: 4, y: 14, w: 6, h: 8, label: "Smith" },
        { x: 30, y: 12, w: 6, h: 8, label: "Healer" },
        { x: 14, y: 26, w: 8, h: 6, label: "Inn" },
        { x: 17, y: 2, w: 6, h: 5, label: "Cathedral" }
      ],
      monsters: [],
      dlvl: 0,
      seed: 0
    };
  }

  window.LANGUAGE_HELL_GEN = {
    KIND: KIND,
    walkable: walkableKind,
    bfs: bfs,
    createLevel: createLevel,
    createTown: createTown,
    Rng: Rng
  };
})();
