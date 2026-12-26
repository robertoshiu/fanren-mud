// v131 UAT 世界層：三界步行互通、傳送陣顯性標記（teleport flag）、安全落腳房、主動攻擊敵人（aggressive）分層配置與危險預警支援。
// 設計原則（UAT-05～UAT-18）：
// 1) 人界陸路 10 區（除三海區外）以雙向 room.exits 串成單一連通元件；跨海／跨界仍走 room.portals。
// 2) 三界所有含 room.portals 的房間一律加 teleport flag；墜魔谷／無邊海傳送落腳房補 safe flag。
// 3) 主動怪只配置在野外非安全房（排除 safe 房、傳送落腳房、城鎮坊市、師門駐地、開局初始房），每區取約 34%（至少 1 隻、不超過全區野生怪 40% 為原則）。
// 4) 所有規則冪等；partial install 時可重複呼叫，已標記的 aggressive 不重複處理。
import { RENJIE_ZONE_META } from './renjie-sects.js';
import { LINGJIE_BLOCKS } from './lingjie-sects.js';
import { XIANJIE_REGIONS } from './xianjie-sects.js';

// 人界陸路相鄰板塊（雙向 exits）＋靈界地淵一層哨塔往深層（UAT-15）。
export const RENJIE_LAND_LINKS = Object.freeze([
  { a: 'w-renjie-jingzhou/yue-country-fort', dir: 'east', b: 'w-renjie-yueguo/huangfeng-outer-road', back: 'west' },
  { a: 'w-renjie-yueguo/fujia-grain-road', dir: 'south', b: 'w-renjie-tiannan/gujian-elder-peak', back: 'north' },
  { a: 'w-renjie-tiannan/yunmeng-isle', dir: 'north', b: 'w-renjie-modao/modao-alliance-altar', back: 'south' },
  { a: 'w-renjie-tiannan/jiu-guo-post', dir: 'east', b: 'w-renjie-zhengdao/zhengmo-border-pass', back: 'west' },
  { a: 'w-renjie-tiannan/luoyun-bailing-peak', dir: 'east', b: 'w-renjie-zhuimo/zhuimo-valley-gate', back: 'west' },
  { a: 'w-renjie-zhengdao/mulan-frontline-camp', dir: 'west', b: 'w-renjie-mulan/songyu-scout-post', back: 'east' },
  { a: 'w-renjie-modao/modao-dark-market', dir: 'north', b: 'w-renjie-kunwu/kunwu-entrance', back: 'south' },
  { a: 'w-renjie-kunwu/kunwu-spirit-garden', dir: 'east', b: 'w-renjie-dajin/dajin-south-border', back: 'west' },
  { a: 'w-renjie-dajin/dajin-sea-dock', dir: 'north', b: 'w-renjie-beiji/xiaoji-palace-gate', back: 'south' },
]);

export const UAT_EXTRA_LINKS = Object.freeze([
  { a: 'w-lingjie-diyuan/diyuan-guard-outpost', dir: 'down', b: 'w-lingjie-diyuan/diyuan-green-vine-cave', back: 'up' },
]);

// 人界三海區（跨海，只走傳送陣）；其餘 10 區以 exits 形成單一連通元件（UAT-17 ②）。
export const RENJIE_SEA_ZONES = Object.freeze(['w-renjie-wubianhai', 'w-renjie-neixinghai', 'w-renjie-waixinghai']);
export const RENJIE_LAND_ZONES = Object.freeze(
  RENJIE_ZONE_META.map((z) => z.zone).filter((z) => !RENJIE_SEA_ZONES.includes(z)),
);

// 墜魔谷與無邊海入口落腳房補 safe（UAT-12／UAT-13）。
export const UAT_SAFE_ROOMS = Object.freeze([
  'w-renjie-zhuimo/zhuimo-valley-gate',
  'w-renjie-wubianhai/wubian-mist-channel',
  'w-renjie-wubianhai/wubian-ferry-dock',
  'w-renjie-wubianhai/wubian-storm-eye-array',
]);

// 三界開局初始房（禁止主動怪）。
export const UAT_START_ROOMS = Object.freeze([
  'w-renjie-jingzhou/qixuan-outer-court',
  'w-lingjie-mortal/border-town',
  'w-lingjie-tianyuan/feisheng-platform',
  'w-xianjie-linghuan/luopo-valley',
]);

// 各板塊建議等級（解析 meta levels 字串「Lxxx–Lyyy」）。
export const UAT_ZONE_META = Object.freeze(Object.fromEntries(
  [
    ...RENJIE_ZONE_META.map((z) => ({ zone: z.zone, name: z.name, levels: z.levels })),
    ...LINGJIE_BLOCKS.map((z) => ({ zone: z.zone, name: z.name, levels: z.levels })),
    ...XIANJIE_REGIONS.map((z) => ({ zone: z.zone, name: z.name, levels: z.levels })),
  ].map((z) => {
    const nums = String(z.levels || '').match(/\d+/g) || [];
    const min = Number(nums[0]) || 0;
    const max = Number(nums[1] ?? nums[0]) || min;
    return [z.zone, Object.freeze({ ...z, min, max })];
  }),
));

const REALM_PREFIXES = ['w-renjie-', 'w-lingjie-', 'w-xianjie-'];
const isSanjieZone = (zid) => REALM_PREFIXES.some((p) => String(zid || '').startsWith(p));

// 主動怪命名白名單（妖獸魔傀鬼煞等野外敵對生靈）／黑名單（人物、師長、引路人、仙官、守衛等）。
const AGG_NAME_OK = /妖|魔|獸|兽|鬼|屍|尸|傀|儡|煞|怪|毒蟾|冰蛛|魔蚯|水妖|夜叉|遊魂|怨|噬魂|骨妖|魂衛|劫修|海匪|伏兵|打手|竊修|扒手|山魈|冰蟒|雪傀|雪狼|冰蠍|蛟|金蟾|晶獸|靈獸|海獸|荒獸|星獸|虛空獸|砂獸|幽冥|陰魂|陰兵|灰修|血煞|血妖|魔蠍|血蝠|血鱷|血霧獸|火靈|金火靈|陣傀|試劍傀|護法傀儡|妖鷹|毒蠍|花妖|陰傀|火傀|樹妖|古魔傀|木靈|金靈|土靈|水靈|妖靈|妖禽|風狼|傀儡|殘傀|妖獸|冰靈|石蟲|石蜥|靈狼|靈豹|藥靈|霜蚣|雪原狼|狼王|霜魅|雪猿|殘靈|陰蝠|靈鼠|山雀|野犬|妖狐|青毛狼|獼猴|惡犬|妖蝠|石傀|小妖|妖兵|魔將|冰狼|霜禽|雪蠍|靈虎|靈龜|靈蝶|靈雀|金猊|冰獸|雷獸|骨傀|煞傀|傀兵|魔衛|陰獸|血蟒|靈影|魂影|古傀|石衛|風衛|霜狼|蟒|魔影|魔僕|魔犬|魔狼|魔虎|魔豹|魔犀|妖熊|妖牛|妖蟒|妖蟻|妖蜂|妖蛛|妖蛇|妖犬|妖虎|妖豹|妖狼|妖鱷|吸血|遊屍|煉屍|鐵屍|血傀|冰傀|火傀|雷傀|風傀|毒傀|沙傀|土傀|木傀|水傀|金傀|雷鳥|冰鳥|火鳥|雪禽|冰禽|火禽|靈禽|妖禽|毒禽|猛禽|靈鶴|妖鶴|魔鶴|妖蛟|冰蛟|火蛟|血蛟|金蛟|雷蛟|毒蛟|魔蛟|冰蟾|火蟾|血蟾|毒蟾|妖蟾|靈蟾|雪蟾|雷蟾|風蟾|岩蟾|沙蟾/;
const AGG_NAME_SKIP = /仙子|老祖|族長|藥童|引路|說書|艄公|老者|執事|教習|侍衛|管事|掌櫃|商人|村民|道童|女修|老僧|祖師|道長|夫人|小姐|公子|姑娘|守園人|守湖人|領航員|獵修|匠師|香客|茶客|獄卒|神將|仙官|道兵|宗師|真人|上人|神師|親衛|法士|老兵|守衛|仙衛|弟子|散修|修士|聖女|掌門|門主|宗主|船夫|渡夫|渡者|擺渡|走失|幼獸|幼獅|接引|使者|統領|散仙|貨郎|小販|拍賣師|客棧|主播|祭司|侍從|管家|老農|藥農|漁夫|農夫|書生|書吏|老婦|婆婆|少年|少女|孩童|童子|侍女|婢女|僕役|僕人|掌事|長老|師尊|師傅|先生|夫人|娘娘|公主|王爺|將軍|元帥|城主|皇帝|皇子|公主|妃|后$|祖師/;

const ADD_FLAG = (obj, flag) => {
  if (!obj) return false;
  if (obj.flags instanceof Set) {
    if (obj.flags.has(flag)) return false;
    obj.flags.add(flag);
    return true;
  }
  if (Array.isArray(obj.flags)) {
    if (obj.flags.includes(flag)) return false;
    obj.flags.push(flag);
    return true;
  }
  obj.flags = [flag];
  return true;
};

function applyLinks(w) {
  let added = 0;
  for (const l of [...RENJIE_LAND_LINKS, ...UAT_EXTRA_LINKS]) {
    const a = w.room(l.a);
    const b = w.room(l.b);
    if (!a || !b) continue;
    // v134 已把這條路改成跨區傳送：建立角色時會重跑本層，不可再補回步行出口
    if ((a.portals || []).some((p) => p.to === b.id)) continue;
    if (!a.exits[l.dir]) { a.exits[l.dir] = b.id; added++; }
    if (!b.exits[l.back]) { b.exits[l.back] = a.id; added++; }
  }
  return added;
}

function applySafeAndPortalFlags(w) {
  let portalFlags = 0;
  let safeFlags = 0;
  for (const room of w.rooms.values()) {
    if (!isSanjieZone(room.zone)) continue;
    if ((room.portals || []).length && ADD_FLAG(room, 'teleport')) portalFlags++;
  }
  for (const id of UAT_SAFE_ROOMS) {
    const room = w.room(id);
    if (room && ADD_FLAG(room, 'safe')) safeFlags++;
  }
  // 保險：三界每個板塊至少一間 safe 房（既有內容已覆蓋 41 區，此處補齊任何缺漏）。
  for (const [zid, zone] of w.zones) {
    if (!isSanjieZone(zid)) continue;
    if (zone.rooms.some((r) => r.flags?.has?.('safe'))) continue;
    const pick = zone.rooms.find((r) => !(r.portals || []).length) || zone.rooms[0];
    if (pick && ADD_FLAG(pick, 'safe')) safeFlags++;
  }
  return { portalFlags, safeFlags };
}

const roomHas = (room, flag) => !!(room?.flags?.has?.(flag) || (Array.isArray(room?.flags) && room.flags.includes(flag)));

const RIGHTEOUS_SECT_ROOM_RE = /黃楓|掩月|靈獸|落雲|古劍|百巧|太真|太一|天道盟|天星宮|天星聖山|小極宮|七玄門|天淵|青元|聖島|燭龍|蒼流|九元|天庭.*(?:core|核心|殿|門|台|宮)/i;
const PORTAL_ROOM_RE = /portal|傳送陣|傳送坪|傳送點|傳送廣場/i;
const EXPLICIT_WILD_EXCEPTIONS = new Set([
  'w-lingjie-mortal/spirit-beast-woods',
  'w-lingjie-dajin-sects/spirit-beast-deep',
  'w-xianjie-tianting/tianting-final-battlefield',
]);
const EXPLICIT_SAFE_SECT_ROOMS = new Set([
  'w-renjie-yueguo/yanyue-moon-pavilion',
  'w-renjie-yueguo/lingshou-beast-gate',
  'w-renjie-tiannan/luoyun-bailing-peak',
  'w-renjie-zhengdao/taiyi-gate',
  'w-renjie-dajin/dajin-sword-hall',
  'w-renjie-dajin/dajin-zhenguo-tower',
  'w-renjie-neixinghai/tianxing-holy-mountain',
  'w-renjie-mulan/tianzhong-secret-chamber',
  'w-renjie-waixinghai/jiyin-prison-chamber',
  'w-renjie-dajin/yinluo-corpse-chamber',
  'w-renjie-dajin/tianmo-demon-domain',
  'w-xianjie-lunhui/cross-tianting-raid-portal',
]);

export function roomHasMaster(w, room) {
  if (!room) return false;
  for (const sp of room.spawns || []) {
    if (sp.kind !== 'npc') continue;
    if (w?.protos?.get?.(sp.id)?.master) return true;
  }
  if (typeof room.livings === 'function') {
    for (const l of room.livings()) if (l?.master) return true;
  }
  return false;
}

export function isForbiddenAggroRoom(w, room, portalRooms = null) {
  if (!room) return true;
  if (roomHas(room, 'safe') || roomHas(room, 'city') || roomHas(room, 'shop') || roomHas(room, 'inn') || roomHas(room, 'sect-hall')) return true;
  if (portalRooms ? portalRooms.has(room.id) : (room.portals || []).length > 0) return true;
  if ((room.portals || []).length > 0 || PORTAL_ROOM_RE.test(`${room.id || ''} ${room.name || ''}`)) return true;
  if (UAT_START_ROOMS.includes(room.id)) return true;
  if (EXPLICIT_SAFE_SECT_ROOMS.has(room.id)) return true;
  if (roomHasMaster(w, room)) return true;
  if (!EXPLICIT_WILD_EXCEPTIONS.has(room.id) && RIGHTEOUS_SECT_ROOM_RE.test(room.name || '')) return true;
  return false;
}

function wildRoom(w, room, portalRooms) {
  return !isForbiddenAggroRoom(w, room, portalRooms);
}

const REMOVE_FLAG = (obj, flag) => {
  if (!obj) return false;
  if (obj.flags instanceof Set) return obj.flags.delete(flag);
  if (Array.isArray(obj.flags)) {
    const i = obj.flags.indexOf(flag);
    if (i >= 0) { obj.flags.splice(i, 1); return true; }
  }
  return false;
};

// 全三界硬規則：清除所有位於 safe／師尊房／正道宗門房／傳送陣房之 NPC 原型與實體的 aggressive flag。
export function purgeForbiddenAggressive(w) {
  const purged = [];
  if (!w?.rooms || !w?.protos) return purged;
  const badProtoIds = new Set();
  for (const room of w.rooms.values()) {
    if (!isSanjieZone(room.zone)) continue;
    if (!isForbiddenAggroRoom(w, room)) continue;
    for (const sp of room.spawns || []) {
      if (sp.kind !== 'npc') continue;
      const p = w.protos.get(sp.id);
      if (p && (p.flags || []).includes('aggressive')) {
        REMOVE_FLAG(p, 'aggressive');
        delete p._uatAggressive;
        badProtoIds.add(p.id);
        purged.push({ room: room.id, id: p.id, name: p.name, level: p.level });
      }
    }
    if (typeof room.livings === 'function') {
      for (const l of room.livings()) {
        if (l?.flags?.has?.('aggressive')) {
          REMOVE_FLAG(l, 'aggressive');
        }
      }
    }
  }
  if (badProtoIds.size) {
    for (const l of w.livings || []) {
      if (badProtoIds.has(l.protoId)) REMOVE_FLAG(l, 'aggressive');
    }
  }
  if (w.d?.service) {
    w.d.service._danger = null;
    w.d.service._uatAggroZones = null;
  }
  return purged;
}

// 主動怪分層配置：只標記「所有生怪房皆為野外房」的原型，避免同一怪在 safe／師尊／宗門／傳送房出生。
export function markSanjieAggressive(w) {
  const marked = [];
  const spawnRooms = new Map();
  for (const room of w.rooms.values()) {
    for (const sp of room.spawns || []) {
      if (sp.kind !== 'npc') continue;
      if (!spawnRooms.has(sp.id)) spawnRooms.set(sp.id, []);
      spawnRooms.get(sp.id).push(room);
    }
  }
  for (const [zid, zone] of w.zones) {
    if (!isSanjieZone(zid)) continue;
    const portalRooms = new Set(zone.rooms.filter((r) => (r.portals || []).length).map((r) => r.id));
    const eligible = [];
    const seen = new Set();
    for (const room of zone.rooms) {
      if (!wildRoom(w, room, portalRooms)) continue;
      for (const sp of room.spawns || []) {
        if (sp.kind !== 'npc' || seen.has(sp.id)) continue;
        const p = w.protos.get(sp.id);
        if (!p || p.kind !== 'npc' || p.sim || p.master || p.shop) continue;
        const f = p.flags || [];
        if (!p.level || p.level < 1) continue;
        if (f.includes('guard') || f.includes('boss') || f.includes('main') || f.includes('elite')) continue;
        if (f.includes('nokill') || f.includes('unique') || f.includes('singular') || f.includes('renjie-woman')) continue;
        if (f.includes('passive')) continue; // 指定不主動攻擊（原首領改為一般妖獸者，不參與分配以免洗掉別人的名額）
        if (w.d.combat?.isProtected?.(p)) continue;
        if (AGG_NAME_SKIP.test(p.name || '')) continue;
        if (!AGG_NAME_OK.test(p.name || '') && !(f.includes('animal') || f.includes('mob'))) continue;
        // 該原型全部生怪房都必須是野外房（含跨 zone 生怪）。
        const rooms = spawnRooms.get(sp.id) || [];
        if (!rooms.length || rooms.some((r) => !wildRoom(w, r, new Set(rooms.filter((x) => (x.portals || []).length).map((x) => x.id))))) continue;
        seen.add(sp.id);
        eligible.push(p);
      }
    }
    if (!eligible.length) continue;
    eligible.sort((a, b) => (b.level || 0) - (a.level || 0) || String(a.id).localeCompare(String(b.id)));
    const total = eligible.length;
    const want = total <= 2 ? 1 : Math.max(1, Math.min(total, Math.round(total * 0.34)));
    for (let k = 0; k < want; k++) {
      const idx = Math.floor((k * total) / want);
      const proto = eligible[idx];
      if (ADD_FLAG(proto, 'aggressive')) {
        proto._uatAggressive = true;
        marked.push({ zone: zid, id: proto.id, name: proto.name, level: proto.level });
      }
    }
  }
  // 已由 resetZone 生成的既有實體同步補上 aggressive（否則本輪進房不會觸發伏擊）。
  if (marked.length) {
    const ids = new Set(marked.map((m) => m.id));
    for (const l of w.livings || []) {
      if (!ids.has(l.protoId)) continue;
      if (!(l.flags?.has?.('aggressive') || l.flags?.includes?.('aggressive'))) {
        ADD_FLAG(l, 'aggressive');
      }
    }
  }
  if (w.d.service) {
    w.d.service._danger = null;
    w.d.service._uatAggroZones = null;
  }
  return marked;
}

export const EXTRA_TEMPER_ROOMS = Object.freeze([
  // 人界 4 座淬體聖地（跨 L1–L986）
  'w-renjie-jingzhou/shenshou-garden',
  'w-renjie-zhengdao/huanglong-spirit-valley',
  'w-renjie-dajin/dajin-zhenguo-tower',
  'w-renjie-beiji/xiaoji-jade-spring',
  // 仙界 3 座高階淬體聖地（L2027–L4500）
  'w-xianjie-beihan/cangliu-coldmarrow-hall',
  'w-xianjie-manhuang/wanling-blood-pool',
  'w-xianjie-huijie/xisha-source-spring',
]);

function applyTemperFlags(w) {
  let n = 0;
  for (const id of EXTRA_TEMPER_ROOMS) {
    const room = w.room(id);
    if (room && ADD_FLAG(room, 'temper')) n++;
  }
  return n;
}

const applied = new WeakSet();
export function applySanjieUat(w) {
  if (!w?.rooms || !w?.protos) return { links: 0, portalFlags: 0, safeFlags: 0, temperFlags: 0, purged: [], marked: [] };
  const links = applyLinks(w);
  const { portalFlags, safeFlags } = applySafeAndPortalFlags(w);
  const temperFlags = applyTemperFlags(w);
  const purged = purgeForbiddenAggressive(w);
  const marked = markSanjieAggressive(w);
  w.sanjieUat ||= {};
  w.sanjieUat = {
    ...w.sanjieUat,
    applied: true,
    links: (w.sanjieUat.links || 0) + links,
    portalFlags: (w.sanjieUat.portalFlags || 0) + portalFlags,
    safeFlags: (w.sanjieUat.safeFlags || 0) + safeFlags,
    temperFlags: (w.sanjieUat.temperFlags || 0) + temperFlags,
    purged: purged.length ? [...(w.sanjieUat.purged || []), ...purged] : (w.sanjieUat.purged || []),
    aggressive: marked.length ? [...(w.sanjieUat.aggressive || []), ...marked] : (w.sanjieUat.aggressive || []),
  };
  applied.add(w);
  return { links, portalFlags, safeFlags, temperFlags, purged, marked };
}

// 動態掛載鉤子：install／installRenjie／installXianjie 後自動套用 UAT 世界層（純世界與共享世界皆生效）。
export function attachUatHooks(world) {
  const L = world?.d?.lingjie;
  if (!L || L._uatHooked) return false;
  L._uatHooked = true;
  for (const name of ['install', 'installRenjie', 'installXianjie']) {
    const orig = L[name];
    if (typeof orig !== 'function') continue;
    const flag = name === 'install' ? 'lingjieInstalled' : name === 'installRenjie' ? 'renjieInstalled' : 'xianjieInstalled';
    L[name] = function uatHook(...args) {
      const wasInstalled = !!world[flag];
      const r = orig.apply(this, args);
      if (wasInstalled || !world[flag]) return r;
      applySanjieUat(world);
      return r;
    };
  }
  return true;
}

// 供 service／move 使用的板塊建議等級與主動怪區資訊。
export function zoneMetaOf(zoneId) {
  return UAT_ZONE_META[zoneId] || null;
}
export function zoneRecommendedMin(zoneId) {
  return UAT_ZONE_META[zoneId]?.min || 0;
}

export default applySanjieUat;
