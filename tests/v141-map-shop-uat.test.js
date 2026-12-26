// v141 驗收：三界兵甲上架、商店分類、緊湊總覽圖與隨身空間地圖。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { makeWorld, newChar } from './helpers.js';
import { SANJIE_GEAR_TIER_BY_KEY, SANJIE_WEAPON_SKILLS, MORTAL_T0_GEAR_LIST } from '../core/content/sanjie-gear.js';
import { LINGJIE_GEAR_BANDS } from '../core/content/lingjie-gear.js';
import { V141_KEEPERS, V141_RACKS, V141_SUPPLY_ONLY } from '../core/content/sanjie-v141-shops.js';
import { Player } from '../core/entity.js';

const PURE = { pureLingjie: true, seed: 141 };
const rjIds = (n) => SANJIE_GEAR_TIER_BY_KEY[`rj-t${n}`].itemIds;
const xIds = (n) => SANJIE_GEAR_TIER_BY_KEY[`x${n}`].itemIds;
const ljIds = (band) => [...SANJIE_WEAPON_SKILLS, 'robe', 'crown', 'boots', 'gauntlets', 'belt'].map((part) => `w-lingjie-gear/lj-gear-${band}-${part}`);

// 實際在坊市「list／buy」得到的掌櫃：每房只有第一位商人有效（與 ui.shop／shop 指令一致）。
function reachableShops(w) {
  const out = new Map();
  for (const room of w.rooms.values()) {
    const npc = room.livings().find((l) => l.shop);
    if (!npc) continue;
    if (!out.has(npc.protoId)) {
      const proto = w.protos.get(npc.protoId);
      out.set(npc.protoId, { proto, room: room.id, ids: npc.shop.sells.map((ref) => w.resolveId(proto.zone, ref)) });
    }
  }
  return out;
}
const soldIn = (shops, prefix) => new Set([...shops].filter(([id]) => id.startsWith(prefix)).flatMap(([, s]) => s.ids));

test('v141 三界：每個境界帶的 6 系武器與 4 部位防具都能在該位面坊市買到', () => {
  const w = makeWorld(PURE);
  assert.equal(w.rooms.size, 1115, '上架不新增房間');
  const shops = reachableShops(w);
  const sold = { renjie: soldIn(shops, 'w-renjie-'), lingjie: soldIn(shops, 'w-lingjie-'), xianjie: soldIn(shops, 'w-xianjie-') };
  const expected = {
    renjie: [1, 2, 3, 4, 5].flatMap(rjIds),
    lingjie: LINGJIE_GEAR_BANDS.flatMap((b) => ljIds(b.key)),
    xianjie: [1, 2, 3, 4, 5].flatMap(xIds),
  };
  for (const [plane, ids] of Object.entries(expected)) {
    for (const id of ids) {
      assert.ok(w.protos.has(id), `${id} 原型存在`);
      assert.ok(sold[plane].has(id), `${plane} 坊市缺 ${w.protos.get(id).name}（${id}）`);
    }
  }
  // 凡人入門武防在嘉元城
  const smith = shops.get('w-renjie-jingzhou/jiayuan-smith');
  for (const g of MORTAL_T0_GEAR_LIST) assert.ok(smith.ids.includes(g.id), `百兵鍛造坊缺 ${g.name}`);
});

test('v141 上架表：每位掌櫃都找得到，貨架內容與表列一致', () => {
  const w = makeWorld(PURE);
  const shops = reachableShops(w);
  for (const spec of V141_KEEPERS) {
    assert.ok(w.protos.has(spec.id), `${spec.name} 已建立`);
    assert.equal(shops.get(spec.id)?.room, spec.room, `${spec.name} 在 ${spec.room} 可交易`);
  }
  for (const [keeper, ids] of Object.entries(V141_RACKS)) {
    const s = shops.get(keeper);
    assert.ok(s, `${keeper} 可交易`);
    for (const id of ids) assert.ok(s.ids.includes(id), `${keeper} 缺 ${id}`);
    assert.equal(new Set(s.ids).size, s.ids.length, `${keeper} 貨架不重複`);
  }
});

test('v141 靈界／仙界坊市不賣凡人布衣；客棧與丹鋪不賣兵甲功法；萬寶樓專營丹藥秘笈奇珍', () => {
  const w = makeWorld(PURE);
  const shops = reachableShops(w);
  const mortal = new Set(MORTAL_T0_GEAR_LIST.map((g) => g.id));
  for (const [id, s] of shops) {
    if (!/^w-(lingjie|xianjie)-/.test(id)) continue;
    for (const item of s.ids) {
      assert.notEqual(w.protos.get(item)?.name, '粗布麻衣', `${id} 不得販售粗布麻衣`);
      assert.equal(mortal.has(item), false, `${id} 不得販售凡階裝備 ${item}`);
    }
  }
  for (const id of V141_SUPPLY_ONLY) {
    const sells = w.protos.get(id).shop.sells.map((ref) => w.protos.get(w.resolveId(w.protos.get(id).zone, ref)));
    assert.ok(sells.length >= 4, `${id} 仍有補給可買`);
    for (const it of sells) assert.ok(!it.weapon && !it.armor && it.type !== 'book', `${id} 不應販售 ${it.name}`);
  }
  for (const item of shops.get('w-renjie-jingzhou/wanbao-steward').ids) {
    const it = w.protos.get(item);
    assert.ok(!it.weapon && !it.armor, `萬寶樓不賣兵甲：${it.name}`);
  }
});

test('v141 商店面板：分類、階位與境界需求；新掌櫃買得到武器與防具', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vshop', '試劍客', '20 20 20 20', '1');
  const p = c.player;
  p.gold = 1e9;
  p.moveTo(w.room('w-renjie-jingzhou/tainan-market'));
  const shop = w.d.ui.shop(p);
  assert.equal(shop.items.length, 13);
  assert.equal(shop.items.filter((i) => i.kind === 'weapon').length, 6);
  assert.equal(shop.items.filter((i) => i.kind === 'armor').length, 5);
  assert.equal(shop.items.filter((i) => i.kind === 'manual').length, 2);
  for (const it of shop.items.filter((i) => i.kind === 'weapon' || i.kind === 'armor')) assert.ok(it.tier && it.reqText, `${it.name} 應標示階位與境界`);
  await c.cmd('buy 青鋒鐵劍');
  await c.cmd('buy 青布道袍');
  for (const name of ['青鋒鐵劍', '青布道袍']) assert.ok(p.inv.some((it) => it.name === name), `買到 ${name}`);

  p.moveTo(w.room('w-renjie-jingzhou/wanbao-tower'));
  const kinds = new Set(w.d.ui.shop(p).items.map((i) => i.kind));
  assert.deepEqual([...kinds].sort(), ['consumable', 'manual']);

  p.moveTo(w.room('w-xianjie-zhongtu/zhongtu-golden-market'));
  const top = w.d.ui.shop(p).items.find((i) => i.name === w.protos.get(xIds(5)[0]).name);
  assert.equal(top.reqText, '需道祖・L4321');
  assert.equal(top.reqOk, false, '修為不足要標出來');
});

test('v141 總覽圖：固定格子排版、座標跨度緊湊，隨身空間是獨立區塊', () => {
  const w = makeWorld(PURE);
  for (const kind of ['renjie', 'lingjie', 'xianjie']) {
    const ov = w.d.ui.overviewBlocks(kind);
    const { boxW, boxH, gap, cols } = ov.layout;
    assert.ok(cols >= 3 && cols <= 4);
    assert.equal(gap, 24);
    assert.ok(ov.size.w <= 4 * (boxW + gap), `${kind} 寬 ${ov.size.w}`);
    assert.ok(ov.size.h <= (Math.ceil(ov.blocks.length / cols) + 2) * (boxH + gap), `${kind} 高 ${ov.size.h}`);
    const boxes = [...ov.blocks.map((b) => b.box), ov.pocket.box];
    for (const [i, a] of boxes.entries()) {
      assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= ov.size.w && a.y + a.h <= ov.size.h, `${kind} 格子在圖內`);
      for (const b of boxes.slice(i + 1)) {
        assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${kind} 格子不重疊`);
      }
    }
    for (const b of ov.blocks) {
      const rooms = ov.rooms.filter((r) => r.zone === b.id);
      assert.ok(rooms.every((r) => r.u >= 0 && r.u <= 1 && r.v >= 0 && r.v <= 1), `${b.name} 房點落在格內`);
      assert.equal(new Set(rooms.map((r) => `${r.u},${r.v}`)).size, new Set(rooms.map((r) => `${r.x},${r.y}`)).size, `${b.name} 壓縮後不併點`);
    }
    assert.equal(ov.pocket.id, 'w-pocket-space');
    assert.equal(ov.blocks.some((b) => b.id === ov.pocket.id), false, '隨身空間不計入大板塊');
  }
});

test('v141 隨身空間：三階內部地圖、保留出發位面總覽、道侶標記與面板更新簽章', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vpocket', '洞天客', '20 20 20 20', '1');
  const p = c.player;
  const ui = w.d.ui;
  const outside = p.room().id;

  assert.equal(ui.map(p).overview.pocket.stageName, '尚未開闢');
  w.d.leveling.setLevel(p, 25);
  const before = ui.map(p).sig;
  await c.cmd('pocket open');
  assert.notEqual(ui.map(p).sig, before, '開闢後地圖簽章要變，面板才會重送');
  assert.equal(ui.map(p).overview.pocket.stageName, '芥子空間');

  for (const [level, unsealed, name, count] of [[25, false, '芥子空間', 2], [1000, false, '花枝空間', 5], [2400, true, '掌天洞天', 7]]) {
    w.d.leveling.setLevel(p, level);
    p.pocket.zhangtianUnsealed = unsealed;
    await c.cmd('pocket enter');
    const m = ui.map(p);
    assert.equal(m.zone, 'w-pocket-space');
    assert.equal(m.name, name);
    assert.equal(m.rooms.length, count);
    assert.equal(m.overview.kind, 'renjie', '保留出發位面的總覽圖');
    assert.equal(m.overview.pocket.inPocket, true);
    assert.ok(m.rooms.some((r) => r.id === p.room().id), '含目前位置');
    const ids = new Set(m.rooms.map((r) => r.id));
    for (const r of m.rooms) {
      assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y));
      assert.equal(r.travelCmd, `pocket tp ${r.id.split('/')[1]}`);
      assert.ok(Object.values(r.exits).every((to) => ids.has(to)), `${r.name} 出口皆在圖內`);
    }
    await c.cmd('pocket leave');
    assert.equal(p.room().id, outside);
  }

  const who = 'rj-mo-caihuan';
  p.partner = {
    learned: true, yinlongLearned: false, roster: { [who]: { id: who, level: 12 } }, active: [], bench: [],
    released: { [who]: { mode: 'pocket', roomId: 'w-pocket-space/nuancui-pavilion' } },
  };
  await c.cmd('pocket enter');
  assert.deepEqual(ui.map(p).rooms.find((r) => r.id === 'w-pocket-space/nuancui-pavilion').partners, ['墨彩環']);

  // 存檔往返後仍記得階級條件與返回點
  const saved = Player.fromJSON(w, JSON.parse(JSON.stringify(p.toJSON())));
  assert.equal(saved.pocket.returnRoom, outside);
  assert.equal(saved.pocket.zhangtianUnsealed, true);
});

test('v141 網頁端：商店分類頁籤與總覽虛線區塊', async () => {
  const client = await fs.readFile(new URL('../web/client.js', import.meta.url), 'utf8');
  for (const label of ['全部', '武器', '防具', '丹藥', '秘笈奇珍']) assert.ok(client.includes(`'${label}'`), label);
  assert.ok(client.includes('ov-pocket'));
  assert.ok(client.includes("e.target.closest?.('.m-room, .ov-hit')"));
  assert.equal(client.includes('x0 * CELL'), false, '總覽圖不再直接用全局座標');
});
