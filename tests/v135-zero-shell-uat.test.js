// v135 防空殼零妥協自動化 UAT（UAT-SHELL-01~03、UAT-RT-01~02、UAT-QH-01、原著人物/血色禁地/天星雙聖拆分）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { QUHUN_STAGES } from '../core/daemons/renjie.js';
import { PARTNER_WOMEN, YAN_RUYAN_WOMAN } from '../core/daemons/partner.js';

const strip = (s) => String(s || '').replace(/\{[A-Z]+\}/g, '');

test('UAT-SHELL-01 六極化身（單一主體・靈寵欄）6 魔全數值實測＋存檔重載', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'liujit', '六極測試', '20 20 20 20', '1');
  const p = c.player;
  p.skills ||= {};
  p.skills['rj-liuji-zhenmo-gong'] = 220;
  // 發放煉屍胚與信物
  const embryo = w.clone('renjie/lianshi-pei');
  embryo.moveTo(p);
  const tok = { name: '六極真魔令', protoId: 'renjie/liuji-token', ids: ['六極真魔令'], moveTo() {} };
  p.inv.push(tok);

  const r = w.d.pet.condenseLiuji(p);
  assert.equal(r.ok, true, r.text);
  assert.equal(p.petActive, 'pet_liuji');
  assert.ok(p.pets.pet_liuji);

  // 數值倍率驗證：禍疾 +18%、凶命 -15%、罰憂 閃暴 +12%、醜惡 敵命中 -12%
  const outMult = w.d.pet.outgoingMultiplier(p, { debuffs: {} }, 'sword');
  const inMult = w.d.pet.incomingMultiplier(p, {}, {});
  assert.ok(outMult >= 1.179, `禍疾應 ≥ 1.18，實得 ${outMult}`);
  assert.ok(inMult <= 0.851, `凶命應 ≤ 0.85，實得 ${inMult}`);
  assert.equal(w.d.pet.critBonus(p), 0.12);
  assert.equal(w.d.pet.dodgeBonus(p), 0.12);
  assert.equal(w.d.pet.enemyHitPenalty(p), 0.12);

  // 四魔禁制 100 次攻擊必觸發；賞弱回復 HP/MP
  const dummy = { name: '測試傀靶', dead: false, busy: 0, debuffs: {}, room: () => p.room() };
  let sealed = 0;
  for (let i = 0; i < 100; i++) if (w.d.pet.onAttackEffect(p, dummy, w.d.combat)) sealed++;
  assert.ok(sealed >= 3, `100 次攻擊應多次觸發四魔禁制，實得 ${sealed}`);
  assert.equal(dummy.debuffs.liujiSeal.defPenalty, 0.15);

  p.hp = Math.floor(p.maxHp * 0.5);
  const beforeHp = p.hp;
  const tick = w.d.pet.onCombatTick(p);
  assert.ok(tick.hpGain > 0 && p.hp > beforeHp, '賞弱每回合回復 HP');

  // 存檔序列化保留
  const snap = p.toJSON();
  assert.equal(snap.petActive, 'pet_liuji');
  assert.ok(snap.pets?.pet_liuji);
});

test('UAT-SHELL-02/RT-01/RT-02 雙修補全五行修煉《元磁神光》＋3冰靈根+36%（雙心法×1.2）', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'yctst', '元磁測試', '20 20 20 20', '1');
  const p = c.player;
  p.level = 300;
  p.fanren ||= {};
  p.fanren.root = { id: 'ice', name: '冰天靈根', type: '異靈根', elements: ['ice'] };
  p.partner = { learned: true, yinlongLearned: false, roster: {}, active: [], bench: [] };

  // 未補齊五行：不可修元磁神光且精準列出缺漏
  const before = w.d.lingjie.canLearnYuanci(p);
  assert.equal(before.ok, false);
  assert.ok(before.missingFive.length === 5, `單系冰應缺五行，實得 ${before.missingFive}`);

  // 攜帶 3 位女修補齊五行（妙法仙尊五行全系 + 燕如嫣冰 + 南宮婉水冰）
  const miaofa = PARTNER_WOMEN.find((x) => x.roots?.includes('metal') && x.roots?.includes('wood') && x.roots?.includes('earth'));
  const nangong = PARTNER_WOMEN.find((x) => x.name.includes('南宮婉'));
  assert.ok(miaofa && nangong && YAN_RUYAN_WOMAN);
  for (const wObj of [miaofa, YAN_RUYAN_WOMAN, nangong]) {
    p.partner.roster[wObj.id] = { id: wObj.id, level: 300, equip: {} };
    p.partner.active.push(wObj.id);
  }
  const eff = w.d.partner.effectiveRoots(p);
  assert.equal(eff.hasFiveElements, true, `隨行補齊五行，尚缺 ${eff.missingFive}`);
  const after = w.d.lingjie.canLearnYuanci(p);
  assert.equal(after.ok, true, after.reason);

  // 3 冰靈根重複共鳴：+36%（單心法）→ ×1.2（雙心法）
  const m1 = w.d.partner.rootDamageMultiplier(p, 'ice');
  assert.ok(Math.abs(m1 - 1.36) < 0.001, `單心法 3 冰應為 1.36，實得 ${m1}`);
  p.partner.yinlongLearned = true;
  const m2 = w.d.partner.rootDamageMultiplier(p, 'ice');
  assert.ok(Math.abs(m2 - (1 + 0.36 * 1.2)) < 0.001, `雙心法 3 冰應為 1.432，實得 ${m2}`);
  assert.ok(w.d.partner.cultivateRateBonus(p) > 0.4, '引龍訣＋靈根共鳴應大幅提升修煉吸靈');
});

test('UAT-SHELL-03/QH-01 曲魂煉化→殺師叛門→掌門化身→5次resetZone停刷→where→recall歸位重生', async () => {
  const w = makeWorld({ pureLingjie: true });
  // 曲魂一階已移除七玄鐵拳
  assert.deepEqual(QUHUN_STAGES[0].skills, ['凡軀鐵骨']);
  const c = await newChar(w, 'avatst', '化身測試', '20 20 20 20', '1');
  const p = c.player;
  p.level = 300;
  p.skills['rj-dayan-jue'] = 50;

  // 1) 分魂煉化曲魂
  const refOut = strip(await c.cmd('avatar refine 曲魂'));
  assert.match(refOut, /曲魂分魂煉化成功/);
  assert.equal(p.fanren.avatarUnlocked, true);
  assert.ok(p.fanren.avatars.quhun);
  assert.equal(p.marks['quhun-yinji'], true);

  // 2) 加入鬼靈門 → 擊殺王天古 → 自動叛門＋可煉化
  const glRoom = w.room('w-renjie-modao/guiling-main-hall');
  goto(w, p, glRoom.id);
  const wtg = glRoom.livings().find((l) => l.name.includes('王天古') || l.master?.family === 'rj-guiling');
  assert.ok(wtg, '百鬼殿應有鬼靈門師尊');
  const wtgProtoId = wtg.protoId;
  const wtgName = wtg.name;
  await c.cmd(`bai ${wtgName}`);
  assert.ok(p.sectForFamily('rj-guiling'), '已拜入鬼靈門');

  w.d.combat.die(wtg, p);
  assert.equal(p.sectForFamily('rj-guiling'), null, '擊殺本門掌門應自動叛出鬼靈門');
  const capOut = strip(await c.cmd(`avatar capture ${wtgName}`));
  assert.match(capOut, /身外化身煉化成功/);
  assert.ok(p.fanren.avatars[wtgProtoId]);

  // 3) 部署至第 1 槽 → 5 次 resetZone 百鬼殿皆 0 位王天古 → where 顯示部署中
  const depOut = strip(await c.cmd(`avatar deploy 1 ${wtgName}`));
  assert.match(depOut, /部署至第 1 槽/);
  const zone = w.zones.get('w-renjie-modao');
  for (let i = 0; i < 5; i++) w.resetZone(zone);
  assert.equal(glRoom.livings().filter((l) => l.protoId === wtgProtoId).length, 0, '部署期間 5 次 resetZone 皆不得重生原掌門');
  const whOut = strip(await c.cmd(`where ${wtgName}`));
  assert.match(whOut, /身外化身部署中/);

  // 4) recall 1 → 原掌門立即歸位重生
  const recOut = strip(await c.cmd('avatar recall 1'));
  assert.match(recOut, /歸位駐地重生/);
  assert.equal(glRoom.livings().filter((l) => l.protoId === wtgProtoId).length, 1, 'recall 後原掌門應立即歸位百鬼殿');
});

test('v135 原著修正：燕如嫣雙修、陸雲風青蛟旗、封岳黃羅傘、浮雲子、天星雙聖拆分', () => {
  const w = makeWorld({ pureLingjie: true });
  assert.ok(PARTNER_WOMEN.some((x) => x.name === '燕如嫣' && x.roots.includes('ice')));
  assert.equal(w.protos.has('w-renjie-yueguo/yan-ruyan'), false, '燕如嫣不得再列為血色禁地敵人');
  assert.equal(w.protos.get('w-renjie-yueguo/lu-yunfeng')?.name, '陸雲風（陸師兄）');
  assert.ok(w.protos.get('w-renjie-yueguo/lu-yunfeng')?.drops?.some((d) => d.item === 'renjie/qingjiao-qi'));
  assert.match(w.protos.get('w-renjie-yueguo/feng-yue')?.title || '', /天闕堡狂人/);
  assert.ok(w.protos.get('w-renjie-yueguo/feng-yue')?.drops?.some((d) => d.item === 'renjie/huangluo-san'));
  assert.equal(w.protos.get('w-renjie-yueguo/fuyunzi')?.level, 870);
  assert.equal(w.protos.get('w-renjie-neixinghai/ling-xiaofeng')?.level, 930);
  assert.equal(w.protos.get('w-renjie-neixinghai/wen-qing')?.level, 920);
});
