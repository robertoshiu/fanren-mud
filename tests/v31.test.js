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

test('雙手兵器：先右手後左手，可以兩把劍、也可以一劍一刀；也能指定哪一手', async () => {
  const w = makeWorld();
  const { c, p } = await hero(w);
  const s1 = w.clone('common/steel-sword');
  const s2 = w.clone('common/iron-sword');
  const bl = w.clone('common/steel-saber');
  for (const it of [s1, s2, bl]) it.moveTo(p);
  assert.match(strip(await c.cmd('wield 精鋼劍')), /你右手握住了精鋼劍/);
  const out = strip(await c.cmd('wield 鐵劍'));
  assert.match(out, /你左手握住了鐵劍/);
  assert.match(out, /雙手各持一把兵器：精鋼劍與鐵劍/);
  assert.equal(p.equip.weapon, s1);
  assert.equal(p.equip.offhand, s2);
  // 指定左手：換掉左手的鐵劍，改拿刀
  assert.match(strip(await c.cmd('wield 精鋼刀 左手')), /你放下了鐵劍[\s\S]*你左手握住了精鋼刀/);
  assert.equal(p.equip.offhand, bl);
  assert.ok(!s2.equipped);
  assert.match(strip(await c.cmd('i')), /精鋼劍.*（右手）[\s\S]*精鋼刀.*（左手）|精鋼刀.*（左手）[\s\S]*精鋼劍.*（右手）/);
  // 出招看右手：劍法
  assert.equal(w.d.skills.attackCat(p), 'sword');
});

test('雙手兵器：兩把的傷害直接相加，詞綴效果也疊加', async () => {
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
  assert.ok(Math.abs(two - one - I.weaponDamage(b)) < 1e-9, `多出左手兵器的傷害 ${one} → ${two}`);
  assert.equal(I.bonus(p, 'crit'), 12, '暴擊疊加');
  assert.equal(I.bonus(p, 'leech'), 3);
  assert.equal(I.bonus(p, 'pierce'), 20);
  // 戰鬥敘述寫出兩把兵器（兵器色）
  goto(w, p, 'village/woods');
  for (const o of p.room().livings()) if (o !== p) w.removeLiving(o);
  const foe = w.clone('village/wild-boar');
  foe.moveTo(p.room());
  const raw = [];
  const tell = p.tell.bind(p);
  p.tell = (s) => { raw.push(s); return tell(s); };
  for (let i = 0; i < 20; i++) { foe.hp = foe.maxHp; C.attack(p, foe, { noDefense: true }); }
  assert.ok(raw.some((s) => s.includes('{YEL}精鋼劍與精鋼刀{NOR}')), '兵器名稱：精鋼劍與精鋼刀');
});

test('雙手兵器：卸下右手的，左手的換到右手；存檔再讀回來，左手的還在', async () => {
  const w = makeWorld();
  const { c, p } = await hero(w);
  const a = w.clone('common/steel-sword');
  const b = w.clone('common/steel-saber');
  a.moveTo(p);
  b.moveTo(p);
  await c.cmd('wield 精鋼劍');
  await c.cmd('wield 精鋼刀');
  const data = JSON.parse(JSON.stringify(p.toJSON()));
  assert.ok(data.inventory.some((x) => x.eq === 'offhand'), '存檔記住左手');
  const back = Player.fromJSON(w, data);
  assert.equal(back.equip.weapon?.name, '精鋼劍', '讀回來右手');
  assert.equal(back.equip.offhand?.name, '精鋼刀', '讀回來左手');
  assert.equal(back.weapons().length, 2);
  assert.match(strip(await c.cmd('remove 精鋼劍')), /把精鋼刀換到了右手/);
  assert.equal(p.equip.weapon, b);
  assert.equal(p.equip.offhand, undefined);
  assert.equal(p.weaponLabel(), '精鋼刀');
  assert.equal(w.d.skills.attackCat(p), 'blade', '出招改看刀法');
});

test('模擬玩家在整個世界走動（不只練功路線），不在清靜之地、城裡不動手、不打有名有姓的人物', async () => {
  const w = makeWorld();
  const D = w.d.sim;
  for (const s of D.sects()) {
    const region = D.region(s);
    assert.ok(region.length > D.levelRooms(s).filter((r) => r.id.includes('/train-')).length || !region.some((r) => !r.id.includes('/train-')), `${s.name} 的範圍比練功路線大`);
    assert.ok(region.every((r) => r.zone === s.zone && !r.has('safe')));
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
