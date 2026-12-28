// v157 專項測試：靈界天雲十三族完整原著擴編（13 族清冊、35 位角色去重與唯一來歷、
// 8 件原著法寶輪盤、3 具原著傀儡實戰與解鎖、4 條多步驟原著劇情線實測、存讀檔與 guide）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { TIANYUN_13_TRIBES, V157_ITEMS, V157_STORIES } from '../core/content/sanjie-v157-tianyun13.js';
import { LINGJIE_UNITS, LINGJIE_EXTRA_WHEEL } from '../core/content/lingjie-forms.js';
import { FABAO_EFFECTS } from '../core/content/fabao-effects.js';
import { resolveUnitEntry } from '../core/daemons/fanren.js';

const pureWorld = () => makeWorld({ pureLingjie: true, seed: 157 });
const mkChar = async (w, id, name = '天雲測試') => {
  const c = await newChar(w, id, name, '20 20 20 20', '1');
  c.s.rateLimited = () => false;
  return c;
};

test('v157 世界不變量：嚴格鎖死 1,372 房、validate 與 audit 通過、全庫零重名 NPC、來歷唯一、safe 房無 Boss', () => {
  const w = pureWorld();
  assert.equal(w.rooms.size, 1372, '總房數應嚴格維持 1,372');
  const byPlane = { renjie: 0, lingjie: 0, xianjie: 0 };
  for (const r of w.rooms.values()) {
    if (String(r.zone).startsWith('w-renjie-')) byPlane.renjie++;
    else if (String(r.zone).startsWith('w-lingjie-')) byPlane.lingjie++;
    else if (String(r.zone).startsWith('w-xianjie-')) byPlane.xianjie++;
  }
  assert.deepEqual(byPlane, { renjie: 345, lingjie: 459, xianjie: 568 });
  assert.deepEqual(w.validate(), [], 'w.validate() 應無錯誤');
  assert.equal(w.d.worldmap.audit('all').ok, true, 'worldmap.audit(all) 應通過');

  // 全庫 NPC 零重名檢查（確保本次新增 35 位天雲角色與全庫 2,400+ NPC 零撞名）
  const nameToIds = new Map();
  const v157Origins = new Map();
  let v157Count = 0;
  for (const pr of w.protos.values()) {
    if (pr.kind !== 'npc') continue;
    const list = nameToIds.get(pr.name) || [];
    list.push(pr.id);
    nameToIds.set(pr.name, list);
  }
  for (const pr of w.protos.values()) {
    if (pr.kind !== 'npc' || !pr._v157Tianyun) continue;
    v157Count++;
    const ids = nameToIds.get(pr.name) || [];
    assert.equal(ids.length, 1, `天雲新角撞名：${pr.name}（${ids.join(' vs ')}）`);
    const origin = pr.ask?.['來歷|身分|身份|是誰'];
    assert.ok(origin && origin.length >= 12, `${pr.id} 應有完整來歷`);
    assert.ok(!v157Origins.has(origin), `${pr.id} 來歷與 ${v157Origins.get(origin)} 重複`);
    v157Origins.set(origin, pr.id);
  }
  assert.equal(v157Count, 35, '應精準新增 35 位天雲十三族原著角色');

  // safe 房不得放置 Boss 或主動怪
  for (const r of w.rooms.values()) {
    if (!r.has?.('safe')) continue;
    for (const l of r.livings?.() || []) {
      if (l.isPlayer) continue;
      if (l.proto?._v157Tianyun) {
        assert.equal(l.has?.('boss'), false, `safe 房 ${r.id} 不可含 v157 Boss ${l.name}`);
        assert.equal(l.has?.('aggressive'), false, `safe 房 ${r.id} 不可含主動怪 ${l.name}`);
      }
    }
  }

  // huoyang-altar 原為空房，現已補齊 3 位原著角色
  const altar = w.room('w-lingjie-xuetian/huoyang-altar');
  const altarNames = (altar?.livings?.() || []).filter((x) => !x.isPlayer).map((x) => x.name);
  assert.ok(altarNames.includes('火陽族長老'));
  assert.ok(altarNames.includes('青筱'));
  assert.ok(altarNames.includes('烏羅族餘孽'));
});

test('v157 十三族清冊、模擬玩家去重與既有柳水兒／石昆原地充實', () => {
  const w = pureWorld();
  assert.equal(TIANYUN_13_TRIBES.length, 13, '天雲十三族共 13 席');
  const canonCount = TIANYUN_13_TRIBES.filter((t) => t.canonStatus === 'canon').length;
  const vassalCount = TIANYUN_13_TRIBES.filter((t) => t.canonStatus === 'vassal-seat').length;
  assert.equal(canonCount, 11);
  assert.equal(vassalCount, 2);

  for (const tribe of TIANYUN_13_TRIBES) {
    assert.ok(w.room(tribe.room), `${tribe.name} 據點 ${tribe.room} 須存在`);
    assert.ok(tribe.npcIds.length >= 1, `${tribe.name} 須至少有 1 位代表角色`);
    for (const nid of tribe.npcIds) {
      const pr = w.protos.get(nid);
      assert.ok(pr, `${tribe.name} 代表 ${nid} 須存在於 protos`);
      const live = [...w.livings.values()].find((l) => l.protoId === nid);
      assert.ok(live, `${tribe.name} 代表 ${nid} 須在世界中存活`);
      assert.ok(Object.keys(pr.ask || {}).length >= 1, `${nid} 須有 ask 對話`);
    }
  }

  // 模擬玩家去重
  assert.equal(w.protos.get('sim/lj-baizao-m1')?.name, '百機子');
  assert.equal(w.protos.get('sim/lj-linghuang-m2')?.name, '彩靈罌');
  assert.equal([...w.protos.values()].filter((p) => p.kind === 'npc' && p.name === '千機子').length, 1);
  assert.equal([...w.protos.values()].filter((p) => p.kind === 'npc' && p.name === '彩流罌').length, 1);

  // 柳水兒、石昆不重複建角且已補齊天雲／廣寒對話
  assert.equal([...w.protos.values()].filter((p) => p.kind === 'npc' && p.name === '柳水兒').length, 1);
  assert.equal([...w.protos.values()].filter((p) => p.kind === 'npc' && p.name === '石昆').length, 1);
  assert.match(w.protos.get('w-lingjie-tianyuan/liushuier').ask['廣寒界|避空傘|金都禁靈陣|彩流罌|天雲'], /避空傘/);
  assert.match(w.protos.get('w-lingjie-tianyuan/shikun').ask['廣寒界|段天刃|石繭|元磁神光|龍首玲瓏鑰'], /龍首玲瓏鑰/);
});

test('v157 八件原著法寶閉環：原型、FABAO_EFFECTS、輪盤登記、掉落或劇情來源與實戰觸發', async () => {
  const w = pureWorld();
  const c = await mkChar(w, 'vtianyfaba', '法寶測試');
  const p = c.player;
  const F = w.d.fanren;
  w.d.leveling.setLevel(p, 1500);

  const fabaoIds = ['bikong-san', 'tiangang-yin', 'jinglin-dun', 'tianwai-mojia', 'taiyi-qingshan', 'wanjian-tu', 'jindu-jinling-pan', 'xuanguang-ren'];
  assert.equal(V157_ITEMS.length, 23, '應註冊 23 件原著物品原型');

  const allDropItems = new Set();
  for (const pr of w.protos.values()) {
    for (const d of pr.drops || []) allDropItems.add(d.item);
  }
  const allStoryRewards = new Set();
  for (const s of V157_STORIES) {
    for (const st of s.steps) for (const it of st.reward?.items || []) allStoryRewards.add(it);
  }

  for (const key of fabaoIds) {
    const fullId = `w-lingjie-canon/${key}`;
    assert.ok(w.protos.has(fullId), `法寶原型 ${fullId} 存在`);
    assert.ok(FABAO_EFFECTS[key], `FABAO_EFFECTS[${key}] 存在`);
    assert.ok(LINGJIE_EXTRA_WHEEL.some((e) => e.id === key && e.item === key), `LINGJIE_EXTRA_WHEEL 含 ${key}`);
    assert.ok(allDropItems.has(fullId) || allStoryRewards.has(fullId), `${fullId} 應有 Boss 掉落或劇情獎勵`);
  }

  // 實測祭入「太乙青山」與「萬劍圖」並觸發出手
  F.grantItem(p, 'w-lingjie-canon/taiyi-qingshan', 1);
  F.grantItem(p, 'w-lingjie-canon/wanjian-tu', 1);
  assert.match(strip(F.equipTreasure(p, '太乙青山')), /太乙青山/);
  assert.match(strip(F.equipTreasure(p, '萬劍圖')), /萬劍圖/);
  assert.ok(p.fanren.fabao.wheel.includes('太乙青山'));
  assert.ok(p.fanren.fabao.wheel.includes('萬劍圖'));

  goto(w, p, 'w-lingjie-guanghan/guanghan-gravity-plain');
  const foe = w.room('w-lingjie-guanghan/guanghan-gravity-plain').livings().find((x) => x.protoId === 'w-lingjie-guanghan/yinmu-anshou');
  assert.ok(foe);
  const beforeHp = foe.hp;
  F.fireTreasure(p, foe, { id: 'wanjian-tu', name: '萬劍圖', effect: FABAO_EFFECTS['wanjian-tu'] }, w.d.combat);
  assert.ok(foe.hp < beforeHp, '萬劍圖應對銀目暗獸造成實際傷害');
});

test('v157 三具原著傀儡閉環：解鎖門檻、puppet recruit 娃娃、deploy、水璃珠加成、減傷與反彈', async () => {
  const w = pureWorld();
  const c = await mkChar(w, 'vtianypup', '傀儡測試');
  const p = c.player;
  const F = w.d.fanren;
  const Lw = w.d.leveling;

  for (const id of ['wawa-kuilei', 'wangu-qianji', 'xuanjing-zhenkui']) {
    assert.ok(LINGJIE_UNITS.some((u) => u.id === id), `LINGJIE_UNITS 含 ${id}`);
  }

  // 境界不足與未解鎖阻擋
  Lw.setLevel(p, 987);
  assert.match(F.unitLockReason(p, resolveUnitEntry('wawa-kuilei')), /境界不足/);
  Lw.setLevel(p, 1400);
  assert.match(F.unitLockReason(p, resolveUnitEntry('wawa-kuilei')), /尚未取得/);
  assert.match(F.unitLockReason(p, resolveUnitEntry('wangu-qianji')), /尚未取得/);
  assert.match(F.unitLockReason(p, resolveUnitEntry('xuanjing-zhenkui')), /尚未取得/);

  // 在天晶城向甲天木 puppet recruit 娃娃
  goto(w, p, 'w-lingjie-xuetian/tianjing-city');
  const rec = strip(F.recruitPuppet(p, '娃娃'));
  assert.match(rec, /認主傀儡・通靈傀儡・娃娃/);
  assert.equal(F.unitLockReason(p, resolveUnitEntry('wawa-kuilei')), null);

  // 持有核心解鎖萬古千機戰傀與晶族玄晶陣傀
  F.grantItem(p, 'w-lingjie-canon/wangu-puppet-core', 1);
  F.grantItem(p, 'w-lingjie-canon/xuanjing-puppet-core', 1);
  assert.equal(F.unitLockReason(p, resolveUnitEntry('wangu-qianji')), null);
  assert.equal(F.unitLockReason(p, resolveUnitEntry('xuanjing-zhenkui')), null);

  // 部署 3 具傀儡並驗輸出、水璃珠強化、減傷與反傷
  assert.match(strip(F.deploy(p, '1 娃娃')), /通靈傀儡・娃娃/);
  const baseOut = F.puppetOutgoingMultiplier(p, null, 'spells');
  assert.ok(Math.abs(baseOut - 1.06) < 1e-6, `娃娃基礎增傷應為 1.06，實得 ${baseOut}`);
  F.grantItem(p, 'w-lingjie-canon/shuilizhu', 1);
  const beadOut = F.puppetOutgoingMultiplier(p, null, 'spells');
  assert.ok(Math.abs(beadOut - 1.10) < 1e-6, `持水璃珠後娃娃增傷應為 1.10，實得 ${beadOut}`);

  assert.match(strip(F.deploy(p, '2 萬古千機戰傀')), /萬古千機戰傀/);
  assert.match(strip(F.deploy(p, '3 晶族玄晶陣傀')), /晶族玄晶陣傀/);
  const inc = F.puppetIncomingMultiplier(p, null, {});
  assert.ok(Math.abs(inc - 0.92 * 0.94) < 1e-6, `萬古與玄晶疊加承傷應為 ${0.92 * 0.94}，實得 ${inc}`);
  assert.equal(F.puppetReflect(p, null, 1000), 120, '單獨玄晶陣傀應反彈 12%');
  assert.match(strip(F.deploy(p, '4 紫血傀儡')), /紫血傀儡/);
  assert.equal(F.puppetReflect(p, null, 1000), 300, '紫血＋玄晶疊加反彈上限應為 30%');

  goto(w, p, 'w-lingjie-xuetian/jiaomo-outpost');
  const spy = w.room('w-lingjie-xuetian/jiaomo-outpost').livings().find((x) => x.protoId === 'w-lingjie-xuetian/jiaochi-spy');
  const autos = F.puppetAuto(p, spy, w.d.combat);
  assert.ok(autos.some((a) => a.unit === 'wawa-kuilei' && /白蛇冰絲斬|水璃冰瀾波|通靈化影閃/.test(a.skill)));
  assert.ok(autos.some((a) => a.unit === 'wangu-qianji' && /千機連弩陣|萬古玄罡砲|機關裂陣衝/.test(a.skill)));
  assert.ok(autos.some((a) => a.unit === 'xuanjing-zhenkui' && /萬棱折光破|玄晶禁靈鎖|石繭重壁震/.test(a.skill)));
});

test('v157 四條原著劇情線零空殼、實測推進兩條劇情線並驗存讀檔保留', async () => {
  const w = pureWorld();
  const c = await mkChar(w, 'vtianyqst', '劇情測試');
  const p = c.player;
  const S = w.d.story;
  w.d.leveling.setLevel(p, 1600);

  assert.equal(V157_STORIES.length, 4);
  for (const s of V157_STORIES) {
    const line = S.lines.get(s.id);
    assert.ok(line, `劇情 ${s.id} 應已註冊`);
    for (const st of line.steps) {
      assert.ok(['ask', 'kill', 'duel'].includes(st.goal.type), `${s.id} 步驟不可為空殼 room：${st.goal.type}`);
      if (st.goal.type === 'ask') {
        const npcPr = w.protos.get(st.goal.npc);
        assert.ok(npcPr, `步驟 NPC ${st.goal.npc} 存在`);
        const firstTopic = String(st.goal.topic).split('|')[0];
        const matched = Object.keys(npcPr.ask || {}).some((k) => k.split('|').includes(firstTopic));
        assert.ok(matched, `${st.goal.npc} 缺少對應 ask 主題 ${firstTopic}`);
      }
    }
  }

  // 實測完整推進劇情線一：《火瑚歸途・綠光城與通靈傀儡娃娃》
  goto(w, p, 'w-lingjie-xuetian/huoyang-altar');
  await c.cmd('ask 火陽族長老 about 火瑚');
  assert.ok(p.quests.lines['w-lingjie-tianyun-huoyang'], '應成功接取火瑚歸途');
  await c.cmd('ask 青筱 about 空雲晶');
  assert.equal(p.quests.lines['w-lingjie-tianyun-huoyang'].step, 1);
  S.onKill(p, { protoId: 'w-lingjie-xuetian/wuluo-remnant' });
  assert.equal(p.quests.lines['w-lingjie-tianyun-huoyang'].step, 2);
  goto(w, p, 'w-lingjie-xuetian/tianyun-border-gate');
  await c.cmd('ask 大頭人 about 廣寒令');
  assert.equal(p.quests.lines['w-lingjie-tianyun-huoyang'].step, 3);
  S.onKill(p, { protoId: 'w-lingjie-xuetian/jiaochi-spy' });
  assert.equal(p.quests.lines['w-lingjie-tianyun-huoyang'].step, 4);
  goto(w, p, 'w-lingjie-fengyuan-clans/yuncheng-teleport-array');
  await c.cmd('ask 青族聯體衛 about 凝神歸一術');
  assert.equal(p.quests.lines['w-lingjie-tianyun-huoyang'].step, 5);
  goto(w, p, 'w-lingjie-xuetian/tianyun-sacred-market');
  await c.cmd('ask 墨綠族掌櫃 about 十三族');
  assert.equal(p.quests.lines['w-lingjie-tianyun-huoyang'].step, 6);
  goto(w, p, 'w-lingjie-xuetian/tianjing-city');
  await c.cmd('ask 甲天木 about 娃娃');
  assert.ok(p.quests.linesDone.includes('w-lingjie-tianyun-huoyang'), '火瑚歸途應已完成');
  assert.ok(w.d.fanren.findItemInInv(p, 'wawa-core'), '應獲得通靈白蛇傀儡盒（娃娃）');
  assert.ok(w.d.fanren.findItemInInv(p, 'jinglin-dun'), '應獲得晶鱗盾');

  // 實測完整推進劇情線四：《伏蛟城易寶・血影向之禮與十三族合陣抗角蚩》
  goto(w, p, 'w-lingjie-xuetian/tianyun-crystal-throne');
  await c.cmd('ask 翁前輩 about 伏蛟城');
  assert.ok(p.quests.lines['w-lingjie-tianyun-fujiao'], '應成功接取伏蛟城易寶線');
  S.onKill(p, { protoId: 'w-lingjie-guanghan/wangji-anshou' });
  await c.cmd('ask 翁前輩 about 冰魄');
  goto(w, p, 'w-lingjie-xuetian/tianyun-crystal-palace');
  await c.cmd('ask 千機子 about 易寶');
  assert.ok(w.d.fanren.findItemInInv(p, 'wangu-puppet-core'), '應獲得萬古千機傀儡核心');
  goto(w, p, 'w-lingjie-xuetian/tianyun-sacred-market');
  await c.cmd('ask 向之禮 about 血影');
  S.onKill(p, { protoId: 'w-lingjie-xuetian/xueying-xiangzhili' });
  goto(w, p, 'w-lingjie-xuetian/tianyun-border-gate');
  await c.cmd('ask 陸道友 about 前線');
  S.onSparWin(p, { protoId: 'w-lingjie-xuetian/sha-furen' });
  assert.ok(p.quests.linesDone.includes('w-lingjie-tianyun-fujiao'), '伏蛟城易寶線應已完成');
  assert.ok(w.d.fanren.findItemInInv(p, 'xuanjing-puppet-core'), '應獲得晶族玄晶陣傀核心');

  // 驗證存讀檔保留劇情完成紀錄
  const saved = JSON.parse(JSON.stringify(p.toJSON()));
  assert.ok(saved.quests.linesDone.includes('w-lingjie-tianyun-huoyang'));
  assert.ok(saved.quests.linesDone.includes('w-lingjie-tianyun-fujiao'));
});

test('v157 導引說明：guide tianyun、guide 天雲十三族 與 help tianyun 輸出完整十三族總覽', async () => {
  const w = pureWorld();
  const c = await mkChar(w, 'vtianyguide', '導引測試');
  c.out.length = 0;
  await c.cmd('guide tianyun');
  const gText = strip(c.out.join('\n'));
  assert.match(gText, /天雲十三族完整原著總覽/);
  for (const t of TIANYUN_13_TRIBES) assert.match(gText, new RegExp(t.name));

  c.out.length = 0;
  await c.cmd('guide 天雲十三族');
  assert.match(strip(c.out.join('\n')), /天雲十三族完整原著總覽/);

  c.out.length = 0;
  await c.cmd('help tianyun');
  const hText = strip(c.out.join('\n'));
  assert.match(hText, /萬古千機戰傀/);
  assert.match(hText, /避空傘/);
});
