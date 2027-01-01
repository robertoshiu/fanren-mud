import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto, befriend } from './helpers.js';
import { strip } from '../core/text.js';
import { installXianjieWorld, XIANJIE_ROOM_COUNT, XIANJIE_GEOGRAPHY } from '../core/content/xianjie-world.js';
import { XIANJIE_ROOM_TOTAL } from '../core/content/xianjie-sects.js';
import { XIANJIE_ITEMS } from '../core/content/xianjie-items.js';
import { MINGHAN_ITEMS } from '../core/content/xianjie-minghan.js';
import {
  STORY_ROOM_DEFS, STORY_NPCS, STORY_ROOM_SPAWNS, STORY_ITEMS, STORY_ITEM_IDS,
  STORY_EVENTS, STORY_GROUPS,
} from '../core/content/xianjie-stories.js';
import { XIANJIE_WOMEN, XIANJIE_WOMAN_BY_ID } from '../core/content/xianjie-minghan.js';
import { PARTNER_WOMEN, PARTNER_WOMAN_BY_ID } from '../core/daemons/partner.js';
import { PET_SPECIES } from '../core/daemons/pet.js';
import { PET_ITEMS } from '../core/content/pet-items.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const mk = async (w, id, name, origin = '4') => {
  const c = await newChar(w, id, name, '20 20 20 20', origin);
  c.s.rateLimited = () => false;
  return c;
};
const kill = (w, p, zone, key, name, level) => w.d.lingjie.onKill(p, { protoId: `${zone}/${key}`, name, level });

const NEW_ROOMS = [
  'w-xianjie-huijie/xiuluo-outer-gate', 'w-xianjie-huijie/xuedi-market', 'w-xianjie-huijie/huajing-illusion-tower',
  'w-xianjie-huijie/xiuluo-arena', 'w-xianjie-huijie/shengyu-secret-courtyard', 'w-xianjie-huijie/xiuluo-space-rift-altar',
  'w-xianjie-taisui/taisui-bronze-gate', 'w-xianjie-taisui/wankui-corridor', 'w-xianjie-taisui/baigu-xuandian',
  'w-xianjie-taisui/youmu-garden', 'w-xianjie-taisui/shijin-moku', 'w-xianjie-taisui/taisui-core-vault',
  'w-xianjie-jinyuan/jinyuan-palace-ruins',
];

test('v120 仙界三大劇情新房：修羅城 6＋太歲仙府 6＋金源仙宮廢墟 1（共 373 房）、15 新 NPC、5 奇物、世界驗證乾淨', () => {
  const w = pureWorld();
  const res = installXianjieWorld(w);
  assert.equal(XIANJIE_ROOM_COUNT, 373);
  assert.equal(XIANJIE_ROOM_TOTAL, 373);
  assert.equal(res.rooms, 373);
  assert.equal(w.xianjieRoomCount, 373);
  assert.equal(w.rooms.size, 1372, '靈界＋人界＋仙界＝1372 房');
  assert.deepEqual(w.validate(), []);
  assert.equal(Object.keys(STORY_ROOM_DEFS).length, 3);
  assert.equal(STORY_ROOM_DEFS['w-xianjie-huijie'].length, 6);
  assert.equal(STORY_ROOM_DEFS['w-xianjie-taisui'].length, 6);
  assert.equal(STORY_ROOM_DEFS['w-xianjie-jinyuan'].length, 1);
  assert.equal(NEW_ROOMS.length, 13);
  for (const id of NEW_ROOMS) {
    const r = w.room(id);
    assert.ok(r, `新房 ${id}`);
    assert.ok(r.name && r.desc && r.desc.length > 20);
    assert.ok(Object.values(XIANJIE_GEOGRAPHY[r.zone]).length > 0);
    assert.ok(Object.keys(XIANJIE_GEOGRAPHY[r.zone].coords).includes(id.split('/')[1]), `${id} 有地理座標`);
    assert.ok(Object.keys(r.exits).length >= 1, `${id} 有出口`);
    for (const [dir, to] of Object.entries(r.exits)) {
      assert.ok(w.rooms.has(to), `${id} 出口 ${dir}→${to}`);
      assert.ok(Object.values(w.room(to).exits).includes(id), `${id} ↔ ${to} 互逆`);
    }
  }
  // 板塊串接：灰界陰陽裂隙 → 修羅城六房 → ；太歲外碑林 → 太歲仙府垂直六層；菩薩宴大殿 → 金源仙宮廢墟
  assert.equal(w.room('w-xianjie-huijie/huijie-yinyang-rift').exits.south, 'w-xianjie-huijie/xiuluo-outer-gate');
  assert.equal(w.room('w-xianjie-huijie/xiuluo-outer-gate').exits.east, 'w-xianjie-huijie/xuedi-market');
  assert.equal(w.room('w-xianjie-huijie/xuedi-market').exits.east, 'w-xianjie-huijie/huajing-illusion-tower');
  assert.equal(w.room('w-xianjie-huijie/huajing-illusion-tower').exits.east, 'w-xianjie-huijie/xiuluo-arena');
  assert.equal(w.room('w-xianjie-huijie/xiuluo-arena').exits.east, 'w-xianjie-huijie/shengyu-secret-courtyard');
  assert.equal(w.room('w-xianjie-huijie/shengyu-secret-courtyard').exits.east, 'w-xianjie-huijie/xiuluo-space-rift-altar');
  assert.equal(w.room('w-xianjie-taisui/taisui-worm-nest').exits.east, 'w-xianjie-taisui/taisui-bronze-gate');
  assert.equal(w.room('w-xianjie-taisui/taisui-bronze-gate').exits.west, 'w-xianjie-taisui/taisui-worm-nest');
  assert.equal(w.room('w-xianjie-taisui/taisui-bronze-gate').exits.down, 'w-xianjie-taisui/wankui-corridor');
  assert.equal(w.room('w-xianjie-taisui/wankui-corridor').exits.down, 'w-xianjie-taisui/baigu-xuandian');
  assert.equal(w.room('w-xianjie-taisui/baigu-xuandian').exits.down, 'w-xianjie-taisui/youmu-garden');
  assert.equal(w.room('w-xianjie-taisui/youmu-garden').exits.down, 'w-xianjie-taisui/shijin-moku');
  assert.equal(w.room('w-xianjie-taisui/shijin-moku').exits.down, 'w-xianjie-taisui/taisui-core-vault');
  assert.equal(w.room('w-xianjie-taisui/taisui-core-vault').exits.up, 'w-xianjie-taisui/shijin-moku');
  assert.equal(w.room('w-xianjie-jinyuan/jinyuan-market-west').exits.north, 'w-xianjie-jinyuan/jinyuan-palace-ruins');
  assert.equal(w.room('w-xianjie-jinyuan/jinyuan-palace-ruins').exits.south, 'w-xianjie-jinyuan/jinyuan-market-west');
  // 15 位 v120 新 NPC（含妙法仙尊、赤夢）與要角境界
  const storyNpcNames = [...w.protos.values()].filter((p) => p._v120).map((p) => p.name);
  assert.equal(storyNpcNames.length, 15);
  const levels = {
    'w-xianjie-huijie/fengqingshui': 4460, 'w-xianjie-huijie/yinchengquan-daozu': 4440, 'w-xianjie-huijie/huajing': 3240,
    'w-xianjie-huijie/xuedihou': 3120, 'w-xianjie-huijie/shijingyan': 3540, 'w-xianjie-moyu/mozhu': 4510,
    'w-xianjie-taisui/zhaogu-zhenren': 3560, 'w-xianjie-taisui/yingu': 3880, 'w-xianjie-taisui/guimu': 3680,
    'w-xianjie-taisui/yinxu': 3420, 'w-xianjie-taisui/qulin': 3450, 'w-xianjie-taisui/leiyuce': 3600,
    'w-xianjie-taisui/liqima': 3280, 'w-xianjie-zhongtu/miaofa-xianzun': 3880, 'w-xianjie-jinyuan/chimeng': 3120,
  };
  for (const [id, lv] of Object.entries(levels)) {
    assert.ok(w.protos.has(id), `NPC ${id}`);
    assert.equal(w.protos.get(id).level, lv, `${id} 等級`);
  }
  assert.equal(w.protos.get('w-xianjie-taisui/liqima').name, '利奇馬', 'NPC 利奇馬忠於原著');
  assert.ok(w.protos.has('w-xianjie-huijie/guohuang'), '骨皇（既有灰界要角）存在');
  // 既有仙界 32 奇物、冥寒 10 件與靈寵裝備 39 件不被覆寫；v120 新增 5 件皆有來源
  assert.equal(XIANJIE_ITEMS.length, 32);
  assert.equal(MINGHAN_ITEMS.length, 10);
  assert.equal(STORY_ITEMS.length, 5);
  assert.equal(PET_ITEMS.length, 59);
  for (const id of STORY_ITEM_IDS) {
    assert.ok(w.protos.has(id), `奇物 ${id}`);
    assert.ok(w.d.require.itemSource(id).length > 0, `${id} 有來源`);
  }
  assert.equal(w.protos.get('xian/taisui-xuanming-jia').armor.slot, 'body');
  assert.equal(w.protos.get('xian/taisui-xuanming-jia').armor.ac, 52);
  assert.equal(w.protos.get('xian/jinyuan-can-jian').weapon.damage, 780);
  assert.equal(w.protos.get('xian/xiankui-tongyu-hexin').puppetCore, 'xiankui-tongyu');
  // 生怪表：修羅城／太歲府新房 NPC 配置
  assert.ok(w.room('w-xianjie-huijie/xiuluo-space-rift-altar').spawns.some((s) => /fengqingshui|yinchengquan/.test(s.id || s.npc || '')));
  assert.ok(STORY_ROOM_SPAWNS['baigu-xuandian'].includes('zhaogu-zhenren'));
  // 劇情事件 13 件（修羅城 4／金源 5／太歲府 4）
  assert.equal(STORY_EVENTS.length, 13);
  assert.equal(STORY_EVENTS.filter((e) => e.group === 'xiuluo').length, 4);
  assert.equal(STORY_EVENTS.filter((e) => e.group === 'jinyuan').length, 5);
  assert.equal(STORY_EVENTS.filter((e) => e.group === 'taisui').length, 4);
  assert.equal(Object.keys(STORY_GROUPS).length, 3);
});

test('v120 修羅城大戰四階段：潛入→破花鏡血滴侯奪密鑰→五回合雙道祖絕境生存→魔主跨界傳送魔域聖域', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vxiuluo', '修羅城主');
  const p = c.player;
  const LJ = w.d.lingjie, Lw = w.d.leveling, XS = w.d.xianstory;
  const xy0 = p.fanren.xianjie.xianyuanShi;
  // x1 潛入修羅城（L3150+，外城門）：須先向石穿空打聽修羅城
  Lw.setLevel(p, 3150);
  goto(w, p, 'w-xianjie-huijie/xiuluo-outer-gate');
  let out = strip(await c.cmd('lingjie xianjie story event x1'));
  assert.match(out, /未達成/);
  XS.onAsk(p, { protoId: 'w-xianjie-huijie/shijingyan', id: 'w-xianjie-huijie/shijingyan' }, '修羅城');
  assert.equal(p.fanren.xianjie.story.events.x1, true);
  assert.equal(p.fanren.xianjie.xianyuanShi, xy0 + 150);
  // x2 破花鏡幻樓與血滴侯（L3240+，修羅鬥場）
  out = strip(await c.cmd('lingjie xianjie story event x2'));
  assert.match(out, /未達成/);
  Lw.setLevel(p, 3240);
  goto(w, p, 'w-xianjie-huijie/xiuluo-arena');
  kill(w, p, 'w-xianjie-huijie', 'huajing', '花鏡', 3240);
  assert.equal(p.fanren.xianjie.story.events.x2, undefined);
  kill(w, p, 'w-xianjie-huijie', 'xuedihou', '血滴侯', 3120);
  assert.equal(p.fanren.xianjie.story.events.x2, true);
  assert.ok(LJ._hasXianItem(p, 'xiuluo-space-key'));
  // x3 雙道祖殺到：5 回合絕境生存戰（L3550+，修羅空間裂隙台）
  Lw.setLevel(p, 3550);
  goto(w, p, 'w-xianjie-huijie/xiuluo-space-rift-altar');
  out = strip(await c.cmd('lingjie xianjie story event x3'));
  assert.match(out, /未達成.*5 回合/);
  out = strip(await c.cmd('lingjie xianjie story survive 2'));
  assert.match(out, /第 1\/5 回合/);
  assert.match(out, /第 2\/5 回合/);
  assert.equal(p.fanren.xianjie.story.xiuluo.rounds, 2);
  out = strip(await c.cmd('lingjie xianjie story survive 3'));
  assert.match(out, /第 5\/5 回合/);
  assert.match(out, /魔主魔皇虛影/);
  assert.equal(p.fanren.xianjie.story.events.x3, true);
  assert.equal(p.fanren.xianjie.story.xiuluo.survived, true);
  // x4 魔主出手：跨界傳送魔界聖域（Zone 5 魔域）
  assert.equal(p.fanren.xianjie.story.events.x4, true);
  assert.equal(p.fanren.xianjie.story.xiuluo.teleported, true);
  assert.equal(p.room().id, 'w-xianjie-moyu/holy-obsidian-city', '魔主傳送玩家至魔域聖域');
  assert.equal(p.fanren.xianjie.xianyuanShi, xy0 + 150 + 260 + 400 + 300);
  out = strip(await c.cmd('lingjie xianjie story'));
  assert.match(out, /仙界篇三大劇情高潮/);
  assert.match(out, /修羅城.*4\/4/);
  assert.match(out, /✔ 修羅城 4/);
  out = strip(await c.cmd('lingjie xianjie story survive'));
  assert.match(out, /須於/);
});

test('v120 金源仙宮滅門五事件：菩薩宴→九元觀突襲→護送赤夢→廢墟場景切換＋赤夢／妙法仙尊雙修解鎖', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vjinyuan', '金源遺孤');
  const p = c.player;
  const LJ = w.d.lingjie, Lw = w.d.leveling, F = w.d.fanren, PF = w.d.partner, XS = w.d.xianstory;
  assert.equal(w.room('w-xianjie-jinyuan/pusayan-banquet-hall').name, '菩薩宴大殿');
  assert.equal(p.fanren.xianjie.story.jinyuan.state, 'intact');
  assert.equal(XS.jinyuanState(p), 'intact');
  Lw.setLevel(p, 987);
  F.grantItem(p, 'renjie/dianfeng-peiyuan-gong-yujian', 1);
  let out = strip(await c.cmd('partner learn'));
  assert.match(out, /已修成《顛鳳培元功》/);
  Lw.setLevel(p, 3120);
  // 未完成 j3 前，赤夢與妙法皆被劇情鎖
  out = (await befriend(w, c, '赤夢'));
  assert.match(out, /劇情未達.*J3/);
  out = (await befriend(w, c, '妙法仙尊'));
  assert.match(out, /劇情未達.*J5/);
  // j1 菩薩宴暗湧
  Lw.setLevel(p, 2780);
  goto(w, p, 'w-xianjie-jinyuan/pusayan-banquet-hall');
  out = strip(await c.cmd('lingjie xianjie story event j1'));
  assert.match(out, /未達成/);
  XS.onAsk(p, { protoId: 'w-xianjie-jinyuan/v126-pusayan-banquet-hall', id: 'w-xianjie-jinyuan/v126-pusayan-banquet-hall' }, '菩薩宴');
  assert.equal(p.fanren.xianjie.story.events.j1, true);
  // j2 九元觀與天庭突襲
  goto(w, p, 'w-xianjie-jinyuan/jinyuan-south-gate');
  out = strip(await c.cmd('lingjie xianjie story event j2'));
  assert.match(out, /未達成/);
  kill(w, p, 'w-xianjie-jinyuan', 'jiuyuan-raid-vanguard', '九元觀先鋒統領', 2780);
  assert.equal(p.fanren.xianjie.story.events.j2, true);
  // j3 東方白斷後・護送赤夢突圍（解鎖赤夢 requireFlag j3）
  goto(w, p, 'w-xianjie-jinyuan/jinyuan-mountain-road');
  out = strip(await c.cmd('lingjie xianjie story event j3'));
  assert.match(out, /未達成/);
  XS.onAsk(p, { protoId: 'w-xianjie-jinyuan/chimeng', id: 'w-xianjie-jinyuan/chimeng' }, '突圍');
  kill(w, p, 'w-xianjie-jinyuan', 'jiuyuan-intercept-elder', '九元觀截殺長老', 2820);
  assert.equal(p.fanren.xianjie.story.events.j3, true);
  assert.equal(p.fanren.xianjie.story.jinyuan.chimeng, true);
  assert.equal(PF._flagUnlocked(p, 'j3'), true);
  // j4 滅門餘波：金源仙宮廢墟（場景切換 intact→ruins）＋遺留仙劍
  assert.equal(LJ._hasXianItem(p, 'jinyuan-can-jian'), false);
  goto(w, p, 'w-xianjie-jinyuan/jinyuan-palace-ruins');
  out = strip(await c.cmd('lingjie xianjie story event j4'));
  assert.match(out, /未達成/);
  XS.onAsk(p, { protoId: 'w-xianjie-jinyuan/chimeng', id: 'w-xianjie-jinyuan/chimeng' }, '復仇');
  assert.equal(p.fanren.xianjie.story.events.j4, true);
  assert.equal(p.fanren.xianjie.story.jinyuan.state, 'ruins');
  assert.equal(XS.jinyuanState(p), 'ruins');
  assert.equal(w.room('w-xianjie-jinyuan/pusayan-banquet-hall').name, '菩薩宴大殿（廢墟）');
  assert.match(w.room('w-xianjie-jinyuan/pusayan-banquet-hall').desc, /廢墟/);
  assert.equal(w.room('w-xianjie-jinyuan/jinyuan-south-gate').name, '金源仙宮南門（廢墟）');
  assert.ok(LJ._hasXianItem(p, 'jinyuan-can-jian'));
  out = strip(await c.cmd('lingjie xianjie story jinyuan'));
  assert.match(out, /金源仙宮廢墟（jinyuan_ruins）/);
  // 赤夢雙修（requireFlag j3 已滿足；須至赤夢秘殿或 L3120）
  Lw.setLevel(p, 3120);
  goto(w, p, 'w-xianjie-jinyuan/chimeng-secret-hall');
  out = (await befriend(w, c, '赤夢'));
  assert.match(out, /已與【赤夢】.*非掌門.*流派【金源仙宮聖女】.*雙修結侶/);
  assert.equal(p.partner.roster['xj-chimeng'].mul, 1.3);
  assert.equal(p.partner.roster['xj-chimeng'].pool, 'xianjie');
  let b = PF.bonus(p);
  assert.equal(b.tier, 5);
  assert.equal(b.activeRawPct, 45.5, '35% × 1.30 赤夢分光劍共鳴');
  assert.equal(b.activePct, 45, 'S-01 隨行上限');
  out = strip(await c.cmd('partner style 赤夢'));
  assert.match(out, /流派：金源仙宮聖女/);
  assert.match(out, /赤夢分光劍/);
  // j5 中土九元觀化解對立・妙法仙尊（L3300+，妙法靜室）
  Lw.setLevel(p, 3880);
  goto(w, p, 'w-xianjie-zhongtu/miaofa-quiet-room');
  out = strip(await c.cmd('lingjie xianjie story event j5'));
  assert.match(out, /未達成/);
  XS.onAsk(p, { protoId: 'w-xianjie-zhongtu/miaofa-xianzun', id: 'w-xianjie-zhongtu/miaofa-xianzun' }, '化解');
  assert.equal(p.fanren.xianjie.story.events.j5, true);
  assert.equal(p.fanren.xianjie.story.jinyuan.miaofa, true);
  out = (await befriend(w, c, '妙法仙尊'));
  assert.match(out, /已與【妙法仙尊】.*非掌門.*流派【九元觀客卿】.*雙修結侶/);
  assert.equal(p.partner.roster['xj-miaofa-xianzun'].mul, 1.4);
  b = PF.bonus(p);
  assert.equal(b.activeRawPct, 94.5, '45.5＋49（35%×1.40 妙法萬象陣共鳴）');
  assert.equal(b.activePct, 45, 'S-01 隨行上限');
  out = strip(await c.cmd('partner style 妙法仙尊'));
  assert.match(out, /流派：九元觀客卿/);
  assert.match(out, /妙法萬象陣/);
  out = strip(await c.cmd('partner styles'));
  assert.match(out, /仙界雙修池・8 位/);
  assert.match(out, /妙法萬象陣/);
  assert.match(out, /分光三疊斬/);
  out = strip(await c.cmd('partner status'));
  assert.match(out, /仙界雙修池（8 位/);
  assert.match(out, /赤夢/);
  assert.match(out, /妙法仙尊/);
  // 資料層：仙界雙修池 4 位、合計 27 位；requireFlag 對應
  assert.equal(XIANJIE_WOMEN.length, 4);
  assert.equal(PARTNER_WOMEN.length, 45, '四位改為師友、曲鱗移出並新增寶花始祖後的可結侶女修');
  assert.equal(XIANJIE_WOMAN_BY_ID['miaofa-xianzun'].requireFlag, 'j5');
  assert.equal(XIANJIE_WOMAN_BY_ID.chimeng.requireFlag, 'j3');
  assert.ok(PARTNER_WOMAN_BY_ID['miaofa-xianzun'] && PARTNER_WOMAN_BY_ID.chimeng);
});

test('v120 太歲仙府：照骨真人→鬼木×陰栝×陰墟（精炎童子 1.5x 火克木）→金童噬曲鱗晉階大羅級噬金仙→太歲寶庫', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vtaisui', '太歲尋寶');
  const p = c.player;
  const LJ = w.d.lingjie, Lw = w.d.leveling, PET = w.d.pet, XS = w.d.xianstory;
  const xy0 = p.fanren.xianjie.xianyuanShi;
  Lw.setLevel(p, 3560);
  PET.ensure(p);
  const jingyan = p.pets[PET_SPECIES.jingyan.id];
  const shijin = p.pets[PET_SPECIES.shijin.id];
  assert.ok(jingyan && shijin, '精炎火鳥與噬金蟲王已收服');
  // 靈寵戰術克制：精炎童子（仙界化形）對鬼木 1.5x 火系真傷
  p.petActive = PET_SPECIES.jingyan.id;
  assert.equal(PET.counterMultiplier(p, { name: '鬼木' }, 'spells'), 1);
  jingyan.stage = 'xianjie'; jingyan.name = PET_SPECIES.jingyan.evolvedName;
  assert.equal(PET.counterMultiplier(p, { name: '鬼木' }, 'spells'), 1.5);
  assert.equal(XS.petCounterMultiplier(p, { name: '鬼木' }, 'spells'), 1.5);
  assert.equal(PET.outgoingMultiplier(p, { name: '鬼木' }, 'spells'), 1.5);
  assert.equal(PET.counterMultiplier(p, { name: '陰栝' }, 'spells'), 1);
  // t1 白骨玄殿・照骨真人
  Lw.setLevel(p, 2950);
  goto(w, p, 'w-xianjie-taisui/baigu-xuandian');
  let out = strip(await c.cmd('lingjie xianjie story event t1'));
  assert.match(out, /未達成.*照骨真人/);
  kill(w, p, 'w-xianjie-taisui', 'zhaogu-zhenren', '照骨真人', 3560);
  assert.equal(p.fanren.xianjie.story.events.t1, true);
  assert.ok(LJ._hasXianItem(p, 'zhaogu-mojing-suipian'));
  // t2 幽木禁園・鬼木×陰栝×陰墟（L3420+，三強聯手）
  Lw.setLevel(p, 3420);
  goto(w, p, 'w-xianjie-taisui/youmu-garden');
  kill(w, p, 'w-xianjie-taisui', 'guimu', '鬼木', 3680);
  kill(w, p, 'w-xianjie-taisui', 'yingu', '陰栝', 3880);
  assert.equal(p.fanren.xianjie.story.events.t2, undefined);
  kill(w, p, 'w-xianjie-taisui', 'yinxu', '陰墟', 3420);
  assert.equal(p.fanren.xianjie.story.events.t2, true);
  // t3 噬金魔窟・金童吞噬曲鱗本源（L3450+；需金童已化形）
  Lw.setLevel(p, 3450);
  goto(w, p, 'w-xianjie-taisui/shijin-moku');
  kill(w, p, 'w-xianjie-taisui', 'qulin', '曲鱗', 3450);
  assert.equal(p.fanren.xianjie.story.events.t3, undefined, '金童未化形前不可完成 t3');
  out = strip(await c.cmd('lingjie xianjie story event t3'));
  assert.match(out, /未達成.*化形/);
  shijin.stage = 'xianjie'; shijin.name = PET_SPECIES.shijin.evolvedName;
  out = strip(await c.cmd('lingjie xianjie story event t3'));
  assert.match(out, /太歲仙府 3 完成/);
  assert.equal(p.fanren.xianjie.story.events.t3, true);
  assert.equal(p.fanren.xianjie.story.taisui.jintongDaluo, true);
  assert.equal(shijin.daluo, true);
  assert.ok(shijin.skills.includes('吞天噬法'));
  assert.equal(PET.isDaluoShijin(p), true);
  assert.equal(PET.grantDaluoShijin(p).daluo, true, '重複呼叫不重複加乘');
  out = strip(await c.cmd('pet status 噬金蟲王'));
  assert.match(out, /大羅級噬金仙/);
  // t4 太歲核心寶庫：太歲玄冥甲＋仙傀統御核心
  goto(w, p, 'w-xianjie-taisui/taisui-core-vault');
  out = strip(await c.cmd('lingjie xianjie story event t4'));
  assert.match(out, /未達成/);
  kill(w, p, 'w-xianjie-taisui', 'taisui-vault-golem', '太歲護庫仙傀', 3460);
  assert.equal(p.fanren.xianjie.story.events.t4, true);
  assert.equal(p.fanren.xianjie.story.taisui.vaultOpened, true);
  assert.ok(LJ._hasXianItem(p, 'taisui-xuanming-jia'));
  assert.ok(LJ._hasXianItem(p, 'xiankui-tongyu-hexin'));
  assert.equal(p.fanren.xianjie.xianyuanShi, xy0 + 260 + 400 + 500 + 450);
  out = strip(await c.cmd('lingjie xianjie story'));
  assert.match(out, /太歲仙府.*金童大羅級噬金仙 ✔/);
  assert.match(out, /太歲寶庫 ✔/);
  assert.match(out, /✔ 太歲仙府 4/);
  out = strip(await c.cmd('lingjie xianjie'));
  assert.match(out, /仙界 16 大板塊 568 房/);
  assert.match(out, /仙界三大劇情：修羅城 0\/4｜金源仙宮 0\/5（jinyuan_intact）｜太歲仙府 4\/4/);
});
