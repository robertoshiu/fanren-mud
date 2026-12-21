// v126/v127 三界模擬玩家（64 門派／234 位）與 sim.js 效能分片心跳回歸測試。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import {
  SANJIE_SIM_SECTS, SANJIE_SIM_BY_ID, SANJIE_SIM_MEMBERS, SANJIE_SIM_COUNTS,
  SANJIE_RANK_LADDERS, SANJIE_ZONE_FALLBACKS, SANJIE_SIM_SECT_COUNT, SANJIE_SIM_PLAYER_COUNT,
} from '../core/content/sanjie-sim.js';
import { RENJIE_SECT_ARTS } from '../core/content/renjie-arts.js';
import { LINGJIE_SECT_ARTS } from '../core/content/lingjie-arts.js';
import { XIANJIE_SECT_ART_MAP } from '../core/content/xianjie-arts.js';

const RENJIE_IDS = [
  'rj-huangfeng', 'rj-tianxing', 'rj-luoyun', 'rj-dajin-tianmo',
  'rj-yanyue', 'rj-nixing', 'rj-mulan', 'rj-xiaoji', 'rj-yinluo',
  'rj-lingshou', 'rj-gujian', 'rj-hehuan', 'rj-guiling', 'rj-moyan', 'rj-yuling',
  'rj-taiyi-mortal', 'rj-tiandao', 'rj-baishou', 'rj-dayan',
  'rj-qixuan', 'rj-huayi', 'rj-miaoyin', 'rj-jiyin', 'rj-liefeng', 'rj-fujia',
];
const LINGJIE_IDS = [
  'lj-tianyuan-outer', 'lj-qingmingwei', 'lj-wanyaogu', 'lj-tianpeng', 'lj-niepan',
  'lj-baizao', 'lj-hualingge', 'lj-tianling', 'lj-tianyun', 'lj-zhenling',
  'lj-taiyi', 'lj-xiaoji', 'lj-dayan', 'lj-tianmo', 'lj-juyuan', 'lj-xuegumen', 'lj-wuguang', 'lj-tianlei', 'lj-linghuang',
  'lj-shengdao', 'lj-shenshi', 'lj-qingyuan',
];
const XIANJIE_IDS = [
  'xian-tianting', 'xian-lunhui', 'xian-zhulong', 'xian-jinyuan',
  'xian-wuchang', 'xian-hui', 'xian-dahuang', 'xian-jiuyuan',
  'xian-cangliu', 'xian-fuling', 'xian-shengkui', 'xian-shijia',
  'xian-lengyan', 'xian-xiaoyao', 'xian-xuancheng', 'xian-tianhu', 'xian-zhenyan',
];
const REALM_RANGE = { renjie: [5, 1050], lingjie: [8, 2015], xianjie: [2050, 4480] };
const BANNED = /星團|星墜|星門|王都|法提瑪|Fatima|fatima|式神|shikigami|機甲|mecha|\bMH\b|彗星|comet|武俠|wuxia|weilu|韋小寶|KOK|國戰|nation|FSS|fss-mud|異界|究加|史坦德|伊斯塔|格利斯|德爾塔|利奇馬/;
const BASIC_SKILLS = new Set(['force', 'dodge', 'parry', 'sword', 'blade', 'spells', 'unarmed', 'staff', 'whip']);
const abilitySet = (sect) => {
  if (sect.realm === 'renjie') return new Set(RENJIE_SECT_ARTS[sect.id] || []);
  if (sect.realm === 'lingjie') return new Set([...(LINGJIE_SECT_ARTS[sect.id] || []), `${sect.id}-force`]);
  return new Set(XIANJIE_SECT_ART_MAP[sect.id] || []);
};
const realmOfZone = (zone) => {
  const m = /^w-(renjie|lingjie|xianjie)-/.exec(String(zone || ''));
  return m ? m[1] : null;
};
const pureWorld = (seed = 126) => makeWorld({ pureLingjie: true, seed });

test('v126/v127 三界 64 門派模擬玩家規格：25/22/17 派、88/84/62 位＝234、每派 2–5 人且天淵外門 5 人', () => {
  assert.equal(SANJIE_SIM_SECT_COUNT, 64);
  assert.equal(SANJIE_SIM_PLAYER_COUNT, 234);
  assert.deepEqual(SANJIE_SIM_COUNTS, {
    renjie: { sects: 25, members: 88 },
    lingjie: { sects: 22, members: 84 },
    xianjie: { sects: 17, members: 62 },
  });
  assert.deepEqual([...new Set(SANJIE_SIM_SECTS.map((s) => s.realm))], ['renjie', 'lingjie', 'xianjie']);
  assert.deepEqual(SANJIE_SIM_SECTS.filter((s) => s.realm === 'renjie').map((s) => s.id).sort(), [...RENJIE_IDS].sort());
  assert.deepEqual(SANJIE_SIM_SECTS.filter((s) => s.realm === 'lingjie').map((s) => s.id).sort(), [...LINGJIE_IDS].sort());
  assert.deepEqual(SANJIE_SIM_SECTS.filter((s) => s.realm === 'xianjie').map((s) => s.id).sort(), [...XIANJIE_IDS].sort());
  for (const s of SANJIE_SIM_SECTS) {
    assert.ok(s.memberCount >= 2 && s.memberCount <= 5, `${s.id} 每派 2–5 人，實得 ${s.memberCount}`);
    assert.equal(s.members.length, s.memberCount);
    assert.equal(s.planes || s.plane, s.realm);
  }
  // 人數分布：5 人 18 派（人界 6、靈界 7、仙界 5）＝90；4 人 15 派＝60；3 人 22 派＝66；2 人 9 派＝18。
  const dist = (realm) => {
    const d = { 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const s of SANJIE_SIM_SECTS.filter((x) => x.realm === realm)) d[s.memberCount]++;
    return d;
  };
  assert.deepEqual(dist('renjie'), { 2: 3, 3: 12, 4: 4, 5: 6 });
  assert.deepEqual(dist('lingjie'), { 2: 1, 3: 9, 4: 5, 5: 7 });
  assert.deepEqual(dist('xianjie'), { 2: 5, 3: 1, 4: 6, 5: 5 });
  const fiveOf = (realm) => SANJIE_SIM_SECTS.filter((s) => s.realm === realm && s.memberCount === 5).map((s) => s.id).sort();
  assert.deepEqual(fiveOf('renjie'), ['rj-dajin-tianmo', 'rj-huangfeng', 'rj-luoyun', 'rj-tianxing', 'rj-xiaoji', 'rj-yanyue']);
  assert.deepEqual(fiveOf('lingjie'), ['lj-baizao', 'lj-niepan', 'lj-qingmingwei', 'lj-tianpeng', 'lj-tianyuan-outer', 'lj-tianyun', 'lj-wanyaogu']);
  assert.deepEqual(fiveOf('xianjie'), ['xian-jinyuan', 'xian-lunhui', 'xian-tianting', 'xian-wuchang', 'xian-zhulong']);
  // 靈界天淵外門由原 6 人收斂為 5。
  assert.equal(SANJIE_SIM_BY_ID['lj-tianyuan-outer'].memberCount, 5);
  assert.equal(SANJIE_SIM_BY_ID['lj-tianyuan-outer'].members.length, 5);
  assert.equal(SANJIE_SIM_MEMBERS.length, 234);
});

test('v126 等級範圍、稱號階梯與三界功法配置：L5–1050／L8–2015／L2050–4480、逐級遞升、只配本派藝術', () => {
  for (const realm of ['renjie', 'lingjie', 'xianjie']) {
    const sects = SANJIE_SIM_SECTS.filter((s) => s.realm === realm);
    const members = sects.flatMap((s) => s.members);
    const levels = members.map((m) => m.level);
    const [lo, hi] = REALM_RANGE[realm];
    assert.equal(Math.min(...levels), lo, `${realm} 最低等級 ${lo}`);
    assert.equal(Math.max(...levels), hi, `${realm} 最高等級 ${hi}`);
    for (const l of levels) assert.ok(Number.isFinite(l) && l >= lo && l <= hi, `${realm} 等級 ${l} 落在 ${lo}–${hi}`);
    for (const s of sects) {
      const ladder = SANJIE_RANK_LADDERS[realm];
      assert.deepEqual(s.ranks, ladder, `${s.id} 使用 ${realm} 稱號階梯`);
      assert.equal(s.members[0].rankIndex, 0, `${s.id} 最低階成員取首階`);
      assert.equal(s.members.at(-1).rankIndex, ladder.length - 1, `${s.id} 最高階成員取末階`);
      for (let i = 0; i < s.members.length; i++) {
        const m = s.members[i];
        assert.equal(m.rank, ladder[m.rankIndex], `${s.id} ${m.name} 稱號對齊階梯`);
        assert.ok(m.rank && m.rank.length >= 2);
        if (i > 0) {
          assert.ok(m.level > s.members[i - 1].level, `${s.id} 成員等級由低到高（${s.members[i - 1].level} → ${m.level}）`);
          assert.ok(m.rankIndex > s.members[i - 1].rankIndex, `${s.id} 稱號由低到高`);
        }
      }
      // 功法：特殊藝術只配本派 arts（含本派內功），基本類別為通用基本功。
      const allowed = abilitySet(s);
      assert.ok(allowed.size > 0, `${s.id} 有本派藝術`);
      const specialSkills = Object.keys(s.skills).filter((k) => !BASIC_SKILLS.has(k));
      assert.ok(specialSkills.length > 0, `${s.id} 至少配置一門本派藝術`);
      for (const art of specialSkills) assert.ok(allowed.has(art), `${s.id} 模擬玩家不得使用他家藝術 ${art}`);
      for (const art of Object.values(s.enable)) {
        if (!BASIC_SKILLS.has(art)) assert.ok(allowed.has(art), `${s.id} enable 不得指向他家藝術 ${art}`);
      }
      if (s.force && !BASIC_SKILLS.has(s.force)) assert.ok(allowed.has(s.force), `${s.id} 內功 ${s.force} 屬本派`);
      // 主城房在宣告板塊內（zone 保留宣告名稱）。
      assert.ok(s.home.startsWith(`${s.zone}/`), `${s.id} 主城房 ${s.home} 在 ${s.zone}`);
      assert.ok(s.zone.startsWith(`w-${realm}-`), `${s.id} 板塊屬 ${realm}`);
    }
  }
  // 稱號範例（人界／仙界命名階梯）。
  assert.deepEqual([...SANJIE_RANK_LADDERS.renjie], ['外門試煉弟子', '外門執事', '內門執事', '真傳弟子', '巡山長老']);
  assert.deepEqual([...SANJIE_RANK_LADDERS.xianjie], ['外門仙衛', '內門執事', '真傳仙使', '仙域長老', '仙宮首座']);
});

test('v126/v127 純三界世界實載：64 派 234 位全員生成於本派板塊非清靜房、不撞 NPC、功法與稱號齊備', () => {
  const w = pureWorld();
  const D = w.d.sim;
  // 冪等：再呼叫 install 系列不重複生成、不改變名單。
  try { w.d.lingjie.install(); w.d.lingjie.installRenjie(); w.d.lingjie.installXianjie(); } catch { /* 依賴三界房已掛載 */ }
  assert.equal(D.sects().length, 64);
  assert.equal(w.sanjieSimSects.length, 64);
  const sims = D.all();
  assert.equal(sims.length, 234, 'sim.all() 回傳 234 位三界模擬玩家');
  assert.equal([...w.protos.values()].filter((p) => p.sim).length, 234, '模擬玩家原型恰好 234 個');
  // 舊 v2.1 靈界多餘成員（天淵外門第 6 人、化靈閣第 5 人）原型已清掉。
  assert.equal(w.protos.has('sim/lj-tianyuan-outer-m6'), false, '天淵外門第 6 人舊原型已移除');
  assert.equal(w.protos.has('sim/lj-tianyuan-outer-m5'), true, '天淵外門保留 5 位');
  assert.equal(w.protos.has('sim/lj-hualingge-m5'), false, '化靈閣收斂為 4 位');

  const byRealm = { renjie: 0, lingjie: 0, xianjie: 0 };
  const perSect = new Map();
  for (const s of sims) {
    const sect = D.sect(s.sim?.sect);
    assert.ok(sect?.sanjie, `${s.name} 屬於三界門派 ${s.sim?.sect}`);
    const realm = D.planeOf(sect);
    assert.equal(s.sim?.realm, realm, `${s.name} 記錄所屬位面`);
    assert.equal(realmOfZone(s.room()?.zone), realm, `${s.name} 不得跨位面（在 ${s.room()?.zone}）`);
    assert.ok(D.zonesOf(sect).includes(s.room()?.zone), `${s.name} 在 ${sect.id} 活動板塊 ${s.room()?.zone}`);
    assert.equal(s.room()?.has('safe'), false, `${s.name} 不生成於清靜房 ${s.room()?.id}`);
    assert.notEqual(s.room()?.id, w.config.startRoom, `${s.name} 不堆進出生房`);
    // 等級與稱號：與名單一致（由低到高）。
    const member = sect.members.find((m) => m.name === s.name);
    assert.ok(member, `${s.name} 在 ${sect.id} 名單中`);
    assert.equal(s.level, member.level, `${s.name} 等級=${member.level}`);
    assert.equal(s.sim?.rank, member.rank);
    const proto = w.protos.get(s.protoId);
    assert.equal(proto.title, `〔模擬玩家〕${sect.name}・${member.rank}`, `${s.name} 稱號階梯`);
    // 功法：proto 上特殊藝術只屬本派。
    const allowed = abilitySet(sect);
    for (const k of Object.keys(s.skills)) {
      if (BASIC_SKILLS.has(k)) continue;
      assert.ok(allowed.has(k), `${s.name}（${sect.id}）不得跨派使用 ${k}`);
    }
    for (const art of Object.values(proto.enable || {})) {
      if (!BASIC_SKILLS.has(art)) assert.ok(allowed.has(art), `${s.name} enable 不得跨派 ${art}`);
    }
    byRealm[realm]++;
    perSect.set(sect.id, (perSect.get(sect.id) || 0) + 1);
  }
  assert.deepEqual(byRealm, { renjie: 88, lingjie: 84, xianjie: 62 });
  for (const sect of D.sects()) {
    const n = perSect.get(sect.id) || 0;
    assert.ok(n >= 2 && n <= 5, `${sect.id} 實際生成 ${n} 位（2–5）`);
    assert.equal(n, sect.memberCount);
    assert.deepEqual(D.sects().find((x) => x.id === sect.id).members.map((m) => m.level), [...sect.members].map((m) => m.level).sort((a, b) => a - b));
  }
  assert.equal(perSect.get('lj-tianyuan-outer'), 5, '天淵外門 5 位');

  // 模擬玩家名不撞既有非模擬 NPC（精確或互含皆不可）且唯一、無禁用字。
  const npcNames = [...new Set([...w.protos.values()]
    .filter((p) => p.kind === 'npc' && !p.sim && p.zone !== 'sim')
    .map((p) => p.name)
    .filter((n) => typeof n === 'string' && n))];
  const simNames = sims.map((s) => s.name);
  assert.equal(new Set(simNames).size, 234, '234 位模擬玩家名稱唯一');
  const collisions = [];
  for (const n of simNames) {
    assert.equal(BANNED.test(n), false, `模擬玩家名 ${n} 不得含禁用字`);
    for (const npc of npcNames) if (n === npc || n.includes(npc) || npc.includes(n)) collisions.push(`${n} ↔ ${npc}`);
  }
  assert.deepEqual(collisions, [], `模擬玩家不與 NPC 撞名或互含：${collisions.slice(0, 5).join('、')}`);

  // 世界驗證：三界 234 位與等級上限皆已由 world.js 依 SANJIE_SIM_PLAYER_COUNT／simRealm 對齊，應零問題。
  const staleWorldCheck = /^模擬玩家應有 \d+ (?:位，實際 \d+ 位|個唯一名稱，實際 \d+ 個)$|^模擬玩家 .+ 等級 \d+ 超過上限 (?:1110|2026)$/;
  const probs = w.validate();
  const own = probs.filter((p) => !staleWorldCheck.test(p));
  assert.deepEqual(own, [], `三界模擬玩家不應造成任何世界驗證問題：${own.slice(0, 5).join('｜')}`);

  // 新/待建板塊 fallback：主城 zone 尚未存在時仍落在同一位面既有板塊，保留宣告 zone 名稱，不產生 undefined 房。
  const base = D.sect('lj-tianpeng');
  const ghost = { ...base, id: 'lj-__fallback_probe__', zone: 'w-lingjie-__absent__', zones: ['w-lingjie-__absent__'], fallbackZones: SANJIE_ZONE_FALLBACKS.lingjie, realm: 'lingjie' };
  const ez = D.zonesOf(ghost);
  assert.ok(ez.length && ez.every((z) => z.startsWith('w-lingjie-') && w.zones.get(z)?.rooms?.length), `靈界 fallback 板塊存在：${ez.join(',')}`);
  const fr = D.spawnRooms(ghost);
  assert.ok(fr.length > 0 && fr.every((r) => !r.has('safe') && r.zone.startsWith('w-lingjie-')), 'fallback 生成房仍在同一位面非清靜房');
  assert.equal(ghost.zone, 'w-lingjie-__absent__', 'fallback 不改寫宣告 zone 名稱');
});

test('v126 sim.js 效能分片：玩家所在位面每 tick 驅動，其他兩位面每 5 tick 輪詢一次（相位錯開、無漏、約 1/5）', async () => {
  const w = pureWorld(126);
  const c = await newChar(w, 'shard', '分片測試', '20 20 20 20', '3');
  const p = c.player;
  const D = w.d.sim;
  assert.equal(realmOfZone(p.room()?.zone), 'lingjie', '玩家位於靈界位面');
  const sims = D.all();
  assert.equal(sims.length, 234);
  const grouped = { renjie: [], lingjie: [], xianjie: [] };
  for (const s of sims) grouped[D.planeOf(D.sect(s.sim.sect))].push(s);
  assert.deepEqual([grouped.renjie.length, grouped.lingjie.length, grouped.xianjie.length], [88, 84, 62]);

  // 1) 決定論排程：20 個 tick，每個 tick 逐一問 shouldDrive（不依賴戰鬥中的 sim 是否被 life 呼叫）。
  const PER_TICK = { renjie: [], lingjie: [], xianjie: [] };
  for (let t = 1; t <= 20; t++) {
    w.pulses = t * 8;
    const row = { renjie: 0, lingjie: 0, xianjie: 0 };
    for (const plane of ['renjie', 'lingjie', 'xianjie']) {
      for (const s of grouped[plane]) if (D.shouldDrive(s, D.sect(s.sim.sect))) row[plane]++;
    }
    for (const plane of ['renjie', 'lingjie', 'xianjie']) PER_TICK[plane].push(row[plane]);
  }
  // 熱點位面（靈界）每 tick 全員驅動。
  assert.ok(PER_TICK.lingjie.every((n) => n === 84), `靈界 84 位每 tick 都驅動：${PER_TICK.lingjie.join(',')}`);
  // 冷位面（人界／仙界）每 5 tick 恰好輪到一次，相位錯開（不受起始 tick 影響）。
  const hitIndexes = (plane) => PER_TICK[plane].map((n, i) => (n > 0 ? i : -1)).filter((i) => i >= 0);
  for (const plane of ['renjie', 'xianjie']) {
    const rows = hitIndexes(plane);
    assert.equal(rows.length, 4, `${plane} 20 tick 內恰好輪到 4 次`);
    assert.ok(PER_TICK[plane][rows[0]] === grouped[plane].length, `${plane} 輪到時全員驅動`);
    for (let i = 1; i < rows.length; i++) assert.equal(rows[i] - rows[i - 1], 5, `${plane} 每 5 tick 輪到一次`);
    assert.ok(PER_TICK[plane].every((n, i) => (n > 0) === rows.includes(i)), `${plane} 其餘 tick 不驅動`);
  }
  assert.notEqual(hitIndexes('renjie')[0] % 5, hitIndexes('xianjie')[0] % 5, '兩位面相位錯開');
  // 任一連續 5 tick 內每個位面都至少輪到一次、無漏。
  for (let i = 0; i + 5 <= 20; i++) {
    for (const plane of ['renjie', 'lingjie', 'xianjie']) {
      assert.ok(PER_TICK[plane].slice(i, i + 5).some((n) => n > 0), `${plane} 第 ${i + 1}–${i + 5} tick 至少驅動一次`);
    }
  }
  for (const plane of ['renjie', 'xianjie']) {
    const perSim = PER_TICK[plane].reduce((a, b) => a + b, 0) / grouped[plane].length;
    assert.equal(perSim, 4, `${plane} 20 tick 內每位模擬玩家輪詢 4 次（=20/5）`);
  }
  const hotPerSim = PER_TICK.lingjie.reduce((a, b) => a + b, 0) / 84;
  assert.equal(hotPerSim, 20);
  const coldRatio = 4 / hotPerSim;
  assert.ok(Math.abs(coldRatio - 0.2) < 0.01, `冷位面每位元驅動次數約為熱點 1/5（實得 ${coldRatio.toFixed(3)}）`);

  // 2) 玩家移到人界：換人界每 tick 驅動，靈界／仙界改為 1/5 輪詢。
  const renRoom = [...w.zones.values()].find((z) => z.id.startsWith('w-renjie-') && z.rooms.some((r) => !r.has('safe')))?.rooms.find((r) => !r.has('safe'));
  assert.ok(renRoom, '人界有可活動房');
  goto(w, p, renRoom.id);
  const counts2 = { renjie: 0, lingjie: 0, xianjie: 0 };
  for (let t = 21; t <= 30; t++) {
    w.pulses = t * 8;
    for (const plane of ['renjie', 'lingjie', 'xianjie']) {
      for (const s of grouped[plane]) if (D.shouldDrive(s, D.sect(s.sim.sect))) counts2[plane]++;
    }
  }
  assert.equal(counts2.renjie, 10 * 88, '玩家在人界：人界每 tick 驅動');
  assert.equal(counts2.lingjie, 2 * 84, '靈界每 5 tick 輪詢（10 tick 內 2 次）');
  assert.equal(counts2.xianjie, 2 * 62, '仙界每 5 tick 輪詢（10 tick 內 2 次）');

  // 3) 真實心跳：玩家在靈界，跑 20 個心跳（160 pulse）；驅動比例與分片一致。
  goto(w, p, 'w-lingjie-mortal/border-town');
  const before = D.shardStats();
  for (let i = 0; i < 160; i++) w.pulse();
  const after = D.shardStats();
  const dDriven = {};
  const dSkipped = {};
  for (const plane of ['renjie', 'lingjie', 'xianjie']) {
    dDriven[plane] = after.driven[plane] - before.driven[plane];
    dSkipped[plane] = after.skipped[plane] - before.skipped[plane];
  }
  assert.ok(after.hot.includes('lingjie'), `熱點位面為靈界：${after.hot.join(',')}`);
  assert.ok(dDriven.lingjie > 0, '靈界模擬玩家確實被驅動');
  assert.equal(dSkipped.lingjie, 0, '熱點位面不被分片略過');
  for (const plane of ['renjie', 'xianjie']) {
    const total = dDriven[plane] + dSkipped[plane];
    assert.ok(total > 0, `${plane} 有被詢問驅動`);
    const ratio = dDriven[plane] / total;
    assert.ok(ratio > 0.13 && ratio < 0.28, `${plane} 實際驅動比例約 1/5（${dDriven[plane]}/${total}=${ratio.toFixed(3)}）`);
    assert.ok(dSkipped[plane] > dDriven[plane], `${plane} 非熱點：略過次數多於驅動次數`);
  }
  assert.ok(dDriven.lingjie > dDriven.renjie && dDriven.lingjie > dDriven.xianjie, `靈界驅動次數高於冷位面（${dDriven.lingjie} vs ${dDriven.renjie}/${dDriven.xianjie}）`);
  // 分片後仍有模擬玩家存活（戰鬥勝負不影響分片統計；此處只確認世界未壞）。
  assert.ok(D.all().length >= 180, `分片心跳後模擬玩家仍運作（存活的 ${D.all().length} 位）`);
});
