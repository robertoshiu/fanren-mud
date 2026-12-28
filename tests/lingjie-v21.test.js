import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, makeClient, newChar, goto } from './helpers.js';
import { LINGJIE_ZONES, LINGJIE_ROOM_COUNT } from '../core/content/lingjie-world.js';
import { LINGJIE_BLOCKS, LINGJIE_SECTS, LINGJIE_SECT_MASTERS, LINGJIE_SIM_PLAYER_COUNT, LINGJIE_SECT_SLOTS } from '../core/content/lingjie-sects.js';
import { FAMILIES } from '../core/realms.js';
import bodyDaemon, { BODY_STAGES, BODY_SCHOOLS, BODY_COMBO_SKILLS, TEMPER_SITES, bodyStageAt, bodyStageIndex } from '../core/daemons/body.js';
import { LINGJIE_STORIES, LINGJIE_STORY_IDS, LINGJIE_STORY_META } from '../core/content/lingjie-stories.js';

const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');
const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });

test('v1.27/v130 世界：14 大板塊 459 房、原有 32 房 ID 全部可達、板塊內互逆＋傳送陣全域連通', () => {
  assert.equal(LINGJIE_ZONES.length, 14);
assert.equal(LINGJIE_ROOM_COUNT, 315);
  assert.equal(LINGJIE_BLOCKS.length, 14);
const quotas = { 'w-lingjie-mortal': 16, 'w-lingjie-tianyuan': 24, 'w-lingjie-feiling': 22, 'w-lingjie-fengyuan-clans': 22, 'w-lingjie-diyuan': 22, 'w-lingjie-leiming': 24, 'w-lingjie-xuetian': 29, 'w-lingjie-lingzu': 24, 'w-lingjie-wilds': 29, 'w-lingjie-guanghan': 18, 'w-lingjie-minghe': 19, 'w-lingjie-mojie': 28, 'w-lingjie-tianling': 18, 'w-lingjie-dajin-sects': 20 };
  assert.deepEqual(Object.fromEntries(LINGJIE_ZONES.map((z) => [z.id, Object.keys(z.rooms).length])), quotas);
  assert.deepEqual(LINGJIE_BLOCKS.map((b) => b.levels), ['L1–L1368', 'L666–L2026', 'L666–L1920', 'L666–L1850', 'L1111–L1920', 'L459–L1720', 'L987–L2026', 'L987–L1950', 'L987–L2026', 'L1111–L2026', 'L1369–L2026', 'L1500–L2026', 'L666–L2026', 'L1–L1368']);
  const w = pureWorld();
  const simLevels = w.d.sim.all().map((l) => l.level);
  const pyramid = (lo, hi) => simLevels.filter((L) => L >= lo && L <= hi).length;
  assert.deepEqual([pyramid(5, 458), pyramid(459, 986), pyramid(987, 1368), pyramid(1369, 2026), pyramid(2027, 4550)], [87,125,80,98,234], 'v139 三界 624 位模擬玩家等級金字塔');
  assert.equal(Math.min(...simLevels), 5);
  assert.equal(Math.max(...simLevels), 4490);
assert.equal(w.rooms.size, 1372, '三界預載');
  assert.deepEqual([...w.zones.keys()].filter((k) => k.startsWith('w-lingjie-')), Object.keys(quotas));
  assert.equal(w.validate().length, 0, w.validate().join('\n'));
  // 舊 32 ID（其中雷鳴、洗靈、廣寒三房已移隸 w-lingjie-leiming，舊位置用 world.room 別名相容）。
  const oldIds = [
    'w-lingjie-mortal/border-town', 'w-lingjie-mortal/spirit-herb-fields', 'w-lingjie-mortal/clan-root-hall', 'w-lingjie-mortal/tianyuan-outer-yard', 'w-lingjie-mortal/low-spirit-mine', 'w-lingjie-mortal/spirit-beast-woods', 'w-lingjie-mortal/spirit-gathering-tower', 'w-lingjie-mortal/outer-teleport-square',
    'w-lingjie-tianyuan/feisheng-platform', 'w-lingjie-tianyuan/tianyuan-outer-market', 'w-lingjie-tianyuan/qingming-hall', 'w-lingjie-tianyuan/baizao-pavilion', 'w-lingjie-tianyuan/diyuan-lair', 'w-lingjie-tianyuan/leiming-continent', 'w-lingjie-tianyuan/wash-spirit-pool', 'w-lingjie-tianyuan/guanghan-ruin',
    'w-lingjie-wilds/wilds-border', 'w-lingjie-wilds/bahuang-foothills', 'w-lingjie-wilds/bahuang-zhenling-palace', 'w-lingjie-wilds/zhenling-blood-pool', 'w-lingjie-wilds/leipeng-nest', 'w-lingjie-wilds/ancient-zhenling-forbidden', 'w-lingjie-wilds/wilds-ancient-altar', 'w-lingjie-wilds/cross-clan-camp',
    'w-lingjie-mojie/majie-frontline', 'w-lingjie-mojie/nirvana-palace', 'w-lingjie-mojie/baohua-palace', 'w-lingjie-mojie/yuanyan-domain', 'w-lingjie-mojie/qingyuan-palace', 'w-lingjie-mojie/linghuang-temple', 'w-lingjie-mojie/fengyuan-blood-altar', 'w-lingjie-mojie/feisheng-immortal-dais',
  ];
  for (const id of oldIds) assert.ok(w.room(id), `舊 ID 可解析 ${id}`);
  assert.equal(w.room('w-lingjie-mojie/linghuang-temple')?.id, 'w-lingjie-lingzu/linghuang-temple');
  // 新板塊重要座標與功能旗標
  const expectedFlags = {
    'w-lingjie-mortal/border-inn': ['inn', 'shop'], 'w-lingjie-mortal/spirit-spring-creek': ['water'], 'w-lingjie-mortal/body-tempering-spring': ['temper', 'water'],
    'w-lingjie-mortal/taiyi-sun-hall': ['sect-hall'], 'w-lingjie-mortal/xiaoji-ice-palace': ['sect-hall'], 'w-lingjie-mortal/dayan-puppet-hall': ['sect-hall'], 'w-lingjie-mortal/tianmo-altar': ['sect-hall', 'temper'],
    'w-lingjie-tianyuan/wanyao-valley': ['sect-hall'], 'w-lingjie-tianyuan/tianling-palace': ['sect-hall'], 'w-lingjie-tianyuan/yaoxue-pool': ['temper'],
    'w-lingjie-wilds/juyuan-cliff': ['sect-hall', 'temper'], 'w-lingjie-leiming/thousand-thunder-core': ['temper'], 'w-lingjie-xuetian/blood-sha-temper-abyss': ['temper'], 'w-lingjie-lingzu/hualingge': ['sect-hall'], 'w-lingjie-wilds/zhenling-blood-pool': ['temper'], 'w-lingjie-mojie/sha-temper-pool': ['temper', 'water'],
  };
  for (const [id, flags] of Object.entries(expectedFlags)) {
    const room = w.room(id);
    assert.ok(room, `房間 ${id}`);
    for (const f of flags) assert.ok(room.has(f), `${id} 有 ${f}`);
  }
  // v2.2：每個板塊用普通 exits BFS 各自連通且出口互逆；跨域只由 portals 連接。
  for (const z of w.zones.values()) {
    if (!z.id.startsWith('w-lingjie-')) continue;
    const ids = z.rooms.map((r) => r.id);
    const seen = new Set([ids[0]]);
    const q = [ids[0]];
    while (q.length) {
      const room = w.room(q.shift());
      assert.ok(room.livings().length >= 1 || ((room.spawns || []).length >= 1 && room.spawns.every((sp) => { const pr = w.protos.get(sp.id); return Boolean(pr?.master || (pr?.flags || []).includes('sect-master') || (pr?.flags || []).includes('leader')); })), `${room.id} 有生怪`);
      for (const [dir, to] of Object.entries(room.exits)) {
        if (room.borders?.has(dir)) continue; // M-03 步行邊界
        assert.equal(w.room(to).zone, z.id, `${room.id} → ${to} 普通出口同板塊`);
        assert.ok(Object.values(w.room(to).exits).includes(room.id), `${room.id} → ${to} 互逆`);
        if (!seen.has(to)) { seen.add(to); q.push(to); }
      }
      for (const po of room.portals || []) {
        const target = w.room(po.to);
        if (!target || target.zone !== z.id) continue;
        assert.ok(target.portals.some((back) => back.to === room.id), `${room.id} ↔ ${target.id} 區內傳送陣互逆`);
        if (!seen.has(po.to)) { seen.add(po.to); q.push(po.to); }
      }
    }
    assert.equal(seen.size, ids.length, `${z.id} 全板塊連通`);
  }
  const seen = new Set(['w-lingjie-mortal/border-town']);
  const q = ['w-lingjie-mortal/border-town'];
  while (q.length) {
    const room = w.room(q.shift());
    for (const to of [...Object.values(room.exits), ...room.portals.map((po) => po.to)]) if (!seen.has(to)) { seen.add(to); q.push(to); }
  }
assert.equal(seen.size, 459, '透過跨大陸傳送陣全域可達');
  assert.ok([...w.rooms.values()].some((r) => r.portals.length), '有跨域傳送陣');
  // 各等級帶都有怪物可練：低階到終局。
  const mobLevels = [...w.protos.values()].filter((p) => p._v21 && p.flags?.includes('animal') && !p.master && !p.flags.includes('nokill')).map((p) => p.level).sort((a, b) => a - b);
  assert.equal(mobLevels[0], 3);
  assert.ok(mobLevels.some((L) => L <= 60));
  for (const [lo, hi] of [[61, 229], [230, 458], [459, 665], [666, 986], [987, 1368], [1369, 1687], [1688, 2026]]) {
    assert.ok(mobLevels.some((L) => L >= lo && L <= hi), `怪物覆蓋 L${lo}–L${hi}`);
  }
  assert.equal(w.protos.get('w-lingjie-mojie/maliang').level, 2026, '終局真仙馬良 L2026');
});

test('v2.1 22 門派：id、入門門檻、師尊、領地與模擬玩家員額；L1 七門可選、高階門派正確拒絕', async () => {
  assert.equal(LINGJIE_SECT_SLOTS, 4);
  assert.equal(LINGJIE_SECTS.length, 22);
  assert.equal(LINGJIE_SECT_MASTERS.length, 22);
  assert.equal(LINGJIE_SIM_PLAYER_COUNT, 99);
  const byId = Object.fromEntries(LINGJIE_SECTS.map((s) => [s.id, s]));
  const expectedMin = {
    'lj-tianyuan-outer': 1, 'lj-taiyi': 1, 'lj-xiaoji': 1, 'lj-dayan': 1, 'lj-tianmo': 1, 'lj-wanyaogu': 1, 'lj-hualingge': 1,
    'lj-qingmingwei': 459, 'lj-baizao': 459, 'lj-juyuan': 459, 'lj-xuegumen': 459, 'lj-tianling': 666, 'lj-tianpeng': 666, 'lj-wuguang': 666, 'lj-tianlei': 666,
    'lj-shengdao': 987, 'lj-linghuang': 987, 'lj-tianyun': 987, 'lj-zhenling': 1111, 'lj-shenshi': 1111, 'lj-qingyuan': 1369, 'lj-niepan': 1500,
  };
  for (const [id, min] of Object.entries(expectedMin)) assert.equal(byId[id].minLevel, min, `${id} 入門檻`);
  assert.equal(Object.values(byId).filter((s) => s.minLevel === 1).length, 7);
  const w = pureWorld();
  for (const s of LINGJIE_SECTS) {
    assert.ok(w.room(s.home), `${s.id} 駐地 ${s.home}`);
    const fam = FAMILIES[s.id];
    assert.ok(fam, `${s.id} FAMILIES`);
    assert.equal(fam.minLevel, s.minLevel);
    assert.equal(fam.force, s.force);
    assert.ok(w.content.skills[s.force], `${s.force} 已注入`);
    const master = [...w.protos.values()].find((p) => p.kind === 'npc' && p.master?.family === s.id);
    assert.ok(master, `${s.id} 師尊存在`);
    assert.ok(master.master.teaches[s.force] > 0, `${s.masterName} 傳授 ${s.force}`);
    assert.equal(s.sims.length, s.memberCount);
  }
  // L1 凡人：可拜太一門；天雷宗（L666）拒絕；純靈界單機四門名額仍然存在。
  const c = await newChar(w, 'vbai', '測道者', '20 20 20 20', '3');
  const p = c.player;
  assert.equal(p.level, 1);
  goto(w, p, 'w-lingjie-dajin-sects/taiyi-outer-gate');
  let out = strip(await c.cmd('bai 太一純陽接引執事'));
  assert.match(out, /太一純陽接引執事|太一門/);
  assert.ok(p.sectForFamily('lj-taiyi'), 'L1 可拜太一門');
  const lg = [...w.livings].find((l) => l.protoId === 'w-lingjie-leiming/leigang-zunzhe' && l.env);
  assert.ok(lg, '雷罡尊者全圖唯一存在');
  goto(w, p, lg.env.id);
  out = strip(await c.cmd('bai 雷罡尊者'));
  assert.match(out, /入門需 L666/);
  assert.equal(p.sectForFamily('lj-tianlei'), null);
  for (const [room, master, family] of [
    ['w-lingjie-dajin-sects/xiaoji-ice-palace', '寒髓宮主', 'lj-xiaoji'],
    ['w-lingjie-mortal/low-spirit-mine', '大衍千竹執事', 'lj-dayan'],
    ['w-lingjie-dajin-sects/body-tempering-spring', '天魔煉體執事', 'lj-tianmo'],
  ]) {
    goto(w, p, room);
    await c.cmd(`bai ${master}`);
    assert.ok(p.sectForFamily(family), `L1 可拜 ${family}`);
  }
  assert.equal(p.sectList().length, 4);
  assert.equal(p.sectList()[0].family, 'lj-taiyi');
});

test('v2.1 法體雙修：獨立八階、體修不覆寫主等級、三大流派與法體共鳴公式', async () => {
  assert.equal(BODY_STAGES.length, 8);
  assert.deepEqual(BODY_STAGES.map((s) => s.min), [1, 230, 459, 666, 987, 1111, 1369, 1688]);
  assert.equal(bodyStageIndex(1), 0);
  assert.equal(bodyStageAt(229).name, '銅皮境');
  assert.equal(bodyStageAt(230).name, '鐵骨境');
  assert.equal(bodyStageAt(459).name, '銀血境');
  assert.equal(bodyStageAt(666).name, '金身境');
  assert.equal(bodyStageAt(987).name, '玄體境');
  assert.equal(bodyStageAt(1111).name, '聖軀境');
  assert.equal(bodyStageAt(1369).name, '真靈法體');
  assert.equal(bodyStageAt(1688).name, '不滅仙軀');
  assert.deepEqual(Object.keys(BODY_SCHOOLS), ['pure_fa', 'pure_ti', 'dual']);
  const w = pureWorld();
  const player = (await newChar(w, 'vbody', '煉體士', '20 20 20 20', '3')).player;
  const B = w.d.body;
  const b = B.ensure(player);
  assert.deepEqual(BODY_COMBO_SKILLS.map((s) => s.name), ['靈力灌體', '百脈煉寶', '梵聖禦劍', '禁法破局']);
  assert.deepEqual(B.comboSkills(player).map((s) => s.available), [false, false, false, false], '凡胎尚未解鎖連攜');
  b.tiLevel = 100; b.faLevel = 1000; player.level = 1000;
  let m = B.modifiers(player);
  assert.equal(m.school, 'pure_fa');
  assert.equal(m.spellDamageMult, 1.2);
  assert.equal(m.treasureCooldownDelta, -1);
  assert.equal(m.banfaOutputMult, 0.5);
  assert.equal(m.resonance, false);
  assert.equal(m.resonanceBonus, 1);
  b.tiLevel = 1000; player.level = 100; // 主等級（法修）L100、體修 L1000 → 純體修
  m = B.modifiers(player);
  assert.equal(m.school, 'pure_ti');
  assert.equal(m.sealImmune, true);
  assert.ok(Math.abs(m.physicalDamageTakenMult - 0.82) < 1e-12, '玄體境物理減傷 18%');
  assert.ok(Math.abs(m.spellDamageTakenMult - 0.892) < 1e-12, '玄體境法術減傷 10.8%');
  assert.equal(m.autoBigu, true, 'L1000 已結丹自動辟穀');
  assert.ok(B.maxHpMult(player) >= 1.45);
  assert.equal(B.outgoingMultiplier(player, { banfa: true }, 'unarmed'), 1, '純體修完全免疫禁法');
  assert.ok(Math.abs(B.incomingMultiplier(player, {}, { cat: 'spells' }) - 0.892 * 0.75) < 1e-12);
  assert.deepEqual(B.comboSkills(player).map((s) => [s.name, s.available]), [['靈力灌體', true], ['百脈煉寶', true], ['梵聖禦劍', false], ['禁法破局', true]]);
  b.tiLevel = 1400; b.faLevel = 1400; player.level = 1400;
  assert.ok(B.comboSkills(player).every((s) => s.available), 'L1400 法體雙修四大連攜全開');
  // 法體雙修：ratio=.8 -> 共鳴 1+0.25*.8=1.2；未達.75 不共鳴。
  b.faLevel = 1000; b.tiLevel = 800; player.level = 1000;
  m = B.modifiers(player);
  assert.equal(m.school, 'dual');
  assert.ok(Math.abs(m.ratio - 0.8) < 1e-12);
  assert.equal(m.resonance, true);
  assert.ok(Math.abs(m.resonanceBonus - 1.2) < 1e-12);
  assert.ok(Math.abs(m.spellDamageMult - 1.2) < 1e-12);
  b.tiLevel = 500;
  m = B.modifiers(player);
  assert.equal(m.school, 'dual');
  assert.equal(m.resonance, false);
  assert.equal(m.resonanceBonus, 1);
  // 主等級只由法修／主戰力推進；體修再高也不覆寫 p.level（舊制 max(fa,ti) 已廢除）。
  player.level = 120; b.tiLevel = 100;
  assert.equal(B.syncMain(player), 120, '主等級仍是 L120');
  assert.equal(player.level, 120, '體修不覆寫主等級 p.level');
  assert.equal(b.faLevel, 120, 'faLevel 只是主等級的鏡像');
  assert.equal(B.faLevel(player), 120);
  assert.ok(Math.abs(B.ratio(player) - 100 / 120) < 1e-12, '比例＝min(主等級, 體修)/max(主等級, 體修)');
  assert.equal(B.school(player).id, 'dual');
  player.level = 1400;
  assert.equal(B.syncMain(player), 1400);
  assert.equal(b.faLevel, 1400, '主等級推進後 faLevel 鏡像跟上');
  assert.equal(player.level, 1400);
});

test('v2.1 開局生存：本土凡人配齊靈米餅、滿水葫蘆、衣甲桃木劍、辟穀丹與淬體材料；可實際吃喝', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vlife', '凡人甲', '20 20 20 20', '3');
  const p = c.player;
  assert.equal(p.level, 1);
  assert.equal(p.fanren.body.faLevel, 1);
  assert.equal(p.fanren.body.tiLevel, 1);
  assert.equal(p.food, p.maxFood);
  assert.equal(p.water, p.maxWater);
  const names = p.inv.map((it) => it.name);
  for (const name of ['靈米餅', '靈泉葫蘆', '粗布麻衣', '桃木劍', '辟穀丹', '凡階淬體藥散', '低階妖血']) assert.ok(names.includes(name), `開局物資 ${name}`);
  assert.equal(names.filter((n) => n === '靈米餅').length, 2);
  assert.equal(names.filter((n) => n === '凡階淬體藥散').length, 2);
  assert.ok(p.equip.weapon?.weapon, '桃木劍已裝備');
  assert.ok(p.equip.body?.armor, '粗布麻衣已裝備');
  p.food = 10; p.water = 10;
  await c.cmd('eat 靈米餅');
  assert.ok(p.food > 10, '吃靈米餅補飽食');
  await c.cmd('drink 靈泉葫蘆');
  assert.ok(p.water > 10, '喝靈泉葫蘆補飲水');
  // 初始食物、水充足且真能過期不立即餓倒。
  assert.equal(w.d.life.minute(), undefined);
  assert.ok(p.food > 0 && p.water > 0);
});

test('v2.1 淬體、辟穀與飢渴：L230 減半、L459 自動辟穀、辟穀丹生效；體修獨立不覆寫主等級', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vtemp', '淬體士', '20 20 20 20', '3');
  const p = c.player;
  const B = w.d.body;
  // 非聖地不可淬體、不扣材料。
  let before = p.inv.length;
  let out = await c.cmd('temper');
  assert.match(out, /沒有淬體聖地/);
  assert.equal(p.inv.length, before);
  assert.equal(p.fanren.body.tiLevel, 1);
  goto(w, p, 'w-lingjie-mortal/body-tempering-spring');
  assert.ok(w.d.body.modifiers(p).hungerMult === 1);
  out = await c.cmd('temper');
  assert.match(out, /凡階淬體藥散/);
  assert.ok(p.fanren.body.tiLevel > 1);
  assert.equal(p.fanren.body.faLevel, 1);
  assert.equal(p.level, 1, '體修等級再高也不覆寫主等級 p.level');
  assert.equal(w.d.body.modifiers(p).school, 'pure_ti');
  // 材料減少一份
  assert.equal(p.inv.filter((i) => i.name === '凡階淬體藥散').length, 1);
  // 功法八階資料：L230 鐵骨減耗、L459 銀血辟穀。
  const m230 = B.modifiers(p); // 目前低階
  assert.equal(m230.hungerMult, 1);
  p.fanren.body.tiLevel = 230; p.fanren.body.faLevel = 230; p.level = 230;
  assert.equal(B.modifiers(p).stage, '鐵骨境');
  assert.equal(B.modifiers(p).hungerMult, 0.5);
  p.food = 100; p.water = 100;
  w.d.life.minute();
  assert.equal(p.food, 98.5, '築基飢餓消耗 3×0.5=1.5');
  assert.equal(p.water, 98, '築基口渴消耗 4×0.5=2');
  p.fanren.body.tiLevel = 459; p.fanren.body.faLevel = 459; p.level = 459;
  assert.equal(B.modifiers(p).stage, '銀血境');
  assert.equal(B.modifiers(p).autoBigu, true);
  p.food = 100; p.water = 100;
  w.d.life.minute();
  assert.equal(p.food, 100);
  assert.equal(p.water, 100);
  // L1 凡人服辟穀丹亦免疫飢渴。
  const w2 = pureWorld();
  const c2 = await newChar(w2, 'vbigu', '辟穀士', '20 20 20 20', '3');
  const p2 = c2.player;
  assert.equal(w2.d.body.modifiers(p2).hungerMult, 1);
  out = await c2.cmd('eat 辟穀丹');
  assert.match(out, /辟穀丹/);
  assert.equal(p2.fanren.body.bigu, true);
  assert.equal(w2.d.body.modifiers(p2).autoBigu, true);
  p2.food = 50; p2.water = 60;
  w2.d.life.minute();
  assert.equal(p2.food, 50);
  assert.equal(p2.water, 60);
  assert.ok(TEMPER_SITES.length >= 6);
  assert.ok(TEMPER_SITES.every((s) => w.room(s.id)), '所有淬體聖地皆存在');
});

test('v2.1 六大主線資料完整：L1 凡人可接第零章，章節 ids、等級、前置與獎勵串接', () => {
  assert.equal(LINGJIE_STORIES.length, 6);
  assert.deepEqual(LINGJIE_STORY_IDS, ['w-lingjie-mortal-path', 'w-lingjie-outer-rise', 'w-lingjie-tianyuan', 'w-lingjie-xuetian-wilds', 'w-lingjie-mojie', 'w-lingjie-fengyuan']);
  assert.deepEqual(Object.values(LINGJIE_STORY_META).map((s) => s.levels), ['1–458', '459–986', '987–1368', '1369–1687', '1688–1950', '1951–2026']);
  assert.equal(LINGJIE_STORY_META['w-lingjie-mortal-path'].giver, 'w-lingjie-mortal/town-elder');
  assert.equal(LINGJIE_STORY_META['w-lingjie-xuetian-wilds'].steps > 0, true);
  const w = pureWorld();
  assert.ok(w.d.story.lines.has('w-lingjie-mortal-path'));
  assert.ok(w.d.story.lines.get('w-lingjie-outer-rise').requires.includes('w-lingjie-mortal-path'));
  assert.ok(w.d.story.lines.get('w-lingjie-tianyuan').requires.includes('w-lingjie-outer-rise'));
  assert.ok(w.d.story.lines.get('w-lingjie-xuetian-wilds').requires.includes('w-lingjie-tianyuan'));
  assert.ok(w.d.story.lines.get('w-lingjie-mojie').requires.includes('w-lingjie-xuetian-wilds'));
  assert.ok(w.d.story.lines.get('w-lingjie-fengyuan').requires.includes('w-lingjie-mojie'));
  for (const line of LINGJIE_STORIES) {
    assert.ok(w.d.nav.spawnRoomOf(line.giver), `${line.id} giver spawn`);
    for (const st of line.steps) {
      if (st.goal.room) assert.ok(w.room(st.goal.room), `${line.id} room ${st.goal.room}`);
      if (st.goal.npc) assert.ok(w.d.nav.spawnRoomOf(st.goal.npc), `${line.id} npc ${st.goal.npc}`);
      if (st.goal.target) assert.ok(w.protos.has(st.goal.target), `${line.id} target ${st.goal.target}`);
      for (const it of st.reward?.items || []) assert.ok(w.protos.has(it), `${line.id} item ${it}`);
    }
  }
});
