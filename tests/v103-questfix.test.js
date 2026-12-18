// v103：w-lost 劇情物防誤賣／遺失補發、require 真實來源、擊殺型師門任務指定覆命人。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';

const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');
const countOf = (p, itemId) => p.inv.filter((o) => o.protoId === itemId).length;
const removeAll = (p, itemId) => {
  for (const it of p.inv.filter((o) => o.protoId === itemId)) it.moveTo(null);
};

test('w-lost 血蝠獠牙／地獄火護心鐵：標記 quest、value 0，sell／drop 都不會消失', async () => {
  const w = makeWorld();
  const c = await newChar(w, 'qfixitem', '測試者');
  const p = c.player;
  goto(w, p, 'village/store');
  for (const [itemId, name] of [['w-lost/blood-bat-fang', '血蝠獠牙'], ['w-lost/abyss-iron-plate', '地獄火護心鐵']]) {
    const proto = w.protos.get(itemId);
    assert.equal(proto.value, 0, `${name} value 應為 0`);
    assert.ok(proto.flags.includes('quest'), `${name} 應有 quest flag`);
    w.clone(itemId).moveTo(p);
    const gold = p.gold;
    const sold = await c.cmd(`sell ${name}`);
    assert.match(sold, /不敢收|不收/, `${name} 不可販賣：${sold}`);
    assert.equal(p.gold, gold, '沒有入帳');
    assert.equal(countOf(p, itemId), 1, `${name} 賣不掉`);
    const dropped = await c.cmd(`drop ${name}`);
    assert.match(dropped, /很重要，你捨不得丟/, `${name} 不可丟棄：${dropped}`);
    assert.equal(countOf(p, itemId), 1, `${name} 丟不掉`);
  }
});

test('w-lost-side-weapon：遺失血蝠獠牙後回聖鐘樓問米瑞安可補發，不重複，再交給哈伯特完成', async () => {
  const w = makeWorld();
  const c = await newChar(w, 'qfixwpn', '測試者');
  const p = c.player;
  const lineId = 'w-lost-side-weapon';
  const itemId = 'w-lost/blood-bat-fang';

  goto(w, p, w.d.nav.spawnRoomOf('w-lost/peddler'));
  await c.cmd('ask 哈伯特 about 兵器情報');
  assert.ok(p.quests.lines[lineId], '可在貨棧向哈伯特接取支線');

  goto(w, p, w.d.nav.spawnRoomOf('w-lost/bell-ringer'));
  await c.cmd('ask 米瑞安 about 血壇');
  assert.equal(countOf(p, itemId), 1, '第一步由米瑞安發放獠牙');
  assert.equal(p.quests.lines[lineId].step, 2, 'collect 自動認列，停在第 3 步 give');

  // 模擬物品已不在身上（誤賣、丟棄或遺失）。
  removeAll(p, itemId);
  assert.equal(countOf(p, itemId), 0);
  await c.cmd('ask 米瑞安 about 天氣');
  assert.equal(countOf(p, itemId), 0, '不相關的話題不應補發');
  assert.equal(p.quests.lines[lineId].step, 2);

  const out = await c.cmd('ask 米瑞安 about 血壇');
  assert.match(out, /弄丟了嗎/);
  assert.match(out, /重新取得了血蝠獠牙/);
  assert.equal(countOf(p, itemId), 1, '向原發放者重問相關話題可補發');
  assert.equal(p.quests.lines[lineId].step, 2, 'give 步驟仍需親自交付');

  await c.cmd('ask 米瑞安 about 補發');
  assert.equal(countOf(p, itemId), 1, '已有足夠物品時不重複發放');

  goto(w, p, w.d.nav.spawnRoomOf('w-lost/peddler'));
  await c.cmd('give 血蝠獠牙 to 哈伯特');
  assert.ok(p.quests.linesDone.includes(lineId), '交回獠牙後完成支線');
  assert.equal(countOf(p, itemId), 0);
  assert.ok(countOf(p, 'w-lost/reliquary-staff') >= 1, '取得重鑄獎勵血蝠魔杖');
});

test('w-lost-side-armor：卡在 collect 且遺失地獄火護心鐵時，問哈伯特可補發並自動認列', async () => {
  const w = makeWorld();
  const c = await newChar(w, 'qfixarm', '測試者');
  const p = c.player;
  const lineId = 'w-lost-side-armor';
  const itemId = 'w-lost/abyss-iron-plate';

  goto(w, p, w.d.nav.spawnRoomOf('w-lost/rotar'));
  await c.cmd('ask 羅塔 about 防具情報');
  assert.ok(p.quests.lines[lineId], '可向羅塔接取支線');
  goto(w, p, w.d.nav.spawnRoomOf('w-lost/peddler'));
  await c.cmd('ask 哈伯特 about 戰盔');
  assert.equal(countOf(p, itemId), 1, '第一步由哈伯特發放護心鐵');

  // 模擬存檔停在 collect（第 2 步），但護心鐵已遺失。
  removeAll(p, itemId);
  p.quests.lines[lineId] = { step: 1, n: 0 };
  await c.cmd('ask 哈伯特 about 天氣');
  assert.equal(countOf(p, itemId), 0, '不相關的話題不應補發');
  assert.equal(p.quests.lines[lineId].step, 1, '仍停在 collect');

  const out = await c.cmd('ask 哈伯特 about 補發');
  assert.match(out, /重新取得了地獄火護心鐵/);
  assert.equal(countOf(p, itemId), 1, '以「補發」關鍵字可重新領取');
  assert.equal(p.quests.lines[lineId].step, 2, 'checkCollect 自動認列後進入決鬥步驟');

  // 原話題與物品名也能觸發；每次只在不足時補齊。
  removeAll(p, itemId);
  p.quests.lines[lineId] = { step: 1, n: 0 };
  await c.cmd('ask 哈伯特 about 戰盔');
  assert.equal(countOf(p, itemId), 1);
  assert.equal(p.quests.lines[lineId].step, 2);
  await c.cmd('ask 哈伯特 about 地獄火護心鐵');
  assert.equal(countOf(p, itemId), 1, '已持有時不重複補發');
});

test('require：itemSource／goalCommand／goalPrereq 指向真實發放 NPC，不誤指掉落或商店', async () => {
  const w = makeWorld();
  const c = await newChar(w, 'qfixreq', '測試者');
  const p = c.player;
  const R = w.d.require;
  const cases = [
    { item: 'w-lost/blood-bat-fang', name: '血蝠獠牙', giver: '米瑞安', room: '牧師聖鐘樓' },
    { item: 'w-lost/abyss-iron-plate', name: '地獄火護心鐵', giver: '哈伯特', room: '迪納鎮・摩里斯貨棧' },
  ];
  for (const { item, name, giver, room } of cases) {
    const src = R.itemSource(item);
    for (const part of [name, giver, room, 'ask', '補發']) {
      assert.ok(src.includes(part), `itemSource ${item} 應含「${part}」：${src}`);
    }
    assert.ok(!src.includes('打倒'), `itemSource ${item} 不應誤導打怪：${src}`);
    assert.ok(!src.includes('有賣'), `itemSource ${item} 不應誤導商店：${src}`);

    const goal = { type: 'collect', item, count: 1 };
    const cmd = R.goalCommand(p, goal);
    assert.ok(cmd.includes(`collect ${name}`), cmd);
    assert.ok(cmd.includes(`由${giver}`), `collect 指令摘要應指向 ${giver}：${cmd}`);
    assert.ok(!cmd.includes('打倒掉落者或向商店取得'), `不應再印假線索：${cmd}`);

    const prereq = R.goalPrereq(p, goal, {});
    assert.ok(prereq.includes(`由${giver}`), `前置提示也應指向 ${giver}：${prereq}`);
    assert.ok(!prereq.includes('可打倒掉落者、開箱或向商店取得'), `前置提示不應再印假線索：${prereq}`);
  }
  // 真的有掉落者的普通素材，維持原有來源提示，不被劇情反查覆蓋。
  const hide = R.itemSource('common/beast-hide');
  assert.ok(hide.length > 0 && !hide.includes('若遺失可輸入 ask'), `普通素材保留原有來源：${hide}`);
});

test('全遊戲同類 collect／give 支線：原發放 NPC 皆可補發缺額，且不重複', async () => {
  const w = makeWorld();
  const c = await newChar(w, 'qfixall', '測試者');
  const p = c.player;
  const S = w.d.story;
  const cases = [];
  for (const line of S.lines.values()) {
    for (let i = 0; i < line.steps.length; i++) {
      const step = line.steps[i];
      if (!step.goal || !['collect', 'give'].includes(step.goal.type)) continue;
      const giverStep = line.steps.slice(0, i).find(
        (s) => s.goal?.npc && (s.reward?.items || []).includes(step.goal.item),
      );
      if (giverStep) cases.push({ line, i, step, giverStep });
    }
  }
  assert.ok(cases.length >= 28, `應覆蓋全遊戲同類支線步驟（實際 ${cases.length}）`);

  let checked = 0;
  for (const { line, i, step, giverStep } of cases) {
    const itemId = step.goal.item;
    const proto = w.protos.get(itemId);
    const giver = w.protos.get(giverStep.goal.npc);
    assert.ok(proto && giver, `${line.id} #${i + 1} 的物品與發放者存在`);
    removeAll(p, itemId);
    p.quests.lines = { [line.id]: { step: i, n: 0 } };
    const topic = String(giverStep.goal.topic || '').split('|').find(Boolean) || proto.name;
    const said = [];
    const npc = { protoId: giver.id, name: giver.name, say: (t) => said.push(t) };
    const before = countOf(p, itemId);
    const handled = S.onAsk(p, npc, topic);
    const need = step.goal.count || 1;
    assert.equal(handled, true, `${line.id} #${i + 1} 應由補發處理`);
    assert.equal(countOf(p, itemId) - before, need, `${line.id} #${i + 1} 應補發 ${need} 件 ${proto.name}`);
    if (step.goal.type === 'collect') {
      assert.notEqual(p.quests.lines[line.id]?.step, i, `${line.id} #${i + 1} checkCollect 應自動推進`);
    } else {
      assert.equal(p.quests.lines[line.id].step, i, `${line.id} #${i + 1} give 仍待交付`);
      // give 步驟已有物品後再問同話題，不應重複發放。
      const again = S.onAsk(p, npc, topic);
      assert.equal(countOf(p, itemId), before + need, `${line.id} #${i + 1} 不應重複補發`);
      assert.equal(again, false, `${line.id} #${i + 1} 已持有時不應再攔截對話`);
    }
    checked++;
  }
  assert.equal(checked, cases.length);
});

test('擊殺型師門任務：新任務記錄實際接任師父 giver，多師門下正確提示與拒絕非指定覆命人', async () => {
  const w = makeWorld();
  const c = await newChar(w, 'qfixsect', '測試者');
  const p = c.player;
  const Q = w.d.quest;
  const R = w.d.require;
  p.ensureSects();
  p.setSect('再戰江湖', 'huashan', 'w-jianghu/ning-zhongze', 0);
  p.setSect('星團', 'knight', 'capital/knight-master', 0);
  // 後拜入的騎士團是 p.master；華山任務仍須記得是寧中則交辦。
  assert.equal(p.master, 'capital/knight-master');

  const ning = w.clone('w-jianghu/ning-zhongze');
  Q.sectQuest(p, ning);
  const hs = Q.sectQuestOf(p, 'huashan');
  assert.ok(hs, '華山派應派發任務');
  assert.equal(hs.kind || 'kill', 'kill', '此等級應抽到擊殺型任務');
  assert.equal(hs.giver, 'w-jianghu/ning-zhongze', '擊殺型任務也必須記錄接任師父 giver');

  const knightMaster = w.clone('capital/knight-master');
  Q.sectQuest(p, knightMaster);
  const kn = Q.sectQuestOf(p, 'knight');
  assert.equal(kn.giver, 'capital/knight-master', '另一師門任務獨立保存自己的 giver');
  assert.equal(Q.sectQuestOf(p, 'huashan').giver, 'w-jianghu/ning-zhongze');

  hs.n = hs.count;
  const hints = R.sectHints(p, hs).join(' ');
  assert.ok(hints.includes('寧中則'), `完成提示應指向真實覆命人：${hints}`);
  assert.ok(!hints.includes('艾夏'), `不應指向其他師門的師父：${hints}`);
  assert.ok(R.sectCommand(p, hs).includes('ask 寧中則 about 任務'), R.sectCommand(p, hs));
  assert.equal(R.sectRoomId(p, hs), w.d.nav.spawnRoomOf('w-jianghu/ning-zhongze'));
  c.clear();
  Q.log(p);
  const log = strip(c.text());
  const hsLog = log.split('\n').find((line) => line.includes('【師門・華山派】')) || '';
  assert.ok(hsLog.includes('向 寧中則 覆命'), `華山任務日誌應顯示真實覆命人：${hsLog}`);
  assert.ok(!hsLog.includes('艾夏'), `華山任務日誌不應顯示其他師門師父：${hsLog}`);

  // 同派其他師父（岳不群）不能代收；舊存檔缺 s.giver 時也以本門實際師父回退，不是 p.master（騎士團）。
  const wrong = w.clone('w-jianghu/huashan-traitor');
  let said = [];
  wrong.say = (t) => said.push(t);
  Q.sectQuest(p, wrong);
  assert.ok(Q.sectQuestOf(p, 'huashan'), '非指定覆命人不得完成任務');
  assert.ok(said.join('').includes('寧中則'), `拒絕訊息應點名真實覆命人：${said.join('')}`);

  delete hs.giver;
  const fallbackHints = R.sectHints(p, hs).join(' ');
  assert.ok(fallbackHints.includes('寧中則'), `缺 giver 的舊存檔提示應回退到本門實際師父：${fallbackHints}`);
  assert.ok(!fallbackHints.includes('艾夏'), `缺 giver 的舊存檔不可回退到其他師門 p.master：${fallbackHints}`);
  said = [];
  Q.sectQuest(p, wrong);
  assert.ok(Q.sectQuestOf(p, 'huashan'), '舊存檔缺 giver 時仍不得由同派其他師父代收');
  assert.ok(said.join('').includes('寧中則'), `缺 giver fallback 應是本門師父：${said.join('')}`);
  assert.ok(!said.join('').includes('艾夏'), 'fallback 不可是多師門的 p.master');

  // 指定覆命人可正常完成；另一師門任務不受影響。
  Q.sectQuest(p, ning);
  assert.equal(Q.sectQuestOf(p, 'huashan'), null, '指定覆命人可完成任務');
  assert.ok(Q.sectQuestOf(p, 'knight'), '另一師門任務保留');
});
