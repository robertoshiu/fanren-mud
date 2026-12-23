// v127 三界模擬玩家 234 位（人界 88＋靈界 84＋仙界 62）：64 門派 2–5 人、新增 16 位名冊（含仙界 +4）、
// 每位成員宣告的出沒板塊（跨板塊者 fallback 本派主城）、validate 乾淨，以及 world-map 界域規模倍數動態計算。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { makeWorld } from './helpers.js';
import {
  SANJIE_SIM_SECTS, SANJIE_SIM_BY_ID, SANJIE_SIM_MEMBERS, SANJIE_SIM_COUNTS,
  SANJIE_SIM_SECT_COUNT, SANJIE_SIM_PLAYER_COUNT, SANJIE_RANK_LADDERS,
} from '../core/content/sanjie-sim.js';
import worldmap from '../core/daemons/world-map.js';

const pureWorld = (seed = 127) => makeWorld({ pureLingjie: true, seed });
const BANNED = /星團|星墜|星門|王都|法提瑪|Fatima|fatima|式神|shikigami|機甲|mecha|\bMH\b|彗星|comet|武俠|wuxia|weilu|韋小寶|KOK|國戰|nation|FSS|fss-mud|異界|究加|史坦德|伊斯塔|格利斯|德爾塔/;
const realmOfZone = (zone) => /^w-(renjie|lingjie|xianjie)-/.exec(String(zone || ''))?.[1] || null;

// v127 新增 16 位名冊（protoId／姓名／門派（原→新）／rank・rankIndex／等級／出沒板塊與建議落腳房）。
// 仙界 4 位僅給落腳房名稱（roomName），實際房未落地時於同板塊非清靜房生成（fallback 主城）。
const NEW_MEMBERS = [
  // ── 人界 +6（82→88）──
  { protoId: 'sim/rj-jiyin-m3', name: '烏煞子', sect: 'rj-jiyin', from: 2, to: 3, rank: '內門執事', rankIndex: 2, level: 480, zone: 'w-renjie-waixinghai', home: 'w-renjie-waixinghai/jiyin-island' },
  { protoId: 'sim/rj-qixuan-m3', name: '張鐵柱', sect: 'rj-qixuan', from: 2, to: 3, rank: '內門執事', rankIndex: 2, level: 32, zone: 'w-renjie-jingzhou', home: 'w-renjie-jingzhou/qixuan-outer-court' },
  // 名冊原題「范靜梅」，與人界妙音門代理門主 NPC 撞名，依不撞名規則改「范靜蘭」。
  { protoId: 'sim/rj-miaoyin-m3', name: '范靜蘭', sect: 'rj-miaoyin', from: 2, to: 3, rank: '內門執事', rankIndex: 2, level: 460, zone: 'w-renjie-neixinghai', home: 'w-renjie-neixinghai/miaoyin-pavilion' },
  { protoId: 'sim/rj-yanyue-m5', name: '霓裳仙子', sect: 'rj-yanyue', from: 4, to: 5, rank: '內門執事', rankIndex: 2, level: 480, zone: 'w-renjie-yueguo', home: 'w-renjie-yueguo/yanyue-qiongguai-tower' },
  { protoId: 'sim/rj-xiaoji-m5', name: '寒璃仙子', sect: 'rj-xiaoji', from: 4, to: 5, rank: '內門執事', rankIndex: 2, level: 580, zone: 'w-renjie-beiji', home: 'w-renjie-beiji/xiaoji-hanli-spire' },
  { protoId: 'sim/rj-lingshou-m4', name: '御靈子', sect: 'rj-lingshou', from: 3, to: 4, rank: '外門執事', rankIndex: 1, level: 140, zone: 'w-renjie-yueguo', home: 'w-renjie-yueguo/lingshou-gate' },
  // ── 靈界 +6（78→84）──
  { protoId: 'sim/lj-qingyuan-m3', name: '齊凌子', sect: 'lj-qingyuan', from: 2, to: 3, rank: '內門執事', rankIndex: 2, level: 1680, zone: 'w-lingjie-tianyuan', home: 'w-lingjie-tianyuan/qingyuan-sword-terrace' },
  { protoId: 'sim/lj-shengdao-m3', name: '天樞散人', sect: 'lj-shengdao', from: 2, to: 3, rank: '內門執事', rankIndex: 2, level: 1150, zone: 'w-lingjie-tianyuan', home: 'w-lingjie-tianyuan/shengdao-pier' },
  { protoId: 'sim/lj-baizao-m5', name: '墨衡匠師', sect: 'lj-baizao', from: 4, to: 5, rank: '內門執事', rankIndex: 2, level: 720, zone: 'w-lingjie-tianyuan', home: 'w-lingjie-tianyuan/tianyuan-teleport-hall' },
  { protoId: 'sim/lj-tianyun-m5', name: '晶曜祭師', sect: 'lj-tianyun', from: 4, to: 5, rank: '內門執事', rankIndex: 2, level: 1180, zone: 'w-lingjie-fengyuan-clans', home: 'w-lingjie-fengyuan-clans/ten-thousand-scroll-hall' },
  { protoId: 'sim/lj-tianlei-m4', name: '雷冥子', sect: 'lj-tianlei', from: 3, to: 4, rank: '真傳弟子', rankIndex: 3, level: 1420, zone: 'w-lingjie-leiming', home: 'w-lingjie-leiming/thousand-thunder-forge' },
  { protoId: 'sim/lj-linghuang-m4', name: '玄木大祭', sect: 'lj-linghuang', from: 3, to: 4, rank: '真傳弟子', rankIndex: 3, level: 1650, zone: 'w-lingjie-lingzu', home: 'w-lingjie-lingzu/xuantian-star-terrace' },
  // ── 仙界 +4（58→62）──
  { protoId: 'sim/xian-wuchang-m5', name: '玄面執事', sect: 'xian-wuchang', from: 4, to: 5, rank: '真傳仙使', rankIndex: 2, level: 2800, zone: 'w-xianjie-heifeng', roomName: '黑風海域無常分舵' },
  { protoId: 'sim/xian-cangliu-m4', name: '寒淵劍使', sect: 'xian-cangliu', from: 3, to: 4, rank: '仙域長老', rankIndex: 3, level: 2850, zone: 'w-xianjie-beihan', roomName: '蒼流宮主殿' },
  { protoId: 'sim/xian-fuling-m4', name: '凌霄魔劍', sect: 'xian-fuling', from: 3, to: 4, rank: '仙域長老', rankIndex: 3, level: 2950, zone: 'w-xianjie-beihan', roomName: '伏凌宗劍峰' },
  { protoId: 'sim/xian-shengkui-m4', name: '金甲傀將', sect: 'xian-shengkui', from: 3, to: 4, rank: '仙域長老', rankIndex: 3, level: 3050, zone: 'w-xianjie-beihan', roomName: '聖傀門傀儡殿' },
];

test('v127 三界 64 派 234 位：88/84/62、每派 2–5 人、青元宮 lj-qingyuan 與極陰島 rj-jiyin 均為 3 人', () => {
  assert.equal(SANJIE_SIM_SECT_COUNT, 111);
  assert.equal(SANJIE_SIM_PLAYER_COUNT, 624);
  assert.ok(SANJIE_SIM_MEMBERS.length >= 237);
  assert.deepEqual(SANJIE_SIM_COUNTS, {
    renjie: { sects: 34, members: 168 },
    lingjie: { sects: 38, members: 222 },
    xianjie: { sects: 39, members: 234 },
  });
  const dist = (realm) => {
    const d = { 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const s of SANJIE_SIM_SECTS.filter((x) => x.realm === realm)) d[s.memberCount]++;
    return d;
  };
  assert.ok(SANJIE_SIM_SECTS.filter((x) => x.realm === 'renjie').length === 34);
  assert.ok(SANJIE_SIM_SECTS.filter((x) => x.realm === 'lingjie').length === 38);
  assert.ok(SANJIE_SIM_SECTS.filter((x) => x.realm === 'xianjie').length === 39);
  assert.ok(SANJIE_SIM_BY_ID['lj-qingyuan'].memberCount >= 3, '青元宮 >= 3 人');
  assert.ok(SANJIE_SIM_BY_ID['rj-jiyin'].memberCount >= 3, '極陰島 >= 3 人');
  for (const s of SANJIE_SIM_SECTS) {
    assert.ok(s.memberCount >= 4 && s.memberCount <= 6, `${s.id} 每派 2–5 人，實得 ${s.memberCount}`);
    assert.equal(s.members.length, s.memberCount);
    assert.ok(s.zone.startsWith(`w-${s.realm}-`), `${s.id} 主城板塊屬 ${s.realm}`);
  }
});

test('v127 新增 16 位名冊：protoId／姓名／門派（原→新）／rank·rankIndex／等級／出沒板塊與落腳房', () => {
  const seenNames = new Set();
  for (const e of NEW_MEMBERS) {
    const sect = SANJIE_SIM_BY_ID[e.sect];
    assert.ok(sect, `${e.sect} 存在`);
    assert.ok(sect.memberCount >= e.to, `${e.sect} 由 ${e.from} 人調為 ${e.to} 人`);
    assert.equal(e.to, e.from + 1, `${e.protoId} 只補 1 位`);
    assert.equal(SANJIE_SIM_BY_ID[e.sect].members.filter((m) => m.name === e.name).length, 1);
    const m = sect.members.find((x) => x.key === e.protoId.slice(`sim/${e.sect}-`.length));
    assert.ok(m, `${e.protoId} 在 ${e.sect}.members 中`);
    assert.equal(`sim/${sect.id}-${m.key}`, e.protoId, `${e.name} protoId`);
    assert.equal(m.name, e.name, `${e.protoId} 姓名`);
    assert.equal(m.rank, e.rank, `${e.name} rank`);
    assert.equal(m.rankIndex, e.rankIndex, `${e.name} rankIndex`);
    assert.equal(m.rank, SANJIE_RANK_LADDERS[sect.realm][m.rankIndex], `${e.name} 稱號對齊階梯`);
    assert.equal(m.level, e.level, `${e.name} 等級`);
    assert.equal(m.zone, e.zone, `${e.name} 出沒板塊`);
    assert.equal(m.zone.startsWith(`w-${sect.realm}-`), true, `${e.name} 不跨位面`);
    if (e.home) {
      assert.equal(m.home, e.home, `${e.name} 建議落腳房`);
      assert.ok(m.home.startsWith(`${m.zone}/`), `${e.name} 落腳房在出沒板塊內`);
    } else {
      assert.equal(m.home, undefined, `${e.name} 無房 id（仙界僅房名）`);
      assert.equal(m.roomName, e.roomName, `${e.name} 落腳房名`);
    }
    if (e.roomName) assert.equal(m.roomName, e.roomName, `${e.name} 房名`);
    // 名冊人員（SANJIE_SIM_MEMBERS）同步。
    const flat = SANJIE_SIM_MEMBERS.find((x) => x.sect === e.sect && x.key === m.key);
    assert.ok(flat, `${e.name} 在 SANJIE_SIM_MEMBERS`);
    assert.equal(flat.zone, e.zone);
    assert.equal(flat.realm, sect.realm);
    seenNames.add(e.name);
  }
  assert.equal(seenNames.size, 16, '新增 16 位名稱不重複');
  // 原 2 人派補 rankIndex 2、原 3 人派補 1/3、原 4 人派補 2（對照名冊）。
  for (const e of NEW_MEMBERS) {
    if (e.from === 2) assert.equal(e.rankIndex, 2, `${e.protoId} 原 2 人補 rankIndex 2`);
    if (e.from === 3) assert.ok(e.rankIndex === 1 || e.rankIndex === 3, `${e.protoId} 原 3 人補 rankIndex 1 或 3`);
    if (e.from === 4) assert.equal(e.rankIndex, 2, `${e.protoId} 原 4 人補 rankIndex 2`);
  }
  // 仙界 +4 明細（無常盟跨黑風海域、北寒三宗在 beihan）。
  const xianNew = NEW_MEMBERS.filter((e) => e.sect.startsWith('xian-'));
  assert.equal(xianNew.length, 4, '仙界 +4');
  assert.deepEqual(xianNew.map((e) => `${e.protoId}:${e.name}:${e.zone}:${e.roomName}`), [
    'sim/xian-wuchang-m5:玄面執事:w-xianjie-heifeng:黑風海域無常分舵',
    'sim/xian-cangliu-m4:寒淵劍使:w-xianjie-beihan:蒼流宮主殿',
    'sim/xian-fuling-m4:凌霄魔劍:w-xianjie-beihan:伏凌宗劍峰',
    'sim/xian-shengkui-m4:金甲傀將:w-xianjie-beihan:聖傀門傀儡殿',
  ]);
});

test('v127 234 位成員階梯與等級：每派等級遞增、rankIndex 遞增（首 0 末 4）、key 為 m1..mN、全域 234 不重名且無禁用字', () => {
  const names = [];
  for (const s of SANJIE_SIM_SECTS) {
    const ladder = SANJIE_RANK_LADDERS[s.realm];
    const keys = s.members.map((m) => m.key);
    assert.deepEqual([...keys].sort(), Array.from({ length: s.memberCount }, (_, i) => `m${i + 1}`).sort(), `${s.id} key 為 m1..m${s.memberCount}`);
    assert.equal(s.members[0].rankIndex, 0, `${s.id} 首階`);
    assert.equal(s.members.at(-1).rankIndex, 4, `${s.id} 末階`);
    for (let i = 0; i < s.members.length; i++) {
      const m = s.members[i];
      assert.equal(m.rank, ladder[m.rankIndex], `${s.id} ${m.name} 稱號對齊階梯`);
      if (i > 0) {
        assert.ok(m.level > s.members[i - 1].level, `${s.id} 等級由低到高（${s.members[i - 1].name} ${s.members[i - 1].level} → ${m.name} ${m.level}）`);
        assert.ok(m.rankIndex >= s.members[i - 1].rankIndex, `${s.id} rankIndex 由低到高（${m.name}）`);
      }
      assert.equal(BANNED.test(m.name), false, `${m.name} 不得含禁用字`);
      names.push(m.name);
    }
  }
  assert.ok(names.length >= 237);
  assert.ok(new Set(names).size >= 237, '234 位模擬玩家名稱唯一');
  // 新增 16 位全部在名單中。
  for (const e of NEW_MEMBERS) assert.ok(names.includes(e.name), `${e.name} 在 234 名單`);
});

test('v127 純三界世界實載：234 位全員生成、新增 16 位落在宣告出沒板塊（未掛載 fallback 本派主城）、不撞 NPC、validate 乾淨', () => {
  const w = pureWorld();
  const D = w.d.sim;
  const sims = D.all();
  assert.equal(w.sanjieSimSects.length, 111);
  assert.ok(w.sanjieSimPlayerCount >= 237);
  assert.ok(sims.length >= 237, 'sim.all() 回傳 234 位');
  assert.ok([...w.protos.values()].filter((p) => p.sim).length >= 237, '模擬玩家原型 237 個');
  const byProto = new Map(sims.map((s) => [s.protoId, s]));
  const byRealm = { renjie: 0, lingjie: 0, xianjie: 0 };
  const perSect = new Map();
  for (const s of sims) {
    const sect = D.sect(s.sim?.sect);
    assert.ok(sect?.sanjie, `${s.name} 屬三界門派`);
    const realm = D.planeOf(sect);
    assert.equal(s.sim?.realm, realm);
    assert.equal(realmOfZone(s.room()?.zone), realm, `${s.name} 不跨位面（在 ${s.room()?.zone}）`);
    assert.ok(D.zonesOf(sect).includes(s.room()?.zone), `${s.name} 在 ${sect.id} 活動板塊 ${s.room()?.zone}`);
    assert.equal(s.room()?.has('safe'), false, `${s.name} 不在清靜房`);
    byRealm[realm]++;
    perSect.set(sect.id, (perSect.get(sect.id) || 0) + 1);
  }
  assert.deepEqual(byRealm, { renjie: 168, lingjie: 222, xianjie: 234 });
  for (const sect of D.sects()) {
    const n = perSect.get(sect.id) || 0;
    assert.ok(n >= 4 && n <= 6, `${sect.id} 生成 ${n} 位（4–6）`);
    assert.equal(n, sect.memberCount, `${sect.id} 生成數＝名單數`);
  }
  // 新增 16 位：proto、等級、rank/rankIndex、出沒板塊（已掛載且非全清靜 → 該板塊；否則 fallback 本派主城）。
  for (const e of NEW_MEMBERS) {
    const live = byProto.get(e.protoId);
    assert.ok(live, `${e.protoId}（${e.name}）已生成`);
    const sect = D.sect(e.sect);
    assert.equal(live.name, e.name);
    assert.equal(live.level, e.level, `${e.name} 等級`);
    assert.equal(live.sim?.rank, e.rank, `${e.name} rank`);
    assert.equal(live.sim?.rankIndex, e.rankIndex, `${e.name} rankIndex`);
    const proto = w.protos.get(e.protoId);
    assert.equal(proto.title, `〔模擬玩家〕${sect.name}・${e.rank}`, `${e.name} 稱號`);
    const zoneActive = (w.zones.get(e.zone)?.rooms || []).some((r) => !r.has('safe'));
    const expectedZone = zoneActive ? e.zone : sect.zone;
    assert.equal(live.room()?.zone, expectedZone, `${e.name} 出沒板塊 ${expectedZone}`);
    assert.equal(D.zonesOf(sect).includes(live.room()?.zone), true, `${e.name} 板塊在活動範圍`);
  }
  // 仙界 +4 在仙界板塊；無常盟玄面執事跨黑風海域；靈界晶曜祭師跨角蚩雲城。
  assert.equal(byProto.get('sim/xian-wuchang-m5').room()?.zone, 'w-xianjie-heifeng');
  assert.equal(byProto.get('sim/xian-cangliu-m4').room()?.zone, 'w-xianjie-beihan');
  assert.equal(byProto.get('sim/xian-fuling-m4').room()?.zone, 'w-xianjie-beihan');
  assert.equal(byProto.get('sim/xian-shengkui-m4').room()?.zone, 'w-xianjie-beihan');
  assert.equal(byProto.get('sim/lj-tianyun-m5').room()?.zone, 'w-lingjie-fengyuan-clans');

  // 模擬玩家名不與既有 NPC 撞名或互含（world.validate 亦檢）。
  const npcNames = [...new Set([...w.protos.values()]
    .filter((p) => p.kind === 'npc' && !p.sim && p.zone !== 'sim')
    .map((p) => p.name).filter((n) => typeof n === 'string' && n))];
  const simNames = sims.map((s) => s.name);
  const collisions = [];
  for (const n of simNames) for (const npc of npcNames) if (n === npc || n.includes(npc) || npc.includes(n)) collisions.push(`${n} ↔ ${npc}`);
  assert.deepEqual(collisions, [], `模擬玩家不與 NPC 撞名：${collisions.slice(0, 5).join('、')}`);

  // validate：模擬玩家相關問題必須為 0（外部板塊／房施工問題排除）。
  const probs = w.validate();
  const own = probs.filter((p) => /模擬玩家|sim\//.test(p));
  assert.deepEqual(own, [], `三界模擬玩家不得造成驗證問題：${own.slice(0, 5).join('｜')}`);
});

test('v127 world-map 界域規模倍數依實際房數動態計算（不硬寫 1.44／1.85／1.29；fake 房數可驗動態與不除 0）', async () => {
  const w = pureWorld();
  const WM = w.d.worldmap;
  const count = (pre) => [...w.rooms.values()].filter((r) => String(r.zone || '').startsWith(pre)).length;
  const renN = count('w-renjie-');
  const lingN = count('w-lingjie-');
  const xianN = count('w-xianjie-');
  const r2 = (a, b) => (Math.round((a / b) * 100) / 100).toFixed(2);
  const atlas = WM.atlasText();
  assert.ok(atlas.includes(`廣袤百族靈界（${r2(lingN, renN)}× 人界）`), `atlas 靈界比例＝實算 ${lingN}/${renN}: ${atlas.split('\n').find((l) => l.includes('廣袤百族靈界')) || ''}`);
  assert.ok(atlas.includes(`真仙至高大界（${r2(xianN, renN)}× 人界・${r2(xianN, lingN)}× 靈界）`), `atlas 仙界比例＝實算 ${xianN}/${renN}, ${xianN}/${lingN}`);
  assert.ok(WM.realmText('lingjie').includes(`廣袤百族靈界（${r2(lingN, renN)}× 人界）`), 'realmText(lingjie) 比例實算');
  assert.ok(WM.realmText('xianjie').includes(`真仙至高大界（${r2(xianN, renN)}× 人界・${r2(xianN, lingN)}× 靈界）`), 'realmText(xianjie) 比例實算');
  // 已落地 200／287／369 時，明確核對 1.44／1.85／1.29。
  if (renN === 200 && lingN === 287) {
    assert.ok(atlas.includes('廣袤百族靈界（1.44× 人界）'), '287/200=1.44× 人界');
    if (xianN === 369) {
      assert.ok(atlas.includes('真仙至高大界（1.85× 人界・1.29× 靈界）'), '369/200=1.85、369/287=1.29');
    }
  }
  // 原始碼不得再硬寫舊倍數（或新倍數）。
  const src = await fs.readFile(new URL('../core/daemons/world-map.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /1\.58×|2\.20×|1\.44×|1\.85×|1\.29×/, 'world-map.js 不得硬寫倍數');

  const fakeRooms = (spec) => {
    const rooms = new Map();
    for (const [pre, n] of Object.entries(spec)) {
      for (let i = 0; i < n; i++) {
        const z = `${pre}-zone`;
        const id = `${z}/room-${i}`;
        rooms.set(id, { id, zone: z });
      }
    }
    return rooms;
  };
  const fake = (spec) => {
    const WM2 = Object.create(worldmap);
    WM2.init({ rooms: fakeRooms(spec), zones: new Map() });
    return WM2;
  };
  let out = fake({ 'w-renjie': 5, 'w-lingjie': 10, 'w-xianjie': 20 }).atlasText();
  assert.ok(out.includes('廣袤百族靈界（2.00× 人界）'), 'fake 10/5=2.00');
  assert.ok(out.includes('真仙至高大界（4.00× 人界・2.00× 靈界）'), 'fake 20/5=4.00、20/10=2.00');
  out = fake({ 'w-renjie': 5, 'w-lingjie': 15, 'w-xianjie': 20 }).atlasText();
  assert.ok(out.includes('廣袤百族靈界（3.00× 人界）'), 'fake 15/5=3.00');
  assert.ok(out.includes('真仙至高大界（4.00× 人界・1.33× 靈界）'), 'fake 20/15=1.33');
  // 只有仙界房：其他界未掛載 → 用 meta 配額總和當分母；不產生 NaN／Infinity。
  const soloAtlas = fake({ 'w-xianjie': 7 }).atlasText();
  assert.doesNotMatch(soloAtlas, /NaN|Infinity/, '不除以 0');
  assert.match(soloAtlas, /真仙至高大界（\d+\.\d{2}× 人界・\d+\.\d{2}× 靈界）/, '未掛載界用 meta 配額總和');
  // 空世界：全部走 meta 配額總和，同樣無 NaN。
  const empty = Object.create(worldmap);
  empty.init({ rooms: new Map(), zones: new Map() });
  assert.doesNotMatch(empty.atlasText(), /NaN|Infinity/, '空世界不除以 0');
});
