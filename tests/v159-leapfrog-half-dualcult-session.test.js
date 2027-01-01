// v159：跳級基本功與特殊功經驗點數增幅減半＋洞府與芥子空間類淬體雙修修煉與古典敘述。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, makeClient, goto } from './helpers.js';
import { Player } from '../core/entity.js';
import { LEAPFROG_SKILL_RATE } from '../core/daemons/leveling.js';
import {
  PARTNER_WOMEN, PARTNER_ACTIVE_CAP, PARTNER_PASSIVE_CAP,
  DUAL_CULT_STAGES, DUAL_CULT_SCENES,
} from '../core/daemons/partner.js';

const strip = (t) => String(t || '').replace(/\{[A-Z]+\}/g, '');
const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const setFighter = (p, n = 66) => {
  p.skills = { force: n, dodge: n, parry: n, unarmed: n, 'taiyi-force': n, 'liuyun-step': n, 'liuyun-palm': n };
  p.enabled = { force: 'taiyi-force', dodge: 'liuyun-step', parry: 'liuyun-palm', unarmed: 'liuyun-palm' };
};

test('v159-1 跳級機制基本功與特殊功增幅減半：常數 0.5、戰力差減半、雨露總升幅減半、奇數餘數落 pts', async () => {
  assert.equal(LEAPFROG_SKILL_RATE, 0.5);
  const w = makeWorld();
  const L = w.d.leveling;
  const S = w.d.skills;

  const cFull = await newChar(w, 'lffull', '全額基準');
  const cHalf = await newChar(w, 'lfhalf', '減半實測');
  const pFull = cFull.player;
  const pHalf = cHalf.player;
  for (const p of [pFull, pHalf]) {
    setFighter(p, 66);
    p.level = null;
    p.exp = L.expForCap(p, 150);
    p.pts = {};
  }
  const beforePower = S.power(pHalf);
  assert.equal(beforePower, 71);
  const beforeSum = Object.values(pHalf.skills).reduce((a, b) => a + b, 0);

  // 全額基準（直接 syncSkillsToPower scale=1）
  L.syncSkillsToPower(pFull, 85);
  const fullPowerGain = S.power(pFull) - beforePower;
  const fullSkillSumGain = Object.values(pFull.skills).reduce((a, b) => a + b, 0) - beforeSum;
  assert.equal(fullPowerGain, 14);

  // 真實跳級（onEnemyDefeated）：71 打 120 → diff 49 → floor(14.7)=+14 → level 85，技能戰力只升一半（+7 → 78）
  const r = L.onEnemyDefeated(pHalf, { name: '試煉強敵', protoId: 'v159/half-1', level: 120 }, 1);
  assert.equal(r.leaped, true);
  assert.equal(pHalf.level, 85);
  assert.equal(pHalf.leapfrogSyncedLevel, 85);
  assert.equal(S.power(pHalf) - beforePower, Math.floor(fullPowerGain * 0.5), '戰力增幅減半');
  const halfSkillSumGain = Object.values(pHalf.skills).reduce((a, b) => a + b, 0) - beforeSum;
  assert.ok(halfSkillSumGain > 0 && halfSkillSumGain <= Math.ceil(fullSkillSumGain * 0.5) + 1, `基本＋特殊功總升幅減半（全額 ${fullSkillSumGain}／減半 ${halfSkillSumGain}）`);

  // 奇數差額（diff 30 → rawJump 9 → 9 * 0.5 = 4.5 → +4 戰力且餘數 0.5 落 p.pts，不超過 need - 1）
  const cOdd = await newChar(w, 'lfodd', '奇數餘數');
  const pOdd = cOdd.player;
  setFighter(pOdd, 66);
  pOdd.level = null;
  pOdd.exp = L.expForCap(pOdd, 150);
  pOdd.pts = {};
  L.onEnemyDefeated(pOdd, { name: '奇數強敵', protoId: 'v159/odd-1', level: 101 }, 1); // 71 vs 101 diff 30 -> rawJump 9
  assert.equal(pOdd.level, 80);
  assert.equal(S.power(pOdd), 75, '71 + floor(9 * 0.5) = 75');
  assert.ok((pOdd.pts.force || 0) > 0 && pOdd.pts.force < S.need(pOdd.skills.force || 0), '基本功記錄半級經驗點數');
  assert.ok((pOdd.pts['taiyi-force'] || 0) > 0 && pOdd.pts['taiyi-force'] < S.need(pOdd.skills['taiyi-force'] || 0), '特殊功記錄半級經驗點數');

  // 鎖頂路徑也套用減半
  const cCap = await newChar(w, 'lfcap', '鎖頂減半');
  const pCap = cCap.player;
  setFighter(pCap, 400);
  pCap.level = 440;
  pCap.exp = L.expForCap(pCap, 460);
  const capBefore = S.power(pCap);
  const rCap = L.onEnemyDefeated(pCap, { name: '鎖頂強敵', protoId: 'v159/cap-1', level: 600 }, 1);
  assert.equal(rCap.capped, true);
  assert.equal(pCap.level, 458);
  assert.equal(pCap.leapfrogSyncedLevel, 458);
  assert.equal(S.power(pCap), capBefore + Math.floor((458 - capBefore) * 0.5));
});

test('v159-2 跳級減半重登不回補；舊存檔（leapfrogSyncedLevel=0）仍正常補齊；非跳級路徑不受影響', async () => {
  const w = makeWorld();
  const c = await newChar(w, 'lfrelog', '重登修士');
  const p = c.player;
  const L = w.d.leveling;
  const S = w.d.skills;
  setFighter(p, 66);
  p.level = null;
  p.exp = L.expForCap(p, 150);
  L.onEnemyDefeated(p, { name: '重登強敵', protoId: 'v159/relog-1', level: 120 }, 1);
  assert.equal(p.level, 85);
  assert.equal(S.power(p), 78);
  assert.equal(p.leapfrogSyncedLevel, 85);

  // 驗證序列化保存
  const json = p.toJSON();
  assert.equal(json.leapfrogSyncedLevel, 85);
  const restored = Player.fromJSON(w, json);
  assert.equal(restored.leapfrogSyncedLevel, 85);

  // 模擬存檔重登：不得將減半戰力補滿為 85
  await c.cmd('quit');
  const c2 = makeClient(w);
  await c2.cmd('lfrelog');
  await c2.cmd('abcde');
  assert.equal(S.power(c2.player), 78, '重登後保留減半戰力，不被 login catch-up 覆寫');

  // 舊存檔無 leapfrogSyncedLevel 時仍保留完整補齊
  const cOld = await newChar(w, 'lflegacy', '舊檔修士');
  const pOld = cOld.player;
  setFighter(pOld, 61);
  pOld.level = 85;
  pOld.leapfrogSyncedLevel = 0;
  pOld.exp = L.expForCap(pOld, 150);
  await cOld.cmd('quit');
  const cOld2 = makeClient(w);
  await cOld2.cmd('lflegacy');
  await cOld2.cmd('abcde');
  assert.equal(S.power(cOld2.player), 85, '舊存檔登入照常補齊');

  // 非跳級 setLevel / advanceRealmPercent 維持全額同步
  const cNorm = await newChar(w, 'lfnorm', '常規修士');
  const pNorm = cNorm.player;
  setFighter(pNorm, 40);
  L.setLevel(pNorm, 120);
  assert.ok(S.power(pNorm) >= 120, 'setLevel 維持全額同步');
  L.advanceRealmPercent(pNorm, 0.10);
  assert.ok(S.power(pNorm) >= pNorm.level, 'advanceRealmPercent 維持全額同步');
});

test('v159-3 洞府與隨身空間雙修（類淬體）：條件檢核、場地倍率、資源與防誤吃保護、回報與敘述', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'sxtest', '雙修測試', '20 20 20 20', '3');
  const p = c.player;
  const P = w.d.partner;
  const PK = w.d.pocket;
  const CAVE = w.d.cave;
  const S = w.d.skills;

  // 1) 外部世界阻擋
  w.d.leveling.setLevel(p, 500);
  p.gold = 200000;
  p.skills = { force: 120, sword: 120, dodge: 120, parry: 120, 'qingyuan-jianjue': 80, 'dayan-jue': 80 };
  p.enabled = { force: 'dayan-jue', sword: 'qingyuan-jianjue' };
  const s = P.ensure(p);
  s.learned = false;

  const outOutside = P.dualCultivateSession(p);
  assert.equal(outOutside.ok, false);
  assert.match(outOutside.error, /洞府|隨身空間/);

  // 開闢芥子空間並進入
  PK.openCave(p);
  PK.enter(p);
  assert.equal(PK.inPocket(p), true);

  // 未學《顛鳳培元功》阻擋
  const outNoArt = P.dualCultivateSession(p);
  assert.equal(outNoArt.ok, false);
  assert.match(outNoArt.error, /顛鳳培元功/);

  // 學心法但無道侶阻擋
  s.learned = true;
  const outNoPartner = P.dualCultivateSession(p);
  assert.equal(outNoPartner.ok, false);
  assert.match(outNoPartner.error, /尚未收錄/);

  // 收錄南宮婉、墨彩環、寶花始祖（需達等級）
  w.d.leveling.setLevel(p, 2500);
  p.exp = w.d.leveling.expForCap(p, 2500);
  p.skills = { force: 300, sword: 300, dodge: 300, parry: 300, 'qingyuan-jianjue': 200, 'dayan-jue': 200, 'unknown-legacy-sk': 5 };
  p.enabled = { force: 'dayan-jue', sword: 'qingyuan-jianjue' };
  P.dualcult(p, '南宮婉');
  P.dualcult(p, '墨彩環');
  P.dualcult(p, '寶花始祖');
  P.releasePartner(p, '墨彩環', 'pocket');

  // 戰鬥中阻擋
  p.targets = [{ dead: false, env: p.room(), room: () => p.room() }];
  const outFight = P.dualCultivateSession(p);
  assert.equal(outFight.ok, false);
  assert.match(outFight.error, /戰鬥中/);
  p.targets = [];

  // 防誤吃保護：拒絕裝備／鎖定物／破境丹
  const swordProto = w.protos.has('common/iron-sword')
    ? w.protos.get('common/iron-sword')
    : [...w.protos.values()].find((x) => x.kind === 'item' && x.weapon);
  if (swordProto) {
    const it = w.clone(swordProto.id);
    it.moveTo(p);
    const rBlk = P.dualCultivateSession(p, `南宮婉 ${it.name}`);
    assert.equal(rBlk.ok, false);
    assert.equal(rBlk.blocked, true);
    assert.equal(it.env, p, '武器絕不被雙修誤吃');
  }
  const realmPillId = w.protos.has('w-fanren-human/zhuji-dan') ? 'w-fanren-human/zhuji-dan' : null;
  if (realmPillId) {
    const rp = w.clone(realmPillId);
    rp.moveTo(p);
    const rBlk2 = P.dualCultivateSession(p, `南宮婉 ${rp.name}`);
    assert.equal(rBlk2.ok, false);
    assert.equal(rBlk2.blocked, true);
    assert.equal(rp.env, p, '破境丹絕不被雙修誤吃');
  }

  // 靈石不足阻擋
  const savedGold = p.gold;
  p.gold = 0;
  const rNoGold = P.dualCultivateSession(p);
  assert.equal(rNoGold.ok, false);
  assert.match(rNoGold.error, /靈石/);
  p.gold = savedGold;

  // 在三階掌天洞天・歲月聚靈塔雙修（基礎 1.45 + 歲月塔 0.15 = 1.60）
  PK.ensure(p).zhangtianUnsealed = true;
  const enterRes = PK.enter(p, 'time-spirit-tower');
  assert.equal(enterRes.ok, true, enterRes.error);
  const goldBefore = p.gold;
  const ptsBefore = { ...(p.pts || {}) };
  const skBefore = { ...p.skills };
  const neiliBaseBefore = p.maxNeiliBase;
  s.yinlongLearned = true;
  s.niepanLearned = true;
  c.clear();
  await c.cmd('shuangxiu 南宮婉');
  const out1 = strip(c.text());
  assert.match(out1, /春風一度/);
  assert.match(out1, /三法涅槃・鳳鳴九天/);
  assert.match(out1, /南宮婉雙頰微暈/);
  assert.match(out1, /雙修結算/);
  assert.ok(p.gold < goldBefore, '消耗靈石');
  assert.equal(s.dualCount, 1);
  assert.ok(s.dualPoints > 0);
  assert.equal(s.roster[Object.keys(s.roster).find((k) => k.includes('nangong'))].intimacy, 1);
  assert.ok(p.maxNeiliBase >= neiliBaseBefore);
  const basicGrew = (p.skills.force - skBefore.force) > 0 || (p.pts.force || 0) > (ptsBefore.force || 0);
  const specialGrew = (p.skills['dayan-jue'] - skBefore['dayan-jue']) > 0 || (p.pts['dayan-jue'] || 0) > (ptsBefore['dayan-jue'] || 0);
  assert.ok(basicGrew && specialGrew, '同時提升基本功夫與特殊功夫經驗點數');
  const uiPocket = w.d.ui.pocket(p);
  assert.equal(uiPocket.dualCult.venueType, 'pocket');
  assert.equal(uiPocket.dualCult.venueMult, 1.6);

  // 指定養元丹藥（回氣丹）不扣靈石
  const pill = w.clone('common/neili-pill');
  pill.moveTo(p);
  const goldBeforePill = p.gold;
  const rPill = P.dualCultivateSession(p, `墨彩環 ${pill.name}`);
  assert.equal(rPill.ok, true);
  assert.equal(p.gold, goldBeforePill, '使用養元丹藥不扣靈石');
  assert.equal(pill.env, null, '養元丹藥正確消耗');
  assert.match(rPill.narrative.fullText, /魚水之歡/);
  assert.match(rPill.narrative.partnerLine, /墨彩環/);

  // 連續第 3 場觸發「雲雨交融」
  const r3 = P.dualCultivateSession(p, '寶花始祖');
  assert.equal(r3.ok, true);
  assert.match(r3.narrative.fullText, /雲雨交融/);
  assert.match(r3.narrative.partnerLine, /寶花始祖/);
  assert.ok(DUAL_CULT_SCENES.length >= 10);

  // 推進階段並檢查 partner practice 指令與 cave 洞府雙修
  assert.ok(s.dualPoints >= DUAL_CULT_STAGES[1].minPts, `契合點已達二階琴瑟和鳴（實得 ${s.dualPoints}）`);
  assert.ok(P.dualStageOf(p).cultBonus > 0, '雙修契合階段提供打坐加成');

  // 離開空間、開闢洞府並進入洞府靜室
  PK.leave(p);
  const field = [...w.rooms.values()].find((r) => r.zone === 'w-lingjie-mortal' && !r.has('safe') && !r.has('city') && !r.has('shop') && !r.has('sect') && CAVE.canEstablishHere(p, r).ok);
  assert.ok(field, '找到可開闢洞府的野外格');
  goto(w, p, field.id);
  const openRes = CAVE.establish(p, '靜修測試洞');
  assert.equal(openRes.ok, true, openRes.msg);
  const retRes = CAVE.returnToCave(p, 'hall');
  assert.equal(retRes.ok, true, retRes.msg);
  const caveSnap = CAVE.snapshot(p);
  assert.equal(caveSnap.inCave, true);
  assert.equal(caveSnap.dualCult.venueType, 'cave');
  assert.ok(caveSnap.dualCult.venueMult >= 1.25, `洞府閉關室倍率加成（實得 ${caveSnap.dualCult.venueMult}）`);

  c.clear();
  await c.cmd('partner practice 南宮婉');
  const outCave = strip(c.text());
  assert.match(outCave, /雙修結算/);
  assert.match(outCave, /靜修測試洞/);
  assert.equal(s.dualCount, 4);

  // 放飛到外部漫遊的道侶不可直接在洞府共修
  P.releasePartner(p, '寶花始祖', 'roam');
  const rRoam = P.dualCultivateSession(p, '寶花始祖');
  assert.equal(rRoam.ok, false);
  assert.match(rRoam.error, /放飛中|recall/);

  // UI 快照與持久化檢查
  const uiP = w.d.ui.partner(p);
  assert.equal(uiP.dualCult.count, 4);
  assert.equal(uiP.dualCult.venueType, 'cave');
  const saved = Player.fromJSON(w, p.toJSON());
  assert.equal(saved.partner.dualCount, 4);
  assert.equal(saved.partner.dualPoints, s.dualPoints);

  // S-01 反哺封頂 & 1,372 房鎖死 & 45 位成年道侶不變
  const b = P.bonus(p);
  assert.ok(b.activePct <= PARTNER_ACTIVE_CAP && b.passivePct <= PARTNER_PASSIVE_CAP + 0.01 && b.totalPct <= 68, JSON.stringify(b));
  assert.equal(PARTNER_WOMEN.length, 45);
  assert.ok(PARTNER_WOMEN.every((x) => x.adult === true));
  assert.equal(w.rooms.size, 1372);
  assert.deepEqual(w.validate(), []);
});
