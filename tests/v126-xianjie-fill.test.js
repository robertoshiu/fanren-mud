import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld } from './helpers.js';
import {
  installXianjieWorld, XIANJIE_ZONE_IDS, XIANJIE_ROOM_COUNT, XIANJIE_ZONE_DEFS,
} from '../core/content/xianjie-world.js';
import {
  XIANJIE_FILL_NPCS, XIANJIE_FILL_V126, XIANJIE_FILL_ITEMS,
} from '../core/content/xianjie-fill.js';
import { XIANJIE_ARTS } from '../core/content/xianjie-arts.js';

const PURE = { pureLingjie: true, seed: 42 };
const pureWorld = () => makeWorld(PURE);

test('v126/v130 仙界 373 房全面消零：147＋4 空房補滿、每房 spawns>=1 且實際生成、373 房 / 16 板塊、validate 乾淨', () => {
  const w = pureWorld();
  const res = installXianjieWorld(w);
  assert.equal(res.rooms, 373);
  assert.equal(XIANJIE_ROOM_COUNT, 373);
  assert.equal(XIANJIE_ZONE_IDS.length, 16);
  const rooms = [...w.rooms.values()].filter((r) => String(r.id).startsWith('w-xianjie-'));
  assert.equal(rooms.length, 373, '仙界 373 房');
  assert.equal(new Set(rooms.map((r) => r.zone)).size, 16, '仙界 16 板塊');

  // 0 空房：每房至少一個 spawn；spawn 皆可解析並實際生成 livings（不只掛表）
  const noSpawn = rooms.filter((r) => !(r.spawns || []).length);
  assert.equal(noSpawn.length, 0, `空房應為 0：${noSpawn.map((r) => r.id).join(',')}`);
  const noLiving = rooms.filter((r) => r.livings().length === 0);
  assert.equal(noLiving.length, 0, `每房至少 1 個 living：${noLiving.map((r) => r.id).join(',')}`);
  for (const r of rooms) {
    for (const sp of r.spawns) {
      const pid = sp.id || `${r.zone}/${sp.npc}`;
      const proto = w.protos.get(pid);
      assert.ok(proto, `${r.id} spawn ${pid} 原型存在`);
      if (proto.kind === 'npc') assert.ok(r.livings().some((l) => l.protoId === pid), `${r.id} spawn ${pid} 可生成`);
    }
  }
  // 各板塊房數（16 板塊合計 373）
  const quotas = {
    'w-xianjie-zhongtu': 34, 'w-xianjie-beihan': 36, 'w-xianjie-heifeng': 22, 'w-xianjie-minghan': 24, 'w-xianjie-heishan': 24,
    'w-xianjie-jinyuan': 26, 'w-xianjie-taisui': 20, 'w-xianjie-manhuang': 28, 'w-xianjie-heitu': 22, 'w-xianjie-linghuan': 18,
    'w-xianjie-moyu': 23, 'w-xianjie-jilin': 20, 'w-xianjie-huijie': 26, 'w-xianjie-lunhui': 16, 'w-xianjie-beiming': 16,
    'w-xianjie-tianting': 18,
  };
  for (const zid of XIANJIE_ZONE_IDS) {
    const z = w.zones.get(zid);
    assert.equal(z.rooms.length, quotas[zid], `${zid} 房數不變`);
  }
  // 非仙界／非本批填充造成的驗證問題必須為 0；模擬玩家總數／等級上限由 sim.js／world.js 層校正（非本檔範圍）
  assert.deepEqual(w.validate().filter((e) => !/^模擬玩家/.test(e)), [], '世界驗證乾淨（仙界 373 房與新填充無誤）');
});

test('v126/v130 仙界 151 空房四類模板：仙城／宗門／荒原秘境／高階禁地精英 NPC、新物品與掉落皆存在', () => {
  const w = pureWorld();
  installXianjieWorld(w);

  // 151 筆填充 spec（v126 147＋v130 北寒新房 4）、每房恰一筆、分佈對應原空房數
  const counts = Object.fromEntries(Object.entries(XIANJIE_FILL_V126).map(([zid, list]) => [zid, list.length]));
  assert.deepEqual(counts, {
    'w-xianjie-zhongtu': 20, 'w-xianjie-beihan': 11, 'w-xianjie-heifeng': 7, 'w-xianjie-minghan': 6,
    'w-xianjie-heishan': 11, 'w-xianjie-jinyuan': 12, 'w-xianjie-taisui': 9, 'w-xianjie-manhuang': 13,
    'w-xianjie-heitu': 11, 'w-xianjie-linghuan': 6, 'w-xianjie-moyu': 13, 'w-xianjie-jilin': 3,
    'w-xianjie-huijie': 10, 'w-xianjie-lunhui': 8, 'w-xianjie-beiming': 3, 'w-xianjie-tianting': 8,
  });
  const specs = Object.values(XIANJIE_FILL_V126).flat();
  assert.equal(specs.length, 151, 'v126/v130 填充 151 房');
  const roomKeys = new Set();
  const keys = new Set();
  for (const [zid, list] of Object.entries(XIANJIE_FILL_V126)) {
    for (const spec of list) {
      assert.ok(String(spec.key).startsWith('v126-'), `${zid}/${spec.key} v126 key 前綴`);
      assert.equal(keys.has(`${zid}/${spec.key}`), false, `${zid}/${spec.key} key 不重複`);
      assert.equal(roomKeys.has(`${zid}/${spec.room}`), false, `${zid}/${spec.room} 一房一 NPC`);
      keys.add(`${zid}/${spec.key}`);
      roomKeys.add(`${zid}/${spec.room}`);
      assert.ok(w.room(`${zid}/${spec.room}`), `${zid}/${spec.room} 房間存在`);
    }
  }

  // 新物品（仙元石碎塊、玄真靈礦）已安裝且有取得來源
  assert.ok(Array.isArray(XIANJIE_FILL_ITEMS) && XIANJIE_FILL_ITEMS.length >= 1);
  for (const def of XIANJIE_FILL_ITEMS) {
    const proto = w.protos.get(def.id);
    assert.ok(proto && proto.kind === 'item', `${def.name} 原型已安裝`);
    assert.ok(w.d.require.itemSource(def.id).length > 0, `${def.name} 有取得來源`);
  }
  assert.ok(w.protos.has('xian/xianyuan-shi-sui'), '仙元石碎塊存在');

  // v126/v130 新 NPC 151 位（仙界 zone），名稱不與既有 NPC 重複
  const newNpcs = [...w.protos.values()].filter((p) => p.kind === 'npc' && p._v126 && String(p.zone || '').startsWith('w-xianjie-'));
  assert.equal(newNpcs.length, 151, 'v126/v130 仙界新 NPC 151 位');
  const newNames = new Set(newNpcs.map((n) => n.name));
  assert.equal(newNames.size, 151, '新 NPC 名稱不重複');
  const oldNames = new Set([...w.protos.values()].filter((p) => p.kind === 'npc' && !p._v126).map((p) => p.name));
  for (const n of newNpcs) {
    assert.equal(oldNames.has(n.name), false, `${n.name} 不與既有 NPC 重名`);
    assert.ok(String(n.desc || '').length >= 12, `${n.id} 專屬 desc`);
    assert.notEqual(n.weapon, 'common/wand', `${n.id} 非 common/wand`);
    const animal = (n.flags || []).includes('animal');
    if (!animal) assert.ok(String(n.weapon || '').startsWith('xian/'), `${n.id} 仙界武器 ${n.weapon}`);
    assert.ok(Object.keys(n.enable || {}).length >= 1, `${n.id} 仙術 enable`);
    assert.ok(Array.isArray(n.abilities) && n.abilities.length >= 1, `${n.id} abilities`);
    assert.ok(Array.isArray(n.attackMsgs) && n.attackMsgs.length >= 2 && /\$N/.test(n.attackMsgs[0]), `${n.id} 攻擊訊息`);
    for (const d of n.drops || []) {
      assert.ok(w.protos.has(w.resolveId(n.zone, d.item)), `${n.id} 掉落 ${d.item} 原型存在`);
    }
    for (const sid of Object.keys(n.skills || {})) assert.ok(w.d.skills.def(sid), `${n.id} 技能 ${sid}`);
    assert.ok((n.drops || []).length >= 1 || n.shop || ['guide', 'elite', 'boss', 'main'].some((f) => (n.flags || []).includes(f)), `${n.id} 掉落／商店／導引`);
    if ((n.flags || []).includes('mob')) assert.ok((n.drops || []).length >= 1, `${n.id} 常規怪掉落`);
    if (n.shop) {
      assert.ok(Array.isArray(n.shop.sells) && n.shop.sells.length >= 4, `${n.id} 商店品項`);
      for (const ref of n.shop.sells) assert.ok(w.protos.has(w.resolveId(n.zone, ref)), `${n.id} 販售 ${ref} 存在`);
    }
  }

  let mobs = 0; let shops = 0; let guides = 0; let elites = 0; let animals = 0; let shardDrops = 0; let artUsers = 0;
  const artIds = new Set(Object.keys(XIANJIE_ARTS));
  for (const n of newNpcs) {
    const flags = n.flags || [];
    if (flags.includes('mob')) mobs++;
    if (flags.includes('shopkeeper')) shops++;
    if (flags.includes('guide')) guides++;
    if (flags.includes('elite')) elites++;
    if (flags.includes('animal')) animals++;
    if ((n.drops || []).some((d) => d.item === 'xian/xianyuan-shi-sui')) shardDrops++;
    if (Object.keys(n.enable || {}).some((k) => artIds.has(n.enable[k]))) artUsers++;
    if (flags.includes('mob') && !flags.includes('elite')) {
      // 練功怪／切磋弟子皆可 spar 且至少帶一招仙界功法
      assert.ok(flags.includes('spar'), `${n.id} spar`);
    }
  }
  assert.ok(mobs >= 80, `仙界 v126 常規怪／弟子 ${mobs} 位`);
  assert.ok(shops >= 10, `仙界 v126 商店／貨郎 ${shops} 位`);
  assert.ok(guides >= 20, `仙界 v126 執事／說書／引路 ${guides} 位`);
  assert.ok(elites >= 12, `高階禁地精英 ${elites} 位（約 12 房）`);
  assert.ok(animals >= 10, `動物型練功怪 ${animals} 位`);
  assert.ok(shardDrops >= 60, `掛仙元石碎塊掉落 ${shardDrops} 位`);
  assert.ok(artUsers >= 100, `使用 xianjie-arts 功法 ${artUsers} 位`);
  // 精英皆為高階（L2900+）且帶高階掉落（非只有低階材料）
  const eliteNpcs = newNpcs.filter((n) => (n.flags || []).includes('elite'));
  for (const e of eliteNpcs) {
    assert.ok(e.level >= 2900, `${e.id} 精英等級 L${e.level}`);
    assert.ok((e.drops || []).length >= 5, `${e.id} 高階掉落清單`);
    assert.ok((e.drops || []).some((d) => ['xian/liudao-lunhui-pan', 'xian/suiyue-shendeng', 'xian/taisui-xuanming-jia', 'xian/daxing-wuxing-yujian', 'xian/shikongjie-zhanji', 'xian/zhanshanshi-xiang', 'xian/wusheng-minghan-ling', 'xian/jinyuan-can-jian', 'xian/xisha-qingling-ye', 'xian/zhenyu-xuansha-bei', 'xian/wc-mat-hundun-faze-jinghe'].includes(d.item)), `${e.id} 專屬高階掉落`);
  }
  // 四類模板齊備：仙城巡衛／貨郎／說書茶客／丹符小販；宗門執事與可 spar 弟子；荒原怪；精英
  const cityNames = newNpcs.filter((n) => /巡城|巡衛|巡海|仙衛|值衛|接引|說書|情報茶客|貨郎|丹符小販|渡夫|艄公|掌櫃/.test(n.name));
  assert.ok(cityNames.length >= 39, `仙城街坊模板 NPC ${cityNames.length} 位`);
  const sectNames = newNpcs.filter((n) => /執事|弟子|教習/.test(n.name));
  assert.ok(sectNames.length >= 30, `宗門殿堂模板 NPC ${sectNames.length} 位`);
  const wildNames = newNpcs.filter((n) => /妖|獸|傀|煞|魂|劫修|伏兵|餘燼|煞兵/.test(n.name));
  assert.ok(wildNames.length >= 40, `荒原秘境模板 NPC ${wildNames.length} 位`);
  // 既有 XIANJIE_FILL_NPCS 未被覆寫；zone 名／座標表不變
  assert.ok(Array.isArray(XIANJIE_FILL_NPCS['w-xianjie-zhongtu']) && XIANJIE_FILL_NPCS['w-xianjie-zhongtu'].length > 0);
  for (const z of XIANJIE_ZONE_DEFS) {
    const live = w.zones.get(z.id);
    assert.ok(live && live.name === z.name, `${z.id} zone 名不變`);
    for (const rid of Object.keys(z.rooms)) {
      const r = w.room(`${z.id}/${rid}`);
      assert.ok(r && Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), `${z.id}/${rid} 座標不變`);
      assert.equal(r.x, z.rooms[rid].x, `${z.id}/${rid} x 不變`);
      assert.equal(r.y, z.rooms[rid].y, `${z.id}/${rid} y 不變`);
    }
  }
  assert.deepEqual(w.validate().filter((e) => !/^模擬玩家/.test(e)), [], '世界驗證乾淨（仙界 369 房與新填充無誤）');
});
