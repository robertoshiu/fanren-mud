import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto, befriend } from './helpers.js';
import { RENJIE_ITEMS } from '../core/content/renjie-items.js';
import { RENJIE_ZONE_META, RENJIE_SECTS, RENJIE_WOMEN } from '../core/content/renjie-sects.js';
import { RENJIE_ZONE_IDS, RENJIE_ROOM_COUNT, RENJIE_NPC_IDS } from '../core/content/renjie-world.js';
import { DIANFENG_TIERS, PARTNER_ACTIVE_LIMIT, PARTNER_BENCH_PASSIVE } from '../core/daemons/partner.js';
import { COLD_FLAMES, FIVE_ROOTS, FIVE_MOUNTAINS, FIRE_STAGES } from '../core/daemons/flame.js';
import { QUHUN_STAGES, HUMAN_PETS } from '../core/daemons/renjie.js';
import { FAMILIES } from '../core/realms.js';
const pureWorld = (seed = 116) => makeWorld({ pureLingjie: true, seed });
const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');
const baseName = (n) => String(n || '').replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim();

test('v116 人界篇世界：13 板塊 246 房 2D 拓撲、25 門派雙層、17 位非掌門女角、validate 0', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vrenjworld', '人界測試', '20 20 20 20', '3');
  const p = c.player;
  c.s.rateLimited = () => false;
  assert.ok(w.rooms.size >= 234 && w.zones.has('w-lingjie-tianyuan'), '靈界 234 房常駐（v124 開機另掛載人界／仙界）');
  assert.equal(RENJIE_ROOM_COUNT, 246);
  assert.equal(RENJIE_ZONES_COUNT_FOR_TEST(), 13);
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.rooms), [26, 26, 18, 22, 16, 14, 18, 18, 16, 26, 16, 16, 14]);
  assert.equal(RENJIE_SECTS.length, 26);
  assert.equal(RENJIE_WOMEN.length, 17);
  assert.equal(RENJIE_ITEMS.length, 121);

  let out = strip(await c.cmd('lingjie renjie install'));
  assert.match(out, /人界篇 13 大板塊已掛載：246 房/);
  assert.equal(w.renjieInstalled, true);
  assert.equal(w.renjieRoomCount, 246);
  assert.ok(w.rooms.size >= 402 && w.zones.has('w-renjie-jingzhou'), '人界 246 房已掛載');
  assert.deepEqual(w.validate(), []);
  for (const zoneId of RENJIE_ZONE_IDS) {
    const z = w.zones.get(zoneId);
    assert.ok(z, `zone ${zoneId}`);
    assert.ok(z.rooms.length >= RENJIE_ZONE_META.find((r) => r.zone === zoneId).rooms);
    const coords = new Set(z.rooms.map((r) => `${r.x},${r.y},${r.z}`));
    assert.equal(coords.size, z.rooms.length, `${zoneId} 座標不得重疊`);
    for (const r of z.rooms) {
      assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y));
      for (const to of Object.values(r.exits)) assert.ok(w.rooms.has(to), `${r.id} 出口 ${to}`);
    }
  }
  assert.ok([...w.rooms.values()].some((r) => r.exits.down), '副本／塔具垂直 down 出口');
  assert.ok(w.room('w-renjie-kunwu/kunwu-zhenmo-tower-1').exits.down);
  assert.equal(w.renjiePortalCount, 38, 'v130 十九對跨區／跨板塊傳送陣（38 座）');
  assert.ok(w.room('w-renjie-jingzhou/tainan-gate').portals.some((x) => x.to === 'w-renjie-yueguo/huangfeng-gate'));
  // v127：人界 200 房全屬 mortal_thin；自起點經 exits＋portals 可覆蓋全 200 房；墜魔谷 7 房歸新板塊 w-renjie-zhuimo。
  const renRooms = [...w.rooms.values()].filter((r) => String(r.zone).startsWith('w-renjie-'));
  assert.equal(renRooms.length, 345);
  assert.ok(renRooms.every((r) => r.aura === 'mortal_thin' && r.has('mortal_thin') && !r.has('spirit_rich')), '人界 200 房 aura mortal_thin');
  for (const zid of RENJIE_ZONE_IDS) assert.equal(w.zones.get(zid).aura, 'mortal_thin', `${zid} aura mortal_thin`);
  {
    const seenReach = new Set(['w-renjie-jingzhou/qixuan-outer-court']);
    const q = ['w-renjie-jingzhou/qixuan-outer-court'];
    while (q.length) {
      const cur = w.rooms.get(q.shift());
      for (const to of [...Object.values(cur.exits || {}), ...(cur.portals || []).map((x) => x.to)]) {
        if (to && !seenReach.has(to) && w.rooms.has(to)) { seenReach.add(to); q.push(to); }
      }
    }
    assert.equal(renRooms.filter((r) => seenReach.has(r.id)).length, 345, 'exits＋portals 自起點可達 345/345');
  }
  for (const rid of ['zhuimo-valley-gate', 'zhuimo-lingzhu-tree', 'liumei-demon-pond', 'zhuimo-ice-vein', 'zhuimo-magnetic-vein', 'zhuimo-hao-yin-glacier', 'zhuimo-abyss-mine']) {
    assert.equal(w.room(`w-renjie-zhuimo/${rid}`)?.zone, 'w-renjie-zhuimo', `墜魔谷房 ${rid} 歸位 zhuimo`);
    assert.equal(w.room(`w-renjie-tiannan/${rid}`)?.id, `w-renjie-zhuimo/${rid}`, `v124 舊路徑別名 ${rid}`);
    assert.equal(w.room(`w-renjie-beiji/${rid}`)?.id, `w-renjie-zhuimo/${rid}`, `原始舊路徑別名 ${rid}`);
  }
  const lowNpcs = [...w.protos.values()].filter((n) => n.kind === 'npc' && n.zone?.startsWith('w-renjie-') && (n.level || 0) < 40);
  assert.ok(lowNpcs.length >= 20 && Math.min(...lowNpcs.map((n) => n.level)) <= 10, `L1–L39 常規怪 ${lowNpcs.length} 隻`);
  assert.equal(Object.keys(FAMILIES).filter((k) => k.startsWith('rj-')).length, 34, '26 門派註冊 FAMILIES');
  // 25 門派掌門＋副手：女角全數不任掌門（防空巢）
  for (const s of RENJIE_SECTS) {
    for (const wm of RENJIE_WOMEN) {
      assert.ok(!s.leader.includes(baseName(wm.name)), `${s.name} 掌門不可是 ${wm.name}`);
    }
  }
  const npcs = [...w.protos.values()].filter((x) => x.kind === 'npc');
  for (const wm of RENJIE_WOMEN) {
    assert.ok(w.room(wm.room), `女角房 ${wm.room}`);
    const hit = npcs.find((n) => n.name === baseName(wm.name) || (n.ids || []).includes(baseName(wm.name)));
    assert.ok(hit, `女角 ${wm.name} NPC`);
    assert.ok(!/\掌門$/.test(hit.title || ''), `${wm.name} 非掌門`);
  }
  // 25 門派掌門／副手駐點存在（角色數大於 25 + 17）
  const sectNpcs = npcs.filter((n) => n.master && String(n.master.family || '').startsWith('rj-'));
  assert.ok(sectNpcs.length >= 50, `門派兩層師尊（rank1＋rank2）${sectNpcs.length}`);
  assert.ok(RENJIE_NPC_IDS.length >= 60);

  // 萬寶樓掌櫃販售全部 renjie 奇物（v141 起兵刃改由兵甲鋪販售）
  const shopNpc = w.protos.get('w-renjie-jingzhou/wanbao-steward');
  const curios = RENJIE_ITEMS.filter((it) => !it.weapon && !it.armor);
  assert.equal(shopNpc?.shop?.sells?.filter((ref) => ref.startsWith('renjie/')).length, curios.length);
  for (const it of curios) {
    assert.ok(shopNpc.shop.sells.includes(it.id), `萬寶樓賣 ${it.id}`);
    assert.ok(w.protos.has(it.id), `道具 ${it.id} 已安裝`);
  }
  out = strip(await c.cmd('lingjie renjie'));
  assert.match(out, /26 門派・17 位雙修女角/);
  assert.match(out, /曲魂（開局跟班）：第 1\/4 階/);
  assert.equal(p.level, 1);
});

function RENJIE_ZONES_COUNT_FOR_TEST() { return RENJIE_ZONE_IDS.length; }

test('v116 雙修《顛鳳培元功》：五重反哺、5 人隨行、後備 30% 與輪換', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vpartner', '雙修測試', '20 20 20 20', '3');
  const p = c.player;
  c.s.rateLimited = () => false;
  const Lw = w.d.leveling, F = w.d.fanren, PF = w.d.partner, LJ = w.d.lingjie;
  LJ.installRenjie();
  assert.deepEqual(DIANFENG_TIERS.map((t) => t.pct), [0.06, 0.12, 0.18, 0.25, 0.35]);
  assert.deepEqual(DIANFENG_TIERS.map((t) => t.level), [20, 230, 459, 666, 987]);
  assert.equal(PARTNER_ACTIVE_LIMIT, 5);
  assert.equal(PARTNER_BENCH_PASSIVE, 0.30);

  Lw.setLevel(p, 19);
  F.grantItem(p, 'renjie/dianfeng-peiyuan-gong-yujian', 1);
  let out = strip(await c.cmd('partner learn'));
  assert.match(out, /練氣初期（L20\+）/, 'L19 不得修煉');
  Lw.setLevel(p, 20);
  F.consumeItem(p, 'renjie/dianfeng-peiyuan-gong-yujian', 1);
  out = strip(await c.cmd('partner learn'));
  assert.match(out, /沒有《顛鳳培元功》玉簡/);
  F.grantItem(p, 'renjie/dianfeng-peiyuan-gong-yujian', 1);
  out = strip(await c.cmd('partner learn'));
  assert.match(out, /已修成《顛鳳培元功》.*第 1 重.*6%/);
  let b = PF.bonus(p);
  assert.equal(b.tier, 1);
  assert.equal(b.totalPct, 0);

  // 練氣 L20：墨玉珠（L18）所在墨府即可收錄，特殊體質倍率尚未生效（×1）
  goto(w, p, 'w-renjie-jingzhou/mo-mansion');
  out = (await befriend(w, c, '墨玉珠'));
  assert.match(out, /已與【墨玉珠】.*雙修結侶/);
  b = PF.bonus(p);
  assert.equal(b.activePct, 6, '第一重 6%（體質倍率自築基第二重起）');
  p.partner.active = []; p.partner.roster = {}; p.partner.bench = [];

  Lw.setLevel(p, 230);
  assert.equal(PF.tierOf(p), 2);

  // 於南宮婉靜居收錄（L230 < L860 需在場）
  goto(w, p, 'w-renjie-yueguo/yanyue-nangong-hall');
  out = (await befriend(w, c, '南宮婉'));
  assert.match(out, /已與【南宮婉】.*非掌門.*雙修結侶/);
  assert.match(out, /隨行出戰位（1\/5）/);
  assert.equal(p.partner.active.length, 1);
  assert.equal(p.partner.roster['rj-nangong-wan'].level, Math.floor(230 * 0.8));
  b = PF.bonus(p);
  assert.equal(b.tier, 2);
  assert.equal(b.activePct, 15.6, '築基第二重 12% × 南宮婉 1.3（開啟特殊體質倍率）');

  // 升級至道侶圓滿（L987）並收錄 6 人：5 隨行 + 1 後備
  Lw.setLevel(p, 987);
  for (const id of ['ziling', 'leshangshi', '冰鳳', '凌玉靈', 'meining']) {
    out = (await befriend(w, c, `${id}`));
    assert.match(out, /雙修結侶/);
  }
  assert.equal(p.partner.active.length, 5);
  assert.deepEqual(p.partner.bench, ['rj-meining']);
  b = PF.bonus(p);
  assert.equal(b.tier, 5);
  assert.equal(b.tierName, '道侶圓滿');
  // S-01：隨行封頂 45%、後備與放飛共 15%。
  assert.equal(b.activeRawPct, 220.5, '35% × (南宮婉1.3 + 紫靈1.25 + 樂上師1.25 + 冰鳳1.35 + 凌玉靈1.15)');
  assert.equal(b.activePct, 45);
  assert.equal(b.passiveRawPct, 19.11, '梅凝 35% × 0.30 × 1.4 × 1.30（道侶圓滿後備 ×1.3）');
  assert.equal(b.benchPct, 15);
  assert.equal(b.totalPct, 60);
  assert.ok(PF.outgoingMultiplier(p, { name: '試煉傀儡' }) > 1.3);
  assert.ok(PF.incomingMultiplier(p, { name: '試煉傀儡' }) < 0.85);
  assert.ok(PF.maxNeiliMult(p) > 1);

  // 輪換：梅凝上隨行，南宮婉（最早）替換轉入後備
  out = strip(await c.cmd('partner active meining'));
  assert.match(out, /已設為【梅凝】/);
  assert.match(out, /南宮婉 替換轉入後備欄/);
  assert.equal(p.partner.active.length, 5);
  assert.ok(p.partner.bench.includes('rj-nangong-wan'));
  assert.ok(p.partner.active.includes('rj-meining'));
  // 手動轉後備
  out = strip(await c.cmd('partner bench 紫靈'));
  assert.match(out, /替換轉入後備欄/);
  assert.equal(p.partner.active.length, 4);
  assert.ok(p.partner.bench.includes('rj-ziling'));
  out = strip(await c.cmd('partner status'));
  assert.match(out, /道侶雙修系統・《顛鳳培元功》/);
  assert.match(out, /後備欄（2）/);
  assert.match(out, /人界雙修池（24 位）/);
  // 等價方法：dualcult() 尚未修成時拒絕
  const p2 = await newChar(w, 'vpartnerrn', '未修測試', '20 20 20 20', '3');
  assert.match(PF.dualcult(p2.player, 'ziling'), /尚未修成《顛鳳培元功》/);
});

test('v116 曲魂四階進化鏈＋人界五靈寵（血玉蜘蛛・噬金蟲・啼魂・六翼霜蚣・銀月）', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vquhun', '曲魂測試', '20 20 20 20', '3');
  const p = c.player;
  c.s.rateLimited = () => false;
  const Lw = w.d.leveling, F = w.d.fanren, RJ = w.d.renjie, LJ = w.d.lingjie;
  LJ.installRenjie();
  assert.equal(QUHUN_STAGES.length, 4);
  assert.equal(QUHUN_STAGES[3].minLevel, 750);

  let out = strip(await c.cmd('quhun'));
  assert.match(out, /第 1\/4 階【曲魂】（凡軀鐵屍）/);
  assert.match(out, /【凡軀鐵骨】/);
  out = strip(await c.cmd('quhun deploy'));
  const s1Hp = RJ.quhunScaledHp(p.level || 1, QUHUN_STAGES[0]);
  assert.match(out, new RegExp(`第 1 槽部署【曲魂】（L${p.level || 1}）：獨立 HP ${s1Hp}/${s1Hp}`));
  let slot = F.ensure(p).slots.find((s) => s?.unit === 'quhun');
  assert.ok(slot);
  assert.equal(slot.hp, s1Hp);
  // 主動承擔 30% 近戰傷害
  assert.equal(RJ.quhunAbsorb(p, 100), 30);
  assert.equal(F.ensure(p).slots.find((s) => s?.unit === 'quhun').hp, s1Hp - 30);
  // 未達 L250 不可進化
  out = strip(await c.cmd('quhun upgrade'));
  assert.match(out, /須達 L250/);
  Lw.setLevel(p, 250);
  out = strip(await c.cmd('quhun upgrade'));
  const s2Hp = RJ.quhunScaledHp(250, QUHUN_STAGES[1]);
  assert.match(out, new RegExp(`【血煉曲魂・血煉築基】（L250・HP ${s2Hp}）.*【血煞重擊】`));
  assert.equal(slot = F.ensure(p).slots.find((s) => s?.unit === 'quhun'), slot);
  assert.equal(slot.name, '血煉曲魂');
  assert.equal(slot.maxHp, s2Hp);
  // 第三階需玄陰煉屍秘卷＋煞妖丹＋玄陰鬼火
  Lw.setLevel(p, 500);
  out = strip(await c.cmd('quhun upgrade'));
  assert.match(out, /尚缺：.*玄陰煉屍秘卷.*煞妖丹.*玄陰鬼火/);
  for (const it of ['xuanyin-lianji-juan', 'shayao-dan', 'xuanyin-guihuo']) F.grantItem(p, `renjie/${it}`, 1);
  out = strip(await c.cmd('quhun upgrade'));
  const s3Hp = RJ.quhunScaledHp(500, QUHUN_STAGES[2]);
  assert.match(out, new RegExp(`【玄骨煞妖曲魂・玄骨煞妖】（L500・HP ${s3Hp}）.*【玄陰鬼爪】【修羅鬼火盾】【玄魂替死】`));
  Lw.setLevel(p, 750);
  out = strip(await c.cmd('quhun upgrade'));
  const s4Hp = RJ.quhunScaledHp(750, QUHUN_STAGES[3]);
  assert.match(out, new RegExp(`【血煞魔屍曲魂・血煞元嬰】（L750・HP ${s4Hp}）`));
  assert.equal(p.quhun.stage, 4);
  slot = F.ensure(p).slots.find((s) => s?.unit === 'quhun');
  assert.equal(slot.name, '血煞魔屍曲魂');
  assert.equal(slot.maxHp, s4Hp);
  out = strip(await c.cmd('quhun'));
  assert.match(out, /第 4\/4 階【血煞魔屍曲魂】（血煞元嬰）/);
  out = strip(await c.cmd('quhun recall'));
  assert.match(out, /收回.*血煞魔屍曲魂/);

  // 人界八靈寵（L860 全收服；靈寵卵可提前孵化六翼霜蚣等）
  assert.equal(HUMAN_PETS.length, 8);
  Lw.setLevel(p, 500);
  F.grantItem(p, 'renjie/liuyi-shuangwugong-luan', 1);
  let hp = RJ.ensurePets(p);
  assert.ok(hp['liuyi-shuangwugong'], '六翼霜蚣卵提前孵化');
  assert.ok(!F.findItemInInv(p, 'liuyi-shuangwugong-luan'), '卵已消耗');
  Lw.setLevel(p, 860);
  hp = RJ.ensurePets(p);
  assert.deepEqual(Object.keys(hp).sort(), ['bingpo-hanchan', 'jinbei-yaotang', 'liuyi-shuangwugong', 'shijin', 'tiehuo-yi', 'tihun', 'xueyu-zhizhu', 'yinyue']);
  out = strip(await c.cmd('pet 人界靈寵'));
  assert.match(out, /血玉蜘蛛/);
  assert.match(out, /噬金蟲/);
  assert.match(out, /啼魂獸/);
  assert.match(out, /六翼霜蚣/);
  assert.match(out, /銀月/);
  assert.match(out, /鐵火蟻/);
  assert.match(out, /金背妖螳/);
  assert.match(out, /冰魄寒蟬/);
  assert.match(out, /8 大原著靈寵/);
  const normal = RJ.outgoingMultiplier(p, { name: '普通散修' });
  const ghost = RJ.outgoingMultiplier(p, { name: '玄骨上人' });
  assert.ok(normal > 1.3, `五寵基本加成 ${normal}`);
  assert.ok(ghost > normal * 1.4, `啼魂獸對玄骨 1.5x 克制 (${ghost} vs ${normal})`);
});

test('v116 五色寒焰→噬靈天火五階、五行補靈根、元合五極山五山合一與渡劫削雷', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vflame', '火焰測試', '20 20 20 20', '3');
  const p = c.player;
  c.s.rateLimited = () => false;
  const Lw = w.d.leveling, F = w.d.fanren, FL = w.d.flame, LJ = w.d.lingjie;
  LJ.installRenjie();
  assert.equal(COLD_FLAMES.length, 5);
  assert.equal(FIVE_ROOTS.length, 5);
  assert.equal(FIVE_MOUNTAINS.length, 5);
  assert.equal(FIRE_STAGES.length, 5);
  Lw.setLevel(p, 860);

  // 五焰未齊不可升級五子同心魔
  F.grantItem(p, 'renjie/wuzi-tongxin-mo', 1);
  let out = strip(await c.cmd('refine puppet wuzi wuse-hanyan'));
  assert.match(out, /五色寒焰尚未集齊（0\/5）/);
  for (const it of ['qianlan-bingyan', 'fengli-bingyan', 'heishui-bingyan', 'xuanyu-hanyan', 'yinsha-hanyan']) {
    F.grantItem(p, `renjie/${it}`, 1);
  }
  for (const name of ['乾藍冰焰', '風離冰焰', '黑水冰焰', '玄玉寒焰', '陰煞寒焰']) {
    out = strip(await c.cmd(`flame absorb ${name}`));
    assert.match(out, new RegExp(`已收取【${name}】火種`));
  }
  assert.equal(p.coldFlames.length, 5);
  out = strip(await c.cmd('refine puppet wuzi wuse-hanyan'));
  assert.match(out, /五色寒焰・五子同心魔.*傷害 \+50%/);
  assert.equal(p.wuziUpgraded, true);
  assert.equal(FL.wuziMult(p), 1.5);
  out = strip(await c.cmd('flame'));
  assert.match(out, /五色寒焰（5\/5）/);
  assert.match(out, /五色寒焰・五子同心魔/);

  // 噬靈天火五階：乾藍＋六翼霜蚣→紫羅極火→太陰真火→太陽精火→噬靈天火
  out = strip(await c.cmd('flame absorb taiyin'));
  assert.match(out, /須先以【紫羅極火】牽制/);
  out = strip(await c.cmd('flame fuse qianlan shuangwugong'));
  assert.match(out, /煉成【紫羅極火】（第 2 階）/);
  F.grantItem(p, 'renjie/taiyin-zhenhuo', 1);
  out = strip(await c.cmd('flame absorb taiyin'));
  assert.match(out, /已收服【太陰真火】（第 3 階）/);
  F.grantItem(p, 'renjie/wannian-xuanyu', 1);
  out = strip(await c.cmd('flame absorb 萬年玄玉'));
  assert.match(out, /吸收小極宮萬年玄玉寒氣/);
  assert.equal(p.flames.taiyinBoosted, true);
  F.grantItem(p, 'renjie/taiyang-jinghuo', 1);
  out = strip(await c.cmd('flame absorb taiyang'));
  assert.match(out, /已收服【太陽精火】（第 4 階）/);
  out = strip(await c.cmd('flame fuse'));
  assert.match(out, /尚缺【靈族噬炎】火種/);
  F.grantItem(p, 'renjie/lingzu-shiyan', 1);
  out = strip(await c.cmd('flame fuse'));
  assert.match(out, /【噬靈天火】誕生（第 5 階）/);
  assert.equal(FL.stageOf(p), 5);
  assert.ok(p.flames.has.shiling && p.flames.has.taiyang && p.flames.has.taiyin && p.flames.has.puluo && p.flames.has.qianlan);
  out = strip(await c.cmd('flame infuse 青竹蜂雲劍'));
  assert.match(out, /噬靈天火：吞噬敵方法寶靈力與魔氣/);
  assert.equal(p.flames.infuse.weapon, '青竹蜂雲劍');
  assert.ok(FL.outgoingMultiplier(p, {}) > 1.3, '噬靈天火第 5 階增幅');

  // 五行補靈根：缺 → consume 補全
  out = strip(await c.cmd('consume check'));
  assert.match(out, /五行補靈根檢核/);
  assert.match(out, /尚缺 5 行靈根/);
  for (const r of FIVE_ROOTS) F.grantItem(p, r.pill, 1);
  for (const r of FIVE_ROOTS) {
    out = strip(await c.cmd(`consume ${r.pillName}`));
    assert.match(out, new RegExp(`已服用【${r.pillName}】，補全${r.name}靈根`));
  }
  assert.deepEqual(p.fiveRoots, { jin: true, mu: true, shui: true, huo: true, tu: true });
  out = strip(await c.cmd('consume check'));
  assert.match(out, /五行俱全/);
  out = strip(await c.cmd('linggen check'));
  assert.match(out, /五行補靈根檢核/);

  // 元合五極山：五山材料＋《玄天煉器術》，L1550 合一，雷劫 -35%、五行減傷
  for (const it of ['yuanci-shenshan', 'yuanci-tu', 'yinke-wen', 'taiyi-qingguang', 'beiji-yuanjing', 'haoyin-zhishi', 'ciguang-shou-mohe', 'yinyang-dawuxing-zhenguang']) F.grantItem(p, `renjie/${it}`, 1);
  out = strip(await c.cmd('refine fabao 元磁極山'));
  assert.match(out, /已煉成【元磁極山】（1\/5）/);
  for (const name of ['太乙青光極山', '北極元光極山', '昊陰寒魄極山', '陰陽大五行極山']) {
    out = strip(await c.cmd(`refine fabao ${name}`));
    assert.match(out, new RegExp(`已煉成【${name}】`));
  }
  assert.equal(p.fiveMountains.length, 5);
  assert.deepEqual(p.fiveMountains, FIVE_MOUNTAINS.map((m) => m.id));
  out = strip(await c.cmd('refine fabao yuanhe-wujishan'));
  assert.match(out, /五山合一須合體後期（L1550\+）/);
  Lw.setLevel(p, 1550);
  out = strip(await c.cmd('refine fabao yuanhe-wujishan'));
  assert.match(out, /尚缺《玄天煉器術》/);
  F.grantItem(p, 'renjie/xuantian-lianqishu', 1);
  out = strip(await c.cmd('refine fabao yuanhe-wujishan'));
  assert.match(out, /五山合一！後天玄天之寶【元合五極山】成型/);
  assert.equal(p.yuanheWujishan, true);
  assert.equal(FL.trialThunderReduction(p), 0.35);
  const trialIn = FL.incomingMultiplier(p, { flags: ['trial'] }, { cat: 'spells' });
  assert.ok(trialIn <= 0.5, `五山渡劫削雷＋五行減傷 ${trialIn}`);
  out = strip(await c.cmd('flame'));
  assert.match(out, /★已合一（渡劫削雷 35%、五行減傷 30%）/);
});

test('v116 越級跳級 3 成收斂：floor(diff × 0.30)、瓶頸鎖頂溢出轉破境底蘊', () => {
  const w = makeWorld();
  const L = w.d.leveling;
  const mk = (level) => ({ isPlayer: true, world: w, id: `lv-v116-${level}`, skills: {}, exp: 0, level, tell() {} });

  let p = mk(100);
  let r = L.onEnemyDefeated(p, { name: '強敵', protoId: 'v116-enemy', level: 130 }, 1);
  assert.equal(r.leaped, true);
  assert.equal(r.rawJump, 9, 'diff 30 → floor(30×0.30)=9');
  assert.equal(r.target, 109);
  assert.equal(p.level, 109);
  assert.equal(r.realmKey, 'lianqi_zhuji');
  assert.deepEqual(p.leapfrogClaimed.lianqi_zhuji, ['v116-enemy']);

  p = mk(200);
  r = L.onEnemyDefeated(p, { name: '甲', protoId: 'v116-a', level: 220 }, 1);
  assert.equal(r.rawJump, 6, 'diff 20 → 6（原 10）');
  assert.equal(p.level, 206);

  p = mk(200);
  r = L.onEnemyDefeated(p, { name: '乙', protoId: 'v116-b', level: 229 }, 1);
  assert.equal(r.rawJump, 8, 'diff 29 → floor(8.7)=8');

  p = mk(200);
  r = L.onEnemyDefeated(p, { name: '丙', protoId: 'v116-c', level: 220 }, 0.29);
  assert.equal(r.leaped, false, '傷害占比 <30% 不跳');
  assert.equal(r.rawJump, 0);
  assert.equal(p.level, 200);

  p = mk(450);
  r = L.onEnemyDefeated(p, { name: '瓶頸敵', protoId: 'v116-cap', level: 1000 }, 1);
  assert.equal(r.leaped, true);
  assert.equal(r.capped, true);
  assert.equal(r.target, 458, '練氣（整合境界）大圓滿鎖頂 L458');
  assert.equal(p.level, 458);
  assert.ok(r.overflow > 0 && p.breakthroughBonus > 0, '溢出轉破境底蘊');
});

