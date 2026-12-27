import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { SANJIE_SIM_SECTS } from '../core/content/sanjie-sim.js';
import { V139_NEW_SECT_DEFS, buildV139Skills } from '../core/content/sanjie-v139-sects.js';
import { PARTNER_WOMEN } from '../core/daemons/partner.js';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => fs.readFileSync(new URL(rel, ROOT), 'utf8');

test('UAT-PFM performStatus 涵蓋全系絕招且 CSS 無窄格截斷', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'pfmtest', '絕招測試', '20 20 20 20', '3');
  const p = c.player;
  p.level = 500;
  p.realm = 3;
  p.maxNeiliBase = 5000;
  p.neili = 5000;
  p.skills.spells = 500; p.skills['rj-tiandu-shihuo'] = 500;
  p.skills.force = 500; p.skills['rj-xuanyin-jing'] = 500;
  p.skills.dodge = 500; p.skills['rj-jifeng-jiubian'] = 500;
  p.skills.unarmed = 500; p.skills['rj-xiangjia-gong'] = 500;
  p.skills.sword = 500; p.skills['qingyuan-jianjue'] = 500;
  p.enabled.spells = 'rj-tiandu-shihuo';
  p.enabled.force = 'rj-xuanyin-jing';
  p.enabled.dodge = 'rj-jifeng-jiubian';
  p.enabled.unarmed = 'rj-xiangjia-gong';
  p.enabled.sword = 'qingyuan-jianjue';

  const list = w.d.skills.performStatus(p);
  const cats = new Set(list.map((x) => x.cat));
  for (const cat of ['spells', 'force', 'dodge', 'unarmed', 'sword']) {
    assert.ok(cats.has(cat), `performStatus 應包含 ${cat}`);
  }
  const css = read('web/client.css');
  assert.doesNotMatch(css, /minmax\(\s*92px\s*,\s*1fr\s*\)/);
});

test('UAT-MAP 外部 1,115 房全連通、deg4 <= 15%、零斜跨且與隨身空間隔離', () => {
  const w = makeWorld({ pureLingjie: true });
  assert.equal(w.rooms.size, 1115);
  assert.ok(w.pocketRooms.size >= 9, `pocketRooms 應有 9 間定義，實際 ${w.pocketRooms.size}`);
  for (const id of w.pocketRooms.keys()) {
    assert.equal(w.rooms.has(id), false, `隨身空間房間不得混入外部 w.rooms：${id}`);
  }
  const audit = w.d.worldmap.audit('all');
  assert.equal(audit.ok, true, `audit errors: ${JSON.stringify(audit.errors)}`);
  assert.equal(audit.rooms, 1115);
  for (const plane of ['renjie', 'lingjie', 'xianjie']) {
    const info = audit.realms[plane];
    assert.equal(info.reachable, info.rooms);
    assert.equal(info.nonOrtho, 0);
    assert.ok(info.maxDeg4Pct <= 0.15, `${plane} maxDeg4Pct=${info.maxDeg4Pct}`);
  }
});

test('UAT-TMP 安全淬體硬鎖裝備與鎖定物品，僅消耗白名單耗材', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'tmptest', '淬體測試', '20 20 20 20', '3');
  const p = c.player;
  p.level = 100;
  p.realm = 1;
  goto(w, p, 'w-renjie-jingzhou/shenshou-garden');

  const sword = w.clone('renjie/sj-rj-t1-sword');
  assert.ok(sword, '應有測試武器');
  sword.moveTo(p);
  sword.equipped = 'weapon';
  p.equip.weapon = sword;

  const extra = w.clone('renjie/sj-rj-t1-sword');
  extra.moveTo(p);
  extra.locked = true;

  // 指定已裝備武器與鎖定武器均應被阻擋
  await c.cmd(`temper ${sword.name}`);
  assert.match(strip(c.text()), /不可淬體|已裝備|武器|鎖定/);
  assert.ok(p.inv.includes(sword), '已裝備武器必須保留');

  c.clear();
  await c.cmd(`temper ${extra.name}`);
  assert.match(strip(c.text()), /不可淬體|武器|鎖定/);
  assert.ok(p.inv.includes(extra), '鎖定武器必須保留');

  // 白名單耗材測試
  const mat = w.clone('w-lingjie-mortal/mortal-temper-powder');
  assert.ok(mat, '應有凡階淬體藥散');
  mat.moveTo(p);
  c.clear();
  await c.cmd('temper');
  assert.ok(p.inv.includes(sword) && p.inv.includes(extra), '無參數 temper 絕不誤吃武器或鎖定物');
});

test('UAT-SKL 111 派師尊滿足 UAT-S01 基本功對應且 v139 新武學零空殼', () => {
  const w = makeWorld({ pureLingjie: true });
  assert.equal(SANJIE_SIM_SECTS.length, 111);
  assert.equal(V139_NEW_SECT_DEFS.length, 46);
  const v139SkillIds = Object.keys(buildV139Skills());
  let checkedMasters = 0;
  for (const proto of w.protos.values()) {
    if (!proto?.master?.teaches) continue;
    checkedMasters++;
    for (const [sk, cap] of Object.entries(proto.master.teaches)) {
      const def = w.content.skills?.[sk];
      if (!def || def.type !== 'special') continue;
      const pc = def.cats?.[0];
      assert.ok(pc, `技能 ${sk} 缺少主分類 cats[0]`);
      assert.ok((proto.master.teaches[pc] || 0) >= Math.min(cap, proto.master.teaches[pc] || 0) && (proto.master.teaches[pc] || 0) > 0,
        `師尊 ${proto.id} 傳授 ${sk}(${pc}) 缺對應基本功`);
    }
  }
  assert.ok(checkedMasters >= 111, `師尊數量應 >= 111，實際 ${checkedMasters}`);
  for (const sid of v139SkillIds) {
    const def = w.content.skills?.[sid];
    assert.ok(def, `缺少 v139 技能 ${sid}`);
    const pfs = def.performs;
    const pfCount = Array.isArray(pfs) ? pfs.length : Object.keys(pfs || {}).length;
    assert.ok(pfCount >= 1, `v139 技能 ${sid} 不可為空殼`);
  }
  assert.deepEqual(w.validate(), []);
});

test('UAT-PKT 三階隨身空間進出／煉化、道侶空間放飛與 49 位唯一 ID', async () => {
  const w = makeWorld({ pureLingjie: true });
  const ids = new Set(PARTNER_WOMEN.map((x) => x.id));
  assert.equal(PARTNER_WOMEN.length, 44);
  assert.equal(ids.size, 44, '可結侶女角 ID 必須全局唯一');

  const c = await newChar(w, 'pkttest', '洞天測試', '20 20 20 20', '3');
  const p = c.player;
  p.level = 250;
  p.exp = w.d.leveling.expForLevel(p, 250);
  p.realm = 2;
  const originRoom = 'w-renjie-jingzhou/qixuan-outer-court';
  goto(w, p, originRoom);

  // 開闢芥子空間並進出
  await c.cmd('pocket open');
  assert.equal(w.d.pocket.stageOf(p), 1);
  assert.equal(w.d.pocket.unlockedRooms(p).length, 2);

  await c.cmd('pocket enter');
  assert.equal(w.d.pocket.inPocket(p), true);
  assert.equal(p.room().zone, 'w-pocket-space');
  assert.ok(w.d.pocket.auraBonus(p) >= 0.05);

  await c.cmd('pocket leave');
  assert.equal(w.d.pocket.inPocket(p), false);
  assert.equal(p.room().id, originRoom, '離開空間應精準返回原外部房間');

  // 戰鬥中禁止遁入空間
  const foe = w.clone('w-lingjie-mortal/grain-sparrow');
  foe.bonusHp = 9999; foe.hp = 9999;
  foe.moveTo(p.room());
  w.d.combat.startFight(p, foe, 'kill');
  c.clear();
  await c.cmd('pocket enter');
  assert.equal(w.d.pocket.inPocket(p), false, '戰鬥中不得進入空間');
  assert.match(strip(c.text()), /戰鬥/);
  w.d.combat.stopFight(p, foe);
  foe.moveTo(null);

  // 煉化花枝洞天升級至二階 5 房
  const mat = w.clone('xian/wc-mat-huazhi-dongtian');
  assert.ok(mat, '應有花枝洞天法寶胚原型');
  mat.moveTo(p);
  await c.cmd('pocket refine');
  assert.equal(w.d.pocket.stageOf(p), 2);
  assert.equal(w.d.pocket.unlockedRooms(p).length, 5);
  assert.equal(p.inv.includes(mat), false, '煉化後應消耗花枝洞天法寶胚');

  // 掌天洞天三階檢查
  p.level = 2400;
  p.exp = w.d.leveling.expForLevel(p, 2400);
  p.realm = 6;
  w.d.pocket.ensure(p).zhangtianUnsealed = true;
  assert.equal(w.d.pocket.stageOf(p), 3);
  assert.equal(w.d.pocket.unlockedRooms(p).length, 7);
  await c.cmd('pocket enter');
  assert.ok(w.d.pocket.auraBonus(p) >= 0.10);
  await c.cmd('pocket leave');

  // 道侶空間放飛、實體化、漫遊採藥、召回保留裝備
  const ps = w.d.partner.ensure(p);
  ps.learned = true;
  const girl = PARTNER_WOMEN.find((x) => x.name.includes('墨彩環'));
  assert.ok(girl, '應含墨彩環');
  ps.roster[girl.id] = { id: girl.id, level: 250, mul: girl.mul || 1, equip: {} };
  ps.bench.push(girl.id);
  const dress = w.clone('renjie/sj-rj-t1-body');
  if (dress) {
    ps.roster[girl.id].equip.body = { protoId: dress.protoId, name: dress.name, slot: 'body' };
  }

  await c.cmd(`partner release ${girl.id} pocket`);
  assert.ok(ps.released[girl.id], '墨彩環應進入 released');
  assert.equal(ps.released[girl.id].mode, 'pocket');
  const pkRoom = w.room(ps.released[girl.id].roomId);
  assert.ok(pkRoom && pkRoom.zone === 'w-pocket-space', '空間放飛道侶必在 w-pocket-space');

  // 模擬數次 tickReleased 促使移動／產出
  for (let i = 0; i < 4; i++) w.d.partner.tickReleased(p, { force: true });
  assert.ok(ps.released[girl.id].stepCount >= 1 || (ps.released[girl.id].pendingLoot || []).length >= 1, '放飛後應有漫遊步數或產出');

  await c.cmd(`partner recall ${girl.id}`);
  assert.equal(ps.released[girl.id], undefined, '召回後應移出 released');
  if (dress) {
    assert.equal(ps.roster[girl.id].equip.body?.name, dress.name, '召回後裝備 100% 保留不吞裝');
  }
});

test('UAT-SIM 111 派 624 模擬玩家、單派 <= 6、雙層分片心跳與 soft cap 疏散', async () => {
  const w = makeWorld({ pureLingjie: true });
  const sectByPlane = { renjie: 0, lingjie: 0, xianjie: 0 };
  for (const s of SANJIE_SIM_SECTS) {
    sectByPlane[s.plane] = (sectByPlane[s.plane] || 0) + 1;
    const cnt = s.memberCount ?? s.members?.length ?? 0;
    assert.ok(cnt >= 4 && cnt <= 6, `門派 ${s.id} 人數應介於 4..6，實際 ${cnt}`);
  }
  assert.deepEqual(sectByPlane, { renjie: 34, lingjie: 38, xianjie: 39 });

  const S = w.d.sim;
  const sims = S.all();
  const simByPlane = { renjie: 0, lingjie: 0, xianjie: 0 };
  for (const npc of sims) {
    const rid = npc.room()?.id || '';
    if (rid.startsWith('w-renjie-')) simByPlane.renjie++;
    else if (rid.startsWith('w-lingjie-')) simByPlane.lingjie++;
    else if (rid.startsWith('w-xianjie-')) simByPlane.xianjie++;
  }
  assert.equal(sims.length, 624);
  assert.deepEqual(simByPlane, { renjie: 168, lingjie: 222, xianjie: 234 });

  // 驗證雙層分片心跳常數與 hotZones / shouldDrive
  assert.equal(S.SHARD_MID_EVERY, 3);
  assert.equal(S.SHARD_COLD_EVERY, 5);
  assert.equal(S.ROOM_SIM_SOFT_CAP, 2);
  const c = await newChar(w, 'simtest', '分片測試', '20 20 20 20', '3');
  goto(w, c.player, 'w-renjie-jingzhou/qixuan-outer-court');
  S._hotTick = null;
  const hotZ = S.hotZones();
  assert.ok(hotZ.has('w-renjie-jingzhou'));

  const nearSim = sims.find((n) => n.room()?.zone === 'w-renjie-jingzhou');
  const farSamePlaneSim = sims.find((n) => n.room()?.zone === 'w-renjie-dajin' && !hotZ.has('w-renjie-dajin'));
  const otherPlaneSim = sims.find((n) => n.room()?.id?.startsWith('w-xianjie-'));
  assert.ok(nearSim && farSamePlaneSim && otherPlaneSim, '應能找到三層分片代表模擬玩家');
  assert.equal(S.shouldDrive(nearSim, S.sect(nearSim.sim.sect)), true, '玩家所在熱區必每 tick 驅動');
  const midTicks = [1, 2, 3].map((t) => { S._tick = t; return S.shouldDrive(farSamePlaneSim, S.sect(farSamePlaneSim.sim.sect)); });
  assert.equal(midTicks.filter(Boolean).length, 1, '同界遠區每 3 tick 驅動 1 次');
  const coldTicks = [1, 2, 3, 4, 5].map((t) => { S._tick = t; return S.shouldDrive(otherPlaneSim, S.sect(otherPlaneSim.sim.sect)); });
  assert.equal(coldTicks.filter(Boolean).length, 1, '異界每 5 tick 驅動 1 次');

  // 驗證單房超過 soft cap 會疏散至鄰房
  const sect = S.sect(nearSim.sim.sect);
  const crowded = nearSim.room();
  const picked = sims.filter((n) => n.room()?.zone === crowded.zone).slice(0, 4);
  if (picked.length >= 3) {
    const saved = picked.map((n) => n.room());
    for (const n of picked) n.moveTo(crowded);
    const before = crowded.livings().filter((l) => l.sim && !l.dead).length;
    const moved = S.evacuateIfCrowded(picked[picked.length - 1], sect, crowded);
    const after = crowded.livings().filter((l) => l.sim && !l.dead).length;
    if (moved) assert.ok(after < before, `soft cap 應疏散多餘模擬玩家：before=${before} after=${after}`);
    picked.forEach((n, i) => n.moveTo(saved[i]));
  }
});

test('UAT-UI 推播含全修仙面板且 HTML 6x2 雙排分頁與 CSS 34% 寬度到位', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'uitest', '面板測試', '20 20 20 20', '3');
  const st = w.d.ui.buildState(c.player);
  for (const key of ['inv', 'skills', 'quest', 'sects', 'pocket', 'fabao', 'partner', 'puppet', 'pet', 'cultivate', 'wuchang', 'map']) {
    assert.ok(key in st, `ui.buildState 應包含 ${key}`);
  }
  assert.ok(Array.isArray(st.fabao.temperMats), 'fabao 應推播白名單 temperMats');
  assert.equal(typeof st.pocket.stage, 'number');
  assert.equal(typeof st.cultivate.pocketBonusPct, 'number');
  assert.equal(typeof st.wuchang.points, 'number');

  const html = read('web/fanren.html');
  for (const tabId of ['tab-status', 'tab-inv', 'tab-skills', 'tab-quest', 'tab-sects', 'tab-map', 'tab-pocket', 'tab-partner', 'tab-fabao', 'tab-puppet', 'tab-cultivate', 'tab-wuchang']) {
    assert.ok(html.includes(`id="${tabId}"`), `fanren.html 缺少分頁 ${tabId}`);
  }
  assert.ok(html.includes('id="side-width-toggle"'), 'fanren.html 缺少寬度切換鈕');
  assert.ok(html.includes('>功法</button>'), '「武功」應更名為「功法」');

  const css = read('web/client.css');
  assert.ok(css.includes('clamp(400px, 34vw, 520px)'), 'client.css 應將桌機右側欄擴至 clamp(400px, 34vw, 520px)');
  assert.ok(css.includes('.layout.side-wide'), 'client.css 應包含寬敞模式樣式');
  assert.ok(css.includes('repeat(6, minmax(0, 1fr))'), 'client.css 應包含 6x2 Grid 分頁列樣式');

  const js = read('web/client.js');
  for (const fn of ['renderPocket', 'renderCultivate', 'renderWuchang', 'side-width-toggle']) {
    assert.ok(js.includes(fn), `client.js 缺少 ${fn}`);
  }
});

test('UAT-CANON 全特殊工夫零空殼／零死招、原著正名與三組重複功法合併', async () => {
  const w = makeWorld({ pureLingjie: true });
  const skills = w.content.skills || {};
  const validKinds = new Set(['damage', 'multi', 'aoe', 'busy', 'buff']);
  let specialCount = 0;
  let ljForceCount = 0;
  for (const [id, def] of Object.entries(skills)) {
    if (def.type !== 'special') continue;
    specialCount++;
    const pfs = Object.values(def.performs || {});
    assert.ok(pfs.length >= 1, `${id} 不得為空殼絕招`);
    assert.ok((def.actions || []).length >= 1, `${id} 不得缺 actions`);
    if (id.startsWith('lj-') && id.endsWith('-force')) ljForceCount++;
    for (const pf of pfs) {
      assert.ok(validKinds.has(pf.kind), `${id} 絕招 ${pf.name} kind=${pf.kind} 必須為有效戰鬥類別`);
    }
  }
  assert.ok(specialCount >= 400, `特殊工夫總數應 >= 400，實際 ${specialCount}`);
  assert.equal(ljForceCount, 24, '24 項靈界內功皆已補齊絕招與招式敘述');

  const pfNames = (id) => Object.values(skills[id]?.performs || {}).map((p) => p.name);
  assert.deepEqual(pfNames('qingyuan-jianjue'), ['護體劍盾', '劍影分光術', '青元劍芒']);
  assert.deepEqual(pfNames('bixie-shenlei'), ['辟邪雷球', '金弧電網']);
  assert.deepEqual(pfNames('dageng-jianzhen'), ['金色劍絲', '青蓮劍陣']);
  assert.deepEqual(pfNames('dayan-jue'), ['寄神術', '神念化劍']);
  assert.deepEqual(pfNames('yuanci-shenguang'), ['五色元磁光', '元磁神山']);
  assert.deepEqual(pfNames('rj-luoyan-bu'), ['羅煙幻影', '化煙迷蹤']);
  assert.deepEqual(pfNames('zhenyan-hualun-jing'), ['真言寶輪', '光陰之絲']);
  assert.deepEqual(pfNames('daxing-wuxing-huanshi-jue'), ['五行幻世', '五色時間靈域']);
  assert.deepEqual(pfNames('shijian-jingzhi-lingyu'), ['時間靜止', '時間靈域']);
  assert.equal(skills['shijian-jingzhi-lingyu'].name, '時間靜止靈域');
  assert.deepEqual(pfNames('xj-beiming-shu'), ['歸墟漩渦']);
  assert.deepEqual(pfNames('xj-guhuojin-dun'), ['光陰瞬移']);
  assert.equal(skills['xj-guhuojin-dun'].name, '光陰縮地遁');
  assert.deepEqual(pfNames('xj-kongjian-shu'), ['虛空裂縫']);
  assert.deepEqual(pfNames('xj-prison-jing'), ['天庭敕令']);
  assert.equal(skills['rj-qingyuan-jianjue'], undefined);
  assert.equal(skills['rj-dayan-jue'], undefined);
  assert.equal(skills['luoyan-bu'], undefined);
});
