// v110 原著核心十四人與二十門新武學（刀法 4／鞭法 4／棍杖 4／遁術 6／御寶訣與輪迴訣各 1）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import { LINGJIE_LEGENDS, LINGJIE_LEGEND_NPC_IDS } from '../core/content/lingjie-legends.js';
import { LINGJIE_ARTS, LINGJIE_SECT_ARTS, LINGJIE_NPC_ARTS, lingjieManualId } from '../core/content/lingjie-arts.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });

const V110_ARTS = {
  blade: ['qixing-yueren-dao', 'qinglong-liekong-dao', 'xuesha-duanhun-dao', 'tianmo-zhanpo-dao'],
  whip: ['xuantian-xianteng-bian', 'huanyin-tianmo-bian', 'bingpo-hansu-bian', 'jiaochi-leilong-bian'],
  staff: ['leiluo-zhenyue-gun', 'zhenhai-xuantie-gun', 'juyuan-qingtian-gun', 'niepan-xiangmo-chu'],
  dodge: ['leidun-fenglei-chi', 'tianlang-yueying-dun', 'tianmo-xueying-dun', 'wuxing-lingdun', 'kongjian-shunyi-shu'],
  unarmed: ['baimai-lianbao-jue'],
  spells: ['sunv-lunhui-jue'],
};

test('v110 十四位原著角色：青元子、銀月、紫靈、冰魄仙子、青龍上人、雷羅、金悅仙子、碧影、六極聖祖、呼慶雷、螟蟲之母、南宮婉、車老妖、七妙真人皆在靈界', () => {
  const w = pureWorld();
  assert.equal(LINGJIE_LEGENDS.length, 14);
  assert.equal(LINGJIE_LEGEND_NPC_IDS.length, 14);
  const names = LINGJIE_LEGENDS.map((d) => d.name);
  for (const n of ['青元子', '銀月', '紫靈', '冰魄仙子', '青龍上人', '雷羅', '金悅仙子', '碧影', '六極聖祖', '呼慶雷', '螟蟲之母', '南宮婉', '車老妖', '七妙真人']) {
    assert.ok(names.includes(n), `含 ${n}`);
  }
  for (const def of LINGJIE_LEGENDS) {
    const id = `${def.zone}/${def.key}`;
    const proto = w.protos.get(id);
    assert.ok(proto, `${def.name} 原型已掛載`);
    assert.equal(proto.kind, 'npc');
    assert.equal(proto.name, def.name);
    assert.equal(proto.level, def.level);
    assert.ok(proto.zone === def.zone, `${def.name} 位於 ${def.zone}`);
    const protoId = `${def.zone}/${def.key}`;
    // 人物獨一無二：原定房間不再放人時（銀月改留天狼月原），以實際生怪點所在房為準。
    const spawnsHere = (rm) => (rm?.spawns || []).some((sp) => sp.id === protoId || sp.npc === def.key);
    const listed = w.rooms.get(`${def.zone}/${def.room}`);
    const room = spawnsHere(listed) ? listed : [...w.rooms.values()].find(spawnsHere);
    assert.ok(room, `${def.name} 的房間存在（搬遷後以生怪點所在房為準）`);
    assert.ok(room.spawns.some((sp) => sp.id === protoId || sp.npc === def.key), `${def.name} 在 ${room.name} 有生怪點`);
    assert.ok(proto.desc && proto.desc.length > 20, `${def.name} 有登場描述`);
    assert.ok((proto.drops || []).length >= 1, `${def.name} 有掉落`);
  }
  // 終局段 L2001–2026 的終局存在（六極聖祖真身／呼慶雷／螟蟲之母）
  for (const [id, lv] of [['w-lingjie-mojie/liuji-shengzu', 2005], ['w-lingjie-mojie/huqinglei', 2012], ['w-lingjie-wilds/mingchong-zhimu', 2022]]) {
    const p = w.protos.get(id);
    assert.ok(p, `${id} 存在`);
    assert.equal(p.level, lv);
    assert.ok(p.flags.includes('boss') || p.flags.includes('final-boss'), `${p.name} 是首領級`);
    assert.equal(w.d.combat.isProtected(p), false, `${p.name} 可挑戰`);
  }
  assert.deepEqual(w.validate(), [], '加入十四人後世界驗證乾淨');
});

test('v110 二十門新武學：刀／鞭／棍／遁術／御寶訣／輪迴訣補齊流派缺口，皆可取得', () => {
  const w = pureWorld();
  const S = w.d.skills;
  const all = Object.values(V110_ARTS).flat();
  assert.equal(all.length, 19);
  assert.ok(S.def('rj-luoyan-bu')?.cats.includes('dodge'), '羅煙步已歸併人界 rj-luoyan-bu');
  for (const [cat, ids] of Object.entries(V110_ARTS)) {
    for (const id of ids) {
      const def = S.def(id);
      assert.ok(def, `${id} 已注入技能表`);
      assert.equal(def.type, 'special');
      const expectCat = id === 'baimai-lianbao-jue' ? 'force' : cat;
      assert.ok(def.cats.includes(expectCat), `${def.name} 類別含 ${expectCat}`);
      assert.equal(def.lingjieArt, true);
      const perf = Object.keys(def.performs || {});
      assert.equal(perf.length, 2, `${def.name} 有兩個絕招`);
      assert.ok(Object.keys(def.cats).length >= 1);
    }
  }
  assert.equal(S.def('leidun-fenglei-chi').cats.includes('dodge'), true, '遁術為 dodge 特殊功');
  // 師門／NPC 指派：遁術 6 門分布於天淵外門、天鵬、銀月、血骨門、化靈閣、青元子。
  assert.ok(LINGJIE_SECT_ARTS['lj-tianyuan-outer'].includes('tianyuan-yufeng-dun'));
  assert.ok(LINGJIE_SECT_ARTS['lj-hualingge'].includes('wuxing-lingdun'));
  assert.ok(LINGJIE_SECT_ARTS['lj-xuegumen'].includes('xuegu-huaying-dun'));
  assert.ok(LINGJIE_SECT_ARTS['lj-xuegumen'].includes('xuesha-duanhun-dao'));
  assert.ok(LINGJIE_NPC_ARTS['w-lingjie-wilds/yinyue'].includes('qixing-yueren-dao'));
  assert.ok(LINGJIE_NPC_ARTS['w-lingjie-wilds/yinyue'].includes('tianlang-yueying-dun'));
  assert.ok(LINGJIE_NPC_ARTS['w-lingjie-wilds/yuemiao'].includes('tianpeng-leidun-shu'));
  assert.ok(LINGJIE_NPC_ARTS['w-lingjie-mojie/qingyuanzi'].includes('kongjian-shunyi-shu'));
  assert.ok(LINGJIE_NPC_ARTS['w-lingjie-mojie/nangong-wan'].includes('sunv-lunhui-jue'));
  assert.ok(LINGJIE_NPC_ARTS['w-lingjie-wilds/chelaoyao'].includes('baimai-lianbao-jue'));
  // v133 鐵律 1/2：法寶類（玄天仙藤鞭／涅槃降魔杵／雷遁・風雷翅）與串棚舊技（羅煙步歸七玄門、天魔血影遁改血骨化影遁）不再由靈界師尊傳授。
  const V133_RETIRED = new Set(['xuantian-xianteng-bian', 'niepan-xiangmo-chu', 'leidun-fenglei-chi', 'luoyan-bu', 'tianmo-xueying-dun']);
  const taught = new Set();
  for (const p of w.protos.values()) {
    if (p.kind !== 'npc' || !p.master?.teaches) continue;
    for (const k of Object.keys(p.master.teaches)) taught.add(k);
  }
  for (const id of all) {
    const manual = w.protos.get(lingjieManualId(id));
    assert.ok(manual?.book?.skill === id, `${LINGJIE_ARTS[id].name} 有秘笈原型`);
    if (V133_RETIRED.has(id)) continue;
    const src = w.d.require.itemSource(manual.id);
    assert.ok(taught.has(id) || src.length > 0, `${LINGJIE_ARTS[id].name} 可從師尊或秘笈取得`);
  }
  // 師尊：青元子（青元宮）、冰魄仙子（小極宮）、雷羅（天雷宗）、金悅（天鵬）、南宮婉與車老妖各傳其新學。
  const teachesOf = (id) => Object.keys(w.protos.get(id).master.teaches);
  for (const art of ['qingyuan-jianjue', 'dageng-jianzhen', 'chunli-jianzhen', 'qingpan-jianzhen', 'kongjian-shunyi-shu']) assert.ok(teachesOf('w-lingjie-mojie/qingyuanzi').includes(art), `青元子教 ${art}`);
  assert.ok(teachesOf('w-lingjie-wilds/bingpo-xianzi').includes('bingpo-hansu-bian'));
  assert.ok(teachesOf('w-lingjie-leiming/leiluo').includes('leiluo-zhenyue-gun'));
  assert.ok(teachesOf('w-lingjie-fengyuan-clans/jinyue').includes('tianpeng-leidun-shu'));
  assert.ok(teachesOf('w-lingjie-mojie/nangong-wan').includes('sunv-lunhui-jue'));
  assert.ok(teachesOf('w-lingjie-wilds/chelaoyao').includes('baimai-lianbao-jue'));
  // 遁術類藝術在戰鬥中可作特殊功施展（絕招鍵 <art>-1／-2）。
  assert.ok(w.d.skills.def('tianmo-xueying-dun').performs['tianmo-xueying-dun-1']);
  assert.ok(w.d.skills.def('baimai-lianbao-jue').performs['baimai-lianbao-jue-2']);
});

test('v110 百脈煉寶訣：主兵器 100%＋副兵器 35%、倍率上限 2.4', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'lianbao', '煉寶測試', '20 20 20 20', '3');
  const p = c.player;
  w.d.leveling.setLevel(p, 1688); // 大乘境界（p.realm=8）才馭得動這批通天靈寶
  for (const [k, v] of Object.entries(p.equip)) if (v?.weapon) { v.equipped = null; delete p.equip[k]; }
  const ids = [
    'w-lingjie-treasure/qingzhu-fengyun-sword',
    'w-lingjie-treasure/qixing-yueren',
    'w-lingjie-treasure/xuantian-xianteng-bian',
    'w-lingjie-treasure/pingtian-chi',
    'w-lingjie-treasure/qiyan-shan',
    'w-lingjie-treasure/zhuque-huan',
  ];
  for (const id of ids) { const it = w.clone(id); it.moveTo(p); await c.cmd(`wield ${it.name}`); }
  assert.equal(p.weapons().length, 6);
  const C = w.d.combat;
  const I = w.d.items;
  const wps = p.weapons();
  const dmg = (wp) => I.weaponDamage(wp);
  const main = dmg(wps[0]);
  const extras = wps.slice(1).reduce((s, wp) => s + dmg(wp), 0);
  const bare = C.baseDamage(p, 'spells', true);
  assert.ok(Math.abs((C.baseDamage(p, 'spells') - bare) - Math.min(main * 2, main + extras * 0.25)) < 1e-6, '未學煉寶訣：25%／2.0 倍');
  p.skills['baimai-lianbao-jue'] = 10;
  const withJue = Math.min(main * 2.4, main + extras * 0.35);
  assert.ok(Math.abs((C.baseDamage(p, 'spells') - bare) - withJue) < 1e-6, '學百脈煉寶訣：35%／2.4 倍');
  assert.ok(withJue > Math.min(main * 2, main + extras * 0.25), '煉寶訣確實提高多兵器傷害');
});
