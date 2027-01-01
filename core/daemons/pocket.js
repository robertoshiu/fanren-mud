// POCKET_D：三階玩家專屬空間（w-pocket-space），獨立於外部 1,372 房之外，全區 safe，戰鬥中禁入。
// 一階・芥子空間（L20+）：2 房（芥子靈居・正廳 ↔ 芥子靈田・小藥園），打坐靈氣 +5%
// 二階・花枝空間（L1000+ 或煉化 xian/wc-mat-huazhi-dongtian）：5 房（花枝主殿 ↔ 暖翠花軒／玄天靈藥園／萬獸靈潭／煉器淬體室）
// 三階・掌天洞天（L2300+ 且解封《掌天瓶》）：7 房（新增 歲月聚靈塔、星海藏寶閣），打坐與雙修轉化額外 +10%
import { Room } from '../entity.js';

export const POCKET_ZONE_ID = 'w-pocket-space';
export const HUAZHI_MAT_ID = 'xian/wc-mat-huazhi-dongtian';

export const POCKET_ROOMS = Object.freeze([
  // Stage 1: 芥子空間 (2 房)
  {
    id: `${POCKET_ZONE_ID}/jiezi-hall`, localId: 'jiezi-hall', stage: 1,
    name: '芥子靈居・正廳', flags: ['safe', 'indoor', 'pocket', 'spirit_rich'],
    exits: { east: `${POCKET_ZONE_ID}/jiezi-garden` },
    x: 0, y: 0, z: 0,
    desc: '隨身芥子空間之靈居正廳，青玉為階、清氣縈繞。可於此安然打坐閉關，亦可安置早期道侶與傀儡。',
  },
  {
    id: `${POCKET_ZONE_ID}/jiezi-garden`, localId: 'jiezi-garden', stage: 1,
    name: '芥子靈田・小藥園', flags: ['safe', 'outdoor', 'herbs', 'pocket', 'spirit_rich'],
    exits: { west: `${POCKET_ZONE_ID}/jiezi-hall` },
    x: 1, y: 0, z: 0,
    desc: '芥子空間內開闢之靈田藥圃，靈泉微潤、藥香清冽，放飛道侶可在此照料靈草並定期產出靈物。',
  },
  // Stage 2: 花枝空間 (5 房：主殿 + 4 偏殿)
  {
    id: `${POCKET_ZONE_ID}/huazhi-hall`, localId: 'huazhi-hall', stage: 2,
    name: '花枝主殿', flags: ['safe', 'indoor', 'pocket', 'spirit_rich', 'xian_qi'],
    exits: {
      north: `${POCKET_ZONE_ID}/nuancui-pavilion`,
      east: `${POCKET_ZONE_ID}/xuantian-herb-garden`,
      south: `${POCKET_ZONE_ID}/wanshou-spring`,
      west: `${POCKET_ZONE_ID}/temper-forge-room`,
    },
    x: 0, y: 0, z: 1,
    desc: '以花枝洞天法寶胚演化之二階隨身空間主殿，玉梁瓊宇、靈氣濃郁遠勝外界。四方連通閨閣、藥園、靈潭與淬體室。',
  },
  {
    id: `${POCKET_ZONE_ID}/nuancui-pavilion`, localId: 'nuancui-pavilion', stage: 2,
    name: '暖翠花軒', flags: ['safe', 'indoor', 'pocket', 'spirit_rich'],
    exits: { south: `${POCKET_ZONE_ID}/huazhi-hall` },
    x: 0, y: -1, z: 1,
    desc: '花枝空間內專為道侶闢設之暖翠閨閣，珠簾碧瓦、百花長開。最適合安置墨府三嬌與諸位隨行紅顏。',
  },
  {
    id: `${POCKET_ZONE_ID}/xuantian-herb-garden`, localId: 'xuantian-herb-garden', stage: 2,
    name: '玄天靈藥園', flags: ['safe', 'outdoor', 'herbs', 'pocket', 'spirit_rich'],
    exits: { west: `${POCKET_ZONE_ID}/huazhi-hall` },
    x: 1, y: 0, z: 1,
    desc: '受空間時間靈霧滋養的玄天藥園，萬年靈藥生長如飛；放飛至此的道侶將自動採收靈草存入戰利箱。',
  },
  {
    id: `${POCKET_ZONE_ID}/wanshou-spring`, localId: 'wanshou-spring', stage: 2,
    name: '萬獸靈潭', flags: ['safe', 'outdoor', 'pocket', 'spirit_rich'],
    exits: { north: `${POCKET_ZONE_ID}/huazhi-hall` },
    x: 0, y: 1, z: 1,
    desc: '靈霧氤氳之萬獸靈潭，專供靈寵與六極化身棲息溫養，潭水蘊含純淨真靈氣息。',
  },
  {
    id: `${POCKET_ZONE_ID}/temper-forge-room`, localId: 'temper-forge-room', stage: 2,
    name: '煉器淬體室', flags: ['safe', 'indoor', 'temper', 'pocket', 'spirit_rich'],
    exits: { east: `${POCKET_ZONE_ID}/huazhi-hall` },
    x: -1, y: 0, z: 1,
    desc: '花枝空間內專屬之安全煉器與淬體密室，地火溫馴、靈陣護體，可直接執行 temper 安心淬體。',
  },
  // Stage 3: 掌天洞天 (+2 房 → 共 7 房)
  {
    id: `${POCKET_ZONE_ID}/time-spirit-tower`, localId: 'time-spirit-tower', stage: 3,
    name: '歲月聚靈塔', flags: ['safe', 'indoor', 'pocket', 'spirit_rich', 'xian_qi'],
    exits: { south: `${POCKET_ZONE_ID}/nuancui-pavilion` },
    x: 0, y: -2, z: 1,
    desc: '掌天瓶解封後凝聚時間法則之七層寶塔，塔內時光加速，打坐與雙修修為轉化額外 +10%。',
  },
  {
    id: `${POCKET_ZONE_ID}/star-treasure-vault`, localId: 'star-treasure-vault', stage: 3,
    name: '星海藏寶閣', flags: ['safe', 'indoor', 'pocket', 'spirit_rich', 'xian_qi'],
    exits: { west: `${POCKET_ZONE_ID}/xuantian-herb-garden` },
    x: 2, y: 0, z: 1,
    desc: '懸浮星光之藏寶閣，專門歸納存放珍稀法寶、靈丹與上古玉簡，氣機隔絕外界窺伺。',
  },
]);

export const POCKET_STAGE_INFO = Object.freeze({
  0: { stage: 0, name: '未開闢', roomCount: 0, auraBonus: 0, mainRoom: null },
  1: { stage: 1, name: '芥子空間', roomCount: 2, auraBonus: 0.05, mainRoom: `${POCKET_ZONE_ID}/jiezi-hall`, partnerHome: `${POCKET_ZONE_ID}/jiezi-hall` },
  2: { stage: 2, name: '花枝空間', roomCount: 5, auraBonus: 0.05, mainRoom: `${POCKET_ZONE_ID}/huazhi-hall`, partnerHome: `${POCKET_ZONE_ID}/nuancui-pavilion` },
  3: { stage: 3, name: '掌天洞天', roomCount: 7, auraBonus: 0.10, mainRoom: `${POCKET_ZONE_ID}/huazhi-hall`, partnerHome: `${POCKET_ZONE_ID}/nuancui-pavilion` },
});

function levelOf(p) {
  const raw = p?.world?.d?.leveling?.levelOf?.(p) ?? p?.level;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(1, Math.round(n)) : 1;
}

export default {
  init(world) {
    this.world = world;
    this.installRooms();
  },

  installRooms() {
    const w = this.world;
    if (!w) return 0;
    w.pocketRooms ||= new Map();
    let added = 0;
    for (const def of POCKET_ROOMS) {
      if (w.pocketRooms.has(def.id)) continue;
      const room = new Room(w, {
        id: def.id, zone: POCKET_ZONE_ID, name: def.name,
        flags: [...def.flags], exits: { ...def.exits }, spawns: [], desc: def.desc,
      });
      room.x = def.x; room.y = def.y; room.z = def.z;
      room.stage = def.stage;
      room.aura = def.stage >= 3 ? 'xian_qi' : 'spirit_rich';
      w.pocketRooms.set(def.id, room);
      added++;
    }
    return added;
  },

  ensure(p) {
    if (!p || !p.isPlayer) return null;
    if (!p.pocket || typeof p.pocket !== 'object') {
      p.pocket = { opened: false, huazhiRefined: false, zhangtianUnsealed: false, returnRoom: null };
    }
    p.pocket.opened = !!p.pocket.opened;
    p.pocket.huazhiRefined = !!p.pocket.huazhiRefined;
    p.pocket.zhangtianUnsealed = !!p.pocket.zhangtianUnsealed;
    if (p.pocket.returnRoom && typeof p.pocket.returnRoom !== 'string') p.pocket.returnRoom = null;
    return p.pocket;
  },

  stageOf(p) {
    const s = this.ensure(p);
    if (!s) return 0;
    const L = levelOf(p);
    const hasZhangtian = !!(s.zhangtianUnsealed || p?.fanren?.zhangtianUnsealed || p?.quests?.v138?.['xj-jiuyuan-tianting']?.done);
    if (L >= 2300 && hasZhangtian) return 3;
    if (L >= 1000 || s.huazhiRefined) return 2;
    if (L >= 20 && (p?.partner?.learned || s.opened)) return 1;
    return 0;
  },

  stageInfo(p) {
    const st = this.stageOf(p);
    return POCKET_STAGE_INFO[st] || POCKET_STAGE_INFO[0];
  },

  unlockedRooms(p) {
    const st = this.stageOf(p);
    if (st <= 0) return [];
    if (st === 1) return POCKET_ROOMS.filter((r) => r.stage === 1);
    return POCKET_ROOMS.filter((r) => r.stage >= 2 && r.stage <= st);
  },

  inPocket(p) {
    return String(p?.room?.()?.zone || '') === POCKET_ZONE_ID;
  },

  auraBonus(p) {
    if (!this.inPocket(p)) return 0;
    return this.stageInfo(p).auraBonus || 0;
  },

  openCave(p) {
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能開闢隨身空間。' };
    if (levelOf(p) < 20) return { ok: false, error: `開闢【芥子空間】須達練氣初期（L20+），目前 L${levelOf(p)}。` };
    s.opened = true;
    this.world?.d?.ui?.push?.(p, 'pocket');
    this.world?.d?.ui?.push?.(p, 'map');
    return { ok: true, msg: '已成功開闢一階隨身空間【芥子空間】（2 房）！可輸入 pocket enter 進入，打坐靈氣 +5%。' };
  },

  refineHuazhi(p) {
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能煉化洞天法寶胚。' };
    if (s.huazhiRefined) return { ok: false, error: '你已煉化過【花枝洞天法寶胚】。' };
    const mat = (p.inv || []).find((it) => it && (it.protoId === HUAZHI_MAT_ID || String(it.name || '').includes('花枝洞天')));
    if (!mat) return { ok: false, error: '背包中沒有【花枝洞天法寶胚】（xian/wc-mat-huazhi-dongtian）。' };
    mat.moveTo?.(null);
    s.huazhiRefined = true;
    s.opened = true;
    this.world?.d?.ui?.push?.(p, 'pocket');
    this.world?.d?.ui?.push?.(p, 'map');
    this.world?.d?.ui?.push?.(p, 'inv');
    return { ok: true, msg: '已煉化【花枝洞天法寶胚】，隨身空間晉階為二階【花枝空間】（5 房）！新增暖翠花軒、玄天靈藥園、萬獸靈潭與煉器淬體室。' };
  },

  enter(p, roomKey = null) {
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能進入隨身空間。' };
    if (p.isFighting?.()) return { ok: false, error: '戰鬥中無法遁入隨身空間，請先脫戰或逃離。' };
    const info = this.stageInfo(p);
    if (info.stage <= 0) {
      return { ok: false, error: '尚未解鎖隨身空間：需練氣初期（L20+）且修成《顛鳳培元功》或執行 pocket open（或煉化花枝洞天法寶胚）。' };
    }
    this.installRooms();
    const curRoom = p.room?.();
    if (curRoom && curRoom.zone !== POCKET_ZONE_ID) s.returnRoom = curRoom.id;
    let targetId = info.mainRoom;
    if (roomKey) {
      const unlocked = this.unlockedRooms(p);
      const hit = unlocked.find((r) => r.localId === roomKey || r.id === roomKey || r.name.includes(roomKey));
      if (!hit) return { ok: false, error: `目前階段（${info.name}）尚未解鎖「${roomKey}」。` };
      targetId = hit.id;
    }
    const dest = this.world?.room?.(targetId);
    if (!dest) return { ok: false, error: '空間入口暫時無法連接。' };
    p.moveTo(dest);
    this.world?.d?.partner?.syncEntities?.(p);
    this.world?.d?.fanren?.followPuppets?.(p);
    this.world?.d?.login?.sendRoom?.(p);
    this.world?.d?.ui?.push?.(p, 'pocket');
    this.world?.d?.ui?.push?.(p, 'partner');
    this.world?.d?.ui?.push?.(p, 'map');
    return { ok: true, roomId: dest.id, stage: info.stage, msg: `心念一動，你已遁入【${info.name}】・${dest.name}（安全區，pocket leave 可返回原外部房間）。` };
  },

  leave(p) {
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能離開隨身空間。' };
    if (!this.inPocket(p)) return { ok: false, error: '你目前並不在隨身空間內。' };
    const fallback = 'w-renjie-jingzhou/qixuan-outer-court';
    const destId = s.returnRoom && this.world?.rooms?.has(s.returnRoom) ? s.returnRoom : fallback;
    const dest = this.world?.rooms?.get(destId);
    if (!dest) return { ok: false, error: '找不到外部返回點。' };
    p.moveTo(dest);
    this.world?.d?.partner?.syncEntities?.(p);
    this.world?.d?.fanren?.followPuppets?.(p);
    this.world?.d?.login?.sendRoom?.(p);
    this.world?.d?.ui?.push?.(p, 'pocket');
    this.world?.d?.ui?.push?.(p, 'partner');
    this.world?.d?.ui?.push?.(p, 'map');
    return { ok: true, roomId: dest.id, msg: `你自隨身空間踏出，精準返回【${dest.name}】。` };
  },

  statusText(p) {
    const s = this.ensure(p);
    const st = this.stageOf(p);
    const info = this.stageInfo(p);
    const rooms = this.unlockedRooms(p);
    const partnerHere = Object.values(p?.partner?.released || {}).filter((rel) => rel?.mode === 'pocket');
    const lines = [
      `══════ 隨身專屬空間・${info.name}（第 ${st}/3 階）══════`,
      `  解鎖進度：一階芥子(L20+《顛鳳》或洞府開闢)｜二階花枝(L1000+ 或煉化花枝洞天胚)｜三階掌天(L2300+ 且解封掌天瓶)`,
      `  靈氣加成：${info.auraBonus ? `+${Math.round(info.auraBonus * 100)}% 打坐靈氣${st >= 3 ? '與雙修修為轉化' : ''}` : '未解鎖'}`,
      `  所在狀態：${this.inPocket(p) ? `空間內・${p.room()?.name}` : '外部大世界'}${s?.returnRoom ? `（記憶返回點：${this.world?.rooms?.get(s.returnRoom)?.name || s.returnRoom}）` : ''}`,
      `  已解鎖房間（${rooms.length}）：${rooms.map((r) => r.name).join('、') || '（尚未解鎖）'}`,
      `  空間放飛道侶（${partnerHere.length}）：${partnerHere.map((x) => `${x.id}(${this.world?.room?.(x.roomId)?.name || x.roomId})`).join('、') || '（無）'}`,
      '  指令：pocket enter｜pocket leave｜pocket tp <房名>｜pocket open｜pocket refine（煉化花枝洞天法寶胚）',
    ];
    return lines.join('\n') + '\n';
  },

  command(p, arg = '') {
    const raw = String(arg || '').trim();
    const parts = raw ? raw.split(/\s+/) : [];
    const head = (parts[0] || 'status').toLowerCase();
    const rest = parts.slice(1).join(' ').trim();
    if (/^(status|狀態|状态|info)$/i.test(head)) return this.statusText(p);
    if (/^(enter|in|進入|进入|進|进)$/i.test(head)) { const r = this.enter(p, rest || null); return (r.ok ? r.msg : r.error) + '\n'; }
    if (/^(leave|out|exit|離開|离开|出)$/i.test(head)) { const r = this.leave(p); return (r.ok ? r.msg : r.error) + '\n'; }
    if (/^(tp|go|傳送|传送)$/i.test(head)) { const r = this.enter(p, rest); return (r.ok ? r.msg : r.error) + '\n'; }
    if (/^(open|開闢|开辟)$/i.test(head)) { const r = this.openCave(p); return (r.ok ? r.msg : r.error) + '\n'; }
    if (/^(refine|煉化|炼化)$/i.test(head)) { const r = this.refineHuazhi(p); return (r.ok ? r.msg : r.error) + '\n'; }
    return this.statusText(p);
  },
};
