import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { LINGJIE_SECT_FORCES } from '../core/content/lingjie-sects.js';
import { LINGJIE_ARTS, lingjieManualItems } from '../core/content/lingjie-arts.js';
import { LINGJIE_BREAKTHROUGH_PILLS } from '../core/content/lingjie-breakthrough.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');

// 1) 突破丹供應與動態天劫：純靈界突破流程不再卡死。
test('v109 突破丹七階有來源，缺少天劫怪時動態生成並可完成突破', async () => {
  const w = pureWorld();
  // 突破丹原型與取得管道（商店／掉落）。
  for (const [realm, def] of Object.entries(LINGJIE_BREAKTHROUGH_PILLS)) {
    assert.ok(w.protos.has(def.id), `突破丹 ${def.id}（${realm}）已注入`);
    assert.ok(w.d.require.itemSource(def.id).length > 0, `突破丹 ${def.id} 有取得來源`);
  }
  const c = await newChar(w, 'vbtaudit', '破境實測', '20 20 20 20', '3');
  const p = c.player;
  goto(w, p, 'w-lingjie-mortal/dayan-bamboo-ridge');
  // v111 統一 9 階：直接驗證 cultivate.breakthrough 的條件檢查、動態天劫與原子同步。
  // 築基→結丹：L458＋凝金丹／結金丹＋小雷劫（common/thunder-spirit 原型不存在 → 動態生成 L459 天劫雷靈）。
  p.level = 458; p.realm = 2; p.trialPassed = null; p.targets = [];
  p.exp = 2_000_000; p.maxNeiliBase = 5000; p.hp = p.maxHp; p.neili = p.maxNeili; p.jing = p.maxJing;
  let out = strip(await c.cmd('breakthrough'));
  assert.match(out, /凝金丹|結金丹/, '未持突破丹時列出缺少條件');
  assert.equal(p.realm, 2);
  w.clone('common/jindan-pill').moveTo(p);
  out = strip(await c.cmd('breakthrough'));
  assert.match(out, /天劫雷靈/, '缺少原型時生成金丹雷劫');
  const thunder = p.room().livings().find((l) => l.protoId === 'common/thunder-spirit');
  assert.ok(thunder, '天劫化身降臨房間');
  assert.equal(thunder.level, 459, '天劫等級對齊關隘門檻');
  assert.equal(thunder.trialFor, p);
  w.d.combat.die(thunder, p);
  w.d.combat.stopAll(p); p.targets = [];
  assert.equal(p.trialPassed, 'jindan', '擊敗天劫後標記渡劫通過');
  const origChance = w.rng.chance;
  w.rng.chance = () => true;
  try {
    out = strip(await c.cmd('breakthrough'));
    assert.match(out, /突破到了「結丹」境界/);
    assert.equal(p.realm, 3);
    assert.equal(p.level, 459, 'L458 → L459（結丹初期起跳，realm 與 level 原子同步）');
    assert.ok(p.exp >= w.d.leveling.expForCap(459, p), 'p.exp 補足等級經驗下限');
  } finally { w.rng.chance = origChance; }

  // 化神→煉虛（無天劫）：L1110＋靈氣充盈 spirit_rich＋煉虛丹即可破境，不再生成星劫。
  p.level = 1110; p.realm = 5; p.trialPassed = null; p.targets = [];
  p.exp = 5_000_000; p.maxNeiliBase = 20000; p.hp = p.maxHp; p.neili = p.maxNeili; p.jing = p.maxJing;
  const noPill = strip(await c.cmd('breakthrough'));
  assert.match(noPill, /煉虛丹/, '化神→煉虛需要煉虛丹');
  assert.equal(p.realm, 5);
  w.clone('common/lianxu-dan').moveTo(p);
  w.rng.chance = () => true;
  try {
    out = strip(await c.cmd('breakthrough'));
    assert.match(out, /突破到了「煉虛」境界/);
    assert.equal(p.realm, 6);
    assert.equal(p.level, 1111);
    assert.equal(p.room().livings().some((l) => l.protoId === 'common/star-tribulation'), false, '煉虛破境不再生成星劫');
  } finally { w.rng.chance = origChance; }
});

// 2) 高階板塊傳送陣旗標＋nav 舊世界房號保底。
test('v109 蠻荒／魔劫有傳送陣據點，nav 舊房號不再回 null', async () => {
  const w = pureWorld();
  assert.ok(w.room('w-lingjie-wilds/wilds-market-camp').has('teleport'), '蠻荒集市營地為傳送陣據點');
  assert.ok(w.room('w-lingjie-mojie/allied-supply-camp').has('teleport'), '聯軍補給營為傳送陣據點');
  // 十一大板塊經 exits＋room.portals 可從飛昇台全部走到。
  const seen = new Set(['w-lingjie-tianyuan/feisheng-platform']);
  const queue = ['w-lingjie-tianyuan/feisheng-platform'];
  while (queue.length) {
    const id = queue.shift();
    const room = w.rooms.get(id);
    const nextIds = [...Object.values(room.exits || {}), ...(room.portals || []).map((x) => x.to)];
    for (const nid of nextIds) {
      const nr = w.room(nid);
      if (!nr || seen.has(nr.id)) continue;
      seen.add(nr.id);
      queue.push(nr.id);
    }
  }
assert.equal(seen.size, 369, `飛昇台可連通全 315 房（實得 ${seen.size}）`);
  // nav.recall：p.recall 房間不存在時退回飛昇台而不是 null。
  const c = await newChar(w, 'vnavaudit', '導航測試', '20 20 20 20', '3');
  const p = c.player;
  p.recall = 'w-lingjie-mortal/not-a-real-room';
  goto(w, p, 'w-lingjie-mortal/spirit-spring-creek');
  w.d.nav.recall(p);
  assert.equal(p.room().id, 'w-lingjie-tianyuan/feisheng-platform', '找不到復活點房時退回飛昇台');
});

// 3) 命名衝突清理：心法名／招式名／秘笈 ids／perform 鍵／跨區重複物品。
test('v109 命名衝突：心法、招式、秘笈 ids、perform 鍵與重複物品皆已收斂', () => {
  const w = pureWorld();
  const S = w.d.skills;
  const artNames = new Set(Object.values(LINGJIE_ARTS).map((d) => d.name));
  for (const [id, force] of Object.entries(LINGJIE_SECT_FORCES)) {
    assert.equal(artNames.has(force.name), false, `心法 ${id}「${force.name}」不再與藝術同名`);
  }
  assert.equal(artNames.has('太一純陽訣'), true, '太一純陽訣仍是藝術名');
  // 招式名不再等於武功名／秘笈裸名。
  assert.equal(S.def('bixie-shenlei').performs['bixie-shenlei-1'].name, '辟邪雷球');
  assert.equal(S.def('dageng-jianzhen').performs['dageng-jianzhen-1'].name, '金色劍絲');
  assert.equal(S.def('yuanci-shenguang').performs['yuanci-shenguang-1'].name, '五色元磁光');
  // 每門藝術的 perform 鍵改為獨立鍵（不再全部 p1／p2），同類別不撞號。
  const seenKeys = new Set();
  for (const [id, def] of Object.entries(LINGJIE_ARTS)) {
    const expectedKeys = id === 'qingyuan-jianjue' ? [`${id}-1`, `${id}-2`, `${id}-3`] : [`${id}-1`, `${id}-2`];
    assert.deepEqual(Object.keys(def.performs).sort(), expectedKeys, `${id} 使用獨立絕招鍵`);
    for (const k of Object.keys(def.performs)) {
      const full = `${def.cats[0]}.${k}`;
      assert.equal(seenKeys.has(full), false, `絕招鍵 ${full} 唯一`);
      seenKeys.add(full);
      assert.notEqual(def.performs[k].name, def.name, `${id} 招式名不與武功同名`);
    }
  }
  // 秘笈 ids 不再包含裸武功名。
  for (const [itemId, item] of Object.entries(lingjieManualItems())) {
    const skill = item.book?.skill;
    if (!skill || !LINGJIE_ARTS[skill]) continue;
    assert.equal(item.ids.includes(LINGJIE_ARTS[skill].name), false, `${itemId} ids 不含裸武功名`);
    assert.ok(item.ids.some((x) => String(x).includes('秘笈')), `${itemId} 保留秘笈別名`);
  }
  // 跨區重複物品已收斂為單一原型。
  const crystalNames = ['天雷晶', '血海靈晶'];
  for (const name of crystalNames) {
    const hits = [...w.protos.values()].filter((p) => p.kind === 'item' && p.name === name);
    assert.equal(hits.length, 1, `${name} 只剩單一原型（實得 ${hits.map((h) => h.id).join(',')}）`);
  }
  assert.ok(w.protos.has('w-lingjie-leiming/thunder-crystal'));
  assert.ok(w.protos.has('w-lingjie-xuetian/xuehai-spirit-crystal'));
  assert.equal(w.protos.has('w-lingjie-tianyuan/thunder-crystal'), false);
  assert.equal(w.protos.has('w-lingjie-tianyuan/xuehai-spirit-crystal'), false);
  assert.deepEqual(w.validate(), [], '命名收斂後世界驗證乾淨');
});

// 4) 跳級同步改為基本功＋特殊功雨露均霑，再保底戰力。
test('v109 跳級同步：所有已學基本功與特殊功一起分攤配額並保底達標', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vspreadaudit', '雨露測試', '20 20 20 20', '3');
  const p = c.player;
  p.exp = 2e7; // 拉高技能上限，讓 goal 可達
  p.skills = { force: 40, sword: 40, dodge: 40, parry: 40, unarmed: 40, 'taiyi-chunyang-jian': 4 };
  const raised = w.d.leveling.syncSkillsToPower(p, 200);
  assert.ok(raised.includes('taiyi-chunyang-jian'), '已學特殊功也分到雨露配額');
  assert.ok(p.skills['taiyi-chunyang-jian'] > 4, '特殊功等級被拉高');
  assert.ok(p.skills.force > 40 && p.skills.sword > 40, '基本功同步提升');
  assert.equal(p.skills.whip, undefined, '未學的基本功不憑空出現');
  assert.ok(w.d.skills.power(p) >= 200, `保底戰力達 goal 200（實得 ${w.d.skills.power(p)}）`);
});

// 5) 玩家可見文案去除舊星團字樣。
test('v109 撿屍與死亡文案不再出現星團幣／星團法', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vtextaudit', '文案測試', '20 20 20 20', '3');
  const p = c.player;
  goto(w, p, 'w-lingjie-mortal/spirit-spring-creek');
  const wolf = w.clone('w-lingjie-mortal/spirit-wolf');
  wolf.moveTo(p.room());
  const origChance = w.rng.chance;
  w.rng.chance = () => false;
  w.d.combat.die(wolf, p);
  w.rng.chance = origChance;
  c.clear();
  const got = strip(await c.cmd('get all from corpse'));
  assert.match(got, /靈石/, '撿屍顯示靈石');
  assert.doesNotMatch(got, /星團/, '撿屍不出現星團字樣');
  goto(w, p, 'w-lingjie-mortal/spirit-spring-creek');
  p.deaths = 0;
  const out = [];
  const origTell = p.tell;
  p.tell = (t) => { out.push(String(t)); };
  try {
    w.d.death.playerDie(p, null);
  } finally { p.tell = origTell; }
  const txt = strip(out.join('\n'));
  assert.match(txt, /天地靈氣/, '死亡提示用修行界文案');
  assert.doesNotMatch(txt, /星團/, '死亡提示不出現星團字樣');
});

test('v109 跳級雨露均霑兩階段：階段0有限配額＋達goal即停、階段1核心四類補到goal', async () => {
  const w = pureWorld();
  const S = w.d.skills;
  const L = w.d.leveling;
  // 階段 0 提前達 goal 即停：所有已學基本功與特殊功同池，未學基本功不憑空出現，最終戰力達 goal。
  const c1 = await newChar(w, 'spreadstop', '雨露停損', '20 20 20 20', '3');
  const p1 = c1.player;
  p1.exp = 2e7;
  p1.skills = { force: 40, sword: 40, dodge: 40, parry: 40, unarmed: 40, 'taiyi-chunyang-jian': 4 };
  const raised1 = L.syncSkillsToPower(p1, 200);
  assert.ok(raised1.includes('taiyi-chunyang-jian'), '階段0 已學特殊功同池分到配額');
  assert.equal(p1.skills.whip, undefined, '未學基本功不憑空出現');
  assert.ok(S.power(p1) >= 200, '兩階段後達 goal 200');
  assert.ok(S.power(p1) <= 210, `達 goal 即停，不過度灌點（實得 ${S.power(p1)}）`);
  // 階段 1 保底：jumpHint=1 使階段0 配額僅 4 點，不足以達 goal → 核心四類基本功輪流補到 goal。
  const c2 = await newChar(w, 'spreadcore', '雨露保底', '20 20 20 20', '3');
  const p2 = c2.player;
  p2.exp = 2e7;
  p2.skills = { force: 5, sword: 5, dodge: 5, parry: 5, unarmed: 5, 'taiyi-chunyang-jian': 5 };
  const before = Object.values(p2.skills).reduce((a, b) => a + b, 0);
  const raised2 = L.syncSkillsToPower(p2, 60, 1);
  assert.ok(raised2.length >= 4, '階段0＋階段1 皆有提升');
  assert.ok(S.power(p2) >= 60, `階段1 保底達 goal 60（實得 ${S.power(p2)}）`);
  assert.ok(S.power(p2) <= 70, `核心補到 goal 後停手（實得 ${S.power(p2)}）`);
  for (const cat of ['force', 'sword', 'dodge', 'parry']) assert.ok(p2.skills[cat] > 5, `${cat} 由核心保底提升`);
  assert.equal(p2.skills.unarmed, 5, '非核心已學基本功僅吃階段0 配額，不被保底硬拉');
  assert.ok(Object.values(p2.skills).reduce((a, b) => a + b, 0) > before);
});
