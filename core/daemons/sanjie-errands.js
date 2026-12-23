// v134 純凡人三界（人界／靈界／仙界）押鏢商隊（escort）與執法緝捕令（track）系統。
// 不含任何舊武俠（w-xiake/*）或舊東方故事（w-eastern/*）殘留；所有路線與目標動態取自三界非安全區。
import { swallow } from '../optional.js';
import { Npc } from '../entity.js';
import { DIR_NAMES } from '../text.js';

export const ESCORT_COOLDOWN = 1200; // 5 分鐘（4 pulses/秒）
export const ABANDON_COOLDOWN = 600;
export const TRACK_COOLDOWN = 1200;

export const SANJIE_ESCORT_ROUTES = Object.freeze([
  Object.freeze({
    id: 'rj-tiannan',
    plane: 'renjie',
    name: '天南越國商隊',
    aliases: ['天南', '越國', '黃楓', 'rj-tiannan'],
    acceptRoom: 'w-renjie-zhengdao/tiannan-market',
    destination: 'w-renjie-yueguo/huangfeng-gate',
    receiverName: '黃楓谷接貨執事',
    ambushRooms: Object.freeze(['w-renjie-yueguo/fujia-grain-road']),
    banditName: '越國劫道散修',
    baseLevel: 85,
    reward: Object.freeze({ gold: 1800, exp: 3200, pot: 40 }),
    desc: '護送靈石與煉氣丹藥自天南坊市前往黃楓谷山門（建議 L40–180）。',
  }),
  Object.freeze({
    id: 'rj-xinghai',
    plane: 'renjie',
    name: '亂星海海運商隊',
    aliases: ['星海', '亂星海', '外星海', 'rj-xinghai'],
    acceptRoom: 'w-renjie-neixinghai/tianxing-city-gate',
    destination: 'w-renjie-waixinghai/waixing-auction-dock',
    receiverName: '拍賣碼頭掌事',
    ambushRooms: Object.freeze(['w-renjie-neixinghai/xinggong-battle-sea']),
    banditName: '亂星海海盜',
    baseLevel: 320,
    reward: Object.freeze({ gold: 4500, exp: 18000, pot: 120 }),
    desc: '護送星海奇物自天星城門渡往外星海拍賣碼頭（建議 L220–450）。',
  }),
  Object.freeze({
    id: 'rj-dajin',
    plane: 'renjie',
    name: '大晉昆吾補給隊',
    aliases: ['大晉', '昆吾', 'rj-dajin'],
    acceptRoom: 'w-renjie-dajin/dajin-capital',
    destination: 'w-renjie-kunwu/kunwu-entrance',
    receiverName: '昆吾接應執事',
    ambushRooms: Object.freeze(['w-renjie-dajin/qianzhu-mountain']),
    banditName: '大晉黑市劫修',
    baseLevel: 580,
    reward: Object.freeze({ gold: 8000, exp: 42000, pot: 240 }),
    desc: '護送破禁符籙自大晉皇都直抵昆吾山入口（建議 L450–750）。',
  }),
  Object.freeze({
    id: 'lj-tianyuan',
    plane: 'lingjie',
    name: '天淵蠻荒商隊',
    aliases: ['天淵', '靈界', '蠻荒', 'lj-tianyuan'],
    acceptRoom: 'w-lingjie-tianyuan/tianyuan-outer-market',
    destination: 'w-lingjie-wilds/cross-clan-camp',
    receiverName: '集結營軍需官',
    ambushRooms: Object.freeze(['w-lingjie-wilds/wilds-border']),
    banditName: '蠻荒劫修',
    baseLevel: 950,
    reward: Object.freeze({ gold: 16000, exp: 95000, pot: 450 }),
    desc: '護送靈界軍資自天淵外城坊市前往蠻荒跨族集結營（建議 L500–1300）。',
  }),
  Object.freeze({
    id: 'xian-caravan',
    plane: 'xianjie',
    name: '黑風中土仙商隊',
    aliases: ['仙界', '黑風', '中土', 'xian-caravan'],
    acceptRoom: 'w-xianjie-heifeng/heifeng-island-dock',
    destination: 'w-xianjie-zhongtu/zhongtu-teleport-city',
    receiverName: '中土仙城執事',
    ambushRooms: Object.freeze(['w-xianjie-heishan/fuyun-mountain-road']),
    banditName: '仙域黑市劫修',
    baseLevel: 2600,
    reward: Object.freeze({ gold: 45000, exp: 320000, pot: 1200 }),
    desc: '護送仙元石與仙丹自黑風群島碼頭前往中土傳送巨城（建議 L2200–3500）。',
  }),
]);

export const SANJIE_TRACK_HUBS = Object.freeze({
  renjie: Object.freeze({
    plane: 'renjie',
    roomId: 'w-renjie-zhengdao/tiannan-market',
    officerName: '天南坊市執法執事',
    banditPrefix: '通緝魔修',
    label: '人界天南執法緝拿令',
  }),
  lingjie: Object.freeze({
    plane: 'lingjie',
    roomId: 'w-lingjie-tianyuan/qingming-barracks',
    officerName: '青冥衛執法執事',
    banditPrefix: '叛逃劫修',
    label: '靈界青冥緝拿令',
  }),
  xianjie: Object.freeze({
    plane: 'xianjie',
    roomId: 'w-xianjie-heitu/heifeng-square',
    officerName: '無常盟懸賞壁執事',
    banditPrefix: '天庭逃犯',
    label: '仙界無常緝拿令',
  }),
});

const EPITHETS = ['血影', '黑煞', '孤狼', '無面', '玄骨', '赤煉', '陰風', '狂刀'];
const ROUTE_BY_ID = new Map(SANJIE_ESCORT_ROUTES.map((r) => [r.id, r]));
const nowPulses = (w) => Number(w?.pulses) || 0;

function planeOfRoom(room) {
  const z = String(room?.zone || room?.id || '');
  if (z.startsWith('w-xianjie-')) return 'xianjie';
  if (z.startsWith('w-lingjie-')) return 'lingjie';
  return 'renjie';
}

function findRoute(word, plane = null) {
  const raw = String(word || '').trim().toLowerCase();
  if (!raw) return null;
  const pool = plane ? SANJIE_ESCORT_ROUTES.filter((r) => r.plane === plane) : SANJIE_ESCORT_ROUTES;
  for (const r of pool) {
    if (raw === r.id.toLowerCase() || raw === r.name.toLowerCase() || r.aliases.some((a) => raw.includes(a.toLowerCase()))) return r;
  }
  for (const r of SANJIE_ESCORT_ROUTES) {
    if (raw === r.id.toLowerCase() || raw === r.name.toLowerCase() || r.aliases.some((a) => raw.includes(a.toLowerCase()))) return r;
  }
  return null;
}

function nonSafeRoomsOfPlane(w, plane) {
  const prefix = `w-${plane}-`;
  return [...w.rooms.values()].filter((r) => String(r.zone).startsWith(prefix) && !r.has('safe'));
}

function spawnAmbushNpc(w, room, name, level, ownerId, tag, protoPrefix) {
  const id = `${protoPrefix}-${ownerId}-${nowPulses(w)}-${Math.floor(Math.random() * 10000)}`;
  const skillLv = Math.max(10, Math.round(level));
  const proto = {
    id, zone: room.zone, kind: 'npc', name, title: tag,
    ids: [name, '劫修', '逃犯', 'bandit', id],
    gender: 'male', level: skillLv, flags: ['aggressive', 'nosave'],
    skills: { unarmed: skillLv, force: skillLv, dodge: Math.max(10, Math.round(skillLv * 0.85)), parry: Math.max(10, Math.round(skillLv * 0.85)) },
    enable: { unarmed: 'unarmed', force: 'force', parry: 'unarmed' },
    desc: `${name}（L${skillLv}），攔路或遭通緝的惡修，擊敗後可推進任務進度。`,
    drops: [],
  };
  const npc = new Npc(w, proto);
  npc.protoId = id;
  npc.proto = proto;
  npc.ownerTag = ownerId;
  npc.errandTag = tag;
  npc.moveTo(room);
  return npc;
}

export const sanjieEscortDaemon = {
  init(world) {
    this.world = world;
    this.ROUTES = SANJIE_ESCORT_ROUTES;
    this.hook();
  },
  hook() {
    const w = this.world;
    const q = w.d.quest;
    if (q && !q.__sanjieEscortHooked) {
      q.__sanjieEscortHooked = true;
      const origEnter = q.onEnter.bind(q);
      q.onEnter = (p, room) => {
        const ret = origEnter(p, room);
        try { this.onEnter(p, room); } catch (err) { swallow('sanjie-errands.hook', err); /* ignore */ }
        return ret;
      };
      const origKill = q.onKill.bind(q);
      q.onKill = (p, npc) => {
        const ret = origKill(p, npc);
        try { this.onKill(p, npc); } catch (err) { swallow('sanjie-errands.hook', err); /* ignore */ }
        return ret;
      };
    }
  },
  routes() { return SANJIE_ESCORT_ROUTES; },
  routeOf(p) { return p?.escort?.route ? ROUTE_BY_ID.get(p.escort.route) || null : null; },
  onEnter(p, room) {
    const e = p?.escort;
    if (!e || !room) return;
    const route = this.routeOf(p);
    if (!route) return;
    // 重新載入後伏兵不在了：回到埋伏地點時重新出現。
    if (e.stage === 'ambush' && room.id === e.mobRoom && !room.livings().some((l) => l.id === e.mobId && !l.dead)) {
      e.stage = 'escort';
      e.ambushed = false;
    }
    if (e.stage === 'escort' && route.ambushRooms.includes(room.id) && !e.ambushed) {
      e.ambushed = true;
      e.stage = 'ambush';
      e.mobRoom = room.id;
      const npc = spawnAmbushNpc(this.world, room, route.banditName, route.baseLevel, p.id, 'sanjie-escort', `${route.plane}/escort-bandit`);
      e.mobId = npc.id;
      p.tell(`{HIR}【商隊遇伏】${route.banditName}（L${route.baseLevel}）跳出攔住去路！擊敗他後即可抵達終點交差。{NOR}\n`);
    } else if ((e.stage === 'escort' || e.stage === 'cleared') && room.id === route.destination) {
      e.stage = 'arrived';
      p.tell(`{HIG}你已將商隊護送至「${room.name}」，請輸入 {HIW}escort report{HIG} 向${route.receiverName}交差領賞！{NOR}\n`);
    }
  },
  onKill(p, npc) {
    const e = p?.escort;
    if (!e || npc?.errandTag !== 'sanjie-escort' || npc?.ownerTag !== p?.id) return;
    e.stage = 'cleared';
    e.mobId = null;
    p.tell(`{HIG}你已擊退攔路劫修！請前往目的地輸入 {HIW}escort report{HIG} 交差領賞。{NOR}\n`);
  },
  accept(p, word = '') {
    const w = this.world;
    if (p.escort) return p.tell('你已有進行中的商隊護送任務，輸入 escort status 查看或 escort abandon 放棄。\n');
    // 時脈每次開遊戲歸零，讀檔帶回的冷卻最多就是一次完整冷卻。
    const left = Math.min((p.escortCooldown || 0) - nowPulses(w), ESCORT_COOLDOWN);
    if (left > 0) return p.tell(`{YEL}商隊正在整補，約 ${Math.ceil(left / 4)} 秒後可再接護送。{NOR}\n`);
    const plane = planeOfRoom(p.room());
    let route = findRoute(word, plane);
    if (!route && !word) route = SANJIE_ESCORT_ROUTES.find((r) => r.acceptRoom === p.room()?.id) || SANJIE_ESCORT_ROUTES.find((r) => r.plane === plane) || SANJIE_ESCORT_ROUTES[0];
    if (!route) return p.tell(`{YEL}查無此護送路線；可用：${SANJIE_ESCORT_ROUTES.map((r) => r.name).join('、')}。{NOR}\n`);
    if (!w.room(route.acceptRoom) || !w.room(route.destination)) return p.tell('{YEL}該路線起終點目前未開放。{NOR}\n');
    p.escort = { route: route.id, stage: 'escort', ambushed: false, mobId: null, mobRoom: null, startedAt: nowPulses(w) };
    p.tell(`{HIC}◆ 已接下「${route.name}」 ◆{NOR}\n  起點：${w.room(route.acceptRoom)?.name} → 終點：${w.room(route.destination)?.name}（${route.receiverName}）\n  途中埋伏：${route.ambushRooms.map((id) => w.room(id)?.name || id).join('、')}（${route.banditName} L${route.baseLevel}）\n  指令：escort status｜escort report｜escort abandon\n`);
    return true;
  },
  finish(p) {
    const w = this.world;
    const e = p?.escort;
    if (!e) return p.tell('你目前沒有進行中的護送任務。\n');
    const route = this.routeOf(p);
    if (!route) { p.escort = null; return p.tell('護送任務資料異常，已重設。\n'); }
    if (e.stage === 'ambush') return p.tell(`{YEL}尚有攔路劫修（${route.banditName}）未擊退，無法交差！{NOR}\n`);
    if (p.room()?.id !== route.destination) return p.tell(`{YEL}請先前往「${w.room(route.destination)?.name || route.destination}」再輸入 escort report 交差。{NOR}\n`);
    p.gold = (p.gold || 0) + route.reward.gold;
    p.exp = (p.exp || 0) + route.reward.exp;
    this.world?.d?.leveling?.gainCultivation?.(p, 25);
    p.pot = (p.pot || 0) + route.reward.pot;
    p.escort = null;
    p.escortDone = (p.escortDone || 0) + 1;
    p.escortCooldown = nowPulses(w) + ESCORT_COOLDOWN;
    p.tell(`{HIG}◆ ${route.name} 交差完成 ◆{NOR}\n  ${route.receiverName}點驗無誤，奉上 ${route.reward.gold} 靈石、${route.reward.exp} 經驗、${route.reward.pot} 潛能！\n`);
    return route.reward;
  },
  status(p) {
    const w = this.world;
    const e = p?.escort;
    if (!e) {
      const lines = ['{HIC}◆ 三界商隊護送（escort）◆{NOR}'];
      for (const r of SANJIE_ESCORT_ROUTES) {
        lines.push(`  ・${r.name}（${r.id}）：${w.room(r.acceptRoom)?.name || r.acceptRoom} → ${w.room(r.destination)?.name || r.destination}｜報酬 ${r.reward.gold} 靈石`);
      }
      lines.push('  指令：escort accept [路線]｜escort status｜escort report｜escort abandon');
      return p.tell(lines.join('\n') + '\n');
    }
    const route = this.routeOf(p);
    p.tell(`{HIC}◆ 護送中：${route?.name || e.route} ◆{NOR}\n  狀態：${e.stage}｜終點：${w.room(route?.destination)?.name || route?.destination}\n`);
  },
  abandon(p) {
    if (!p?.escort) return p.tell('你目前沒有進行中的護送任務。\n');
    p.escort = null;
    p.escortCooldown = nowPulses(this.world) + ABANDON_COOLDOWN;
    p.tell('{YEL}你放棄了本次商隊護送任務。{NOR}\n');
  },
  command(p, raw = '') {
    const s = String(raw || '').trim();
    if (!s || /^status|狀態$/i.test(s)) return this.status(p);
    if (/^(accept|接|接鏢|start)/i.test(s)) return this.accept(p, s.replace(/^(accept|接|接鏢|start)\s*/i, '').trim());
    if (/^(report|交差|完成|finish)$/i.test(s)) return this.finish(p);
    if (/^(abandon|放棄|取消)$/i.test(s)) return this.abandon(p);
    return this.accept(p, s);
  },
};

export const sanjieTrackDaemon = {
  init(world) {
    this.world = world;
    this.HUBS = SANJIE_TRACK_HUBS;
    this.hook();
  },
  hook() {
    const w = this.world;
    const q = w.d.quest;
    if (q && !q.__sanjieTrackHooked) {
      q.__sanjieTrackHooked = true;
      const origEnter = q.onEnter.bind(q);
      q.onEnter = (p, room) => {
        const ret = origEnter(p, room);
        try { this.onEnter(p, room); } catch (err) { swallow('sanjie-errands.hook', err); /* ignore */ }
        return ret;
      };
      const origKill = q.onKill.bind(q);
      q.onKill = (p, npc) => {
        const ret = origKill(p, npc);
        try { this.onKill(p, npc); } catch (err) { swallow('sanjie-errands.hook', err); /* ignore */ }
        return ret;
      };
    }
  },
  hubOf(p) { return SANJIE_TRACK_HUBS[planeOfRoom(p.room())] || SANJIE_TRACK_HUBS.renjie; },
  accept(p) {
    const w = this.world;
    if (p.track) return p.tell('你手上已有進行中的緝拿令；輸入 track status 查看或 track abandon 放棄。\n');
    const left = (p.trackCooldown || 0) - nowPulses(w);
    if (left > 0) return p.tell(`{YEL}執法堂正在核銷上一件案卷，約 ${Math.ceil(left / 4)} 秒後可再領。{NOR}\n`);
    const hub = this.hubOf(p);
    const pool = nonSafeRoomsOfPlane(w, hub.plane);
    if (!pool.length) return p.tell('{YEL}目前界域無可緝捕的野外地點。{NOR}\n');
    const pickIdx = (seed) => Math.abs(seed) % pool.length;
    const base = nowPulses(w) + (p.trackDone || 0) * 17;
    const targetRoom = pool[pickIdx(base + 3)];
    const clueRoom = pool[pickIdx(base + 11)];
    const ep = EPITHETS[pickIdx(base + 5) % EPITHETS.length];
    const lvl = Math.max(15, Math.min(4400, Number(p.level) || w.d.skills.power(p) || 20));
    const banditName = `${hub.banditPrefix}・${ep}`;
    p.track = {
      id: `sj-track-${p.id}-${nowPulses(w)}`,
      plane: hub.plane,
      hubRoom: hub.roomId,
      officerName: hub.officerName,
      banditName,
      level: lvl,
      stage: 'clue',
      clues: [clueRoom.id],
      current: 0,
      targetRoom: targetRoom.id,
      reward: { gold: 400 + lvl * 10, exp: 800 + lvl * 60, fame: 20 },
    };
    p.tell(`{HIC}◆ ${hub.label} ◆{NOR}\n  目標：${banditName}（L${lvl}）\n  線索地點：${clueRoom.name}（${clueRoom.id}）\n  最終圍捕：${targetRoom.name}（${targetRoom.id}）\n  結案地點：${w.room(hub.roomId)?.name || hub.roomId}（track report）\n`);
    return true;
  },
  onEnter(p, room) {
    const tr = p?.track;
    if (!tr || !room) return;
    if (tr.stage === 'clue' && tr.clues.includes(room.id)) {
      tr.stage = 'hunt';
      tr.current = tr.clues.length;
      const target = this.world.room(tr.targetRoom) || room;
      const npc = spawnAmbushNpc(this.world, target, tr.banditName, tr.level, p.id, 'sanjie-track', `${tr.plane}/track-bandit`);
      tr.banditId = npc.id;
      p.tell(`{HIY}【緝捕線索已確認】${tr.banditName}（L${tr.level}）就躲在「${target.name}」（${target.id}），速往緝拿！{NOR}\n`);
    } else if (tr.stage === 'hunt' && room.id === tr.targetRoom && !tr.banditId) {
      const npc = spawnAmbushNpc(this.world, room, tr.banditName, tr.level, p.id, 'sanjie-track', `${tr.plane}/track-bandit`);
      tr.banditId = npc.id;
      p.tell(`{HIR}${tr.banditName}就在此地，速速出手緝拿！{NOR}\n`);
    } else if (tr.stage === 'return' && room.id === tr.hubRoom) {
      this.finish(p);
    }
  },
  onKill(p, npc) {
    const tr = p?.track;
    if (!tr || npc?.errandTag !== 'sanjie-track' || npc?.ownerTag !== p?.id) return;
    tr.stage = 'return';
    p.tell(`{HIG}你已緝拿${tr.banditName}！請回「${this.world.room(tr.hubRoom)?.name || tr.hubRoom}」輸入 track report 領賞。{NOR}\n`);
  },
  finish(p) {
    const w = this.world;
    const tr = p?.track;
    if (!tr) return p.tell('你目前沒有進行中的緝拿令。\n');
    if (tr.stage !== 'return') return p.tell('尚未緝拿要犯，無法覆命。\n');
    if (p.room()?.id !== tr.hubRoom) return p.tell(`請回到「${w.room(tr.hubRoom)?.name || tr.hubRoom}」輸入 track report 領賞。\n`);
    const r = tr.reward;
    p.gold = (p.gold || 0) + r.gold;
    p.exp = (p.exp || 0) + r.exp;
    p.fame = (p.fame || 0) + r.fame;
    p.track = null;
    p.trackDone = (p.trackDone || 0) + 1;
    p.trackCooldown = nowPulses(w) + TRACK_COOLDOWN;
    p.tell(`{HIG}◆ 緝捕結案 ◆{NOR}\n  ${tr.officerName}記下功績，賞賜 ${r.gold} 靈石、${r.exp} 經驗、${r.fame} 聲望！\n`);
    return r;
  },
  status(p) {
    const w = this.world;
    const tr = p?.track;
    if (!tr) {
      const hub = this.hubOf(p);
      return p.tell(`{HIC}◆ ${hub.label} ◆{NOR}\n  接取點：${w.room(hub.roomId)?.name || hub.roomId}（${hub.officerName}）\n  指令：track accept｜track status｜track report｜track abandon\n`);
    }
    const nextId = tr.stage === 'clue' ? tr.clues[0] : tr.stage === 'hunt' ? tr.targetRoom : tr.hubRoom;
    let dir = '';
    try { const path = w.d.nav?.findPath?.(p, p.room()?.id, nextId); if (path?.length) dir = `（往${DIR_NAMES[path[0]] || path[0]} ${path.length} 步）`; } catch (err) { swallow('sanjie-errands.status', err); dir = ''; }
    p.tell(`{HIC}◆ 緝捕中：${tr.banditName}（L${tr.level}）◆{NOR}\n  階段：${tr.stage}｜目標房：${w.room(nextId)?.name || nextId}${dir}\n`);
  },
  abandon(p) {
    if (!p?.track) return p.tell('你目前沒有進行中的緝拿令。\n');
    p.track = null;
    p.trackCooldown = nowPulses(this.world) + ABANDON_COOLDOWN;
    p.tell('{YEL}你放棄了本次緝拿令。{NOR}\n');
  },
  command(p, raw = '') {
    const s = String(raw || '').trim();
    if (!s || /^status|狀態$/i.test(s)) return this.status(p);
    if (/^(accept|接|領)/i.test(s)) return this.accept(p);
    if (/^(report|交差|覆命|finish)$/i.test(s)) return this.finish(p);
    if (/^(abandon|放棄|取消)$/i.test(s)) return this.abandon(p);
    return this.status(p);
  },
};

export const sanjieErrandCommands = [
  {
    name: 'escort', aliases: ['護送', '押鏢'], free: true,
    usage: 'escort [accept <路線>|status|report|abandon]',
    help: '三界商隊護送：護送靈石／丹藥前往目的地並擊退攔路劫修，抵達後輸入 escort report 領賞。',
    fn(me, arg, w) { return w.d.escort?.command?.(me, arg || ''); },
  },
  {
    name: 'track', aliases: ['追蹤', '緝捕', '緝拿'], free: true,
    usage: 'track [accept|status|report|abandon]',
    help: '三界執法緝拿令：依線索追查並緝拿通緝要犯，結案後回執法堂輸入 track report 領賞。',
    fn(me, arg, w) { return w.d.track?.command?.(me, arg || ''); },
  },
];
