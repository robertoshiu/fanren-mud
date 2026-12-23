import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => fs.readFileSync(new URL(rel, ROOT), 'utf8');

test('UAT-PF-01 空手玩家同時顯示並施放 spells／force／dodge／unarmed 絕招（performCats 解耦）', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'pfone', '空手術修', '20 20 20 20', '3');
  const p = c.player;
  // 卸除所有兵器
  for (const [slot, it] of Object.entries({ ...p.equip })) {
    it.equipped = null;
    delete p.equip[slot];
  }
  p.level = 500;
  p.realm = 3;
  p.maxNeiliBase = 5000;
  p.neili = 5000;
  // 學會術法（天都屍火）、內功（玄陰經）、輕功遁術（疾風九變）、拳腳（象甲功）
  p.skills.spells = 500; p.skills['rj-tiandu-shihuo'] = 500;
  p.skills.force = 500; p.skills['rj-xuanyin-jing'] = 500;
  p.skills.dodge = 500; p.skills['rj-jifeng-jiubian'] = 500;
  p.skills.unarmed = 500; p.skills['rj-xiangjia-gong'] = 500;
  p.enabled.spells = 'rj-tiandu-shihuo';
  p.enabled.force = 'rj-xuanyin-jing';
  p.enabled.dodge = 'rj-jifeng-jiubian';
  p.enabled.unarmed = 'rj-xiangjia-gong';

  const S = w.d.skills;
  const cats = S.performCats(p);
  for (const k of ['spells', 'force', 'dodge', 'parry', 'unarmed']) assert.ok(cats.includes(k), `performCats 必含 ${k}`);

  const list = S.performStatus(p);
  const shownCats = new Set(list.map((x) => x.cat));
  assert.ok(shownCats.has('spells'), '快捷列應含 spells（天都屍火）');
  assert.ok(shownCats.has('force'), '快捷列應含 force（玄陰經）');
  assert.ok(shownCats.has('dodge'), '快捷列應含 dodge（疾風九變）');
  assert.ok(shownCats.has('unarmed'), '快捷列應含 unarmed（象甲功）');

  // 進入戰鬥實放四類絕招，皆可扣內力、觸發冷卻。
  goto(w, p, 'w-renjie-jingzhou/qixuan-outer-court');
  const dummy = w.clone('w-lingjie-mortal/grain-sparrow');
  dummy.bonusHp = 999999; dummy.hp = 999999;
  dummy.moveTo(p.room());
  w.d.combat.startFight(p, dummy, 'kill');

  for (const cat of ['spells', 'force', 'dodge', 'unarmed']) {
    const pf = list.find((x) => x.cat === cat);
    assert.ok(pf, `找到 ${cat} 絕招`);
    const neiliBefore = p.neili;
    c.clear();
    await c.cmd(`perform ${pf.key}`);
    const out = strip(c.text());
    assert.doesNotMatch(out, /手持.*兵器|施展不出|你不會這個絕招/, `${cat} 絕招應成功施放：${out}`);
    assert.ok(p.neili < neiliBefore, `${cat} 絕招應扣除內力（${pf.name}）`);
  }
});

test('UAT-PF-02 桌面版招式按鈕不強制截斷成 2-3 字且移除 CAT_NAMES 舊西幻字樣', () => {
  const css = read('web/client.css');
  assert.doesNotMatch(css, /minmax\(\s*92px\s*,\s*1fr\s*\)/, '不得再強制 minmax(92px, 1fr) 窄格');
  const btnBlock = css.match(/\.perform-chips button\s*\{([^}]*)\}/)?.[1] || '';
  assert.doesNotMatch(btnBlock, /text-overflow\s*:\s*ellipsis/, '招式按鈕不得強制省略號截斷');
  assert.match(btnBlock, /min-width\s*:\s*fit-content/, '招式按鈕應自適應內容寬度');
  assert.match(css, /\.perform-chips\s*\{[^}]*max-height\s*:\s*140px/, 'perform-chips max-height 應放寬至 140px');
  const desktop = css.match(/@media\s*\(min-width:\s*1024px\)\s*\{[\s\S]*?\}/)?.[0] || '';
  assert.match(desktop, /display\s*:\s*flex/, '桌面版應改為 flex wrap 流式排版');

  const js = read('web/client.js');
  const catLine = js.match(/const CAT_NAMES = \{[^}]*\}/)?.[0] || '';
  assert.match(catLine, /spells:\s*'術法'/, 'CAT_NAMES spells 應為術法');
  assert.doesNotMatch(catLine, /魔導|pilot|駕駛/, 'CAT_NAMES 不得殘留魔導／pilot／駕駛');
});

test('UAT-MAP-01 真有機拓樸驗收：全 43 板塊 deg4 <= 15%、0 非正交斜線、maxCorridor <= 5、1115 房連通且 0 重疊', () => {
  const w = makeWorld({ pureLingjie: true });
  const a = w.d.worldmap.audit('all');
  assert.equal(a.ok, true, `worldmap.audit('all') 錯誤：${a.errors.slice(0, 5).join('；')}`);
  assert.deepEqual(a.errors, []);
  assert.equal(a.zones, 43);
  assert.equal(a.rooms, 1115);
  assert.ok(a.maxCorridor <= 5, `maxCorridor=${a.maxCorridor} <= 5`);
  for (const [k, r] of Object.entries(a.realms)) {
    assert.equal(r.overlaps, 0, `${k} 0 重疊`);
    assert.equal(r.reachable, r.rooms, `${k} 100% 可達`);
    assert.equal(r.nonOrtho, 0, `${k} 0 非正交斜移連線`);
    assert.ok(r.maxDeg4Pct <= 0.15, `${k} 最大 4 度節點佔比 ${Math.round(r.maxDeg4Pct * 100)}% <= 15%`);
  }
});

test('UAT-TMP-01 & UAT-TMP-02 淬體三層防誤吃保護、稀缺材確認、白裝熔煉與通用 keep/lock', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'tmpone', '淬體防呆', '20 20 20 20', '3');
  const p = c.player;
  p.level = 700;
  goto(w, p, 'w-lingjie-mortal/body-tempering-spring');
  const B = w.d.body;

  // 準備：穿戴武器＋未裝備武器＋凡階淬體藥散
  const eqSword = w.clone('w-mortal-gear/mortal-t0-sword');
  eqSword.moveTo(p);
  eqSword.equipped = 'weapon';
  p.equip.weapon = eqSword;
  const bagSword = w.clone('w-mortal-gear/mortal-t0-sword');
  bagSword.name = '備用鐵劍';
  bagSword.ids = [...(bagSword.ids || []), '備用鐵劍'];
  bagSword.moveTo(p);
  const powder = w.clone('w-lingjie-mortal/mortal-temper-powder');
  if (powder) powder.moveTo(p);
  else {
    const mock = w.clone('common/dry-ration');
    mock.protoId = 'w-lingjie-mortal/mortal-temper-powder';
    mock.name = '凡階淬體藥散';
    mock.temperValue = 16;
    mock.temperTier = 0;
    mock.food = 0;
    mock.moveTo(p);
  }

  // 指定吃已裝備武器與未裝備武器皆須阻擋。
  const r1 = B.temper(p, eqSword.name);
  assert.equal(r1.ok, false);
  assert.equal(r1.blocked, true);
  assert.ok(p.inv.includes(eqSword), '已裝備武器不可被吃');

  const r2 = B.temper(p, bagSword.name);
  assert.equal(r2.ok, false);
  assert.equal(r2.blocked, true);
  assert.ok(p.inv.includes(bagSword), '未裝備武器不可被指定直接吃');

  // 無參數 temper 僅消耗凡階淬體藥散並顯示剩餘數量。
  const r3 = B.temper(p);
  assert.equal(r3.ok, true);
  assert.match(r3.material, /凡階淬體藥散 ×1.*剩餘 \d+ 份/);
  assert.ok(p.inv.includes(eqSword) && p.inv.includes(bagSword), '武器完整保留');

  // 清空所有普通淬體耗材，僅剩稀缺耗材（天雷晶）時須二次確認才消耗。
  for (const x of [...p.inv]) if (x.temperValue || x.bigu || /mortal-temper-powder|demon-blood|bigu/.test(x.protoId || '')) x.moveTo(null);
  const tc = w.clone('common/dry-ration');
  tc.protoId = 'w-lingjie-leiming/thunder-crystal';
  tc.name = '天雷晶';
  tc.temperValue = 28;
  tc.food = 0;
  tc.moveTo(p);
  const r4 = B.temper(p);
  assert.equal(r4.ok, false);
  assert.equal(r4.needConfirm, true);
  assert.ok(p.inv.includes(tc), '未確認前不得靜默消耗天雷晶');
  const r5 = B.temper(p, 'yes');
  assert.equal(r5.ok, true);
  assert.ok(!p.inv.includes(tc), '確認 yes 後才消耗天雷晶');

  // keep/lock 免疫 drop、sell、temper melt，且序列化保留。
  await c.cmd(`keep ${bagSword.name} on`);
  assert.equal(bagSword.locked, true);
  const json = bagSword.toJSON();
  assert.equal(json.lk, 1);
  const restored = w.d.items.fromJSON(json);
  assert.equal(restored.locked, true);
  await c.cmd(`drop ${bagSword.name}`);
  assert.ok(p.inv.includes(bagSword), '已鎖定物品不可丟棄');
  const rm = B.temper(p, `melt ${bagSword.name} yes`);
  assert.equal(rm.ok, false, '已鎖定物品不可熔煉');

  // 解鎖後 melt 仍需 yes 確認。
  await c.cmd(`keep ${bagSword.name} off`);
  const rm0 = B.temper(p, `melt ${bagSword.name}`);
  assert.equal(rm0.ok, false);
  assert.equal(rm0.needConfirm, true);
  assert.ok(p.inv.includes(bagSword));
  const rm1 = B.temper(p, `melt ${bagSword.name} yes`);
  assert.equal(rm1.ok, true);
  assert.ok(!p.inv.includes(bagSword));
});

test('UAT-ARTS-01 21 項功法分類歸位／正名／石家與聖傀門串棚修復且 65 派零斷檔', () => {
  const w = makeWorld({ pureLingjie: true });
  const skills = w.content.skills || {};
  const expect = [
    ['rj-jinzhen-gong', 'spells', '金真功', 'rj-tianxing'],
    ['hansui-xuanbing', 'spells', '寒髓玄冰訣', 'lj-xiaoji'],
    ['fenglei-yuren', 'spells', '風雷羽刃', 'lj-tianpeng'],
    ['maliang-xueji-dao', 'blade', '馬良血祭魔刀', 'w-lingjie-mojie/maliang'],
    ['kunpeng-fenglei-dun', 'dodge', '鯤鵬風雷遁', 'lj-tianpeng'],
    ['kunpeng-jisu-jue', 'dodge', '鯤鵬極速訣', 'lj-tianpeng'],
    ['rj-nifeng-shu', 'dodge', '匿風術', 'rj-liefeng'],
    ['dayan-jue', 'force', '大衍決', 'lj-dayan'],
    ['tianlei-cuiti-jue', 'unarmed', '天雷淬體訣', 'lj-tianlei'],
    ['xuancheng-xuesha-dun', 'unarmed', '玄城血煞盾', 'xian-xuancheng'],
    ['fansheng-zhenmo', 'force', '梵聖真魔功', 'lj-tianmo'],
    ['baimai-lianbao-jue', 'force', '百脈煉寶訣', 'w-lingjie-wilds/chelaoyao'],
    ['rj-zhengdao-fumo-yin', 'spells', '正道伏魔印', 'rj-tiandao'],
    ['taiyi-chunyang', 'spells', '太一純陽訣', 'lj-taiyi'],
    ['zhuyan-chiyan-jue', 'spells', '朱厭赤炎訣', 'w-lingjie-wilds/zhuya'],
    ['fuling-xuansha-jianjue', 'force', '伏凌玄煞經', 'xian-fuling'],
    ['jinyuan-fenguang-jianjue', 'force', '金源仙經', 'xian-jinyuan'],
    ['rj-jifeng-jiubian', 'dodge', '疾風九變', 'rj-liefeng'],
    ['rj-liefeng-yaodian', 'force', '裂風妖典', 'rj-liefeng'],
    ['jiuwei-tianhu-meiyu', 'force', '九尾天狐真經', 'xian-tianhu'],
    ['jiuwei-tianhu-meiyu-shu', 'spells', '九尾天狐魅域', 'xian-tianhu'],
    ['xuantian-jinlei-po', 'spells', '玄天金雷破', 'xian-shijia'],
    ['shengmo-liekong-yin', 'spells', '聖魔裂空印', 'xian-shijia'],
    ['shengkui-tiandi-zhen', 'spells', '萬傀鎮仙陣', 'xian-shengkui'],
    ['liuyi-hansha-zhan', 'spells', '六翼寒煞斬', 'pet-liuyi'],
  ];
  for (const [id, cat, name, owner] of expect) {
    const s = skills[id];
    assert.ok(s, `技能存在：${id}`);
    assert.equal(s.cats?.[0], cat, `${id} cat`);
    assert.equal(s.name, name, `${id} name`);
    assert.equal(s.family || s.owner, owner, `${id} owner`);
  }
  assert.doesNotMatch(skills['rj-jinzhen-gong'].desc, /劍修法/);
  assert.doesNotMatch(skills['hansui-xuanbing'].desc, /極寒劍訣/);

  // 65 派師尊基本功零斷檔
  for (const [id, p] of w.protos) {
    if (!p?.master?.teaches) continue;
    for (const [sk, cap] of Object.entries(p.master.teaches)) {
      const def = skills[sk];
      if (!def || def.type !== 'special') continue;
      const pc = def.cats?.[0];
      assert.ok(pc && skills[pc], `${id} ${sk} 缺少主分類基本功`);
      assert.ok((p.master.teaches[pc] || 0) >= cap, `${id} teaches.${pc} >= ${cap}`);
      assert.ok((p.skills?.[pc] || 0) >= cap, `${id} skills.${pc} >= ${cap}`);
    }
  }
});
