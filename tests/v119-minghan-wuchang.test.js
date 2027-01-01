import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeWorld, newChar, goto, befriend } from './helpers.js';
import { strip } from '../core/text.js';
import { installXianjieWorld, XIANJIE_ROOM_COUNT, XIANJIE_GEOGRAPHY } from '../core/content/xianjie-world.js';
import { XIANJIE_ITEMS } from '../core/content/xianjie-items.js';
import {
  MINGHAN_ROOM_DEFS, MINGHAN_NPCS, MINGHAN_ITEMS, MINGHAN_ITEM_IDS, MINGHAN_EVENTS,
  WUCHANG_QUESTS, WUCHANG_TRADE, XIANJIE_WOMEN, XIANJIE_WOMAN_BY_ID, MINGHAN_ART_ID,
} from '../core/content/xianjie-minghan.js';
import { PARTNER_WOMEN, PARTNER_WOMAN_BY_ID } from '../core/daemons/partner.js';
import { PET_SPECIES } from '../core/daemons/pet.js';
import { PET_ITEMS } from '../core/content/pet-items.js';
import { LINGJIE_UNITS } from '../core/content/lingjie-forms.js';
import { LINGJIE_ORIGINS } from '../core/daemons/lingjie.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const mk = async (w, id, name, origin = '4') => {
  const c = await newChar(w, id, name, '20 20 20 20', origin);
  c.s.rateLimited = () => false;
  return c;
};
const kill = (w, p, zone, key, name, level) => w.d.lingjie.onKill(p, { protoId: `${zone}/${key}`, name, level });

test('v119 仙界冥寒仙府現世：8 新房（共 373 房）、21 新 NPC 與 10 件仙界奇物皆有來源且世界驗證乾淨', () => {
  const w = pureWorld();
  const res = installXianjieWorld(w);
  assert.equal(XIANJIE_ROOM_COUNT, 373);
  assert.equal(res.rooms, 373);
  assert.equal(w.xianjieRoomCount, 373);
  assert.equal(w.rooms.size, 1372, '靈界 315＋人界 246＋仙界 373');
  assert.deepEqual(w.validate(), []);
  const newRooms = [
    'w-xianjie-heifeng/hongyue-gongshuhong-fort', // v124 由 w-xianjie-linghuan 併入黑風海域
    'w-xianjie-heifeng/bingji-island-dange', 'w-xianjie-heifeng/shengkui-outer-isles', 'w-xianjie-heifeng/shengkui-forbidden-gate',
    'w-xianjie-minghan/minghan-abyss-upper', 'w-xianjie-minghan/minghan-abyss-bottom', // v124 由 w-xianjie-beihan 併入冥寒仙府
    'w-xianjie-heitu/heitu-mask-broker-gallery', 'w-xianjie-manhuang/minghan-outer-battlefield',
  ];
  assert.equal(newRooms.length, 8);
  for (const id of newRooms) {
    const r = w.room(id);
    assert.ok(r, `新房 ${id}`);
    assert.ok(r.name && r.desc && r.desc.length > 20);
    for (const [dir, to] of Object.entries(r.exits)) {
      assert.ok(w.rooms.has(to), `${id} 出口 ${dir}→${to}`);
      assert.ok(Object.values(w.room(to).exits).includes(id), `${id} ↔ ${to} 互逆`);
    }
  }
  // v124：舊 full id 以 roomAliases 解析至新板塊（搬遷後仍可達）
  assert.equal(w.room('w-xianjie-linghuan/hongyue-gongshuhong-fort'), w.room('w-xianjie-heifeng/hongyue-gongshuhong-fort'), '舊紅月島公輸鴻堡 id 仍可解析');
  assert.equal(w.room('w-xianjie-beihan/bingji-island-dange').zone, 'w-xianjie-heifeng', '舊冰極島丹閣已併入黑風海域');
  assert.equal(w.room('w-xianjie-beihan/shengkui-outer-isles').zone, 'w-xianjie-heifeng');
  assert.equal(w.room('w-xianjie-beihan/taiyi-seal-cave').zone, 'w-xianjie-minghan', '舊冥寒建築已併入冥寒仙府');
  // 冥寒深淵垂直 down／up
  assert.equal(w.room('w-xianjie-minghan/taiyi-seal-cave').exits.down, 'w-xianjie-minghan/minghan-abyss-upper');
  assert.equal(w.room('w-xianjie-minghan/minghan-abyss-upper').exits.down, 'w-xianjie-minghan/minghan-abyss-bottom');
  assert.equal(w.room('w-xianjie-minghan/minghan-abyss-bottom').exits.up, 'w-xianjie-minghan/minghan-abyss-upper');
  // 黑風海域：紅月島公輸鴻堡 ↔ 古修遺洞；聖傀外島 ↔ 冰極島丹閣、禁地門口，另有傳送陣回北寒駐地
  assert.equal(w.room('w-xianjie-heifeng/hongyue-gongshuhong-fort').exits.south, 'w-xianjie-heifeng/hongyue-ancient-cave');
  assert.equal(w.room('w-xianjie-heifeng/shengkui-outer-isles').exits.east, 'w-xianjie-heifeng/bingji-island-dange');
  assert.equal(w.room('w-xianjie-heifeng/shengkui-outer-isles').exits.west, 'w-xianjie-heifeng/shengkui-forbidden-gate');
  assert.ok(w.room('w-xianjie-beihan/shengkui-beihan-post').portals.some((p) => p.to === 'w-xianjie-heifeng/shengkui-outer-isles'), '北寒駐地有傳送陣往聖傀外島');
  // NPC 要角
  const wantNpcs = ['方磐', '孫克', '血寒', '雪鶯', '熱火仙尊', '景陽上人', '蕭晉寒', '歐陽奎山', '公輸鴻', '重鑾', '平遙子', '古傑化身', '太乙噬金仙', '青狐族大羅', '碧佘仙子', '蚩融', '蘇流', '公輸天'];
  const names = new Set([...w.protos.values()].filter((p) => p._v119).map((p) => p.name));
  for (const nm of wantNpcs) assert.ok(names.has(nm), `仙界要角 ${nm}`);
  assert.ok(w.protos.has('w-xianjie-heifeng/pingyaozi'), '平遙子已併入黑風海域');
  assert.equal(w.protos.get('w-xianjie-heifeng/pingyaozi').level, 2580);
  assert.equal(w.protos.get('w-xianjie-beihan/xiaojinhan').level, 3440);
  // 10 件新仙界奇物＋原 32 件維持
  assert.equal(XIANJIE_ITEMS.length, 32, '既有仙界 32 奇物不變');
  assert.equal(MINGHAN_ITEMS.length, 10);
  for (const id of MINGHAN_ITEM_IDS) {
    assert.ok(w.protos.has(id), `奇物 ${id} 已安裝`);
    assert.ok(w.d.require.itemSource(id).length > 0, `${id} 有取得來源`);
  }
  assert.ok(w.content.skills[MINGHAN_ART_ID], '《大周天星元功》已安裝仙界藝術');
  const manual = w.protos.get('xian/dazhoutian-xingyuan-gong');
  assert.equal(manual.book.skill, MINGHAN_ART_ID);
  assert.equal(w.protos.get('xian/jushu-weigu').petGearFor, 'shijin');
  assert.equal(w.protos.get('xian/jushu-weigu').petEquipSlot, 'pet_weapon');
  assert.equal(w.protos.get('xian/wuchang-mask-hou-shiyi').maskCodename, '貉十一');
  // 星元功與 9 大事件 metadata
  assert.equal(MINGHAN_EVENTS.length, 9);
  assert.deepEqual(MINGHAN_EVENTS.map((e) => e.no), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (const z of Object.keys(MINGHAN_ROOM_DEFS)) {
    const layout = XIANJIE_GEOGRAPHY[z];
    for (const spec of MINGHAN_ROOM_DEFS[z]) assert.ok(Object.keys(layout.coords).includes(spec.id), `${z}/${spec.id} 有座標`);
  }
  assert.ok(Object.keys(MINGHAN_NPCS).length >= 3);
});

test('v119 三界登入開局：人界 L1 七玄門外院（掌天瓶綠液態＋曲魂）／仙界 L2027 落魄山谷（300 仙元石＋無常盟面具）＋reset 重選三界', async () => {
  assert.equal(LINGJIE_ORIGINS.renjie.start, 'w-renjie-jingzhou/qixuan-outer-court');
  assert.equal(LINGJIE_ORIGINS.xian.start, 'w-xianjie-linghuan/luopo-valley');
  const w = pureWorld();
  // 人界開局
  const c1 = await mk(w, 'vrjstart', '人界開局', '1');
  const p1 = c1.player;
  assert.equal(p1.origin, 'fanren-renjie');
  assert.equal(p1.level, 1);
  assert.equal(p1.room().id, 'w-renjie-jingzhou/qixuan-outer-court');
  assert.equal(p1.fanren.bottle.liquid, 1, '掌天瓶綠液態');
  const slot0 = p1.fanren.slots[0];
  assert.ok(slot0 && slot0.unit === 'quhun', '神手谷即得首位跟班曲魂');
  let out = strip(await c1.cmd('lingjie'));
  assert.match(out, /人界開局/);
  // 仙界開局
  const c2 = await mk(w, 'vxstart', '仙界開局', '4');
  const p2 = c2.player;
  assert.equal(p2.origin, 'fanren-xianjie');
  assert.equal(p2.level, 2027);
  assert.equal(p2.room().id, 'w-xianjie-linghuan/luopo-valley');
  const xs = p2.fanren.xianjie;
  assert.equal(xs.plane, 'xianjie');
  assert.equal(xs.trueImmortal, true);
  assert.equal(xs.xianyuanShi, 300);
  assert.ok(xs.xianqiao >= 36 && xs.xuankong >= 360);
  const invIds = (p2.inv || []).map((it) => it.protoId);
  for (const id of ['xian/zhangtianping-unsealed', 'xian/qingzhufengyun-jian', 'xian/wuchang-mask']) assert.ok(invIds.includes(id), `仙界開局配發 ${id}`);
  assert.equal(p2.equip.weapon?.protoId, 'xian/qingzhufengyun-jian', '基礎青竹蜂雲劍已持握');
  out = strip(await c2.cmd('lingjie'));
  assert.match(out, /仙界開局/);
  // reset 重選三界：仙界角色 reset confirm renjie → 人界；再 reset confirm xian → 仙界
  await c2.cmd('reset');
  out = strip(await c2.cmd('reset confirm renjie'));
  assert.match(out, /角色已重置回初始起點/);
  assert.equal(p2.origin, 'fanren-renjie');
  assert.equal(p2.level, 1);
  assert.equal(p2.room().id, 'w-renjie-jingzhou/qixuan-outer-court');
  await c2.cmd('reset');
  out = strip(await c2.cmd('reset confirm xian'));
  assert.match(out, /角色已重置回初始起點/);
  assert.equal(p2.origin, 'fanren-xianjie');
  assert.equal(p2.level, 2027);
  assert.equal(p2.room().id, 'w-xianjie-linghuan/luopo-valley');
  assert.equal(p2.fanren.xianjie.xianyuanShi, 300);
  // 前端登入／重置卡片
  const html = fs.readFileSync(new URL('../web/fanren.html', import.meta.url), 'utf8');
  for (const k of ['data-reset-origin="renjie"', 'data-reset-origin="ascended"', 'data-reset-origin="xian"', 'value="renjie"', 'value="xian"', '仙界開局', '人界開局']) assert.ok(html.includes(k), `fanren.html 含 ${k}`);
});

test('v119 無常盟面具系統：隨時派發青／紅級任務、完成獎勵、匿名交易與雙代號切換', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vmask', '面具測試');
  const p = c.player;
  const LJ = w.d.lingjie, F = w.d.fanren, Lw = w.d.leveling, W = w.d.wuchang;
  assert.equal(WUCHANG_QUESTS.length, 6);
  assert.ok(WUCHANG_QUESTS.some((q) => q.tier === '青') && WUCHANG_QUESTS.some((q) => q.tier === '紅'));
  assert.equal(WUCHANG_TRADE.length, 6);
  let out = strip(await c.cmd('mask'));
  assert.match(out, /青級・代號【貉九】/);
  assert.match(out, /天庭警戒值/);
  assert.match(out, /仙元石：300/);
  out = strip(await c.cmd('mask quest'));
  assert.match(out, /\[紅級\] q-hongyue-island/);
  assert.match(out, /\[青級\] q-minghan-assassinate/);
  // 低階拒接
  out = strip(await c.cmd('mask accept q-hongyue-island'));
  assert.match(out, /境界不足/);
  // 仙界任意非戰鬥房派發＋擊殺完成（青級刺殺）
  Lw.setLevel(p, 2400);
  goto(w, p, 'w-xianjie-beihan/bingji-island-dange');
  out = strip(await c.cmd('mask accept q-minghan-assassinate'));
  assert.match(out, /已接取任務【冥寒大陸刺殺煉丹師】/);
  LJ.onKill(p, { protoId: 'w-xianjie-beihan/pingyaozi', name: '平遙子', level: 2580 });
  assert.equal(p.wuchang.done['q-minghan-assassinate'], true);
  assert.equal(p.wuchang.points, 30);
  assert.equal(p.fanren.xianjie.xianyuanShi, 900, '300 起始＋Event 03 300＋無常盟任務 300');
  assert.ok(LJ._hasXianItem(p, 'langxian-yunshi'));
  assert.ok(LJ._hasXianItem(p, 'langxian-yunshi'), '報酬含琅銑雲石');
  out = strip(await c.cmd('mask'));
  assert.match(out, /盟內積分：30/);
  assert.match(out, /天庭警戒值：3/);
  // 匿名交易：以仙元石購買、拍賣換仙元石；琅銑雲石亦可兌換
  out = strip(await c.cmd('mask trade'));
  assert.match(out, /langxian-yunshi/);
  assert.match(out, /jinxian-puppet-core/);
  p.fanren.xianjie.xianyuanShi = 2000;
  out = strip(await c.cmd('mask buy xian/langxian-yunshi'));
  assert.match(out, /無常盟匿名交易完成/);
  assert.equal(p.fanren.xianjie.xianyuanShi, 1200, '購買琅銑雲石花費 800 仙元石');
  out = strip(await c.cmd('mask sell xian/langxian-yunshi'));
  assert.match(out, /已於無常暗網拍賣【琅銑雲石】/);
  assert.ok(p.fanren.xianjie.xianyuanShi > 1200, '拍賣返還仙元石');
  // 以琅銑雲石兌換巨鼠尾骨
  F.grantItem(p, 'xian/langxian-yunshi', 1);
  out = strip(await c.cmd('mask buy 巨鼠尾骨'));
  assert.match(out, /琅銑雲石/);
  assert.ok(LJ._hasXianItem(p, 'jushu-weigu'));
  // 雙代號切換：尚未取得貉十一
  out = strip(await c.cmd('mask switch 貉十一'));
  assert.match(out, /尚未持有代號「貉十一」/);
  // 離開仙界不可交易
  goto(w, p, 'w-lingjie-tianyuan/tianyuan-outer-market');
  out = strip(await c.cmd('mask buy xian/langxian-yunshi'));
  assert.match(out, /僅於仙界/);
});

test('v119 冥寒仙府現世九大事件鏈：Event 01–09 條件、獎勵、金仙傀儡 deploy、大周天星元功（玄竅 720）與巨鼠尾骨', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vminghan', '冥寒仙府');
  const p = c.player;
  const LJ = w.d.lingjie, F = w.d.fanren, Lw = w.d.leveling, W = w.d.wuchang, PET = w.d.pet;
  // Event 01：紅月島圍殺公輸鴻（L2180+）
  Lw.setLevel(p, 2180);
  goto(w, p, 'w-xianjie-linghuan/hongyue-gongshuhong-fort');
  kill(w, p, 'w-xianjie-linghuan', 'gongshuhong', '公輸鴻', 2280);
  assert.equal(p.fanren.xianjie.minghan.events.e1, true);
  assert.ok(LJ._hasXianItem(p, 'gongshuhong-yibao'));
  assert.equal(p.fanren.xianjie.xianyuanShi, 300 + 200);
  // Event 02：聖傀門防禦戰・奪取「貉十一」面具
  Lw.setLevel(p, 2620);
  goto(w, p, 'w-xianjie-beihan/shengkui-outer-isles');
  kill(w, p, 'w-xianjie-beihan', 'fangpan', '方磐', 2380);
  assert.equal(p.fanren.xianjie.minghan.events.e2, true);
  assert.ok(p.wuchang.masks.some((m) => m.codename === '貉十一'));
  assert.equal(LJ._hasXianItem(p, 'wuchang-mask-hou-shiyi'), true);
  let out = strip(await c.cmd('mask switch 貉十一'));
  assert.match(out, /已切換佩戴青級面具【貉十一】/);
  // Event 03：冥寒大陸刺殺煉丹師
  Lw.setLevel(p, 2580);
  goto(w, p, 'w-xianjie-beihan/bingji-island-dange');
  kill(w, p, 'w-xianjie-beihan', 'pingyaozi', '平遙子', 2580);
  assert.equal(p.fanren.xianjie.minghan.events.e3, true);
  // Event 04：尋找島主之女陸雨晴
  Lw.setLevel(p, 2420);
  goto(w, p, 'w-xianjie-beihan/beihan-palace-outer');
  kill(w, p, 'w-xianjie-beihan', 'xuehan', '血寒', 2420);
  assert.equal(p.fanren.xianjie.minghan.events.e4, true);
  assert.ok(LJ._hasXianItem(p, 'pingyaozi-danlu'));
  // Event 05：冰極島斬平遙子・抗金仙古傑化身
  Lw.setLevel(p, 2720);
  goto(w, p, 'w-xianjie-beihan/bingji-island-dange');
  kill(w, p, 'w-xianjie-beihan', 'gujie-huashen', '古傑化身', 2720);
  assert.equal(p.fanren.xianjie.minghan.events.e5, true);
  // Event 06：合守靈島・得《大周天星元功》與金仙傀儡
  assert.equal(LJ.hasJinxianPuppet(p), false);
  out = strip(await c.cmd('deploy 1 金仙傀儡'));
  assert.match(out, /尚未取得.*Event 06/);
  Lw.setLevel(p, 2620);
  goto(w, p, 'w-xianjie-beihan/shengkui-forbidden-gate');
  kill(w, p, 'w-xianjie-beihan', 'chongluan', '重鑾', 2620);
  assert.equal(p.fanren.xianjie.minghan.events.e6, true);
  assert.equal(LJ.hasJinxianPuppet(p), true);
  assert.ok(LJ._hasXianItem(p, 'dazhoutian-xingyuan-gong'));
  assert.ok(LJ._hasXianItem(p, 'jinxian-puppet-core'));
  // 大周天星元功：玄竅 360 → 720+
  assert.equal(p.fanren.xianjie.xuankong, 360, '修成前玄竅 360');
  out = strip(await c.cmd('lingjie xianjie xingyuan'));
  assert.match(out, /玄竅上限自 360 處推升至 720\+ 處/);
  assert.equal(p.fanren.xianjie.xingyuan, true);
  assert.equal(p.fanren.xianjie.xuankong, 720, '大周天星元功推升玄竅至 720+');
  assert.ok(Number(p.skills['dazhoutian-xingyuan-gong']) >= 1);
  // 金仙傀儡 deploy（九成等級：2620 * 0.9 = 2358）
  out = strip(await c.cmd('deploy 1 金仙傀儡'));
  assert.match(out, /第 1 槽部署【金仙傀儡】（L2358）：獨立 HP \d+\/\d+/);
  // Event 07：蕭晉寒聯八大金仙圍剿百里炎
  Lw.setLevel(p, 2740);
  goto(w, p, 'w-xianjie-beihan/bailiyan-peak');
  kill(w, p, 'w-xianjie-beihan', 'ouyang-kuishan', '歐陽奎山', 2740);
  assert.equal(p.fanren.xianjie.minghan.events.e7, true);
  // Event 08：深淵底部・金童吞巨鼠・魔光煉太乙灰仙
  Lw.setLevel(p, 3260);
  goto(w, p, 'w-xianjie-beihan/minghan-abyss-bottom');
  kill(w, p, 'w-xianjie-beihan', 'taiyi-shijinxian', '太乙噬金仙', 3260);
  assert.equal(p.fanren.xianjie.minghan.events.e8, true);
  assert.equal(p.fanren.xianjie.minghan.moguangTaiyi, true);
  assert.ok(LJ._hasXianItem(p, 'jushu-weigu'));
  assert.ok(LJ._hasXianItem(p, 'taiyi-gray-remains'));
  // 巨鼠尾骨：裝備於金童（噬金蟲王）pet_weapon 槽位
  PET.ensure(p);
  const shijin = p.pets[PET_SPECIES.shijin.id];
  assert.ok(shijin, '金童（噬金蟲王）已收服');
  out = strip(await c.cmd('pet equip 金童 巨鼠尾骨'));
  assert.match(out, /須先將噬金蟲王化形為金童/, '未化形前不可裝備仙界化形裝備');
  shijin.stage = 'xianjie'; shijin.name = PET_SPECIES.shijin.evolvedName;
  out = strip(await c.cmd('pet equip 金童 巨鼠尾骨'));
  assert.match(out, /已為【金童】穿戴「巨鼠尾骨」/);
  assert.equal(shijin.slots.pet_weapon.protoId, 'xian/jushu-weigu');
  assert.equal(shijin.slots.pet_weapon.stats.pierce, 0.3);
  assert.equal(PET_ITEMS.length, 59, '靈寵裝備含紫紋蠍與小白共 59 件');
  // Event 09：助狐三與碧佘仙子力戰天庭三強
  Lw.setLevel(p, 3180);
  goto(w, p, 'w-xianjie-manhuang/minghan-outer-battlefield');
  for (const [key, name, lv] of [['chilong', '蚩融', 3180], ['suliu', '蘇流', 3080], ['gongshutian', '公輸天', 3100]]) {
    kill(w, p, 'w-xianjie-manhuang', key, name, lv);
  }
  assert.equal(p.fanren.xianjie.minghan.events.e9, true);
  assert.ok(LJ._hasXianItem(p, 'tianting-space-coord'));
  // 9/9 完成
  out = strip(await c.cmd('lingjie xianjie minghan'));
  assert.match(out, /Event 9\/9 完成/);
  assert.match(out, /可 deploy 金仙傀儡/);
  assert.match(out, /已煉化太乙灰仙遺骸/);
  assert.match(out, /Event 01【紅月島圍殺公輸鴻】.*✔|✔ Event 01/);
});

test('v119 仙界雙修女角：甘九真（蛟三）與陸雨晴（皆非掌門）事件解鎖、流派技能樹與反哺', async () => {
  assert.equal(XIANJIE_WOMEN.length, 4, 'v119 甘九真／陸雨晴＋v120 妙法仙尊／赤夢');
  assert.equal(PARTNER_WOMEN.length, 45, '四位改為師友、曲鱗移出並新增寶花始祖後的可結侶女修');
  for (const id of ['ganjiuzhen', 'luyuqing']) {
    const wm = XIANJIE_WOMAN_BY_ID[id];
    assert.ok(wm && PARTNER_WOMAN_BY_ID[id]);
    assert.ok(!/掌門/.test(wm.title), `${id} 非掌門`);
    assert.ok(wm.skill && wm.skillTree.length >= 2, `${id} 技能樹`);
    assert.ok(wm.requireFlag === 'e1' || wm.requireFlag === 'e4');
  }
  const w = pureWorld();
  const c = await mk(w, 'vxpartner', '仙界雙修');
  const p = c.player;
  const LJ = w.d.lingjie, F = w.d.fanren, Lw = w.d.leveling, PF = w.d.partner;
  Lw.setLevel(p, 987);
  F.grantItem(p, 'renjie/dianfeng-peiyuan-gong-yujian', 1);
  let out = strip(await c.cmd('partner learn'));
  assert.match(out, /已修成《顛鳳培元功》/);
  Lw.setLevel(p, 3000);
  goto(w, p, 'w-xianjie-heitu/jiaosan-secret-room');
  out = (await befriend(w, c, '甘九真'));
  assert.match(out, /劇情未達.*E1/);
  out = (await befriend(w, c, '陸雨晴'));
  assert.match(out, /劇情未達.*E4/);
  // 完成 Event 01 → 解鎖甘九真
  Lw.setLevel(p, 3920);
  goto(w, p, 'w-xianjie-linghuan/hongyue-gongshuhong-fort');
  kill(w, p, 'w-xianjie-linghuan', 'gongshuhong', '公輸鴻', 2280);
  goto(w, p, 'w-xianjie-heitu/jiaosan-secret-room');
  out = (await befriend(w, c, '甘九真'));
  assert.match(out, /已與【甘九真】.*非掌門.*流派【輪迴殿聖女】.*雙修結侶/);
  assert.equal(p.partner.roster['xj-ganjiuzhen'].mul, 1.4);
  let b = PF.bonus(p);
  assert.equal(b.tier, 5);
  assert.equal(b.activeRawPct, 49, '35% × 1.40（輪迴血月共鳴）');
  assert.equal(b.activePct, 45, 'S-01 隨行上限');
  out = strip(await c.cmd('partner style 甘九真'));
  assert.match(out, /流派：輪迴殿聖女/);
  assert.match(out, /輪迴血月斬/);
  // 完成 Event 04 → 解鎖陸雨晴
  Lw.setLevel(p, 2520);
  goto(w, p, 'w-xianjie-beihan/beihan-palace-outer');
  kill(w, p, 'w-xianjie-beihan', 'xuehan', '血寒', 2420);
  out = (await befriend(w, c, '陸雨晴'));
  assert.match(out, /已與【陸雨晴】.*雙修結侶/);
  assert.equal(p.partner.roster['xj-luyuqing'].mul, 1.3);
  out = strip(await c.cmd('partner style 陸雨晴'));
  assert.match(out, /冥寒冰蓮陣/);
  out = strip(await c.cmd('partner status'));
  assert.match(out, /仙界雙修池（8 位/);
  assert.match(out, /甘九真/);
  assert.match(out, /陸雨晴/);
  // 甘九真後備被動：天庭警戒值累積 -40%（未來 economy 以 partnerDiscount 呈現）
  assert.equal(w.d.wuchang.partnerDiscount(p), 0.4);
  // 金仙傀儡單位存在於 deploy 譜系
  assert.equal(LINGJIE_UNITS.find((u) => u.id === 'jinxian-puppet')?.minLevel, 2540);
});
