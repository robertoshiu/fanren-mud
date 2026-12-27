// NAV_D：尋路（path）、自動旅行（travel）、回城（recall）、區域表（areas）、星港航線（fly）。

import { swallow } from '../optional.js';
import { LANDMARKS, AREAS, ROUTES, PLANET_OF_ZONE, PLANET_NAMES, PORT_OF_PLANET } from '../content/atlas.js';
import { RENJIE_MAINLINE } from '../content/renjie-stories.js';
import { STORY_EVENTS, STORY_GROUPS, storyEventLabel } from '../content/xianjie-stories.js';
import { MINGHAN_EVENTS } from '../content/xianjie-minghan.js';
import { DIR_NAMES, pad, cnum, link } from '../text.js';

const RECALL_COOLDOWN = 600; // 秒
const STEP_SECONDS = 1;

export default {
  init(world) {
    this.world = world;
  },

  // 行星或異界：異界區域（區域檔有 world 欄位）各自獨立，只能經萬界星門往返
  planet(roomId) {
    const zone = String(roomId).split('/')[0];
    if (this.world.zones.get(zone)?.world) return `world:${zone}`;
    return PLANET_OF_ZONE[zone] || 'delta';
  },

  // 依建議等級由低到高排
  worlds() {
    const lo = (x) => Number(String(x.levels || '').match(/\d+/)?.[0] ?? 999);
    return [...this.world.zones.values()]
      .filter((z) => z.world)
      .map((z) => ({ zone: z.id, ...z.world, entry: z.world.entry || `${z.id}/entry` }))
      .sort((a, b) => lo(a) - lo(b));
  },

  // 跨行星或異界時，先要去的出入口
  portOf(planet) {
    if (planet.startsWith('world:')) {
      const zone = planet.slice(6);
      return this.world.zones.get(zone)?.world?.entry || `${zone}/entry`;
    }
    return PORT_OF_PLANET[planet];
  },

  planetName(planet) {
    if (this.world?.pureLingjie) return '靈界';
    if (planet.startsWith('world:')) return this.world.zones.get(planet.slice(6))?.world?.name || '異界';
    return PLANET_NAMES[planet];
  },

  canEnter(me, room) {
    if (!room || room.zone === 'ghost') return false;
    if (me.mech && !room.mhAllowed()) return false;
    if (room.floor && room.floor > (me.tower || 0) + 1) return false;
    return true;
  },

  // 廣度優先尋路，回傳方向陣列
  findPath(me, fromId, toId, avoid = null) {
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
        if (avoid && to !== toId && avoid(to)) continue;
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
      // v2.2 靈界：跨大陸／跨界只走傳送陣，不把不同板塊硬接成長走廊。
      // BFS 的虛擬邊以 "portal:<房間id>" 表示，travel 走到該步時以 teleport 落地。
      for (const po of room?.portals || []) {
        const to = po.to;
        if (!to || prev.has(to)) continue;
        const r = w.room(to);
        if (!r || !this.canEnter(me, r)) continue;
        prev.set(to, [id, `portal:${to}`]);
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

  // 以短 key（例如 linghuan-road-bandit）找仙界 NPC proto full id（擊殺目標導航用）。
  _protoIdByKey(key) {
    if (!key) return null;
    const direct = this.world.protos.get(key);
    if (direct?.kind === 'npc') return direct.id;
    for (const [id, pr] of this.world.protos) {
      if (pr?.kind === 'npc' && id.endsWith(`/${key}`)) return id;
    }
    return null;
  },

  // 怪物會掉落這個物品的房間（collect 任務導航用）
  dropRoomOf(itemId) {
    for (const p of this.world.protos.values()) {
      if (p.kind !== 'npc') continue;
      if ((p.drops || []).some((d) => this.world.resolveId(p.zone, d.item) === itemId)) return this.spawnRoomOf(p.id);
    }
    return null;
  },

  // v125：依玩家所在房間 zone 前綴判定人界／仙界位面（靈界與共享舊世界走原 story 導航）。
  _roomPlane(me) {
    const zone = String(me?.room?.()?.zone || '');
    if (zone.startsWith('w-renjie-')) return 'renjie';
    if (zone.startsWith('w-xianjie-')) return 'xianjie';
    if (zone.startsWith('w-lingjie-')) return 'lingjie';
    return null;
  },

  renjieQuestRoom(me) {
    const q = me.quests || {};
    const done = Array.isArray(q.renjieDone) ? q.renjieDone : [];
    const lines = q.renjieLines && typeof q.renjieLines === 'object' ? q.renjieLines : {};
    for (const chapter of RENJIE_MAINLINE) {
      if (done.includes(chapter.id)) continue;
      const st = lines[chapter.id];
      if (st) {
        const nextAsk = (chapter.asks || []).find((a) => !st.asks?.[a.id]);
        if (nextAsk && nextAsk.room && this.world.room(nextAsk.room)) return nextAsk.room;
        const nextRoom = (chapter.rooms || []).find((rid) => !st.rooms?.[rid]);
        if (nextRoom && this.world.room(nextRoom)) return nextRoom;
        const nextKill = (chapter.kills || []).find((kid) => !(Number(st.kills?.[kid]) >= 1));
        if (nextKill) return this.spawnRoomOf(nextKill) || null;
      }
      const first = (chapter.rooms || []).find((rid) => this.world.room(rid));
      if (first) return first;
    }
    return null;
  },

  // v126：仙界 travel quest 兩階段導航：
  // 1) 前期六章（L2027–L2779，XIANJIE_EARLY_MAINLINE）未完成前，只導向進行中章節第一個
  //    未達成步驟的目標房（或尚未擊殺目標所在房），不再直接跳修羅城外城門。
  // 2) 前期六章完成後，依序銜接 v120 STORY_EVENTS（修羅城／金源仙宮／太歲仙府）與 v119 MINGHAN_EVENTS。
  xianjieEarlyProgress(me) {
    try {
      const q = this.world.d.quest;
      if (typeof q?.xianjieEarlyEnsure === 'function') return q.xianjieEarlyEnsure(me);
    } catch (err) { swallow('nav.xianjieEarlyProgress', err); /* 選配 */ }
    try { return this.world.d.xianstory?.earlyMainlineProgress?.(me) || null; } catch (err) { swallow('nav.xianjieEarlyProgress', err); return null; }
  },

  xianjieKillsOf(me) {
    const out = {};
    const raw = me?.fanren?.xianjie?.story?.early?.kills;
    if (raw && typeof raw === 'object') Object.assign(out, raw);
    try {
      const kills = this.world.d.xianstory?.ensure?.(me)?.early?.kills;
      if (kills && typeof kills === 'object') Object.assign(out, kills);
    } catch (err) { swallow('nav.xianjieKillsOf', err); /* 選配 */ }
    return out;
  },

  xianjieQuestRoom(me) {
    const w = this.world;
    // 第一階段：前期六章（L2027–L2779）
    const early = this.xianjieEarlyProgress(me);
    if (early && !early.complete) {
      const ch = early.current || (early.chapters || []).find((c) => !c.done) || null;
      if (ch) {
        const step = (ch.steps || []).find((s) => !s.done) || null;
        if (step) {
          const kills = this.xianjieKillsOf(me);
          for (const k of step.kills || []) {
            if (!(Number(kills[k]) > 0)) {
              const protoId = this._protoIdByKey(k);
              const roomId = protoId ? this.spawnRoomOf(protoId) : null;
              if (roomId) return roomId;
            }
          }
          if (step.room && w.room(step.room)) return step.room;
        }
        if (ch.room && w.room(ch.room)) return ch.room;
      }
      const firstRoom = (early.chapters || []).map((c) => c.room).find((rid) => rid && w.room(rid));
      if (firstRoom) return firstRoom;
    }
    // 第二階段：三大劇情高潮（修羅城／金源仙宮／太歲仙府）
    let st = null;
    try { st = w.d.xianstory?.progress?.(me) || null; } catch (err) { swallow('nav.xianjieQuestRoom', err); st = null; }
    const events = st?.events || {};
    const ev = STORY_EVENTS.find((e) => !events[e.id]);
    if (ev && w.room(ev.room)) return ev.room;
    // 第二階段續：冥寒仙府九大事件（v119）
    let mhEvents = me?.fanren?.xianjie?.minghan?.events || null;
    if (!mhEvents) {
      try { mhEvents = w.d.lingjie?.minghanState?.(me)?.events || null; } catch (err) { swallow('nav.xianjieQuestRoom', err); mhEvents = null; }
    }
    const mev = MINGHAN_EVENTS.find((e) => !(mhEvents || {})[e.id]);
    return mev && w.room(mev.room) ? mev.room : null;
  },

  questBrief(me) {
    const plane = this._roomPlane(me);
    if (plane === 'renjie') {
      const q = me.quests || {};
      const done = Array.isArray(q.renjieDone) ? q.renjieDone : [];
      const lines = q.renjieLines && typeof q.renjieLines === 'object' ? q.renjieLines : {};
      const chapter = RENJIE_MAINLINE.find((c) => !done.includes(c.id));
      if (!chapter) return '{HIG}【人界主線・六章】已全部完成。{NOR}\n';
      const st = lines[chapter.id] || { rooms: {}, asks: {}, kills: {} };
      const rooms = chapter.rooms || [];
      const asks = chapter.asks || [];
      const kills = chapter.kills || [];
      const doneCount = rooms.filter((rid) => st.rooms?.[rid]).length
        + asks.filter((a) => st.asks?.[a.id]).length
        + kills.filter((kid) => Number(st.kills?.[kid]) >= 1).length;
      return `{HIY}【人界主線・${chapter.chapter}】${chapter.label}（${doneCount}/${rooms.length + asks.length + kills.length}）{NOR}｜${chapter.hint}\n`;
    }
    if (plane === 'xianjie') {
      const early = this.xianjieEarlyProgress(me);
      if (early && !early.complete) {
        const ch = early.current || (early.chapters || []).find((c) => !c.done) || null;
        if (ch) {
          const step = early.nextStep || (ch.steps || []).find((s) => !s.done) || null;
          const target = this.xianjieQuestRoom(me);
          const targetName = target ? (this.world.room(target)?.name || target) : '';
          const stepText = step
            ? `下一步 前期 ${ch.chapter}・${step.id || `步驟${step.index || 1}`}：${step.desc}${targetName ? `（目標：${targetName}｜${target}）` : ''}`
            : (ch.hint || ch.desc || '');
          return `{HIY}【仙界前期引導・前期 ${ch.chapter}】${ch.label || ch.name}（進度 ${early.done}/${early.total} 章）{NOR}｜${stepText}\n`;
        }
      }
      let st = null;
      try { st = this.world.d.xianstory?.progress?.(me) || null; } catch (err) { swallow('nav.questBrief', err); st = null; }
      const events = st?.events || {};
      const ev = STORY_EVENTS.find((e) => !events[e.id]);
      if (ev) {
        const g = STORY_GROUPS[ev.group];
        const list = STORY_EVENTS.filter((e) => e.group === ev.group);
        const doneN = list.filter((e) => events[e.id]).length;
        return `{HIY}【仙界主線・${g?.name || ev.group}】進度 ${doneN}/${list.length}｜下一步 ${storyEventLabel(ev)}・${ev.name}（${ev.levels}）{NOR}\n`;
      }
      let mhEvents = me?.fanren?.xianjie?.minghan?.events || null;
      if (!mhEvents) {
        try { mhEvents = this.world.d.lingjie?.minghanState?.(me)?.events || null; } catch (err) { swallow('nav.questBrief', err); mhEvents = null; }
      }
      const mh = mhEvents || {};
      const mev = MINGHAN_EVENTS.find((e) => !mh[e.id]);
      if (mev) {
        const doneN = MINGHAN_EVENTS.filter((e) => !!mh[e.id]).length;
        return `{HIY}【冥寒仙府現世・Event 0${mev.no}】進度 ${doneN}/${MINGHAN_EVENTS.length}｜下一步 ${mev.name}（${mev.levels}）{NOR}\n`;
      }
      return '{HIG}【仙界主線・前期引導／三大劇情／冥寒九大事件】已全部完成。{NOR}\n';
    }
    if (plane === 'lingjie') {
      const story = this.world.d.story;
      if (story?.goalRoom?.(me)) return '';
      const lines = (story?.available?.(me, true) || []).filter(({ line }) => String(line?.giver || '').startsWith('w-lingjie-')).slice(0, 3);
      if (!lines.length) return '';
      return `{HIY}【靈界主線・可接劇情】{NOR}\n${lines.map(({ line }) => `  ${line.title}：${story.startHint?.(line) || ''}`).join('\n')}\n`;
    }
    return '';
  },

  lingjieStoryRoom(me) {
    try {
      const story = this.world.d.story;
      const list = (story?.available?.(me, true) || []).filter(({ line }) => String(line?.giver || '').startsWith('w-lingjie-'));
      for (const { line } of list) {
        const g = line.steps?.[0]?.goal;
        if (!g) continue;
        if (g.type === 'ask' || g.type === 'give') return this.spawnRoomOf(g.npc) || this.spawnRoomOf(line.giver);
        if (g.type === 'enter') return g.room || null;
        if (g.type === 'kill' || g.type === 'duel' || g.type === 'subdue') return this.spawnRoomOf(g.target);
        if (g.type === 'collect') return this.spawnRoomOf(g.item) || this.dropRoomOf(g.item);
        if (g.type === 'survive') return g.room || this.spawnRoomOf(g.target);
      }
    } catch (err) { swallow('nav.lingjieStoryRoom', err); /* 選配 */ }
    return null;
  },

  questRoom(me) {
    const plane = this._roomPlane(me);
    if (plane === 'renjie') return this.renjieQuestRoom(me);
    if (plane === 'xianjie') return this.xianjieQuestRoom(me);
    const storyRoom = this.world.d.story?.goalRoom(me);
    const q = (this.world.legacyQuestData?.MAIN || [])[me.quests.main.step];
    if (storyRoom && (!q || this.planet(me.room().id) !== 'delta')) return storyRoom;
    if (q) {
      const g = q.goal;
      if (g.type === 'ask' || g.type === 'give') return this.spawnRoomOf(g.npc);
      if (g.type === 'kill' || g.type === 'mhkill') return g.type === 'mhkill' && !me.mech ? 'capital/hangar' : this.spawnRoomOf(g.target);
      if (g.type === 'join') return 'capital/training-yard';
      if (g.type === 'fatima') return 'capital/fatima-workshop';
      if (g.type === 'enter') return g.room;
      // 異界篇：還沒進過異界就帶去星門；要累積劇情線時，有進行中的劇情就去那裡，否則回星門挑一個
      if (g.type === 'world' || g.type === 'lines') return storyRoom || 'gate/hall';
    }
    const sectQuests = this.world.d.quest?.sectQuestList?.(me) || [];
    const s = sectQuests.find((q) => q.n >= q.count) || sectQuests[0];
    if (s) {
      if (s.n >= s.count) {
        // 送信／收集（有記錄 giver）回原師父；舊存檔沒有 giver 才退回目前 family 的師父。
        const giver = s.giver ? this.world.protos.get(s.giver) : null;
        const master = giver?.id || (s.family && me.masterForFamily?.(s.family)) || me.master;
        return master && this.spawnRoomOf(master);
      }
      if (s.kind === 'deliver') return this.spawnRoomOf(s.target);
      if (s.kind === 'collect') {
        // 用題目指定的 hintRoom；沒有才退回可掉該物品的怪物房間。
        return s.hintRoom || this.dropRoomOf(s.item) || (s.hintNpc && this.spawnRoomOf(s.hintNpc)) || this.spawnRoomOf(s.target);
      }
      return this.spawnRoomOf(s.target);
    }
    if (me.quests.bounty) return this.spawnRoomOf(me.quests.bounty.target);
    if (plane === 'lingjie') return storyRoom || this.lingjieStoryRoom(me);
    return storyRoom;
  },

  // 把「法提瑪工房」「quest」「北境荒原」之類的字解析成房間
  resolve(me, word) {
    const w = this.world;
    word = String(word || '').trim();
    if (!word) return null;
    if (/^(quest|任務)$/i.test(word)) return this.questRoom(me);
    // 補給：最近的休息處、食物、水源、打工處
    const S = w.d.service;
    const kind = /^(旅店|客棧|休息|旅館|rest|inn|sleep)$/i.test(word) ? 'inn'
      : /^(補給|食物|糧食|吃的|food|雜貨)$/i.test(word) ? 'food'
        : /^(水源|水|喝水|water)$/i.test(word) ? 'water'
          : /^(打工|工作|work|job)$/i.test(word) ? 'work' : null;
    if (kind && S) return S.nearest(me, kind)?.room.id || null;
    if (/^(練功|打怪|練級|hunt|train)$/i.test(word) && S) return S.nearestHunt(me);
    if (/^(機庫|hangar|MH)$/i.test(word) && S) return S.nearest(me, 'hangar')?.room.id || null;
    if (/^(錢莊|銀行|bank)$/i.test(word) && S) return S.nearest(me, 'bank')?.room.id || null;
    // 網頁地圖點房間時送房間 id（例如 village/store）
    if (/^[a-z0-9-]+\/[a-z0-9-]+$/.test(word)) {
      const r = w.room(word);
      if (r && r.zone !== 'ghost') return r.id;
      // 也接受師父 proto id（例如 w-jianghu/ning-zhongze）；找不到房間才轉交師門索引。
      const hr = me.room();
      const sectHit = w.d.sect?.resolveRoom?.(word, hr ? this.planet(hr.id) : null);
      return sectHit || null;
    }
    // 地標與房間重名時，優先目前所在的世界（例如在俠客古道找「華山・蒼龍嶺」，
    // 不會被再戰江湖的同名房間搶走）；再看是否同一個區域。
    const here = me.room();
    const herePlanet = here ? this.planet(here.id) : null;
    // 只認目前世界真的有的地標房（單機版沒有舊世界的房間）。
    const lm = LANDMARKS.filter(([, id]) => w.room(id)).sort((a, b) => Number(this.planet(b[1]) === herePlanet) - Number(this.planet(a[1]) === herePlanet));
    const planeOfId = (id) => String(id || '').match(/^w-(renjie|lingjie|xianjie)-/)?.[1] || null;
    const herePlaneId = planeOfId(here?.id);
    const exact = lm.find(([n]) => n === word);
    // 地標與別的位面同名時，先找本位面的同名房。
    if (exact && (!herePlaneId || planeOfId(exact[1]) === herePlaneId || ![...w.rooms.values()].some((r) => r.name === word && planeOfId(r.id) === herePlaneId))) return exact[1];
    const rooms = [...w.rooms.values()].filter((r) => r.zone !== 'ghost' && !r.floor);
    // 同名房以目前位面優先（靈界與人界都有「萬妖谷」）。
    const exactRoom = rooms.filter((r) => r.name === word)
      .sort((a, b) => (Number(planeOfId(b.id) === herePlaneId) - Number(planeOfId(a.id) === herePlaneId))
        || (Number(this.planet(b.id) === herePlanet) - Number(this.planet(a.id) === herePlanet))
        || ((b.zone === here?.zone) - (a.zone === here?.zone)))[0];
    if (exactRoom) return exactRoom.id;
    // 支援門派名／familyId／師父名（精確匹配優先於部分地標或房名）。
    const sectRoom = w.d.sect?.resolveRoom?.(word, herePlanet);
    if (sectRoom) return sectRoom;
    const part = lm.find(([n]) => n.includes(word) || word.includes(n));
    if (part) return part[1];
    const byName = rooms.filter((r) => r.name.includes(word));
    byName.sort((a, b) => (Number(this.planet(b.id) === herePlanet) - Number(this.planet(a.id) === herePlanet))
      || ((b.zone === here?.zone) - (a.zone === here?.zone)));
    return byName[0]?.id || null;
  },

  compress(dirs) {
    const out = [];
    for (const d of dirs) {
      const last = out[out.length - 1];
      if (last && last.d === d) last.n++;
      else out.push({ d, n: 1 });
    }
    return out.map(({ d, n }) => d.startsWith('portal:')
      ? `傳送至${this.world.room(d.slice(7))?.name || '傳送陣'}${n > 1 ? `×${n}` : ''}`
      : `${n > 1 ? n : ''}${SHORT[d] || d}`).join(' ');
  },

  // 跨行星時先導航到本星球的星港
  plan(me, word) {
    const w = this.world;
    const dest = this.resolve(me, word);
    if (!dest || !w.room(dest)) return { error: `找不到「${word}」這個地方。輸入 travel 看地標清單，或 where room 〈關鍵字〉 查位置。` };
    const here = me.room();
    let target = dest;
    let note = '';
    const pFrom = this.planet(here.id);
    const pTo = this.planet(dest);
    if (pFrom !== pTo) {
      if (pFrom.startsWith('world:')) {
        target = this.portOf(pFrom);
        note = `你在異界「${this.planetName(pFrom)}」，要先回到入口用 portal home 返回萬界星門。`;
      } else if (pTo.startsWith('world:')) {
        target = pFrom === 'delta' ? 'gate/hall' : this.portOf(pFrom);
        const key = this.worlds().find((x) => `world:${x.zone}` === pTo)?.key;
        note = pFrom === 'delta'
          ? `${w.room(dest).name}在異界「${this.planetName(pTo)}」，到萬界星門輸入 portal ${key}。`
          : `${w.room(dest).name}在異界，要先回德爾塔・貝倫（fly），再到萬界星門。`;
      } else {
        target = this.portOf(pFrom);
        note = `${w.room(dest).name}在${this.planetName(pTo)}，要先到星港搭航線（fly）。`;
      }
    }
    if (here.id === target) return { dirs: [], dest, target, note };
    // 先找一條不經過致命危險區域的路；真的繞不開才走原路，並提醒
    const S = w.d.service;
    const deadly = S ? (id) => S.dangerFor(me, id) === 'deadly' : null;
    let dirs = deadly ? this.findPath(me, here.id, target, deadly) : null;
    let danger = [];
    if (!dirs) {
      dirs = this.findPath(me, here.id, target);
      if (dirs && S) danger = S.deadlyOnPath(me, here.id, dirs);
    }
    if (dirs && !danger.length && S?.dangerFor(me, target) === 'deadly') danger = [target];
    if (!dirs) {
      let why = '找不到能走過去的路';
      if (me.mech) why += '（MH 進不了室內與窄路，先下機看看）';
      else if (w.room(target)?.floor) why += '（試煉塔要一層一層打上去）';
      return { error: `${why}。` };
    }
    return { dirs, dest, target, note, danger };
  },

  path(me, word) {
    if (!word) return this.listLandmarks(me);
    const r = this.plan(me, word);
    if (r.error) return me.tell(r.error + '\n');
    const room = this.world.room(r.target);
    if (!r.dirs.length) return me.tell(`你已經在${room.name}了。${r.note ? r.note + '\n' : '\n'}`);
    me.tell(`往{HIC}${room.name}{NOR}的路（${r.dirs.length} 步）：{HIY}${this.compress(r.dirs)}{NOR}\n${r.note ? r.note + '\n' : ''}輸入 travel ${word} 可以自動走過去。\n`);
  },

  // U-12：只打部分地名且同一位面有好幾個符合時，列出選項讓玩家挑（單機版）。
  ambiguous(me, word) {
    const w = this.world;
    const q = String(word || '').trim();
    if (!w.pureLingjie || !q || q.includes('/')) return null;
    if (/^(quest|任務|旅店|客棧|休息|旅館|rest|inn|sleep|補給|食物|糧食|吃的|food|雜貨|水源|水|喝水|water|打工|工作|work|job|練功|打怪|練級|hunt|train|機庫|hangar|MH|錢莊|銀行|bank)$/i.test(q)) return null;
    const here = String(me.room()?.zone || '').match(/^w-(renjie|lingjie|xianjie)-/)?.[0];
    const rooms = [...w.rooms.values()].filter((r) => !r.floor && (!here || r.zone.startsWith(here)));
    if (rooms.some((r) => r.name === q) || LANDMARKS.some(([n, id]) => n === q && w.room(id))) return null;
    if (w.d.sect?.resolveRoom?.(q, this.planet(me.room().id))) return null;
    const found = new Map();
    for (const r of rooms) if (r.name.includes(q) && !found.has(r.name)) found.set(r.name, r);
    if (found.size < 2) return null;
    return [...found.values()].sort((a, b) => Number(b.zone === me.room().zone) - Number(a.zone === me.room().zone)).slice(0, 8);
  },

  travel(me, word) {
    const w = this.world;
    if (!word) return this.listLandmarks(me);
    if (me.isFighting()) return me.tell('戰鬥中沒辦法趕路。\n');
    // 單機版：走動就能還陽，travel 直接代勞第一步。
    if (me.ghost && w.pureLingjie) w.d.death.revive(me);
    if (me.ghost) return me.tell('你的魂魄只能沿著迴廊往前走。\n');
    const options = this.ambiguous(me, word);
    if (options) return me.tell(`「${String(word).trim()}」有好幾個地方：${options.map((r) => link(`travel ${r.name}`, r.name, 'cmd')).join('、')}。點一個或輸入完整名字。\n`);
    const isQuest = /^(quest|任務)$/i.test(String(word).trim());
    const plane = this._roomPlane(me);
    const fanrenQuest = isQuest && (plane === 'renjie' || plane === 'xianjie' || plane === 'lingjie');
    const qnote = fanrenQuest ? this.questBrief(me) : '';
    if (fanrenQuest && !this.questRoom(me)) {
      return me.tell(qnote || '目前沒有可前往的任務地點。\n');
    }
    const r = this.plan(me, word);
    if (r.error) return me.tell(r.error + '\n');
    const room = w.room(r.target);
    if (!r.dirs.length) return me.tell(`你已經在${room.name}了。${r.note || ''}${qnote ? `\n${qnote.trim()}` : ''}\n`);
    // 非經過危險區域不可：先提醒，一分鐘內再輸入一次才出發
    if (r.danger?.length) {
      const ack = me.travelAck;
      if (!(ack && ack.target === r.target && ack.until > w.pulses)) {
        me.travelAck = { target: r.target, until: w.pulses + 240 };
        const S = w.d.service;
        const names = [...new Set(r.danger.map((id) => w.room(id)?.name))].slice(0, 4);
        const worst = Math.max(...r.danger.map((id) => S.dangerOf(id)));
        return me.tell(`{HIR}⚠ 這條路繞不開危險區域：${names.join('、')}（會主動攻擊的敵人約 ${worst} 級，你的等級 ${w.d.leveling?.shownLevel(me) ?? w.d.skills.power(me)}）。真的要走，一分鐘內再輸入一次同樣的 travel。${w.pureLingjie ? `替代做法：沒有安全的路線，可先 travel 練功提升到約 L${Math.max(1, worst - 4)} 再走，或先 ally 結盟。` : ''}{NOR}\n`);
      }
      me.travelAck = null;
    }
    const token = { confirmed: !!r.danger?.length };
    me.travelling = token;
    me.tell(`{HIC}你動身前往${room.name}（${r.dirs.length} 步，輸入 stop 停下）。{NOR}${r.note ? `\n${r.note}` : ''}${qnote ? `\n${qnote.trim()}` : ''}\n`);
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
      if (dir.startsWith('portal:')) {
        const target = w.room(dir.slice(7));
        if (!target) { me.travelling = null; return me.tell('{YEL}傳送陣忽然黯淡，旅程中斷了。{NOR}\n'); }
        me.tell(`{HIC}${target.name}的傳送陣嗡然亮起，靈光一閃，你已踏上陣台。{NOR}\n`);
        w.d.move.teleport(me, target, `${me.name}步入傳送陣，靈光一閃消失在虛空。\n`, `虛空靈光一閃，${me.name}自傳送陣走出。\n`);
      } else w.d.move.go(me, dir);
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
    const names = LANDMARKS.filter(([n, id, opt]) => !opt?.alias && w.room(id) && this.planet(id) === here).map(([n]) => n);
    let o = `{HIC}${this.planetName(here)}的地標{NOR}（travel 〈地標〉 自動前往，path 〈地標〉 只看路線）：\n`;
    for (let i = 0; i < names.length; i += 6) o += '  ' + names.slice(i, i + 6).map((n) => pad(n, 12)).join('') + '\n';
    o += '也可以輸入房間的名字，或 travel quest 前往目前任務的地點。\n';
    me.tell(o);
  },

  areas(me) {
    const w = this.world;
    if (w.pureLingjie) {
      let o = '{HIC}◎ 靈界區域一覽 ◎{NOR}（各板塊以傳送陣互通）\n';
      for (const z of w.zones.values()) {
        const area = (w.legacyAtlasAreas || []).find((a) => a.zone === z.id);
        o += `  ${pad(z.name, 28)}${pad(z.rooms?.length ? `${z.rooms.length} 間` : '', 8)}${area?.levels || ''}\n`;
      }
      o += '{HIM}◎ 傳送陣與地標 ◎{NOR}\n';
      for (const x of this.worlds()) o += `  ${pad(x.name, 24)}${pad(x.levels || '?', 10)}portal ${x.key}\n`;
      return me.tell(o + '用 travel〈地標／師門／房間名〉可自動尋路；sect 查 22 大師門位置。\n');
    }
    let o = '{HIC}◎ 區域一覽 ◎{NOR}（建議等級大約是你主要武功的等級）\n';
    for (const a of AREAS) {
      const z = w.zones.get(a.zone);
      if (!z) continue;
      o += `  ${pad(z.name, 18)}${pad(a.levels, 10)}${pad(`${z.rooms.length} 間`, 8)}${a.how}\n`;
    }
    const worlds = this.worlds();
    if (worlds.length) {
      o += '{HIM}◎ 異界（王都中央廣場往下的萬界星門，portal 〈代號〉）◎{NOR}\n';
      for (const x of worlds) o += `  ${pad(x.name, 18)}${pad(x.levels || '?', 10)}${pad(`portal ${x.key}`, 18)}${x.homage ? `致敬《${x.homage}》` : ''}\n`;
    }
    me.tell(o + `目前你的等級 ${w.d.leveling?.shownLevel(me) ?? w.d.skills.power(me)}。\n`);
  },

  recall(me) {
    const w = this.world;
    if (me.isFighting()) return me.tell('戰鬥中無法回城！\n');
    if (me.ghost) return me.tell('你的魂魄只能沿著迴廊往前走。\n');
    if (me.mech) return me.tell('駕駛 MH 時不能使用回城，先下機吧。\n');
    if (this.planet(me.room().id) !== this.planet(me.recall)) return me.tell(this.planet(me.room().id).startsWith('world:') ? '異界的時空和星團不同，星符在這裡不管用。回到入口用 portal home 吧。\n' : '你的復活點在另一顆行星上，得搭星港航線回去。\n');
    const wait = Math.ceil(((me.lastRecall ?? -Infinity) + RECALL_COOLDOWN * 4 - w.pulses) / 4);
    if (wait > 0) return me.tell(`回城的星符還在冷卻，還要 ${Math.ceil(wait / 60)} 分鐘。\n`);
    const room = w.room(me.recall) || w.room('w-lingjie-tianyuan/feisheng-platform') || w.room('village/temple');
    me.lastRecall = w.pulses;
    me.travelling = null;
    me.tell('{HIC}你捏碎一枚星符，周圍的景物化作流光……{NOR}\n');
    w.d.move.teleport(me, room, `${me.name}捏碎一枚星符，化作一道流光消失了。\n`, `一道流光落下，${me.name}出現在這裡。\n`);
  },

  // ---------- 萬界星門 ----------
  portal(me, arg) {
    const w = this.world;
    const room = me.room();
    // v131：三界（人界／靈界／仙界）的傳送陣皆為 room.portals；old 世界仍走萬界星門。
    if (/^w-(renjie|lingjie|xianjie)-/.test(room?.zone || '') && w.d.lingjie?.portalCommand) return w.d.lingjie.portalCommand(me, arg);
    const worlds = this.worlds();
    const inWorld = this.planet(room.id).startsWith('world:');
    if (me.isFighting()) return me.tell('戰鬥中無法穩住心神穿越星門！\n');
    if (me.mech) return me.tell('MH 太巨大了，穿不過星門。先下機吧。\n');
    if (inWorld) {
      if (!room.has('portal')) return me.tell('這裡感覺不到星門的波動，得回到你來時的入口。\n');
      if (arg && arg !== 'home' && arg !== '回去') return me.tell('在異界只能 portal home 回到萬界星門。\n');
      me.travelling = null;
      return w.d.move.teleport(me, w.room('gate/hall') || w.room('w-lingjie-tianyuan/feisheng-platform'), `${me.name}踏入光門，身影漸漸淡去。\n`, `星門泛起漣漪，${me.name}從光中走了出來。\n`);
    }
    if (room.id !== 'gate/hall') return me.tell('只有在萬界星門（王都中央廣場往下）才能開啟通往異界的門。\n');
    if (!arg) {
      const lines = worlds.map((x) => `  ${pad(x.key, 10)}${pad(x.name, 22)}建議 ${pad(x.levels || '?', 9)}${x.homage ? `（向${x.homage}致敬）` : ''}`);
      return me.tell(`{HIM}萬界星門映出 ${worlds.length} 個異界的光影{NOR}（portal 〈代號〉 前往，在異界入口 portal home 回來）：\n${lines.join('\n')}\n輸入 stories 看各異界的劇情線。\n`);
    }
    const dest = worlds.find((x) => x.key === arg || x.name.includes(arg) || x.homage === arg);
    if (!dest) return me.tell('星門裡沒有這個異界。輸入 portal 看清單。\n');
    const target = w.room(dest.entry);
    if (!target) return me.tell('那個異界的入口似乎崩塌了。\n');
    me.travelling = null;
    me.tell(`{HIM}你踏進星門，四周的景物化作流動的光，耳邊響起另一個世界的風聲……{NOR}\n`);
    w.d.move.teleport(me, target, `${me.name}踏入星門，消失在光芒裡。\n`, `空間裂開一道光門，${me.name}從另一個世界走了進來。\n`);
  },

  // ---------- 星港航線 ----------
  fly(me, arg) {
    const w = this.world;
    const room = me.room();
    const routes = ROUTES[room.id];
    if (!room.has('spaceport') || !routes) return me.tell('這裡不是星港，沒有航線可以搭。\n');
    if (!arg) {
      return me.tell('可以搭乘的航線（fly 〈代號〉）：\n' + routes.map((r) => `  ${pad(r.key, 10)}${pad(r.name, 30)}${r.cost} 星團幣`).join('\n') + '\n');
    }
    const r = routes.find((x) => x.key === arg || x.name.includes(arg));
    if (!r) return me.tell('沒有這條航線。輸入 fly 看清單。\n');
    if (me.isFighting()) return me.tell('戰鬥中不能登艦！\n');
    if (me.mech) return me.tell('MH 要另外辦理貨運，先下機吧。\n');
    if (me.gold < r.cost) return me.tell(`船票要 ${r.cost} 星團幣，你的錢不夠。\n`);
    me.gold -= r.cost;
    me.travelling = null;
    const cabin = w.room('starport/cabin') || w.room('w-lingjie-tianyuan/feisheng-platform');
    if (!cabin) return me.tell('星港關閉中，暫時沒有航班。\n');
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
