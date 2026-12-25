// v132 UAT-01～UAT-34 驗收測試：
// 涵蓋法寶／雙修／傀儡三大面板、傀儡與雙修房間實體化＋穿裝＋修復＋同步成長、
// 師門／傳送房零主動怪、三界淬體聖地分流、裝備 req.realm 全域不變量、曲魂主動提示與三界純淨導引。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { realmIndexOfLevel } from '../core/realms.js';
import { isForbiddenAggroRoom } from '../core/content/sanjie-uat.js';
import { TEMPER_SITES } from '../core/daemons/body.js';
import { RENJIE_WOMEN } from '../core/content/renjie-sects.js';
import { LINGJIE_WOMEN } from '../core/content/lingjie-abyss.js';
import { XIANJIE_WOMEN } from '../core/content/xianjie-minghan.js';
import { makeWorld as makeTestWorld, newChar, goto, befriend } from './helpers.js';

function makeWorld() {
  return makeTestWorld({ pureLingjie: true, seed: 132 });
}

async function spawnChar(w, id, name, origin = '1', roomId = null, level = 1) {
  const c = await newChar(w, id, name, '20 20 20 20', origin);
  const p = c.player;
  assert.ok(p, `角色 ${id} 應成功登入`);
  if (level > 1) w.d.leveling.setLevel(p, level);
  if (roomId) goto(w, p, roomId);
  c.clear();
  return { c, p };
}

test('UAT-01～UAT-05 右側選單三大面板（法寶／雙修／傀儡）資料、操作同步與存檔重載', async () => {
  const html = await fs.readFile(new URL('../web/fanren.html', import.meta.url), 'utf8');
  const client = await fs.readFile(new URL('../web/client.js', import.meta.url), 'utf8');
  for (const [tab, label] of [['fabao', '法寶/煉器'], ['partner', '雙修'], ['puppet', '靈寵/化身']]) {
    assert.ok(html.includes(`id="tab-${tab}"`) && html.includes(`>${label}</button>`), `fanren.html 含 ${label} 分頁`);
    assert.ok(html.includes(`id="tp-${tab}"`), `fanren.html 含 ${label} 面板`);
    assert.ok(client.includes(`'${tab}'`), `client.js 支援 ${tab} 分頁`);
  }
  assert.ok(html.includes('id="companion-btns"'), 'fanren.html 含隨行夥伴互動區');

  const w = makeWorld();
  const { c, p } = await spawnChar(w, 'uata', '測試一', '1', 'w-renjie-jingzhou/qixuan-outer-court', 900);

  // UAT-02 法寶面板與指令同步
  w.clone('renjie/xutian-ding')?.moveTo(p);
  await c.cmd('fabao equip 虛天鼎');
  await c.cmd('fabao auto on');
  await c.cmd('fabao temper');
  const fp = w.d.ui.fabao(p);
  assert.equal(fp.used, 1);
  assert.equal(fp.auto, true);
  assert.equal(fp.natal.temper, 1);
  assert.ok(fp.guide.includes('青竹蜂雲劍'));
  await c.cmd('fabao unequip 虛天鼎');
  assert.equal(w.d.ui.fabao(p).used, 0);

  // UAT-03 雙修面板涵蓋三界女修名冊
  w.clone('renjie/dianfeng-peiyuan-gong-yujian')?.moveTo(p);
  await c.cmd('partner learn');
  await befriend(w, c, 'mupeiling');
  await befriend(w, c, 'nangong-wan');
  const pp = w.d.ui.partner(p);
  assert.equal(pp.learned, true);
  assert.equal(pp.active.length, 2);
  assert.ok(pp.pool.some((x) => x.pool === 'renjie'), '雙修名冊含人界女修');
  assert.ok(pp.pool.some((x) => x.pool === 'lingjie'), '雙修名冊含靈界女修');
  assert.ok(pp.pool.some((x) => x.pool === 'xianjie'), '雙修名冊含仙界女修');
  assert.ok(w.d.partner.statusText(p).includes('慕沛靈') && w.d.partner.stylesText().includes('人界雙修池'), '文字狀態與流派補齊人界女修');

  // UAT-04 傀儡面板部署／模式／收回
  await c.cmd('deploy 1 曲魂');
  await c.cmd('deploy 2 大衍古傀');
  await c.cmd('avatar mode 替劫');
  const pup = w.d.ui.puppet(p);
  assert.equal(pup.avatarMode, '替劫');
  assert.equal(pup.slots[0].empty, false);
  assert.equal(pup.slots[1].empty, false);
  assert.equal(pup.slots[2].empty, true);
  await c.cmd('deploy recall 2');
  assert.equal(w.d.ui.puppet(p).slots[1].empty, true);

  // UAT-05 存檔序列化保留
  const json = p.toJSON();
  assert.equal(json.fanren.slots[0].unit, 'quhun');
  assert.equal(json.partner.active.length, 2);
  assert.equal(json.fanren.fabao.auto, true);
});

test('UAT-06～UAT-10 傀儡穿脫裝／三途徑回血／傀儡與道侶房間實體化與收回同步', async () => {
  const w = makeWorld();
  const { c, p } = await spawnChar(w, 'uatb', '測試六', '1', 'w-renjie-tiannan/luoyun-mupeiling-spring', 520);
  p.gold = 50000;
  w.clone('renjie/dianfeng-peiyuan-gong-yujian')?.moveTo(p);
  await c.cmd('partner learn');
  await befriend(w, c, 'mupeiling');
  await c.cmd('deploy 1 曲魂');

  // UAT-06 傀儡穿脫裝＋收回不吞裝
  const sword = w.clone('renjie/sj-rj-t1-sword');
  const robe = w.clone('renjie/sj-rj-t1-body');
  sword.moveTo(p);
  robe.moveTo(p);
  const beforeMaxHp = p.fanren.slots[0].maxHp;
  const r1 = w.d.fanren.equipPuppet(p, '1', sword.name);
  const r2 = w.d.fanren.equipPuppet(p, '1', robe.name);
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  assert.ok(p.fanren.slots[0].maxHp > beforeMaxHp, '防具提升傀儡 HP');
  assert.ok(w.d.fanren.puppetOutgoingMultiplier(p) > 1, '武器提升傀儡攻擊倍率');
  assert.ok(w.d.fanren.puppetIncomingMultiplier(p) < 1, '防具提升傀儡減傷');

  // UAT-07 傀儡受傷與回血（自然緩回＋主動修復）
  p.fanren.slots[0].hp = Math.round(p.fanren.slots[0].maxHp * 0.4);
  const damagedHp = p.fanren.slots[0].hp;
  w.d.fanren.regenPuppets(p);
  assert.ok(p.fanren.slots[0].hp > damagedHp, '脫戰自然回復生效');
  const rep = w.d.fanren.repairPuppet(p, '1');
  assert.equal(rep.ok, true);
  assert.equal(p.fanren.slots[0].hp, p.fanren.slots[0].maxHp, '主動修復補滿 100%');

  // UAT-08 & UAT-09 跟隨移動、look 顯示、點擊查看、kill 過濾己方夥伴
  await c.cmd('east');
  const curRoom = p.room();
  assert.ok(curRoom.livings().some((l) => l.isPuppet && l.owner === p), '傀儡跟隨進入新房');
  assert.ok(curRoom.livings().some((l) => l.isPartner && l.owner === p), '道侶跟隨進入新房');
  const lookOut = await c.cmd('look');
  assert.ok(lookOut.includes('〈測試六〉的曲魂') && /【[^】]+】\{?[A-Z]*\}?〈測試六〉的曲魂|【[^】]+】〈測試六〉的曲魂/.test(lookOut), 'look 以稱號顯示傀儡名');
  assert.ok(!lookOut.includes('[傀儡 HP'), 'look 房間內不再列傀儡 HP');
  assert.ok(lookOut.includes('〈測試六〉的道侶・慕沛靈'), 'look 顯示道侶名與稱號');
  const lookPuppet = await c.cmd('look quhun');
  assert.ok(lookPuppet.includes('傀儡詳情') && lookPuppet.includes(sword.name), 'look 傀儡顯示裝備詳情');
  const lookPartner = await c.cmd('look mupeiling');
  assert.ok(lookPartner.includes('道侶詳情') && lookPartner.includes('慕沛靈'), 'look 道侶顯示詳情');
  assert.ok(w.d.combat.canAttack(p, curRoom.livings().find((l) => l.isPuppet), 'kill'), '不可攻擊己方傀儡');
  assert.ok(w.d.combat.canAttack(p, curRoom.livings().find((l) => l.isPartner), 'kill'), '不可攻擊己方道侶');

  // UAT-06 & UAT-10 收回傀儡退回裝備＋移除房間實體
  await c.cmd('deploy recall 1');
  assert.ok(p.inv.some((it) => it.name === sword.name), '收回傀儡退回武器');
  assert.ok(p.inv.some((it) => it.name === robe.name), '收回傀儡退回防具');
  assert.equal(curRoom.livings().some((l) => l.isPuppet && l.owner === p), false, '收回後移除傀儡實體');
  await c.cmd('partner bench mupeiling');
  assert.equal(curRoom.livings().some((l) => l.isPartner && l.owner === p), false, '轉後備後移除道侶實體');
});

test('UAT-11～UAT-13 & UAT-22 師尊房／正道宗門／傳送房零主動怪硬規則', () => {
  const w = makeWorld();
  const checkedRooms = [
    'w-renjie-tiannan/luoyun-bailing-peak',
    'w-renjie-zhengdao/taiyi-gate',
    'w-renjie-yueguo/yanyue-moon-pavilion',
    'w-renjie-yueguo/lingshou-beast-gate',
    'w-renjie-neixinghai/tianxing-holy-mountain',
    'w-renjie-mulan/tianzhong-secret-chamber',
    'w-renjie-waixinghai/jiyin-prison-chamber',
    'w-renjie-dajin/yinluo-corpse-chamber',
    'w-renjie-dajin/tianmo-demon-domain',
    'w-xianjie-lunhui/cross-tianting-raid-portal',
  ];
  for (const rid of checkedRooms) {
    const r = w.room(rid);
    assert.ok(r, `${rid} 存在`);
    const aggs = (r.spawns || []).filter((sp) => sp.kind === 'npc' && (w.protos.get(sp.id)?.flags || []).includes('aggressive'));
    assert.equal(aggs.length, 0, `${rid} 不得含主動怪`);
  }
  let violations = 0;
  for (const r of w.rooms.values()) {
    if (!isForbiddenAggroRoom(w, r)) continue;
    for (const sp of r.spawns || []) {
      if (sp.kind !== 'npc') continue;
      if ((w.protos.get(sp.id)?.flags || []).includes('aggressive')) violations++;
    }
  }
  assert.equal(violations, 0, '全三界禁區主動怪數必須為 0');
});

test('UAT-14～UAT-17 人界／靈界／仙界淬體聖地分流與《百脈煉寶》連動', async () => {
  const w = makeWorld();
  const rjSites = TEMPER_SITES.filter((s) => s.plane === 'renjie');
  const ljSites = TEMPER_SITES.filter((s) => s.plane === 'lingjie');
  const xjSites = TEMPER_SITES.filter((s) => s.plane === 'xianjie');
  assert.ok(rjSites.length >= 4, '人界 >= 4 座淬體聖地');
  assert.ok(ljSites.length >= 8, '靈界 >= 8 座淬體聖地');
  assert.ok(xjSites.length >= 3, '仙界 >= 3 座淬體聖地');
  for (const s of TEMPER_SITES) assert.ok(w.room(s.id), `淬體聖地 ${s.id} 存在`);

  // UAT-14 人界 L1 新手
  const rj = await spawnChar(w, 'uatc', '測試體修', '1', 'w-renjie-jingzhou/shenshou-garden', 1);
  rj.p.gold = 500;
  const rjBodyText = w.d.body.bodyText(rj.p);
  assert.ok(rjBodyText.includes('鏡州鍛骨藥池') && !rjBodyText.includes('外城鐵血藥泉'), '人界 body 只列人界聖地');
  assert.equal(w.d.body.temper(rj.p).ok, true, '人界 L1 淬體成功');

  // UAT-15 人界 L500 淬體連動百脈煉寶
  w.d.leveling.setLevel(rj.p, 500);
  rj.p.fanren.fabao.natal.unlocked = true;
  goto(w, rj.p, 'w-renjie-dajin/dajin-zhenguo-tower');
  const t15 = w.d.body.temper(rj.p);
  assert.equal(t15.ok, true);
  assert.equal(t15.fabaoTempered, true, '百脈煉寶同步溫養');

  // UAT-16 仙界淬體聖地
  const xj = await spawnChar(w, 'uatd', '測試仙體', '4', 'w-xianjie-beihan/cangliu-coldmarrow-hall', 2027);
  xj.p.gold = 5000;
  assert.equal(w.d.body.temper(xj.p).ok, true, '仙界淬體成功');

  // UAT-17 普通房拒絕文案分流
  goto(w, rj.p, 'w-renjie-jingzhou/qixuan-outer-court');
  const errRj = w.d.body.temper(rj.p).error;
  assert.ok(errRj.includes('人界淬體聖地') && !errRj.includes('外城鐵血藥泉'));
  goto(w, xj.p, 'w-xianjie-linghuan/luopo-valley');
  const errXj = w.d.body.temper(xj.p).error;
  assert.ok(errXj.includes('仙界淬體聖地') && !errXj.includes('外城鐵血藥泉'));
});

test('UAT-18～UAT-21 全三界裝備門檻不變量與凡人 T0 掉落', () => {
  const w = makeWorld();
  const I = w.d.items;
  let bad = 0;
  for (const p of w.protos.values()) {
    if (p.kind !== 'npc' || p.sim || p.master || (p.flags || []).includes('nokill')) continue;
    const npcRealm = realmIndexOfLevel(p.level || 1);
    const refs = [...(p.drops || []).map((d) => (typeof d === 'string' ? d : d.item)), p.weapon, ...(p.wear || [])].filter(Boolean);
    for (const ref of refs) {
      const id = w.resolveId(p.zone, ref);
      const it = w.protos.get(id);
      if (!it || !(it.weapon || it.armor)) continue;
      const req = I.reqRealm({ ...it, protoId: id });
      if (req > npcRealm) bad++;
      if ((p.level || 1) <= 19) {
        assert.equal(req, 0, `${p.id}(Lv${p.level}) 掉落 ${it.name} 必須 reqRealm===0`);
        assert.ok(!/築基|結丹|金丹|元嬰/.test(it.name), `${p.id} 凡人怪掉落物名不得含高階詞：${it.name}`);
      }
    }
  }
  assert.equal(bad, 0, '全三界 0 隻非模擬 NPC 掉落超階裝備');
});

test('UAT-23～UAT-29 傀儡／道侶同步成長、道侶穿裝門檻防呆與曲魂主動提示／四階進化', async () => {
  const w = makeWorld();
  const { c, p } = await spawnChar(w, 'uate', '測試同步', '1', 'w-renjie-jingzhou/qixuan-outer-court', 10);
  await c.cmd('deploy 1 曲魂');
  const hp10 = p.fanren.slots[0].maxHp;

  // UAT-23 傀儡隨玩家成長
  w.d.leveling.setLevel(p, 300);
  const hp300 = p.fanren.slots[0].maxHp;
  w.d.leveling.setLevel(p, 1200);
  const hp1200 = p.fanren.slots[0].maxHp;
  w.d.leveling.setLevel(p, 2500);
  const hp2500 = p.fanren.slots[0].maxHp;
  assert.ok(hp300 > hp10 && hp1200 > hp300 && hp2500 > hp1200, `傀儡 HP 隨等級成長：${hp10} -> ${hp300} -> ${hp1200} -> ${hp2500}`);

  // UAT-24 道侶跨界突破（解除 1110 舊鎖頂）
  w.clone('renjie/dianfeng-peiyuan-gong-yujian')?.moveTo(p);
  await c.cmd('partner learn');
  await befriend(w, c, 'mupeiling');
  assert.equal(p.partner.roster['rj-mupeiling'].level, 2000, '人界道侶隨主人飛昇仙界同步達玩家八成（L2000）');

  // UAT-25 & UAT-26 道侶穿裝與境界防呆（在慕沛靈駐地收錄；L290 主人使道侶達 L232，穿 T2 成功、穿 T4 金丹/元嬰裝被阻擋）
  // M-02：菡雲芝依體檢規格移到靈獸山獸門（原太南小會坊市的新手區）。
  const p2 = (await spawnChar(w, 'uatf', '測試配裝', '1', 'w-renjie-yueguo/lingshou-beast-gate', 290)).p;
  w.clone('renjie/dianfeng-peiyuan-gong-yujian')?.moveTo(p2);
  w.d.partner.learnDianfeng(p2);
  w.d.partner.dualcult(p2, 'hanyunzhi');
  const lowWep = w.clone('renjie/sj-rj-t2-sword');
  const highWep = w.clone('renjie/sj-rj-t4-sword');
  lowWep.moveTo(p2);
  highWep.moveTo(p2);
  // 菡雲芝初始 L420（築基期），故 T2（築基）可穿，T4（元嬰）必阻擋！
  assert.equal(w.d.partner.equipPartner(p2, 'hanyunzhi', lowWep.name).ok, true, '同階裝備穿戴成功');
  const blocked = w.d.partner.equipPartner(p2, 'hanyunzhi', highWep.name);
  assert.equal(blocked.ok, false, '超階裝備遭阻擋');
  assert.ok(blocked.error.includes('道侶境界不足'), '錯誤訊息清楚');
  assert.ok(p2.inv.includes(highWep), '遭阻擋裝備仍留在背包');
  const uneq = w.d.partner.unequipPartner(p2, 'hanyunzhi', 'weapon');
  assert.equal(uneq.ok, true, '卸下道侶武器成功');
  assert.ok(p2.inv.some((it) => it.name === lowWep.name), '卸下裝備退回背包');

  // UAT-28 & UAT-29 曲魂主動提示與進化
  const q2 = await spawnChar(w, 'uatg', '測試曲魂', '1', 'w-renjie-jingzhou/qixuan-outer-court', 249);
  await q2.c.cmd('deploy 1 曲魂');
  q2.c.clear();
  w.d.leveling.setLevel(q2.p, 250);
  assert.ok(q2.c.text().includes('曲魂可進階提醒'), 'L250 終端主動提示曲魂可進階');
  const up2 = await q2.c.cmd('quhun upgrade');
  assert.ok(up2.includes('血煉曲魂'), '升級為第 2 階血煉曲魂');
  w.d.leveling.setLevel(q2.p, 500);
  w.clone('renjie/xuanyin-lianji-juan')?.moveTo(q2.p);
  w.clone('renjie/shayao-dan')?.moveTo(q2.p);
  w.clone('renjie/xuanyin-guihuo')?.moveTo(q2.p);
  assert.equal(w.d.renjie.quhunNextInfo(q2.p).canUpgrade, true, '材料齊備亮可進階');
  const up3 = await q2.c.cmd('quhun upgrade');
  assert.ok(up3.includes('玄骨煞妖曲魂') && up3.includes('玄陰鬼爪'), '進化為第 3 階玄骨煞妖曲魂');
});

test('UAT-30～UAT-34 純三界 guide 主題導引無殘留字樣、面板共用同一份文案', async () => {
  const w = makeWorld();
  const { c, p } = await spawnChar(w, 'uath', '測試導引', '1', 'w-renjie-jingzhou/qixuan-outer-court', 500);
  const topics = ['fabao', '法寶', 'partner', '雙修', 'puppet', '傀儡', 'quhun', '曲魂', 'renjie', 'lingjie', 'xianjie'];
  const banned = ['苦境', '棄天帝', '金庸', '星團', '未知主題'];
  for (const t of topics) {
    const out = w.d.guide.topic(p, t);
    assert.ok(out && out.length > 40, `guide ${t} 回傳非空導引`);
    for (const bad of banned) {
      assert.equal(out.includes(bad), false, `guide ${t} 不得含殘留詞「${bad}」`);
    }
  }
  assert.equal(w.d.ui.fabao(p).guide, w.d.guide.sanjieTopicText('fabao'), '法寶面板共用 guide fabao');
  assert.equal(w.d.ui.partner(p).guide, w.d.guide.sanjieTopicText('partner'), '雙修面板共用 guide partner');
  assert.equal(w.d.ui.puppet(p).guide, w.d.guide.sanjieTopicText('puppet'), '傀儡面板共用 guide puppet');
  assert.ok(RENJIE_WOMEN.length > 0 && LINGJIE_WOMEN.length > 0 && XIANJIE_WOMEN.length > 0);
});
