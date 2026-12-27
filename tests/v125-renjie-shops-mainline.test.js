// v125 人界：九板塊商店補齊（每板塊 ≥1 家商店，list／buy 可用）＋ 六章主線順序重排（亂星海 → 重返天南魔道 → 慕蘭 → 大晉小極宮昆吾飛昇）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { RENJIE_ITEMS } from '../core/content/renjie-items.js';
import { RENJIE_MAINLINE } from '../core/content/renjie-stories.js';
import { installRenjieWorld, RENJIE_ZONE_IDS } from '../core/content/renjie-world.js';

const pureWorld = (seed = 125) => makeWorld({ pureLingjie: true, seed });
const mk = async (w, id, name, origin = '1') => {
  const c = await newChar(w, id, name, '20 20 20 20', origin);
  c.s.rateLimited = () => false;
  return c;
};

// 預期：11 板塊各 1 家商店（荊州原萬寶樓＋其餘 10 板塊），皆駐坊市／碼頭／要塞／宮門／古市／渡船碼頭房。
const SHOP_ROOMS = {
  'w-renjie-jingzhou': ['wanbao-tower', 'wanbao-steward', '萬寶樓掌櫃'],
  'w-renjie-yueguo': ['huangfeng-gate', 'yueguo-market-steward', '黃楓谷坊市掌櫃'],
  'w-renjie-tiannan': ['yunmeng-market', 'yunmeng-market-steward', '雲夢坊市掌櫃'],
  'w-renjie-modao': ['modao-dark-market', 'modao-dark-market-steward', '黑煞暗市掌櫃'],
  'w-renjie-zhengdao': ['tiannan-market', 'tiannan-market-steward', '天南坊市掌櫃'],
  'w-renjie-zhuimo': ['zhuimo-ancient-market', 'zhuimo-ancient-trader', '墜魔谷古市行商'],
  'w-renjie-mulan': ['mulan-border-fort', 'mulan-border-trader', '慕蘭邊市行商'],
  'w-renjie-neixinghai': ['tianxing-market', 'tianxing-market-steward', '天星坊市掌櫃'],
  'w-renjie-waixinghai': ['waixing-auction-dock', 'waixing-auction-steward', '外星海拍賣碼頭管事'],
  'w-renjie-dajin': ['dajin-market', 'dajin-market-steward', '大晉坊市掌櫃'],
  'w-renjie-beiji': ['xiaoji-palace-gate', 'beiji-ice-trader', '極北冰原行商'],
  'w-renjie-kunwu': ['wubian-sea-dock', 'wubian-dock-merchant', '昆吾山行商'],
  'w-renjie-wubianhai': ['wubian-ferry-dock', 'wubian-ferry-trader', '無邊海渡船行商'],
};

test('v125/v130 人界 13 板塊商店：每板塊 ≥1 商店 NPC（shopkeeper＋shop.sells），商品皆為已安裝 proto 且 list／buy 可用', async () => {
  const w = pureWorld();
  installRenjieWorld(w);
  assert.deepEqual(w.validate(), []);

  const shopNpcs = [];
  for (const zoneId of RENJIE_ZONE_IDS) {
    const z = w.zones.get(zoneId);
    const shops = z.rooms.flatMap((r) => (r.spawns || [])
      .map((s) => w.protos.get(s.id))
      .filter((p) => p && p.kind === 'npc' && p.shop));
    assert.ok(shops.length >= 1, `${zoneId} 至少 1 家商店（實際 ${shops.length}）`);
    shopNpcs.push(...shops);
    const [rid, key, name] = SHOP_ROOMS[zoneId];
    const room = w.room(`${zoneId}/${rid}`);
    const npc = w.protos.get(`${zoneId}/${key}`);
    assert.ok(room, `${zoneId}/${rid} 房存在`);
    assert.ok(npc, `${zoneId}/${key} 商店 NPC 存在`);
    assert.equal(npc.name, name);
    assert.ok((npc.flags || []).includes('shopkeeper'), `${name} flags 含 shopkeeper`);
    assert.ok(npc.shop && Array.isArray(npc.shop.sells) && npc.shop.sells.length >= 5, `${name} 賣 ≥5 種商品`);
    assert.ok((room.spawns || []).some((s) => s.id === npc.id), `${name} 已掛入 ${room.name} spawns`);
    for (const ref of npc.shop.sells) {
      const id = w.resolveId(npc.zone, ref);
      const proto = w.protos.get(id);
      assert.ok(proto, `${name} 賣 ${ref} 已安裝`);
      assert.equal(proto.kind, 'item', `${ref} 是物品`);
      assert.ok(Number.isFinite(proto.value) && proto.value > 0, `${ref} 有標價`);
    }
  }
  const zonesWithShop = new Set(shopNpcs.map((n) => n.zone));
  assert.equal(zonesWithShop.size, 13, '13 大板塊全覆蓋');
  assert.equal(shopNpcs.length, 16, 'v141：13 家原商店＋百兵鍛造坊、太南兵甲閣、七派兵甲堂');
  // 新物品已入 RENJIE_ITEMS（萬寶樓同步販售）
  const wanbao = w.protos.get('w-renjie-jingzhou/wanbao-steward');
  // v141/v155：萬寶樓專營丹藥秘笈奇珍，五把兵刃改由各地兵甲鋪販售
  // v144 起另售洗靈丹、安魂丹（common/*），人界奇物仍全數陳列。
  assert.equal(wanbao.shop.sells.filter((ref) => ref.startsWith('renjie/')).length, RENJIE_ITEMS.length - 5);
  for (const key of ['huiling-dan', 'liaoshang-dan', 'juling-san', 'peiyuan-dan', 'huangzhi-fulu', 'lingmi-bing', 'lingshi-pouch']) {
    assert.ok(wanbao.shop.sells.includes(`renjie/${key}`), `萬寶樓亦售 renjie/${key}`);
    assert.ok(w.protos.has(`renjie/${key}`), `renjie/${key} 已安裝`);
  }

  // 實地 list／buy：走訪 8 家新商店，各買 1 件丹藥／道具並列出商品
  const c = await mk(w, 'vshop', '商店測試', '1');
  const p = c.player;
  p.gold = 5000000;
  for (const zoneId of RENJIE_ZONE_IDS) {
    const [rid, key] = SHOP_ROOMS[zoneId];
    goto(w, p, `${zoneId}/${rid}`);
    const npcProto = w.protos.get(`${zoneId}/${key}`);
    const listOut = strip(await c.cmd('list'));
    assert.match(listOut, new RegExp(`${npcProto.name}販售的商品`), `${zoneId} list 顯示掌櫃`);
    const affordable = npcProto.shop.sells
      .map((ref) => w.protos.get(w.resolveId(zoneId, ref)))
      .sort((a, b) => a.value - b.value)[0];
    assert.ok(listOut.includes(affordable.name), `${zoneId} list 列出 ${affordable.name}`);
    const uiShop = w.d.ui.shop(p);
    assert.ok(uiShop && uiShop.items.length === npcProto.shop.sells.length, `${zoneId} ui.shop 面板完整`);
    const before = p.gold;
    const buyOut = strip(await c.cmd(`buy ${affordable.name}`));
    assert.match(buyOut, /買下/, `${zoneId} buy ${affordable.name} 成功：${buyOut.slice(0, 80)}`);
    assert.ok(p.gold < before, `${zoneId} 扣除靈石`);
    assert.ok(p.inv.some((o) => o.protoId === affordable.id), `${zoneId} 取得 ${affordable.id}`);
  }
  // 藥品可服用（eat 丹藥）：回靈丹補內力
  p.neili = 1;
  goto(w, p, 'w-renjie-tiannan/tiannan-market');
  let out = strip(await c.cmd('buy 回靈丹'));
  assert.match(out, /買下/);
  out = strip(await c.cmd('eat 回靈丹'));
  assert.match(out, /服下回靈丹/, `丹藥可服用：${out.slice(0, 80)}`);
  assert.ok(p.neili > 1, '回靈丹補內力');
});

test('v125 人界六章主線新順序：血色禁地 → 亂星海（L400–665）→ 重返天南魔道（L666–950）→ 慕蘭（L666–986）→ 大晉小極宮昆吾飛昇（L850–1110）', () => {
  const w = pureWorld();
  installRenjieWorld(w);
  assert.deepEqual(RENJIE_MAINLINE.map((c) => c.id), [
    'rj-qixuan-mojuren', 'rj-yueguo-xuese', 'rj-xinghai-xutian',
    'rj-tiannan-modao', 'rj-mulan-prairie', 'rj-dajin-kunwu-ascend',
  ]);
  assert.deepEqual(RENJIE_MAINLINE.map((c) => c.chapter), ['第一章', '第二章', '第三章', '第四章', '第五章', '第六章']);
  assert.deepEqual(RENJIE_MAINLINE.map((c) => c.levels), ['L1–L60', 'L65–L220', 'L350–L620', 'L650–L800', 'L800–L930', 'L930–L1110']);
  assert.match(RENJIE_MAINLINE[1].label, /血色禁地/);
  assert.match(RENJIE_MAINLINE[2].label, /亂星海.*虛天殿/);
  assert.match(RENJIE_MAINLINE[3].label, /重返天南.*魔道六宗.*墜魔谷/);
  assert.match(RENJIE_MAINLINE[4].label, /慕蘭草原/);
  assert.match(RENJIE_MAINLINE[5].label, /大晉.*小極宮.*昆吾山/);
  // 每章房間／擊殺／發任務者皆為實際存在的 proto／room
  for (const ch of RENJIE_MAINLINE) {
    assert.ok(ch.rooms.length >= 3, `${ch.chapter} 有目標房`);
    for (const rid of ch.rooms) assert.ok(w.room(rid), `${ch.chapter} 房 ${rid} 存在`);
    for (const kid of ch.kills) assert.ok(w.protos.has(kid), `${ch.chapter} 擊殺目標 ${kid} 存在`);
    assert.ok(w.protos.has(ch.giver), `${ch.chapter} giver ${ch.giver} 存在`);
  }
  const ch6 = RENJIE_MAINLINE[5];
  assert.ok(ch6.rooms.includes('w-renjie-beiji/xiaoji-palace-gate') && ch6.rooms.includes('w-renjie-beiji/xiaoji-hanli-dais'), '第六章含小極宮寒驪台路線');
});

test('v125 主線重排後 quest 日誌與面板順序正確；舊存檔以章節 id 保存不受重排影響', async () => {
  const w = pureWorld();
  installRenjieWorld(w);
  const c = await mk(w, 'vmain', '主線測試', '1');
  const p = c.player;
  const Q = w.d.quest;
  let qlog = strip(await c.cmd('quest'));
  assert.match(qlog, /【人界主線・六章】/);
  assert.match(qlog, /▶ 第一章：越國七玄門・神手谷墨居仁/);
  assert.match(qlog, /第三章：亂星海・天星城與虛天殿.*建議 L350–L620/);
  assert.match(qlog, /第四章：重返天南・魔道六宗與墜魔谷禁地.*建議 L650–L800/);
  assert.match(qlog, /第五章：慕蘭草原與突兀大草原.*建議 L800–L930/);
  assert.match(qlog, /第六章：大晉・小極宮・昆吾山鎮魔塔與空間節點飛昇.*建議 L930–L1110/);

  // 過第一章 → 接第二章；過第二章 → 接第三章亂星海（不再是天南魔道）
  for (const rid of RENJIE_MAINLINE[0].rooms) Q.renjieRecordRoom(p, rid);
  for (const kid of RENJIE_MAINLINE[0].kills) Q.renjieRecordKill(p, { protoId: kid });
  for (const a of RENJIE_MAINLINE[0].asks || []) Q.renjieRecordAsk(p, { protoId: a.npc, name: a.npcName }, a.topic.split('|')[0]);
  assert.ok(p.quests.renjieDone.includes('rj-qixuan-mojuren'));
  assert.ok(p.quests.renjieLines['rj-yueguo-xuese']);
  const ch2 = RENJIE_MAINLINE[1];
  for (const rid of ch2.rooms) Q.renjieRecordRoom(p, rid);
  for (const kid of ch2.kills) Q.renjieRecordKill(p, { protoId: kid });
  for (const a of ch2.asks || []) Q.renjieRecordAsk(p, { protoId: a.npc, name: a.npcName }, a.topic.split('|')[0]);
  assert.ok(p.quests.renjieDone.includes('rj-yueguo-xuese'));
  assert.ok(p.quests.renjieLines['rj-xinghai-xutian'], '第二章完成後開啟第三章亂星海');
  assert.equal(p.quests.renjieLines['rj-tiannan-modao'], undefined);
  const uiQ = w.d.ui.quest(p);
  const mains = uiQ.entries.filter((e) => e.kind === 'main');
  assert.equal(mains.length, 4, '已完成兩章移入 done，餘四章列 entries');
  assert.equal(uiQ.done.filter((e) => e.kind === 'main').length, 2);
  assert.equal(mains[0].title, '第三章：亂星海・天星城與虛天殿');
  assert.equal(mains[1].title, '第四章：重返天南・魔道六宗與墜魔谷禁地（未解鎖）');
  assert.equal(mains[2].title, '第五章：慕蘭草原與突兀大草原（未解鎖）');
  assert.equal(mains[3].title, '第六章：大晉・小極宮・昆吾山鎮魔塔與空間節點飛昇（未解鎖）');
  qlog = strip(await c.cmd('quest'));
  assert.match(qlog, /✔ 第一章：越國七玄門/);
  assert.match(qlog, /✔ 第二章：黃楓谷與血色禁地/);
  assert.match(qlog, /▶ 第三章：亂星海・天星城與虛天殿/);

  // 舊存檔：以舊順序完成過 rj-tiannan-modao（原第三章），重排後仍視為完成，缺的章節自動補開
  const p2 = (await mk(w, 'vold', '舊檔測試', '1')).player;
  p2.quests.renjieDone = ['rj-qixuan-mojuren', 'rj-yueguo-xuese', 'rj-tiannan-modao'];
  p2.quests.renjieLines = {};
  const next = Q.renjieEnsure(p2);
  assert.equal(next.id, 'rj-xinghai-xutian', '舊存檔已完成天南魔道，重排後自動補開亂星海章');
  assert.ok(p2.quests.renjieLines['rj-xinghai-xutian']);
  const oldLog = strip(await (async () => {
    const c2 = await mk(w, 'voldlog', '舊檔日誌', '1');
    c2.player.quests.renjieDone = [...p2.quests.renjieDone];
    c2.player.quests.renjieLines = { 'rj-xinghai-xutian': { rooms: {}, kills: {} } };
    return c2.cmd('quest');
  })());
  assert.match(oldLog, /✔ 第四章：重返天南・魔道六宗與墜魔谷禁地/);
  assert.match(oldLog, /▶ 第三章：亂星海/);
});
