// v141 三界兵甲上架：讓每個位面的坊市都買得到對應境界的 6 系武器與 5 部位防具（含護手）。
// 只改商店貨架與新增掌櫃（不新增房間、不改裝備原型）。需在三界掛載、裝備原型就緒後呼叫一次。
import { MORTAL_T0_GEAR_LIST, SANJIE_GEAR_TIER_BY_KEY, SANJIE_WEAPON_SKILLS, installGearItems } from './sanjie-gear.js';

const rj = (...tiers) => tiers.flatMap((n) => SANJIE_GEAR_TIER_BY_KEY[`rj-t${n}`].itemIds);
const xian = (n) => SANJIE_GEAR_TIER_BY_KEY[`x${n}`].itemIds;
const LJ_PARTS = Object.freeze([...SANJIE_WEAPON_SKILLS, 'robe', 'crown', 'boots', 'gauntlets', 'belt']);
const lj = (...bands) => bands.flatMap((b) => LJ_PARTS.map((part) => `w-lingjie-gear/lj-gear-${b}-${part}`));
const MORTAL = Object.freeze([
  'common/knuckles', 'common/iron-blade', 'common/wand', 'common/steel-sword', 'common/robe',
  ...MORTAL_T0_GEAR_LIST.map((g) => g.id),
]);

// 新掌櫃：放在原本沒有商店的既有房間。moveFrom＝接手該房時移走原本共用的掌櫃分身；keep＝沿用其貨架。
export const V141_KEEPERS = Object.freeze([
  { id: 'w-renjie-jingzhou/jiayuan-smith', room: 'w-renjie-jingzhou/jiayuan-south-street', name: '百兵鍛造坊掌櫃', level: 40,
    desc: '嘉元城南街的老鐵匠兼掌櫃，爐火終日不熄；凡鐵兵刃、布衣草履到練氣初階的法器，架上樣樣齊全。',
    ask: { 兵器: '凡人入門的兵甲與練氣初階法器都在架上，list 看貨、buy 購買。' } },
  { id: 'w-renjie-jingzhou/tainan-armorer', room: 'w-renjie-jingzhou/tainan-market', name: '太南兵甲閣掌櫃', level: 90,
    desc: '太南小會坊市兵甲閣的掌櫃，專收散修煉器師的手藝，青鋒鐵劍、靈蠶軟鞭與清風布靴一字排開。',
    ask: { 兵器: '練氣期的六系法器與四部位護具，本閣全套備齊。' } },
  { id: 'w-renjie-yueguo/qipai-armorer', room: 'w-renjie-yueguo/tainan-plaza', name: '七派兵甲堂掌櫃', level: 320,
    desc: '越國七派合辦的兵甲堂在黃楓谷山門南面的交易外坪設櫃，供各派弟子置辦練氣到築基的法器護具。',
    ask: { 兵器: '七派弟子與散修一視同仁：練氣、築基兩階的兵甲都能在此置辦。' } },
  { id: 'w-lingjie-tianyuan/baizao-armory-keeper', room: 'w-lingjie-tianyuan/baizao-outer-yard', name: '百造兵甲閣掌櫃', level: 1090,
    moveFrom: 'w-lingjie-tianyuan/baizao-forge-master', keep: true,
    desc: '百造山外坊兵甲閣的掌櫃，替爐匠師經手成器：化神、煉虛兩階的法器護具與傀儡靈材皆可議價。',
    ask: { 兵器: '化神、煉虛的兵甲在此；要找爐匠師本人，往百造傀儡爐去。' } },
  { id: 'w-lingjie-dajin-sects/yuantian-market-keeper', room: 'w-lingjie-dajin-sects/yuantian-pavilion', name: '淵天閣坊市執事', level: 700,
    desc: '淵天閣內打理宗門坊市的執事，替大晉諸宗弟子備下元嬰到煉虛的制式兵甲。',
    ask: { 兵器: '元嬰、化神、煉虛三階兵甲，各宗弟子皆可憑靈石換取。' } },
  { id: 'w-lingjie-diyuan/ghost-market-peddler', room: 'w-lingjie-diyuan/diyuan-ghost-market', name: '地淵妖市行商', level: 1400,
    desc: '裹著灰斗篷的行商在陰冥鬼市鋪開獸皮，兵甲來路不問，合體階的好貨卻一件不少。',
    ask: { 兵器: '合體期的法器護具，下淵之前先備齊。' } },
  { id: 'w-lingjie-minghe/kuling-market-keeper', room: 'w-lingjie-minghe/kuling-sea-market', name: '苦靈島海市掌櫃', level: 1700,
    moveFrom: 'w-lingjie-xuetian/xuetian-innkeeper', keep: true,
    desc: '苦靈島海市的掌櫃，船隊往來冥河兩岸，乾糧傷藥之外也經手大乘階兵甲。',
    ask: { 兵器: '渡冥河的行頭都在這裡，大乘階兵甲一應俱全。' } },
  { id: 'w-lingjie-guanghan/guanghan-relic-peddler', room: 'w-lingjie-guanghan/guanghan-teleport-hall', name: '廣寒遺跡行商', level: 1750,
    desc: '守在廣寒令傳送殿的行商，專做入界前最後一筆生意。',
    ask: { 兵器: '入廣寒界前，大乘階兵甲不妨先置辦一套。' } },
]);

// 追加上架（keeper → 物品 id）。
export const V141_RACKS = Object.freeze({
  // 人界
  'w-renjie-jingzhou/jiayuan-smith': [...MORTAL, 'renjie/qingzhu-staff', 'renjie/lingsi-whip'],
  'w-renjie-jingzhou/tainan-armorer': [...rj(1), 'renjie/qingzhu-staff', 'renjie/lingsi-whip'],
  'w-renjie-yueguo/yueguo-market-steward': [...rj(1, 2), 'renjie/qingzhu-staff', 'renjie/lingsi-whip'],
  'w-renjie-yueguo/qipai-armorer': [...rj(1, 2), 'renjie/qingzhu-staff', 'renjie/lingsi-whip'],
  'w-renjie-tiannan/yunmeng-market-steward': rj(2, 3),
  'w-renjie-zhengdao/tiannan-market-steward': rj(2, 3),
  'w-renjie-modao/modao-dark-market-steward': rj(2, 3),
  'w-renjie-zhuimo/zhuimo-ancient-trader': rj(2, 3),
  'w-renjie-mulan/mulan-border-trader': rj(4),
  'w-renjie-neixinghai/tianxing-market-steward': rj(3, 4),
  'w-renjie-waixinghai/waixing-auction-steward': rj(3, 4),
  'w-renjie-wubianhai/wubian-ferry-trader': rj(4, 5),
  'w-renjie-dajin/dajin-market-steward': rj(4, 5),
  'w-renjie-beiji/beiji-ice-trader': rj(4, 5),
  'w-renjie-kunwu/wubian-dock-merchant': rj(4, 5),
  // 靈界
  'w-lingjie-mortal/border-innkeeper': lj('lianqi', 'lianqi_zhuji', 'jiedan'),
  'w-lingjie-mortal/rogue-merchant': lj('lianqi', 'lianqi_zhuji', 'jiedan'),
  'w-lingjie-tianyuan/auction-master': lj('yuanying', 'huashen', 'lianxu'),
  'w-lingjie-tianyuan/baizao-armory-keeper': lj('huashen', 'lianxu'),
  'w-lingjie-dajin-sects/yuantian-market-keeper': lj('yuanying', 'huashen', 'lianxu'),
  'w-lingjie-fengyuan-clans/feiling-merchant': lj('lianxu', 'heti'),
  'w-lingjie-fengyuan-clans/yingzu-black-merchant': lj('lianxu', 'heti'),
  'w-lingjie-fengyuan-clans/myriad-auction-host': lj('lianxu', 'heti'),
  'w-lingjie-tianyuan/tianling-merchant': lj('lianxu', 'heti'),
  'w-lingjie-leiming/yu-dianzhu': lj('heti'),
  'w-lingjie-xuetian/tianyun-merchant': lj('heti'),
  'w-lingjie-lingzu/lingzu-merchant': lj('heti'),
  'w-lingjie-diyuan/ghost-market-peddler': lj('heti'),
  'w-lingjie-wilds/wilds-market-host': lj('daxing'),
  'w-lingjie-mojie/allied-supply-officer': lj('daxing'),
  'w-lingjie-minghe/kuling-market-keeper': lj('daxing'),
  'w-lingjie-guanghan/guanghan-relic-peddler': lj('daxing'),
  // 仙界
  'w-xianjie-linghuan/guyun-market-steward': xian(1),
  'w-xianjie-linghuan/v126-fushan-west-street': xian(1),
  'w-xianjie-heifeng/heifeng-reef-market-steward': xian(1),
  'w-xianjie-heifeng/heifengdao-auction-crier': xian(1),
  'w-xianjie-heifeng/heifengdao-smuggler': xian(1),
  'w-xianjie-heifeng/v126-wumeng-shore-shop': xian(1),
  'w-xianjie-heifeng/v126-heifengdao-treasure-house': xian(1),
  'w-xianjie-beihan/v126-bingpo-market': xian(2),
  'w-xianjie-beihan/shutian-auction-steward': xian(2),
  'w-xianjie-heishan/jukun-market-steward': xian(2),
  'w-xianjie-heishan/heishan-market-steward': xian(2),
  'w-xianjie-heishan/v126-jukun-yukun-tower': xian(2),
  'w-xianjie-minghan/minghan-outer-steward': xian(2),
  'w-xianjie-jinyuan/jinyuan-market-steward': xian(3),
  'w-xianjie-jinyuan/jinyuan-city-steward': xian(3),
  'w-xianjie-jinyuan/jinyuan-forge-smith': xian(3),
  'w-xianjie-taisui/taisui-market-steward': xian(3),
  'w-xianjie-heitu/wuchang-steward': xian(2),
  'w-xianjie-heitu/guyun-cross-steward': xian(2),
  'w-xianjie-heitu/v126-wanbao-tower': xian(3),
  'w-xianjie-heitu/baizao-forge-smith': xian(3),
  'w-xianjie-heitu/v126-heitu-mask-broker-gallery': xian(3),
  'w-xianjie-manhuang/manhuang-market-steward': xian(3),
  'w-xianjie-moyu/moyu-market-steward': xian(4),
  'w-xianjie-jilin/jilin-mineral-steward': xian(4),
  'w-xianjie-jilin/jilin-ship-steward': xian(4),
  'w-xianjie-huijie/v126-xuedi-market': xian(4),
  'w-xianjie-huijie/guangyuan-steward': xian(4),
  'w-xianjie-huijie/qizhen-appraiser': xian(4),
  'w-xianjie-lunhui/lunhui-return-steward': xian(4),
  'w-xianjie-zhongtu/zhongtu-market-steward': xian(5),
  'w-xianjie-zhongtu/zhongtu-west-steward': xian(4),
  'w-xianjie-zhongtu/zhongtu-auctioneer': xian(5),
  'w-xianjie-zhongtu/v126-wuchang-sky-headquarters': xian(5),
  'w-xianjie-tianting/tianting-supply-officer': xian(5),
  'w-xianjie-beiming/beiming-lighthouse-steward': xian(5),
});

// 客棧／丹閣／丹草鋪／丹符小販：只留丹藥與補給（下架兵甲與功法）。
export const V141_SUPPLY_ONLY = Object.freeze([
  'w-xianjie-linghuan/linghuan-herb-steward',
  'w-xianjie-linghuan/linghuan-harbor-innkeeper',
  'w-xianjie-linghuan/fushan-innkeeper',
  'w-xianjie-beihan/fuling-innkeeper',
  'w-xianjie-beihan/zhulong-innkeeper',
  'w-xianjie-beihan/zhulong-pill-steward',
  'w-xianjie-heifeng/heifengdao-innkeeper',
  'w-xianjie-heifeng/v126-hongyue-market',
  'w-xianjie-heishan/huoye-furnace-smith',
  'w-xianjie-minghan/minghan-pill-steward',
  'w-xianjie-jinyuan/v126-jinyuan-west-town',
  'w-xianjie-zhongtu/zhongtu-innkeeper',
  'w-xianjie-zhongtu/v126-jiuyuan-city',
]);

// 青竹蜂雲劍（基礎）只留在 X1 坊市與無常盟秘店。
const BAMBOO_SWORD = 'xian/qingzhufengyun-jian';
const BAMBOO_SWORD_KEEPERS = new Set([
  'w-xianjie-linghuan/guyun-market-steward',
  'w-xianjie-heifeng/heifeng-reef-market-steward',
  'w-xianjie-heifeng/heifengdao-auction-crier',
  'w-xianjie-heitu/wuchang-steward',
]);

// 個別下架：萬寶樓專注丹藥秘笈奇珍（三把兵刃他處仍有售）；天淵拍賣會的化神過渡防具由分階兵甲取代；靈界坊市不賣凡人布衣。
const DROP = Object.freeze({
  'w-renjie-jingzhou/wanbao-steward': ['renjie/qingfeng-sword', 'renjie/xuantie-dao', 'renjie/hanbing-jian', 'renjie/qingzhu-staff', 'renjie/lingsi-whip'],
  'w-lingjie-tianyuan/auction-master': ['huashen-robe', 'huashen-crown', 'huashen-boots', 'huashen-belt'].map((k) => `w-lingjie-tianyuan/${k}`),
});
const LINGJIE_DROP_ALL = 'w-lingjie-mortal/rough-linen-robe';

// 掌櫃的既有分身持有舊 shop 物件，換貨架時一併更新（不就地改陣列：部分貨架是共用常數）。
export function setStock(w, proto, sells) {
  const shop = { ...(proto.shop || {}), sells };
  proto.shop = shop;
  for (const l of w.livings) {
    if (l.proto === proto || l.protoId === proto.id) l.shop = shop;
  }
}

function installKeeper(w, spec) {
  const room = w.room(spec.room);
  if (!room || w.protos.has(spec.id)) return null;
  const zone = spec.id.split('/')[0];
  let stock = [];
  if (spec.moveFrom) {
    const old = w.protos.get(spec.moveFrom);
    if (spec.keep && old?.shop) stock = old.shop.sells.map((ref) => w.resolveId(old.zone, ref));
    room.spawns = room.spawns.filter((s) => s.id !== spec.moveFrom);
    for (const l of [...room.livings()]) if (l.protoId === spec.moveFrom) w.removeLiving(l);
  }
  const key = spec.id.split('/')[1];
  const proto = {
    id: spec.id, zone, kind: 'npc', name: spec.name, title: spec.name, ids: [spec.name, key, '掌櫃'],
    gender: 'male', level: spec.level, flags: ['nokill', 'shopkeeper'],
    ...(zone.startsWith('w-renjie-') ? { _renjie: true } : { _lingjie: true }),
    skills: { force: spec.level, spells: spec.level, unarmed: spec.level, dodge: spec.level, parry: spec.level },
    enable: { unarmed: 'unarmed', force: 'force', parry: 'unarmed' },
    attackMsgs: ['$N袖袍一拂，一股勁力直逼$n的$l！', '$N反手抄起櫃上兵刃，斜斜劈向$n的$l！'],
    parryMsgs: ['$n舉手一引，卸開了$N的攻勢。'],
    abilities: ['unarmed_strike'],
    desc: spec.desc, ask: spec.ask, drops: [{ item: 'common/salve', chance: 0.3 }, { item: 'common/neili-pill', chance: 0.3 }],
    shop: { sells: stock },
  };
  w.protos.set(spec.id, proto);
  room.spawns.push({ id: spec.id, npc: key, max: 1, kind: 'npc' });
  const live = w.clone(spec.id);
  live.home = room.id;
  live.moveTo(room);
  return proto;
}

// 人界坊市／行商秘笈與玉簡上架（避免各處坊市秘笈欄僅餘黃紙符籙）
const V141_MANUALS = Object.freeze({
  'w-renjie-yueguo/yueguo-market-steward': ['w-fanren-human/qingyuan-jianjue-manual', 'w-fanren-human/taiyi-chunyang-manual'],
  'w-renjie-jingzhou/tainan-armorer': ['w-fanren-human/qingyuan-jianjue-manual', 'w-fanren-human/taiyi-chunyang-manual'],
  'w-renjie-yueguo/qipai-armorer': ['w-fanren-human/qingyuan-jianjue-manual', 'w-fanren-human/taiyi-chunyang-manual'],
  'w-renjie-tiannan/yunmeng-market-steward': ['w-fanren-human/qingyuan-jianjue-manual', 'w-fanren-human/dayan-jue-manual', 'w-fanren-human/hansui-xuanbing-manual'],
  'w-renjie-zhengdao/tiannan-market-steward': ['w-fanren-human/qingyuan-jianjue-manual', 'w-fanren-human/dayan-jue-manual', 'w-fanren-human/taiyi-chunyang-manual'],
  'w-renjie-modao/modao-dark-market-steward': ['renjie/yinlong-jue-yujian', 'w-fanren-human/fansheng-zhenmo-manual', 'renjie/xuanyin-jing-yujian', 'renjie/tuotian-mogong-yujian'],
  'w-renjie-zhuimo/zhuimo-ancient-trader': ['w-fanren-human/dayan-jue-manual', 'w-fanren-human/bixie-shenlei-manual'],
  'w-renjie-mulan/mulan-border-trader': ['w-fanren-human/dayan-jue-manual', 'w-fanren-human/hansui-xuanbing-manual', 'w-fanren-human/bixie-shenlei-manual'],
  'w-renjie-neixinghai/tianxing-market-steward': ['w-fanren-human/bixie-shenlei-manual', 'w-fanren-human/dageng-jianzhen-manual', 'renjie/dayan-jue-yujian', 'renjie/sunv-lunhui-gong-yujian'],
  'w-renjie-waixinghai/waixing-auction-steward': ['w-fanren-human/bixie-shenlei-manual', 'w-fanren-human/dageng-jianzhen-manual', 'renjie/xuanyin-jing-yujian'],
  'w-renjie-dajin/dajin-market-steward': ['renjie/yinlong-jue-yujian', 'w-fanren-human/fansheng-zhenmo-manual', 'w-fanren-human/dageng-jianzhen-manual', 'renjie/qingyuan-jianjue-yujian'],
  'w-renjie-beiji/beiji-ice-trader': ['w-fanren-human/hansui-xuanbing-manual', 'w-fanren-human/bixie-shenlei-manual', 'renjie/sunv-lunhui-gong-yujian'],
  'w-renjie-kunwu/wubian-dock-merchant': ['w-fanren-human/fansheng-zhenmo-manual', 'w-fanren-human/dageng-jianzhen-manual', 'w-fanren-human/bixie-shenlei-manual'],
  'w-renjie-wubianhai/wubian-ferry-trader': ['w-fanren-human/fansheng-zhenmo-manual', 'w-fanren-human/dageng-jianzhen-manual', 'renjie/dayan-jue-yujian'],
});

export function applySanjieV141(w) {
  if (!w?.protos || !w?.rooms || w._v141Applied) return { skipped: true };
  w._v141Applied = true;
  installGearItems(w);
  const stats = { keepers: 0, stocked: 0, missing: [] };

  for (const spec of V141_KEEPERS) if (installKeeper(w, spec)) stats.keepers++;

  const supplyOnly = new Set(V141_SUPPLY_ONLY);
  const shops = [...w.protos.values()].filter((p) => p.kind === 'npc' && p.shop?.sells && /^w-(renjie|lingjie|xianjie)-/.test(p.id));
  for (const proto of shops) {
    const before = proto.shop.sells;
    const idOf = (ref) => w.resolveId(proto.zone, ref);
    const drop = new Set(DROP[proto.id] || []);
    if (proto.id.startsWith('w-lingjie-')) drop.add(LINGJIE_DROP_ALL);
    if (proto.id.startsWith('w-xianjie-') && !BAMBOO_SWORD_KEEPERS.has(proto.id)) drop.add(BAMBOO_SWORD);
    let sells = before.filter((ref) => !drop.has(idOf(ref)));
    if (supplyOnly.has(proto.id)) {
      sells = sells.filter((ref) => {
        const it = w.protos.get(idOf(ref));
        return it && !it.weapon && !it.armor && it.type !== 'book' && !idOf(ref).includes('/wc-manual-');
      });
    }
    const have = new Set(sells.map(idOf));
    for (const id of [...(V141_RACKS[proto.id] || []), ...(V141_MANUALS[proto.id] || [])]) {
      if (!w.protos.has(id)) { stats.missing.push(id); continue; }
      if (!have.has(id)) { sells.push(id); have.add(id); stats.stocked++; }
    }
    if (sells.length !== before.length || sells.some((ref, i) => ref !== before[i])) setStock(w, proto, sells);
  }

  const auction = w.protos.get('w-lingjie-tianyuan/auction-master');
  if (auction?.ask) {
    auction.ask = Object.fromEntries(Object.entries(auction.ask).map(([k, v]) => [k, String(v).replace('化神過渡套裝', '元嬰至煉虛兵甲')]));
  }
  // 合歡宗顛鳳秘殿（雲露老魔）與合歡老魔密室（合歡老魔）實裝《引龍訣》玉簡掉落與詢問指引
  for (const bossId of ['w-renjie-modao/rj-hehuan-rank1-1', 'w-renjie-modao/rj-hehuan-master']) {
    const bp = w.protos.get(bossId);
    if (!bp) continue;
    bp.drops ||= [];
    if (!bp.drops.some((d) => (typeof d === 'string' ? d : d?.item) === 'renjie/yinlong-jue-yujian')) {
      bp.drops.push({ item: 'renjie/yinlong-jue-yujian', chance: 0.45 });
    }
    bp.ask = {
      ...(bp.ask || {}),
      引龍訣: '《引龍訣》乃合歡宗鎮殿秘傳採補玉簡！想奪玉簡，唯有在此殿擊敗老夫奪取（或前往黑煞暗市掌櫃處以 18,000 靈石購得），到手後輸入 partner learn yinlong 即可修習。',
    };
  }
  applyMasterManualDrops(w);
  return stats;
}

const BASIC_SKILLS = new Set(['force', 'dodge', 'parry', 'unarmed', 'sword', 'blade', 'staff', 'whip', 'spells', 'literate']);

export function applyMasterManualDrops(w) {
  if (!w?.protos) return;
  const skills = w.content?.skills || {};
  const bookBySkill = new Map();
  const addBook = (b) => {
    const sk = b?.book?.skill;
    if (!sk) return;
    if (!bookBySkill.has(sk)) bookBySkill.set(sk, []);
    const arr = bookBySkill.get(sk);
    if (!arr.some((x) => x.id === b.id)) arr.push(b);
  };
  for (const p of w.protos.values()) {
    if (p?.kind === 'item' && (p.type === 'book' || p.book) && p.book?.skill) addBook(p);
  }

  const pickOrCreateManual = (skId, zoneHint, preferredIds) => {
    const def = skills[skId];
    if (!def || def.type === 'basic' || BASIC_SKILLS.has(skId)) return null;
    const cands = bookBySkill.get(skId) || [];
    if (cands.length) {
      const pref = cands.find((b) => preferredIds.has(b.id));
      if (pref) return pref;
      const sectBook = cands.find((b) => /\/(rj-|v130-)|^w-(lingjie-art|fanren-human)\//.test(b.id));
      return sectBook || cands[0];
    }
    const z = String(zoneHint || '');
    const itemZone = z.startsWith('w-xianjie') ? 'xian' : z.startsWith('w-lingjie') ? 'w-lingjie-art' : 'renjie';
    const itemId = `${itemZone}/${skId}-manual`;
    if (!w.protos.has(itemId)) {
      const skName = def.name || skId;
      const item = {
        id: itemId,
        kind: 'item',
        zone: itemZone,
        name: `《${skName}》秘笈`,
        ids: [`${skId} manual`, `${skId}-manual`, `${skName}秘笈`, `《${skName}》秘笈`],
        unit: '冊',
        type: 'book',
        book: { skill: skId, max: itemZone === 'xian' ? 4500 : itemZone === 'w-lingjie-art' ? 1500 : 1110 },
        value: itemZone === 'xian' ? 360000 : itemZone === 'w-lingjie-art' ? 80000 : 28000,
        weight: 1,
        desc: `記載「${skName}」修練法門的宗門秘笈，study 可修習${skName}。`,
        _generatedManual: true,
      };
      w.protos.set(itemId, item);
      addBook(item);
    }
    return w.protos.get(itemId);
  };

  const mastersByFam = new Map();
  for (const p of w.protos.values()) {
    if (p?.kind !== 'npc' || !p.master?.family || p.master.public || p.sim) continue;
    const fid = p.master.family;
    if (!mastersByFam.has(fid)) mastersByFam.set(fid, []);
    mastersByFam.get(fid).push(p);
  }

  for (const [, list] of mastersByFam) {
    const hasRank2 = list.some((m) => m.master.rank === 2);
    const topMaster = list.find((m) => m.master.rank === 2) || list[0];
    const preferredIds = new Set();
    for (const m of list) {
      for (const d of m.drops || []) {
        const id = w.resolveId(m.zone || 'common', typeof d === 'string' ? d : d?.item);
        const it = id ? w.protos.get(id) : null;
        if (it?.type === 'book' || it?.book) preferredIds.add(id);
      }
    }

    for (const mp of list) {
      const isSectMaster = hasRank2 ? mp.master.rank === 2 : true;
      mp.drops = (mp.drops || []).map((d) => (typeof d === 'string' ? { item: d, chance: 1 } : { ...d }));
      if (isSectMaster) {
        const ownSkills = [...new Set([...Object.keys(mp.master.teaches || {}), ...Object.keys(mp.skills || {})])]
          .filter((sk) => !BASIC_SKILLS.has(sk) && skills[sk] && skills[sk].type !== 'basic');
        const manualIds = [];
        for (const sk of ownSkills) {
          const bk = pickOrCreateManual(sk, mp.zone, preferredIds);
          if (bk && !manualIds.includes(bk.id)) manualIds.push(bk.id);
        }
        for (const mid of manualIds) {
          const existing = mp.drops.find((d) => w.resolveId(mp.zone || 'common', d.item) === mid);
          if (existing) existing.chance = 1;
          else mp.drops.push({ item: mid, chance: 1 });
        }
        mp._masterManualDrops = manualIds;
        delete mp._viceMasterManualPool;
      } else {
        const ownSks = [...new Set([...Object.keys(mp.master.teaches || {}), ...Object.keys(mp.skills || {})])]
          .filter((sk) => !BASIC_SKILLS.has(sk) && skills[sk] && skills[sk].type !== 'basic');
        const topSks = [...new Set([...Object.keys(topMaster.master.teaches || {}), ...Object.keys(topMaster.skills || {})])]
          .filter((sk) => !BASIC_SKILLS.has(sk) && skills[sk] && skills[sk].type !== 'basic');
        const merged = [...new Set([...ownSks, ...topSks])];
        // 優先排入內功（force）與第一門特殊功法，湊齊門派兩種核心功法
        const isForceSk = (sk) => sk.endsWith('-force') || (skills[sk]?.cats || []).includes('force');
        const ordered = [...merged.filter(isForceSk), ...merged.filter((sk) => !isForceSk(sk))];
        const vicePool = [];
        for (const sk of ordered) {
          const bk = pickOrCreateManual(sk, mp.zone || topMaster.zone, preferredIds);
          if (bk && !vicePool.includes(bk.id)) vicePool.push(bk.id);
          if (vicePool.length >= 2) break;
        }
        mp._viceMasterManualPool = vicePool;
        delete mp._masterManualDrops;
        for (const mid of vicePool) {
          if (!mp.drops.some((d) => w.resolveId(mp.zone || 'common', d.item) === mid)) {
            mp.drops.push({ item: mid, chance: 0.5 });
          }
        }
      }
      for (const l of w.livings) {
        if (l.proto === mp || l.protoId === mp.id) l.drops = mp.drops.map((d) => ({ ...d }));
      }
    }
  }
}

export default applySanjieV141;
