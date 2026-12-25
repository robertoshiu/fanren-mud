// v142：三界 111 門派獨一無二師門稱號（顯示＋特權：同門模擬玩家自動結盟、隨地兌換丹藥秘笈八折）
// 與三界／靈界防具補齊護手（hands）、第二件防具四槽輪替讓護手與飾品正常掉落／上架。

import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { FAMILIES } from '../core/realms.js';
import { SECT_CONTRIB_TITLES, sectContribTitle, holdsSectTitle } from '../core/content/sect-titles.js';
import { pickGearFor, SANJIE_GEAR_TIERS, SANJIE_GEAR, MORTAL_T0_GEAR } from '../core/content/sanjie-gear.js';
import { LINGJIE_GEAR } from '../core/content/lingjie-gear.js';

const PURE = { pureLingjie: true, seed: 142 };

test('v142 三界 111 門派各有獨一無二的師門稱號，師門總表同步', () => {
  const w = makeWorld(PURE);
  const sects = w.d.sect.all().filter((s) => /^(rj|lj|xian)-/.test(s.id));
  assert.equal(sects.length, 111);
  const titles = sects.map((s) => sectContribTitle(s.id, s.name));
  assert.equal(new Set(titles).size, 111, '111 個稱號零重複');
  for (const s of sects) {
    assert.ok(SECT_CONTRIB_TITLES[s.id], `${s.id} 有專屬稱號`);
    assert.equal(s.title, SECT_CONTRIB_TITLES[s.id], `${s.id} 師門總表顯示專屬稱號`);
    assert.doesNotMatch(s.title, /薪火傳人/);
  }
  // 人界舊鍵 fr-* 與新鍵同名；非三界舊門派沿用「薪火傳人」。
  assert.equal(sectContribTitle('fr-huangfeng'), sectContribTitle('rj-huangfeng'));
  assert.equal(sectContribTitle('huashan', '華山派'), '華山派薪火傳人');
});

test('v142 兌換師門稱號：名字旁與狀態顯示、title 切換、隨地八折兌換丹藥與全部秘笈', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vtitle', '稱號客', '20 20 20 20', '1');
  const p = c.player;
  const fam = 'lj-taiyi';
  const entry = w.d.sect.get(fam);
  assert.ok(entry?.master && entry.masterRoomId, '靈界太一門有師父與所在房');
  assert.ok(p.setSect(FAMILIES[fam].world, fam, entry.master, 100), '拜入靈界太一門');
  const title = SECT_CONTRIB_TITLES[fam];

  // 未持稱號、不在師父面前：不能兌換。
  goto(w, p, 'w-renjie-jingzhou/tainan-market');
  assert.match(strip(await c.cmd('contribute exchange')), /師父面前/);

  // 師父面前兌換稱號。
  goto(w, p, entry.masterRoomId);
  const list = strip(await c.cmd('contribute exchange'));
  assert.match(list, new RegExp(title));
  assert.match(list, /本門丹藥/);
  c.conn.panels = true;
  const got = strip(await c.cmd('contribute exchange 稱號'));
  const rite = c.data.find((d) => d.type === 'title')?.obj;
  assert.equal(rite?.title, title, '兌換後送出敕封演出');
  assert.ok(rite.lore && rite.perk && rite.worn && rite.source.endsWith('師門專屬稱號'));
  assert.match(got, new RegExp(`「${title}」`));
  assert.match(got, /師門稱號特權/);
  assert.ok(p.titles.includes(title));
  assert.equal(p.title, title);
  assert.ok(holdsSectTitle(p, fam, FAMILIES[fam].name));
  assert.equal(p.sectForFamily(fam).contrib, 70);

  // 狀態顯示：score／body／vitals（名字旁）。
  const sc = strip(await c.cmd('score'));
  assert.match(sc, new RegExp(`「${title}」`), 'score 抬頭名字旁顯示');
  assert.match(sc, new RegExp(`師門稱號：【${title}】`));
  assert.match(strip(await c.cmd('body')), new RegExp(`稱號：【${title}】`));
  w.d.login.sendVitals(p);
  const vit = c.data.filter((d) => d.type === 'vitals').pop()?.obj;
  assert.equal(vit?.title, title);
  assert.ok(vit.titles.includes(title));

  // title 指令切換／隱藏。
  assert.match(strip(await c.cmd('title')), /特權生效/);
  await c.cmd('title none');
  assert.equal(p.title, '');
  await c.cmd('title 1');
  assert.equal(p.title, title);

  // 隨地直接兌換（不在師父面前）＋八折：療傷丹 3 點 → 3 點（無條件進位）、秘笈 12 → 10。
  goto(w, p, 'w-renjie-jingzhou/tainan-market');
  const away = strip(await c.cmd('contribute exchange'));
  assert.match(away, /隨地兌換/);
  assert.match(away, /本門秘笈/);
  const before = p.sectForFamily(fam).contrib;
  const pill = strip(await c.cmd('contribute exchange 療傷丹 2'));
  assert.match(pill, /療傷丹 ×2/);
  assert.equal(p.inv.filter((it) => it.name === '療傷丹').length, 2);
  assert.equal(p.sectForFamily(fam).contrib, before - 6);
  const book = strip(await c.cmd('contribute exchange manual'));
  assert.match(book, /以 10 點師門貢獻兌換了《太一純陽訣》/);
  const extra = strip(await c.cmd('contribute exchange 純陽破魔劍'));
  assert.match(extra, /兌換了《純陽破魔劍》秘笈/, '稱號持有者可換本門其餘秘笈');
});

test('v142 師門稱號特權：同門模擬玩家見持稱號者交手自動結盟助陣', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vally', '同門客', '20 20 20 20', '1');
  const p = c.player;
  const sim = w.d.sim.all().find((s) => /^rj-/.test(s.sim?.sect || '') && FAMILIES[s.sim.sect]);
  assert.ok(sim, '找得到人界模擬玩家');
  const fam = sim.sim.sect;
  p.setSect(FAMILIES[fam].world, fam, w.d.sect.get(fam)?.master || null, 0);
  const room = sim.room();
  goto(w, p, room.id);
  const mobProto = [...w.protos.values()].find((x) => x.kind === 'npc' && !x.master && !x.shop && !x.sim
    && (x.level || 0) >= 5 && (x.level || 0) <= 40 && !(x.flags || []).some((f) => ['nokill', 'boss', 'shopkeeper', 'guard'].includes(f))
    && /^w-renjie-/.test(x.zone || ''));
  assert.ok(mobProto, '找得到人界一般怪');
  const mob = w.clone(mobProto.id);
  mob.moveTo(room);
  w.d.combat.startFight(p, mob, 'kill');
  sim.ally = null;
  sim.hp = sim.maxHp;
  w.d.combat.stopAll(sim);

  // 沒有稱號：不會自動結盟。
  assert.equal(w.d.sim.sectmateAssist(sim, room), false);
  // 持有本門稱號：自動結盟並出手。
  p.titles.push(sectContribTitle(fam, FAMILIES[fam].name));
  if (!p.isFighting()) w.d.combat.startFight(p, mob, 'kill');
  assert.equal(w.d.sim.sectmateAssist(sim, room), true);
  assert.equal(sim.ally?.leader, p);
  assert.equal(sim.ally?.sect, true);
  assert.equal(sim.ally?.target, mob);
  assert.ok(sim.targets.includes(mob), '同門模擬玩家已出手');
  assert.match(c.text(), /同門助陣/);
});

test('v142 三界／靈界／凡人 T0 防具補齊護手；第二件防具四槽輪替，護手與飾品有掉落來源與商店貨架', async () => {
  // 每階都有 hands 與 accessory。
  for (const tier of SANJIE_GEAR_TIERS) {
    assert.ok(SANJIE_GEAR[tier.armors.hands]?.armor?.slot === 'hands', `${tier.key} 有護手`);
    assert.ok(SANJIE_GEAR[tier.armors.accessory]?.armor?.slot === 'accessory', `${tier.key} 有飾品`);
  }
  assert.equal(MORTAL_T0_GEAR['w-mortal-gear/mortal-t0-hands']?.armor?.slot, 'hands');
  const ljHands = Object.values(LINGJIE_GEAR).filter((g) => g.armor?.slot === 'hands');
  assert.equal(ljHands.length, 8, '靈界八帶各一雙靈紋護手');

  // pickGearFor：L%4 輪替 head／feet／hands／accessory。
  for (const plane of ['renjie', 'xianjie', 'lingjie']) {
    const base = plane === 'xianjie' ? 2100 : 100;
    const slots = new Set();
    for (let d = 0; d < 4; d++) {
      const g = pickGearFor(plane, base + d, 'sword');
      const def = plane === 'lingjie' ? LINGJIE_GEAR[g.armors[1].replace('w-lingjie-gear/', '')] : SANJIE_GEAR[g.armors[1]];
      slots.add(def.armor.slot);
    }
    assert.deepEqual([...slots].sort(), ['accessory', 'feet', 'hands', 'head'], `${plane} 第二件防具四槽輪替`);
  }
  const t0 = new Set([1, 2, 3, 4].map((L) => pickGearFor('lingjie', L, 'sword', { allowMortalT0: true }).armors[1]));
  assert.equal(t0.size, 4, '凡人 T0 也輪替四槽');

  // 世界裡：各位面戰鬥 NPC 的掉落含護手與飾品，且不只一隻怪。
  const w = makeWorld(PURE);
  const dropSlots = { renjie: { hands: 0, accessory: 0 }, lingjie: { hands: 0, accessory: 0 }, xianjie: { hands: 0, accessory: 0 } };
  for (const p of w.protos.values()) {
    if (p.kind !== 'npc' || p.sim) continue;
    const plane = /^w-renjie-/.test(p.zone || '') ? 'renjie' : /^w-lingjie-/.test(p.zone || '') ? 'lingjie' : /^w-xianjie-/.test(p.zone || '') ? 'xianjie' : null;
    if (!plane) continue;
    const seen = new Set();
    for (const d of p.drops || []) {
      const it = w.protos.get(w.resolveId(p.zone, d.item));
      const slot = it?.armor?.slot;
      if ((slot === 'hands' || slot === 'accessory') && !seen.has(slot)) { seen.add(slot); dropSlots[plane][slot]++; }
    }
  }
  for (const [plane, n] of Object.entries(dropSlots)) {
    assert.ok(n.hands >= 5, `${plane} 掉落護手的怪 ${n.hands} 隻`);
    assert.ok(n.accessory >= 5, `${plane} 掉落飾品的怪 ${n.accessory} 隻`);
  }

  // 商店上架：太南兵甲閣（人界 T1）買得到精鐵手套。
  const c = await newChar(w, 'vhands', '護手客', '20 20 20 20', '1');
  c.player.gold = 1e9;
  goto(w, c.player, 'w-renjie-jingzhou/tainan-market');
  assert.match(strip(await c.cmd('list')), /精鐵手套/);
  assert.match(strip(await c.cmd('buy 精鐵手套')), /精鐵手套/);
});

test('v142 門派階位不再重複門派名；舊版「薪火傳人」稱號登入時換成專屬稱號', async () => {
  const w = makeWorld(PURE);
  const R = w.d.rank;
  assert.equal(R.sectRankLabel('rj-tianxing', 2), '天星宮內門弟子');
  assert.equal(R.sectRankLabel('fr-tianmo', 2), '大晉天魔宗內門弟子');
  assert.equal(R.sectRankLabel('lj-tianyuan-outer', 2), '天淵外門弟子');
  assert.equal(R.sectRankLabel('lj-baizao', 2), '百造山匠師');
  for (const s of w.d.sect.all().filter((x) => /^(rj|lj|xian)-/.test(x.id))) {
    for (let realm = 0; realm < 6; realm++) {
      const label = R.sectRankLabel(s.id, realm);
      const name = s.name.replace(/（[^）]*）/g, '');
      assert.ok(!label.includes(`${name}${name}`), `${s.id} 階位「${label}」重複門派名`);
    }
  }
  const c = await newChar(w, 'rankdup', '星宮客', '20 20 20 20', '1');
  const p = c.player;
  w.d.leveling.setLevel(p, 300);
  p.setSect(FAMILIES['rj-tianxing'].world, 'rj-tianxing', w.d.sect.get('rj-tianxing').master, 50);
  const sc = strip(await c.cmd('score'));
  assert.doesNotMatch(sc, /天星宮天星宮/);
  assert.match(sc, /天星宮\S*弟子/);

  // 舊存檔：已兌換的「天星宮薪火傳人」登入後換成「亂星天星聖使」，佩戴中的也換掉，師門稱號特權隨之生效。
  p.titles = ['天星宮薪火傳人', '登塔者'];
  p.title = '天星宮薪火傳人';
  const saved = JSON.parse(JSON.stringify(p.toJSON()));
  const w2 = makeWorld(PURE);
  const { Player } = await import('../core/entity.js');
  const q = Player.fromJSON(w2, saved);
  const c2 = (await import('./helpers.js')).makeClient(w2);
  await w2.d.login.enter(q, c2.s, false);
  assert.deepEqual(q.titles, ['亂星天星聖使', '登塔者']);
  assert.equal(q.title, '亂星天星聖使');
  assert.match(c2.text(), /稱號更新/);
  assert.ok(holdsSectTitle(q, 'rj-tianxing', FAMILIES['rj-tianxing'].name));
  w2.d.login.sendVitals(q);
  const vit = c2.data.filter((d) => d.type === 'vitals').pop()?.obj;
  assert.deepEqual(vit.titles, ['亂星天星聖使', '登塔者'], '狀態欄拿得到全部稱號');
});
