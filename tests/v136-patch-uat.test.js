// v136 補洞 UAT 驗收測試：
// 1) 打坐實測：《引龍訣》＋3 冰靈根隨行前後執行 10 次 dazuo，實際獲得修為（內力）顯著高於基準；
// 2) 掌門化身實戰＋房間外顯：avatar deploy 1 王天古 → 房間外顯【化身】王天古 → 實戰協戰傷害 → avatar equip / avatar heal → recall 保留裝備；
// 3) 四魔減防實測：t.debuffs.liujiSeal 下一擊實傷 +15% 且遞減清除；玩家未命中回合仍正常觸發六魔回血；
// 4) UI 推播驗證：ui.buildState(player) 必含 partner.effectiveRoots、partner.yinlongLearned、puppet.avatars、puppet.pet。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { Npc } from '../core/entity.js';

const pureWorld = (seed = 136) => makeWorld({ pureLingjie: true, seed });
const mk = async (w, id, name, origin = '1') => {
  const c = await newChar(w, id, name, '20 20 20 20', origin);
  c.s.rateLimited = () => false;
  return c;
};
const runTicks = (w, n) => {
  for (let i = 0; i < n; i++) w.pulse();
};

test('v136 UAT-1 打坐實測：習得《引龍訣》＋3 冰靈根隨行前後 10 次 dazuo 實際收益顯著提升', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vsixdazuo', '打坐驗證', '1');
  const p = c.player;
  p.level = 300;
  p.skills.force = 120;
  p.maxNeiliBase = 50000;
  p.hp = p.maxHp;
  p.neili = 0;
  p.fanren ||= {};
  p.fanren.root = { id: 'ice', name: '冰靈根', type: 'mut', rate: 1.5 };

  const runTenDazuo = () => {
    let sum = 0;
    const origTell = p.tell.bind(p);
    p.tell = (s) => {
      const m = String(s).match(/化為\s+(\d+)\s+點內力/);
      if (m) sum += Number(m[1]);
      return origTell(s);
    };
    p.neili = 0;
    for (let i = 0; i < 10; i++) {
      p.hp = p.maxHp;
      p.busy = 0;
      w.d.cultivate.dazuo(p, 50);
      runTicks(w, 20);
    }
    p.tell = origTell;
    return sum;
  };

  // 基準：未學《引龍訣》且無隨行道侶，執行 10 次 dazuo 50
  const baseGain = runTenDazuo();
  assert.ok(baseGain > 0, `基準打坐收益 > 0，實際 ${baseGain}`);

  // 強化：習得《引龍訣》＋《顛鳳培元功》＋隨行 燕如嫣(冰) 與 南宮婉(水、冰) → 冰靈根 ×3
  p.partner = {
    learned: true,
    yinlongLearned: true,
    roster: {
      'woman-yan-ruyan': { id: 'woman-yan-ruyan', name: '燕如嫣', level: 250, mul: 1.2, equip: {} },
      'nangong-wan': { id: 'nangong-wan', name: '南宮婉', level: 250, mul: 1.2, equip: {} },
    },
    active: ['woman-yan-ruyan', 'nangong-wan'],
    bench: [],
  };
  const bonus = w.d.partner.cultivateRateBonus(p);
  assert.ok(bonus >= 0.45, `預期打坐倍率加成 >= 0.45，實際 ${bonus}`);

  const boostedGain = runTenDazuo();
  assert.ok(
    boostedGain >= Math.round(baseGain * 1.45),
    `10 次打坐強化後收益 ${boostedGain} 應顯著高於基準 ${baseGain}（期望 ≥ ${Math.round(baseGain * 1.45)}）`,
  );
});

test('v136 UAT-2 掌門化身實戰＋房間外顯：deploy 王天古、look、ensure 不遺失、協戰傷害、equip/heal、recall', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vsixavatar', '化身驗證', '1');
  const p = c.player;
  p.level = 500;
  p.gold = 50000;
  p.fanren ||= {};
  p.fanren.avatarUnlocked = true;
  p.fanren.avatars = {
    'w-renjie-modao/wang-tiangu': {
      protoId: 'w-renjie-modao/wang-tiangu',
      name: '王天古',
      homeRoom: 'w-renjie-modao/guiling-main-hall',
      family: 'rj-guiling',
      skills: { spells: 600, force: 600 },
      baseLevel: 740,
      hp: 10000,
      maxHp: 14800,
      equip: {},
    },
  };

  // 部署王天古到第 1 槽
  const depOut = strip(await c.cmd('avatar deploy 1 王天古'));
  assert.match(depOut, /已將【化身】王天古.*部署至第 1 槽/, depOut);

  // fanren.ensure() 不得洗掉掌門化身
  const f = w.d.fanren.ensure(p);
  assert.equal(f.slots[0]?.kind, 'avatar', 'ensure() 後仍保留 kind=avatar');
  assert.equal(f.slots[0]?.name, '王天古', 'ensure() 後仍保留王天古');

  // 房間物件列表與 look 外顯【化身】王天古
  const room = p.room();
  const avNpc = room.livings().find((l) => l.isAvatar && l.owner === p);
  assert.ok(avNpc, '房間 livings() 含王天古化身實體');
  assert.equal(avNpc.name, '【化身】王天古');
  const lookOut = strip(await c.cmd('look'));
  assert.match(lookOut, /【.+】.*【化身】王天古/, `look 應以稱號外顯【化身】王天古：${lookOut}`);
  assert.doesNotMatch(lookOut, /【化身】王天古.*\[化身 HP/, '房間內不再列化身 HP');

  // sendRoom companions 含 avatar 項目
  let lastRoomPayload = null;
  const origData = p.session.data.bind(p.session);
  p.session.data = (k, v) => { if (k === 'room') lastRoomPayload = v; return origData(k, v); };
  w.d.login.sendRoom(p);
  assert.ok(lastRoomPayload?.companions?.some((x) => x.kind === 'avatar' && x.name === '【化身】王天古'));

  // avatar equip / avatar heal 正常生效
  const sword = w.clone('renjie/sj-rj-t1-sword');
  sword.moveTo(p);
  const armor = w.clone('renjie/sj-rj-t1-body');
  armor.moveTo(p);
  const beforeHp = f.slots[0].hp;
  const beforeMaxHp = f.slots[0].maxHp;
  const eqOut = strip(await c.cmd(`avatar equip 1 ${sword.name}`));
  assert.match(eqOut, /已為第 1 槽【化身】王天古裝備/, eqOut);
  const eqOut2 = strip(await c.cmd(`avatar equip 1 ${armor.name}`));
  assert.match(eqOut2, /已為第 1 槽【化身】王天古裝備/, eqOut2);
  assert.ok(f.slots[0].maxHp > beforeMaxHp, `穿甲後 maxHp 提升：${beforeMaxHp} -> ${f.slots[0].maxHp}`);
  assert.ok(w.d.fanren.puppetGearBonus(f.slots[0]).dmg > 0, '裝備武器加成已生效');

  f.slots[0].hp = Math.floor(f.slots[0].maxHp * 0.4);
  const healOut = strip(await c.cmd('avatar heal 1'));
  assert.match(healOut, /修復完成.*100%/, healOut);
  assert.equal(f.slots[0].hp, f.slots[0].maxHp, `heal 後滿血（前 ${beforeHp}）`);

  // 實戰協戰傷害：建立靶 NPC，執行 deployedEntityRound
  const dummy = new Npc(w, {
    id: null, name: '試煉木人', ids: ['dummy'], gender: 'none', level: 100,
    hp: 50000, maxHp: 50000, flags: [],
  });
  dummy.moveTo(room);
  p.targets = [dummy];
  const logs = [];
  const origMsg = w.d.combat.msg.bind(w.d.combat);
  w.d.combat.msg = (rm, text, ...rest) => { logs.push(strip(text)); return origMsg(rm, text, ...rest); };
  const dummyHpBefore = dummy.hp;
  const acted = w.d.combat.deployedEntityRound(p);
  w.d.combat.msg = origMsg;
  assert.equal(acted, true, 'deployedEntityRound 應觸發王天古協戰');
  assert.ok(dummy.hp < dummyHpBefore, `王天古應對目標造成實傷：${dummyHpBefore} -> ${dummy.hp}`);
  assert.ok(logs.some((l) => /【化身】王天古/.test(l) && /傷害/.test(l)), `戰報應含【化身】王天古協戰傷害：${logs.join(' | ')}`);

  // avatar recall 1 → 移除房間實體，裝備保留在名冊
  const recOut = strip(await c.cmd('avatar recall 1'));
  assert.match(recOut, /已收回第 1 槽/, recOut);
  assert.equal(room.livings().some((l) => l.isAvatar && l.owner === p), false, '收回後房間實體已移除');
  assert.equal(p.fanren.avatars['w-renjie-modao/wang-tiangu'].equip.weapon.name, sword.name, '收回後裝備保留於名冊');
});

test('v136 UAT-3 四魔禁制實傷 +15% 與遞減清除＋未命中回合仍觸發六魔・賞弱回血', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vsixliuji', '六極驗證', '1');
  const p = c.player;
  p.level = 300;
  p.skills.sword = 200;
  p.skills.force = 200;
  p.maxNeiliBase = 1000;
  p.hp = Math.floor(p.maxHp * 0.5);
  p.neili = Math.floor(p.maxNeili * 0.4);
  p.pets = {
    pet_liuji: { id: 'pet_liuji', species: 'liuji', name: '六極化身', stage: 'renjie', level: 300, equip: {} },
  };
  p.petActive = 'pet_liuji';

  const target = new Npc(w, {
    id: null, name: '測傷妖傀', ids: ['test-doll'], gender: 'none', level: 300,
    hp: 200000, maxHp: 200000, flags: [],
  });
  target.moveTo(p.room());
  p.targets = [target];
  target.targets = [p];

  // 固定 RNG 確保無暴擊／無浮動誤差，先測基準擊中傷害
  const origRandom = w.rng.random;
  const origChance = w.rng.chance;
  w.rng.random = () => 0.5;
  w.rng.chance = () => false; // 關閉暴擊與四魔重複觸發

  const resBase = w.d.combat.attack(p, target, { noDefense: true });
  assert.ok(resBase.dmg > 0);

  // 強制掛上四魔禁制：defPenalty 0.15, rounds 1
  target.debuffs = { liujiSeal: { defPenalty: 0.15, rounds: 1, appliedAt: w.pulses } };
  const resSealed = w.d.combat.attack(p, target, { noDefense: true });
  assert.equal(target.debuffs.liujiSeal, undefined, '四魔禁制 rounds=1 結算後應遞減並清除');
  const ratio = resSealed.dmg / resBase.dmg;
  assert.ok(ratio >= 1.13 && ratio <= 1.17, `四魔禁制實傷倍率應約 1.15，實際 ${ratio.toFixed(3)}（${resBase.dmg} -> ${resSealed.dmg}）`);

  // 再測下一擊已恢復基準值（無殘留增傷）
  const resAfter = w.d.combat.attack(p, target, { noDefense: true });
  assert.equal(resAfter.dmg, resBase.dmg, '清除後傷害應回復基準');

  // 驗證未命中回合（對方必定閃避）仍正常觸發六魔・賞弱回血與回內力
  const origAttack = w.d.combat.attack;
  w.d.combat.attack = () => ({ result: 'dodge' });
  const hpBefore = Math.floor(p.maxHp * 0.5);
  const mpBefore = Math.floor(p.maxNeili * 0.4);
  const expHpGain = Math.max(1, Math.round(p.maxHp * 0.05));
  const expMpGain = Math.max(1, Math.round(p.maxNeili * 0.05));
  p.hp = hpBefore;
  p.neili = mpBefore;
  p.busy = 0;
  p.unconscious = 0;
  w.d.combat.round(p);
  w.d.combat.attack = origAttack;
  w.rng.random = origRandom;
  w.rng.chance = origChance;
  assert.equal(p.hp, hpBefore + expHpGain, `未命中回合仍應回復 5% HP（+${expHpGain}）`);
  assert.equal(p.neili, mpBefore + expMpGain, `未命中回合仍應回復 5% 內力（+${expMpGain}）`);
});

test('v136 UAT-4 UI 推播驗證：ui.buildState(player) 必含 partner.effectiveRoots、partner.yinlongLearned 與 puppet.avatars', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vsixui', '介面驗證', '1');
  const p = c.player;
  p.fanren ||= {};
  p.fanren.root = { id: 'ice', name: '冰靈根', type: 'mut', rate: 1.5 };
  p.fanren.avatarUnlocked = true;
  p.fanren.avatars = {
    quhun: { protoId: 'quhun', name: '曲魂', baseLevel: 250, hp: 800, maxHp: 800, equip: {}, skills: { '凡軀鐵骨': 50 } },
  };
  p.partner = {
    learned: true,
    yinlongLearned: true,
    roster: {
      'woman-yan-ruyan': { id: 'woman-yan-ruyan', name: '燕如嫣', level: 250, mul: 1.2, equip: {} },
    },
    active: ['woman-yan-ruyan'],
    bench: [],
  };
  p.pets = {
    pet_liuji: { id: 'pet_liuji', species: 'liuji', name: '六極化身', stage: 'renjie', level: 250, equip: {} },
  };
  p.petActive = 'pet_liuji';

  const state = w.d.ui.buildState(p);
  assert.ok(state && typeof state === 'object');
  assert.equal(state.partner.yinlongLearned, true, 'partner.yinlongLearned 應為 true');
  assert.equal(state.partner.bothArts, true, 'partner.bothArts 應為 true');
  assert.ok(state.partner.effectiveRoots, 'partner.effectiveRoots 必存在');
  assert.equal(state.partner.effectiveRoots.hasFiveElements, false, '冰靈根+燕如嫣(冰) 應尚缺五行');
  assert.ok(Array.isArray(state.partner.effectiveRoots.missingFive) && state.partner.effectiveRoots.missingFive.length === 5);
  assert.ok(state.partner.effectiveRoots.resonances.some((r) => r.root === 'ice' && r.count === 2), '應列出冰靈根 ×2 共鳴');
  assert.ok(Array.isArray(state.puppet.avatars) && state.puppet.avatars.length === 1, 'puppet.avatars 必含曲魂');
  assert.equal(state.puppet.avatarUnlocked, true);
  assert.equal(state.puppet.pet?.active?.isLiuji, true, 'puppet.pet.active 應標記六極化身');

  // 確保可安全 JSON.stringify（無 Map/Set 遺失資料）
  const json = JSON.parse(JSON.stringify(state));
  assert.equal(json.partner.effectiveRoots.counts.ice, 2);
  assert.equal(json.puppet.avatars[0].name, '曲魂');
});

test('v136 UAT-5 tuna 無參數自動補滿精神＋moveTo 跨區傳送同步帶走隨行道侶與化身', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vsixmove', '傳送驗證', '1');
  const p = c.player;
  p.level = 300;
  p.maxNeiliBase = 1000;
  p.neili = 200;
  p.jing = Math.max(0, p.maxJing - 50);

  // tuna 無參數自動補足 50 點精神
  const outTuna = strip(await c.cmd('tuna'));
  assert.match(outTuna, /用 50 點內力恢復了精神/, outTuna);
  assert.equal(p.jing, p.maxJing);
  assert.equal(p.neili, 150);

  // tuna 精神已滿提示
  p.busy = 0;
  assert.match(strip(await c.cmd('tuna all')), /精神飽滿/);

  // tuna all 內力少於缺口時消耗全部內力
  p.busy = 0;
  p.neili = 30;
  p.jing = Math.max(0, p.maxJing - 80);
  const outAll = strip(await c.cmd('tuna all'));
  assert.match(outAll, /用 30 點內力恢復了精神/, outAll);
  assert.equal(p.neili, 0);

  // 隨行道侶與化身透過直接 moveTo（模擬 travel/portal/復活）皆自動跟隨到新房間
  p.partner = {
    learned: true,
    roster: { 'nangong-wan': { id: 'nangong-wan', name: '南宮婉', level: 860, mul: 1.2, equip: {} } },
    active: ['nangong-wan'],
    bench: [],
  };
  w.d.partner.syncEntities(p);
  p.fanren ||= {};
  p.fanren.avatarUnlocked = true;
  p.fanren.avatars = {
    'w-renjie-modao/wang-tiangu': {
      protoId: 'w-renjie-modao/wang-tiangu', name: '王天古', baseLevel: 740, hp: 10000, maxHp: 14800, equip: {}, skills: { spells: 600 },
    },
  };
  await c.cmd('avatar deploy 1 王天古');

  const dest = w.room('w-renjie-yueguo/huangfeng-gate');
  p.moveTo(dest);
  assert.ok(dest.livings().some((l) => l.isPartner && l.owner === p && l.name === '南宮婉'), 'moveTo 後道侶南宮婉應跟隨進入新房');
  assert.ok(dest.livings().some((l) => l.isAvatar && l.owner === p && l.name === '【化身】王天古'), 'moveTo 後化身王天古應跟隨進入新房');
});

