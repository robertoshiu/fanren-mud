// fanren-mud／《凡人修仙傳・靈界篇》續作完整驗收：
// 境界階梯、三出身與 HMAC 匯入、32 房／12 勢力／45 模擬玩家、驚蟄十二變、三槽傀儡、
// 神識海、第二本命槽與四寶連攜、梵聖涅槃三變、洗靈池、四大主線、guide／help 與仙界預留。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto, makeClient } from './helpers.js';
import {
  FANREN_LEVEL_CAP, LINGJIE_LEVEL_CAP, IMMORTAL_LEVEL_CAP, ACTIVE_LEVEL_CAP,
  LINGJIE_REALMS, LINGJIE_REALM_STAGES, LINGJIE_REALMS_CONTINUATION, IMMORTAL_REALMS,
  ALL_REALMS, PLANES, fanrenRealmOf, fanrenStageOf, activeLevelCap, isImmortalLevel,
  immortalRealmOf,
} from '../core/fanren-realms.js';
import {
  REALM_CAPS, LINGJIE_REALM_CAPS, IMMORTAL_REALM_CAPS, REALM_CAPS_FULL,
  getRealmInfo, getFullRealmInfo, getCurrentRealmCap,
} from '../core/daemons/leveling.js';
import {
  LEVEL_DIFF_CLAMP, LINGJIE_LEVEL_DIFF_CLAMP, rawLevelGap, levelGap, levelFactor, levelInfo, bixieMultiplier,
} from '../core/daemons/combat.js';
import lingjieDaemon, {
  LINGJIE_ORIGINS, LINGJIE_HINTS, MALIANG_CHECKLIST, START_ASCENDED, START_LOCAL, START_IMMORTAL_DAIS, WASH_ROOM,
} from '../core/daemons/lingjie.js';
import {
  LINGJIE_ZONES, LINGJIE_NPC_PROTOS, LINGJIE_ITEM_IDS,
} from '../core/content/lingjie-world.js';
import {
  LINGJIE_SECTS, LINGJIE_SECT_FAMILIES, LINGJIE_SECT_MASTERS, LINGJIE_SIM_SECTS,
  LINGJIE_SIM_MEMBERS, LINGJIE_SIM_PLAYER_COUNT, IMMORTAL_SECT_SPECS,
  RESERVED_IMMORTAL_PLAYER_COUNT, TOTAL_FACTIONS, LINGJIE_SECT_FORCES,
} from '../core/content/lingjie-sects.js';
import {
  JINGZHE_FORMS, JINGZHE_ALTERNATES, JINGZHE_BLOOD_ITEMS, WASH_SPIRIT_POOL,
  FANSHENG_NIRVANA, LINGJIE_UNITS, LINGJIE_ACTIVE_PETS, LINGJIE_SEA_PETS,
  LINGJIE_EXTRA_WHEEL, GENERIC_TRUE_BLOOD, IMMORTAL_RESERVED,
} from '../core/content/lingjie-forms.js';
import { LINGJIE_STORIES, LINGJIE_STORY_META, LINGJIE_STORY_IDS } from '../core/content/lingjie-stories.js';
import { LINGJIE_HELP_TOPICS } from '../core/content/lingjie-help.js';
import { EXPECTED_SIM_PLAYERS } from '../core/world.js';
import { FAMILIES } from '../core/realms.js';

const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');

test('靈界／仙界境界階梯：L1–L2026 現行、L2027–L4599 預留，7 列境界表與動態鎖頂', () => {
  assert.equal(FANREN_LEVEL_CAP, 1110, '舊人界常數保持相容');
  assert.equal(LINGJIE_LEVEL_CAP, 2026);
  assert.equal(IMMORTAL_LEVEL_CAP, 4599);
  assert.equal(ACTIVE_LEVEL_CAP, 4599);
  assert.equal(activeLevelCap('lingjie'), 2026);
  assert.equal(activeLevelCap('xianjie'), 4599);
  assert.deepEqual(LINGJIE_REALM_STAGES.map((r) => [r.name, r.min, r.max]), [
    ['凡人', 1, 19], ['練氣', 20, 229], ['築基', 230, 458], ['結丹', 459, 665],
    ['元嬰', 666, 986], ['化神', 987, 1110], ['煉虛', 1111, 1368], ['合體', 1369, 1687], ['大乘', 1688, 2026],
  ]);
  assert.deepEqual(LINGJIE_REALMS_CONTINUATION.map((r) => [r.name, r.min, r.max]), [
    ['煉虛', 1111, 1368], ['合體', 1369, 1687], ['大乘', 1688, 2026],
  ]);
  assert.deepEqual(IMMORTAL_REALMS.map((r) => [r.name, r.min, r.max, r.active]), [
    ['真仙', 2027, 2344, true], ['金仙', 2345, 2788, true], ['太乙', 2789, 3455, true],
    ['大羅', 3456, 4320, true], ['道祖', 4321, 4599, true],
  ]);
  assert.equal(ALL_REALMS.length, 14);
  for (const [L, stage] of [[1, '凡人初期'], [19, '凡人圓滿'], [20, '練氣初期'], [216, '練氣圓滿'], [230, '築基初期'],
    [458, '築基圓滿'], [987, '化神初期'], [1110, '化神圓滿'],
    [1111, '煉虛初期'], [1368, '煉虛圓滿'], [1688, '大乘初期'], [2026, '大乘圓滿'], [2027, '真仙初期'], [4599, '道祖圓滿']]) {
    assert.equal(fanrenStageOf(L), stage, `L${L} 境界`);
  }
  assert.equal(isImmortalLevel(2026), false);
  assert.equal(isImmortalLevel(2027), true);
  assert.equal(immortalRealmOf(2500).name, '金仙');
  assert.equal(fanrenRealmOf(4600).id, 'daozu', '境界查詢夾在全宇宙上限');
  assert.equal(PLANES.lingjie.active, true);
  assert.equal(PLANES.xianjie.active, true);
  assert.equal(PLANES.xianjie.expRate, 10);
  assert.equal(PLANES.xianjie.currency, '仙元石');
  assert.equal(PLANES.xianjie.powerUnit, '仙靈力');
  assert.equal(TOTAL_FACTIONS, 31, '22 靈界＋9 仙界勢力');
  assert.equal(RESERVED_IMMORTAL_PLAYER_COUNT, 36);
});

test('越級鎖頂表：現行 458→2026、仙界五階預留、±50 前向 clamp 與舊 ±45 並存', async () => {
  assert.deepEqual(LINGJIE_REALM_CAPS.map((r) => r.cap), [19, 229, 458, 665, 986, 1110, 1368, 1687, 2026]);
  assert.deepEqual(IMMORTAL_REALM_CAPS.map((r) => r.cap), [2344, 2788, 3455, 4320, 4599]);
  assert.deepEqual(REALM_CAPS_FULL.map((r) => r.cap), [19, 229, 458, 665, 986, 1110, 1368, 1687, 2026, 2344, 2788, 3455, 4320, 4599]);
  assert.equal(REALM_CAPS.length, 7, '舊 REALM_CAPS 保持舊語意');
  assert.equal(getRealmInfo(2026).cap, 4599);
  assert.equal(getFullRealmInfo(2026).cap, 2026);
  assert.equal(getFullRealmInfo(2026).next, 2027);
  assert.equal(getFullRealmInfo(2027).key, 'zhenxian');
  assert.equal(levelInfo(1500).cap, 2026);
  assert.equal(levelInfo(1500).realmName, '合體');
  assert.equal(levelInfo(1200).realmName, '煉虛');
  assert.equal(levelInfo(2500).cap, 4599);
  assert.equal(levelInfo(2500).realmName, '金仙');
  assert.equal(LEVEL_DIFF_CLAMP, 45);
  assert.equal(LINGJIE_LEVEL_DIFF_CLAMP, 50);
  // L<=1110 舊 clamp ±45 不變；靈界起 ±50。
  assert.equal(rawLevelGap(1110, 1000), 45);
  assert.equal(rawLevelGap(1800, 1500), 50);
  assert.equal(rawLevelGap(1500, 1800), -50);
  assert.equal(levelGap(1650, 1500), 50, '合體同境上限 50');
  assert.equal(levelGap(1800, 1700), 50, '大乘同境上限 50');
  assert.ok(levelGap(2400, 1500) > 50, '跨大境界另加壓制差');
  assert.equal(levelGap(4599, 4321), 50);
  for (const [a, b] of [[2026, 1], [1, 2026], [4599, 1], [1, 4599], [2344, 2345], [1688, 2026]]) {
    const f = levelFactor(a, b);
    assert.ok(Number.isFinite(f) && f >= 0.25 && f <= 2.2, `${a}→${b} 傷害係數有限且夾在 0.25–2.2`);
  }
  // 動態玩家：靈界玩家 L2021 斬 L2100（差 79）；3 成收斂 +23，鎖頂 2026，溢出 +35 破境契機（上限 35）。
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  p.breakthroughBonus = 0;
  w.d.lingjie.startAscended(p, 'wind');
  w.d.leveling.setLevel(p, 2021);
  const r = w.d.leveling.onEnemyDefeated(p, { name: '真仙餘波', protoId: 'test/high', level: 2100 }, 1);
  assert.equal(r.leaped, true);
  assert.equal(r.rawJump, 23);
  assert.equal(r.target, 2026);
  assert.equal(p.level, 2026);
  assert.equal(p.breakthroughBonus, 35);
  // 舊玩家同一場景仍用 L4599 仙界前上限（相容既有 v99）。
  const w2 = makeWorld();
  const c2 = await newChar(w2);
  w2.d.leveling.setLevel(c2.player, 2021);
  w2.d.leveling.onEnemyDefeated(c2.player, { name: '強敵', protoId: 'test/old', level: 2100 }, 1);
  assert.equal(c2.player.level, 2044, '未踏入靈界篇的舊進度不被新上限截斷（L2021 打 L2100 差 79 → +23）');
});

test('靈界拓樸 v1.27/v130：14 大板塊 315 房、全 aura spirit_rich、各板塊內互逆相連＋傳送陣跨域', () => {
  const w = makeWorld();
  assert.equal(w.zones.has('w-lingjie-mortal'), false, '預設舊世界不預載靈界（保持 823 房）');
  w.d.lingjie.install();
  assert.equal(w.lingjieInstalled, true);
  assert.equal(LINGJIE_ZONES.length, 14);
  assert.deepEqual(LINGJIE_ZONES.map((z) => z.id), ['w-lingjie-mortal', 'w-lingjie-tianyuan', 'w-lingjie-feiling', 'w-lingjie-fengyuan-clans', 'w-lingjie-diyuan', 'w-lingjie-leiming', 'w-lingjie-xuetian', 'w-lingjie-lingzu', 'w-lingjie-wilds', 'w-lingjie-guanghan', 'w-lingjie-minghe', 'w-lingjie-mojie', 'w-lingjie-tianling', 'w-lingjie-dajin-sects']);
const quotas = { 'w-lingjie-mortal': 16, 'w-lingjie-tianyuan': 24, 'w-lingjie-feiling': 22, 'w-lingjie-fengyuan-clans': 22, 'w-lingjie-diyuan': 22, 'w-lingjie-leiming': 24, 'w-lingjie-xuetian': 29, 'w-lingjie-lingzu': 24, 'w-lingjie-wilds': 29, 'w-lingjie-guanghan': 18, 'w-lingjie-minghe': 19, 'w-lingjie-mojie': 28, 'w-lingjie-tianling': 18, 'w-lingjie-dajin-sects': 20 };
  let rooms = 0;
  for (const zone of LINGJIE_ZONES) {
    assert.equal(zone.arena, undefined);
    const ids = Object.keys(zone.rooms);
    assert.equal(ids.length, quotas[zone.id], `${zone.id} 房數符合 v2.1`);
    assert.equal(zone.aura, 'spirit_rich');
    for (const rid of ids) {
      const r = zone.rooms[rid];
      assert.equal(r.aura, 'spirit_rich', `${zone.id}/${rid} aura`);
      assert.ok(r.flags.includes('spirit_rich'));
      assert.ok(r.desc.length > 30 && Object.keys(r.details).length >= 2);
      assert.ok(r.spawns.length >= 1, `${rid} 有生怪`);
    }
    for (const room of w.zones.get(zone.id).rooms) {
      assert.equal(room.aura, 'spirit_rich');
      assert.ok(Object.keys(room.exits).length >= 1, `${room.id} 有出口`);
      for (const to of Object.values(room.exits)) {
        const back = Object.entries(w.room(to)?.exits || {}).some(([, from]) => from === room.id);
        assert.ok(back, `${room.id} → ${to} 必須有互逆出口`);
      }
      rooms++;
    }
  }
assert.equal(rooms, 315);
assert.equal(w.rooms.size, 823 + 315, '舊 823＋靈界 315 房');
  // v2.2：普通 exits 只在各自板塊內，各板塊自身連通；跨板塊必須經 room.portals 傳送陣。
  for (const z of w.zones.values()) {
    if (!z.id.startsWith('w-lingjie-')) continue;
    const seen = new Set([z.rooms[0].id]);
    const q = [z.rooms[0].id];
    while (q.length) for (const to of Object.values(w.room(q.shift()).exits)) {
      assert.equal(w.room(to).zone, z.id, '普通出口不得跨板塊');
      if (!seen.has(to)) { seen.add(to); q.push(to); }
    }
    assert.equal(seen.size, z.rooms.length, `${z.id} 全板塊可達`);
  }
  const seen = new Set([START_LOCAL]);
  const q = [START_LOCAL];
  while (q.length) {
    const room = w.room(q.shift());
    for (const to of [...Object.values(room.exits), ...(room.portals || []).map((po) => po.to)]) if (!seen.has(to)) { seen.add(to); q.push(to); }
  }
assert.equal(seen.size, 315);
  assert.ok(seen.has(START_IMMORTAL_DAIS));
  for (const name of ['人族邊陲小鎮', '靈氣藥田', '外城傳送廣場', '靈界飛昇台', '天淵城・外城坊市', '天淵城・青冥衛任務殿',
    '天淵城・百造閣', '地淵妖巢', '雷鳴渡口', '雷鳴大陸・洗靈池', '廣寒界殘門', '蠻荒八族邊境', '八荒山・真靈王殿',
    '真靈血池遺址', '雷鵬神禽古巢遺址', '上古真靈禁地', '蠻荒古傳送壇', '跨族集結營', '魔劫前線戰場',
    '魔界聖域入口・涅槃始祖殿', '魔界聖域・寶花始祖行宮', '魔界聖域・元魘始祖魔域', '天淵城・青元行宮',
    '靈皇聖殿', '風元大陸・血祭祭壇', '飛昇仙界接引台']) {
    assert.ok([...w.rooms.values()].some((r) => r.name === name), `房間 ${name}`);
  }
});

test('22 可加入門派×99 位全等級模擬玩家：員額／代表姓名／師尊／零重名與 321 位全服驗證', () => {
  const ids = ['lj-tianyuan-outer', 'lj-taiyi', 'lj-xiaoji', 'lj-dayan', 'lj-tianmo', 'lj-wanyaogu', 'lj-hualingge', 'lj-qingmingwei', 'lj-baizao', 'lj-juyuan', 'lj-xuegumen', 'lj-tianling', 'lj-tianpeng', 'lj-wuguang', 'lj-tianlei', 'lj-shengdao', 'lj-linghuang', 'lj-tianyun', 'lj-zhenling', 'lj-shenshi', 'lj-qingyuan', 'lj-niepan'];
  assert.equal(LINGJIE_SECTS.length, 22);
  assert.deepEqual(LINGJIE_SECTS.map((s) => s.id), ids);
  assert.deepEqual(LINGJIE_SECTS.map((s) => s.memberCount), [6, 5, 5, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 4, 4, 4, 5, 4, 4, 4, 5, 4]);
  assert.equal(LINGJIE_SIM_PLAYER_COUNT, 99);
  assert.equal(LINGJIE_SIM_MEMBERS.length, 99);
  assert.equal(new Set(LINGJIE_SIM_MEMBERS.map((m) => m.name)).size, 99);
  assert.equal(Object.keys(LINGJIE_SECT_FAMILIES).length, 22);
  assert.equal(LINGJIE_SECT_MASTERS.length, 22);
  assert.equal(Object.keys(LINGJIE_SECT_FORCES).length, 24, '22 派內功＋寶花、元魘兩支傳承');
  for (const name of ['柳水兒', '白果兒', '白鳳', '黑鄂', '幻月散人']) assert.ok(LINGJIE_SIM_MEMBERS.some((m) => m.name === name), `保留舊靈界模擬玩家 ${name}`);
  assert.ok(LINGJIE_SECTS.slice(0, 7).every((s) => s.minLevel === 1), 'L1 可選七大門派');
  assert.deepEqual(LINGJIE_SECTS.slice(0, 7).map((s) => s.name), ['天淵外門', '靈界・太一門（大晉正脈）', '靈界・小極宮（大晉冰脈）', '靈界・大衍神宗（大晉神識）', '靈界・天魔宗（大晉魔脈）', '萬妖谷', '靈族・化靈閣']);
  assert.equal(IMMORTAL_SECT_SPECS.length, 9);
  assert.deepEqual(IMMORTAL_SECT_SPECS.map((s) => s.players), [4, 4, 4, 4, 4, 4, 4, 4, 4]);
  assert.ok(IMMORTAL_SECT_SPECS.some((s) => s.name === '輪迴殿' && s.law === '輪迴法則'));

  const w = makeWorld();
  w.d.lingjie.install();
  assert.equal(w.d.sim.sects().length, 103 + 22, '103 舊＋22 靈界派');
  assert.equal(w.d.sim.all().length, EXPECTED_SIM_PLAYERS + 99);
  assert.equal(w.d.sim.all().length, 321);
  assert.equal(EXPECTED_SIM_PLAYERS, 222);
  const simNames = w.d.sim.all().map((s) => s.name);
  for (const sect of LINGJIE_SIM_SECTS) {
    assert.ok(sect.members.length >= 4 && sect.members.length <= 6);
    assert.equal(sect.members.length, LINGJIE_SECTS.find((s) => s.id === sect.id).memberCount);
    for (const m of sect.members) assert.ok(w.protos.has(`sim/${sect.id}-${m.key}`));
    for (const m of sect.members) assert.ok(simNames.includes(m.name), `模擬玩家 ${m.name} 已生成`);
  }
  const ljLevels = w.d.sim.all().filter((l) => l.sim?.lingjie).map((l) => l.level);
  assert.equal(Math.min(...ljLevels), 15);
  assert.equal(Math.max(...ljLevels), 2010);
  assert.deepEqual(w.validate(), [], '世界驗證零問題（含 321 位模擬玩家零重名／互含）');
  // 12 位師尊 NPC 與門派師承、可拜師、可學習。
  for (const sm of LINGJIE_SECT_MASTERS) {
    const npc = [...w.protos.values()].find((p) => p.kind === 'npc' && p.master?.family === sm.family);
    assert.ok(npc, `${sm.family} 師尊`);
    assert.ok(w.content.skills[sm.force], `${sm.force} 內功已注入`);
    assert.ok(npc.master.teaches[sm.force] > 0);
    assert.ok(w.room(sm.room), `${sm.family} 師門駐地`);
  }
  // 仙界 9 派只預留，不安裝為現行可拜師。
  for (const s of IMMORTAL_SECT_SPECS) assert.equal(FAMILIES[s.id], undefined, `仙界 ${s.name} 不列入現行 FAMILIES`);
  for (const s of LINGJIE_SECTS) assert.ok(FAMILIES[s.id], `靈界 ${s.name} 已列入 FAMILIES`);
});

test('核心人物與超十級雷鵬、三始祖、血祭魔王馬良：等級／稱號／可擊殺與掉落完整', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  w.d.lingjie.startAscended(c.player, 'zhen');
  const must = {
    'w-lingjie-wilds/leipeng': ['雷鵬', 1560, '超十級'],
    'w-lingjie-tianyuan/jin-qing': ['金青', 1320, '青冥衛'],
    'w-lingjie-tianyuan/long-jia-laozu': ['隴家老祖', 1480, '合體'],
    'w-lingjie-mojie/mo-jianli': ['莫簡離', 1820, '大乘'],
    'w-lingjie-mojie/han-li-dacheng': ['韓立', 1995, '青元宮'],
    'w-lingjie-mojie/xiedaoren': ['蟹道人', 1940, '偽仙傀儡'],
    'w-lingjie-mojie/huoxuzi': ['火須子', 1860, '火'],
    'w-lingjie-mojie/moguang': ['魔光', 1850, '天外魔君'],
    'w-lingjie-wilds/baize': ['白澤', 1920, '真靈王'],
    'w-lingjie-wilds/yuemiao': ['岳冕', 1910, '鯤鵬'],
    'w-lingjie-wilds/moyu': ['墨玉', 1900, '貔貅'],
    'w-lingjie-wilds/shanyue-juyuan': ['山嶽巨猿', 1890, '真靈王'],
    'w-lingjie-wilds/liuqi': ['柳岐', 1875, '九尾仙狐'],
    'w-lingjie-wilds/luohou': ['羅睺', 1865, '真靈王'],
    'w-lingjie-wilds/zhuya': ['朱厭', 1845, '真靈王'],
    'w-lingjie-wilds/taowu': ['檮杌', 1830, '真靈王'],
    'w-lingjie-mojie/niepan-shizu': ['涅槃始祖', 1965, '始祖'],
    'w-lingjie-mojie/baohua-shizu': ['寶花始祖', 1930, '始祖'],
    'w-lingjie-mojie/yuanyan-shizu': ['元魘始祖', 1900, '始祖'],
    'w-lingjie-mojie/maliang': ['馬良', 2026, '血祭魔王'],
  };
  for (const [id, [name, level, title]] of Object.entries(must)) {
    const p = w.protos.get(id);
    assert.ok(p, `${id} 存在`);
    assert.equal(p.name, name);
    assert.equal(p.level, level);
    assert.ok(`${p.title} ${p.name} ${p.desc}`.includes(title), `${id} 稱號／描述含 ${title}`);
    assert.ok(p.desc.length > 30);
    assert.ok(Object.keys(p.ask).length >= 3, `${id} 至少 3 問答`);
    assert.ok(p.abilities.length >= 2, `${id} 至少 2 神通`);
    assert.ok(p.drops.length >= 1, `${id} 有掉落`);
    const wp = w.protos.get(p.weapon);
    assert.ok(wp?.weapon, `${id} 兵器 ${p.weapon} 可解析`);
    for (const d of p.drops) assert.ok(w.protos.has(w.resolveId(p.zone, d.item)), `${id} drop ${d.item}`);
  }
  // 雷鵬是超十級真靈神獸，必掉雷鵬真血與雷道極品真羽；馬良必掉真仙魔血。
  assert.ok(w.protos.get('w-lingjie-wilds/leipeng').drops.some((d) => d.item === 'w-lingjie-wilds/leipeng-zhenxue' && d.chance === 1));
  assert.ok(w.protos.get('w-lingjie-wilds/leipeng').drops.some((d) => d.item.endsWith('leipeng-zhenyu')));
  assert.ok(w.protos.get('w-lingjie-mojie/maliang').drops.some((d) => d.item.endsWith('maliang-zhenxue') && d.chance === 1));
  assert.ok(w.protos.get('w-lingjie-mojie/maliang').flags.includes('final-boss'));
  assert.equal(w.protos.get('w-lingjie-mojie/maliang').weapon, 'w-lingjie-mojie/maliang-xueji-dao');
  // 道具 tier: immortal 與 laws 預留欄位。
  const maliangXue = w.protos.get('w-lingjie-mojie/maliang-zhenxue');
  assert.equal(maliangXue.tier, 'immortal');
  assert.deepEqual(maliangXue.laws, []);
  const xt = w.protos.get('w-lingjie-tianyuan/xuantian-zhanling-jian');
  assert.equal(xt.tier, 'immortal');
  assert.ok(Array.isArray(xt.laws));
});

test('三出身：預設飛昇新檔 L987／本土凡人 L1 與 3x–5x 加速／創角選單 4–6', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  const before = { rooms: w.rooms.size, sims: w.d.sim.all().length };
  const out = w.d.lingjie.startAscended(p, 'wind');
  assert.match(out, /預設飛昇新檔/);
  assert.equal(p.origin, 'fanren-ascended');
  assert.equal(p.level, 987);
  assert.equal(p.fanren.level, 987);
  assert.equal(fanrenStageOf(p.level), '化神初期');
  assert.equal(p.room().id, START_ASCENDED);
  assert.equal(p.fanren.root.id, 'wind');
  assert.equal(p.fanren.bottle.liquid, 5);
  assert.equal(p.fanren.fabao.natal.name, '基礎本命飛劍');
  assert.equal(p.fanren.fabao.natal.count, 1);
  assert.equal(p.fanren.slots[0].name, '銀罡傀儡');
  assert.equal((p.fanren.slots[0].hp), 7000);
  const shorts = p.inv.map((it) => it.protoId.split('/').pop());
  for (const k of ['huashen-robe', 'huashen-crown', 'huashen-boots', 'huashen-belt', 'huashen-sword', 'yingang-lingxin']) assert.ok(shorts.includes(k), `配發 ${k}`);
  assert.equal(p.equip.body?.protoId, 'w-lingjie-tianyuan/huashen-robe');
  assert.equal(p.equip.weapon?.protoId, 'w-lingjie-tianyuan/huashen-sword');
  assert.equal(w.d.lingjie.cultivationMultiplier(p), 1, '非本土凡人無加速');
  assert.equal(before.rooms, 823);
  assert.equal(before.sims, 222);
assert.equal(w.rooms.size, 823 + 315, '舊 823＋靈界 315 房');
  assert.equal(w.d.sim.all().length, 321, '延遲載入 99 位靈界模擬玩家');
  assert.deepEqual(w.validate(), []);

  // 本土凡人新檔直接由 initializePlayer 測（創角互動另行覆蓋）
  const w2 = makeWorld();
  const c2 = await newChar(w2);
  const p2 = c2.player;
  const out2 = w2.d.lingjie.startLocal(p2, '');
  assert.match(out2, /靈界本土凡人檔/);
  assert.equal(p2.origin, 'fanren-mortal');
  assert.equal(p2.level, 1);
  assert.equal(p2.room().id, START_LOCAL);
  assert.equal(p2.fanren.root, null);
  assert.equal(p2.food, p2.maxFood, '凡人開局飽食');
  assert.equal(p2.water, p2.maxWater, '凡人開局飲水');
  for (const name of ['靈米餅', '靈泉葫蘆', '粗布麻衣', '桃木劍', '辟穀丹', '凡階淬體藥散', '低階妖血']) assert.ok(p2.inv.some((it) => it.name === name), `凡人開局配給 ${name}`);
  assert.equal(w2.d.lingjie.cultivationMultiplier(p2), 3);
  goto(w2, p2, 'w-lingjie-mortal/clan-root-hall');
  assert.match(strip(await c2.cmd('linggen test thunder')), /雷靈根/);
  assert.equal(p2.fanren.root.id, 'thunder', '本土凡人在世家測靈廳覺醒靈根');
  w2.d.fanren.setLevel(p2, 151);
  assert.equal(w2.d.lingjie.cultivationMultiplier(p2), 4);
  w2.d.fanren.setLevel(p2, 301);
  assert.equal(w2.d.lingjie.cultivationMultiplier(p2), 5);
  w2.d.fanren.setLevel(p2, 500);
  assert.equal(w2.d.lingjie.cultivationMultiplier(p2), 5);
  assert.match(w2.d.lingjie.statusText(p2), /L1–L458|本土凡人|3x–5x|靈界靈氣/);

  // 創角選單：1–3 舊星團、4–6 靈界三出身，含比較表。
  const w3 = makeWorld();
  const cl = makeClient(w3);
  await cl.cmd('menutest');
  await cl.cmd('y'); await cl.cmd('abcde'); await cl.cmd('abcde'); await cl.cmd('選單測試');
  await cl.cmd('1'); await cl.cmd('20 20 20 20');
  const confirm = strip(await cl.cmd('y'));
  for (const s of ['本傳飛昇匯入檔', 'L987–L1110', '預設飛昇新檔', 'L987', '靈界本土凡人檔', 'L1', '3x–5x', 'HMAC', '下界武道真意', '同階靈寶']) {
    assert.ok(confirm.includes(s), `創角比較表含 ${s}`);
  }
});

test('本傳 HMAC 飛昇玉簡匯入：全額繼承資產、下界武道真意 +5%、錯誤簽章／等級拒絕且不落地', async () => {
  const w0 = makeWorld();
  const c0 = await newChar(w0, 'jadeowner', '玉簡主人');
  const p0 = c0.player;
  const F = w0.d.fanren;
  goto(w0, p0, 'w-fanren-human/tainan-market');
  F.testRoot(p0, 'wind');
  F.setLevel(p0, 987);
  p0.quests.linesDone.push('w-fanren-jixiao');
  p0.skills['xianglong-zhang'] = 888; // 本傳武俠招式：不得被飛昇玉簡帶走
  p0.fanren.bottle.liquid = 7;
  F.deploy(p0, '1 天煞魔屍'); F.deploy(p0, '2 五子同心魔'); F.deploy(p0, '3 銀罡傀儡');
  F.pet(p0, 'active 噬金蟲群'); F.pet(p0, 'active 啼魂獸');
  F.pet(p0, 'sea 大衍神君神念碎片'); F.pet(p0, 'sea 銀月（玲瓏妖妃分魂）');
  for (const k of ['xu-tian-ding', 'fenglei-chi', 'ganlan-bingyan', 'yuanci-shenguang-jade', 'wuxing-zhibao', 'zhenling-gu-yu', 'jingxue-canpian', 'wuse-kongque-xue']) {
    w0.clone(`w-fanren-human/${k}`).moveTo(p0);
  }
  for (const k of ['w-xiuzhen/wudao-jindan', 'w-xiuzhen/fodao-sheli']) w0.clone(k).moveTo(p0);
  F.fabao(p0, 'equip 虛天鼎'); F.fabao(p0, 'equip 風雷翅'); F.fabao(p0, 'equip 乾藍冰焰'); F.fabao(p0, 'temper');
  p0.titles.push('星宮客卿', '一等鹿鼎公', '某個江湖稱號');
  const jade = F.exportJade(p0);
  assert.ok(jade && JSON.parse(jade).hmac.length === 64);
  const payload = JSON.parse(jade).payload;
  assert.equal(payload.legacyPassive.name, '下界武道真意');
  assert.ok(payload.spiritItems.includes('w-xiuzhen/wudao-jindan'));
  assert.ok(payload.spiritItems.includes('w-xiuzhen/fodao-sheli'));
  assert.ok(payload.treasures.owned.includes('xutian-ding'));

  const w = makeWorld();
  const c = await newChar(w, 'importer', '承接者');
  const p = c.player;
  const bad = strip(await c.cmd(`ascend import ${jade.replace(/"level":987/, '"level":988')}`));
  assert.match(bad, /失敗|HMAC|驗證/);
  assert.equal(p.origin, 'commoner', '失敗不轉出身');
  assert.equal(p.fanren?.lingjie?.active || false, false, '失敗不啟用靈界');
  assert.equal(w.rooms.size, 823, '失敗不掛載世界');

  const out = strip(await c.cmd(`ascend import ${jade}`));
  assert.match(out, /匯入成功/);
  assert.match(out, /HMAC 簽章驗證通過/);
  assert.match(out, /下界武道真意（初入靈界神識／體魄 \+5%）/);
  assert.equal(p.origin, 'fanren-import');
  assert.equal(p.room().id, START_ASCENDED);
  assert.equal(p.level, 987);
  assert.equal(p.fanren.root.id, 'wind');
  assert.equal(p.fanren.bottle.liquid, 7);
  assert.equal(p.fanren.fabao.natal.name, '青竹蜂雲劍');
  assert.equal(p.fanren.fabao.natal.count, 72);
  assert.equal(p.fanren.fabao.natal.temper, 1);
  assert.deepEqual([...p.fanren.fabao.wheel], ['虛天鼎', '風雷翅', '乾藍冰焰']);
  assert.ok(p.fanren.fabao.owned.includes('yuanci-shenshan'));
  assert.ok(p.fanren.fabao.owned.includes('ganlan-bingyan'));
  assert.deepEqual(p.fanren.slots.map((s) => s?.unit), ['tiansha-moshi', 'wuzi-tongxinmo', 'yinguang-kuilei', undefined, undefined]);
  assert.deepEqual(p.fanren.slots.map((s) => s?.hp), p.fanren.slots.map((s) => s?.maxHp));
  assert.deepEqual(p.fanren.slots.map((s) => s?.hp), [15132, 14772, 15582, undefined, undefined]);
  assert.equal(p.fanren.pets.active, '啼魂獸');
  assert.ok(p.fanren.pets.sea.includes('大衍神君神念碎片'));
  assert.ok(p.fanren.pets.sea.includes('銀月（靈界完全體）'), '銀月分魂覺醒靈界完全體');
  const shorts = p.inv.map((it) => it.protoId.split('/').pop());
  for (const k of ['zhenling-gu-yu', 'jingxue-canpian', 'wuse-kongque-xue', 'wudao-jindan', 'fodao-sheli', 'yuanci-shenguang-jade', 'wuxing-zhibao']) {
    assert.ok(shorts.includes(k), `繼承 ${k}`);
  }
  assert.ok(p.titles.includes('一等鹿鼎公'), '保留稱號');
  assert.equal(p.fanren.lingjie.legacyPassive.id, 'xiajie-wudao-zhenyi');
  assert.deepEqual(p.fanren.lingjie.legacyMarks.map((m) => m.name), ['武道金丹', '佛道舍利']);
  assert.equal(w.d.lingjie.bloodCount(p), 1, '繼承五色孔雀真血殘片即登錄一項真血');
  assert.equal(w.d.lingjie.combatModifiers(p).shenshi, 5);
  assert.equal(w.d.lingjie.combatModifiers(p).body, 5);
  assert.equal(w.d.lingjie.combatModifiers(p).magicResist, 3);
  // 玉簡只帶白名單：武俠招式／裝備／銀兩／稱號（除 keptTitle）不落地。
  assert.equal(JSON.stringify(payload).includes('"skills"'), false);
  assert.equal(JSON.stringify(payload).includes('"gold"'), false);
  assert.equal(JSON.stringify(payload).includes('某個江湖稱號'), false);
  assert.equal(p.skills['xianglong-zhang'], undefined, '本傳武俠招式已被剝離，不隨玉簡落地');
  assert.deepEqual(w.validate(), []);
});

test('驚蟄十二變：十二真靈完整資料、真血收集／等級／靈氣門檻、transform off 與實戰加成', async () => {
  assert.equal(JINGZHE_FORMS.length, 12);
  assert.deepEqual(JINGZHE_FORMS.map((f) => f.name), ['真龍', '真鳳', '游天鯤鵬', '山嶽巨猿', '五色孔雀', '雷鵬', '九天青鸞', '玄武', '騰蛇', '麒麟', '蜃龍', '羅睺']);
  assert.deepEqual(JINGZHE_FORMS.map((f) => f.no), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(JINGZHE_ALTERNATES.length, 2);
  assert.ok(JINGZHE_ALTERNATES.some((a) => a.name === '朱厭'));
  assert.ok(JINGZHE_ALTERNATES.some((a) => a.name === '霸下'));
  for (const f of JINGZHE_FORMS) {
    assert.ok(f.tier && f.source && f.desc.length > 20 && f.passive && f.active);
    assert.equal(f.sourceRoom.split('/')[0].startsWith('w-lingjie-'), true, `${f.name} 來源房在靈界`);
    assert.ok(JINGZHE_BLOOD_ITEMS[f.id]);
    assert.ok(f.combat && Object.keys(f.combat).length >= 2);
  }

  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  const L = w.d.lingjie;
  const F = w.d.fanren;
  L.startAscended(p, 'wind');
  assert.equal(L.bloodCount(p), 0);
  assert.match(strip(await c.cmd('transform 五色孔雀')), /尚未收集/);
  // 來源地吸收：五色孔雀在廣寒界殘門，需 L987（新檔可）。
  goto(w, p, 'w-lingjie-tianyuan/guanghan-ruin');
  let out = strip(await c.cmd('blood list'));
  assert.match(out, /《驚蟄十二變》真靈血譜/);
  assert.equal(L.bloodCount(p), 0);
  out = strip(await c.cmd('blood absorb 五色孔雀'));
  assert.match(out, /真靈血脈共鳴/);
  assert.equal(L.bloodCount(p), 1);
  assert.ok(p.fanren.lingjie.bloods.wuse);
  assert.match(strip(await c.cmd('blood inspect 五色孔雀')), /五色神光/);
  out = strip(await c.cmd('transform 五色孔雀'));
  assert.match(out, /展開/);
  assert.equal(p.fanren.lingjie.activeForm, 'wuse');
  assert.equal(L.combatModifiers(p).fiveElementResist, 0.35);
  assert.match(strip(await c.cmd('blood list')), /已收集.*五色孔雀/);
  // 再收真龍血但 L987 不足 L1688，仍不可展開；也不得用錯來源房吸收。
  goto(w, p, 'w-lingjie-wilds/bahuang-zhenling-palace');
  assert.match(strip(await c.cmd('blood absorb 真龍')), /未共鳴|須在/);
  goto(w, p, 'w-lingjie-wilds/zhenling-blood-pool');
  assert.match(strip(await c.cmd('blood absorb 真龍')), /境界不足|L1688/);
  L.grantBlood(p, '真龍');
  out = strip(await c.cmd('transform 真龍'));
  assert.match(out, /境界不足|L1688/);
  F.setLevel(p, 1688);
  goto(w, p, 'w-lingjie-wilds/leipeng-nest');
  assert.match(strip(await c.cmd('blood absorb 雷鵬')), /真靈血脈共鳴/);
  assert.match(strip(await c.cmd('transform 雷鵬')), /展開|雷鵬/);
  assert.equal(L.combatModifiers(p).bixieDamage, 0.25);
  assert.equal(L.combatModifiers(p).dodge, 0.3);
  // 雷鵬法相 × 辟邪神雷：對魔 +40% 再 ×1.25 = 1.75。
  p.skills['bixie-shenlei'] = 10;
  const demon = { name: '魔修', flags: ['demon'] };
  assert.equal(bixieMultiplier(p, demon), 1.75);
  assert.equal(bixieMultiplier(p, { name: '普通人' }), 1.25);
  // 替換血脈：朱厭、霸下屬同一第十二真靈位。
  L.grantBlood(p, '朱厭');
  assert.ok(p.fanren.lingjie.alternates.zhuya);
  assert.match(strip(await c.cmd('transform 朱厭')), /展開|朱厭/);
  assert.equal(p.fanren.lingjie.activeForm, 'luohou');
  assert.equal(p.fanren.lingjie.activeAlternate, 'zhuya');
  // transform off 清空法相，加成即時失效。
  out = strip(await c.cmd('transform off'));
  assert.match(out, /收起/);
  assert.equal(L.combatModifiers(p).bixieDamage || 0, 0);
  assert.equal(bixieMultiplier(p, demon), 1.4);
  // 靈氣不足：人界（mortal_thin）即使有血有等級也不能完整變身。
  goto(w, p, 'w-fanren-human/tainan-market');
  assert.match(strip(await c.cmd('transform 雷鵬')), /靈氣不足|spirit_rich/);
  // 十二真血全收集後 12/12。
  for (const f of JINGZHE_FORMS) L.grantBlood(p, f.id);
  assert.equal(L.bloodCount(p), 12);
  assert.match(strip(await c.cmd('blood list')), /已收集真血 12\/12/);
});

test('三槽傀儡／靈獸神識海／第二本命槽四寶連攜：唯一性、境界解鎖與前向 tier', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  const F = w.d.fanren;
  const L = w.d.lingjie;
  L.startAscended(p, 'zhen');
  assert.deepEqual(F.slotsText(p).match(/第 1 槽[^\n]*/)?.[0].includes('銀罡傀儡'), true);
  F.recall(p, 'all');
  let out = F.deploy(p, '1 天煞魔屍');
  assert.match(out, /天煞魔屍/);
  out = F.deploy(p, '2 五子同心魔');
  assert.match(out, /單一獨立實體|五子同心魔/);
  out = F.deploy(p, '3 五子同心魔');
  assert.match(out, /槽位衝突|不可重複/);
  assert.equal(p.fanren.slots.filter((s) => s?.unit === 'wuzi-tongxinmo').length, 1);
  out = F.deploy(p, '3 蟹道人');
  assert.match(out, /境界不足|L1940/);
  F.setLevel(p, 1940);
  out = F.deploy(p, '3 蟹道人');
  assert.match(out, /蟹道人/);
  assert.equal(p.fanren.slots[2].maxHp, 57798);
  F.setLevel(p, 1688);
  assert.match(F.setActivePet(p, '火須子'), /火須子/);
  assert.equal(p.fanren.pets.active, '火須子');
  F.setLevel(p, 1687);
  assert.match(F.setActivePet(p, '火須子'), /境界不足|L1688/);
  F.setLevel(p, 1688);
  assert.match(F.setActivePet(p, '噬金蟲王完全體'), /噬金蟲王/);
  assert.equal(p.fanren.pets.active, '噬金蟲王完全體');
  // 神識海 2 槽：魔光 L1688+；玄天劍靈 L1951+；不與出戰混放。
  F.setLevel(p, 1687);
  assert.match(F.setSeaPet(p, '魔光'), /境界不足|L1688/);
  F.setLevel(p, 1688);
  F.setSeaPet(p, '魔光');
  F.setSeaPet(p, '玄天斬靈劍靈'); // 1688 < 1951 -> 未寄宿
  assert.deepEqual([...p.fanren.pets.sea], ['魔光（天外魔君）']);
  assert.equal(F.passive(p).illusionImmune, 1);
  assert.equal(F.passive(p).maliangBreak, 25);
  assert.equal(F.passive(p).demonBreak, 25);
  F.setLevel(p, 1951);
  assert.match(F.setSeaPet(p, '玄天斬靈劍靈'), /玄天斬靈劍靈/);
  assert.deepEqual([...p.fanren.pets.sea], ['魔光（天外魔君）', '玄天斬靈劍靈']);
  assert.equal(F.passive(p).xuantianCooldown, 1);
  assert.match(F.setSeaPet(p, '噬金蟲王完全體'), /出戰靈獸|不可混|不能/);
  assert.match(F.setSeaPet(p, '火須子'), /出戰靈獸|不可混|不能/);
  // 境界御使：結丹1／元嬰2／化神3／大乘4。
  for (const [lv, lim] of [[500, 1], [700, 2], [987, 3], [1687, 3], [1688, 4], [2026, 4]]) {
    F.setLevel(p, lv);
    assert.equal(F.treasureStats(p).activeLimit, lim, `L${lv} activeLimit`);
    assert.equal(F.treasureStats(p).chainLimit, lim);
  }
  // 六格輪盤含玄天斬靈劍候選；嚴格六格。
  assert.ok(LINGJIE_EXTRA_WHEEL.some((x) => x.name === '玄天斬靈劍' && x.tier === 'immortal'));
  assert.equal(F.treasureStats(p).wheelLimit, 6);
  F.unlockTreasure(p, '玄天斬靈劍');
  assert.match(F.fabao(p, 'equip 玄天斬靈劍'), /玄天斬靈劍/);
  assert.equal(p.fanren.fabao.wheel.length, 1);
  F.unlockTreasure(p, 'xu-tian-ding'); F.unlockTreasure(p, 'fenglei-chi'); F.unlockTreasure(p, 'yuanci-shenshan');
  F.unlockTreasure(p, 'shanhe-zhu'); F.unlockTreasure(p, 'pingtian-chi');
  for (const nm of ['虛天鼎', '風雷翅', '元磁神山', '山河珠', '平天尺']) F.fabao(p, `equip ${nm}`);
  assert.equal(p.fanren.fabao.wheel.length, 6);
  assert.equal(new Set(p.fanren.fabao.wheel).size, 6);
  assert.match(F.fabao(p, 'equip 玄天斬靈劍'), /已在法寶輪盤|六格|滿/);
  // 第二本命槽：大乘 L1688+ 且持玄天斬靈劍方可入駐；不可用其他法寶。
  assert.equal(F.treasureStats(p).natalSlotLimit, 2);
  assert.equal(F.treasureStats(p).natalSlots.length, 2);
  F.setLevel(p, 1600);
  assert.match(F.setSecondNatal(p, '玄天斬靈劍'), /境界不足|L1688/);
  F.setLevel(p, 1688);
  assert.match(F.setSecondNatal(p, '虛天鼎'), /只接受|不可入駐/);
  out = F.setSecondNatal(p, '玄天斬靈劍');
  assert.match(out, /已將.*玄天斬靈劍.*入駐第二本命槽/);
  assert.equal(p.fanren.fabao.natal2.name, '玄天斬靈劍');
  assert.equal(F.treasureStats(p).natalSlots[1].tier, 'immortal');
  assert.deepEqual(IMMORTAL_RESERVED.laws, []);
  assert.deepEqual(IMMORTAL_RESERVED.puppetSlotsExtra, ['仙傀', '三尸化身']);
});

test('雷鳴洗靈池：提純 +8%、副異靈根終身一次、消耗真血不丟失血譜、偽靈根後期反超', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  const F = w.d.fanren;
  const L = w.d.lingjie;
  L.startAscended(p, 'wei');
  assert.equal(WASH_SPIRIT_POOL.room, WASH_ROOM);
  goto(w, p, WASH_ROOM);
  assert.match(strip(await c.cmd('wash')), /洗靈池/);
  assert.match(strip(await c.cmd('wash purify')), /真靈精血不足/);
  // 給 2 份通用真靈精血：提純 +8%（100→108、108→116）。
  F.grantItem(p, 'w-lingjie-wilds/zhenling-jingxue', 5);
  assert.match(strip(await c.cmd('wash purify')), /\+8%.*100%.*108%/);
  assert.equal(F.purityOf(p), 108);
  assert.match(strip(await c.cmd('wash purify')), /108%.*116%/);
  assert.equal(F.purityOf(p), 116);
  // 覺醒副靈根：不可與主根同系；合法風靈根；終身僅一次。
  assert.match(strip(await c.cmd('wash awaken wei')), /風|雷|冰|暗|請指定/);
  let out = strip(await c.cmd('wash awaken wind'));
  assert.match(out, /額外覺醒副異靈根【風靈根】/);
  assert.equal(p.fanren.lingjie.secondaryRoot.id, 'wind');
  assert.equal(p.fanren.lingjie.secondaryRoot.laws.length, 0);
  goto(w, p, 'w-lingjie-tianyuan/leiming-continent');
  goto(w, p, WASH_ROOM);
  assert.match(strip(await c.cmd('wash awaken thunder')), /終身|僅可覺醒 1 種|不可再增/);
  assert.equal(p.fanren.lingjie.secondaryRoot.id, 'wind');
  // 偽靈根 L987 有效 1.6（副根），L1688 主根反超：0.65*1.16+0.85=1.604；並將副根後期加成疊入。
  let prof = L.rootProfile(p);
  assert.equal(prof.primary.id, 'wei');
  assert.equal(prof.lateBloom, false);
  assert.equal(prof.effectiveRate, 1.6);
  F.setLevel(p, 1688);
  prof = L.rootProfile(p);
  assert.equal(prof.lateBloom, true);
  assert.ok(prof.effectiveRate >= 1.8, `偽靈根大乘後期反超（${prof.effectiveRate}）`);
  assert.equal(prof.lateBloomBonus, 0.85);
  // 純度上限 200：不消耗多餘精血。
  const f = p.fanren;
  f.root.purity = 198;
  const before = L.trueBloodCount(p);
  assert.match(strip(await c.cmd('wash purify')), /\+2%.*198%.*200%/);
  assert.equal(L.trueBloodCount(p), before - 1);
  assert.match(strip(await c.cmd('wash purify')), /上限 200%/);
  assert.equal(L.trueBloodCount(p), before - 1, '已滿不再消耗真血');
});

test('梵聖真魔功三頭六臂・涅槃三變：L1688 門檻、ask 與故事步驟同時完成、永久法體加成', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  const L = w.d.lingjie;
  const F = w.d.fanren;
  L.startAscended(p, 'zhen');
  assert.equal(FANSHENG_NIRVANA.minLevel, 1688);
  assert.equal(FANSHENG_NIRVANA.stageCount, 3);
  assert.match(L.learnNirvana(p), /境界不足|L1688/);
  goto(w, p, 'w-lingjie-mojie/nirvana-palace');
  F.setLevel(p, 1688);
  let out = strip(await c.cmd('nirvana'));
  assert.match(out, /梵聖真魔功/);
  assert.match(out, /尚未補全/);
  out = strip(await c.cmd('nirvana learn'));
  assert.match(out, /三頭六臂|涅槃三變/);
  assert.equal(p.fanren.lingjie.nirvana, 3);
  assert.equal(p.fanren.lingjie.nirvanaThree, true);
  assert.equal(p.skills['fansheng-niepan-bian'], 1688, '涅槃始祖只傳本脈梵聖涅槃三變');
  assert.equal(p.skills['fansheng-zhenmo'], undefined, '人界天魔宗梵聖真魔功不再配給涅槃始祖');
  const m = L.combatModifiers(p);
  assert.equal(m.physDamage, 0.15);
  assert.equal(m.spellDamage, 0.15);
  assert.equal(m.damageTakenMult, 0.9);
  assert.equal(m.treasureDamage, 0.1);
  assert.match(strip(await c.cmd('nirvana')), /已補全/);
  assert.match(L.learnNirvana(p), /無須重複/);
  // 故事 3 的 ask 里程碑：會同時學會，但 story.onAsk 仍回傳 false 讓 task 推進。
  const w2 = makeWorld(); const c2 = await newChar(w2, 'storynirv', '劇情修士'); const p2 = c2.player;
  w2.d.lingjie.startAscended(p2, 'zhen'); w2.d.fanren.setLevel(p2, 1688);
  let handled = w2.d.story.onAsk(p2, { protoId: 'w-lingjie-mojie/niepan-shizu', id: 'w-lingjie-mojie/niepan-shizu' }, '梵聖真魔功');
  assert.equal(handled, true, '無進行中 story 步驟時由靈界動態問答處理');
  assert.equal(p2.fanren.lingjie.nirvanaThree, true);
});

test('六大原作單向主線：metadata／requires 串聯／giver 安全房／唯一戰鬥目標／可完整走完與獎勵', async () => {
  assert.equal(LINGJIE_STORIES.length, 6);
  assert.deepEqual(LINGJIE_STORY_IDS, ['w-lingjie-mortal-path', 'w-lingjie-outer-rise', 'w-lingjie-tianyuan', 'w-lingjie-xuetian-wilds', 'w-lingjie-mojie', 'w-lingjie-fengyuan']);
  assert.deepEqual(LINGJIE_STORIES.map((s) => s.levels), ['1–458', '459–986', '987–1368', '1369–1687', '1688–1950', '1951–2026']);
  assert.deepEqual(LINGJIE_STORIES.map((s) => s.requires), [[], ['w-lingjie-mortal-path'], ['w-lingjie-outer-rise'], ['w-lingjie-tianyuan'], ['w-lingjie-xuetian-wilds'], ['w-lingjie-mojie']]);
  assert.equal(LINGJIE_STORY_META['w-lingjie-mortal-path'].title, '邊陲凡途・四宗入道');
  assert.equal(LINGJIE_STORY_META['w-lingjie-outer-rise'].title, '天淵初立・人妖風雲');
  assert.equal(LINGJIE_STORY_META['w-lingjie-tianyuan'].title, '天淵青冥衛・地淵試煉與雷鳴洗靈');
  assert.equal(LINGJIE_STORY_META['w-lingjie-xuetian-wilds'].title, '血天靈境・蠻荒八大真靈');
  assert.equal(LINGJIE_STORY_META['w-lingjie-fengyuan'].title, '風元血祭・攜蟹道人火須子魔光斬魔王馬良');
  assert.equal(LINGJIE_STORY_META['w-lingjie-mojie'].title, '魔劫降臨・魔界三大始祖與梵聖大乘');
  const seen = new Set();
  for (const line of LINGJIE_STORIES) {
    const titles = line.steps.flatMap((st) => (st.reward?.title ? [st.reward.title] : []));
    assert.equal(titles.length, 1, `${line.id} 恰好一主稱號`);
    for (const st of line.steps) {
      if (['kill', 'duel', 'survive'].includes(st.goal.type)) {
        const k = `${st.goal.type}:${st.goal.target}`;
        assert.equal(seen.has(k), false, `戰鬥目標唯一 ${k}`);
        seen.add(k);
      }
    }
  }
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w);
  const p = c.player;
  w.d.lingjie.startAscended(p, 'zhen');
  p.quests.linesDone = []; p.titles = [];
  for (const id of LINGJIE_STORY_IDS) {
    const line = w.d.story.lines.get(id);
    assert.ok(line, `${id} 已掛入 story`);
    const gr = w.d.nav.spawnRoomOf(line.giver);
    const gRoom = gr ? w.room(gr) : null;
    assert.ok(gRoom, `${id} giver 房存在`);
    assert.equal(gRoom.livings().filter((l) => !l.isPlayer && l.has?.('aggressive')).length, 0, `${id} giver 房無主動怪`);
    for (const st of line.steps) {
      const g = st.goal;
      if (g.type === 'enter') assert.ok(w.room(g.room), `${id} 目標房 ${g.room}`);
      if (g.type === 'ask') assert.ok(w.d.nav.spawnRoomOf(g.npc), `${id} 目標 NPC ${g.npc}`);
      if (['kill', 'duel'].includes(g.type)) assert.ok(w.protos.has(g.target), `${id} 戰鬥目標 ${g.target}`);
      for (const it of st.reward?.items || []) assert.ok(w.protos.has(it), `${id} 獎勵物 ${it}`);
    }
  }
  // 依序實走。故事 3 的涅槃三變需 L1688+；先調整到對應境界，確保門檻被尊重。
  const drive = (line) => {
    w.d.story.onAsk(p, { protoId: line.giver, id: line.giver }, line.topic.split('|')[0]);
    assert.ok(p.quests.lines[line.id], `${line.id} 可接取`);
    let guard = 0;
    while (p.quests.lines[line.id] && guard++ < 80) {
      const st = p.quests.lines[line.id];
      const step = w.d.story.current(line, st);
      if (!step) break;
      const before = st.step;
      const g = step.goal;
      if (g.type === 'ask') w.d.story.onAsk(p, { protoId: g.npc, id: g.npc }, g.topic.split('|')[0]);
      else if (g.type === 'enter') w.d.story.onEnter(p, w.room(g.room));
      else if (g.type === 'kill') w.d.story.onKill(p, { protoId: g.target });
      else if (g.type === 'duel') w.d.story.onSparWin(p, { protoId: g.target });
      else assert.fail(`未知 goal ${g.type}`);
      assert.notEqual(p.quests.lines[line.id]?.step, before, `${line.id} 步驟 ${before} 應推進`);
    }
    assert.ok(p.quests.linesDone.includes(line.id), `${line.id} 完成`);
  };
  drive(w.d.story.lines.get('w-lingjie-mortal-path'));
  drive(w.d.story.lines.get('w-lingjie-outer-rise'));
  drive(w.d.story.lines.get('w-lingjie-tianyuan'));
  w.d.fanren.setLevel(p, 1688);
  drive(w.d.story.lines.get('w-lingjie-xuetian-wilds'));
  w.d.fanren.setLevel(p, 1688);
  drive(w.d.story.lines.get('w-lingjie-mojie'));
  assert.equal(p.fanren.lingjie.nirvanaThree, true, '主線四 ask 同時補全梵聖涅槃三變');
  w.d.fanren.setLevel(p, 2026);
  drive(w.d.story.lines.get('w-lingjie-fengyuan'));
  assert.equal(w.d.lingjie.bloodCount(p), 12, '主線三集齊十二真血');
  for (const t of ['凡途入道', '天淵初立', '天淵青冥衛', '蠻荒真靈盟主', '梵聖大乘', '靈界大乘圓滿']) assert.ok(p.titles.includes(t), `稱號 ${t}`);
  // 主線四獎勵與魔王掉落：真仙魔血、血祭魔刀、雷鵬真羽；真靈血譜不因故事完成而丟失。
  const shorts = p.inv.map((it) => it.protoId.split('/').pop());
  for (const k of ['maliang-zhenxue', 'maliang-xueji-dao', 'leipeng-zhenyu', 'leipeng-zhenxue']) assert.ok(shorts.includes(k), `戰利 ${k}`);
  assert.deepEqual(w.validate(), []);
});

test('guide／help：12 勢力、驚蟄、洗靈池、馬良整備、首次提示與接引台防呆', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  const L = w.d.lingjie;
  L.startAscended(p, 'wind');
  for (const topic of ['lingjie', 'sects', 'jingzhe', 'wash', 'maliang']) {
    const g = strip(w.d.guide.topic(p, topic));
    assert.ok(g.length > 500, `guide ${topic} 完整`);
    assert.ok(g.includes('靈界') || g.includes('洗靈') || g.includes('馬良'), `${topic} 內容`);
    const h = strip(await c.cmd(`help ${topic}`));
    assert.ok(h.length > 450, `help ${topic} 可用`);
  }
  const sects = strip(LINGJIE_HELP_TOPICS.sects);
  for (const s of LINGJIE_SECTS) {
    assert.ok(sects.includes(s.name), `guide sects 列 ${s.name}`);
    for (const [n] of s.sims) assert.ok(sects.includes(n), `guide sects 列模擬玩家 ${n}`);
  }
  for (const s of IMMORTAL_SECT_SPECS) assert.ok(strip(LINGJIE_HELP_TOPICS.lingjie).includes(s.name), `guide lingjie 列仙界 ${s.name}`);
  const jz = strip(LINGJIE_HELP_TOPICS.jingzhe);
  for (const f of JINGZHE_FORMS) {
    assert.ok(jz.includes(f.name), `guide jingzhe 列 ${f.name}`);
    assert.ok(jz.includes(f.passive) || jz.includes(f.active) || jz.includes(f.source), `${f.name} 神通／來源`);
  }
  for (const k of ['blood list', 'transform', 'spirit_rich', '雷鵬', '辟邪神雷 +25%', '鳳火浴火', '真龍吐息', '五色神光', '蜃氣幻境', '羅睺']) assert.ok(jz.includes(k), `guide jingzhe 含 ${k}`);
  const wash = strip(LINGJIE_HELP_TOPICS.wash);
  for (const k of ['wash purify', 'wash awaken', 'wind', 'thunder', 'ice', 'dark', '+8%', '200%', '終身一次', 'L1688', '偽靈根', '反超', 'laws']) assert.ok(wash.includes(k), `guide wash 含 ${k}`);
  const ml = strip(LINGJIE_HELP_TOPICS.maliang);
  for (const k of ['辟邪神雷', '蟹道人', '天煞魔屍', '五子同心魔', '火須子', '魔光', '四寶齊出', 'L2026', 'L2027–L4599', '封存備用']) assert.ok(ml.includes(k), `guide maliang 含 ${k}`);
  // help 目錄／別名。
  assert.match(strip(await c.cmd('help')), /help lingjie[\s\S]*help sects[\s\S]*help jingzhe[\s\S]*help wash[\s\S]*help maliang/);
  assert.ok(strip(await c.cmd('guide 靈界')).includes('三種開局'));
  assert.ok(strip(await c.cmd('guide 洗靈池')).includes('wash purify'));
  // 首次進入 spirit_rich + L987：提示「靈界靈氣充沛／blood list／transform <真靈名>」。
  assert.ok(p.hintsSeen.includes('lingjie_started'));
  assert.ok(p.hintsSeen.includes('lingjie_jingzhe'));
  // 首次抵達雷鳴大陸提示 wash。
  p.hintsSeen = p.hintsSeen.filter((k) => k !== 'lingjie_wash');
  goto(w, p, 'w-lingjie-tianyuan/leiming-continent');
  assert.ok(p.hintsSeen.includes('lingjie_wash'));
  assert.ok(c.text().includes('洗靈池') || strip(c.text()).includes('洗靈池'));
  // 進入血祭祭壇自動顯示戰前清單。
  c.clear(); p.hintsSeen = p.hintsSeen.filter((k) => k !== 'lingjie_maliang');
  goto(w, p, 'w-lingjie-mojie/fengyuan-blood-altar');
  const altar = strip(c.text());
  for (const k of ['辟邪神雷', '蟹道人', '天煞魔屍', '五子同心魔', '火須子', '魔光', '四寶齊出']) {
    assert.ok(altar.includes(k), `祭壇前自動顯示 ${k}`);
  }
  assert.ok(p.hintsSeen.includes('lingjie_maliang'));
  // L2026 抵達接引台：仙界篇已開啟提示；再次進入仍顯示。
  w.d.fanren.setLevel(p, 2026);
  goto(w, p, START_IMMORTAL_DAIS);
  let dais = strip(c.text());
  for (const k of ['你已立於靈界大乘巔峰（L2026）', 'L2027–L4599', '仙界篇已開啟', '帶入仙界']) {
    assert.ok(dais.includes(k), `接引台提示含 ${k}`);
  }
  assert.ok(p.hintsSeen.includes('lingjie_feisheng'));
  c.clear();
  goto(w, p, 'w-lingjie-mojie/qingyuan-palace');
  goto(w, p, START_IMMORTAL_DAIS);
  assert.ok(strip(c.text()).includes('你已立於靈界大乘巔峰（L2026）'), '接引台提示不只是一次性，再訪仍提示');
  // 仙界已開啟：L2026 突破顯示真仙條件（飛昇雷劫＋仙竅≥36），等級不變。
  assert.match(strip(await c.cmd('breakthrough')), /真仙|飛昇雷劫|仙竅/);
  assert.equal(p.level, 2026);
  assert.equal(activeLevelCap('lingjie'), 2026);
});
