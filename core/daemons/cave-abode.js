// CAVE_D：玩家定點野外大洞府 ＋ 三界中高階人物／妖獸專屬洞府（1/5 機率與常駐點互斥現身）。
//
// 一、玩家定點野外大洞府（比隨身芥子空間更大的定點洞府；取代圖形版舊 16×16 格網）：
//   1. 選址：築基初期（L230）起；非安全區／城鎮、非洞府或芥子空間內部；禁止人物角色常駐地，
//      但允許有常駐功能的非人物 NPC（妖獸、機關、傀儡、靈脈點／功能物件）之野外格。
//   2. 動態掛接：隨機擇一尚未被佔用的上（up）／下（down）方向掛接洞府玄關，玄關反向連回原野外格。
//      秘徑記在野外格的 room.caveExits（不進世界地圖的 exits），不影響地圖拓撲檢核與尋路。
//      洞府階級依開闢位面：人界一階 4 房／靈界二階 7 房／仙界三階 10 房（人界洞府可依修為升階）。
//   3. 等級隱匿出口：非洞主、非賓客且等級未達隱匿門檻者，look／exits／房間封包都看不到入口，也無法進入。
//   4. 禁制＋大陣雙重考驗：看得見入口的外人闖入，須依序通過「護洞禁制」與「護府大陣」，失敗被震退扣氣血。
//   5. 房間護衛主動攻擊：洞府護衛（預設靈傀、調派的後備道侶、傀儡）見侵入者踏入即主動開戰。
//   6. 洞府倉庫收繳：侵入者於洞府內伏誅，屍身物品與靈石自動收歸洞府倉庫（cave vault／cave claim）。
//   7. 補遺：靈脈打坐加成、洞府渡劫減傷與破境加成、玉簡歸洞、賓客名單、強化禁制大陣、遷洞、散修闖洞演練。
//
// 二、三界 12 座原著人物／妖獸專屬洞府（人界 4、靈界 4、仙界 4）：
//   掛接於原著人物常駐地的上／下方向，具等級隱匿、禁制大陣與守衛主動攻擊；
//   原著人物每 10 分鐘以 1/5 機率坐鎮洞府、4/5 留在常駐點（只移動唯一活體，並鎖住常駐點重生，嚴格互斥）。
//   擊敗守衛及坐鎮本尊後可 cave loot 開啟藏寶陣，取得對應位面的法寶、丹藥、秘笈與靈石。

import { Room, Npc } from '../entity.js';
import { DIR_NAMES } from '../text.js';

export const CAVE_ZONE_ID = 'w-cave-abode';
export const CANON_CAVE_ZONE_ID = 'w-canon-caves';
export const CANON_CAVE_CHANCE = 0.2; // 1/5 機率在洞府，4/5 在常駐點（嚴格互斥）
export const CAVE_OPEN_LEVEL = 230; // 築基初期
const CANON_ROTATE_MIN = 10; // 原著人物每 10 分鐘重新擲一次坐鎮位置
const GUARD_RESPAWN_MIN = 10; // 守衛陣亡後 10 分鐘重新凝聚
const LOOT_COOLDOWN_PULSES = 1200; // 同一玩家 5 分鐘內不能重複搜刮同一藏寶陣
const BREACH_GRACE_PULSES = 300; // 破陣後 75 秒內進出不必再破一次

export const CAVE_TIERS = Object.freeze({
  1: Object.freeze({
    tier: 1, name: '靈脈洞府', minLevel: CAVE_OPEN_LEVEL, cost: 3000, roomCount: 4,
    auraBonus: 0.08, tribulationReduce: 0.10, baseDetectDelta: 15,
    rooms: Object.freeze([
      { key: 'gate', name: '洞府玄關', desc: '石門內側靈紋流轉，左右矗立青銅陣柱，乃整座洞府迎敵阻煞之第一道門戶。', exits: { north: 'hall', east: 'vault', west: 'yard' } },
      { key: 'hall', name: '聚靈閉關室', desc: '地底靈脈匯聚於殿心玉台，清氣如霧、靈壓醇厚，在此打坐閉關事半功倍。', exits: { south: 'gate' } },
      { key: 'vault', name: '藏寶石庫', desc: '以玄鐵禁紋封存的藏寶石庫，凡闖陣伏誅者之遺物皆由大陣自動收攝於此。', exits: { west: 'gate' } },
      { key: 'yard', name: '靈獸護院', desc: '青石鋪地、古陣暗藏，乃護府靈傀、道侶與妖獸護衛巡守駐紮之所。', exits: { east: 'gate' } },
    ]),
  }),
  2: Object.freeze({
    tier: 2, name: '洞天福地', minLevel: 600, cost: 18000, roomCount: 7,
    auraBonus: 0.14, tribulationReduce: 0.18, baseDetectDelta: 25,
    extraRooms: Object.freeze([
      { key: 'alchemy', name: '天火煉丹房', desc: '地火靈眼被七星陣盤鎖於爐底，丹香與鍛靈之氣交織不絕。', exits: { south: 'vault' }, linkFrom: { key: 'vault', dir: 'north' } },
      { key: 'chamber', name: '百草靈藥圃', desc: '靈泉環繞的藥圃中百草吐納靈氣，亦是洞主與道侶靜修雙修之所。', exits: { south: 'hall' }, linkFrom: { key: 'hall', dir: 'north' } },
      { key: 'array_core', name: '護府陣樞', desc: '十二面陣旗懸空旋轉，統御整座洞府的護洞禁制與護府大陣中樞。', exits: { south: 'yard' }, linkFrom: { key: 'yard', dir: 'north' } },
    ]),
  }),
  3: Object.freeze({
    tier: 3, name: '仙脈洞天', minLevel: 2027, cost: 80000, roomCount: 10,
    auraBonus: 0.22, tribulationReduce: 0.28, baseDetectDelta: 35,
    extraRooms: Object.freeze([
      { key: 'time_tower', name: '渡劫法台', desc: '摹刻時間法則紋路的玄玉法台，台上靈氣化液，渡劫破境之威壓大減。', exits: { south: 'chamber' }, linkFrom: { key: 'chamber', dir: 'north' } },
      { key: 'puppet_hall', name: '大衍傀儡庫', desc: '玉柱林立、煞氣森嚴，專供高階化身與傀儡戰陣演練與待命出擊。', exits: { south: 'array_core' }, linkFrom: { key: 'array_core', dir: 'north' } },
      { key: 'immortal_spring', name: '太虛靈泉', desc: '一汪仙元靈泉自石髓湧出，滋養神識與肉身，靈光直透九霄。', exits: { south: 'alchemy' }, linkFrom: { key: 'alchemy', dir: 'north' } },
    ]),
  }),
});
export const CAVE_ROOM_KEYS = Object.freeze(['gate', 'hall', 'vault', 'yard', 'alchemy', 'chamber', 'array_core', 'time_tower', 'puppet_hall', 'immortal_spring']);
const PLANE_TIER = Object.freeze({ renjie: 1, lingjie: 2, xianjie: 3 });

// 三界 12 座專屬洞府（全數綁定真實 protoId、真實常駐房與真實法寶／丹藥／秘笈）
export const CANON_CAVES = Object.freeze([
  // ── 人界 4 座 ──
  { id: 'renjie-hulaoguai', realm: '人界', kind: 'human', ownerProto: 'w-renjie-dajin/rj-dajin-tianmo-master', ownerName: '呼老怪',
    anchorRoom: 'w-renjie-dajin/tianmo-demon-domain', caveName: '天魔化神密窟', detectLevel: 850, wardPower: 920, arrayPower: 980,
    guardName: '天魔宗護窟魔傀', guardLevel: 900,
    rewards: { treasure: 'renjie/sj-rj-t4-whip', pill: 'common/huashen-dan', manual: 'w-fanren-human/fansheng-zhenmo-manual', gold: 8000 } },
  { id: 'renjie-weiwuya', realm: '人界', kind: 'human', ownerProto: 'w-renjie-modao/rj-huayi-master', ownerName: '魏無涯',
    anchorRoom: 'w-renjie-modao/huayi-weiwuya-cliff', caveName: '化意魔尊洞府', detectLevel: 760, wardPower: 830, arrayPower: 880,
    guardName: '化意門毒瘴傀儡', guardLevel: 820,
    rewards: { treasure: 'renjie/hanbing-jian', pill: 'common/yuanying-dan', manual: 'w-fanren-human/dayan-jue-manual', gold: 6500 } },
  { id: 'renjie-chelaoyao', realm: '人界', kind: 'beast', ownerProto: 'w-renjie-dajin/che-laoyao', ownerName: '車老妖',
    anchorRoom: 'w-renjie-dajin/wanyao-valley', caveName: '萬妖老祖秘窟', detectLevel: 840, wardPower: 900, arrayPower: 950,
    guardName: '萬妖谷護窟化形妖將', guardLevel: 880,
    rewards: { treasure: 'renjie/sj-rj-t3-unarmed', pill: 'common/huashen-dan', manual: 'w-fanren-human/bixie-shenlei-manual', gold: 7500 } },
  { id: 'renjie-jinjiaowang', realm: '人界', kind: 'beast', ownerProto: 'w-renjie-waixinghai/jinjiaowang', ownerName: '金蛟王',
    anchorRoom: 'w-renjie-waixinghai/jinjiao-cave', caveName: '金蛟海淵妖府', detectLevel: 750, wardPower: 820, arrayPower: 870,
    guardName: '外星海蛟鱗妖衛', guardLevel: 810,
    rewards: { treasure: 'renjie/sj-rj-t2-blade', pill: 'common/yuanying-dan', manual: 'w-fanren-human/qingyuan-jianjue-manual', gold: 6200 } },
  // ── 靈界 4 座 ──
  { id: 'lingjie-maliang', realm: '靈界', kind: 'human', ownerProto: 'w-lingjie-mojie/maliang', ownerName: '馬良',
    anchorRoom: 'w-lingjie-mojie/fengyuan-blood-altar', caveName: '血祭魔王秘殿', detectLevel: 1750, wardPower: 1880, arrayPower: 1960,
    guardName: '真仙血傀衛', guardLevel: 1850,
    rewards: { treasure: 'w-lingjie-treasure/xueyu-xiuluo-dao', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/tianmo-shanti-jue-manual', gold: 25000 } },
  { id: 'lingjie-liuji', realm: '靈界', kind: 'human', ownerProto: 'w-lingjie-mojie/liuji-shengzu', ownerName: '六極聖祖',
    anchorRoom: 'w-lingjie-mojie/six-extremes-altar', caveName: '六極聖魔洞府', detectLevel: 1720, wardPower: 1840, arrayPower: 1920,
    guardName: '六極魔焰守衛', guardLevel: 1820,
    rewards: { treasure: 'w-lingjie-treasure/potian-chui', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/qingming-zhanmo-jian-manual', gold: 23000 } },
  { id: 'lingjie-mingchong', realm: '靈界', kind: 'beast', ownerProto: 'w-lingjie-wilds/mingchong-zhimu', ownerName: '螟蟲之母',
    anchorRoom: 'w-lingjie-wilds/miasma-swamp-deep', caveName: '螟蟲萬毒母巢', detectLevel: 1740, wardPower: 1860, arrayPower: 1940,
    guardName: '噬靈毒螟蟲衛', guardLevel: 1840,
    rewards: { treasure: 'w-lingjie-gear/lj-gear-heti-whip', pill: 'w-lingjie-tianyuan/diyuan-yaodan', manual: 'w-lingjie-art/wanyao-shouwang-bian-manual', gold: 24000 } },
  { id: 'lingjie-shanyue', realm: '靈界', kind: 'beast', ownerProto: 'w-lingjie-wilds/shanyue-juyuan', ownerName: '山嶽巨猿',
    anchorRoom: 'w-lingjie-wilds/bahuang-ape-ridge', caveName: '巨猿真靈石府', detectLevel: 1620, wardPower: 1740, arrayPower: 1810,
    guardName: '慶猿金剛石衛', guardLevel: 1720,
    rewards: { treasure: 'w-lingjie-gear/lj-gear-lianxu-unarmed', pill: 'w-lingjie-tianyuan/diyuan-yaodan', manual: 'w-lingjie-art/qianzhu-kuilei-shu-manual', gold: 20000 } },
  // ── 仙界 4 座 ──
  { id: 'xianjie-guohuang', realm: '仙界', kind: 'human', ownerProto: 'w-xianjie-huijie/guohuang', ownerName: '骨皇',
    anchorRoom: 'w-xianjie-huijie/guhuang-bone-throne', caveName: '灰界白骨仙窟', detectLevel: 3800, wardPower: 4050, arrayPower: 4250,
    guardName: '白骨仙傀禁衛', guardLevel: 4000,
    rewards: { treasure: 'xian/sj-x4-sword', pill: 'xian/wc-pill-jinhun-dan', manual: 'xian/zhenyan-hualun-yugjian', gold: 65000 } },
  { id: 'xianjie-fengqingshui', realm: '仙界', kind: 'human', ownerProto: 'w-xianjie-huijie/fengqingshui', ownerName: '馮清水',
    anchorRoom: 'w-xianjie-huijie/xiuluo-space-rift-altar', caveName: '修羅裂隙仙府', detectLevel: 3850, wardPower: 4100, arrayPower: 4300,
    guardName: '修羅血域仙傀', guardLevel: 4050,
    rewards: { treasure: 'xian/yingang-liekong-ren', pill: 'xian/wc-pill-susha-dan', manual: 'xian/huanchen-baodian-yugjian', gold: 68000 } },
  { id: 'xianjie-gangfeng', realm: '仙界', kind: 'beast', ownerProto: 'w-xianjie-tianting/gangfeng-beast', ownerName: '九天罡風獸',
    anchorRoom: 'w-xianjie-tianting/nine-heaven-gangfeng-gate', caveName: '罡風太古獸窟', detectLevel: 3650, wardPower: 3880, arrayPower: 4080,
    guardName: '太古罡風獸衛', guardLevel: 3820,
    rewards: { treasure: 'xian/sj-x2-staff', pill: 'xian/xianyuan-shi-sui', manual: 'xian/xiaobeidou-yugjian', gold: 58000 } },
  { id: 'xianjie-xuansha', realm: '仙界', kind: 'beast', ownerProto: 'w-xianjie-jilin/v126-xuansha-crystal-vein', ownerName: '晶煞巨獸',
    anchorRoom: 'w-xianjie-jilin/xuansha-crystal-vein', caveName: '玄煞晶窟獸殿', detectLevel: 2800, wardPower: 2980, arrayPower: 3120,
    guardName: '玄煞晶脈煞衛', guardLevel: 2950,
    rewards: { treasure: 'xian/sj-x1-spells', pill: 'xian/xianyuan-shi-sui', manual: 'xian/dongyi-kurong-yugjian', gold: 42000 } },
]);

// 舊圖形版 16×16 格網洞府的設施造價：舊存檔遷移時退回一半與儲備靈石。
const LEGACY_FACILITY_COST = Object.freeze({ path: 80, array: 500, garden: 300, alchemy: 800, puppet: 900, ward: 600 });

const OPPOSITE_VERT = Object.freeze({ up: 'down', down: 'up' });
const RAIDER_NAMES = Object.freeze(['貪財散修・黑風子', '魔道劫修・血手老道', '流竄奪寶修・陰煞散人']);

function levelOf(world, p) {
  const raw = world?.d?.leveling?.levelOf?.(p) ?? p?.level;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(1, Math.round(n)) : 1;
}

function planeOfZone(zone) {
  const z = String(zone || '');
  if (z.startsWith('w-xianjie')) return 'xianjie';
  if (z.startsWith('w-lingjie')) return 'lingjie';
  if (z.startsWith('w-renjie') || z.startsWith('w-fanren')) return 'renjie';
  return null;
}

// 判斷 NPC 原型或活體是否屬於「非人物 NPC」（妖獸、機關、傀儡、靈脈點／功能物件）
export function isNonCharacterNpc(npcOrProto) {
  if (!npcOrProto) return true;
  const p = npcOrProto.proto || npcOrProto;
  const flags = p.flags instanceof Set ? [...p.flags] : (p.flags || []);
  if (['animal', 'machine', 'beast', 'non_human', 'functional_object'].some((f) => flags.includes(f))) return true;
  if (p.gender === 'none') return true;
  if (p.beast || p.isBeast || p.nonHuman || p.functionalObject || p.monster) return true;
  if (p.master || p.shop || p.isPartner || p.sim) return false;
  return /妖獸|靈獸|石碑|靈脈|陣盤|機關|傀儡|祭壇|古樹|石像|巨猿|毒蟲|妖蟒|火蛟|金蛟|罡風獸|煞獸|野狼|山虎|青狐|妖禽|骨妖/.test(String(p.name || ''));
}

export default {
  init(world) {
    this.world = world;
    world.caveRooms ||= new Map();
    this.playerCaves = new Map();
    this.canonStates = new Map();
    this._canonInstalled = false;
    this._minTicks = 0;
  },

  // ---------- 資料 ----------
  freshData() {
    return {
      established: false, tier: 0, name: '', anchorRoomId: null, attachDir: null,
      wardLevel: 1, arrayLevel: 1, detectLevel: CAVE_OPEN_LEVEL,
      whitelist: [], guards: [], storehouse: { items: [], gold: 0 },
      stats: { raidsRepelled: 0, intrudersSlain: 0 },
    };
  },

  ensureData(p) {
    if (!p) return null;
    let c = p.cave;
    // 舊圖形版 16×16 格網洞府（有 grid 沒有 established）：設施退回一半造價並併入儲備，改為尚未開闢的新式洞府。
    if (c && typeof c === 'object' && !('established' in c) && Array.isArray(c.grid)) {
      let refund = Math.max(0, Math.round(Number(c.reserve) || 0));
      for (const row of c.grid) for (const cell of row || []) if (LEGACY_FACILITY_COST[cell]) refund += Math.round(LEGACY_FACILITY_COST[cell] * 0.5);
      p.gold = (Number(p.gold) || 0) + refund;
      p.cave = c = { ...this.freshData(), legacyRefund: refund };
      p.tell?.(`{HIY}【洞府改制】舊版格網洞府已改為「定點野外大洞府」：原有設施折價與洞府儲備共 ${refund} 靈石已退回你身上。於野外輸入 cave open 即可重新開闢。{NOR}\n`);
    }
    if (!c || typeof c !== 'object' || Array.isArray(c)) p.cave = c = this.freshData();
    const base = this.freshData();
    for (const k of Object.keys(base)) if (c[k] === undefined) c[k] = base[k];
    if (!Array.isArray(c.whitelist)) c.whitelist = [];
    if (!Array.isArray(c.guards)) c.guards = [];
    if (!c.storehouse || typeof c.storehouse !== 'object') c.storehouse = { items: [], gold: 0 };
    if (!Array.isArray(c.storehouse.items)) c.storehouse.items = [];
    c.storehouse.gold = Math.max(0, Number(c.storehouse.gold) || 0);
    if (!c.stats || typeof c.stats !== 'object') c.stats = { raidsRepelled: 0, intrudersSlain: 0 };
    return c;
  },

  tierInfo(c) {
    return CAVE_TIERS[c?.tier] || CAVE_TIERS[1];
  },

  // ---------- 選址 ----------
  canEstablishHere(p, room) {
    const w = this.world;
    if (!room) return { ok: false, reason: '目前位置無效，無法開闢洞府。' };
    if (room.has?.('safe') || room.has?.('city')) return { ok: false, reason: '安全區與城鎮重地靈脈已定，只能在野外開闢洞府。' };
    if (room.has?.('shop') || room.has?.('sect')) return { ok: false, reason: '門派駐地與商家之地不宜開闢洞府，請另尋野外靈地。' };
    if ([CAVE_ZONE_ID, CANON_CAVE_ZONE_ID, 'w-pocket-space'].includes(room.zone) || room.caveOwner || room.canonCaveId || w.pocketRooms?.has?.(room.id)) {
      return { ok: false, reason: '不能在洞府或芥子空間內部重複開闢洞府。' };
    }
    if (!w.rooms.has(room.id)) return { ok: false, reason: '此地不是世界地圖上的定點野外，無法開闢洞府。' };
    if ([...this.playerCaves.values()].some((pc) => pc.anchorRoomId === room.id && pc.ownerId !== p.id)) {
      return { ok: false, reason: '此地靈脈已被他人開闢洞府。' };
    }
    const checkList = [];
    for (const l of room.livings()) {
      if (l === p || l.isPlayer || l.owner || l.isCompanion || l.caveGuardOwner) continue;
      checkList.push(l);
    }
    for (const s of room.spawns || []) {
      if (s.kind && s.kind !== 'npc') continue;
      const pr = w.protos.get(s.id);
      if (pr && pr.kind === 'npc') checkList.push(pr);
    }
    for (const npc of checkList) {
      if (!isNonCharacterNpc(npc)) return { ok: false, reason: `此地為人物角色「${npc.name}」的常駐之地，只能在非人物駐地的野外開設洞府。` };
    }
    const freeDirs = ['up', 'down'].filter((d) => !room.exits?.[d] && !room.caveExits?.[d]);
    if (!freeDirs.length) return { ok: false, reason: '此地「上」「下」兩向皆已被其他通道佔用，請另尋野外靈地。' };
    return { ok: true, freeDirs };
  },

  calcDefense(p) {
    const c = this.ensureData(p);
    const info = this.tierInfo(c);
    const ownerLv = levelOf(this.world, p);
    // 每多一重禁制，隱匿門檻固定再提高 15 級（不會被階級下限吃掉）。
    const detectLevel = Math.max(info.minLevel, Math.round(ownerLv * 0.75 + info.baseDetectDelta)) + (c.wardLevel - 1) * 15;
    const wardPower = Math.round(ownerLv * 0.85 + c.wardLevel * 35 + c.tier * 40);
    const arrayPower = Math.round(ownerLv * 0.95 + c.arrayLevel * 45 + c.tier * 60);
    c.detectLevel = detectLevel;
    return { detectLevel, wardPower, arrayPower };
  },

  roomDefs(tier) {
    const defs = CAVE_TIERS[1].rooms.map((r) => ({ ...r, exits: { ...r.exits } }));
    for (const t of [2, 3]) {
      if (tier < t) break;
      for (const er of CAVE_TIERS[t].extraRooms) {
        defs.push({ ...er, exits: { ...er.exits } });
        const parent = defs.find((x) => x.key === er.linkFrom.key);
        if (parent) parent.exits[er.linkFrom.dir] = er.key;
      }
    }
    return defs;
  },

  roomId(ownerId, key) {
    return `${CAVE_ZONE_ID}/p-${ownerId}-${key}`;
  },

  // 依洞府資料（重新）建立房間並掛接到野外格；冪等，可在登入、升階、遷洞時反覆呼叫。
  buildPlayerCaveRooms(p) {
    const w = this.world;
    const c = this.ensureData(p);
    if (!c.established || !c.anchorRoomId || !c.attachDir) return null;
    const anchor = w.room(c.anchorRoomId);
    if (!anchor) return null;
    const defStats = this.calcDefense(p);
    const backDir = OPPOSITE_VERT[c.attachDir];
    const caveName = c.name || `${p.name}之洞府`;
    const roomIds = [];
    for (const d of this.roomDefs(c.tier)) {
      const rid = this.roomId(p.id, d.key);
      roomIds.push(rid);
      const exits = Object.fromEntries(Object.entries(d.exits).map(([dir, key]) => [dir, this.roomId(p.id, key)]));
      if (d.key === 'gate') exits[backDir] = anchor.id;
      let room = w.caveRooms.get(rid);
      if (!room) {
        room = new Room(w, { id: rid, zone: CAVE_ZONE_ID, name: `${caveName}・${d.name}`, flags: ['indoor', 'spirit_rich', 'cave_abode'], exits, spawns: [], desc: d.desc });
        w.caveRooms.set(rid, room);
      } else {
        room.name = `${caveName}・${d.name}`;
        room.exits = exits;
      }
      room.aura = 'spirit_rich';
      room.anchorZone = anchor.zone;
      room.caveOwner = p.id;
      room.caveKey = d.key;
      room.caveTier = c.tier;
      room.caveEntrance = d.key === 'gate';
      room.detectLevel = defStats.detectLevel;
      room.wardPower = defStats.wardPower;
      room.arrayPower = defStats.arrayPower;
    }
    anchor.caveExits = { ...(anchor.caveExits || {}), [c.attachDir]: this.roomId(p.id, 'gate') };
    this.playerCaves.set(p.id, { ownerId: p.id, anchorRoomId: anchor.id, attachDir: c.attachDir, roomIds, gateId: this.roomId(p.id, 'gate') });
    this.syncPlayerGuards(p);
    return this.roomId(p.id, 'gate');
  },

  detachPlayerCave(p) {
    const w = this.world;
    const c = this.ensureData(p);
    if (c.anchorRoomId && c.attachDir) {
      const oldAnchor = w.room(c.anchorRoomId);
      if (oldAnchor?.caveExits?.[c.attachDir] === this.roomId(p.id, 'gate')) delete oldAnchor.caveExits[c.attachDir];
    }
    this.playerCaves.delete(p.id);
  },

  // 角色重置：拆除洞府（秘徑、房間、護衛），洞內的人送回原野外格。
  dismantle(p) {
    const w = this.world;
    const c = p?.cave;
    if (!c?.established) return false;
    const anchor = c.anchorRoomId ? w.room(c.anchorRoomId) : null;
    this.detachPlayerCave(p);
    for (const l of [...w.livings]) if (l.caveGuardOwner === p.id) w.removeLiving(l);
    for (const key of CAVE_ROOM_KEYS) {
      const rid = this.roomId(p.id, key);
      const room = w.caveRooms.get(rid);
      if (!room) continue;
      for (const l of [...room.livings()]) if (anchor) l.moveTo(anchor);
      w.caveRooms.delete(rid);
    }
    p.cave = this.freshData();
    return true;
  },

  // 登入時重建洞府（存檔只記資料，房間是動態掛接的）。
  onLogin(p) {
    const c = this.ensureData(p);
    if (c.established) this.buildPlayerCaveRooms(p);
  },

  // ---------- 開闢／升階／遷洞 ----------
  establish(p, customName = '') {
    const w = this.world;
    const c = this.ensureData(p);
    if (c.established) return { ok: false, msg: '你已開闢定點洞府；若想更換地點，請至新的野外格使用 cave relocate。' };
    const lv = levelOf(w, p);
    if (lv < CAVE_OPEN_LEVEL) return { ok: false, msg: `開闢野外定點洞府需達築基初期（L${CAVE_OPEN_LEVEL}）；你目前 L${lv}。` };
    const room = p.room();
    const site = this.canEstablishHere(p, room);
    if (!site.ok) return { ok: false, msg: site.reason };
    // 依位面決定開闢階級（人界一階／靈界二階／仙界三階），且不超過修為允許的階級。
    const planeTier = PLANE_TIER[planeOfZone(room.zone)] || 1;
    let tier = 1;
    while (tier < planeTier && lv >= CAVE_TIERS[tier + 1].minLevel) tier++;
    let cost = 0;
    for (let t = 1; t <= tier; t++) cost += CAVE_TIERS[t].cost;
    if ((p.gold || 0) < cost) return { ok: false, msg: `於此開闢${CAVE_TIERS[tier].name}需消耗 ${cost} 靈石（目前持有 ${p.gold || 0}）。` };
    p.gold -= cost;
    const dir = w.rng.pick(site.freeDirs);
    Object.assign(c, {
      established: true, tier, name: (String(customName || '').trim() || `${p.name}${CAVE_TIERS[tier].name}`).slice(0, 18),
      anchorRoomId: room.id, attachDir: dir, wardLevel: 1, arrayLevel: 1,
    });
    if (!c.guards.some((g) => g.kind === 'default')) {
      c.guards.push({ kind: 'default', id: `default-guard-${p.id}`, name: '護府青銅靈傀', title: '洞府守衛', roomKey: 'gate', level: Math.max(CAVE_OPEN_LEVEL, lv) });
    }
    const gateId = this.buildPlayerCaveRooms(p);
    w.d.login?.sendRoom?.(p);
    w.d.ui?.push?.(p, 'cave');
    const info = CAVE_TIERS[tier];
    return {
      ok: true, dir, gateId,
      msg: `{HIG}靈光破石！你在【${room.name}】開闢了定點洞府「${c.name}」（${info.name}・${info.roomCount} 房，花費 ${cost} 靈石）！{NOR}\n`
        + `洞府入口隱匿於此地【${DIR_NAMES[dir] || dir}（${dir}）】方向（修為低於 L${c.detectLevel} 的外人完全看不見此出口）。\n`
        + `已佈下護洞禁制、護府大陣與 1 尊護府青銅靈傀；輸入 ${dir} 進入洞府，cave guard 調派後備道侶／傀儡駐守，cave 查看全貌。`,
    };
  },

  relocate(p) {
    const w = this.world;
    const c = this.ensureData(p);
    if (!c.established) return { ok: false, msg: '你尚未開闢洞府，請先用 cave open 開闢。' };
    if (p.room()?.caveOwner === p.id) return { ok: false, msg: '請先走到要遷往的野外格，再輸入 cave relocate。' };
    const room = p.room();
    const site = this.canEstablishHere(p, room);
    if (!site.ok) return { ok: false, msg: site.reason };
    if (room.id === c.anchorRoomId) return { ok: false, msg: '洞府本就開在此地。' };
    // 飛昇新位面後遷洞可順勢升至該位面的階級（補足升階費用）。
    const lv = levelOf(w, p);
    const planeTier = PLANE_TIER[planeOfZone(room.zone)] || 1;
    let tier = c.tier;
    while (tier < planeTier && lv >= CAVE_TIERS[tier + 1].minLevel) tier++;
    let cost = 2000 * c.tier;
    for (let t = c.tier + 1; t <= tier; t++) cost += CAVE_TIERS[t].cost;
    if ((p.gold || 0) < cost) return { ok: false, msg: `遷徙洞府靈脈需消耗 ${cost} 靈石（目前持有 ${p.gold || 0}）。` };
    // 洞內的人先送回原野外格，避免被困在拆除的房間裡。
    const oldAnchor = w.room(c.anchorRoomId);
    p.gold -= cost;
    this.detachPlayerCave(p);
    for (const rid of this.roomDefs(c.tier).map((d) => this.roomId(p.id, d.key))) {
      const r = w.caveRooms.get(rid);
      for (const l of [...(r?.livings() || [])]) if (!l.caveGuardOwner && oldAnchor) l.moveTo(oldAnchor);
    }
    const dir = w.rng.pick(site.freeDirs);
    const upgraded = tier > c.tier;
    Object.assign(c, { anchorRoomId: room.id, attachDir: dir, tier });
    this.buildPlayerCaveRooms(p);
    w.d.login?.sendRoom?.(p);
    w.d.ui?.push?.(p, 'cave');
    return {
      ok: true, dir,
      msg: `{HIC}地脈移轉！你將「${c.name}」連同倉庫與護衛遷至【${room.name}】的【${DIR_NAMES[dir] || dir}（${dir}）】方向，原處隱匿通道已徹底抹除（花費 ${cost} 靈石）。${upgraded ? `新靈脈品級更高，洞府晉升為【${CAVE_TIERS[tier].name}】！` : ''}{NOR}`,
    };
  },

  upgrade(p) {
    const c = this.ensureData(p);
    if (!c.established) return { ok: false, msg: '你尚未開闢洞府。' };
    if (c.tier >= 3) return { ok: false, msg: '你的洞府已臻至三階【仙脈洞天】（10 房），無須再升。' };
    const next = CAVE_TIERS[c.tier + 1];
    const lv = levelOf(this.world, p);
    if (lv < next.minLevel) return { ok: false, msg: `擴建至【${next.name}】需修為達 L${next.minLevel} 以上（目前 L${lv}）。` };
    if ((p.gold || 0) < next.cost) return { ok: false, msg: `擴建至【${next.name}】需消耗 ${next.cost} 靈石（目前持有 ${p.gold || 0}）。` };
    p.gold -= next.cost;
    c.tier = next.tier;
    this.buildPlayerCaveRooms(p);
    this.world.d.ui?.push?.(p, 'cave');
    return { ok: true, msg: `{HIY}洞天拓界！洞府晉升為【${next.name}】（共 ${next.roomCount} 房，靈脈打坐 +${Math.round(next.auraBonus * 100)}%、洞府渡劫減傷 ${Math.round(next.tribulationReduce * 100)}%）。{NOR}` };
  },

  fortify(p, target) {
    const c = this.ensureData(p);
    if (!c.established) return { ok: false, msg: '你尚未開闢洞府。' };
    const kind = ['array', '大陣'].includes(target) ? 'array' : ['ward', '禁制'].includes(target) ? 'ward' : null;
    if (!kind) return { ok: false, msg: '用法：cave fortify ward（強化護洞禁制）或 cave fortify array（強化護府大陣）。' };
    const cur = kind === 'ward' ? c.wardLevel : c.arrayLevel;
    if (cur >= 10) return { ok: false, msg: `${kind === 'ward' ? '護洞禁制' : '護府大陣'}已達最高 10 重。` };
    const cost = 1500 * cur;
    if ((p.gold || 0) < cost) return { ok: false, msg: `強化至第 ${cur + 1} 重需消耗 ${cost} 靈石（目前持有 ${p.gold || 0}）。` };
    p.gold -= cost;
    if (kind === 'ward') c.wardLevel++;
    else c.arrayLevel++;
    this.buildPlayerCaveRooms(p);
    this.world.d.ui?.push?.(p, 'cave');
    const def = this.calcDefense(p);
    return { ok: true, msg: `{HIC}${kind === 'ward' ? '護洞禁制' : '護府大陣'}已強化至第 ${cur + 1} 重！（隱匿門檻 L${def.detectLevel}｜禁制 ${def.wardPower}｜大陣 ${def.arrayPower}）{NOR}` };
  },

  returnToCave(p) {
    const w = this.world;
    const c = this.ensureData(p);
    if (!c.established) return { ok: false, msg: '你尚未開闢洞府。' };
    if (p.isFighting?.()) return { ok: false, msg: '戰鬥中無法催動洞府玉簡歸洞。' };
    if (p.ghost) return { ok: false, msg: '魂魄之身無法催動洞府玉簡。' };
    const gate = w.room(this.buildPlayerCaveRooms(p) || '');
    if (!gate) return { ok: false, msg: '洞府靈脈連線異常（原野外格已不存在），請到新的野外格 cave relocate。' };
    w.d.move.teleport(p, gate, `${p.name}捏碎洞府玉簡，化作一道遁光憑空消逝。\n`, `一道靈光落於玄關，${p.name}憑洞府玉簡歸返洞府。\n`);
    w.d.fanren?.followPuppets?.(p);
    w.d.partner?.followPartners?.(p);
    w.d.move.look?.(p);
    w.d.login?.sendRoom?.(p);
    return { ok: true, msg: '' };
  },

  invite(p, nameOrId) {
    const c = this.ensureData(p);
    if (!c.established) return { ok: false, msg: '你尚未開闢洞府。' };
    const key = String(nameOrId || '').trim();
    if (!key) return { ok: false, msg: '用法：cave invite <玩家名或 ID>' };
    if (!c.whitelist.includes(key)) c.whitelist.push(key);
    return { ok: true, msg: `已將「${key}」列入洞府賓客名單：對方持玉牌可直接看見入口、直入洞府，不受禁制大陣與護衛攻擊。` };
  },

  ban(p, nameOrId) {
    const c = this.ensureData(p);
    if (!c.established) return { ok: false, msg: '你尚未開闢洞府。' };
    const key = String(nameOrId || '').trim();
    const before = c.whitelist.length;
    c.whitelist = c.whitelist.filter((x) => x !== key);
    return { ok: true, msg: c.whitelist.length < before ? `已將「${key}」移出洞府賓客名單。` : `賓客名單中未見「${key}」。` };
  },

  isWelcome(viewer, ownerId) {
    if (!viewer || !ownerId) return false;
    if (viewer.id === ownerId) return true;
    const owner = this.world.players.get(ownerId);
    const wl = owner?.cave?.whitelist || this._offlineWhitelist?.get?.(ownerId) || [];
    return wl.includes(viewer.id) || wl.includes(viewer.name);
  },

  // ---------- 護衛 ----------
  assignGuard(p, kind, query, roomKey = 'gate') {
    const w = this.world;
    const c = this.ensureData(p);
    if (!c.established) return { ok: false, msg: '你尚未開闢洞府。' };
    const room = w.caveRooms.get(this.roomId(p.id, roomKey));
    if (!room) return { ok: false, msg: `洞府內沒有代號「${roomKey}」的房間（可用：${this.roomDefs(c.tier).map((d) => d.key).join('、')}）。` };
    const q = String(query || '').trim();
    if (!q) return { ok: false, msg: '請指定要派駐的後備道侶或傀儡。' };

    if (kind === 'partner' || kind === '道侶') {
      const ps = w.d.partner?.ensure?.(p) || p.partner;
      const bench = ps?.bench || [];
      const roster = ps?.roster || {};
      const matchId = bench.find((id) => id === q || roster[id]?.name === q || String(roster[id]?.name || '').includes(q));
      if (!matchId) return { ok: false, msg: `後備道侶名單中找不到「${q}」（只有後備欄的道侶可派駐守洞；隨行出戰者請先 partner bench 轉入後備）。` };
      const rec = roster[matchId];
      ps.bench = bench.filter((id) => id !== matchId);
      c.guards.push({ kind: 'partner', id: matchId, name: rec.name, title: rec.title || w.d.partner?.styleOf?.(matchId)?.title || '護府道侶', roomKey, level: Math.max(levelOf(w, p), Number(rec.level) || 100) });
      this.syncPlayerGuards(p);
      w.d.ui?.push?.(p, 'cave');
      return { ok: true, msg: `{HIM}已將後備道侶【${rec.name}】派駐至「${room.name}」擔任護衛，外敵踏入即主動迎戰。（cave unguard ${rec.name} 可撤回後備欄）{NOR}` };
    }

    if (kind === 'puppet' || kind === '傀儡') {
      // 只派駐「已部署」的傀儡：從化身槽撤下改為駐守（騰出槽位可再部署其他傀儡），保證是合法取得的傀儡。
      const f = w.d.fanren?.ensure?.(p) || p.fanren || {};
      const slots = f.slots || [];
      const idx = /^[1-5]$/.test(q) ? Number(q) - 1 : slots.findIndex((s) => s && (s.unit === q || s.name === q || String(s.name || '').includes(q)));
      const slot = idx >= 0 ? slots[idx] : null;
      if (!slot) return { ok: false, msg: `化身槽中找不到已部署的傀儡「${q}」（先 deploy 部署，再以 cave guard puppet <槽位或名稱> 調派守洞）。` };
      if (slot.kind === 'avatar') return { ok: false, msg: '掌門身外化身不能留守洞府；只有傀儡可派駐。' };
      if (slot.unit === 'quhun') return { ok: false, msg: '曲魂與你神魂相連，不能離身守洞。' };
      slots[idx] = null;
      w.d.fanren?.syncPuppetEntities?.(p);
      const entry = w.d.fanren?.resolveUnitEntry?.(slot.unit);
      c.guards.push({ kind: 'puppet', id: `${slot.unit}-${w.pulses}`, unit: slot.unit, slot: { ...slot }, name: slot.name || entry?.name || slot.unit, title: entry?.tier ? `${entry.tier}護府傀儡` : '護府傀儡', roomKey, level: Math.max(levelOf(w, p), Number(slot.level) || 100) });
      this.syncPlayerGuards(p);
      w.d.ui?.push?.(p, 'puppet');
      w.d.ui?.push?.(p, 'cave');
      w.d.login?.sendRoom?.(p);
      return { ok: true, msg: `{HIC}已將第 ${idx + 1} 槽的傀儡【${slot.name || slot.unit}】撤下，派駐至「${room.name}」擔任護衛，外敵踏入即主動攻擊。（第 ${idx + 1} 槽已空出，可再 deploy 其他傀儡）{NOR}` };
    }
    return { ok: false, msg: '用法：cave guard partner <後備道侶> [房間代號]｜cave guard puppet <槽位或傀儡名> [房間代號]' };
  },

  removeGuard(p, query) {
    const w = this.world;
    const c = this.ensureData(p);
    if (!c.established) return { ok: false, msg: '你尚未開闢洞府。' };
    const q = String(query || '').trim();
    const idx = c.guards.findIndex((g) => g.kind !== 'default' && (g.id === q || g.name === q || String(g.name).includes(q)));
    if (idx < 0) return { ok: false, msg: `洞府護衛中找不到可撤回的「${q}」。` };
    const g = c.guards[idx];
    if (g.kind === 'puppet') {
      const f = w.d.fanren?.ensure?.(p) || p.fanren;
      const free = (f?.slots || []).findIndex((s) => !s);
      if (free < 0) return { ok: false, msg: `化身五槽已滿，請先 recall 空出一槽，才能把傀儡【${g.name}】撤回出戰。` };
      f.slots[free] = { ...(g.slot || { unit: g.unit, name: g.name }) };
      w.d.fanren?.syncPuppetEntities?.(p);
      w.d.ui?.push?.(p, 'puppet');
    } else if (g.kind === 'partner') {
      const ps = w.d.partner?.ensure?.(p) || p.partner;
      if (ps) {
        ps.bench ||= [];
        if (!ps.bench.includes(g.id)) ps.bench.push(g.id);
      }
    }
    c.guards.splice(idx, 1);
    this.syncPlayerGuards(p);
    w.d.ui?.push?.(p, 'cave');
    return { ok: true, msg: `已將【${g.name}】撤回${g.kind === 'partner' ? '後備道侶欄' : '化身槽'}。` };
  },

  guardIds(p) {
    return new Set((p?.cave?.guards || []).filter((g) => g.kind === 'partner').map((g) => g.id));
  },

  syncPlayerGuards(p) {
    const w = this.world;
    const c = this.ensureData(p);
    const want = new Set(c.guards.map((g) => g.id));
    for (const l of [...w.livings]) {
      if (l.caveGuardOwner !== p.id) continue;
      const g = c.guards.find((x) => x.id === l.caveGuardId);
      const home = g ? w.caveRooms.get(this.roomId(p.id, g.roomKey || 'gate')) : null;
      if (!want.has(l.caveGuardId) || !home) { if (!l.isFighting?.()) w.removeLiving(l); continue; }
      if (l.room() !== home && !l.isFighting?.()) l.moveTo(home);
    }
    const now = w.pulses;
    for (const g of c.guards) {
      const room = w.caveRooms.get(this.roomId(p.id, g.roomKey || 'gate'));
      if (!room) continue;
      if ([...w.livings].some((l) => l.caveGuardOwner === p.id && l.caveGuardId === g.id && l.env)) continue;
      if ((Number(g.respawnAt) || 0) > now) continue;
      const lv = Math.max(CAVE_OPEN_LEVEL, Number(g.level) || levelOf(w, p));
      const npc = new Npc(w, {
        id: null, name: g.name, ids: [g.name, 'guard', '護衛', `cave-guard-${g.id}`],
        title: g.title || (g.kind === 'partner' ? '護府道侶' : g.kind === 'puppet' ? '護府傀儡' : '洞府守衛'),
        level: lv, hp: Math.max(2000, lv * 45), gender: g.kind === 'partner' ? 'female' : 'none',
        flags: ['nosave', 'cave_guard'],
        desc: `駐守於${p.name}洞府「${room.name}」的${g.kind === 'partner' ? '道侶護衛' : '護府傀儡'}，見侵入者即毫不留情地主動攻殺。`,
      });
      npc.caveGuardOwner = p.id;
      npc.caveGuardId = g.id;
      npc.caveGuardKind = g.kind;
      npc.ownerPlayer = w.players.get(p.id) || null; // 擊殺記在洞主頭上
      npc.home = room.id;
      w.livings.add(npc);
      npc.moveTo(room);
    }
  },

  // ---------- 隱匿出口與闖洞 ----------
  canSeeExit(viewer, fromRoom, dir) {
    const w = this.world;
    if (fromRoom?.exits?.[dir]) return true; // 一般出口
    const toId = fromRoom?.caveExits?.[dir];
    if (!toId) return false;
    const target = w.room(toId);
    if (!target || !target.caveEntrance) return true;
    if (!viewer || !viewer.isPlayer) return true;
    if ((viewer.wiz || 0) >= 2) return true;
    if (target.caveOwner && this.isWelcome(viewer, target.caveOwner)) return true;
    return levelOf(w, viewer) >= (target.detectLevel || CAVE_OPEN_LEVEL);
  },

  // 一般出口＋看得見的洞府秘徑。
  visibleExits(viewer, room) {
    const out = Object.keys(room?.exits || {});
    for (const d of Object.keys(room?.caveExits || {})) if (!out.includes(d) && this.canSeeExit(viewer, room, d)) out.push(d);
    return out;
  },

  tryEnterCave(me, fromRoom, target) {
    const w = this.world;
    if (!target || !target.caveEntrance || !me?.isPlayer) return true;
    if ((me.wiz || 0) >= 2) return true;
    if (target.caveOwner && this.isWelcome(me, target.caveOwner)) {
      if (me.id !== target.caveOwner) me.tell('{HIC}洞府玉牌微亮，護洞禁制與大陣為你分開一條通道。{NOR}\n');
      return true;
    }
    const lv = levelOf(w, me);
    if (lv < (target.detectLevel || CAVE_OPEN_LEVEL)) {
      me.tell('這個方向沒有出路。\n');
      return false;
    }
    me._caveBreached ||= {};
    if ((me._caveBreached[target.id] || 0) > w.pulses) return true;
    const alarm = (text) => {
      const owner = target.caveOwner ? w.players.get(target.caveOwner) : null;
      if (owner && owner !== me) owner.tell(`{HIR}【神識警報】${text}{NOR}\n`);
    };
    const wardPower = target.wardPower || 150;
    const spiritScore = Math.round(lv + (Number(me.maxNeili) || 0) / 80 + w.rng.range(-15, 25));
    if (spiritScore < wardPower) {
      const dmg = Math.max(15, Math.round((me.maxHp || 200) * 0.15));
      me.hp = Math.max(1, (me.hp || 100) - dmg);
      me.tell(`{HIR}【護洞禁制反噬】你剛觸及洞口禁紋，一道禁光轟然炸開（神識破禁 ${spiritScore} < 禁制 ${wardPower}），將你震退並震傷 ${dmg} 點氣血！{NOR}\n`);
      fromRoom.broadcast(`${me.name}試圖硬闖隱匿洞口，卻遭護洞禁制震退！\n`, me);
      alarm(`${me.name}（L${lv}）觸動了你洞府的護洞禁制，已被禁光震退。`);
      w.d.login?.sendVitals?.(me);
      return false;
    }
    me.tell(`{HIY}【破除禁制】你催動神識撕開洞口第一道護洞禁制（${spiritScore} ≥ ${wardPower}）！{NOR}\n`);
    const arrayPower = target.arrayPower || 200;
    const breakScore = Math.round(lv * 1.15 + (Number(me.maxHp) || 0) / 150 + w.rng.range(-15, 30));
    if (breakScore < arrayPower) {
      const dmg = Math.max(25, Math.round((me.maxHp || 200) * 0.20));
      me.hp = Math.max(1, (me.hp || 100) - dmg);
      me.busy = Math.max(Number(me.busy) || 0, 2); // 短暫僵直
      me.tell(`{HIR}【護府大陣反擊】禁制後雷火劍陣驟起（破陣戰力 ${breakScore} < 大陣 ${arrayPower}），萬道靈光將你逼退，造成 ${dmg} 點傷害並封靈僵直片刻！{NOR}\n`);
      fromRoom.broadcast(`${me.name}雖破開禁制，卻被洞內護府大陣的劍雷逼退回原處！\n`, me);
      alarm(`${me.name}（L${lv}）破開了禁制，但被護府大陣逼退。`);
      w.d.login?.sendVitals?.(me);
      return false;
    }
    me._caveBreached[target.id] = w.pulses + BREACH_GRACE_PULSES;
    me.tell(`{HIG}【強破大陣】你硬撼雷火劍陣，破開護府大陣（${breakScore} ≥ ${arrayPower}），踏入洞府！{NOR}\n`);
    alarm(`${me.name}（L${lv}）已破開禁制與大陣，闖入你的洞府！`);
    return true;
  },

  // 侵入者踏入洞府房間：護衛立即主動開戰。
  onEnterRoom(mover, room) {
    const w = this.world;
    if (!room || !mover || mover.caveGuardOwner || mover.canonGuard || mover.isCompanion || mover.dead) return;
    const isPlayerCave = !!room.caveOwner;
    const isCanonCave = !!room.canonCaveId;
    if (!isPlayerCave && !isCanonCave) return;
    if ((mover.wiz || 0) >= 2) return;
    if (isPlayerCave) {
      if (mover.owner?.id === room.caveOwner || mover.ownerPlayer?.id === room.caveOwner || mover.ally?.leader?.id === room.caveOwner) return;
      if (this.isWelcome(mover, room.caveOwner)) return;
      if (!mover.isPlayer && !mover.caveRaider) return; // 只對闖入者（玩家、劫修）出手，不打路過的一般 NPC
    } else if (!mover.isPlayer) return;
    for (const l of room.livings()) {
      if (l === mover || l.isFighting?.() || l.unconscious > 0) continue;
      const isGuard = (isPlayerCave && l.caveGuardOwner === room.caveOwner)
        || (isCanonCave && (l.canonGuard === room.canonCaveId || l.canonCaveHost === room.canonCaveId));
      if (!isGuard) continue;
      room.broadcast(`{HIR}${l.name}冷喝一聲：「何方宵小竟敢擅闖洞府！」隨即主動撲殺向${mover.name}！{NOR}\n`);
      w.d.combat?.startFight?.(l, mover, 'kill');
    }
  },

  // 侵入者於洞府內伏誅：屍身物品與靈石收歸洞府倉庫（combat.makeCorpse 結尾呼叫）。
  onCorpseCreated(victim, corpse, room) {
    const w = this.world;
    if (victim?.caveGuardOwner) {
      // 護衛陣亡：GUARD_RESPAWN_MIN 分鐘後才重新凝聚。
      const ownerData = w.players.get(victim.caveGuardOwner)?.cave;
      const g = ownerData?.guards?.find?.((x) => x.id === victim.caveGuardId);
      if (g) g.respawnAt = w.pulses + GUARD_RESPAWN_MIN * 240;
      return;
    }
    if (!room || !room.caveOwner || !victim || !corpse || victim.isPlayer) return;
    if (victim.isCompanion) return;
    const owner = w.players.get(room.caveOwner);
    const store = owner ? this.ensureData(owner).storehouse : null;
    if (!store) return;
    const seized = [];
    for (const it of [...(corpse.inv || [])]) {
      if (!it.protoId) continue;
      seized.push({ id: it.protoId, name: it.name });
      it.moveTo(null);
    }
    const goldDrop = Math.max(50, Math.round((victim.level || 50) * 12)) + Math.max(0, Number(victim.gold) || 0);
    victim.gold = 0;
    store.items.push(...seized);
    store.gold += goldDrop;
    const c = this.ensureData(owner);
    c.stats.intrudersSlain = (c.stats.intrudersSlain || 0) + 1;
    if (victim.caveRaider) c.stats.raidsRepelled = (c.stats.raidsRepelled || 0) + 1;
    room.broadcast(`{HIY}【洞府倉庫收繳】護府禁制捲起一道靈光，將${victim.name}遺落的 ${seized.length} 件物品與 ${goldDrop} 靈石盡數收入洞府倉庫！{NOR}\n`);
    owner.tell(`{HIY}【洞府傳訊】侵入者「${victim.name}」已伏誅於你的洞府，戰利品（${seized.length} 件、${goldDrop} 靈石）已存入洞府倉庫（cave claim 領取）。{NOR}\n`);
    w.d.ui?.push?.(owner, 'cave');
  },

  claimVault(p) {
    const w = this.world;
    const c = this.ensureData(p);
    if (!c.established) return { ok: false, msg: '你尚未開闢洞府。' };
    const items = c.storehouse.items || [];
    const gold = c.storehouse.gold || 0;
    if (!items.length && gold <= 0) return { ok: false, msg: '洞府倉庫空空如也，尚未收繳任何侵入者戰利品。' };
    const names = [];
    for (const rec of items) {
      if (!w.protos.has(rec.id)) continue;
      const it = w.clone(rec.id);
      it.moveTo(p);
      names.push(it.name);
    }
    if (gold > 0) p.gold = (p.gold || 0) + gold;
    c.storehouse.items = [];
    c.storehouse.gold = 0;
    w.d.ui?.push?.(p, 'cave');
    w.d.ui?.push?.(p, 'inv');
    return {
      ok: true, count: names.length, gold,
      msg: `{HIG}你開啟洞府倉庫禁制，取出 ${names.length} 件戰利品${names.length ? `（${names.slice(0, 8).join('、')}${names.length > 8 ? '…' : ''}）` : ''}與 ${gold} 靈石！{NOR}`,
    };
  },

  // 單機探府事件：散修劫修闖入玄關，與護衛實戰；伏誅後戰利品自動入庫。
  simulateRaid(p, opts = {}) {
    const w = this.world;
    const c = this.ensureData(p);
    if (!c.established) return { ok: false, msg: '請先用 cave open 開闢洞府，再演練散修來襲。' };
    const gate = w.room(this.buildPlayerCaveRooms(p) || '');
    if (!gate) return { ok: false, msg: '洞府房間未就緒。' };
    const lv = Math.max(80, Math.round(levelOf(w, p) * (opts.ratio || 0.85)));
    const raider = new Npc(w, {
      id: null, name: w.rng.pick(RAIDER_NAMES), ids: ['raider', '劫修', '散修'], title: '闖洞劫修',
      level: lv, hp: Math.max(1200, lv * 22),
      drops: [{ item: 'common/neili-pill', chance: 1 }, { item: 'common/lingxi-crystal', chance: 1 }].filter((d) => w.protos.has(d.item)),
      flags: ['nosave'],
      desc: '窺伺洞府靈脈與藏寶的散修侵入者。',
    });
    raider.caveRaider = true;
    w.livings.add(raider);
    raider.moveTo(gate);
    gate.broadcast(`{HIR}【外敵來襲】${raider.name}（L${lv}）強行突破外圍陣紋，闖入了洞府玄關！{NOR}\n`);
    this.onEnterRoom(raider, gate);
    return { ok: true, raider, msg: `{HIY}警報！${raider.name}（L${lv}）已闖入「${gate.name}」，洞府護衛已自動迎敵！可用 cave return 回洞助戰，擊殺後戰利品自動入庫。{NOR}` };
  },

  // ---------- 修煉與渡劫紅利 ----------
  inOwnCave(p) {
    const room = p?.room?.();
    return !!(room && room.caveOwner && room.caveOwner === p.id);
  },

  auraBonus(p) {
    return this.inOwnCave(p) ? this.tierInfo(p.cave).auraBonus : 0;
  },

  tribulationReduction(p) {
    return this.inOwnCave(p) ? this.tierInfo(p.cave).tribulationReduce : 0;
  },

  breakthroughBonus(p) {
    return this.inOwnCave(p) ? this.tierInfo(p.cave).tribulationReduce / 2 : 0;
  },

  // 在自家洞府渡劫：護府大陣分攤雷劫，天劫化身氣血與威力依階級削減。
  weakenTribulation(p, trial) {
    const red = this.tribulationReduction(p);
    if (!red || !trial) return 0;
    trial.fixedHp = Math.max(1, Math.round(trial.maxHp * (1 - red)));
    trial.hp = trial.maxHp;
    trial.dmgBonus = Math.round((Number(trial.dmgBonus) || 0) * (1 - red));
    p.tell?.(`{HIC}【護府渡劫】洞府護府大陣升起，替你分攤 ${Math.round(red * 100)}% 雷劫之威！{NOR}\n`);
    return red;
  },

  // ---------- 三界原著人物／妖獸專屬洞府 ----------
  installCanonCaves() {
    const w = this.world;
    if (this._canonInstalled) return this.canonStates.size;
    for (const def of CANON_CAVES) {
      const anchor = w.room(def.anchorRoom);
      if (!anchor || !w.protos.has(def.ownerProto)) continue;
      const freeDirs = ['up', 'down'].filter((d) => !anchor.exits?.[d] && !anchor.caveExits?.[d]);
      if (!freeDirs.length) continue;
      // 方位依洞府 id 固定（不消耗世界亂數，開機結果可重現）。
      const dir = freeDirs[[...def.id].reduce((h, ch) => h + ch.codePointAt(0), 0) % freeDirs.length];
      const entranceId = `${CANON_CAVE_ZONE_ID}/${def.id}-gate`;
      const innerId = `${CANON_CAVE_ZONE_ID}/${def.id}-inner`;
      const gate = new Room(w, {
        id: entranceId, zone: CANON_CAVE_ZONE_ID, name: `${def.caveName}・外殿`, flags: ['indoor', 'canon_cave'],
        exits: { [OPPOSITE_VERT[dir]]: anchor.id, north: innerId }, spawns: [],
        desc: `此處乃${def.realm}${def.ownerName}於野外隱匿開闢之【${def.caveName}】外殿，四周禁紋密布、煞氣凜然。`,
      });
      Object.assign(gate, { canonCaveId: def.id, caveEntrance: true, detectLevel: def.detectLevel, wardPower: def.wardPower, arrayPower: def.arrayPower });
      const inner = new Room(w, {
        id: innerId, zone: CANON_CAVE_ZONE_ID, name: `${def.caveName}・藏寶密室`, flags: ['indoor', 'canon_cave'],
        exits: { south: entranceId }, spawns: [],
        desc: `${def.ownerName}閉關與藏寶之核心密室，中央玉台封存著法寶、靈丹與上古秘笈（擊敗守衛與坐鎮本尊後可輸入 cave loot 開啟）。`,
      });
      Object.assign(inner, { canonCaveId: def.id, canonInner: true, anchorZone: anchor.zone });
      gate.anchorZone = anchor.zone;
      w.caveRooms.set(entranceId, gate);
      w.caveRooms.set(innerId, inner);
      anchor.caveExits = { ...(anchor.caveExits || {}), [dir]: entranceId };
      const st = { def, dir, anchorRoomId: anchor.id, entranceId, innerId, inCave: false, guardNpc: null, guardRespawnAt: 0, lastLootByPlayer: new Map() };
      this.canonStates.set(def.id, st);
      this.spawnCanonGuard(st);
    }
    // 開機時本尊一律在常駐點；之後每 CANON_ROTATE_MIN 分鐘才擲 1/5 坐鎮洞府。
    this._canonInstalled = true;
    return this.canonStates.size;
  },

  spawnCanonGuard(st) {
    const w = this.world;
    const gate = w.room(st.entranceId);
    if (!gate) return null;
    if (st.guardNpc && st.guardNpc.env && !st.guardNpc.dead) return st.guardNpc;
    const def = st.def;
    const guard = new Npc(w, {
      id: null, name: def.guardName, ids: [def.guardName, 'guard', '護衛', '守衛'], title: `${def.caveName}護衛`,
      level: def.guardLevel, hp: Math.max(4000, def.guardLevel * 40), gender: 'none', flags: ['nosave', 'canon_guard'],
      desc: `鎮守${def.ownerName}洞府外殿的強力守衛。`,
    });
    guard.canonGuard = def.id;
    guard.home = st.entranceId;
    w.livings.add(guard);
    guard.moveTo(gate);
    st.guardNpc = guard;
    return guard;
  },

  canonGuardAlive(st) {
    const g = st?.guardNpc;
    return !!(g && g.env && !g.dead && g.hp > 0);
  },

  isCanonInCave(protoId) {
    for (const st of this.canonStates.values()) if (st.def.ownerProto === protoId && st.inCave) return true;
    return false;
  },

  // 1/5 坐鎮洞府、4/5 留在常駐點：只移動唯一活體實例，戰鬥中不搬移；坐鎮期間常駐點不重生（world.resetZone 檢查）。
  rotateCanonPresence(opts = {}) {
    const w = this.world;
    const chance = opts.chance ?? CANON_CAVE_CHANCE;
    for (const st of this.canonStates.values()) {
      const homeRoom = w.room(st.anchorRoomId);
      const innerRoom = w.room(st.innerId);
      if (!homeRoom || !innerRoom) continue;
      const instances = [...w.livings].filter((l) => l.protoId === st.def.ownerProto && !l.isCompanion && !l.dead && l.env);
      if (instances.some((l) => l.isFighting?.())) continue;
      if (w.isAvatarDeployed?.(st.def.ownerProto)) { st.inCave = false; continue; }
      const toCave = typeof opts.forceInCave === 'boolean' ? opts.forceInCave : w.rng.chance(chance);
      st.inCave = toCave;
      const dest = toCave ? innerRoom : homeRoom;
      for (let i = 1; i < instances.length; i++) w.removeLiving(instances[i]);
      let live = instances[0] || null;
      // 原本就被擊殺、尚未重生的：留在常駐點時交給 resetZone 正常重生；坐鎮洞府時才在密室凝聚。
      if (!live && toCave && w.protos.has(st.def.ownerProto)) live = w.clone(st.def.ownerProto);
      if (!live) continue;
      live.home = homeRoom.id; // home 永遠記常駐點，resetZone 才不會在本尊坐鎮洞府時多生一隻
      live.canonCaveHost = toCave ? st.def.id : null;
      if (live.env !== dest) live.moveTo(dest);
    }
  },

  lootCanonCave(p) {
    const w = this.world;
    const room = p.room();
    if (!room?.canonInner || !room.canonCaveId) return { ok: false, msg: '你必須身處原著人物或妖獸洞府的【藏寶密室】才能開啟寶陣。' };
    const st = this.canonStates.get(room.canonCaveId);
    if (!st) return { ok: false, msg: '此洞府寶陣已失效。' };
    if (room.livings().some((l) => l.protoId === st.def.ownerProto && !l.dead && l.hp > 0)) {
      return { ok: false, msg: `【${st.def.ownerName}】正坐鎮密室之中！必須先將其擊敗才能開啟洞府藏寶陣！` };
    }
    if (this.canonGuardAlive(st)) return { ok: false, msg: `外殿的【${st.def.guardName}】仍以神識牽動寶陣，先擊敗守衛才能開啟藏寶陣。` };
    const last = st.lastLootByPlayer.get(p.id) ?? -Infinity;
    if (w.pulses - last < LOOT_COOLDOWN_PULSES) return { ok: false, msg: '藏寶玉台已被你搜刮一空，需待靈陣重新聚寶後方可再取。' };
    st.lastLootByPlayer.set(p.id, w.pulses);
    const got = [];
    for (const pid of [st.def.rewards.treasure, st.def.rewards.pill, st.def.rewards.manual]) {
      if (!pid || !w.protos.has(pid)) continue;
      const it = w.clone(pid);
      it.moveTo(p);
      got.push(it.name);
    }
    const gold = st.def.rewards.gold || 5000;
    p.gold = (p.gold || 0) + gold;
    w.d.ui?.push?.(p, 'inv');
    return { ok: true, items: got, gold, msg: `{HIY}【開啟${st.def.caveName}藏寶陣】靈光大盛！你從密室玉台奪得：${got.join('、')}，以及 ${gold} 靈石！{NOR}` };
  },

  // ---------- 面板快照 ----------
  snapshot(p) {
    const w = this.world;
    const c = this.ensureData(p);
    const info = this.tierInfo(c);
    const anchor = c.anchorRoomId ? w.room(c.anchorRoomId) : null;
    const def = c.established ? this.calcDefense(p) : null;
    const here = p.room?.();
    const site = !c.established && here ? this.canEstablishHere(p, here) : null;
    const ps = p.partner || {};
    return {
      established: !!c.established, unlocked: !!c.established, openLevel: CAVE_OPEN_LEVEL, level: levelOf(w, p),
      canOpenHere: !!site?.ok, siteReason: site && !site.ok ? site.reason : '',
      name: c.name, tier: c.tier, tierName: c.established ? info.name : '', roomCount: c.established ? info.roomCount : 0,
      nextTier: c.established && c.tier < 3 ? { name: CAVE_TIERS[c.tier + 1].name, minLevel: CAVE_TIERS[c.tier + 1].minLevel, cost: CAVE_TIERS[c.tier + 1].cost } : null,
      anchorName: anchor?.name || '', attachDir: c.attachDir, attachDirName: DIR_NAMES[c.attachDir] || c.attachDir || '',
      inCave: this.inOwnCave(p),
      detectLevel: def?.detectLevel || 0, wardLevel: c.wardLevel, arrayLevel: c.arrayLevel, wardPower: def?.wardPower || 0, arrayPower: def?.arrayPower || 0,
      fortifyCost: { ward: 1500 * c.wardLevel, array: 1500 * c.arrayLevel },
      auraBonus: c.established ? info.auraBonus : 0, tribulationReduce: c.established ? info.tribulationReduce : 0,
      rooms: c.established ? this.roomDefs(c.tier).map((d) => ({ key: d.key, name: d.name })) : [],
      guards: c.guards.map((g) => ({
        id: g.id, kind: g.kind, name: g.name, title: g.title, roomKey: g.roomKey, level: g.level,
        alive: [...w.livings].some((l) => l.caveGuardOwner === p.id && l.caveGuardId === g.id && l.env),
      })),
      benchPartners: (ps.bench || []).map((id) => ({ id, name: ps.roster?.[id]?.name || id })),
      deployedPuppets: (p.fanren?.slots || []).map((s, i) => (s && s.kind !== 'avatar' && s.unit !== 'quhun' ? { slot: i + 1, name: s.name || s.unit } : null)).filter(Boolean),
      vault: { items: c.storehouse.items.map((x) => x.name), gold: c.storehouse.gold },
      whitelist: [...c.whitelist], stats: { ...c.stats },
    };
  },

  minute() {
    const w = this.world;
    this._minTicks = (this._minTicks || 0) + 1;
    if (this._canonInstalled && this._minTicks % CANON_ROTATE_MIN === 0) this.rotateCanonPresence();
    if (this._minTicks % GUARD_RESPAWN_MIN === 0) {
      for (const st of this.canonStates.values()) if (!this.canonGuardAlive(st)) this.spawnCanonGuard(st);
      for (const p of w.players.values()) if (p.cave?.established) this.syncPlayerGuards(p);
    }
  },
};
