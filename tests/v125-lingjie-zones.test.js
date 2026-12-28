// v127/v130 三界板塊名實抽樣：靈界 14 板塊（315 房）與人界 13 板塊（246 房）配額／名稱／內容對齊與 worldmap.audit。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld } from './helpers.js';
import { LINGJIE_BLOCKS, LINGJIE_ROOM_QUOTA, LINGJIE_ZONE_IDS } from '../core/content/lingjie-sects.js';
import { RENJIE_ZONE_META } from '../core/content/renjie-sects.js';
import { LINGJIE_V126_NEW_ROOM_IDS } from '../core/content/lingjie-v126-reblock.js';

const PURE = { pureLingjie: true, seed: 125 };

test('v127/v130 靈界 14 板塊：zone id／配額 16-24-22-22-22-24-29-24-29-18-19-28-18-20＝315 與規格板塊表一致', () => {
  const expect = [
    ['w-lingjie-mortal', 16, '風元大陸'], ['w-lingjie-tianyuan', 24, '天淵城'],
    ['w-lingjie-feiling', 22, '飛靈聖城'], ['w-lingjie-fengyuan-clans', 22, '角蚩族'],
    ['w-lingjie-diyuan', 22, '地淵深層'], ['w-lingjie-leiming', 24, '雷鳴大陸'],
    ['w-lingjie-xuetian', 29, '血天大陸'], ['w-lingjie-lingzu', 24, '靈族聖境'],
    ['w-lingjie-wilds', 29, '蠻荒世界'], ['w-lingjie-guanghan', 18, '廣寒界'],
    ['w-lingjie-minghe', 19, '冥河之地'], ['w-lingjie-mojie', 28, '魔界聖域'],
    ['w-lingjie-tianling', 18, '天靈城'], ['w-lingjie-dajin-sects', 20, '大晉四宗'],
  ];
  assert.deepEqual(LINGJIE_ZONE_IDS, expect.map(([z]) => z));
  assert.equal(LINGJIE_BLOCKS.length, 14);
  for (const [zone, quota, kw] of expect) {
    const b = LINGJIE_BLOCKS.find((x) => x.zone === zone);
    assert.ok(b, `${zone} block`);
    assert.ok(b.name.includes(kw), `${zone} 名稱含「${kw}」：${b.name}`);
    assert.ok(Array.isArray(b.center) && b.center.length === 3 && b.center.every(Number.isFinite), `${zone} center`);
    assert.equal(LINGJIE_ROOM_QUOTA[zone], quota, `${zone} 配額 ${quota}`);
  }
  assert.equal(Object.values(LINGJIE_ROOM_QUOTA).reduce((a, b) => a + b, 0), 315);
  assert.ok(!LINGJIE_ZONE_IDS.includes('w-lingjie-mojie-border'), '舊魔界邊境 zone 已移除');
  const w = makeWorld(PURE);
  let total = 0;
  for (const [zone, quota] of Object.entries(LINGJIE_ROOM_QUOTA)) {
    assert.ok(w.zones.get(zone)?.rooms.length >= quota, `${zone} 實裝房數`);
    total += quota;
  }
  assert.equal(total, 315);
  assert.deepEqual(w.validate(), []);
  const a = w.d.worldmap.audit('all');
  assert.equal(a.ok, true, `worldmap.audit('all') ok：${JSON.stringify(a.errors || []).slice(0, 300)}`);
  assert.equal(a.realms?.lingjie?.reachable, 459, '靈界板塊可達性通過（369 房）');
  assert.equal(a.realms?.lingjie?.zones, 14, '靈界 14 板塊');
  assert.equal(a.realms?.lingjie?.rooms, 459, '靈界 459 房');
  assert.equal(a.realms?.lingjie?.overlaps, 0, '靈界跨區座標 0 重疊');
});

test('v126/v130 靈界 14 板塊名實對齊：風元邊陲／天淵人族四勢力／天靈萬妖／大晉四宗／飛靈天鵬／角蚩雲城外海／地淵七層／雷鳴洗靈／血天十三族黃泉／靈族木族空魚／蠻荒真靈／廣寒／冥河苦靈／魔界聖域', () => {
  const w = makeWorld(PURE);
  const z = (id) => w.zones.get(id);
  const hasRoom = (zone, rid) => assert.equal(w.room(`w-lingjie-${zone}/${rid}`)?.zone, `w-lingjie-${zone}`, `${zone}/${rid}`);
  // 風元大陸邊陲（16）：凡人外城＋天淵外門；四宗分壇已遷往 w-lingjie-dajin-sects。
  for (const rid of ['border-town', 'spirit-herb-fields', 'clan-root-hall', 'tianyuan-outer-yard', 'low-spirit-mine', 'spirit-beast-woods', 'spirit-gathering-tower', 'outer-teleport-square', 'border-inn', 'spirit-spring-creek', 'village-bamboo-grove', 'mortal-militia-yard', 'outer-rogue-market', 'rogue-teahouse', 'qingxi-herb-valley', 'qingxi-deep-gorge']) hasRoom('mortal', rid);
  assert.ok(z('w-lingjie-mortal').rooms.length >= 16);
  // 靈界大晉四宗駐地（20）：四宗各 4 房分據四角＋4 房山道緩衝。
  for (const rid of ['taiyi-outer-gate', 'taiyi-sun-hall', 'yuantian-pavilion', 'taiyi-chunyang-terrace', 'xiaoji-frost-path', 'xiaoji-ice-palace', 'body-tempering-spring', 'xiaoji-frost-hall', 'dayan-bamboo-ridge', 'dayan-puppet-hall', 'low-spirit-mine-deep', 'dayan-bamboo-court', 'tianmo-ash-valley', 'tianmo-altar', 'spirit-beast-deep', 'tianmo-demonic-cavern', 'tianyuan-city-gate', 'outer-dormitory', 'dajin-sect-road-west', 'dajin-sect-road-east']) hasRoom('dajin-sects', rid);
  assert.ok(z('w-lingjie-dajin-sects').rooms.length >= 20);
  // 天淵城、聖島、青元宮與百造山（24）：人族四勢力核心；妖族 2 派已遷往 w-lingjie-tianling。
  for (const rid of ['feisheng-platform', 'tianyuan-outer-market', 'qingming-hall', 'baizao-pavilion', 'shengdao-hall', 'shengdao-sword-ground', 'tianyuan-auction-branch', 'qingyuan-palace', 'tianyuan-qingming-guard', 'qingyuan-sword-terrace', 'tianyuan-lord-hall', 'shengdao-herb-garden', 'baizao-outer-yard', 'tianyuan-star-terrace', 'qingyuan-outer-hall']) hasRoom('tianyuan', rid);
  assert.ok(z('w-lingjie-tianyuan').rooms.length >= 24);
  assert.equal(w.room('w-lingjie-mojie/qingyuan-palace')?.id, 'w-lingjie-tianyuan/qingyuan-palace', '重複人族青元宮以別名指向青元行宮');
  // 天靈城與萬妖谷（18）：妖族 2 派＋天靈妖市／冰鳳雪峰／萬妖谷等。
  for (const rid of ['tianling-border', 'tianling-market', 'tianling-palace', 'ice-phoenix-peak', 'wanyao-valley', 'wanyao-valley-outer', 'yaoxue-pool', 'tianling-yaosheng-hall', 'tianling-ancestral-tower', 'tianling-moon-pool', 'tianling-ice-cave', 'tianling-spirit-spring', 'tianling-guest-hall', 'wanyao-great-hall', 'wanyao-trial-cliff', 'wanyao-beast-ridge', 'wanyao-bone-forge', 'wanyao-blood-valley']) hasRoom('tianling', rid);
  assert.ok(z('w-lingjie-tianling').rooms.length >= 18);
  // 舊天淵妖族 id 經別名解析至天靈城／萬妖谷新板塊。
  assert.equal(w.room('w-lingjie-tianyuan/tianling-palace')?.id, 'w-lingjie-tianling/tianling-palace');
  assert.equal(w.room('w-lingjie-tianyuan/wanyao-valley')?.id, 'w-lingjie-tianling/wanyao-valley');
  assert.equal(w.room('w-lingjie-mortal/taiyi-sun-hall')?.id, 'w-lingjie-dajin-sects/taiyi-sun-hall');
  // 飛靈聖城與天鵬聖山（22）：原飛靈／天鵬／五光／越隆／金悅 11 房＋7 新房＋v127 試風崖／雲池／真靈祭壇／觀星閣。
  for (const rid of ['feiling-border-gate', 'feiling-sacred-city', 'feiling-training-ground', 'feiling-teleport-array', 'tianpeng-outer-forest', 'tianpeng-hall', 'tianpeng-trial-ground', 'wuguang-corridor', 'wuguang-altar', 'yuelong-palace', 'jinyue-pavilion', 'disha-clan-zone', 'tianpeng-secret-hall', 'wuguang-spirit-falls', 'feiling-sacred-palace', 'tianpeng-feather-terrace', 'yuelong-courtyard', 'jinyue-garden', 'tianpeng-wind-cliff', 'yuelong-cloud-pool', 'feiling-true-spirit-altar', 'jinyue-star-pavilion']) hasRoom('feiling', rid);
  assert.ok(z('w-lingjie-feiling').rooms.length >= 22);
  // 角蚩族・雲城與海王外海（22）：8 舊房（角蚩海濱／珊瑚殿／萬族拍賣／議事／影族暗市＋幽暗谷／夜叉鬼淵／碧影擂台）＋10 新房＋v127 暗影樓／典籍殿／血祭壇／演武營。
  for (const rid of ['jiaochi-seashore', 'jiaochi-coral-hall', 'ten-thousand-auction', 'ten-thousand-council', 'yingzu-dark-market', 'yingzu-dark-valley', 'yecha-abyss', 'biying-arena', 'yuncheng-market', 'haiwang-outer-reef', 'jiaochi-warship-dock', 'yuncheng-teleport-array', 'jiaochi-totem-hall', 'yecha-ghost-palace', 'biying-arena-forecourt', 'yingzu-shadow-pavilion', 'ten-thousand-scroll-hall', 'jiaochi-blood-altar', 'biying-spirit-barracks']) hasRoom('fengyuan-clans', rid);
  assert.ok(z('w-lingjie-fengyuan-clans').rooms.length >= 22);
  // 地淵深層（22）：七層垂直分層（z=-1..-7）＋新增 8 房＋v127 鎮魔哨塔（一層）／青藤妖窟（三層）／玄鬼祭壇（六層）／冥河深淵（七層）。
  const dy = z('w-lingjie-diyuan');
  assert.equal(dy.rooms.length, 46);
  assert.ok([-7, -6, -5, -4, -3, -2, -1].every((lv) => dy.rooms.some((r) => r.z === lv)), '地淵保留全部七層 z=-1..-7');
  for (const rid of ['diyuan-gate', 'diyuan-lair', 'diyuan-qingmu-hall', 'diyuan-yinling-hall', 'diyuan-zixue-cavern', 'diyuan-yinjia-pool', 'diyuan-wind-rift', 'diyuan-demon-stone-forest', 'diyuan-yaowang-side-hall', 'diyuan-minghe-dark-mouth', 'diyuan-guard-outpost', 'diyuan-green-vine-cave', 'diyuan-yinjia-altar', 'diyuan-minghe-abyss']) hasRoom('diyuan', rid);
  assert.ok(dy.rooms.filter((r) => /^地淵/.test(r.name)).length >= 12, '地淵房集中 diyuan');
  // 雷鳴大陸與洗靈池（24）：保留雷鳴 14 房＋遷回洗靈池／洗靈谷／洗靈池畔＋新增 5 房＋v127 煉器谷／洗靈池上泉。
  for (const rid of ['leiming-continent', 'thunder-plains-south', 'thousand-thunder-core', 'tianlei-temple', 'wilderness-road-gate', 'wash-spirit-pool', 'wash-spirit-valley', 'xiling-pool-bank', 'jiaochi-thunder-camp', 'ancient-thunder-array', 'leiming-ancient-dock', 'thousand-thunder-forge', 'wash-spirit-upper-spring']) hasRoom('leiming', rid);
  assert.ok(z('w-lingjie-leiming').rooms.length >= 24);
  assert.equal(w.room('w-lingjie-leiming/diyuan-lair')?.id, 'w-lingjie-diyuan/diyuan-lair', '舊 leiming 地淵 id 經別名指向新地淵板塊');
  // 血天大陸、天雲十三族與黃泉地火（29）：原 24 房＋遷回黃泉地火／修羅蛛聖巢＋血原古道 3 房。
  for (const rid of ['xuetian-crimson-border', 'xuegu-main-hall', 'tianyun-crystal-palace', 'chirong-volcano', 'blood-sea-coast', 'huangquan-earthfire', 'xiuluo-spider-nest', 'xueyuan-ancient-road-west', 'xueyuan-ancient-road-east', 'xueyuan-inn']) hasRoom('xuetian', rid);
  assert.ok(z('w-lingjie-xuetian').rooms.length >= 29);
  // 靈族聖境・木族聖地與空魚海域（24）：原 18 房＋木族青瀑口／萬木靈樹殿／木棉城外林／空魚靈淵＋v127 靈石母脈深礦／玄天觀星台。
  for (const rid of ['linghuang-temple', 'lingjing-green-gate', 'hualingge', 'muzu-sacred-grove', 'mumian-tree-core', 'muzu-waterfall-gate', 'muzu-tree-hall', 'mumian-forest', 'kongyu-abyss', 'spirit-vein-mine', 'xuantian-star-terrace']) hasRoom('lingzu', rid);
  assert.ok(z('w-lingjie-lingzu').rooms.length >= 24);
  // 蠻荒世界（29）：原 22 房＋白澤天機亭／羅睺吞魔淵／巨猿演武崖／巨猿石道＋真靈王殿偏殿／真靈祭壇／八荒真靈古道。
  for (const rid of ['wilds-border', 'bahuang-zhenling-palace', 'zhenling-blood-pool', 'bahuang-baize-court', 'bahuang-luohou-abyss', 'juyuan-cliff', 'juyuan-stone-road', 'shenshi-sanctum', 'bahuang-zhenling-side-hall', 'bahuang-zhenling-altar', 'bahuang-zhenling-road']) hasRoom('wilds', rid);
  assert.ok(z('w-lingjie-wilds').rooms.length >= 29);
  // 廣寒界秘境（18）：全 z=+1、蟹道人覺醒古殿＋v127 玉冰長廊／星鏡殿。
  const gh = z('w-lingjie-guanghan');
  assert.equal(gh.rooms.length, 35);
  assert.ok(gh.rooms.every((r) => r.z === 1), '廣寒全房 z=+1');
  assert.ok(gh.rooms.some((r) => r.name.includes('蟹道人覺醒')));
  assert.equal(w.room('w-lingjie-guanghan/guanghan-ice-corridor')?.zone, 'w-lingjie-guanghan');
  assert.equal(w.room('w-lingjie-guanghan/guanghan-star-mirror-hall')?.zone, 'w-lingjie-guanghan');
  // 冥河之地與苦靈島（23）：冥河*＋苦靈* 佔主體＋v127 苦靈古劍池。
  const mh = z('w-lingjie-minghe');
  assert.equal(mh.rooms.length, 35);
  assert.equal(w.room('w-lingjie-minghe/kuling-ancient-sword-pool')?.zone, 'w-lingjie-minghe');
  assert.ok(mh.rooms.filter((r) => /冥河|苦靈/.test(r.name)).length >= 14, '冥河／苦靈房為主體');
  // 魔界聖域、魔劫前線與飛昇台（32）：全 z=-1、原魔界邊境 15 房併入＋新 1 房（聯軍統帥大帳）。
  const mj = z('w-lingjie-mojie');
  assert.equal(mj.rooms.length, 42);
  assert.ok(mj.rooms.filter((r) => r.z === -1).length >= 28, '魔界聖域主體房 z=-1');
  for (const rid of ['nirvana-palace', 'baohua-palace', 'yuanyan-domain', 'fengyuan-blood-altar', 'majie-frontline', 'allied-supply-camp', 'allied-command-tent', 'sha-temper-pool', 'realm-barrier', 'mojie-rift-gate', 'feisheng-immortal-dais', 'majie-ascension-platform']) hasRoom('mojie', rid);
  assert.equal(w.zones.has('w-lingjie-mojie-border'), false, '舊魔界邊境 zone 已移除');
  // 33 間新房全數存在且可解析。
  assert.equal(LINGJIE_V126_NEW_ROOM_IDS.length, 33);
  for (const id of LINGJIE_V126_NEW_ROOM_IDS) {
    const r = w.room(id);
    assert.ok(r && r.id === id, `新房 ${id}`);
    assert.ok(r.spawns.length >= 1 && r.desc.length > 30, `${id} 生怪與描述`);
  }
});

test('v126/v130 人界 13 板塊名實抽樣：實際配額（26-26-18-22-16-14-18-18-16-26-16-16-14＝246）與內容對齊', () => {
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.name), [
    '天南・越國與溪國', '越國七派與血色禁地', '天南・雲夢山與九國盟', '天南・魔道六宗腹地', '天南・正道盟與黃龍山',
    '墜魔谷禁地', '慕蘭＆突兀大草原', '亂星海・內星海', '亂星海・外星海', '大晉皇朝', '極北冰原・小極宮',
    '大晉・昆吾山與空間節點', '無邊海與陰冥之地',
  ]);
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.rooms), [26, 26, 18, 22, 16, 14, 18, 18, 16, 26, 16, 16, 14]);
  const w = makeWorld(PURE);
  let total = 0;
  for (const meta of RENJIE_ZONE_META) {
    const z = w.zones.get(meta.zone);
    assert.ok(z, `zone ${meta.zone} 已掛載`);
    assert.ok(z.rooms.length >= meta.rooms, `${meta.name} 房數`);
    const keys = new Set();
    for (const r of z.rooms) {
      assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), `${r.id} 座標有限`);
      const k = `${r.x},${r.y},${r.z}`;
      assert.equal(keys.has(k), false, `${meta.name} 座標不重複 ${k}`);
      keys.add(k);
      assert.ok(Object.keys(r.exits || {}).length + (r.portals || []).length >= 1, `${r.id} 有出口`);
      for (const to of Object.values(r.exits || {})) { const t = w.room(to); assert.ok(t && (t.zone === meta.zone || String(t.zone).startsWith('w-renjie-')), `${r.id} 出口不出人界板塊`); }
    }
    const crossing = z.rooms.filter((r) => (r.exits.east || r.exits.west) && (r.exits.north || r.exits.south));
    assert.ok(crossing.length >= 1, `${meta.name} 具十字路口`);
    total += z.rooms.length;
  }
  assert.equal(total, 345);
  assert.equal(RENJIE_ZONE_META.length, 13);
  const a = w.d.worldmap.audit('renjie');
  assert.equal(a.ok, true, `audit renjie ok：${JSON.stringify(a.errors || []).slice(0, 200)}`);
  assert.equal(a.realms?.renjie?.reachable, 345, `人界板塊可達性通過（${a.realms?.renjie?.reachable} 房）`);
  assert.equal(a.realms.renjie.rooms, 345);
  assert.equal(a.realms.renjie.zones, 13);
  assert.deepEqual(w.validate(), []);
});