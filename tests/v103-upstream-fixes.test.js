// v103：移植上游 fss-mud 最新六個修正（e9aa855..d815795）後的回歸：
// ① 越級／跳級先快照戰前等級，跳級後同步武功與經驗；② 單一等級口徑統一 score／realm／hp／vitals；
// ③ 1–9 級小幅越級提示、重複認領提示；④ breakthrough 等級門檻／entryLevel／舊存檔不跳級；
// ⑤ 純靈界跳級與 HUD 同步；⑥ 師門／劇情物面板交付。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { makeWorld, newChar, makeClient, goto } from './helpers.js';
import { fanrenStageOf } from '../core/fanren-realms.js';

const strip = (t) => String(t || '').replace(/\{[A-Z]+\}/g, '');
const setFighter = (p, n = 66) => {
  p.skills = { force: n, dodge: n, parry: n, unarmed: n, 'taiyi-force': n, 'liuyun-step': n, 'liuyun-palm': n };
  p.enabled = { force: 'taiyi-force', dodge: 'liuyun-step', parry: 'liuyun-palm', unarmed: 'liuyun-palm' };
};
const killMob = (w, c, level, name = '艾德蒙') => {
  const boss = w.clone('w-xiake/mao-shiba');
  boss.name = name; boss.level = level; boss.moveTo(c.player.room()); boss.hp = 1;
  c.clear();
  w.d.combat.die(boss, c.player);
  return strip(c.text());
};

test('v103 越級跳級快照：p.level=null、武功 cap 超前 105 但實戰 71，擊敗 L100 應 L71→L79 並減半同步 power 75', async () => {
  const w = makeWorld();
  const c = await newChar(w, 'jumpsnap', '快照修士');
  const p = c.player, L = w.d.leveling;
  setFighter(p, 66);
  p.level = null;
  p.exp = L.expForCap(p, 105);
  assert.equal(w.d.skills.power(p), 71, '起始實戰戰力 71');
  assert.ok(w.d.skills.cap(p) >= 105, '經驗超前讓技能上限 105');
  const out = killMob(w, c, 100, '艾德蒙');
  assert.equal(p.level, 79, '以戰前實戰 71 起算：diff29→floor(8.7)=+8→L79，不被 cap105 卡住');
  assert.equal(w.d.skills.power(p), 75, '跳級後已學基本功與已激發特殊功增幅減半（71+floor(8×0.5)=75）');
  assert.ok(w.d.skills.cap(p) >= 79);
  assert.ok(Object.values(p.skills).some((v) => v > 66), '基本功或已激發特殊功實際提升');
  assert.ok(p.exp >= L.expForCap(p, 79), 'exp 補至 L79 技能上限下限');
  assert.match(out, /【越級成功・臨陣頓悟】你以 71 級擊敗高出 29 級的 艾德蒙（100 級），連升 8 級（L71 → L79/);
});

test('v103 越級跳級快照：戰前 L71 打 L120 得 +14→L85，不被本場 reward 新經驗灌水；同目標重複有明確提示', async () => {
  const w = makeWorld();
  const c = await newChar(w, 'jumpwave', '頓悟修士');
  const p = c.player, L = w.d.leveling;
  setFighter(p, 66);
  p.level = null;
  p.exp = L.expForCap(p, 71);
  assert.equal(w.d.skills.power(p), 71);
  const out1 = killMob(w, c, 120, '艾德蒙');
  assert.equal(p.level, 85, '71 打 120：floor(49×0.30)=14 → L85');
  assert.equal(w.d.skills.power(p), 78, '跳級武功戰力增幅減半（71+floor(14×0.5)=78）');
  assert.equal(L.levelOf(p), 85);
  assert.match(out1, /L71 → L85/);
  const saved = p.level;
  const out2 = killMob(w, c, 120, '艾德蒙');
  assert.equal(p.level, saved, '同一大境界同一 protoId 不再重複跳級');
  assert.match(out2, /已領取越級頓悟/);
  assert.match(out2, /越級頓悟已認領/);
  assert.match(out2, /同一對手每個大境界只觸發一次/);
  assert.match(out2, /常規戰鬥經驗/);
});

test('v103 單一小幅越級提示：1–2 級告知未達門檻、3–9 級顯示倍率；越級傷害占比不足仍拒絕', () => {
  const w = makeWorld();
  const L = w.d.leveling;
  const msgs = [];
  const mk = (id) => ({ isPlayer: true, world: w, id, skills: {}, exp: 0, level: 100, tell(t) { msgs.push(t); } });
  let p = mk('small-a');
  let r = L.onEnemyDefeated(p, { name: '甲', protoId: 'small-1', level: 102 }, 1, { fromCombat: true, playerLevel: 100 });
  assert.equal(r.overleveled, true);
  assert.equal(p.level, 100);
  assert.match(strip(msgs.at(-1)), /【越級成功】你以 100 級擊敗高出 2 級的 甲（102 級）（10 級內小幅越級，不觸發平均數跳級）/);
  p = mk('small-b');
  r = L.onEnemyDefeated(p, { name: '乙', protoId: 'small-2', level: 106 }, 1, { fromCombat: true, playerLevel: 100 });
  assert.equal(r.overleveled, true);
  assert.equal(r.multiplier, 2);
  assert.match(strip(msgs.at(-1)), /高出 6 級的 乙（106 級），觸發小幅越級歷練加成（經驗 ×2）/);
  p = mk('small-c');
  r = L.onEnemyDefeated(p, { name: '丙', protoId: 'small-3', level: 120 }, 0.29, { fromCombat: true, playerLevel: 100 });
  assert.equal(r.reason, 'low_share');
  assert.equal(r.leaped, false);
  assert.equal(p.level, 100);
  assert.match(strip(msgs.at(-1)), /未觸發越級頓悟.*29%.*30%/);
});

test('v103 方案A單一等級顯示：L71→L79 後 score／hp／realm／vitals 同口徑為練氣中期 L79，fanren.levelOf 不被 exp 拉高', async () => {
  const w = makeWorld();
  const c = await newChar(w, 'hudplan', '單一口徑');
  const p = c.player, L = w.d.leveling;
  p.realm = 3; // 舊存檔破境第 3 階；basicBonus +25% 下 61 級武功正好戰力 71
  setFighter(p, 61);
  p.level = null;
  p.exp = L.expForCap(p, 547);
  assert.equal(w.d.skills.power(p), 71);
  killMob(w, c, 100, '艾德蒙');
  assert.equal(p.level, 79);
  assert.equal(w.d.skills.power(p), 75);
  assert.equal(w.d.fanren.levelOf(p), 79, '不再被高額 exp 錯拉成築基');
  assert.equal(w.d.fanren.stageOf(p), '練氣中期');
  const scoreOut = strip(await c.cmd('score'));
  const realmOut = strip(await c.cmd('realm'));
  const hpOut = strip(await c.cmd('hp'));
  assert.match(scoreOut, /境界：練氣中期・L79（鎖頂 L458）/);
  assert.match(scoreOut, /等級：79（當前境界上限 L458；輸入 realm 查看破境進度）/);
  assert.match(realmOut, /目前境界與等級：練氣中期・L79 \/ 鎖頂 L458/);
  assert.match(hpOut, /等級 79/);
  w.d.login.sendVitals(p);
  const v = c.data.filter((d) => d.type === 'vitals').pop().obj;
  assert.equal(v.realm, '練氣中期');
  assert.equal(v.power, 79);
});

test('v103 突破門檻與舊存檔：等級不足擋下、達門檻破境以 entryLevel 起跳並同步武功；舊存檔登入補武功、無落地等級不跳級', async () => {
  const w = makeWorld();
  const c = await newChar(w, 'btgate', '衝擊結丹');
  const p = c.player, L = w.d.leveling;
  p.realm = 2;
  p.level = 100;
  p.exp = L.expForCap(p, 500);
  p.maxNeiliBase = 5000;
  setFighter(p, 300);
  const pill = w.protos.get('w-fanren-human/zhuji-dan') || w.protos.get('common/jindan-pill');
  assert.ok(pill, '築基丹或凝金丹原型存在');
  w.clone(pill.id).moveTo(p);
  p.hp = p.maxHp;
  const blocked = strip(await c.cmd('breakthrough'));
  assert.equal(p.realm, 2, '等級門檻不足不得突破');
  assert.match(blocked, /等級需要達 L458/);
  p.level = 458;
  p.trialPassed = 'jindan';
  p.hp = p.maxHp;
  const orig = w.rng.chance;
  w.rng.chance = () => true;
  try {
    const out = strip(await c.cmd('breakthrough'));
    assert.equal(p.realm, 3);
    assert.equal(p.level, 464, 'L458 破境解鎖 entryLevel459，再 +5 級灌體至 L464');
    assert.ok(w.d.skills.power(p) >= 464, `破境後武功同步至 L464，實際 ${w.d.skills.power(p)}`);
    assert.match(out, /突破到了「金丹」境界/);
    assert.match(out, /L458 → L464/);
    assert.match(strip(await c.cmd('realm')), /目前境界與等級：結丹初期・L464 \/ 鎖頂 L665/);
    const sc = strip(await c.cmd('score'));
    assert.match(sc, /境界：結丹初期・L464（鎖頂 L665）/);
    assert.match(sc, /當前境界上限 L665/);
  } finally { w.rng.chance = orig; }

  // 舊存檔：p.realm=3、p.level=85、武功仍 71；登入自動補武功，但不因舊 realm=3 跳到元嬰。
  const w2 = makeWorld();
  const c2 = await newChar(w2, 'oldsave', '舊存檔');
  const p2 = c2.player;
  p2.realm = 3;
  setFighter(p2, 61);
  p2.level = 85;
  p2.exp = w2.d.leveling.expForCap(p2, 547);
  assert.equal(w2.d.skills.power(p2), 71);
  w2.d.login.sendVitals(p2);
  let vit = c2.data.filter((d) => d.type === 'vitals').pop().obj;
  assert.equal(vit.realm, '練氣中期');
  assert.equal(vit.power, 85);
  const btEarly = strip(await c2.cmd('breakthrough'));
  assert.match(btEarly, /突破到築基境界/);
  assert.match(btEarly, /等級需要達 L229（目前 L85）/);
  await c2.cmd('quit');
  const c3 = makeClient(w2);
  await c3.cmd('oldsave');
  await c3.cmd('abcde');
  const p3 = c3.player;
  assert.equal(w2.d.skills.power(p3), 85, '重登後自動補齊落後武功');
  vit = c3.data.filter((d) => d.type === 'vitals').pop().obj;
  assert.equal(vit.realm, '練氣中期');
  assert.equal(vit.power, 85);
  // 舊存檔無 p.level 時破境緩衝不憑空寫入等級。
  const p4 = { isPlayer: true, world: w2, id: 'legacy-null', skills: {}, exp: 0, level: null, tell() {} };
  assert.equal(w2.d.leveling.onRealmBreakthrough(p4).skipped, true);
  assert.equal(p4.level, null);
});

test('v103 純靈界：跳級後武功／HUD／vitals 同為練氣初期；setLevel 高階後 display 為化神初期 L987（非舊 power 5）', async () => {
  // 借用同目錄 v22 的純靈界世界建構（共用 helper makeWorld 也可，但明確以 pureLingjie 載入）。
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'purehud', '靈界面板', '20 20 20 20', '3');
  const p = c.player;
  assert.equal(p.level, 1);
  assert.equal(w.d.leveling.levelOf(p), 1, '靈界主等級以 p.level 權威，不被初始武功戰力 5 蓋成 L5');
  const uiSects = w.d.ui.sects(p);
  assert.equal(uiSects.totalSlots, 11, 'v129 三界總名額：人界 4＋靈界 4＋仙界 3＝11');
  assert.equal(uiSects.worlds.length, 3);
  assert.equal(uiSects.worlds[0].count, 34);
  assert.equal(uiSects.worlds[0].name, '凡人修仙傳・人界篇');
  assert.equal(uiSects.worlds[1].count, 38);
  assert.equal(uiSects.worlds[1].name, '凡人修仙傳・靈界篇');
  assert.equal(uiSects.here, '凡人修仙傳・靈界篇');
  assert.equal(uiSects.sects.length, 111);
  assert.ok(uiSects.sects.every((s) => s.rank1.length >= 1), '每個師門都有入門師父可前往');
  const famHelp = strip(await c.cmd('help family'));
  assert.ok(famHelp.split('\n').length < 30, 'help family 無參數維持精簡不洗版');
  assert.match(famHelp, /最多同時保有 11 門/);
  assert.match(famHelp, /sect/);
  const famTaiji = strip(await c.cmd('help family 太一'));
  assert.match(famTaiji, /太一門/);
  const boss = w.clone('w-lingjie-mortal/wild-boar');
  boss.name = '試煉野山豬'; boss.level = 30; boss.moveTo(p.room()); boss.hp = 1;
  c.clear();
  w.d.combat.die(boss, p);
  assert.equal(p.level, 9, 'L1 打 L30：diff29→floor(8.7)=+8→L9');
  assert.equal(w.d.skills.power(p), 7, '跳級同時將靈界基本功減半拉升（5+floor(4×0.5)=7）');
  assert.equal(w.d.leveling.levelOf(p), 9);
  assert.equal(w.d.fanren.levelOf(p), 9);
  assert.equal(w.d.fanren.stageOf(p), '凡人中期');
  assert.match(strip(c.text()), /【越級成功・臨陣頓悟】你以 1 級擊敗高出 29 級的 試煉野山豬（30 級），連升 8 級（L1 → L9/);
  const sc1 = strip(await c.cmd('score'));
  assert.match(sc1, /境界：凡人中期・L9（鎖頂 L19）/);
  assert.match(sc1, /等級：9（當前境界上限 L19/);
  assert.match(strip(await c.cmd('hp')), /等級 9/);
  assert.match(strip(await c.cmd('realm')), /目前境界與等級：凡人中期・L9 \/ 鎖頂 L19/);
  let vit = c.data.filter((d) => d.type === 'vitals').pop().obj;
  assert.equal(vit.realm, '凡人中期');
  assert.equal(vit.power, 9);

  // 靈界預設飛昇／直接設定 L987：HUD、status、vitals 全數改為化神初期而不是武功估值。
  w.d.fanren.setLevel(p, 987);
  assert.equal(p.level, 987);
  assert.ok(w.d.skills.power(p) > 15, '高階設定亦會把已學基本功同步拉高');
  assert.equal(w.d.fanren.levelOf(p), 987);
  assert.equal(fanrenStageOf(987), '化神初期');
  const sc2 = strip(await c.cmd('score'));
  assert.match(sc2, /境界：化神初期/);
  assert.match(sc2, /等級：987（當前境界上限 L1110/);
  assert.match(strip(await c.cmd('realm')), /目前境界與等級：化神初期・L987 \/ 鎖頂 L1110/);
  w.d.login.sendVitals(p);
  vit = c.data.filter((d) => d.type === 'vitals').pop().obj;
  assert.equal(vit.realm, '化神初期');
  assert.equal(vit.power, 987);
});

test('v103 介面交付：網頁師門分頁／搜尋／師父前往與小地圖 masterNames，dist 重建後包含相同標記', async () => {
  // 共享世界：UI 師門名額／清單依實際載入內容（人界 13／97 派；加載靈界後 17／119 派）。
  const w = makeWorld();
  const c = await newChar(w, 'uisects', '介面師門');
  const p = c.player;
  // 劇情發放、後續要 give 交出的憑證物：第一次建立劇情索引時自動標 quest／value 0，堵住「賣掉→補發→再賣」。
  const storyLines = w.d.story.lines;
  assert.equal(storyLines.size, 118);
  assert.equal(w.d.story.isStoryVoucher('w-xiake/liaodong-blade-letter'), true, '遼東刀約密函屬於劇情發放且後續 give 交出的憑證');
  const tokenProto = w.protos.get('w-xiake/liaodong-blade-letter');
  assert.ok(tokenProto.flags.includes('quest'), '憑證物原型標記 quest');
  assert.equal(tokenProto.value, 0, '憑證物原型價值 0');
  assert.equal(w.clone('w-xiake/liaodong-blade-letter').has('quest'), true, '發放到背包後仍不可賣／丟');
  assert.equal(w.d.story.isStoryVoucher('w-fengyun/modao-manual'), false, 'collect-only 獎品秘笈不回收');
  assert.equal(w.protos.get('w-fengyun/modao-manual').flags?.includes('quest') || false, false, '獎品不標 quest');
  assert.equal(w.d.story.isStoryVoucher('common/salve'), false);
  assert.equal(w.clone('common/salve').has('quest'), false, '一般消耗品不受影響');
  let us = w.d.ui.sects(p);
  assert.equal(us.totalSlots, 13);
  assert.equal(us.sects.length, 97);
  assert.equal(us.worlds.length, 11);
  goto(w, p, 'capital/training-yard');
  const oldMap = w.d.ui.map(p);
  const yard = oldMap.rooms.find((r) => r.id === 'capital/training-yard');
  assert.equal(yard?.hasMaster, true);
  assert.ok(yard?.masterNames?.some((n) => n.includes('道格拉斯')), '共享小地圖房間附師父名稱');
  w.d.lingjie.startAscended(p, 'zhen');
  us = w.d.ui.sects(p);
  assert.equal(us.totalSlots, 17, '共享世界同時載入人界＋靈界：13＋4 名額');
  assert.equal(us.sects.length, 133);
  assert.equal(us.worlds.length, 12);

  const client = await fs.readFile(new URL('../web/client.js', import.meta.url), 'utf8');
  const css = await fs.readFile(new URL('../web/client.css', import.meta.url), 'utf8');
  const html = await fs.readFile(new URL('../web/fanren.html', import.meta.url), 'utf8');
  for (const marker of ['S.sects', 'renderSects', 'sect-search', 'sect-masters', '查看文字詳情', 'masterNames', 'hasMaster']) {
    assert.ok(client.includes(marker), `client.js 包含 ${marker}`);
  }
  assert.match(css, /\.sect-search\s*\{/);
  assert.match(css, /\.sect-master\s*\{/);
  assert.match(html, /id="tab-sects"[^>]*>師門<\/button>/);
  assert.match(html, /id="tp-sects"/);
  const dist = await fs.readFile(new URL('../dist/fanren-mud.html', import.meta.url), 'utf8');
  for (const marker of ['id="tab-sects"', 'id="tp-sects"', 'renderSects', 'sect-search', '查看文字詳情', '已領取越級頓悟', '同步拉升武功']) {
    assert.ok(dist.includes(marker), `dist/fanren-mud.html 含 ${marker}`);
  }
  assert.ok(dist.length > 1_500_000, 'dist 為完整獨立純靈界檔（v2.4 已剔除舊模組與舊主線）');
});
