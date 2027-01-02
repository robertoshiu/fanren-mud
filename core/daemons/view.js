// VIEW_D：把引擎狀態與戰鬥過程整理成畫面資料（圖形版用）。只讀狀態、不改規則、不使用 world.rng。
// 只送給 conn.gfx 為真的連線；文字版與 telnet 不會收到，也不會累積任何事件。
// 協定見 docs/client-protocol.md 的「圖形版資料」。
import { ROOM_BIOMES } from '../content/biomes.js';
import { BIOMES, FEATURES } from '../content/biome-types.js';
import { shapeOf } from '../content/shapes.js';
import { lookOf } from '../content/looks.js';

export const VIEW_VERSION = 1;
export const EVENTS_PER_MESSAGE = 24;
const WEATHER_KEYS = ['clear', 'clouds', 'breeze', 'rain', 'thunder', 'mist'];
const MAX_FOES = 5;
export const MAX_SWORDS = 12; // 畫面最多同時畫幾口飛劍

const biomeIndex = (() => {
  const m = new Map();
  for (const [zone, packed] of Object.entries(ROOM_BIOMES)) {
    for (const part of packed.split(';')) {
      const [code, keys] = part.split(':');
      const v = [BIOMES[parseInt(code[0], 36)], code[1] === '-' ? null : FEATURES[parseInt(code[1], 36)]];
      for (const k of keys.split(',')) m.set(`${zone}/${k}`, v);
    }
  }
  return m;
})();
export const biomeOf = (roomId) => biomeIndex.get(roomId) || null;

const watching = (p) => !!p?.session?.conn?.gfx;
const pct = (hp, max) => Math.max(0, Math.min(100, Math.round((hp / Math.max(1, max)) * 100)));

export default {
  init(world) {
    this.world = world;
    this.queue = new Map(); // 玩家 → 事件
    this.fights = 0;
  },

  // ---------- 場景 ----------
  scene(p) {
    const room = p.room?.();
    if (!room) return null;
    const pocket = room.zone === 'w-pocket-space';
    // 洞府與遺跡是動態掛接的房間，不在地貌表與房號表裡：畫成洞窟，靈氣跟著入口所在位面。
    const cavern = !pocket && !!room.anchorZone;
    const [biome, feature] = biomeOf(room.id) || [pocket ? 'grove' : cavern ? 'cave' : 'mountain', null];
    const zone = pocket ? String(p.pocket?.returnRoom || '') : room.anchorZone || room.zone;
    return {
      v: VIEW_VERSION, biome, feature,
      indoor: !room.outdoor && (!!room.has?.('indoor') || biome === 'cave'),
      qi: zone.startsWith('w-xianjie') ? 'xian' : zone.startsWith('w-renjie') ? 'thin' : 'rich',
      tone: biome === 'demon' ? 'blood' : biome === 'ice' ? 'ice' : biome === 'volcano' ? 'fire' : null,
      seed: this.world.d.login.roomNum(room.id) || [...room.id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 100003, 7),
      me: { female: p.gender === 'female', weapon: this.world.d.skills.attackCat(p) },
      actors: room.livings().filter((l) => l !== p && !l.dead).slice(0, 24).map((l) => this.actor(l, p)),
    };
  },

  actor(l, p) {
    const look = lookOf(l);
    const shape = l.isPuppet && !l.isAvatar ? 'golem' : shapeOf(l);
    const rank = l.rank || (l.has?.('boss') ? 'boss' : l.has?.('elite') ? 'elite' : null);
    return {
      ref: this.refOf(l, p), name: l.name, shape, female: l.gender === 'female',
      ...(shape === 'human' ? { arm: this.world.d.skills.attackCat(l) } : {}), // 慣用的武功類別，畫面據此決定手持兵器與架式
      ...(look ? { look } : {}),
      ...(rank && l.title ? { title: String(l.title).slice(0, 24) } : {}), // 首領與菁英的頭銜，登場時使用
      rank, level: l.level || null, kind: l.isPlayer ? 'player' : l.isPuppet ? 'puppet' : l.isPartner ? 'partner' : l.sim ? 'sim' : 'npc',
      hostile: !!(l.targets?.includes(p) || l.has?.('aggressive')), cmd: `look @${l.uid}`,
    };
  },

  sky() {
    const N = this.world.d.nature;
    const t = N.now();
    return { v: VIEW_VERSION, shichen: t.shichen, night: N.isNight(), weather: WEATHER_KEYS[N.weather] || 'clear', lingchao: !!N.lingchaoActive?.() };
  },

  pushSky(p = null) {
    const d = this.sky();
    const sig = JSON.stringify(d);
    for (const x of p ? [p] : this.world.players.values()) {
      if (!watching(x) || (!p && x.skySig === sig)) continue;
      x.skySig = sig;
      x.session.data('sky', d);
    }
  },

  // 房內人物進出：下一次 flush 時補送場景人物
  touch(room) {
    for (const p of room?.players?.() || []) if (watching(p)) p.sceneStale = true;
  },

  // ---------- 戰鬥 ----------
  refOf(l, p) {
    if (l === p) return 'me';
    return `@${l.uid}`;
  },

  // 和這位玩家有關的一方：本人、他的對手、他的傀儡與道侶
  concerns(p, l) {
    return l === p || l?.owner === p || p.targets.includes(l) || l?.targets?.includes(p) || l?.ally?.leader === p;
  },

  // a、t：攻守雙方；make(ref) 產生該觀看者的事件
  emit(a, t, make) {
    const room = t?.room?.() || a?.room?.();
    if (!room?.players) return;
    for (const p of room.players()) {
      if (!watching(p) || !(this.concerns(p, a) && this.concerns(p, t))) continue;
      this.enqueue(p, make((l) => this.refOf(l, p)), [a, t]);
    }
  },

  enqueue(p, ev, who = []) {
    let q = this.queue.get(p);
    if (!q) this.queue.set(p, (q = { events: [], seen: new Set() }));
    for (const l of who) if (l && l !== p) q.seen.add(l);
    q.events.push(ev);
  },

  skillName(sp, special) {
    return typeof special === 'string' ? special : this.world.d.skills.def(sp)?.name || null;
  },

  elementOf(sp, special) {
    const d = this.world.d.skills.def(sp);
    return d?.element || this.world.d.partner?.inferElement?.(`${sp || ''} ${d?.name || ''} ${typeof special === 'string' ? special : ''}`) || null;
  },

  // 本命飛劍已解鎖的人以劍招出大招時，連帶飛劍數量
  swordsOf(a, fx) {
    const n = a?.fanren?.fabao?.natal;
    return fx.special && fx.cat === 'sword' && n?.unlocked ? Math.min(MAX_SWORDS, Number(n.count) || 0) : 0;
  },

  // 協戰的傀儡、化身、道侶在房間裡的角色；entity 為部署代號或道侶代號
  companionOf(p, entity) {
    if (!entity || !p?.isPlayer) return null;
    const here = (l) => l.env && l.room() === p.room();
    return (p.puppetNpcs || []).find((l) => here(l) && (l.puppetUnit === entity || l.ids?.includes(entity)))
      || (p.partnerNpcs || []).find((l) => here(l) && l.partnerId === entity) || null;
  },

  // entity：由同伴代打時的代號。ally 事件由同伴出招，招式名只是提示，不算主角的大招
  attack(a, t, fx, result, dmg = 0, entity = null) {
    const swords = entity ? 0 : this.swordsOf(a, fx);
    const by = this.companionOf(a, entity);
    this.emit(a, t, (ref) => ({
      t: 'attack', from: ref(by || a), to: ref(t), cat: fx.cat || 'unarmed', el: this.elementOf(fx.sp, fx.special), skill: this.skillName(fx.sp, fx.special),
      result, dmg, big: !!fx.special && !by, crit: !!fx.crit, left: pct(Math.max(0, t.hp), t.maxHp),
      ...(by ? { ally: true } : {}),
      ...(swords > 1 ? { swords } : {}),
    }));
  },
  guard(t, by, dmg) {
    const c = this.companionOf(t, by === 'wuzi' ? 'wuzi-tongxinmo' : by);
    this.emit(t, t, (ref) => ({ t: 'guard', from: c ? ref(c) : by, to: ref(t), dmg }));
  },
  ability(a, t, name, kind) { this.emit(a, t, (ref) => ({ t: 'ability', from: ref(a), to: ref(t), skill: name, kind, left: pct(a.hp, a.maxHp) })); },
  awe(a, t, kind, label) { this.emit(a, t, (ref) => ({ t: 'awe', from: ref(a), to: ref(t), kind, skill: label })); },
  down(t, a, dead) { this.emit(a || t, t, (ref) => ({ t: 'down', to: ref(t), dead: !!dead })); },

  // 超過上限時合併普通攻擊；大招、擊倒、玩家受創不合併
  compact(events) {
    if (events.length <= EVENTS_PER_MESSAGE) return events;
    const keep = (e) => e.t !== 'attack' || e.big || e.crit || e.to === 'me';
    const out = [];
    const merged = new Map();
    for (const e of events) {
      if (keep(e)) { out.push(e); continue; }
      const k = `${e.from}|${e.to}|${e.result}|${e.ally ? e.skill : ''}`;
      const m = merged.get(k);
      if (!m) { const c = { ...e, n: 1 }; merged.set(k, c); out.push(c); } else { m.dmg += e.dmg; m.left = e.left; m.n++; }
    }
    return out.slice(-EVENTS_PER_MESSAGE);
  },

  foesOf(p, seen) {
    const room = p.room();
    const list = [...new Set([...p.targets, ...(seen || [])])].filter((l) => l !== p && l.owner !== p && !l.isPlayer);
    return list.slice(0, MAX_FOES).map((l) => ({
      ...this.actor(l, p), hostile: l.ally?.leader !== p, hp: pct(l.dead ? 0 : Math.max(0, l.hp), l.maxHp), maxHp: 100, gone: l.dead || l.room?.() !== room, charging: l.charging?.name || null,
    }));
  },

  // 每拍結束：同一拍的事件合併成一則；戰鬥開始與結束也在這裡判定
  flush() {
    for (const p of this.world.players.values()) {
      if (!watching(p)) continue;
      const q = this.queue.get(p);
      const fighting = p.isFighting();
      if (q || fighting !== !!p.viewFight) {
        if (!p.viewFight && (fighting || q)) p.viewFight = { id: `f-${++this.fights}`, seq: 0, fresh: true };
        const f = p.viewFight;
        const events = this.compact(q?.events || []);
        if (f.fresh) events.unshift({ t: 'start' });
        if (!fighting) events.push({ t: 'end', result: p.ghost || p.unconscious > 0 ? 'lost' : 'done' });
        p.session.data('combat', { v: VIEW_VERSION, fightId: f.id, seq: f.seq++, foes: this.foesOf(p, q?.seen), events });
        f.fresh = false;
        if (!fighting) { p.viewFight = null; p.sceneStale = true; }
      }
      if (p.sceneStale) {
        p.sceneStale = false;
        const s = this.scene(p);
        if (s) p.session.data('actors', { v: VIEW_VERSION, seed: s.seed, actors: s.actors });
      }
    }
    this.queue.clear();
  },

  // ---------- 儀式 ----------
  // 結果已由引擎決定；畫面跳過或關閉都不影響
  ceremony(p, d) {
    if (!watching(p)) return;
    const el = { wind: 'wind', thunder: 'thunder', ice: 'ice', dark: 'dark' }[p.fanren?.root?.id] || null;
    p.session.data('ceremony', { v: VIEW_VERSION, el, female: p.gender === 'female', ...d });
  },
};
