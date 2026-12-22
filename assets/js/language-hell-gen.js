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
    building: 7,
    grate: 8,
    grass: 9,
    water: 10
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
    if (tile === Tile.HDoor || tile === Tile.VDoor) return KIND.door;
    if (tile === Tile.Floor || tile === Tile.HArch || tile === Tile.VArch) return KIND.floor;
    if (tile === Tile.Pillar) return KIND.pillar;
    if (tile === Tile.Dirt) return KIND.dirt;
    return KIND.wall;
  }

  function walkableKind(k) {
    return k === KIND.floor || k === KIND.door || k === KIND.stairsUp || k === KIND.stairsDown || k === KIND.grass;
  }

  function expand(dungeon) {
    const kind = grid(WALK, KIND.dirt);
    for (let j = 0; j < DMAX; j += 1) {
      for (let i = 0; i < DMAX; i += 1) {
        const tile = dungeon[j][i];
        const dx = i * 2;
        const dy = j * 2;
        if (tile === Tile.HDoor || tile === Tile.VDoor) {
          kind[dy][dx] = KIND.wall;
          kind[dy][dx + 1] = KIND.wall;
          kind[dy + 1][dx] = KIND.wall;
          kind[dy + 1][dx + 1] = KIND.wall;
          kind[dy][dx] = KIND.door;
          if (tile === Tile.HDoor) kind[dy + 1][dx] = KIND.floor;
          else kind[dy][dx + 1] = KIND.floor;
          continue;
        }
        const k = megaKind(tile);
        kind[dy][dx] = k;
        kind[dy][dx + 1] = k === KIND.pillar ? KIND.floor : k;
        kind[dy + 1][dx] = k === KIND.pillar ? KIND.floor : k;
        kind[dy + 1][dx + 1] = k === KIND.pillar ? KIND.floor : k;
        if (k === KIND.pillar) kind[dy][dx] = KIND.pillar;
      }
    }
    return kind;
  }

  function sealWalls(kind) {
    const h = kind.length;
    const w = kind[0].length;
    const extra = [];
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (kind[y][x] !== KIND.dirt) continue;
        let near = false;
        for (let dy = -1; dy <= 1 && !near; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (!dx && !dy) continue;
            const ny = y + dy;
            const nx = x + dx;
            if (ny < 0 || nx < 0 || ny >= h || nx >= w) continue;
            if (walkableKind(kind[ny][nx])) { near = true; break; }
          }
        }
        if (near) extra.push({ x: x, y: y });
      }
    }
    extra.forEach(function (p) { kind[p.y][p.x] = KIND.wall; });
  }

  function wallish(k) {
    return k === KIND.wall || k === KIND.grate || k === KIND.door || k === KIND.building || k === KIND.pillar;
  }

  function placeGrates(kind, rng) {
    const h = kind.length;
    const w = kind[0].length;
    for (let y = 1; y < h - 1; y += 1) {
      for (let x = 1; x < w - 1; x += 1) {
        if (kind[y][x] !== KIND.wall) continue;
        const ns = walkableKind(kind[y - 1][x]) && walkableKind(kind[y + 1][x]);
        const ew = walkableKind(kind[y][x - 1]) && walkableKind(kind[y][x + 1]);
        if (!ns && !ew) continue;
        if (rng.rnd(5) > 1) continue;
        kind[y][x] = KIND.grate;
      }
    }
  }

  function collectDoors(kind, open) {
    const h = kind.length;
    const w = kind[0].length;
    const doors = [];
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (kind[y][x] !== KIND.door) continue;
        const horiz = (x > 0 && wallish(kind[y][x - 1])) || (x < w - 1 && wallish(kind[y][x + 1]));
        doors.push({ x: x, y: y, open: !!open, horiz: horiz });
      }
    }
    return doors;
  }

  function neighbors(x, y) {
    return [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
  }

  function bfs(kind, sx, sy, blocked) {
    const h = kind.length;
    const w = kind[0] ? kind[0].length : 0;
    const dist = [];
    for (let y = 0; y < h; y += 1) {
      dist[y] = new Array(w);
      for (let x = 0; x < w; x += 1) dist[y][x] = -1;
    }
    if (sy < 0 || sx < 0 || sy >= h || sx >= w) return dist;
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
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        if (dist[ny][nx] !== -1) continue;
        if (!walkableKind(kind[ny][nx])) continue;
        if (blocked && blocked(nx, ny)) continue;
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
      return m.minDun <= dlvl && m.maxDun >= dlvl && !m.unique;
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

  function countReachable(dist, skip) {
    let n = 0;
    for (let y = 0; y < dist.length; y += 1) {
      for (let x = 0; x < dist[y].length; x += 1) if (dist[y][x] >= 0 && !(skip && skip(x, y))) n += 1;
    }
    return n;
  }

  // The boss of a floor (DATA.monsters), or null.
  function bossOf(dlvl, data) {
    return data.monsters.filter(function (m) { return m.boss && m.minDun <= dlvl && m.maxDun >= dlvl; })[0] || null;
  }

  // The boss's chamber: a walled 9x9 room on open floor far from the up stairs. The
  // door goes on whichever side opens onto reachable floor, and a spot is only
  // kept if the boss, the down stairs and everything reachable before still are.
  function placeBossChamber(kind, rng, stairs) {
    const dist = bfs(kind, stairs.up.x, stairs.up.y);
    const size = 9;
    const half = Math.floor(size / 2);
    const spots = [];
    for (let y = 4; y < WALK - size - 4; y += 1) {
      for (let x = 4; x < WALK - size - 4; x += 1) {
        if (dist[y][x] < 16) continue;
        let ok = true;
        for (let j = 0; j < size && ok; j += 1) {
          for (let i = 0; i < size; i += 1) {
            if (kind[y + j][x + i] !== KIND.floor) {
              ok = false;
              break;
            }
          }
        }
        if (ok) spots.push({ x: x, y: y });
      }
    }
    // Door at the middle of a side, then the two tiles outside it.
    const sides = [
      [half, size - 1, 0, 1], [half, 0, 0, -1], [0, half, -1, 0], [size - 1, half, 1, 0]
    ];
    for (let tries = 0; tries < 40 && spots.length; tries += 1) {
      const o = spots.splice(rng.rnd(spots.length), 1)[0];
      const inRoom = function (x, y) {
        return x >= o.x && x < o.x + size && y >= o.y && y < o.y + size;
      };
      const before = countReachable(dist, inRoom);
      const first = rng.rnd(4);
      for (let s = 0; s < 4; s += 1) {
        const side = sides[(first + s) % 4];
        const dx = o.x + side[0];
        const dy = o.y + side[1];
        const ox = dx + side[2];
        const oy = dy + side[3];
        if (oy < 0 || ox < 0 || oy >= WALK || ox >= WALK || dist[oy][ox] < 0) continue;
        const trial = kind.map(function (row) { return row.slice(); });
        for (let j = 0; j < size; j += 1) {
          for (let i = 0; i < size; i += 1) {
            const edge = i === 0 || j === 0 || i === size - 1 || j === size - 1;
            trial[o.y + j][o.x + i] = edge ? KIND.wall : KIND.floor;
          }
        }
        trial[dy][dx] = KIND.door;
        const after = bfs(trial, stairs.up.x, stairs.up.y);
        if (after[o.y + half][o.x + half] < 0 || after[stairs.down.y][stairs.down.x] < 0) continue;
        if (countReachable(after, inRoom) < before) continue;
        for (let y = 0; y < WALK; y += 1) kind[y] = trial[y];
        return {
          x: o.x + half,
          y: o.y + half,
          x0: o.x,
          y0: o.y,
          w: size,
          h: size
        };
      }
    }
    return null;
  }

  function inBossRoom(room, x, y) {
    if (!room) return false;
    return x >= room.x0 && x < room.x0 + room.w && y >= room.y0 && y < room.y0 + room.h;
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
      if (dlvl >= 2) n = rng.flip() ? 1 : rng.rnd(2) + 2;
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

  function placeObjects(rng, kind, stairs, monsters, dlvl) {
    const used = {};
    function key(x, y) { return x + "," + y; }
    function take(x, y) { used[key(x, y)] = true; }
    function busy(x, y) { return !!used[key(x, y)]; }
    monsters.forEach(function (m) { take(m.x, m.y); });
    take(stairs.up.x, stairs.up.y);
    take(stairs.down.x, stairs.down.y);
    const dist = bfs(kind, stairs.up.x, stairs.up.y);
    const spots = [];
    for (let y = 2; y < WALK - 2; y += 1) {
      for (let x = 2; x < WALK - 2; x += 1) {
        if (kind[y][x] !== KIND.floor) continue;
        if (dist[y][x] < 6) continue;
        spots.push({ x: x, y: y });
      }
    }
    const objs = [];
    function grab() {
      if (!spots.length) return null;
      const start = rng.rnd(spots.length);
      for (let t = 0; t < spots.length; t += 1) {
        const p = spots[(start + t) % spots.length];
        if (busy(p.x, p.y)) continue;
        take(p.x, p.y);
        return p;
      }
      return null;
    }
    const nChest = dlvl === 1 ? 3 + rng.rnd(3) : 5 + rng.rnd(4);
    for (let c = 0; c < nChest; c += 1) {
      const p = grab();
      if (p) objs.push({ kind: "chest", x: p.x, y: p.y });
    }
    const nBarrel = dlvl === 1 ? 6 + rng.rnd(4) : 9 + rng.rnd(5);
    let barrels = 0;
    while (barrels < nBarrel) {
      const p = grab();
      if (!p) break;
      objs.push({ kind: "barrel", x: p.x, y: p.y });
      barrels += 1;
      const nbs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      const extra = rng.rnd(3);
      for (let e = 0; e < extra && barrels < nBarrel; e += 1) {
        const d = nbs[rng.rnd(4)];
        const x = p.x + d[0];
        const y = p.y + d[1];
        if (y < 1 || x < 1 || y >= WALK - 1 || x >= WALK - 1) continue;
        if (kind[y][x] !== KIND.floor || busy(x, y)) continue;
        take(x, y);
        objs.push({ kind: "barrel", x: x, y: y });
        barrels += 1;
      }
    }
    return objs;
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
      sealWalls(kind);
      placeGrates(kind, rng);
      const stairs = placeStairs(kind, rng, tuning.stairMinDist);
      if (!stairs) continue;
      let bossRoom = null;
      const boss = bossOf(dlvl, data);
      if (boss) {
        bossRoom = placeBossChamber(kind, rng, stairs);
        if (!bossRoom) continue;
      }
      const types = pickTypes(rng, dlvl, data);
      let monsters = placeMonsters(rng, kind, stairs, types, dlvl, tuning);
      if (bossRoom) {
        monsters = monsters.filter(function (m) {
          return !inBossRoom(bossRoom, m.x, m.y);
        });
        monsters.push({ type: boss.id, x: bossRoom.x, y: bossRoom.y });
      }
      const objects = placeObjects(rng, kind, stairs, monsters, dlvl).filter(function (o) {
        return !bossRoom || !inBossRoom(bossRoom, o.x, o.y);
      });
      return {
        w: WALK,
        h: WALK,
        kind: kind,
        up: stairs.up,
        down: stairs.down,
        monsters: monsters,
        objects: objects,
        doors: collectDoors(kind, false),
        dlvl: dlvl,
        seed: seed,
        bossRoom: bossRoom,
        types: types.map(function (t) { return t.id; })
      };
    }
    return fallbackLevel(dlvl, seed, data);
  }

  function fallbackLevel(dlvl, seed, data) {
    const rng = new Rng((seed || 1) >>> 0);
    const kind = grid(WALK, KIND.dirt);
    rect(kind, 8, 8, 64, 64, KIND.floor);
    sealWalls(kind);
    placeGrates(kind, rng);
    const up = { x: 16, y: 16 };
    const down = { x: 60, y: 60 };
    kind[up.y][up.x] = KIND.stairsUp;
    kind[down.y][down.x] = KIND.stairsDown;
    const types = pickTypes(rng, dlvl, data);
    const stairs = { up: up, down: down };
    const boss = bossOf(dlvl, data);
    const bossRoom = boss ? placeBossChamber(kind, rng, stairs) : null;
    let monsters = placeMonsters(rng, kind, stairs, types, dlvl, data.tuning);
    if (bossRoom) {
      monsters = monsters.filter(function (m) {
        return !inBossRoom(bossRoom, m.x, m.y);
      });
      monsters.push({ type: boss.id, x: bossRoom.x, y: bossRoom.y });
    }
    return {
      w: WALK,
      h: WALK,
      kind: kind,
      up: up,
      down: down,
      monsters: monsters,
      objects: placeObjects(rng, kind, stairs, monsters, dlvl).filter(function (o) {
        return !bossRoom || !inBossRoom(bossRoom, o.x, o.y);
      }),
      doors: collectDoors(kind, false),
      dlvl: dlvl,
      seed: seed,
      bossRoom: bossRoom,
      types: types.map(function (t) { return t.id; })
    };
  }

  function rect(kind, x, y, w, h, k) {
    for (let j = 0; j < h; j += 1) {
      for (let i = 0; i < w; i += 1) kind[y + j][x + i] = k;
    }
  }

  // --- The town's brook ----------------------------------------------------------
  // It runs from tile to tile between these corners: in from the forest, round the houses, out to
  // the lake (the first and last tiles lie beyond the map). On grass its tiles are water, which
  // nobody walks on; where a road crosses, the road stays and is a bridge.
  // Only straight runs and true diagonals: between those a tile's middle would lie near the shore.
  const BROOK = [
    [22, -8], [22, 0], [24, 2], [24, 5], [21, 8], [21, 12], [18, 15], [15, 15], [12, 18], [12, 26], [15, 29],
    [19, 29], [21, 31], [30, 31], [42, 43]
  ];
  const BROOK_W = 0.62; // half its width, in tiles
  function brookTiles() {
    const out = [{ x: BROOK[0][0], y: BROOK[0][1] }];
    for (let i = 1; i < BROOK.length; i += 1) {
      const a = BROOK[i - 1];
      const b = BROOK[i];
      const dx = Math.abs(b[0] - a[0]);
      const dy = Math.abs(b[1] - a[1]);
      let x = a[0];
      let y = a[1];
      let ix = 0;
      let iy = 0;
      // One side at a time, so that the water never touches only at its corners.
      while (ix < dx || iy < dy) {
        if ((ix + 0.5) * dy < (iy + 0.5) * dx) {
          ix += 1;
          x += b[0] > a[0] ? 1 : -1;
        } else {
          iy += 1;
          y += b[1] > a[1] ? 1 : -1;
        }
        out.push({ x: x, y: y });
      }
    }
    return out;
  }
  // The line the brook is drawn along: through the middles of its tiles, with the corners taken off.
  // What is drawn as water and what blocks the way come from the same tiles (language-hell-town-check).
  function brookLine(tiles) {
    const at = function (i) { return tiles[Math.max(0, Math.min(tiles.length - 1, i))]; };
    const out = [];
    for (let i = 0; i < tiles.length - 1; i += 1) {
      for (let h = 0; h < 2; h += 1) {
        const c = i + h / 2;
        let sum = 0;
        let x = 0;
        let y = 0;
        for (let j = Math.floor(c) - 4; j <= Math.floor(c) + 5; j += 1) {
          const w = Math.exp(-(j - c) * (j - c) / 2.6);
          sum += w;
          x += at(j).x * w;
          y += at(j).y * w;
        }
        out.push({ x: x / sum + 0.5, y: y / sum + 0.5 });
      }
    }
    return out;
  }
  function layBrook(kind) {
    const tiles = brookTiles();
    tiles.forEach(function (q) {
      if (kind[q.y] && kind[q.y][q.x] === KIND.grass) kind[q.y][q.x] = KIND.water;
    });
    return tiles;
  }

  // opts.school: add the school hut and its scribe (kana school, or the word school of Learn English).
  // opts.hall: the games hall and its jester at the end of a road of their own, east of the healer
  // (Learn English; hallTown below).
  // opts.fest: the lantern road west to the festival keeper (Learn Japanese; festTown below).
  function createTown(opts) {
    const school = !!(opts && opts.school);
    const fest = !!(opts && opts.fest);
    const hall = !!(opts && opts.hall);
    const w = 40;
    const h = 40;
    const kind = grid(w, KIND.dirt);
    function mark(x, y, k) {
      if (y < 0 || x < 0 || y >= h || x >= w) return;
      kind[y][x] = k;
    }
    // Cathedral stays north; town sits 5 tiles farther south on a longer 2-wide road.
    // Doors face south or east so NPCs stay visible in iso (higher x+y).
    rect(kind, 2, 2, 36, 36, KIND.grass);

    // 6×6 plaza (town shifted +5 y).
    rect(kind, 17, 20, 6, 6, KIND.floor);
    // Long 2-wide road: cathedral portal → plaza; spur east to healer.
    rect(kind, 8, 8, 4, 2, KIND.floor);
    rect(kind, 9, 9, 2, 12, KIND.floor);
    rect(kind, 9, 20, 8, 2, KIND.floor);
    // 2-wide spur (same as main road); south of annex so both lanes stay clear to the door.
    rect(kind, 22, 22, 4, 2, KIND.floor);
    rect(kind, 14, 23, 4, 3, KIND.floor); // herbalist yard (touches plaza)
    rect(kind, 18, 17, 3, 3, KIND.floor); // smith yard (north of plaza)

    // Cathedral — south facade portal (walkable stairs tile).
    rect(kind, 7, 1, 5, 8, KIND.building);
    mark(9, 8, KIND.stairsDown);

    // Inn — compact 2-story cottage; east entrance toward the lane.
    rect(kind, 5, 17, 4, 3, KIND.building);
    mark(8, 18, KIND.door);

    // Smith — one tile right of plaza edge.
    rect(kind, 18, 17, 3, 3, KIND.building);
    mark(19, 18, KIND.grass);
    mark(19, 19, KIND.door);

    // Herbalist — small 3×2 hut touching plaza west edge.
    rect(kind, 14, 23, 3, 2, KIND.building);
    mark(16, 24, KIND.door);

    // Kana school — small 3×2 hut south-east of the plaza on its own yard.
    if (school) {
      rect(kind, 23, 24, 5, 4, KIND.floor);
      rect(kind, 24, 25, 3, 2, KIND.building);
      mark(26, 26, KIND.door);
    }
    // Healer — east of plaza, 3 tiles higher, on a 2-wide spur.
    rect(kind, 23, 16, 5, 5, KIND.building);
    rect(kind, 24, 20, 3, 2, KIND.building);
    mark(25, 17, KIND.grass);
    mark(25, 21, KIND.door);

    // Well — 2×2 blocked footprint at plaza center
    mark(19, 22, KIND.pillar);
    mark(20, 22, KIND.pillar);
    mark(19, 23, KIND.pillar);
    mark(20, 23, KIND.pillar);

    const trees = [
      [1, 10], [14, 3], [18, 2], [34, 10], [36, 16], [36, 26],
      [34, 34], [6, 30], [4, 26], [12, 35], [26, 34], [30, 33], [1, 22]
    ];
    const npcs = [
      { id: "smith", x: 19, y: 20, color: "#c4a070" },
      { id: "healer", x: 25, y: 22, color: "#7dcea0" },
      { id: "inn", x: 9, y: 18, color: "#d4a017" },
      { id: "chronicler", x: 20, y: 23, color: "#c4b49a" }, // SE well tile; drawn above the well
      { id: "herbalist", x: 17, y: 24, color: "#9a7ab8" }
    ];
    const buildings = [
      { x: 18, y: 17, w: 3, h: 3, label: "smithSign" },
      { x: 23, y: 16, w: 5, h: 5, label: "healerSign" },
      { x: 24, y: 20, w: 3, h: 2, label: "healerSign", nosign: true },
      { x: 5, y: 17, w: 4, h: 3, label: "innSign" },
      { x: 7, y: 1, w: 5, h: 8, label: "cathedral" },
      { x: 14, y: 23, w: 3, h: 2, label: "herbalistSign" },
      { x: 19, y: 22, w: 2, h: 2, label: "well" }
    ];
    if (school) {
      npcs.push({ id: "scribe", x: 27, y: 26, color: "#3a5a8a" });
      buildings.push({ x: 24, y: 25, w: 3, h: 2, label: "schoolSign" });
    }
    const games = hall ? hallTown(kind, npcs, buildings, trees) : null;
    const extra = fest ? festTown(kind, npcs, trees) : null;
    // Last: every road is laid by now.
    const brook = layBrook(kind);
    return {
      w: w,
      h: h,
      kind: kind,
      up: null,
      down: { x: 9, y: 8 },
      start: { x: 21, y: 24 },
      npcs: npcs,
      buildings: buildings,
      trees: trees,
      brook: brook,
      lanterns: extra ? extra.lanterns : null,
      torii: extra ? extra.torii : null,
      sign: extra ? extra.sign || null : games ? games.sign : null,
      flagPosts: games ? games.posts : null,
      monsters: [],
      doors: collectDoors(kind, true),
      dlvl: 0,
      seed: 0
    };
  }

  // The games hall's road: 2 wide, east from the healer's spur, posts with a juggler's ball on top
  // along it, and the hall in its yard at the end, the jester beside the door. The prize barrel
  // blocks its tile. The picture sign stands on the grass where the road leaves the square; a
  // click on it goes to the one named in `to`.
  function hallTown(kind, npcs, buildings, trees) {
    rect(kind, 26, 22, 6, 2, KIND.floor);
    rect(kind, 32, 22, 5, 3, KIND.floor);
    rect(kind, 35, 20, 2, 2, KIND.floor);
    rect(kind, 32, 20, 3, 2, KIND.building);
    kind[21][34] = KIND.door;
    // The tree whose crown would hang over the yard moves aside.
    trees.forEach(function (t) { if (t[0] === 36 && t[1] === 26) { t[0] = 33; t[1] = 27; } });
    kind[20][35] = KIND.pillar;
    npcs.push({ id: "jester", x: 35, y: 22, color: "#a8323a" });
    buildings.push({ x: 32, y: 20, w: 3, h: 2, label: "hallSign" });
    buildings.push({ x: 35, y: 20, w: 1, h: 1, label: "hallProp", nosign: true });
    // Flags hang from each post to the one named after it, on the far side of the road only.
    return { sign: { x: 23, y: 21, to: "jester" }, posts: [[27, 21, 1], [30, 21], [28, 24]] };
  }

  // The Lantern Festival road: 2 wide, west from the herbalist's yard (which touches the plaza) to
  // a torii at the grass edge, paper lanterns on posts along both sides, and the festival keeper
  // (a masked fox spirit) just past the gate. Talking to the keeper opens the festival grounds.
  function festTown(kind, npcs, trees) {
    rect(kind, 4, 24, 10, 2, KIND.floor);
    const lanterns = [];
    for (let x = 5; x <= 13; x += 2) {
      lanterns.push([x, 23]);
      lanterns.push([x, 26]);
    }
    // The tree that stood by the gate moves aside.
    for (let i = trees.length - 1; i >= 0; i -= 1) {
      if (trees[i][0] === 4 && trees[i][1] === 26) trees.splice(i, 1);
    }
    trees.push([3, 28]);
    // The keeper stands just past the gate, seen through it (beside a post, not behind one).
    for (let i = trees.length - 1; i >= 0; i -= 1) {
      if (Math.abs(trees[i][0] - 2) <= 1 && Math.abs(trees[i][1] - 24) <= 1) trees.splice(i, 1);
    }
    npcs.push({ id: "keeper", x: 2, y: 24, color: "#f1ece0" });
    // A signpost where the road leaves the plaza's street, pointing the way.
    return { lanterns: lanterns, torii: { x: 4, y: 24, h: 2 }, sign: { x: 15, y: 26 } };
  }

  window.LANGUAGE_HELL_GEN = {
    KIND: KIND,
    walkable: walkableKind,
    bfs: bfs,
    createLevel: createLevel,
    createTown: createTown,
    brookLine: brookLine,
    BROOK_W: BROOK_W,
    Rng: Rng
  };
})();
