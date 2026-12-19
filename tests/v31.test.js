import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { Npc, Player } from '../core/entity.js';

const strip = (t) => t.replace(/\{[A-Z]+\}/g, '');

async function hero(w) {
  const c = await newChar(w);
  const p = c.player;
  p.exp = 500000;
  for (const k of ['sword', 'blade', 'dodge', 'parry', 'force', 'unarmed']) p.skills[k] = 80;
  return { c, p };
}

test('六類兵器槽：不指定左右手依類別分槽，同類替換、跨類並存；指定左右手仍相容', async () => {
  const w = makeWorld();
  const { c, p } = await hero(w);
  const s1 = w.clone('common/steel-sword');
  const s2 = w.clone('common/iron-sword');
  const bl = w.clone('common/steel-saber');
  for (const it of [s1, s2, bl]) it.moveTo(p);
  assert.match(strip(await c.cmd('wield 精鋼劍')), /你御起了精鋼劍.*（御劍）/);
  assert.equal(p.equip.weapon_sword, s1, '劍進御劍槽');
  assert.equal(p.equip.weapon, undefined, '新制不再佔舊右手槽');
  // 同類再裝 → 替換該類舊兵器
  const out = strip(await c.cmd('wield 鐵劍'));
  assert.match(out, /你放下了精鋼劍/);
  assert.match(out, /你御起了鐵劍.*（御劍）/);
  assert.equal(p.equip.weapon_sword, s2);
  assert.equal(p.weapons().length, 1);
  assert.ok(!s1.equipped);
  // 不同類別並存
  const two = strip(await c.cmd('wield 精鋼刀'));
  assert.match(two, /你御起了精鋼刀.*（佩刀）/);
  assert.match(two, /同時御使 2 把兵器/);
  assert.equal(p.equip.weapon_sword, s2);
  assert.equal(p.equip.weapon_blade, bl);
  assert.equal(p.weapons().length, 2);
  assert.match(strip(await c.cmd('i')), /鐵劍.*（御劍）[\s\S]*精鋼刀.*（佩刀）|精鋼刀.*（佩刀）[\s\S]*鐵劍.*（御劍）/);
  // 舊制指定左右手仍可用
  await c.cmd('remove 精鋼刀');
  await c.cmd('wield 精鋼刀 左手');
  assert.equal(p.equip.offhand, bl);
  assert.equal(p.equip.weapon_blade, undefined);
  assert.equal(p.weapons().length, 2);
  // 第一把為主兵器，attackCat 看主兵器
  assert.equal(w.d.skills.attackCat(p), 'sword');
});

test('六類兵器：主兵器 100%＋其餘御寶每把折算 25%，詞綴仍全部疊加', async () => {
  const w = makeWorld();
  const { c, p } = await hero(w);
  const I = w.d.items;
  const C = w.d.combat;
  const a = w.clone('common/steel-sword');
  const b = w.clone('common/steel-saber');
  a.moveTo(p);
  b.moveTo(p);
  a.mods = { crit: 5, leech: 3 };
  b.mods = { crit: 7, pierce: 20 };
  await c.cmd('wield 精鋼劍');
  const one = C.baseDamage(p, 'sword');
  await c.cmd('wield 精鋼刀');
  const two = C.baseDamage(p, 'sword');
  assert.ok(Math.abs(two - one - I.weaponDamage(b) * 0.25) < 1e-9, `副兵器折算 25% 傷害 ${one} → ${two}`);
  assert.equal(I.bonus(p, 'crit'), 12, '暴擊疊加');
  assert.equal(I.bonus(p, 'leech'), 3);
  assert.equal(I.bonus(p, 'pierce'), 20);
  // 戰鬥敘述輪流寫出兩把兵器（兵器色）
  goto(w, p, 'village/woods');
  for (const o of p.room().livings()) if (o !== p) w.removeLiving(o);
  const foe = w.clone('village/wild-boar');
  foe.moveTo(p.room());
  const raw = [];
  const tell = p.tell.bind(p);
  p.tell = (s) => { raw.push(s); return tell(s); };
  for (let i = 0; i < 20; i++) { foe.hp = foe.maxHp; C.attack(p, foe, { noDefense: true }); }
  const lines = raw.filter((s) => /\{YEL\}精鋼(劍|刀)\{NOR\}/.test(s));
  assert.ok(lines.length >= 20, '每一擊都寫出兵器');
  assert.ok(!lines.some((s) => s.includes('精鋼劍') && s.includes('精鋼刀')), '刀劍不會出現在同一條敘述');
});

test('多兵器：依御使順序輪流出招，各用自己兵器的武功；各類絕招都能施展', async () => {
  const w = makeWorld();
  const { c, p } = await hero(w);
  const C = w.d.combat;
  Object.assign(p.skills, { sword: 100, blade: 100, 'starlight-sword': 80, 'taiyi-blade': 80 });
  w.clone('common/steel-sword').moveTo(p);
  w.clone('common/steel-saber').moveTo(p);
  await c.cmd('enable sword starlight-sword');
  await c.cmd('enable blade taiyi-blade');
  await c.cmd('wield 精鋼劍');
  const msg = strip(await c.cmd('wield 精鋼刀'));
  assert.match(msg, /同時御使 2 把兵器/);
  goto(w, p, 'village/woods');
  for (const o of p.room().livings()) if (o !== p) w.removeLiving(o);
  const foe = w.clone('village/wild-boar');
  foe.moveTo(p.room());
  const raw = [];
  const tell = p.tell.bind(p);
  p.tell = (s) => { raw.push(s); return tell(s); };
  const STAR = /流星初現|雙星交會|恆星墜落|星河倒懸/;
  const MOON = /斬月|星移|雲斷/;
  const seq = [];
  for (let i = 0; i < 12; i++) {
    raw.length = 0;
    foe.hp = foe.maxHp;
    foe.unconscious = 0;
    C.attack(p, foe, { noDefense: true });
    const line = strip(raw.join(''));
    if (line.includes('精鋼劍')) { assert.match(line, STAR, `劍用劍法：${line}`); seq.push('劍'); }
    else if (line.includes('精鋼刀')) { assert.match(line, MOON, `刀用刀法：${line}`); seq.push('刀'); }
  }
  assert.equal(seq.join(''), '劍刀劍刀劍刀劍刀劍刀劍刀', '依御使順序輪流');
  // 絕招：劍法、刀法兩邊的都列得出來，施展時用對應兵器
  const list = w.d.skills.performStatus(p).map((x) => x.key);
  assert.ok(list.includes('sword.duanxing') && list.includes('blade.zhanyue'), list.join(','));
  p.neili = 9999;
  foe.hp = 99999;
  raw.length = 0;
  await c.cmd('perform blade.zhanyue boar');
  const out = strip(raw.join('') + c.text());
  assert.match(out, /一刀斬月/);
  assert.ok(!out.includes('精鋼劍'), '刀法絕招不會寫成劍');
});

test('多兵器：卸下單把不影響其他兵器；存檔再讀各槽都在', async () => {
  const w = makeWorld();
  const { c, p } = await hero(w);
  const a = w.clone('common/steel-sword');
  const b = w.clone('common/steel-saber');
  a.moveTo(p);
  b.moveTo(p);
  await c.cmd('wield 精鋼劍');
  await c.cmd('wield 精鋼刀');
  const data = JSON.parse(JSON.stringify(p.toJSON()));
  assert.ok(data.inventory.some((x) => x.eq === 'weapon_blade'), '存檔記住佩刀槽');
  const back = Player.fromJSON(w, data);
  assert.equal(back.equip.weapon_sword?.name, '精鋼劍', '讀回御劍');
  assert.equal(back.equip.weapon_blade?.name, '精鋼刀', '讀回佩刀');
  assert.equal(back.weapons().length, 2);
  assert.match(strip(await c.cmd('remove 精鋼劍')), /卸下了精鋼劍/);
  assert.equal(p.equip.weapon_sword, undefined);
  assert.equal(p.equip.weapon_blade, b);
  assert.equal(p.weaponLabel(), '精鋼刀');
  assert.equal(w.d.skills.attackCat(p), 'blade', '主兵器改看刀法');
});

test('模擬玩家在整個世界走動（不只練功路線），不在清靜之地、城裡不動手、不打有名有姓的人物', async () => {
  const w = makeWorld();
  const D = w.d.sim;
  for (const s of D.sects()) {
    const region = D.region(s);
    assert.ok(region.length > D.levelRooms(s).filter((r) => r.id.includes('/train-')).length || !region.some((r) => !r.id.includes('/train-')), `${s.name} 的範圍比練功路線大`);
    assert.ok(region.every((r) => D.zonesOf(s).includes(r.zone) && !r.has('safe')));
  }
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    w.advance(2);
    for (const s of D.all()) {
      assert.ok(!s.room().has('safe'), `${s.name} 跑進清靜之地 ${s.room().id}`);
      if (!s.room().id.includes('/train-')) seen.add(s.name);
    }
  }
  assert.ok(seen.size > 10, `有 ${seen.size} 名模擬玩家走出練功路線`);
  // 城裡不動手、不打有名有姓的人物
  const { p } = await hero(w);
  const s = D.all()[0];
  const city = [...w.rooms.values()].find((r) => r.has('city') && !r.has('safe'));
  s.moveTo(city);
  const boar = w.clone('village/wild-boar');
  boar.level = 1;
  boar.moveTo(city);
  assert.equal(D.pickPrey(s, city), null, '城裡不動手');
  const field = D.region(D.sect(s.sim.sect)).find((r) => !r.has('city'));
  s.moveTo(field);
  for (const o of field.livings()) if (o !== s && o !== p) w.removeLiving(o);
  const named = [...w.protos.values()].find((x) => x.kind === 'npc' && x.title && x.level && !x.flags?.includes('nokill') && !x.master && !x.shop);
  const n = w.clone(named.id);
  n.level = 1;
  n.moveTo(field);
  assert.equal(D.pickPrey(s, field), null, `不打有名有姓的${n.name}`);
  boar.moveTo(field);
  assert.equal(D.pickPrey(s, field), boar, '野外的一般怪物照打');
  void Npc;
});
