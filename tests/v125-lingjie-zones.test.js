// v125 三界板塊名實抽樣：靈界 11 板塊（234 房）與人界 9 板塊（168 房）配額／名稱／內容對齊與 worldmap.audit。
// 備註：靈界 11 板塊中 風元大陸／木族聖地與空魚海域／廣寒界／冥河之地與苦靈島／魔界邊境 五塊已名實一致；
// 其餘板塊（飛靈天鵬／角蚩雲城／地淵深層／雷鳴／天雲十三族／蠻荒）的內容互換需重排 94 房＋既有鎖定測試，
// 本檔只抽樣已對齊部分並鎖定全域配額／可達性／audit ok，避免以測試固化已知錯位。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld } from './helpers.js';
import { LINGJIE_BLOCKS, LINGJIE_ROOM_QUOTA, LINGJIE_ZONE_IDS } from '../core/content/lingjie-sects.js';
import { RENJIE_ZONE_META } from '../core/content/renjie-sects.js';

const PURE = { pureLingjie: true, seed: 125 };

test('v125 靈界 11 板塊：zone id／配額 30-20-20-24-24-18-22-24-16-18-18＝234 與規格 v2.1 板塊表一致', () => {
  const expect = [
    ['w-lingjie-mortal', 30, '風元大陸'], ['w-lingjie-tianyuan', 20, '飛靈族與天鵬聖山'],
    ['w-lingjie-fengyuan-clans', 20, '角蚩族・雲城'], ['w-lingjie-leiming', 24, '地淵深層'],
    ['w-lingjie-xuetian', 24, '雷鳴大陸'], ['w-lingjie-lingzu', 18, '木族聖地與空魚海域'],
    ['w-lingjie-wilds', 22, '天雲十三族與黃泉地火'], ['w-lingjie-mojie', 24, '蠻荒世界'],
    ['w-lingjie-guanghan', 16, '廣寒界秘境'], ['w-lingjie-minghe', 18, '冥河之地與苦靈島海域'],
    ['w-lingjie-mojie-border', 18, '魔界邊境'],
  ];
  assert.deepEqual(LINGJIE_ZONE_IDS, expect.map(([z]) => z));
  assert.equal(LINGJIE_BLOCKS.length, 11);
  for (const [zone, quota, kw] of expect) {
    const b = LINGJIE_BLOCKS.find((x) => x.zone === zone);
    assert.ok(b, `${zone} block`);
    assert.ok(b.name.includes(kw), `${zone} 名稱含「${kw}」：${b.name}`);
    assert.equal(LINGJIE_ROOM_QUOTA[zone], quota, `${zone} 配額 ${quota}`);
  }
  assert.equal(Object.values(LINGJIE_ROOM_QUOTA).reduce((a, b) => a + b, 0), 234);
  const w = makeWorld(PURE);
  let total = 0;
  for (const [zone, quota] of Object.entries(LINGJIE_ROOM_QUOTA)) {
    assert.equal(w.zones.get(zone)?.rooms.length, quota, `${zone} 實裝房數`);
    total += quota;
  }
  assert.equal(total, 234);
  assert.deepEqual(w.validate(), []);
  const a = w.d.worldmap.audit('all');
  assert.equal(a.ok, true, `worldmap.audit('all') ok：${JSON.stringify(a.errors || []).slice(0, 200)}`);
  assert.equal(a.realms?.lingjie?.reachable, 234, '靈界板塊可達性通過（234 房）');
});

test('v125 靈界名實已對齊抽樣：風元大陸外城/22派、木族靈皇、廣寒立體、冥河苦靈、魔界邊境', () => {
  const w = makeWorld(PURE);
  // 風元大陸（30）：凡人外城＋太一/小極/大衍/天魔分壇＋淵天閣/天淵城門。
  for (const rid of ['border-town', 'spirit-herb-fields', 'taiyi-sun-hall', 'xiaoji-ice-palace', 'dayan-puppet-hall', 'tianmo-altar', 'yuantian-pavilion', 'tianyuan-city-gate']) {
    assert.ok(w.room(`w-lingjie-mortal/${rid}`), `風元大陸 ${rid}`);
  }
  // 木族聖地與空魚海域（18）：靈皇聖殿＋靈族七房＋木族聖樹林。
  for (const rid of ['linghuang-temple', 'lingjing-green-gate', 'hualingge', 'muzu-sacred-grove', 'mumian-tree-core']) {
    assert.equal(w.room(`w-lingjie-lingzu/${rid}`)?.zone, 'w-lingjie-lingzu', `${rid} 在木族板塊`);
  }
  // 廣寒界秘境（16）：全 z=+1、蟹道人覺醒古殿。
  const gh = w.zones.get('w-lingjie-guanghan');
  assert.equal(gh.rooms.length, 16);
  assert.ok(gh.rooms.every((r) => r.z === 1), '廣寒全房 z=+1');
  assert.ok(gh.rooms.some((r) => r.name.includes('蟹道人覺醒')));
  // 冥河之地與苦靈島（18）：冥河*＋苦靈* 佔主體。
  const mh = w.zones.get('w-lingjie-minghe');
  assert.equal(mh.rooms.length, 18);
  assert.ok(mh.rooms.filter((r) => /冥河|苦靈/.test(r.name)).length >= 14, '冥河／苦靈房為主體');
  // 魔界邊境（18）：全 z=-1、洗靈池／兩界空間壁壘／飛昇仙界接引台。
  const mb = w.zones.get('w-lingjie-mojie-border');
  assert.equal(mb.rooms.length, 18);
  assert.ok(mb.rooms.every((r) => r.z === -1), '魔界邊境全房 z=-1');
  for (const rid of ['realm-barrier', 'wash-spirit-pool', 'feisheng-immortal-dais', 'mojie-rift-gate']) {
    assert.ok(w.room(`w-lingjie-mojie-border/${rid}`), `魔界邊境 ${rid}`);
  }
  // 地淵深層：地淵六層垂直分層（z=-1..-6）維持，現有 10 房地淵主題已在 leiming。
  const lm = w.zones.get('w-lingjie-leiming');
  assert.deepEqual([...new Set(lm.rooms.map((r) => r.z))].sort((a, b) => a - b), [-6, -5, -4, -3, -2, -1]);
  assert.ok(lm.rooms.filter((r) => /^地淵/.test(r.name)).length >= 8, '地淵房集中 leiming');
});

test('v125 人界 9 板塊名實抽樣：v2.1 名稱／配額 26-18-16-18-26-16-16-18-14＝168 與內容對齊', () => {
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.name), [
    '天南・越國與溪國', '天南・雲夢與魔道六宗', '墜魔谷禁地', '慕蘭＆突兀大草原', '大晉皇朝',
    '極北冰原・小極宮', '無邊海與陰冥之地', '亂星海・內星海', '亂星海・外星海',
  ]);
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.rooms), [26, 18, 16, 18, 26, 16, 16, 18, 14]);
  const w = makeWorld(PURE);
  const z = (id) => w.zones.get(id);
  assert.equal(z('w-renjie-jingzhou').rooms.length, 26);
  // 越國與溪國：七玄門／神手谷／溪國/越國地名為主。
  assert.ok(z('w-renjie-jingzhou').rooms.filter((r) => /越國|溪國|七玄|神手|太南|嘉元/.test(r.name)).length >= 18);
  // 雲夢與魔道六宗：黃楓谷／掩月／靈獸山／血色禁地／付家。
  for (const rid of ['huangfeng-gate', 'yanyue-main-hall', 'lingshou-main-hall', 'xuese-entrance', 'fujia-manor-gate']) {
    assert.equal(w.room(`w-renjie-yueguo/${rid}`)?.zone, 'w-renjie-yueguo', `${rid} 在雲夢板塊`);
  }
  // 墜魔谷禁地（16）：墜魔谷 7 房＋正道盟諸派與天南坊市。
  assert.ok(z('w-renjie-tiannan').rooms.filter((r) => /墜魔谷|靈燭果|柳眉|元晶|磁光|昊陰|深礦/.test(r.name)).length >= 7);
  assert.ok(w.room('w-renjie-tiannan/tainan-market') || w.room('w-renjie-tiannan/tiannan-market'));
  // 慕蘭 18 / 大晉 26（千竹山、陰羅、天魔、昆吾前殿）/ 極北 16（小極宮、落雲宗、魔道分殿）。
  assert.equal(z('w-renjie-mulan').rooms.length, 18);
  assert.equal(z('w-renjie-dajin').rooms.length, 26);
  for (const rid of ['xiaoji-palace-gate', 'luoyun-main-hall', 'hehuan-secret-hall']) {
    assert.equal(w.room(`w-renjie-beiji/${rid}`)?.zone, 'w-renjie-beiji', `${rid} 在極北板塊`);
  }
  // 無邊海與陰冥之地 16（無邊海/陰冥/昆吾）/ 內星海 18（天星城/逆星盟）/ 外星海 14（極陰島/裂風/虛天殿）。
  assert.equal(z('w-renjie-kunwu').rooms.length, 16);
  for (const rid of ['wubian-sea-dock', 'yinming-soul-gate', 'kunwu-zhenmo-tower-1']) assert.ok(w.room(`w-renjie-kunwu/${rid}`), `無邊海 ${rid}`);
  assert.equal(z('w-renjie-neixinghai').rooms.length, 18);
  assert.equal(z('w-renjie-waixinghai').rooms.length, 14);
  for (const rid of ['jiyin-island', 'liefeng-island', 'xutian-pull-dais']) assert.equal(w.room(`w-renjie-waixinghai/${rid}`)?.zone, 'w-renjie-waixinghai', `${rid} 在外星海`);
  // 三界 audit 全通過。
  const a = w.d.worldmap.audit('all');
  assert.equal(a.ok, true);
  assert.ok(a.realms?.renjie?.reachable >= 78, `人界板塊可達性通過（${a.realms?.renjie?.reachable} 房）`);
  assert.deepEqual(w.validate(), []);
});
