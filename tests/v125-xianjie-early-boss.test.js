import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { installXianjieWorld, XIANJIE_ROOM_COUNT } from '../core/content/xianjie-world.js';
import { FAMILIES } from '../core/realms.js';
import {
  XIANJIE_EARLY_MAINLINE, XIANJIE_EARLY_TOTAL, XIANJIE_EARLY_BY_ID, XIANJIE_EARLY_BY_CHAPTER,
  XIANJIE_EARLY_GROUP, XIANJIE_EARLY_ROOMS, XIANJIE_EARLY_NPCS, XIANJIE_EARLY_KILL_KEYS,
  earlyChapterLabel, earlyStepConditionText, STORY_EVENTS,
} from '../core/content/xianjie-stories.js';
import { XIANJIE_FILL_NPCS, XIANJIE_ZONE_BOSSES } from '../core/content/xianjie-fill.js';
import { XIANJIE_SECT_FAMILIES, XIANJIE_SECT_MASTERS } from '../core/content/xianjie-sects.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const mk = async (w, id, name = '仙界前期', origin = '4') => {
  const c = await newChar(w, id, name, '20 20 20 20', origin);
  c.s.rateLimited = () => false;
  return c;
};
const invHas = (p, protoId) => (p.inv || []).some((it) => it.protoId === protoId);
const spawned = (room, fullId) => room.spawns.some((s) => String(s.id || s.npc || '') === fullId);

test('v125 仙界前期引導主線資料完整（六章 L2027–L2779、房／NPC／擊殺目標皆存在、不覆寫 v120 三大高潮）', () => {
  assert.equal(XIANJIE_EARLY_TOTAL, 6);
  assert.equal(XIANJIE_EARLY_MAINLINE.length, 6);
  assert.equal(Object.keys(XIANJIE_EARLY_BY_ID).length, 6);
  assert.deepEqual(XIANJIE_EARLY_MAINLINE.map((c) => c.id), ['q1', 'q2', 'q3', 'q4', 'q5', 'q6']);
  assert.deepEqual(XIANJIE_EARLY_MAINLINE.map((c) => c.chapter), [1, 2, 3, 4, 5, 6]);
  assert.equal(XIANJIE_EARLY_GROUP.levels, 'L2027–L2779');
  // 不覆寫、不混入 v120 三大高潮事件（v120 測試仍要求 13 事件／3 群組／5 奇物）
  assert.equal(STORY_EVENTS.length, 13);
  assert.equal(STORY_EVENTS.some((e) => /^q/.test(e.id)), false);

  const w = pureWorld();
  installXianjieWorld(w);
  assert.equal(XIANJIE_ROOM_COUNT, 373);
  assert.deepEqual(w.validate(), [], '世界驗證乾淨');

  for (const ch of XIANJIE_EARLY_MAINLINE) {
    for (const k of ['id', 'label', 'name', 'levels', 'room', 'desc', 'hint']) assert.ok(ch[k], `${ch.id} 缺 ${k}`);
    assert.ok(ch.chapter >= 1 && ch.chapter <= 6, `${ch.id} 章序`);
    assert.ok(ch.minLevel >= 2027 && ch.minLevel <= 2779, `${ch.id} minLevel ${ch.minLevel}`);
    const m = /^L(\d+)–L(\d+)$/.exec(ch.levels);
    assert.ok(m, `${ch.id} levels 格式 ${ch.levels}`);
    assert.ok(Number(m[1]) >= 2027 && Number(m[2]) <= 2779, `${ch.id} levels 在 L2027–L2779 內（${ch.levels}）`);
    assert.ok(Number(m[1]) <= ch.minLevel && ch.minLevel <= Number(m[2]), `${ch.id} minLevel 落於 levels 區間`);
    assert.ok(ch.desc.length >= 20, `${ch.id} desc`);
    assert.ok(ch.hint.length >= 10, `${ch.id} hint`);
    assert.ok(w.room(ch.room), `${ch.id} 房間 ${ch.room} 存在`);
    assert.ok(Array.isArray(ch.npcs) && ch.npcs.length >= 1, `${ch.id} npcs`);
    for (const nid of ch.npcs) assert.ok(w.protos.has(nid), `${ch.id} NPC ${nid} 存在`);
    assert.ok(Array.isArray(ch.steps) && ch.steps.length >= 1, `${ch.id} steps`);
    for (const st of ch.steps) {
      assert.ok(st.id && st.desc && st.hint, `${ch.id} 步驟欄位`);
      assert.ok(w.room(st.room), `${ch.id}/${st.id} 房 ${st.room} 存在`);
      assert.ok(Array.isArray(st.kills), `${ch.id}/${st.id} kills`);
      for (const k of st.kills) assert.ok(XIANJIE_EARLY_KILL_KEYS.includes(k), `${ch.id}/${st.id} kill ${k}`);
      assert.ok(earlyStepConditionText(st, ch).includes(st.room), `${ch.id}/${st.id} 條件文字`);
    }
    assert.equal(XIANJIE_EARLY_BY_CHAPTER[ch.chapter], ch);
    assert.ok(earlyChapterLabel(ch).includes('前期') && earlyChapterLabel(ch).includes(ch.label));
    assert.ok(ch.rewardXianyuan > 0, `${ch.id} 獎勵仙元石`);
    for (const it of ch.rewardItems || []) assert.ok(w.protos.has(it), `${ch.id} 獎勵物品 ${it} 存在`);
  }
  // 六章依序覆蓋：落魄山谷 → 冷焰宗 → 烏蒙祖神殿/黑風島大拍賣會/紅月島 → 燭龍道 → 冥寒仙府 → 太歲府外圍
  for (const rid of [
    'w-xianjie-linghuan/luopo-valley', 'w-xianjie-linghuan/luopo-old-road',
    'w-xianjie-linghuan/lengyan-gate', 'w-xianjie-linghuan/lengyan-quiet-room',
    'w-xianjie-heifeng/wumeng-temple', 'w-xianjie-heifeng/heifengdao-auction-isle', 'w-xianjie-heifeng/hongyue-market',
    'w-xianjie-beihan/zhulong-gate', 'w-xianjie-beihan/zhulong-outer-yard', 'w-xianjie-beihan/bailiyan-peak',
    'w-xianjie-minghan/minghan-xianfu-gate', 'w-xianjie-minghan/minghan-sword-hall',
    'w-xianjie-taisui/taisui-outer-square', 'w-xianjie-taisui/taisui-outer-market',
  ]) {
    assert.ok(XIANJIE_EARLY_ROOMS.includes(rid), `前期主線覆蓋 ${rid}`);
    assert.ok(w.room(rid), `前期主線房 ${rid} 存在`);
  }
  for (const rid of XIANJIE_EARLY_ROOMS) assert.ok(w.room(rid), `XIANJIE_EARLY_ROOMS ${rid}`);
  for (const nid of XIANJIE_EARLY_NPCS) assert.ok(w.protos.has(nid), `XIANJIE_EARLY_NPCS ${nid}`);
  for (const k of XIANJIE_EARLY_KILL_KEYS) {
    assert.ok([...w.protos.keys()].some((id) => id.endsWith(`/${k}`)), `擊殺目標 ${k} 有 NPC 原型`);
  }
});

test('v125 仙界前期六章可由 xianstory 查進度並依序結算：到達＋擊殺、章節獎勵、story early／event qN 指令', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vanteearly', '前期主線');
  const p = c.player;
  const XS = w.d.xianstory, Lw = w.d.leveling, LJ = w.d.lingjie;
  assert.equal(p.room().id, 'w-xianjie-linghuan/luopo-valley');
  assert.equal(p.fanren.xianjie.xianyuanShi, 300);

  // 初始進度：0/6，第一章、第一步（須先詢問百造天傀師，不可登入即完成）
  let pr = XS.earlyMainlineProgress(p);
  assert.equal(pr.total, 6); assert.equal(pr.done, 0); assert.equal(pr.complete, false);
  assert.equal(pr.current.id, 'q1'); assert.equal(pr.nextStep.id, 'q1-1');
  assert.deepEqual(XS.earlyEvents(p).map((x) => x.done), [false, false, false, false, false, false]);
  let out = strip(await c.cmd('lingjie xianjie story early'));
  assert.match(out, /仙界前期引導主線（L2027–L2779，0\/6 章）/);
  assert.match(out, /當前：前期 1・靈寰界復甦・落魄山谷/);
  assert.match(out, /○ 前期 1・靈寰界復甦・落魄山谷/);
  out = strip(await c.cmd('lingjie xianjie story'));
  assert.match(out, /仙界篇三大劇情高潮/);
  assert.match(out, /仙界前期引導（L2027–L2779）：0\/6 章/);
  assert.match(out, /○ 前期 1・靈寰界復甦・落魄山谷【落魄山谷甦醒】L2027–L2060/);

  // 依序鎖定：尚未完成第一章前，站在後章房間不會跳章結算
  Lw.setLevel(p, 2770); LJ.syncXianjie(p);
  goto(w, p, 'w-xianjie-taisui/taisui-outer-square');
  await c.cmd('lingjie xianjie story early check');
  assert.equal(XS.earlyMainlineProgress(p).done, 0, '不得跳過前章');
  assert.equal(XS.earlyChapterDone(p, XIANJIE_EARLY_BY_ID.q6), false);

  const askStep = (chId, idx) => {
    for (const a of XIANJIE_EARLY_BY_ID[chId].steps[idx].asks || []) {
      XS.onAsk(p, { protoId: a.npc, id: a.npc }, a.topic.split('|')[0]);
    }
  };

  // q1：落魄山谷詢問百造天傀師＋落魄古道擊殺散修
  Lw.setLevel(p, 2027); LJ.syncXianjie(p);
  goto(w, p, 'w-xianjie-linghuan/luopo-valley');
  out = strip(await c.cmd('lingjie xianjie story event q1'));
  assert.match(out, /未達成|條件未齊/);
  assert.equal(XS.earlyStepDone(p, XIANJIE_EARLY_BY_ID.q1, 0), false);
  askStep('q1', 0);
  assert.equal(XS.earlyStepDone(p, XIANJIE_EARLY_BY_ID.q1, 0), true);
  assert.equal(XS.earlyChapterDone(p, XIANJIE_EARLY_BY_ID.q1), false);
  goto(w, p, 'w-xianjie-linghuan/luopo-old-road');
  LJ.onKill(p, { protoId: 'w-xianjie-linghuan/linghuan-road-bandit', name: '落魄古道散修', level: 2060 });
  assert.equal(XS.earlyChapterDone(p, XIANJIE_EARLY_BY_ID.q1), true);
  assert.equal(p.fanren.xianjie.xianyuanShi, 400);
  assert.equal(XS.earlyMainlineProgress(p).done, 1);
  out = strip(await c.cmd('lingjie xianjie story event q1'));
  assert.match(out, /已完成/);

  // q2：冷焰宗山門→冷焰老祖靜室（小北斗星元功獎勵玉簡）
  Lw.setLevel(p, 2030); LJ.syncXianjie(p);
  goto(w, p, 'w-xianjie-linghuan/lengyan-gate');
  askStep('q2', 0);
  await c.cmd('lingjie xianjie story early check');
  assert.equal(XS.earlyChapterDone(p, XIANJIE_EARLY_BY_ID.q2), false);
  assert.equal(invHas(p, 'xian/xiaobeidou-yugjian'), false);
  goto(w, p, 'w-xianjie-linghuan/lengyan-quiet-room');
  askStep('q2', 1);
  out = strip(await c.cmd('lingjie xianjie story early check'));
  assert.match(out, /2\/6 章|前期 2 完成/);
  assert.equal(XS.earlyChapterDone(p, XIANJIE_EARLY_BY_ID.q2), true);
  assert.equal(invHas(p, 'xian/xiaobeidou-yugjian'), true);
  assert.equal(p.fanren.xianjie.xianyuanShi, 550);

  // q3：烏蒙島祖神殿（無常盟面具）→黑風島大拍賣會→紅月島集市
  Lw.setLevel(p, 2100); LJ.syncXianjie(p);
  for (const [i, rid] of ['w-xianjie-heifeng/wumeng-temple', 'w-xianjie-heifeng/heifengdao-auction-isle', 'w-xianjie-heifeng/hongyue-market'].entries()) {
    goto(w, p, rid);
    askStep('q3', i);
    await c.cmd('lingjie xianjie story early check');
  }
  assert.equal(XS.earlyChapterDone(p, XIANJIE_EARLY_BY_ID.q3), true);
  assert.equal(XS.earlyMainlineProgress(p).done, 3);

  // q4：燭龍道外山門→外院→百里炎道主峰（真言化輪經玉簡）
  for (const [i, rid] of ['w-xianjie-beihan/zhulong-gate', 'w-xianjie-beihan/zhulong-outer-yard', 'w-xianjie-beihan/bailiyan-peak'].entries()) {
    goto(w, p, rid);
    askStep('q4', i);
    await c.cmd('lingjie xianjie story early check');
  }
  assert.equal(XS.earlyChapterDone(p, XIANJIE_EARLY_BY_ID.q4), true);
  assert.equal(invHas(p, 'xian/zhenyan-hualun-yugjian'), true);
  assert.equal(p.fanren.xianjie.xianyuanShi, 550 + 200 + 220);

  // q5：冥寒仙府正門（擊殺守衛）→冥寒劍閣擊殺守劍傀
  Lw.setLevel(p, 2500); LJ.syncXianjie(p);
  goto(w, p, 'w-xianjie-minghan/minghan-xianfu-gate');
  LJ.onKill(p, { protoId: 'w-xianjie-minghan/minghan-gate-guard', name: '冥寒仙府守門衛', level: 2500 });
  await c.cmd('lingjie xianjie story early check');
  goto(w, p, 'w-xianjie-minghan/minghan-sword-hall');
  LJ.onKill(p, { protoId: 'w-xianjie-minghan/minghan-sword-puppet', name: '冥寒劍閣守劍傀', level: 2540 });
  assert.equal(XS.earlyChapterDone(p, XIANJIE_EARLY_BY_ID.q5), true);
  assert.equal(p.fanren.xianjie.xianyuanShi, 1230);

  // q6：太歲府外廣場→太歲坊市（L2770+ 太歲府前置）
  Lw.setLevel(p, 2770); LJ.syncXianjie(p);
  goto(w, p, 'w-xianjie-taisui/taisui-outer-square');
  askStep('q6', 0);
  await c.cmd('lingjie xianjie story early check');
  assert.equal(XS.earlyChapterDone(p, XIANJIE_EARLY_BY_ID.q6), false);
  goto(w, p, 'w-xianjie-taisui/taisui-outer-market');
  askStep('q6', 1);
  out = strip(await c.cmd('lingjie xianjie story early'));
  assert.match(out, /6\/6 章|前期 6 完成/);
  assert.match(out, /仙界前期引導主線（L2027–L2779，6\/6 章）/);
  pr = XS.earlyMainlineProgress(p);
  assert.equal(pr.done, 6); assert.equal(pr.complete, true); assert.equal(pr.current, null);
  assert.equal(p.fanren.xianjie.xianyuanShi, 1530, '300 起始＋100＋150＋200＋220＋260＋300');
  assert.deepEqual(XS.earlyEvents(p).map((x) => x.done), [true, true, true, true, true, true]);
  out = strip(await c.cmd('lingjie xianjie story'));
  assert.match(out, /仙界前期引導（L2027–L2779）：6\/6 章/);
  assert.match(out, /✔ 前期 6・太歲府前置・外圍/);
  out = strip(await c.cmd('lingjie xianjie story event q6'));
  assert.match(out, /已完成/);
  // 前期六章結算不影響 v120 三大高潮進度
  const gp = XS.groupProgress(p);
  assert.equal(gp.xiuluo.done, 0); assert.equal(gp.jinyuan.done, 0); assert.equal(gp.taisui.done, 0);
});

test('v125 積鱗空境與北冥虛空各補三處守關 Boss：L3000+、boss/main、專屬攻擊訊息與仙界掉落、已掛 spawns 且 validate 乾淨', () => {
  const w = pureWorld();
  const res = installXianjieWorld(w);
  assert.equal(res.rooms, 373);
  assert.deepEqual(w.validate(), [], '世界驗證乾淨');
  const expectRooms = {
    'w-xianjie-jilin': ['jilin-ancient-cave', 'jilin-crack-hall', 'jilin-demon-suppress-tower'],
    'w-xianjie-beiming': ['beiming-void-gate', 'beiming-backflow-altar', 'beiming-ancient-shipwreck'],
  };
  for (const [zid, rooms] of Object.entries(expectRooms)) {
    const bosses = XIANJIE_ZONE_BOSSES[zid];
    assert.ok(Array.isArray(bosses) && bosses.length === 3, `${zid} 三處守關 Boss`);
    assert.deepEqual(bosses.map((b) => b.room).sort(), [...rooms].sort(), `${zid} Boss 掛在深處房`);
    const bossKeys = bosses.map((b) => b.key);
    for (const k of bossKeys) {
      assert.ok((XIANJIE_FILL_NPCS[zid] || []).some((s) => s.key === k), `${zid}/${k} 由填充表定義`);
    }
    for (const b of bosses) {
      const fullId = `${zid}/${b.key}`;
      const npc = w.protos.get(fullId);
      assert.ok(npc, `Boss 原型 ${fullId} 存在`);
      assert.equal(npc.kind, 'npc');
      assert.ok(npc.level >= 3000, `${fullId} 境界 L${npc.level} ≥ 3000`);
      assert.ok(npc.flags.includes('boss'), `${fullId} boss flag`);
      assert.ok(npc.flags.includes('main'), `${fullId} main flag`);
      assert.ok(String(npc.desc || '').length >= 20, `${fullId} 專屬 desc`);
      assert.ok(Array.isArray(npc.abilities) && npc.abilities.length >= 2, `${fullId} 專屬 abilities`);
      assert.ok(Array.isArray(npc.attackMsgs) && npc.attackMsgs.length >= 2, `${fullId} 專屬攻擊訊息`);
      for (const msg of npc.attackMsgs) assert.match(msg, /\$N/, `${fullId} 攻擊訊息 $N`);
      assert.ok(String(npc.weapon || '').startsWith('xian/'), `${fullId} 仙界武器 ${npc.weapon}`);
      assert.ok(Object.keys(npc.enable || {}).length >= 1, `${fullId} enable 仙術`);
      for (const s of Object.keys(npc.skills || {})) assert.ok(w.d.skills.def(s), `${fullId} 技能 ${s}`);
      assert.ok(Array.isArray(npc.drops) && npc.drops.length >= 1, `${fullId} 仙界物品掉落`);
      for (const d of npc.drops) {
        assert.ok(String(d.item).startsWith('xian/'), `${fullId} 掉落仙界物品 ${d.item}`);
        assert.ok(w.protos.has(w.resolveId(zid, d.item)), `${fullId} 掉落 ${d.item} 原型存在`);
      }
      const room = w.room(`${zid}/${b.room}`);
      assert.ok(room, `Boss 房 ${zid}/${b.room} 存在`);
      assert.ok(spawned(room, fullId), `${zid}/${b.room} spawns 掛上 ${b.key}`);
    }
    // 加入 Boss 後原有常規怪與商店仍充足
    const zoneDef = w.zones.get(zid);
    const keys = zoneDef.rooms.flatMap((r) => r.spawns.map((s) => s.id || s.npc || '')).filter((x) => x.startsWith(`${zid}/`));
    const npcs = [...new Set(keys)].map((id) => w.protos.get(id));
    const regular = npcs.filter((n) => !n.flags.includes('boss') && !n.flags.includes('main'));
    const mobs = npcs.filter((n) => n.flags.includes('mob'));
    assert.ok(regular.length >= 4, `${zid} 常規 NPC ${regular.length} ≥ 4`);
    assert.ok(mobs.length >= 2, `${zid} 常規練功怪 ${mobs.length} ≥ 2`);
    assert.ok(npcs.some((n) => n.shop), `${zid} 商店／掌櫃仍在`);
    assert.ok(npcs.length >= (zid === 'w-xianjie-jilin' ? 20 : 16), `${zid} NPC 數 ${npcs.length}`);
  }
});

test('v125 黑風城（w-xianjie-heitu・古雲大陸）與黑風海域（w-xianjie-heifeng・群島）名稱明確區隔且 travel 不歧義', async () => {
  const w = pureWorld();
  installXianjieWorld(w);
  assert.deepEqual(w.validate(), [], '世界驗證乾淨');
  assert.equal(w.room('w-xianjie-heitu/heifeng-south-gate').name, '古雲大陸・黑風城南門');
  assert.equal(w.room('w-xianjie-heitu/heifeng-square').name, '古雲大陸・黑風城廣場');
  assert.equal(w.room('w-xianjie-heitu/heifeng-dark-alley').name, '古雲大陸・黑風暗巷');
  for (const rid of ['heifeng-south-gate', 'heifeng-square', 'heifeng-dark-alley']) {
    const r = w.room(`w-xianjie-heitu/${rid}`);
    assert.match(r.name, /^古雲大陸/, `黑風城房 ${rid} 加註古雲大陸`);
    assert.ok(r.desc.includes('古雲大陸與黑土仙域'), `${rid} desc 標明古雲大陸與黑土仙域`);
    assert.equal(w.room(`w-xianjie-heifeng/${rid}`), null, `黑風海域無同名房 ${rid}`);
  }
  // 黑風海域（群島）房名不再與黑風城房名重疊
  const heifengRooms = [...w.rooms.values()].filter((r) => r.zone === 'w-xianjie-heifeng');
  assert.equal(heifengRooms.length, 36);
  for (const r of heifengRooms) {
    assert.equal(r.name.startsWith('古雲大陸・黑風城'), false, `${r.id} 非古雲大陸黑風城`);
    assert.equal(r.name.includes('古雲大陸'), false, `${r.id} 不冠古雲大陸`);
  }
  assert.equal(w.room('w-xianjie-heifeng/heifeng-west-route').name, '黑風海域・西航道');
  const heituRooms = [...w.rooms.values()].filter((r) => r.zone === 'w-xianjie-heitu');
  assert.equal(heituRooms.filter((r) => r.name.includes('黑風')).length, 3);
  // 城內 NPC 亦加註古雲大陸
  assert.match(w.protos.get('w-xianjie-heitu/heifeng-square-guard').desc, /古雲大陸黑風城/);
  assert.match(w.protos.get('w-xianjie-heitu/heifeng-square-guard').desc, /黑風海域/);
  assert.match(w.protos.get('w-xianjie-heitu/heifeng-alley-thug').desc, /古雲大陸黑風城暗巷/);

  // travel／nav resolve：黑風城系列落黑土仙域，黑風海域落黑風海域板塊
  const c = await mk(w, 'vantenav', '地標測試');
  const p = c.player;
  const NAV = w.d.nav;
  const cases = [
    ['黑風城', 'w-xianjie-heitu/'],
    ['黑風城南門', 'w-xianjie-heitu/heifeng-south-gate'],
    ['黑風城廣場', 'w-xianjie-heitu/heifeng-square'],
    ['黑風暗巷', 'w-xianjie-heitu/heifeng-dark-alley'],
    ['古雲大陸・黑風城南門', 'w-xianjie-heitu/heifeng-south-gate'],
    ['黑風海域', 'w-xianjie-heifeng/'],
    ['黑風海域・西航道', 'w-xianjie-heifeng/heifeng-west-route'],
    ['黑風島大拍賣會', 'w-xianjie-heifeng/heifengdao-auction-isle'],
  ];
  for (const [word, expect] of cases) {
    const hit = NAV.resolve(p, word);
    assert.ok(hit, `resolve ${word}`);
    assert.ok(hit.startsWith(expect) || hit === expect, `resolve ${word} → ${hit}（預期 ${expect}）`);
    assert.ok(w.room(hit), `resolve ${word} 落存在房間 ${hit}`);
  }
  assert.ok(NAV.resolve(p, '黑風城').startsWith('w-xianjie-heitu/'));
  assert.ok(NAV.resolve(p, '黑風海域').startsWith('w-xianjie-heifeng/'));
  assert.notEqual(w.room(NAV.resolve(p, '黑風城')).zone, w.room(NAV.resolve(p, '黑風海域')).zone);
  // travel 路徑可實際抵達兩地（傳送陣全通）
  const planCity = NAV.plan(p, '黑風城');
  assert.ok(!planCity.error, `plan 黑風城 ${planCity.error || ''}`);
  assert.ok(planCity.dest.startsWith('w-xianjie-heitu/'));
  const planSea = NAV.plan(p, '黑風海域');
  assert.ok(!planSea.error, `plan 黑風海域 ${planSea.error || ''}`);
  assert.ok(planSea.dest.startsWith('w-xianjie-heifeng/'));
});

test('v125 仙界 17 門派 FAMILIES 補 master 欄位（師尊 id／名／房）且 w.d.sect 仙門 rank1 師尊對應一致', () => {
  const w = pureWorld();
  installXianjieWorld(w);
  assert.deepEqual(w.validate(), [], '世界驗證乾淨');
  assert.equal(Object.keys(XIANJIE_SECT_MASTERS).length, 17);
  assert.equal(Object.keys(XIANJIE_SECT_FAMILIES).length, 17);
  for (const [fid, fam] of Object.entries(XIANJIE_SECT_FAMILIES)) {
    const ms = XIANJIE_SECT_MASTERS[fid];
    assert.ok(ms, `${fid} 師尊表`);
    assert.equal(fam.master, ms.id, `${fid} FAMILIES.master`);
    assert.equal(fam.masterName, ms.name, `${fid} masterName`);
    assert.equal(fam.masterRoom, ms.room, `${fid} masterRoom`);
    assert.equal(fam.sect, true, `${fid} sect 標記`);
    assert.equal(fam.plane, 'xianjie', `${fid} plane`);
    assert.ok(Number.isFinite(fam.minLevel) && fam.minLevel >= 2027 && fam.minLevel <= 3660, `${fid} minLevel 數值`);
    assert.equal(FAMILIES[fid].master, fam.master, `${fid} 已併入共用 FAMILIES`);
    const npc = w.protos.get(fam.master);
    assert.ok(npc, `${fid} 師尊原型 ${fam.master} 存在`);
    assert.equal(npc.master?.family, fid, `${fid} 師尊 master.family 反向一致`);
    assert.equal(npc.master?.rank, 1, `${fid} 師尊 rank 1`);
    assert.ok(npc.master?.teaches && Object.keys(npc.master.teaches).length >= 1, `${fid} 師尊 teaches`);
    const room = w.room(fam.masterRoom);
    assert.ok(room, `${fid} 師尊房 ${fam.masterRoom} 存在`);
    assert.ok(spawned(room, fam.master), `${fid} 師尊已掛 spawns ${fam.masterRoom}`);
    const entry = w.d.sect.get(fid);
    assert.ok(entry, `w.d.sect.get(${fid})`);
    assert.equal(entry.name, fam.name);
    assert.ok(entry.rank1.length >= 1, `${fid} rank1 有師尊`);
    assert.equal(entry.rank1[0].id, fam.master, `${fid} rank1[0] 即代表師尊`);
    assert.ok(entry.masters.some((m) => m.id === fam.master), `${fid} masters 含師尊`);
    assert.equal(entry.force?.id, fam.force, `${fid} 鎮派內功`);
  }
  const zhulong = w.d.sect.get('xian-zhulong');
  assert.equal(zhulong.rank1[0].id, 'w-xianjie-beihan/zhulong-jieyin-zhishi');
  assert.equal(zhulong.rank1[0].name, '燭龍道接引執事');
  assert.equal(XIANJIE_SECT_FAMILIES['xian-zhulong'].master, 'w-xianjie-beihan/zhulong-jieyin-zhishi');
  // v130：原正主百里炎升 rank2（minContrib 20／minExp 5000）。
  const bailiyan = w.protos.get('w-xianjie-beihan/bailiyan');
  assert.ok(bailiyan?.master, '百里炎師尊原型');
  assert.equal(bailiyan.master.rank, 2);
  assert.equal(bailiyan.master.minContrib, 20);
  assert.equal(bailiyan.master.minExp, 5000);
  assert.ok(zhulong.rank2.some((m) => m.id === 'w-xianjie-beihan/bailiyan'), '燭龍道 rank2 含百里炎');
  const xianSects = w.d.sect.all().filter((s) => s.id.startsWith('xian-'));
  assert.equal(xianSects.length, 39);
  for (const s of xianSects) assert.ok(s.rank1.length >= 1, `${s.id} w.d.sect.all() rank1 有師尊`);
});
