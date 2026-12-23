// 三界關卡與來源（規格書階段二）：
// G-01 破境丹的坊市與首領來源；S-04 靈草分級與採藥點；S-06 傳送／飛昇房的出口；G-07 章節道具。
// 需在三界掛載（含 v134／v138 擴房、v141 上架）後呼叫一次。
import { setStock } from './sanjie-v141-shops.js';

// 破境丹坊市（人界；靈界沿用 lingjie-breakthrough 的掌櫃）。
const PILL_MARKETS = Object.freeze({
  'w-renjie-jingzhou/wanbao-steward': ['common/xiling-dan', 'common/anshen-dan'],
  'w-lingjie-tianyuan/auction-master': ['common/xiling-dan', 'common/anshen-dan'],
  'w-lingjie-mortal/border-innkeeper': ['common/anshen-dan'],
  'w-xianjie-linghuan/linghuan-herb-steward': ['common/anshen-dan'],
  'w-renjie-yueguo/yueguo-market-steward': ['common/zhuji-dan'],
  'w-renjie-neixinghai/tianxing-market-steward': ['common/jindan-pill', 'common/yuanying-dan'],
  'w-renjie-zhengdao/tiannan-market-steward': ['common/yuanying-dan'],
  'w-renjie-tiannan/yunmeng-market-steward': ['common/yuanying-dan'],
  'w-renjie-waixinghai/waixing-auction-steward': ['common/yuanying-dan'],
  'w-renjie-dajin/dajin-market-steward': ['common/huashen-dan'],
});

// 人界首領掉落：[最低, 最高, 丹, 機率]
export const RENJIE_PILL_BOSS_DROPS = Object.freeze([
  [150, 229, 'common/zhuji-dan', 0.15],
  [350, 458, 'common/jindan-pill', 0.12],
  [560, 665, 'common/yuanying-dan', 0.10],
  [850, 986, 'common/huashen-dan', 0.08],
]);

const misc = (id, name, desc, extra = {}) => ({
  id, kind: 'item', zone: id.split('/')[0], name, ids: [name, id.split('/')[1]], unit: '件', type: 'misc', value: 100, weight: 1, desc, ...extra,
});

// G-07 章節道具（劇情紀念物，不可販售牟利）。
export const STORY_KEY_ITEMS = Object.freeze([
  misc('renjie/qingzhu-sword-embryo', '青竹蜂雲劍胚', '以百年青竹凝煉的飛劍胚子，尚未開鋒；是日後青竹蜂雲劍的雛形。', { unit: '柄' }),
  misc('renjie/xutian-ding-shard', '虛天鼎殘片', '虛天殿中帶出的古鼎殘片，摸上去仍有餘溫。', { unit: '片' }),
  // G-12 重塑靈根、G-10 解除神魂受創的丹藥（販售見 PILL_MARKETS）。
  { id: 'common/xiling-dan', kind: 'item', zone: 'common', name: '洗靈丹', ids: ['洗靈丹', 'xiling-dan'], unit: '顆', type: 'misc', value: 60000, weight: 1, desc: '洗髓伐脈的珍稀丹藥，可重塑靈根一次（linggen reroll）。' },
  { id: 'common/anshen-dan', kind: 'item', zone: 'common', name: '安魂丹', ids: ['安魂丹', 'anshen-dan'], unit: '顆', type: 'pill', value: 800, weight: 1, pill: { effect: 'soul', amount: 0 }, desc: '安定神魂的丹藥，服下即解除神魂受創。' },
  misc('renjie/guiling-blood-token', '鬼靈門血祭令', '鬼靈門死士身上的黑鐵令牌，刻著血祭紋路，是追查魔道的憑證。', { unit: '枚' }),
]);

// 靈草年份：id（或舊 id 的本地名）→ 年份。10 年＝未催熟。
export const HERB_YEARS = Object.freeze({ lingcao: 10, 'lingcao-100': 100, 'lingcao-1000': 1000, 'lingcao-10000': 10000, 'lingjie-lingcao': 100 });
export function herbYears(itemOrId) {
  const direct = Number(itemOrId?.herb?.years);
  if (direct) return direct;
  const id = typeof itemOrId === 'string' ? itemOrId : itemOrId?.protoId || itemOrId?.id;
  return HERB_YEARS[String(id || '').split('/').pop()] || 0;
}

const HERB_ROOM_RE = /藥園|藥田|藥谷|藥圃|靈田|藥山/;
const EXTRA_HERB_ROOMS = Object.freeze(['w-xianjie-linghuan/qinghu-moon-forest']);

// S-06：同位面傳送（雙向），[房, 目的地]
const PORTAL_PAIRS = Object.freeze([
  ['w-renjie-zhengdao/tiannan-teleport-array', 'w-renjie-neixinghai/tianxing-city-gate'],
  ['w-lingjie-guanghan/guanghan-teleport-hall', 'w-lingjie-tianyuan/tianyuan-teleport-hall'],
  ['w-lingjie-mojie/mojie-ancient-portal-hall', 'w-lingjie-tianyuan/tianyuan-teleport-hall'],
  ['w-lingjie-mojie/majie-ascension-platform', 'w-lingjie-mojie/feisheng-immortal-dais'],
  ['w-lingjie-tianyuan/tianyuan-yeying-garden', 'w-lingjie-tianyuan/feisheng-platform'],
  ['w-xianjie-heishan/heishan-ancient-portal', 'w-xianjie-zhongtu/zhongtu-teleport-city'],
  ['w-xianjie-heitu/ancient-portal-ruins', 'w-xianjie-beihan/beihan-plaza'],
  ['w-xianjie-heitu/heitu-teleport-plaza', 'w-xianjie-zhongtu/zhongtu-teleport-city'],
  ['w-xianjie-lunhui/cross-tianting-raid-portal', 'w-xianjie-tianting/lingxiao-step-1'],
]);

// S-06：跨位面節點（條件由 lingjie.travelPlane 判定）。
const PLANE_GATES = Object.freeze({
  'w-renjie-kunwu/ascension-rift': ['lingjie'],
  'w-renjie-kunwu/space-node-storm-eye': ['lingjie', 'xianjie'],
  'w-lingjie-tianyuan/feisheng-platform': ['renjie'],
  'w-lingjie-mojie/feisheng-immortal-dais': ['xianjie'],
  'w-xianjie-beiming/beiming-lingjie-node': ['lingjie'],
  'w-xianjie-beiming/beiming-renjie-node': ['renjie'],
});
export const PLANE_LABELS = Object.freeze({ renjie: '人界', lingjie: '靈界', xianjie: '仙界' });

// 出口放在 room.gates：傳送指令與房間按鈕可用，但不改傳送陣資料（地圖與跨板塊尋路維持原樣）。
function addGate(room, gate) {
  room.gates ||= [];
  if (!room.gates.some((g) => (gate.plane ? g.plane === gate.plane : g.to === gate.to))) room.gates.push(gate);
}

export function applySanjieGates(w) {
  if (!w?.rooms || w._gatesApplied) return { skipped: true };
  w._gatesApplied = true;
  const stats = { markets: 0, drops: 0, portals: 0, herbs: 0 };

  for (const it of STORY_KEY_ITEMS) if (!w.protos.has(it.id)) w.protos.set(it.id, { ...it });
  const lingcao = w.protos.get('w-lingjie-tianyuan/lingjie-lingcao');
  if (lingcao) lingcao.herb = { years: 100 };

  for (const [keeper, pills] of Object.entries(PILL_MARKETS)) {
    const proto = w.protos.get(keeper);
    if (!proto?.shop) continue;
    const have = new Set(proto.shop.sells.map((ref) => w.resolveId(proto.zone, ref)));
    const add = pills.filter((id) => w.protos.has(id) && !have.has(id));
    if (add.length) { setStock(w, proto, [...proto.shop.sells, ...add]); stats.markets++; }
  }

  for (const proto of w.protos.values()) {
    if (proto.kind !== 'npc' || !String(proto.id).startsWith('w-renjie-') || !(proto.flags || []).includes('boss')) continue;
    for (const [lo, hi, item, chance] of RENJIE_PILL_BOSS_DROPS) {
      if (proto.level < lo || proto.level > hi || !w.protos.has(item)) continue;
      if ((proto.drops || []).some((d) => (d?.item || d) === item)) continue;
      proto.drops = [...(proto.drops || []), { item, chance }];
      for (const l of w.livings) if (l.protoId === proto.id) l.drops = proto.drops;
      stats.drops++;
    }
  }

  for (const [a, b] of PORTAL_PAIRS) {
    const ra = w.room(a);
    const rb = w.room(b);
    if (!ra || !rb) throw new Error(`三界傳送：房間不存在 ${!ra ? a : b}`);
    addGate(ra, { to: rb.id, label: `傳送至${rb.name}` });
    addGate(rb, { to: ra.id, label: `傳送至${ra.name}` });
    stats.portals++;
  }
  for (const [id, planes] of Object.entries(PLANE_GATES)) {
    const room = w.room(id);
    if (!room) throw new Error(`三界傳送：房間不存在 ${id}`);
    for (const plane of planes) addGate(room, { plane, label: `${PLANE_LABELS[plane]}接引` });
  }

  // 第二章墨蛟搬回「血色禁地墨蛟石殿」。
  const crypt = w.room('w-renjie-yueguo/heisha-crypt');
  const lair = w.room('w-renjie-yueguo/xuese-mojiao-chamber');
  const mojiao = 'w-renjie-yueguo/xuese-mojiao';
  if (crypt && lair && crypt.spawns.some((s) => s.id === mojiao)) {
    const spawn = crypt.spawns.find((s) => s.id === mojiao);
    crypt.spawns = crypt.spawns.filter((s) => s !== spawn);
    lair.spawns.push(spawn);
    for (const l of [...crypt.livings()]) {
      if (l.protoId !== mojiao) continue;
      l.moveTo(lair);
      l.home = lair.id;
    }
  }

  for (const room of w.rooms.values()) {
    if (!HERB_ROOM_RE.test(room.name || '') && !EXTRA_HERB_ROOMS.includes(room.id)) continue;
    room.flags?.add?.('herbs');
    stats.herbs++;
  }
  return stats;
}

export default applySanjieGates;
