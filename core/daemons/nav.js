// NAV_D：尋路（path）、自動旅行（travel）、回城（recall）、區域表（areas）、星港航線（fly）。

import { LANDMARKS, AREAS, ROUTES, PLANET_OF_ZONE, PLANET_NAMES, PORT_OF_PLANET } from '../content/atlas.js';
import { DIR_NAMES, pad, cnum } from '../text.js';
import { MAIN } from '../content/quests.js';

const RECALL_COOLDOWN = 600; // 秒
const STEP_SECONDS = 1;

export default {
  init(world) {
    this.world = world;
  },

  planet(roomId) {
    const zone = String(roomId).split('/')[0];
    return PLANET_OF_ZONE[zone] || 'delta';
  },

  canEnter(me, room) {
    if (!room || room.zone === 'ghost') return false;
    if (me.mech && !room.mhAllowed()) return false;
    if (room.floor && room.floor > (me.tower || 0) + 1) return false;
    return true;
  },

  // 廣度優先尋路，回傳方向陣列
  findPath(me, fromId, toId) {
    const w = this.world;
    if (fromId === toId) return [];
    const prev = new Map([[fromId, null]]);
    const queue = [fromId];
    while (queue.length && prev.size < 5000) {
      const id = queue.shift();
      const room = w.room(id);
      for (const [dir, to] of Object.entries(room?.exits || {})) {
        if (prev.has(to)) continue;
        const r = w.room(to);
        if (!this.canEnter(me, r)) continue;
        prev.set(to, [id, dir]);
        if (to === toId) {
          const path = [];
          let cur = to;
          while (prev.get(cur)) {
            const [p, d] = prev.get(cur);
            path.unshift(d);
            cur = p;
          }
          return path;
        }
        queue.push(to);
      }
    }
    return null;
  },

  spawnRoomOf(protoId) {
    for (const room of this.world.rooms.values()) if (room.spawns.some((s) => s.id === protoId)) return room.id;
    return null;
  },

  questRoom(me) {
    const q = MAIN[me.quests.main.step];
    if (q) {
      const g = q.goal;
      if (g.type === 'ask' || g.type === 'give') return this.spawnRoomOf(g.npc);
      if (g.type === 'kill' || g.type === 'mhkill') return g.type === 'mhkill' && !me.mech ? 'capital/hangar' : this.spawnRoomOf(g.target);
      if (g.type === 'join') return 'capital/training-yard';
      if (g.type === 'fatima') return 'capital/fatima-workshop';
      if (g.type === 'enter') return g.room;
    }
    if (me.quests.sect) return me.quests.sect.n >= me.quests.sect.count ? me.master && this.spawnRoomOf(me.master) : this.spawnRoomOf(me.quests.sect.target);
    if (me.quests.bounty) return this.spawnRoomOf(me.quests.bounty.target);
    return null;
  },

  // 把「法提瑪工房」「quest」「北境荒原」之類的字解析成房間
  resolve(me, word) {
    const w = this.world;
    word = String(word || '').trim();
    if (!word) return null;
    if (/^(quest|任務)$/i.test(word)) return this.questRoom(me);
    const exact = LANDMARKS.find(([n]) => n === word);
    if (exact) return exact[1];
    const part = LANDMARKS.find(([n]) => n.includes(word) || word.includes(n));
    if (part) return part[1];
    const here = me.room();
    const rooms = [...w.rooms.values()].filter((r) => r.zone !== 'ghost' && !r.floor);
    const byName = rooms.filter((r) => r.name === word || r.name.includes(word));
    byName.sort((a, b) => (b.zone === here.zone) - (a.zone === here.zone));
    return byName[0]?.id || null;
  },

  compress(dirs) {
    const out = [];
    for (const d of dirs) {
      const last = out[out.length - 1];
      if (last && last.d === d) last.n++;
      else out.push({ d, n: 1 });
    }
    return out.map(({ d, n }) => `${n > 1 ? n : ''}${SHORT[d] || d}`).join(' ');
  },

  // 跨行星時先導航到本星球的星港
  plan(me, word) {
    const w = this.world;
    const dest = this.resolve(me, word);
    if (!dest || !w.room(dest)) return { error: `找不到「${word}」這個地方。輸入 travel 看地標清單。` };
    const here = me.room();
    let target = dest;
    let note = '';
    const pFrom = this.planet(here.id);
    const pTo = this.planet(dest);
    if (pFrom !== pTo) {
      target = PORT_OF_PLANET[pFrom];
      note = `${w.room(dest).name}在${PLANET_NAMES[pTo]}，要先到星港搭航線（fly）。`;
    }
    if (here.id === target) return { dirs: [], dest, target, note };
    const dirs = this.findPath(me, here.id, target);
    if (!dirs) {
      let why = '找不到能走過去的路';
      if (me.mech) why += '（MH 進不了室內與窄路，先下機看看）';
      else if (w.room(target)?.floor) why += '（試煉塔要一層一層打上去）';
      return { error: `${why}。` };
    }
    return { dirs, dest, target, note };
  },

  path(me, word) {
    if (!word) return this.listLandmarks(me);
    const r = this.plan(me, word);
    if (r.error) return me.tell(r.error + '\n');
    const room = this.world.room(r.target);
    if (!r.dirs.length) return me.tell(`你已經在${room.name}了。${r.note ? r.note + '\n' : '\n'}`);
    me.tell(`往{HIC}${room.name}{NOR}的路（${r.dirs.length} 步）：{HIY}${this.compress(r.dirs)}{NOR}\n${r.note ? r.note + '\n' : ''}輸入 travel ${word} 可以自動走過去。\n`);
  },

  travel(me, word) {
    const w = this.world;
    if (!word) return this.listLandmarks(me);
    if (me.isFighting()) return me.tell('戰鬥中沒辦法趕路。\n');
    if (me.ghost) return me.tell('你的魂魄只能沿著迴廊往前走。\n');
    const r = this.plan(me, word);
    if (r.error) return me.tell(r.error + '\n');
    const room = w.room(r.target);
    if (!r.dirs.length) return me.tell(`你已經在${room.name}了。${r.note || ''}\n`);
    const token = {};
    me.travelling = token;
    me.tell(`{HIC}你動身前往${room.name}（${r.dirs.length} 步，輸入 stop 停下）。{NOR}${r.note ? `\n${r.note}` : ''}\n`);
    let i = 0;
    const step = () => {
      if (me.travelling !== token || !me.env) return;
      if (me.isFighting() || me.unconscious > 0 || me.ghost) {
        me.travelling = null;
        return me.tell('{YEL}旅程被打斷了。{NOR}\n');
      }
      if (me.busy > 0) return w.callOut(step, STEP_SECONDS);
      const dir = r.dirs[i++];
      const before = me.room();
      w.d.move.go(me, dir);
      if (me.room() === before) {
        me.travelling = null;
        return me.tell('{YEL}前面的路走不通，旅程中斷了。{NOR}\n');
      }
      if (i >= r.dirs.length) {
        me.travelling = null;
        me.tell(`{HIG}你抵達了${me.room().name}。{NOR}\n`);
        return;
      }
      w.callOut(step, STEP_SECONDS);
    };
    w.callOut(step, STEP_SECONDS);
  },

  stop(me) {
    if (!me.travelling) return me.tell('你沒有在趕路。\n');
    me.travelling = null;
    me.tell('你停下了腳步。\n');
  },

  listLandmarks(me) {
    const w = this.world;
    const here = this.planet(me.room().id);
    const names = LANDMARKS.filter(([, id]) => w.room(id) && this.planet(id) === here).map(([n]) => n);
    let o = `{HIC}${PLANET_NAMES[here]}的地標{NOR}（travel <地標> 自動前往，path <地標> 只看路線）：\n`;
    for (let i = 0; i < names.length; i += 6) o += '  ' + names.slice(i, i + 6).map((n) => pad(n, 12)).join('') + '\n';
    o += '也可以輸入房間的名字，或 travel quest 前往目前任務的地點。\n';
    me.tell(o);
  },

  areas(me) {
    const w = this.world;
    let o = '{HIC}◎ 區域一覽 ◎{NOR}（建議等級大約是你主要武功的等級）\n';
    for (const a of AREAS) {
      const z = w.zones.get(a.zone);
      if (!z) continue;
      o += `  ${pad(z.name, 18)}${pad(a.levels, 10)}${pad(`${z.rooms.length} 間`, 8)}${a.how}\n`;
    }
    me.tell(o + `目前你的實力約 ${w.d.skills.power(me)}。\n`);
  },

  recall(me) {
    const w = this.world;
    if (me.isFighting()) return me.tell('戰鬥中無法回城！\n');
    if (me.ghost) return me.tell('你的魂魄只能沿著迴廊往前走。\n');
    if (me.mech) return me.tell('駕駛 MH 時不能使用回城，先下機吧。\n');
    if (this.planet(me.room().id) !== this.planet(me.recall)) return me.tell('你的復活點在另一顆行星上，得搭星港航線回去。\n');
    const wait = Math.ceil(((me.lastRecall ?? -Infinity) + RECALL_COOLDOWN * 4 - w.pulses) / 4);
    if (wait > 0) return me.tell(`回城的星符還在冷卻，還要 ${Math.ceil(wait / 60)} 分鐘。\n`);
    const room = w.room(me.recall) || w.room('village/temple');
    me.lastRecall = w.pulses;
    me.travelling = null;
    me.tell('{HIC}你捏碎一枚星符，周圍的景物化作流光……{NOR}\n');
    w.d.move.teleport(me, room, `${me.name}捏碎一枚星符，化作一道流光消失了。\n`, `一道流光落下，${me.name}出現在這裡。\n`);
  },

  // ---------- 星港航線 ----------
  fly(me, arg) {
    const w = this.world;
    const room = me.room();
    const routes = ROUTES[room.id];
    if (!room.has('spaceport') || !routes) return me.tell('這裡不是星港，沒有航線可以搭。\n');
    if (!arg) {
      return me.tell('可以搭乘的航線（fly <代號>）：\n' + routes.map((r) => `  ${pad(r.key, 10)}${pad(r.name, 30)}${r.cost} 星團幣`).join('\n') + '\n');
    }
    const r = routes.find((x) => x.key === arg || x.name.includes(arg));
    if (!r) return me.tell('沒有這條航線。輸入 fly 看清單。\n');
    if (me.isFighting()) return me.tell('戰鬥中不能登艦！\n');
    if (me.mech) return me.tell('MH 要另外辦理貨運，先下機吧。\n');
    if (me.gold < r.cost) return me.tell(`船票要 ${r.cost} 星團幣，你的錢不夠。\n`);
    me.gold -= r.cost;
    me.travelling = null;
    const cabin = w.room('starport/cabin');
    me.busy = 6;
    w.d.move.teleport(me, cabin, `${me.name}出示船票，登上了星際航船。\n`, null);
    me.tell(`{HIC}你付了 ${r.cost} 星團幣。航船緩緩升空，窗外的大地越來越小……{NOR}\n`);
    w.callOut(() => me.env && me.tell('{CYN}航船進入超空間航道，窗外的星光被拉成一條條銀線。{NOR}\n'), 4);
    w.callOut(() => {
      if (!me.env) return;
      me.busy = 0;
      me.tell('{HIC}一陣輕微的震動後，航船穩穩降落。{NOR}\n');
      w.d.move.teleport(me, w.room(r.to), null, `一艘星際航船降落在碼頭，${me.name}走下舷梯。\n`);
    }, 10);
  },
};

const SHORT = { north: 'n', south: 's', east: 'e', west: 'w', up: 'u', down: 'd', northeast: 'ne', northwest: 'nw', southeast: 'se', southwest: 'sw', enter: 'enter', out: 'out' };

export { DIR_NAMES, cnum };
