// v102 同步修漏洞：
// ① 預設玩家 p.level=null 不再跳過等級／跳級／經驗倍率；跳級後 exp 與技能上限同步。
// ② 法提瑪／式神／寵物／傀儡／結盟 sim 的傷害與擊殺歸屬主人。
// ③ 多師門任務按 family 分組並存、各自推進、可指定取消、任務欄／score／登入提示。
// ④ 招名更名集中於全部武功檔合併後執行，validator 檢查全域招式重名；舊存檔重載即見新名。
// ⑤ 靈界同一世界開放 4 門師門名額，第五門才拒絕。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { Player } from '../core/entity.js';
import { expForCap, expForLevel } from '../core/daemons/leveling.js';
import { sectLimit, SECT_TOTAL_SLOTS, TOTAL_SECT_SLOTS, LINGJIE_SECT_SLOTS } from '../core/realms.js';
import { applyAllPerformRenames, PERFORM_PATCHES } from '../core/content/perform-renames.js';
import { EXTRA_SECT_ARTS } from '../core/content/extra-sects.js';
import { JINYONG_ARTS } from '../core/content/jinyong-arts.js';
import { FENGYUN_ARTS2 } from '../core/content/fengyun-arts2.js';
import { GULONG_ARTS } from '../core/content/gulong-arts.js';
import { FANREN_ARTS } from '../core/content/fanren-arts.js';

const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');

test('預設玩家 p.level=null：以技能 cap 參與越級／跳級、補齊經驗、重複目標有提示', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  const L = w.d.leveling;
  assert.equal(p.level, null);
  assert.equal(L.isActive(p), true, 'p.level=null 不再是停用等級進度的理由');
  assert.equal(L.levelOf(p), Math.round(w.d.skills.power(p)), 'v101 單一口徑：預設等級與實戰武功戰力同源');
  assert.equal(L.smallGapMultiplier(p, { level: L.levelOf(p) + 6 }), 2.0, '小幅越級倍率不再因 null 被跳過');

  // 反函數驗證：expForCap 補完後 skills.cap(p) >= 目標等級，且少 1 點經驗就不足（最低經驗下限）。
  p.attrs.int = 23;
  for (const lv of [11, 85, 200]) {
    const need = expForCap(lv, p);
    assert.equal(expForLevel(p, lv), need);
    p.exp = need;
    assert.ok(w.d.skills.cap(p) >= lv, `expForCap(${lv}) 足以下限：cap=${w.d.skills.cap(p)}`);
    if (need > 0) {
      p.exp = need - 1;
      assert.ok(w.d.skills.cap(p) < lv, `expForCap(${lv}) 是最低經驗（少 1 不足）`);
    }
  }
  p.exp = 32415;
  const beforeLv = L.levelOf(p);
  const beforeExp = p.exp;
  const npc = w.clone('w-xiake/mao-shiba');
  npc.level = 140;
  npc.moveTo(p.room());
  npc.hp = 1;
  w.d.combat.die(npc, p);
  assert.ok(p.level > beforeLv, `預設玩家真實擊殺也要跳級（${beforeLv} → ${p.level}）`);
  assert.ok(p.exp >= expForCap(p.level, p), '跳級後 exp 至少補到新等級下限');
  assert.ok(w.d.skills.cap(p) >= p.level, `等級與技能上限同步：L${p.level} cap ${w.d.skills.cap(p)}`);
  assert.ok(p.exp > beforeExp);
  assert.deepEqual(p.leapfrogClaimed.lianqi_zhuji, ['w-xiake/mao-shiba']);

  // 同一對手同境界再殺：不重複跳級，且不是靜默無反應。
  const lvAfter = p.level;
  const again = w.clone('w-xiake/mao-shiba');
  again.level = 220;
  again.moveTo(p.room());
  again.hp = 1;
  c.clear();
  w.d.combat.die(again, p);
  assert.equal(p.level, lvAfter, '已認領目標不再跳級');
  assert.match(strip(c.text()), /越級頓悟已認領/);
  assert.match(strip(c.text()), /同一對手每個大境界只觸發一次/);
  // 另一境界（L459+）同一 protoId 仍可重新認領。
  p.level = 459;
  L.syncExpFloor(p);
  const third = w.clone('w-xiake/mao-shiba');
  third.level = 520;
  third.moveTo(p.room());
  third.hp = 1;
  w.d.combat.die(third, p);
  assert.ok(p.leapfrogClaimed.jiedan?.includes('w-xiake/mao-shiba'), '換大境界後同目標可再跳一次');
});

test('戰鬥傷害歸屬：owner／master／ally leader 的所有物都算在玩家頭上，不稀釋 30% 跳級占比', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  const L = w.d.leveling;
  L.setLevel(p, 100);
  const npc = w.clone('w-xiake/mao-shiba');
  npc.level = 130;
  npc.hp = npc.maxHp;
  npc.moveTo(p.room());

  const fatima = w.clone('w-xiake/mao-shiba'); fatima.isFatima = true; fatima.owner = p;
  const shikigami = w.clone('w-xiake/mao-shiba'); shikigami.owner = p;
  const pet = w.clone('w-xiake/mao-shiba'); pet.master = p;
  const allySim = w.clone('w-xiake/mao-shiba'); allySim.sim = { sect: 'knight' }; allySim.ally = { leader: p };
  const foreign = w.clone('w-xiake/mao-shiba');
  for (const [who, amount] of [[fatima, 40], [shikigami, 60], [pet, 80], [allySim, 100], [foreign, 100]]) {
    w.d.combat.receiveDamage(npc, amount, who);
  }
  assert.equal(npc.damageTotal, 380);
  assert.equal(npc.damageBy[p.id], 280, '主人四種來源合計 280，不是 other');
  assert.equal(npc.damageBy.other, 100, '真外人只有 foreign');
  // 玩家占 280/380 ≈73.7% ≥30%，最後一擊由寵物完成，也該由主人領到跳級（L130→+?）。
  npc.hp = 1;
  w.d.combat.die(npc, pet);
  assert.ok(p.level > 100, `寵物擊殺亦計入主人越級（L${p.level}）`);
  // 只有 25% 的假玩家傷害：仍不應跳級（避免 other 稀釋後被寵物／主人重複計）。
  const p2 = (await newChar(w)).player;
  L.setLevel(p2, 100);
  p2.leapfrogClaimed = {};
  const t2 = w.clone('w-xiake/mao-shiba'); t2.level = 130; t2.moveTo(p2.room());
  w.d.combat.receiveDamage(t2, 100, p2);
  w.d.combat.receiveDamage(t2, 300, foreign);
  t2.hp = 1;
  w.d.combat.die(t2, p2);
  assert.equal(p2.level, 100, '低占比不跳級');
});

test('多師門任務：p.quests.sects 分組並存、onKill/onGet/onGive 各自推進、日誌／摘要與指定取消', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  const Q = w.d.quest;
  p.ensureSects();
  p.setSect('再戰江湖', 'huashan', 'w-jianghu/ning', 0);
  p.setSect('星團', 'knight', 'capital/huaiyuan', 0);
  p.setSect('風雲城', 'zhonghua', 'w-fengyun/jian-chen', 0);

  // onKill：對所有同目標任務各自推進，訊息標出各門派名。
  Q.setSectQuest(p, { kind: 'kill', target: 'w-xiake/guojing', name: '郭靖', count: 2, n: 0, family: 'huashan', giver: 'w-jianghu/ning' });
  Q.setSectQuest(p, { kind: 'kill', target: 'w-xiake/guojing', name: '郭靖', count: 3, n: 0, family: 'knight', giver: 'capital/huaiyuan' });
  const guojing = w.clone('w-xiake/guojing');
  c.clear();
  Q.onKill(p, guojing);
  assert.equal(p.quests.sects.huashan.n, 1);
  assert.equal(p.quests.sects.knight.n, 1);
  const killText = strip(c.text());
  assert.ok(killText.includes('【師門任務・華山派】郭靖 1/2'));
  assert.ok(killText.includes('【師門任務・格利斯騎士團】郭靖 1/3'));
  p.quests.sects.huashan.n = p.quests.sects.huashan.count;
  Q.onKill(p, guojing);
  assert.equal(p.quests.sects.huashan.n, 2, '已達標的華山任務不再加');
  assert.equal(p.quests.sects.knight.n, 2, '騎士團任務獨立累加');

  // onGet：收集任務只看自己的物品，其他師門任務不受影響。
  Q.setSectQuest(p, { kind: 'collect', item: 'common/beast-hide', name: '獸皮', unit: '張', count: 2, n: 0, family: 'zhonghua', giver: 'w-fengyun/jian-chen' });
  const hide1 = w.clone('common/beast-hide'); hide1.moveTo(p);
  Q.onGet(p, hide1);
  assert.equal(p.quests.sects.zhonghua.n, 1, 'onGet 只更新中華閣的收集任務');
  assert.equal(p.quests.sects.knight.n, 2, 'onGet 不動其他師門的擊殺任務');
  c.clear(); Q.log(p);
  assert.ok(strip(c.text()).includes('指定覆命：'), '未完成任務列指定覆命對象');
  const hide2 = w.clone('common/beast-hide'); hide2.moveTo(p);
  c.clear();
  Q.onGet(p, hide2);
  assert.equal(p.quests.sects.zhonghua.n, 2);
  assert.match(strip(c.text()), /【師門任務・中華閣】獸皮已集齊/);

  // onGive：兩門送信差事，各自只認自己的收件人與密函，各消耗一封。
  Q.setSectQuest(p, { kind: 'deliver', id: 'd1', item: 'common/sect-letter', name: '師門密函', count: 1, n: 0, family: 'knight', target: 'contact-a', toName: '同門甲', giver: 'capital/huaiyuan' });
  Q.setSectQuest(p, { kind: 'deliver', id: 'd2', item: 'common/sect-letter', name: '師門密函', count: 1, n: 0, family: 'huashan', target: 'contact-b', toName: '同門乙', giver: 'w-jianghu/ning' });
  const mailA = w.clone('common/sect-letter'); mailA.moveTo(p);
  const mailB = w.clone('common/sect-letter'); mailB.moveTo(p);
  const npcA = { protoId: 'contact-a', name: '同門甲', say() {} };
  const npcB = { protoId: 'contact-b', name: '同門乙', say() {} };
  assert.equal(Q.onGive(p, npcA, mailA), true);
  assert.equal(p.quests.sects.knight.n, 1);
  assert.equal(p.quests.sects.huashan.n, 0, '交甲信不推進乙的送信任務');
  assert.equal(mailA.env, null, '第一封密函已交出');
  assert.equal(mailB.env, p, '第二封還在身上');
  assert.equal(Q.onGive(p, npcB, mailB), true);
  assert.equal(p.quests.sects.huashan.n, 1);

  // 日誌：共 N 件、逐條門派／進度／指定覆命、已完成高亮。
  c.clear(); Q.log(p);
  const logText = strip(c.text());
  assert.ok(logText.includes('【師門任務（共 3 件）】'));
  assert.ok(logText.includes('【師門・華山派】') && logText.includes('送密函給同門乙 1/1'));
  assert.ok(logText.includes('[已完成・向'));
  assert.ok(logText.includes('【師門・格利斯騎士團】') && logText.includes('【師門・中華閣】'));
  assert.ok(logText.includes('ask') && logText.includes('about 任務'));

  // 摘要：questSummary／score／登入歡迎訊息。
  const summary = Q.sectSummary(p);
  assert.ok(summary.includes('格利斯騎士團（可覆命）'));
  assert.ok(summary.includes('中華閣（2/2）') || summary.includes('中華閣（可覆命）'));
  const score = strip(await c.cmd('score'));
  assert.ok(score.includes(`身負師門：${summary}`), `score 顯示摘要：${summary}`);
  c.clear(); Q.onLogin(p, false);
  assert.ok(strip(c.text()).includes(`身負師門：${summary}`), '登入歡迎訊息提示身負師門');

  // 放棄：多件時不指定只列清單不刪；指定門派只放棄該門；剩一件可 quest cancel 直接放棄。
  c.clear(); await c.cmd('quest cancel');
  let out = strip(c.text());
  assert.ok(out.includes('身負 3 件師門任務') && out.includes('quest cancel <門派名>'));
  assert.deepEqual(Object.keys(p.quests.sects).sort(), ['huashan', 'knight', 'zhonghua']);
  c.clear(); await c.cmd('quest cancel 華山派');
  out = strip(c.text());
  assert.match(out, /放棄了華山派的師門任務/);
  assert.ok(!p.quests.sects.huashan);
  assert.deepEqual(Object.keys(p.quests.sects).sort(), ['knight', 'zhonghua'], '其他師門任務保留');
  await c.cmd('quest cancel 格利斯騎士團');
  assert.deepEqual(Object.keys(p.quests.sects), ['zhonghua'], '剩餘一件');
  c.clear(); await c.cmd('quest cancel');
  out = strip(c.text());
  assert.match(out, /放棄了中華閣的師門任務/);
  assert.deepEqual(Object.keys(p.quests.sects), []);
  assert.equal(p.quests.sect, null);
  assert.equal(Q.sectSummary(p), '');
  // 兩門同時送信：取消／叛出其中一門只能收走自己那一封密函，不可用 protoId 一次清掉全部同款信件。
  Q.setSectQuest(p, { kind: 'deliver', item: 'common/sect-letter', name: '師門密函', count: 1, n: 0, family: 'knight', target: 'x', toName: '甲' });
  Q.setSectQuest(p, { kind: 'deliver', item: 'common/sect-letter', name: '師門密函', count: 1, n: 0, family: 'huashan', target: 'y', toName: '乙' });
  w.clone('common/sect-letter').moveTo(p);
  w.clone('common/sect-letter').moveTo(p);
  const letters = () => p.inv.filter((x) => x.protoId === 'common/sect-letter').length;
  assert.equal(letters(), 2);
  Q.dropSectErrandItems(p, p.quests.sects.knight);
  assert.equal(letters(), 1, '取消騎士團只收走騎士團那一封');
  assert.ok(p.quests.sects.huashan, '華山送信任務仍在');
  Q.dropSectErrandItems(p, p.quests.sects.huashan);
  assert.equal(letters(), 0);
  Q.removeSectQuest(p, 'knight'); Q.removeSectQuest(p, 'huashan');
  // 舊單一欄位存檔遷移＋新格式可持久化。
  const oldData = {
    id: 'old-sect-quest', name: '舊檔修士', gender: 'male', pwHash: 'x', realm: 0, skills: {}, enabled: {}, inventory: [],
    quests: { main: { step: 0, progress: {} }, sect: { kind: 'kill', family: 'huashan', target: 'x', name: '妖獸', count: 3, n: 1 }, bounty: null, done: [] },
  };
  const migrated = Player.fromJSON(w, oldData);
  assert.equal(migrated.quests.sects.huashan?.n, 1);
  assert.equal(migrated.quests.sect?.family, 'huashan');
  const saved = JSON.parse(JSON.stringify(migrated.toJSON()));
  assert.equal(saved.quests.sects.huashan?.family, 'huashan');
  const loaded = Player.fromJSON(w, saved);
  assert.equal(loaded.quests.sects.huashan?.n, 1);
  assert.equal(loaded.quests.sect?.family, 'huashan');
});

test('招名重更名：全部武功合併後統一 apply、核心四派／補遺／修仙全覆蓋、validator 抓全域重名', () => {
  const w = makeWorld();
  assert.deepEqual(w.validate(), [], '正常內容零問題');
  for (const group of ['skills', 'related', 'sect-arts', 'extra-sects', 'jinyong-arts', 'fengyun-arts2', 'gulong-arts', 'fanren']) {
    assert.ok(Object.prototype.hasOwnProperty.call(PERFORM_PATCHES, group), `更名表含 ${group} 群組`);
  }
  const skills = w.content.skills;
  const names = [];
  for (const [art, def] of Object.entries(skills)) for (const [key, pf] of Object.entries(def.performs || {})) names.push(`${art}.${key}:${pf.name}`);
  const plain = names.map((x) => x.split(':').pop());
  assert.equal(new Set(plain).size, plain.length, '全部武功招名唯一');
  assert.equal(skills['knight-shield-bash'].performs.p1.name, '盾牆震擊');
  assert.equal(skills['holy-knight-sword'].performs.p1.name, '聖劍破曉');
  assert.equal(skills['flying-sword'].performs.wanjian.name, '萬劍朝宗');
  assert.equal(FANREN_ARTS['qingyuan-jianjue'].performs.p2.name, '劍影分光術', '修仙武功同享更名');

  // 直接 import 的補遺武功檔亦全在統一表（無目前重名，套用後不變）；合併後一次轉換保持唯一。
  const groups = [EXTRA_SECT_ARTS, JINYONG_ARTS, FENGYUN_ARTS2, GULONG_ARTS, FANREN_ARTS];
  for (const g of groups) {
    for (const d of Object.values(g)) for (const pf of Object.values(d.performs || {})) assert.ok(typeof pf.name === 'string' && pf.name.length > 0);
  }
  assert.equal(applyAllPerformRenames(skills), skills, '統一入口可重複冪等套用');

  // 舊存檔只存技能 id，不存招名；重新讀檔就會從最新武功定義看到新名字。
  const oldSave = { id: 'old-perform-save', name: '舊檔俠客', gender: 'male', pwHash: 'x', realm: 0, exp: 20000, skills: { 'knight-shield-bash': 250, 'holy-knight-sword': 260, 'qingyuan-jianjue': 270 }, enabled: {}, inventory: [] };
  const loaded = Player.fromJSON(w, oldSave);
  const moved = w.d.skills.performsOf(loaded);
  assert.equal(moved.find((x) => x.skill === 'knight-shield-bash' && x.key === 'p1')?.name, '盾牆震擊');
  assert.equal(moved.find((x) => x.skill === 'holy-knight-sword' && x.key === 'p1')?.name, '聖劍破曉');
  assert.equal(moved.find((x) => x.skill === 'qingyuan-jianjue' && x.key === 'p2')?.name, '劍影分光術');
  assert.equal(JSON.stringify(loaded.toJSON()).includes('盾牆震擊'), false, '存檔不快取招名，只存武功 id');

  // 注入重名：validate 必須指出重複與雙方 owner；finally 還原後世界仍乾淨。
  const art = skills['knight-shield-bash'];
  const oldName = art.performs.p1.name;
  try {
    art.performs.p1.name = '聖劍破曉';
    const bad = w.validate();
    assert.ok(bad.some((s) => s.includes('招式名稱重複') && s.includes('聖劍破曉') && s.includes('knight-shield-bash')), `validate 抓到重名：${bad.slice(-3).join('；')}`);
  } finally {
    art.performs.p1.name = oldName;
  }
  assert.deepEqual(w.validate(), []);
});

test('靈界拜師開放同一世界四門名額：可拜四派、第五派拒絕、各派師承與貢獻獨立', async () => {
  assert.equal(LINGJIE_SECT_SLOTS, 4);
  assert.equal(sectLimit('凡人修仙傳・靈界篇'), 4);
  assert.equal(TOTAL_SECT_SLOTS, 17);
  assert.equal(SECT_TOTAL_SLOTS, 13, '舊世界常數維持相容');
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  w.d.lingjie.startAscended(p, 'wind');
  const join = [
    ['w-lingjie-tianyuan/qingming-barracks', '青冥衛巡防執事', 'lj-qingmingwei'],
    ['w-lingjie-leiming/leiming-continent', '雷罡尊者', 'lj-tianlei'],
    ['w-lingjie-tianyuan/baizao-pavilion', '千機老祖', 'lj-baizao'],
    ['w-lingjie-wilds/bahuang-foothill-gate', '真靈王盟接引執事', 'lj-zhenling'],
  ];
  for (const [room, master, family] of join) {
    goto(w, p, room);
    await c.cmd(`bai ${master}`);
    assert.ok(p.sectForFamily(family), `${master} 入門後擁有 ${family}`);
  }
  assert.equal(p.sectList().length, 4, '靈界同一世界可同時拜四門');
  assert.deepEqual(new Set(p.sectList().map((s) => s.family)), new Set(join.map((x) => x[2])));
  assert.equal(p.sectList().find((s) => s.family === 'lj-zhenling')?.region, '凡人修仙傳・靈界篇');
  // 第五門才拒絕，原四門不受影響。
  goto(w, p, 'w-lingjie-mojie/qingyuan-palace');
  let out = strip(await c.cmd('bai 韓立'));
  assert.match(out, /最多可同時拜 4 個師門|已經拜入/);
  assert.equal(p.sectForFamily('lj-qingyuan'), null);
  assert.equal(p.sectList().length, 4);
  // 各門師承可一起保有；score 列出四門與各自師父。
  const score = strip(await c.cmd('score'));
  for (const [, master, family] of join) {
    assert.ok(score.includes(w.d.rank.familyName(family)), `score 列 ${family}`);
    assert.ok(score.includes(master), `score 列師父 ${master}`);
  }
  assert.ok(score.includes('共 4 門'));
  // 叛出一門只移除該門，其餘三門保留（betray 門派名 yes）。
  out = strip(await c.cmd('betray 百造山／千機閣 yes'));
  assert.match(out, /叛出了百造山／千機閣/);
  assert.equal(p.sectForFamily('lj-baizao'), null);
  assert.equal(p.sectList().length, 3);
  // 叛出後可補回第四門；同世界仍不得超額。
  goto(w, p, 'w-lingjie-tianyuan/baizao-pavilion');
  await c.cmd('bai 千機老祖');
  assert.equal(p.sectList().length, 4);
  goto(w, p, 'w-lingjie-mojie/qingyuan-palace');
  out = strip(await c.cmd('bai 韓立'));
  assert.match(out, /最多可同時拜 4 個師門/);
  assert.equal(p.sectList().length, 4);
});
